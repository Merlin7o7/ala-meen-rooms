/* What the games do with phones while the TV runs: a button that shows who was first, a drawing that travels stroke
   by stroke, and each player's own answer. Every use keeps the screen way: the host's buttons stay, and anyone
   without a phone plays through the TV. */
"use strict";
const PENS = ["#120c1c", "#e8344e", "#1f7ae0", "#19a35a", "#ffb000", "#fffdf6"];

const Party = {
  live_: new Set(),                                                  // what is listening, so a skipped game stops it
  seated: list => list.filter(p => Secret.seat(p)),
  get on() { return Secret.phones && this.seated(live()).length > 0; },
  stop() { for (const off of this.live_) off(); this.live_.clear(); },

  /** put the same task on these players' phones, and call onAnswer(person, value) for each reply as it arrives */
  async open(people, task, secs, onAnswer) {
    await Secret.clear();
    const step = "p" + Date.now().toString(36) + rnd(99), since = Net.now();
    const sends = this.seated(people).map(p => ({ p, at: Secret.seat(p), task: { ...task, since } }));
    if (!sends.length) return { any: false, step, close: async () => {} };
    await Secret.put(sends, secs, step);
    const seen = new Set();
    const timer_ = setInterval(() => {
      for (const s of sends) {
        const v = !seen.has(s.p.id) && Room.outbox[s.at.uid]?.[s.at.seat];
        if (v && v.step === step) { seen.add(s.p.id); onAnswer(s.p, v.v); }
      }
    }, 60);
    const off = () => clearInterval(timer_);
    this.live_.add(off);
    return { any: true, step, sends, close: async () => { off(); this.live_.delete(off); await Secret.clear(); } };
  },

  /** a button on every phone. `first` resolves with whoever pressed first, by their phone's own timing */
  async buzzer(people, label = "بس!", q = "عرفتها؟") {
    let done; const first = new Promise(r => done = r), hits = [];
    const h = await this.open(people, { type: "buzz", label, q }, 90, (p, v) => {
      hits.push([+v || 0, p]);
      if (hits.length === 1) setTimeout(() => done(hits.sort((a, b) => a[0] - b[0])[0][1]), 350);   // a slower network, an earlier press
    });
    return { any: h.any, first, close: h.close };
  },

  /** ask for the host's buttons and the phones' button together; resolves with {buzz: person} or {tap: value} */
  async race(people, buttons, cls, others = []) {
    const b = await this.buzzer(people);
    const r = await Promise.race([b.first.then(p => ({ buzz: p })), ask(buttons, cls).then(v => ({ tap: v })), ...others]);
    $("#screen .act")?.remove();
    await b.close();
    return r;
  },

  /** the drawing of the player holding `uid`, painted onto a canvas as it arrives */
  watch(uid, step, canvas, ready = () => {}) {
    const c = canvas.getContext("2d"), seen = new Set();
    const wipe = () => { c.fillStyle = "#fffdf6"; c.fillRect(0, 0, canvas.width, canvas.height); };
    wipe(); c.lineCap = c.lineJoin = "round";
    const off = Net.on(Room.path(`players/${uid}/draw`), ops => {
      for (const k of Object.keys(ops || {}).sort()) {
        const o = ops[k];
        if (!o || o.s !== step || seen.has(k)) continue;
        seen.add(k); ready();
        if (o.x) { wipe(); continue; }
        if (!o.p) continue;
        const pts = String(o.p).split(" ").map(s => s.split(",").map(Number)).map(([x, y]) => [x * canvas.width / 1000, y * canvas.height / 1000]);
        c.strokeStyle = c.fillStyle = PENS[o.c] || PENS[0];
        c.lineWidth = o.c === 5 ? 46 : 10;
        c.beginPath(); c.moveTo(...pts[0]);
        if (pts.length === 1) { c.arc(...pts[0], c.lineWidth / 2, 0, 7); c.fill(); continue; }
        for (const p of pts.slice(1)) c.lineTo(...p);
        c.stroke();
      }
    });
    this.live_.add(off);
    return () => { off(); this.live_.delete(off); };
  },

  /** the drawer draws on their phone, the TV shows it live. Returns close() */
  async sketch(person, word, head, sec) {
    const at = Secret.seat(person);
    let ready; const started = new Promise(r => ready = r);
    await Net.remove(Room.path(`players/${at.uid}/draw`)).catch(() => {});
    const h = await this.open([person], { type: "draw", q: "ارسمها", word }, sec + 180, () => {});
    scene(`<div class="padhead">${head}<h2>الرسم على ${esc(person.name)}، من جواله</h2></div><div class="padwrap"><canvas id="pad" class="fromphone-pad" width="760" height="570"></canvas></div>`, "drawscreen phonedraw");
    const off = this.watch(at.uid, h.step, $("#pad"), ready);
    // the clock starts when the drawer has the word in front of them
    await Promise.race([started, ask([["ابدأوا الوقت", 1, "ghost"]])]);
    $("#screen .act")?.remove();
    return async () => { off(); await h.close(); await Net.remove(Room.path(`players/${at.uid}/draw`)).catch(() => {}); };
  },

  /** every player's own number: on their phone, or typed by the host for whoever has none */
  async numbers(people, q, sec = 40) {
    const got = await Secret.collect(this.seated(people), () => ({ type: "number", q }), `<h2>${q}</h2><p>كل لاعب يكتب رقمه على جواله</p>`, sec);
    const out = {};
    for (const p of people) {
      const v = Secret.seat(p) ? got[p.id] : await keypad(`<p class="kicker">${q}</p><h1>${esc(p.name)}: كم؟</h1>`);
      if (v !== undefined && v !== "" && Number.isFinite(+v)) out[p.id] = +v;
    }
    return out;
  },
};

/** the instructions change with phones: only the lines that differ */
const PHONE_HOW = {
  mandi: { steps: ["العداد يزيد، ومعه النقاط.", "كل لاعب عنده زر «بس!» على جواله.", "اضغط قبل يحترق القدر. في الفرق: نقاط الفريق متوسط لاعبينه."] },
  roast: { steps: ["لاعبين وموقف واحد.", "15 ثانية تفكير، وبعدها كل لاعب يقول رده.", "الباقين يصوّتون بالسر من جوالاتهم."] },
  draw: { steps: ["الكلمة تطلع على جوال الرسّام.", "يرسم على جواله، والرسمة تطلع على التلفزيون.", "خمّنوا قبل يخلص الوقت."] },
  closest: { steps: ["يطلع سؤال جوابه رقم.", "كل لاعب يكتب رقمه على جواله.", "ينكشف الجواب، والأقرب يكسب."] },
  updown: { steps: ["يطلع شي ورقمه، وبعده شي مخفي رقمه.", "كل لاعب يختار على جواله: فوق، تحت، أو يحفظ رصيده.", "غلط؟ طار رصيدك. في الفرق: نقاط الفريق متوسط لاعبينه."] },
  where: { steps: ["الصورة تبدأ مقرّبة، وتبعد خلال 30 ثانية.", "عرفتها؟ اضغط «بس!» على جوالك.", "التلفزيون يعرض مين ضغط أول. قل جوابك."] },
  emoji: { steps: ["تطلع رموز تدل على فيلم أو أنمي أو أكلة.", "عرفت؟ اضغط «بس!» على جوالك.", "أول واحد ضغط يجاوب. غلط؟ يطلع من السؤال."] },
  proverb: { steps: ["يطلع أول نص من مثل شعبي.", "عرفت؟ اضغط «بس!» على جوالك.", "أول واحد ضغط يجاوب. غلط؟ يطلع من السؤال."] },
  whoami: { steps: ["تطلع تلميحة، وبعدها تلميحة.", "عرفتها؟ اضغط «بس!» على جوالك.", "أول واحد ضغط يجاوب. غلط؟ يطلع من السؤال."] },
  liar: { steps: ["الراوي بس يشوف: يقول الصدق ولا يكذب.", "يحكي السالفة، وبعدها تحققون معه 45 ثانية.", "الكل يصوّت بالسر من جواله: صدق ولا كذب."] },
};
