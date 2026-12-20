// 카드별 오리지널 캐릭터 설정 (CARDS 순서와 동일)
// hair: 머리색, style: long|short|twin, eye: 눈색, eyes: open|wink|closed,
// outfit: 드레스 색, lips: 립 색(선택), mole: 점(선택), acc: 소품 목록
const CHARACTERS = [
  { hair: "#f6c453", style: "short", eye: "#3fa9f5", eyes: "wink",   outfit: "#fff6e0", lips: "#ff6f96", acc: ["ribbon"] },
  { hair: "#d9304f", style: "long",  eye: "#ffcc33", eyes: "open",   outfit: "#2a1450", lips: "#c8102e", mole: true, acc: ["witchhat"] },
  { hair: "#2b3a8f", style: "long",  eye: "#9ad0ff", eyes: "open",   outfit: "#e8f0ff", lips: "#c75b8f", acc: ["moon"] },
  { hair: "#f08bb4", style: "long",  eye: "#ff4f8b", eyes: "open",   outfit: "#c2185b", lips: "#e0115f", mole: true, acc: ["crown", "flowers"] },
  { hair: "#c93a2b", style: "short", eye: "#ffb300", eyes: "open",   outfit: "#7a1010", lips: "#b3001b", acc: ["crown"] },
  { hair: "#f3e3b0", style: "long",  eye: "#8b5cf6", eyes: "closed", outfit: "#fff4d6", lips: "#d8668a", acc: ["veil"] },
  { hair: "#ff8fab", style: "twin",  eye: "#ff3d7f", eyes: "wink",   outfit: "#ff6f9f", lips: "#ff2e6e", acc: ["ribbon", "hearts"] },
  { hair: "#3b82f6", style: "short", eye: "#93c5fd", eyes: "open",   outfit: "#1e3a8a", lips: "#d14d72", acc: ["star"] },
  { hair: "#f59e0b", style: "long",  eye: "#fbbf24", eyes: "wink",   outfit: "#fff1d6", lips: "#e8457c", acc: ["catears"] },
  { hair: "#c7c9e6", style: "long",  eye: "#a5b4fc", eyes: "closed", outfit: "#3b3466", lips: "#b9607e", acc: ["hood", "lantern"] },
  { hair: "#a855f7", style: "twin",  eye: "#f0abfc", eyes: "open",   outfit: "#4c1d95", lips: "#d9468f", acc: ["wheel"] },
  { hair: "#0e7490", style: "long",  eye: "#67e8f9", eyes: "open",   outfit: "#e0f2fe", lips: "#c2185b", acc: ["blindfold"] },
  { hair: "#34d399", style: "short", eye: "#6ee7b7", eyes: "closed", outfit: "#065f46", lips: "#d1577c", acc: ["star"] },
  { hair: "#e5e5f0", style: "long",  eye: "#c084fc", eyes: "open",   outfit: "#1a1033", lips: "#6b1f6e", mole: true, acc: ["hood"] },
  { hair: "#5eead4", style: "long",  eye: "#22d3ee", eyes: "closed", outfit: "#f0fdfa", lips: "#e0668e", acc: ["halo"] },
  { hair: "#2a0f24", style: "long",  eye: "#ff2d55", eyes: "wink",   outfit: "#5c0a1f", lips: "#a8001f", mole: true, acc: ["horns"] },
  { hair: "#fb923c", style: "short", eye: "#fde047", eyes: "open",   outfit: "#431407", lips: "#d9363e", acc: ["lightning"] },
  { hair: "#93c5fd", style: "long",  eye: "#e0f2fe", eyes: "open",   outfit: "#1e40af", lips: "#e0668e", acc: ["halo", "star"] },
  { hair: "#c4b5fd", style: "long",  eye: "#fef08a", eyes: "open",   outfit: "#312e81", lips: "#c0508a", mole: true, acc: ["moon"] },
  { hair: "#fde047", style: "twin",  eye: "#f97316", eyes: "wink",   outfit: "#fff7cc", lips: "#ff5a5f", acc: ["sun"] },
  { hair: "#f9a8d4", style: "long",  eye: "#c084fc", eyes: "open",   outfit: "#fdf4ff", lips: "#e0457b", acc: ["halo"] },
  { hair: "#4ade80", style: "long",  eye: "#22c55e", eyes: "open",   outfit: "#ecfccb", lips: "#e0457b", acc: ["flowers", "wreath"] },
];

let _uid = 0;

function characterSVG(ch, hue) {
  const id = "c" + (++_uid);
  const has = (a) => ch.acc.includes(a);
  const line = "rgba(40,10,40,.35)";
  const skin = "#ffe8de";
  const skinShade = "#f6c9bb";
  const lips = ch.lips || "#e0457b";
  const hairFill = `url(#${id}h)`;
  const gold = "#ffd98a";
  const rnd = seeded(hue * 7 + ch.hair.length + ch.eye.charCodeAt(2));

  // ---- 뒤쪽 레이어 ----
  let behind = "";
  // 보케 빛망울
  for (let i = 0; i < 6; i++) {
    behind += `<circle cx="${8 + rnd() * 84}" cy="${6 + rnd() * 70}" r="${2 + rnd() * 5}" fill="hsl(${hue + rnd() * 60 - 30},100%,85%)" opacity="${.15 + rnd() * .25}"/>`;
  }
  if (has("sun")) {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const p = (r, d) => `${50 + Math.cos(a + d) * r},${48 + Math.sin(a + d) * r}`;
      behind += `<path d="M${p(30, -.12)} L${p(52, 0)} L${p(30, .12)}Z" fill="#ffd54a" opacity=".85"/>`;
    }
  }
  if (has("wheel")) {
    behind += `<g fill="none" stroke="${gold}" stroke-width="1.5" opacity=".85">
      <circle cx="50" cy="48" r="40"/><circle cx="50" cy="48" r="34"/>`;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      behind += `<line x1="${50 + Math.cos(a) * 34}" y1="${48 + Math.sin(a) * 34}" x2="${50 + Math.cos(a) * 40}" y2="${48 + Math.sin(a) * 40}"/>`;
    }
    behind += `</g>`;
  }
  if (has("veil")) {
    behind += `<path d="M24,30 Q50,6 76,30 L86,120 L14,120Z" fill="#fff" opacity=".4"/>`;
  }
  if (has("hood")) {
    behind += `<path d="M21,62 Q19,11 50,9 Q81,11 79,62 L86,120 L14,120Z" fill="${shade(ch.outfit, -10)}" stroke="${line}" stroke-width=".6"/>`;
  }

  // ---- 뒷머리 (몸 뒤) ----
  const hairStroke = `stroke="${line}" stroke-width=".6"`;
  let back = "";
  if (ch.style === "long") {
    back = `<path d="M27,46 Q22,15 50,14 Q78,15 73,46 Q81,62 76,78 Q85,94 78,114 Q66,106 56,116 L44,116 Q34,106 22,114 Q15,94 24,78 Q19,62 27,46Z" fill="${hairFill}" ${hairStroke}/>`;
  } else if (ch.style === "short") {
    back = `<path d="M28,50 Q24,16 50,15 Q76,16 72,50 Q76,66 71,78 Q50,71 29,78 Q24,66 28,50Z" fill="${hairFill}" ${hairStroke}/>`;
  } else {
    back = `
      <path d="M31,36 Q8,50 17,74 Q8,94 20,114 Q29,92 26,76 Q35,58 36,46Z" fill="${hairFill}" ${hairStroke}/>
      <path d="M69,36 Q92,50 83,74 Q92,94 80,114 Q71,92 74,76 Q65,58 64,46Z" fill="${hairFill}" ${hairStroke}/>
      <path d="M28,50 Q24,16 50,15 Q76,16 72,50 L71,68 Q50,61 29,68Z" fill="${hairFill}" ${hairStroke}/>`;
  }

  // ---- 몸: 어깨가 드러나는 드레스 ----
  const body = `
    <path d="M45.5,70 L54.5,70 L55.5,92 L44.5,92Z" fill="${skin}"/>
    <path d="M44.5,79 Q50,84 55.5,79 L55.5,83 Q50,87 44.5,83Z" fill="${skinShade}" opacity=".7"/>
    <path d="M19,120 Q21,98 40,91 Q50,94 60,91 Q79,98 81,120Z" fill="${skin}"/>
    <path d="M39,96.5 Q44,98.5 48,97.5 M52,97.5 Q56,98.5 61,96.5" stroke="${skinShade}" stroke-width=".7" fill="none" stroke-linecap="round"/>
    <path d="M15,120 Q16,106 28,103.5 Q50,100.5 72,103.5 Q84,106 85,120Z" fill="url(#${id}o)" stroke="${line}" stroke-width=".6"/>
    <path d="M30,108 Q50,104 70,108" stroke="#fff" stroke-width="2.5" fill="none" opacity=".18"/>
    <path d="M27,104 Q50,100.6 73,104" stroke="${gold}" stroke-width="1.3" fill="none"/>
    ${[...Array(9)].map((_, i) => `<circle cx="${30 + i * 5}" cy="${103.4 - Math.sin((i / 8) * Math.PI) * 2.6}" r="1" fill="${gold}"/>`).join("")}
    <path d="M44.5,80.5 Q50,84 55.5,80.5" stroke="${shade(ch.outfit, -20)}" stroke-width="2" fill="none"/>
    <path d="M50,83.6 l1.8,2.4 l-1.8,2.4 l-1.8,-2.4Z" fill="hsl(${hue},95%,62%)" stroke="${gold}" stroke-width=".5"/>
    <path d="M44,92 Q50,98 56,92" stroke="${gold}" stroke-width=".5" fill="none" opacity=".8"/>`;

  // ---- 얼굴 ----
  const face = `
    <path d="M36,46 Q36,67 50,78.5 Q64,67 64,46 Q64,28 50,28 Q36,28 36,46Z" fill="${skin}" stroke="#e7a99a" stroke-width=".5"/>
    <ellipse cx="40" cy="64.5" rx="3.6" ry="1.5" fill="#ff7fa8" opacity=".38"/>
    <ellipse cx="60" cy="64.5" rx="3.6" ry="1.5" fill="#ff7fa8" opacity=".38"/>
    <path d="M50.3,61 L49.5,63.2 L50.6,63.4" stroke="#d88f80" stroke-width=".55" fill="none" stroke-linecap="round"/>
    <path d="M46.6,68.7 Q48.3,67.3 50,68.2 Q51.7,67.3 53.4,68.7 Q50,69.5 46.6,68.7Z" fill="${shade(lips, -15)}"/>
    <path d="M46.6,68.7 Q50,72.6 53.4,68.7 Q50,69.6 46.6,68.7Z" fill="${lips}"/>
    <ellipse cx="50.7" cy="70.4" rx="1.1" ry=".4" fill="#fff" opacity=".75"/>
    ${ch.mole ? `<circle cx="55.2" cy="71.6" r=".55" fill="#5a2a3a"/>` : ""}`;

  // ---- 눈: 아이라인 + 섀도 ----
  const openEye = (cx, f) => {
    const ox = cx - 6 * f, ix = cx + 5.5 * f, side = f > 0 ? "L" : "R";
    return `
    <ellipse cx="${cx - .5 * f}" cy="52.5" rx="8" ry="4.2" fill="url(#${id}s)"/>
    <clipPath id="${id}${side}"><path d="M${ox},56.5 Q${cx},47 ${ix},54.5 Q${cx + .5 * f},63.2 ${ox},56.5Z"/></clipPath>
    <path d="M${ox},56.5 Q${cx},47 ${ix},54.5 Q${cx + .5 * f},63.2 ${ox},56.5Z" fill="#fff"/>
    <g clip-path="url(#${id}${side})">
      <ellipse cx="${cx + .4 * f}" cy="56" rx="4.1" ry="5.4" fill="url(#${id}i)"/>
      <ellipse cx="${cx + .4 * f}" cy="56.3" rx="1.4" ry="2.2" fill="#1a0c22"/>
      <circle cx="${cx - 1.3 * f}" cy="53.6" r="1.6" fill="#fff"/>
      <ellipse cx="${cx + .4 * f}" cy="59" rx="2.6" ry="1.2" fill="#fff" opacity=".35"/>
      <circle cx="${cx + 1.9 * f}" cy="58.6" r=".7" fill="#fff"/>
      <path d="M${ox},52 Q${cx},49 ${ix},52 L${ix},54 Q${cx},51.5 ${ox},55Z" fill="#000" opacity=".1"/>
    </g>
    <path d="M${ox - .6 * f},57 Q${cx},47.6 ${ix + .3 * f},54.2" stroke="#1a0614" stroke-width="2.1" fill="none" stroke-linecap="round"/>
    <path d="M${ox - .3 * f},56.6 Q${ox - 2.2 * f},55.6 ${ox - 3.6 * f},53.2" stroke="#1a0614" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    <path d="M${ox + 1.2 * f},52.6 l${-1.6 * f},-2.4 M${cx - 2.2 * f},50.2 l${-1 * f},-2.6 M${cx + 1.2 * f},49.7 l${-.2 * f},-2.4" stroke="#1a0614" stroke-width=".8" stroke-linecap="round"/>
    <path d="M${ox + 1.2 * f},58.6 Q${cx},62.4 ${ix - .6 * f},57.6" stroke="#5a2030" stroke-width=".45" fill="none" opacity=".7"/>`;
  };
  const closedEye = (cx, f) => `
    <ellipse cx="${cx - .5 * f}" cy="54" rx="8" ry="4" fill="url(#${id}s)"/>
    <path d="M${cx - 5.8},55.2 Q${cx},59.4 ${cx + 5.8},55.2" stroke="#1a0614" stroke-width="1.7" fill="none" stroke-linecap="round"/>
    <path d="M${cx - 5.6 * f},55.6 l${-2 * f},-.8" stroke="#1a0614" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M${cx - 3 * f},57.6 l${-.8 * f},1.9 M${cx},58.4 l0,2 M${cx + 3 * f},57.6 l${.8 * f},1.9" stroke="#1a0614" stroke-width=".7" stroke-linecap="round"/>`;
  const winkEye = (cx, f) => `
    <ellipse cx="${cx - .5 * f}" cy="54" rx="8" ry="4" fill="url(#${id}s)"/>
    <path d="M${cx - 5.4},57.2 Q${cx},51.6 ${cx + 5.4},57.2" stroke="#1a0614" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <path d="M${cx + 5.2 * -f},56.8 l${-2 * f},-1.6" stroke="#1a0614" stroke-width="1.2" stroke-linecap="round"/>`;

  let eyes;
  if (ch.eyes === "closed") eyes = closedEye(42, 1) + closedEye(58, -1);
  else if (ch.eyes === "wink") eyes = openEye(42, 1) + winkEye(58, -1);
  else eyes = openEye(42, 1) + openEye(58, -1);
  const brow = shade(ch.hair, -40);
  eyes += `
    <path d="M36.5,46.8 Q40.5,43.6 46,45.4" stroke="${brow}" stroke-width=".8" fill="none" stroke-linecap="round"/>
    <path d="M54,45.4 Q59.5,43.6 63.5,46.8" stroke="${brow}" stroke-width=".8" fill="none" stroke-linecap="round"/>`;

  if (has("blindfold")) {
    eyes = `
      <path d="M33.5,48.5 Q50,45.5 66.5,48.5 L66.5,58 Q50,55 33.5,58Z" fill="#1b1340" stroke="${gold}" stroke-width=".6"/>
      <path d="M38,52 Q50,50 62,52" stroke="${gold}" stroke-width=".4" fill="none" stroke-dasharray="1 1.4"/>
      <path d="M66,52 Q75,57 77,68 L72,60Z" fill="#1b1340"/>`;
  }

  // ---- 앞머리 + 어깨로 흘러내리는 웨이브 ----
  let bangs = `
    <path d="M32,51 Q28,20 50,19 Q72,20 68,51 L64.5,40 L61.5,47 Q60,38 56,33 L52.5,44 Q50,37 47,33 L43,45 Q41,39 39,37 L36,46Z" fill="${hairFill}" ${hairStroke}/>
    <path d="M38.5,27 Q50,21.5 61.5,27" stroke="#fff" stroke-width="1.8" fill="none" opacity=".5" stroke-linecap="round"/>
    <path d="M41,30 Q44,28.4 46,29" stroke="#fff" stroke-width=".9" fill="none" opacity=".6" stroke-linecap="round"/>`;
  if (ch.style === "long") {
    bangs += `
    <path d="M34,40 Q27,58 31.5,72 Q25,88 31,108 Q35,96 38,86 Q33,74 37.5,58Z" fill="${hairFill}" ${hairStroke}/>
    <path d="M66,40 Q73,58 68.5,72 Q75,88 69,108 Q65,96 62,86 Q67,74 62.5,58Z" fill="${hairFill}" ${hairStroke}/>
    <path d="M32,60 Q30,68 33,74 M68,60 Q70,68 67,74" stroke="#fff" stroke-width=".9" fill="none" opacity=".45" stroke-linecap="round"/>`;
  } else {
    bangs += `
    <path d="M33.5,40 Q30,58 33.5,75 L37,58Z" fill="${hairFill}" ${hairStroke}/>
    <path d="M66.5,40 Q70,58 66.5,75 L63,58Z" fill="${hairFill}" ${hairStroke}/>`;
  }
  if (ch.style === "twin") {
    bangs += `
    <circle cx="31" cy="37" r="3.2" fill="url(#${id}o)" stroke="${gold}" stroke-width=".7"/>
    <circle cx="69" cy="37" r="3.2" fill="url(#${id}o)" stroke="${gold}" stroke-width=".7"/>`;
  }
  // 귀걸이
  bangs += `
    <path d="M36.5,65 l0,4" stroke="${gold}" stroke-width=".6"/><path d="M36.5,69 l1.4,2 l-1.4,2.4 l-1.4,-2.4Z" fill="hsl(${hue},95%,65%)" stroke="${gold}" stroke-width=".4"/>
    <path d="M63.5,65 l0,4" stroke="${gold}" stroke-width=".6"/><path d="M63.5,69 l1.4,2 l-1.4,2.4 l-1.4,-2.4Z" fill="hsl(${hue},95%,65%)" stroke="${gold}" stroke-width=".4"/>`;

  // ---- 앞쪽 소품 ----
  let front = "";
  if (has("hood")) {
    front += `<path d="M28.5,46 Q28.5,14 50,13 Q71.5,14 71.5,46 Q67,21 50,20 Q33,21 28.5,46Z" fill="${shade(ch.outfit, 8)}" stroke="${line}" stroke-width=".6"/>
      <path d="M30,40 Q33,22 50,20.5 Q67,22 70,40" stroke="${gold}" stroke-width=".7" fill="none"/>`;
  }
  if (has("veil")) {
    front += `<path d="M31,30 Q50,20 69,30" stroke="${gold}" stroke-width="1.8" fill="none"/>
      <circle cx="50" cy="24.5" r="2" fill="hsl(${hue},90%,60%)" stroke="${gold}" stroke-width=".6"/>`;
  }
  if (has("crown")) {
    front += `<path d="M36,23 L37.5,10 L43.5,17 L50,6 L56.5,17 L62.5,10 L64,23Z" fill="url(#${id}g2)" stroke="#b7791f" stroke-width=".7"/>
      <circle cx="50" cy="17" r="1.8" fill="#ff3d7f"/><circle cx="42" cy="20" r="1.2" fill="#3fa9f5"/><circle cx="58" cy="20" r="1.2" fill="#3fa9f5"/>
      <circle cx="37.5" cy="10" r="1" fill="#fff"/><circle cx="50" cy="6" r="1.1" fill="#fff"/><circle cx="62.5" cy="10" r="1" fill="#fff"/>`;
  }
  if (has("witchhat")) {
    front += `<path d="M34,22 Q48,16 66,22 L60,-4 Q56,4 34,22Z" fill="#2a1450" stroke="${line}" stroke-width=".6"/>
      <ellipse cx="50" cy="23" rx="27" ry="4.5" fill="#2a1450" stroke="${line}" stroke-width=".6"/>
      <path d="M37,20.5 Q50,16 64,20.5" stroke="${gold}" stroke-width="2" fill="none"/>
      <text x="56" y="12" font-size="6" fill="${gold}">✦</text>`;
  }
  if (has("moon")) {
    front += `<path d="M58,7 A10,10 0 1,0 64,25 A8,8 0 1,1 58,7Z" fill="#fff6c2" stroke="${gold}" stroke-width=".6"/>`;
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
    front += `<path d="M34,30 L31,9 L45,21Z" fill="${hairFill}" stroke="${line}" stroke-width=".6"/>
      <path d="M35,26 L33.5,14 L41.5,21Z" fill="#ffb3c7"/>
      <path d="M66,30 L69,9 L55,21Z" fill="${hairFill}" stroke="${line}" stroke-width=".6"/>
      <path d="M65,26 L66.5,14 L58.5,21Z" fill="#ffb3c7"/>`;
  }
  if (has("ribbon")) {
    front += `<g transform="translate(64,24)">
      <path d="M0,0 L-8,-7 L-8,7Z" fill="#ff5fa2" stroke="${line}" stroke-width=".5"/>
      <path d="M0,0 L8,-7 L8,7Z" fill="#ff5fa2" stroke="${line}" stroke-width=".5"/>
      <circle r="2.2" fill="#ff9ccf"/></g>`;
  }
  if (has("flowers")) front += flower(35, 27, "#fff0f6") + flower(65, 27, "#ffd1e6");
  if (has("wreath")) front += flower(43, 21, "#fef9c3") + flower(50, 19, "#fff") + flower(57, 21, "#fef9c3");
  if (has("star")) {
    front += `<text x="60" y="31" font-size="9" fill="#ffe066" stroke="#b7791f" stroke-width=".3">★</text>`;
  }
  if (has("lightning")) {
    front += `<path d="M66,18 L61,27 L65,27 L61,36 L70,24 L66,24 L69,18Z" fill="#fde047" stroke="#b45309" stroke-width=".5"/>`;
  }
  if (has("hearts")) {
    front += `<text x="12" y="40" font-size="8" fill="#ff5fa2">♥</text><text x="82" y="30" font-size="6" fill="#ff9ccf">♥</text>`;
  }
  if (has("lantern")) {
    front += `<g transform="translate(78,96)">
      <line x1="0" y1="-14" x2="0" y2="-7" stroke="${gold}" stroke-width=".8"/>
      <rect x="-4" y="-7" width="8" height="11" rx="2" fill="#fff3b0" stroke="${gold}" stroke-width=".8"/>
      <circle r="9" fill="#fff3b0" opacity=".25"/></g>`;
  }

  // ---- 반짝이 ----
  let glitter = "";
  const spots = [[12, 20], [86, 16], [10, 62], [90, 58], [20, 90], [82, 88], [26, 8], [74, 40]];
  spots.forEach(([x, y], i) => {
    const r = 1.6 + rnd() * 2.6;
    glitter += `<path class="tw" style="animation-delay:${(rnd() * 2).toFixed(2)}s" d="M${x},${y - r} Q${x},${y} ${x + r},${y} Q${x},${y} ${x},${y + r} Q${x},${y} ${x - r},${y} Q${x},${y} ${x},${y - r}Z" fill="${i % 2 ? gold : "#fff"}"/>`;
  });

  return `
  <svg class="chara" viewBox="0 0 100 120" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <defs>
      <linearGradient id="${id}i" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${shade(ch.eye, -55)}"/>
        <stop offset=".45" stop-color="${ch.eye}"/>
        <stop offset="1" stop-color="${shade(ch.eye, 45)}"/>
      </linearGradient>
      <linearGradient id="${id}h" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${shade(ch.hair, 28)}"/>
        <stop offset=".45" stop-color="${ch.hair}"/>
        <stop offset="1" stop-color="${shade(ch.hair, -22)}"/>
      </linearGradient>
      <linearGradient id="${id}o" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${shade(ch.outfit, 25)}"/>
        <stop offset=".5" stop-color="${ch.outfit}"/>
        <stop offset="1" stop-color="${shade(ch.outfit, -30)}"/>
      </linearGradient>
      <linearGradient id="${id}g2" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fff3c4"/><stop offset=".5" stop-color="#ffd54a"/><stop offset="1" stop-color="#d99a1e"/>
      </linearGradient>
      <radialGradient id="${id}s">
        <stop offset="0" stop-color="hsl(${hue + 20},90%,62%)" stop-opacity=".55"/>
        <stop offset="1" stop-color="hsl(${hue + 20},90%,62%)" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${id}g" cx="50%" cy="45%" r="55%">
        <stop offset="0" stop-color="hsl(${hue},100%,88%)" stop-opacity=".95"/>
        <stop offset="1" stop-color="hsl(${hue},100%,60%)" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <circle cx="50" cy="50" r="50" fill="url(#${id}g)"/>
    ${behind}${back}${body}${face}${eyes}${bangs}${front}${glitter}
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

// 같은 카드는 항상 같은 모양이 나오도록 고정 시드 난수
function seeded(seed) {
  let s = seed % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

// #rrggbb 색을 밝게(+)/어둡게(-)
function shade(hex, pct) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => Math.max(0, Math.min(255, Math.round(c + (pct / 100) * (pct > 0 ? 255 - c : c))));
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return "#" + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}
