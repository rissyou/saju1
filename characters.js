// 카드별 오리지널 캐릭터 설정 (CARDS 순서와 동일)
// hair: 머리색, style: long|short|twin, eye: 눈색, eyes: open|wink|closed,
// outfit: 옷 색, acc: 소품 목록
const CHARACTERS = [
  { hair: "#f6c453", style: "short", eye: "#3fa9f5", eyes: "wink",   outfit: "#fff6e0", acc: ["ribbon"] },
  { hair: "#d9304f", style: "long",  eye: "#ffcc33", eyes: "open",   outfit: "#2a1450", acc: ["witchhat"] },
  { hair: "#2b3a8f", style: "long",  eye: "#9ad0ff", eyes: "open",   outfit: "#e8f0ff", acc: ["moon"] },
  { hair: "#f08bb4", style: "long",  eye: "#ff4f8b", eyes: "open",   outfit: "#c2185b", acc: ["crown", "flowers"] },
  { hair: "#c93a2b", style: "short", eye: "#ffb300", eyes: "open",   outfit: "#7a1010", acc: ["crown"] },
  { hair: "#f3e3b0", style: "long",  eye: "#8b5cf6", eyes: "closed", outfit: "#fff4d6", acc: ["veil"] },
  { hair: "#ff8fab", style: "twin",  eye: "#ff3d7f", eyes: "open",   outfit: "#ff6f9f", acc: ["ribbon", "hearts"] },
  { hair: "#3b82f6", style: "short", eye: "#93c5fd", eyes: "open",   outfit: "#1e3a8a", acc: ["star"] },
  { hair: "#f59e0b", style: "long",  eye: "#fbbf24", eyes: "wink",   outfit: "#fff1d6", acc: ["catears"] },
  { hair: "#c7c9e6", style: "long",  eye: "#a5b4fc", eyes: "closed", outfit: "#3b3466", acc: ["hood", "lantern"] },
  { hair: "#a855f7", style: "twin",  eye: "#f0abfc", eyes: "open",   outfit: "#4c1d95", acc: ["wheel"] },
  { hair: "#0e7490", style: "long",  eye: "#67e8f9", eyes: "open",   outfit: "#e0f2fe", acc: ["blindfold"] },
  { hair: "#34d399", style: "short", eye: "#6ee7b7", eyes: "closed", outfit: "#065f46", acc: ["star"] },
  { hair: "#e5e5f0", style: "long",  eye: "#c084fc", eyes: "open",   outfit: "#1a1033", acc: ["hood"] },
  { hair: "#5eead4", style: "long",  eye: "#22d3ee", eyes: "closed", outfit: "#f0fdfa", acc: ["halo"] },
  { hair: "#2a0f24", style: "long",  eye: "#ff2d55", eyes: "wink",   outfit: "#5c0a1f", acc: ["horns"] },
  { hair: "#fb923c", style: "short", eye: "#fde047", eyes: "open",   outfit: "#431407", acc: ["lightning"] },
  { hair: "#93c5fd", style: "long",  eye: "#e0f2fe", eyes: "open",   outfit: "#1e40af", acc: ["halo", "star"] },
  { hair: "#c4b5fd", style: "long",  eye: "#fef08a", eyes: "open",   outfit: "#312e81", acc: ["moon"] },
  { hair: "#fde047", style: "twin",  eye: "#f97316", eyes: "wink",   outfit: "#fff7cc", acc: ["sun"] },
  { hair: "#f9a8d4", style: "long",  eye: "#c084fc", eyes: "open",   outfit: "#fdf4ff", acc: ["halo"] },
  { hair: "#4ade80", style: "long",  eye: "#22c55e", eyes: "open",   outfit: "#ecfccb", acc: ["flowers", "wreath"] },
];

let _uid = 0;

function characterSVG(ch, hue) {
  const id = "c" + (++_uid);
  const has = (a) => ch.acc.includes(a);
  const line = "rgba(40,10,40,.35)";
  const skin = "#ffe6da";

  // ---- 뒤쪽 레이어 ----
  let behind = "";
  if (has("sun")) {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const x1 = 50 + Math.cos(a - .12) * 30, y1 = 48 + Math.sin(a - .12) * 30;
      const x2 = 50 + Math.cos(a) * 50,       y2 = 48 + Math.sin(a) * 50;
      const x3 = 50 + Math.cos(a + .12) * 30, y3 = 48 + Math.sin(a + .12) * 30;
      behind += `<path d="M${x1},${y1} L${x2},${y2} L${x3},${y3}Z" fill="#ffd54a" opacity=".85"/>`;
    }
  }
  if (has("wheel")) {
    behind += `<g fill="none" stroke="#ffd98a" stroke-width="1.5" opacity=".85">
      <circle cx="50" cy="48" r="40"/><circle cx="50" cy="48" r="34"/>`;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      behind += `<line x1="${50 + Math.cos(a) * 34}" y1="${48 + Math.sin(a) * 34}" x2="${50 + Math.cos(a) * 40}" y2="${48 + Math.sin(a) * 40}"/>`;
    }
    behind += `</g>`;
  }
  if (has("veil")) {
    behind += `<path d="M24,30 Q50,6 76,30 L84,120 L16,120Z" fill="#fff" opacity=".45"/>`;
  }
  if (has("hood")) {
    behind += `<path d="M22,62 Q20,12 50,10 Q80,12 78,62 L84,120 L16,120Z" fill="${shade(ch.outfit, -10)}" stroke="${line}" stroke-width=".6"/>`;
  }

  // ---- 뒷머리 ----
  let back = "";
  if (ch.style === "long") {
    back = `<path d="M28,46 Q25,18 50,17 Q75,18 72,46 L77,104 Q63,98 50,102 Q37,98 23,104Z" fill="${ch.hair}" stroke="${line}" stroke-width=".6"/>`;
  } else if (ch.style === "short") {
    back = `<path d="M29,50 Q26,18 50,17 Q74,18 71,50 L70,70 Q50,62 30,70Z" fill="${ch.hair}" stroke="${line}" stroke-width=".6"/>`;
  } else {
    back = `
      <path d="M31,36 Q12,52 19,100 Q27,74 35,46Z" fill="${ch.hair}" stroke="${line}" stroke-width=".6"/>
      <path d="M69,36 Q88,52 81,100 Q73,74 65,46Z" fill="${ch.hair}" stroke="${line}" stroke-width=".6"/>
      <path d="M29,50 Q26,18 50,17 Q74,18 71,50 L70,66 Q50,60 30,66Z" fill="${ch.hair}" stroke="${line}" stroke-width=".6"/>
      <circle cx="31" cy="37" r="3" fill="${ch.outfit}" stroke="${line}" stroke-width=".5"/>
      <circle cx="69" cy="37" r="3" fill="${ch.outfit}" stroke="${line}" stroke-width=".5"/>`;
  }

  // ---- 몸 ----
  const body = `
    <path d="M45,70 L55,70 L56,88 L44,88Z" fill="${skin}"/>
    <path d="M44,80 Q50,84 56,80 L56,84 Q50,88 44,84Z" fill="${shade(skin, -12)}"/>
    <path d="M18,120 Q20,94 42,87 L58,87 Q80,94 82,120Z" fill="${ch.outfit}" stroke="${line}" stroke-width=".6"/>
    <path d="M42,87 L50,99 L58,87" fill="none" stroke="#ffd98a" stroke-width="1.4"/>
    <circle cx="50" cy="101" r="2" fill="hsl(${hue},90%,65%)" stroke="#ffd98a" stroke-width=".6"/>`;

  // ---- 얼굴 ----
  const face = `
    <path d="M35,46 Q35,70 50,78 Q65,70 65,46 Q65,28 50,28 Q35,28 35,46Z" fill="${skin}" stroke="#e7a99a" stroke-width=".5"/>
    <ellipse cx="39.5" cy="64" rx="3.4" ry="1.6" fill="#ff8fb1" opacity=".55"/>
    <ellipse cx="60.5" cy="64" rx="3.4" ry="1.6" fill="#ff8fb1" opacity=".55"/>
    <path d="M50,61.5 L49.4,63" stroke="#d88f80" stroke-width=".6" fill="none"/>
    <path d="M47,68 Q50,71 53,68" stroke="#b5485f" stroke-width=".9" fill="none" stroke-linecap="round"/>`;

  // ---- 눈 ----
  const openEye = (cx, flip) => `
    <ellipse cx="${cx}" cy="56" rx="5.6" ry="6.8" fill="#fff"/>
    <ellipse cx="${cx}" cy="56.6" rx="4.4" ry="6" fill="url(#${id}i)"/>
    <ellipse cx="${cx}" cy="57" rx="2" ry="3" fill="#1a0c22"/>
    <circle cx="${cx - 1.6 * flip}" cy="53.4" r="1.7" fill="#fff"/>
    <circle cx="${cx + 1.5 * flip}" cy="59" r=".8" fill="#fff"/>
    <path d="M${cx - 6.4 * flip},51.5 Q${cx},46 ${cx + 6.4 * flip},50.5" stroke="#2a1020" stroke-width="1.9" fill="none" stroke-linecap="round"/>
    <path d="M${cx + 6.4 * flip},50.5 l${1.6 * flip},-1" stroke="#2a1020" stroke-width="1.2" stroke-linecap="round"/>`;
  const closedEye = (cx) => `
    <path d="M${cx - 5.5},55 Q${cx},59.5 ${cx + 5.5},55" stroke="#2a1020" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  const winkEye = (cx) => `
    <path d="M${cx - 5},57 Q${cx},51 ${cx + 5},57" stroke="#2a1020" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;

  let eyes;
  if (ch.eyes === "closed") eyes = closedEye(42) + closedEye(58);
  else if (ch.eyes === "wink") eyes = openEye(42, 1) + winkEye(58);
  else eyes = openEye(42, 1) + openEye(58, -1);
  eyes += `
    <path d="M37,46.5 Q41,44.8 45,46" stroke="${shade(ch.hair, -35)}" stroke-width=".9" fill="none" stroke-linecap="round"/>
    <path d="M55,46 Q59,44.8 63,46.5" stroke="${shade(ch.hair, -35)}" stroke-width=".9" fill="none" stroke-linecap="round"/>`;

  if (has("blindfold")) {
    eyes = `
      <path d="M33.5,49 Q50,46 66.5,49 L66.5,58 Q50,55 33.5,58Z" fill="#1b1340" stroke="#ffd98a" stroke-width=".6"/>
      <path d="M66,52 Q74,56 76,66 L72,60Z" fill="#1b1340"/>`;
  }

  // ---- 앞머리 ----
  const bangs = `
    <path d="M32,50 Q29,21 50,20 Q71,21 68,50 L64,40 L61,47 L57,35 L52,45 L48,34 L43,46 L39,37 L36,46Z" fill="${ch.hair}" stroke="${line}" stroke-width=".6"/>
    <path d="M33,40 Q30,58 33.5,74 L37,58Z" fill="${ch.hair}" stroke="${line}" stroke-width=".5"/>
    <path d="M67,40 Q70,58 66.5,74 L63,58Z" fill="${ch.hair}" stroke="${line}" stroke-width=".5"/>
    <path d="M39,27 Q50,22.5 61,27" stroke="#fff" stroke-width="1.6" fill="none" opacity=".45" stroke-linecap="round"/>`;

  // ---- 앞쪽 소품 ----
  let front = "";
  if (has("hood")) {
    front += `<path d="M29,46 Q29,15 50,14 Q71,15 71,46 Q67,22 50,21 Q33,22 29,46Z" fill="${shade(ch.outfit, 8)}" stroke="${line}" stroke-width=".6"/>`;
  }
  if (has("veil")) {
    front += `<path d="M31,30 Q50,20 69,30" stroke="#ffd98a" stroke-width="1.8" fill="none"/>
      <circle cx="50" cy="24.5" r="2" fill="hsl(${hue},90%,60%)" stroke="#ffd98a" stroke-width=".6"/>`;
  }
  if (has("crown")) {
    front += `<path d="M36,23 L37.5,10 L43.5,17 L50,6 L56.5,17 L62.5,10 L64,23Z" fill="#ffd54a" stroke="#b7791f" stroke-width=".7"/>
      <circle cx="50" cy="17" r="1.8" fill="#ff3d7f"/><circle cx="42" cy="20" r="1.2" fill="#3fa9f5"/><circle cx="58" cy="20" r="1.2" fill="#3fa9f5"/>`;
  }
  if (has("witchhat")) {
    front += `<path d="M34,22 Q48,16 66,22 L60,-4 Q56,4 34,22Z" fill="#2a1450" stroke="${line}" stroke-width=".6"/>
      <ellipse cx="50" cy="23" rx="27" ry="4.5" fill="#2a1450" stroke="${line}" stroke-width=".6"/>
      <path d="M37,20.5 Q50,16 64,20.5" stroke="#ffd98a" stroke-width="2" fill="none"/>
      <text x="56" y="12" font-size="6" fill="#ffd98a">✦</text>`;
  }
  if (has("moon")) {
    front += `<path d="M58,7 A10,10 0 1,0 64,25 A8,8 0 1,1 58,7Z" fill="#fff6c2" stroke="#ffd98a" stroke-width=".6"/>`;
  }
  if (has("halo")) {
    front += `<ellipse cx="50" cy="11" rx="15" ry="3.6" fill="none" stroke="#ffe9a8" stroke-width="2"/>
      <ellipse cx="50" cy="11" rx="15" ry="3.6" fill="none" stroke="#fff" stroke-width=".6"/>`;
  }
  if (has("horns")) {
    front += `<path d="M38,25 Q29,12 33,3 Q36,14 43,21Z" fill="#7a0f2a" stroke="#2a0010" stroke-width=".6"/>
      <path d="M62,25 Q71,12 67,3 Q64,14 57,21Z" fill="#7a0f2a" stroke="#2a0010" stroke-width=".6"/>`;
  }
  if (has("catears")) {
    front += `<path d="M34,30 L31,9 L45,21Z" fill="${ch.hair}" stroke="${line}" stroke-width=".6"/>
      <path d="M35,26 L33.5,14 L41.5,21Z" fill="#ffb3c7"/>
      <path d="M66,30 L69,9 L55,21Z" fill="${ch.hair}" stroke="${line}" stroke-width=".6"/>
      <path d="M65,26 L66.5,14 L58.5,21Z" fill="#ffb3c7"/>`;
  }
  if (has("ribbon")) {
    front += `<g transform="translate(64,24)">
      <path d="M0,0 L-8,-7 L-8,7Z" fill="#ff5fa2" stroke="${line}" stroke-width=".5"/>
      <path d="M0,0 L8,-7 L8,7Z" fill="#ff5fa2" stroke="${line}" stroke-width=".5"/>
      <circle r="2.2" fill="#ff9ccf"/></g>`;
  }
  if (has("flowers")) {
    front += flower(35, 27, "#fff0f6") + flower(65, 27, "#ffd1e6");
  }
  if (has("wreath")) {
    front += flower(43, 21, "#fef9c3") + flower(50, 19, "#fff") + flower(57, 21, "#fef9c3");
  }
  if (has("star")) {
    front += `<text x="60" y="31" font-size="9" fill="#ffe066" stroke="#b7791f" stroke-width=".3">★</text>`;
  }
  if (has("lightning")) {
    front += `<path d="M66,18 L61,27 L65,27 L61,36 L70,24 L66,24 L69,18Z" fill="#fde047" stroke="#b45309" stroke-width=".5"/>`;
  }
  if (has("hearts")) {
    front += `<text x="14" y="40" font-size="8" fill="#ff5fa2">♥</text><text x="80" y="30" font-size="6" fill="#ff9ccf">♥</text>`;
  }
  if (has("lantern")) {
    front += `<g transform="translate(76,96)">
      <line x1="0" y1="-14" x2="0" y2="-7" stroke="#ffd98a" stroke-width=".8"/>
      <rect x="-4" y="-7" width="8" height="11" rx="2" fill="#fff3b0" stroke="#ffd98a" stroke-width=".8"/>
      <circle r="9" fill="#fff3b0" opacity=".25"/></g>`;
  }

  return `
  <svg class="chara" viewBox="0 0 100 120" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <defs>
      <linearGradient id="${id}i" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#1a0c22"/>
        <stop offset=".55" stop-color="${ch.eye}"/>
        <stop offset="1" stop-color="${shade(ch.eye, 30)}"/>
      </linearGradient>
      <radialGradient id="${id}g" cx="50%" cy="45%" r="55%">
        <stop offset="0" stop-color="hsl(${hue},100%,85%)" stop-opacity=".9"/>
        <stop offset="1" stop-color="hsl(${hue},100%,60%)" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <circle cx="50" cy="50" r="48" fill="url(#${id}g)"/>
    ${behind}${back}${body}${face}${eyes}${bangs}${front}
  </svg>`;
}

function flower(x, y, color) {
  let p = "";
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    p += `<circle cx="${x + Math.cos(a) * 2.4}" cy="${y + Math.sin(a) * 2.4}" r="1.9" fill="${color}" stroke="rgba(200,80,120,.4)" stroke-width=".3"/>`;
  }
  return p + `<circle cx="${x}" cy="${y}" r="1.3" fill="#ffcf4a"/>`;
}

// #rrggbb 색을 밝게(+)/어둡게(-)
function shade(hex, pct) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => Math.max(0, Math.min(255, Math.round(c + (pct / 100) * (pct > 0 ? 255 - c : c))));
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return "#" + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}
