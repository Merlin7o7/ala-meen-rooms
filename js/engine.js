/* The show engine: storage, sound, timing, host buttons, scoring and the score bar. */
"use strict";
const $ = s => document.querySelector(s);
const FAST = new URLSearchParams(location.search).has("fast");   // test mode: waits 20x shorter
const AR = n => String(n);                                        // one kind of number everywhere: 1 2 3
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** Arabic counting: qty(3, POINTS) -> «3 نقاط», qty(2, …) -> «نقطتين» */
const qty = (n, [one, two, few, many]) => { const m = Math.abs(n) % 100; return n === 1 ? one : n === 2 ? two : `${AR(n)} ${m >= 3 && m <= 10 ? few : many}`; };
const POINTS = ["نقطة وحدة", "نقطتين", "نقاط", "نقطة"], TILES = ["خانة وحدة", "خانتين", "خانات", "خانة"], TIMES = ["مرة وحدة", "مرتين", "مرات", "مرة"];
const pickOne = a => a[rnd(a.length)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- storage (the show still runs without it) ---------- */
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem("alameen.rooms." + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("alameen.rooms." + k, JSON.stringify(v)); } catch {} },
};
let used = store.get("used", {});
/** n items from a list, never repeating until the list is used up, across nights. */
function draw(key, list, n = 1) {
  let seen = new Set(used[key] || []);
  const id = x => typeof x === "object" ? JSON.stringify(x) : String(x);
  let fresh = list.filter(x => !seen.has(id(x)));
  if (fresh.length < n) { seen = new Set(); fresh = [...list]; }
  const picked = shuffle(fresh).slice(0, n);
  picked.forEach(x => seen.add(id(x)));
  used[key] = [...seen]; store.set("used", used);
  return picked;
}

/* ---------- sound, all synthesised ---------- */
const Sound = {
  ctx: null, on: true, noiseBuf: null,
  unlock() {
    try {
      this.ctx ||= new (window.AudioContext || window.webkitAudioContext)(); this.ctx.resume();
      if (!this.noiseBuf) { const n = this.ctx.sampleRate * 2, b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; this.noiseBuf = b; }
    } catch {}
  },
  tone(f, t = .15, type = "triangle", vol = .2, when = 0, slide = 0) {
    if (!this.on || !this.ctx) return;
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), at = c.currentTime + when;
    o.type = type; o.frequency.setValueAtTime(f, at);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, at + t);
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.001, at + t);
    o.connect(g).connect(c.destination); o.start(at); o.stop(at + t);
  },
  noise(t, freq, vol, when = 0, q = 1) {
    if (!this.on || !this.ctx || !this.noiseBuf) return;
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), at = c.currentTime + when;
    s.buffer = this.noiseBuf; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.001, at + t);
    s.connect(f).connect(g).connect(c.destination); s.start(at, Math.random()); s.stop(at + t);
  },
  notes(list, step, type = "triangle", vol = .2, len = .22) { list.forEach((f, i) => f && this.tone(f, len, type, vol, i * step)); },
  tap() { this.tone(620, .05, "square", .06); },
  tick() { this.tone(1100, .03, "square", .09); },
  thud(w = 0) { this.tone(130, .25, "sine", .6, w, 40); this.noise(.12, 200, .3, w); },
  drumroll(sec = 1.2) { for (let t = 0; t < sec; t += .055) this.noise(.07, 260 + t * 90, .12 + t / sec * .25, t, 2); this.thud(sec); this.noise(.9, 6000, .18, sec, .5); },
  whoosh() { this.noise(.45, 900, .25, 0, .6); this.tone(180, .4, "sine", .12, 0, 900); },
  yes() { this.notes([659, 784, 988, 1319], .07, "triangle", .22); this.clap(.6); },
  no() { this.tone(196, .35, "sawtooth", .16, 0, 130); this.tone(147, .5, "sawtooth", .16, .22, 90); },
  time() { this.notes([330, 0, 330, 0, 262], .12, "square", .14, .2); },
  clap(sec = 1.4) { for (let i = 0; i < sec * 45; i++) this.noise(.03, 1200 + Math.random() * 2600, .05 + Math.random() * .09, Math.random() * sec, 1.5); },
  ooh() { [196, 247, 294].forEach(f => this.tone(f, .8, "sine", .12, 0, f * .8)); this.noise(.8, 600, .06, 0, 4); },
  coin() { this.tone(988, .08, "square", .08); this.tone(1319, .22, "square", .08, .07); },
  sting(k) {
    const S_ = { quiz: [392, 523, 659, 784], feud: [330, 415, 494, 659], mandi: [220, 262, 311, 440], where: [587, 0, 554, 784], ten: [523, 523, 523, 1047], taboo: [440, 370, 440, 587], atrash: [311, 294, 277, 415], draw: [523, 494, 587, 659], roast: [392, 466, 392, 622], liar: [349, 415, 523, 494], gold: [523, 659, 784, 1047] }[k] || [392, 494, 587, 784];
    this.whoosh(); this.thud(.1); this.notes(S_, .14, "sawtooth", .09, .3); this.notes(S_.map(f => f * 2), .14, "triangle", .1, .3); this.thud(.62);
  },
  fanfare() { this.notes([523, 523, 523, 659, 0, 587, 659, 784, 0, 1047], .16, "sawtooth", .08, .35); this.notes([262, 0, 262, 330, 0, 294, 330, 392, 0, 523], .16, "triangle", .2, .4); this.clap(3); },
};

/* ---------- cancellable waiting ---------- */
class Quit extends Error {}
let token = 0;                                     // bumping it cancels every pending wait
const alive = t => { if (t !== token) throw new Quit(); };
async function sleep(ms) { const t = token; await new Promise(r => setTimeout(r, FAST ? ms / 20 : ms)); alive(t); }

/* ---------- state ---------- */
let S = null;
const T = k => S.teams[k];
const teamIds = () => S.teams.map((_, k) => k);
const ranking = () => teamIds().sort((a, b) => (T(b).dallah || 0) - (T(a).dallah || 0) || T(b).score - T(a).score);
const leader = () => ranking()[0];
const trailer = () => ranking().at(-1);
const others = k => teamIds().filter(i => i !== k);
const save = () => store.set("night", S);
const color = k => MASCOTS[k].color;
const stat = (k, name, n = 1) => T(k).stats[name] = (T(k).stats[name] || 0) + n;
/** next member of a team, round robin */
const nextPlayer = k => { const t = T(k); if (!t.players.length) return t.name; return t.players[t.turn++ % t.players.length]; };

/* ---------- players: everyone has their own score, beside their team's ---------- */
const soloNight = () => S.format === "solo";                    // individual only: no team winner
const members = k => live().filter(p => p.team === k);
const personRank = () => [...live()].sort((a, b) => (b.dallah || 0) - (a.dallah || 0) || b.score - a.score);
function credit(p, v, got) { const d = Math.max(v, -p.score); if (d) { p.score += d; got[p.id] = (got[p.id] || 0) + d; } return d; }
/** a team's points, won or lost, count for every member. Capped, so a team betting its whole total on the last
    question can't decide the individual title by itself */
const SHARE_MAX = 600;
function share(k, v, got = {}) { const d = Math.max(-SHARE_MAX, Math.min(SHARE_MAX, v)); for (const p of members(k)) credit(p, d, got); return got; }
/** points won by players on their own; their team collects them too */
function soloAward(points, why = "") {
  const change = {}, got = {};
  for (const [id, raw] of Object.entries(points)) {
    const p = S.people[+id];
    let v = Math.round(raw * (raw > 0 ? S.mult || 1 : 1) / 10) * 10;
    if (!v || !(v = credit(p, v, got))) continue;
    const t = T(p.team), d = Math.max(v, -t.score);
    t.score += d; change[p.team] = (change[p.team] || 0) + d;
  }
  if (Object.keys(got).length) { S.hist.push({ change, people: got, why }); Sound.coin(); }
  paintBar(); save();
  return got;
}

/* ---------- stage ---------- */
function setStage(k) { hideBoard(); $("#mmboard")?.remove(); const e = $("#set"); if (e.dataset.k !== k) { e.dataset.k = k; e.innerHTML = stageSet(k); } }
function view(html, cls = "") {
  const s = $("#screen");
  s.className = cls; s.innerHTML = html;
}
const plate = (k, mood = "happy", extra = "") => `<div class="who" style="--c:${color(k)}">${mascot(k, mood)}<b>${esc(T(k).name)}</b>${extra}</div>`;

/* presenter commentary */
const SAID = new Set();
function say(kind, who = "", mood) {
  const old = $("#host"); old?.remove();
  const fresh = (BANTER[kind] || BANTER.ok).filter(l => !SAID.has(l));
  if (!fresh.length) return; // better quiet than the same line twice
  const pick = pickOne(fresh), line = pick.replaceAll("{x}", who);
  SAID.add(pick);
  const el = document.createElement("div");
  el.id = "host";
  el.innerHTML = `${presenter(mood || BANTER_MOOD[kind] || "happy")}<div class="bubble">${esc(line)}</div>`;
  $("#screen").appendChild(el);
}

/* ---------- host buttons ---------- */
/** buttons: [label, value, cls]. Resolves with the value of the one pressed. */
function ask(buttons, cls = "") {
  const t = token;
  return new Promise((res, rej) => {
    const bar = document.createElement("div");
    bar.className = "act " + cls;
    buttons.forEach(([label, value, kind], i) => {
      const b = document.createElement("button");
      b.innerHTML = label; b.className = kind || (i ? "" : "gold"); b.dataset.n = i + 1;
      b.onclick = () => { if (t !== token) return rej(new Quit()); Sound.unlock(); Sound.tap(); bar.remove(); res(value); };
      bar.appendChild(b);
    });
    $("#screen").appendChild(bar);
  });
}
const go = (label = "كمّلوا") => ask([[label, true, "gold"]]);
const teamButton = (k, label) => [`${mascot(k, "happy")}<span>${label || esc(T(k).name)}</span>`, k, "team t" + k];
/** one tap on a team. none = label for "nobody" */
const askTeam = (list = teamIds(), none) => ask([...list.map(k => teamButton(k)), ...(none ? [[none, -1, "ghost"]] : [])], "teams");
/** one tap on a name */
const askName = (names, none) => ask([...names.map(n => [esc(n), n, "name"]), ...(none ? [[none, null, "ghost"]] : [])], "names");

/* ---------- countdown ring ---------- */
function timer(sec) {
  const t = token, el = document.createElement("button");
  el.className = "ring";
  el.innerHTML = `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle class="arc" cx="60" cy="60" r="52" pathLength="100"/></svg><b>${AR(Math.ceil(sec))}</b><small>وقّف</small>`;
  $("#screen").appendChild(el);
  let left = sec, last = performance.now(), paused = false, done = false, resolve, bed = 0, step = 0;
  const promise = new Promise(r => resolve = r);
  const end = () => { if (done) return; done = true; clearInterval(h); el.remove(); };
  const h = setInterval(() => {
    const now = performance.now();
    if (t !== token || !el.isConnected) return end();
    if (!paused) left -= (now - last) / 1000 * (FAST ? 20 : 1);
    last = now;
    const whole = Math.max(0, Math.ceil(left));
    if (!paused && now - bed > (whole <= 5 ? 250 : whole <= 15 ? 420 : 620)) { bed = now; Sound.tone([98, 98, 117, 87][step++ % 4], .22, "sine", .22, 0, 70); if (step % 2) Sound.noise(.04, 5000, .05, .2, 3); }
    el.querySelector("b").textContent = AR(whole);
    el.querySelector(".arc").style.strokeDashoffset = 100 - Math.max(0, left / sec) * 100;
    if (el.dataset.w !== String(whole)) { el.dataset.w = whole; if (whole <= 5 && whole > 0 && !paused) Sound.tick(); el.classList.toggle("hot", whole <= 5); }
    if (left <= 0) { end(); Sound.time(); resolve(); }
  }, 60);
  el.onclick = () => { paused = !paused; el.classList.toggle("paused", paused); el.querySelector("small").textContent = paused ? "كمّل" : "وقّف"; };
  return { done: promise, stop: end, left: () => Math.max(0, left), pause: v => { paused = v; }, add: s => { left += s; } };
}
/** Buttons racing a countdown: returns the button's value, or "time". */
async function timed(sec, buttons, cls) {
  const clock = timer(sec), pressed = ask(buttons, cls);
  const r = await Promise.race([clock.done.then(() => "time"), pressed]);
  clock.stop(); $("#screen .act")?.remove();
  return r;
}

/* ---------- effects ---------- */
function confetti(n = 110, colors = ["#ffc933", "#ff5d73", "#2fd6b5", "#8f7bff", "#fff6e0"]) {
  const box = $("#fx");
  for (let i = 0; i < n; i++) {
    const e = document.createElement("i");
    e.className = "bit";
    e.style.cssText = `left:${rnd(1920)}px;background:${pickOne(colors)};animation-delay:${Math.random() * .7}s;animation-duration:${1.8 + Math.random() * 1.8}s;width:${10 + rnd(16)}px`;
    box.appendChild(e); setTimeout(() => e.remove(), 4500);
  }
}
const flash = c => { const e = document.createElement("div"); e.className = "flash"; e.style.background = c; $("#fx").appendChild(e); setTimeout(() => e.remove(), 500); };
/** a full-screen transition with the next thing's title art */
async function wipe(inner, c, set, sting) {
  const w = $("#wipe");
  w.style.setProperty("--c", c); w.innerHTML = `<i></i><i></i><div>${inner}</div>`; w.className = "go";
  Sound.sting(sting || set);
  await sleep(750); if (set) setStage(set); view("");
  await sleep(1150); w.className = ""; w.innerHTML = "";
}
async function drum(ms = 1300) { Sound.drumroll(ms / 1000 - .1); document.body.classList.add("drum"); try { await sleep(ms); } finally { document.body.classList.remove("drum"); } }
/** big stamp: right, wrong, time, stolen */
function stamp(text, kind) {
  const c = { yes: "#2fd673", no: "#ff4d5e", gold: "#ffc933" }[kind];
  flash(c); kind === "no" ? Sound.no() : Sound.yes(); if (kind !== "no") confetti(90);
  return `<div class="stamp ${kind}">${text}</div>`;
}

/* ---------- scoring ---------- */
/**
 * Apply points to teams. Handles the surprise multiplier, the boost for a far-behind team, each team's
 * armed double and shield, and the winning streak. Records history for undo.
 */
function award(points, why = "") {
  const change = {};
  for (const [key, raw] of Object.entries(points)) {
    const k = +key, t = T(k);
    let v = raw;
    if (!v) continue;
    if (v > 0) {
      v *= S.mult || 1;
      if (S.boost === k) v *= 1.5;
      if (t.armed) { v *= 2; t.armed = false; toast(`دبل لـ${t.name} ✓`); }
      t.streak++;
      if (t.streak === 3) { v += 100; t.streak = 0; toast(`3 ورا بعض لـ${t.name}! 100 نقطة زيادة`); stat(k, "streaks"); }
    } else {
      if (t.shield) { t.shield = false; toast(`درع ${t.name} صدّها!`); continue; }
      t.streak = 0;
    }
    v = Math.round(v / 10) * 10;
    v = Math.max(v, -t.score);
    if (!v) continue;
    t.score += v; change[k] = v; t.stats.best = Math.max(t.stats.best || 0, v);
    // temporary alliance: the partner gets half of what this team wins
    if (v > 0 && S.ally?.includes(k)) { const p = S.ally.find(x => x !== k), half = Math.round(v / 20) * 10; T(p).score += half; change[p] = (change[p] || 0) + half; }
  }
  if (Object.keys(change).length) {
    const got = {};
    for (const [k, v] of Object.entries(change)) share(+k, v, got);
    S.hist.push({ change, people: got, why }); Sound.coin();
    for (const [k, v] of Object.entries(change)) fly(+k, v);
  }
  paintBar(); save();
  return change;
}
function fly(k, v) {
  const onBoard = $("#stage").classList.contains("onboard");
  const card = $(onBoard ? `.tchip[data-team="${k}"]` : `#bar [data-team="${k}"]`); if (!card) return;
  const e = document.createElement("div");
  e.className = "fly " + (v > 0 ? "up" : "down");
  e.textContent = (v > 0 ? "+" : "−") + AR(Math.abs(v));
  if (onBoard) { const st = $("#stage").getBoundingClientRect(), r = card.getBoundingClientRect(), z = st.width / 1920; e.style.left = (r.left - st.left + r.width / 2) / z + "px"; e.style.top = (r.bottom - st.top) / z + "px"; e.style.bottom = "auto"; }
  else e.style.left = card.offsetLeft + card.offsetWidth / 2 + "px";
  $("#fx").appendChild(e); setTimeout(() => e.remove(), 1500);
  card.classList.remove("bump"); void card.offsetWidth; card.classList.add("bump");
}
function undo() {
  const last = S.hist.pop();
  if (!last) return toast("ما فيه نقاط ترجع");
  for (const [k, v] of Object.entries(last.change)) T(+k).score = Math.max(0, T(+k).score - v);
  for (const [id, v] of Object.entries(last.people || {})) S.people[+id].score = Math.max(0, S.people[+id].score - v);
  paintBar(); save(); toast("رجّعنا آخر نقاط");
}
function toast(text) { document.querySelectorAll(".toast").forEach(x => x.remove()); const e = document.createElement("div"); e.className = "toast"; e.textContent = text; $("#fx").appendChild(e); setTimeout(() => e.remove(), 2200); }

/* ---------- the broadcast score bar, with power cards ---------- */
const POWERS = { x2: "دبل", shield: "درع", grab: "خطفة" };
function paintBar() {
  const bar = $("#bar");
  if (!S || !S.live || $("#stage").classList.contains("onboard")) { bar.hidden = true; if (S?.live) paintTeams(); return; }
  bar.hidden = false;
  if (soloNight()) {                                            // the four leading players
    bar.innerHTML = personRank().slice(0, 4).map((p, i) => `<div class="card" style="--c:${color(p.team)}">${hero(p.hero, i ? "plain" : "happy")}<div class="nm"><b>${esc(p.name)}</b><span>${AR(p.score)}</span>${S.board ? `<u>${emblem("dallah")}${AR(p.dallah || 0)}</u>` : ""}</div></div>`).join("");
    return;
  }
  const top = ranking()[0], tie = S.teams.filter(t => t.score === T(top).score).length > 1;
  bar.innerHTML = S.teams.map((t, k) => `<div class="card ${t.armed ? "armed" : ""}" data-team="${k}" style="--c:${color(k)}">
    ${mascot(k, t.score === 0 || tie ? "sly" : k === top ? "happy" : k === trailer() ? "sad" : "sly")}
    <div class="nm">${k === top && !tie && t.score ? emblem("crown", "crown") : ""}<b>${esc(t.name)}</b><span data-score="${k}">${AR(t.shown ?? t.score)}</span>${S.board ? `<u>${emblem("dallah")}${AR(t.dallah || 0)}</u>` : ""}</div>
    <div class="powers">${t.cards.map((c, i) => `<button data-power="${k}.${i}" title="${POWERS[c]}">${emblem(c)}</button>`).join("")}${t.shield ? `<i>${emblem("shield")}</i>` : ""}${t.streak === 2 ? `<i>${emblem("flame")}</i>` : ""}</div></div>`).join("");
  S.teams.forEach((t, k) => countUp(bar.querySelector(`[data-score="${k}"]`), t));
  bar.querySelectorAll("[data-power]").forEach(b => b.onclick = () => usePower(...b.dataset.power.split(".").map(Number)));
}
function countUp(el, t) {
  const from = t.shown ?? t.score, to = t.score, start = performance.now();
  t.shown = to;
  if (from === to) return;
  const step = now => { const p = Math.min(1, (now - start) / 800); el.textContent = AR(Math.round((from + (to - from) * p) / 10) * 10); if (p < 1 && el.isConnected) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function usePower(k, i) {
  if (document.querySelector("#power")) return;
  const card = T(k).cards[i], text = { x2: "نقاطكم الجاية دبل.", shield: "أول خصم أو خطفة عليكم ما تمشي.", grab: "تاخذون 150 نقطة من المتصدر." }[card];
  const box = document.createElement("div");
  box.id = "power";
  box.innerHTML = `<div style="--c:${color(k)}">${emblem(card)}<h2>${esc(T(k).name)}: ${POWERS[card]}</h2><p>${text}</p><button class="gold" data-yes>استعملوها</button><button data-no>لا، خلّوها</button></div>`;
  box.querySelector("[data-no]").onclick = () => box.remove();
  box.querySelector("[data-yes]").onclick = () => {
    box.remove();
    if (card === "grab") {
      const target = ranking().find(x => x !== k);
      if (T(k).score >= T(target).score) return toast("الخطفة من اللي قدّامكم بس");
      T(k).cards.splice(i, 1);
      if (T(target).shield) { T(target).shield = false; toast(`درع ${T(target).name} صدّها!`); Sound.no(); }
      else { const v = Math.min(150, T(target).score); T(target).score -= v; T(k).score += v; S.hist.push({ change: { [target]: -v, [k]: v }, people: share(k, v, share(target, -v)), why: "خطفة" }); Sound.coin(); paintBar(); fly(target, -v); fly(k, v); toast(`${T(k).name} خطفوا من ${AR(v)}!`); }
    } else {
      T(k).cards.splice(i, 1);
      if (card === "x2") T(k).armed = true; else T(k).shield = true;
      Sound.yes(); toast(`${T(k).name}: بطاقة ${POWERS[card]} شغّالة`);
    }
    stat(k, "powers"); paintBar(); save();
  };
  $("#stage").appendChild(box);
}
