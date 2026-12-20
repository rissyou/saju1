// Luna Tarot 결제 테스트 서버 (NOWPayments)
// 실행: node server/server.js  (설치할 패키지 없음, Node 18+)
const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { PREMIUM, REVERSED_NOTE } = require("./premium");

/* ---------- 설정 (.env) ---------- */
const ROOT = path.resolve(__dirname, "..");
loadEnv(path.join(__dirname, ".env"));
const API_KEY = process.env.NOWPAYMENTS_API_KEY || "";
const IPN_SECRET = process.env.NOWPAYMENTS_IPN_SECRET || "";
const SANDBOX = (process.env.NOWPAYMENTS_SANDBOX || "true") === "true";
const SANDBOX_CASE = process.env.NOWPAYMENTS_SANDBOX_CASE || "success";
const PORT = +(process.env.PORT || 8787);
const PUBLIC_URL = (process.env.PUBLIC_URL || "").replace(/\/$/, "");
const PRICE_USD = +(process.env.PRICE_USD || 1);
const NP_BASE = process.env.NOWPAYMENTS_API_BASE ||
  (SANDBOX ? "https://api-sandbox.nowpayments.io/v1" : "https://api.nowpayments.io/v1");
const PAID = new Set(["confirmed", "sending", "finished"]);
const COINS = new Set(["usdttrc20", "usdtbsc", "usdcmatic", "trx", "btc", "eth", "sol", "ltc"]);

/* ---------- 주문 저장 (테스트용 JSON 파일) ---------- */
const DATA_DIR = path.join(__dirname, "data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");
fs.mkdirSync(DATA_DIR, { recursive: true });
const orders = fs.existsSync(ORDERS_FILE) ? JSON.parse(fs.readFileSync(ORDERS_FILE, "utf8")) : {};
const save = () => fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2));

/* ---------- NOWPayments 호출 ---------- */
async function np(method, url, body) {
  const res = await fetch(NP_BASE + url, {
    method,
    headers: { "x-api-key": API_KEY, ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.message || `NOWPayments ${res.status}`), { np: data });
  return data;
}

/* ---------- API ---------- */
async function createOrder(req, res) {
  const b = await readJson(req);
  const spread = +b.spread;
  const cards = Array.isArray(b.cards) ? b.cards : [];
  const valid = [1, 3, 5].includes(spread) && cards.length === spread &&
    cards.every((c) => Number.isInteger(c.i) && c.i >= 0 && c.i < PREMIUM.length && typeof c.r === "boolean");
  if (!valid) return send(res, 400, { error: "카드 정보가 올바르지 않아요." });
  if (!COINS.has(b.coin)) return send(res, 400, { error: "지원하지 않는 코인이에요." });
  if (!API_KEY) return send(res, 500, { error: "서버에 NOWPAYMENTS_API_KEY 가 설정되지 않았어요." });

  const orderId = "luna-" + crypto.randomBytes(9).toString("base64url");
  const payload = {
    price_amount: PRICE_USD,
    price_currency: "usd",
    pay_currency: b.coin,
    order_id: orderId,
    order_description: `Luna Tarot premium reading (${spread} cards)`,
    ...(PUBLIC_URL ? { ipn_callback_url: `${PUBLIC_URL}/api/nowpayments/ipn` } : {}),
    ...(SANDBOX && SANDBOX_CASE ? { case: SANDBOX_CASE } : {}),
  };
  try {
    const p = await np("POST", "/payment", payload);
    orders[orderId] = {
      cards: cards.map((c) => ({ i: c.i, r: c.r })), spread,
      paymentId: String(p.payment_id), status: p.payment_status,
      createdAt: new Date().toISOString(), checkedAt: 0,
    };
    save();
    send(res, 200, {
      orderId, status: p.payment_status, sandbox: SANDBOX,
      payAddress: p.pay_address, payAmount: p.pay_amount, payCurrency: p.pay_currency,
      network: p.network, extraId: p.payin_extra_id, priceUsd: PRICE_USD,
      expiresAt: p.expiration_estimate_date,
    });
  } catch (e) {
    console.error("create payment failed:", e.np || e.message);
    send(res, 502, { error: "결제를 만들지 못했어요: " + e.message });
  }
}

async function getOrder(res, orderId) {
  const o = orders[orderId];
  if (!o) return send(res, 404, { error: "주문을 찾을 수 없어요." });
  // 아직 결제 전이면 NOWPayments 에 직접 확인 (5초에 한 번까지)
  if (!PAID.has(o.status) && Date.now() - o.checkedAt > 5000) {
    o.checkedAt = Date.now();
    try {
      const p = await np("GET", `/payment/${o.paymentId}`);
      if (String(p.order_id) === orderId) o.status = p.payment_status;
      save();
    } catch (e) {
      console.error("status check failed:", e.np || e.message);
    }
  }
  if (!PAID.has(o.status)) return send(res, 200, { orderId, status: o.status, paid: false });
  send(res, 200, { orderId, status: o.status, paid: true, premium: premiumFor(o) });
}

function premiumFor(o) {
  return o.cards.map(({ i, r }) => ({ ...PREMIUM[i], reversedNote: r ? REVERSED_NOTE : null }));
}

// 결제 알림(IPN): 공개 주소(PUBLIC_URL)가 있을 때만 들어와요.
async function ipn(req, res) {
  const raw = await readBody(req);
  let body;
  try { body = JSON.parse(raw); } catch { return send(res, 400, { error: "bad json" }); }
  const sig = String(req.headers["x-nowpayments-sig"] || "");
  const expected = crypto.createHmac("sha512", IPN_SECRET.trim())
    .update(JSON.stringify(sortObject(body))).digest("hex");
  const ok = IPN_SECRET && sig.length === expected.length &&
    crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  if (!ok) return send(res, 401, { error: "invalid signature" });
  const o = orders[body.order_id];
  if (o && String(body.payment_id) === o.paymentId) { o.status = body.payment_status; save(); }
  send(res, 200, { ok: true });
}

function sortObject(obj) {
  if (Array.isArray(obj)) return obj.map(sortObject);
  if (obj && typeof obj === "object") {
    return Object.keys(obj).sort().reduce((r, k) => ((r[k] = sortObject(obj[k])), r), {});
  }
  return obj;
}

/* ---------- 정적 파일 ---------- */
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg",
  ".svg": "image/svg+xml", ".ico": "image/x-icon", ".webp": "image/webp" };

function serveStatic(req, res) {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p === "/") p = "/index.html";
  const file = path.normalize(path.join(ROOT, p));
  const rel = path.relative(ROOT, file);
  // 서버 코드·설정·숨김 파일은 절대 내보내지 않아요.
  if (rel.startsWith("..") || rel.split(path.sep).some((s) => s.startsWith(".")) ||
      rel.startsWith("server") || rel === "package.json" || !TYPES[path.extname(file)]) {
    return send(res, 404, { error: "not found" });
  }
  fs.readFile(file, (err, buf) => {
    if (err) return send(res, 404, { error: "not found" });
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] });
    res.end(buf);
  });
}

/* ---------- 라우터 ---------- */
http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://x");
    if (req.method === "GET" && url.pathname === "/api/health")
      return send(res, 200, { ok: true, sandbox: SANDBOX, priceUsd: PRICE_USD, configured: !!API_KEY });
    if (req.method === "POST" && url.pathname === "/api/premium")
      return await createOrder(req, res);
    const m = url.pathname.match(/^\/api\/premium\/(luna-[\w-]+)$/);
    if (req.method === "GET" && m) return await getOrder(res, m[1]);
    if (req.method === "POST" && url.pathname === "/api/nowpayments/ipn") return await ipn(req, res);
    if (url.pathname.startsWith("/api/")) return send(res, 404, { error: "not found" });
    if (req.method === "GET") return serveStatic(req, res);
    send(res, 405, { error: "method not allowed" });
  } catch (e) {
    console.error(e);
    send(res, 500, { error: "서버 오류" });
  }
}).listen(PORT, () => {
  console.log(`✦ Luna Tarot: http://localhost:${PORT}`);
  console.log(`  NOWPayments ${SANDBOX ? "SANDBOX(테스트)" : "LIVE(실결제)"} · 가격 $${PRICE_USD} · API 키 ${API_KEY ? "설정됨" : "없음"}`);
});

/* ---------- 유틸 ---------- */
function send(res, code, obj) {
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(obj));
}
function readBody(req) {
  return new Promise((ok, fail) => {
    let s = "";
    req.on("data", (c) => { s += c; if (s.length > 1e5) req.destroy(); });
    req.on("end", () => ok(s));
    req.on("error", fail);
  });
}
async function readJson(req) {
  try { return JSON.parse(await readBody(req)); } catch { return {}; }
}
function loadEnv(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
