/**
 * Gera ilustrações vetoriais (antes/depois) para a galeria.
 * São composições esquemáticas, não fotografias: o site identifica-as como
 * exemplos ilustrativos até existirem registos reais dos trabalhos.
 */

const W = 1200;
const H = 900;
const FLOOR = 640;

const P = {
  antes: {
    wallA: '#23262c',
    wallB: '#101115',
    floorA: '#16171b',
    floorB: '#0a0b0d',
    body: '#9a9b9d',
    bodyB: '#5c5e63',
    dark: '#2f3136',
    line: '#4c4f56',
    metal: '#71767f',
    warm: '#8a7a5c',
    glow: '#7d8ea6',
  },
  depois: {
    wallA: '#303239',
    wallB: '#17181c',
    floorA: '#1c1d22',
    floorB: '#0e0f12',
    body: '#ece9e3',
    bodyB: '#a8a7a3',
    dark: '#3c3f47',
    line: '#9096a1',
    metal: '#c2c7d0',
    warm: '#f5b800',
    glow: '#f5b800',
  },
};

const after = (v) => v === 'depois';

function defs(v) {
  const p = P[v];
  const a = after(v);
  return `
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="0.55" y2="1">
      <stop offset="0" stop-color="${p.wallA}"/>
      <stop offset="1" stop-color="${p.wallB}"/>
    </linearGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0.3" y2="1">
      <stop offset="0" stop-color="${p.floorA}"/>
      <stop offset="1" stop-color="${p.floorB}"/>
    </linearGradient>
    <linearGradient id="body" x1="0.1" y1="0" x2="0.9" y2="1">
      <stop offset="0" stop-color="${p.body}"/>
      <stop offset="0.62" stop-color="${p.body}"/>
      <stop offset="1" stop-color="${p.bodyB}"/>
    </linearGradient>
    <linearGradient id="metal" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${p.metal}"/>
      <stop offset="0.45" stop-color="${p.metal}" stop-opacity="0.55"/>
      <stop offset="0.7" stop-color="${p.body}"/>
      <stop offset="1" stop-color="${p.metal}"/>
    </linearGradient>
    <radialGradient id="key" cx="${a ? '0.72' : '0.26'}" cy="0.14" r="0.85">
      <stop offset="0" stop-color="${p.glow}" stop-opacity="${a ? 0.22 : 0.11}"/>
      <stop offset="1" stop-color="${p.glow}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="vig" cx="0.5" cy="0.45" r="0.78">
      <stop offset="0.45" stop-color="#000000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000000" stop-opacity="0.72"/>
    </radialGradient>
    <pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse">
      <circle cx="1" cy="1" r="0.7" fill="#ffffff" opacity="0.05"/>
      <circle cx="4" cy="4" r="0.6" fill="#000000" opacity="0.12"/>
    </pattern>
    <filter id="blur18" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="18"/>
    </filter>
    <filter id="blur8" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="8"/>
    </filter>
    <filter id="blur3" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="3"/>
    </filter>
  </defs>`;
}

function stage(v) {
  const a = after(v);
  return `
  <rect width="${W}" height="${H}" fill="url(#wall)"/>
  <rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="url(#floor)"/>
  <rect width="${W}" height="${H}" fill="url(#key)"/>

  <g stroke="#ffffff" stroke-opacity="${a ? 0.055 : 0.04}" stroke-width="2">
    <path d="M0 336 H1200"/>
    <path d="M0 470 H1200"/>
    <path d="M240 0 V640"/>
    <path d="M620 0 V640"/>
    <path d="M960 0 V640"/>
  </g>

  <rect y="612" width="${W}" height="28" fill="${a ? '#3a3d45' : '#2a2c31'}"/>
  <path d="M0 612 H1200" stroke="#000000" stroke-opacity="0.35" stroke-width="3"/>

  <g opacity="${a ? 0.16 : 0.1}" stroke="#ffffff" stroke-width="1">
    <path d="M120 ${FLOOR} L-40 ${H}"/>
    <path d="M360 ${FLOOR} L300 ${H}"/>
    <path d="M600 ${FLOOR} L600 ${H}"/>
    <path d="M840 ${FLOOR} L900 ${H}"/>
    <path d="M1080 ${FLOOR} L1240 ${H}"/>
    <path d="M0 770 H1200"/>
    <path d="M0 870 H1200"/>
  </g>
  <path d="M0 ${FLOOR} H1200" stroke="${a ? '#3b3e45' : '#24262b'}" stroke-width="3"/>
  <rect y="${FLOOR - 12}" width="${W}" height="12" fill="#000000" opacity="0.22"/>
  <rect width="${W}" height="${H}" fill="url(#dots)"/>`;
}

function overlay() {
  return `
  <rect width="${W}" height="${H}" fill="url(#vig)"/>`;
}

/** Sombra de contacto com o pavimento. */
function shadow(cx = 600, rx = 190, cy = 672) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * 0.16}" fill="#000000" opacity="0.5" filter="url(#blur18)"/>`;
}

/** Manchas, humidade e sujidade do estado inicial. */
function grime(x, y, scale = 1) {
  return `
  <g opacity="0.55" filter="url(#blur8)">
    <ellipse cx="${x}" cy="${y}" rx="${52 * scale}" ry="${30 * scale}" fill="#3b3222" opacity="0.75"/>
    <ellipse cx="${x - 26 * scale}" cy="${y + 12 * scale}" rx="${26 * scale}" ry="${16 * scale}" fill="#2a2418" opacity="0.7"/>
    <ellipse cx="${x + 34 * scale}" cy="${y - 10 * scale}" rx="${18 * scale}" ry="${12 * scale}" fill="#4a4130" opacity="0.55"/>
  </g>`;
}

function streaks(x, y, len = 160, opacity = 0.4) {
  return `
  <g opacity="${opacity}" filter="url(#blur3)">
    <path d="M${x} ${y} q6 ${len * 0.5} -2 ${len}" stroke="#6b5b3e" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M${x + 22} ${y + 6} q4 ${len * 0.4} -1 ${len * 0.8}" stroke="#544731" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M${x - 20} ${y + 10} q3 ${len * 0.35} 0 ${len * 0.6}" stroke="#6b5b3e" stroke-width="2" fill="none" stroke-linecap="round"/>
  </g>`;
}

function drip(x, y, len = 60, opacity = 0.8) {
  return `
  <g opacity="${opacity}">
    <path d="M${x} ${y} V${y + len}" stroke="#9fb4c4" stroke-width="3" stroke-linecap="round" opacity="0.55"/>
    <ellipse cx="${x}" cy="${y + len + 8}" rx="5" ry="8" fill="#c3d6e2" opacity="0.8"/>
  </g>`;
}

function rim(x, y, w, h, r = 8) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="${P.depois.warm}" stroke-opacity="0.45" stroke-width="2"/>`;
}

/* ------------------------------------------------------------------ */
/* Canalização — autoclismo                                            */
/* ------------------------------------------------------------------ */
function autoclismo(p, v) {
  const a = after(v);
  return `
  <g>
    ${shadow(600, 210)}
    <rect x="454" y="224" width="292" height="28" rx="11" fill="${a ? p.body : '#8b8c8e'}"
      transform="rotate(${a ? 0 : -2.4} 600 238)"/>
    <ellipse cx="600" cy="234" rx="36" ry="8" fill="${a ? '#c9c6c0' : '#717275'}"/>
    <rect x="470" y="244" width="260" height="180" rx="9" fill="url(#body)"/>
    <rect x="486" y="260" width="228" height="148" rx="6" fill="${a ? '#d5d2cc' : '#6d6e71'}" opacity="0.5"/>
    <rect x="470" y="244" width="260" height="180" rx="9" fill="none" stroke="${p.line}" stroke-opacity="0.45"/>

    <path d="M486 458 C474 506 488 552 512 578 L688 578 C712 552 726 506 714 458 Z" fill="url(#body)"/>
    <path d="M522 578 L678 578 L694 638 C698 656 662 664 600 664 C538 664 502 656 506 638 Z"
      fill="url(#body)"/>
    <path d="M522 578 L678 578 L678 590 L522 590 Z" fill="#000000" opacity="0.18"/>
    <ellipse cx="600" cy="450" rx="118" ry="24" fill="${a ? '#dad7d1' : '#7d7e81'}"/>
    <ellipse cx="600" cy="448" rx="96" ry="17" fill="${a ? '#eae7e1' : '#8f9093'}"/>
    <ellipse cx="600" cy="452" rx="68" ry="11" fill="${a ? '#b4b1ab' : '#6e6f73'}"/>
    <path d="M486 458 C474 506 488 552 512 578 L688 578 C712 552 726 506 714 458 Z"
      fill="none" stroke="${p.line}" stroke-opacity="0.35"/>
    <path d="M522 578 L678 578 L694 638 C698 656 662 664 600 664 C538 664 502 656 506 638 Z"
      fill="none" stroke="${p.line}" stroke-opacity="0.3"/>

    ${a
      ? `${rim(470, 244, 260, 180, 9)}
         <path d="M494 262 q8 72 2 136" stroke="#ffffff" stroke-opacity="0.3" stroke-width="7" fill="none" filter="url(#blur3)"/>
         <path d="M528 556 q72 22 144 0" stroke="#ffffff" stroke-opacity="0.2" stroke-width="9" fill="none" filter="url(#blur8)"/>`
      : `${grime(600, 470, 0.85)}${streaks(584, 466, 80, 0.2)}
         <path d="M474 250 q126 8 252 0" stroke="#3b3a36" stroke-width="3" opacity="0.5"/>
         <path d="M540 452 q60 -10 120 0" stroke="#5b4c34" stroke-width="4" opacity="0.4"/>`}
  </g>`;
}

/* ------------------------------------------------------------------ */
/* Canalização — torneira                                              */
/* ------------------------------------------------------------------ */
function torneira(p, v) {
  const a = after(v);
  return `
  <g>
    ${shadow(600, 250, 742)}
    <rect x="366" y="646" width="468" height="96" rx="8" fill="${a ? '#31343b' : p.dark}"/>
    <rect x="366" y="646" width="468" height="96" rx="8" fill="none" stroke="#000000" stroke-opacity="0.4"/>
    <path d="M600 646 V742" stroke="#000000" stroke-opacity="0.5" stroke-width="4"/>
    <rect x="556" y="680" width="10" height="34" rx="5" fill="url(#metal)"/>
    <rect x="636" y="680" width="10" height="34" rx="5" fill="url(#metal)"/>

    <rect x="392" y="560" width="416" height="94" rx="14" fill="${a ? '#cfccc6' : '#6e6f72'}"/>
    <rect x="412" y="574" width="376" height="66" rx="10" fill="${a ? '#a5a29c' : '#55565a'}"/>
    <ellipse cx="600" cy="606" rx="128" ry="18" fill="#000000" opacity="0.32"/>

    <rect x="348" y="534" width="504" height="28" rx="9" fill="${a ? '#e3e0da' : '#8b8c8e'}"/>
    <rect x="348" y="534" width="504" height="8" rx="4" fill="#ffffff" opacity="${a ? 0.5 : 0.18}"/>

    <rect x="588" y="348" width="30" height="190" rx="10" fill="url(#metal)"/>
    <rect x="556" y="330" width="94" height="26" rx="13" fill="url(#metal)"/>
    <path d="M618 364 h76 q36 0 36 36 v56" fill="none" stroke="url(#metal)" stroke-width="30" stroke-linecap="round"/>
    <path d="M618 364 h76 q36 0 36 36 v42" fill="none" stroke="#000000" stroke-opacity="0.22" stroke-width="9" stroke-linecap="round"/>
    <rect x="714" y="448" width="32" height="32" rx="9" fill="url(#metal)"/>

    ${a
      ? `${rim(556, 330, 94, 26, 13)}
         <path d="M596 364 v166" stroke="#ffffff" stroke-opacity="0.45" stroke-width="4"/>
         <path d="M700 470 q-6 14 0 26" stroke="#9fc7d8" stroke-opacity="0.55" stroke-width="3" fill="none"/>`
      : `<path d="M596 364 v166" stroke="#c9b48a" stroke-opacity="0.45" stroke-width="3"/>
         ${grime(648, 600, 1.15)}${drip(730, 486, 60)}${drip(706, 500, 34, 0.55)}
         <path d="M556 540 q44 10 88 0" stroke="#4d3f2c" stroke-width="3" opacity="0.6"/>`}
  </g>`;
}

/* ------------------------------------------------------------------ */
/* Eletricidade — tomada                                               */
/* ------------------------------------------------------------------ */
function tomada(p, v) {
  const a = after(v);
  return `
  <g transform="rotate(${a ? 0 : 2.4} 600 420)">
    ${shadow(600, 170, 700)}
    <rect x="470" y="286" width="260" height="300" rx="20" fill="#000000" opacity="0.35" filter="url(#blur8)"/>
    <rect x="470" y="278" width="260" height="300" rx="20" fill="url(#body)"/>
    <rect x="470" y="278" width="260" height="300" rx="20" fill="none" stroke="${p.line}" stroke-opacity="0.5"/>
    <rect x="492" y="300" width="216" height="256" rx="12" fill="${a ? '#d7d4ce' : '#797a7d'}" opacity="0.55"/>

    ${[360, 470].map((cy) => `
      <rect x="524" y="${cy - 34}" width="152" height="78" rx="10" fill="${a ? '#efece6' : '#8b8c8f'}"/>
      <circle cx="575" cy="${cy}" r="9" fill="${a ? '#26282c' : '#3a3b3e'}"/>
      <circle cx="625" cy="${cy}" r="9" fill="${a ? '#26282c' : '#3a3b3e'}"/>
      <rect x="595" y="${cy - 27}" width="10" height="13" rx="3" fill="${a ? '#26282c' : '#3a3b3e'}"/>
    `).join('')}

    <circle cx="600" cy="322" r="6" fill="${a ? '#b9b6b0' : '#6a6b6e'}"/>
    <circle cx="600" cy="534" r="6" fill="${a ? '#b9b6b0' : '#6a6b6e'}"/>

    ${a
      ? `${rim(470, 278, 260, 300, 20)}
         <path d="M600 578 v74 q0 28 28 28 h180" fill="none" stroke="#2b2d32" stroke-width="10" stroke-linecap="round"/>
         <path d="M600 578 v74 q0 28 28 28 h180" fill="none" stroke="#000000" stroke-opacity="0.5" stroke-width="4"/>`
      : `<path d="M596 292 l26 40 -18 26 30 34 -22 30 24 40" fill="none" stroke="#141416" stroke-width="5" stroke-linejoin="round" opacity="0.9"/>
         <g filter="url(#blur8)"><ellipse cx="516" cy="536" rx="62" ry="46" fill="#1b1712" opacity="0.85"/></g>
         <path d="M470 470 q60 26 40 108" stroke="#191a1c" stroke-width="6" fill="none" opacity="0.7"/>
         ${grime(640, 566, 0.9)}`}
  </g>`;
}

/* ------------------------------------------------------------------ */
/* Eletricidade — quadro                                               */
/* ------------------------------------------------------------------ */
function quadro(p, v) {
  const a = after(v);
  return `
  <g>
    ${shadow(600, 240, 690)}
    <rect x="396" y="236" width="408" height="352" rx="10" fill="#000000" opacity="0.4" filter="url(#blur18)"/>
    <rect x="396" y="226" width="408" height="352" rx="10" fill="${a ? '#3a3d44' : '#2a2c31'}"/>
    <rect x="396" y="226" width="408" height="352" rx="10" fill="none" stroke="${p.line}" stroke-opacity="0.6"/>

    ${a
      ? `<rect x="412" y="242" width="376" height="320" rx="6" fill="#22242a"/>
         <rect x="430" y="264" width="340" height="86" rx="4" fill="#16181c"/>
         ${Array.from({ length: 9 }, (_, i) => `
           <rect x="${438 + i * 37}" y="274" width="26" height="66" rx="3" fill="#4a4e56"/>
           <rect x="${438 + i * 37}" y="274" width="26" height="20" rx="3" fill="#5c616a"/>
           <rect x="${438 + i * 37}" y="298" width="26" height="6" fill="${i % 3 === 0 ? '#f5b800' : '#2f3238'}"/>
         `).join('')}
         <rect x="430" y="368" width="340" height="30" rx="4" fill="#1c1e22"/>
         <rect x="440" y="378" width="120" height="8" rx="4" fill="#6a7078" opacity="0.6"/>
         <rect x="600" y="378" width="80" height="8" rx="4" fill="#6a7078" opacity="0.6"/>
         <rect x="676" y="404" width="84" height="18" rx="6" fill="url(#metal)"/>
         ${rim(396, 226, 408, 352, 10)}`
      : `<rect x="412" y="242" width="376" height="320" rx="6" fill="#1b1c20"/>
         <g stroke-width="6" fill="none" stroke-linecap="round" opacity="0.95">
           <path d="M432 268 C500 258 468 322 540 318 S604 272 664 302" stroke="#8a4a3a"/>
           <path d="M436 300 C520 352 478 392 560 382 S642 330 702 358" stroke="#3d5c7a"/>
           <path d="M430 340 C480 298 542 402 602 362 S692 300 732 342" stroke="#8a7a3a"/>
           <path d="M440 382 C520 432 562 342 642 392 S702 432 742 402" stroke="#4a6b52"/>
           <path d="M474 262 C526 342 462 424 524 444" stroke="#7a5a8a" stroke-width="4"/>
           <path d="M604 282 C562 342 642 402 602 444" stroke="#8a4a3a" stroke-width="4"/>
         </g>
         <g fill="#2b2d31">
           <rect x="470" y="466" width="66" height="30" rx="3"/>
           <rect x="556" y="474" width="66" height="30" rx="3" transform="rotate(-7 589 489)"/>
           <rect x="646" y="462" width="66" height="30" rx="3" transform="rotate(5 679 477)"/>
         </g>
         <g fill="#5a5e66">
           <circle cx="486" cy="481" r="4"/><circle cx="520" cy="481" r="4"/>
           <circle cx="572" cy="489" r="4"/><circle cx="606" cy="487" r="4"/>
           <circle cx="662" cy="477" r="4"/><circle cx="696" cy="475" r="4"/>
         </g>
         <path d="M560 500 C548 560 596 590 572 640" fill="none" stroke="#8a4a3a" stroke-width="5" stroke-linecap="round" opacity="0.9"/>
         <rect x="768" y="242" width="36" height="320" fill="#33353a" opacity="0.9"/>
         ${grime(600, 300, 0.8)}`}
  </g>`;
}

/* ------------------------------------------------------------------ */
/* AVAC — unidade interior                                             */
/* ------------------------------------------------------------------ */
function avacUnit(p, v, leak) {
  const a = after(v);
  return `
  <g>
    <rect x="352" y="196" width="496" height="158" rx="22" fill="#000000" opacity="0.45" filter="url(#blur18)"/>
    <rect x="352" y="186" width="496" height="158" rx="22" fill="url(#body)"/>
    <rect x="352" y="186" width="496" height="158" rx="22" fill="none" stroke="${p.line}" stroke-opacity="0.5"/>
    <path d="M368 316 h464" stroke="${a ? '#b9b6b0' : '#6d6e71'}" stroke-width="10" stroke-linecap="round"/>
    <path d="M368 330 h464" stroke="${a ? '#8f8d88' : '#4d4e52'}" stroke-width="6" stroke-linecap="round"/>
    <rect x="720" y="212" width="96" height="30" rx="8" fill="${a ? '#d2cfc9' : '#7a7b7e'}"/>
    <circle cx="810" cy="240" r="5" fill="${a ? '#f5b800' : '#5a5b5e'}"/>

    ${a
      ? `${rim(352, 186, 496, 158, 22)}
         <path d="M420 352 q-20 60 0 110" stroke="#9fc7d8" stroke-opacity="0.5" stroke-width="4" fill="none" stroke-linecap="round"/>
         <path d="M600 352 q-24 80 0 150" stroke="#9fc7d8" stroke-opacity="0.4" stroke-width="4" fill="none" stroke-linecap="round"/>
         <path d="M780 352 q20 60 0 110" stroke="#9fc7d8" stroke-opacity="0.5" stroke-width="4" fill="none" stroke-linecap="round"/>
         <path d="M372 210 h456" stroke="#ffffff" stroke-opacity="0.32" stroke-width="5" filter="url(#blur3)"/>`
      : `<g opacity="0.75">${streaks(420, 332, 200, 0.5)}${streaks(560, 342, 250, 0.4)}${streaks(700, 332, 180, 0.55)}</g>
         <rect x="368" y="300" width="464" height="20" rx="6" fill="#4a4133" opacity="0.7"/>
         ${grime(600, 322, 1.3)}`}

    ${leak
      ? (a
        ? `<rect x="596" y="344" width="24" height="16" rx="4" fill="#8f8d88"/>`
        : `${drip(608, 348, 210, 0.9)}
           <ellipse cx="608" cy="668" rx="96" ry="16" fill="#7e93a3" opacity="0.28" filter="url(#blur8)"/>
           <path d="M600 350 q8 120 -2 250" stroke="#6f8494" stroke-width="6" fill="none" opacity="0.35" filter="url(#blur3)"/>`)
      : ''}
  </g>`;
}

/* ------------------------------------------------------------------ */
/* Montagens — roupeiro                                                */
/* ------------------------------------------------------------------ */
function roupeiro(p, v) {
  const a = after(v);
  return `
  <g>
    ${shadow(600, 250, 690)}
    ${a
      ? `<rect x="404" y="150" width="392" height="500" rx="8" fill="#000000" opacity="0.45" filter="url(#blur18)"/>
         <rect x="404" y="140" width="392" height="500" rx="8" fill="#3d4048"/>
         <rect x="420" y="156" width="176" height="468" rx="4" fill="#33363d"/>
         <rect x="604" y="156" width="176" height="468" rx="4" fill="#33363d"/>
         <rect x="420" y="156" width="176" height="468" rx="4" fill="none" stroke="#000000" stroke-opacity="0.5"/>
         <rect x="604" y="156" width="176" height="468" rx="4" fill="none" stroke="#000000" stroke-opacity="0.5"/>
         <path d="M592 156 V624" stroke="#1a1c20" stroke-width="8"/>
         <rect x="566" y="356" width="8" height="66" rx="4" fill="url(#metal)"/>
         <rect x="626" y="356" width="8" height="66" rx="4" fill="url(#metal)"/>
         <rect x="404" y="140" width="392" height="500" rx="8" fill="none" stroke="${p.line}" stroke-opacity="0.5"/>
         ${rim(404, 140, 392, 500, 8)}
         <rect x="404" y="624" width="392" height="16" fill="#22242a"/>
         <path d="M424 160 h168" stroke="#ffffff" stroke-opacity="0.16" stroke-width="6"/>`
      : `<g transform="rotate(-6 480 420)">
           <rect x="300" y="330" width="200" height="290" rx="4" fill="#5a5c62"/>
           <rect x="300" y="330" width="200" height="290" rx="4" fill="none" stroke="#3a3c41"/>
         </g>
         <g transform="rotate(4 760 430)">
           <rect x="640" y="360" width="200" height="280" rx="4" fill="#54565c"/>
         </g>
         <rect x="420" y="510" width="260" height="130" rx="6" fill="#6b5c44"/>
         <rect x="420" y="510" width="260" height="22" fill="#7d6c50"/>
         <path d="M420 552 h260" stroke="#4a4030" stroke-width="4"/>
         <rect x="700" y="596" width="120" height="44" rx="4" fill="#4b4d53"/>
         <path d="M470 600 h160" stroke="#3c3e43" stroke-width="6"/>
         ${grime(520, 620, 1.1)}`}
  </g>`;
}

/* ------------------------------------------------------------------ */
/* Montagens — televisor                                               */
/* ------------------------------------------------------------------ */
function televisor(p, v) {
  const a = after(v);
  return `
  <g>
    ${shadow(600, 240, 690)}
    ${a
      ? `<rect x="330" y="250" width="540" height="316" rx="10" fill="#000000" opacity="0.5" filter="url(#blur18)"/>
         <rect x="330" y="240" width="540" height="316" rx="10" fill="#1c1e22"/>
         <rect x="344" y="254" width="512" height="288" rx="4" fill="#0e1013"/>
         <rect x="344" y="254" width="512" height="288" rx="4" fill="none" stroke="#2a2d33"/>
         <path d="M380 254 L500 254 L360 420 L344 420 L344 330 Z" fill="#ffffff" opacity="0.05"/>
         <path d="M700 254 L860 254 L860 400 L820 254 Z" fill="${p.warm}" opacity="0.07"/>
         <rect x="330" y="240" width="540" height="316" rx="10" fill="none" stroke="${p.line}" stroke-opacity="0.45"/>
         ${rim(330, 240, 540, 316, 10)}
         <rect x="520" y="572" width="160" height="12" rx="6" fill="#2b2d32"/>
         <path d="M600 584 v36" stroke="#2b2d32" stroke-width="8"/>
         <rect x="546" y="616" width="108" height="10" rx="5" fill="#2b2d32"/>
         <rect x="856" y="540" width="16" height="80" rx="6" fill="#2b2d32"/>`
      : `<rect x="330" y="470" width="360" height="230" rx="6" fill="#6b5c44"/>
         <rect x="330" y="470" width="360" height="26" fill="#7d6c50"/>
         <rect x="360" y="380" width="330" height="196" rx="8" fill="#1e2024"/>
         <rect x="372" y="392" width="306" height="172" rx="3" fill="#111317"/>
         <path d="M360 380 l330 196" stroke="#2f3136" stroke-width="4" opacity="0.6"/>
         <path d="M700 420 q80 40 40 140 q-30 70 -110 80" fill="none" stroke="#1a1c20" stroke-width="8"/>
         <path d="M740 600 q60 20 120 0" fill="none" stroke="#1a1c20" stroke-width="8"/>
         ${grime(700, 660, 1.1)}`}
  </g>`;
}

const scenes = {
  autoclismo,
  torneira,
  tomada,
  quadro,
  avac: (p, v) => avacUnit(p, v, false),
  avaria: (p, v) => avacUnit(p, v, true),
  roupeiro,
  tv: televisor,
};

/** Ampliação por cena, ancorada ao ponto de contacto com o pavimento. */
const zoom = {
  autoclismo: 1.24,
  torneira: 1.16,
  tomada: 1.14,
  quadro: 1.12,
  avac: 1.2,
  avaria: 1.2,
  roupeiro: 1.14,
  tv: 1.12,
};

export function renderScene(kind, variant) {
  const draw = scenes[kind];
  if (!draw) throw new Error(`Cena desconhecida: ${kind}`);
  const p = P[variant];
  const z = zoom[kind] ?? 1;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    ${defs(variant)}
    ${stage(variant)}
    <g transform="translate(600 672) scale(${z}) translate(-600 -672)">
      ${draw(p, variant)}
    </g>
    ${overlay()}
  </svg>`;
}

export const sceneSize = { width: W, height: H };
