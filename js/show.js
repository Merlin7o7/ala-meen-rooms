/* The night: home, teams, running order, instructions, finale, ceremony, awards, recap, records, host menu. */
"use strict";
const NAMES = ["تركي", "نوف", "منصور", "دانة", "ريان", "سارة", "فهد", "لمى", "سعود", "هيا", "بندر", "شهد", "ماجد", "غادة", "فيصل", "ريم"];
const NIGHTS = {
  board: { name: "لوحة المملكة (القديمة)", sub: "٣ ألعاب، وكل لعبة تمشّيكم على اللوحة", em: "dallah" },
  grand: { name: "الليلة الكبيرة", sub: "١٥ جولة على اللوحة، ومفاجآت", em: "crown" },
  quick: { name: "سهرة سريعة", sub: "٣ ألعاب ونهائي · نص ساعة تقريبًا", games: 3, em: "bolt" },
  full: { name: "سهرة كاملة", sub: "٥ ألعاب ونهائي · ساعة تقريبًا", games: 5, em: "star" },
  quiz: { name: "مسابقة أصابع فوق", sub: "لعبة أصابع فوق لحالها", games: 1, em: "quiz" },
  custom: { name: "على كيفكم", sub: "اختاروا الألعاب وترتيبها", em: "card" },
};
const headcount = () => S.teams.reduce((n, t) => n + t.players.length, 0);
const usable = g => headcount() >= (g.minPlayers || 2) && (!g.ready || g.ready());

/* ---------- home ---------- */
function home() {
  token++; S = null; $("#menuBtn").hidden = true; $("#host")?.remove(); $("#power")?.remove(); setStage("home"); paintBar();
  const saved = store.get("night", null), hall = store.get("hall", []);
  const resume = saved && saved.v === 4 && saved.live && saved.plan.every(id => GAMES[id]) && saved.at <= saved.plan.length;
  view(`<div class="logo"><b data-t="على مين؟!">على مين؟!</b><small>لعب وضحك لكل المجلس</small></div>
    <div class="parade">${MASCOTS.map((m, k) => `<div style="--d:${k * .18}s">${mascot(k, ["happy", "sly", "wow", "happy"][k])}<span style="--c:${m.color}">${m.team}</span></div>`).join("")}</div>`, "home");
  ask([...(resume ? [["كمّلوا السهرة", "resume"]] : []), ["العبوا لوحة المملكة", "mm", resume ? "" : "gold"], ["العبوا مين الأطرش", "phones", "ghost"], ["العبوا بدون جوالات", "new", "ghost"], ...(hall.length ? [["الفايزين من قبل", "hall", "ghost"]] : []), ["من وين الصور؟", "credits", "ghost"]]).then(c => {
    Sound.unlock(); keepAwake();
    if (c === "phones") return phonesNight();
    if (c === "mm") return mamlaka();
    if (c === "resume") { S = saved; $("#menuBtn").hidden = false; return run(); }
    if (c === "hall") return hallOfFame();
    if (c === "credits") return credits();
    Sound.sting("gold"); setup();
  });
}
async function hallOfFame() {
  const hall = store.get("hall", []), wins = {};
  hall.forEach(h => wins[h.team] = (wins[h.team] || 0) + 1);
  const rec = hall.reduce((a, b) => b.score > a.score ? b : a, hall[0]);
  setStage("gold");
  view(`<h1>الفايزين من قبل</h1><h2>أعلى رقم: ${esc(rec.team)} · ${AR(rec.score)}</h2><div class="hall">${hall.slice(-6).reverse().map(h => `<div style="--c:${color(h.k)}">${mascot(h.k, "happy")}<b>${esc(h.team)}</b><span>${esc(h.players.join("، "))}</span><i>${AR(h.score)}</i></div>`).join("")}</div><p>${Object.entries(wins).map(([n, w]) => `${esc(n)}: ${AR(w)}`).join(" · ")}</p>`);
  await go("رجوع"); home();
}
async function credits(from = 0) {
  const page = PHOTOS.slice(from, from + 8);
  view(`<h2>من وين الصور</h2><div class="credits" dir="ltr">${page.map(p => `<p><img src="assets/photos/${p.file}" alt=""><span><b>${esc(p.title.replace("File:", "").slice(0, 26))}</b><br>${esc(p.author.slice(0, 26))}<br>${esc(p.licence.slice(0, 34))}</span></p>`).join("")}</div>`);
  const more = from + 8 < PHOTOS.length;
  const c = await ask(more ? [["التالي", 1], ["رجوع", 0, "ghost"]] : [["رجوع", 0]]);
  c ? credits(from + 8) : home();
}

/* ---------- teams ---------- */
const newTeam = (name, players) => ({ name, players, score: 0, turn: 0, cards: [], shield: false, armed: false, streak: 0, stats: {} });
function setup() {
  const last = store.get("roster", null);
  let count = last?.length || 2;
  const names = Array.from({ length: 4 }, (_, k) => last?.[k]?.name || MASCOTS[k].team);
  const players = Array.from({ length: 4 }, (_, k) => last?.[k]?.players ? [...last[k].players] : [NAMES[k * 2], NAMES[k * 2 + 1]]);
  const total = () => players.slice(0, count).reduce((n, p) => n + p.length, 0);
  const paint = () => {
    view(`<h2>قسّموا الفرق</h2><div class="teamsetup n${count}">${Array.from({ length: count }, (_, k) => `<section style="--c:${color(k)}">${mascot(k, "happy")}<input class="tname" maxlength="14" data-team="${k}" value="${esc(names[k])}">
      <div class="plist">${players[k].map((p, i) => `<input maxlength="10" data-p="${k}.${i}" value="${esc(p)}">`).join("")}</div>
      <div class="step"><button data-step="${k}.-1" ${players[k].length <= 1 ? "disabled" : ""}>−</button><b>${AR(players[k].length)}</b><button data-step="${k}.1" ${total() >= 16 ? "disabled" : ""}>+</button></div></section>`).join("")}</div>`, "setup");
    document.querySelectorAll("[data-team]").forEach(e => e.oninput = () => names[+e.dataset.team] = e.value);
    document.querySelectorAll("[data-p]").forEach(e => e.oninput = () => { const [k, i] = e.dataset.p.split("."); players[k][i] = e.value; });
    document.querySelectorAll("[data-step]").forEach(b => b.onclick = () => {
      const [k, d] = b.dataset.step.split(".").map(Number);
      if (d > 0 && total() < 16) players[k].push(NAMES.find(n => !players.flat().includes(n)) || "زيدوا لاعب " + AR(total() + 1));
      else if (d < 0 && players[k].length > 1) players[k].pop();
      Sound.tap(); paint();
    });
    ask([["جاهزين", "ok"], ...(count < 4 && total() < 16 ? [["+ فريق", "add", "ghost"]] : []), ...(count > 2 ? [["− فريق", "del", "ghost"]] : []), ["رجوع", "back", "ghost"]]).then(c => {
      if (c === "back") return home();
      if (c === "add") { count++; while (total() > 16 && players[count - 1].length > 1) players[count - 1].pop(); return paint(); }
      if (c === "del") { count--; return paint(); }
      const roster = Array.from({ length: count }, (_, k) => ({ name: names[k].trim() || MASCOTS[k].team, players: players[k].map((p, i) => p.trim() || `${names[k]} ${AR(i + 1)}`) }));
      store.set("roster", roster);
      S = fresh(roster); night();
    });
  };
  paint();
}
/** every player, teams taken in turn */
const roll = roster => { const out = []; for (let i = 0; i < Math.max(...roster.map(t => t.players.length)); i++) roster.forEach((t, k) => { if (t.players[i] !== undefined) out.push({ id: out.length, name: t.players[i], team: k, hero: out.length % 16, score: 0, dallah: 0 }); }); return out; };
const fresh = roster => ({ v: 4, format: "mix", people: roll(roster), pturn: 0, solo: [], teams: roster.map(t => newTeam(t.name, [...t.players])), plan: [], at: 0, mode: "quick", len: "quick", mult: 1, boost: null, hist: [], recap: [], most: [], live: false });

async function night() {
  setStage("home");
  view(`<h1>أي سهرة تبون؟</h1>`);
  const mode = await ask(Object.entries(NIGHTS).map(([id, n]) => [`${emblem(n.em)}<b>${n.name}</b><small>${n.sub}</small>`, id, "tile"]), "cards");
  if (mode !== "quiz") {
    view(`<h1>كيف تبون تلعبون؟</h1>`);
    S.format = await ask(Object.entries(FORMATS).map(([id, f]) => [`${emblem(f.em)}<b>${f.name}</b><small>${f.sub}</small>`, id, "tile"]), "cards");
  } else S.format = "team";
  if (mode === "custom") {
    const list = Object.values(GAMES).filter(g => usable(g) && (S.format !== "solo" || g.solo)), sel = [];
    while (true) {
      view(`<h2>اختاروا الألعاب بالترتيب</h2>`, "catscreen");
      const id = await ask([...list.map(g => [`${emblem(g.id)}<b>${g.name}</b><small>${sel.includes(g.id) ? "رقم " + AR(sel.indexOf(g.id) + 1) : g.tag}</small>${S.format === "mix" && !g.solo ? "<u>فرق</u>" : ""}`, g.id, sel.includes(g.id) ? "tile on" : "tile"]), [sel.length ? "ابدأوا السهرة" : "اختاروا لعبة وحدة على الأقل", "go", "gold wide"]], "cards grid");
      if (id === "go") { if (sel.length) break; continue; }
      sel.includes(id) ? sel.splice(sel.indexOf(id), 1) : sel.push(id);
    }
    start(mode, sel);
  } else if (mode === "quiz") start(mode, ["quiz"]);
  else if (mode === "grand") {
    const plan = await previewGrand();
    plan ? start(mode, plan, mixedSides(plan)) : night();
  }
  else {
    const plan = nightPlan(mode);
    start(mode, plan, mixedSides(plan));
  }
}
/** the games for a preset night, in the chosen format */
function nightPlan(mode) {
  if (mode === "grand") return grandPlan();
  if (mode !== "board") return mixedLineup(NIGHTS[mode].games);
  return S.format === "team" ? ["feud", "quiz", "draw"] : mixedLineup(3);
}
/** a loud, easy opener, then a mix; the quiz board lands in the middle of a full night */
function lineup(n) {
  const all = Object.values(GAMES).filter(usable).map(g => g.id);
  const [first] = shuffle(["mandi", "ten", "roast"].filter(id => all.includes(id)));
  const rest = draw("lineup", all.filter(id => id !== first), Math.min(n - 1, all.length - 1));
  return [first, ...rest];
}
function start(mode, plan, solo = sides(plan)) {
  Object.assign(S, { mode, len: mode === "full" ? "full" : "quick", plan, solo, at: 0, live: true });
  S.teams.forEach(t => t.cards = soloNight() ? [] : [pickOne(Object.keys(POWERS))]);
  S.board = null;
  if (mode === "board" || mode === "grand") newBoard();
  $("#menuBtn").hidden = false; save(); run(true);
}

/* ---------- instructions ---------- */
/** انتبه: the mistake people usually make */
const WATCH = {
  quiz: "للفريق جواب واحد. اتفقوا قبل ينقال.",
  feud: "المطلوب أشهر جواب، مو أغرب جواب.",
  mandi: "لا تطمعون. القدر يحترق فجأة.",
  where: "جواب غلط؟ راحت محاولتك.",
  ten: "الجواب المكرر ما ينحسب.",
  taboo: "الممثل ما يطلّع ولا صوت.",
  atrash: "لا أحد يقول سؤاله.",
  roast: "اضحكوا على الموقف، مو على الأشخاص.",
  liar: "لا تحكمون قبل تسألونه.",
  draw: "ممنوع تكتب حروف أو أرقام.",
  bluff: "لا تختار كذبتك.",
  bomb: "لا تتأخر. القنبلة ما تنبّه.",
  auction: "زايدوا على قدّكم.",
  password: "التلميح كلمة وحدة بس.",
  backs: "اللي يخمّن ما يطالع الشاشة.",
  around: "لا تقولون الكلمة ولا الممنوعات.",
  updown: "غلطة وحدة تطيّر الرصيد.",
  emoji: "جواب غلط يطلّعكم من السؤال.",
  proverb: "جواب غلط يطلّعكم من السؤال.",
  wave: "التلميح بدون أرقام.",
  whoami: "جواب غلط يطلّعكم من السؤال.",
  order: "رتّبوا من الطرف المطلوب.",
  closest: "قولوا رقم واحد بس.",
};
async function teach(g, h = g.how) {
  setStage(g.id);
  while (true) {
    view(`<div class="teachhead">${titleArt(g.name, g.id, g.color)}${badge(gameType, true)}</div><p class="goal"><b>وش الهدف؟</b> ${h.goal}</p><p class="who-line"><b>كيف نلعب؟</b></p><ol class="steps" style="--c:${g.color}">${h.steps.map(s => `<li>${s}</li>`).join("")}</ol>
      <p class="who-line"><b>وش أسوي أنا؟</b> ${h.who}</p><p class="score"><b>كيف أكسب نقاط؟</b> ${h.score} <span>${h.end}</span></p><p class="special"><b>انتبه:</b> ${WATCH[g.id]}${h.special ? " " + h.special : ""}</p>`, "teach");
    const c = await ask([["ابدأوا اللعبة", 1], ["شوفوا مثال", 0, "ghost"]]);
    if (c) return;
    view(`<h2>مثال: ${g.name}</h2><div class="comic">${h.example.map((line, i) => `<p style="--c:${g.color};--d:${i * .5}s">${mascot(i % S.teams.length, ["sly", "wow", "happy", "happy"][i % 4])}<span>${line}</span></p>`).join("")}</div>`, "teach");
    await go("فهمنا");
  }
}

/* ---------- running order ---------- */
async function playRound() {
  const g = GAMES[S.plan[S.at]], own = S.solo[S.at] ? g.solo : null;
  gameType = own ? own.type : "team";
  S.boost = null;
  if (!own && !soloNight() && S.at > 0 && T(leader()).score - T(trailer()).score >= 500) S.boost = trailer();
  await wipe(`<p>${S.plan.length > 1 ? `اللعبة ${AR(S.at + 1)} من ${AR(S.plan.length)}` : "يلا"}</p>${titleArt(g.name, g.id, g.color)}${badge(gameType, true)}`, g.color, g.id);
  G = g;
  if (S.mode === "grand" && S.at >= S.plan.length - 3) { S.mult = 2; toast("جولة حاسمة: النقاط دبل!"); }
  if (S.board?.double) { S.mult = 2; S.board.double = false; toast("نقاط هاللعبة دبل!"); }
  if (S.boost != null) { view(`${mascot(S.boost, "sly", "mid")}<h1>دفعة للأخير!</h1><h2>${esc(T(S.boost).name)}: نقاطكم في هاللعبة تزيد النص</h2>`); say("comeback", T(S.boost).name); Sound.ooh(); await go(); }
  await teach(g, (own || g).how);
  const before = S.teams.map(t => t.score), had = S.people.map(p => p.score);
  await (own || g).run();
  S.recap.push({ game: g.name, id: g.id, type: gameType, delta: S.teams.map((t, k) => t.score - before[k]), people: Object.fromEntries(S.people.map((p, i) => [p.id, p.score - had[i]])) });
  S.mult = 1; S.boost = null; S.ally = null;
  if (S.bets) await payBets();
}
/** reveal the secret bets: whoever backed the team that gained most gets 200 */
async function payBets() {
  const delta = S.recap.at(-1).delta, best = delta.indexOf(Math.max(...delta)), bets = S.bets;
  const won = delta[best] > 0 ? Object.keys(bets).map(Number).filter(k => bets[k] === best) : [];
  S.bets = null; setStage("gold");
  view(`${emblem("eye", "huge")}<h1>نكشف الرهان!</h1><div class="recaprows">${Object.entries(bets).map(([k, t]) => `<p>${esc(T(+k).name)} ← ${t < 0 ? "ما راهنوا" : esc(T(t).name)}</p>`).join("")}</div>`); Sound.drumroll(1); await go("مين كسب؟");
  if (won.length) { award(Object.fromEntries(won.map(k => [k, 200])), "رهان سري"); confetti(60); }
  view(`<h1>${won.length ? `${won.map(k => esc(T(k).name)).join(" و")} +٢٠٠` : "ما أحد كسب الرهان"}</h1>`); await go();
}
/** the individual table: everyone, ranked */
async function playerStandings(label = "كمّلوا") {
  setStage("gold");
  view(`<h1>ترتيب اللاعبين</h1>${playerList()}`, "peoplescreen");
  Sound.drumroll(1);
  await go(label);
}
async function standings() {
  if (soloNight()) return playerStandings();
  const last = S.recap.at(-1), r = ranking(), top = Math.max(1, ...S.teams.map(t => t.score));
  setStage("gold");
  view(`<h1>الترتيب</h1><div class="standings">${r.map((k, i) => `<div style="--c:${color(k)};--w:${18 + 82 * T(k).score / top}%;--d:${(r.length - i) * .35}s"><em>${AR(i + 1)}</em>${mascot(k, i === 0 ? "happy" : i === r.length - 1 ? "sad" : "sly")}<div><b>${esc(T(k).name)}</b></div><span>${AR(T(k).score)}</span><i>+${AR(Math.max(0, last?.delta[k] || 0))}</i></div>`).join("")}</div>`, "board-end");
  Sound.drumroll(1);
  const gap = T(r[0]).score - T(r[1]).score;
  // callbacks: something that happened earlier tonight, about whoever did it most
  const memories = ["burned", "steals", "wrong", "duels"].flatMap(n => teamIds().filter(k => T(k).stats[n] >= 2).map(k => ["mem_" + n, k]));
  const [kind, who] = memories.length ? pickOne(memories) : ["chase", r[0]];
  say(kind, T(who).name, "sly");
  if (gap > 0 && gap <= 200) $("#host .bubble").textContent = `الفرق ${AR(gap)} بس… لا أحد يطمّن!`;
  await go(S.format === "mix" ? "ترتيب اللاعبين" : "كمّلوا");
  if (S.format === "mix") await playerStandings();
}
async function run(opening) {
  const t = ++token;
  try {
    if (opening) {
      setStage("home");
      view(soloNight() ? `<h1>كل لاعب لحاله</h1><div class="results people">${S.people.map(p => who(p)).join("")}</div>`
        : `<h1>الفرق جاهزة</h1><div class="versus">${teamIds().map(k => plate(k, "sly", `<i>${T(k).players.map(esc).join("، ")}</i>`)).join("<em>ضد</em>")}</div><p>تحت كل فريق بطاقة قوة. اضغطوها وقت ما تبون.${S.format === "mix" ? " وكل لاعب له نقاطه." : ""}</p>`, "lineupscreen");
      say("start"); await go("ابدأوا السهرة");
    }
    const bd = S.board;                              // only the board nights have one
    if (bd && opening) await boardRules();
    while (S.at < S.plan.length || bd?.phase === "board") {
      if (bd?.phase === "board") {                                // the game just played moves everyone
        await boardTurn(); bd.phase = "game"; save();
        continue;
      }
      if (S.mode === "grand") await grandRound();
      await playRound();
      S.at++;
      if (bd) { boardReward(); bd.phase = "board"; }
      save();
      if (S.at >= S.plan.length) continue;
      await standings();
      if (bd) continue;                                     // the board carries the surprises
      const last = trailer(); if (!soloNight() && T(last).cards.length < 3) { const c = giveCard(last); toast(`${T(last).name} معهم بطاقة «${c}»`); }
      // the surprises are played by teams, so an individual night only has «صراحة»
      if (S.at % 3) await (S.at % 3 === 1 && !soloNight() ? surprise() : honesty());   // every third game has no surprise
      save();
    }
    if (S.mode !== "quiz") await (soloNight() ? soloFinale() : finale());
    await ceremony();
  } catch (e) {
    if (e instanceof Quit || t !== token) return;
    console.error(e); view(`<h1>صار خطأ</h1><p dir="ltr">${esc(e.message)}</p>`);
    go("ارجعوا للبداية").then(home);
  }
}

/* ---------- finale: wager, simultaneous answer, reveal from last place up ---------- */
async function finale() {
  G = { id: "gold", name: "آخر الدلّة", color: "#ffc933" };
  S.mult = 1; S.boost = null; S.ally = null; S.bets = null;
  await wipe(`<p>الجولة الأخيرة</p>${titleArt("آخر الدلّة", "crown", "#ffc933")}`, "#ffc933", "gold");
  const C = pickOne(QUIZ.filter(c => c.name !== "أعلام الدول")), [q] = draw("final." + C.id, C.list.filter(x => x.lv >= 2)), opts = shuffle(q.a), stakes = [], picks = [];
  view(`<h1>سؤال واحد يقلب كل شي</h1><h2>المجال: <em>${C.name}</em></h2><p>كل فريق يراهن قبل السؤال. جوابكم صح؟ لكم رهانكم. غلط؟ ينخصم.${S.format === "mix" ? " وكل لاعب يقدر يراهن من فريقه لين " + AR(SHARE_MAX) + "." : ""}</p>`); say("twist"); await go("اختاروا رهانكم");
  for (const k of ranking()) {
    const s = T(k).score, levels = [["شوي", Math.max(100, Math.round(s / 40) * 10)], ["النص", Math.max(200, Math.round(s / 20) * 10)], ["كل النقاط!", Math.max(300, s)]];
    view(`${mascot(k, "sly", "mid")}<h1>${esc(T(k).name)}: كم تراهنون؟</h1><h2>معكم ${AR(s)} نقطة · المجال: ${C.name}</h2>`, "wager");
    stakes[k] = await ask(levels.map(([n, v]) => [`<b>${n}</b><small>${AR(v)}</small>`, v, "tile"]), "cards"); Sound.coin();
  }
  const board = reveal => `<p class="kicker">${C.name}</p><div class="panel question"><h2 class="q">${q.q}</h2></div><div class="opts">${opts.map((o, i) => `<div class="o${i} ${reveal ? o === q.a[0] ? "win" : "lose" : ""}"><b>${AR(i + 1)}</b>${o}</div>`).join("")}</div>`;
  view(board(), "quizq"); Sound.sting("quiz"); await timed(45, [["اتفقنا", 1]]);
  await chant2();
  for (const k of teamIds()) {
    view(`${board()}<div class="qhead">${plate(k, "wow")}<span>مين اختار أي رقم؟</span></div>`, "quizq");
    picks[k] = await ask([0, 1, 2, 3].map(i => [AR(i + 1), i, "num"]), "nums");
  }
  view(board(), "quizq"); await drum(1800);
  view(board(true), "quizq"); Sound.yes(); confetti(60); await go("شوفوا النتايج");
  setStage("gold");
  for (const k of ranking().reverse()) {
    const ok = opts[picks[k]] === q.a[0];
    view(`${plate(k, "wow")}<h2>راهنوا على ${AR(stakes[k])}…</h2>`); await drum(1300);
    view(`${stamp(ok ? "كسبوا!" : "خسروا!", ok ? "yes" : "no")}${plate(k, ok ? "happy" : "sad", `<i>${ok ? "+" : "−"}${AR(stakes[k])}</i>`)}`);
    T(k).armed = false; T(k).shield = false; T(k).streak = 0;
    award({ [k]: ok ? stakes[k] : -stakes[k] }, "النهائي"); say(ok ? "right" : "wrong", T(k).name); await go();
  }
}
async function soloFinale() {
  G = { id: "gold", name: "آخر الدلّة", color: "#ffc933" };
  S.mult = 1; gameType = "solo";
  await wipe(`<p>الجولة الأخيرة</p>${titleArt("آخر الدلّة", "crown", "#ffc933")}${badge("solo", true)}`, "#ffc933", "gold");
  const C = pickOne(QUIZ.filter(c => c.name !== "أعلام الدول")), [q] = draw("final." + C.id, C.list.filter(x => x.lv >= 2)), opts = shuffle(q.a);
  view(`<h1>سؤال واحد للكل</h1><h2>المجال: <em>${C.name}</em></h2><p>الجواب الصح له ٥٠٠ نقطة.</p>`); say("twist"); await go("اعرضوا السؤال");
  const board = reveal => `<p class="kicker">${C.name}</p><div class="panel question"><h2 class="q">${q.q}</h2></div><div class="opts">${opts.map((o, i) => `<div class="o${i} ${reveal ? o === q.a[0] ? "win" : "lose" : ""}"><b>${AR(i + 1)}</b>${o}</div>`).join("")}</div>`;
  view(board(), "quizq"); Sound.sting("quiz"); await timed(45, [["اتفقنا", 1]]);
  for (const n of [3, 2, 1]) { view(`<div class="count3">${AR(n)}</div><h2>كل لاعب يرفع أصابعه برقم الجواب</h2>`); Sound.thud(); await sleep(750); }
  view(board(), "quizq"); await go("ثبّتوا أصابعكم، وورّوها");
  view(board(true), "quizq"); Sound.yes(); confetti(60); await go("مين جاوب صح؟");
  view(`<h2>اختاروا اللي جاوبوا صح</h2>`);
  const right = await pickPlayers(S.people, "مين جاوب صح؟");
  if (right.length) soloAward(Object.fromEntries(right.map(p => [p.id, 500])), "النهائي");
  view(`${stamp(right.length ? "+٥٠٠" : "ما أحد جابها", right.length ? "yes" : "no")}<div class="results people">${right.map(p => who(p)).join("")}</div>`); await go();
}
async function chant2() {
  for (const n of [3, 2, 1]) { view(`<div class="count3">${AR(n)}</div><h2>كل فريق يرفع أصابعه برقم الجواب</h2>`); Sound.thud(); await sleep(750); }
  view(`<div class="count3 go">ارفعوا!</div>`); Sound.clap(.8); await sleep(1100);
}

/* ---------- ceremony, awards, recap ---------- */
function awards() {
  const best = (name, title, text) => {
    const top = Math.max(0, ...S.teams.map(t => t.stats[name] || 0));
    if (!top) return null;
    const k = S.teams.findIndex(t => (t.stats[name] || 0) === top);
    return { k, title, text: text(top) };
  };
  const list = [
    best("steals", "ملوك الخطفة", n => `خطفوا ${qty(n, TIMES)}`),
    best("burned", "حرّاقين القدور", n => `احترق عليهم ${AR(n)}`),
    best("right", "أهل العلم", n => `${qty(n, ["جواب واحد", "جوابين", "أجوبة", "جواب"])} صح`),
    best("wrong", "ثقة بدون معلومة", n => `${qty(n, ["جواب واحد", "جوابين", "أجوبة", "جواب"])} غلط بكل ثقة`),
    best("duels", "ألسنة المجلس", n => `فازوا في التحدّي ${qty(n, TIMES)}`),
    best("fooled", "أكذب ناس (بفخر)", n => `خدعوا الخصوم ${qty(n, TIMES)}`),
    best("best", "الضربة القاضية", n => `أكبر دفعة: ${AR(n)}`),
    best("powers", "أصحاب الحيل", n => `استعملوا ${qty(n, ["بطاقة وحدة", "بطاقتين", "بطاقات", "بطاقة"])}`),
  ].filter(Boolean);
  const personal = S.most.slice(-3).map(m => ({ k: S.teams.findIndex(t => t.players.includes(m.name)), title: m.name, text: "المجلس قال: أكثر واحد " + m.q }));
  return [...shuffle(list).slice(0, 6 - personal.length), ...personal];
}
/** what each game paid. A long night goes in two tables side by side, so it still fits the screen */
function recapTables() {
  const head = `<tr><th></th>${teamIds().map(k => `<th style="--c:${color(k)}">${mascot(k, "happy")}</th>`).join("")}</tr>`;
  const line = row => `<tr><td>${row.game}</td>${row.delta.map(d => `<td class="${d === Math.max(...row.delta) && d > 0 ? "top" : ""}">${d > 0 ? "+" : d < 0 ? "−" : ""}${AR(Math.abs(d))}</td>`).join("")}</tr>`;
  const sum = `<tr class="sum"><td>المجموع</td>${teamIds().map(k => `<td>${AR(T(k).score)}</td>`).join("")}</tr>`;
  const cut = S.recap.length > 9 ? Math.ceil(S.recap.length / 2) : S.recap.length, parts = [S.recap.slice(0, cut), S.recap.slice(cut)].filter(x => x.length);
  return `<div class="recaps">${parts.map((rows, i) => `<table class="recap ${S.recap.length > 6 ? "long" : ""}">${head}${rows.map(line).join("")}${i === parts.length - 1 ? sum : ""}</table>`).join("")}</div>`;
}
/** the best single player(s), with the top three standing */
async function playerCeremony(next) {
  const r = personRank(), champs = r.filter(p => p.score === r[0].score && p.dallah === r[0].dallah), solo = champs.length === 1;
  await wipe(`${emblem("crown", "huge")}<h1>بطل اللاعبين…</h1>`, "#2fd6b5", "gold");
  view(`<h1>بطل اللاعبين…</h1>`, "dim"); $("#bar").hidden = true; await drum(1800);
  const podium = [r[1], r[0], r[2]].filter(Boolean);
  view(`<h1 class="champ">${solo ? esc(r[0].name) : "تعادل: " + champs.map(p => esc(p.name)).join(" و")}</h1><div class="podium">${podium.map(p => `<div class="p${champs.includes(p) ? 1 : r.indexOf(p) + 1}" style="--c:${color(p.team)}">${champs.includes(p) ? emblem("crown", "crown") : ""}${hero(p.hero, champs.includes(p) ? "happy" : "plain")}<div><b>${esc(p.name)}</b><span>${AR(p.score)}</span>${S.board ? `<u>${emblem("dallah")}${AR(p.dallah || 0)}</u>` : ""}</div></div>`).join("")}</div>`, "ceremony");
  flash("#2fd6b5"); Sound.fanfare(); confetti(200); say("win", r[0].name, "happy");
  await go(next);
  return solo ? r[0] : null;
}
async function ceremony() {
  if (soloNight()) return soloEnd();
  const r = ranking(), top = T(r[0]).score, champs = r.filter(k => T(k).score === top && (T(k).dallah || 0) === (T(r[0]).dallah || 0)), solo = champs.length === 1;
  await wipe(`${emblem("crown", "huge")}<h1>والفايز…</h1>`, "#ffc933", "gold");
  view(`<h1>والفايز…</h1>`, "dim"); $("#bar").hidden = true; await drum(2200);
  const podium = [r[1], r[0], r[2], r[3]].filter(k => k !== undefined);
  view(`<h1 class="champ">${solo ? esc(T(r[0]).name) : "تعادل تاريخي!"}</h1><div class="podium">${podium.map(k => `<div class="p${champs.includes(k) ? 1 : r.indexOf(k) + 1}" style="--c:${color(k)}">${champs.includes(k) ? emblem("crown", "crown") : ""}${mascot(k, champs.includes(k) ? "happy" : "sad")}<div><b>${esc(T(k).name)}</b><span>${AR(T(k).score)}</span>${S.board ? `<u>${emblem("dallah")}${AR(T(k).dallah || 0)}</u>` : ""}</div></div>`).join("")}</div>`, "ceremony");
  flash("#ffc933"); Sound.fanfare(); confetti(260); say("win", T(r[0]).name, "happy");
  const rain = setInterval(() => confetti(30), 900);
  try { await go(S.format === "mix" ? "وبطل اللاعبين؟" : "الجوائز"); } finally { clearInterval(rain); }
  if (S.format === "mix") { await playerCeremony("ترتيب اللاعبين"); await playerStandings("الجوائز"); }

  const hall = store.get("hall", []);
  if (!S.done) { if (solo) store.set("hall", [...hall, { k: r[0], team: T(r[0]).name, players: T(r[0]).players, score: top }].slice(-30)); S.done = true; }
  S.live = false; save(); $("#menuBtn").hidden = true;

  view(`<h1>جوائز السهرة</h1><div class="awards">${awards().map((a, i) => `<div style="--c:${color(a.k)};--d:${i * .45}s">${mascot(a.k, "wow")}<b>${esc(a.title)}</b><span>${esc(a.text)}</span></div>`).join("")}</div>`, "awardscreen");
  Sound.fanfare(); await go("ملخص السهرة");
  view(`<h1>ملخص السهرة</h1>${recapTables()}`, "recapscreen");
  await go("خلصنا");
  const loser = r.at(-1);
  view(`${mascot(loser, "sad", "mid")}<h1>${esc(T(loser).name)}: «ما كانت محسوبة!»</h1><h2>تبون تردّونها؟</h2>`);
  await again();
}
async function soloEnd() {
  const champ = await playerCeremony("ترتيب اللاعبين");
  const hall = store.get("hall", []);
  if (!S.done) { if (champ) store.set("hall", [...hall, { k: champ.team, team: champ.name, players: [champ.name], score: champ.score }].slice(-30)); S.done = true; }
  S.live = false; save(); $("#menuBtn").hidden = true;
  await playerStandings("خلصنا");
  const last = personRank().at(-1);
  view(`${who(last, "sad")}<h1>«ما كانت محسوبة!»</h1><h2>تبون تردّونها؟</h2>`);
  await again();
}
async function again() {
  const c = await ask([["العبوا مرة ثانية", "again"], ["سهرة ثانية بنفس الفرق", "new", "ghost"], ["ارجعوا للبداية", "home", "ghost"]]);
  if (c === "home") return home();
  const roster = S.teams.map(t => ({ name: t.name, players: t.players })), { mode, plan, solo, format } = S;
  S = fresh(roster); S.format = format;
  if (c === "new") return night();
  if (mode === "quick" || mode === "full" || mode === "grand") { const next = nightPlan(mode); return start(mode, next, mixedSides(next)); }
  start(mode, plan, solo);
}

/* ---------- host menu ---------- */
function hostMenu() {
  if ($("#menu")) return $("#menu").remove();
  if (!S) return;
  const m = document.createElement("div");
  m.id = "menu";
  m.innerHTML = `<div><h2>قائمة المضيف</h2><div class="adjust">${(soloNight() ? S.people : S.teams).map((x, k) => `<p style="--c:${color(soloNight() ? x.team : k)}"><b>${esc(x.name)}</b><button data-adj="${k}.-100">−١٠٠</button><button data-adj="${k}.100">+١٠٠</button></p>`).join("")}</div><div class="items"></div></div>`;
  m.querySelectorAll("[data-adj]").forEach(b => b.onclick = () => {
    const [k, v] = b.dataset.adj.split(".").map(Number);
    if (soloNight()) { soloAward({ [k]: v }, "تعديل المضيف"); return toast(`${S.people[k].name}: ${AR(S.people[k].score)}`); }
    const real = Math.max(v, -T(k).score);
    if (real) { T(k).score += real; S.hist.push({ change: { [k]: real }, people: share(k, real), why: "تعديل المضيف" }); }
    paintBar(); save(); toast(`${T(k).name}: ${AR(T(k).score)}`);
  });
  const item = (label, fn) => { const b = document.createElement("button"); b.textContent = label; b.onclick = () => { m.remove(); fn(); }; m.querySelector(".items").appendChild(b); };
  item("كمّلوا اللعب", () => {});
  item("رجّعوا آخر نقاط", undo);
  if (S.at < S.plan.length) item("أنهوا السهرة (النهائي الحين)", () => { token++; $("#host")?.remove(); hideBoard(); S.at = S.plan.length; if (S.board) Object.assign(S.board, { phase: "game", moves: null }); S.mult = 1; S.ally = null; S.bets = null; save(); run(); });
  if (S.at < S.plan.length) item("تخطّوا هاللعبة", () => { token++; $("#host")?.remove(); S.at++; S.mult = 1; S.ally = null; S.bets = null; save(); run(); });
  item(Sound.on ? "اكتم الصوت" : "شغّل الصوت", () => Sound.on = !Sound.on);
  if (document.documentElement.requestFullscreen) item("ملء الشاشة", () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen());
  item("ارجعوا للبداية (السهرة محفوظة)", home);
  $("#stage").appendChild(m);
}

/* ---------- device ---------- */
let lock = null;
async function keepAwake() { try { lock = await navigator.wakeLock?.request("screen"); } catch {} }
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && lock) keepAwake(); });
function fit() {
  const s = Math.min(innerWidth / 1920, innerHeight / 1080);
  $("#stage").style.transform = `translate(-50%, -50%) scale(${s})`;
  // only a phone or tablet can be turned; a narrow window on a computer just shows the stage smaller
  $("#rotate").hidden = innerWidth >= innerHeight || !matchMedia("(pointer: coarse)").matches;
}
addEventListener("resize", fit);
addEventListener("keydown", e => {
  if (e.target.tagName === "INPUT") return;
  if (e.key === "Escape") return hostMenu();
  if ($("#menu") || $("#power")) return;
  if (e.key === " " || e.key === "Enter") { e.preventDefault(); $("#screen .act button")?.click(); }
  const n = +e.key;
  if (n >= 1 && n <= 9) $(`#screen .act button[data-n="${n}"]`)?.click();
});
$("#menuBtn").onclick = hostMenu;
fit(); home();
