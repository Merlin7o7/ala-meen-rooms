/* Surprises and "صراحة" breaks between games. Gifts lean to whoever is behind; penalties are small and hit the leader. */
"use strict";
const gain = (k, v) => award({ [k]: v }, "مفاجأة");
const giveCard = k => { const c = pickOne(Object.keys(POWERS)); if (T(k).cards.length < 3) T(k).cards.push(c); paintBar(); return POWERS[c]; };
const move = (from, to, v) => { v = Math.min(v, T(from).score); T(from).score -= v; T(to).score += v; if (v) { S.hist.push({ change: { [from]: -v, [to]: v }, people: share(to, v, share(from, -v)), why: "مفاجأة" }); fly(from, -v); fly(to, v); } paintBar(); save(); return v; };

/** a quick challenge: host taps the team that won */

const EVENTS = [
  { icon: "x2", name: "النقاط دبل!", text: "كل نقطة في اللعبة الجاية بنقطتين.", go: () => { S.mult = 2; return "اللعبة الجاية كلها ×٢"; } },
  { icon: "coin", name: "ضريبة المجلس", text: "المتصدر يدفع ١٠٠. المجلس له حق.", go: () => { const k = leader(); gain(k, -100); return `${T(k).name} دفعوا الضريبة`; } },
  { icon: "gift", name: "العيدية", text: "الكل ياخذ ١٠٠، والأخير ٢٥٠.", go: () => { const l = trailer(); award(Object.fromEntries(teamIds().map(k => [k, k === l ? 250 : 100])), "العيدية"); return `${T(l).name} أخذوا الكبيرة`; } },
  { icon: "swap", name: "فزعة", text: "المتصدر يفزع للأخير بـ ٢٠٠.", go: () => { const a = leader(), b = trailer(), v = move(a, b, 200); return v ? `${T(a).name} فزعوا بـ ${AR(v)}` : "ما فيه شي يفزعون به!"; } },
  { icon: "swap", name: "قلب الطاولة", text: "الأول والأخير يقرّبون من بعض بربع الفرق لكل جهة.", go: () => { const a = leader(), b = trailer(), v = Math.floor((T(a).score - T(b).score) / 40) * 10; const m = move(a, b, v); return m ? `انتقلت ${AR(m)} من ${T(a).name} إلى ${T(b).name}` : "الفرق ما يستاهل!"; } },
  { icon: "card", name: "بطاقة هدية", text: "الأخير ياخذ بطاقة قوة.", go: () => { const k = trailer(); return `${T(k).name} جتهم بطاقة «${giveCard(k)}»`; } },
  { icon: "box", name: "صندوق الحظ", text: "الأخير يختار صندوق. واحد فيه كنز، وواحد فيه فخ.", go: async () => {
      const k = trailer(), boxes = shuffle([300, -100, "card"]);
      view(`${mascot(k, "wow", "mid")}<h1>${esc(T(k).name)}، اختاروا</h1>`);
      const c = await ask([0, 1, 2].map(i => [`${emblem("box")}<span>${AR(i + 1)}</span>`, i, "boxbtn"]), "boxes");
      await drum(900);
      if (boxes[c] === "card") return `بطاقة «${giveCard(k)}»`;
      gain(k, boxes[c]); return boxes[c] > 0 ? "الكنز! +٣٠٠" : "الفخ! −١٠٠";
    } },
  { icon: "coin", name: "دبل أو راحت", text: "المتصدر يقدر يراهن بربع نقاطه على رمية عملة.", go: async () => {
      const k = leader(), v = Math.max(50, Math.round(T(k).score / 40) * 10);
      view(`${mascot(k, "sly", "mid")}<h1>${esc(T(k).name)}، تراهنون على ${AR(v)}؟</h1>`);
      if (!await ask([["نراهن", true], ["لا، خلنا", false, "ghost"]])) return "لعبوها صح وانسحبوا";
      view(`<div class="coinflip">${emblem("coin", "huge")}</div>`); await drum(1300);
      const win = Math.random() < .5; gain(k, win ? v : -v); return win ? `كسبوا ${AR(v)}!` : `راحت ${AR(v)}…`;
    } },
  { icon: "star", name: "السؤال الخاطف", text: "سؤال صعب للكل: أول من يصيح ويصيب ياخذ ٣٠٠، والغلط −١٠٠.", go: async () => {
      const c = pickOne(QUIZ.filter(c => c.name !== "أعلام الدول")), [q] = draw("flash." + c.id, c.list.filter(x => x.lv >= 2 && !x.img));
      view(`<p class="kicker">${c.name}</p><div class="panel question"><h2 class="q">${q.q}</h2></div>`);
      await timed(30, [["أحد صاح", 1]]);
      view(`<h1>مين صاح أول؟</h1>`);
      const k = await askTeam(teamIds(), "محد");
      view(`<p>الجواب</p><div class="answer">${q.a[0]}</div>`);
      if (k < 0) { await go(); return "راحت عليكم"; }
      const ok = await ask([["صابوا ✓", true, "yes"], ["غلطوا ✗", false, "no"]]);
      gain(k, ok ? 300 : -100); return `${T(k).name} ${ok ? "+٣٠٠" : "−١٠٠"}`;
    } },
  { icon: "dare", name: "على الثانية", text: "واحد من كل فريق يعد بقلبه عشر ثواني، ويصيح لما يخلص.", go: async () => {
      const got = [];
      for (const k of teamIds()) {
        view(`${mascot(k, "sly", "mid")}<h1>${esc(T(k).name)}: وقّفوا عند ${AR(10)} ثواني</h1><p>بدون ساعة ولا عد بصوت</p>`); await go("ابدأ");
        const t0 = performance.now(); view(`<h1>العدّاد مخفي…</h1>`); await ask([["وقف!", 1, "gold wide"]]);
        got[k] = (performance.now() - t0) / 1000;
      }
      const off = got.map(s => Math.abs(s - 10)), k = off.indexOf(Math.min(...off));
      gain(k, 200); return `${T(k).name} وقّفوا عند ${AR(got[k].toFixed(1))}: +٢٠٠`;
    } },
  { icon: "dare", name: "المزاد", text: "زايدوا: كم اسم تقدرون تعدّون؟", go: async () => {
      const [[, topic]] = draw("bid", CONTENT.ten.filter(x => x[0] < 3));
      view(`<h1>${topic}</h1><p>كل فريق يزايد: «نقدر نعد ٥»… مين رسى عليه المزاد؟</p>`);
      const k = await askTeam(teamIds());
      view(`<h1>${topic}</h1><p>${esc(T(k).name)}، عدّوها</p>`);
      const ok = await timed(30, [["جابوها ✓", "yes", "yes"], ["ما قدروا ✗", "no", "no"]]) === "yes";
      gain(k, ok ? 250 : -100); return `${T(k).name} ${ok ? "+٢٥٠" : "−١٠٠"}`;
    } },
  { icon: "swap", name: "تحالف مؤقت", text: "آخر فريقين حلفاء لعبة وحدة: اللي يكسبه واحد، ياخذ حليفه نصه.", when: () => S.teams.length >= 3, go: () => { const [a, b] = ranking().slice(-2); S.ally = [a, b]; return `${T(a).name} و${T(b).name} صاروا يد وحدة`; } },
  { icon: "eye", name: "رهان سري", text: "كل فريق يختار بالسر مين بيجمع أكثر في اللعبة الجاية. اللي يصيب ياخذ ٢٠٠.", go: async () => {
      S.bets = {};
      for (const k of teamIds()) {
        view(`${emblem("closed", "huge")}<h1>الكل يغمّض</h1><h2>إلا ${esc(T(k).name)}</h2>`); await go("مغمّضين");
        view(`<h1>${esc(T(k).name)}، على مين تراهنون؟</h1>`);
        S.bets[k] = await askTeam(teamIds(), "ما نبي نراهن");
      }
      return "الرهانات مقفلة… تنكشف بعد اللعبة الجاية";
    } },
  { icon: "star", name: "كل شي أو لا شي", text: "الأخير قدّامه سؤال صعب: إن صابوا تدبلت نقاطهم، وإن غلطوا راح نصها.", go: async () => {
      const k = trailer();
      view(`${mascot(k, "sly", "mid")}<h1>${esc(T(k).name)}، تدخلون؟</h1>`);
      if (!await ask([["ندخل", true], ["لا، خلنا", false, "ghost"]])) return "فضّلوا السلامة";
      const c = pickOne(QUIZ.filter(c => c.name !== "أعلام الدول")), [q] = draw("flash." + c.id, c.list.filter(x => x.lv >= 2 && !x.img));
      view(`<p class="kicker">${c.name}</p><div class="panel question"><h2 class="q">${q.q}</h2></div>`);
      await timed(30, [["جاوبوا", 1]]);
      view(`<p>الجواب</p><div class="answer">${q.a[0]}</div>`);
      const ok = await ask([["صابوا ✓", true, "yes"], ["غلطوا ✗", false, "no"]]);
      const v = ok ? Math.max(400, T(k).score) : -Math.round(T(k).score / 20) * 10;
      gain(k, v); return ok ? `${T(k).name} دبلوها!` : `راح نص نقاط ${T(k).name}`;
    } },
];

async function surprise() {
  const [name] = draw("event", EVENTS.filter(e => !e.when || e.when()).map(e => e.name)), e = EVENTS.find(x => x.name === name);
  await wipe(`${emblem("box", "huge")}<h1>مفاجأة!</h1>`, "#ff5d73", "gold", "gold");
  view(`<div class="eventcard">${emblem(e.icon, "huge")}<h1>${e.name}</h1><p>${e.text}</p></div>`); say("twist"); Sound.ooh(); await go("يا ساتر");
  const done = await e.go(); save(); confetti(60);
  view(`${emblem(e.icon, "huge")}<h1>${e.name}</h1><h2>${esc(done)}</h2>`); await go();
}

/** "مين أكثر واحد…": everyone points, the answer is remembered for the awards */
async function honesty() {
  const people = S.people.map(p => ({ name: p.name, k: p.team, id: p.id }));
  if (people.length < 3) return soloNight() ? undefined : surprise();
  const [cat] = draw("mostcat", Object.keys(CONTENT.mostCats)), [p] = draw("most." + cat, CONTENT.mostCats[cat]);
  await wipe(`${emblem("eye", "huge")}<h1>صراحة</h1>`, "#8f7bff", "atrash", "atrash");
  view(`<p class="kicker">${cat}</p><p>مين أكثر واحد…</p><h1 class="big">${p}</h1>`); await go("جاهزين");
  for (const n of [3, 2, 1]) { view(`<div class="count3">${AR(n)}</div><h2>${p}</h2>`); Sound.thud(); await sleep(700); }
  view(`<h2>أشّروا! مين ${p}</h2>`); Sound.clap(.8);
  const i = await ask([...people.map((x, i) => [esc(x.name), i, "name t" + x.k]), ["انقسم المجلس", -1, "ghost"]], "names");
  if (i < 0) return;
  const who = people[i];
  S.most.push({ q: p, name: who.name });
  view(`${mascot(who.k, "wow", "mid")}<div class="stamp gold">${esc(who.name)}</div><p>بنتذكرها لك آخر الليل…</p>`); Sound.yes(); say("funny");
  soloAward({ [who.id]: 50 }, "صراحة"); await go();
}
