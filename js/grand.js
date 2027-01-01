/* الليلة الكبيرة: fifteen rounds on the board. A round is one game and one board turn. Rounds 5 and 10 open with a
   special event for a دلّة, and the last three rounds score double. */
"use strict";
const GRAND_ROUNDS = 15, EVENT_ROUNDS = [4, 9];                   // zero-based: rounds 5 and 10
/** kind: two of a kind never follow each other. min: minutes, an estimate and not a measurement */
const PACE = {
  quiz: ["ask", 12], where: ["ask", 5], emoji: ["ask", 5], proverb: ["ask", 4], feud: ["guess", 8], wave: ["guess", 6], twins: ["guess", 4],
  taboo: ["act", 8], backs: ["act", 6], password: ["words", 6], around: ["words", 5], draw: ["draw", 8],
  liar: ["bluff", 8], bluff: ["bluff", 10], atrash: ["bluff", 10], mandi: ["luck", 6], updown: ["luck", 5],
  whoami: ["ask", 6], closest: ["number", 6], order: ["sort", 6], ten: ["speed", 8], auction: ["speed", 6], bomb: ["speed", 5], roast: ["laugh", 8],
};
const isLong = id => PACE[id][1] >= 8;
/** fifteen games: none twice until every suitable one has been played, never two alike in a row, long and short mixed */
function grandPlan(format = S.format) {
  const all = Object.values(GAMES).filter(g => usable(g) && (format !== "solo" || g.solo)).map(g => g.id);
  let best = null;
  for (let tries = 0; tries < 300; tries++) {
    const plan = [], solos = [], first = rnd(2);
    let pool = [...all], cost = 0;
    for (let i = 0; i < GRAND_ROUNDS; i++) {
      const solo = format === "solo" || (format === "mix" && (i + first) % 2 === 0), prev = plan.at(-1);
      const can = list => list.filter(id => !solo || soloable(id));
      let free = can(pool);
      if (!free.length) { pool = all.filter(id => id !== prev); free = can(pool); }
      let fit = free.filter(id => !prev || PACE[id][0] !== PACE[prev][0]);
      if (!fit.length) { fit = free; cost += 10; }
      const short = fit.filter(id => !prev || !(isLong(prev) && isLong(id)));
      if (!short.length) cost++;
      const id = i ? pickOne(short.length ? short : fit) : pickOne(["mandi", "bomb", "ten"].filter(x => fit.includes(x))) || pickOne(fit);
      plan.push(id); solos.push(solo && soloable(id)); pool = pool.filter(x => x !== id);
    }
    if (!best || cost < best.cost) { plan.sides = solos; best = { plan, cost }; }
    if (!cost) break;
  }
  return best.plan;
}
/** games, a board turn each, the two events and the finale */
const grandMinutes = plan => Math.round((plan.reduce((n, id) => n + PACE[id][1], 0) + plan.length * 2.5 + 15) / 5) * 5;
const hoursText = m => `${m >= 120 ? "ساعتين" : m >= 60 ? "ساعة" : ""}${m >= 60 && m % 60 ? " و" : ""}${m % 60 || m < 60 ? AR(m % 60) + " دقيقة" : ""}`;
/** the running order and how long it takes, before anyone commits. Resolves with the plan, or null to go back */
async function previewGrand() {
  while (true) {
    const plan = grandPlan();
    view(`<h1>الليلة الكبيرة</h1><h2>${AR(plan.length)} جولة · حوالي ${hoursText(grandMinutes(plan))}</h2>
      <ol class="rounds">${plan.map((id, i) => `<li class="${EVENT_ROUNDS.includes(i) ? "special" : i >= plan.length - 3 ? "hot" : ""}"><em>${AR(i + 1)}</em>${GAMES[id].name}</li>`).join("")}</ol>
      <p>الجولة ٥ و١٠ فيها حدث على دلّة · آخر ثلاث جولات دبل · تقدرون تنهونها بدري من القائمة</p>`, "grandscreen");
    const c = await ask([["يلا نبدأ", "go"], ["غيّروا الترتيب", "again", "ghost"], ["رجوع", "back", "ghost"]]);
    if (c === "go") return plan;
    if (c === "back") return null;
  }
}

/* ---------- the two events: both are for a دلّة, paid for in the first and free in the second ---------- */
function giveDallah(p) {
  T(p.team).dallah++; S.people[p.id].dallah++; paintBar(); save();
  confetti(150); Sound.fanfare();
}
async function dallahAuction() {
  view(`${emblem("dallah", "huge")}<h1>مزاد الدلّة!</h1><p>دلّة ذهبية للبيع. زايدوا بنقاطكم بصوت عالي، وأعلى واحد ياخذها ويدفع.</p>`); say("twist"); await go("وقف المزاد");
  const p = await pickPlayer(S.people, "مين أعلى مزايد؟", "محد يبي");
  if (!p) { view(`<h1>محد اشترى!</h1>`); await go(); return; }
  const have = S.people[p.id].score, prices = [100, 200, 300, 400, 500, 600, 800, 1000, 1500].filter(v => v <= have);
  if (!prices.length) { view(`<h1>${esc(p.name)} ما معه نقاط!</h1><p>ألغينا البيعة</p>`); await go(); return; }
  view(`<h1>${esc(p.name)}، بكم؟</h1><h2>معك ${AR(have)}</h2>`);
  const v = await ask(prices.map(x => [AR(x), x, "num"]), "nums"), got = {};
  credit(S.people[p.id], -v, got);                              // a purchase: shields don't apply
  const paid = Math.min(v, T(p.team).score);
  T(p.team).score -= paid; S.hist.push({ change: { [p.team]: -paid }, people: got, why: "مزاد الدلّة" });
  giveDallah(p);
  view(`${stamp("انباعت!", "gold")}${who(p, "happy", "<i>+دلّة</i>")}<p>دفع ${AR(v)}</p>`); await go();
}
async function dallahQuestion() {
  const c = pickOne(QUIZ.filter(c => c.name !== "أعلام الدول")), hard = c.list.filter(x => x.lv === 3 && !x.img), [q] = draw("grand." + c.id, hard.length ? hard : c.list);
  view(`${emblem("dallah", "huge")}<h1>سؤال على دلّة!</h1><p>أول واحد يجاوب صح ياخذ دلّة ببلاش. غلطت؟ تطلع.</p>`); say("twist"); await go("اعرض السؤال");
  const out = new Set();
  view(`<p class="kicker">${c.name}</p><div class="panel question"><h2 class="q">${q.q}</h2></div>`, "quizq"); Sound.sting("quiz");
  let win = null;
  while (!win && out.size < S.people.length) {
    if (!await ask([["أحد صاح!", true], ["محد عرف", false, "ghost"]])) break;
    const p = await pickPlayer(S.people.filter(x => !out.has(x.id)), "مين؟", "تراجع");
    if (!p) continue;
    if (await ask([["صح ✓", true, "yes"], ["غلط ✗", false, "no"]])) win = p; else { out.add(p.id); Sound.no(); toast("غلط! ما يعيد"); }
  }
  if (win) giveDallah(win);
  view(`${win ? stamp("دلّة!", "gold") : stamp("راحت!", "no")}<div class="answer">${q.a[0]}</div>${win ? who(win, "happy", "<i>+دلّة</i>") : ""}`); await go();
}
/** what happens before a round's game. Each happens once, also after resuming */
async function grandRound() {
  S.events ||= [];
  if (S.events.includes(S.at)) return;
  const event = [dallahAuction, dallahQuestion][EVENT_ROUNDS.indexOf(S.at)], hot = S.at === S.plan.length - 3;
  if (event) {
    await wipe(`<p>الجولة ${AR(S.at + 1)}</p>${titleArt("حدث خاص", "dallah", "#ffc933")}`, "#ffc933", "gold");
    await event();
  }
  if (hot) {
    await wipe(`${emblem("flame", "huge")}<h1>المرحلة الحاسمة</h1>`, "#ff5d73", "gold");
    view(`<h1>آخر ثلاث جولات</h1><h2>كل نقاط الألعاب ×٢</h2><p>اللي ورا يقدر يلحق</p>`); Sound.ooh(); await go("يا ساتر");
  }
  S.events.push(S.at); save();
}
