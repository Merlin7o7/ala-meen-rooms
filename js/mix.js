/* The individual + team mix: game types, the running order, and the individual version of each game that has one.
   Points won alone go to the player (their team collects them too); team points go to every member. */
"use strict";
const TYPES = {
  solo: { name: "لحالك", sub: "كل لاعب لحاله", color: "#2fd6b5" },
  team: { name: "فرق", sub: "فريقك معك", color: "#4cc3ff" },
  duel: { name: "تحدي", sub: "لاعب ضد لاعب", color: "#ff5d73" },
  one: { name: "الكل ضد لاعب", sub: "لاعب قدّام المجلس كله", color: "#ffc933" },
};
const FORMATS = {
  mix: { name: "مختلط", sub: "مرة كل لاعب لحاله، ومرة فرق. وفيه بطل وفريق فايز.", em: "card" },
  solo: { name: "لحالك", sub: "كل لاعب لحاله، وبطل واحد", em: "crown" },
  team: { name: "فرق", sub: "فرق بس", em: "bolt" },
};
let gameType = "team";                                           // the type of the game on screen
const badge = (t, big = false) => `<div class="typebadge ${big ? "big" : ""}" style="--c:${TYPES[t].color}"><b>${TYPES[t].name}</b>${big ? `<small>${TYPES[t].sub}</small>` : ""}</div>`;

/* ---------- running order ---------- */
const soloable = id => !!GAMES[id].solo;
/** which games are played individually: alternate, and never three of a kind in a row where a game allows it */
function sides(plan, format = S.format) {
  if (format !== "mix") return plan.map(id => format === "solo" && soloable(id));
  const out = [];
  for (const [i, id] of plan.entries()) out.push(soloable(id) && (i ? !out[i - 1] : true));
  return out;
}
/** the games that play best in teams */
const TEAM_TURNS = ["quiz", "feud", "draw", "taboo", "bluff", "password", "backs", "around", "wave", "auction", "whoami", "order", "closest"];
/** n games for a night: half individual, half team, in turns */
function mixedLineup(n, format = S.format) {
  const all = Object.values(GAMES).filter(usable).map(g => g.id);
  if (format === "team") return lineup(n);
  if (format === "solo") return draw("solo.lineup", all.filter(soloable), Math.min(n, all.filter(soloable).length));
  const first = rnd(2), plan = [], solos = [];
  for (let i = 0; i < n; i++) {
    const solo = (i + first) % 2 === 0, left = all.filter(id => !plan.includes(id));
    const best = left.filter(id => solo ? soloable(id) : TEAM_TURNS.includes(id));
    const pool = best.length ? best : left.filter(id => !solo || soloable(id));
    plan.push(pickOne(pool.length ? pool : left));
    solos.push(solo && soloable(plan[i]));
  }
  plan.sides = solos;
  return plan;
}
/** the sides that go with mixedLineup */
const mixedSides = plan => S.format === "mix" && plan.sides ? plan.sides : sides(plan);

/* ---------- picking players: a panel over the current screen, so clocks and pictures stay ---------- */
const chip = p => `${hero(p.hero, "plain")}<span>${esc(p.name)}</span>`;
/** the panel: buttons with the question above them */
function panelAsk(title, buttons) {
  const pressed = ask(buttons, "picker");
  $("#screen .act.picker").insertAdjacentHTML("afterbegin", `<h2>${title}</h2>`);
  return pressed;
}
/** one tap on one player. Resolves with the player, or null for `none` */
async function pickPlayer(list, title, none) {
  const id = await panelAsk(title, [...list.map(p => [chip(p), p.id, "person t" + p.team]), ...(none ? [[none, -1, "ghost none"]] : [])]);
  return id < 0 ? null : S.people[id];
}
/** tick any number of players, then confirm */
async function pickPlayers(list, title) {
  const chosen = new Set();
  while (true) {
    const id = await panelAsk(title, [...list.map(p => [chip(p), p.id, "person t" + p.team + (chosen.has(p.id) ? " on" : "")]), [`تمام (${AR(chosen.size)})`, -1, "gold none"]]);
    if (id < 0) return [...chosen].map(i => S.people[i]);
    chosen.has(id) ? chosen.delete(id) : chosen.add(id);
  }
}
/** players take turns in the individual games, teams mixed */
function nextPerson() { S.pturn ||= 0; return S.people[S.pturn++ % S.people.length]; }
const who = (p, mood = "happy", extra = "") => `<div class="who person" style="--c:${color(p.team)}">${hero(p.hero, mood)}<b>${esc(p.name)}</b>${extra}</div>`;
const turns = (quick, full) => Math.min(S.people.length, rounds(quick, full));
const board5 = () => `<ol class="players">${personRank().slice(0, 8).map((p, i) => `<li style="--c:${color(p.team)}"><em>${AR(i + 1)}</em><b>${esc(p.name)}</b><span>${AR(p.score)}</span></li>`).join("")}</ol>`;
async function winPoints(p, pts, why, head = "كفو!") { scene(`${stamp(head, "yes")}${who(p, "happy", `<i>+${AR(pts)}</i>`)}`); say("right", p.name); soloAward({ [p.id]: pts }, why); await go(); }

/* ---------- وش هذي؟ ---------- */
GAMES.where.solo = { type: "solo",
  how: { who: "كل لاعب لحاله. محاولة وحدة لكل صورة.", goal: "اعرف الصورة قبل الكل. والنقاط لك.", steps: ["الصورة تبدأ مقرّبة، وتبعد خلال ٣٠ ثانية.", "عرفتها؟ قول الجواب. المضيف يضغط «أحد عرفها»، ثم اسمك.", "تنكشف الصورة؟ المضيف يختار أول جواب صح."],
    score: "بدري لين ٤٠٠ نقطة. متأخر أقل، وأقلها ١٠٠.", end: "٤ أو ٥ صور.", special: "قلت جوابك؟ لا تعيد ولا تلمّح.",
    example: ["شي برتقالي مقرّب…", "سارة: «جزر!»", "فهد: «ناروتو!»", "تنكشف: ناروتو. النقاط لفهد."] },
  run: () => runWhere(true) };

/* ---------- المندي ---------- */
GAMES.mandi.solo = { type: "solo",
  how: { who: "كل لاعب لحاله، والقدر واحد للكل.", goal: "وقّف القدر على أعلى رقم قبل يحترق.", steps: ["المضيف يولّع النار، والرقم يطلع.", "تبي توقّف؟ قول اسمك و«بس!».", "المضيف يضغط اسمك، ونقاطك تنحفظ."],
    score: "وقّفت قبل الحرق؟ الرقم لك. تأخرت؟ صفر.", end: "٣ قدور، والثالث دبل.", special: "كل قدر له طبع، اقرأوا تلميحه.",
    example: ["العداد ١٢٠: نوف «بس!»", "العداد ٣١٠: ريان «بس!»", "العداد ٣٥٠… احترق!", "الباقين صفر."] },
  run: () => runMandi(true) };

/* ---------- ارسمها and ولا كلمة: one shows, everyone else races to guess ---------- */
async function guessRace(p, word, sec, frame) {
  frame();
  const clock = timer(sec);
  while (true) {
    const r = await Promise.race([clock.done.then(() => "time"), ask([["أحد عرفها ✓", "got", "yes"], ["ما أحد عرفها", "no", "no"]])]);
    $("#screen .act")?.remove();
    if (r !== "got") { clock.stop(); return null; }
    const left = clock.left(); clock.pause(true);
    const q = await pickPlayer(S.people.filter(x => x !== p), "مين أول جواب صح؟", "تراجع");
    if (q) { clock.stop(); return { q, left }; }
    clock.pause(false);
  }
}
async function guessed(p, hit, word, why) {
  if (!hit) { scene(`${stamp("راحت!", "no")}<div class="answer">${word}</div>`); await go(); return; }
  const pts = 200 + (hit.left > 40 ? 100 : 0);
  scene(`${stamp("عرفها!", "yes")}<div class="answer">${word}</div><div class="results">${who(hit.q, "happy", `<i>+${AR(pts)}</i>`)}${who(p, "happy", "<i>+١٥٠</i>")}</div>`);
  say("right", hit.q.name); soloAward({ [hit.q.id]: pts, [p.id]: 150 }, why); await go();
}
GAMES.draw.solo = { type: "solo",
  how: { who: "كل دور رسّام واحد، والباقين يتسابقون على التخمين.", goal: "خمّن أول واحد، أو ارسم شي ينعرف بسرعة.", steps: ["الكل يغمّض إلا الرسّام، وهو يشوف الكلمة.", "يرسم على الشاشة بدون كلام ولا حروف ولا أرقام.", "أول واحد يقول الكلمة، المضيف يضغط اسمه."],
    score: "اللي خمّن ٢٠٠ نقطة، وخلال ٢٠ ثانية ٣٠٠. والرسّام ١٥٠.", end: "٤ رسّامين أو ٦.", special: "ما أحد عرفها؟ ولا نقطة لأحد.",
    example: ["دانة تشوف: «ساهر».", "ترسم سيارة وكاميرا تفلّش.", "تركي: «ساهر!»", "تركي ٣٠٠ نقطة، ودانة ١٥٠."] },
  async run() {
    for (let t = 0, n = turns(4, 6); t < n; t++) {
      const p = nextPerson(), [word] = draw("drawing", DRAWINGS);
      await secret("الكل يغمّض", `<small>ارسمها</small><h1>${word}</h1>`, "إلا الرسّام", p.name);
      const hit = await guessRace(p, word, 60, () => { scene(`<div class="padhead">${who(p, "plain")}<h2>يرسم</h2></div><div class="padwrap"><canvas id="pad" width="1500" height="560"></canvas><div class="pens">${["#120c1c", "#e8344e", "#1f7ae0", "#19a35a", "#ffb000", "#fffdf6"].map((c, i) => `<button data-pen="${c}" class="${i ? "" : "on"}" style="background:${c}">${i === 5 ? "مسح" : ""}</button>`).join("")}<button data-wipe>امسح الكل</button></div></div>`, "drawscreen"); sketchPad(); });
      await guessed(p, hit, word, "ارسمها");
    }
  } };
GAMES.taboo.solo = { type: "solo",
  how: { who: "كل دور ممثل واحد، والباقين يتسابقون على التخمين.", goal: "اعرف العنوان أول واحد، أو مثّله بوضوح.", steps: ["الممثل بس يشوف العنوان.", "يأشر على النوع وعدد الكلمات، ويمثّل بدون أي صوت.", "أول واحد يقول العنوان، المضيف يضغط اسمه."],
    score: "اللي عرفها ٢٠٠ نقطة، وبدري ٣٠٠. والممثل ١٥٠.", end: "٤ ممثلين أو ٦.", special: "ممنوع الهمس وتحريك الشفايف.",
    example: ["يلف يده كأنها كاميرا: «فيلم».", "إصبع واحد: كلمة وحدة.", "يمثّل سفينة تغرق…", "«تيتانيك!»"] },
  async run() {
    const cats = Object.keys(CONTENT.charades);
    for (let t = 0, n = turns(4, 6); t < n; t++) {
      const p = nextPerson(), cat = pickOne(cats), [title] = draw("charades." + cat, CONTENT.charades[cat]);
      scene(`${who(p)}<h1>دورك تمثّل</h1>`); await go("يلا");
      await secret("الكل يغمّض", `<p>${cat}</p><div class="answer">${title}</div>`, "إلا الممثل:", p.name);
      const hit = await guessRace(p, title, 75, () => scene(`${who(p, "wow")}<h1>ولا كلمة!</h1><h2>النوع: ${cat}</h2>`));
      await guessed(p, hit, title, title);
    }
  } };

/* ---------- عشرة في عشرة: one player against the room ---------- */
GAMES.ten.solo = { type: "one",
  how: { who: "لاعب واحد قدام المجلس كله.", goal: "عدّ ١٠ قبل يخلص الوقت، ولا يخطفها المجلس.", steps: ["يطلع اسمك. قبل الموضوع: عادي ولا دبل؟", "يطلع الموضوع وتبدأ تعد. المكرر ما ينحسب.", "ما كمّلت؟ أي لاعب يقول ٥ جديدة في ٧ ثواني."],
    score: "السهل ١٠٠، والوسط ٢٠٠، والصعب ٣٠٠. اللي يخطفها ١٥٠.", end: "٦ أدوار أو ٨.", special: "اخترت دبل وما كمّلت؟ خصم ١٠٠ نقطة.",
    example: ["«١٠ فواكه»: سارة وصلت ٨.", "نوف: «أنا!»", "٥ فواكه جديدة خلال ٧ ثواني…", "١٥٠ نقطة لنوف."] },
  async run() {
    scene(`<h1>كم ثانية؟</h1><p>العدد ١٠. وهي صعبة!</p>`);
    const secs = await ask([["١٠ ثواني", 10], ["٢٠ ثانية", 20]]);
    for (let i = 0, n = turns(6, 8); i < n; i++) {
      const p = nextPerson(), level = 1 + Math.min(2, Math.floor(i / n * 3));
      const [[, topic]] = draw("ten" + level, CONTENT.ten.filter(x => x[0] === level));
      scene(`${who(p, "wow")}<p>${["", "سهل", "وسط", "صعب"][level]} · نقاطه ${AR(level * 100)}</p>`);
      const dbl = await ask([["عادي", 1], ["دبل!", 2, "no"]]);
      scene(`<p class="kicker">${esc(p.name)}</p>${card(`<p>عدّ ١٠</p><h1>${topic}</h1>`, "question")}`); await drum(700);
      const r = await timed(secs, [["١٠ كاملة ✓", "yes", "yes"], ["ما كمّل ✗", "no", "no"]]);
      let ok = r === "yes";
      if (r === "time") { scene(`<div class="stamp no">خلص!</div>${card(`<h1>${topic}</h1>`, "question")}`); ok = await ask([["وصل ١٠ ✓", true, "yes"], ["ما وصل ✗", false, "no"]]); }
      if (ok) { await winPoints(p, level * 100 * dbl, "عشرة في عشرة"); continue; }
      if (dbl === 2) soloAward({ [p.id]: -100 }, "اختار دبل وما كمّل");
      scene(`${stamp("ما كمّل!", "no")}<h2>مين يخطفها؟ ٥ جديدة في ٧ ثواني</h2><p>${topic}</p>`);
      const q = await pickPlayer(S.people.filter(x => x !== p), "مين؟", "ما أحد");
      if (!q) continue;
      scene(`${who(q, "plain")}<h1>٥ جديدة</h1><h2>${topic}</h2>`); await go("ابدأوا العد");
      let s = await timed(7, [["خطفها ✓", "yes", "yes"], ["ما قدر ✗", "no", "no"]]);
      if (s === "time") { scene(`<h1>خلص!</h1>`); s = await ask([["وصل ✓", "yes", "yes"], ["ما وصل ✗", "no", "no"]]); }
      if (s === "yes") await winPoints(q, 150, "خطفة", "انخطفت!");
      else { scene(`${stamp("ولا خطفة", "no")}${who(q, "plain", "<i>−٥٠</i>")}`); soloAward({ [q.id]: -50 }, "خطفة ما تمت"); await go(); }
    }
  } };

/* ---------- على مين؟!: the storyteller against everyone ---------- */
GAMES.liar.solo = { type: "one",
  how: { who: "لاعب يحكي سالفة، والمجلس كله يحقق معه.", goal: "خلّ أكبر عدد يصدّق سالفتك.", steps: ["الراوي بس يشوف: يقول الصدق ولا يكذب.", "يحكي السالفة، وبعدها تحققون معه ٤٥ ثانية.", "على ثلاثة: شايفها كذب؟ ارفع يدك."],
    score: "حكمك صح؟ ١٥٠ نقطة. والراوي له ١٠٠ عن كل لاعب انخدع، لين ٦٠٠.", end: "٣ رواة أو ٥.", special: "الراوي لازم يجاوب على كل سؤال.",
    example: ["«أغرب شي أكلته»", "تركي: «جراد بالعسل…»", "أربعة رفعوا: كذب!", "طلعت صدق. تركي ٤٠٠ نقطة."] },
  async run() {
    for (let i = 0, n = turns(3, 5); i < n; i++) {
      const p = nextPerson(), [topic] = draw("liar", CONTENT.liar), truth = Math.random() < .5, room = S.people.filter(x => x !== p);
      scene(`${who(p, "plain")}<h1>الراوي</h1>`); await go("يلا");
      await secret("الكل يغمّض", `<div class="stamp ${truth ? "yes" : "no"}">${truth ? "قول الصدق" : "اكذب!"}</div><h2>${topic}</h2>`, "إلا", p.name);
      scene(`<p class="kicker">${esc(p.name)} يحكي</p>${card(`<h2 class="q">${topic}</h2>`, "question")}<p>اسألوه… ولا تصدقونه بسرعة</p>`); say("lie");
      await timed(45, [["خلصت السالفة", 1]]);
      scene(`<div class="count3">✋</div><h2>شايفها كذب؟ ارفع يدك. المضيف يختار اللي رفعوا.</h2>`);
      const liars = await pickPlayers(room, "مين رفع يده؟");
      scene(`<h1>والحقيقة…</h1>`, "dim"); await drum(1600);
      const right = room.filter(x => liars.includes(x) !== truth), fooled = room.length - right.length;
      const pts = Object.fromEntries(right.map(x => [x.id, 150])); if (fooled) pts[p.id] = Math.min(600, fooled * 100);
      scene(`${stamp(truth ? "صدق!" : "كذب!", truth ? "yes" : "no")}${who(p, fooled ? "happy" : "sad", `<i>+${AR(pts[p.id] || 0)}</i>`)}<p>${right.length ? `جابوها: ${right.map(x => esc(x.name)).join("، ")} (١٥٠ نقطة لكل واحد)` : "انخدعتوا كلكم!"}</p>`);
      say(fooled ? "steal" : "right", fooled ? p.name : "اللي حققوا"); soloAward(pts, "على مين");
      await go();
    }
  } };

/* ---------- مين الأطرش؟ ---------- */
GAMES.atrash.solo = { type: "solo",
  how: { who: "لين ٦ لاعبين على المسرح، والباقين يصوّتون معهم.", goal: "اكشف الأطرش. وإذا أنت الأطرش، لا تنكشف.", steps: ["كل لاعب على المسرح يشوف سؤاله لحاله.", "كل لاعب يقول جوابه بس، بدون السؤال.", "ينكشف سؤال الأغلبية. تناقشوا، وعلى ثلاثة أشّروا على واحد."],
    score: "أشّرت على الأطرش؟ ٢٠٠ نقطة. أغلبكم غلط؟ للأطرش ٤٠٠.", end: "جولتين.", special: "لا أحد يقول سؤاله قبل ينكشف.",
    example: ["الأغلبية: «كم فنجال قهوة تشرب؟»", "الأطرش: «كم مرة تفتح جوالك؟»", "الأجوبة: ٢ … ٣ … «خمسين!»", "الكل أشّر عليه."] },
  async run() {
    for (let round = 1; round <= 2; round++) {
      const [pair] = draw("atrash", CONTENT.atrash), flip = rnd(2), main = pair[flip], odd = pair[1 - flip];
      const stageList = shuffle(S.people).slice(0, 6), deaf = pickOne(stageList);
      scene(`${bigNum(round, "الجولة")}<h1>على المسرح</h1>${chipsRow(stageList.map(p => p.name))}<p>واحد منكم سؤاله غير… وهو ما يدري</p>`); await go("ابدأوا");
      for (const p of stageList) await secret("الكل يغمّض", `<p>سؤالك:</p><h1>${p === deaf ? odd : main}</h1>`, "إلا", p.name);
      scene(`<h1>قولوا أجوبتكم بالترتيب</h1>${chipsRow(stageList.map(p => p.name))}<p>الجواب بس، بدون السؤال!</p>`); await go("أجوبتكم");
      scene(`<p class="kicker">سؤال الأغلبية كان</p>${card(`<h2 class="q">${main}</h2>`, "question")}<p>مين جوابه ما يركب؟</p>`); Sound.sting("atrash"); say("lie");
      await timed(60, [["صوّتوا", 1]]);
      await chant("أشّروا على المتهم");
      scene(`<h1>الأطرش هو…</h1>`, "dim"); await drum(1800);
      scene(`${stamp(esc(deaf.name), "gold")}<p>سؤاله كان: ${odd}</p>`); await go("مين أشّر عليه؟");
      const room = S.people.filter(p => p !== deaf);
      scene(`<h2>اختاروا اللي أشّروا على ${esc(deaf.name)}</h2>`);
      const caught = await pickPlayers(room, "مين أشّر صح؟"), escaped = caught.length * 2 < room.length;
      const pts = Object.fromEntries(caught.map(p => [p.id, 200])); if (escaped) pts[deaf.id] = 400;
      scene(`${stamp(escaped ? "فلت!" : "انكشف!", escaped ? "no" : "yes")}${who(deaf, escaped ? "happy" : "sad", escaped ? "<i>+٤٠٠</i>" : "")}<p>${caught.length ? `+٢٠٠: ${caught.map(p => esc(p.name)).join("، ")}` : "ما أحد كشفه!"}</p>`);
      say(escaped ? "steal" : "right", escaped ? deaf.name : "اللي كشفوه"); soloAward(pts, "مين الأطرش");
      await go();
    }
  } };

/* ---------- أقوى رد: a duel between two players ---------- */
GAMES.roast.solo = { type: "duel",
  how: { who: "لاعب ضد لاعب، والباقين جمهور.", goal: "ردّك يضحّك المجلس أكثر من رد الخصم.", steps: ["لاعبين وموقف واحد.", "١٥ ثانية تفكير، وبعدها كل لاعب يقول رده.", "الباقين يأشرون، والمضيف يضغط على الفايز."],
    score: "الفايز ٢٥٠ نقطة. تعادل؟ لكل واحد ١٠٠.", end: "٣ تحدّيات أو ٥.", special: "اضحكوا على الموقف، مو على الأشكال.",
    example: ["«أسوأ عذر: ليش تأخرت على العزيمة؟»", "فهد: «كنت أدوّر مفتاح، وهو بيدي».", "نوف: «طلعت من أمس، والزحمة لين الحين».", "المجلس كله على نوف."] },
  async run() {
    const formats = shuffle(Object.keys(CONTENT.comedy));
    for (let d = 0; d < rounds(3, 5); d++) {
      const a = nextPerson(); let b = nextPerson();
      // rivals come from different teams when the next in line is a teammate
      if (b.team === a.team) b = pickOne(S.people.filter(p => p.team !== a.team));
      const f = formats[d % formats.length], F = CONTENT.comedy[f], [q] = draw("comedy." + f, F.list);
      const vs = `<p class="kicker">${f} · ${F.rule}</p>${card(`<h2 class="q">${q}</h2>`, "question")}<div class="versus">${who(a, "plain")}<em>ضد</em>${who(b, "plain")}</div>`;
      scene(vs); Sound.sting("roast"); await timed(15, [["جاهزين", 1]]);
      for (const p of [a, b]) { scene(`<p class="kicker">${f}: ${q}</p>${who(p, "wow")}<h1>تفضّل</h1>`); Sound.thud(); await timed(30, [["خلص الرد", 1]]); }
      await chant("أشّروا على الأقوى");
      scene(vs);
      const w = await ask([[chip(a), 0, "person t" + a.team], [chip(b), 1, "person t" + b.team], ["تعادل", -1, "ghost"]], "teams duel");
      if (w < 0) { scene(`<div class="stamp gold">تعادل!</div>`); Sound.ooh(); soloAward({ [a.id]: 100, [b.id]: 100 }, f); await go(); }
      else await winPoints(w ? b : a, 250, f, esc((w ? b : a).name));
    }
  } };
