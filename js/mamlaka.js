/* لوحة المملكة, TV side: the board, a turn, and story 1 (دلّة الجدّة). Money and movement rules are in
   mm-rules.js; the events are in mm-events.js; the room and the phones come from tv.js and net.js. */
"use strict";
const MM_ART = ["icons/start", "icons/points", "icons/eid", "map/stadium", "icons/points", "icons/points", "map/mukaab", "icons/points",
  "map/qiddiya", "icons/eid", "map/resort", "icons/points", "map/boulevard", "icons/points", "map/kafd", "icons/points",
  "map/maraya", "icons/eid", "map/jtower", "icons/points", "map/f1", "icons/points", "map/line", "icons/points"];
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
    const trap = Object.prototype.hasOwnProperty.call(S.traps, i) ? `<u>🚨</u>` : "";
    const shown = here.slice(0, here.length > 4 ? 3 : 4);
    return `<div class="mmtile ${active.includes(i) ? "now" : ""}" style="left:${n.left}px;top:${n.top}px;--c:${MMK[MM.TYPE[i]]}">
      <img src="assets/${MM_ART[i]}.webp" alt=""><b class="tname">${MM.NAMES[i]}</b>${flag}${trap}
      ${S.dallah === i ? `<div class="mm-dallah"><svg viewBox="0 0 100 100">${EMBLEMS.dallah}</svg><b>${AR(S.price)}</b></div>` : ""}
      <div class="crew n${shown.length}">${shown.map(p => `<span style="--c:${mmColor(p)}">${hero(p.hero, "happy")}<i>${esc(p.name)}</i></span>`).join("")}${here.length > shown.length ? `<span class="more">+${AR(here.length - shown.length)}</span>` : ""}</div></div>`;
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
  view(`<div class="mm-top">الجولة ${AR(Math.min(MMG.S.round + 1, MMG.S.rounds))} من ${AR(MMG.S.rounds)}</div><div class="mm-mid">${html}${scores ? mmScores() : ""}</div>`, "mm");
}
const mmPause = ms => sleep(ms);
const mmTell = now => tell(now, { game: "mm" });
async function mmResult(html, ms = 4500) { mmShow(html); await Promise.race([go("يلا"), mmPause(ms)]); $("#screen .act")?.remove(); }

/* ---------- phones ---------- */
const mmStep = s => `m${MMG.S.round}-${s}-${Date.now().toString(36)}`;
async function mmSend(people, taskFor, secs, step) {
  const until = Net.now() + secs * 1000, boxes = {};
  for (const s of people) (boxes[s.uid] ||= {})[s.seat] = { step, until, secs, ...taskFor(s) };
  await Promise.all(Object.entries(boxes).map(([uid, v]) => Net.set(Room.path(`inbox/${uid}`), v)));
  return boxes;
}
const mmClear = boxes => Promise.all(Object.keys(boxes).map(uid => Net.remove(Room.path(`inbox/${uid}`))));
/** ask some players something at once; returns {playerId: answer}. Moves on when all answered or time is up. */
async function mmCollect(people, taskFor, head, secs = 15) {
  if (!people.length || !MMG.S.phones) return {};
  const step = mmStep("c"), boxes = await mmSend(people, taskFor, secs, step);
  const got = () => Object.fromEntries(people.map(s => [s.id, Room.outbox[s.uid]?.[s.seat]]).filter(([, v]) => v?.step === step).map(([k, v]) => [k, v.v]));
  mmShow(`${head}<div class="mm-done" id="mmdone"></div>`);
  const clock = timer(secs);
  let full; const all = new Promise(r => full = r);
  const paint = () => {
    const done = got(), el = $("#mmdone");
    if (!el) return;
    el.innerHTML = people.map(s => `<i class="${s.id in done ? "ok" : ""} ${Room.players[s.uid]?.on === false ? "off" : ""}">${esc(s.name)}</i>`).join("");
    showWaiting(people.filter(s => !(s.id in done)).map(s => s.name));
    if (people.every(s => s.id in done || !Room.players[s.uid])) full();
  };
  Room.changed = paint; paint();
  await Promise.race([all, clock.done, ask([["كمّلوا بدونهم", 1, "ghost"]])]);
  $("#screen .act")?.remove(); clock.stop(); Room.changed = null; showWaiting([]);
  const result = got();
  await mmClear(boxes);
  return result;
}
/** a buzzer: every phone turns green at the same moment and reports its own reaction time, so a slow network is fair */
async function mmBuzz(people, label, head, delay) {
  const at = Net.now() + (delay ?? 2500 + rnd(3000)), step = mmStep("b"), boxes = await mmSend(people, () => ({ type: "race", q: label, at }), Math.ceil((at - Net.now()) / 1000) + 6, step);
  const got = () => Object.fromEntries(people.map(s => [s.id, Room.outbox[s.uid]?.[s.seat]]).filter(([, v]) => v?.step === step).map(([k, v]) => [k, v.v === "F" ? "F" : +v.v]));
  mmShow(head);
  let full; const all = new Promise(r => full = r);
  Room.changed = () => { const d = got(); if (people.every(s => s.id in d || !Room.players[s.uid])) full(); };
  await Promise.race([all, sleep(at - Net.now() + 6000)]);
  Room.changed = null;
  const result = got();
  await mmClear(boxes);
  return result;
}

/* ---------- what an event can use ---------- */
function mmHelpers(a, b) {
  const S = MMG.S, secrets = {};
  return {
    a, b, players: S.players.map(p => mmPeople.find(x => x.id === p.id)), phones: S.phones,
    show: mmShow, result: mmResult, ask, collect: mmCollect, buzz: mmBuzz,
    /* everyone who still has a question left this turn, except those in the spotlight */
    audience: not => mmPeople.filter(x => MMG.byId(x.id).asked < 2 && !not.some(n => n.id === x.id)),
    pick: k => draw("mm." + k, MMC[k])[0],
    question: () => { const pool = QUIZ.filter(c => c.name !== "أعلام الدول").flatMap(c => c.list).filter(q => !q.img && q.lv < 3); return draw("mm.q", pool)[0]; },
    async askName(list, none) { const v = await ask([...list.map(p => [esc(p.name), p.id, "name"]), ...(none ? [[none, "", "ghost"]] : [])], "names"); return v === "" ? null : list.find(p => p.id === v); },
    async clock(sec, buttons) { await timed(sec, buttons.map(([l, v]) => [l, v, "gold"])); },
    async secret(p, q, word) { secrets[p.id] = await mmSend([p], () => ({ type: "secret", q, word }), 90, mmStep("s")); },
    async hide(p) { if (secrets[p.id]) await mmClear(secrets[p.id]); },
    /* spoken answers: the host taps each correct one */
    async tally(p, cat, secs, goal) {
      let n = 0;
      mmShow(`<h2>${esc(p.name)} يعدد</h2><h1>${cat}</h1><div class="mm-card" id="tally">٠</div>`);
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
const CAST = { host: ["🎙️", "أبو مساعد"], gran: ["👵", "الجدة أم صالح"], rival: ["🤵", "برهوم الفخم"] };
async function mmScene(lines) {
  for (const [who, text] of lines) {
    mmShow(`<div class="mm-scene ${who}"><div class="face">${CAST[who][0]}</div><h2>${CAST[who][1]}</h2><h1>${text}</h1></div>`);
    Net.uid && MMG.S.phones && mmTell("عيونك على التلفزيون 👀");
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
    if (S.lastRounds.last.n === 3) lines.push(["last", `${esc(name(last))} في الأخير من ٣ جولات… باقي وقت، باقي!`]);
    if (S.lastRounds.was && S.lastRounds.was !== r[0] && S.lastRounds.wasLast?.includes(r[0])) lines.push(["comeback", `من الأخير للأول! ${esc(name(r[0]))} فوق! صوتي راح!`]);
    S.lastRounds.was = r[0]; S.lastRounds.wasLast = [...(S.lastRounds.wasLast || []), last].slice(-3);
  }
  // أبو مساعد never says the same kind of line twice in one night
  const next = lines.find(([k]) => !S.seen["h." + k]);
  if (next) S.seen["h." + next[0]] = 1;
  return next?.[1];
}

/* ---------- one turn ---------- */
const SIDE_LINE = "أسرع جواب صح يمشي أكثر: ٦، بعدين ٤، بعدين ٣. والباقين خطوتين.";
async function stepsGame() {
  const S = MMG.S, q = draw("mm.steps", QUIZ.filter(c => c.name !== "أعلام الدول").flatMap(c => c.list).filter(x => !x.img && x.lv === 1))[0];
  const opts = shuffle(q.a), people = mmPeople;
  let order = [];
  if (S.phones) {
    const got = await mmCollect(people, () => ({ type: "quiz", q: q.q, options: opts }), `<h2>${SIDE_LINE}</h2><h1>${q.q}</h1>`, 10);
    order = Object.entries(got).map(([id, v]) => { const [i, ms] = v.split(":").map(Number); return { id, ok: opts[i] === q.a[0], ms }; }).filter(x => x.ok).sort((a, b) => a.ms - b.ms).map(x => x.id);
  } else {
    mmShow(`<h2>${SIDE_LINE}</h2><h1>${q.q}</h1><p>المضيف يختار أول ٣ جاوبوا صح</p>`);
    while (order.length < 3) {
      const left = people.filter(p => !order.includes(p.id));
      const v = await ask([...left.map(p => [esc(p.name), p.id, "name"]), ["خلص", "", "ghost"]], "names");
      if (v === "") break;
      order.push(v);
    }
  }
  MMG.setSteps(order);
  mmShow(`<h2>الجواب: ${AR(q.a[0])}</h2><div class="mm-steps">${S.players.slice().sort((a, b) => b.base - a.base).map(p => `<i style="--c:${mmColor(p)}">${esc(p.name)} <b>${AR(p.base)}</b></i>`).join("")}</div>`, { scores: true });
  await mmPause(3500);
}
async function choose() {
  const S = MMG.S;
  if (!S.phones) return Object.fromEntries(S.players.map(p => [p.id, "none"]));
  await mmTeach("choice", "اختيارك السري", "كل جولة تختار من جوالك: خطوتين زيادة، أو نقاط، أو ساهر، أو خطوة.", "الدلّة بعد ٥ خانات، وخطواتك ٤؟ الحل: «خطوة زيادة».");
  return mmCollect(mmPeople, s => {
    const p = MMG.byId(s.id), w = MMG.W(p);
    return { type: "menu", q: `خطواتك ${AR(p.base)}`, sub: `عندك ${AR(w.money)} نقطة · دلال ${AR(w.dallah)} · الدلّة بعد ${qty(MMG.dist(p.node, S.dallah) || MM.N, TILES)}، بـ${AR(MMG.price(p))}`,
      options: MMG.options(p).map(o => ({ id: o.id, name: o.name, note: o.note, tag: `${o.dallah ? "🏆 توصل الدلّة · " : ""}تنزل على: ${o.tile}` })) };
  }, `<h1>اختاروا من جوالاتكم</h1><p>اختياركم سر لين تتحركون</p>`, 18);
}
async function buy() {
  const S = MMG.S, list = MMG.buyers();
  if (!list.length) return;
  const who = list.map(p => mmPeople.find(x => x.id === p.id));
  for (const p of list) p.asked = 2;
  if (list.length === 1) {
    const p = list[0], cost = MMG.price(p, p.wasta);
    let yes;
    if (S.phones) yes = (await mmCollect(who, () => ({ type: "pick", q: `الدلّة بـ${AR(cost)} نقطة، ويبقى لك ${AR(MMG.W(p).money - cost)}. أكثر دلال يفوز بالسهرة. تبي تشتريها؟`, options: [{ id: "y", name: "اشترِ الدلّة" }, { id: "n", name: "لا، نقاطي تبقى معي" }] }), `${emblem("dallah", "huge")}<h1>${esc(p.name)} عند الدلّة!</h1>`, 12))[p.id] === "y";
    else { mmShow(`${emblem("dallah", "huge")}<h1>${esc(p.name)} عند الدلّة!</h1><p>تبي تشتريها بـ${AR(cost)} نقطة؟</p>`); yes = await ask([["اشترِ الدلّة", true, "gold"], ["لا", false, "ghost"]]); }
    if (!yes) return;
    MMG.sold(p, cost); Sound.fanfare(); confetti(150);
    await mmResult(`${emblem("dallah", "huge")}<h1>دلّة لـ${mmWho(MMG.key(p))}!</h1><p>الدلّة الجاية في خانة ثانية، بـ${AR(S.price)} نقطة.</p>`);
    return;
  }
  if (!S.phones) { mmShow(`<h1>مين وصل أول؟</h1>`); const v = await ask([...who.map(p => [esc(p.name), p.id, "name"]), ["ما أحد يبيها", "", "ghost"]], "names"); if (v) { const p = MMG.byId(v); MMG.sold(p, MMG.price(p)); await mmResult(`<h1>دلّة لـ${esc(p.name)}!</h1>`); } return; }
  await mmTeach("auction", "مزاد بالسر", "وصلها أكثر من لاعب؟ كل لاعب يكتب مبلغه بالسر. الأعلى ياخذ الدلّة.", "نوف ٤٠٠، وسعد ٣٥٠. الدلّة لنوف بـ٤٠٠.");
  const bids = await mmCollect(who, s => { const p = MMG.byId(s.id); return { type: "bid", q: "كم تدفع في الدلّة؟", min: MMG.price(p, p.wasta), max: MMG.W(p).money }; }, `${emblem("dallah", "huge")}<h1>مزاد بالسر!</h1><h2>${list.map(p => esc(p.name)).join(" ضد ")}</h2>`, 15);
  mmShow(`<h1>والفايز…</h1>`); await drum(1500);
  const won = MMG.auction(list, bids);
  if (won) { Sound.fanfare(); confetti(150); }
  await mmResult(`<div class="mm-steps">${list.map(p => `<i style="--c:${mmColor(p)}">${esc(p.name)} <b>${+bids[p.id] ? AR(bids[p.id]) : "انسحب"}</b></i>`).join("")}</div><h1>${won ? `الدلّة لـ${esc(MMG.byId(won.id).name)} بـ${AR(won.paid)} نقطة` : "ما أحد اشتراها. تبقى مكانها."}</h1>`);
}
async function tileResults() {
  const res = MMG.tiles(), S = MMG.S;
  mmShow(`<h2>وش صار في خاناتكم؟</h2><div class="mm-tiles ${res.length > 8 ? "many" : ""}">${res.map(r => { const p = MMG.byId(r.id), total = r.lines.reduce((n, [, v]) => n + v, 0); return `<div style="--c:${mmColor(p)}"><b>${esc(p.name)}</b><span>${res.length > 8 ? (r.trapped ? "🚨" : "") : r.lines.map(l => l[0]).join(" · ") || "ولا شي"}</span><em class="${total < 0 ? "bad" : ""}">${total > 0 ? "+" : total < 0 ? "−" : ""}${total ? AR(Math.abs(total)) : ""}</em></div>`; }).join("")}</div>`);
  S.phones && mmTell("شوفوا خانتكم على التلفزيون 👀");
  if (res.some(r => r.trapped)) Sound.no(); else Sound.coin();
  await Promise.race([go("يلا"), mmPause(res.length > 8 ? 9000 : 6000)]); $("#screen .act")?.remove();
}
async function offers() {
  const S = MMG.S, list = S.players.map(p => ({ p, o: MMG.offer(p) })).filter(x => x.o);
  if (!list.length) return;
  if (list.some(x => x.o.kind === "sponsor")) await mmTeach("sponsor", "المكان يصير لك", `ادفع ${AR(MM.C.SPONSOR)} نقطة والمكان لك. كل ما وقف عنده غيرك، لك ${AR(MM.C.RENT)}.`, "القدية لك، ووقف عندها ٣: لك ١٨٠ نقطة.");
  const text = o => o.kind === "sponsor" ? `تبي ${MM.NAMES[o.node]} بـ${AR(o.cost)} نقطة؟` : `المترو إلى ${MM.NAMES[o.to]} بـ${AR(o.cost)} نقطة؟`;
  list.forEach(x => x.p.asked = 2);
  let yes = {};
  if (S.phones) yes = await mmCollect(list.map(x => mmPeople.find(m => m.id === x.p.id)), s => { const o = list.find(x => x.p.id === s.id).o; return { type: "pick", q: text(o), options: [{ id: "y", name: "إيه، أبيه" }, { id: "n", name: "لا" }] }; }, `<h1>العروض على جوالاتكم</h1><p>${list.map(x => esc(x.p.name)).join("، ")}</p>`, 10);
  else for (const x of list) { mmShow(`<h1>${esc(x.p.name)}</h1><p>${text(x.o)}</p>`); yes[x.p.id] = await ask([["إيه، أبيه", "y", "gold"], ["لا", "n", "ghost"]]); }
  const done = list.filter(x => yes[x.p.id] === "y" && MMG.accept(x.p, x.o));
  if (done.length) { Sound.coin(); await mmResult(done.map(x => `<h2>${esc(x.p.name)} ${x.o.kind === "sponsor" ? `← المكان: ${MM.NAMES[x.o.node]}` : `← بالمترو إلى ${MM.NAMES[x.o.to]}`}</h2>`).join(""), 3000); }
}
async function show_() {
  const S = MMG.S;
  /* in no-phones mode only the spoken games can be drawn */
  let ev = MMG.nextEvent();
  for (let i = 0; !S.phones && !NO_PHONE_EVENTS.includes(ev.ev) && i < 30; i++) ev = MMG.nextEvent();
  const a = mmPeople.find(p => p.id === ev.id), rp = MMG.rivalOf(MMG.byId(ev.id)), b = rp && mmPeople.find(p => p.id === rp.id);
  const [name, art, how] = EVENT_INFO[ev.ev];
  mmShow(`<h2>لعبة الجولة · ${esc(a.name)}</h2><img class="mm-art" src="assets/${art}.webp" alt=""><h1>${name}</h1><p>${how}</p>`, { active: [ev.node] });
  Sound.sting("gold"); S.phones && mmTell(`${name}: ${how}`);
  await Promise.race([go("يلا"), mmPause(6000)]); $("#screen .act")?.remove();
  const out = await MMEVENTS[ev.ev](mmHelpers(a, b));
  const taken = MMG.settle(ev, out.money, out.winner);
  return taken;
}
async function mmTurn() {
  const S = MMG.S;
  if (S.round === 2) await mmTeach("rounds3", "الأماكن للبيع", "من الحين، لكم تشترون الأماكن.", "وقفت على مكان فاضي؟ العرض يجيك على جوالك.");
  await stepsGame();
  await mmTeach("dallah", "الدلّة", "وصلت خانتها أو عدّيتها؟ لك تشتريها. المتصدر يدفع ٢٠٠ زيادة إذا عنده دلّة. الأخير يدفع ١٥٠ أقل.", `سعرها ${AR(S.price)} نقطة، ويزيد ${AR(MM.C.RAISE)} بعد كل بيعة.`);
  const choices = await choose();
  const moves = MMG.move(choices);
  Sound.tone(330, .1, "triangle", .16);
  mmShow(`<h1>تحركوا!</h1><div class="mm-steps">${moves.map(m => { const p = MMG.byId(m.id), c = p.choice; return `<i style="--c:${mmColor(p)}">${esc(p.name)} <b>${AR(m.n)}</b> ${c === "bold" ? "خطوتين زيادة" : c === "save" ? "أخذ النقاط" : c.startsWith("trap") ? "ساهر" : c.startsWith("item") ? "غرض" : ""}</i>`; }).join("")}</div>`, { active: moves.map(m => m.to) });
  await mmPause(4500);
  if (Object.keys(S.traps).length) await mmTeach("trap", "الساهر", "«ساهر» يحط كاميرا قدّام لاعب ثاني. لو وقف عندها، يدفع لك.", "لاعب مشى خطواته العادية: صاده الساهر. زاد أو نقص خطوة: نجا.");
  await buy();
  await tileResults();
  await offers();
  const taken = await show_();
  const line = react(moves, taken);
  mmShow(line ? `<div class="mm-scene host"><div class="face">${CAST.host[0]}</div><h1>${line}</h1></div>` : `<h2>الترتيب</h2>`, { scores: true });
  await Promise.race([go("الجولة الجاية"), mmPause(line ? 6000 : 4000)]); $("#screen .act")?.remove();
}
async function mmTwist() {
  const S = MMG.S, taken = MMG.doTwist();
  await mmScene([
    ["host", "لحظة لحظة… وش هاللوحات؟ «قهوة من برهوم»؟!"],
    ["rival", `${taken.map(n => MM.NAMES[n]).join("، و")} صارت حقتي! اللي يوقف فيها يدفع رسوم خدمة… وضريبة فخامة!`],
    ...(S.borrowed ? [["rival", `و«استلفت» دلّة من ${mmWho(S.borrowed)}. برجّعها… يمكن.`]] : []),
    ["host", "فوزوا في لعبة المكان، ويرجع لكم. يالله!"],
  ]);
  if (!S.short && S.phones) await mmTeach("extras", "المترو والأغراض", "الأغراض من خانات «حظك». والمترو بين الزوايا الأربع.", "معك «قهوة»؟ اختارها، وتمشي خطوتين زيادة.");
}
async function mmFinale() {
  const S = MMG.S, boss = MMG.rivalBid(), wallets = Object.keys(S.wallets);
  await mmScene([
    ["gran", "وصلتوا يا عيالي؟ باقي دلّتين… وبرهوم يبي يزايد."],
    ["rival", `معي ${AR(boss)}. مين يقدر يتعدّاني؟`],
    ["host", `اللي يتعدّى برهوم ياخذ دلّة. والدلّة الثانية ممنوعة على ${mmWho(MMG.rank()[0])}!`],
  ]);
  let bids = {};
  if (S.phones) {
    /* one bidder for each wallet: on a team night, the member who joined first */
    const bidders = wallets.map(w => mmPeople.find(x => MMG.key(MMG.byId(x.id)) === w));
    const got = await mmCollect(bidders, s => ({ type: "bid", q: "آخر مزاد: دلّتين", min: 0, max: MMG.W(MMG.byId(s.id)).money }), `<h1>المزاد الأخير</h1><p>برهوم كتب ${AR(boss)}</p>`, 20);
    for (const s of bidders) bids[MMG.key(MMG.byId(s.id))] = +got[s.id] || 0;
  } else for (const w of wallets) {
    if (S.wallets[w].money <= boss) continue;
    mmShow(`<h1>${mmWho(w)}</h1><p>تزايد بكل نقاطك (${AR(S.wallets[w].money)}) ضد برهوم؟</p>`);
    if (await ask([["إيه", true, "gold"], ["لا", false, "ghost"]])) bids[w] = S.wallets[w].money;
  }
  mmShow(`<h1>برهوم: ${AR(boss)}… والباقين؟</h1>`); await drum(2000);
  const won = MMG.finale(bids, boss);
  await mmResult(`<h1>${won.length ? won.map(x => `${mmWho(x.w)} +دلّة`).join(" · ") : "ما أحد تعدّى برهوم! ولا دلّة راحت لأحد."}</h1>`, 7000);
}
async function mmEnding() {
  const S = MMG.S, r = MMG.rank(), w = r[0], x = S.wallets[w], star = [...S.players].sort((a, b) => b.stars - a.stars)[0];
  await mmScene([
    ["gran", `الوصفة لـ${mmWho(w)}!`],
    ["host", "افتحوها! أنا ما أقدر أتنفس!"],
    ["gran", "٣ حبات هيل، وورقة مكتوب فيها: «لا تطوّلون»."],
    ["rival", S.wallets[w].dallah > 2 ? "وأنا كنت ببيعها بمية!" : "٣ حبات بس؟ وأنا طبعت عشرة آلاف كيس!"],
  ]);
  confetti(220); Sound.fanfare();
  mmShow(`<h1>${mmWho(w)}: الفوز بالسهرة!</h1><h2>${AR(x.dallah)} دلال · ${AR(x.money)} نقطة</h2>${S.teams && star ? `<p>نجم الليلة: ${esc(star.name)}</p>` : ""}`, { scores: true });
  S.phones && mmTell("مبروك للفايز 🏆");
}

/* ---------- a night ---------- */
const mmSave = () => store.set("mm", MMG && { state: MMG.S, people: mmPeople, code: Room.code });
function mmLeave() { $("#mmboard")?.remove(); $("#stage").classList.remove("onboard"); peopleButton(false); Room.changed = null; Room.offs.forEach(f => f()); Room.offs = []; Room.code = ""; MMG = null; home(); }
async function mamlaka() {
  const mine = ++token;
  S = null; $("#menuBtn").hidden = true; paintBar(); setStage("home");
  try {
    const saved = store.get("mm", null);
    view(`<h1>لوحة المملكة</h1><p>دلّة الجدّة: اجمعوا أكثر دلال. الجائزة: وصفة القهوة السرية.</p>`, "slide");
    const mode = await ask([...(saved ? [["كمّلوا السهرة", "resume"]] : []), ["العبوا بالجوالات", "phones", saved ? "" : "gold"], ["العبوا بدون جوالات", "plain", "ghost"], ["ارجعوا للبداية", "home", "ghost"]]);
    if (mode === "home") return mmLeave();
    const resume = mode === "resume";
    const phones = resume ? saved.state.phones : mode === "phones";
    if (phones) {
      if (!Net.ready()) { view(`<h1>الغرف مو جاهزة</h1>`); await go("رجوع"); return mmLeave(); }
      view(`<h1>نجهّز الغرفة…</h1>`);
      await openRoom(); peopleButton(true); mmTell("وصلت ✓ عيونك على التلفزيون");
    }
    if (resume) {
      mmPeople = saved.people; MMG = MM.Game(mmPeople, saved.state.teams ? { teams: true, state: saved.state } : { state: saved.state });
    } else {
      view(`<h1>كم تبون تطوّل السهرة؟</h1><p>قصيرة: ٦ جولات. كاملة: ١٥ جولة.</p>`, "slide");
      const short = await ask([["سهرة قصيرة", true, "gold"], ["سهرة كاملة", false]]);
      let teams = false;
      if (phones) {
        const ok = await lobby(2, "اللوحة تبي لاعبين على الأقل"); if (!ok) return mmLeave();
        const list = seats();
        view(`<h1>كل لاعب لحاله، ولا فريقين؟</h1><p>${list.length > 12 ? "أنتم كثار، والفرق أمتع" : ""}</p>`, "slide");
        teams = await ask([["كل لاعب لحاله", false, list.length > 12 ? "" : "gold"], ["فريقين", true, list.length > 12 ? "gold" : ""]]);
        mmPeople = list.map((s, i) => ({ id: s.sid, uid: s.uid, seat: s.seat, name: s.name, hero: s.hero, team: i % 2 }));
        if (teams) { view(`<h1>الفريقين</h1>${[0, 1].map(k => `<h2 style="color:${MASCOTS[k].color}">${MASCOTS[k].team}: ${mmPeople.filter(p => p.team === k).map(p => esc(p.name)).join("، ")}</h2>`).join("")}`, "slide"); await go("يلا"); }
      } else {
        view(`<h1>كم لاعب؟</h1>`, "slide");
        const n = await ask([2, 3, 4, 5, 6, 7, 8].map(v => [AR(v), v]), "nums");
        mmPeople = NAMES.slice(0, n).map((name, i) => ({ id: "n" + i, name, hero: i, team: i % 2 }));
        view(`<h1>كل لاعب ياخذ اسم من هذي</h1><h2>${mmPeople.map(p => p.name).join("، ")}</h2>`, "slide"); await go("يلا");
      }
      MMG = MM.Game(mmPeople, { short, teams, phones });
      view("", "mm");
      await mmScene([
        ["host", "يا هلا بالمجلس! صافرة البداية… وأنا أعصابي تعبانة!"],
        ["gran", "يا عيالي، وصفة قهوتي لصاحب أكثر دلال."],
        ["rival", "وصفة؟ حلو! الفنجال بـ٤٥، والكيس الورقي علينا."],
      ]);
      mmSave();
    }
    while (MMG.S.round < MMG.S.rounds) {
      if (MMG.S.round === MMG.S.twist && !MMG.S.seen.twist) { MMG.S.seen.twist = 1; await mmTwist(); mmSave(); }
      await mmTurn();
      MMG.S.round++; mmSave();
    }
    await mmFinale();
    store.set("mm", null);
    await mmEnding();
    const again = await ask([["سهرة ثانية", true], ["ارجعوا للبداية", false, "ghost"]]);
    if (again) { $("#mmboard")?.remove(); return mamlaka(); }
    mmLeave();
  } catch (e) {
    if (e instanceof Quit || mine !== token) return;
    console.error(e); view(`<h1>صار خطأ</h1><p dir="ltr">${esc(e.message)}</p><p>سهرتكم محفوظة من أول الجولة</p>`);
    await go("رجوع"); mmLeave();
  }
}
