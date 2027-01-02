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
  list = list.filter(p => !p.out);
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
function nextPerson() { S.pturn ||= 0; return S.people[S.pturn++ % live().length]; }
const who = (p, mood = "happy", extra = "") => `<div class="who person" style="--c:${color(p.team)}">${hero(p.hero, mood)}<b>${esc(p.name)}</b>${extra}</div>`;
const turns = (quick, full) => Math.min(live().length, rounds(quick, full));
const board5 = () => `<ol class="players">${personRank().slice(0, 8).map((p, i) => `<li style="--c:${color(p.team)}"><em>${AR(i + 1)}</em><b>${esc(p.name)}</b><span>${AR(p.score)}</span></li>`).join("")}</ol>`;
async function winPoints(p, pts, why, head = "كفو!") { scene(`${stamp(head, "yes")}${who(p, "happy", `<i>+${AR(pts)}</i>`)}`); say("right", p.name); soloAward({ [p.id]: pts }, why); await go(); }

/* ---------- وش هذي؟ ---------- */
GAMES.where.solo = { type: "solo",
  how: { who: "كل لاعب لحاله. محاولة وحدة لكل صورة.", goal: "اعرف الصورة قبل الكل. والنقاط لك.", steps: ["الصورة تبدأ مقرّبة، وتبعد خلال 30 ثانية.", "عرفتها؟ قول الجواب. المضيف يضغط «أحد عرفها»، ثم اسمك.", "تنكشف الصورة؟ المضيف يختار أول جواب صح."],
    score: "بدري لين 400 نقطة. متأخر أقل، وأقلها 100.", end: "4 أو 5 صور.", special: "قلت جوابك؟ لا تعيد ولا تلمّح.",
    example: ["شي برتقالي مقرّب…", "سارة: «جزر!»", "فهد: «ناروتو!»", "تنكشف: ناروتو. النقاط لفهد."] },
  run: () => runWhere(true) };

/* ---------- المندي ---------- */
GAMES.mandi.solo = { type: "solo",
  how: { who: "كل لاعب لحاله، والقدر واحد للكل.", goal: "وقّف القدر على أعلى رقم قبل يحترق.", steps: ["المضيف يولّع النار، والرقم يطلع.", "تبي توقّف؟ قول اسمك و«بس!».", "المضيف يضغط اسمك، ونقاطك تنحفظ."],
    score: "وقّفت قبل الحرق؟ الرقم لك. تأخرت؟ صفر.", end: "3 قدور، والثالث دبل.", special: "كل قدر له طبع، اقرأوا تلميحه.",
    example: ["العداد 120: نوف «بس!»", "العداد 310: ريان «بس!»", "العداد 350… احترق!", "الباقين صفر."] },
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
    const q = await pickPlayer(live().filter(x => x !== p), "مين أول جواب صح؟", "تراجع");
    if (q) { clock.stop(); return { q, left }; }
    clock.pause(false);
  }
}
async function guessed(p, hit, word, why) {
  if (!hit) { scene(`${stamp("راحت!", "no")}<div class="answer">${word}</div>`); await go(); return; }
  const pts = 200 + (hit.left > 40 ? 100 : 0);
  scene(`${stamp("عرفها!", "yes")}<div class="answer">${word}</div><div class="results">${who(hit.q, "happy", `<i>+${AR(pts)}</i>`)}${who(p, "happy", "<i>+150</i>")}</div>`);
  say("right", hit.q.name); soloAward({ [hit.q.id]: pts, [p.id]: 150 }, why); await go();
}
GAMES.draw.solo = { type: "solo",
  how: { who: "كل دور رسّام واحد، والباقين يتسابقون على التخمين.", goal: "خمّن أول واحد، أو ارسم شي ينعرف بسرعة.", steps: ["الرسّام بس يشوف الكلمة.", "يرسم على الشاشة بدون كلام ولا حروف ولا أرقام.", "أول واحد يقول الكلمة، المضيف يضغط اسمه."],
    score: "اللي خمّن 200 نقطة، وخلال 20 ثانية 300. والرسّام 150.", end: "4 رسّامين أو 6.", special: "ما أحد عرفها؟ ولا نقطة لأحد.",
    example: ["دانة تشوف: «ساهر».", "ترسم سيارة وكاميرا تفلّش.", "تركي: «ساهر!»", "تركي 300 نقطة، ودانة 150."] },
  async run() {
    for (let t = 0, n = turns(4, 6); t < n && fits(t); t++) {
      const p = nextPerson(), [word] = draw("drawing", DRAWINGS);
      let hit;
      if (Secret.seat(p)) {
        const close = await Party.sketch(p, word, who(p, "plain"), 60);
        hit = await guessRace(p, word, 60, () => {});
        await close();
      } else {
        await Secret.show([{ to: [p], q: "ارسمها", word }]);
        hit = await guessRace(p, word, 60, () => { scene(`<div class="padhead"><h2>الرسم على</h2>${who(p, "plain")}</div><div class="padwrap"><canvas id="pad" width="1500" height="560"></canvas><div class="pens">${["#120c1c", "#e8344e", "#1f7ae0", "#19a35a", "#ffb000", "#fffdf6"].map((c, i) => `<button data-pen="${c}" class="${i ? "" : "on"}" style="background:${c}">${i === 5 ? "مسح" : ""}</button>`).join("")}<button data-wipe>امسح الكل</button></div></div>`, "drawscreen"); sketchPad(); });
      }
      await guessed(p, hit, word, "ارسمها");
    }
  } };
GAMES.taboo.solo = { type: "solo",
  how: { who: "كل دور ممثل واحد، والباقين يتسابقون على التخمين.", goal: "اعرف العنوان أول واحد، أو مثّله بوضوح.", steps: ["الممثل بس يشوف العنوان.", "يأشر على النوع وعدد الكلمات، ويمثّل بدون أي صوت.", "أول واحد يقول العنوان، المضيف يضغط اسمه."],
    score: "اللي عرفها 200 نقطة، وبدري 300. والممثل 150.", end: "4 ممثلين أو 6.", special: "ممنوع الهمس وتحريك الشفايف.",
    example: ["يلف يده كأنها كاميرا: «فيلم».", "إصبع واحد: كلمة وحدة.", "يمثّل سفينة تغرق…", "«تيتانيك!»"] },
  async run() {
    const cats = Object.keys(CONTENT.charades);
    for (let t = 0, n = S.mode === "mm" ? 3 : turns(4, 6); t < n && fits(t); t++) {
      const p = nextPerson(), cat = pickOne(cats), [title] = draw("charades." + cat, CONTENT.charades[cat]);
      scene(`${who(p)}<h1>دورك تمثّل</h1>`); await go("يلا");
      await Secret.show([{ to: [p], q: "مثّلها · " + cat, word: title }]);
      const hit = await guessRace(p, title, S.mode === "mm" ? 60 : 75, () => scene(`${who(p, "wow")}<h1>ولا كلمة!</h1><h2>النوع: ${cat}</h2>`));
      await guessed(p, hit, title, title);
    }
  } };

/* ---------- عشرة في عشرة: one player against the room ---------- */
GAMES.ten.solo = { type: "one",
  how: { who: "لاعب واحد قدام المجلس كله.", goal: "عدّ 10 قبل يخلص الوقت، ولا يخطفها المجلس.", steps: ["يطلع اسمك. قبل الموضوع: عادي ولا دبل؟", "يطلع الموضوع وتبدأ تعد. المكرر ما ينحسب.", "ما كمّلت؟ أي لاعب يقول 5 جديدة في 7 ثواني."],
    score: "السهل 100، والوسط 200، والصعب 300. اللي يخطفها 150.", end: "6 أدوار أو 8.", special: "اخترت دبل وما كمّلت؟ خصم 100 نقطة.",
    example: ["«10 فواكه»: سارة وصلت 8.", "نوف: «أنا!»", "5 فواكه جديدة خلال 7 ثواني…", "150 نقطة لنوف."] },
  async run() {
    scene(`<h1>كم ثانية؟</h1><p>العدد 10. وهي صعبة!</p>`);
    const secs = await ask([["10 ثواني", 10], ["20 ثانية", 20]]);
    for (let i = 0, n = turns(6, 8); i < n && fits(i); i++) {
      const p = nextPerson(), level = 1 + Math.min(2, Math.floor(i / n * 3));
      const [[, topic]] = draw("ten" + level, CONTENT.ten.filter(x => x[0] === level));
      scene(`${who(p, "wow")}<p>${["", "سهل", "وسط", "صعب"][level]} · نقاطه ${AR(level * 100)}</p>`);
      const dbl = await ask([["عادي", 1], ["دبل!", 2, "no"]]);
      scene(`<p class="kicker">${esc(p.name)}</p>${card(`<p>عدّ 10</p><h1>${topic}</h1>`, "question")}`); await drum(700);
      const r = await timed(secs, [["10 كاملة ✓", "yes", "yes"], ["ما كمّل ✗", "no", "no"]]);
      let ok = r === "yes";
      if (r === "time") { scene(`<div class="stamp no">خلص!</div>${card(`<h1>${topic}</h1>`, "question")}`); ok = await ask([["وصل 10 ✓", true, "yes"], ["ما وصل ✗", false, "no"]]); }
      if (ok) { await winPoints(p, level * 100 * dbl, "عشرة في عشرة"); continue; }
      if (dbl === 2) soloAward({ [p.id]: -100 }, "اختار دبل وما كمّل");
      scene(`${stamp("ما كمّل!", "no")}<h2>مين يخطفها؟ 5 جديدة في 7 ثواني</h2><p>${topic}</p>`);
      const q = await pickPlayer(live().filter(x => x !== p), "مين؟", "ما أحد");
      if (!q) continue;
      scene(`${who(q, "plain")}<h1>5 جديدة</h1><h2>${topic}</h2>`); await go("ابدأوا العد");
      let s = await timed(7, [["خطفها ✓", "yes", "yes"], ["ما قدر ✗", "no", "no"]]);
      if (s === "time") { scene(`<h1>خلص!</h1>`); s = await ask([["وصل ✓", "yes", "yes"], ["ما وصل ✗", "no", "no"]]); }
      if (s === "yes") await winPoints(q, 150, "خطفة", "انخطفت!");
      else { scene(`${stamp("ولا خطفة", "no")}${who(q, "plain", "<i>−50</i>")}`); soloAward({ [q.id]: -50 }, "خطفة ما تمت"); await go(); }
    }
  } };

/* ---------- على مين؟!: the storyteller against everyone ---------- */
GAMES.liar.solo = { type: "one",
  how: { who: "لاعب يحكي سالفة، والمجلس كله يحقق معه.", goal: "خلّ أكبر عدد يصدّق سالفتك.", steps: ["الراوي بس يشوف: يقول الصدق ولا يكذب.", "يحكي السالفة، وبعدها تحققون معه 45 ثانية.", "على ثلاثة: شايفها كذب؟ ارفع يدك."],
    score: "حكمك صح؟ 150 نقطة. والراوي له 100 عن كل لاعب انخدع، لين 600.", end: "3 رواة أو 5.", special: "الراوي لازم يجاوب على كل سؤال.",
    example: ["«أغرب شي أكلته»", "تركي: «جراد بالعسل…»", "أربعة رفعوا: كذب!", "طلعت صدق. تركي 400 نقطة."] },
  async run() {
    for (let i = 0, n = turns(3, 5); i < n && fits(i); i++) {
      const p = nextPerson(), [topic] = draw("liar", CONTENT.liar), truth = Math.random() < .5, room = live().filter(x => x !== p);
      scene(`${who(p, "plain")}<h1>الراوي</h1>`); await go("يلا");
      await Secret.show([{ to: [p], q: topic, word: truth ? "قول الصدق" : "اكذب!" }]);
      scene(`<p class="kicker">السالفة عند ${esc(p.name)}</p>${card(`<h2 class="q">${topic}</h2>`, "question")}<p>اسألوه… ولا تصدقونه بسرعة</p>`); say("lie");
      await timed(45, [["خلصت السالفة", 1]]);
      let liars;
      if (Party.on) {
        const votes = await Secret.collect(room, () => ({ type: "pick", q: "صدق ولا كذب؟", options: [{ id: "t", name: "صدق" }, { id: "f", name: "كذب" }] }), `<h1>صدق ولا كذب؟</h1><p>${topic}</p><p>صوّتوا بالسر</p>`, 20, { open: true });
        liars = room.filter(z => votes[z.id] === "f");
      } else {
        scene(`<div class="count3">✋</div><h2>شايفها كذب؟ ارفع يدك. المضيف يختار اللي رفعوا.</h2>`);
        liars = await pickPlayers(room, "مين رفع يده؟");
      }
      scene(`<h1>والحقيقة…</h1>`, "dim"); await drum(1600);
      const right = room.filter(x => liars.includes(x) !== truth), fooled = room.length - right.length;
      const pts = Object.fromEntries(right.map(x => [x.id, 150])); if (fooled) pts[p.id] = Math.min(600, fooled * 100);
      scene(`${stamp(truth ? "صدق!" : "كذب!", truth ? "yes" : "no")}${who(p, fooled ? "happy" : "sad", `<i>+${AR(pts[p.id] || 0)}</i>`)}<p>${right.length ? `جابوها: ${right.map(x => esc(x.name)).join("، ")} (150 نقطة لكل واحد)` : "انخدعتوا كلكم!"}</p>`);
      say(fooled ? "steal" : "right", fooled ? p.name : "اللي حققوا"); soloAward(pts, "على مين");
      await go();
    }
  } };

/* ---------- أقوى رد: a duel between two players ---------- */
GAMES.roast.solo = { type: "duel",
  how: { who: "لاعب ضد لاعب، والباقين جمهور.", goal: "ردّك يضحّك المجلس أكثر من رد الخصم.", steps: ["لاعبين وموقف واحد.", "15 ثانية تفكير، وبعدها كل لاعب يقول رده.", "الباقين يأشرون، والمضيف يضغط على الفايز."],
    score: "الفايز 250 نقطة. تعادل؟ لكل واحد 100.", end: "3 تحدّيات أو 5.", special: "اضحكوا على الموقف، مو على الأشكال.",
    example: ["«أسوأ عذر: ليش تأخرت على العزيمة؟»", "فهد: «كنت أدوّر مفتاح، وهو بيدي».", "نوف: «طلعت من أمس، والزحمة لين الحين».", "المجلس كله على نوف."] },
  async run() {
    const formats = shuffle(Object.keys(CONTENT.comedy));
    for (let d = 0; d < rounds(3, 5) && fits(d); d++) {
      const a = nextPerson(); let b = nextPerson();
      // rivals come from different teams when the next in line is a teammate
      if (b.team === a.team) b = pickOne(live().filter(p => p.team !== a.team));
      const f = formats[d % formats.length], F = CONTENT.comedy[f], [q] = draw("comedy." + f, F.list);
      const vs = `<p class="kicker">${f} · ${F.rule}</p>${card(`<h2 class="q">${q}</h2>`, "question")}<div class="versus">${who(a, "plain")}<em>ضد</em>${who(b, "plain")}</div>`;
      scene(vs); Sound.sting("roast"); await timed(15, [["جاهزين", 1]]);
      for (const p of [a, b]) { scene(`<p class="kicker">${f}: ${q}</p>${who(p, "wow")}<h1>تفضّل</h1>`); Sound.thud(); await timed(30, [["خلص الرد", 1]]); }
      let w;
      const voters = live().filter(p => p !== a && p !== b);
      if (Party.on && voters.length) {
        const votes = await Secret.collect(voters, () => ({ type: "pick", q: "مين رده أقوى؟", options: [{ id: "0", name: a.name }, { id: "1", name: b.name }] }), `${vs}<h2>صوّتوا بالسر</h2>`, 20, { open: true });
        const n = v => Object.values(votes).filter(z => z === v).length;
        scene(`${vs}<h2>${esc(a.name)} ${AR(n("0"))} · ${esc(b.name)} ${AR(n("1"))}</h2>`); await go("الفايز");
        w = n("0") === n("1") ? -1 : n("0") > n("1") ? 0 : 1;
      } else {
        await chant("أشّروا على الأقوى");
        scene(vs);
        w = await ask([[chip(a), 0, "person t" + a.team], [chip(b), 1, "person t" + b.team], ["تعادل", -1, "ghost"]], "teams duel");
      }
      if (w < 0) { scene(`<div class="stamp gold">تعادل!</div>`); Sound.ooh(); soloAward({ [a.id]: 100, [b.id]: 100 }, f); await go(); }
      else await winPoints(w ? b : a, 250, f, esc((w ? b : a).name));
    }
  } };
