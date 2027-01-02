/* What the tiles do. MARKS are the landmarks' own events and never change; SURPRISES rotate through the other
   coloured tiles. personal = the player who landed; duel = that player against a chosen rival; everyone = the
   whole majlis. bad marks a hit, so nobody is hit badly twice in a row. run(p) returns the line that sums it up. */
"use strict";
const happy = p => paintPawns({ [p.id]: "happy" });
const sad = p => paintPawns({ [p.id]: "sad" });
/** the player performs, the room decides */
const perform = (text, prize, sec) => async p => {
  panel(p, `<h1>${text}</h1><p>الجائزة ${AR(prize)}</p>`); await go("ابدأوا");
  panel(p, `<h2>${text}</h2>`);
  await timed(sec, [["خلصت", 1]]);
  panel(p, `<h1>المجلس يصوّت: ضبطت؟</h1><p>أغلبية الأيدي تكسب</p>`);
  if (!await ask([["ضبطت ✓", true, "yes"], ["لا ✗", false, "no"]])) { sad(p); return "ما ضبطت!"; }
  boardPoints(p.team, prize, p); happy(p); return `${p.name}: لكم ${AR(prize)} نقطة`;
};
/** choose a rival pawn from another team; pawns already hit last time are left alone */
async function pickRival(p, title, spareHit) {
  let list = S.board.pawns.filter(q => q.team !== p.team && !(spareHit && q.lastBad));
  if (!list.length) list = S.board.pawns.filter(q => q.team !== p.team);
  panel(p, `<h1>${title}</h1>`);
  return pawnById(await ask(list.map(q => [esc(q.name), q.id, "name t" + q.team]), "names"));
}
const versus = (p, q) => `<div class="vs">${tag(p)}<em>ضد</em>${tag(q)}</div>`;
const askWinner = (p, q) => ask([p, q].map(x => [esc(x.name), x.id, "name t" + x.team]), "names").then(pawnById);
const won = (w, l, prize) => { boardPoints(w.team, prize, w); paintPawns({ [w.id]: "happy", [l.id]: "sad" }); return `الفوز لـ${w.name}: ${AR(prize)} نقطة`; };
/** two players face off; the host taps who won */
const contest = (title, rules, prize) => async p => {
  const q = await pickRival(p, `${title}: تتحدّون مين؟`);
  panel(p, `${versus(p, q)}<h2>${rules}</h2>`); Sound.sting("roast");
  const w = await askWinner(p, q);
  return won(w, w === p ? q : p, prize);
};
async function countIn(p, text) {
  for (const n of [3, 2, 1]) { panel(p, `<div class="count3">${AR(n)}</div><h2>${text}</h2>`); Sound.thud(); await wait(700); }
  Sound.clap(.6);
}
const SELL = ["مكيّف للصحراء ما يبرّد", "جوال بدون شاشة", "نظارة لليل بس", "كنبة تمشي", "ساعة تأخّر خمس دقايق", "مظلة للاستخدام داخل البيت", "شاحن يشتغل بالتصفيق", "عطر ريحته كبسة"];
const STAGE_ACTS = ["تعليق على واحد ياكل، كأنه نهائي كأس العالم", "نشرة أخبار عن زحمة المجلس", "إعلان فخم لكاسة موية", "اعتذار للجمهور على التأخير عن الحفلة", "سائق فورمولا 1 يشتكي لفريقه", "خطاب الفوز بجائزة عالمية"];

const MARKS = {
  stadium: { title: "ركلات الترجيح", run: async p => {
    const q = await pickRival(p, "مين يوقف حارس؟");
    let goals = 0;
    for (let i = 1; i <= 3; i++) {
      panel(p, `${versus(p, q)}<h2>الركلة ${AR(i)}: على ثلاثة، الاثنين يأشرون: يمين، وسط، يسار</h2><p>نفس الجهة = صدّة</p>`);
      if (await ask([["هدف ⚽", true, "yes"], ["صدّة 🧤", false, "no"]])) goals++;
    }
    return goals >= 2 ? won(p, q, 200) : won(q, p, 200);
  } },
  kafd: { title: "مزاد كافد", run: async p => {
    const q = await pickRival(p, "تزايد ضد مين؟"), [[, topic]] = draw("kafd", CONTENT.ten.filter(x => x[0] < 3));
    panel(p, `${versus(p, q)}<h2>${topic}</h2><p>زايدوا بالدور: «نعد 4»… «نعد 5». مين أخذ المزاد؟</p>`);
    const w = await askWinner(p, q), other = w === p ? q : p;
    panel(p, `<h2>${esc(w.name)}: ${topic}</h2><p>عدّوا اللي قلتوه قبل يخلص الوقت</p>`);
    const r = await timed(20, [["تم ✓", "yes", "yes"], ["ما تم ✗", "no", "no"]]);
    return r === "yes" ? won(w, other, 200) : won(other, w, 200);
  } },
  maraya: { title: "المرآة", run: contest("المرآة", "واحد يتحرك والثاني مرايته 20 ثانية، وبعدين العكس. المجلس يحكم.", 200) },
  mukaab: { title: "صندوق المكعّب", run: async p => {
    const boxes = shuffle([300, -100, "turbo"]);
    panel(p, `<h1>${esc(p.name)}، اختاروا صندوق</h1>`);
    const c = await ask([0, 1, 2].map(i => [`${emblem("box")}<span>${AR(i + 1)}</span>`, i, "boxbtn"]), "boxes");
    await drum(900);
    if (boxes[c] === "turbo") { p.bonus = true; happy(p); return "توربو! 3 خطوات زيادة الجولة الجاية"; }
    boardPoints(p.team, boxes[c], p); boxes[c] > 0 ? happy(p) : sad(p);
    return boxes[c] > 0 ? "الكنز! +300" : "الفخ! −100";
  } },
  jtower: { title: "اصعد البرج", run: async p => {
    const [[, topic]] = draw("tower", CONTENT.ten.filter(x => x[0] === 1));
    panel(p, `<h1>${topic}</h1><p>كل جواب يطلّع دور بـ${AR(30)}. معكم 15 ثانية. المضيف يضغط لكل جواب صح.</p>`); await go("ابدأوا");
    let floors = 0;
    panel(p, `<h2>${topic}</h2><div class="count3">${AR(0)}</div>`);
    // only the number changes from here, so the countdown stays on screen
    const clock = timer(15), up = clock.done.then(() => false);
    while (floors < 10 && await Promise.race([ask([["دور ↑", true, "yes"], ["خلص", false]]), up])) {
      floors++; Sound.coin(); $("#screen .count3").textContent = AR(floors);
    }
    $("#screen .act")?.remove();
    clock.stop();
    if (floors) boardPoints(p.team, floors * 30, p);
    return `وصلتوا الدور ${AR(floors)}: ${AR(floors * 30)} نقطة`;
  } },
  qiddiya: { title: "قطار القدية", run: async p => {
    let card = 3 + rnd(8), pot = 0;
    for (let i = 0; i < 4; i++) {
      panel(p, `<h2>الرقم الجاي أعلى ولا أقل؟</h2><div class="count3">${AR(card)}</div><p>من 1 إلى 12 · في القطار ${AR(pot)}${pot ? " · وقّفوا وخذوها، أو كمّلوا. الغلط يطيّرها." : ""}</p>`);
      const c = await ask([["أعلى ↑", "up", "yes"], ["أقل ↓", "down", "no"], ...(pot ? [["خذوا الجائزة", "stop", "gold"]] : [])]);
      if (c === "stop") break;
      let next; do next = 1 + rnd(12); while (next === card);
      await drum(700);
      if ((next > card) !== (c === "up")) { sad(p); return `طلع ${AR(next)}… القطار طار بكل شي!`; }
      card = next; pot += 100; Sound.yes();
    }
    boardPoints(p.team, pot, p); happy(p); return `نزلة بالسلامة: ${AR(pot)}`;
  } },
  resort: { title: "إجازة البحر", run: async p => {
    panel(p, `<h1>راحة ولا غوص؟</h1><p>الراحة: ${AR(150)} مضمونة. الغوص: يا ${AR(350)} يا ولا شي</p>`);
    if (await ask([["نرتاح", true], ["نغوص", false, "gold"]])) { boardPoints(p.team, 150, p); happy(p); return "راحة على البحر: 150 نقطة"; }
    await drum(1100);
    if (Math.random() < .5) { boardPoints(p.team, 350, p); happy(p); return "لؤلؤة! 350 نقطة"; }
    sad(p); return "صدفة فاضية!";
  } },
  boulevard: { title: "مسرح البوليفارد", run: p => { const [act] = draw("stage", STAGE_ACTS); return perform(act, 200, 25)(p); } },
  f1: { title: "الانطلاقة", run: async p => {
    panel(p, `<h1>لاعب من كل فريق، ويده جنبه</h1><p>انطفت الأنوار الحمراء؟ أول يد على الطاولة تكسب ${AR(200)}. التحرك بدري خسارة.</p>`); await go("جاهزين");
    for (let n = 1; n <= 5; n++) { panel(p, `<div class="lights">${"<i class=on></i>".repeat(n)}${"<i></i>".repeat(5 - n)}</div>`); Sound.tone(440, .15, "square", .2); await wait(800); }
    await sleep(800 + Math.random() * 2600);
    panel(p, `<div class="lights">${"<i></i>".repeat(5)}</div><h1>انطلقوا!</h1>`); Sound.tone(880, .5, "square", .3);
    await go("مين سبق؟");
    panel(p, `<h1>مين ضرب أول؟</h1>`); const k = await askTeam(teamIds(), "انطلاقة خاطئة");
    if (k < 0) return "انطلاقة خاطئة، ما فيه فايز";
    boardPoints(k, 200); return `${T(k).name} +200`;
  } },
  line: { title: "خط الكلمات", run: async p => {
    const letter = pickOne([..."مسبنكرفحعق"]);
    panel(p, `<h1>ابدؤوا بحرف «${letter}»</h1><p>كل كلمة تبدأ بآخر حرف من اللي قبلها، خلال 3 ثواني. إذا تأخرت أو كررت كلمة، كل فريق ثاني ياخذ ${AR(100)} نقطة.</p>`);
    Sound.sting("gold"); await go("واحد تأخر");
    panel(p, `<h1>مين تأخر أو كرر؟</h1>`); const out = await askTeam(teamIds(), "ما أحد");
    if (out < 0) return "الخط كمّل بدون ضحايا";
    for (const k of teamIds()) if (k !== out) boardPoints(k, 100);
    return `${T(out).name} قطعوا الخط`;
  } },
};
const MARK_TYPE = Object.fromEntries(Object.values(MAP.nodes).filter(n => n.mark).map(n => [n.mark, n.type]));

const SURPRISES = [
  /* ───── personal ───── */
  { type: "personal", id: "eid", name: "عيدية", icon: "eid", run: p => { boardPoints(p.team, 150, p); happy(p); return "عيدية من الجد: 150 نقطة"; } },
  { type: "personal", id: "turbo", name: "توربو", icon: "turbo", run: p => { p.bonus = true; happy(p); return "الدور الجاي: 3 خطوات زيادة"; } },
  { type: "personal", id: "saher", name: "ساهر", icon: "saher", bad: true, run: p => { boardPoints(p.team, -100, p); sad(p); return "صادكم ساهر: خصم 100 نقطة"; } },
  { type: "personal", id: "scooter", name: "سكوتر", icon: "scooter", run: async p => { await walk(p, 3); return "سكوتر: 3 خانات قدّام"; } },
  { type: "personal", id: "lie", name: "كذبة وحقيقتين", icon: "lie", run: perform("3 أشياء عنك، وحدة منها كذبة. المجلس ما صادها؟ تكسب.", 200, 45) },
  { type: "personal", id: "memory", name: "عين الصقر", icon: "memory", run: p => { const q = pickOne(S.board.pawns.filter(q => q !== p)); return perform(`غمّضوا! وش لبس ${esc(q.name)}؟ قولوا 3 تفاصيل صح`, 150, 20)(p); } },
  /* ───── duel ───── */
  { type: "duel", id: "clock", name: "على الثانية", icon: "clock", run: async p => {
      const q = await pickRival(p, "على الثانية: تتحدّون مين؟"), target = 7 + rnd(5), got = [];
      for (const x of [p, q]) {
        panel(p, `${tag(x)}<h1>وقّف بعد ${AR(target)} ثواني بالضبط</h1><p>بدون ساعة ولا عد بصوت. حسيتوا خلصت؟ قولوا «وقف».</p>`); await go("ابدأوا");
        const t0 = performance.now(); panel(p, `${tag(x)}<h1>العدّاد مخفي…</h1>`); await ask([["وقف!", 1, "gold wide"]]);
        got.push((performance.now() - t0) / 1000);
      }
      const [a, b] = got.map(s => Math.abs(s - target)), w = a <= b ? p : q;
      panel(p, `<h1>الهدف ${AR(target)}</h1><h2>${esc(p.name)}: ${AR(got[0].toFixed(1))} · ${esc(q.name)}: ${AR(got[1].toFixed(1))}</h2>`); await go();
      return won(w, w === p ? q : p, 150);
    } },
  { type: "duel", id: "seller", name: "البائع", icon: "seller", run: async p => {
      const q = await pickRival(p, "مين ينافسكم في البيع؟"), [item] = draw("sell", SELL);
      for (const x of [p, q]) { panel(p, `${tag(x)}<h1>البضاعة: ${item}</h1><p>20 ثانية لإقناع المجلس</p>`); await go("ابدأوا"); await timed(20, [["خلصت", 1]]); }
      panel(p, `<h1>المجلس يصوّت: تشترون من مين؟</h1>`);
      const w = await askWinner(p, q); return won(w, w === p ? q : p, 200);
    } },
  { type: "duel", id: "snatch", name: "الخطفة", icon: "snatch", run: async p => { const q = await pickRival(p, "تخطفون من مين؟", true); q.lastBad = true; const v = -boardPoints(q.team, -100, q); if (v) boardPoints(p.team, v, p); paintPawns({ [p.id]: "happy", [q.id]: "sad" }); return v ? `خطفتوا ${AR(v)} من ${q.name}` : "ما فيه شي ينخطف!"; } },
  { type: "duel", id: "swap", name: "بدّلوا الأماكن", icon: "swap", run: async p => { const q = await pickRival(p, "تبدّلون مكانكم مع مين؟", true); q.lastBad = true; [p.node, q.node] = [q.node, p.node]; paintPawns(); follow(p.node); Sound.whoosh(); return `تبدّلتوا مع ${q.name}`; } },
  /* ───── everyone ───── */
  { type: "everyone", id: "double", name: "اللعبة دبل", icon: "double", run: () => { S.board.double = true; return "نقاط اللعبة الجاية دبل"; } },
  { type: "everyone", id: "salary", name: "نزل الراتب", icon: "salary", run: () => { for (const k of teamIds()) boardPoints(k, 150); return "نزل الراتب: كل فريق 150 نقطة"; } },
  { type: "everyone", id: "move", name: "الدلّة طارت", icon: "fly", run: () => { moveDallah(); return "الدلّة راحت لخانة ثانية!"; } },
  { type: "everyone", id: "hum", name: "دندنها", icon: "hum", run: async p => {
      const won = [];
      for (const k of teamIds()) {
        panel(p, `<h1>${esc(T(k).name)}</h1><p>واحد يدندن أغنية بدون كلمات. فريقه يعرفها خلال 20 ثانية.</p>`); await go("ابدأوا");
        if (await timed(20, [["عرفوها ✓", "yes", "yes"], ["ما عرفوها ✗", "no", "no"]]) === "yes") { boardPoints(k, 150); won.push(T(k).name); }
      }
      return won.length ? `150 نقطة لـ${won.join(" و")}` : "ولا أغنية انعرفت!";
    } },
  { type: "everyone", id: "flash", name: "سؤال خاطف", icon: "flash", run: async p => {
      const c = pickOne(QUIZ.filter(c => c.name !== "أعلام الدول")), [q] = draw("flash." + c.id, c.list.filter(x => x.lv >= 2 && !x.img));
      panel(p, `<p>سؤال للكل · أول جواب</p><h1>${q.q}</h1>`); await timed(25, [["أحد جاوب", 1]]);
      panel(p, `<p>الجواب</p><div class="answer">${q.a[0]}</div><h2>مين جابها؟</h2>`);
      const k = await askTeam(teamIds(), "ما أحد");
      if (k < 0) return "راحت على الكل"; boardPoints(k, 200); return `${T(k).name} +200`;
    } },
];
/** a surprise for a tile of this colour that isn't already showing on the board */
function newSurprise(type, not) {
  const taken = new Set([not, ...Object.values(S.board?.spaces || {}).map(x => x.sid)]);
  const pool = SURPRISES.filter(s => s.type === type), free = pool.filter(s => !taken.has(s.id));
  return pickOne(free.length ? free : pool.filter(s => s.id !== not)).id;
}

/** announce the tile, run it, and keep hits from landing on one player twice in a row */
async function springSurprise(p, at) {
  const sp = S.board.spaces[at], kind = KIND[sp.type], node = MAP.nodes[at];
  let s = node.mark ? MARKS[node.mark] : SURPRISES.find(x => x.id === sp.sid) || SURPRISES.find(x => x.type === sp.type);   // a saved board may name a removed one
  if (s.bad && p.lastBad) s = pickOne(SURPRISES.filter(x => x.type === sp.type && !x.bad));
  const title = node.mark ? `${node.label}: ${s.title}` : s.name, pic = node.mark ? node.art : "icons/" + s.icon;
  S.board.actor = sp.type === "everyone" ? null : p.id;
  panel(p, `<img class="bigart" src="assets/${pic}.webp" alt=""><div class="kindtag" style="--c:${kind.color}">${kind.name}</div><h1>${title}</h1>`);
  Sound.sting(sp.type === "duel" ? "roast" : sp.type === "everyone" ? "gold" : "where"); Sound.ooh();
  await beat("افتحوها", 2200);
  p.lastBad = !!s.bad;
  const said = await s.run(p);
  S.board.actor = null; paintBar();
  panel(p, `<div class="kindtag" style="--c:${kind.color}">${title}</div><h1>${esc(said)}</h1>`);
  await beat("يلا", 2600);
  if (!node.mark) S.board.spaces[at] = { type: sp.type, sid: newSurprise(sp.type, sp.sid) };
  hud(tag(p));
}
