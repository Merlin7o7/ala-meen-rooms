/* لوحة المملكة, TV side: the board, a turn, and story 1 (دلّة الجدّة). Money and movement rules are in
   mm-rules.js; the events are in mm-events.js; the room and the phones come from tv.js and net.js. */
"use strict";
const MM_ART = ["icons/start", "icons/points", "icons/eid", "map/stadium", "cards/duel", "cards/all", "map/mukaab", "icons/points", "map/qiddiya", "icons/eid", "map/resort", "cards/duel", "map/boulevard", "cards/all", "map/kafd", "icons/points", "map/maraya", "icons/eid", "map/jtower", "cards/duel", "map/f1", "icons/points", "map/line", "cards/all"];
const MMK = { start: "#fff6e0", points: "#ffc933", luck: "#12a982", duel: "#e0314d", all: "#7049f0", mark: "#2b7fd6" };
var MMG = null, mmPeople = [];                    // the rules object and who is playing: {id, name, hero, team, uid, seat}

const mmColor = p => MMG.S.teams ? MASCOTS[p.team].color : ["#ff5d73", "#2fd6b5", "#8f7bff", "#ffc933", "#4aa8ff", "#ff8a3d", "#7bd84a", "#ff6fd8"][mmPeople.findIndex(x => x.id === p.id) % 8];
const mmTeamName = w => MMG.S.teams ? MASCOTS[+w.slice(1)].team : mmPeople.find(x => "p" + x.id === w)?.name || "";
const mmWho = w => esc(mmTeamName(w));

/* ---------- drawing ---------- */
function mmBoard(active = []) {
  let box = $("#mmboard");
  if (!box) {
    box = document.createElement("div"); box.id = "mmboard"; $("#stage").insertBefore(box, $("#screen"));
    $("#set").innerHTML = ""; $("#set").dataset.k = "";
  }
  const S = MMG.S;
  box.innerHTML = Object.values(MAP.nodes).map(n => {
    const i = +n.id, here = S.players.filter(p => p.node === i), owner = S.owners[i];
    const flag = S.rival[i] ? `<em class="rival">برهوم</em>` : owner !== undefined ? `<em style="--c:${MMG.S.teams ? MASCOTS[+owner.slice(1)].color : mmColor(S.players.find(p => "p" + p.id === owner))}">${mmWho(owner)}</em>` : "";
    const trap = Object.prototype.hasOwnProperty.call(S.traps, i) ? `<u><img src="assets/cards/trap.webp" alt=""></u>` : "";
    const layout = here.length > 8 ? "grid list" : here.length > 6 ? "grid list" : here.length > 4 ? "grid g3" : here.length > 2 ? "grid" : "";
    return `<div class="mmtile ${active.includes(i) ? "now" : ""}" style="left:${n.left}px;top:${n.top}px;--c:${MMK[MM.TYPE[i]]}">
      <img src="assets/${MM_ART[i]}.webp" alt=""><b class="tname">${MM.NAMES[i]}</b>${flag}${trap}
      ${S.dallah === i ? `<div class="mm-dallah"><svg viewBox="0 0 100 100">${EMBLEMS.dallah}</svg><b>${AR(S.price)}</b></div>` : ""}
      <div class="crew n${here.length} ${layout}">${here.map(p => `<span style="--c:${mmColor(p)}">${hero(p.hero, "happy")}<i>${esc(p.name)}</i></span>`).join("")}</div></div>`;
  }).join("");
}
/** the top five wallets, and the three closest to the dallah */
function mmScores() {
  const S = MMG.S, rows = MMG.rank().slice(0, 5).map(w => { const x = S.wallets[w]; return `<li><b>${mmWho(w)}</b><span>${emblem("dallah")}${AR(x.dallah)}</span><small>${AR(x.money)}</small></li>`; }).join("");
  const near = MMG.steps().sort((a, b) => (a.away || MM.N) - (b.away || MM.N)).slice(0, 3)
    .map(s => `${esc(S.players.find(p => p.id === s.id).name)} <b>${AR(s.away || MM.N)}</b>`).join(" · ");
  return `<div class="mm-score"><ol>${rows}</ol><p>أقرب للدلّة (بالخانات): ${near}</p></div>`;
}
/** draw the middle of the board */
function mmShow(html, { scores = false, active } = {}) {
  mmBoard(active || []);
  $("#bar").hidden = true; $("#host")?.remove();
  view(`<div class="mm-top">الجولة ${AR(Math.min(MMG.S.round + 1, MMG.S.rounds))} من ${AR(MMG.S.rounds)}</div><div class="mm-mid">${html}${scores ? mmScores() : ""}</div>`, "mm");
}
let mmPause = ms => sleep(ms);
const mmTell = now => { if (Room.code) tell(now, { game: "mm" }); };
async function mmResult(html, ms = 4500) { mmShow(html); await Promise.race([go("يلا"), mmPause(ms)]); $("#screen .act")?.remove(); }

/* ---------- secrets and buzzers ---------- */
const mmStep = s => `m${MMG.S.round}-${s}-${Date.now().toString(36)}`;
const mmAllPhones = () => Secret.phones && mmPeople.every(p => Secret.seat(p));
/** ask some players at once, on their phones or on the screen. open = not a secret */
const mmCollect = (people, taskFor, head, secs = 15, open = false) => Secret.collect(people, taskFor, head, secs, { draw: mmShow, open });
/** a buzzer: every phone turns green at the same moment and reports its own reaction time, so a slow network is fair */
async function mmBuzz(people, label, head, delay) {
  await Secret.clear();
  const at = Net.now() + (delay ?? 2500 + rnd(3000)), step = mmStep("b"), sends = people.map(p => ({ p, at: Secret.seat(p), task: { type: "race", q: label, at } }));
  await Secret.put(sends, Math.ceil((at - Net.now()) / 1000) + 6, step);
  const got = () => Object.fromEntries(sends.map(x => [x.p.id, Room.outbox[x.at.uid]?.[x.at.seat]]).filter(([, v]) => v?.step === step).map(([k, v]) => [k, v.v === "F" ? "F" : +v.v]));
  mmShow(head);
  let full; const all = new Promise(r => full = r);
  Room.changed = () => { const d = got(); if (sends.every(x => x.p.id in d || !Room.players[x.at.uid])) full(); };
  await Promise.race([all, sleep(at - Net.now() + 6000)]);
  Room.changed = null;
  const result = got();
  await Secret.clear();
  return result;
}

/* ---------- the games' pace, for choosing the next three cards ---------- */
/** kind: two of a kind never follow each other. min: minutes, an estimate and not a measurement */
const PACE = {
  quiz: ["ask", 6], where: ["ask", 5], emoji: ["ask", 5], proverb: ["ask", 4], feud: ["guess", 6], wave: ["guess", 6],
  taboo: ["act", 6], backs: ["act", 6], password: ["words", 6], around: ["words", 5], draw: ["draw", 6],
  liar: ["bluff", 6], bluff: ["bluff", 6], atrash: ["bluff", 6], mandi: ["luck", 6], updown: ["luck", 5],
  whoami: ["ask", 6], closest: ["number", 6], order: ["sort", 6], ten: ["speed", 6], auction: ["speed", 6], bomb: ["speed", 5], roast: ["laugh", 6],
};
const isLong = id => PACE[id][1] >= 6;
/* ---------- two special rounds of the long night: a question for a free دلّة ---------- */
const DALLAH_ROUNDS = [4, 9];                                    // rounds 5 and 10
async function mmDallahQuestion() {
  const M = MMG.S, cat = pickOne(QUIZ.filter(c => c.name !== "أعلام الدول"));
  const hard = cat.list.filter(x => x.lv >= 3 && !x.img), [q] = draw("dallahq." + cat.id, hard.length ? hard : cat.list.filter(x => !x.img));
  mmShow(`${emblem("dallah", "huge")}<h1>سؤال على دلّة!</h1><p>أول جواب صح له دلّة ببلاش. جواب غلط؟ يطلع من السؤال.</p>`, { scores: true });
  Sound.sting("gold"); mmTell("سؤال على دلّة! عيونكم على التلفزيون");
  await go("اعرضوا السؤال");
  const out = new Set(); let win = null;
  while (!win && out.size < mmPeople.length) {
    const left = mmPeople.filter(x => !out.has(x.id)), card = `<p class="kicker">${cat.name}</p><div class="panel question"><h2 class="q">${q.q}</h2></div>`;
    $("#mmboard")?.remove(); view(card, "quizq"); Sound.sting("quiz");
    let p = null;
    if (mmAllPhones()) {                                          // every player has a «بس!» button
      const got = await mmBuzz(left, "بس!", card, 300);
      const first = left.filter(x => typeof got[x.id] === "number").sort((a, b) => got[a.id] - got[b.id])[0];
      view(card + `<h2>${first ? esc(first.name) + ": جاوب!" : "ما أحد ضغط"}</h2>`, "quizq");
      p = first || null;
    } else {
      if (!await ask([["أحد جاوب!", true], ["ما أحد عرف", false, "ghost"]])) break;
      const v = await ask([...left.map(x => [esc(x.name), x.id, "name"]), ["تراجع", "", "ghost"]], "names");
      if (v === "") continue;
      p = left.find(x => x.id === v);
    }
    if (!p) break;
    if (await ask([["صح ✓", true, "yes"], ["غلط ✗", false, "no"]])) win = p; else { out.add(p.id); Sound.no(); toast("غلط! ما له إعادة"); }
  }
  if (win) { MMG.W(MMG.byId(win.id)).dallah++; Sound.fanfare(); confetti(150); }
  await mmResult(`${emblem("dallah", "huge")}<h1>${win ? `دلّة لـ${mmWho(MMG.key(MMG.byId(win.id)))}!` : "راحت الدلّة!"}</h1><div class="answer">${q.a[0]}</div>`);
}

/* ---------- what an event can use ---------- */
function mmHelpers(a, b) {
  const S = MMG.S;
  return {
    a, b, players: S.players.map(p => mmPeople.find(x => x.id === p.id)), phones: mmAllPhones(),
    show: mmShow, result: mmResult, ask, collect: mmCollect, buzz: mmBuzz,
    /* everyone who still has a question left this turn, except those in the spotlight */
    audience: not => mmPeople.filter(x => MMG.byId(x.id).asked < 2 && !not.some(n => n.id === x.id)),
    pick: k => draw("mm." + k, MMC[k])[0],
    question: () => { const pool = QUIZ.filter(c => c.name !== "أعلام الدول").flatMap(c => c.list).filter(q => !q.img && q.lv < 3); return draw("mm.q", pool)[0]; },
    async askName(list, none) { const v = await ask([...list.map(p => [esc(p.name), p.id, "name"]), ...(none ? [[none, "", "ghost"]] : [])], "names"); return v === "" ? null : list.find(p => p.id === v); },
    async clock(sec, buttons) { await timed(sec, buttons.map(([l, v]) => [l, v, "gold"])); },
    secret: (p, q, word) => Secret.show([{ to: [p], q, word }], mmShow),
    hide: () => Secret.clear(),
    /* spoken answers: the host taps each correct one */
    async tally(p, cat, secs, goal) {
      let n = 0;
      mmShow(`<h2>العدّ على ${esc(p.name)}</h2><h1>${cat}</h1><div class="mm-card" id="tally">0</div>`);
      const clock = timer(secs); let over = false; clock.done.then(() => over = true);
      while (!over && n < goal) {
        const c = await Promise.race([clock.done.then(() => "time"), ask([["✓ صح", "ok", "gold"], ["خلص", "end", "ghost"]])]);
        $("#screen .act")?.remove();
        if (c !== "ok") break;
        n++; Sound.coin(); const el = $("#tally"); if (el) el.textContent = AR(n);
      }
      clock.stop();
      return n;
    },
  };
}

/* ---------- story 1: دلّة الجدّة ---------- */
const CAST = { host: "أبو مساعد", gran: "الجدة أم صالح", rival: "برهوم الفخم" };
const castFace = who => `<div class="face"><img src="assets/cards/${who}.webp" alt=""></div>`;
async function mmScene(lines) {
  for (const [who, text] of lines) {
    mmShow(`<div class="mm-scene ${who}">${castFace(who)}<h2>${CAST[who]}</h2><h1>${text}</h1></div>`);
    mmTell("عيونك على التلفزيون 👀");
    const c = await Promise.race([ask([["التالي", 1, "ghost"], ["تخطّوا المشهد", "skip", "ghost"]]), mmPause(5000)]);
    $("#screen .act")?.remove();
    if (c === "skip") break;
  }
}
/** one new rule, once, the first time it matters */
async function mmTeach(id, title, line, example) {
  if (MMG.S.seen["t." + id]) return;
  MMG.S.seen["t." + id] = 1;
  mmShow(`<h2>قاعدة جديدة</h2><h1>${title}</h1><p>${line}</p><p class="eg">مثال: ${example}</p>`);
  await Promise.race([go("فهمنا"), mmPause(9000)]); $("#screen .act")?.remove();
}
/** the host reacts to what just happened */
function react(moves, taken) {
  const S = MMG.S, lines = [], r = MMG.rank(), name = mmTeamName;
  if (taken?.stolen !== undefined) lines.push(["stolen", `انقلاب في الدقيقة التسعين! ${MM.NAMES[taken.stolen]} الحين لـ${esc(MMG.byId(taken.by).name)}!`]);
  if (taken?.freed !== undefined) lines.push(["freed", `برهوم برّا ${MM.NAMES[taken.freed]}! هدف تاريخي لـ${esc(MMG.byId(taken.by).name)}!`]);
  for (const p of S.players) if (p.choice?.startsWith("trap:")) {
    const k = p.id + ">" + p.choice.slice(5); S.lastRounds[k] = (S.lastRounds[k] || 0) + 1;
    if (S.lastRounds[k] === 2) lines.push(["derby", `${esc(p.name)} و${esc(MMG.byId(p.choice.slice(5))?.name || "")} مرة ثانية؟ هذا ديربي مو لعبة!`]);
  }
  if (r.length > 1) {
    if (S.wallets[r[0]].dallah - S.wallets[r[1]].dallah >= 2) lines.push(["gap", `فرق دلّتين لصالح ${esc(name(r[0]))}! وين الدفاع يا مجلس؟`]);
    const last = r.at(-1); S.lastRounds.last = S.lastRounds.last?.w === last ? { w: last, n: S.lastRounds.last.n + 1 } : { w: last, n: 1 };
    if (S.lastRounds.last.n === 3) lines.push(["last", `${esc(name(last))} في الأخير من 3 جولات… باقي وقت، باقي!`]);
    if (S.lastRounds.was && S.lastRounds.was !== r[0] && S.lastRounds.wasLast?.includes(r[0])) lines.push(["comeback", `من الأخير للأول! ${esc(name(r[0]))} فوق! صوتي راح!`]);
    S.lastRounds.was = r[0]; S.lastRounds.wasLast = [...(S.lastRounds.wasLast || []), last].slice(-3);
  }
  // أبو مساعد never says the same kind of line twice in one night
  const next = lines.find(([k]) => !S.seen["h." + k]);
  if (next) S.seen["h." + next[0]] = 1;
  return next?.[1];
}

/* ---------- the next mini-game: three cards, whoever is last picks ---------- */
const mmAll = () => Object.values(GAMES).filter(g => usable(g) && (S.format !== "solo" || g.solo));
/** games not played yet, across nights, so nothing repeats until everything suitable has had a turn */
function mmPool() {
  let done = store.get("mmPlayed", []), left = mmAll().filter(g => !done.includes(g.id));
  if (!left.length) { done = []; store.set("mmPlayed", done); left = mmAll(); }
  return left;
}
/** does this card play individually? a mixed night takes turns */
const mmSide = g => S.format === "solo" || (S.format === "mix" && !!g.solo && (!S.solo.at(-1) || !TEAM_TURNS.includes(g.id)));
function mmOffer(skip = []) {
  const prev = S.plan.at(-1), pace = id => PACE[id] || ["", 6];
  const score = g => Math.random() + (skip.includes(g.id) ? 10 : 0) + (prev && pace(g.id)[0] === pace(prev)[0] ? 2 : 0) + (prev && isLong(prev) && isLong(g.id) ? 1 : 0) + (S.format === "mix" && S.plan.length && mmSide(g) === !!S.solo.at(-1) ? 1.5 : 0);
  let list = mmPool().map(g => [score(g), g]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  if (list.length < 3) list = [...list, ...shuffle(mmAll().filter(g => !list.includes(g) && g.id !== prev))];
  return list.slice(0, 3);
}
async function mmPick() {
  const last = mmTeamName(MMG.rank().at(-1));
  let cards = mmOffer();
  while (true) {
    mmShow(`<h2>اللعبة الجاية</h2><h1>الاختيار عند ${esc(last)}</h1>`);
    Sound.sting("gold"); mmTell(`اختيار اللعبة الجاية عند ${last}`);
    const id = await ask([...cards.map(g => [`${emblem(g.id)}<b>${g.name}</b><small>${mmSide(g) ? "لك لحالك" : "فرق"} · ${g.tag}</small>`, g.id, "tile deal"]),
      ["كروت ثانية", "again", "ghost"], ["كل الألعاب", "all", "ghost"]], "mmdeal");
    if (id === "again") { cards = mmOffer(cards.map(g => g.id)); continue; }
    if (id === "all") {
      $("#mmboard")?.remove();
      view(`<h2>اختاروا اللعبة الجاية</h2>`, "catscreen");
      const any = await ask([...mmAll().map(g => [`${emblem(g.id)}<b>${g.name}</b><small>${g.tag}</small>`, g.id, "tile"]), ["رجوع", "", "gold wide"]], "cards grid");
      if (!any) continue;
      return any;
    }
    return id;
  }
}
/** one whole mini-game: title, instructions, play, results. Resolves with everyone's place in it */
async function mmGame() {
  S.teams.forEach(t => { t.score = 0; t.shown = 0; t.cards = []; t.armed = t.shield = false; t.streak = 0; });
  S.people.forEach(p => p.score = 0); S.hist = []; delete S.quiz;
  S.at = S.plan.length - 1;
  const id = S.plan[S.at];
  save(); mmTell("عيونك على التلفزيون 👀");
  await playRound();
  await Secret.clear();
  const row = S.recap.at(-1), solo = row.type !== "team", ranks = {};
  /* equal results share a place; nobody who scored nothing or less gets a podium */
  const place = (all, v) => v > 0 ? 1 + all.filter(x => x > v).length : 99;
  const people = live().map(p => row.people[p.id] || 0);
  for (const p of live()) ranks[p.id] = solo ? place(people, row.people[p.id] || 0) : place(row.delta, row.delta[p.team] || 0);
  store.set("mmPlayed", [...new Set([...store.get("mmPlayed", []), id])]);
  return ranks;
}

/* ---------- the quick board turn ---------- */
async function choose() {
  const S_ = MMG.S;
  await mmTeach("choice", "اختيارك السري", "كل جولة تختار بالسر: خطوتين زيادة، أو نقاط، أو كمين، أو خطوة.", "الدلّة بعد 5 خانات، وخطواتك 4؟ الحل: «خطوة زيادة».");
  const task = s => {
    const p = MMG.byId(s.id), w = MMG.W(p);
    return { type: "menu", q: `خطواتك ${AR(p.base)}`, sub: `عندك ${AR(w.money)} نقطة · دلال ${AR(w.dallah)} · الدلّة بعد ${qty(MMG.dist(p.node, S_.dallah) || MM.N, TILES)}، بـ${AR(MMG.price(p))}`,
      options: MMG.options(p).map(o => ({ id: o.id, name: o.name, note: o.note, tag: `${o.dallah ? "🏆 توصل الدلّة · " : ""}تنزل على: ${o.tile}` })) };
  };
  let people = mmPeople.filter(p => Secret.seat(p));
  const rest = mmPeople.filter(p => !Secret.seat(p));
  if (rest.length) {
    /* without a phone, only those who want something other than the points take the eyes-shut turn */
    mmShow(`<h2>مين يبي يختار بالسر؟</h2><p>الباقين ياخذون ${AR(MM.C.SAVE)} نقطة ويمشون عادي.</p>`);
    people = [...people, ...await pickPlayers(rest, "مين يبي يختار؟")];
  }
  return mmCollect(people, task, `<h1>اختاروا من جوالاتكم</h1><p>اختياركم سر لين تتحركون</p>`, 18);
}
async function buy() {
  const S_ = MMG.S, list = MMG.buyers();
  if (!list.length) return;
  const who = list.map(p => mmPeople.find(x => x.id === p.id));
  for (const p of list) p.asked = 2;
  if (list.length === 1) {
    const p = list[0], cost = MMG.price(p, p.wasta);
    let yes;
    if (Secret.seat(who[0])) yes = (await mmCollect(who, () => ({ type: "pick", q: `الدلّة بـ${AR(cost)} نقطة، ويبقى لك ${AR(MMG.W(p).money - cost)}. أكثر دلال يفوز بالسهرة. تبي تشتريها؟`, options: [{ id: "y", name: "اشترِ الدلّة" }, { id: "n", name: "لا، نقاطي تبقى معي" }] }), `${emblem("dallah", "huge")}<h1>${esc(p.name)} عند الدلّة!</h1>`, 12))[p.id] === "y";
    else { mmShow(`${emblem("dallah", "huge")}<h1>${esc(p.name)} عند الدلّة!</h1><p>تبي تشتريها بـ${AR(cost)} نقطة؟</p>`); yes = await ask([["اشترِ الدلّة", true, "gold"], ["لا", false, "ghost"]]); }
    if (!yes) return;
    MMG.sold(p, cost); Sound.fanfare(); confetti(150);
    await mmResult(`${emblem("dallah", "huge")}<h1>دلّة لـ${mmWho(MMG.key(p))}!</h1><p>الدلّة الجاية في خانة ثانية، بـ${AR(S_.price)} نقطة.</p>`);
    return;
  }
  await mmTeach("auction", "مزاد بالسر", "وصلها أكثر من لاعب؟ كل لاعب يختار مبلغه بالسر. الأعلى ياخذ الدلّة.", "نوف 400، وسعد 350. الدلّة لنوف بـ400.");
  const bids = await mmCollect(who, s => { const p = MMG.byId(s.id); return { type: "bid", q: "كم تدفع في الدلّة؟", min: MMG.price(p, p.wasta), max: MMG.W(p).money }; }, `${emblem("dallah", "huge")}<h1>مزاد بالسر!</h1><h2>${list.map(p => esc(p.name)).join(" ضد ")}</h2>`, 15);
  mmShow(`<h1>والفايز…</h1>`); await drum(1500);
  const won = MMG.auction(list, bids);
  if (won) { Sound.fanfare(); confetti(150); }
  await mmResult(`<div class="mm-steps">${list.map(p => `<i style="--c:${mmColor(p)}">${esc(p.name)} <b>${+bids[p.id] ? AR(bids[p.id]) : "انسحب"}</b></i>`).join("")}</div><h1>${won ? `الدلّة لـ${esc(MMG.byId(won.id).name)} بـ${AR(won.paid)} نقطة` : "ما أحد اشتراها. تبقى مكانها."}</h1>`);
}
async function tileResults() {
  const res = MMG.tiles();
  const many = res.length > 8, cardsIn = r => r.lines.filter(l => l[2]);
  const told = !many && res.reduce((n, r) => n + cardsIn(r).length, 0) <= 3;        // each card's explanation only while there is room
  mmShow(`<h2>وش صار في خاناتكم؟</h2><div class="mm-tiles ${many ? "many" : ""} ${many && res.reduce((n, r) => n + cardsIn(r).length, 0) > 10 ? "crowd" : ""}">${res.map(r => { const p = MMG.byId(r.id), total = r.lines.reduce((n, [, v]) => n + v, 0); return `<div style="--c:${mmColor(p)}"><b>${esc(p.name)}</b><span>${cardsIn(r).length ? cardsIn(r).map(l => Cards.chip(l[2], told)).join("") : many ? "" : r.lines.map(l => l[0]).join(" · ") || "ولا شي"}</span><em class="${total < 0 ? "bad" : ""}">${total > 0 ? "+" : total < 0 ? "−" : ""}${total ? AR(Math.abs(total)) : ""}</em></div>`; }).join("")}</div>`);
  mmTell("شوفوا خانتكم على التلفزيون 👀");
  if (res.some(r => r.trapped)) Sound.no(); else Sound.coin();
  const read = res.some(r => cardsIn(r).length) ? 6000 : 3500;
  await Promise.race([go("يلا"), mmPause(many ? Math.max(5000, read) : read)]); $("#screen .act")?.remove();
}
async function offers() {
  const list = MMG.S.players.map(p => ({ p, o: MMG.offer(p) })).filter(x => x.o);
  if (!list.length) return;
  const text = o => o.kind === "sponsor" ? `تبي ${MM.NAMES[o.node]} بـ${AR(o.cost)} نقطة؟` : `المترو إلى ${MM.NAMES[o.to]} بـ${AR(o.cost)} نقطة؟`;
  list.forEach(x => x.p.asked = 2);
  const person = x => mmPeople.find(m => m.id === x.p.id);
  const onPhone = list.filter(x => Secret.seat(person(x))), yes = {};
  if (onPhone.length) Object.assign(yes, await mmCollect(onPhone.map(person), s => { const o = onPhone.find(x => x.p.id === s.id).o; return { type: "pick", q: text(o), options: [{ id: "y", name: "إيه، أبيه" }, { id: "n", name: "لا" }] }; }, `<h1>العروض على جوالاتكم</h1><p>${onPhone.map(x => esc(x.p.name)).join("، ")}</p>`, 10));
  for (const x of list.filter(x => !onPhone.includes(x))) { mmShow(`<h1>${esc(x.p.name)}</h1><p>${text(x.o)}</p>`); yes[x.p.id] = await ask([["إيه، أبيه", "y", "gold"], ["لا", "n", "ghost"]]); }
  const done = list.filter(x => yes[x.p.id] === "y" && MMG.accept(x.p, x.o));
  if (done.length) { Sound.coin(); await mmResult(done.map(x => `<h2>${esc(x.p.name)} ${x.o.kind === "sponsor" ? `← المكان: ${MM.NAMES[x.o.node]}` : `← بالمترو إلى ${MM.NAMES[x.o.to]}`}</h2>`).join(""), 3000); }
}
/** a short bonus event, every second or third round */
async function mmEvent() {
  let ev = MMG.nextEvent();
  for (let i = 0; !eventFits(ev.ev, mmPeople.length) && i < 30; i++) ev = MMG.nextEvent();
  if (!eventFits(ev.ev, mmPeople.length)) return;
  const a = mmPeople.find(p => p.id === ev.id), rp = MMG.rivalOf(MMG.byId(ev.id)), b = rp && mmPeople.find(p => p.id === rp.id);
  const [name, art, how] = EVENT_INFO[ev.ev];
  mmShow(`<h2>حدث على اللوحة · ${esc(a.name)}</h2><img class="mm-art" src="assets/${art}.webp" alt=""><h1>${name}</h1><p>${how}</p>`, { active: [ev.node] });
  Sound.sting("gold"); mmTell(`${name}: ${how}`);
  await Promise.race([go("يلا"), mmPause(4000)]); $("#screen .act")?.remove();
  const out = await MMEVENTS[ev.ev](mmHelpers(a, b));
  await Secret.clear();
  return MMG.settle(ev, out.money, out.winner);
}
const EVENT_EVERY = () => MMG.S.short ? MM.C.EVENT_SHORT : MM.C.EVENT_FULL;
async function mmTurn(ranks) {
  const S_ = MMG.S;
  MMG.setRanks(ranks);
  mmShow(`<h2>خطواتكم من اللعبة</h2><div class="mm-steps">${S_.players.slice().sort((a, b) => b.base - a.base).map(p => `<i style="--c:${mmColor(p)}">${esc(p.name)} <b>${AR(p.base)}</b></i>`).join("")}</div>`, { scores: true });
  await Promise.race([go("يلا"), mmPause(3500)]); $("#screen .act")?.remove();
  const moves = MMG.move(await choose());
  Sound.tone(330, .1, "triangle", .16);
  mmShow(`<h1>تحركوا!</h1><div class="mm-steps">${moves.map(m => { const p = MMG.byId(m.id), c = p.choice; return `<i style="--c:${mmColor(p)}">${esc(p.name)} <b>${AR(m.n)}</b> ${c === "save" ? "أخذ النقاط" : ""}${c.startsWith("trap") ? Cards.chip("trap", false) : c.startsWith("item:") ? Cards.chip(c.slice(5), false) : c === "bold" ? Cards.chip("bold", false) : ""}</i>`; }).join("")}</div>`, { active: moves.map(m => m.to) });
  await mmPause(2500);
  await buy();
  await tileResults();
  await offers();
  const taken = (S_.round + 1) % EVENT_EVERY() === 0 && S_.round + 1 < S_.rounds ? await mmEvent() : null;
  const line = react(moves, taken);
  mmShow(line ? `<div class="mm-scene host">${castFace("host")}<h1>${line}</h1></div>` : `<h2>الترتيب</h2>`, { scores: true });
  await Promise.race([go("الجولة الجاية"), mmPause(line ? 3500 : 2500)]); $("#screen .act")?.remove();
}
async function mmTwist() {
  const S_ = MMG.S, taken = MMG.doTwist();
  await mmScene([
    ["host", "لحظة لحظة… وش هاللوحات؟ «قهوة من برهوم»؟!"],
    ["rival", `${taken.map(n => MM.NAMES[n]).join("، و")} صارت حقتي! اللي يوقف فيها يدفع رسوم خدمة… وضريبة فخامة!`],
    ...(S_.borrowed ? [["rival", `و«استلفت» دلّة من ${mmWho(S_.borrowed)}. برجّعها… يمكن.`]] : []),
    ["host", "فوزوا في حدث المكان، ويرجع لكم. يالله!"],
  ]);
}
async function mmFinale() {
  const S_ = MMG.S, boss = MMG.rivalBid(), wallets = Object.keys(S_.wallets);
  await mmScene([
    ["gran", "وصلتوا يا عيالي؟ باقي دلّتين… وبرهوم يبي يزايد."],
    ["rival", `معي ${AR(boss)}. مين يقدر يتعدّاني؟`],
    ["host", `اللي يتعدّى برهوم ياخذ دلّة. والدلّة الثانية ممنوعة على ${mmWho(MMG.rank()[0])}!`],
  ]);
  /* one bidder for each wallet: on a team night, a member with a phone if there is one */
  const bidders = wallets.map(w => { const mine = mmPeople.filter(x => MMG.key(MMG.byId(x.id)) === w); return mine.find(x => Secret.seat(x)) || mine[0]; }).filter(Boolean);
  const got = await mmCollect(bidders, s => ({ type: "bid", q: "آخر مزاد: دلّتين", min: 0, max: MMG.W(MMG.byId(s.id)).money }), `<h1>المزاد الأخير</h1><p>برهوم كتب ${AR(boss)}</p>`, 20);
  const bids = Object.fromEntries(bidders.map(s => [MMG.key(MMG.byId(s.id)), +got[s.id] || 0]));
  mmShow(`<h1>برهوم: ${AR(boss)}… والباقين؟</h1>`); await drum(2000);
  const won = MMG.finale(bids, boss);
  await mmResult(`<h1>${won.length ? won.map(x => `${mmWho(x.w)} +دلّة`).join(" · ") : "ما أحد تعدّى برهوم! ولا دلّة راحت لأحد."}</h1>`, 7000);
}
const mins = ms => Math.round(ms / 60000);
async function mmEnding() {
  const S_ = MMG.S, r = MMG.rank(), w = r[0], x = S_.wallets[w], star = [...S_.players].sort((a, b) => b.stars - a.stars)[0];
  await mmScene([
    ["gran", `الوصفة لـ${mmWho(w)}!`],
    ["host", "افتحوها! أنا ما أقدر أتنفس!"],
    ["gran", "3 حبات هيل، وورقة مكتوب فيها: «لا تطوّلون»."],
    ["rival", x.dallah > 2 ? "وأنا كنت ببيعها بمية!" : "3 حبات بس؟ وأنا طبعت عشرة آلاف كيس!"],
  ]);
  confetti(220); Sound.fanfare();
  if (!S.done) { store.set("hall", [...store.get("hall", []), { k: S_.teams ? +w.slice(1) : mmPeople.find(p => "p" + p.id === w)?.team || 0, team: mmTeamName(w), players: S_.teams ? members(+w.slice(1)).map(p => p.name) : [mmTeamName(w)], score: x.money }].slice(-30)); S.done = true; }
  S.live = false; save(); $("#menuBtn").hidden = true;
  mmShow(`<h1>${mmWho(w)}: الفوز بالسهرة!</h1><h2>${AR(x.dallah)} دلال · ${AR(x.money)} نقطة</h2>${S_.teams && star ? `<p>نجم الليلة: ${esc(star.name)}</p>` : ""}<p class="small">وقت الألعاب ${AR(mins(S_.time.game))} دقيقة · وقت اللوحة ${AR(mins(S_.time.board))}</p>`, { scores: true });
  mmTell("مبروك للفايز 🏆");
}

/* ---------- the cards, before the first round ---------- */
async function mmCards(short) {
  const list = Cards.screens(short), each = Math.min(11000, Math.floor(86000 / list.length));      // under 90 seconds
  $("#mmboard")?.remove(); $("#bar").hidden = true; setStage("home");
  mmTell("تعرّفوا على البطاقات من التلفزيون 👀");
  for (let i = 0; i < list.length; i++) {
    view(`${Cards.screen(list[i])}<div class="cardtime"><i style="animation-duration:${each}ms"></i></div><p class="dots">${list.map((_, k) => `<i class="${k === i ? "on" : ""}"></i>`).join("")}</p>`, "cardscreen");
    const turn = token;
    list[i].cards.forEach((_, k) => setTimeout(() => { if (turn === token && $("#screen.cardscreen")) { Sound.noise(.16, 2400, .16, 0, .8); Sound.tone(520 + k * 70, .09, "triangle", .14, .05); } }, k * 450 + 200));
    const c = await Promise.race([ask([[i === list.length - 1 ? "يلا نلعب" : "التالي", 1], ...(i ? [["السابق", -1, "ghost"]] : []), ["تخطّوا الكل", "skip", "ghost"]]), sleep(each).then(() => 1)]);
    $("#screen .act")?.remove();
    if (c === "skip") break;
    if (c === -1) i -= 2;
  }
  view("");
}

/* ---------- a night ---------- */
/** people added, renamed, moved or removed on the players screen */
function mmSync() {
  if (!S?.mm || !MMG) return;
  mmPeople = live();
  const list = MMG.S.players;
  for (let i = list.length - 1; i >= 0; i--) if (!mmPeople.some(p => p.id === list[i].id)) list.splice(i, 1);
  for (const p of mmPeople) {
    let x = list.find(y => y.id === p.id);
    if (!x) list.push(x = { id: p.id, node: 0, stars: 0, base: 2, jam: false, asked: 0, events: 0 });
    Object.assign(x, { name: p.name, team: p.team, hero: p.hero });
    MMG.S.wallets[MMG.key(x)] ||= { money: MM.C.START, dallah: 0, items: [], name: p.name };
  }
  const keys = list.map(x => MMG.key(x));
  for (const w of Object.keys(MMG.S.wallets)) if (!keys.includes(w)) { delete MMG.S.wallets[w]; for (const n in MMG.S.owners) if (MMG.S.owners[n] === w) delete MMG.S.owners[n]; }
}
function startMM(short) {
  Object.assign(S, { mode: "mm", len: "quick", plan: [], solo: [], at: 0, live: true, recap: [], board: null, done: false });
  mmPeople = live();
  MMG = MM.Game(mmPeople, { short, teams: S.format === "team", phones: true });
  S.mm = MMG.S; Object.assign(S.mm, { phase: "pick", ranks: null, time: { game: 0, board: 0 } });
  save(); mmRun(true);
}
async function mmRun(opening) {
  const mine = ++token;
  $("#menuBtn").hidden = false; paintBar(); setStage("home");
  mmPeople = live();
  MMG = MM.Game(mmPeople, { state: S.mm }); mmSync();
  const M = MMG.S;
  if (Room.code) Net.set(Room.path("meta/short"), !!M.short).catch(() => {});     // the phones' card guide
  let mark = Date.now(), seg = "board";
  const clockTo = next => { M.time[seg] += Date.now() - mark; mark = Date.now(); seg = next; };
  try {
    if (opening) {
      await mmScene([
        ["host", "يا هلا بالمجلس! صافرة البداية… وأنا أعصابي تعبانة!"],
        ["gran", "يا عيالي، وصفة قهوتي لصاحب أكثر دلال."],
        ["rival", "وصفة؟ حلو! الفنجال بـ45، والكيس الورقي علينا."],
      ]);
      view(`<h1>أول مرة تلعبون؟</h1><p>نعرّفكم على البطاقات قبل نبدأ، في أقل من دقيقة ونص.</p>`, "slide");
      mmTell("عيونك على التلفزيون 👀");
      if (await ask([["إيه، ورّونا البطاقات", true, "gold"], ["لا، يلا نلعب", false, ""]])) await mmCards(M.short);
      await mmTeach("how", "كيف تمشي السهرة؟", "كل جولة لعبة كاملة، وترتيبكم فيها خطواتكم. عدّيت خانة الدلّة؟ اشترِها. أكثر دلال يفوز.", "الأول 6 خطوات، والثاني 4، والثالث 3، والباقين خطوتين.");
    }
    while (M.round < M.rounds) {
      if (!M.short && DALLAH_ROUNDS.includes(M.round) && !M.seen["q" + M.round]) { await mmDallahQuestion(); M.seen["q" + M.round] = 1; save(); }
      if (M.round === M.rounds - (M.short ? 2 : 3) && !M.seen.double) {
        await mmScene([["host", M.short ? "آخر جولتين! نقاط الخانات دبل. الأخير يقدر يلحق!" : "آخر 3 جولات! نقاط الخانات دبل. الأخير يقدر يلحق!"]]);
        M.seen.double = 1; save();
      }
      if (M.round === M.twist && !M.seen.twist) { M.seen.twist = 1; await mmTwist(); save(); }
      if (M.phase === "pick") {
        const id = await mmPick(), side = mmSide(GAMES[id]);
        S.plan.push(id); S.solo.push(side); M.phase = "game"; save();
      }
      if (M.phase === "game") {
        clockTo("game"); M.ranks = await mmGame(); clockTo("board");
        M.phase = "turn"; save();
      }
      await mmTurn(M.ranks);
      M.round++; M.phase = "pick"; clockTo("board"); save();
    }
    await mmFinale();
    await mmEnding(); clockTo("board");
    if (await ask([["سهرة ثانية", true], ["ارجعوا للبداية", false, "ghost"]])) { sameFaces(); return night(); }
    home();
  } catch (e) {
    if (e instanceof Quit || mine !== token) return;
    console.error(e); view(`<h1>صار خطأ</h1><p dir="ltr">${esc(e.message)}</p><p>سهرتكم محفوظة من أول الجولة</p>`);
    await go("ارجعوا للبداية"); home();
  }
}
