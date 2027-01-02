/* The nine games. All are team games run by one host; a round is judged with one tap. */
"use strict";
const GAMES = {};
const game = g => GAMES[g.id] = g;
let G = null;                                                   // the game being played
/** a game screen: the small title art stays in the corner */
const scene = (html, cls = "") => view(`<div class="corner">${titleArt(G.name, G.id, G.color, true)}${badge(gameType)}</div>${html}`, cls);
const card = (html, cls = "") => `<div class="panel ${cls}">${html}</div>`;
const chipsRow = names => `<div class="chipsrow">${names.map(n => `<span>${esc(n)}</span>`).join("")}</div>`;
const bigNum = (n, label) => `<div class="bignum"><b>${AR(n)}</b>${label ? `<small>${label}</small>` : ""}</div>`;
const rounds = (quick, full) => S.len === "quick" ? quick : full;
/* On the board a game ends inside 6 minutes, title and instructions included: another turn starts only if it is likely
   to fit. done = turns played, set = turns that go together, so that every team has had the same number */
const MM_GAME_MIN = 6;
let gameAt = 0;
const fits = (done, set = 1) => S.mode !== "mm" || done < set || done % set > 0 || (Date.now() - gameAt) * (done + set) / done <= MM_GAME_MIN * 60000;

/** 3-2-1 so everyone moves at once */
async function chant(text) {
  for (const n of [3, 2, 1]) { scene(`<div class="count3">${AR(n)}</div><h2>${text}</h2>`); Sound.thud(); await sleep(750); }
  scene(`<div class="count3 go">الحين!</div><h2>${text}</h2>`); Sound.clap(.8); await sleep(900);
}

/* ═════════ 1. أصابع فوق : the board ═════════ */
const VALUES = { 1: 100, 2: 200, 3: 300, 4: 400, 5: 500 };
const qSrc = img => /^(data|https?):/.test(img) ? img : "assets/photos/" + img;
/** cards played with this many columns: every team gets the same number */
const cardCount = (cats, per) => Math.floor(cats * per / S.teams.length) * S.teams.length;
/** about 75 seconds a card: an estimate, not a measurement */
const minutes = cards => Math.max(5, Math.round(cards * 1.25 / 5) * 5);
/** the big board: the host picks one to six categories of six cards, seeing how long each choice takes */
async function chooseSize() {
  scene(`<h1>كم مجال؟</h1><p>كل مجال 6 بطاقات. الوقت تقريبي.</p>`);
  return ask([1, 2, 3, 4, 5, 6].map(n => [`<b>${AR(n)}</b><small>${AR(cardCount(n, 6))} بطاقة<br>حوالي ${AR(minutes(cardCount(n, 6)))} دقيقة</small>`, n, "size"]), "sizes");
}
async function chooseCats(count) {
  scene(`<h1>مجالات اللوحة</h1><p>نختار لكم ${AR(count)} مجالات، ولا تختارونها؟</p>`);
  if (await ask([["اختاروا لنا", 1], ["نختار بأنفسنا", 0]])) {
    const groups = shuffle([...new Set(QUIZ.map(c => c.group))]);
    let pick;
    for (let tries = 0; tries < 30; tries++) {
      const g = shuffle(groups);
      pick = Array.from({ length: count }, (_, i) => pickOne(QUIZ.filter(c => c.group === g[i % g.length] && c.list.length >= 6))).map(c => c.id);
      if (pick.filter(id => photoPool(id) || id === "أعلام الدول").length >= Math.min(3, count)) break;
    }
    return pick;
  }
  const sel = [];
  while (sel.length < count) {
    scene(`<h2>اختاروا ${AR(count - sel.length)} ${count - sel.length === 1 ? "مجال" : "مجالات"}</h2>`, "catscreen");
    const id = await ask(QUIZ.map(c => [`<small>${c.group}</small>${c.name}`, c.id, sel.includes(c.id) ? "on" : "tile"]), "catgrid");
    sel.includes(id) ? sel.splice(sel.indexOf(id), 1) : sel.push(id);
  }
  return sel;
}
/* photo questions: the picture matches the column it sits in */
const SHOW = names => PHOTOS.filter(p => names.includes(p.file.replace(/^ent_|(_ov\d|_\d)?\.jpg$/g, "")));
const PACK = pack => PHOTOS.filter(p => p.pack === pack);
function photoPool(cat) {
  const c = QUIZ.find(x => x.id === cat), who = "من هالشخصية؟";
  if (c.name === "أعلام الدول") return null;
  const sets = {
    "مدن ومناطق": [SHOW(["diriyah", "balad", "riyadh", "hegra"]), "وين هالمكان؟"], "تاريخنا": [SHOW(["diriyah", "balad", "hegra"]), "وين هالمكان؟"],
    "جغرافيا العالم": [SHOW(["pyramids", "taj", "wall", "colosseum", "liberty", "bigben", "opera", "petra", "khalifa", "machu", "fuji", "pisa"]), "وش اسم هالمكان؟"],
    "ون بيس": [SHOW(["luffy", "zoro"]), who], "ناروتو": [SHOW(["naruto", "sasuke", "kakashi", "itachi"]), who],
    "أنمي منوعات": [SHOW(["goku", "vegeta", "light", "ldn", "gojo", "tanjiro", "conan", "saitama", "doraemon", "gon"]), who],
    "أفلام عالمية": [PACK("أفلام وكرتون"), who], "ألعاب وشخصيات": [PACK("قيمنق"), who],
    "الكرة العالمية": [SHOW(["messi", "ronaldo", "salah", "benzema", "neymar"]), "من هاللاعب؟"], "الكرة السعودية": [SHOW(["dawsari", "majed", "jaber"]), "من هاللاعب؟"],
    "أفلام عربية": [SHOW(["adel", "hilmy"]), "من هالممثل؟"], "مسلسلات خليجية وعربية": [SHOW(["qasabi", "adel"]), "من هالممثل؟"],
    "ترفيه وأعمال سعودية": [SHOW(["abdu", "talal", "qasabi"]), "من هالفنان؟"],
  };
  return sets[c.name];
}
function addPhotos(board, cats) {
  const want = Math.round(board.length * board[0].cards.length / 3);
  let placed = board.flatMap(c => c.cards).filter(c => c.q.img).length;
  for (let pass = 0; pass < 3 && placed < want; pass++) for (const i of shuffle(cats.map((_, i) => i))) {
    const pool = photoPool(cats[i]), card = pool && shuffle(board[i].cards.filter(c => !c.q.img))[0];
    if (!card || placed >= want) continue;
    const taken = board.flatMap(c => c.cards).map(c => c.q.img);
    const fresh = pool[0].filter(p => !taken.includes(p.file));
    if (!fresh.length) continue;
    const [name] = draw("qphoto", fresh.map(p => p.name)), ph = fresh.find(p => p.name === name);
    const wrong = shuffle(PHOTOS.filter(p => p.pack === ph.pack && p.name !== ph.name && (pool[0].length < 4 || pool[0].includes(p)))).slice(0, 3);
    card.q = { q: pool[1], a: [ph.name, ...wrong.map(p => p.name)], lv: card.q.lv, img: ph.file };
    placed++;
  }
}
/* a picture that does not arrive must not leave a question nobody can answer */
const PICTURES = {};
const loadPicture = img => PICTURES[img] || (PICTURES[img] = new Promise(done => { const i = new Image(); i.onload = () => done(true); i.onerror = () => { delete PICTURES[img]; done(false); }; setTimeout(() => done(i.complete && i.naturalWidth > 0), 6000); i.src = qSrc(img); }));
/** swap the card's question if its picture cannot be shown */
async function usableQ(cell) {
  const { q } = cell;
  if (!q.img || await loadPicture(q.img)) return cell.q;
  if (!q.clue && q.credit) return cell.q = { ...q, img: null };                    // the words are enough
  const c = QUIZ.find(x => x.name === cell.cat), spare = c.list.filter(x => x.lv === q.lv && !x.img && x.q !== q.q);
  return spare.length ? cell.q = pickOne(spare) : { ...q, img: null };
}
function buildBoard(cats, per) {
  const board = cats.map(id => {
    const c = QUIZ.find(x => x.id === id), pool = [];
    // one card from each level, 100 to 500; a small category simply gives fewer cards
    for (const lv of shuffle(per > 5 ? [1, 2, 3, 3, 4, 5] : shuffle([1, 2, 3, 4, 5]).slice(0, per)).slice(0, c.list.length)) {
      const fresh = c.list.filter(q => q.lv === lv && !pool.includes(q));
      pool.push(draw(`qb.${id}.${lv}`, fresh.length ? fresh : c.list.filter(q => !pool.includes(q)))[0]);
    }
    return { name: c.name, cards: pool.map(q => ({ q, cat: c.name, done: false, gold: false })) };
  });
  for (const col of board) for (const x of col.cards) if (x.q.img) loadPicture(x.q.img);
  addPhotos(board, cats);
  pickOne(board.flatMap(c => c.cards)).gold = true;
  return board;
}
async function askCard(cell, value, first, options) {
  const q = await usableQ(cell), answer = q.a[0], opts = shuffle(q.a);
  let showOpts = false;
  for (let turn = 0; turn < 2; turn++) {
    const k = turn ? others(first).sort((a, b) => T(a).score - T(b).score)[0] : first;
    if (turn) await wipe(`<h1>السؤال ينتقل!</h1>${plate(k, "sly")}`, color(k), null, "liar");
    const who = nextPlayer(k);
    let left = turn ? 30 : 60, verdict = null;
    while (verdict === null) {
      scene(`<div class="qhead">${plate(k, "sly")}<span>${cell.cat}</span><b>${AR(value)}</b></div>${q.img ? `<figure class="qphoto ${showOpts ? "small" : ""}"><img src="${qSrc(q.img)}" alt="">${q.credit ? `<figcaption>${q.credit}</figcaption>` : ""}</figure>` : ""}${card(`<h2 class="q">${q.q}</h2>`, "question")}
        ${showOpts ? `<div class="opts">${opts.map((o, i) => `<div class="o${i}"><b>${AR(i + 1)}</b>${o}</div>`).join("")}</div>` : `<p>متكلم الفريق: <em>${esc(who)}</em></p>`}`, q.img ? "quizq photo" : "quizq");
      const clock = timer(left);
      const pressed = ask([["صح ✓", "yes", "yes"], ["غلط ✗", "no", "no"], [turn ? "جاوبوا، وبعدين اضغطوا" : "اعرضوا الجواب", "peek", "ghost"], ...(options[k] && !showOpts ? [["الخيارات", "opts", "ghost"]] : [])]);
      const r = await Promise.race([clock.done.then(() => "time"), pressed]);
      left = clock.left(); clock.stop(); $("#screen .act")?.remove();
      if (r === "opts") { options[k] = false; showOpts = true; left = Math.max(left, 15); Sound.coin(); continue; }
      if (r === "peek") {
        const hidden = !turn;                        // first try: the other team must not see the answer yet
        if (hidden) await Secret.peek("الجواب الصح", `<div class="answer">${answer}</div>`);
        scene(hidden ? `<h1>قالوا الجواب الصح؟</h1>` : `<p>الجواب الصح</p><div class="answer">${answer}</div>`, "dim");
        verdict = await ask([["قالوه ✓", true, "yes"], ["ما قالوه ✗", false, "no"]]);
        continue;
      }
      if (r === "time") { scene(stamp("خلص الوقت!", "no")); say("time", T(k).name); await sleep(1700); }
      verdict = r === "yes";
    }
    if (verdict) {
      scene(`${stamp(turn ? "خطفوها!" : "صح!", "yes")}<div class="answer">${answer}</div>${plate(k, "happy", `<i>+${AR(value)}</i>`)}`);
      say(turn ? "steal" : "right", T(k).name);
      award({ [k]: value }, "أصابع فوق"); stat(k, turn ? "steals" : "right");
      await go(); return k;
    }
    stat(k, "wrong");
    if (turn === 0) { scene(`${stamp("غلط!", "no")}${plate(k, "sad")}`); say("wrong", T(k).name); if (cell.gold) award({ [k]: -value / 4 }, "السؤال الذهبي"); await sleep(1900); }
  }
  scene(`<p>ما أحد جابها… الجواب</p><div class="answer">${answer}</div>`); Sound.ooh(); say("wrong", "الفريقين"); await go();
  return -1;
}
game({ id: "quiz", name: "أصابع فوق", color: "#4cc3ff", tag: "لوحة أسئلة ومجالات",
  how: { who: "المتكلم يقول الجواب، والفريق يساعده بصوت واطي. المضيف يضغط «صح» أو «غلط».", goal: "اجمعوا نقاط أكثر من باقي الفرق.", steps: ["اختاروا بطاقة. التلفزيون يكشف قيمتها، وبعدها السؤال.", "تشاوروا 60 ثانية. والمتكلم يقول جواب واحد.", "جوابكم غلط؟ السؤال ينتقل لفريق ثاني 30 ثانية."],
    score: "كل بطاقة من 100 إلى 500، على قد صعوبتها. الذهبية دبل، والغلط فيها يخصم ربعها.", end: "تخلص لما كل فريق ياخذ بطاقاته.", special: "لكل فريق «الخيارات» مرة وحدة، والنقاط ما تنقص.",
    example: ["دور الصقور. يختارون من «تاريخنا»: 400 نقطة!", "المتكلمة نوف تقول الجواب… غلط.", "السؤال ينتقل للبعارين. لهم 30 ثانية.", "يطلبون «الخيارات»، ويقولون الصح: 400 نقطة."] },
  async run() {
    // the board is kept in the night, so quitting to the menu or reloading carries on where it stopped
    if (!S.quiz) {
      const full = S.mode === "quiz", teams = S.teams.length;
      // on the board it is one category, so the night keeps moving
      const columns = full ? await chooseSize() : S.mode === "mm" ? 1 : teams === 3 ? 3 : 4, per = full ? 6 : S.mode === "mm" ? (teams === 4 ? 4 : 6) : teams === 3 ? 3 : 2;
      const cats = await chooseCats(columns);
      const built = buildBoard(cats, per), dealt = built.reduce((n, col) => n + col.cards.length, 0);
      S.quiz = { board: built, options: teamIds().map(() => true), order: ranking().reverse(), total: Math.min(cardCount(columns, per), Math.floor(dealt / teams) * teams) };   // whoever is last picks first
      save();
    }
    const { board, options, order, total } = S.quiz, n = S.teams.length;
    paintBar();                       // scores and power cards are up from the first pick
    for (let played; (played = board.flatMap(c => c.cards).filter(c => c.done).length) < total && fits(played, n);) {
      const k = order[played % n];
      scene(`<div class="turnline">${mascot(k, "sly")}<h2>دور ${esc(T(k).name)}: اختاروا بطاقة</h2><span>باقي ${AR(total - played)}</span></div>
        <div class="board ${board[0].cards.length > 4 ? "tall" : ""}" style="--n:${board.length}">${board.map((col, x) => `<div><h3>${col.name}</h3>${col.cards.map((c, y) => `<button data-cell="${x}.${y}" ${c.done ? "disabled" : ""}>${c.done ? "" : "؟"}</button>`).join("")}</div>`).join("")}</div>`, "boardscreen");
      const t = token;
      const cell = await new Promise((res, rej) => document.querySelectorAll("[data-cell]").forEach(b => b.onclick = () => { if (t !== token) return rej(new Quit()); const [x, y] = b.dataset.cell.split("."); res(board[x].cards[y]); }));
      const value = VALUES[cell.q.lv] * (cell.gold ? 2 : 1);
      scene(`<h2>${cell.cat}</h2><p>هالبطاقة تسوى…</p>`); await drum(1100);
      scene(`<h2>${cell.cat}</h2><div class="value ${cell.gold ? "gold" : ""}">${AR(value)}</div>${cell.gold ? "<h1>السؤال الذهبي!</h1>" : ""}`); flash("#ffc933"); Sound.coin(); if (cell.gold) { confetti(80, ["#ffc933", "#fff0b0"]); say("twist"); }
      await go("اعرضوا السؤال");
      cell.done = true;                 // spent once the question is on screen
      save();
      await askCard(cell, value, k, options);
      save();
    }
    delete S.quiz; save();
  } });

/* ═════════ 2. المجلس قال : ranked answers ═════════ */
game({ id: "feud", name: "المجلس قال", color: "#ffd166", tag: "خمّنوا أشهر الأجوبة",
  how: { who: "كل الفرق تلعب. وأعضاء الفريق يجاوبون بالدور.", goal: "خمّنوا الأجوبة المخفية. الأعلى نقاطه أكثر.", steps: ["اسمعوا السؤال. أول فريق يجاوب يلعبه.", "قولوا جواب ورا جواب. المضيف يفتح الموجود.", "3 أخطاء؟ فريق ثاني يخطف النقاط بجواب واحد."],
    score: "كل جواب له رقم. النقاط = المفتوح × 3. آخر سؤال دبل.", end: "3 أسئلة أو 4.", special: "ترتيب الأجوبة من تخميننا، مو استبيان.",
    example: ["«أشهر عذر للتأخير؟»", "«الزحمة!» طلعت: 45.", "«القطوة أكلت الساعة» ✗", "بعد 3 أخطاء، الفريق الثاني قال «نمت»… وأخذ النقاط."] },
  async run() {
    const qs = draw("feud", CONTENT.feud, rounds(3, 4));
    for (const [round, f] of qs.entries()) {
      if (!fits(round)) break;
      const last = round === qs.length - 1, mult = last ? 6 : 3, open = f.answers.map(() => false);
      let pot = 0, strikes = 0;
      const board = head => `${head}${card(`<h2 class="q">${f.q}</h2>`, "question")}<div class="feud">${f.answers.map((a, i) => `<button data-a="${i}" class="${open[i] ? "open" : ""}"><b>${AR(i + 1)}</b><span>${open[i] ? a.t : ""}</span><i>${open[i] ? AR(a.p) : ""}</i></button>`).join("")}</div>`;
      const act = (head, buttons) => new Promise((res, rej) => {
        const t = token;
        scene(board(head), "feudq");
        document.querySelectorAll("[data-a]").forEach(b => b.onclick = () => { if (t !== token) return rej(new Quit()); if (!open[+b.dataset.a]) res(+b.dataset.a); });
        ask(buttons).then(res, rej);
      });
      const flip = i => { open[i] = true; pot += f.answers[i].p; Sound.yes(); };
      const peek = () => Secret.peek("للمضيف بس", `<ol class="peek">${f.answers.map(a => `<li>${a.t}</li>`).join("")}</ol>`);
      scene(`${bigNum(round + 1, "سؤال")}${last ? "<h1>النقاط دبل!</h1>" : ""}<p>لاعب من كل فريق يتجهز</p>`); await go("كمّلوا");
      await peek();
      scene(`${card(`<h2 class="q">${f.q}</h2>`, "question")}<h1>مين جاوب أول؟</h1>`);
      let k = await askTeam();
      while (strikes < 3 && open.includes(false)) {
        const head = `<div class="qhead">${plate(k, "sly")}<b>${AR(pot * mult)}</b><span class="strikes">${[0, 1, 2].map(i => `<i class="${i < strikes ? "on" : ""}">✗</i>`).join("")}</span></div>`;
        const r = await act(head, [["جواب غلط ✗", "x", "no"], ["ذكّرونا", "peek", "ghost"]]);
        if (r === "peek") await peek();
        else if (r === "x") { strikes++; scene(`<div class="stamp no">${"✗".repeat(strikes)}</div>`); flash("#ff4d5e"); Sound.no(); if (strikes === 2) say("thinking"); await sleep(1100); }
        else flip(r);
      }
      let winner = k;
      if (strikes === 3 && open.includes(false)) {
        const thief = others(k).sort((a, b) => T(a).score - T(b).score)[0];
        await wipe(`<h1>3 أخطاء!</h1>${plate(thief, "sly")}<h2>جواب واحد يخطف ${AR(pot * mult)} نقطة</h2>`, color(thief), null, "liar");
        const r = await act(`<div class="qhead">${plate(thief, "sly")}<b>${AR(pot * mult)}</b></div>`, [["ما جابوها ✗", "x", "no"]]);
        if (r !== "x") { flip(r); winner = thief; stat(thief, "steals"); }
        else stat(thief, "wrong");
      }
      open.fill(true);
      scene(board(`<div class="qhead">${plate(winner, "happy")}<b>+${AR(pot * mult)}</b></div>`), "feudq"); confetti(80);
      award({ [winner]: pot * mult }, "المجلس قال"); say(winner === k ? "right" : "steal", T(winner).name);
      await go();
    }
  } });

/* ═════════ 3. المندي : press your luck ═════════ */
const POTS = [
  { name: "مندي الحفرة", tip: "القدر ما ينتظر أحد.", burn: [8, 22], cap: 500, curve: t => t * t * 1.1 },
  { name: "كبسة على نار عالية", tip: "النقاط تزيد بسرعة… وتحترق بسرعة!", burn: [4, 12], cap: 600, curve: t => t * 52 },
  { name: "جريش على الهادي", tip: "بطيء وطويل. لا تنعسون!", burn: [14, 30], cap: 500, curve: t => t * 16 },
  { name: "دلّة تفور", tip: "تهتز كأنها بتفور… وأحيانًا تكذب.", burn: [8, 24], cap: 500, curve: t => t * 22, fake: true },
  { name: "سليق الطائف", tip: "النقاط تنط مرة وحدة، كل 3 ثواني.", burn: [6, 24], cap: 600, curve: t => Math.floor(t / 3) * 90 },
  { name: "طبخ في الظلام", tip: "النقاط مخفية! كم صارت؟ الله أعلم.", burn: [6, 22], cap: 600, curve: t => t * 30, hidden: true },
  { name: "المفطّح", tip: "قدر ذهبي: يوصل 900، بس عصبي.", burn: [5, 20], cap: 900, curve: t => t * t * 2.6 },
  { name: "لقيمات بالزيت", tip: "آخر فريق يطلع قبل الحرق: نقاطه دبل!", burn: [7, 20], cap: 450, curve: t => t * 26, lastDouble: true },
  { name: "شوي في الكشتة", tip: "الهوا يلعب بالجمر: تزيد وتنقص.", burn: [8, 26], cap: 600, curve: t => t * 22, wind: true },
  { name: "قدر الضغط", tip: "اسمعوا الصفارة… قرّبت؟ يمكن.", burn: [5, 25], cap: 600, curve: t => t * t * 1, whistle: true },
];
const POT_EVENTS = [
  { say: "زاد الجمر! النقاط أسرع", go: r => r.speed *= 1.7 },
  { say: "أحد فتح الغطا! نقص 50 نقطة", go: r => r.bonus -= 50 },
  { say: "وصلوا الضيوف! 100 نقطة زيادة", go: r => r.bonus += 100 },
  { say: "راعية البيت: «لا تحرقونه!»", go: () => {} },
  { say: "هدا الجمر شوي… أبطأ", go: r => r.speed *= .5 },
];
const potArt = () => svg("0 0 400 340", `<g class="flames">${[60, 120, 180, 240, 300].map((x, i) => `<path style="animation-delay:${i * -.17}s" d="M${x} 320c-30-10-26-40 0-70 4 22 16 20 18 6 22 26 24 56-18 64Z" fill="${i % 2 ? "#ffc933" : "#ff6a1a"}"/>`).join("")}</g>
  <path d="M40 130h320v90c0 50-70 74-160 74S40 270 40 220Z" fill="#3d4756" stroke="${INK}" stroke-width="8"/><path d="M70 170c10 70 60 90 90 92" stroke="#697588" stroke-width="14" fill="none" stroke-linecap="round"/>
  <path d="M20 124h360v26H20Z" fill="#566274" stroke="${INK}" stroke-width="8"/>
  <g class="lid"><path d="M50 124c10-52 80-72 150-72s140 20 150 72Z" fill="#4b5668" stroke="${INK}" stroke-width="8"/><circle cx="200" cy="44" r="22" fill="#ffc933" stroke="${INK}" stroke-width="8"/></g>
  <g class="steam" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" opacity=".5">${[110, 200, 290].map(x => `<path d="M${x} 40q-24-20 0-40t0-40"/>`).join("")}</g>`, "potart");
game({ id: "mandi", name: "المندي", color: "#ff8a3d", tag: "حظ وأعصاب",
  how: { who: "كل الفرق مع بعض. أي لاعب يقدر يقول «بس!».", goal: "وقّفوا القدر على أعلى رقم قبل يحترق.", steps: ["المضيف يولّع النار، والرقم يطلع.", "الفريق يقول «بس!» وقت ما يبي.", "المضيف يضغط على الفريق، ونقاطه تنحفظ."],
    score: "وقّفتوا قبل الحرق؟ الرقم لكم. تأخرتوا؟ صفر.", end: "3 قدور، والثالث دبل.", special: "كل قدر له طبع، اقرأوا تلميحه. وممكن تصير مفاجآت.",
    example: ["العداد 120: الصقور «بس!»", "العداد 310: البعارين «بس!»", "العداد 350… احترق!", "الضبان طمعوا: صفر."] },
  run: () => runMandi(false) });
async function runMandi(solo) {
    // who is in the pot: teams, or every player for themselves
    const E = solo ? live().map(p => ({ id: p.id, team: p.team, name: p.name, art: m => hero(p.hero, m), burn: () => {} }))
      : teamIds().map(k => ({ id: k, team: k, name: T(k).name, art: m => mascot(k, m), burn: () => stat(k, "burned") }));
    for (const [round, pot] of draw("pot", POTS, 3).entries()) {
      if (!fits(round)) break;
      // with phones every player is in the pot for themselves; a team takes the average of its players
      const phones = Party.on, U = phones ? live().map(p => ({ id: p.id, team: p.team, name: p.name, p, art: m => hero(p.hero, m), burn: () => {} })) : E;
      const stakes = round === 2 ? 2 : 1;
      scene(`<p class="kicker">القدر ${AR(round + 1)} من 3${stakes > 1 ? " · دبل" : ""}</p><h1>${pot.name}</h1>${potArt()}<p>${pot.tip}</p>`); await go("ولّعوا النار");
      const burnAt = pot.burn[0] + Math.random() * (pot.burn[1] - pot.burn[0]), eventAt = Math.random() < .8 ? 2.5 + Math.random() * pot.burn[0] : 1e9;
      const ev = pickOne(POT_EVENTS), bank = {}, order = [], t = token, r = { speed: 1, bonus: 0 };
      scene(`<div class="potlive">${potArt()}</div><div class="heat">${pot.hidden ? "؟؟" : "0"}</div><h2 class="potmsg">${pot.name}</h2>
        <div class="act teams ${solo || phones ? "people" : ""} ${phones && U.length > 8 ? "many" : ""}">${U.map(e => `<button class="team t${e.team}" data-bank="${e.id}" data-n="${e.id + 1}">${e.art("wow")}<span>${solo || phones ? "" : "بس! "}${esc(e.name)}</span></button>`).join("")}</div>`, "potscreen");
      let value = 0, clock = 0, real = 0, last = performance.now(), fired = false, beat = 0;
      const take = (k, v) => {
        const b = $(`[data-bank="${k}"]`), e = U.find(x => x.id === k); if (!b || k in bank) return;
        b.disabled = true; bank[k] = v; order.push(k); b.innerHTML = `${e.art("sly")}<span>${solo || phones ? esc(e.name) + " " : "معهم "}${AR(v * stakes)}</span>`; Sound.coin();
      };
      document.querySelectorAll("[data-bank]").forEach(b => b.onclick = () => take(+b.dataset.bank, value));
      // a phone's press counts at the moment it was pressed, not when it arrived
      const seen_ = [[Net.now(), 0]], valueAt = at => seen_.filter(x => x[0] <= at).at(-1)?.[1] ?? 0;
      let phoneBank = { close: async () => {} };
      if (phones) {
        const since = Net.now();
        phoneBank = await Party.open(U.map(e => e.p), { type: "buzz", label: "بس!", q: "اضغط قبل يحترق القدر" }, 60, (p, v) => take(p.id, valueAt(since + (+v || 0))));
        last = performance.now();
      }
      while (true) {
        await sleep(FAST ? 800 : 100);
        const now = performance.now(), dt = (now - last) / 1000 * (FAST ? 20 : 1); last = now; real += dt; clock += dt * r.speed;
        if (real >= burnAt || order.length === U.length) break;
        if (!fired && real >= eventAt) { fired = true; ev.go(r); $(".potmsg").textContent = ev.say; flash("#ff8a3d"); Sound.sting("mandi"); }
        const wind = pot.wind ? Math.sin(real * 1.7) * 60 : 0;
        value = Math.max(0, Math.min(pot.cap, Math.floor((pot.curve(clock) + r.bonus + wind) / 10) * 10));
        seen_.push([Net.now(), value]);
        const heat = Math.min(1, real / pot.burn[1]);
        $(".heat").textContent = pot.hidden ? "؟؟" : AR(value * stakes);
        $(".potlive").style.setProperty("--h", pot.fake && Math.sin(real * 2.3) > .93 ? 1 : heat);
        beat += dt; const gap = pot.whistle ? .15 + Math.abs(Math.sin(real)) * .9 : 1.1 - heat * .85;
        if (beat > gap) { beat = 0; pot.whistle ? Sound.tone(1500 + heat * 900, .12, "square", .05) : Sound.thud(); }
      }
      await phoneBank.close();
      alive(t);
      const all = order.length === U.length;
      if (pot.lastDouble && !all && order.length) bank[order.at(-1)] *= 2;
      if (phones && !solo) {                                          // fold the players back into their teams
        for (const e of E) {
          const mine = U.filter(u => u.team === e.id), sum = mine.reduce((n, u) => n + (bank[u.id] || 0), 0);
          e.share = mine.length ? Math.round(sum / mine.length / 10) * 10 : 0;
        }
        for (const k of Object.keys(bank)) delete bank[k];
        for (const e of E) if (e.share) bank[e.id] = e.share;
      }
      E.filter(e => !(e.id in bank)).forEach(e => e.burn());
      const got = Object.fromEntries(Object.entries(bank).map(([k, v]) => [k, v * stakes]));
      scene(`<div class="${all ? "" : "burnt"}">${potArt()}</div><div class="stamp ${all ? "yes" : "no"}">${all ? "كلكم طلعتوا!" : "احترق!"}</div>
        ${all ? `<p>كان باقي ${AR(Math.max(1, Math.round(burnAt - real)))} ثانية ويحترق…</p>` : ""}
        <div class="results ${solo ? "people" : ""}">${E.map(e => solo ? who(S.people[e.id], e.id in bank ? "happy" : "sad", `<i>${e.id in bank ? "+" + AR(got[e.id]) : "صفر"}</i>`) : plate(e.id, e.id in bank ? "happy" : "sad", `<i>${e.id in bank ? "+" + AR(got[e.id]) : "صفر"}</i>`)).join("")}</div>`);
      all ? Sound.yes() : (flash("#ff4d5e"), Sound.no(), Sound.ooh()); say(all ? "safe" : "burn");
      solo ? soloAward(got, "المندي") : award(got, "المندي"); await go();
    }
  }

/* ═════════ 4. وش هذي؟ : zooming picture ═════════ */
game({ id: "where", name: "وش هذي؟", color: "#2fd6b5", tag: "صورة تتوضح شوي شوي",
  how: { who: "كل اللاعبين، ولكل لاعب محاولة وحدة.", goal: "اعرفوا الصورة قبل غيركم.", steps: ["الصورة تبدأ مقرّبة، وتبعد خلال 30 ثانية.", "عرفتها؟ قول الجواب. المضيف يضغط فريقك، ثم اسمك.", "جواب واحد لكل لاعب. تنكشف الصورة؟ المضيف يختار أول جواب صح."],
    score: "بدري لين 400 نقطة. متأخر أقل، وأقلها 100.", end: "4 أو 5 صور.", special: "اللي جاوب ما يعيد ولا يلمّح.",
    example: ["شي أبيض وأسود مقرّب…", "ريان: «بقرة!» المضيف يضغط اسم ريان.", "دانة: «باندا!»", "تنكشف: باندا. النقاط لدانة."] },
  ready: () => PHOTOS.length >= 8,
  run: () => runWhere(false) });
async function runWhere(solo) {
    const packs = [...new Set(PHOTOS.map(p => p.pack))];
    scene(`<h1>أي صور؟</h1>`);
    const pack = await ask([["خلطة", "", "gold"], ...packs.map(p => [p, p, "ghost"])]);
    const pool = pack ? PHOTOS.filter(p => p.pack === pack) : PHOTOS;
    for (const [n, info] of draw("where." + pack, pool.map(p => p.file), rounds(4, 5)).map(f => PHOTOS.find(p => p.file === f)).entries()) {
      if (!fits(n)) break;
      const src = `assets/photos/${info.file}`, probe = new Image(), t = token;
      probe.src = src; await probe.decode().catch(() => {}); alive(t);
      const tall = probe.naturalHeight > probe.naturalWidth * .9;
      const ox = tall ? 44 + rnd(13) : 30 + rnd(41), oy = 18 + rnd(30), buzz = [], out = new Set();
      const frame = (cls, extra = "") => `<div class="screenframe ${tall ? "tall" : ""} ${cls}"><img src="${src}" alt="">${extra}</div>`;
      scene(`${frame("zooming", `<span class="pts"></span>`)}<p class="kicker">صورة ${AR(n + 1)} · ${info.pack}</p>`, "picscreen");
      const img = $(".screenframe img"), total = 30, clock = timer(total);
      img.style.transformOrigin = `${ox}% ${oy}%`;
      const value = () => Math.max(100, Math.ceil(clock.left() / total * 4) * 100);
      const zoom = setInterval(() => { const p = 1 - clock.left() / total; img.style.transform = `scale(${1 + 6 * (1 - p) ** 2})`; const tag = $(".screenframe .pts"); if (tag) tag.textContent = AR(value()); }, 60);
      try {
        while (true) {
          const pts = () => value();
          if (solo) {
            const open = live().filter(p => !out.has(p.id));
            if (!open.length) break;
            const got = await Party.race(open, [["أحد عرفها!", "buzz"], ["اكشفوا الصورة", "end", "ghost"]], "", [clock.done.then(() => ({ tap: "end" }))]);
            if (got.tap === "end") break;
            const worth = pts(); clock.pause(true);
            const p = got.buzz || await pickPlayer(open, "مين؟", "تراجع");
            if (got.buzz) toast(`${p.name} ضغط أول!`);
            clock.pause(false);
            if (!p) continue;
            out.add(p.id); buzz.push({ p, k: p.team, who: p.name, pts: worth, label: `${p.name} (${AR(buzz.length + 1)})` }); Sound.thud();
          } else {
          const open = teamIds().filter(k => (T(k).players.length ? T(k).players : [T(k).name]).some(p => !out.has(k + p)));
          if (!open.length) break;
          const got = await Party.race(live().filter(p => open.includes(p.team) && !out.has(p.team + p.name)), [...open.map(x => teamButton(x)), ["اكشفوا الصورة", "end", "ghost"]], "teams", [clock.done.then(() => ({ tap: "end" }))]);
          if (got.tap === "end") break;
          if (got.buzz) {
            const p = got.buzz; toast(`${p.name} ضغط أول!`);
            out.add(p.team + p.name); buzz.push({ k: p.team, who: p.name, pts: value(), label: `${p.name} (${AR(buzz.length + 1)})` }); Sound.thud();
            $(".kicker").innerHTML = chipsRow(buzz.map(b => b.who));
            continue;
          }
          const k = got.tap;
          const names = (T(k).players.length ? T(k).players : [T(k).name]).filter(p => !out.has(k + p));
          const pts = value();
          const who = names.length === 1 ? names[0] : await Promise.race([clock.done.then(() => names[0]), askName(names, "تراجع")]);
          $("#screen .act")?.remove();
          if (who == null) continue;
          out.add(k + who); buzz.push({ k, who, pts, label: `${who} (${AR(buzz.length + 1)})` }); Sound.thud();
          }
          $(".kicker").innerHTML = chipsRow(buzz.map(b => b.who));
        }
      } finally { clearInterval(zoom); clock.stop(); }
      scene(`${frame("contain")}<p>الصورة…</p>`, "picscreen"); await drum(1200);
      scene(`${frame("contain")}<h1 class="caption">${info.name}</h1>`, "picscreen"); flash("#2fd6b5"); Sound.yes();
      await sleep(900);
      let win = null;
      if (buzz.length) {
        $("#screen").insertAdjacentHTML("beforeend", `<p class="kicker">مين أول جواب صح؟</p>`);
        win = await ask([...buzz.map(b => [esc(b.label), b, "name"]), ["ما أحد", null, "ghost"]], "names");
      } else await go();
      if (win && solo) await winPoints(win.p, win.pts, info.name, esc(win.who));
      else if (win) { scene(`${stamp(esc(win.who), "yes")}${plate(win.k, "happy", `<i>+${AR(win.pts)}</i>`)}`); say("right", win.who); award({ [win.k]: win.pts }, info.name); stat(win.k, "right"); await go(); }
      else { Sound.ooh(); }
    }
}

/* ═════════ 5. عشرة في عشرة ═════════ */
game({ id: "ten", name: "عشرة في عشرة", color: "#ffb13d", tag: "عدّوا بسرعة… ولا تنخطف",
  how: { who: "كل دور لاعب واحد من الفريق.", goal: "عدّوا 10 أشياء قبل يخلص الوقت.", steps: ["قبل الموضوع، اختاروا: عادي ولا دبل؟", "يطلع الموضوع ويبدأ العد. المكرر ما ينحسب.", "ما كمّل؟ فريق ثاني يخطفها: 5 جديدة في 7 ثواني."],
    score: "السهل 100، والوسط 200، والصعب 300. الدبل يضاعف، وخسارته −100.", end: "لكل فريق دورين.", special: "بعض الأدوار فيها شرط غريب، ولازم تلتزمون فيه.",
    example: ["«10 فواكه»: سارة وصلت 8.", "البعارين: «نخطفها!»", "5 فواكه جديدة خلال 7 ثواني…", "150 نقطة للبعارين."] },
  async run() {
    scene(`<h1>كم ثانية؟</h1><p>العدد 10. وهي صعبة!</p>`);
    const secs = await ask([["10 ثواني", 10], ["20 ثانية", 20]]);
    const n = S.teams.length, total = n * rounds(n > 2 ? 1 : 2, 2), order = ranking().reverse();
    for (let i = 0; i < total && fits(i, n); i++) {
      const k = order[i % n], who = nextPlayer(k), level = 1 + Math.min(2, Math.floor(i / total * 3));
      const [[, topic]] = draw("ten" + level, CONTENT.ten.filter(x => x[0] === level));
      const [twist, how] = i % 2 ? pickOne(CONTENT.tenTwists.slice(1)) : CONTENT.tenTwists[0];
      scene(`${plate(k, "wow")}<h1>${esc(who)}</h1><p>${["", "سهل", "وسط", "صعب"][level]} · نقاطه ${AR(level * 100)}${twist === "عادي" ? "" : ` · <em>${twist}</em>: ${how}`}</p>`);
      const dbl = await ask([["عادي", 1], ["دبل!", 2, "no"]]);
      scene(`<p class="kicker">${esc(who)} · ${twist}</p>${card(`<p>عدّوا 10</p><h1>${topic}</h1>`, "question")}`); await drum(700);
      const r = await timed(secs, [["10 كاملة ✓", "yes", "yes"], ["ما كمّل ✗", "no", "no"]]);
      let ok = r === "yes";
      if (r === "time") { scene(`<div class="stamp no">خلص!</div>${card(`<h1>${topic}</h1>`, "question")}`); ok = await ask([["وصل 10 ✓", true, "yes"], ["ما وصل ✗", false, "no"]]); }
      if (ok) { scene(`${stamp("كفو!", "yes")}${plate(k, "happy")}`); say("right", who); award({ [k]: level * 100 * dbl }, "عشرة في عشرة"); stat(k, "right"); await go(); continue; }
      stat(k, "wrong");
      if (dbl === 2) award({ [k]: -100 }, "اختار دبل وما كمّل");
      scene(`${stamp("ما كمّل!", "no")}<h2>مين يخطفها؟ 5 جديدة في 7 ثواني</h2>`); say("wrong", who);
      const thief = await askTeam(others(k), "ما أحد");
      if (thief < 0) continue;
      const tn = nextPlayer(thief);
      scene(`${plate(thief, "sly")}<h1>${esc(tn)}: 5 جديدة</h1><h2>${topic}</h2>`); await go("ابدأوا العد");
      scene(`<p class="kicker">${esc(tn)}</p>${card(`<p>5 جديدة من</p><h1>${topic}</h1>`, "question")}`);
      let s = await timed(7, [["خطفوها ✓", "yes", "yes"], ["ما قدروا ✗", "no", "no"]]);
      if (s === "time") { scene(`<h1>خلص!</h1>`); s = await ask([["وصل ✓", "yes", "yes"], ["ما وصل ✗", "no", "no"]]); }
      scene(`${stamp(s === "yes" ? "انخطفت!" : "ولا خطفة", s === "yes" ? "gold" : "no")}${plate(thief, s === "yes" ? "happy" : "sad")}`);
      if (s === "yes") { say("steal", tn); award({ [thief]: 150 }, "خطفة"); stat(thief, "steals"); } else { say("wrong", tn); award({ [thief]: -50 }, "خطفة ما تمت"); }
      await go();
    }
  } });

/* ═════════ 6. ولا كلمة ═════════ */
game({ id: "taboo", name: "ولا كلمة", color: "#ff6b8a", tag: "تمثيل صامت",
  how: { who: "ممثل واحد، وفريقه يخمّن.", goal: "فريقكم يعرف العنوان من تمثيلكم.", steps: ["الممثل بس يشوف العنوان.", "يأشر على النوع وعدد الكلمات، ويمثّل بدون أي صوت.", "ما عرفوها؟ فريق ثاني له تخمين واحد."],
    score: "عرفوها: 250 نقطة. خطفها الخصم: 100.", end: "كل فريق يمثّل مرتين. وإذا الفرق أربع، مرة.", special: "مرة وحدة لكل فريق: 30 ثانية زيادة.",
    example: ["يلف يده كأنها كاميرا: «فيلم».", "إصبع واحد: كلمة وحدة.", "يمثّل سفينة تغرق…", "«تيتانيك!»"] },
  async run() {
    const n = S.teams.length, help = teamIds().map(() => true), total = n * (n > 3 ? 1 : 2), order = ranking().reverse(), cats = Object.keys(CONTENT.charades);
    for (let i = 0; i < total && fits(i, n); i++) {
      const k = order[i % n], who = nextPlayer(k), cat = pickOne(cats), [title] = draw("charades." + cat, CONTENT.charades[cat]);
      scene(`${plate(k, "wow")}<p>الممثل</p><h1>${esc(who)}</h1>`); await go("يلا");
      await Secret.show([{ to: [personOf(k, who)], q: "مثّلها · " + cat, word: title }]);
      let left = 90, result = null;
      while (result === null) {
        scene(`${plate(k, "wow")}<h1>ولا كلمة!</h1><h2>التمثيل على ${esc(who)} · النوع: ${cat}</h2>`);
        const clock = timer(left);
        const r = await Promise.race([clock.done.then(() => "time"), ask([["عرفوها ✓", "yes", "yes"], ["ما عرفوها ✗", "no", "no"], ...(help[k] ? [["+30 ثانية", "more", "ghost"]] : [])])]);
        left = clock.left(); clock.stop(); $("#screen .act")?.remove();
        if (r === "more") { help[k] = false; left += 30; Sound.coin(); } else result = r;
      }
      if (result === "yes") { scene(`${stamp("عرفوها!", "yes")}<div class="answer">${title}</div>${plate(k, "happy")}`); say("right", T(k).name); award({ [k]: 250 }, title); stat(k, "right"); await go(); continue; }
      const thief = others(k).sort((a, b) => T(a).score - T(b).score)[0];
      scene(`${plate(thief, "sly")}<h1>تبون تخطفونها؟</h1><p>تخمين واحد بس</p>`); say("steal", T(thief).name);
      const s = await timed(15, [["خطفوها ✓", "yes", "yes"], ["غلط ✗", "no", "no"]]);
      scene(`<p>العنوان: ${cat}</p><div class="answer">${title}</div>`); Sound.ooh();
      if (s === "yes") { award({ [thief]: 100 }, title); stat(thief, "steals"); }
      await go();
    }
  } });

/* ═════════ 8. أقوى رد ═════════ */
game({ id: "roast", name: "أقوى رد", color: "#ff5fb0", tag: "تحدّي ضحك",
  how: { who: "لاعب ضد لاعب من فريقين، والباقين جمهور.", goal: "ردّكم يضحّك المجلس أكثر من رد الخصم.", steps: ["لاعب من فريقين، وموقف واحد للاثنين.", "15 ثانية تفكير، وبعدها كل لاعب يقول رده.", "الباقين يأشرون، والمضيف يضغط على الفايز."],
    score: "الفايز 250 نقطة. تعادل؟ لكل واحد 100.", end: "3 تحدّيات أو 5.", special: "6 أنواع: أقوى رد، أسوأ عذر، وش تقول؟، اقنعنا، المحامي، كذبة مقنعة. اضحكوا على الموقف، مو على الأشكال.",
    example: ["«أسوأ عذر: ليش تأخرت على العزيمة؟»", "فهد: «كنت أدوّر مفتاح، وهو بيدي».", "نوف: «طلعت من أمس، والزحمة لين الحين».", "المجلس كله على نوف."] },
  async run() {
    const formats = shuffle(Object.keys(CONTENT.comedy)), n = S.teams.length;
    for (let d = 0; d < rounds(3, 5) && fits(d); d++) {
      const a = d % n, b = (d + 1 + Math.floor(d / n) % (n - 1)) % n, f = formats[d % formats.length], F = CONTENT.comedy[f];
      const na = nextPlayer(a), nb = nextPlayer(b), [q] = draw("comedy." + f, F.list);
      const vs = `<p class="kicker">${f} · ${F.rule}</p>${card(`<h2 class="q">${q}</h2>`, "question")}<div class="versus">${plate(a, "sly", `<i>${esc(na)}</i>`)}<em>ضد</em>${plate(b, "sly", `<i>${esc(nb)}</i>`)}</div>`;
      scene(vs); Sound.sting("roast"); await timed(15, [["جاهزين", 1]]);
      for (const [k, who] of [[a, na], [b, nb]]) { scene(`<p class="kicker">${f}: ${q}</p>${mascot(k, "wow", "mid")}<h1>${esc(who)}، تفضّل</h1>`); Sound.thud(); await timed(30, [["خلص الرد", 1]]); }
      let w;
      const voters = live().filter(p => !(p.team === a && p.name === na) && !(p.team === b && p.name === nb));
      if (Party.on && voters.length) {
        const votes = await Secret.collect(voters, () => ({ type: "pick", q: "مين رده أقوى؟", options: [{ id: "a", name: na }, { id: "b", name: nb }] }), `${vs}<h2>صوّتوا بالسر</h2>`, 20, { open: true });
        const n = x => Object.values(votes).filter(v => v === x).length;
        scene(`${vs}<h2>${esc(na)} ${AR(n("a"))} · ${esc(nb)} ${AR(n("b"))}</h2>`); await go("الفايز");
        w = n("a") === n("b") ? -1 : n("a") > n("b") ? a : b;
      } else {
        await chant("أشّروا على الأقوى");
        scene(vs);
        w = await ask([teamButton(a, esc(na)), teamButton(b, esc(nb)), ["تعادل", -1, "ghost"]], "teams");
      }
      if (w < 0) { scene(`<div class="stamp gold">تعادل!</div>`); Sound.ooh(); award({ [a]: 100, [b]: 100 }, f); }
      else { scene(`${stamp(esc(w === a ? na : nb), "yes")}${plate(w, "happy", `<i>+250</i>`)}`); say("funny"); award({ [w]: 250 }, f); stat(w, "duels"); }
      await go();
    }
  } });

/* ═════════ 9. على مين؟! ═════════ */
game({ id: "liar", name: "على مين؟!", color: "#5be39a", tag: "صدق ولا كذب",
  how: { who: "لاعب يحكي سالفة، والفرق الثانية تحقق معه.", goal: "خلّوا الفريق الثاني يصدّق سالفتكم.", steps: ["الراوي بس يشوف: يقول الصدق ولا يكذب.", "يحكي السالفة، وبعدها تحققون معه 45 ثانية.", "كل فريق خصم يقرر: صدق ولا كذب."],
    score: "قراركم صح؟ 200 نقطة. انخدعتوا؟ للراوي 250.", end: "لكل فريق دورين. وإذا الفرق أكثر من فريقين، دور.", special: "الراوي لازم يجاوب على كل سؤال.",
    example: ["«أغرب شي أكلته»", "تركي: «جراد بالعسل…»", "الخصوم: كذب!", "وطلعت صدق. 250 نقطة لفريق تركي."] },
  async run() {
    const n = S.teams.length, total = n === 2 ? rounds(2, 4) : n, order = ranking().reverse();
    for (let i = 0; i < total && fits(i, n); i++) {
      const k = order[i % n], who = nextPlayer(k), [topic] = draw("liar", CONTENT.liar), truth = Math.random() < .5;
      scene(`${plate(k, "sly")}<p>الراوي</p><h1>${esc(who)}</h1>`); await go("يلا");
      await Secret.show([{ to: [personOf(k, who)], q: topic, word: truth ? "قول الصدق" : "اكذب!" }]);
      scene(`<p class="kicker">السالفة عند ${esc(who)}</p>${card(`<h2 class="q">${topic}</h2>`, "question")}<p>اسألوه… ولا تصدقونه بسرعة</p>`); say("lie");
      await timed(45, [["خلصت السالفة", 1]]);
      const guess = {};
      if (Party.on) {
        // every player outside the storyteller's team votes; a team's answer is its majority, a tie counts as «صدق»
        const voters = live().filter(p => p.team !== k);
        const votes = await Secret.collect(voters, () => ({ type: "pick", q: "صدق ولا كذب؟", options: [{ id: "t", name: "صدق" }, { id: "f", name: "كذب" }] }), `<h1>صدق ولا كذب؟</h1><p>${topic}</p><p>صوّتوا بالسر</p>`, 20, { open: true });
        for (const j of others(k)) { const mine = voters.filter(p => p.team === j).map(p => votes[p.id]); guess[j] = mine.filter(v => v === "f").length <= mine.filter(v => v === "t").length; }
      } else for (const j of others(k)) { scene(`${plate(j, "sly")}<h1>صدق ولا كذب؟</h1><p>${topic}</p>`); guess[j] = await ask([["صدق", true, "yes"], ["كذب", false, "no"]]); }
      scene(`<h1>والحقيقة…</h1>`, "dim"); await drum(1600);
      scene(`${stamp(truth ? "صدق!" : "كذب!", truth ? "yes" : "no")}${mascot(k, truth ? "happy" : "sly", "mid")}`);
      const pts = {}; let fooled = 0;
      for (const j of others(k)) if (guess[j] === truth) { pts[j] = 200; stat(j, "right"); } else fooled++;
      if (fooled) { pts[k] = fooled * 250; stat(k, "fooled", fooled); }
      say(fooled ? "steal" : "right", fooled ? who : "اللي حققوا"); award(pts, "على مين");
      await go();
    }
  } });
