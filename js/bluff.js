/* فبركها: invent a fake answer that the room believes. No player phones: liars type on the host's screen one at a
   time while everyone else looks away, and the room votes by raising fingers. */
"use strict";
/** q has one blank; a is the true answer; d are spare fakes, used to fill the list up to four */
const BLUFFS = [
  { q: "أول شي صوّرته أول كاميرا ويب في العالم كان ___", a: "إبريق قهوة", d: ["سمكة زينة", "باب المكتب", "قطوة المدير"] },
  { q: "أستراليا خسرت «حرب» سنة ١٩٣٢ ضد ___", a: "طيور الإيمو", d: ["الأرانب", "الكناغر", "الجراد"] },
  { q: "قبل الألعاب، شركة نينتندو كانت تصنع ___", a: "ورق اللعب", d: ["المكانس", "علب الكبريت", "الشماسي"] },
  { q: "قبل الجوالات، نوكيا بدأت كمصنع ___", a: "ورق", d: ["صابون", "مسامير", "شوكولاتة"] },
  { q: "سامسونج بدأت شركة تتاجر في ___", a: "السمك المجفف", d: ["الدراجات", "السجاد", "الفحم"] },
  { q: "محرك البحث قوقل كان اسمه في البداية ___", a: "باك رب", d: ["ويب هنتر", "لقّيتها", "سيرش بوت"] },
  { q: "أول فيديو انرفع على يوتيوب كان في ___", a: "حديقة حيوان", d: ["مطعم برقر", "حفلة تخرج", "محطة بنزين"] },
  { q: "شخصية ماريو أخذت اسمها من ___", a: "صاحب مستودع الشركة", d: ["طباخ المصمم", "ماركة مكرونة", "كلب المبرمج"] },
  { q: "مخترع علبة برينقلز وصّى إنه ___", a: "يندفن رماده في علبة منها", d: ["ما أحد ياكلها بعده", "تنكتب وصفتها على قبره", "يتوزع منها في العزا"] },
  { q: "حيوان الومبت يطلع فضلاته على شكل ___", a: "مكعبات", d: ["نجوم", "حلقات", "مثلثات"] },
  { q: "ثعالب البحر وهي نايمة ___ عشان ما تفترق", a: "تمسك يدين بعض", d: ["تربط ذيولها", "تعض أذن بعض", "تتلحف بالطحالب"] },
  { q: "الدب القطبي تحت فروه الأبيض، لون جلده ___", a: "أسود", d: ["وردي", "أزرق", "أبيض"] },
  { q: "الفراشة تتذوق الأكل بـ___", a: "رجولها", d: ["أجنحتها", "قرونها", "بطنها"] },
  { q: "حيوان الكوالا عنده بصمات تشبه بصمات ___", a: "الإنسان", d: ["القطوة", "الفيل", "الضب"] },
  { q: "الموز من ناحية علم النبات يعتبر من ___", a: "التوتيات", d: ["الخضار", "البقوليات", "المكسرات"] },
  { q: "الجزر قديمًا كان لونه الغالب ___", a: "بنفسجي", d: ["أزرق", "أسود", "وردي"] },
  { q: "لسان الزرافة لونه ___", a: "أسود مزرق", d: ["أخضر", "برتقالي", "أبيض"] },
  { q: "كلمة «روبوت» أصلها تشيكي ومعناها ___", a: "العمل الإجباري", d: ["الرجل الحديدي", "الصديق الجديد", "الآلة الناطقة"] },
  { q: "الخوف من إنك تكون بدون ___ اسمه «نوموفوبيا»", a: "جوالك", d: ["قهوتك", "نظارتك", "مفتاحك"] },
  { q: "في سويسرا ممنوع تربي خنزير غينيا ___", a: "لحاله", d: ["في شقة", "بدون اسم", "مع قطوة"] },
  { q: "برج إيفل في حر الصيف ___", a: "يطول كم سنتي", d: ["يميل لجهة الشمس", "يتغير لونه", "يطلع منه صوت"] },
  { q: "أقصر حرب في التاريخ خلصت في أقل من ___", a: "ساعة", d: ["يوم", "أسبوع", "خمس دقايق"] },
  { q: "أول بئر أنتج النفط تجاريًا في السعودية سمّوه بئر ___", a: "الخير", d: ["البركة", "الفرج", "السعد"] },
  { q: "لما انقرض المها العربي من البر، رجّعوه بقطيع تربّى في ___", a: "أمريكا", d: ["الهند", "أستراليا", "اليابان"] },
  { q: "شركة أرامكو كان اسمها الأول فيه اسم ولاية ___", a: "كاليفورنيا", d: ["تكساس", "ألاسكا", "فلوريدا"] },
  { q: "رائد الفضاء وهو في الفضاء يصير ___", a: "أطول شوي", d: ["أقصر شوي", "أصلع أسرع", "ما يعرق"] },
  { q: "الفلامنجو لونه وردي بسبب ___", a: "أكله", d: ["الشمس", "ملوحة الموية", "عمره"] },
  { q: "في سنغافورة شبه ممنوع تبيع ___", a: "العلك", d: ["الكاتشب", "البالونات", "الفصفص"] },
];
const plainText = s => s.replace(/[ً-ْـ\s]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/^ال/, "");

/** one liar types alone. Returns their line, or a ready-made fake if they pass */
async function writeLie(name, item, taken) {
  while (true) {
    scene(`<h2>${esc(name)}، اكتب كذبة تنصدّق</h2>${card(`<h2 class="q">${item.q}</h2>`, "question")}<input id="lie" maxlength="28" autocomplete="off" placeholder="اكتب هنا"><p>الصح: <em>${item.a}</em> · لا تكتبه ولا تكتب قريب منه</p>`, "liescreen");
    const field = $("#lie"); field.focus();
    field.onkeydown = e => { if (e.key === "Enter") $("#screen .act button")?.click(); };
    const spare = item.d.filter(x => !taken.includes(plainText(x)));   // none left once others have used them all
    const ready = await ask([["خلاص ✓", false, "gold"], ...(spare.length ? [["عطني كذبة جاهزة", true, "ghost"]] : [])]);
    const text = field.value.trim();
    if (ready) return pickOne(spare);
    if (!text) toast("اكتب شي أول");
    else if (plainText(text) === plainText(item.a)) toast("هذا هو الجواب الصح! غيّرها");
    else if (taken.includes(plainText(text))) toast("أحد كتبها قبلك، غيّرها");
    else return text;
  }
}
/** the truth and the lies, shuffled, with ready-made fakes up to four */
function ballot(item, lies) {
  const taken = lies.map(l => plainText(l.text)).concat(plainText(item.a));
  const spare = shuffle(item.d.filter(x => !taken.includes(plainText(x)))).slice(0, Math.max(0, 4 - lies.length - 1));
  return shuffle([{ text: item.a, truth: true }, ...lies, ...spare.map(text => ({ text }))]);
}
const options = (list, reveal) => `<div class="opts">${list.map((o, i) => `<div class="o${i % 4} ${reveal === undefined ? "" : reveal === i ? o.truth ? "win" : "" : "lose"}"><b>${AR(i + 1)}</b>${esc(o.text)}</div>`).join("")}</div>`;
async function showBallot(item, list, how) {
  scene(`<h1>فتّحوا كلكم!</h1>${card(`<h2 class="q">${item.q}</h2>`, "question")}${options(list)}<p>${how}</p>`, "quizq bluffq"); Sound.sting("liar");
  await timed(45, [["صوّتوا", 1]]);
  await chant("ارفعوا أصابعكم برقم الصح");
  scene(`${card(`<h2 class="q">${item.q}</h2>`, "question")}${options(list)}`, "quizq bluffq");
}
/** the lies are uncovered first, the truth last */
async function uncover(item, list, line) {
  const order = list.map((_, i) => i).sort((a, b) => !!list[a].truth - !!list[b].truth);
  for (const i of order) {
    const o = list[i], who = line(o, i);
    if (!who.picked && !o.truth && !o.by) continue;                // a spare fake nobody chose
    scene(`<p class="kicker">${item.q}</p><div class="answer">${AR(i + 1)}. ${esc(o.text)}</div><p>${who.text}</p>`); await drum(900);
    scene(`${stamp(o.truth ? "الصح!" : "كذبة!", o.truth ? "yes" : "no")}<div class="answer">${esc(o.text)}</div>${who.result}`); await go();
  }
}

async function bluffSolo() {
  const n = S.people.length, liarsPer = Math.max(2, Math.min(n >= 9 ? 4 : 3, n - 2));
  for (let r = 0, total = rounds(3, 5); r < total; r++) {
    const [q] = draw("bluff", BLUFFS.map(b => b.q)), item = BLUFFS.find(b => b.q === q);
    const liars = []; while (liars.length < liarsPer) { const p = nextPerson(); if (!liars.includes(p)) liars.push(p); }
    scene(`${bigNum(r + 1, "سؤال")}<h1>الكذابين هالمرة</h1><div class="results people">${liars.map(p => who(p)).join("")}</div><p>كل واحد يكتب كذبته لحاله، والباقين ما يطالعون</p>`); await go("يلا");
    const lies = [];
    for (const p of liars) {
      scene(`${emblem("closed", "huge")}<h1>الكل يغمّض</h1><h2>إلا <em>${esc(p.name)}</em></h2>`, "dim"); await go("الكل مغمّض");
      lies.push({ text: await writeLie(p.name, item, lies.map(l => plainText(l.text))), by: p });
    }
    const list = ballot(item, lies), voters = S.people.filter(p => !liars.includes(p)), votes = list.map(() => []);
    await showBallot(item, list, "الكذابين ما يصوتون");
    let left = [...voters];
    for (const [i, o] of list.entries()) {
      if (!left.length) break;
      votes[i] = await pickPlayers(left, `مين رفع ${AR(i + 1)}؟ «${esc(o.text)}»`);
      left = left.filter(p => !votes[i].includes(p));
    }
    const pts = {};
    list.forEach((o, i) => {
      if (o.truth) for (const p of votes[i]) pts[p.id] = (pts[p.id] || 0) + 200;
      else if (o.by && votes[i].length) pts[o.by.id] = (pts[o.by.id] || 0) + votes[i].length * 100;
    });
    await uncover(item, list, (o, i) => {
      const names = votes[i].map(p => esc(p.name)).join("، ");
      return { picked: votes[i].length, text: names ? `اختارها: ${names}` : "محد اختارها",
        result: o.truth ? `<h2>${names ? `+٢٠٠: ${names}` : "محد عرفها!"}</h2>`
          : o.by ? `<div class="results">${who(o.by, votes[i].length ? "happy" : "sad", `<i>+${AR(votes[i].length * 100)}</i>`)}</div><p>${votes[i].length ? `خدع ${AR(votes[i].length)}` : "ما خدع أحد"}</p>` : `<h2>كذبة من عندنا… وصدّقتوها!</h2>` };
    });
    if (Object.keys(pts).length) soloAward(pts, "فبركها");
    scene(`<h1>النقاط</h1>${board5()}`, "peoplescreen"); await go(r + 1 < total ? "السؤال الجاي" : "خلصنا");
  }
}

async function bluffTeams() {
  for (let r = 0, total = rounds(3, 4); r < total; r++) {
    const [q] = draw("bluff", BLUFFS.map(b => b.q)), item = BLUFFS.find(b => b.q === q), lies = [];
    scene(`${bigNum(r + 1, "سؤال")}<h1>كل فريق يفبرك جواب</h1><p>تتشاورون بهدوء، وواحد منكم يكتب</p>`); await go("يلا");
    for (const k of teamIds()) {
      scene(`${plate(k, "sly")}<h1>أنتم بس تطالعون</h1><h2>باقي الفرق يغمّضون</h2>`, "dim"); await go("مغمّضين");
      lies.push({ text: await writeLie(T(k).name, item, lies.map(l => plainText(l.text))), team: k, by: true });   // team 0 is a team too, so "by" is a flag
    }
    const list = ballot(item, lies), votes = [];
    await showBallot(item, list, "كل فريق يتفق على رقم، وممنوع كذبتكم");
    for (const k of teamIds()) {
      const mine = list.findIndex(o => o.team === k);
      scene(`${card(`<h2 class="q">${item.q}</h2>`, "question")}${options(list)}<div class="qhead">${plate(k, "wow")}<span>وش اخترتوا؟</span></div>`, "quizq bluffq");
      votes[k] = await ask(list.map((_, i) => i).filter(i => i !== mine).map(i => [AR(i + 1), i, "num"]), "nums");
    }
    const pts = {}, add = (k, v) => pts[k] = (pts[k] || 0) + v;
    for (const k of teamIds()) {
      const o = list[votes[k]];
      if (o.truth) { add(k, 200); stat(k, "right"); }
      else if (o.team !== undefined) { add(o.team, 100); stat(o.team, "fooled"); }
    }
    await uncover(item, list, (o, i) => {
      const fooled = teamIds().filter(k => votes[k] === i), names = fooled.map(k => esc(T(k).name)).join("، ");
      return { picked: fooled.length, text: names ? `اختارها: ${names}` : "محد اختارها",
        result: o.truth ? `<h2>${names ? `+٢٠٠: ${names}` : "محد عرفها!"}</h2>`
          : o.team !== undefined ? `<div class="results">${plate(o.team, fooled.length ? "happy" : "sad", `<i>+${AR(fooled.length * 100)}</i>`)}</div>` : `<h2>كذبة من عندنا… وصدّقتوها!</h2>` };
    });
    award(pts, "فبركها");
    scene(`<h1>النقاط</h1><div class="results">${teamIds().map(k => plate(k, "happy", `<i>${AR(T(k).score)}</i>`)).join("")}</div>`); await go(r + 1 < total ? "السؤال الجاي" : "خلصنا");
  }
}

game({ id: "bluff", name: "فبركها", color: "#c6f432", tag: "اكذب وخلّهم يصدقون", minPlayers: 3,
  how: { who: "كل الفرق. كل فريق يكتب كذبة واحدة.", goal: "اعرفوا الجواب الصح، وخلّوا غيركم يصدّق كذبتكم.", steps: ["كل فريق بدوره يشوف السؤال وجوابه، ويكتب جواب كاذب يشبه الصح.", "تطلع الأجوبة كلها مخلوطة على الشاشة.", "كل فريق يتفق ويرفع أصابعه برقم الصح."],
    score: "لقيتوا الصح ٢٠٠ · كل فريق صدّق كذبتكم ١٠٠.", end: "ثلاثة أسئلة أو أربعة.", special: "ما تقدرون تختارون كذبتكم. وما عندكم فكرة؟ خذوا كذبة جاهزة.",
    example: ["«قبل الألعاب، نينتندو كانت تصنع ___»", "الصقور كتبوا: «أحذية».", "البعارين صدّقوها!", "+١٠٠ للصقور."] },
  run: bluffTeams });
GAMES.bluff.solo = { type: "solo",
  how: { who: "ثلاثة أو أربعة كذابين، والباقين يصوتون. الكذابين يتبدلون كل سؤال.", goal: "اعرف الصح، وإذا دورك تكذب خلّهم يصدقونك.", steps: ["الكذابين واحد واحد يشوفون الجواب ويكتبون كذبة، والباقين مغمضين.", "تطلع الأجوبة كلها مخلوطة على الشاشة.", "على ثلاثة، ارفع أصابعك برقم اللي تشوفه صح."],
    score: "لقيت الصح ٢٠٠ · كل واحد صدّق كذبتك ١٠٠.", end: "ثلاثة أسئلة أو خمسة.", special: "الكذابين ما يصوتون. ولا تلمّح ولا تضحك وهم يقرون!",
    example: ["«لسان الزرافة لونه ___»", "دانة كتبت: «بنفسجي».", "ثلاثة اختاروها!", "دانة +٣٠٠."] },
  run: bluffSolo };
