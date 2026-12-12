"use strict";
/* Lanternfall art: all scenery and figures are inline SVG drawn by code. */
function scenerySVG() {
  let stars = "";
  let s = 1234567;
  const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  for (let i = 0; i < 130; i++) {
    const x = (rnd() * 1280).toFixed(0), y = (rnd() * 380).toFixed(0), r = (rnd() * 1.7 + 0.5).toFixed(1), o = (0.35 + rnd() * 0.65).toFixed(2);
    stars += `<circle cx="${x}" cy="${y}" r="${r}" fill="#d8ecfa" opacity="${o}"/>`;
  }
  let waves = "";
  for (let row = 0; row < 5; row++) {
    const y = 668 + row * 27;
    let d = `M0 ${y}`;
    for (let x = 0; x <= 1280; x += 80) d += ` Q ${x + 40} ${y - 13} ${x + 80} ${y}`;
    waves += `<path d="${d} L1280 800 L0 800 Z" fill="hsl(${202 + row * 4},72%,${13 + row * 3}%)" opacity="${0.55 + row * 0.1}"/>`;
    waves += `<path d="${d}" fill="none" stroke="#9fd8f2" stroke-width="1.6" opacity="${0.35 - row * 0.05}"/>`;
  }
  let windows = "";
  for (let i = 0; i < 9; i++) {
    const y = 250 + i * 46, lit = i % 3 !== 1;
    windows += `<rect x="1096" y="${y}" width="17" height="26" rx="8" fill="${lit ? "#ffd98a" : "#16324f"}" opacity="${lit ? 0.95 : 1}"/>`;
    if (lit) windows += `<circle cx="1104" cy="${y + 13}" r="26" fill="#f5a623" opacity="0.13"/>`;
  }
  return `<svg viewBox="0 0 1280 800" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#050f24"/><stop offset=".45" stop-color="#0a2c4a"/>
      <stop offset=".75" stop-color="#11506e"/><stop offset="1" stop-color="#0a3552"/>
    </linearGradient>
    <radialGradient id="moonglow"><stop offset="0" stop-color="#fff3cf" stop-opacity=".85"/><stop offset=".4" stop-color="#ffe6ae" stop-opacity=".28"/><stop offset="1" stop-color="#ffe6ae" stop-opacity="0"/></radialGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe6ae" stop-opacity=".5"/><stop offset="1" stop-color="#ffe6ae" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="1280" height="800" fill="url(#sky)"/>${stars}
  <circle cx="205" cy="128" r="118" fill="url(#moonglow)"/>
  <circle cx="205" cy="128" r="46" fill="#fff3cf"/><circle cx="188" cy="114" r="9" fill="#e8d5a8"/><circle cx="222" cy="142" r="6" fill="#e8d5a8"/>
  <polygon points="1104,168 60,300 60,430" fill="url(#beam)" opacity=".55"/>
  <path d="M1018 800 L1052 240 L1158 240 L1196 800 Z" fill="#0d2338"/>
  <path d="M1052 240 L1158 240 L1166 330 L1044 330 Z" fill="#12304c"/>
  <path d="M1036 330 L1174 330 L1182 470 L1028 470 Z" fill="#0a1e33" opacity=".75"/>
  <rect x="1072" y="176" width="66" height="66" rx="8" fill="#2c1c08"/>
  <rect x="1082" y="186" width="46" height="46" rx="6" fill="#ffd98a"/>
  <circle cx="1105" cy="209" r="15" fill="#fff3cf"/>
  <polygon points="1062,178 1148,178 1105,128" fill="#071627"/>
  <circle cx="1105" cy="122" r="7" fill="#ffd98a"/>
  ${windows}
  <path d="M0 800 L0 690 L150 648 L330 692 L520 660 L760 700 L980 668 L1280 706 L1280 800 Z" fill="#06182a"/>
  ${waves}
  <ellipse cx="205" cy="712" rx="120" ry="9" fill="#ffe6ae" opacity=".16"/>
  <ellipse cx="205" cy="748" rx="80" ry="7" fill="#ffe6ae" opacity=".12"/>
  </svg>`;
}
function heroSVG() {
  return `<svg width="210" height="252" viewBox="0 0 210 252" aria-label="The tide-witch">
  <ellipse cx="105" cy="240" rx="72" ry="11" fill="#000" opacity=".4"/>
  <path d="M105 58 C70 78 58 150 46 238 L164 238 C152 150 140 78 105 58Z" fill="#175a6e"/>
  <path d="M105 58 C84 80 76 150 70 238 L140 238 C134 150 126 80 105 58Z" fill="#1f7a8c"/>
  <path d="M46 238 Q75 224 105 238 Q135 224 164 238 L164 246 L46 246Z" fill="#0d4256"/>
  <path d="M62 120 Q105 140 148 120 L144 146 Q105 164 66 146Z" fill="#c9a24d"/>
  <circle cx="105" cy="48" r="27" fill="#f2c9a0"/>
  <path d="M76 44 Q78 8 105 6 Q132 8 134 44 Q124 26 105 26 Q86 26 76 44Z" fill="#274b73"/>
  <path d="M52 34 Q105 2 158 34 Q105 22 52 34Z" fill="#16324f"/>
  <polygon points="105,-2 128,30 82,30" fill="#1d4568"/>
  <circle cx="105" cy="0" r="5" fill="#ffd98a"/>
  <circle cx="95" cy="48" r="3" fill="#241a08"/><circle cx="115" cy="48" r="3" fill="#241a08"/>
  <path d="M97 60 Q105 65 113 60" stroke="#a85a3a" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <path d="M70 96 Q34 118 30 152" stroke="#175a6e" stroke-width="17" fill="none" stroke-linecap="round"/>
  <path d="M140 96 Q172 108 180 134" stroke="#175a6e" stroke-width="17" fill="none" stroke-linecap="round"/>
  <line x1="182" y1="128" x2="182" y2="150" stroke="#7a5a2a" stroke-width="4"/>
  <circle cx="182" cy="172" r="30" fill="#f5a623" opacity=".22"/>
  <rect x="166" y="150" width="32" height="42" rx="7" fill="#2c1c08" stroke="#c9a24d" stroke-width="3"/>
  <rect x="173" y="157" width="18" height="28" rx="4" fill="#ffd98a"/>
  <circle cx="182" cy="171" r="7" fill="#fff3cf"/>
  <path d="M30 152 q-8 26 8 40" stroke="#9fd8f2" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>
  </svg>`;
}
function enemySVG(e) {
  const h = e.hue, w = Math.round(190 * e.scale), ht = Math.round(228 * e.scale);
  const body = `hsl(${h},52%,30%)`, dark = `hsl(${h},58%,19%)`, lite = `hsl(${h},72%,58%)`;
  let extra = "";
  if (e.boss) extra = `<circle cx="95" cy="86" r="46" fill="#f3e9d2" stroke="#c9a24d" stroke-width="7"/>
    <line x1="95" y1="86" x2="95" y2="54" stroke="#241a08" stroke-width="6" stroke-linecap="round"/>
    <line x1="95" y1="86" x2="122" y2="100" stroke="#241a08" stroke-width="6" stroke-linecap="round"/>
    <circle cx="95" cy="86" r="7" fill="#7a2436"/>`;
  else if (e.elite) extra = `<polygon points="48,38 66,6 84,34" fill="#c9a24d"/><polygon points="86,32 104,2 120,32" fill="#e0a83c"/><polygon points="120,34 138,8 150,40" fill="#c9a24d"/>`;
  else extra = `<path d="M52 52 Q40 18 66 10 Q58 34 70 46Z" fill="${lite}"/><path d="M138 52 Q150 18 124 10 Q132 34 120 46Z" fill="${lite}"/>`;
  return `<svg width="${w}" height="${ht}" viewBox="0 0 190 228" aria-label="${e.name}">
  <ellipse cx="95" cy="216" rx="66" ry="10" fill="#000" opacity=".42"/>
  <path d="M95 34 C52 44 38 104 34 168 Q60 150 76 172 Q90 152 104 172 Q122 150 140 170 Q156 150 156 168 C152 104 138 44 95 34Z" fill="${body}"/>
  <path d="M95 34 C66 44 56 100 54 160 Q76 146 92 164 Q108 146 126 162 Q138 148 136 160 C134 100 124 44 95 34Z" fill="${dark}" opacity=".72"/>
  ${extra}
  <circle cx="72" cy="92" r="10" fill="#fff3cf"/><circle cx="118" cy="92" r="10" fill="#fff3cf"/>
  <circle cx="72" cy="94" r="4.6" fill="#160b04"/><circle cx="118" cy="94" r="4.6" fill="#160b04"/>
  <path d="M70 128 Q95 146 120 128 Q108 152 95 152 Q82 152 70 128Z" fill="#160b04"/>
  <polygon points="80,133 87,133 83,144" fill="#fff"/><polygon points="104,133 111,133 107,144" fill="#fff"/>
  <path d="M40 118 Q12 132 14 162" stroke="${body}" stroke-width="15" fill="none" stroke-linecap="round"/>
  <path d="M150 118 Q178 132 176 162" stroke="${body}" stroke-width="15" fill="none" stroke-linecap="round"/>
  <circle cx="95" cy="196" r="11" fill="${lite}" opacity=".9"/>
  <circle cx="91" cy="192" r="3.5" fill="#fff" opacity=".85"/>
  </svg>`;
}
function cardArtSVG(card) {
  const h = card.hue;
  return `<svg viewBox="0 0 160 100" preserveAspectRatio="none" aria-hidden="true">
  <defs><linearGradient id="cg${h}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="hsl(${h},72%,30%)"/><stop offset="1" stop-color="hsl(${h + 28},78%,14%)"/>
  </linearGradient></defs>
  <rect width="160" height="100" fill="url(#cg${h})"/>
  <circle cx="128" cy="24" r="13" fill="#fff3cf" opacity=".9"/>
  <circle cx="34" cy="18" r="2" fill="#fff" opacity=".8"/><circle cx="66" cy="12" r="1.6" fill="#fff" opacity=".7"/><circle cx="96" cy="30" r="1.8" fill="#fff" opacity=".75"/>
  <path d="M0 78 Q27 62 53 78 Q80 94 107 78 Q133 62 160 78 L160 100 L0 100Z" fill="hsl(${h},80%,20%)" opacity=".85"/>
  <path d="M0 88 Q27 74 53 88 Q80 102 107 88 Q133 74 160 88" fill="none" stroke="#bfeaff" stroke-width="2" opacity=".65"/>
  <circle cx="80" cy="50" r="30" fill="#ffd98a" opacity=".2"/>
  <text x="80" y="66" text-anchor="middle" font-size="42">${card.icon}</text>
  </svg>`;
}
