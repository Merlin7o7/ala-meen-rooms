/* Eight original board characters, drawn in code. viewBox 0 0 120 170, feet at the bottom. */
"use strict";
const face = (mood, x = 60, y = 58) => {
  const i = "#120c1c", dot = dx => `<circle cx="${x + dx}" cy="${y}" r="5" fill="${i}"/><circle cx="${x + dx + 2}" cy="${y - 2}" r="1.6" fill="#fff"/>`;
  const line = d => `<path d="${d}" stroke="${i}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  if (mood === "happy") return line(`M${x - 18} ${y + 2}q6-10 12 0`) + line(`M${x + 6} ${y + 2}q6-10 12 0`) + `<path d="M${x - 12} ${y + 12}q12 17 24 0Z" fill="#7a1f2b" stroke="${i}" stroke-width="3.5" stroke-linejoin="round"/>`;
  if (mood === "sad") return dot(-12) + dot(12) + line(`M${x - 20} ${y - 9}l13-7`) + line(`M${x + 20} ${y - 9}l-13-7`) + line(`M${x - 9} ${y + 19}q9-10 18 0`) + `<path d="M${x + 19} ${y + 6}q7 11 0 13t0-13Z" fill="#6ec6ff"/>`;
  return dot(-12) + dot(12) + line(`M${x - 8} ${y + 14}q8 6 16 0`);
};
const legs = (color, shoe) => [-1, 1].map(s => `<g class="leg ${s < 0 ? "l" : "r"}"><path d="M${60 + s * 13} 132v28" stroke="${color}" stroke-width="15" stroke-linecap="round"/><ellipse cx="${60 + s * 17}" cy="163" rx="13" ry="7" fill="${shoe}" stroke="#120c1c" stroke-width="3"/></g>`).join("");
const O_ = `stroke="#120c1c" stroke-width="4" stroke-linejoin="round"`;
const head = (skin, r = 33) => `<circle cx="60" cy="58" r="${r}" fill="${skin}" ${O_}/>`;
const robe = (c, w = 34) => `<path d="M60 82c-22 0-${w - 8} 18-${w} 58q${w} 14 ${w * 2} 0c-8-40-${w - 8 > 0 ? 12 : 8}-58-${w}-58Z" fill="${c}" ${O_}/>`;
const arms = (c, skin) => `<g class="arm l"><path d="M38 96l-16 28" stroke="${c}" stroke-width="13" stroke-linecap="round"/><circle cx="21" cy="127" r="7" fill="${skin}" ${O_}/></g><g class="arm r"><path d="M82 96l16 28" stroke="${c}" stroke-width="13" stroke-linecap="round"/><circle cx="99" cy="127" r="7" fill="${skin}" ${O_}/></g>`;

const HEROES = [
  { name: "أبو فهد", walk: "waddle", draw: m => legs("#e9e4d6", "#6b3f22") + arms("#fdfaf0", "#d99c6c") + robe("#fdfaf0") + `<path d="M40 92l20 46 20-46" fill="none" stroke="#c9c2ae" stroke-width="4"/>` + head("#d99c6c")
      + `<path d="M24 56C18 6 102 6 96 56l10 40-18-8-4-40q-24-14-48 0l-4 40-18 8Z" fill="#fff" ${O_}/><path d="M30 34l14 12m0-22l18 14m2-18l18 16m-2-14l12 14" stroke="#d3323c" stroke-width="4"/><path d="M33 34q27-12 54 0" stroke="#120c1c" stroke-width="8" fill="none"/>` + face(m) + `<path d="M46 74q14-8 28 0" stroke="#3a2416" stroke-width="7" fill="none" stroke-linecap="round"/>` },
  { name: "نوف", walk: "glide", draw: m => legs("#1d1b2a", "#0fae91") + arms("#2a2540", "#e7b48b") + robe("#2a2540", 38) + `<path d="M60 86v60" stroke="#2fd6b5" stroke-width="6"/>`
      + `<path d="M22 66C16 4 104 4 98 66l4 36q-42 24-84 0Z" fill="#17a58c" ${O_}/>` + head("#e7b48b", 29) + face(m) + `<path d="M31 44q29-24 58 0" stroke="#0d7a67" stroke-width="7" fill="none"/>` },
  { name: "العم صالح", walk: "sway", draw: m => legs("#e9e4d6", "#4a2b17") + arms("#7a4a22", "#c98a5c") + robe("#fdfaf0") + `<path d="M60 84c-24 2-30 20-36 58l24 4 4-62Zm0 0c24 2 30 20 36 58l-24 4-4-62Z" fill="#7a4a22" ${O_}/><path d="M50 86l-3 58m23-58l3 58" stroke="#e2b23b" stroke-width="5"/>` + head("#c98a5c")
      + `<path d="M26 50C24 4 96 4 94 50l8 34-16-8-6-34q-20-10-40 0l-6 34-16 8Z" fill="#d3323c" ${O_}/><path d="M32 30q28-12 56 0" stroke="#120c1c" stroke-width="8" fill="none"/>` + face(m) + `<path d="M36 70q4 34 24 34t24-34q-10 12-24 6-14 6-24-6Z" fill="#e8e8ee" ${O_}/><path d="M44 72q16-10 32 0" stroke="#c9c9d2" stroke-width="6" fill="none"/>` },
  { name: "أم عسير", walk: "skip", draw: m => legs("#1d1b2a", "#c2272d") + arms("#141220", "#d39767") + robe("#141220", 40) + `<path d="M38 112h44M32 128h56" stroke="#ffc933" stroke-width="7"/><path d="M36 120h48" stroke="#e8344e" stroke-width="7" stroke-dasharray="9 6"/><path d="M26 138h68" stroke="#2fd6b5" stroke-width="7" stroke-dasharray="11 5"/>`
      + head("#d39767", 30) + `<path d="M28 60q0-36 32-36t32 36l-8-14H36Z" fill="#141220" ${O_}/>` + face(m) + `<ellipse cx="60" cy="32" rx="56" ry="15" fill="#e8c56a" ${O_}/><path d="M34 30q2-28 26-28t26 28Z" fill="#f2d486" ${O_}/><path d="M36 24h48" stroke="#c2272d" stroke-width="7"/><circle cx="84" cy="24" r="7" fill="#ff5d73"/><circle cx="74" cy="21" r="5" fill="#2fd673"/>` },
  { name: "ريّو", walk: "hop", draw: m => legs("#33415c", "#fff") + arms("#ff7a3d", "#e2a679") + `<path d="M34 90q26-14 52 0l6 48q-32 10-64 0Z" fill="#ff7a3d" ${O_}/><path d="M46 112h28l5 16H41Z" fill="#e05e22" ${O_}/><path d="M52 90v18m16-18v18" stroke="#fff" stroke-width="4"/>` + head("#e2a679")
      + `<path d="M26 48q2-38 34-38t34 38Z" fill="#3d6bff" ${O_}/><path d="M60 44q34-8 52 6l-18 6Z" fill="#2f55d4" ${O_}/><circle cx="60" cy="11" r="5" fill="#fff"/>` + face(m) },
  { name: "دانة", walk: "bounce", draw: m => legs("#4b3a66", "#ffc933") + arms("#8f7bff", "#f0c097") + robe("#8f7bff", 34) + head("#f0c097", 30)
      + `<path d="M24 70C14 2 106 2 96 70l-10 26-6-44Q60 40 40 52l-6 44Z" fill="#ff5d9e" ${O_}/>` + face(m) + `<path d="M24 54C20 6 100 6 96 54" stroke="#2a2540" stroke-width="7" fill="none"/><rect x="13" y="46" width="17" height="28" rx="8" fill="#ffc933" ${O_}/><rect x="90" y="46" width="17" height="28" rx="8" fill="#ffc933" ${O_}/>` },
  { name: "الريّس حمدان", walk: "march", draw: m => legs("#b9774a", "#4a2b17") + arms("#f4f0e4", "#b9774a") + `<path d="M36 90q24-14 48 0l4 30H32Z" fill="#f4f0e4" ${O_}/><path d="M32 118h56l6 30q-34 10-68 0Z" fill="#2b7fc4" ${O_}/><path d="M32 130h58M36 142h50M46 120v28m28-28v28" stroke="#cfe6ff" stroke-width="3"/><path d="M32 118h56" stroke="#e2b23b" stroke-width="8"/>` + head("#b9774a")
      + `<path d="M26 44C22 10 98 2 94 44q-34-14-68 0Z" fill="#ffd166" ${O_}/><path d="M30 34q30-12 60-2M38 22q24-8 46 4" stroke="#c98a1c" stroke-width="4" fill="none"/><path d="M90 40q22 6 14 34l-12-20Z" fill="#ffd166" ${O_}/>` + face(m) + `<path d="M40 72q4 22 20 22t20-22q-20 12-40 0Z" fill="#2a1a10"/>` },
  { name: "رائدة الفضاء", walk: "moon", draw: m => legs("#e9eef7", "#8e9bb3") + arms("#eef2fa", "#eef2fa") + `<path d="M34 90q26-14 52 0l4 50q-30 10-60 0Z" fill="#eef2fa" ${O_}/><rect x="45" y="102" width="30" height="22" rx="5" fill="#2a3352"/><circle cx="53" cy="113" r="4" fill="#ff5d73"/><circle cx="67" cy="113" r="4" fill="#2fd673"/><rect x="74" y="94" width="14" height="10" fill="#0b7a3b"/>`
      + `<circle cx="60" cy="56" r="44" fill="#cfe8ff" ${O_}/>` + head("#dda273", 30) + `<path d="M30 58q-2-34 30-34t30 34q-30-30-60 0Z" fill="#2a1a10"/>` + face(m) + `<path d="M26 40q10-22 32-26" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>` },
];
/* the second set of eight (tables of nine and more) wears sunglasses */
const SHADES = `<g fill="#0d1030" stroke="#ffc933" stroke-width="3"><rect x="37" y="50" width="20" height="15" rx="6"/><rect x="63" y="50" width="20" height="15" rx="6"/><path d="M57 55h6" fill="none"/></g>`;
const hero = (i, mood = "plain", cls = "") => svg("0 -4 120 178", HEROES[i % 8].draw(mood) + (i >= 8 ? SHADES : ""), "hero " + cls);
