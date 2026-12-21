// 실사풍 카드 그림: 검은 옻칠 바탕 + 금박 문양 (월광 사진 속 카드와 같은 느낌)
// 모든 카드가 같은 그라데이션·질감을 쓰도록 문서에 정의(defs)를 한 번만 넣는다.
(function injectDefs() {
  const svg = `
  <svg width="0" height="0" style="position:absolute" aria-hidden="true">
    <defs>
      <!-- userSpaceOnUse: 가로·세로 직선(높이나 너비가 0인 도형)에도 금빛이 칠해지도록 -->
      <linearGradient id="gold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="34" y2="34" spreadMethod="reflect">
        <stop offset="0" stop-color="#fff4cc"/><stop offset=".22" stop-color="#e9c46a"/>
        <stop offset=".45" stop-color="#9c7425"/><stop offset=".62" stop-color="#f7dc8c"/>
        <stop offset=".8" stop-color="#b8892e"/><stop offset="1" stop-color="#fff0b8"/>
      </linearGradient>
      <radialGradient id="lacquer" cx=".5" cy=".42" r=".75">
        <stop offset="0" stop-color="#2a1414"/><stop offset=".55" stop-color="#120a0e"/><stop offset="1" stop-color="#050306"/>
      </radialGradient>
      <radialGradient id="glow" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#ffd98a" stop-opacity=".45"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/>
      </radialGradient>
      <filter id="grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7"/>
        <feColorMatrix values="0 0 0 0 1  0 0 0 0 .85  0 0 0 0 .6  0 0 0 .07 0"/>
      </filter>
      <filter id="emboss"><feDropShadow dx="0" dy=".6" stdDeviation=".5" flood-color="#000" flood-opacity=".9"/></filter>
    </defs>
  </svg>`;
  document.body.insertAdjacentHTML("afterbegin", svg);
})();

/* ---------- 도형 도우미 (중심 50,82 기준) ---------- */
const G = 'fill="url(#gold)"';
const S = (w = 1.4) => `fill="none" stroke="url(#gold)" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const pt = (cx, cy, r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];

function starPath(cx, cy, R, r, n, rot = -Math.PI / 2) {
  let d = "";
  for (let i = 0; i < n * 2; i++) {
    const [x, y] = pt(cx, cy, i % 2 ? r : R, rot + (i * Math.PI) / n);
    d += (i ? "L" : "M") + x.toFixed(2) + " " + y.toFixed(2);
  }
  return d + "Z";
}
const star = (cx, cy, R, r, n, rot) => `<path d="${starPath(cx, cy, R, r, n, rot)}" ${G}/>`;
const rays = (cx, cy, r1, r2, n, w = .8) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i * 2 * Math.PI) / n;
    const [x1, y1] = pt(cx, cy, r1, a), [x2, y2] = pt(cx, cy, r2, a);
    return `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" ${S(w)}/>`;
  }).join("");
// 초승달: 왼쪽으로 볼록한 바깥 호 + 더 큰 반지름의 안쪽 호 (안쪽 반지름이 r보다 작으면 모양이 사라진다)
const crescent = (cx, cy, r, flip = 1) =>
  `<path d="M${cx} ${cy - r}A${r} ${r} 0 1 0 ${cx} ${cy + r}A${r * 1.3} ${r * 1.3} 0 0 1 ${cx} ${cy - r}Z" ${G}${flip < 0 ? ` transform="rotate(180 ${cx} ${cy})"` : ""}/>`;
const heart = (cx, cy, s) =>
  `<path d="M${cx} ${cy + s}C${cx - s * 1.6} ${cy - s * .2} ${cx - s * .9} ${cy - s * 1.3} ${cx} ${cy - s * .45}C${cx + s * .9} ${cy - s * 1.3} ${cx + s * 1.6} ${cy - s * .2} ${cx} ${cy + s}Z" ${G}/>`;
const blossom = (cx, cy, r) =>
  Array.from({ length: 5 }, (_, i) => {
    const [x, y] = pt(cx, cy, r * .55, -Math.PI / 2 + (i * 2 * Math.PI) / 5);
    return `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${(r * .48).toFixed(2)}" ${G}/>`;
  }).join("") + `<circle cx="${cx}" cy="${cy}" r="${(r * .28).toFixed(2)}" fill="#120a0e"/>`;

/* ---------- 카드별 금박 문양 (메이저 아르카나 0~21) ---------- */
const EMBLEMS = [
  /* 0 바보 */ () => star(50, 80, 15, 4, 4) + `<circle cx="64" cy="66" r="4" ${G}/>` + `<path d="M30 98 Q50 90 70 98" ${S()}/>`,
  /* 1 마법사 */ () => `<path d="M38 66c0-6 10-6 12 0s12 6 12 0-10-6-12 0-12 6-12 0Z" ${S(1.6)}/>` +
    `<line x1="50" y1="74" x2="50" y2="100" ${S(2)}/>` + star(50, 74, 5, 2, 4),
  /* 2 여사제 */ () => crescent(50, 80, 12) + `<rect x="31" y="66" width="4" height="32" rx="1" ${G}/><rect x="65" y="66" width="4" height="32" rx="1" ${G}/>`,
  /* 3 여황제 */ () => `<circle cx="50" cy="74" r="10" ${S(2)}/><line x1="50" y1="84" x2="50" y2="100" ${S(2)}/><line x1="43" y1="93" x2="57" y2="93" ${S(2)}/>` + blossom(50, 74, 5),
  /* 4 황제 */ () => `<path d="M34 92 L34 72 L42 80 L50 66 L58 80 L66 72 L66 92 Z" ${G}/><rect x="33" y="94" width="34" height="4" rx="1" ${G}/>` +
    `<circle cx="50" cy="63" r="2.2" ${G}/>`,
  /* 5 교황 */ () => `<line x1="50" y1="62" x2="50" y2="102" ${S(2.2)}/>` +
    [70, 77, 84].map((y, i) => `<line x1="${44 - i * 3}" y1="${y}" x2="${56 + i * 3}" y2="${y}" ${S(2)}/>`).join(""),
  /* 6 연인 */ () => heart(43, 80, 9) + heart(57, 82, 9).replace(G, 'fill="none" stroke="url(#gold)" stroke-width="1.6"'),
  /* 7 전차 */ () => `<path d="M32 76 Q50 60 68 76" ${S(1.6)}/>` + star(50, 86, 10, 4, 8) + `<circle cx="38" cy="100" r="4" ${S(1.4)}/><circle cx="62" cy="100" r="4" ${S(1.4)}/>`,
  /* 8 힘 */ () => rays(50, 80, 9, 17, 18, 1.1) + `<circle cx="50" cy="80" r="8" ${G}/>` + `<path d="M42 62c0-4 6-4 8 0s8 4 8 0-6-4-8 0-8 4-8 0Z" ${S(1.2)}/>`,
  /* 9 은둔자 */ () => `<path d="M50 60 L50 66" ${S(1.4)}/><path d="M42 68 H58 L56 94 H44 Z" ${S(1.6)}/>` + star(50, 81, 6, 3, 6, 0),
  /* 10 운명의 수레바퀴 */ () => `<circle cx="50" cy="80" r="17" ${S(1.8)}/><circle cx="50" cy="80" r="6" ${G}/>` + rays(50, 80, 6, 17, 8, 1.4),
  /* 11 정의 */ () => `<line x1="50" y1="62" x2="50" y2="100" ${S(2)}/><line x1="32" y1="70" x2="68" y2="70" ${S(1.8)}/>` +
    `<path d="M28 84 Q34 92 40 84 Z" ${G}/><path d="M60 84 Q66 92 72 84 Z" ${G}/><path d="M34 70 L30 84 M34 70 L38 84 M66 70 L62 84 M66 70 L70 84" ${S(.7)}/>` +
    `<rect x="44" y="99" width="12" height="3" rx="1" ${G}/>`,
  /* 12 매달린 사람 */ () => `<line x1="34" y1="62" x2="66" y2="62" ${S(2)}/><path d="M38 66 L62 66 L50 90 Z" ${S(1.8)}/><circle cx="50" cy="96" r="4.5" ${G}/>`,
  /* 13 죽음 (장미: 끝과 새 시작) */ () => blossom(50, 78, 14) + `<path d="M50 92 Q47 100 50 106" ${S(1.6)}/><path d="M49 99 Q42 96 40 100 Q45 103 49 99" ${G}/>`,
  /* 14 절제 */ () => `<path d="M32 70 L42 70 L40 82 L34 82 Z" ${G}/><path d="M58 88 L68 88 L66 100 L60 100 Z" ${G}/><path d="M41 74 Q54 72 60 90" ${S(1.6)}/>` + star(50, 64, 4, 1.6, 4),
  /* 15 악마 */ () => `<circle cx="50" cy="82" r="16" ${S(1.4)}/>` + star(50, 82, 15, 6, 5, Math.PI / 2),
  /* 16 탑 */ () => `<path d="M42 102 L44 72 L56 72 L58 102 Z" ${S(1.8)}/><path d="M41 72 L41 66 L45 66 L45 69 L48 69 L48 66 L52 66 L52 69 L55 69 L55 66 L59 66 L59 72 Z" ${G}/>` +
    `<path d="M66 58 L58 70 L63 70 L55 84 L68 66 L63 66 Z" ${G}/>`,
  /* 17 별 */ () => star(50, 80, 17, 5, 8) + star(34, 64, 3.5, 1.4, 4) + star(67, 66, 3, 1.2, 4) + star(66, 98, 3, 1.2, 4) + star(33, 97, 2.6, 1, 4),
  /* 18 달 */ () => crescent(50, 78, 16) + [[38, 100], [50, 104], [62, 100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" ${G}/>`).join(""),
  /* 19 태양 */ () => rays(50, 80, 11, 21, 16, 1.4) + `<g transform="rotate(11.25 50 80)">${rays(50, 80, 11, 16, 16, 1)}</g>` + `<circle cx="50" cy="80" r="10" ${G}/>`,
  /* 20 심판 */ () => `<path d="M30 98 Q50 86 70 98" ${S(1.8)}/>` +
    [-60, -30, 0, 30, 60].map((d) => { const a = (d - 90) * Math.PI / 180; const [x1, y1] = pt(50, 92, 8, a), [x2, y2] = pt(50, 92, 28, a); return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" ${S(1.3)}/>`; }).join("") +
    star(50, 66, 4, 1.6, 4),
  /* 21 세계 */ () => `<ellipse cx="50" cy="81" rx="14" ry="20" ${S(1.8)}/>` +
    Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6;
      const x = (50 + 14 * Math.cos(a)).toFixed(1), y = (81 + 20 * Math.sin(a)).toFixed(1);
      return `<ellipse cx="${x}" cy="${y}" rx="1.6" ry="3" ${G} transform="rotate(${(a * 180 / Math.PI + 90).toFixed(0)} ${x} ${y})"/>`;
    }).join("") +
    star(50, 81, 6, 2, 4),
];

/* ---------- 공통 액자 ---------- */
function frame() {
  const corner = (x, y) => blossom(x, y, 4.2);
  // 위쪽 달 모양 (그믐 → 보름 → 그믐)
  const phases = [-2, -1, 0, 1, 2].map((k) => {
    const x = 50 + k * 8;
    if (k === 0) return `<circle cx="${x}" cy="24" r="2.6" ${G}/>`;
    return crescent(x, 24, 2.4, k < 0 ? 1 : -1);
  }).join("");
  return `
    <rect width="100" height="165" fill="url(#lacquer)"/>
    <rect width="100" height="165" filter="url(#grain)"/>
    <rect x="3" y="3" width="94" height="159" rx="5" ${S(1.6)}/>
    <rect x="6.5" y="6.5" width="87" height="152" rx="3" ${S(.6)}/>
    ${corner(11, 11)}${corner(89, 11)}${corner(11, 154)}${corner(89, 154)}
    ${phases}
    <circle cx="50" cy="80" r="34" fill="url(#glow)"/>
    ${rays(50, 80, 27, 38, 36, .5)}
    <circle cx="50" cy="80" r="26" ${S(1)}/>
    <circle cx="50" cy="80" r="23.5" ${S(.4)}/>
    ${rays(50, 80, 23.5, 26, 48, .4)}
    <path d="M14 122 H86" ${S(.6)}/><path d="M14 147 H86" ${S(.6)}/>
    ${star(50, 122, 3, 1.2, 4)}`;
}

/** 카드 앞면 SVG */
function cardFrontSVG(card) {
  const i = CARDS.indexOf(card);
  return `
  <svg class="card-svg" viewBox="0 0 100 165" role="img" aria-label="${card.ko} (${card.en})">
    ${frame()}
    <text x="50" y="16.5" text-anchor="middle" class="t-num" ${G}>${card.no}</text>
    <g filter="url(#emboss)">${EMBLEMS[i]()}</g>
    <text x="50" y="136" text-anchor="middle" class="t-ko" ${G}>${card.ko}</text>
    <text x="50" y="143.5" text-anchor="middle" class="t-en" ${G}>${card.en.toUpperCase()}</text>
  </svg>`;
}

/** 카드 뒷면 SVG (모든 카드 공통: 금빛 햇살 + 초승달) */
function cardBackSVG() {
  return `
  <svg class="card-svg" viewBox="0 0 100 165" aria-hidden="true">
    <rect width="100" height="165" fill="url(#lacquer)"/>
    <rect width="100" height="165" filter="url(#grain)"/>
    <rect x="3" y="3" width="94" height="159" rx="5" ${S(1.6)}/>
    <rect x="6.5" y="6.5" width="87" height="152" rx="3" ${S(.6)}/>
    ${blossom(11, 11, 4.2)}${blossom(89, 11, 4.2)}${blossom(11, 154, 4.2)}${blossom(89, 154, 4.2)}
    <circle cx="50" cy="82" r="36" fill="url(#glow)"/>
    ${rays(50, 82, 16, 40, 32, .6)}<g transform="rotate(5.6 50 82)">${rays(50, 82, 16, 30, 32, 1.1)}</g>
    <circle cx="50" cy="82" r="15" ${S(1.2)}/>
    ${crescent(50, 82, 10)}
    ${star(30, 40, 3, 1.2, 4)}${star(70, 124, 3, 1.2, 4)}${star(72, 42, 2, .8, 4)}${star(28, 122, 2, .8, 4)}
  </svg>`;
}
