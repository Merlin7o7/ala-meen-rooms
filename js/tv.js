/* Phone rooms, TV side. The TV owns the room: it writes what every phone sees, collects the answers and keeps the
   scores. A seat is one person; a phone holds one or two seats. */
"use strict";
GAMES.atrash.ready = () => false;                 // without phones it needed closed eyes, so it is phones only now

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
const tell = (now, extra = {}) => Net.set(Room.path("screen"), { now, ...extra });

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
    Net.on(Room.path("players"), v => { Room.players = v || {}; paintPeople(); Room.changed?.(); }),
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

/* ---------- lobby ---------- */
function qr(text) { const q = qrcode(0, "M"); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 8, margin: 2, scalable: true }); }
async function lobby(min = 3, need = "مين الأطرش يبي ٣ لاعبين على الأقل") {
  setStage("home");
  view(`<h1>ادخلوا اللعبة من جوالاتكم</h1><div class="lobby"><div class="qr">${qr(PLAY_URL())}</div><div>
    <p>وجّهوا كاميرا الجوال على المربع.</p><div class="code" dir="ltr">${Room.code}</div><h2 id="count"></h2></div></div><div class="chips" id="chips"></div>
    <p class="small">تبون مضيف؟ اضغطوا 👥 واختاروا جوال.</p>`, "lobbyscreen");
  tell("وصلت ✓ عيونك على التلفزيون");
  const paint = () => {
    const list = seats(), chips = $("#chips");
    if (!chips) return;
    chips.innerHTML = list.map(s => `<div class="pchip ${s.on ? "" : "off"}">${face_(s)}</div>`).join("");
    $("#count").textContent = list.length ? `دخلوا: ${AR(list.length)}` : "ننتظر أول لاعب…";
  };
  Room.changed = paint; paint();
  while (true) {
    const c = await ask([["ابدأوا اللعب", "go"], ["ارجعوا للبداية", "home", "ghost"]]);
    if (c === "home") return false;
    if (seats().length >= min) { Room.changed = null; return true; }
    toast(need);
  }
}

/** publish the names still to answer; «ننتظر سعد ودانة» on the phones that finished */
let waitingShown = "";
function showWaiting(names) {
  const text = names.length > 3 ? qty(names.length, ["لاعب واحد", "لاعبين", "لاعبين", "لاعب"]) : names.join(" و");
  if (text === waitingShown) return;
  waitingShown = text;
  Net.set(Room.path("screen/wait"), text || null).catch(() => {});
}

/* ---------- one phone step: send each seat its task, show who has answered, move on the moment everyone has ---------- */
async function collect(step, people, taskFor, head, secs = 20) {
  const until = Net.now() + secs * 1000, boxes = {};
  for (const s of people) (boxes[s.uid] ||= {})[s.seat] = { step, until, ...taskFor(s) };
  await Promise.all(Object.entries(boxes).map(([uid, v]) => Net.set(Room.path(`inbox/${uid}`), v)));
  const got = () => Object.fromEntries(people.map(s => [s.sid, Room.outbox[s.uid]?.[s.seat]]).filter(([, v]) => v?.step === step).map(([k, v]) => [k, v.v]));
  view(`${head}<div class="chips" id="chips"></div><h2 id="count"></h2>`, "waitscreen");
  const clock = timer(secs);
  let full; const all = new Promise(r => full = r);
  const paint = () => {
    const done = got(), chips = $("#chips");
    if (!chips) return;
    chips.innerHTML = people.map(s => `<div class="pchip ${s.sid in done ? "done" : ""} ${Room.players[s.uid]?.on === false ? "off" : ""}">${face_(s, s.sid in done ? "happy" : "plain")}</div>`).join("");
    $("#count").textContent = `${AR(Object.keys(done).length)} من ${AR(people.length)} جاوبوا`;
    showWaiting(people.filter(s => !(s.sid in done)).map(s => s.name));
    if (people.every(s => s.sid in done || !Room.players[s.uid])) full();
  };
  Room.changed = paint; paint();
  while (true) {
    const r = await Promise.race([all.then(() => "all"), clock.done.then(() => "time"), ask([["زيدوا ١٠ ثواني", "more", "ghost"], ["كمّلوا بدونهم", "skip", "ghost"]])]);
    $("#screen .act")?.remove();
    if (r !== "more") break;
    clock.add(10);
    for (const s of people) boxes[s.uid][s.seat].until += 10000;
    await Promise.all(Object.entries(boxes).map(([uid, v]) => Net.set(Room.path(`inbox/${uid}`), v)));
  }
  clock.stop(); Room.changed = null; showWaiting([]);
  const result = got();
  await Promise.all(Object.keys(boxes).map(uid => Net.remove(Room.path(`inbox/${uid}`))));
  return result;
}

/* ---------- مين الأطرش: how to play, one idea per screen ---------- */
const phonePic = (text, cls = "") => `<div class="phone ${cls}"><i></i><p>${text}</p></div>`;
const ATRASH_SLIDES = [
  () => `<h2>وش الهدف؟</h2><h1>اكشفوا اللاعب اللي وصله سؤال غير.</h1><div class="phones">${phonePic("كم ساعة تنام؟")}${phonePic("كم ساعة تنام؟")}${phonePic("كم ساعة تقعد على الجوال؟", "odd")}${phonePic("كم ساعة تنام؟")}</div>`,
  () => `<h2>كيف نلعب؟</h2><ol class="big"><li>📱 سؤالك على جوالك، وهو سر.</li><li>⌨️ لك ٢٠ ثانية تكتب جواب قصير.</li><li>📺 التلفزيون يعرض الأجوبة وسؤال الأغلبية.</li><li>🗣️ تناقشوا ٩٠ ثانية: جواب مين ما يركب؟</li><li>🗳️ كل لاعب يصوّت بالسر من جواله.</li><li>🥁 ينكشف الأطرش.</li></ol>`,
  () => `<h2>وش أسوي أنا؟</h2><div class="roles"><div><b>🙂 كل اللاعبين</b><p>سؤالك سر لين يطلع على التلفزيون. لا أحد يقوله، ولا يسأل عن سؤال غيره.</p></div><div><b>🤔 الأطرش</b><p>سؤال التلفزيون غير سؤالك؟ أنت الأطرش. جوابك يبان لسؤالهم، وصوتك على غيرك.</p></div><div><b>🎤 المضيف</b><p>يمشّي الشاشات ويفتح التصويت. ويلعب معكم.</p></div></div>`,
  () => `<h2>كيف أكسب نقاط؟</h2><div class="roles two"><div><b>🎯 صوتك على الأطرش</b><em>+٢٠٠</em></div><div><b>🕵️ أطرش ونجا</b><em>+٣٠٠</em></div></div><p>مثال: ٧ لاعبين، وسعد الأطرش. صوّت عليه لاعبين من ٦. لكل واحد منهم ٢٠٠ نقطة. وسعد نجا وله ٣٠٠ نقطة.</p>`,
  () => `<h2>انتبه</h2><h1>لا أحد يقول سؤاله أو يسأل عن سؤال غيره.</h1><ol class="big"><li>⏳ خلص وقتك؟ تفوتك هالمرة بس.</li><li>➖ ما فيه خصم نقاط.</li><li>🙅 اسمك ما يطلع لك في التصويت.</li><li>🛟 ينجو الأطرش لو صوّت عليه أقل من النص.</li><li>🏁 بعد ٣ جولات، أكثر نقاط يفوز.</li></ol>`,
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
  view(`<h1>تبون جولة تجربة؟</h1><p>نقاطها ما تنحسب.</p>`, "slide");
  return await ask([["جرّبوا جولة", true], ["ابدأوا اللعب الحقيقي", false, "ghost"]]);
}

/* ---------- a round ---------- */
async function atrashRound(n, practice) {
  const people = seats();
  if (people.length < 3) return false;
  const [pair] = draw("atrash", CONTENT.atrash), flip = rnd(2), main = pair[flip], odd = pair[1 - flip], deaf = pickOne(people);
  const label = practice ? "جولة تجربة" : `الجولة ${AR(n)} من ٣`, step = s => `${practice ? "p" : "r" + n}-${s}-${Date.now().toString(36)}`;
  setStage("atrash");
  tell("سؤالك وصل على جوالك 📱", { round: label });
  const answers = await collect(step("a"), people, s => ({ type: "text", q: s.sid === deaf.sid ? odd : main }),
    `<p class="kicker">${label}</p><h1>جاوبوا من جوالاتكم</h1><p>بالسر، ولا أحد يقول سؤاله.</p>`);
  if (Object.keys(answers).length < 2) { view(`<h1>ما وصلت أجوبة كفاية</h1><p>نعيد الجولة بسؤال ثاني.</p>`); await go("أعيدوا الجولة"); return atrashRound(n, practice); }
  const size = people.length > 12 ? "many" : people.length > 6 ? "mid" : "";
  view(`<p class="kicker">سؤال الأغلبية: «${main}»</p><div class="answers ${size}">${people.map((s, i) => `<div style="--d:${i * .12}s"><span>${esc(s.name)}</span><b>${esc(answers[s.sid] ?? "…")}</b></div>`).join("")}</div><h2>جواب مين ما يركب؟ تناقشوا!</h2>`, "waitscreen");
  Sound.sting("atrash"); tell("تناقشوا بصوت عالي 🗣️ جواب مين ما يركب؟", { round: label });
  await timed(90, [["افتحوا التصويت", 1]]);
  tell("صوتك سر على جوالك 🗳️", { round: label });
  const votes = await collect(step("v"), people, s => ({ type: "pick", q: "مين الأطرش؟", options: people.filter(x => x.sid !== s.sid).map(x => ({ id: x.sid, name: x.name })) }),
    `<p class="kicker">${label}</p><h1>صوّتوا من جوالاتكم</h1><p>سؤال الأغلبية: «${main}»</p>`);
  tell("عيونك على التلفزيون 👀", { round: label });
  view(`<h1>والأطرش…</h1>`, "dim"); await drum(2200);
  const on = s => Object.values(votes).filter(v => v === s.sid).length;
  const others = Object.entries(votes).filter(([k]) => k !== deaf.sid), caught = others.filter(([, v]) => v === deaf.sid).map(([k]) => k);
  const escaped = others.length > 0 && caught.length * 2 < others.length;
  view(`${stamp(esc(deaf.name), "gold")}<p>سؤاله كان: «${odd}»</p><div class="tally">${[...people].sort((a, b) => on(b) - on(a)).filter(s => on(s) || s.sid === deaf.sid).slice(0, 6).map(s => `<div class="${s.sid === deaf.sid ? "deaf" : ""}"><b>${esc(s.name)}</b><i style="--n:${on(s)}"></i><em>${AR(on(s))}</em></div>`).join("")}</div><h2>${escaped ? "الأطرش نجا!" : "انكشف الأطرش!"}</h2>`, "waitscreen");
  Sound.yes(); confetti(escaped ? 40 : 90);
  await go("شوفوا النقاط");
  const delta = {};
  for (const k of caught) delta[k] = { pts: 200, why: "كشف الأطرش" };
  if (escaped) delta[deaf.sid] = { pts: 300, why: "أطرش ونجا" };
  if (!practice) for (const [k, d] of Object.entries(delta)) Room.data.scores[k] = (Room.data.scores[k] || 0) + d.pts;
  if (!practice) { Room.data.round = n; Room.keep(); }
  await standingsTV(delta, practice);
  return true;
}
async function standingsTV(delta, practice, last) {
  const list = seats().map(s => ({ ...s, score: Room.data.scores[s.sid] || 0, d: delta[s.sid] })).sort((a, b) => b.score - a.score);
  const top = list.filter(s => s.score === list[0]?.score && s.score > 0);
  const head = practice ? "هذي تجربة، وما انحسبت" : !top.length ? "ما أحد أخذ نقاط للحين" : `${last ? "الفايز" : "المتصدر"}: ${top.map(s => esc(s.name)).join(" و")} بـ${AR(top[0].score)} نقطة`;
  view(`<h1>${head}</h1><ol class="ranks ${list.length > 10 ? "two" : ""}">${list.map(s => `<li>${hero(s.hero, top.some(t => t.sid === s.sid) ? "happy" : "plain")}<b>${esc(s.name)}</b><i>${s.d ? `+${AR(s.d.pts)} ${s.d.why}` : ""}</i><span>${AR(s.score)}</span></li>`).join("")}</ol>`, "waitscreen");
  tell(practice ? "خلصت التجربة. الحين الجد 👀" : "شوفوا الترتيب على التلفزيون 🏆");
  if (last) { Sound.fanfare(); confetti(220); return; }
  await go(practice ? "ابدأوا الجد" : "كمّلوا");
}

/* ---------- the whole phone night (step 1: مين الأطرش only) ---------- */
async function phonesNight() {
  const mine = ++token;
  S = null; $("#menuBtn").hidden = true; paintBar(); setStage("home");
  if (!Net.ready()) { view(`<h1>الغرف مو جاهزة</h1><p>ناقص ربط الاتصال. افتحوا ملف SETUP-FIREBASE.</p>`); await go("رجوع"); return home(); }
  try {
    view(`<h1>نجهّز الغرفة…</h1>`);
    await openRoom();
    peopleButton(true);
    if (Room.data.round >= 3) { Room.data.round = 0; Room.data.scores = {}; Room.keep(); }
    if (!await lobby()) return leaveRooms();
    if (!Room.data.round) {
      if (await instructions()) await atrashRound(0, true);
    }
    while (Room.data.round < 3) {
      // late players are picked up here, at the start of each round
      if (!await atrashRound(Room.data.round + 1) && !await lobby()) return leaveRooms();
    }
    await standingsTV({}, false, true);
    const again = await ask([["العبوا ٣ جولات ثانية", true], ["ارجعوا للبداية", false, "ghost"]]);
    Room.data.round = 0; Room.data.scores = {}; Room.keep();
    return again ? phonesNight() : leaveRooms();
  } catch (e) {
    if (e instanceof Quit || mine !== token) return;
    console.error(e); view(`<h1>ما قدرنا نتصل بالنت</h1><p dir="ltr">${esc(e.message)}</p>`);
    await go("رجوع"); leaveRooms();
  }
}
function leaveRooms() { peopleButton(false); Room.changed = null; Room.offs.forEach(f => f()); Room.offs = []; Room.code = ""; home(); }
