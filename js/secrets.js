/* One way to hand out secrets, used by every game and the board.
   S.secrets is "phones" or "screen". A person whose phone is missing or disconnected always gets the screen way
   (everyone closes their eyes except them), so mixed groups work. Rules and points never depend on which way. */
"use strict";
const live = () => S.people.filter(p => !p.out);                     // removed players keep their place in the list
const personOf = (k, name) => live().find(p => p.team === k && p.name === name) || { name, team: k, id: -1 };
const names_ = list => list.map(p => esc(p.name)).join(" و");

const Secret = {
  used: new Set(),                                                   // inboxes we have written to
  get phones() { return S?.secrets === "phones" && !!Room.code; },
  seat(p) {
    if (!this.phones || !p?.phone) return null;
    const [uid, seat] = p.phone.split("_"), ph = Room.players[uid];
    return ph?.seats?.[seat] && ph.on !== false ? { uid, seat } : null;
  },
  /** the phone the players screen marked as the host's, for answers only the host may see */
  host() { const ph = this.phones && Room.host && Room.players[Room.host]; return ph && ph.on !== false ? { uid: Room.host, seat: "0" } : null; },
  draw(html, cls = "") { (G ? scene : view)(html, cls); },
  /** send tasks to several seats at the same moment */
  async put(list, secs, step) {
    const until = Net.now() + secs * 1000, boxes = {};
    for (const { at, task } of list) { (boxes[at.uid] ||= {})[at.seat] = { step, until, secs, ...task }; this.used.add(at.uid); }
    await Promise.all(Object.entries(boxes).map(([uid, v]) => Net.set(Room.path(`inbox/${uid}`), v)));
    return boxes;
  },
  async clear() {
    if (!Room.code) return;
    const uids = [...this.used]; this.used.clear();
    await Promise.all(uids.map(uid => Net.remove(Room.path(`inbox/${uid}`)).catch(() => {})));
  },

  /** the screen way: only `who` looks; it hides on a tap or after a few seconds */
  async screen(who, html, draw = (h, c) => this.draw(h, c)) {
    this.local(true);
    draw(`${emblem("closed", "huge")}<h1>الكل يغمّض</h1><h2>إلا <em>${who}</em></h2>`, "dim");
    await go("الكل مغمّض");
    Sound.thud(); draw(`${card(html, "secret")}<p>احفظوها… بتختفي بعد شوي</p>`, "dim");
    await Promise.race([go("حفظتها، أخفوها"), sleep(9000)]);
    draw(`${emblem("eye", "huge")}<h1>فتّحوا!</h1>`, "dim"); Sound.whoosh();
    await sleep(1100);
    this.local(false);
  },
  /** someone is using the TV itself (no phone): its buttons stay while they do */
  local(on) { document.body.classList.toggle("local-turn", on); },

  /** items: [{ to: [person, …], q: "the line above it", word: "the secret (may hold tags)" }] */
  async show(items, draw = (h, c) => this.draw(h, c)) {
    await this.clear();
    const sends = [], byScreen = [];
    for (const it of items) {
      for (const p of it.to) { const at = this.seat(p); if (at) sends.push({ at, task: { type: "secret", q: it.q, word: it.word.replace(/<[^>]+>/g, " ") } }); }
      const rest = it.to.filter(p => !this.seat(p));
      if (rest.length) byScreen.push({ ...it, to: rest });
    }
    const html = it => `<small>${it.q}</small><h1>${it.word}</h1>`;
    if (sends.length) {
      await this.put(sends, 600, "s" + Date.now().toString(36));
      const got = items.flatMap(it => it.to.filter(p => this.seat(p)));
      while (true) {
        draw(`<h1>📱 السر على جوالكم</h1><h2>${got.length > 4 ? "كل لاعب يقرا جواله" : names_(got)}</h2><p>اقروه، ولا أحد يشوف جوال غيره.</p>`, "dim");
        if (await ask([["قريناه", true, "gold"], ["ما وصل؟ اعرضوه على الشاشة", false, "ghost"]])) break;
        draw(`<h2>مين ما وصله؟</h2>`, "dim");
        const id = await ask([...got.map(p => [esc(p.name), p.id, "name"]), ["رجوع", -1, "ghost"]], "names");
        const it = items.find(x => x.to.some(p => p.id === id));
        if (it) await this.screen(esc(it.to.find(p => p.id === id).name), html(it), draw);
      }
    }
    for (const it of byScreen) await this.screen(names_(it.to), html(it), draw);
  },

  /** something only the host may read (an answer key) */
  async peek(title, html) {
    await this.clear();
    const at = this.host();
    if (at) {
      await this.put([{ at, task: { type: "secret", q: title, word: html.replace(/<\/li>/g, " · ").replace(/<[^>]+>/g, " ") } }], 600, "h" + Date.now().toString(36));
      this.draw(`<h1>📱 على جوال المضيف</h1>`, "dim"); await go("قريته");
      return;
    }
    this.local(true);
    this.draw(`${emblem("closed", "huge")}<h1>⚠️ الجواب بيطلع على التلفزيون</h1><h2>الكل يغمّض إلا المضيف</h2>`, "dim"); await go("الكل مغمّض");
    this.draw(`<p>${title}</p>${html}`, "dim"); await go("حفظتها");
    this.local(false);
  },

  /**
   * Ask some people at once; returns { personId: answer }.
   * taskFor(person) -> { type: "pick"|"menu"|"bid"|"text", q, options, min, max, sub }
   * draw: how to put html on the TV. open: not a secret, so without a phone it is asked out loud.
   */
  async collect(people, taskFor, head, secs = 20, { draw = (h, c) => this.draw(h, c), open = false } = {}) {
    await this.clear();
    const result = {}, step = "c" + Date.now().toString(36) + rnd(99);
    const phone = people.filter(p => this.seat(p));
    const sends = phone.map(p => ({ p, at: this.seat(p), task: taskFor(p) }));
    if (sends.length) await this.put(sends, secs, step);
    let byScreen = people.filter(p => !this.seat(p));
    if (byScreen.length) {
      if (open) Object.assign(result, await this.askOpen(byScreen, taskFor, head, draw));
      else for (const p of byScreen) { const v = await this.askScreen(p, taskFor(p), draw); if (v !== undefined) result[p.id] = v; }
    }
    if (sends.length) {
      const answer = s => { const v = Room.outbox[s.at.uid]?.[s.at.seat]; return v?.step === step ? v.v : undefined; };
      draw(`${head}<div class="mm-done" id="who-in"></div>`, "waitscreen");
      const clock = timer(secs);
      let full; const all = new Promise(r => full = r);
      const paint = () => {
        const el = $("#who-in");
        if (!el) return;
        el.innerHTML = sends.map(s => `<i class="${answer(s) !== undefined ? "ok" : ""} ${Room.players[s.at.uid]?.on === false ? "off" : ""}">${esc(s.p.name)}</i>`).join("");
        const waiting = sends.filter(s => answer(s) === undefined && this.seat(s.p));
        showWaiting(waiting.map(s => s.p.name));
        if (!waiting.length) full();
      };
      const before = Room.changed; Room.changed = () => { before?.(); paint(); }; paint();
      await Promise.race([all, clock.done, ask([["كمّلوا بدونهم", 1, "ghost"]])]);
      $("#screen .act")?.remove(); clock.stop(); Room.changed = before; showWaiting([]);
      for (const s of sends) if (answer(s) !== undefined) result[s.p.id] = answer(s);
      const dropped = sends.filter(s => answer(s) === undefined && !this.seat(s.p)).map(s => s.p);   // phone died while we waited
      await this.clear();
      for (const p of dropped) { const v = open ? undefined : await this.askScreen(p, taskFor(p), draw); if (v !== undefined) result[p.id] = v; }
    }
    return result;
  },
  /** one person answers on the TV while everyone else has their eyes shut */
  async askScreen(p, t, draw) {
    this.local(true);
    draw(`${emblem("closed", "huge")}<h1>الكل يغمّض</h1><h2>إلا <em>${esc(p.name)}</em></h2>`, "dim"); await go("الكل مغمّض");
    const head = `<h2>${esc(p.name)}</h2><h1>${t.q}</h1>${t.sub ? `<p>${t.sub}</p>` : ""}`;
    let v;
    if (t.type === "text") {
      draw(`${head}<input id="lie" maxlength="28" autocomplete="off" placeholder="اكتبوا هنا">`, "liescreen");
      const field = $("#lie"); field.focus();
      field.onkeydown = e => { if (e.key === "Enter") $("#screen .act button")?.click(); };
      const ok = await ask([["خلاص ✓", true, "gold"], ["بدون جواب", false, "ghost"]]);
      if (ok && field.value.trim()) v = field.value.trim();
    } else if (t.type === "bid") {
      draw(`${head}<p>عندك ${AR(t.max)} نقطة${t.min ? ` · أقل مبلغ ${AR(t.min)}` : ""}</p>`, "dim");
      const steps = [...new Set([t.min || 0, ...[1.25, 1.5, 2].map(x => Math.round((t.min || 100) * x / 10) * 10), t.max])].filter(x => x <= t.max && x >= (t.min || 0) && x > 0);
      const c = await ask([...steps.map(x => [AR(x), x, "num"]), ["ما أبيها", 0, "ghost"]], "nums");
      v = String(c);
    } else {
      draw(head, "dim");
      v = await ask(t.options.map(o => [o.tag ? `<b>${o.name}</b><small>${o.tag}</small>` : esc(o.name), o.id, "name"]), "names");
    }
    draw(`${emblem("eye", "huge")}<h1>فتّحوا!</h1>`, "dim"); Sound.whoosh(); await sleep(900);
    this.local(false);
    return v;
  },
  /** not a secret: the host reads the hands, one option at a time */
  async askOpen(people, taskFor, head, draw) {
    const t = taskFor(people[0]), out = {};
    let left = [...people];
    for (const o of t.options) {
      if (!left.length) break;
      draw(`${head}<h2>${t.q}</h2>`, "waitscreen");
      const picked = await pickPlayers(left, `مين مع «${esc(o.name)}»؟`);
      for (const p of picked) out[p.id] = o.id;
      left = left.filter(p => !picked.includes(p));
    }
    return out;
  },
};
