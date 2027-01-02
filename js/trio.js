/* Three more games: مين أنا؟ رتّبها and الأقرب يكسب. Same pattern as more.js: a team version and an individual one. */
"use strict";
/* answer | four clues, hardest first */
MORE.whoami = P(`
الجمل | أنام وأنا بارك على ركبي~عندي ثلاثة جفون لكل عين~أصبر على العطش أيام~يسمونني سفينة الصحراء
البطريق | أبوي يحضن البيضة في البرد~عندي ريش بس ما أطير~أسبح أحسن مما أمشي~لابس أبيض وأسود وأعيش في الثلج
الأخطبوط | دمي لونه أزرق~عندي ثلاثة قلوب~أغير لوني وأرش حبر~عندي ثمان أذرع
الزرافة | نومي قليل جدًا~لساني طويل ولونه غامق~جلدي فيه بقع~رقبتي أطول رقبة
النحلة | أرقص عشان أدل ربعي على الأكل~عندي خمس عيون~أعيش في خلية ولنا ملكة~أسوي العسل
برج إيفل | كانوا يبون يهدمونني بعد عشرين سنة~أطول شوي في الصيف من الحر~مبني من الحديد~أنا رمز باريس
الأهرامات | بنوني قبل أكثر من أربعة آلاف سنة~كنت أطول بناء في العالم زمن طويل~حجارتي ضخمة وشكلي مثلث~أنا في الجيزة
العلا | فيني صخرة شكلها فيل~كنت طريق للقوافل~فيني مدائن صالح~قاعة المرايا عندي
القمر | أبعد عن الأرض شوي كل سنة~ما عندي هوا~وجه واحد مني بس تشوفونه~أطلع في الليل
الآيفون | أول نسخة مني ما كان فيها متجر تطبيقات~طلعت سنة 2007~عليّ تفاحة~جوال من أبل
القهوة السعودية | لوني فاتح مو غامق~فيني هيل~أنصب في فنجال صغير~أنشرب مع التمر
المندي | أصلي من اليمن ومشهور عندنا~أنطبخ تحت الأرض أو في تنور~ريحتي دخان~رز ولحم أو دجاج
الكبسة | لكل بيت طريقته فيني~أحيانًا أنقلب فوق الصحن~فيني بهارات ورز~أشهر أكلة على الغدا عندنا
سبايدرمان | عمي قال لي كلمة ما أنساها~أشتغل مصور~لدغني شي صغير~أتشعلق بين العماير بالخيوط
لوفي | خويي السياف يضيع دايم~أحب اللحم~أتمطط مثل المطاط~ألبس قبعة قش وأبي أصير ملك القراصنة
ماريو | بدايتي كنت نجار~أنقذ أميرة كل شوي~عندي أخو اسمه لويجي~سباك بشنب وطاقية حمرا
الفورمولا 1 | كفراتي تتغير بثواني~عندي علم أسود وأبيض مربعات~لي سباق في جدة~سيارات سريعة بمقعد واحد
كأس العالم | ما أنلعب إلا كل أربع سنين~أول مرة كانت في الأوروغواي~بتستضيفني السعودية 2034~كل منتخب يحلم يرفعني
المكيف | أول ما اخترعوني كان عشان مطبعة~أقطّر موية~لي ريموت يختفي دايم~بدوني ما تنامون في الصيف
الجوال الصامت | أهلك ما يحبونني~أحيانًا أرتج وأحيانًا ولا حس~أضيع بين مخدات الكنبة~جوال ما يطلع صوت
`);
/** number questions whose answer does not change from year to year */
MORE.closest = [
  ["كم عظمة في جسم الإنسان البالغ؟", 206], ["كم دقيقة في اليوم كامل؟", 1440], ["كم متر ارتفاع برج خليفة؟", 828],
  ["كم مفتاح في البيانو؟", 88], ["كم آية في سورة البقرة؟", 286], ["في أي سنة ميلادية توحدت المملكة؟", 1932],
  ["في أي سنة نزل الإنسان على القمر أول مرة؟", 1969], ["كم ثانية في الساعة؟", 3600], ["كم متر ارتفاع جبل إيفرست؟", 8849],
  ["كم دولة في جامعة الدول العربية؟", 22], ["كم دولة في قارة أفريقيا؟", 54], ["كم ولاية في أمريكا؟", 50],
  ["كم متر طول سباق الماراثون؟", 42195], ["كم كيلومتر في الثانية سرعة الضوء؟", 299792], ["كم عنصر في الجدول الدوري؟", 118],
  ["كم قطعة على رقعة الشطرنج أول اللعب؟", 32], ["كم نقطة على حجر النرد كله؟", 21], ["كم ضلع في قفص الإنسان الصدري؟", 24],
  ["كم كروموسوم في خلية الإنسان؟", 46], ["على كم درجة فهرنهايت يغلي الماء؟", 212], ["كم يوم في السنة الكبيسة؟", 366],
  ["كم دولة تطل على الخليج العربي؟", 8], ["في أي سنة طلع أول آيفون؟", 2007], ["كم ساعة في الأسبوع؟", 168],
];
/** [what to sort by, smallest first, [[item, value]…]]: values come from the same stable lists as فوق ولا تحت */
MORE.order = [
  ...MORE.updown.map(([label, items], i) => [["من الأقصر للأطول", "من الأقدم للأحدث", "من الأقل للأكثر"][i], items]),
  ["رتبوها: من الأقل أرجل للأكثر", [["النعامة", 2], ["الجمل", 4], ["النملة", 6], ["العنكبوت", 8]]],
  ["من الأقل أيام للأكثر", [["فبراير العادي", 28], ["أبريل", 30], ["يناير", 31], ["السنة", 365]]],
];

/* ═════════ مين أنا؟ ═════════ */
async function whoami(solo) {
  for (let i = 0, total = rounds(4, 6); i < total && fits(i); i++) {
    const [answer, all] = draw("whoami", MORE.whoami)[0], clues = all.split("~"), out = new Set();
    let shown = 1, win = null;
    while (win === null) {
      const open = solo ? live().filter(p => !out.has(p.id)) : teamIds().filter(k => !out.has(k));
      if (!open.length) break;
      const worth = (5 - shown) * 100;
      scene(`<p class="kicker">مين أنا؟ · ${AR(i + 1)} من ${AR(total)} · نقاطها ${AR(worth)}</p><ol class="clues">${clues.slice(0, shown).map(c => `<li>${c}</li>`).join("")}</ol>`, "cluescreen");
      const got = await Party.race(live().filter(p => solo ? !out.has(p.id) : !out.has(p.team)), [["أحد عرف!", "buzz"], shown < 4 ? ["تلميحة زيادة", "more", "ghost"] : ["اكشفوا الجواب", "end", "ghost"]]);
      if (got.tap === "more") { shown++; Sound.tone(520, .12, "triangle", .2); continue; }
      if (got.tap === "end") break;
      let w;
      if (got.buzz) { w = solo ? got.buzz : got.buzz.team; $(".kicker").innerHTML = `${esc(got.buzz.name)} ضغط أول. جاوب!`; }
      else if (solo) w = await pickPlayer(open, "مين؟", "تراجع");
      else w = await ask([...open.map(k => teamButton(k)), ["تراجع", -1, "ghost"]], "teams");
      if (w === null || w === -1) continue;
      if (await ask([["صح ✓", true, "yes"], ["غلط ✗", false, "no"]])) win = w;
      else { out.add(solo ? w.id : w); Sound.no(); toast("غلط! ما له إعادة"); }
    }
    const worth = (5 - shown) * 100;
    scene(`${win === null ? stamp("ما أحد عرف", "no") : stamp("صح!", "yes")}<div class="answer">${answer}</div>${win === null ? "" : solo ? who(win, "happy", `<i>+${AR(worth)}</i>`) : plate(win, "happy", `<i>+${AR(worth)}</i>`)}`);
    if (win !== null) solo ? soloAward({ [win.id]: worth }, "مين أنا؟") : award({ [win]: worth }, "مين أنا؟");
    await NEXT(i, total);
  }
}

/* ═════════ رتّبها ═════════ */
async function order(solo) {
  for (let i = 0, total = solo ? turns(4, 6) : S.teams.length * rounds(1, 2); i < total && fits(i, solo ? 1 : S.teams.length); i++) {
    const p = solo ? nextPerson() : null, k = solo ? p.team : i % S.teams.length;
    const [label, list] = draw("order", MORE.order)[0], four = [];
    for (const it of shuffle(list)) if (four.length < 4 && !four.some(x => x[1] === it[1])) four.push(it);
    const right = [...four].sort((a, b) => a[1] - b[1]), face = solo ? who(p, "wow") : plate(k, "wow");
    const items = `<div class="sortitems">${four.map(x => `<div>${x[0]}</div>`).join("")}</div>`;
    scene(`${face}<h1>${label}</h1>${items}`, "orderscreen"); await timed(45, [["اتفقنا", 1]]);
    const picked = [];
    while (picked.length < 4) {
      const left = four.map((_, n) => n).filter(n => !picked.includes(four[n]));
      scene(`<p class="kicker">${label}</p><h2>قولوا ترتيبكم، والمضيف يضغط</h2><ol class="sorted">${Array.from({ length: 4 }, (_, n) => `<li>${picked[n] ? picked[n][0] : "…"}</li>`).join("")}</ol>`, "orderscreen");
      const n = await ask([...left.map(n => [four[n][0], n, "name"]), ...(picked.length ? [["تراجع", -1, "ghost"]] : [])], "names");
      n < 0 ? picked.pop() : picked.push(four[n]);
    }
    const hits = right.filter((x, n) => picked[n][1] === x[1]).length, pts = hits * 100 + (hits === 4 ? 100 : 0);
    Sound.drumroll(.6); await sleep(700);
    scene(`${stamp(hits === 4 ? "مرتبين!" : `${AR(hits)} في مكانها`, hits ? "yes" : "no")}<ol class="sorted">${right.map((x, n) => `<li class="${picked[n][1] === x[1] ? "win" : "lose"}">${x[0]} <b>${AR(x[1])}</b></li>`).join("")}</ol>${solo ? who(p, hits > 1 ? "happy" : "sad", `<i>+${AR(pts)}</i>`) : plate(k, hits > 1 ? "happy" : "sad", `<i>+${AR(pts)}</i>`)}`, "orderscreen");
    if (pts) solo ? soloAward({ [p.id]: pts }, "رتّبها") : award({ [k]: pts }, "رتّبها");
    await NEXT(i, total);
  }
}

/* ═════════ الأقرب يكسب ═════════ */
/** the host types the number someone said */
async function keypad(head) {
  let typed = "";
  scene(`${head}<div class="answer typed">…</div>`, "keyscreen");
  while (true) {
    const d = await ask([..."1234567890"].map(c => [AR(c), c, "num"]).concat([["⌫", "back", "num"], ["تم", "ok", "yes"]]), "nums keypad");
    if (d === "ok") { if (typed) return +typed; }
    else typed = d === "back" ? typed.slice(0, -1) : (typed + d).slice(0, 7);
    $("#screen .typed").textContent = typed ? AR(typed) : "…";
  }
}
async function closest(solo) {
  for (let i = 0, total = S.mode === "mm" ? 3 : rounds(4, 6); i < total && fits(i); i++) {
    const [q, a] = draw("closest", MORE.closest)[0];
    // whoever goes first changes every question: going last is an advantage
    const sides = solo ? Array.from({ length: Math.min(4, live().length) }, nextPerson) : teamIds().map((_, n) => teamIds()[(n + i) % S.teams.length]);
    if (Party.on) { await closestPhones(solo, i, total, q, a); continue; }
    const name = x => solo ? x.name : T(x).name, said = [];
    scene(`<p class="kicker">${AR(i + 1)} من ${AR(total)}</p>${card(`<h1>${q}</h1>`, "question")}<p>بالترتيب: ${sides.map(x => esc(name(x))).join("، ")}</p>`); await go("قولوا أرقامكم");
    for (const x of sides) said.push(await keypad(`<p class="kicker">${q}</p><h1>${esc(name(x))}: كم؟</h1>`));
    const off = said.map(v => Math.abs(v - a)), best = Math.min(...off), worth = best ? 300 : 500, winners = sides.filter((_, n) => off[n] === best);
    Sound.drumroll(1); await sleep(900);
    scene(`<p class="kicker">${q}</p><div class="answer">${AR(a)}</div><ul class="guesses">${sides.map((x, n) => `<li class="${off[n] === best ? "win" : ""}"><b>${esc(name(x))}</b><span>${AR(said[n])}</span></li>`).join("")}</ul><h2>${best ? "الأقرب" : "بالضبط!"}: +${AR(worth)}</h2>`, "keyscreen");
    Sound.yes(); confetti(40);
    if (solo) soloAward(Object.fromEntries(winners.map(p => [p.id, worth])), "الأقرب يكسب");
    else award(Object.fromEntries(winners.map(k => [k, worth])), "الأقرب يكسب");
    await NEXT(i, total);
  }
}

/** with phones every player enters their own number; in a team game the team of the closest player takes it */
async function closestPhones(solo, i, total, q, a) {
  scene(`<p class="kicker">${AR(i + 1)} من ${AR(total)}</p>${card(`<h1>${q}</h1>`, "question")}<p>كل لاعب يكتب رقمه، ولا يقوله</p>`); await go("اكتبوا أرقامكم");
  const said = await Party.numbers(live(), q), people = live().filter(p => p.id in said);
  if (!people.length) { scene(`<div class="answer">${AR(a)}</div><h2>ما أحد كتب</h2>`); await NEXT(i, total); return; }
  const off = p => Math.abs(said[p.id] - a), best = Math.min(...people.map(off)), worth = best ? 300 : 500, winners = people.filter(p => off(p) === best);
  Sound.drumroll(1); await sleep(900);
  scene(`<p class="kicker">${q}</p><div class="answer">${AR(a)}</div><ul class="guesses ${people.length > 8 ? "many" : ""}">${[...people].sort((x, y) => off(x) - off(y)).map(p => `<li class="${off(p) === best ? "win" : ""}"><b>${esc(p.name)}</b><span>${AR(said[p.id])}</span></li>`).join("")}</ul><h2>${best ? "الأقرب" : "بالضبط!"}: +${AR(worth)}</h2>`, "keyscreen");
  Sound.yes(); confetti(40);
  if (solo) soloAward(Object.fromEntries(winners.map(p => [p.id, worth])), "الأقرب يكسب");
  else award(Object.fromEntries(winners.map(p => [p.team, worth])), "الأقرب يكسب");
  await NEXT(i, total);
}

for (const g of [
  { id: "whoami", name: "مين أنا؟", color: "#c99bff", tag: "تلميحة ورا تلميحة", run: whoami,
    what: ["اعرف الشي قبل غيرك. بدري = نقاط أكثر.", ["تطلع تلميحة، وبعدها تلميحة.", "عرفتها؟ قول «أنا». والمضيف يضغط.", "ما أحد عرف؟ تلميحة زيادة. غلطت؟ تطلع من السؤال."], "أول تلميحة 400 نقطة. وتنقص 100 مع كل تلميحة.", "4 أسئلة أو 6.", ["«عندي ثلاثة قلوب…»", "«الأخطبوط!»", "المضيف يضغط «صح».", "+300."]] },
  { id: "order", name: "رتّبها", color: "#6ee7b7", tag: "مين قبل مين؟", run: order,
    what: ["رتّبوا 4 أشياء صح.", ["تطلع 4 أشياء، ومعها طريقة الترتيب.", "لكم 45 ثانية تتفقون.", "قولوا الترتيب، والمضيف يضغط."], "كل شي في مكانه 100 نقطة. الأربعة كلها: 100 زيادة.", "لكل فريق دور أو دورين.", ["من الأقدم للأحدث:", "توحيد المملكة، الهبوط على القمر…", "3 في مكانها.", "+300."]],
    soloWhat: { end: "4 أدوار أو 6، ولاعب واحد كل دور." } },
  { id: "closest", name: "الأقرب يكسب", color: "#ff8f8f", tag: "خمّن الرقم", run: closest,
    what: ["قول رقم أقرب من غيرك.", ["يطلع سؤال جوابه رقم.", "كل واحد يقول رقمه، والمضيف يكتبه.", "ينكشف الجواب، والأقرب يكسب."], "الأقرب 300 نقطة. وبالضبط 500.", "4 أسئلة أو 6.", ["«كم مفتاح في البيانو؟»", "الصقور: 70", "البعارين: 90", "الجواب 88: البعارين 300 نقطة."]] },
]) {
  const [goal, steps, score, end, example] = g.what;
  addGame({ id: g.id, name: g.name, color: g.color, tag: g.tag,
    how: { who: g.id === "order" ? "كل فريق بدوره، ويتشاور." : "كل الفرق تلعب.", goal, steps, score, end, example }, run: () => g.run(false) },
  { type: g.id === "order" ? "one" : "solo",
    how: { who: g.id === "order" ? "لاعب بالدور، لحاله قدّام المجلس." : g.id === "closest" ? "4 لاعبين في كل سؤال، بالدور." : "كل لاعب لحاله.", goal, steps, score, end: g.soloWhat?.end || end, example }, run: () => g.run(true) });
}
