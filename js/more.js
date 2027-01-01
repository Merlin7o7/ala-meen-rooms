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
أعذار للتأخير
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
MORE.twins = L(`
فاكهة
لون
رقم من ١ إلى ١٠
أكلة على العشا
دولة تبون تسافرون لها
ماركة سيارة
حيوان
يوم في الأسبوع
مطعم
نادي كرة قدم
شي تاخذه معك للبحر
آيسكريم بأي نكهة
مدينة سعودية
شي في المجلس
مشروب بارد
وظيفة
أنمي
حلى
رياضة
شي تنساه دايم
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
  ["الارتفاع بالمتر", [["برج خليفة", 828], ["برج ساعة مكة", 601], ["برج شنغهاي", 632], ["تايبيه ١٠١", 508], ["برج إيفل", 330], ["برج المملكة في الرياض", 302], ["برج الفيصلية", 267], ["الهرم الأكبر", 139], ["برج بيزا المائل", 56], ["جبل فوجي", 3776], ["جبل إيفرست", 8849]]],
  ["سنة الظهور", [["أول كأس عالم", 1930], ["توحيد المملكة", 1932], ["أول هبوط على القمر", 1969], ["أول بلايستيشن", 1994], ["قوقل", 1998], ["فيسبوك", 2004], ["يوتيوب", 2005], ["تويتر", 2006], ["أول آيفون", 2007], ["واتساب", 2009], ["إنستقرام", 2010], ["سناب شات", 2011]]],
  ["كم العدد؟", [["مناطق المملكة", 13], ["دول مجلس التعاون", 6], ["حروف اللغة العربية", 28], ["حروف اللغة الإنجليزية", 26], ["أسنان الإنسان البالغ", 32], ["عظام الإنسان البالغ", 206], ["مفاتيح البيانو", 88], ["مربعات الشطرنج", 64], ["سور القرآن", 114], ["ساعات الأسبوع", 168], ["ورق اللعب بدون الجوكر", 52], ["لاعبين فريق كرة القدم في الملعب", 11], ["قلوب الأخطبوط", 3], ["حلقات الأولمبياد", 5], ["كواكب المجموعة الشمسية", 8]]],
];

/* ---------- shared pieces ---------- */
const NEXT = (i, total, last = "خلصنا") => go(i + 1 < total ? "اللي بعده" : last);
const pairsReady = () => soloNight() || S.teams.every(t => t.players.length > 1);
/** two players from different teams where possible */
function duo() { const a = nextPerson(); let b = nextPerson(); if (b.team === a.team || b === a) b = pickOne(S.people.filter(p => p !== a && p.team !== a.team)) || S.people.find(p => p !== a); return [a, b]; }
const duoHtml = (a, b, x = "مع") => `<div class="versus">${who(a, "happy")}<em>${x}</em>${who(b, "happy")}</div>`;
/** a countdown of quick words: resolves with how many were got and how many fouls */
async function sprint(head, sec, word, foul) {
  scene(`${head}<div class="sprint"><div id="word"></div><h2>صح: <span id="got">٠</span></h2></div>`, "sprintscreen");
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
  for (let r = 0, total = rounds(3, 5); r < total; r++) {
    const [cat] = draw("bomb", MORE.bomb);
    scene(`${bigNum(r + 1, "قنبلة")}<h1>${cat}</h1><p>قول وحدة وسلّم الدور. لا تكرر!</p>`); await go("ولّع الفتيل");
    let fused = false, i = solo ? rnd(S.people.length) : rnd(S.teams.length);
    const fuse = sleep(14000 + rnd(26000)).then(() => fused = true), tick = setInterval(() => Sound.tick(), 700);
    let p;
    try {
      while (!fused) {
        p = solo ? S.people[i % S.people.length] : i % S.teams.length;
        scene(`<h2 class="kicker">${cat}</h2>${solo ? who(p, "wow") : plate(p, "wow", `<i>${esc(nextPlayer(p))}</i>`)}<h1>دورك… بسرعة!</h1>`, "bombscreen");
        const pressed = await Promise.race([fuse, ask([["قالها ✓ التالي", "ok", "yes"]])]);
        $("#screen .act")?.remove();
        if (pressed === "ok") i++;
      }
    } finally { clearInterval(tick); }
    Sound.drumroll(.1); flash("#ff4d5e"); Sound.no();
    scene(`<div class="stamp no">بوووم!</div>${solo ? who(p, "sad", "<i>−١٥٠</i>") : plate(p, "sad", "<i>−١٠٠</i>")}<p>${solo ? "والباقين +٥٠" : "والفرق الثانية +٢٠٠"}</p>`);
    if (solo) soloAward(Object.fromEntries(S.people.map(x => [x.id, x === p ? -150 : 50])), "قنبلة الكلام");
    else award(Object.fromEntries(teamIds().map(k => [k, k === p ? -100 : 200])), "قنبلة الكلام");
    await NEXT(r, total);
  }
}
addGame({ id: "bomb", name: "قنبلة الكلام", color: "#ff6a3d", tag: "قلها قبل تنفجر",
  how: { who: "كل الفرق، وكل دور لفريق.", goal: "لا تنفجر القنبلة وهي عندكم.", steps: ["يطلع موضوع، والقنبلة لها وقت مخفي.", "قولوا شي من الموضوع، والحكم يضغط «التالي».", "المكرر أو الغلط ما ينحسب: كمّلوا لين تقولون صح."],
    score: "اللي تنفجر عنده −١٠٠ · الباقين +٢٠٠.", end: "ثلاث قنابل أو خمس.", special: "الوقت مخفي، ما تدرون متى.", example: ["«مدن سعودية»", "الصقور: «أبها!»", "البعارين: «آآآ…»", "بوووم!"] },
  run: () => bomb(false) },
{ type: "solo",
  how: { who: "كل واحد لنفسه، بالدور.", goal: "لا تنفجر القنبلة وأنت ماسكها.", steps: ["يطلع موضوع، والقنبلة لها وقت مخفي.", "قول شي من الموضوع، والحكم يضغط «التالي».", "المكرر ما ينحسب، تبقى القنبلة معك."],
    score: "اللي تنفجر عنده −١٥٠ · الباقين +٥٠.", end: "ثلاث قنابل أو خمس.", special: "الوقت مخفي، ما تدرون متى.", example: ["«فواكه»", "تركي: «مانجا!»", "نوف: «مانجا…» مكرر!", "بوووم عند نوف."] },
  run: () => bomb(true) });

/* ═════════ المزاد ═════════ */
const BIDS = [3, 4, 5, 6, 7, 8, 10, 12, 15];
async function auction(solo) {
  for (let r = 0, total = rounds(3, 5); r < total; r++) {
    const [cat] = draw("auction", MORE.auction);
    scene(`${bigNum(r + 1, "مزاد")}<h1>${cat}</h1><p>زايدوا بصوت عالي: «أقدر أعد خمسة!»… «سبعة!»</p>`); say("start"); await go("وقف المزاد");
    let w;
    if (solo) w = await pickPlayer(S.people, "مين أعلى مزايد؟");
    else { scene(`<h1>مين أعلى مزايد؟</h1><h2>${cat}</h2>`); w = await askTeam(); }
    scene(`<h1>كم قال؟</h1><h2>${cat}</h2>`);
    const n = await ask(BIDS.map(v => [AR(v), v, "num"]), "nums"), worth = Math.min(600, n * 50), name = solo ? w.name : T(w).name;
    scene(`<p class="kicker">${esc(name)}: لازم ${AR(n)}</p>${card(`<h1>${cat}</h1>`, "question")}<p>الحكم يعد بصوت عالي</p>`);
    let res = await timed(10 + n * 3, [["جابها ✓", "yes", "yes"], ["ما قدر ✗", "no", "no"]]);
    if (res === "time") { scene(`<h1>خلص الوقت!</h1>`); res = await ask([["لحق ✓", "yes", "yes"], ["ما لحق ✗", "no", "no"]]); }
    const ok = res === "yes";
    scene(`${stamp(ok ? "وفى بكلامه!" : "كلام بس!", ok ? "yes" : "no")}${solo ? who(w, ok ? "happy" : "sad", `<i>${ok ? "+" + AR(worth) : "−١٠٠"}</i>`) : plate(w, ok ? "happy" : "sad", `<i>${ok ? "+" + AR(worth) : ""}</i>`)}${!ok && !solo ? "<p>الفرق الثانية +١٥٠</p>" : ""}`);
    if (solo) soloAward({ [w.id]: ok ? worth : -100 }, "المزاد");
    else award(ok ? { [w]: worth } : Object.fromEntries(others(w).map(k => [k, 150])), "المزاد");
    await NEXT(r, total);
  }
}
addGame({ id: "auction", name: "المزاد", color: "#ffc933", tag: "زايد وورّنا",
  how: { who: "كل الفرق تزايد.", goal: "لا تزايدون بأكثر من اللي تقدرون عليه.", steps: ["يطلع موضوع، والفرق تزايد: كم وحدة تقدرون تعدون؟", "أعلى رقم ياخذ المزاد.", "عدّوها قبل ما يخلص الوقت."],
    score: "وفيتوا: ٥٠ عن كل وحدة (لين ٦٠٠) · ما وفيتوا: غيركم +١٥٠.", end: "ثلاث مزادات أو خمسة.", example: ["«عواصم عربية»", "الصقور: ستة!", "البعارين: ثمانية!", "البعارين وصلوا سبعة… الصقور +١٥٠."] },
  run: () => auction(false) },
{ type: "one",
  how: { who: "الكل يزايد، وأعلى واحد يعدّ قدام المجلس.", goal: "لا تزايد بأكثر من اللي تقدر عليه.", steps: ["يطلع موضوع، وزايدوا بصوت عالي.", "أعلى رقم ياخذ المزاد.", "عدّها لحالك قبل ما يخلص الوقت."],
    score: "وفيت: ٥٠ عن كل وحدة (لين ٦٠٠) · ما وفيت: −١٠٠.", end: "ثلاث مزادات أو خمسة.", example: ["«ماركات سيارات»", "فهد: عشرة!", "دانة: اثنا عشر!", "دانة جابتها: +٦٠٠."] },
  run: () => auction(true) });

/* ═════════ كلمة السر ═════════ */
async function password(solo) {
  for (let r = 0, total = solo ? turns(4, 6) : rounds(3, 5); r < total; r++) {
    const [word] = draw("password", MORE.password);
    const givers = solo ? [nextPerson()] : teamIds().map(k => ({ k, name: nextPlayer(k) }));
    scene(`<h1>${solo ? "الملمّح" : "الملمّحين"}</h1>${chipsRow(givers.map(g => g.name))}<p>${solo ? "تلميحة كلمة وحدة، والكل يخمّن" : "كل ملمّح يلمّح لفريقه"}</p>`); await go("يلا");
    await secret("الكل يغمّض", `<small>كلمة السر</small><h1>${word}</h1>`, "إلا", givers.map(g => g.name).join(" و"));
    let worth = 500, done = false;
    for (let clue = 0; clue < 8 && !done; clue++) {
      const g = solo ? givers[0] : givers[(r + clue) % givers.length];
      scene(`${solo ? who(g, "plain") : plate(g.k, "wow", `<i>${esc(g.name)}</i>`)}<h1>تلميحة كلمة وحدة</h1><h2>تسوى ${AR(worth)}</h2>`);
      const res = await ask([["عرفوها ✓", "yes", "yes"], ["ما عرفوها", "no", "no"]]);
      if (res === "yes") {
        if (solo) {
          const q = await pickPlayer(S.people.filter(x => x !== g), "مين عرفها؟", "تراجع");
          if (!q) { clue--; continue; }
          scene(`${stamp("كلمة السر!", "yes")}<div class="answer">${word}</div>${duoHtml(q, g, "و")}<p>+${AR(worth)} للي عرفها، وللملمّح نصها</p>`); soloAward({ [q.id]: worth, [g.id]: worth / 2 }, "كلمة السر");
        } else { scene(`${stamp("كلمة السر!", "yes")}<div class="answer">${word}</div>${plate(g.k, "happy", `<i>+${AR(worth)}</i>`)}`); award({ [g.k]: worth }, "كلمة السر"); }
        done = true; await NEXT(r, total);
      } else worth = Math.max(100, worth - 50);
    }
    if (!done) { scene(`${stamp("محد عرفها", "no")}<div class="answer">${word}</div>`); await NEXT(r, total); }
  }
}
addGame({ id: "password", name: "كلمة السر", color: "#4cc3ff", tag: "تلميحة من كلمة وحدة", ready: pairsReady, minPlayers: 4,
  how: { who: "ملمّح من كل فريق، وفريقه يخمّن.", goal: "خمّنوا الكلمة قبل الخصم بأقل تلميحات.", steps: ["الملمّحين بس يشوفون نفس الكلمة.", "بالدور: ملمّح يقول كلمة وحدة، وفريقه له تخمين واحد.", "ما عرفوها؟ الدور للفريق الثاني."],
    score: "تبدأ ٥٠٠ وتنقص ٥٠ مع كل تلميحة.", end: "ثلاث كلمات أو خمس.", special: "ممنوع الإشارة وممنوع جزء من الكلمة.", example: ["الكلمة: «مطار».", "الصقور: «جواز» — «سفر؟»", "البعارين: «طيارة» — «مطار!»", "البعارين +٤٥٠."] },
  run: () => password(false) },
{ type: "solo",
  how: { who: "ملمّح واحد بالدور، والكل يتسابق.", goal: "اعرف الكلمة أول واحد.", steps: ["الملمّح بس يشوف الكلمة.", "يقول كلمة وحدة كتلميح، وكل واحد له تخمين.", "أول واحد يقولها، الحكم يضغط اسمه."],
    score: "تبدأ ٥٠٠ وتنقص ٥٠ مع كل تلميحة · الملمّح نصها.", end: "أربع كلمات أو ست.", special: "ممنوع الإشارة وممنوع جزء من الكلمة.", example: ["الكلمة: «قهوة».", "«صباح»… «نوم؟»", "«بن»… «قهوة!»", "نوف +٤٥٠."] },
  run: () => password(true) });

/* ═════════ ظهرك للشاشة ═════════ */
async function backs(solo) {
  const total = solo ? turns(3, 5) : S.teams.length;
  for (let i = 0; i < total; i++) {
    const p = solo ? nextPerson() : null, k = solo ? p.team : ranking().reverse()[i % S.teams.length], name = solo ? p.name : nextPlayer(k);
    scene(`${solo ? who(p, "wow") : plate(k, "wow", `<i>${esc(name)}</i>`)}<h1>ظهرك للشاشة!</h1><p>${solo ? "الكل يمثّل لك" : "فريقك يمثّل لك"} بدون ولا صوت</p>`); await go("اقعد وعطنا ظهرك");
    const { got } = await sprint(`<p class="kicker">${esc(name)} يخمّن</p>`, 60, () => draw("act", MORE.act)[0]);
    scene(`<div class="stamp gold">خلص!</div>${solo ? who(p, "happy", `<i>+${AR(got * 100)}</i>`) : plate(k, "happy", `<i>+${AR(got * 100)}</i>`)}<p>عرف ${AR(got)}</p>`);
    if (solo) {
      soloAward({ [p.id]: got * 100 }, "ظهرك للشاشة"); await go("أحسن ممثل؟");
      const a = await pickPlayer(S.people.filter(x => x !== p), "مين أحسن ممثل؟ (+١٥٠)", "ولا أحد");
      if (a) soloAward({ [a.id]: 150 }, "أحسن ممثل");
    } else { award({ [k]: got * 100 }, "ظهرك للشاشة"); await NEXT(i, total); }
  }
}
addGame({ id: "backs", name: "ظهرك للشاشة", color: "#2fd6b5", tag: "الكل يمثّل وواحد يخمّن", ready: pairsReady, minPlayers: 4,
  how: { who: "واحد من الفريق يخمّن، وباقي فريقه يمثّلون.", goal: "اعرفوا أكبر عدد في دقيقة.", steps: ["المخمّن يقعد وظهره للشاشة.", "تطلع كلمة، وفريقه يمثّلها بدون أي صوت.", "عرفها؟ الحكم يضغط «صح»، وتطلع اللي بعدها."],
    score: "١٠٠ عن كل وحدة.", end: "دور لكل فريق.", special: "ممنوع الكلام والأصوات.", example: ["تطلع: «حلاق».", "الفريق كله يقص ويحلق…", "«حلاق!» صح ✓", "تطلع: «بطريق»."] },
  run: () => backs(false) },
{ type: "one",
  how: { who: "واحد يخمّن، والمجلس كله يمثّل له.", goal: "اعرف أكبر عدد في دقيقة.", steps: ["اقعد وظهرك للشاشة.", "تطلع كلمة، والكل يمثّلها بدون صوت.", "عرفتها؟ الحكم يضغط «صح»."],
    score: "١٠٠ عن كل وحدة · وأحسن ممثل +١٥٠.", end: "ثلاثة أدوار أو خمسة.", special: "ممنوع الكلام والأصوات.", example: ["تطلع: «كنغر».", "خمسة يقفزون…", "«كنغر!»", "+١٠٠."] },
  run: () => backs(true) });

/* ═════════ لف ودوّر ═════════ */
const aroundCard = () => { const [w, no] = draw("around", MORE.around)[0]; return `<div class="answer">${w}</div><p class="nos">ممنوع: ${no}</p>`; };
async function around(solo) {
  const total = solo ? rounds(3, 5) : S.teams.length;
  for (let i = 0; i < total; i++) {
    const k = solo ? 0 : ranking().reverse()[i % S.teams.length], [a, b] = solo ? duo() : [];
    const name = solo ? a.name : nextPlayer(k);
    scene(solo ? `${duoHtml(a, b, "يوصف لـ")}<p>${esc(b.name)} ظهره للشاشة، والباقين يراقبون الممنوعات</p>` : `${plate(k, "wow", `<i>${esc(name)} يوصف</i>`)}<p>فريقه ظهرهم للشاشة، والخصوم يراقبون الممنوعات</p>`); await go("جاهزين");
    const { got, fouls } = await sprint(`<p class="kicker">${esc(name)} يوصف</p>`, 45, aroundCard, "قال ممنوع!");
    const pts = Math.max(0, got * 100 - fouls * 50);
    scene(`<div class="stamp gold">خلص!</div>${solo ? duoHtml(a, b, "و") : plate(k, "happy")}<h2>${AR(got)} صح · ${AR(fouls)} ممنوع · +${AR(pts)}${solo ? " لكل واحد" : ""}</h2>`);
    if (solo) soloAward({ [a.id]: pts, [b.id]: pts }, "لف ودوّر"); else award({ [k]: pts }, "لف ودوّر");
    await NEXT(i, total);
  }
}
addGame({ id: "around", name: "لف ودوّر", color: "#b79bff", tag: "اوصفها بدون الممنوع", ready: pairsReady, minPlayers: 4,
  how: { who: "واحد يوصف، وفريقه يخمّن.", goal: "أكبر عدد كلمات في ٤٥ ثانية.", steps: ["الفريق يعطي ظهره للشاشة، والموصف يشوفها.", "يوصف الكلمة بدون ما يقولها ولا يقول الممنوعات.", "الخصوم يراقبون، والحكم يضغط «صح» أو «قال ممنوع»."],
    score: "الصح ١٠٠ · الممنوع −٥٠.", end: "دور لكل فريق.", example: ["«مكيف» — ممنوع: برد، حر، تبريد.", "«جهاز في الغرفة نشغله في الصيف…»", "«مكيف!»", "+١٠٠."] },
  run: () => around(false) },
{ type: "duel",
  how: { who: "ثنائي من فريقين: واحد يوصف وواحد يخمّن.", goal: "أكبر عدد كلمات في ٤٥ ثانية.", steps: ["المخمّن يعطي ظهره للشاشة.", "الموصف ما يقول الكلمة ولا الممنوعات.", "الباقين يراقبون، والحكم يضغط."],
    score: "الصح ١٠٠ لكل واحد منهم · الممنوع −٥٠.", end: "ثلاثة أدوار أو خمسة.", example: ["ريان يوصف لسارة.", "«أصفر وأحمر من داخل، ناكله في الصيف…»", "«بطيخ!»", "الاثنين +١٠٠."] },
  run: () => around(true) });

/* ═════════ نفس التفكير ═════════ */
async function twins(solo) {
  for (let i = 0, total = solo ? rounds(5, 8) : S.teams.length * rounds(2, 3); i < total; i++) {
    const k = solo ? 0 : i % S.teams.length, [a, b] = solo ? duo() : [];
    const names = solo ? [a.name, b.name] : [nextPlayer(k), nextPlayer(k)], [topic] = draw("twins", MORE.twins);
    scene(`${solo ? duoHtml(a, b) : plate(k, "wow", `<i>${names.map(esc).join(" و")}</i>`)}${card(`<h1>${topic}</h1>`, "question")}<p>لا تتكلمون… فكروا نفس التفكير</p>`); await go("جاهزين");
    await chant(`${esc(names[0])} و${esc(names[1])}: قولوها سوا!`);
    scene(`<h1>${topic}</h1><h2>قالوا نفس الشي؟</h2>`);
    const same = await ask([["تطابقوا ✓", true, "yes"], ["لا ✗", false, "no"]]);
    scene(`${stamp(same ? "توأم!" : "كل واحد في وادي", same ? "yes" : "no")}${solo ? duoHtml(a, b, "و") : plate(k, same ? "happy" : "sad")}<p>${same ? "+٢٠٠" + (solo ? " لكل واحد" : "") : "ولا شي"}</p>`);
    if (same) solo ? soloAward({ [a.id]: 200, [b.id]: 200 }, "نفس التفكير") : award({ [k]: 200 }, "نفس التفكير");
    await NEXT(i, total);
  }
}
addGame({ id: "twins", name: "نفس التفكير", color: "#ff8fc7", tag: "قولوها سوا", ready: pairsReady, minPlayers: 4,
  how: { who: "اثنين من كل فريق بالدور.", goal: "تقولون نفس الشي بنفس اللحظة.", steps: ["يطلع موضوع. ممنوع تتكلمون مع بعض.", "على ثلاثة، كل واحد يقول جوابه بصوت عالي.", "نفس الجواب؟ نقاط."],
    score: "التطابق ٢٠٠.", end: "دورين لكل فريق أو ثلاثة.", example: ["«فاكهة»", "ثلاثة… اثنين… واحد…", "«مانجا!» «مانجا!»", "+٢٠٠."] },
  run: () => twins(false) },
{ type: "solo",
  how: { who: "ثنائيات من فرق مختلفة، تتبدل كل دور.", goal: "فكّر مثل شريكك.", steps: ["يطلع موضوع. ممنوع تتكلمون مع بعض.", "على ثلاثة، كل واحد يقول جوابه.", "نفس الجواب؟ كل واحد ياخذ نقاط."],
    score: "التطابق ٢٠٠ لكل واحد.", end: "خمسة أدوار أو ثمانية.", example: ["«يوم في الأسبوع»", "تركي ودانة…", "«الخميس!» «الخميس!»", "+٢٠٠ لكل واحد."] },
  run: () => twins(true) });

/* ═════════ فوق ولا تحت ═════════ */
async function updown(solo) {
  for (let i = 0, total = solo ? turns(4, 6) : S.teams.length * rounds(1, 2); i < total; i++) {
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
addGame({ id: "updown", name: "فوق ولا تحت", color: "#5be39a", tag: "خمّن واطمع على قدك",
  how: { who: "كل فريق بدوره، ويتشاور.", goal: "اجمعوا أكبر رصيد بدون ما يروح.", steps: ["يطلع شي ورقمه، وبعده شي ثاني مخفي رقمه.", "رقمه فوق ولا تحت؟", "صح؟ كمّلوا أو احفظوا. غلط؟ راح الرصيد."],
    score: "كل صح ١٠٠، لين ٥٠٠.", end: "دور لكل فريق أو دورين.", example: ["برج إيفل ٣٣٠.", "برج خليفة: فوق!", "صح +١٠٠… تحفظون؟", "طمعوا وغلطوا: صفر."] },
  run: () => updown(false) },
{ type: "one",
  how: { who: "لاعب بالدور، والمجلس يشوّش عليه.", goal: "اجمع أكبر رصيد بدون ما يروح.", steps: ["يطلع شي ورقمه، وبعده شي مخفي رقمه.", "رقمه فوق ولا تحت؟", "صح؟ كمّل أو احفظ. غلط؟ راح الرصيد."],
    score: "كل صح ١٠٠، لين ٥٠٠.", end: "أربعة أدوار أو ستة.", example: ["مناطق المملكة ١٣.", "مفاتيح البيانو: فوق!", "صح +١٠٠", "احفظ!"] },
  run: () => updown(true) });

/* ═════════ فكّها and كمّل المثل: first one right ═════════ */
async function race(solo, { id, name, list, total, show, worth }) {
  for (let i = 0; i < total; i++) {
    const [q, a] = draw(id, list)[0];
    scene(`<p class="kicker">${AR(i + 1)} من ${AR(total)}</p>${show(q)}`, "racescreen");
    const out = new Set(), clock = timer(30);
    let win = null;
    while (win === null) {
      const open = solo ? S.people.filter(p => !out.has(p.id)) : teamIds().filter(k => !out.has(k));
      if (!open.length) break;
      const r = await Promise.race([clock.done.then(() => "time"), ask([["أحد جاوب!", "buzz"], ["اكشف الجواب", "time", "ghost"]])]);
      $("#screen .act")?.remove();
      if (r === "time") break;
      clock.pause(true);
      let w;
      if (solo) w = await pickPlayer(open, "مين؟", "تراجع");
      else w = await ask([...open.map(k => teamButton(k)), ["تراجع", -1, "ghost"]], "teams");
      if (w === null || w === -1) { clock.pause(false); continue; }
      const right = await ask([["صح ✓", true, "yes"], ["غلط ✗", false, "no"]]);
      if (right) win = w; else { out.add(solo ? w.id : w); Sound.no(); toast("غلط! ما يعيد"); clock.pause(false); }
    }
    clock.stop();
    scene(`${win === null ? stamp("محد جابها", "no") : stamp("صح!", "yes")}<div class="answer">${a}</div>${win === null ? "" : solo ? who(win, "happy", `<i>+${AR(worth)}</i>`) : plate(win, "happy", `<i>+${AR(worth)}</i>`)}`);
    if (win !== null) solo ? soloAward({ [win.id]: worth }, name) : award({ [win]: worth }, name);
    await NEXT(i, total);
  }
}
const EMOJI = () => ({ id: "emoji", name: "فكّ الإيموجي", list: MORE.emoji, total: rounds(5, 8), worth: 150, show: q => `<div class="emojis">${q}</div><h2>وش هذا؟</h2>` });
const PROVERB = () => ({ id: "proverb", name: "كمّل المثل", list: MORE.proverb, total: rounds(5, 8), worth: 150, show: q => `${card(`<h1>${q}</h1>`, "question")}<h2>كمّلوه!</h2>` });
for (const [id, name, color, tag, make, what, ex] of [
  ["emoji", "فكّ الإيموجي", "#ffd166", "فيلم ولا أكلة؟", EMOJI, "رموز تدل على فيلم أو أنمي أو أكلة.", ["🚢🧊💔", "«تيتانيك!»", "الحكم يضغط «صح».", "+١٥٠."]],
  ["proverb", "كمّل المثل", "#8fd3ff", "مين يعرف أمثالنا؟", PROVERB, "أول نص من مثل شعبي.", ["«الجار قبل…»", "«الدار!»", "الحكم يضغط «صح».", "+١٥٠."]],
]) addGame({ id, name, color, tag,
  how: { who: "كل الفرق تتسابق.", goal: "جاوبوا صح قبل غيركم.", steps: [`يطلع ${what}`, "اللي يعرف يصيح، والحكم يضغط فريقه.", "غلط؟ فريقه يطلع من السؤال."], score: "الصح ١٥٠.", end: "خمسة أسئلة أو ثمانية.", example: ex },
  run: () => race(false, make()) },
{ type: "solo",
  how: { who: "الكل يتسابق، كل واحد لنفسه.", goal: "جاوب صح أول واحد.", steps: [`يطلع ${what}`, "اللي يعرف يصيح، والحكم يضغط اسمه.", "غلط؟ تطلع من السؤال."], score: "الصح ١٥٠.", end: "خمسة أسئلة أو ثمانية.", example: ex },
  run: () => race(true, make()) });

/* ═════════ على الميزان ═════════ */
const scale = (l, r, mark) => `<div class="scale"><b>${l}</b><div>${Array.from({ length: 10 }, (_, i) => `<i class="${mark === i + 1 ? "on" : ""}">${AR(i + 1)}</i>`).join("")}</div><b>${r}</b></div>`;
async function wave(solo) {
  for (let i = 0, total = solo ? turns(3, 5) : S.teams.length * rounds(1, 2); i < total; i++) {
    const p = solo ? nextPerson() : null, k = solo ? p.team : i % S.teams.length, name = solo ? p.name : nextPlayer(k);
    const [l, r] = draw("wave", MORE.wave)[0], target = 1 + rnd(10);
    scene(`${solo ? who(p, "wow") : plate(k, "wow", `<i>${esc(name)}</i>`)}<h1>الملمّح</h1>${scale(l, r)}`); await go("يلا");
    await secret("الكل يغمّض", `${scale(l, r, target)}<h2>رقمك ${AR(target)}: قل مثال يوصف هالدرجة</h2>`, "إلا", name);
    scene(`<p class="kicker">${esc(name)} قال مثال…</p>${scale(l, r)}<p>${solo ? "كل واحد يختار رقم في راسه، وعلى ثلاثة ارفعوا أصابعكم" : "تناقشوا واتفقوا على رقم"}</p>`);
    if (solo) {
      await go("جاهزين"); await chant("ارفعوا أصابعكم");
      scene(`<h1>الرقم كان</h1>${scale(l, r, target)}`); Sound.sting("gold"); await go("مين قرّب؟");
      const room = S.people.filter(x => x !== p);
      scene(scale(l, r, target));
      const exact = await pickPlayers(room, `مين رفع ${AR(target)} بالضبط؟`);
      const near = await pickPlayers(room.filter(x => !exact.includes(x)), "ومين قريب (رقم فوق أو تحت)؟");
      const pts = Object.fromEntries([...exact.map(x => [x.id, 250]), ...near.map(x => [x.id, 100])]);
      if (exact.length + near.length) pts[p.id] = Math.min(400, (exact.length + near.length) * 50);
      soloAward(pts, "على الميزان");
      scene(`<h1>الرقم ${AR(target)}</h1>${who(p, "happy", `<i>+${AR(pts[p.id] || 0)}</i>`)}<p>بالضبط ${AR(exact.length)} (+٢٥٠) · قريب ${AR(near.length)} (+١٠٠)</p>`);
    } else {
      const g = await ask(Array.from({ length: 10 }, (_, n) => [AR(n + 1), n + 1, "num"]), "nums");
      const off = Math.abs(g - target), pts = [300, 200, 100][off] || 0;
      scene(`${stamp(pts ? off ? "قريب!" : "بالضبط!" : "بعيد!", pts ? "yes" : "no")}${scale(l, r, target)}<h2>قلتوا ${AR(g)} · +${AR(pts)}</h2>`);
      if (pts) award({ [k]: pts }, "على الميزان");
    }
    await NEXT(i, total);
  }
}
addGame({ id: "wave", name: "على الميزان", color: "#ff9f5a", tag: "اقرأ تفكير ربعك", ready: pairsReady, minPlayers: 4,
  how: { who: "ملمّح من الفريق، وفريقه يقدّر.", goal: "خمّنوا الرقم اللي شافه الملمّح.", steps: ["ميزان بين ضدين، من ١ إلى ١٠. الملمّح بس يشوف الرقم.", "يقول مثال يوصف هالدرجة، بدون أرقام.", "الفريق يتناقش ويختار رقم."],
    score: "بالضبط ٣٠٠ · فرق واحد ٢٠٠ · فرق اثنين ١٠٠.", end: "دور لكل فريق أو دورين.", example: ["بارد ↔ حار، والرقم ٩.", "«الإسفلت في الرياض الظهر».", "«أكيد ٩!»", "+٣٠٠."] },
  run: () => wave(false) },
{ type: "one",
  how: { who: "ملمّح واحد، والكل يقدّر لحاله.", goal: "اقرأ تفكير الملمّح.", steps: ["ميزان بين ضدين من ١ إلى ١٠. الملمّح بس يشوف الرقم.", "يقول مثال يوصف هالدرجة.", "على ثلاثة، ارفع أصابعك بالرقم."],
    score: "بالضبط ٢٥٠ · قريب ١٠٠ · الملمّح ٥٠ عن كل واحد قرّب.", end: "ثلاثة أدوار أو خمسة.", example: ["رخيص ↔ غالي، والرقم ٢.", "«علكة».", "أغلبهم رفعوا واحد أو اثنين.", "الملمّح +٤٠٠."] },
  run: () => wave(true) });
