/* The player's phone: join, then always show what to do right now. Everything is read back from the room, so a
   locked or refreshed phone lands on the same step. */
"use strict";
const $ = s => document.querySelector(s);
const AR = n => String(n);                                        // one kind of number everywhere: 1 2 3
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const keep = { get: k => { try { return localStorage.getItem("alameen.phone." + k) || ""; } catch { return ""; } }, set: (k, v) => { try { localStorage.setItem("alameen.phone." + k, v); } catch {} } };
const Q = new URLSearchParams(location.search);
let code = (Q.get("r") || keep.get("code" + (Q.get("u") || "")) || "").toUpperCase();
let me = null, meta = null, screen_ = {}, inbox = {}, outbox = {}, ctl = null, kicked = false, offs = [], hostOffs = [], shownFor = "", revealed = "", tab = "game", lastTask = "", answered = "", drawn = "", until = 0, online = true;
const path = p => `rooms/${code}${p ? "/" + p : ""}`;

const RULES = `<h2>مين الأطرش؟</h2><p><b>وش الهدف؟</b> اكشفوا اللاعب اللي وصله سؤال غير.</p>
<ol><li>سؤالك على جوالك، وهو سر.</li><li>لك 20 ثانية تكتب جواب قصير.</li><li>التلفزيون يعرض الأجوبة وسؤال الأغلبية.</li><li>تناقشوا: جواب مين ما يركب؟</li><li>التصويت من جوالك. اسمك ما يطلع لك.</li></ol>
<p><b>سؤال التلفزيون غير سؤالك؟ أنت الأطرش.</b> مهمتك: جوابك يبان لسؤالهم. وصوتك على غيرك.</p>
<p><b>كيف أكسب نقاط؟</b> صوتك على الأطرش؟ لك 200 نقطة. ينجو الأطرش لو صوّت عليه أقل من النص. الأطرش اللي ينجو له 300 نقطة. ما فيه خصم.</p>`;

const BOARD_RULES = `<h2>لوحة المملكة</h2><p><b>وش الهدف؟</b> أكثر دلال يفوز. تعادلتوا؟ أكثر نقاط يفوز.</p>
<ol><li>كل جولة لعبة كاملة. الأول 6 خطوات، الثاني 4، الثالث 3، والباقين خطوتين.</li><li>اختيار سري: خطوتين زيادة، أو 120 نقطة، أو كمين، أو خطوة.</li><li>وصلت الدلّة أو عدّيتها؟ لك تشتريها. أكثر من لاعب؟ مزاد بالسر.</li><li>من الجولة 3: تشتري المكان. كل ما وقف عنده غيرك، لك 60 نقطة.</li><li>السهرة الكاملة بعد المفاجأة: فيه مترو وأغراض.</li></ol>`;
function show(html) { if (html !== drawn) { drawn = html; $("#main").innerHTML = html; return true; } return false; }

/* ---------- joining ---------- */
function joinForm(err = "") {
  const picks = [{ name: keep.get("name"), hero: +keep.get("hero") || 0 }];
  let people = 1, taken = new Set();
  const look = async c => {                                       // which characters are already gone in this room
    const m = /^[A-Z]{4}$/.test(c) && await Net.get(`rooms/${c}/meta`).catch(() => null);
    const next = new Set(Object.entries(m?.heroes || {}).filter(([sid]) => !sid.startsWith(Net.uid + "_")).map(([, h]) => h));
    if (next.size >= 16 || (next.size === taken.size && [...next].every(h => taken.has(h)))) return;
    taken = next;
    picks.forEach((p, i) => { if (taken.has(p.hero)) p.hero = [...Array(16).keys()].find(k => !taken.has(k) && k !== picks[1 - i]?.hero) ?? p.hero; });
    if ($("#join")) paint();
  };
  const paint = () => {
    drawn = ""; const values = [...document.querySelectorAll("[data-name]")].map(x => x.value), typed = $("#code")?.value;
    show(`<h1>دخول اللعبة</h1>${Q.get("r") ? "" : `<input id="code" class="code" maxlength="4" placeholder="رمز الغرفة" autocomplete="off" autocapitalize="characters" value="${esc(typed ?? code)}">`}
      ${Array.from({ length: people }, (_, i) => `<input data-name="${i}" maxlength="14" placeholder="${i ? "اسم اللاعب الثاني" : "اسمك"}" value="${esc(values[i] ?? picks[i].name ?? "")}">
        <div class="heroes">${[...Array(16).keys()].map(k => `<button data-hero="${i}.${k}" class="${picks[i].hero === k ? "on" : ""}" ${taken.has(k) ? "disabled" : ""} aria-label="${HEROES[k % 8].name}${k > 7 ? " بنظارة" : ""}">${hero(k, "happy")}</button>`).join("")}</div>`).join("")}
      <p class="err">${err}</p><button class="btn" id="join">دخول</button>
      <button class="btn ghost" id="two">${people === 1 ? "لاعبين على جوال واحد" : "أنا لحالي"}</button>`);
    document.querySelectorAll("[data-hero]").forEach(b => b.onclick = () => { const [i, k] = b.dataset.hero.split(".").map(Number); picks[i].hero = k; paint(); });
    $("#two").onclick = () => { people = 3 - people; picks[1] ||= { name: "", hero: 1 }; paint(); };
    $("#join").onclick = join;
    if ($("#code")) $("#code").oninput = e => look(e.target.value.trim().toUpperCase());
  };
  const join = async () => {
    const names = [...document.querySelectorAll("[data-name]")].map(x => x.value.trim());
    code = ($("#code")?.value || code).trim().toUpperCase();
    const fail = m => { err = m; paint(); };
    if (!/^[A-Z]{4}$/.test(code)) return fail("الرمز 4 حروف على التلفزيون");
    if (names.some(n => !n)) return fail("ناقص اسم");
    const m = await Net.get(path("meta")).catch(() => null);
    if (!m) return fail("ما فيه غرفة بهالرمز");
    meta = m;
    const seats = Object.fromEntries(names.map((name, i) => [i, { name, hero: picks[i].hero }]));
    try { await Net.set(path(`players/${Net.uid}`), { seats, on: true, joined: Net.stamp() }); } catch { return fail("ما قدرنا ندخّلك الغرفة"); }
    keep.set("name", names[0]); keep.set("hero", picks[0].hero);
    me = { seats }; enter();
  };
  paint(); look(code);
}

/* ---------- inside a room ---------- */
function enter() {
  keep.set("code" + (Q.get("u") || ""), code);
  offs.forEach(f => f()); kicked = false;
  offs = [
    Net.on(path("meta"), v => { meta = v; sameVersion(); hostWatch(); paint(); }),
    Net.on(path("screen"), v => { screen_ = v || {}; paint(); }),
    Net.on(path(`inbox/${Net.uid}`), v => { inbox = v || {}; paint(); }),
    Net.on(path(`outbox/${Net.uid}`), v => { outbox = v || {}; paint(); }),
    Net.on(path(`players/${Net.uid}`), v => { if (v?.seats) { me = v; paint(); } }),
    Net.on(path(`kicked/${Net.uid}`), v => { if (v) { kicked = true; paint(); } }),
  ];
  Net.onLine(on => {
    online = on; banner();
    if (on && !kicked) { Net.set(path(`players/${Net.uid}/on`), true).catch(() => {}); Net.onDrop(path(`players/${Net.uid}/on`), false); }
  });
}
/** the TV and the phones must run the same build: reload once, past the saved copy, if they differ */
function sameVersion() {
  if (!meta?.v || meta.v === window.BUILD || Q.get("v") === meta.v) return;
  const u = new URL(location.href); u.searchParams.set("v", meta.v); u.searchParams.set("r", code); location.replace(u);
}

function header() {
  const names = Object.values(me?.seats || {});
  const mine = Object.keys(me?.seats || {})[0];
  $("#head").innerHTML = names.length ? `${hero(meta?.heroes?.[`${Net.uid}_${mine}`] ?? names[0].hero, "happy")}<b>${names.map(s => esc(s.name)).join(" و")}</b><span dir="ltr">${code}</span><button id="cards">🃏 دليل البطاقات</button><button id="help" aria-label="الشرح">؟</button>` : "";
  const h = $("#help"); if (h) h.onclick = () => sheet(screen_.game === "mm" ? BOARD_RULES : RULES);
  const c = $("#cards"); if (c) c.onclick = () => sheet(`<h2>دليل البطاقات</h2>${Cards.groups(!!meta?.short).map(g => `<h2 style="color:${g.color}">${g.title}</h2>${g.later ? "<p>تطلع بعد نص السهرة</p>" : ""}${g.note ? `<p>${g.note}</p>` : ""}${g.cards.map(x => Cards.face(x)).join("")}`).join("")}`);
}
function sheet(html) {
  $("#rules").innerHTML = `<button class="btn" id="close">رجوع للعبة</button>${html}<button class="btn ghost" id="close2">رجوع للعبة</button>`;
  $("#rules").hidden = false; $("#rules").scrollTop = 0;
  $("#close").onclick = $("#close2").onclick = () => $("#rules").hidden = true;
}

function banner() {
  const text = !online ? "انقطع النت… نرجّعك الحين" : meta?.tvOn === false ? "التلفزيون فصل. مكانك محفوظ." : "";
  $("#banner").hidden = !text; $("#banner").textContent = text;
}

/** what this phone should be doing now */
function paint() {
  if (kicked) { $("#host").hidden = $("#tabs").hidden = true; return void show(`<h1>المضيف طلّعك من الغرفة</h1>`); }
  if (!me) return;
  header();
  banner();
  const ids = Object.keys(me.seats), waiting = meta ? ids.filter(i => inbox[i] && outbox[i]?.step !== inbox[i].step) : [];
  // the host phone has two separate screens: the host's buttons, and this player's own game
  const hosting = !!hostOffs.length;
  const now = waiting.map(i => i + inbox[i].step).join();
  if (now !== lastTask) { lastTask = now; tab = now ? "game" : "host"; }
  $("#tabs").hidden = !hosting;
  if (hosting) {
    $("#tabs").innerHTML = `<button data-tab="game" class="${tab === "game" ? "on" : ""}">لعبتي${waiting.length ? " •" : ""}</button><button data-tab="host" class="${tab === "host" ? "on" : ""}">🎤 المضيف</button>`;
    document.querySelectorAll("[data-tab]").forEach(x => x.onclick = () => { tab = x.dataset.tab; revealed = ""; paint(); paintHost(); });
  }
  $("#main").hidden = hosting && tab === "host";
  paintHost();
  if (!meta) return void show(`<h1>الغرفة تسكّرت</h1>`);
  // asked to be the host: answer that first, the game waits under it
  const [offerUid, nonce] = (meta.offer || "").split("|");
  if (offerUid === Net.uid && meta.host !== Net.uid && answered !== nonce) {
    if (show(`<div class="big">🎤</div><h1>أنت المضيف؟</h1><p>المضيف يمشّي السهرة من جواله، ويلعب عادي.</p><button class="btn" id="yes">إيه، أنا المضيف</button><button class="btn ghost" id="no">لا، واحد غيري</button>`)) {
      const reply = v => { answered = nonce; Net.set(path(`outbox/${Net.uid}/${ids.includes("1") ? 0 : 1}`), { step: "host:" + nonce, v }).catch(() => {}); paint(); };
      $("#yes").onclick = () => reply("yes"); $("#no").onclick = () => reply("no");
    }
    return;
  }
  if (!waiting.length) {
    const sent = ids.some(i => inbox[i]);
    return void show(`${screen_.round ? `<h2>${screen_.round}</h2>` : ""}<div class="big">${sent ? "✅" : "📺"}</div><h1>${sent ? "وصل جوابك ✓" : esc(screen_.now || "عيونك على التلفزيون")}</h1>${screen_.wait ? `<p>ننتظر ${esc(screen_.wait)}.</p>` : sent ? "<p>عيونك على التلفزيون</p>" : ""}`);
  }
  // a button to be first: everyone on this phone sees theirs at once, with nothing to open
  const buzzers = waiting.filter(i => inbox[i].type === "buzz");
  if (buzzers.length) {
    if (show(`<h2>${esc(inbox[buzzers[0]].q)}</h2>${buzzers.map(i => `<button class="lamp buzz" data-b="${i}">${esc(inbox[i].label)}${ids.length > 1 ? `<small>${esc(me.seats[i].name)}</small>` : ""}</button>`).join("")}<p class="err"></p>`))
      document.querySelectorAll("[data-b]").forEach(b => b.onpointerdown = () => {
        const i = b.dataset.b, t = inbox[i]; if (!t) return;
        b.onpointerdown = null; b.disabled = true;
        Net.set(path(`outbox/${Net.uid}/${i}`), { step: t.step, v: String(Math.max(0, Math.round(Net.now() - t.since))) }).catch(() => { $(".err").textContent = "ما وصل"; });
      });
    return;
  }
  const seat = waiting[0], task = inbox[seat], who = esc(me.seats[seat].name), key = seat + task.step;
  // on a shared phone, nothing private appears until the right person says they are holding it
  if (ids.length > 1 && shownFor !== key) {
    if (show(`<h2>الدور على</h2><h1>${who}</h1><p>الجوال معك؟ تأكد ما أحد يشوف</p><button class="btn" id="mine">أنا ${who}</button>`)) $("#mine").onclick = () => { shownFor = revealed = key; paint(); };
    return;
  }
  // a secret never appears by itself
  if ((task.type === "secret" || task.type === "text" || task.type === "draw") && revealed !== key) {
    if (show(`<div class="big">🙈</div><h1>عندك سر</h1><p>تأكد ما أحد يشوف</p><button class="btn" id="peek">ورّني</button>`)) $("#peek").onclick = () => { revealed = key; paint(); };
    return;
  }
  const send = v => Net.set(path(`outbox/${Net.uid}/${seat}`), { step: task.step, v }).catch(() => { $(".err").textContent = "ما وصل. مرة ثانية"; });
  const clock = `<div class="time"></div>`;
  until = task.until;
  if (task.type === "text") {
    if (show(`${clock}<h2>سؤالك سر</h2><div class="q">${esc(task.q)}</div><input id="ans" maxlength="28" placeholder="جوابك" autocomplete="off" enterkeyhint="send"><p class="err"></p><button class="btn" id="send">أرسل جوابي</button>`)) {
      const go = () => { const v = $("#ans").value.trim(); v ? send(v) : $(".err").textContent = "الجواب فاضي"; };
      $("#send").onclick = go; $("#ans").onkeydown = e => { if (e.key === "Enter") go(); };
    }
  } else if (task.type === "number") {
    if (show(`${clock}<h2>رقمك سر</h2><div class="q">${esc(task.q)}</div><input id="num" inputmode="numeric" maxlength="7" placeholder="اكتب رقم" autocomplete="off" enterkeyhint="send"><p class="err"></p><button class="btn" id="send">أرسل</button>`)) {
      const go = () => { const v = $("#num").value.replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\D/g, ""); v ? send(v) : $(".err").textContent = "اكتب رقم"; };
      $("#send").onclick = go; $("#num").onkeydown = e => { if (e.key === "Enter") go(); };
    }
  } else if (task.type === "draw") {
    if (show(`<h2>ارسم: ${esc(task.word)}</h2><canvas id="sketch" width="760" height="570"></canvas><div class="pens">${PEN_COLORS.map((c, i) => `<button data-pen="${i}" class="${i ? "" : "on"}" style="background:${c}">${i === 5 ? "ممحاة" : ""}</button>`).join("")}<button data-wipe>امسح الكل</button></div><p class="err">بدون حروف ولا أرقام</p>`)) sketch(task);
    return;
  } else if (task.type === "menu") {
    if (show(`${clock}<h1>${esc(task.q)}</h1><p class="sub">${esc(task.sub)}</p>${task.options.map(o => `<button class="btn opt" data-v="${esc(o.id)}">${cardOf(o.id)}<b>${esc(o.name)}</b><span>${AR(esc(o.note))}</span><em>${esc(o.tag)}</em></button>`).join("")}<p class="err"></p>`))
      document.querySelectorAll("[data-v]").forEach(b => b.onclick = () => send(b.dataset.v));
  } else if (task.type === "quiz") {
    if (show(`${clock}<h2>أسرع جواب صح يمشي أكثر</h2><div class="q">${esc(task.q)}</div>${task.options.map((o, i) => `<button class="btn" data-v="${i}">${esc(o)}</button>`).join("")}<p class="err"></p>`))
      document.querySelectorAll("[data-v]").forEach(b => b.onclick = () => send(`${b.dataset.v}:${Math.max(0, Math.round(Net.now() - (task.until - task.secs * 1000)))}`));
  } else if (task.type === "bid") {
    if (show(`${clock}<h1>${esc(task.q)}</h1><p class="sub">عندك ${AR(task.max)} نقطة${task.min ? ` · أقل مبلغ ${AR(task.min)} نقطة` : ""}</p><div class="bid"><button data-d="-50">−</button><b id="amt"></b><button data-d="50">+</button></div><button class="btn" id="send">هذا مزادي</button><button class="btn ghost" id="pass">ما أبيها</button><p class="err"></p>`)) {
      let v = Math.min(task.min || 0, task.max);
      const paintAmt = () => $("#amt").textContent = AR(v);
      document.querySelectorAll("[data-d]").forEach(b => b.onclick = () => { v = Math.max(task.min || 0, Math.min(task.max, v + +b.dataset.d)); paintAmt(); });
      $("#send").onclick = () => send(String(v)); $("#pass").onclick = () => send("0"); paintAmt();
    }
  } else if (task.type === "race") {
    if (show(`<h2>${esc(task.q)}</h2><button class="lamp" id="lamp">لسه…</button><p class="err"></p>`)) {
      const lamp = $("#lamp"), light = setInterval(() => { if (!lamp.isConnected) return clearInterval(light); if (Net.now() >= task.at) { lamp.classList.add("green"); lamp.textContent = "اضغط!"; clearInterval(light); } }, 16);
      lamp.onpointerdown = () => { const ms = Math.round(Net.now() - task.at); lamp.onpointerdown = null; send(ms < 0 ? "F" : String(ms)); };
    }
    return;
  } else if (task.type === "secret") {
    if (show(`<h2>${esc(task.q)}</h2><div class="q">${esc(task.word)}</div><p>لا أحد يشوف جوالك</p><button class="btn ghost" id="hide">أخفِه</button>`)) $("#hide").onclick = () => { revealed = ""; paint(); };
    return;
  } else if (show(`${clock}<h2>${esc(task.q)}</h2>${(task.options || []).map(o => `<button class="btn" data-v="${esc(o.id)}">${esc(o.name)}</button>`).join("")}<p class="err"></p>`)) {
    document.querySelectorAll("[data-v]").forEach(b => b.onclick = () => send(b.dataset.v));
  }
  tick();
}
const PEN_COLORS = ["#120c1c", "#e8344e", "#1f7ae0", "#19a35a", "#ffb000", "#fffdf6"];
/** draw here, and send the strokes in small batches so the TV follows the finger */
function sketch(task) {
  const cv = $("#sketch"), c = cv.getContext("2d"), base = path(`players/${Net.uid}/draw`);
  let pen = 0, down = false, batch = [], last = null, n = 0;
  const push = o => Net.set(`${base}/k${String(Date.now()).slice(-9)}${String(n++ % 1000).padStart(3, "0")}`, { s: task.step, ...o }).catch(() => { $(".err") && ($(".err").textContent = "ما وصل. شيّك على النت"); });
  const blank = () => { c.fillStyle = "#fffdf6"; c.fillRect(0, 0, cv.width, cv.height); };
  const flush = () => { if (batch.length) { push({ c: pen, p: batch.join(" ") }); batch = []; } };
  const at = e => { const r = cv.getBoundingClientRect(), f = v => Math.round(Math.max(0, Math.min(999, v * 1000))); return [f((e.clientX - r.left) / r.width), f((e.clientY - r.top) / r.height)]; };
  const line = (a, b) => { c.strokeStyle = PEN_COLORS[pen]; c.lineWidth = pen === 5 ? 46 : 10; c.beginPath(); c.moveTo(a[0] * .76, a[1] * .57); c.lineTo(b[0] * .76 + .01, b[1] * .57); c.stroke(); };
  blank(); c.lineCap = c.lineJoin = "round";
  Net.remove(base).catch(() => {}).then(() => push({ r: 1 }));          // old strokes go first                                                   // "I have the word": the TV starts its clock
  const timer = setInterval(() => { if (!cv.isConnected) return clearInterval(timer); flush(); }, 150);
  cv.onpointerdown = e => { e.preventDefault(); down = true; cv.setPointerCapture?.(e.pointerId); last = at(e); batch = [last.join(",")]; line(last, last); };
  cv.onpointermove = e => { if (!down) return; const p = at(e); if (!batch.length) batch.push(last.join(",")); batch.push(p.join(",")); line(last, p); last = p; };
  cv.onpointerup = cv.onpointercancel = () => { down = false; flush(); };
  document.querySelectorAll("[data-pen]").forEach(b => b.onclick = () => { flush(); pen = +b.dataset.pen; document.querySelectorAll("[data-pen]").forEach(x => x.classList.toggle("on", x === b)); });
  $("[data-wipe]").onclick = () => { batch = []; blank(); push({ x: 1 }); };
}
const cardOf = id => { const c = Cards.find(id.startsWith("trap:") ? "trap" : id.startsWith("item:") ? id.slice(5) : id); return c ? `<i class="mini" style="--c:${c.color}">${Cards.pic(c)}</i>` : ""; };
function tick() { const el = $(".time"); if (el) el.textContent = AR(Math.max(0, Math.ceil((until - Net.now()) / 1000))); }
setInterval(tick, 500);

/* ---------- the host's buttons, only on the phone that is the host ---------- */
let awake = null;
const stayAwake = async () => { try { if (hostOffs.length && document.visibilityState === "visible") awake = await navigator.wakeLock?.request("screen"); } catch {} };   // a sleeping phone drops the room
document.addEventListener("visibilitychange", stayAwake);
function hostWatch() {
  const mine = meta?.host === Net.uid;
  if (mine === !!hostOffs.length) return;
  hostOffs.forEach(f => f()); hostOffs = []; ctl = null; lastTask = null;
  if (mine) { hostOffs = [Net.on(path("ctl"), v => { ctl = v; paintHost(); })]; stayAwake(); }
  else awake?.release?.().catch(() => {});
}
let hostDrawn = "";
function paintHost() {
  const box = $("#host");
  box.hidden = !hostOffs.length || tab !== "host";
  if (box.hidden) return void (hostDrawn = "", box.innerHTML = "");
  const others = (ctl?.people || []).filter(p => p.uid !== Net.uid);
  const html = `<h2>أزرار المضيف</h2>${(ctl?.b || []).map((t, i) => `<button class="btn ${i ? "ghost" : ""}" data-i="${i}">${esc(t)}</button>`).join("") || "<p>ما فيه أزرار الحين</p>"}
    <details><summary>انقل المضيف لجوال ثاني</summary>${others.filter(p => p.on !== false).map(p => `<p>${esc(p.name)}<button data-give="${p.uid}">يصير المضيف</button></p>`).join("") || "<p>ما فيه جوال ثاني</p>"}</details>
    <details><summary>إخراج لاعب</summary>${others.map(p => `<p>${esc(p.name)}<button data-kick="${p.uid}">إخراج</button></p>`).join("")}</details>`;
  if (html + ctl?.n === hostDrawn) return;
  hostDrawn = html + ctl?.n; box.innerHTML = html;
  const press = x => Net.set(path("press"), { id: Math.random().toString(36).slice(2), ...x }).catch(() => {});
  box.querySelectorAll("[data-i]").forEach(b => b.onclick = () => press({ n: ctl.n, i: +b.dataset.i }));
  box.querySelectorAll("[data-give]").forEach(b => b.onclick = () => press({ give: b.dataset.give }));
  box.querySelectorAll("[data-kick]").forEach(b => b.onclick = () => press({ kick: b.dataset.kick }));
}

/* ---------- start ---------- */
(async () => {
  if (!Net.ready()) return show(`<h1>الغرف مو جاهزة</h1>`);
  try { await Net.init(); } catch {
    show(`<h1>ما قدرنا نتصل</h1><p>شيّك على النت.${code ? ` رمز الغرفة: <b dir="ltr">${esc(code)}</b>` : ""}</p><p>العنوان:<br><b dir="ltr">${esc((location.origin + location.pathname).replace(/^https?:\/\//, ""))}</b></p><button class="btn" id="again">جرّب مرة ثانية</button>`);
    $("#again").onclick = () => location.reload();
    return;
  }
  // already in this room? go straight back to where you were
  const mine = code && await Net.get(path(`players/${Net.uid}`)).catch(() => null);
  if (mine?.seats) { me = mine; meta = await Net.get(path("meta")); return enter(); }
  joinForm();
})();
