const SPREADS = {
  1: ["오늘의 메시지"],
  3: ["과거", "현재", "미래"],
  5: ["나의 마음", "상대의 마음", "두 사람의 관계", "장애물", "결과"],
};

const $ = (s) => document.querySelector(s);
let count = 1;
let picks = [];
let deckOrder = [];

/* ---------- 배경: 별 + 벚꽃 ---------- */
(function sky() {
  const c = $("#sky"), ctx = c.getContext("2d");
  let stars = [];
  const resize = () => {
    c.width = innerWidth; c.height = innerHeight;
    stars = Array.from({ length: 140 }, () => ({
      x: Math.random() * c.width, y: Math.random() * c.height,
      r: Math.random() * 1.4 + .2, p: Math.random() * Math.PI * 2,
    }));
  };
  resize(); addEventListener("resize", resize);
  (function draw(t) {
    ctx.clearRect(0, 0, c.width, c.height);
    for (const s of stars) {
      ctx.globalAlpha = .4 + .6 * Math.abs(Math.sin(t / 900 + s.p));
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill();
    }
    requestAnimationFrame(draw);
  })(0);

  const box = $(".petals");
  for (let i = 0; i < 22; i++) {
    const p = document.createElement("span");
    p.className = "petal";
    p.style.left = Math.random() * 100 + "vw";
    p.style.setProperty("--dx", (Math.random() * 200 - 100) + "px");
    p.style.animationDuration = 8 + Math.random() * 10 + "s";
    p.style.animationDelay = -Math.random() * 18 + "s";
    p.style.transform = `scale(${.6 + Math.random() * .8})`;
    box.appendChild(p);
  }
})();

/* ---------- 카드 DOM ---------- */
function cardEl(card, reversed = false) {
  const el = document.createElement("div");
  el.className = "card" + (reversed ? " reversed" : "");
  el.innerHTML = `
    <div class="card-inner">
      <div class="face back"><img src="img/cards/back.webp" alt="" loading="lazy" decoding="async"></div>
      ${card ? `<div class="face front"><img src="${cardImg(card)}" alt="${card.ko} (${card.en})"></div>` : ""}
    </div>`;
  return el;
}

/* ---------- 첫 화면 쇼케이스 ---------- */
(function showcase() {
  const box = $("#showcase");
  const featured = [2, 6, 17, 19, 15]; // 여사제, 연인, 별, 태양, 악마
  featured.forEach((idx, i) => {
    const el = cardEl(CARDS[idx]);
    el.classList.add("flipped");
    el.style.setProperty("--i", i - (featured.length - 1) / 2);
    el.style.animationDelay = i * 0.12 + "s";
    box.appendChild(el);
  });
  const go = () => {
    $("#setup").scrollIntoView({ behavior: "smooth", block: "center" });
    $("#setup").classList.remove("pulse");
    void $("#setup").offsetWidth;
    $("#setup").classList.add("pulse");
    setTimeout(() => $("#q").focus({ preventScroll: true }), 600);
  };
  box.addEventListener("click", go);
  box.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && go());
  $("#heroCta").addEventListener("click", go);
})();

/* ---------- 스프레드 선택 ---------- */
document.querySelectorAll(".spread").forEach((b) =>
  b.addEventListener("click", () => {
    document.querySelectorAll(".spread").forEach((x) => x.classList.remove("active"));
    b.classList.add("active");
    count = +b.dataset.n;
  })
);

/* ---------- 시작 ---------- */
$("#start").addEventListener("click", start);
$("#again").addEventListener("click", () => {
  $("#table").classList.add("hidden");
  $("#setup").classList.remove("hidden");
  scrollTo({ top: 0, behavior: "smooth" });
});

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function start() {
  picks = [];
  deckOrder = shuffle(CARDS.map((_, i) => i));
  $("#setup").classList.add("hidden");
  $("#table").classList.remove("hidden");
  $("#spread").innerHTML = "";
  $("#reading").innerHTML = "";
  $("#again").classList.add("hidden");

  const deck = $("#deck");
  deck.innerHTML = "";
  deck.classList.remove("hidden");
  deckOrder.forEach((idx, i) => {
    const el = cardEl(null);
    el.style.setProperty("--sx", (Math.random() * 60 - 30) + "px");
    el.style.setProperty("--sr", (Math.random() * 20 - 10) + "deg");
    el.addEventListener("click", () => pick(el, idx));
    deck.appendChild(el);
  });

  $("#hint").textContent = "카드를 섞는 중… ✧";
  deck.classList.add("shuffling");
  setTimeout(() => {
    deck.classList.remove("shuffling");
    updateHint();
  }, 1000);
}

function updateHint() {
  const left = count - picks.length;
  $("#hint").textContent = left > 0
    ? `마음이 끌리는 카드를 ${left}장 골라주세요 ♡`
    : "운명의 카드가 펼쳐집니다…";
}

function pick(el, idx) {
  if (picks.length >= count || $("#deck").classList.contains("shuffling")) return;
  el.classList.add("picked");
  const reversed = Math.random() < 0.3;
  picks.push({ card: CARDS[idx], reversed });

  const slot = document.createElement("div");
  slot.className = "slot";
  const c = cardEl(CARDS[idx], reversed);
  slot.appendChild(c);
  slot.insertAdjacentHTML("beforeend", `<div class="pos">${SPREADS[count][picks.length - 1]}</div>`);
  $("#spread").appendChild(slot);

  updateHint();
  if (picks.length === count) setTimeout(reveal, 700);
}

function reveal() {
  $("#deck").classList.add("hidden");
  const slots = document.querySelectorAll("#spread .card");
  slots.forEach((c, i) => setTimeout(() => c.classList.add("flipped"), i * 450));

  setTimeout(() => {
    const q = $("#q").value.trim();
    const out = $("#reading");
    out.insertAdjacentHTML("beforeend", hostSay(q
      ? `「${escapeHtml(q)}」… 좋아요, 이 질문에 카드들이 뭐라고 답하는지 하나씩 읽어 줄게요.`
      : "질문은 마음속에만 담아 뒀군요. 괜찮아요, 카드는 이미 알고 있으니까요."));
    picks.forEach(({ card, reversed }, i) => {
      out.insertAdjacentHTML("beforeend", `
        <div class="entry" style="animation-delay:${i * .15}s">
          <h3>${SPREADS[count][i]} — ${card.ko} (${card.en})
            <span class="tag ${reversed ? "rev" : ""}">${reversed ? "역방향" : "정방향"}</span></h3>
          <p>${reversed ? card.rev : card.up}</p>
        </div>`);
    });
    out.insertAdjacentHTML("beforeend", hostSay(summary(), "✦ 월광의 한마디 ✦"));
    showPremiumOffer();
    $("#hint").textContent = "";
    $("#again").classList.remove("hidden");
  }, slots.length * 450 + 700);
}

function summary() {
  const ups = picks.filter((p) => !p.reversed).length;
  const ratio = ups / picks.length;
  if (ratio === 1) return "별들이 모두 당신 편이에요. 자신감을 갖고 마음껏 빛나세요 ♡";
  if (ratio >= .5) return "흐름은 좋아요. 작은 그림자만 조심하면 원하는 결과에 닿을 거예요.";
  if (ratio > 0) return "지금은 조금 흔들리는 시기. 하지만 달이 차오르듯 곧 회복될 거예요.";
  return "시련의 카드들이지만, 가장 어두운 밤 뒤에 가장 밝은 새벽이 와요. 힘내요 ✧";
}

/* 타로 리더 월광의 말풍선 (text는 이미 안전하게 처리된 HTML) */
function hostSay(text, title = "") {
  return `
    <div class="entry host-say">
      <img src="img/wolgwang-avatar.webp" alt="" width="56" height="56">
      <div>
        <p class="host-say-name">${title || "월광"}</p>
        <p>${text}</p>
      </div>
    </div>`;
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* ---------- 프리미엄 리딩 (코인 결제) ---------- */
// 결제 서버(server/server.js)가 있을 때만 버튼이 보여요. GitHub Pages 에서는 숨겨져요.
let server = null;
let pollTimer = null;
const PAID_STATUS_TEXT = {
  waiting: "입금을 기다리는 중…",
  confirming: "블록체인에서 확인 중…",
  confirmed: "입금 확인 완료!",
  sending: "입금 확인 완료!",
  finished: "결제 완료!",
  partially_paid: "금액이 부족하게 들어왔어요. 차액을 보내 주세요.",
  failed: "결제가 실패했어요. 다시 시도해 주세요.",
  expired: "결제 시간이 만료됐어요. 다시 시도해 주세요.",
  refunded: "환불된 결제예요.",
};

fetch("/api/health").then((r) => r.ok ? r.json() : null).then((h) => {
  server = h && h.ok ? h : null;
  if (server) resumeOrder();
}).catch(() => {});

function showPremiumOffer() {
  if (!server) return;
  $("#reading").insertAdjacentHTML("beforeend", `
    <div class="entry premium-offer" id="premiumOffer">
      <h3>✨ 더 깊이 알고 싶나요?</h3>
      <p>카드마다 <b>연애 · 일 · 조언</b> 심층 해석을 열어 드려요.</p>
      <button class="cta premium-btn" id="premiumBtn">🔮 프리미엄 리딩 열기 · $${server.priceUsd} 코인 결제</button>
    </div>`);
  $("#premiumBtn").addEventListener("click", openPay);
}

function openPay() {
  $("#payPrice").textContent = `$${server.priceUsd} 상당`;
  $("#paySandbox").classList.toggle("hidden", !server.sandbox);
  $("#payStep1").classList.remove("hidden");
  $("#payStep2").classList.add("hidden");
  $("#payError").classList.add("hidden");
  $("#payModal").classList.remove("hidden");
}

function closePay() {
  $("#payModal").classList.add("hidden");
  clearInterval(pollTimer);
}
$("#payClose").addEventListener("click", closePay);
$("#payModal").addEventListener("click", (e) => e.target.id === "payModal" && closePay());

document.querySelectorAll(".coin").forEach((b) => b.addEventListener("click", async () => {
  document.querySelectorAll(".coin").forEach((x) => (x.disabled = true));
  $("#payError").classList.add("hidden");
  try {
    const res = await fetch("/api/premium", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        coin: b.dataset.coin,
        spread: count,
        cards: picks.map((p) => ({ i: CARDS.indexOf(p.card), r: p.reversed })),
      }),
    });
    const d = await res.json();
    if (!res.ok) throw new Error(d.error || "결제를 만들지 못했어요.");
    localStorage.setItem("lunaOrder", JSON.stringify({ id: d.orderId, spread: count,
      picks: picks.map((p) => ({ i: CARDS.indexOf(p.card), r: p.reversed })) }));
    $("#payAmount").textContent = `${d.payAmount} ${d.payCurrency.toUpperCase()}`;
    $("#payAddress").textContent = d.payAddress;
    $("#payExtra").classList.toggle("hidden", !d.extraId);
    if (d.extraId) $("#payExtra").textContent = `메모/태그(필수): ${d.extraId}`;
    setStatus(d.status);
    $("#payStep1").classList.add("hidden");
    $("#payStep2").classList.remove("hidden");
    poll(d.orderId);
  } catch (e) {
    $("#payError").textContent = e.message;
    $("#payError").classList.remove("hidden");
  } finally {
    document.querySelectorAll(".coin").forEach((x) => (x.disabled = false));
  }
}));

$("#payCopy").addEventListener("click", () => {
  navigator.clipboard.writeText($("#payAddress").textContent);
  $("#payCopy").textContent = "복사됨 ✓";
  setTimeout(() => ($("#payCopy").textContent = "복사"), 1500);
});

function setStatus(s) {
  $("#payStatus").textContent = PAID_STATUS_TEXT[s] || s;
  $(".pay-status").dataset.s = s;
}

function poll(orderId) {
  clearInterval(pollTimer);
  const check = async () => {
    try {
      const d = await (await fetch(`/api/premium/${orderId}`)).json();
      if (d.status) setStatus(d.status);
      if (d.paid) {
        clearInterval(pollTimer);
        setTimeout(() => { closePay(); renderPremium(d.premium); }, 900);
      }
      if (["failed", "expired", "refunded"].includes(d.status)) clearInterval(pollTimer);
    } catch {}
  };
  check();
  pollTimer = setInterval(check, 5000);
}

function renderPremium(list) {
  const offer = $("#premiumOffer");
  if (offer) offer.remove();
  const html = list.map((p, i) => `
    <div class="entry premium" style="animation-delay:${i * .15}s">
      <h3>🔮 ${SPREADS[count][i]} — ${picks[i].card.ko} 심층 해석</h3>
      <p><b>💗 연애</b> ${p.love}</p>
      <p><b>💼 일·금전</b> ${p.work}</p>
      <p><b>🌙 조언</b> ${p.advice}</p>
      ${p.reversedNote ? `<p class="rev-note">${p.reversedNote}</p>` : ""}
    </div>`).join("");
  $("#reading").insertAdjacentHTML("beforeend",
    `<div class="entry summary premium-head"><h3>✦ 프리미엄 리딩이 열렸어요 ✦</h3><p>결제해 주셔서 고마워요 ♡</p></div>` + html);
  localStorage.removeItem("lunaOrder");
}

// 결제 도중 새로고침해도 이어서 확인
async function resumeOrder() {
  const saved = JSON.parse(localStorage.getItem("lunaOrder") || "null");
  if (!saved) return;
  const d = await (await fetch(`/api/premium/${saved.id}`)).json().catch(() => null);
  if (!d || !d.status || ["failed", "expired", "refunded"].includes(d.status)) {
    localStorage.removeItem("lunaOrder");
    return;
  }
  if (!d.paid) return;
  count = saved.spread;
  picks = saved.picks.map((p) => ({ card: CARDS[p.i], reversed: p.r }));
  $("#setup").classList.add("hidden");
  $("#table").classList.remove("hidden");
  $("#deck").classList.add("hidden");
  $("#spread").innerHTML = "";
  picks.forEach((p, i) => {
    const slot = document.createElement("div");
    slot.className = "slot";
    const c = cardEl(p.card, p.reversed);
    c.classList.add("flipped");
    slot.appendChild(c);
    slot.insertAdjacentHTML("beforeend", `<div class="pos">${SPREADS[count][i]}</div>`);
    $("#spread").appendChild(slot);
  });
  $("#reading").innerHTML = "";
  $("#again").classList.remove("hidden");
  renderPremium(d.premium);
  $("#table").scrollIntoView({ behavior: "smooth" });
}

// 카드 그림: 뒤집을 때 검게 비지 않도록 페이지가 열리면 미리 받아 둔다
function cardImg(card) {
  return `img/cards/${String(CARDS.indexOf(card)).padStart(2, "0")}.webp`;
}
window.addEventListener("load", () => {
  const preload = () => CARDS.forEach((c) => { const im = new Image(); im.src = cardImg(c); });
  "requestIdleCallback" in window ? requestIdleCallback(preload) : setTimeout(preload, 500);
});
