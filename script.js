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
      <div class="face back"></div>
      ${card ? `
      <div class="face front" style="--h:${card.hue}">
        <div class="art">${characterSVG(CHARACTERS[CARDS.indexOf(card)], card.hue)}</div>
        <span class="num">${card.no}</span>
        <span class="sym">${card.sym}</span>
        <span class="sparkle s1">✦</span><span class="sparkle s2">✧</span>
        <div class="name"><b>${card.ko}</b><small>${card.en}</small></div>
      </div>` : ""}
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
    if (q) out.insertAdjacentHTML("beforeend",
      `<div class="entry summary"><h3>당신의 질문</h3><p>「${escapeHtml(q)}」</p></div>`);
    picks.forEach(({ card, reversed }, i) => {
      out.insertAdjacentHTML("beforeend", `
        <div class="entry" style="animation-delay:${i * .15}s">
          <h3>${SPREADS[count][i]} — ${card.ko} (${card.en})
            <span class="tag ${reversed ? "rev" : ""}">${reversed ? "역방향" : "정방향"}</span></h3>
          <p>${reversed ? card.rev : card.up}</p>
        </div>`);
    });
    out.insertAdjacentHTML("beforeend",
      `<div class="entry summary"><h3>✦ 루나의 한마디 ✦</h3><p>${summary()}</p></div>`);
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

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
