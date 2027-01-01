/* The 12 board events. Each returns { money: {playerId: amount}, winner }. Phones are for secrets, votes and
   buzzers; talking, acting and shouting stay out loud with the host tapping. */
"use strict";
const MMC = {
  kafd: ["دول تبدأ بحرف الميم", "أكلات سعودية", "ماركات سيارات", "أندية في الدوري السعودي", "مدن سعودية", "شخصيات كرتون", "أشياء تاخذها للكشتة", "تطبيقات في جوالك", "حلويات", "عواصم أوروبية"],
  tower: ["فواكه", "حيوانات تعيش بالبحر", "مناطق المملكة", "أشياء في المطبخ", "رياضات", "عواصم عربية", "أشياء لونها أخضر", "مشروبات"],
  stage: ["واحد يصلّح المكيّف", "قط شاف خيارة", "حارس يصد بلنتي", "واحد ضيّع سيارته بالمواقف", "مذيع الطقس وقت الغبار", "أول مرة تطبخ كبسة", "أول يوم دوام", "واحد ينتظر المندوب", "واحد يحاول يصيد بعوضة", "واحد يركّب أثاث بدون تعليمات"],
  hum: ["شارة «كابتن ماجد»", "شارة «عدنان ولينا»", "شارة «غرندايزر»", "شارة «المحقق كونان»", "سنة حلوة يا جميل", "مقدمة «طاش ما طاش»", "نغمة الآيفون المشهورة", "نشيد «طلع البدر علينا»"],
  seller: ["ريموت بدون تلفزيون", "فردة شبشب وحدة", "تذكرة مباراة خلصت أمس", "كرتون فاضي مكتوب عليه «سري»", "شاحن لجوال ما عاد ينباع", "مروحة يدوية تحتاج كهربا", "مظلة فيها خروم", "تقويم السنة اللي فاتت"],
  who: ["مين يقول «خمس دقايق وأوصل» وهو ما طلع من البيت؟", "مين أول واحد ينام في الاستراحة؟", "مين لو صار مليونير ما يعزم أحد؟", "مين يرد على الرسالة بعد ثلاثة أيام؟", "مين يصوّر أكله قبل ما ياكل؟", "مين يضيع والخرايط شغالة؟", "مين يشتري شي ما يحتاجه عشان عليه خصم؟", "مين يقول «آخر حلقة» ويكمّل الموسم؟"],
};
const EVENT_INFO = {
  penalty: ["ركلات الترجيح", "map/stadium", "المسدد والحارس يختارون بالسر. اتجاه مختلف؟ هدف!"],
  kafd: ["مزاد كافد", "map/kafd", "زايدوا بصوتكم: كم تقدرون تعدّون؟ الأعلى يعدّ."],
  tower: ["اصعد البرج", "map/jtower", "عدّدوا بصوت عالي. كل جواب صح يطلّع دور."],
  coaster: ["قطار القدية", "map/qiddiya", "أعلى ولا أقل؟ كل صح يزيد الجائزة. غلطة وحدة تطيّرها."],
  dive: ["غوصة اللؤلؤ", "map/resort", "اختاروا العمق بالسر. الأعمق نقاطه أكثر. لو واحد بس غاص فيه، ما ياخذ شي."],
  stage: ["مسرح البوليفارد", "map/boulevard", "الكلمة على جوالك. مثّلها بدون كلام."],
  race: ["الانطلاقة", "map/f1", "جوالك أحمر. صار أخضر؟ اضغط. ضغطت بدري؟ خصم."],
  hum: ["دندنها", "icons/points", "الأغنية على جوالك. دندنها بدون كلمات."],
  lie: ["كذبة وحقيقتين", "map/maraya", "٣ أشياء عنك: ثنتين صدق، ووحدة كذبة. والباقين يصيدونها."],
  seller: ["البائع", "icons/points", "٢٠ ثانية تبيع لنا شي ما له فايدة. والمجلس يقرر."],
  snap: ["سؤال خاطف", "map/mukaab", "أسرع واحد يضغط، ويجاوب بصوته."],
  who: ["مين فينا؟", "map/line", "صوّتوا بالسر. صاحب أكثر أصوات يدافع عن نفسه!"],
};
const NO_PHONE_EVENTS = ["penalty", "kafd", "tower", "coaster", "seller", "snap", "who"];

/* H = what mamlaka.js gives an event: panel, ask, secret collect, names, audience, the actor and rival */
const MMEVENTS = {
  async penalty(H) {
    const { a, b } = H, dirs = [{ id: "r", name: "يمين" }, { id: "m", name: "بالنص" }, { id: "l", name: "يسار" }];
    let kick, keep, guesses = {};
    const pitch = (k = "m", ball = "spot") => `<div class="mm-goal"><div class="mm-keeper at-${k}">🧤</div><div class="mm-ball at-${ball}">⚽</div></div>`;
    if (H.phones) {
      const picks = await H.collect([a, b], s => ({ type: "pick", q: s.id === a.id ? "دورك: التسديد. وين؟" : "دورك: الحراسة. وين النطة؟", options: dirs }), `<h2>${esc(a.name)} يسدد · ${esc(b.name)} يحرس</h2>${pitch()}`, 12);
      guesses = await H.collect(H.audience([a, b]), () => ({ type: "pick", q: "هدف ولا صد؟", options: [{ id: "g", name: "هدف" }, { id: "s", name: "صد" }] }), `<h2>المجلس: هدف ولا صد؟</h2>${pitch()}`, 10);
      kick = picks[a.id] || pickOne(dirs).id; keep = picks[b.id] || pickOne(dirs).id;
      H.show(`<h1>على الكورة: ${esc(a.name)}…</h1>${pitch()}`); await drum(1600);
      H.show(`<h1>سدّد!</h1>${pitch("m", "spot")}`); await sleep(250);
      H.show(`<h1>سدّد!</h1>${pitch(keep, kick)}`); await sleep(900);
    } else {
      H.show(`<h2>${esc(a.name)} يسدد · ${esc(b.name)} يحرس</h2><h1>على ثلاثة، الاثنين يأشرون بيدهم!</h1>${pitch()}<p>نفس الاتجاه؟ صد.</p>`);
    }
    const goal = H.phones ? kick !== keep : await H.ask([["هدف ⚽", true, "gold"], ["صدّة 🧤", false]]);
    const winner = goal ? a : b, money = { [winner.id]: 200 };
    for (const [id, g] of Object.entries(guesses)) if ((g === "g") === goal) money[id] = (money[id] || 0) + 60;
    goal ? (Sound.fanfare(), confetti(90)) : Sound.ooh();
    await H.result(`<h1>${goal ? "هدف!" : "صدّة من الحارس!"}</h1>${H.phones ? pitch(keep, kick) : ""}<p>${esc(winner.name)} +${AR(200)}</p>`);
    return { money, winner: winner.id };
  },
  async kafd(H) {
    const cat = H.pick("kafd");
    H.show(`<h1>${cat}</h1><p>زايدوا بصوتكم: «خمسة!» «سبعة!»… والمضيف يختار الأعلى.</p>`);
    const who = await H.askName(H.players, "ما أحد زايد");
    if (who === null) return { money: {} };
    H.show(`<h1>${esc(who.name)}، كم الرقم؟</h1><p>${cat}</p>`);
    const n = await H.ask([3, 5, 7, 10, 12].map(v => [AR(v), v]), "nums");
    const bets = H.phones ? await H.collect(H.audience([who]), () => ({ type: "pick", q: `${who.name} والتحدي ${n}. تتوقع نجاح؟`, options: [{ id: "y", name: "نجاح" }, { id: "n", name: "ما فيه" }] }), `<h2>${esc(who.name)} والتحدي ${AR(n)}: تتوقعون نجاح؟</h2><p>${cat}</p>`, 8) : {};
    const count = await H.tally(who, cat, 30, n);
    const won = count >= n, money = won ? { [who.id]: 60 + n * 30 } : {};
    for (const [id, v] of Object.entries(bets)) if ((v === "y") === won) money[id] = (money[id] || 0) + 60;
    await H.result(`<h1>${won ? "تم التحدي!" : "ما تم التحدي"}</h1><p>${AR(count)} من ${AR(n)}</p>`);
    return { money, winner: won ? who.id : null };
  },
  async tower(H) {
    const { a } = H, cat = H.pick("tower");
    const bets = H.phones ? await H.collect(H.audience([a]), () => ({ type: "pick", q: `${a.name} وخمسة أدوار: نجاح؟`, options: [{ id: "y", name: "نجاح" }, { id: "n", name: "ما فيه" }] }), `<h2>على البرج: ${esc(a.name)}. المطلوب: ${cat}</h2><p>خمسة أدوار، تتوقعون؟</p>`, 8) : {};
    const count = await H.tally(a, cat, 30, 8);
    const money = { [a.id]: count * 40 };
    for (const [id, v] of Object.entries(bets)) if ((v === "y") === count >= 5) money[id] = (money[id] || 0) + 60;
    await H.result(`<h1>${esc(a.name)}: الدور ${AR(count)}</h1><p>+${AR(count * 40)}</p>`);
    return { money, winner: count >= 5 ? a.id : null };
  },
  async coaster(H) {
    const { a } = H;
    let card = 2 + rnd(9), pot = 0, left = 5, fell = false;
    while (left--) {
      H.show(`<h2>${esc(a.name)} في القطار · الجائزة ${AR(pot)}</h2><div class="mm-card">${AR(card)}</div><p>الأرقام من ١ إلى ١٢. الرقم الجاي أعلى ولا أقل؟ المجلس ينصح!</p>`);
      const c = await H.ask([["أعلى ⬆", "up", "gold"], ["أقل ⬇", "down"], ...(pot ? [["أنزل، وآخذ الجائزة", "stop", "ghost"]] : [])]);
      if (c === "stop") break;
      let next = 1 + rnd(12); while (next === card) next = 1 + rnd(12);
      const ok = (next > card) === (c === "up"); card = next;
      if (!ok) { fell = true; pot = 0; Sound.ooh(); break; }
      pot += 60; Sound.coin();
    }
    await H.result(`<h1>${fell ? "طاح القطار!" : "نزلة بالسلامة"}</h1><div class="mm-card">${AR(card)}</div><p>${esc(a.name)} +${AR(pot)}</p>`);
    return { money: { [a.id]: pot }, winner: pot >= 120 ? a.id : null };
  },
  async dive(H) {
    const divers = H.audience([]), pay = { 1: 80, 2: 160, 3: 280 }, depth = ["", "قريب", "وسط", "عميق"];
    const got = await H.collect(divers, () => ({ type: "pick", q: "كم العمق؟", options: [1, 2, 3].map(d => ({ id: String(d), name: `${depth[d]} · ${AR(pay[d])}` })) }), `<h2>غوصة اللؤلؤ</h2><p>الأعمق نقاطه أكثر. بس لو واحد فيه لحاله، يطلع بدون شي.</p>`, 12);
    const deepest = Math.max(0, ...Object.values(got).map(Number));
    const alone = Object.values(got).filter(v => +v === deepest).length === 1 && Object.keys(got).length > 1;
    const money = {};
    for (const [id, v] of Object.entries(got)) money[id] = alone && +v === deepest ? 0 : pay[v];
    const names = d => divers.filter(s => +got[s.id] === d).map(s => esc(s.name)).join("، ") || "—";
    await H.result(`<div class="mm-sea">${[1, 2, 3].map(d => `<div class="${alone && d === deepest ? "bad" : ""}"><b>${depth[d]} ${AR(pay[d])}</b><span>${names(d)}</span></div>`).join("")}</div><h2>${alone ? "الغوّاص الوحيد في العمق طلع بدون شي!" : "كلهم طلعوا باللؤلؤ"}</h2>`);
    return { money, winner: null };
  },
  async stage(H) {
    const { a } = H, word = H.pick("stage");
    await H.secret(a, "مثّلها بدون ولا كلمة:", word);
    H.show(`<h1>على المسرح: ${esc(a.name)}</h1><p>تمثيل بدون كلام. والباقين يخمّنون بصوت عالي!</p>`);
    await H.clock(40, [["خمّنوها!", 1]]);
    await H.hide(a);
    H.show(`<h1>${word}</h1><p>مين خمّنها أول؟</p>`);
    const g = await H.askName(H.players.filter(p => p.id !== a.id), "ما أحد");
    const money = g ? { [a.id]: 150, [g.id]: 150 } : {};
    await H.result(`<h1>${g ? `${esc(g.name)} و${esc(a.name)}: لكل واحد ${AR(150)} نقطة` : "ما أحد عرفها"}</h1>`);
    return { money, winner: g ? a.id : null };
  },
  async race(H) {
    const racers = H.players;
    const got = await H.buzz(racers, "انتظر الأخضر…", `<h1>🚦</h1><h2>عيونكم على جوالاتكم</h2>`);
    const order = racers.filter(s => got[s.id] && got[s.id] !== "F").sort((x, y) => got[x.id] - got[y.id]);
    const money = {};
    if (order[0]) money[order[0].id] = 200;
    if (order[1]) money[order[1].id] = 80;
    const early = racers.filter(s => got[s.id] === "F");
    for (const s of early) money[s.id] = -50;
    await H.result(`<h1>${order[0] ? `أسرع واحد: ${esc(order[0].name)}!` : "ما أحد ضغط"}</h1>${order.slice(0, 5).map((s, i) => `<p>${AR(i + 1)}. ${esc(s.name)} · ${AR((got[s.id] / 1000).toFixed(2))} ثانية</p>`).join("")}${early.length ? `<p class="bad">ضغطوا بدري: ${early.map(s => esc(s.name)).join("، ")} · خصم ${AR(50)} نقطة</p>` : ""}`);
    return { money, winner: order[0]?.id };
  },
  async hum(H) {
    const { a } = H, song = H.pick("hum");
    await H.secret(a, "دندنها بدون كلام:", song);
    H.show(`<h1>الدندنة على ${esc(a.name)}…</h1><p>عرفتوها؟ قولوها بصوت عالي.</p>`);
    await H.clock(30, [["عرفوها!", 1]]);
    await H.hide(a);
    H.show(`<h1>${song}</h1><p>مين عرفها أول؟</p>`);
    const g = await H.askName(H.players.filter(p => p.id !== a.id), "ما أحد");
    await H.result(`<h1>${g ? `${esc(g.name)} و${esc(a.name)}: لكل واحد ${AR(150)} نقطة` : "ما أحد عرفها"}</h1>`);
    return { money: g ? { [a.id]: 150, [g.id]: 150 } : {}, winner: g ? a.id : null };
  },
  async lie(H) {
    const { a } = H, three = [{ id: "1", name: "الأولى" }, { id: "2", name: "الثانية" }, { id: "3", name: "الثالثة" }];
    const mine = await H.collect([a], () => ({ type: "pick", q: "٣ أشياء عنك. أي وحدة الكذبة؟", options: three }), `<h2>${esc(a.name)}: حقيقتين وكذبة</h2>`, 20);
    const lie = mine[a.id] || "3";
    H.show(`<h1>${esc(a.name)}، الحين بصوتك!</h1><p>الأولى… الثانية… الثالثة</p>`);
    await H.ask([["خلص الكلام، صوّتوا", 1, "gold"]]);
    const votes = await H.collect(H.audience([a]), () => ({ type: "pick", q: "أي وحدة الكذبة؟", options: three }), `<h2>أي وحدة الكذبة؟</h2>`, 12);
    const money = {};
    let fooled = 0;
    for (const [id, v] of Object.entries(votes)) v === lie ? money[id] = 100 : fooled++;
    money[a.id] = fooled * 60;
    await H.result(`<h1>الكذبة: ${three[+lie - 1].name}</h1><p>انخدع ${AR(fooled)} من ${AR(Object.keys(votes).length)}</p>`);
    return { money, winner: fooled * 2 > Object.keys(votes).length ? a.id : null };
  },
  async seller(H) {
    const { a } = H, item = H.pick("seller");
    H.show(`<h2>البائع: ${esc(a.name)}. البضاعة:</h2><h1>${item}</h1>`);
    await H.ask([["ابدأ العرض", 1, "gold"]]);
    await H.clock(20, [["خلص العرض", 1]]);
    let yes, no;
    if (H.phones) {
      const votes = Object.values(await H.collect(H.audience([a]), () => ({ type: "pick", q: "تبي تشتريها؟", options: [{ id: "y", name: "أشتريها" }, { id: "n", name: "لا والله" }] }), `<h2>تشترون ${item}؟</h2>`, 8));
      yes = votes.filter(v => v === "y").length; no = votes.length - yes;
    } else { H.show(`<h1>اللي يشتري يرفع يده.</h1>`); const y = await H.ask([["الأغلبية اشترت", true, "gold"], ["ما أحد اقتنع", false]]); yes = y ? 1 : 0; no = y ? 0 : 1; }
    const sold = yes > no;
    await H.result(`<h1>${sold ? "انباعت البضاعة!" : "ما انباعت"}</h1><p>${H.phones ? `${AR(yes)} اشتروا · ${AR(no)} رفضوا` : ""}</p><p>${sold ? `${esc(a.name)} +${AR(220)}` : ""}</p>`);
    return { money: sold ? { [a.id]: 220 } : {}, winner: sold ? a.id : null };
  },
  async snap(H) {
    const q = H.question(), players = H.players;
    let who = null;
    if (H.phones) {
      H.show(`<h2>سؤال خاطف</h2><h1>جهّزوا أصابعكم…</h1>`); await sleep(1500);
      const got = await H.buzz(players, "عرفت الجواب؟ اضغط", `<h2>سؤال خاطف</h2><h1>${q.q}</h1>`, 800);
      const order = players.filter(s => got[s.id] && got[s.id] !== "F").sort((x, y) => got[x.id] - got[y.id]);
      for (const s of order.slice(0, 3)) {
        H.show(`<h2>${q.q}</h2><h1>${esc(s.name)}، الجواب بصوتك!</h1>`);
        if (await H.ask([["صح ✓", true, "gold"], ["غلط ✗", false]])) { who = s; break; }
        Sound.no();
      }
    } else { H.show(`<h2>سؤال خاطف</h2><h1>${q.q}</h1><p>أول جواب صح بصوت عالي</p>`); who = await H.askName(H.players, "ما أحد"); }
    await H.result(`<h1>${q.a[0]}</h1><p>${who ? `${esc(who.name)} +${AR(200)}` : "ما أحد عرفها"}</p>`);
    return { money: who ? { [who.id]: 200 } : {}, winner: who?.id };
  },
  async who(H) {
    const q = H.pick("who");
    let accused, votes = {};
    if (H.phones) {
      votes = await H.collect(H.audience([]), () => ({ type: "pick", q, options: H.players.map(p => ({ id: p.id, name: p.name })) }), `<h2>مين فينا؟</h2><h1>${q}</h1>`, 15);
      const count = id => Object.values(votes).filter(v => v === id).length;
      accused = shuffle(H.players).sort((x, y) => count(y.id) - count(x.id))[0];
    } else { H.show(`<h1>${q}</h1><p>على ثلاثة: كل واحد يأشر!</p>`); accused = await H.askName(H.players, "ما أحد"); }
    if (!accused) return { money: {} };
    H.show(`<h1>${esc(accused.name)}!</h1><p>${q}</p><h2>١٠ ثواني للدفاع عن نفسك</h2>`);
    Sound.sting("gold"); await H.clock(10, [["خلص الدفاع", 1]]);
    const money = { [accused.id]: 80 };
    for (const [id, v] of Object.entries(votes)) if (v === accused.id) money[id] = (money[id] || 0) + 60;
    await H.result(`<h1>${esc(accused.name)}: لك ${AR(80)} نقطة على الدفاع</h1><p>${H.phones ? "ومن صوّت مع الأغلبية، له ٦٠ نقطة" : ""}</p>`);
    return { money, winner: null };
  },
};
