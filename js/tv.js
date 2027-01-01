/* Phone rooms, TV side. The TV owns the room: it writes what every phone sees, collects the answers and keeps the
   scores. A seat is one person; a phone holds one or two seats. */
"use strict";

const Room = {
  code: "", players: {}, outbox: {}, host: "", offs: [], seq: 0, lastPress: "", ctlSent: "",
  data: store.get("room", null),                   // {code, round, scores, used} survives a refresh of the TV
  path: p => `rooms/${Room.code}${p ? "/" + p : ""}`,
  keep() { store.set("room", this.data); },
};
const PLAY_URL = () => new URL(`play.html?r=${Room.code}${Net.local ? "&local=1" : ""}`, location.href).href;
const seats = () => Object.entries(Room.players)
  .flatMap(([uid, p]) => Object.entries(p?.seats || {}).map(([seat, x]) => ({ sid: `${uid}_${seat}`, uid, seat, name: x.name, hero: x.hero, on: p.on !== false, joined: p.joined || 0 })))
  .sort((a, b) => a.joined - b.joined || a.sid.localeCompare(b.sid)).slice(0, 20);
const face_ = (s, mood = "happy") => `${hero(s.hero, mood)}<b>${esc(s.name)}</b>`;
const tell = (now, extra = {}) => Room.code ? Net.set(Room.path("screen"), { now, ...extra }) : null;

/* ---------- opening and closing the room ---------- */
async function openRoom() {
  await Net.init();
  for (const c of await Net.expired().catch(() => [])) {       // rooms older than a day, and their names, are deleted
    await Net.remove(`rooms/${c}`).catch(() => {}); await Net.remove(`expiry/${c}`).catch(() => {});
  }
  const old = Room.data && await Net.get(`rooms/${Room.data.code}/meta`).catch(() => null);
  if (old && old.tv === Net.uid && old.created > Net.now() - 864e5) Room.code = Room.data.code;
  else {
    const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    do Room.code = Array.from({ length: 4 }, () => pickOne([...letters])).join("");
    while (await Net.get(`rooms/${Room.code}/meta`));
    await Net.set(Room.path(), { meta: { tv: Net.uid, created: Net.stamp(), v: window.BUILD, tvOn: true, host: "" } });
    await Net.set(`expiry/${Room.code}`, Net.stamp());
    Room.data = { code: Room.code, round: 0, scores: {} }; Room.keep();
  }
  Room.offs.forEach(f => f()); Room.players = {}; Room.outbox = {};
  await Net.remove(Room.path("inbox"));                          // a refreshed TV starts the round again
  await Net.set(Room.path("meta/v"), window.BUILD);
  const old_press = await Net.get(Room.path("press")); Room.lastPress = old_press?.id || "";
  Room.offs = [
    Net.on(Room.path("players"), v => { Room.players = v || {}; linkPhones(); paintPeople(); Room.changed?.(); }),
    Net.on(Room.path("outbox"), v => { Room.outbox = v || {}; Room.changed?.(); }),
    Net.on(Room.path("meta/host"), v => { Room.host = v || ""; paintPeople(); }),
    Net.on(Room.path("press"), pressed),
  ];
  Net.onLine(on => { if (!on) return toast("انقطع النت… نرجّعه"); Net.set(Room.path("meta/tvOn"), true); Net.onDrop(Room.path("meta/tvOn"), false); });
}
async function removePhone(uid) {
  await Net.set(Room.path(`kicked/${uid}`), true);
  await Promise.all(["players", "inbox", "outbox"].map(k => Net.remove(Room.path(`${k}/${uid}`))));
  if (Room.host === uid) await Net.set(Room.path("meta/host"), "");
}

/* ---------- the host's phone is a remote for whatever buttons the TV is showing ---------- */
function publishControls() {
  if (!Room.code) return;
  const b = [...document.querySelectorAll("#screen .act button")].map(x => x.textContent.trim());
  const people = Object.entries(Room.players).map(([uid, p]) => ({ uid, name: Object.values(p?.seats || {}).map(s => s.name).join(" و") }));
  const now = JSON.stringify([b, people]);
  if (now === Room.ctlSent) return;
  Room.ctlSent = now;
  Net.set(Room.path("ctl"), { n: ++Room.seq, b, people }).catch(() => {});
}
function pressed(p) {
  if (!p || p.id === Room.lastPress) return;
  Room.lastPress = p.id;
  if (p.kick) return void removePhone(p.kick);
  if (p.n === Room.seq) document.querySelectorAll("#screen .act button")[p.i]?.click();
}
let ctlTimer = 0;
new MutationObserver(() => { clearTimeout(ctlTimer); ctlTimer = setTimeout(publishControls, 60); }).observe($("#screen"), { childList: true, subtree: true });

/* ---------- the people button: remove someone, or hand the host buttons to a phone ---------- */
function paintPeople() {
  const box = $("#people .list");
  if (box) box.innerHTML = Object.entries(Room.players).map(([uid, p]) => `<p><b>${Object.values(p?.seats || {}).map(s => esc(s.name)).join(" و")}${p.on === false ? " (فصل)" : ""}</b>
    <button data-host="${uid}">${Room.host === uid ? "المضيف ✓" : "اختاره مضيف"}</button><button data-kick="${uid}">إخراج</button></p>`).join("") || "<p>ما دخل أحد للحين</p>";
  box?.querySelectorAll("[data-host]").forEach(b => b.onclick = () => Net.set(Room.path("meta/host"), Room.host === b.dataset.host ? "" : b.dataset.host));
  box?.querySelectorAll("[data-kick]").forEach(b => b.onclick = () => removePhone(b.dataset.kick));
  clearTimeout(ctlTimer); ctlTimer = setTimeout(publishControls, 60);
}
function peopleButton(show) {
  $("#peopleBtn")?.remove(); $("#people")?.remove();
  if (!show) return;
  const b = document.createElement("button"); b.id = "peopleBtn"; b.innerHTML = `👥<small>${Room.code}</small>`;
  b.onclick = () => {
    if ($("#people")) return $("#people").remove();
    const m = document.createElement("div"); m.id = "people";
    m.innerHTML = `<div><h2>اللاعبين · ${Room.code}</h2><div class="list"></div><button class="close">رجوع</button></div>`;
    m.querySelector(".close").onclick = () => m.remove();
    $("#stage").appendChild(m); paintPeople();
  };
  $("#stage").appendChild(b);
}

const qr = text => { const q = qrcode(0, "M"); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 8, margin: 2, scalable: true }); };

/** publish the names still to answer; «ننتظر سعد ودانة» on the phones that finished */
let waitingShown = "";
function showWaiting(names) {
  const text = names.length > 3 ? qty(names.length, ["لاعب واحد", "لاعبين", "لاعبين", "لاعب"]) : names.join(" و");
  if (!Room.code || text === waitingShown) return;
  waitingShown = text;
  Net.set(Room.path("screen/wait"), text || null).catch(() => {});
}

/* ---------- مين الأطرش: how to play, one idea per screen ---------- */
const phonePic = (text, cls = "") => `<div class="phone ${cls}"><i></i><p>${text}</p></div>`;
const ATRASH_SLIDES = [
  () => `<h2>وش الهدف؟</h2><h1>اكشفوا اللاعب اللي وصله سؤال غير.</h1><div class="phones">${phonePic("كم ساعة تنام؟")}${phonePic("كم ساعة تنام؟")}${phonePic("كم ساعة تقعد على الجوال؟", "odd")}${phonePic("كم ساعة تنام؟")}</div>`,
  () => `<h2>كيف نلعب؟</h2><ol class="big"><li>📱 سؤالك على جوالك، وهو سر.</li><li>⌨️ لك ٢٠ ثانية تكتب جواب قصير.</li><li>📺 التلفزيون يعرض الأجوبة وسؤال الأغلبية.</li><li>🗣️ تناقشوا ٩٠ ثانية: جواب مين ما يركب؟</li><li>🗳️ كل لاعب يصوّت بالسر من جواله.</li><li>🥁 ينكشف الأطرش.</li></ol>`,
  () => `<h2>وش أسوي أنا؟</h2><div class="roles"><div><b>🙂 كل اللاعبين</b><p>سؤالك سر لين يطلع على التلفزيون. لا أحد يقوله، ولا يسأل عن سؤال غيره.</p></div><div><b>🤔 الأطرش</b><p>سؤال التلفزيون غير سؤالك؟ أنت الأطرش. جوابك يبان لسؤالهم، وصوتك على غيرك.</p></div><div><b>🎤 المضيف</b><p>يمشّي الشاشات ويفتح التصويت. ويلعب معكم.</p></div></div>`,
  () => `<h2>كيف أكسب نقاط؟</h2><div class="roles two"><div><b>🎯 صوتك على الأطرش</b><em>+٢٠٠</em></div><div><b>🕵️ أطرش ونجا</b><em>+٣٠٠</em></div></div><p>مثال: ٧ لاعبين، وسعد الأطرش. صوّت عليه لاعبين من ٦. لكل واحد منهم ٢٠٠ نقطة. وسعد نجا وله ٣٠٠ نقطة.</p>`,
  () => `<h2>انتبه</h2><h1>لا أحد يقول سؤاله أو يسأل عن سؤال غيره.</h1><ol class="big"><li>⏳ خلص وقتك؟ تفوتك هالمرة بس.</li><li>➖ ما فيه خصم نقاط.</li><li>🙅 اسمك ما يطلع لك في التصويت.</li><li>🛟 ينجو الأطرش لو صوّت عليه أقل من النص.</li><li>🏁 آخر الجولات، أكثر نقاط يفوز.</li></ol>`,
  () => `<h2>مثال: جولة كاملة</h2><p>سؤال الأغلبية: «كم فنجال قهوة تشرب في اليوم؟» · سؤال سعد: «كم مرة تفتح جوالك في الساعة؟»</p><div class="answers ex"><div><span>نوف</span><b>٣</b></div><div><span>فهد</span><b>٢</b></div><div class="odd"><span>سعد</span><b>٤٠!</b></div><div><span>دانة</span><b>١</b></div></div><p>المجلس كله: «أربعين فنجال يا سعد؟!» · الثلاثة صوّتوا على سعد: لكل واحد ٢٠٠ نقطة. لو ما صوّت عليه إلا نوف، ينجو سعد: ٢٠٠ لنوف و٣٠٠ له.</p>`,
];
async function instructions() {
  for (let i = 0; i < ATRASH_SLIDES.length; i++) {
    view(`${ATRASH_SLIDES[i]()}<p class="dots">${ATRASH_SLIDES.map((_, k) => `<i class="${k === i ? "on" : ""}"></i>`).join("")}</p>`, "slide");
    tell("اسمعوا الشرح من التلفزيون 👀");
    const c = await ask([["التالي", 1], ...(i ? [["السابق", -1, "ghost"]] : []), ["تخطّوا الشرح", "skip", "ghost"]]);
    if (c === "skip") break;
    if (c === -1) i -= 2;
  }
}

/* ---------- مين الأطرش: the same rules whether the questions go to phones or to the screen ---------- */
async function atrashRound(n, total, practice) {
  const people = live(), [pair] = draw("atrash", CONTENT.atrash), flip = rnd(2), main = pair[flip], odd = pair[1 - flip], deaf = pickOne(people);
  const label = practice ? "جولة تجربة" : `الجولة ${AR(n)} من ${AR(total)}`;
  scene(`<p class="kicker">${label}</p><h1>كل لاعب ياخذ سؤاله بالسر</h1><p>واحد منكم سؤاله غير… وهو ما يدري</p>`); await go("يلا");
  await Secret.show(people.map(p => ({ to: [p], q: "سؤالك", word: p === deaf ? odd : main })));
  const typed = people.every(p => Secret.seat(p));          // typed on phones; otherwise said out loud
  let answers = {};
  if (typed) answers = await Secret.collect(people, p => ({ type: "text", q: p === deaf ? odd : main }), `<p class="kicker">${label}</p><h1>جاوبوا من جوالاتكم</h1><p>بالسر، ولا أحد يقول سؤاله.</p>`, 20);
  else { scene(`<h1>قولوا أجوبتكم بالترتيب</h1>${chipsRow(people.map(p => p.name))}<p>الجواب بس، بدون السؤال!</p>`); await go("خلصنا الأجوبة"); }
  await Secret.clear();
  const size = people.length > 12 ? "many" : people.length > 6 ? "mid" : "";
  scene(`<p class="kicker">سؤال الأغلبية: «${main}»</p>${typed ? `<div class="answers ${size}">${people.map((p, i) => `<div style="--d:${i * .12}s"><span>${esc(p.name)}</span><b>${esc(answers[p.id] ?? "…")}</b></div>`).join("")}</div>` : ""}<h2>جواب مين ما يركب؟ تناقشوا!</h2>`, "waitscreen");
  Sound.sting("atrash"); tell("تناقشوا بصوت عالي 🗣️ جواب مين ما يركب؟");
  await timed(S.mode === "mm" ? 60 : 90, [["افتحوا التصويت", 1]]);
  let votes = {};                                           // voter id -> id they accused
  if (people.every(p => Secret.seat(p))) {
    votes = await Secret.collect(people, p => ({ type: "pick", q: "مين الأطرش؟", options: people.filter(x => x !== p).map(x => ({ id: String(x.id), name: x.name })) }), `<p class="kicker">${label}</p><h1>صوّتوا من جوالاتكم</h1><p>سؤال الأغلبية: «${main}»</p>`, 20);
    scene(`<h1>والأطرش…</h1>`, "dim"); await drum(2200);
  } else {
    await chant("أشّروا على المتهم");
    scene(`<h1>والأطرش…</h1>`, "dim"); await drum(2200);
    scene(`${stamp(esc(deaf.name), "gold")}<p>سؤاله كان: «${odd}»</p>`); await go("مين أشّر عليه؟");
    scene(`<h2>اختاروا اللي أشّروا على ${esc(deaf.name)}</h2>`);
    for (const p of await pickPlayers(people.filter(x => x !== deaf), "مين أشّر عليه؟")) votes[p.id] = String(deaf.id);
  }
  const rest = people.filter(p => p !== deaf), caught = rest.filter(p => votes[p.id] === String(deaf.id));
  const escaped = rest.length > 0 && caught.length * 2 < rest.length;
  scene(`${stamp(esc(deaf.name), "gold")}<p>سؤاله كان: «${odd}»</p><h2>${escaped ? "الأطرش نجا!" : "انكشف الأطرش!"}</h2><p>${caught.length ? `كشفوه: ${caught.map(p => esc(p.name)).join("، ")}` : "ما أحد كشفه!"}</p>`, "waitscreen");
  Sound.yes(); confetti(escaped ? 40 : 90); await go("شوفوا النقاط");
  const pts = Object.fromEntries(caught.map(p => [p.id, 200])); if (escaped) pts[deaf.id] = 300;
  if (!practice) soloAward(pts, "مين الأطرش");
  scene(`<h1>${practice ? "هذي تجربة، وما انحسبت" : "النقاط"}</h1><div class="results people">${people.filter(p => pts[p.id]).map(p => who(p, "happy", `<i>+${AR(pts[p.id])}</i>`)).join("") || "<p>ما أحد أخذ نقاط</p>"}</div>`, "peoplescreen"); await go(practice ? "ابدأوا الجد" : "كمّلوا");
}
const atrashHow = { who: "كل اللاعبين. وواحد منهم سؤاله غير، وهو ما يدري.", goal: "اكشفوا اللاعب اللي وصله سؤال غير.", steps: ["كل لاعب ياخذ سؤاله بالسر.", "كل لاعب يعطي جواب قصير، بدون السؤال.", "ينكشف سؤال الأغلبية. تناقشوا، وصوّتوا."],
  score: "صوتك على الأطرش؟ ٢٠٠ نقطة. صوّت عليه أقل من النص؟ له ٣٠٠.", end: "جولتين أو ٣.", special: "لا أحد يقول سؤاله قبل ينكشف.",
  example: ["الأغلبية: «كم فنجال قهوة تشرب؟»", "الأطرش: «كم مرة تفتح جوالك؟»", "الأجوبة: ٢ … ٣ … «خمسين!»", "الكل صوّت عليه."] };
async function atrashRun() {
  const total = S.mode !== "mm" ? 3 : live().length > 10 && !Secret.phones ? 1 : 2;     // a big group with eyes shut takes long
  for (let n = 1; n <= total; n++) await atrashRound(n, total);
}
game({ id: "atrash", name: "مين الأطرش؟", color: "#b79bff", tag: "لاعب واحد سؤاله غير", how: atrashHow, minPlayers: 3, run: atrashRun });
GAMES.atrash.solo = { type: "solo", how: atrashHow, run: atrashRun };
