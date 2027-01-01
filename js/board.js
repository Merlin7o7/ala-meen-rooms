/* The board night: one mini-game, then a board turn whose steps come from that game. State lives in S.board and
   is saved after every step, so a closed tab resumes from the same space. */
"use strict";
const DALLAH_PRICE = 300;
const B = { fast: false, skip: false };
const STEPS = [6, 4, 3], STEPS_REST = 2, EXTRA_MAX = 3, EXTRA_COST = 100;
const KIND = {
  personal: { name: "لك لحالك", color: "#12a982" },
  duel: { name: "تحدّي", color: "#e0314d" },
  everyone: { name: "للكل", color: "#7049f0" },
  points: { name: "نقاط", color: "#ffc933" },
  start: { name: "البداية", color: "#fff6e0" },
};
const SURPRISE_CAP = 2;                              // per board turn; every third turn is a quiet one
const pawnById = id => S.board.pawns.find(p => p.id === id);
const wait = ms => sleep(B.skip ? 40 : B.fast ? ms / 3 : ms);
const perPlayer = () => true;                       // everyone has their own character, teams or not

/* ---------- setting up ---------- */
function newBoard() {
  const order = S.people.map(p => ({ id: p.id, name: p.name, team: p.team, hero: p.hero, node: "0", events: 0, skip: false, bonus: false, lastBad: false }));
  S.board = { area: MAP.name, round: 0, pawns: order, spaces: {}, dallah: "12", moves: null, earned: {}, winners: [], phase: "game", double: false, seen: [], actor: null };
  for (const n of Object.values(MAP.nodes)) if (n.mark || ["personal", "duel", "everyone"].includes(n.type))
    S.board.spaces[n.id] = { type: n.type, sid: n.mark || newSurprise(n.type) };
  S.teams.forEach(t => { t.dallah = 0; t.score = 200; });
  S.people.forEach(p => { p.dallah = 0; p.score = 200; });
}

/* ---------- drawing ---------- */
function showBoard() {
  if (!$("#boardlayer")) {
    const layer = document.createElement("div"); layer.id = "boardlayer";
    layer.innerHTML = `<div id="spaces"></div><div id="pawns"></div><div id="labels"></div>`;
    $("#stage").insertBefore(layer, $("#screen"));
  }
  $("#stage").classList.add("onboard");
  $("#set").innerHTML = ""; $("#set").dataset.k = "";
  paintSpaces(); paintPawns();
}
const hideBoard = () => { $("#boardlayer")?.remove(); $("#boardctl")?.remove(); $("#stage").classList.remove("onboard"); };
/** light up the tile something is happening on */
function follow(id) { document.querySelectorAll(".btile.now").forEach(x => x.classList.remove("now")); $(`.btile[data-node="${id}"]`)?.classList.add("now"); }
const overview = () => follow(null);

function paintSpaces() {
  const box = $("#spaces");
  if (!box) return;
  let tiles = "", names = "";
  for (const n of Object.values(MAP.nodes)) {
    const sp = S.board.spaces[n.id], kind = KIND[n.type];
    const s = !n.mark && sp && SURPRISES.find(x => x.id === sp.sid);
    const art = s ? "icons/" + s.icon : n.art, label = s ? s.name : n.label;
    const at = `left:${n.left}px;top:${n.top}px;--c:${kind.color}`;
    tiles += `<div class="btile ${n.corner ? "big" : ""} ${n.mark ? "mark" : ""}" data-node="${n.id}" style="${at}"><img src="assets/${art}.webp" alt=""></div>`;
    names += `<div class="space-name ${label.length > 11 ? "long" : ""} ${["points", "start"].includes(n.type) ? "dark" : ""}" style="${at}">${label}</div>`;
  }
  const d = MAP.nodes[S.board.dallah];
  box.innerHTML = tiles;
  // names sit on their own layer above the characters, so a name is never hidden
  $("#labels").innerHTML = `${names}<div class="dallah" style="left:${d.left + 6}px;top:${d.top + 6}px"><svg viewBox="0 0 100 100">${EMBLEMS.dallah}</svg><b>${AR(DALLAH_PRICE)}</b></div>`;
}
/** where each character stands: its own tile if there's room, else spread into the stage. Never on a name. */
function places() {
  const strips = Object.values(MAP.nodes).map(n => ({ l: n.left, r: n.left + MAP.tw, t: n.top + MAP.th - MAP.strip, b: n.top + MAP.th }));
  const taken = [], out = {};
  const on = (x, y) => Object.values(MAP.nodes).find(n => x > n.left && x < n.left + MAP.tw && y > n.top && y < n.top + MAP.th);
  const crowd = {};
  for (const p of S.board.pawns) (crowd[p.node] ||= []).push(p);
  // small groups claim their own tile first; big crowds flow round them
  for (const [id, list] of Object.entries(crowd).sort((a, b) => a[1].length - b[1].length)) {
    const n = MAP.nodes[id], ay = n.top + 140;
    list.forEach((p, i) => {
      const ax = n.x + (list.length === 2 ? (i ? -48 : 48) : 0);
      let best = null, cost = 1e9;
      for (let x = 46; x <= MAP.w - 46; x += 18) for (let y = 140; y <= MAP.h - 20; y += 18) {
        const yy = y === 140 + 18 * Math.round((ay - 140) / 18) ? ay : y;
        let c = Math.abs(x - ax) + Math.abs(yy - ay) * 1.3;
        const t = on(x, yy - 60);
        if (t && t !== n) c += 20;
        // crowds spread along the ring, not into the middle
        if (x > MAP.tw && x < MAP.w - MAP.tw && yy - 70 > MAP.th && yy - 70 < MAP.h - MAP.th) c += 900;
        if (c >= cost) continue;
        if (taken.some(q => Math.abs(q.x - x) < 76 && Math.abs(q.y - yy) < 160)) continue;
        if (strips.some(s => x - 40 < s.r && x + 40 > s.l && yy - 138 < s.b && yy + 18 > s.t + 2)) continue;
        cost = c; best = { x, y: yy };
      }
      best ||= { x: ax, y: ay };
      taken.push(best); out[p.id] = best;
    });
  }
  return out;
}
function paintPawns(moods = {}) {
  const box = $("#pawns");
  if (!box) return;
  const at = places();
  for (const p of S.board.pawns) {
    let el = box.querySelector(`[data-pawn="${p.id}"]`);
    if (!el) { el = document.createElement("div"); el.dataset.pawn = p.id; box.appendChild(el); }
    const mood = moods[p.id] || "plain", { x, y } = at[p.id];
    if (el.dataset.mood !== mood + p.team) { el.dataset.mood = mood + p.team; el.innerHTML = `<i></i>${hero(p.hero, mood)}<b>${esc(p.name)}</b>`; }
    el.className = `pawn walk-${HEROES[p.hero % 8].walk} ${el.classList.contains("walking") ? "walking" : ""} ${el.classList.contains("turn") ? "turn" : ""} ${p.skip ? "asleep" : ""}`;
    el.style.cssText = `left:${x}px;top:${y}px;--c:${color(p.team)};z-index:${Math.round(y)}`;
  }
}
const pawnEl = p => $(`#pawns [data-pawn="${p.id}"]`);

/* ---------- the middle stage: team scores, each player's score and rank, and whatever is happening ---------- */
const tag = p => `<div class="ptag" style="--c:${color(p.team)}">${hero(p.hero, "plain")}<div><b>${esc(p.name)}</b><small>${esc(T(p.team).name)}</small></div></div>`;
const teamRow = () => (soloNight() ? [] : S.teams).map((t, k) => `<div class="tchip" data-team="${k}" style="--c:${color(k)}">${mascot(k, "happy")}<div><b>${esc(t.name)}</b><span>${AR(t.score)}</span></div><u>${emblem("dallah")}${AR(t.dallah || 0)}</u>${t.cards.map((c, i) => `<button data-power="${k}.${i}" title="${POWERS[c]}">${emblem(c)}</button>`).join("")}</div>`).join("");
function paintTeams() {
  const row = $("#screen .teamrow");
  if (!row) return;
  row.innerHTML = teamRow();
  row.querySelectorAll("[data-power]").forEach(b => b.onclick = () => usePower(...b.dataset.power.split(".").map(Number)));
}
const playerList = () => `<ol class="players">${personRank().map((p, i, all) => `<li style="--c:${color(p.team)}"><em>${AR(all.findIndex(q => q.score === p.score && q.dallah === p.dallah) + 1)}</em><b>${esc(p.name)}</b><span>${AR(p.score)}</span></li>`).join("")}</ol>`;
function hud(top = "", mid = "") {
  const planning = mid.includes('class="moves');
  view(`${planning ? "" : `<div class="teamrow"></div>`}${top ? `<div class="hudtop">${top}</div>` : ""}${mid || playerList()}`, "boardhud");
  paintTeams();
}
/** something is happening to one player */
function panel(p, html) { follow(p.node); hud("", `<div class="bpanel"><div class="turnname" style="--c:${color(p.team)}">دور ${esc(p.name)}</div>${html}</div>`); }
/** a result that moves on by itself; the host can tap to go sooner */
async function beat(label = "كمّلوا", ms = 3200) {
  await Promise.race([go(label), sleep(B.skip ? 1200 : B.fast ? ms / 2 : ms)]);
  $("#screen .act")?.remove();
}
/** points won or lost on the board (no streaks or cards, which belong to the mini-games). The player who earned
    or paid them gets them on their own score; a whole-team result goes to every member. */
function boardPoints(k, v, who) {
  const t = T(k);
  if (v < 0 && t.shield) { t.shield = false; toast(`درع ${t.name} صدّها!`); return 0; }
  who ||= S.board.pawns.find(p => p.id === S.board.actor && p.team === k);
  v = Math.max(v, -(who ? S.people[who.id].score : t.score));
  if (!v) return 0;
  const got = {};
  if (who) credit(S.people[who.id], v, got); else share(k, v, got);
  v = Math.max(v, -t.score);
  t.score += v; S.hist.push({ change: { [k]: v }, people: got, why: "اللوحة" }); v > 0 ? Sound.coin() : Sound.no(); fly(k, v); paintBar();
  return v;
}

/* ---------- moving ---------- */
/** the next tile round the ring */
const nextNode = node => MAP.nodes[node].next[0];
/** one surprise moving one pawn */
async function walk(p, n) {
  while (n-- > 0) {
    p.node = nextNode(p.node);
    pawnEl(p)?.classList.add("walking"); follow(p.node); paintPawns(); Sound.tone(280 + Math.random() * 90, .09, "triangle", .16, 0, 160);
    await wait(300);
    if (p.node === S.board.dallah) await offerDallah(p);
  }
  pawnEl(p)?.classList.remove("walking");
}
/** walk backwards, never past the start */
async function back(p, n) {
  while (n-- > 0 && p.node !== "0") {
    p.node = String(+p.node - 1);
    pawnEl(p)?.classList.add("walking"); follow(p.node); paintPawns(); Sound.tone(220, .09, "triangle", .16, 0, 140);
    await wait(300);
  }
  pawnEl(p)?.classList.remove("walking");
}
/** everybody moves at once, one tile per beat, so sixteen take no longer than two */
async function moveAll() {
  const bd = S.board;
  overview(); hud(`<h1>تحركوا!</h1>`);
  while (bd.pawns.some(p => bd.moves[p.id].left > 0)) {
    for (const p of bd.pawns) {
      const m = bd.moves[p.id];
      if (!m.left) continue;
      p.node = nextNode(p.node);
      m.left--;
      if (p.node === bd.dallah && !bd.passed.includes(p.id)) bd.passed.push(p.id);
      pawnEl(p)?.classList.toggle("walking", m.left > 0);
    }
    paintPawns(); Sound.tone(320 + Math.random() * 120, .08, "triangle", .14, 0, 180);
    save(); await wait(380);
  }
}
function stepsBetween(a, b) {
  let front = [a], seen = new Set(front);
  for (let d = 0; front.length; d++) {
    if (front.includes(b)) return d;
    front = front.flatMap(id => MAP.nodes[id].next).filter(id => !seen.has(id) && seen.add(id));
  }
  return 99;
}
function moveDallah() {
  const ok = Object.keys(MAP.nodes).filter(id => id !== "0" && stepsBetween(S.board.dallah, id) >= 6 && !S.board.pawns.some(p => p.node === id));
  S.board.dallah = pickOne(ok.length ? ok : ["12"]);
  paintSpaces();
}
async function offerDallah(p) {
  const t = T(p.team);
  if (S.people[p.id].score < DALLAH_PRICE) { panel(p, `${emblem("dallah", "huge")}<h2>وصلتوا الدلّة، ونقاطكم أقل من ${AR(DALLAH_PRICE)}</h2>`); Sound.ooh(); await beat("للأسف…", 2200); hud(tag(p)); return; }
  panel(p, `${emblem("dallah", "huge")}<h1>الدلّة الذهبية!</h1><p>الدلّة بـ${AR(DALLAH_PRICE)} نقطة. تبون تشترونها؟</p>`); Sound.sting("gold");
  if (!await ask([["اشتروا الدلّة", true, "gold"], ["لا، خلّوا النقاط", false, "ghost"]])) { hud(tag(p)); return; }
  boardPoints(p.team, -DALLAH_PRICE, p); t.dallah++; S.people[p.id].dallah++; paintBar();
  S.board.dallah_bought = (S.board.dallah_bought || 0) + 1;
  paintPawns({ [p.id]: "happy" }); confetti(150); Sound.fanfare();
  panel(p, `${emblem("dallah", "huge")}<h1>${esc(soloNight() ? p.name : t.name)}: ${AR(soloNight() ? S.people[p.id].dallah : t.dallah)} دلال</h1><p>الدلّة تنتقل لخانة ثانية…</p>`); await beat("كمّلوا", 2000);
  moveDallah(); overview(); hud(); await wait(1400); follow(p.node); hud(tag(p));
}

/* ---------- landing ---------- */
/** points tiles resolve together; only a couple of tiles stop the game each turn, the rest just pay 50 */
async function landAll() {
  const bd = S.board, quick = [], cap = bd.round % 3 === 2 ? 0 : SURPRISE_CAP;
  // whoever has had the fewest events goes first, so it isn't always the same people
  bd.lands.sort((a, b) => pawnById(a).events - pawnById(b).events || Math.random() - .5);
  while (bd.lands.length) {
    const p = pawnById(bd.lands[0]), sp = bd.spaces[p.node];
    if (sp && bd.stops < cap) {
      bd.stops++; p.events++;
      follow(p.node); pawnEl(p)?.classList.add("turn");
      await springSurprise(p, p.node);
      pawnEl(p)?.classList.remove("turn");
    } else { const v = p.node === "0" ? 100 : 50; boardPoints(p.team, v, p); quick.push(p); }
    bd.lands.shift(); paintPawns(); paintSpaces(); save();
  }
  if (quick.length) {
    overview(); paintPawns(Object.fromEntries(quick.map(p => [p.id, "happy"])));
    hud(`<h1>${cap ? "" : "جولة هادية: "}+${AR(50)} لـ${quick.length === bd.pawns.length ? "الكل" : "الباقين"}</h1>`); Sound.coin(); await beat("كمّلوا", 2600);
  }
}

async function boardRules() {
  setStage("gold");
  view(`${titleArt("لوحة " + MAP.name, "dallah", "#ffc933")}<p class="goal">اجمعوا أكثر دلال. تعادلتوا؟ أكثر نقاط يفوز.</p><ol class="steps" style="--c:#ffc933"><li>العبوا اللعبة. ترتيبكم هو خطواتكم: ${AR(STEPS[0])} للأول، ${AR(STEPS[1])} للثاني، ${AR(STEPS[2])} للثالث، ${AR(STEPS_REST)} للباقين.</li><li>لكم تشترون لين ${AR(EXTRA_MAX)} خطوات زيادة بالنقاط.</li><li>عدّيتوا الدلّة ومعكم ${AR(DALLAH_PRICE)} نقطة؟ لكم تشترونها.</li></ol>
    <p class="score">أخضر لك لحالك · أحمر تحدّي · بنفسجي للكل · أصفر نقاط · كل مكان له لعبة خاصة</p><p class="special">الأخير له خطوة زيادة ببلاش. والأول يدفع أكثر على الخطوة.</p>`, "teach");
  await go("ابدأوا اللعب");
}

/* ---------- one board turn: show the steps earned, let players buy more, move everyone, resolve ---------- */
/** steps from the last game: by the team's place in it, plus one for whoever is last overall */
function earnSteps(gains) {
  const scores = [...new Set(Object.values(gains).filter(v => v > 0))].sort((a, b) => b - a), out = {};
  const behind = soloNight() ? [personRank().at(-1)] : members(trailer());
  for (const p of S.people) {
    const place = scores.indexOf(gains[p.id]);                  // players who tie share the better place
    out[p.id] = STEPS[place] ?? STEPS_REST;
    if (behind.includes(p) && out[p.id] < STEPS[0]) out[p.id]++;
  }
  return out;
}
/** the leader pays more: the leading team, or the leading player on an individual night */
const stepCost = p => (soloNight() ? p.id === personRank()[0].id : p.team === leader()) ? EXTRA_COST * 1.5 : EXTRA_COST;
async function planMoves() {
  const bd = S.board, spent = {};
  const paint = () => {
    hud("", `<div class="moves n${Math.min(16, bd.pawns.length)}"><h1>كم خطوة؟</h1><div class="movegrid">${bd.pawns.map(p => {
      const m = bd.moves[p.id], n = m.base + m.extra, cost = stepCost(p);
      return `<div style="--c:${color(p.team)}">${hero(p.hero, m.base >= STEPS[0] ? "happy" : "plain")}<b>${esc(p.name)}</b><em>${m.base ? AR(n) : "يريّح"}</em>${m.base ? `<span><button data-less="${p.id}" ${m.extra ? "" : "disabled"}>−</button><button data-more="${p.id}" ${m.extra < EXTRA_MAX && S.people[p.id].score >= cost ? "" : "disabled"}>+١ (${AR(cost)})</button></span>` : ""}</div>`;
    }).join("")}</div></div>`);
    const on = (sel, fn) => document.querySelectorAll(sel).forEach(b => b.onclick = () => { fn(pawnById(+Object.values(b.dataset)[0])); Sound.tone(600, .05, "square", .08); paint(); addGo(); });
    on("[data-more]", p => { const c = stepCost(p); spent[p.id] = (spent[p.id] || []).concat(-boardPoints(p.team, -c, p)); bd.moves[p.id].extra++; save(); });
    on("[data-less]", p => { boardPoints(p.team, spent[p.id]?.pop() || 0, p); bd.moves[p.id].extra--; save(); });
  };
  let done;
  const finished = new Promise(r => done = r), addGo = () => ask([["تحركوا!", 1, "gold wide"]]).then(done);
  paint(); addGo();
  await finished;
}
async function boardTurn() {
  const bd = S.board;
  if (!$("#boardlayer")) { await wipe(`<p>${bd.moves ? "كمّلوا اللوحة" : "وقت الحركة"}</p><h1>لوحة ${MAP.name}</h1>`, "#2b3470", null, "gold"); }
  showBoard(); paintBar(); boardControls(); overview();
  try {
    if (!bd.moves) {
      bd.moves = Object.fromEntries(bd.pawns.map(p => [p.id, { base: p.skip ? 0 : (bd.earned[p.id] ?? STEPS_REST) + (p.bonus ? 3 : 0), extra: 0 }]));
      bd.pawns.forEach(p => { p.skip = false; p.bonus = false; });
      Object.assign(bd, { stage: "plan", passed: [], lands: [], stops: 0 }); save();
    }
    if (bd.stage === "plan") {
      await planMoves();
      for (const p of bd.pawns) { const m = bd.moves[p.id]; m.left = m.base + m.extra; }
      bd.stage = "move"; save();
    }
    if (bd.stage === "move") {
      await moveAll();
      bd.lands = bd.pawns.filter(p => bd.moves[p.id].base + bd.moves[p.id].extra > 0).map(p => p.id);
      bd.stage = "dallah"; save();
    }
    if (bd.stage === "dallah") {
      // whoever walked past it gets the offer, in order, until somebody buys it
      const where = bd.dallah;
      while (bd.passed.length && bd.dallah === where) { const p = pawnById(bd.passed.shift()); follow(where); await offerDallah(p); save(); }
      bd.stage = "land"; save();
    }
    await landAll();
    bd.moves = null; bd.round++; save();
    overview(); hud(`<h1>خلصت اللوحة</h1>`); await beat("يلا", 2200);
  } finally { $("#boardctl")?.remove(); B.skip = false; }
}
function boardControls() {
  $("#boardctl")?.remove();
  const el = document.createElement("div"); el.id = "boardctl";
  el.innerHTML = `<button data-fast class="${B.fast ? "on" : ""}">أسرع ×٣</button><button data-skip>تخطّوا الحركة</button>`;
  el.querySelector("[data-fast]").onclick = e => { B.fast = !B.fast; e.target.classList.toggle("on", B.fast); };
  el.querySelector("[data-skip]").onclick = e => { B.skip = true; e.target.classList.add("on"); };
  $("#stage").appendChild(el);
}
/** after the mini-game: its result becomes this turn's steps, and the winners take a card */
function boardReward() {
  const { delta, people } = S.recap.at(-1), best = Math.max(...delta);
  const winners = !soloNight() && best > 0 ? teamIds().filter(k => delta[k] === best) : [];
  Object.assign(S.board, { winners, earned: earnSteps(people) });
  for (const k of winners) if (T(k).cards.length < 3) T(k).cards.push(pickOne(Object.keys(POWERS)));
  paintBar();
}
