/* Ten more games. Each has a team version (GAMES.x.run) and an individual one (GAMES.x.solo).
   Nothing needs a player's phone: one host, one screen, and the room's voices and hands. */
"use strict";
const MORE = {};
MORE.bomb = L(`
أكلات سعودية
دول عربية
ماركات سيارات
أشياء في المطبخ
أندية كرة قدم
أسماء بنات
أسماء أولاد
مدن سعودية
أشياء تلقاها في السيارة
حيوانات
فواكه وخضار
ماركات جوالات وأجهزة
أشياء في المطار
مشروبات
لاعبين كرة قدم
أشياء لونها أبيض
وظايف
مطاعم وكوفيهات
أشياء تنلبس
مسلسلات
أنميات
أشياء في غرفة النوم
حلويات
دول في أوروبا
أشياء تسويها يوم الإجازة
أعذار التأخير
تطبيقات في الجوال
أشياء تخوّف
`);
MORE.auction = L(`
ماركات سيارات
دول تبدأ أسماؤها بحرف السين
أكلات فيها رز
عواصم عربية
لاعبين في الدوري السعودي
أفلام كرتون
حيوانات تعيش في البحر
أندية أوروبية
مدن في المملكة
أشياء كروية الشكل
ألعاب فيديو
ممثلين خليجيين
أنواع قهوة
دول آسيوية
شخصيات أنمي
أشياء تنباع في البقالة
ألوان
مغنين عرب
أشياء في المدرسة
ماركات ملابس
`);
MORE.password = L(`
مطار
قهوة
ملعب
عرس
اختبار
سفر
زحمة
راتب
مكيف
كشتة
عيد
مستشفى
برمجة
نوم
جوال
بحر
ثلج
صاروخ
كنز
شرطة
مطبخ
سباق
توصيل
ذهب
مكتبة
حديقة
مفاجأة
قطار
نظارة
مظلة
`);
MORE.act = L(`
تنظيف السيارة
حلاق
طبخ كبسة
لاعب يسجل هدف
سباحة
ركوب جمل
تصوير سيلفي
نايم في الدوام
صيد سمك
ماكينة صراف
ملاكم
رائد فضاء
قطوة زعلانة
دكتور أسنان
رفع أثقال
مضيف طيران
حارس مرمى
لعب بلايستيشن
واحد ضيّع مفتاحه
تغيير كفر
عازف عود
ديك الصبح
قرد
روبوت
تزلج على الثلج
غسيل صحون
ركوب دباب
مصارع
رسام
بطريق
واحد يمشي على رمل حار
ساحر
شرطي مرور
بائع آيسكريم
سائق فورمولا
لاعب تنس
واحد شم ريحة خايسة
عريس في زفته
كنغر
طفل يصيح
`);
MORE.around = P(`
مكيف | برد، حر، تبريد
ثلاجة | أكل، برد، مطبخ
مطار | طيارة، سفر، جواز
قهوة | فنجال، تمر، كوب
ملعب | كورة، لاعب، جمهور
جوال | اتصال، آيفون، شاشة
اختبار | مدرسة، أسئلة، درجة
راتب | فلوس، شهر، دوام
زحمة | سيارة، طريق، إشارة
نظارة | عين، نظر، شمس
بطيخ | أحمر، صيف، حبوب
أسد | غابة، ملك، زئير
مخدة | نوم، سرير، راس
ساعة | وقت، يد، دقيقة
مطر | موية، سحاب، شتا
دكتور | مستشفى، مريض، علاج
عريس | زواج، عروس، بشت
بيتزا | جبن، إيطالي، عجين
مصعد | دور، درج، عمارة
قمر | ليل، سما، فضاء
حلاق | شعر، مقص، دقن
ملح | أكل، سكر، أبيض
نخلة | تمر، شجرة، رطب
مفتاح | باب، قفل، سيارة
`);
MORE.wave = P(`
بارد | حار
رخيص | غالي
ممل | ممتع
سهل | صعب
أكلة عادية | أكلة أسطورية
هدية تفشّل | هدية تجنّن
ريحة كريهة | ريحة تجنّن
وظيفة مريحة | وظيفة متعبة
حيوان أليف | حيوان مخيف
شي ما له داعي | شي ضروري
مكان هادي | مكان مزعج
عذر ضعيف | عذر قوي
فيلم للعيال | فيلم للكبار
سيارة بطيئة | سيارة صاروخ
موضة قديمة | موضة الحين
أكل صحي | أكل يدمّر
`);
MORE.emoji = P(`
🦁👑 | الأسد الملك
🕷️👨 | سبايدرمان
❄️👸 | ملكة الثلج
🚢🧊💔 | تيتانيك
🐠🔍 | البحث عن نيمو
⚡👓🧙 | هاري بوتر
🦇👨 | باتمان
🐼🥋 | كونغ فو باندا
🏠🎈👴 | فيلم «Up»
🐭👨‍🍳 | خلطبيطة بالصلصة (راتاتوي)
🤠🚀🧸 | حكاية لعبة
👒🏴‍☠️ | ون بيس
🥷🍥 | ناروتو
🦑🎮 | لعبة الحبار
🦖🏞️ | حديقة الديناصورات
🤖❤️🌱 | وول-إي
👨‍🚀🌽🕳️ | إنترستيلر
🏎️⚡🏁 | سيارات (Cars)
🕵️🔎🎻 | شيرلوك هولمز
🍚🍗🕳️ | مندي
☕🌴 | قهوة وتمر
🏎️🌃🇸🇦 | سباق جدة للفورمولا
`);
MORE.proverb = P(`
اللي ما يعرف الصقر… | يشويه
القرد في عين أمه… | غزال
من طق الباب… | لقي الجواب
الجار قبل… | الدار
على قد لحافك… | مد رجولك
إذا فات الفوت… | ما ينفع الصوت
الطيور على أشكالها… | تقع
يا غريب… | كن أديب
العين ما تعلى على… | الحاجب
اللي ما يطول العنب… | حامض عنه يقول
باب النجار… | مخلّع
في التأني السلامة، وفي العجلة… | الندامة
درهم وقاية خير من… | قنطار علاج
من حفر حفرة لأخيه… | وقع فيها
الصديق وقت… | الضيق
كل تأخيرة… | وفيها خيرة
اللي في القدر يطلّعه… | الملاس
رجعت حليمة… | لعادتها القديمة
القناعة كنز… | لا يفنى
عصفور في اليد ولا… | عشرة على الشجرة
لا طبنا ولا… | غدا الشر
اللي يبي الدح ما يقول… | أح
`);
/** [group question, items]: numbers that do not move from year to year */
MORE.updown = [
  ["الارتفاع بالمتر", [["برج خليفة", 828], ["برج ساعة مكة", 601], ["برج شنغهاي", 632], ["تايبيه 101", 508], ["برج إيفل", 330], ["برج المملكة في الرياض", 302], ["برج الفيصلية", 267], ["الهرم الأكبر", 139], ["برج بيزا المائل", 56], ["جبل فوجي", 3776], ["جبل إيفرست", 8849]]],
  ["سنة الظهور", [["أول كأس عالم", 1930], ["توحيد المملكة", 1932], ["أول هبوط على القمر", 1969], ["أول بلايستيشن", 1994], ["قوقل", 1998], ["فيسبوك", 2004], ["يوتيوب", 2005], ["تويتر", 2006], ["أول آيفون", 2007], ["واتساب", 2009], ["إنستقرام", 2010], ["سناب شات", 2011]]],
  ["كم العدد؟", [["مناطق المملكة", 13], ["دول مجلس التعاون", 6], ["حروف اللغة العربية", 28], ["حروف اللغة الإنجليزية", 26], ["أسنان الإنسان البالغ", 32], ["عظام الإنسان البالغ", 206], ["مفاتيح البيانو", 88], ["مربعات الشطرنج", 64], ["سور القرآن", 114], ["ساعات الأسبوع", 168], ["ورق اللعب بدون الجوكر", 52], ["لاعبين فريق كرة القدم في الملعب", 11], ["قلوب الأخطبوط", 3], ["حلقات الأولمبياد", 5], ["كواكب المجموعة الشمسية", 8]]],
];

/* ---------- shared pieces ---------- */
const NEXT = (i, total, last = "خلصنا") => go(i + 1 < total ? "اللي بعده" : last);
const pairsReady = () => soloNight() || S.teams.every(t => t.players.length > 1);
/** two players from different teams where possible */
function duo() { const a = nextPerson(); let b = nextPerson(); if (b.team === a.team || b === a) b = pickOne(live().filter(p => p !== a && p.team !== a.team)) || S.people.find(p => p !== a); return [a, b]; }
const duoHtml = (a, b, x = "مع") => `<div class="versus">${who(a, "happy")}<em>${x}</em>${who(b, "happy")}</div>`;
/** a countdown of quick words: resolves with how many were got and how many fouls */
async function sprint(head, sec, word, foul) {
  scene(`${head}<div class="sprint"><div id="word"></div><h2>صح: <span id="got">0</span></h2></div>`, "sprintscreen");
  const clock = timer(sec); let got = 0, fouls = 0;
  while (true) {
    $("#word").innerHTML = word();
    const r = await Promise.race([clock.done.then(() => "time"), ask([["صح ✓", "yes", "yes"], ["تخطي", "skip", "ghost"], ...(foul ? [[foul, "foul", "no"]] : [])])]);
    $("#screen .act")?.remove();
    if (r === "time") break;
    if (r === "yes") { got++; Sound.coin(); } else if (r === "foul") { fouls++; Sound.no(); }
    $("#got").textContent = AR(got);
  }
  clock.stop();
  return { got, fouls };
}
const addGame = (g, solo) => { game(g); GAMES[g.id].solo = solo; };

/* ═════════ قنبلة الكلام ═════════ */
async function bomb(solo) {
  for (let r = 0, total = rounds(3, 5); r < total && fits(r); r++) {
    const [cat] = draw("bomb", MORE.bomb);
    scene(`${bigNum(r + 1, "قنبلة")}<h1>${cat}</h1><p>قول وحدة وسلّم الدور. لا تكرر!</p>`); await go("ولّع الفتيل");
    let fused = false, i = solo ? rnd(live().length) : rnd(S.teams.length);
    const fuse = sleep(14000 + rnd(26000)).then(() => fused = true), tick = setInterval(() => Sound.tick(), 700);
    let p;
    try {
      while (!fused) {
        p = solo ? live()[i % live().length] : i % S.teams.length;
        scene(`<h2 class="kicker">${cat}</h2>${solo ? who(p, "wow") : plate(p, "wow", `<i>${esc(nextPlayer(p))}</i>`)}<h1>دورك… بسرعة!</h1>`, "bombscreen");
        const pressed = await Promise.race([fuse, ask([["قالها ✓ التالي", "ok", "yes"]])]);
        $("#screen .act")?.remove();
        if (pressed === "ok") i++;
      }
    } finally { clearInterval(tick); }
    Sound.drumroll(.1); flash("#ff4d5e"); Sound.no();
    scene(`<div class="stamp no">بوووم!</div>${solo ? who(p, "sad", "<i>−150</i>") : plate(p, "sad", "<i>−100</i>")}<p>${solo ? "والباقين 50 نقطة" : "والفرق الثانية 200 نقطة"}</p>`);
    if (solo) soloAward(Object.fromEntries(S.people.map(x => [x.id, x === p ? -150 : 50])), "قنبلة الكلام");
    else award(Object.fromEntries(teamIds().map(k => [k, k === p ? -100 : 200])), "قنبلة الكلام");
    await NEXT(r, total);
  }
}
addGame({ id: "bomb", name: "قنبلة الكلام", color: "#ff6a3d", tag: "قولوها قبل تنفجر",
  how: { who: "كل الفرق تلعب، وكل دور لفريق.", goal: "لا تنفجر القنبلة وهي عندكم.", steps: ["يطلع موضوع. وللقنبلة وقت مخفي.", "قولوا شي من الموضوع، والمضيف يضغط «التالي».", "مكرر أو غلط؟ كمّلوا لين تقولون الصح."],
    score: "انفجرت عندكم؟ خصم 100. والباقين 200 نقطة.", end: "3 قنابل أو 5.", special: "الوقت مخفي. ما تدرون متى!", example: ["«مدن سعودية»", "الصقور: «أبها!»", "البعارين: «آآآ…»", "بوووم!"] },
  run: () => bomb(false) },
{ type: "solo",
  how: { who: "كل لاعب لحاله، بالدور.", goal: "لا تنفجر القنبلة وهي بيدك.", steps: ["يطلع موضوع. وللقنبلة وقت مخفي.", "قول شي من الموضوع، والمضيف يضغط «التالي».", "المكرر ما ينحسب، والقنبلة تبقى معك."],
    score: "انفجرت عندك؟ خصم 150. والباقين 50 نقطة.", end: "3 قنابل أو 5.", special: "الوقت مخفي. ما تدرون متى!", example: ["«فواكه»", "تركي: «مانجا!»", "نوف: «مانجا…» مكرر!", "بوووم عند نوف."] },
  run: () => bomb(true) });

/* ═════════ المزاد ═════════ */
const BIDS = [3, 4, 5, 6, 7, 8, 10, 12, 15];
async function auction(solo) {
  for (let r = 0, total = rounds(3, 5); r < total && fits(r); r++) {
    const [cat] = draw("auction", MORE.auction);
    scene(`${bigNum(r + 1, "مزاد")}<h1>${cat}</h1><p>زايدوا بصوت عالي: «نعد 5!»… «7!»</p>`); say("start"); await go("وقّفوا المزاد");
    let w;
    if (solo) w = await pickPlayer(live(), "مين أعلى مزايد؟");
    else { scene(`<h1>مين أعلى مزايد؟</h1><h2>${cat}</h2>`); w = await askTeam(); }
    scene(`<h1>كم قال؟</h1><h2>${cat}</h2>`);
    const n = await ask(BIDS.map(v => [AR(v), v, "num"]), "nums"), worth = Math.min(600, n * 50), name = solo ? w.name : T(w).name;
    scene(`<p class="kicker">${esc(name)}: لازم ${AR(n)}</p>${card(`<h1>${cat}</h1>`, "question")}<p>المضيف يعد بصوت عالي</p>`);
    let res = await timed(10 + n * 3, [["جابها ✓", "yes", "yes"], ["ما قدر ✗", "no", "no"]]);
    if (res === "time") { scene(`<h1>خلص الوقت!</h1>`); res = await ask([["لحق ✓", "yes", "yes"], ["ما لحق ✗", "no", "no"]]); }
    const ok = res === "yes";
    scene(`${stamp(ok ? "تم التحدي!" : "كلام بس!", ok ? "yes" : "no")}${solo ? who(w, ok ? "happy" : "sad", `<i>${ok ? "+" + AR(worth) : "−100"}</i>`) : plate(w, ok ? "happy" : "sad", `<i>${ok ? "+" + AR(worth) : ""}</i>`)}${!ok && !solo ? "<p>الفرق الثانية 150 نقطة</p>" : ""}`);
    if (solo) soloAward({ [w.id]: ok ? worth : -100 }, "المزاد");
    else award(ok ? { [w]: worth } : Object.fromEntries(others(w).map(k => [k, 150])), "المزاد");
    await NEXT(r, total);
  }
}
addGame({ id: "auction", name: "المزاد", color: "#ffc933", tag: "زايد وورّنا",
  how: { who: "كل الفرق تزايد.", goal: "لا تزايدون بأكثر من قدرتكم.", steps: ["يطلع موضوع. زايدوا: كم وحدة تقدرون تعدّون؟", "أعلى رقم ياخذ المزاد.", "عدّوها قبل يخلص الوقت."],
    score: "تم؟ 50 نقطة عن كل وحدة، لين 600. ما تم؟ غيركم 150.", end: "3 مزادات أو 5.", example: ["«عواصم عربية»", "الصقور: 6!", "البعارين: 8!", "البعارين وصلوا 7… الصقور 150 نقطة."] },
  run: () => auction(false) },
{ type: "one",
  how: { who: "الكل يزايد، والأعلى يعدّ قدّام المجلس.", goal: "لا تزايد بأكثر من قدرتك.", steps: ["يطلع موضوع. زايدوا بصوت عالي.", "أعلى رقم ياخذ المزاد.", "عدّها لحالك قبل يخلص الوقت."],
    score: "تم؟ 50 نقطة عن كل وحدة، لين 600. ما تم؟ خصم 100.", end: "3 مزادات أو 5.", example: ["«ماركات سيارات»", "فهد: 10!", "دانة: 12!", "دانة تمت التحدي: 600 نقطة."] },
  run: () => auction(true) });

/* ═════════ كلمة السر ═════════ */
async function password(solo) {
  for (let r = 0, total = solo ? turns(4, 6) : rounds(3, 5); r < total && fits(r); r++) {
    const [word] = draw("password", MORE.password);
    const givers = solo ? [nextPerson()] : teamIds().map(k => ({ k, name: nextPlayer(k) }));
    scene(`<h1>${solo ? "الملمّح" : "الملمّحين"}</h1>${chipsRow(givers.map(g => g.name))}<p>${solo ? "تلميحة كلمة وحدة، والكل يخمّن" : "كل ملمّح يلمّح لفريقه"}</p>`); await go("يلا");
    await Secret.show([{ to: solo ? givers : givers.map(g => personOf(g.k, g.name)), q: "كلمة السر", word }]);
    let worth = 500, done = false;
    for (let clue = 0; clue < 8 && !done; clue++) {
      const g = solo ? givers[0] : givers[(r + clue) % givers.length];
      scene(`${solo ? who(g, "plain") : plate(g.k, "wow", `<i>${esc(g.name)}</i>`)}<h1>تلميحة كلمة وحدة</h1><h2>تسوى ${AR(worth)}</h2>`);
      const res = await ask([["عرفوها ✓", "yes", "yes"], ["ما عرفوها", "no", "no"]]);
      if (res === "yes") {
        if (solo) {
          const q = await pickPlayer(live().filter(x => x !== g), "مين عرفها؟", "تراجع");
          if (!q) { clue--; continue; }
          scene(`${stamp("كلمة السر!", "yes")}<div class="answer">${word}</div>${duoHtml(q, g, "و")}<p>اللي عرفها له ${AR(worth)}، والملمّح نصها</p>`); soloAward({ [q.id]: worth, [g.id]: worth / 2 }, "كلمة السر");
        } else { scene(`${stamp("كلمة السر!", "yes")}<div class="answer">${word}</div>${plate(g.k, "happy", `<i>+${AR(worth)}</i>`)}`); award({ [g.k]: worth }, "كلمة السر"); }
        done = true; await NEXT(r, total);
      } else worth = Math.max(100, worth - 50);
    }
    if (!done) { scene(`${stamp("ما أحد عرفها", "no")}<div class="answer">${word}</div>`); await NEXT(r, total); }
  }
}
addGame({ id: "password", name: "كلمة السر", color: "#4cc3ff", tag: "تلميحة من كلمة وحدة", ready: pairsReady, minPlayers: 4,
  how: { who: "ملمّح من كل فريق، وفريقه يخمّن.", goal: "خمّنوا الكلمة قبل الخصم، بأقل تلميحات.", steps: ["الملمّحين بس يشوفون نفس الكلمة.", "بالدور: الملمّح يقول كلمة وحدة، وفريقه له تخمين.", "ما عرفوها؟ الدور للفريق الثاني."],
    score: "تبدأ 500 نقطة، وتنقص 50 مع كل تلميحة.", end: "3 كلمات أو 5.", special: "ممنوع الإشارة وممنوع جزء من الكلمة.", example: ["الكلمة: «مطار».", "الصقور: «جواز» — «سفر؟»", "البعارين: «طيارة» — «مطار!»", "البعارين 450 نقطة."] },
  run: () => password(false) },
{ type: "solo",
  how: { who: "ملمّح واحد بالدور، والكل يتسابق.", goal: "اعرف الكلمة أول واحد.", steps: ["الملمّح بس يشوف الكلمة.", "يقول كلمة تلميح وحدة، وكل لاعب له تخمين.", "أول واحد يقولها، المضيف يضغط اسمه."],
    score: "تبدأ 500 نقطة، وتنقص 50 مع كل تلميحة. والملمّح له نصها.", end: "4 كلمات أو 6.", special: "ممنوع الإشارة وممنوع جزء من الكلمة.", example: ["الكلمة: «قهوة».", "«صباح»… «نوم؟»", "«بن»… «قهوة!»", "نوف 450 نقطة."] },
  run: () => password(true) });

/* ═════════ ظهرك للشاشة ═════════ */
async function backs(solo) {
  const total = solo ? turns(3, 5) : S.teams.length;
  for (let i = 0; i < total && fits(i, solo ? 1 : S.teams.length); i++) {
    const p = solo ? nextPerson() : null, k = solo ? p.team : ranking().reverse()[i % S.teams.length], name = solo ? p.name : nextPlayer(k);
    scene(`${solo ? who(p, "wow") : plate(k, "wow", `<i>${esc(name)}</i>`)}<h1>ظهرك للشاشة!</h1><p>${solo ? "الكل يمثّل لك" : "فريقك يمثّل لك"} بدون ولا صوت</p>`); await go("اقعد وعطنا ظهرك");
    const { got } = await sprint(`<p class="kicker">التخمين على ${esc(name)}</p>`, 60, () => draw("act", MORE.act)[0]);
    scene(`<div class="stamp gold">خلص!</div>${solo ? who(p, "happy", `<i>+${AR(got * 100)}</i>`) : plate(k, "happy", `<i>+${AR(got * 100)}</i>`)}<p>عرف ${AR(got)}</p>`);
    if (solo) {
      soloAward({ [p.id]: got * 100 }, "ظهرك للشاشة"); await go("أحسن ممثل؟");
      const a = await pickPlayer(live().filter(x => x !== p), "مين أحسن ممثل؟ له 150 نقطة", "ولا أحد");
      if (a) soloAward({ [a.id]: 150 }, "أحسن ممثل");
    } else { award({ [k]: got * 100 }, "ظهرك للشاشة"); await NEXT(i, total); }
  }
}
addGame({ id: "backs", name: "ظهرك للشاشة", color: "#2fd6b5", tag: "الكل يمثّل وواحد يخمّن", ready: pairsReady, minPlayers: 4,
  how: { who: "لاعب من الفريق يخمّن، وباقي الفريق يمثّل.", goal: "اعرفوا أكبر عدد في دقيقة.", steps: ["المخمّن يقعد وظهره للشاشة.", "تطلع كلمة، وفريقه يمثّلها بدون أي صوت.", "عرفها؟ المضيف يضغط «صح»، وتطلع اللي بعدها."],
    score: "كل كلمة 100 نقطة.", end: "دور لكل فريق.", special: "ممنوع الكلام والأصوات.", example: ["تطلع: «حلاق».", "الفريق كله يقص ويحلق…", "«حلاق!» صح ✓", "تطلع: «بطريق»."] },
  run: () => backs(false) },
{ type: "one",
  how: { who: "لاعب يخمّن، والمجلس كله يمثّل له.", goal: "اعرف أكبر عدد في دقيقة.", steps: ["اقعد وظهرك للشاشة.", "تطلع كلمة، والكل يمثّلها بدون صوت.", "عرفتها؟ المضيف يضغط «صح»."],
    score: "كل كلمة 100 نقطة. وأحسن ممثل له 150.", end: "3 أدوار أو 5.", special: "ممنوع الكلام والأصوات.", example: ["تطلع: «كنغر».", "5 يقفزون…", "«كنغر!»", "+100."] },
  run: () => backs(true) });

/* ═════════ لف ودوّر ═════════ */
const aroundCard = () => { const [w, no] = draw("around", MORE.around)[0]; return `<div class="answer">${w}</div><p class="nos">ممنوع: ${no}</p>`; };
async function around(solo) {
  const total = solo ? rounds(3, 5) : S.teams.length;
  for (let i = 0; i < total && fits(i, solo ? 1 : S.teams.length); i++) {
    const k = solo ? 0 : ranking().reverse()[i % S.teams.length], [a, b] = solo ? duo() : [];
    const name = solo ? a.name : nextPlayer(k);
    scene(solo ? `${duoHtml(a, b, "يوصف لـ")}<p>${esc(b.name)} ظهره للشاشة، والباقين يراقبون الممنوعات</p>` : `${plate(k, "wow", `<i>الوصف على ${esc(name)}</i>`)}<p>فريقه ظهرهم للشاشة، والخصوم يراقبون الممنوعات</p>`); await go("جاهزين");
    const { got, fouls } = await sprint(`<p class="kicker">الوصف على ${esc(name)}</p>`, 45, aroundCard, "قال ممنوع!");
    const pts = Math.max(0, got * 100 - fouls * 50);
    scene(`<div class="stamp gold">خلص!</div>${solo ? duoHtml(a, b, "و") : plate(k, "happy")}<h2>${AR(got)} صح · ${AR(fouls)} ممنوع · ${AR(pts)} نقطة${solo ? " لكل واحد" : ""}</h2>`);
    if (solo) soloAward({ [a.id]: pts, [b.id]: pts }, "لف ودوّر"); else award({ [k]: pts }, "لف ودوّر");
    await NEXT(i, total);
  }
}
addGame({ id: "around", name: "لف ودوّر", color: "#b79bff", tag: "اوصفها بدون الممنوع", ready: pairsReady, minPlayers: 4,
  how: { who: "لاعب يوصف، وفريقه يخمّن.", goal: "أكبر عدد كلمات في 45 ثانية.", steps: ["الفريق يعطي الشاشة ظهره، والموصّف يشوفها.", "يوصف الكلمة بدون ما يقولها، ولا الممنوعات.", "الخصوم يراقبون. والمضيف يضغط «صح» أو «قال ممنوع»."],
    score: "الصح 100 نقطة. والممنوع خصم 50.", end: "دور لكل فريق.", example: ["«مكيف» — ممنوع: برد، حر، تبريد.", "«جهاز في الغرفة نشغله في الصيف…»", "«مكيف!»", "+100."] },
  run: () => around(false) },
{ type: "duel",
  how: { who: "لاعبين من فريقين: واحد يوصف وواحد يخمّن.", goal: "أكبر عدد كلمات في 45 ثانية.", steps: ["المخمّن يعطي الشاشة ظهره.", "الموصّف ما يقول الكلمة ولا الممنوعات.", "الباقين يراقبون، والمضيف يضغط."],
    score: "الصح: 100 نقطة لكل واحد منهم. الممنوع خصم 50.", end: "3 أدوار أو 5.", example: ["ريان يوصف لسارة.", "«أصفر وأحمر من داخل، ناكله في الصيف…»", "«بطيخ!»", "للاثنين: 100 نقطة."] },
  run: () => around(true) });

/* ═════════ فوق ولا تحت ═════════ */
async function updown(solo) {
  if (Party.on) return updownPhones(solo);
  for (let i = 0, total = solo ? turns(4, 6) : S.teams.length * rounds(1, 2); i < total && fits(i, solo ? 1 : S.teams.length); i++) {
    const p = solo ? nextPerson() : null, k = solo ? p.team : i % S.teams.length;
    const [label, items] = MORE.updown[i % MORE.updown.length], deck = shuffle(items);
    const face = solo ? who(p, "wow") : plate(k, "wow");
    scene(`${face}<h1>${label}</h1><p>فوق ولا تحت؟ كمّلوا أو احفظوا الرصيد</p>`); await go("يلا");
    let pot = 0, at = 0, lost = false;
    while (at + 1 < deck.length && pot < 500) {
      const [an, av] = deck[at], [bn, bv] = deck[at + 1];
      const pair = hide => `<p class="kicker">${label} · الرصيد ${AR(pot)}</p><div class="updown"><div><b>${an}</b><i>${AR(av)}</i></div><div class="q2"><b>${bn}</b><i>${hide ? "؟" : AR(bv)}</i></div></div>`;
      scene(pair(true));
      const g = await ask([["▲ فوق", 1, "yes"], ["▼ تحت", -1, "no"], ...(pot ? [["احفظ الرصيد", 0, "gold"]] : [])]);
      if (!g) break;
      const ok = av === bv || Math.sign(bv - av) === g;
      scene(pair(false)); ok ? Sound.yes() : Sound.no(); flash(ok ? "#2fd673" : "#ff4d5e");
      await go(ok ? "كمّل" : "راحت");
      if (!ok) { lost = true; break; }
      pot += 100; at++;
    }
    const pts = lost ? 0 : pot;
    scene(`${stamp(lost ? "راح الرصيد!" : "انحفظ!", lost ? "no" : "yes")}${solo ? who(p, lost ? "sad" : "happy", `<i>+${AR(pts)}</i>`) : plate(k, lost ? "sad" : "happy", `<i>+${AR(pts)}</i>`)}`);
    if (pts) solo ? soloAward({ [p.id]: pts }, "فوق ولا تحت") : award({ [k]: pts }, "فوق ولا تحت");
    await NEXT(i, total);
  }
}
/** with phones every player runs their own pot on the same cards; a team takes the average of its players */
async function updownPhones(solo) {
  for (let i = 0, total = rounds(2, 3); i < total && fits(i); i++) {
    const [label, items] = MORE.updown[(i + rnd(MORE.updown.length)) % MORE.updown.length], deck = shuffle(items);
    const pot = Object.fromEntries(live().map(p => [p.id, 0])), out = new Set(), kept = new Set();
    scene(`<h1>${label}</h1><p>فوق ولا تحت؟ كل لاعب يختار على جواله، ورصيده له</p>`); await go("يلا");
    for (let at = 0; at + 1 < deck.length && at < 5; at++) {
      const playing = live().filter(p => !out.has(p.id) && !kept.has(p.id));
      if (!playing.length) break;
      const [an, av] = deck[at], [bn, bv] = deck[at + 1];
      const pair = hide => `<p class="kicker">${label}</p><div class="updown"><div><b>${an}</b><i>${AR(av)}</i></div><div class="q2"><b>${bn}</b><i>${hide ? "؟" : AR(bv)}</i></div></div>`;
      // without a phone it is asked out loud, one shared list of choices for all of them
      const aloud = playing.filter(p => !Secret.seat(p)).some(p => pot[p.id]);
      const got = await Secret.collect(playing, s => { const mine = Secret.seat(s); return { type: "pick", q: `${bn}: فوق ولا تحت ${AR(av)}؟${mine ? ` رصيدك ${AR(pot[s.id])}` : ""}`, options: [{ id: "u", name: "▲ فوق" }, { id: "d", name: "▼ تحت" }, ...((mine ? pot[s.id] : aloud) ? [{ id: "k", name: "احفظ الرصيد" }] : [])] }; }, pair(true), 20, { open: true });
      for (const p of playing) {
        const v = got[p.id];
        if (v === "k") kept.add(p.id);
        else if (v === "u" || v === "d") (av === bv || (bv > av) === (v === "u")) ? pot[p.id] += 100 : (pot[p.id] = 0, out.add(p.id));
      }
      scene(`${pair(false)}<div class="chips">${live().map(p => `<i class="${out.has(p.id) ? "off" : ""}">${esc(p.name)} ${AR(pot[p.id])}</i>`).join("")}</div>`); Sound.sting("gold"); await go("كمّلوا");
    }
    if (solo) soloAward(Object.fromEntries(Object.entries(pot).filter(([, v]) => v)), "فوق ولا تحت");
    else {
      const share = {};
      for (const k of teamIds()) { const mine = live().filter(p => p.team === k); share[k] = mine.length ? Math.round(mine.reduce((n, p) => n + pot[p.id], 0) / mine.length / 10) * 10 : 0; }
      award(share, "فوق ولا تحت");
      scene(`<h1>رصيد الفرق</h1><div class="results">${teamIds().map(k => plate(k, share[k] ? "happy" : "sad", `<i>+${AR(share[k])}</i>`)).join("")}</div>`); await go();
    }
    await NEXT(i, total);
  }
}
addGame({ id: "updown", name: "فوق ولا تحت", color: "#5be39a", tag: "خمّن واطمع على قدك",
  how: { who: "كل فريق بدوره، ويتشاور.", goal: "اجمعوا أكبر رصيد، ولا يطير.", steps: ["يطلع شي ورقمه، وبعده شي ثاني مخفي رقمه.", "رقمه فوق ولا تحت؟", "صح؟ كمّلوا أو احفظوا. غلط؟ طار الرصيد."],
    score: "كل صح 100 نقطة، لين 500.", end: "لكل فريق دور أو دورين.", example: ["برج إيفل 330.", "برج خليفة: فوق!", "صح، 100 نقطة… تحفظونها؟", "طمعوا وغلطوا: صفر."] },
  run: () => updown(false) },
{ type: "one",
  how: { who: "لاعب بالدور، والمجلس يشوّش عليه.", goal: "اجمع أكبر رصيد، ولا يطير.", steps: ["يطلع شي ورقمه، وبعده شي مخفي رقمه.", "رقمه فوق ولا تحت؟", "صح؟ كمّل أو احفظ. غلط؟ طار الرصيد."],
    score: "كل صح 100 نقطة، لين 500.", end: "4 أدوار أو 6.", example: ["مناطق المملكة 13.", "مفاتيح البيانو: فوق!", "صح +100", "احفظ!"] },
  run: () => updown(true) });

/* ═════════ فكّها and كمّل المثل: first one right ═════════ */
async function race(solo, { id, name, list, total, show, worth }) {
  for (let i = 0; i < total && fits(i, solo ? 1 : S.teams.length); i++) {
    const [q, a] = draw(id, list)[0];
    scene(`<p class="kicker">${AR(i + 1)} من ${AR(total)}</p>${show(q)}`, "racescreen");
    const out = new Set(), clock = timer(30);
    let win = null;
    while (win === null) {
      const open = solo ? live().filter(p => !out.has(p.id)) : teamIds().filter(k => !out.has(k));
      if (!open.length) break;
      const pressers = solo ? open : live().filter(p => open.includes(p.team));
      const got = await Party.race(pressers, [["أحد جاوب!", "buzz"], ["اكشفوا الجواب", "time", "ghost"]], "", [clock.done.then(() => ({ tap: "time" }))]);
      if (got.tap === "time") break;
      clock.pause(true);
      let w;
      if (got.buzz) { w = solo ? got.buzz : got.buzz.team; $(".kicker").innerHTML = `${esc(got.buzz.name)} ضغط أول. جاوب!`; }
      else if (solo) w = await pickPlayer(open, "مين؟", "تراجع");
      else w = await ask([...open.map(k => teamButton(k)), ["تراجع", -1, "ghost"]], "teams");
      if (w === null || w === -1) { clock.pause(false); continue; }
      const right = await ask([["صح ✓", true, "yes"], ["غلط ✗", false, "no"]]);
      if (right) win = w; else { out.add(solo ? w.id : w); Sound.no(); toast("غلط! ما له إعادة"); clock.pause(false); }
    }
    clock.stop();
    scene(`${win === null ? stamp("ما أحد جابها", "no") : stamp("صح!", "yes")}<div class="answer">${a}</div>${win === null ? "" : solo ? who(win, "happy", `<i>+${AR(worth)}</i>`) : plate(win, "happy", `<i>+${AR(worth)}</i>`)}`);
    if (win !== null) solo ? soloAward({ [win.id]: worth }, name) : award({ [win]: worth }, name);
    await NEXT(i, total);
  }
}
const EMOJI = () => ({ id: "emoji", name: "فكّ الإيموجي", list: MORE.emoji, total: rounds(5, 8), worth: 150, show: q => `<div class="emojis">${q}</div><h2>وش هذا؟</h2>` });
const PROVERB = () => ({ id: "proverb", name: "كمّل المثل", list: MORE.proverb, total: rounds(5, 8), worth: 150, show: q => `${card(`<h1>${q}</h1>`, "question")}<h2>كمّلوه!</h2>` });
for (const [id, name, color, tag, make, what, ex] of [
  ["emoji", "فكّ الإيموجي", "#ffd166", "فيلم ولا أكلة؟", EMOJI, "رموز تدل على فيلم أو أنمي أو أكلة.", ["🚢🧊💔", "«تيتانيك!»", "المضيف يضغط «صح».", "+150."]],
  ["proverb", "كمّل المثل", "#8fd3ff", "مين يعرف أمثالنا؟", PROVERB, "أول نص من مثل شعبي.", ["«الجار قبل…»", "«الدار!»", "المضيف يضغط «صح».", "+150."]],
]) addGame({ id, name, color, tag,
  how: { who: "كل الفرق تتسابق.", goal: "جاوبوا صح قبل غيركم.", steps: [`يطلع ${what}`, "عرفتوا؟ صيحوا، والمضيف يضغط فريقكم.", "غلط؟ فريقكم يطلع من السؤال."], score: "الصح 150 نقطة.", end: "5 أسئلة أو 8.", example: ex },
  run: () => race(false, make()) },
{ type: "solo",
  how: { who: "الكل يتسابق، كل واحد لنفسه.", goal: "جاوب صح أول واحد.", steps: [`يطلع ${what}`, "عرفت؟ صيح، والمضيف يضغط اسمك.", "غلط؟ تطلع من السؤال."], score: "الصح 150 نقطة.", end: "5 أسئلة أو 8.", example: ex },
  run: () => race(true, make()) });

/* ═════════ على الميزان ═════════ */
const scale = (l, r, mark) => `<div class="scale"><b>${l}</b><div>${Array.from({ length: 10 }, (_, i) => `<i class="${mark === i + 1 ? "on" : ""}">${AR(i + 1)}</i>`).join("")}</div><b>${r}</b></div>`;
async function wave(solo) {
  for (let i = 0, total = solo ? turns(3, 5) : S.teams.length * rounds(1, 2); i < total && fits(i, solo ? 1 : S.teams.length); i++) {
    const p = solo ? nextPerson() : null, k = solo ? p.team : i % S.teams.length, name = solo ? p.name : nextPlayer(k);
    const [l, r] = draw("wave", MORE.wave)[0], target = 1 + rnd(10);
    scene(`${solo ? who(p, "wow") : plate(k, "wow", `<i>${esc(name)}</i>`)}<h1>الملمّح</h1>${scale(l, r)}`); await go("يلا");
    await Secret.show([{ to: [solo ? p : personOf(k, name)], q: `${l} 1 ↔ 10 ${r}`, word: `رقمك ${AR(target)}` }]);
    scene(`<p class="kicker">المثال من ${esc(name)}…</p>${scale(l, r)}<p>${solo ? "كل واحد يختار رقم في راسه، وعلى ثلاثة ارفعوا أصابعكم" : "تناقشوا واتفقوا على رقم"}</p>`);
    if (solo) {
      await go("جاهزين"); await chant("ارفعوا أصابعكم");
      scene(`<h1>الرقم كان</h1>${scale(l, r, target)}`); Sound.sting("gold"); await go("مين قرّب؟");
      const room = live().filter(x => x !== p);
      scene(scale(l, r, target));
      const exact = await pickPlayers(room, `مين رفع ${AR(target)} بالضبط؟`);
      const near = await pickPlayers(room.filter(x => !exact.includes(x)), "ومين قريب (رقم فوق أو تحت)؟");
      const pts = Object.fromEntries([...exact.map(x => [x.id, 250]), ...near.map(x => [x.id, 100])]);
      if (exact.length + near.length) pts[p.id] = Math.min(400, (exact.length + near.length) * 50);
      soloAward(pts, "على الميزان");
      scene(`<h1>الرقم ${AR(target)}</h1>${who(p, "happy", `<i>+${AR(pts[p.id] || 0)}</i>`)}<p>بالضبط ${AR(exact.length)}: 250 نقطة · قريب ${AR(near.length)}: 100</p>`);
    } else {
      const g = await ask(Array.from({ length: 10 }, (_, n) => [AR(n + 1), n + 1, "num"]), "nums");
      const off = Math.abs(g - target), pts = [300, 200, 100][off] || 0;
      scene(`${stamp(pts ? off ? "قريب!" : "بالضبط!" : "بعيد!", pts ? "yes" : "no")}${scale(l, r, target)}<h2>قلتوا ${AR(g)} · ${AR(pts)} نقطة</h2>`);
      if (pts) award({ [k]: pts }, "على الميزان");
    }
    await NEXT(i, total);
  }
}
addGame({ id: "wave", name: "على الميزان", color: "#ff9f5a", tag: "اقرأ تفكير ربعك", ready: pairsReady, minPlayers: 4,
  how: { who: "ملمّح من الفريق، وفريقه يقدّر.", goal: "خمّنوا الرقم اللي شافه الملمّح.", steps: ["ميزان بين ضدين، من 1 إلى 10. الملمّح بس يشوف الرقم.", "يقول مثال يوصف هالدرجة، بدون أرقام.", "الفريق يتناقش ويختار رقم."],
    score: "بالضبط 300 نقطة. فرق 1: 200. فرق 2: 100.", end: "لكل فريق دور أو دورين.", example: ["بارد ↔ حار، والرقم 9.", "«الإسفلت في الرياض الظهر».", "«أكيد 9!»", "+300."] },
  run: () => wave(false) },
{ type: "one",
  how: { who: "ملمّح واحد، والكل يقدّر لحاله.", goal: "اقرأ تفكير الملمّح.", steps: ["ميزان بين ضدين من 1 إلى 10. الملمّح بس يشوف الرقم.", "يقول مثال يوصف هالدرجة.", "على ثلاثة، ارفع أصابعك بالرقم."],
    score: "بالضبط 250 نقطة. قريب 100. الملمّح 50 عن كل واحد قرّب.", end: "3 أدوار أو 5.", example: ["رخيص ↔ غالي، والرقم 2.", "«علكة».", "أغلبهم رفعوا 1 أو 2.", "الملمّح 400 نقطة."] },
  run: () => wave(true) });
