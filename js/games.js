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

/** Only `name` may look. Hidden again on tap or after a few seconds. */
async function secret(who, html, note = "إلا", name = "") {
  scene(`${emblem("closed", "huge")}<h1>${who}</h1><h2>${note} <em>${esc(name)}</em></h2>`, "dim");
  await go("الكل مغمّض");
  Sound.thud(); scene(`${card(html, "secret")}<p>احفظها… تختفي بعد شوي</p>`, "dim");
  await Promise.race([go("حفظتها، أخفها"), sleep(7000)]);
  scene(`${emblem("eye", "huge")}<h1>فتّحوا!</h1>`); Sound.whoosh();
  await sleep(1100);
}
/** 3-2-1 so everyone moves at once */
async function chant(text) {
  for (const n of [3, 2, 1]) { scene(`<div class="count3">${AR(n)}</div><h2>${text}</h2>`); Sound.thud(); await sleep(750); }
  scene(`<div class="count3 go">الحين!</div><h2>${text}</h2>`); Sound.clap(.8); await sleep(900);
}

/* ═════════ 1. أصابع فوق : the board ═════════ */
const VALUES = { 1: 100, 2: 200, 3: 400 };
/** cards played with this many columns: every team gets the same number */
const cardCount = (cats, per) => Math.floor(cats * per / S.teams.length) * S.teams.length;
/** about 75 seconds a card: an estimate, not a measurement */
const minutes = cards => Math.max(5, Math.round(cards * 1.25 / 5) * 5);
/** the big board: the host picks one to six categories of six cards, seeing how long each choice takes */
async function chooseSize() {
  scene(`<h1>كم مجال؟</h1><p>كل مجال ٦ بطاقات، والوقت تقريبي</p>`);
  return ask([1, 2, 3, 4, 5, 6].map(n => [`<b>${AR(n)}</b><small>${AR(cardCount(n, 6))} بطاقة<br>حوالي ${AR(minutes(cardCount(n, 6)))} دقيقة</small>`, n, "size"]), "sizes");
}
async function chooseCats(count) {
  scene(`<h1>مجالات اللوحة</h1><p>نختار لكم ${AR(count)} مجالات، أو اختاروها أنتم</p>`);
  if (await ask([["اختاروا لنا", 1], ["نختار بنفسنا", 0]])) {
    const groups = shuffle([...new Set(QUIZ.map(c => c.group))]);
    let pick;
    for (let tries = 0; tries < 30; tries++) {
      const g = shuffle(groups);
      pick = Array.from({ length: count }, (_, i) => pickOne(QUIZ.filter(c => c.group === g[i % g.length]))).map(c => c.id);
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
    "جغرافيا العالم": [SHOW(["pyramids", "taj", "wall", "colosseum", "liberty", "bigben", "opera", "petra", "khalifa", "machu", "fuji", "pisa"]), "وش اسم هالمعلم؟"],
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
function buildBoard(cats, per) {
  const board = cats.map(id => {
    const c = QUIZ.find(x => x.id === id), pool = [];
    for (const lv of shuffle((per > 4 ? [1, 1, 2, 2, 3, 3] : [1, 2, 3, 2]).slice(0, per))) {
      const fresh = c.list.filter(q => q.lv === lv && !pool.includes(q));
      pool.push(draw(`qb.${id}.${lv}`, fresh.length ? fresh : c.list.filter(q => !pool.includes(q)))[0]);
    }
    return { name: c.name, cards: pool.map(q => ({ q, cat: c.name, done: false, gold: false })) };
  });
  addPhotos(board, cats);
  pickOne(board.flatMap(c => c.cards)).gold = true;
  return board;
}
async function askCard(cell, value, first, options) {
  const { q } = cell, answer = q.a[0], opts = shuffle(q.a);
  let showOpts = false;
  for (let turn = 0; turn < 2; turn++) {
    const k = turn ? others(first).sort((a, b) => T(a).score - T(b).score)[0] : first;
    if (turn) await wipe(`<h1>السؤال انتقل!</h1>${plate(k, "sly")}`, color(k), null, "liar");
    const who = nextPlayer(k);
    let left = turn ? 30 : 60, verdict = null;
    while (verdict === null) {
      scene(`<div class="qhead">${plate(k, "sly")}<span>${cell.cat}</span><b>${AR(value)}</b></div>${q.img ? `<figure class="qphoto ${showOpts ? "small" : ""}"><img src="${q.img.startsWith("data:") ? q.img : "assets/photos/" + q.img}" alt=""></figure>` : ""}${card(`<h2 class="q">${q.q}</h2>`, "question")}
        ${showOpts ? `<div class="opts">${opts.map((o, i) => `<div class="o${i}"><b>${AR(i + 1)}</b>${o}</div>`).join("")}</div>` : `<p>المتكلم باسم الفريق: <em>${esc(who)}</em></p>`}`, q.img ? "quizq photo" : "quizq");
      const clock = timer(left);
      const pressed = ask([["صح ✓", "yes", "yes"], ["غلط ✗", "no", "no"], [turn ? "جاوبوا، ورّني" : "ورّني الجواب", "peek", "ghost"], ...(options[k] && !showOpts ? [["الخيارات", "opts", "ghost"]] : [])]);
      const r = await Promise.race([clock.done.then(() => "time"), pressed]);
      left = clock.left(); clock.stop(); $("#screen .act")?.remove();
      if (r === "opts") { options[k] = false; showOpts = true; left = Math.max(left, 15); Sound.coin(); continue; }
      if (r === "peek") {
        if (!turn) { scene(`${emblem("closed", "huge")}<h1>الكل يغمّض!</h1><h2>الحكم بس يشوف</h2>`, "dim"); await go("مغمّضين"); }
        scene(`<p>الجواب الصحيح</p><div class="answer">${answer}</div>`, "dim");
        verdict = await ask([["قالوه ✓", true, "yes"], ["ما قالوه ✗", false, "no"]]);
        continue;
      }
      if (r === "time") { scene(stamp("خلص الوقت!", "no")); say("time", T(k).name); await sleep(1700); }
      verdict = r === "yes";
    }
    if (verdict) {
      scene(`${stamp(turn ? "سرقوها!" : "صح!", "yes")}<div class="answer">${answer}</div>${plate(k, "happy", `<i>+${AR(value)}</i>`)}`);
      say(turn ? "steal" : "right", T(k).name);
      award({ [k]: value }, "أصابع فوق"); stat(k, turn ? "steals" : "right");
      await go(); return k;
    }
    stat(k, "wrong");
    if (turn === 0) { scene(`${stamp("غلط!", "no")}${plate(k, "sad")}`); say("wrong", T(k).name); if (cell.gold) award({ [k]: -value / 4 }, "السؤال الذهبي"); await sleep(1900); }
  }
  scene(`<p>محد جابها… الجواب</p><div class="answer">${answer}</div>`); Sound.ooh(); say("wrong", "الفريقين"); await go();
  return -1;
}
game({ id: "quiz", name: "أصابع فوق", color: "#4cc3ff", tag: "لوحة أسئلة وسرقات",
  how: { who: "فريقين إلى أربعة. متكلم واحد يقول جواب الفريق، والحكم يمسك الجهاز.", goal: "فريقكم يجمع أغلى بطاقات اللوحة.", steps: ["اختاروا بطاقة «؟». قيمتها تنكشف بعد الاختيار.", "عندكم ٦٠ ثانية وجواب واحد.", "غلطتوا؟ الفريق الثاني عنده ٣٠ ثانية يسرقها."],
    score: "سهل ١٠٠ · وسط ٢٠٠ · صعب ٤٠٠ · الذهبية دبل (وغلطتها تنقص ربعها).", end: "لما ياخذ كل فريق نفس عدد البطاقات.", special: "لكل فريق مرة وحدة: «الخيارات».",
    example: ["الصقور يختارون من «تاريخنا»: طلعت ٤٠٠!", "فكروا دقيقة… وجاوبوا غلط.", "البعارين عندهم ٣٠ ثانية.", "طلبوا «الخيارات» وجابوها: +٤٠٠."] },
  async run() {
    // the board is kept in the night, so quitting to the menu or reloading carries on where it stopped
    if (!S.quiz) {
      const full = S.mode === "quiz", teams = S.teams.length;
      const columns = full ? await chooseSize() : teams === 3 ? 3 : 4, per = full ? 6 : teams === 3 ? 3 : 2;   // in a night: 8 or 9
      const cats = await chooseCats(columns);
      S.quiz = { board: buildBoard(cats, per), options: teamIds().map(() => true), order: ranking().reverse(), total: cardCount(columns, per) };   // whoever is last picks first
      save();
    }
    const { board, options, order, total } = S.quiz, n = S.teams.length;
    paintBar();                       // scores and power cards are up from the first pick
    for (let played; (played = board.flatMap(c => c.cards).filter(c => c.done).length) < total;) {
      const k = order[played % n];
      scene(`<div class="turnline">${mascot(k, "sly")}<h2>دور ${esc(T(k).name)}: اختاروا بطاقة</h2><span>باقي ${AR(total - played)}</span></div>
        <div class="board ${board[0].cards.length > 4 ? "tall" : ""}" style="--n:${board.length}">${board.map((col, x) => `<div><h3>${col.name}</h3>${col.cards.map((c, y) => `<button data-cell="${x}.${y}" ${c.done ? "disabled" : ""}>${c.done ? "" : "؟"}</button>`).join("")}</div>`).join("")}</div>`, "boardscreen");
      const t = token;
      const cell = await new Promise((res, rej) => document.querySelectorAll("[data-cell]").forEach(b => b.onclick = () => { if (t !== token) return rej(new Quit()); const [x, y] = b.dataset.cell.split("."); res(board[x].cards[y]); }));
      const value = VALUES[cell.q.lv] * (cell.gold ? 2 : 1);
      scene(`<h2>${cell.cat}</h2><p>هالبطاقة تسوى…</p>`); await drum(1100);
      scene(`<h2>${cell.cat}</h2><div class="value ${cell.gold ? "gold" : ""}">${AR(value)}</div>${cell.gold ? "<h1>السؤال الذهبي!</h1>" : ""}`); flash("#ffc933"); Sound.coin(); if (cell.gold) { confetti(80, ["#ffc933", "#fff0b0"]); say("twist"); }
      await go("اعرض السؤال");
      cell.done = true;                 // spent once the question is on screen
      save();
      await askCard(cell, value, k, options);
      save();
    }
    delete S.quiz; save();
  } });

/* ═════════ 2. المجلس قال : ranked answers ═════════ */
game({ id: "feud", name: "المجلس قال", color: "#ffd166", tag: "خمّنوا جواب الأغلبية",
  how: { who: "كل الفرق. أعضاء الفريق يجاوبون بالدور.", goal: "خمّنوا الأجوبة المخفية، الأغلى أولًا.", steps: ["اقرأوا السؤال، وأول فريق يصيح يلعبه.", "قولوا جواب ورا جواب. الحكم يفتح الموجود.", "ثلاث أخطاء، والفريق الثاني يسرق المبلغ بجواب واحد."],
    score: "كل جواب له رقم. المبلغ = المفتوح × ٣، وآخر سؤال دبل.", end: "ثلاث أسئلة أو أربعة.", special: "ترتيب الأجوبة تخمين فريق اللعبة، مو استبيان.",
    example: ["«أشهر عذر للتأخير؟»", "«الزحمة!» انفتحت ٤٥.", "«الكلب أكل الساعة» ✗", "بعد ثلاث ✗ الفريق الثاني قال «نمت»… وأخذ كل شي."] },
  async run() {
    const qs = draw("feud", CONTENT.feud, rounds(3, 4));
    for (const [round, f] of qs.entries()) {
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
      const peek = async () => {
        scene(`${emblem("closed", "huge")}<h1>الكل يغمّض… إلا الحكم</h1>`, "dim"); await go("مغمّضين");
        scene(`<p>للحكم فقط</p><ol class="peek">${f.answers.map(a => `<li>${a.t}</li>`).join("")}</ol>`, "dim"); await go("حفظتها");
      };
      scene(`${bigNum(round + 1, "سؤال")}${last ? "<h1>المبلغ دبل!</h1>" : ""}<p>جهّزوا واحد من كل فريق</p>`); await go("كمّل");
      await peek();
      scene(`${card(`<h2 class="q">${f.q}</h2>`, "question")}<h1>مين صاح أول؟</h1>`);
      let k = await askTeam();
      while (strikes < 3 && open.includes(false)) {
        const head = `<div class="qhead">${plate(k, "sly")}<b>${AR(pot * mult)}</b><span class="strikes">${[0, 1, 2].map(i => `<i class="${i < strikes ? "on" : ""}">✗</i>`).join("")}</span></div>`;
        const r = await act(head, [["جواب غلط ✗", "x", "no"], ["ذكّرني", "peek", "ghost"]]);
        if (r === "peek") await peek();
        else if (r === "x") { strikes++; scene(`<div class="stamp no">${"✗".repeat(strikes)}</div>`); flash("#ff4d5e"); Sound.no(); if (strikes === 2) say("thinking"); await sleep(1100); }
        else flip(r);
      }
      let winner = k;
      if (strikes === 3 && open.includes(false)) {
        const thief = others(k).sort((a, b) => T(a).score - T(b).score)[0];
        await wipe(`<h1>ثلاث أخطاء!</h1>${plate(thief, "sly")}<h2>جواب واحد يسرق ${AR(pot * mult)}</h2>`, color(thief), null, "liar");
        const r = await act(`<div class="qhead">${plate(thief, "sly")}<b>${AR(pot * mult)}</b></div>`, [["ما صابوا ✗", "x", "no"]]);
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
  { name: "مندي الحفرة", tip: "الأصل: اصبروا على قد أعصابكم.", burn: [8, 22], cap: 500, curve: t => t * t * 1.1 },
  { name: "كبسة على نار عالية", tip: "تزيد بسرعة… وتحترق بسرعة!", burn: [4, 12], cap: 600, curve: t => t * 52 },
  { name: "جريش على الهادي", tip: "بطيء وطويل. النعاس خطر.", burn: [14, 30], cap: 500, curve: t => t * 16 },
  { name: "دلّة تفور", tip: "تهتز كأنها بتفور… وأحيانًا تكذب.", burn: [8, 24], cap: 500, curve: t => t * 22, fake: true },
  { name: "سليق الطائف", tip: "النقاط تقفز قفزات، كل ثلاث ثواني.", burn: [6, 24], cap: 600, curve: t => Math.floor(t / 3) * 90 },
  { name: "طبخ في الظلام", tip: "ما تشوفون النقاط! كم صارت؟ الله أعلم.", burn: [6, 22], cap: 600, curve: t => t * 30, hidden: true },
  { name: "المفطّح", tip: "قدر ذهبي: لين ٩٠٠، بس عصبي.", burn: [5, 20], cap: 900, curve: t => t * t * 2.6 },
  { name: "لقيمات بالزيت", tip: "آخر فريق يطلع قبل الحرق: نقاطه دبل!", burn: [7, 20], cap: 450, curve: t => t * 26, lastDouble: true },
  { name: "شوي في الكشتة", tip: "الهوا يلعب بالجمر: تزيد وتنقص.", burn: [8, 26], cap: 600, curve: t => t * 22, wind: true },
  { name: "قدر الضغط", tip: "اسمعوا الصفارة… تقرّب؟ يمكن.", burn: [5, 25], cap: 600, curve: t => t * t * 1, whistle: true },
];
const POT_EVENTS = [
  { say: "زاد الجمر! النقاط أسرع", go: r => r.speed *= 1.7 },
  { say: "أحد فتح الغطا! نقص ٥٠", go: r => r.bonus -= 50 },
  { say: "ضيوف وصلوا! +١٠٠ على القدر", go: r => r.bonus += 100 },
  { say: "أم العيال: «لا تحرقونه!»", go: () => {} },
  { say: "انطفى الجمر شوي… أبطأ", go: r => r.speed *= .5 },
];
const potArt = () => svg("0 0 400 340", `<g class="flames">${[60, 120, 180, 240, 300].map((x, i) => `<path style="animation-delay:${i * -.17}s" d="M${x} 320c-30-10-26-40 0-70 4 22 16 20 18 6 22 26 24 56-18 64Z" fill="${i % 2 ? "#ffc933" : "#ff6a1a"}"/>`).join("")}</g>
  <path d="M40 130h320v90c0 50-70 74-160 74S40 270 40 220Z" fill="#3d4756" stroke="${INK}" stroke-width="8"/><path d="M70 170c10 70 60 90 90 92" stroke="#697588" stroke-width="14" fill="none" stroke-linecap="round"/>
  <path d="M20 124h360v26H20Z" fill="#566274" stroke="${INK}" stroke-width="8"/>
  <g class="lid"><path d="M50 124c10-52 80-72 150-72s140 20 150 72Z" fill="#4b5668" stroke="${INK}" stroke-width="8"/><circle cx="200" cy="44" r="22" fill="#ffc933" stroke="${INK}" stroke-width="8"/></g>
  <g class="steam" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" opacity=".5">${[110, 200, 290].map(x => `<path d="M${x} 40q-24-20 0-40t0-40"/>`).join("")}</g>`, "potart");
game({ id: "mandi", name: "المندي", color: "#ff8a3d", tag: "حظ وأعصاب",
  how: { who: "كل الفرق مع بعض، وأي واحد من الفريق يصيح.", goal: "طلّعوا من القدر بأعلى رقم قبل ما يحترق.", steps: ["الحكم يولّع النار والرقم يبدأ يطلع.", "الفريق يصيح «بس!» متى ما يبي.", "الحكم يضغط الفريق. رقمكم ينحفظ."],
    score: "اللي طلع ياخذ رقمه. اللي تأخر ياخذ صفر.", end: "ثلاث قدور، والثالث دبل.", special: "كل قدر له طبع، اقرأوا تلميحه. وممكن تصير مفاجآت وسط الطبخ.",
    example: ["العداد ١٢٠: الصقور «بس!»", "العداد ٣١٠: البعارين «بس!»", "العداد ٣٥٠… احترق!", "الضبان طمعوا: صفر."] },
  run: () => runMandi(false) });
async function runMandi(solo) {
    // who is in the pot: teams, or every player for themselves
    const E = solo ? S.people.map(p => ({ id: p.id, team: p.team, name: p.name, art: m => hero(p.hero, m), burn: () => {} }))
      : teamIds().map(k => ({ id: k, team: k, name: T(k).name, art: m => mascot(k, m), burn: () => stat(k, "burned") }));
    for (const [round, pot] of draw("pot", POTS, 3).entries()) {
      const stakes = round === 2 ? 2 : 1;
      scene(`<p class="kicker">القدر ${AR(round + 1)} من ٣${stakes > 1 ? " · دبل" : ""}</p><h1>${pot.name}</h1>${potArt()}<p>${pot.tip}</p>`); await go("ولّعها");
      const burnAt = pot.burn[0] + Math.random() * (pot.burn[1] - pot.burn[0]), eventAt = Math.random() < .8 ? 2.5 + Math.random() * pot.burn[0] : 1e9;
      const ev = pickOne(POT_EVENTS), bank = {}, order = [], t = token, r = { speed: 1, bonus: 0 };
      scene(`<div class="potlive">${potArt()}</div><div class="heat">${pot.hidden ? "؟؟" : "٠"}</div><h2 class="potmsg">${pot.name}</h2>
        <div class="act teams ${solo ? "people" : ""}">${E.map(e => `<button class="team t${e.team}" data-bank="${e.id}" data-n="${e.id + 1}">${e.art("wow")}<span>${solo ? "" : "بس! "}${esc(e.name)}</span></button>`).join("")}</div>`, "potscreen");
      let value = 0, clock = 0, real = 0, last = performance.now(), fired = false, beat = 0;
      document.querySelectorAll("[data-bank]").forEach(b => b.onclick = () => { if (b.disabled) return; const k = +b.dataset.bank; b.disabled = true; bank[k] = value; order.push(k); b.innerHTML = `${E[k].art("sly")}<span>${solo ? esc(E[k].name) + " " : "معهم "}${AR(value * stakes)}</span>`; Sound.coin(); });
      while (true) {
        await sleep(FAST ? 800 : 100);
        const now = performance.now(), dt = (now - last) / 1000 * (FAST ? 20 : 1); last = now; real += dt; clock += dt * r.speed;
        if (real >= burnAt || order.length === E.length) break;
        if (!fired && real >= eventAt) { fired = true; ev.go(r); $(".potmsg").textContent = ev.say; flash("#ff8a3d"); Sound.sting("mandi"); }
        const wind = pot.wind ? Math.sin(real * 1.7) * 60 : 0;
        value = Math.max(0, Math.min(pot.cap, Math.floor((pot.curve(clock) + r.bonus + wind) / 10) * 10));
        const heat = Math.min(1, real / pot.burn[1]);
        $(".heat").textContent = pot.hidden ? "؟؟" : AR(value * stakes);
        $(".potlive").style.setProperty("--h", pot.fake && Math.sin(real * 2.3) > .93 ? 1 : heat);
        beat += dt; const gap = pot.whistle ? .15 + Math.abs(Math.sin(real)) * .9 : 1.1 - heat * .85;
        if (beat > gap) { beat = 0; pot.whistle ? Sound.tone(1500 + heat * 900, .12, "square", .05) : Sound.thud(); }
      }
      alive(t);
      const all = order.length === E.length;
      if (pot.lastDouble && !all && order.length) bank[order.at(-1)] *= 2;
      E.filter(e => !(e.id in bank)).forEach(e => e.burn());
      const got = Object.fromEntries(Object.entries(bank).map(([k, v]) => [k, v * stakes]));
      scene(`<div class="${all ? "" : "burnt"}">${potArt()}</div><div class="stamp ${all ? "yes" : "no"}">${all ? "كلكم طلعتوا!" : "احترق!"}</div>
        ${all ? `<p>كان بيحترق بعد ${AR(Math.max(1, Math.round(burnAt - real)))} ثانية…</p>` : ""}
        <div class="results ${solo ? "people" : ""}">${E.map(e => solo ? who(S.people[e.id], e.id in bank ? "happy" : "sad", `<i>${e.id in bank ? "+" + AR(got[e.id]) : "صفر"}</i>`) : plate(e.id, e.id in bank ? "happy" : "sad", `<i>${e.id in bank ? "+" + AR(got[e.id]) : "صفر"}</i>`)).join("")}</div>`);
      all ? Sound.yes() : (flash("#ff4d5e"), Sound.no(), Sound.ooh()); say(all ? "safe" : "burn");
      solo ? soloAward(got, "المندي") : award(got, "المندي"); await go();
    }
  }

/* ═════════ 4. وش هذي؟ : zooming picture ═════════ */
game({ id: "where", name: "وش هذي؟", color: "#2fd6b5", tag: "صورة تتوضح شوي شوي",
  how: { who: "كل اللاعبين، ولكل واحد محاولة وحدة.", goal: "اعرفوا الصورة بدري قبل غيركم.", steps: ["الصورة تبدأ مقرّبة وتبعد خلال ٣٠ ثانية.", "عرفها واحد؟ يقول جوابه، والحكم يضغط فريقه ثم اسمه.", "لكل لاعب محاولة وحدة. لما تنكشف، الحكم يختار أول واحد جابها."],
    score: "بدري لين ٤٠٠، ومتأخر أقل (أدنى ١٠٠).", end: "أربع أو خمس صور.", special: "اللي جاوب ما يعيد ولا يلمّح.",
    example: ["شي أبيض وأسود مقرّب…", "ريان: «بقرة!» (الحكم يضغط اسمه)", "دانة: «باندا!»", "تنكشف: باندا. دانة تاخذ النقاط."] },
  ready: () => PHOTOS.length >= 8,
  run: () => runWhere(false) });
async function runWhere(solo) {
    const packs = [...new Set(PHOTOS.map(p => p.pack))];
    scene(`<h1>أي صور؟</h1>`);
    const pack = await ask([["خلطة", "", "gold"], ...packs.map(p => [p, p, "ghost"])]);
    const pool = pack ? PHOTOS.filter(p => p.pack === pack) : PHOTOS;
    for (const [n, info] of draw("where." + pack, pool.map(p => p.file), rounds(4, 5)).map(f => PHOTOS.find(p => p.file === f)).entries()) {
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
            const open = S.people.filter(p => !out.has(p.id));
            if (!open.length) break;
            const r = await Promise.race([clock.done.then(() => "end"), ask([["أحد عرفها!", "buzz"], ["اكشف الصورة", "end", "ghost"]])]);
            $("#screen .act")?.remove();
            if (r === "end") break;
            const worth = pts(); clock.pause(true);
            const p = await pickPlayer(open, "مين؟", "تراجع");
            clock.pause(false);
            if (!p) continue;
            out.add(p.id); buzz.push({ p, k: p.team, who: p.name, pts: worth, label: `${p.name} (${AR(buzz.length + 1)})` }); Sound.thud();
          } else {
          const open = teamIds().filter(k => (T(k).players.length ? T(k).players : [T(k).name]).some(p => !out.has(k + p)));
          if (!open.length) break;
          const k = await Promise.race([clock.done.then(() => "end"), ask([...open.map(x => teamButton(x)), ["اكشف الصورة", "end", "ghost"]], "teams")]);
          $("#screen .act")?.remove();
          if (k === "end") break;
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
      scene(`${frame("contain")}<p>هي…</p>`, "picscreen"); await drum(1200);
      scene(`${frame("contain")}<h1 class="caption">${info.name}</h1>`, "picscreen"); flash("#2fd6b5"); Sound.yes();
      await sleep(900);
      let win = null;
      if (buzz.length) {
        $("#screen").insertAdjacentHTML("beforeend", `<p class="kicker">مين أول واحد قالها صح؟</p>`);
        win = await ask([...buzz.map(b => [esc(b.label), b, "name"]), ["ولا أحد", null, "ghost"]], "names");
      } else await go();
      if (win && solo) await winPoints(win.p, win.pts, info.name, esc(win.who));
      else if (win) { scene(`${stamp(esc(win.who), "yes")}${plate(win.k, "happy", `<i>+${AR(win.pts)}</i>`)}`); say("right", win.who); award({ [win.k]: win.pts }, info.name); stat(win.k, "right"); await go(); }
      else { Sound.ooh(); }
    }
}

/* ═════════ 5. عشرة في عشرة ═════════ */
game({ id: "ten", name: "عشرة في عشرة", color: "#ffb13d", tag: "عدّوا بسرعة… أو ننسرق",
  how: { who: "لاعب واحد من الفريق بالدور.", goal: "عدّوا عشرة أشياء قبل ما يخلص الوقت.", steps: ["لاعب من الفريق، وقبل الموضوع: عادي ولا دبّلوها؟", "يطلع الموضوع ويبدأ العد. المكرر ما ينحسب.", "ما كمّل؟ فريق ثاني يسرقها: خمسة جديدة في ٧ ثواني."],
    score: "سهل ١٠٠ · وسط ٢٠٠ · صعب ٣٠٠. الدبل يضاعف، وفشله −١٠٠.", end: "دورين لكل فريق.", special: "بعض الأدوار فيها قيد غريب، والقيد إلزامي.",
    example: ["«عدّ ١٠ فواكه» — سارة وصلت ثمانية.", "البعارين يصيحون: نسرقها!", "خمس فواكه جديدة قبل ٧ ثواني…", "+١٥٠ للبعارين."] },
  async run() {
    scene(`<h1>كم ثانية؟</h1><p>عشرة هي الأصل، وهي صعبة</p>`);
    const secs = await ask([["١٠ ثواني", 10], ["٢٠ ثانية", 20]]);
    const n = S.teams.length, total = n * rounds(n > 2 ? 1 : 2, 2), order = ranking().reverse();
    for (let i = 0; i < total; i++) {
      const k = order[i % n], who = nextPlayer(k), level = 1 + Math.min(2, Math.floor(i / total * 3));
      const [[, topic]] = draw("ten" + level, CONTENT.ten.filter(x => x[0] === level));
      const [twist, how] = i % 2 ? pickOne(CONTENT.tenTwists.slice(1)) : CONTENT.tenTwists[0];
      scene(`${plate(k, "wow")}<h1>${esc(who)}</h1><p>${["", "سهل", "وسط", "صعب"][level]} · يسوى ${AR(level * 100)}${twist === "عادي" ? "" : ` · <em>${twist}</em>: ${how}`}</p>`);
      const dbl = await ask([["عادي", 1], ["دبّلوها!", 2, "no"]]);
      scene(`<p class="kicker">${esc(who)} · ${twist}</p>${card(`<p>عدّ عشرة</p><h1>${topic}</h1>`, "question")}`); await drum(700);
      const r = await timed(secs, [["عشرة كاملة ✓", "yes", "yes"], ["ما كمّل ✗", "no", "no"]]);
      let ok = r === "yes";
      if (r === "time") { scene(`<div class="stamp no">خلص!</div>${card(`<h1>${topic}</h1>`, "question")}`); ok = await ask([["لحق عشرة ✓", true, "yes"], ["ما لحق ✗", false, "no"]]); }
      if (ok) { scene(`${stamp("كفو!", "yes")}${plate(k, "happy")}`); say("right", who); award({ [k]: level * 100 * dbl }, "عشرة في عشرة"); stat(k, "right"); await go(); continue; }
      stat(k, "wrong");
      if (dbl === 2) award({ [k]: -100 }, "دبّلوها وما كمّلوا");
      scene(`${stamp("ما كمّل!", "no")}<h2>مين يسرقها؟ خمسة جديدة في ٧ ثواني</h2>`); say("wrong", who);
      const thief = await askTeam(others(k), "محد");
      if (thief < 0) continue;
      const tn = nextPlayer(thief);
      scene(`${plate(thief, "sly")}<h1>${esc(tn)}: خمسة جديدة</h1><h2>${topic}</h2>`); await go("ابدأ العد");
      scene(`<p class="kicker">${esc(tn)}</p>${card(`<p>خمسة جديدة من</p><h1>${topic}</h1>`, "question")}`);
      let s = await timed(7, [["سرقها ✓", "yes", "yes"], ["ما قدر ✗", "no", "no"]]);
      if (s === "time") { scene(`<h1>خلص!</h1>`); s = await ask([["لحق ✓", "yes", "yes"], ["ما لحق ✗", "no", "no"]]); }
      scene(`${stamp(s === "yes" ? "انسرقت!" : "ولا سرقة", s === "yes" ? "gold" : "no")}${plate(thief, s === "yes" ? "happy" : "sad")}`);
      if (s === "yes") { say("steal", tn); award({ [thief]: 150 }, "سرقة"); stat(thief, "steals"); } else { say("wrong", tn); award({ [thief]: -50 }, "سرقة فاشلة"); }
      await go();
    }
  } });

/* ═════════ 6. ولا كلمة ═════════ */
game({ id: "taboo", name: "ولا كلمة", color: "#ff6b8a", tag: "تمثيل صامت",
  how: { who: "ممثل واحد، وفريقه يخمّن.", goal: "فريقكم يعرف العنوان من تمثيلكم.", steps: ["الممثل بس يشوف العنوان.", "يأشر على النوع وعدد الكلمات، ويمثّل بدون أي صوت.", "ما عرفوها؟ الفريق الثاني له تخمين واحد."],
    score: "عرفوها ٢٥٠ · سرقها الخصم ١٠٠.", end: "كل فريق يمثّل مرتين (مرة إذا أربع فرق).", special: "مرة وحدة لكل فريق: ٣٠ ثانية زيادة.",
    example: ["يدير كاميرا بيده: «فيلم».", "إصبع واحد: كلمة وحدة.", "يمثّل سفينة تغرق…", "«تيتانيك!»"] },
  async run() {
    const n = S.teams.length, help = teamIds().map(() => true), total = n * (n > 3 ? 1 : 2), order = ranking().reverse(), cats = Object.keys(CONTENT.charades);
    for (let i = 0; i < total; i++) {
      const k = order[i % n], who = nextPlayer(k), cat = pickOne(cats), [title] = draw("charades." + cat, CONTENT.charades[cat]);
      scene(`${plate(k, "wow")}<p>الممثل</p><h1>${esc(who)}</h1>`); await go("يلا");
      await secret(`${esc(T(k).name)} يغمّضون`, `<p>${cat}</p><div class="answer">${title}</div>`, "والممثل بس يشوف:", who);
      let left = 90, result = null;
      while (result === null) {
        scene(`${plate(k, "wow")}<h1>ولا كلمة!</h1><h2>${esc(who)} يمثّل · النوع: ${cat}</h2>`);
        const clock = timer(left);
        const r = await Promise.race([clock.done.then(() => "time"), ask([["عرفوها ✓", "yes", "yes"], ["استسلموا ✗", "no", "no"], ...(help[k] ? [["+٣٠ ثانية", "more", "ghost"]] : [])])]);
        left = clock.left(); clock.stop(); $("#screen .act")?.remove();
        if (r === "more") { help[k] = false; left += 30; Sound.coin(); } else result = r;
      }
      if (result === "yes") { scene(`${stamp("عرفوها!", "yes")}<div class="answer">${title}</div>${plate(k, "happy")}`); say("right", T(k).name); award({ [k]: 250 }, title); stat(k, "right"); await go(); continue; }
      const thief = others(k).sort((a, b) => T(a).score - T(b).score)[0];
      scene(`${plate(thief, "sly")}<h1>تسرقونها؟</h1><p>تخمين واحد بس</p>`); say("steal", T(thief).name);
      const s = await timed(15, [["سرقوها ✓", "yes", "yes"], ["غلط ✗", "no", "no"]]);
      scene(`<p>كانت ${cat}</p><div class="answer">${title}</div>`); Sound.ooh();
      if (s === "yes") { award({ [thief]: 100 }, title); stat(thief, "steals"); }
      await go();
    }
  } });

/* ═════════ 7. مين الأطرش؟ ═════════ */
/** up to six players, taken in turn from every team */
function cast() {
  const out = [], size = S.teams.reduce((n, t) => n + t.players.length, 0);
  for (let i = 0; out.length < Math.min(6, size) && i < 60; i++) { const k = i % S.teams.length; if (!T(k).players.length) continue; const name = nextPlayer(k); if (!out.some(p => p.k === k && p.name === name)) out.push({ k, name }); }
  return out;
}
game({ id: "atrash", name: "مين الأطرش؟", color: "#b79bff", tag: "واحد سؤاله غير",
  how: { who: "من ٣ لاعبين، ولين ستة على المسرح.", goal: "اكشفوا اللي جاه سؤال ثاني وهو ما يدري.", steps: ["لين ستة على المسرح. كل واحد يشوف سؤاله لحاله.", "كل واحد يقول جوابه بس، بدون السؤال.", "ينكشف سؤال الأغلبية، تتناقشون، وكل فريق يتهم واحد."],
    score: "فريق كشف الأطرش ٢٥٠. ما كشفه أغلب الخصوم؟ فريق الأطرش ٣٠٠.", end: "جولتين.", special: "ممنوع تقولون السؤال قبل ينكشف.",
    example: ["الأغلبية: «كم كوب قهوة تشرب؟»", "الأطرش: «كم مرة تشيك جوالك؟»", "الأجوبة: ٢ … ٣ … «خمسين!»", "الكل عليه."] },
  minPlayers: 3,
  async run() {
    for (let round = 1; round <= 2; round++) {
      const [pair] = draw("atrash", CONTENT.atrash), flip = rnd(2), main = pair[flip], odd = pair[1 - flip];
      const stageList = cast(), deaf = pickOne(stageList);
      scene(`${bigNum(round, "الجولة")}<h1>على المسرح</h1>${chipsRow(stageList.map(p => p.name))}<p>واحد منكم سؤاله غير… حتى هو ما يدري</p>`); await go("ابدأوا");
      for (const p of stageList) await secret("الكل يغمّض", `<p>سؤالك:</p><h1>${p === deaf ? odd : main}</h1>`, "إلا", p.name);
      scene(`<h1>قولوا أجوبتكم بالترتيب</h1>${chipsRow(stageList.map(p => p.name))}<p>الجواب بس، بدون السؤال!</p>`); await go("قالوا كلهم");
      scene(`<p class="kicker">سؤال الأغلبية كان</p>${card(`<h2 class="q">${main}</h2>`, "question")}<p>مين جوابه ما يركب؟</p>`); Sound.sting("atrash"); say("lie");
      await timed(60, [["نصوّت", 1]]);
      const votes = {};
      for (const k of teamIds()) {
        const list = stageList.filter(p => p.k !== k).map(p => p.name);
        if (!list.length) continue;
        scene(`${plate(k, "sly")}<h1>مين تتهمون؟</h1><p>${card(main)}</p>`);
        votes[k] = await askName(list);
      }
      scene(`<h1>الأطرش هو…</h1>`, "dim"); await drum(1800);
      scene(`${stamp(esc(deaf.name), "gold")}<p>سؤاله كان: ${odd}</p>`);
      const rivals = Object.keys(votes).map(Number).filter(k => k !== deaf.k), caught = rivals.filter(k => votes[k] === deaf.name);
      const pts = Object.fromEntries(caught.map(k => [k, 250]));
      const escaped = caught.length * 2 <= rivals.length - (rivals.length === 1 ? 0 : 1) && rivals.length > 0 && caught.length < rivals.length;
      if (escaped) pts[deaf.k] = 300;
      say(escaped ? "steal" : "right", escaped ? deaf.name : "الكاشفين"); award(pts, "مين الأطرش");
      await go();
    }
  } });

/* ═════════ 8. أقوى رد ═════════ */
game({ id: "roast", name: "أقوى رد", color: "#ff5fb0", tag: "مبارزة ضحك",
  how: { who: "لاعب ضد لاعب من فريقين، والباقين جمهور.", goal: "ردكم يضحّك المجلس أكثر من رد خصمكم.", steps: ["واحد من فريقين، وموقف واحد للاثنين.", "١٥ ثانية تفكير، وكل واحد يأدي رده.", "الباقين يأشرون، والحكم يضغط الفايز."],
    score: "الفايز ٢٥٠ · تعادل ١٠٠ لكل واحد.", end: "ثلاث مبارزات أو خمس.", special: "ستة أنواع: أقوى رد، أسوأ عذر، وش تقول؟، اقنعنا، المحامي، كذبة مقنعة. اضحكوا على الموقف، مو على الأشكال.",
    example: ["«أسوأ عذر: ليش ما رديت على أمك؟»", "فهد: «الجوال كان يصلي».", "نوف: «كنت أتمرن ما أرد».", "المجلس كله على نوف."] },
  async run() {
    const formats = shuffle(Object.keys(CONTENT.comedy)), n = S.teams.length;
    for (let d = 0; d < rounds(3, 5); d++) {
      const a = d % n, b = (d + 1 + Math.floor(d / n) % (n - 1)) % n, f = formats[d % formats.length], F = CONTENT.comedy[f];
      const na = nextPlayer(a), nb = nextPlayer(b), [q] = draw("comedy." + f, F.list);
      const vs = `<p class="kicker">${f} · ${F.rule}</p>${card(`<h2 class="q">${q}</h2>`, "question")}<div class="versus">${plate(a, "sly", `<i>${esc(na)}</i>`)}<em>ضد</em>${plate(b, "sly", `<i>${esc(nb)}</i>`)}</div>`;
      scene(vs); Sound.sting("roast"); await timed(15, [["جاهزين", 1]]);
      for (const [k, who] of [[a, na], [b, nb]]) { scene(`<p class="kicker">${f}: ${q}</p>${mascot(k, "wow", "mid")}<h1>${esc(who)}، تفضّل</h1>`); Sound.thud(); await timed(30, [["خلّص رده", 1]]); }
      await chant("أشّروا على الأقوى");
      scene(vs);
      const w = await ask([teamButton(a, esc(na)), teamButton(b, esc(nb)), ["تعادل", -1, "ghost"]], "teams");
      if (w < 0) { scene(`<div class="stamp gold">تعادل!</div>`); Sound.ooh(); award({ [a]: 100, [b]: 100 }, f); }
      else { scene(`${stamp(esc(w === a ? na : nb), "yes")}${plate(w, "happy", `<i>+٢٥٠</i>`)}`); say("funny"); award({ [w]: 250 }, f); stat(w, "duels"); }
      await go();
    }
  } });

/* ═════════ 9. على مين؟! ═════════ */
game({ id: "liar", name: "على مين؟!", color: "#5be39a", tag: "صدق ولا كذب",
  how: { who: "راوي واحد، والفرق الثانية تحقق معه.", goal: "مشّوا سالفتكم على الفريق الثاني.", steps: ["الراوي بس يشوف: يصدق ولا يكذب.", "يحكي السالفة، والكل يحقق معه ٤٥ ثانية.", "كل فريق خصم يقرر: صدق ولا كذب."],
    score: "حكمتوا صح ٢٠٠ · كل فريق انخدع يعطي الراوي ٢٥٠.", end: "دورين لكل فريق (دور إذا أكثر من فريقين).", special: "الراوي لازم يجاوب على كل سؤال.",
    example: ["«أغرب شي أكلته»", "تركي: «جراد بالعسل…»", "الخصوم: كذب!", "وطلعت صدق. +٢٥٠ لفريق تركي."] },
  async run() {
    const n = S.teams.length, total = n === 2 ? rounds(2, 4) : n, order = ranking().reverse();
    for (let i = 0; i < total; i++) {
      const k = order[i % n], who = nextPlayer(k), [topic] = draw("liar", CONTENT.liar), truth = Math.random() < .5;
      scene(`${plate(k, "sly")}<p>الراوي</p><h1>${esc(who)}</h1>`); await go("يلا");
      await secret("الكل يغمّض", `<div class="stamp ${truth ? "yes" : "no"}">${truth ? "قل الصدق" : "اكذب!"}</div><h2>${topic}</h2>`, "إلا", who);
      scene(`<p class="kicker">${esc(who)} يحكي</p>${card(`<h2 class="q">${topic}</h2>`, "question")}<p>اسألوه… ولا تصدقونه بسهولة</p>`); say("lie");
      await timed(45, [["خلصت السالفة", 1]]);
      const guess = {};
      for (const j of others(k)) { scene(`${plate(j, "sly")}<h1>صدق ولا كذب؟</h1><p>${topic}</p>`); guess[j] = await ask([["صدق", true, "yes"], ["كذب", false, "no"]]); }
      scene(`<h1>والحقيقة…</h1>`, "dim"); await drum(1600);
      scene(`${stamp(truth ? "صدق!" : "كذب!", truth ? "yes" : "no")}${mascot(k, truth ? "happy" : "sly", "mid")}`);
      const pts = {}; let fooled = 0;
      for (const j of others(k)) if (guess[j] === truth) { pts[j] = 200; stat(j, "right"); } else fooled++;
      if (fooled) { pts[k] = fooled * 250; stat(k, "fooled", fooled); }
      say(fooled ? "steal" : "right", fooled ? who : "المحققين"); award(pts, "على مين");
      await go();
    }
  } });
