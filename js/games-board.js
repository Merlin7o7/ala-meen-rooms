/* Two games added with the board: a shuffle-and-watch luck game, and drawing on the host's screen. */
"use strict";

/* ═════════ ارسمها : one draws on the screen, the team guesses ═════════ */
const DRAWINGS = LINES(`كبسة
دلّة
جمل في المطار
صقر
خيمة
نخلة
برج المملكة
برج الفيصلية
ساهر
زحمة
اختبار
عريس
مكيف خربان
شبّة نار
مندي
فنجال
مبخرة
سبحة
شماغ
العيد
رمضان
سحور
بقالة
سوّاق توصيل
بلوت
بلايستيشن
هلال العيد
سمبوسة
لقيمات
فانوس
الحرارة
غبار
سيل
كشتة
تطعيس
حلاق
نادي رياضي
شاحن
ريموت
نظارة شمسية
قارب
سمكة
طيارة
رائد فضاء
ديناصور
آيسكريم
بيتزا
قطوة
ضب
حفلة تخرج
مقابلة وظيفية
راتب
منبه
نومة العصر
جرس الباب
واي فاي ضعيف
سيلفي
كأس العالم
حارس مرمى
سبايدرمان`);
/** a simple pen on a canvas; works with a finger or a mouse, whatever the stage is scaled to */
function sketchPad() {
  const cv = $("#pad"), c = cv.getContext("2d");
  let pen = "#120c1c", down = false;
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
  const wipeIt = () => { c.fillStyle = "#fffdf6"; c.fillRect(0, 0, cv.width, cv.height); };
  wipeIt(); c.lineCap = c.lineJoin = "round";
  cv.onpointerdown = e => { down = true; cv.setPointerCapture?.(e.pointerId); const [x, y] = at(e); c.strokeStyle = c.fillStyle = pen; c.beginPath(); c.arc(x, y, pen === "#fffdf6" ? 30 : 6, 0, 7); c.fill(); c.beginPath(); c.moveTo(x, y); };
  cv.onpointermove = e => { if (!down) return; const [x, y] = at(e); c.lineWidth = pen === "#fffdf6" ? 60 : 12; c.strokeStyle = pen; c.lineTo(x, y); c.stroke(); };
  cv.onpointerup = cv.onpointercancel = () => down = false;
  document.querySelectorAll("[data-pen]").forEach(b => b.onclick = () => { pen = b.dataset.pen; document.querySelectorAll("[data-pen]").forEach(x => x.classList.toggle("on", x === b)); });
  $("[data-wipe]").onclick = () => { wipeIt(); Sound.whoosh(); };
}
game({ id: "draw", name: "ارسمها", color: "#2fd6b5", tag: "ارسم وفريقك يخمّن",
  how: { who: "كل دور رسّام واحد، وفريقه يخمّن.", goal: "فريقكم يعرف الكلمة من رسمتكم.", steps: ["الرسّام بس يشوف الكلمة.", "يرسم على الشاشة بدون كلام ولا حروف ولا أرقام.", "الفريق يخمّن قبل يخلص الوقت."],
    score: "صح = 200 نقطة. خلال 20 ثانية: 100 زيادة. الخطفة = 100.", end: "كل فريق يرسم مرتين. وإذا الفرق 3 أو 4، مرة.", special: "خلص الوقت؟ فريق ثاني له تخمين واحد يخطفها.",
    example: ["دانة تشوف: «ساهر».", "ترسم سيارة وكاميرا تفلّش.", "الفريق: «حادث! تصوير!… ساهر!»", "جواب سريع: 300 نقطة."] },
  async run() {
    const n = S.teams.length, turns = n === 2 ? 4 : n;
    for (let t = 0; t < turns && fits(t, S.teams.length); t++) {
      const k = (ranking().at(-1) + t) % n, who = nextPlayer(k), [word] = draw("drawing", DRAWINGS);
      const drawer = personOf(k, who);
      let close = async () => {};
      if (Secret.seat(drawer)) close = await Party.sketch(drawer, word, plate(k, "sly"), 60);
      else {
        await Secret.show([{ to: [drawer], q: "ارسمها", word }]);
        scene(`<div class="padhead">${plate(k, "sly")}<h2>الرسم على ${esc(who)}</h2></div><div class="padwrap"><canvas id="pad" width="1500" height="560"></canvas><div class="pens">${["#120c1c", "#e8344e", "#1f7ae0", "#19a35a", "#ffb000", "#fffdf6"].map((c, i) => `<button data-pen="${c}" class="${i ? "" : "on"}" style="background:${c}">${i === 5 ? "مسح" : ""}</button>`).join("")}<button data-wipe>امسح الكل</button></div></div>`, "drawscreen");
        sketchPad();
      }
      const clock = timer(60), pressed = ask([["خمّنوها ✓", "yes", "yes"], ["ما خمّنوها", "no", "no"]]);
      const r = await Promise.race([clock.done.then(() => "time"), pressed]);
      const left = clock.left(); clock.stop(); $("#screen .act")?.remove(); await close();
      if (r === "yes") {
        const pts = left > 40 ? 300 : 200;
        scene(`${stamp("خمّنوها!", "yes")}<div class="answer">${word}</div>${plate(k, "happy", `<i>+${AR(pts)}</i>`)}`); award({ [k]: pts }, "ارسمها"); stat(k, "right");
      } else {
        scene(`${stamp(r === "time" ? "خلص الوقت!" : "راحت!", "no")}<h2>مين يخطفها؟ تخمين واحد</h2>`);
        const thief = await askTeam(others(k), "ما أحد");
        scene(`<p>الكلمة</p><div class="answer">${word}</div>`);
        if (thief >= 0 && await ask([["خطفوها ✓", true, "yes"], ["تخمين غلط ✗", false, "no"]])) { award({ [thief]: 100 }, "ارسمها"); stat(thief, "steals"); scene(`${stamp("خطفة!", "yes")}${plate(thief, "happy", "<i>+100</i>")}`); }
      }
      await go();
    }
  } });
