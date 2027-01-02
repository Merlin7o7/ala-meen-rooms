/* All artwork, drawn in code: team mascots, the presenter, a set for every game, emblems and title art. */
"use strict";
const INK = "#120c1c";
const svg = (vb, body, cls = "") => `<svg class="${cls}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;

/* ---------- faces shared by the mascots ---------- */
function eyes(x1, x2, y, mood, r = 13) {
  const white = x => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${mood === "wow" ? r * 1.35 : r}" fill="#fff" stroke="${INK}" stroke-width="4"/>`;
  const pupil = (x, dx, dy) => `<circle cx="${x + dx}" cy="${y + dy}" r="${mood === "wow" ? r * .32 : r * .5}" fill="${INK}"/><circle cx="${x + dx + 2}" cy="${y + dy - 3}" r="2.4" fill="#fff"/>`;
  const brow = d => `<path d="${d}" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  if (mood === "happy") return [x1, x2].map(x => `<path d="M${x - r} ${y + 4}q${r} ${-r * 1.7} ${2 * r} 0" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/>`).join("");
  let s = white(x1) + white(x2) + pupil(x1, mood === "sly" ? 4 : 1, mood === "sad" ? 4 : 0) + pupil(x2, mood === "sly" ? 4 : -1, mood === "sad" ? 4 : 0);
  if (mood === "sly") s += brow(`M${x1 - r - 2} ${y - r - 10}L${x1 + r} ${y - r}`) + brow(`M${x2 - r} ${y - r - 3}L${x2 + r + 2} ${y - r - 12}`);
  if (mood === "sad") s += brow(`M${x1 - r} ${y - r - 1}L${x1 + r} ${y - r - 12}`) + brow(`M${x2 - r} ${y - r - 12}L${x2 + r} ${y - r - 1}`);
  return s;
}

/* ---------- the four team mascots ---------- */
const MASCOTS = [
  { key: "falcon", team: "الصقور", color: "#ffc933", draw: m => `
    <path d="M28 200c2-40 16-66 40-74h64c24 8 38 34 40 74Z" fill="#4a5578" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M66 200c0-44 12-72 34-72s34 28 34 72Z" fill="#f7e7c4" stroke="${INK}" stroke-width="4"/>
    <path d="M80 160l10 6 10-6m0 0l10 6 10-6M76 180l12 7 12-7 12 7 12-7" stroke="#8a5a33" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M36 140l-8 56m136-56l8 56" stroke="#333b5c" stroke-width="7" stroke-linecap="round"/>
    <path d="M100 22c36 0 56 26 56 60 0 36-22 62-56 62s-56-26-56-62c0-34 20-60 56-60Z" fill="#f7e7c4" stroke="${INK}" stroke-width="5"/>
    <path d="M100 22c36 0 56 26 56 60l-12 8c-2-16-10-24-22-24l-10 4c-6 4-18 4-24 0l-10-4c-12 0-20 8-22 24l-12-8c0-34 20-60 56-60Z" fill="#3b4466" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M62 84q2 30-4 46 14-4 20-18l2-26ZM138 84q-2 30 4 46-14-4-20-18l-2-26Z" fill="#3b4466"/>
    <circle cx="73" cy="83" r="15" fill="#ffc933" stroke="${INK}" stroke-width="4"/><circle cx="127" cy="83" r="15" fill="#ffc933" stroke="${INK}" stroke-width="4"/>
    ${m === "happy" ? `<path d="M64 87q9-12 18 0M118 87q9-12 18 0" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/>` : `<circle cx="73" cy="84" r="10" fill="${INK}"/><circle cx="127" cy="84" r="10" fill="${INK}"/><circle cx="77" cy="80" r="3.5" fill="#fff"/><circle cx="131" cy="80" r="3.5" fill="#fff"/>${m === "sad" ? `<path d="M140 98q8 12 0 16t0-16Z" fill="#6ec6ff"/>` : ""}`}
    <path d="M54 63l36 11M146 63l-36 11" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
    <path d="M84 92q16-10 32 0l-3 14q-13 7-26 0Z" fill="#ffc933" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M85 105q15 8 30 0c2 20-6 34-17 40 3-10 1-17-6-21q-7-7-7-19Z" fill="#59627f" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M82 26l18-14 18 14" fill="none" stroke="#ffc933" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` },
  { key: "camel", team: "البعارين", color: "#2fd6b5", draw: m => `
    <path d="M62 200c-6-50 4-80 38-80s46 30 40 80Z" fill="#c98e4e" stroke="${INK}" stroke-width="5"/>
    <path d="M48 46L32 14q30-2 36 24ZM152 46l16-32q-30-2-36 24Z" fill="#c98e4e" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M46 84c0-40 24-58 54-58s54 18 54 58c0 26-10 34-12 52-2 30-18 40-42 40s-40-10-42-40c-2-18-12-26-12-52Z" fill="#dba466" stroke="${INK}" stroke-width="5"/>
    <path d="M62 132c0-20 16-26 38-26s38 6 38 26c0 30-18 42-38 42s-38-12-38-42Z" fill="#f0cb94" stroke="${INK}" stroke-width="5"/>
    <path d="M82 124q6 8 0 14m36-14q-6 8 0 14" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="${m === "sad" ? "M80 160q20-14 40 0" : m === "wow" ? "M92 154a8 10 0 1 0 16 0a8 10 0 1 0-16 0" : "M76 150q24 22 48 0M100 160v10"}" stroke="${INK}" stroke-width="6" fill="${m === "wow" ? "#7a1f2b" : "none"}" stroke-linecap="round"/>
    <path d="M48 78q52-20 104 0" stroke="#e8344e" stroke-width="10" fill="none"/><path d="M52 82l-6 26m8-26l2 28m92-28l6 26m-8-26l-2 28" stroke="#e8344e" stroke-width="5"/>
    ${eyes(76, 124, 70, m, 13)}
    <path d="M88 26q4-18 12-6 8-12 12 6" fill="#8a5a2c" stroke="${INK}" stroke-width="4"/>` },
  { key: "dhab", team: "الضبان", color: "#ff5d73", draw: m => `
    <path d="M36 200c0-44 26-62 64-62s64 18 64 62Z" fill="#8c9a3c" stroke="${INK}" stroke-width="5"/>
    <path d="M70 200c2-28 14-42 30-42s28 14 30 42Z" fill="#e6d98a"/>
    <path d="M22 100c0-36 34-66 78-66s78 30 78 66c0 30-32 56-78 56s-78-26-78-56Z" fill="#a7b846" stroke="${INK}" stroke-width="5"/>
    <g fill="#74822e"><circle cx="44" cy="92" r="6"/><circle cx="56" cy="62" r="5"/><circle cx="100" cy="50" r="6"/><circle cx="148" cy="66" r="5"/><circle cx="160" cy="96" r="6"/><circle cx="120" cy="48" r="4"/></g>
    <path d="${m === "sad" ? "M62 136q38-18 76 0" : "M54 118q46 40 92 0"}" stroke="${INK}" stroke-width="6" fill="${m === "wow" ? "#7a1f2b" : "none"}" stroke-linecap="round"/>
    ${m === "sly" ? `<path d="M100 140q6 24 18 20l2-20Z" fill="#ff7a8a" stroke="${INK}" stroke-width="4"/>` : ""}
    <circle cx="90" cy="104" r="3.5" fill="${INK}"/><circle cx="110" cy="104" r="3.5" fill="${INK}"/>
    ${eyes(68, 132, 78, m, 17)}
    <path d="M46 44q54-22 108 0" stroke="${INK}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M50 56q50-20 100 0" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/>` },
  { key: "cat", team: "القطاوة", color: "#8f7bff", draw: m => `
    <path d="M36 200c0-44 26-62 64-62s64 18 64 62Z" fill="#e0862f" stroke="${INK}" stroke-width="5"/>
    <path d="M40 70L32 16l40 24ZM160 70l8-54-40 24Z" fill="#f29a3f" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <ellipse cx="100" cy="98" rx="66" ry="58" fill="#f6a94b" stroke="${INK}" stroke-width="5"/>
    <path d="M84 44l6 22m10-24v24m16-22l-6 22" stroke="#c4651a" stroke-width="7" stroke-linecap="round"/>
    <path d="M70 120q30-24 60 0 6 28-30 30t-30-30Z" fill="#fff0d8"/>
    <path d="M92 116h16l-8 10Z" fill="#e8546a" stroke="${INK}" stroke-width="3"/>
    <path d="${m === "sad" ? "M86 142q14-12 28 0" : m === "wow" ? "M92 136a8 9 0 1 0 16 0a8 9 0 1 0-16 0" : "M100 126v8q-12 14-24 2m24-2q12 14 24 2"}" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M58 116l-44-8m44 20l-42 8m126-20l44-8m-44 20l42 8" stroke="${INK}" stroke-width="3"/>
    <path d="M34 80c8-60 124-60 132 0q-30-22-66-22T34 80Z" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M52 52q48-24 96 0" stroke="#e5383b" stroke-width="7" stroke-dasharray="9 7" fill="none"/>
    ${eyes(75, 125, 92, m, 14)}` },
];
const mascot = (k, mood = "happy", cls = "") => svg("0 0 200 200", MASCOTS[k % 4].draw(mood), "mascot " + cls);

/* ---------- the presenter, أبو سالفة ---------- */
function presenter(mood = "happy") {
  const mouth = { happy: `<path d="M84 132q16 18 32 0Z" fill="#7a1f2b" stroke="${INK}" stroke-width="4"/>`, sad: `<path d="M86 140q14-10 28 0" stroke="${INK}" stroke-width="5" fill="none"/>`, sly: `<path d="M86 134q18 8 30-6" stroke="${INK}" stroke-width="5" fill="none"/>`, wow: `<ellipse cx="100" cy="137" rx="10" ry="12" fill="#7a1f2b" stroke="${INK}" stroke-width="4"/>` }[mood];
  return svg("0 0 200 240", `
    <path d="M14 240c2-60 36-80 86-80s84 20 86 80Z" fill="#231a2e" stroke="${INK}" stroke-width="5"/>
    <path d="M78 164l22 76 22-76" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M76 164l20 76M124 164l-20 76" stroke="#ffc933" stroke-width="7" fill="none"/>
    <path d="M40 92C36 26 66 14 100 14s64 12 60 78l24 92-42-20c10-40 8-70-6-84H64c-14 14-16 44-6 84l-42 20Z" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M58 40h84M50 56h100M26 170l26-10m96 0l26 10" stroke="#e5383b" stroke-width="7" stroke-dasharray="8 6" fill="none"/>
    <ellipse cx="100" cy="106" rx="45" ry="52" fill="#d89c6c" stroke="${INK}" stroke-width="5"/>
    <path d="M52 68q48-26 96 0M54 80q46-22 92 0" stroke="${INK}" stroke-width="9" fill="none" stroke-linecap="round"/>
    ${eyes(80, 120, 102, mood, 10)}
    <path d="M100 108q-6 14 2 16" stroke="#a96f47" stroke-width="4" fill="none"/>
    <path d="M100 126q-14-8-32 6 16 4 32-2 16 6 32 2-18-14-32-6Z" fill="${INK}"/>${mouth}
    <path d="M70 150q30 22 60 0l-6 14q-24 16-48 0Z" fill="${INK}" opacity=".85"/>`, "presenter");
}

/* ---------- emblems (one per game and per surprise) ---------- */
const O = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const EMBLEMS = {
  dallah: `<path d="M34 90h34l-6-20c14-14 10-30-4-34l-2-14c8-6-2-14-6-18-4 4-14 12-6 18l-2 14c-14 6-16 22-2 34Z" fill="#ffc933" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M62 40q22-2 22 18t-22 20M38 52L10 30q12 34 26 36" fill="none" stroke="#ffc933" stroke-width="9" stroke-linecap="round"/>`,
  draw: `<path d="M18 82l8-26 44-44 18 18-44 44Z" fill="#ffc933" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M18 82l8-26 18 18Z" fill="#fff6e0" stroke="${INK}" stroke-width="5"/><path d="M12 94q30-12 76-2" stroke="#2fd6b5" stroke-width="8" fill="none" stroke-linecap="round"/>`,
  quiz: `<path d="M38 92c-12-8-18-22-18-34 0-6 10-6 12 0l4 8V16c0-9 13-9 13 0v28h3V34c0-8 12-8 12 0v12h3v-7c0-7 11-7 11 0v30c0 16-8 23-12 27Z" fill="#ffd9a8" ${O}/><path d="M18 20l-8-8m58 6l8-9m6 30h11" ${O} fill="none"/>`,
  feud: `<path d="M8 66h84v24H8Z" fill="#c2272d" ${O}/><path d="M14 40h30v26H14Zm42 0h30v26H56Z" fill="#e8583e" ${O}/><path d="M14 74l8 8 8-8 8 8 8-8 8 8 8-8 8 8 8-8 8 8" stroke="#fff" stroke-width="4" fill="none"/><path d="M50 8l5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1Z" fill="#ffc933" ${O}/>`,
  mandi: `<path d="M16 46h68v26c0 14-12 22-34 22S16 86 16 72Z" fill="#39424e" ${O}/><path d="M10 40h80v10H10Z" fill="#4d5866" ${O}/><path d="M32 34c-10-8 8-14 0-24m20 24c-10-8 8-14 0-24m20 24c-10-8 8-14 0-24" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  where: `<circle cx="42" cy="42" r="30" fill="#bfeeff" ${O}/><path d="M62 64l28 28" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M62 64l28 28" stroke="#ffc933" stroke-width="8" stroke-linecap="round"/><path d="M32 36c0-16 22-15 21-2 0 8-11 8-11 17m0 9v1" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  ten: `<circle cx="50" cy="56" r="38" fill="#fff6e0" ${O}/><path d="M40 6h20M50 8v10M78 22l8-8" ${O} fill="none"/><text x="50" y="72" font-family="Lalezar" font-size="46" text-anchor="middle" fill="#e8344e">10</text>`,
  taboo: `<circle cx="50" cy="50" r="42" fill="#ffd166" ${O}/><circle cx="35" cy="38" r="6" fill="${INK}"/><circle cx="65" cy="38" r="6" fill="${INK}"/><path d="M22 66h56" ${O} fill="none"/><path d="M28 58v16m11-16v16m11-16v16m11-16v16m11-16v16" stroke="${INK}" stroke-width="4"/>`,
  atrash: `<path d="M28 40c0-42 56-42 52 0-2 18-16 18-18 34-2 22-30 24-32 4" fill="#ffd9a8" ${O}/><path d="M42 42c0-20 26-20 24 0-2 8-10 8-10 18" ${O} fill="none"/><path d="M14 14l72 74" stroke="#e8344e" stroke-width="9" stroke-linecap="round"/>`,
  roast: `<path d="M38 50l24 24-32 22-10-10Z" fill="#8e96a3" ${O}/><circle cx="62" cy="34" r="27" fill="#dfe4ea" ${O}/><path d="M43 25l28 28M53 14l29 29M41 42l14 14M48 56l30-40" stroke="${INK}" stroke-width="3" fill="none" opacity=".6"/>`,
  bluff: `<path d="M16 18q28-12 54 0v30c0 44-54 44-54 0Z" fill="#c6f432" ${O}/><path d="M52 46q24 2 42 8-18 8-42 8Z" fill="#ffc933" ${O}/><path d="M26 38h10m12 0h10M32 68q12 10 24-4" ${O} fill="none"/>`,
  liar: `<path d="M8 22q24-10 44 0v26c0 40-44 40-44 0Z" fill="#fff6e0" ${O}/><path d="M48 38q22-10 44 0v26c0 40-44 40-44 0Z" fill="#8f7bff" ${O}/><path d="M18 36h8m10 0h8M20 52q10 10 20 0M58 52h8m10 0h8M60 76q10-10 20 0" ${O} fill="none"/>`,
  x2: `<circle cx="50" cy="50" r="42" fill="#ffc933" ${O}/><text x="50" y="68" font-family="Lalezar" font-size="50" text-anchor="middle" fill="${INK}">×2</text>`,
  shield: `<path d="M50 8l36 12v26c0 24-16 38-36 48-20-10-36-24-36-48V20Z" fill="#2fd6b5" ${O}/><path d="M34 50l12 12 22-24" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round"/>`,
  grab: `<path d="M20 90V46c0-9 12-9 12 0V26c0-9 13-9 13 0V16c0-9 13-9 13 0v12c0-8 13-8 13 0v34c0 18-10 30-24 30Z" fill="#ff5d73" ${O}/><path d="M80 14l12-6m-8 24h13" ${O} fill="none"/>`,
  coin: `<circle cx="50" cy="50" r="40" fill="#ffc933" ${O}/><circle cx="50" cy="50" r="28" fill="none" ${O}/><path d="M50 32v36M40 42h20M40 58h20" ${O} fill="none"/>`,
  gift: `<path d="M14 40h72v52H14Z" fill="#e8344e" ${O}/><path d="M10 28h80v16H10Z" fill="#ff5d73" ${O}/><path d="M50 28v64" stroke="#ffc933" stroke-width="12"/><path d="M50 28C30 26 26 6 38 8s12 20 12 20c0 0 0-18 12-20s8 18-12 20Z" fill="#ffc933" ${O}/>`,
  swap: `<path d="M16 36h54V22l22 22-22 22V52H16Z" fill="#2fd6b5" ${O}/><path d="M84 72H40V62L20 78l20 16V84h44Z" fill="#ffc933" ${O}/>`,
  bolt: `<path d="M56 4L18 58h24l-8 38 46-60H54Z" fill="#ffc933" ${O}/>`,
  box: `<path d="M12 34l38-18 38 18-38 18Z" fill="#e0a15c" ${O}/><path d="M12 34v40l38 20V52Z" fill="#b97b3c" ${O}/><path d="M88 34v40L50 94V52Z" fill="#cf9150" ${O}/><text x="70" y="78" font-family="Lalezar" font-size="30" text-anchor="middle" fill="#fff">؟</text>`,
  star: `<path d="M50 6l13 28 30 4-22 21 6 31-27-15-27 15 6-31L7 38l30-4Z" fill="#ffc933" ${O}/>`,
  dare: `<path d="M22 10h56L66 40h18L34 94l10-38H22Z" fill="#ff8a3d" ${O}/>`,
  crown: `<path d="M10 78l-4-52 26 20 18-34 18 34 26-20-4 52Z" fill="#ffc933" ${O}/><path d="M10 80h80v12H10Z" fill="#e8a200" ${O}/><circle cx="50" cy="62" r="7" fill="#e8344e" ${O}/>`,
  flame: `<path d="M52 4c4 22 30 30 30 58 0 20-14 34-32 34S18 82 18 64c0-14 8-24 14-30 0 10 4 16 10 18C34 34 44 18 52 4Z" fill="#ff8a3d" ${O}/><path d="M50 50c2 14 16 16 16 30 0 8-7 14-16 14s-16-6-16-14c0-10 12-16 16-30Z" fill="#ffc933"/>`,
  card: `<rect x="20" y="8" width="60" height="84" rx="9" fill="#fff6e0" ${O}/><path d="M50 30l8 17-8 17-8-17Z" fill="#e8344e"/>`,
  eye: `<path d="M6 50q44-44 88 0-44 44-88 0Z" fill="#fff" ${O}/><circle cx="50" cy="50" r="16" fill="#4d8dff" ${O}/><circle cx="50" cy="50" r="7" fill="${INK}"/>`,
  closed: `<path d="M8 44q42 36 84 0" stroke="#fff6e0" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M22 60l-8 14m26-7l-3 16m25-16l3 16m13-23l8 14" stroke="#fff6e0" stroke-width="7" stroke-linecap="round"/>`,
};
const emblem = (k, cls = "") => svg("0 0 100 100", EMBLEMS[k] || EMBLEMS.star, "emblem " + cls);

/* ---------- sets: a full backdrop per place ---------- */
const range = n => Array.from({ length: n }, (_, i) => i);
const tri = (y, w, h, fill, flip = false) => range(Math.ceil(1920 / w) + 1).map(i => `<path d="M${i * w} ${y}l${w / 2} ${flip ? h : -h} ${w / 2} ${flip ? -h : h}Z" fill="${fill}"/>`).join("");
const beams = (color, xs) => xs.map(([x, tx], i) => `<path class="beam" style="animation-delay:${i * -1.3}s;transform-origin:${x}px -40px" d="M${x - 18} -40L${tx - 190} 1080H${tx + 190}L${x + 18} -40Z" fill="${color}" opacity=".1"/>`).join("");
const dots = (n, color) => range(n).map(i => `<circle class="twinkle" style="animation-delay:${(i % 7) * .4}s" cx="${(i * 397) % 1920}" cy="${(i * 211) % 600}" r="${2 + i % 3}" fill="${color}"/>`).join("");
/** Najdi house fronts with triangle windows */
const najd = (y, fill, win) => [[40, 260], [330, 200], [560, 320], [1100, 240], [1370, 330], [1730, 180]].map(([x, h], i) => {
  const w = 190 + (i % 3) * 40;
  return `<path d="M${x} ${y}V${y - h}${range(Math.floor(w / 40)).map(k => `l20 -26 20 26`).join("")}V${y}Z" fill="${fill}"/>` + range(3).map(k => `<path d="M${x + 34 + k * 56} ${y - h + 74}l17 -30 17 30Z" fill="${win}"/>`).join("") + `<path d="M${x + w / 2 - 26} ${y}v-70q26-34 52 0v70Z" fill="${win}" opacity=".7"/>`;
}).join("");
const floor = (y, a, b) => `<path d="M0 ${y}H1920V1080H0Z" fill="${a}"/>` + range(13).map(i => `<path d="M960 ${y - 260}L${i * 320 - 960} 1080h150Z" fill="${b}" opacity=".5"/>`).join("") + `<path d="M0 0H1920V${y}H0Z" fill="none"/>`;
const bg = (top, bottom, id) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs><rect width="1920" height="1080" fill="url(#${id})"/>`;

const SETS = {
  home: () => bg("#140c3a", "#5a1d4e", "g0") + dots(90, "#ffe9a8") + `<circle cx="1640" cy="190" r="90" fill="#fff0c2"/><circle cx="1600" cy="165" r="84" fill="#1b1040"/>` + beams("#ffd766", [[220, 700], [1700, 1200], [960, 960]]) + najd(930, "#2a1240", "#ffb627") + tri(940, 80, 40, "#e8344e") + `<path d="M0 940H1920V1080H0Z" fill="#190b26"/>` + tri(958, 80, 34, "#ffc933", true),
  quiz: () => bg("#06123f", "#10307a", "g1") + beams("#8ecbff", [[120, 500], [520, 800], [1400, 1100], [1800, 1420]]) + range(5).map(i => `<circle cx="960" cy="1250" r="${520 + i * 190}" fill="none" stroke="#ffc933" stroke-width="${5 - i * .7}" opacity="${.5 - i * .08}"/>`).join("") + range(40).map(i => `<circle class="bulb" style="animation-delay:${i % 2 * .5}s" cx="${24 + i * 48}" cy="26" r="9" fill="#ffe08a"/>`).join("") + floor(900, "#0a1a52", "#1b46a8"),
  feud: () => bg("#3c0b14", "#7c1b24", "g2") + range(9).map(i => `<path d="M${130 + i * 208} 150l36 -62 36 62Z" fill="#22060c" opacity=".8"/>`).join("") + `<path d="M960 0v96" stroke="#e8b45a" stroke-width="6"/><path d="M902 96h116l-30 66h-56Z" fill="#ffd166"/><circle cx="960" cy="190" r="190" fill="#ffd166" opacity=".12"/>` + `<path d="M0 760H1920V1080H0Z" fill="#8e1f26"/>` + range(8).map(i => `<rect x="${i * 244 + 6}" y="720" width="230" height="110" rx="40" fill="#b8323a" stroke="#4a0d12" stroke-width="8"/>`).join("") + tri(880, 60, 36, "#f6e7c8") + `<path d="M0 880H1920V910H0Z" fill="#160408"/>` + tri(910, 60, 30, "#2fd6b5", true),
  mandi: () => bg("#070716", "#38161a", "g3") + dots(120, "#fff6e0") + `<path d="M0 800Q420 620 900 770T1920 720V1080H0Z" fill="#4a1f12"/><path d="M0 900Q520 780 1060 890T1920 860V1080H0Z" fill="#2a100c"/><ellipse class="glow" cx="960" cy="960" rx="520" ry="220" fill="#ff7a1a" opacity=".3"/>` + range(14).map(i => `<circle class="ember" style="animation-delay:${i * -.55}s;animation-duration:${3 + i % 4}s" cx="${760 + (i * 131) % 400}" cy="960" r="${4 + i % 4}" fill="#ffb13d"/>`).join(""),
  where: () => bg("#04181c", "#0a3a3c", "g4") + `<path d="M-20 120L1920 -60V900L-20 260Z" fill="#c9fff2" opacity=".07"/>` + range(2).map(r => range(24).map(i => `<rect x="${i * 82 + 8}" y="${r ? 1010 : 30}" width="54" height="40" rx="8" fill="#021012"/>`).join("")).join("") + `<circle cx="180" cy="190" r="80" fill="#0d2427" stroke="#2fd6b5" stroke-width="10"/><circle cx="330" cy="230" r="54" fill="#0d2427" stroke="#2fd6b5" stroke-width="8"/>`,
  ten: () => bg("#4a1400", "#c2410c", "g5") + range(14).map(i => `<path d="M960 540L${960 + 1500 * Math.cos(i * Math.PI / 7)} ${540 + 1500 * Math.sin(i * Math.PI / 7)}L${960 + 1500 * Math.cos(i * Math.PI / 7 + .22)} ${540 + 1500 * Math.sin(i * Math.PI / 7 + .22)}Z" fill="#ff8a3d" opacity=".16"/>`).join("") + range(3).map(i => `<circle cx="960" cy="540" r="${400 + i * 150}" fill="none" stroke="#fff6e0" stroke-width="10" stroke-dasharray="6 ${30 + i * 10}" opacity=".3" class="spin" style="transform-origin:960px 540px;animation-duration:${30 + i * 15}s"/>`).join(""),
  taboo: () => bg("#1c0310", "#4c0a24", "g6") + beams("#ffe6a0", [[960, 960]]) + `<ellipse cx="960" cy="900" rx="620" ry="90" fill="#ffd166" opacity=".16"/>` + [0, 1].map(s => `<g transform="${s ? "translate(1920 0) scale(-1 1)" : ""}">` + range(5).map(i => `<path d="M${i * 62} 0h70q-10 420 ${40 - i * 8} 1080h-${70}q-30-500 -40-1080Z" fill="${i % 2 ? "#a4102f" : "#7d0a24"}"/>`).join("") + `<path d="M270 640q-110 40-260 20" stroke="#ffc933" stroke-width="22" fill="none"/></g>`).join("") + `<path d="M0 0H1920V90Q1680 150 1440 90T960 90T480 90T0 90Z" fill="#8c0c28" stroke="#ffc933" stroke-width="8"/>` + floor(940, "#2a0d0d", "#6b2a18"),
  atrash: () => bg("#12062b", "#2b0f55", "g7") + range(14).map(i => `<rect x="0" y="${60 + i * 62}" width="1920" height="20" fill="#000" opacity=".22"/>`).join("") + `<path d="M960 0v70" stroke="#777" stroke-width="8"/><path d="M880 130q80-110 160 0Z" fill="#3a3358"/><path class="swing" d="M890 132L420 1080H1500L1030 132Z" fill="#fff2b0" opacity=".12"/>`,
  roast: () => bg("#2a0a1e", "#4a1430", "g8") + range(12).map(r => range(14).map(i => `<rect x="${i * 150 - (r % 2) * 75}" y="${r * 92}" width="140" height="82" rx="6" fill="#7a2a33" opacity="${.3 + ((i * 7 + r * 3) % 5) * .06}"/>`).join("")).join("") + beams("#ff8ad1", [[260, 760], [1660, 1160]]) + floor(930, "#1d0a14", "#4a1a30"),
  liar: () => bg("#03231c", "#0d4a3a", "g9") + dots(50, "#cfeee0") + [0, 1].map(s => `<g transform="${s ? "translate(1920 0) scale(-1 1)" : ""}"><path d="M40 960c20-80 30-110 20-170h90c-10 60 0 90 20 170Z" fill="#c9962c"/><path d="M62 790q45-90 80 0Z" fill="#e0ae3c"/><path d="M150 850q90-20 120-110l-18-6q-30 70-104 82" fill="#c9962c"/><path class="smoke" d="M105 690q-30-50 0-90t0-90" stroke="#fff" stroke-width="12" fill="none" opacity=".25"/></g>`).join("") + `<path d="M0 960H1920V1080H0Z" fill="#5a1620"/>` + tri(972, 70, 30, "#ffc933") + tri(1010, 70, 30, "#fff6e0", true),
  gold: () => bg("#2b1a02", "#6b4a08", "g10") + beams("#ffe9a8", [[200, 700], [960, 960], [1720, 1220]]) + range(24).map(i => `<path class="spin" style="transform-origin:960px 420px;animation-duration:60s" d="M960 420L${960 + 1700 * Math.cos(i / 12 * Math.PI)} ${420 + 1700 * Math.sin(i / 12 * Math.PI)}L${960 + 1700 * Math.cos(i / 12 * Math.PI + .09)} ${420 + 1700 * Math.sin(i / 12 * Math.PI + .09)}Z" fill="#ffc933" opacity=".09"/>`).join("") + tri(1080, 90, 50, "#1d1102"),
};
SETS.bluff = () => bg("#0b1030", "#1c2a5e", "gbluff") + dots(50, "#e8ffc0") + beams("#c6f432", [[300, 700], [960, 960], [1620, 1220]]) + floor(940, "#0a0f2a", "#28407a");
const card2 = (inner, fill) => `<rect x="10" y="10" width="80" height="80" rx="22" fill="${fill}" ${O}/>${inner}`;
const line = (d, w = 7, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
Object.assign(EMBLEMS, {
  bomb: `<circle cx="46" cy="60" r="30" fill="#3a3550" ${O}/><path d="M60 30l12-12 10 10-12 12Z" fill="#8e96a3" ${O}/>${line("M78 22q10-14 16 0", 5, "#ffc933")}<circle cx="36" cy="50" r="7" fill="#fff" opacity=".6"/>`,
  auction: `<path d="M40 14l34 24-14 20-34-24Z" fill="#ffc933" ${O}/>${line("M46 50L16 84", 12)}<rect x="48" y="76" width="44" height="14" rx="5" fill="#e0a15c" ${O}/>`,
  password: `<circle cx="34" cy="50" r="22" fill="#4cc3ff" ${O}/><circle cx="34" cy="50" r="7" fill="${INK}"/><path d="M54 44h38v12h-8v12h-12V56H54Z" fill="#4cc3ff" ${O}/>`,
  backs: card2(`<circle cx="50" cy="36" r="13" fill="#fff6e0" ${O}/><path d="M28 80q4-30 22-30t22 30Z" fill="#fff6e0" ${O}/>`, "#2fd6b5"),
  around: card2(line("M28 46a23 23 0 0 1 42-8M72 26v14H58M72 54a23 23 0 0 1-42 8M28 74V60h14"), "#b79bff"),
  twins: `<circle cx="37" cy="50" r="27" fill="#ff8fc7" ${O}/><circle cx="63" cy="50" r="27" fill="#ffc933" opacity=".85" ${O}/>`,
  updown: card2(`<path d="M32 22l16 22H16Z" fill="#fff6e0" ${O}/><path d="M68 78L52 56h32Z" fill="#ff5d73" ${O}/>`, "#5be39a"),
  emoji: `<circle cx="50" cy="50" r="40" fill="#ffd166" ${O}/><circle cx="36" cy="42" r="6" fill="${INK}"/>${line("M58 42h14M30 62q20 22 40 0", 6)}`,
  proverb: `<path d="M10 18h80v50H46L24 86V68H10Z" fill="#8fd3ff" ${O}/><circle cx="32" cy="43" r="6" fill="${INK}"/><circle cx="50" cy="43" r="6" fill="${INK}"/><circle cx="68" cy="43" r="6" fill="${INK}"/>`,
  wave: `<path d="M8 72a42 42 0 0 1 84 0Z" fill="#ff9f5a" ${O}/>${line("M50 72L68 42", 8)}<circle cx="50" cy="72" r="8" fill="#fff6e0" ${O}/>`,
});
for (const [id, c] of Object.entries({ bomb: "#ff6a3d", auction: "#ffc933", password: "#4cc3ff", backs: "#2fd6b5", around: "#b79bff", twins: "#ff8fc7", updown: "#5be39a", emoji: "#ffd166", proverb: "#8fd3ff", wave: "#ff9f5a" }))
  SETS[id] = () => bg("#0d0a26", "#241a4e", "g_" + id) + dots(40, c) + beams(c, [[280, 640], [960, 960], [1640, 1280]]) + floor(940, "#0b0820", "#35266b");
Object.assign(EMBLEMS, {
  whoami: card2(`${line("M36 38q0-16 15-16t15 14q0 10-15 17v8", 10, "#fff6e0")}<circle cx="51" cy="76" r="7" fill="#fff6e0"/>`, "#c99bff"),
  order: `${[[14, 62, 24], [39, 44, 42], [64, 24, 62]].map(([x, y, h]) => `<rect x="${x}" y="${y}" width="22" height="${h}" rx="5" fill="#6ee7b7" ${O}/>`).join("")}`,
  closest: `<circle cx="50" cy="50" r="40" fill="#ff8f8f" ${O}/><circle cx="50" cy="50" r="24" fill="#fff6e0" ${O}/><circle cx="50" cy="50" r="9" fill="#ff5d73" ${O}/>`,
});
for (const [id, c] of Object.entries({ whoami: "#c99bff", order: "#6ee7b7", closest: "#ff8f8f" }))
  SETS[id] = () => bg("#0d0a26", "#241a4e", "g_" + id) + dots(40, c) + beams(c, [[280, 640], [960, 960], [1640, 1280]]) + floor(940, "#0b0820", "#35266b");
const stageSet = k => svg("0 0 1920 1080", (SETS[k] || SETS.home)(), "set");

/** Title art: emblem plus layered display type in the game's colour. */
const titleArt = (name, em, color, small = false) => `<div class="title ${small ? "small" : ""}" style="--c:${color}">${emblem(em)}<b data-t="${name}">${name}</b></div>`;
