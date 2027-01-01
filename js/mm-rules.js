/* لوحة المملكة — the rules, with no screen and no phones. The TV (mamlaka.js) and the simulator (tools/sim.js)
   both drive this file, so the balance figures come from the rules people actually play. */
"use strict";
(function (root) {
  const C = {
    START: 300, PRICE: 300, RAISE: 50, CAP: 600, SAVE: 120, FUEL: 60, POINTS: 100, SALARY: 100, LAND: 40,
    SPONSOR: 200, RENT: 60, MAX_OWN: 2, METRO: 100, TRAP: 180, TOLL: 120, LAST_OFF: 150, LEAD_ADD: 200, LEAD_EXTRA: 1.5, FINALE: 2, LAST_PAY: 200, BEHIND_PAY: 80,
  };
  const N = 24, CORNERS = [0, 8, 12, 20];
  const NAMES = ["البداية", "+١٠٠", "حظك", "ملعب أرامكو", "مبارزة", "للجميع", "المكعّب", "+١٠٠", "القدية", "حظك", "البحر الأحمر", "مبارزة",
    "البوليفارد", "للجميع", "كافد", "+١٠٠", "مرايا العلا", "حظك", "برج جدة", "مبارزة", "حلبة جدة", "+١٠٠", "ذا لاين", "للجميع"];
  const TYPE = ["start", "points", "luck", "mark", "duel", "all", "mark", "points", "mark", "luck", "mark", "duel",
    "mark", "all", "mark", "points", "mark", "luck", "mark", "duel", "mark", "points", "mark", "all"];
  const MARKS = TYPE.map((t, i) => t === "mark" ? i : -1).filter(i => i >= 0);
  /* the event each place calls. Lists rotate so a plain tile does not always mean the same game. */
  const EVENT_AT = { 3: ["penalty"], 6: ["snap"], 8: ["coaster"], 10: ["dive"], 12: ["stage"], 14: ["kafd"], 16: ["lie"], 18: ["tower"], 20: ["race"], 22: ["who"] };
  const EVENT_KIND = { duel: ["seller", "penalty"], all: ["hum", "snap", "who", "lie"] };
  /* quiet luck tiles, one list per side of the board: hustle, holiday, show, future */
  const LUCK = {
    bottom: [["عيدية", 150], ["نزل الراتب", 120], ["ساهر", -150], ["زحمة: خطوة أقل الجاية", 0, "jam"]],
    left: [["عيدية", 120], ["صندوق العفش", 0, "item"], ["ضاعت الشنطة", -100], ["صيد لؤلؤ", 120]],
    top: [["تذكرة ذهبية", 220], ["غرامة", -180], ["صوّروك مع المشاهير", 150], ["نسيت المحفظة", -80]],
    right: [["سكوتر: خطوتين قدام", 0, "scooter"], ["قهوة مختصة", 0, "item"], ["زحمة: خطوة أقل الجاية", 0, "jam"], ["استثمار", 130]],
  };
  const side = n => n < 8 ? "bottom" : n < 12 ? "left" : n < 20 ? "top" : "right";
  const ITEMS = { shield: "درع", coffee: "قهوة", magnet: "مغناطيس", wasta: "واسطة" };

  function Game(people, opts = {}, random = Math.random) {
    const rnd = n => Math.floor(random() * n), pick = a => a[rnd(a.length)];
    const rounds = opts.short ? 6 : 15, twist = opts.short ? 3 : 8;
    const teams = !!opts.teams, phones = opts.phones !== false;
    const S = opts.state || {
      round: 0, rounds, twist, teams, phones, short: !!opts.short, dallah: 13, price: C.PRICE, owners: {}, rival: {}, traps: {},
      players: people.map((p, i) => ({ id: p.id ?? i, name: p.name, team: p.team || 0, hero: p.hero ?? i % 16, node: 0, stars: 0, base: 2, jam: false, asked: 0, events: 0 })),
      wallets: {}, seen: {}, lastActor: null, log: [], lastRounds: {}, sales: 0,
    };
    const key = p => S.teams ? "t" + p.team : "p" + p.id;
    for (const p of S.players) S.wallets[key(p)] ||= { money: C.START, dallah: 0, items: [], name: S.teams ? "" : p.name };
    const W = p => S.wallets[key(p)];
    const byId = id => S.players.find(p => String(p.id) === String(id));
    const act2 = () => S.round >= S.twist;
    const extras = () => !S.short && act2() && S.phones;        // metro and items: long nights, after the twist
    const sponsoring = () => S.round >= 2;                       // from round 3
    const rank = () => Object.keys(S.wallets).sort((a, b) => S.wallets[b].dallah - S.wallets[a].dallah || S.wallets[b].money - S.wallets[a].money);
    const isLast = w => { const r = rank(); return r.length > 1 && r.at(-1) === w; };
    const isLead = w => rank()[0] === w && S.round > 0;
    const dist = (a, b) => (b - a + N) % N;
    const cost = (w, base) => Math.round(isLead(w) ? base * C.LEAD_EXTRA : base);
    const price = (p, wasta) => { let v = S.price - (isLast(key(p)) ? C.LAST_OFF : 0) + (isLead(key(p)) && W(p).dallah ? C.LEAD_ADD : 0); return wasta ? Math.round(v / 2) : v; };
    const pay = (w, v) => { const x = S.wallets[w]; v = Math.max(v, -x.money); x.money += v; return v; };
    const owned = w => Object.values(S.owners).filter(o => o === w).length;
    const give = (w, item) => { const x = S.wallets[w]; if (extras() && x.items.length < 2) { x.items.push(item); return ITEMS[item]; } x.money += 80; return null; };
    const use = (w, item) => { const x = S.wallets[w].items, i = x.indexOf(item); if (i < 0) return false; x.splice(i, 1); return true; };

    /* steps come from the order in the quick game: 6, 4, 3, then 2 */
    function setSteps(order) {
      /* the neighbours help whoever is at the back: the last one gets the most, the bottom half a little */
      if (S.round) { const r = rank(); r.slice(Math.ceil(r.length / 2)).forEach(w => pay(w, w === r.at(-1) ? C.LAST_PAY : C.BEHIND_PAY)); }
      for (const p of S.players) {
        const at = order.findIndex(id => String(id) === String(p.id));
        p.base = [6, 4, 3][at] ?? 2;
        if (isLast(key(p)) && p.base < 6) p.base++;
        if (p.jam) { p.base = Math.max(1, p.base - 1); p.jam = false; }
        p.asked = 0;
      }
    }
    /* what a player can do this turn, with where each one would leave them */
    function options(p) {
      const w = key(p), to = n => (p.node + n) % N, reach = n => dist(p.node, S.dallah) >= 1 && dist(p.node, S.dallah) <= n;
      const o = [
        { id: "bold", name: "غامر", note: `تدفع ${C.FUEL} بنزين: خطوتين زيادة، ومربعك دبل`, steps: p.base + 2 },
        { id: "save", name: "وفّر", note: `تكسب ${C.SAVE}`, steps: p.base },
        { id: "plus", name: "خطوة زيادة", note: "اضبط خطوتك", steps: p.base + 1 },
        { id: "minus", name: "خطوة أقل", note: "اضبط خطوتك", steps: Math.max(1, p.base - 1) },
      ];
      const order = rank(), rivals = S.players.filter(x => key(x) !== w).sort((a, b) => order.indexOf(key(a)) - order.indexOf(key(b)) || dist(a.node, S.dallah) - dist(b.node, S.dallah));
      for (const r of rivals.slice(0, 2)) o.push({ id: "trap:" + r.id, name: "عطّل " + r.name, note: "ساهر قدامه، ولو وقف عنده يدفع لك", steps: p.base });
      if (extras()) for (const it of new Set(S.wallets[w].items)) if (it !== "shield")
        o.push({ id: "item:" + it, name: "استخدم " + ITEMS[it], note: { coffee: "خطوتين زيادة بدون مخاطرة", magnet: "تقرّب الدلّة منك مربعين", wasta: "لو وصلت الدلّة تاخذها بنص السعر" }[it], steps: it === "coffee" ? p.base + 2 : p.base });
      return o.map(x => ({ ...x, to: to(x.steps), tile: NAMES[to(x.steps)], dallah: reach(x.steps) }));
    }
    /* everyone chose: traps go down first, then all move together */
    function move(choices) {
      const moves = [];
      S.traps = {};
      for (const p of S.players) {
        const c = String(choices[p.id] || (S.phones ? "save" : "none"));
        p.choice = c; if (S.phones) p.asked = 1;
        if (c.startsWith("trap:")) { const r = byId(c.slice(5)); if (r) S.traps[(r.node + r.base) % N] = key(p); }
        if (c === "item:magnet" && use(key(p), "magnet")) { const d = dist(p.node, S.dallah); if (d > 2) S.dallah = (S.dallah - 2 + N) % N; }
      }
      for (const p of S.players) {
        const c = p.choice, w = key(p), from = p.node;
        let n = p.base + (c === "bold" ? 2 : c === "plus" ? 1 : c === "minus" ? -1 : 0);
        if (c === "item:coffee" && use(w, "coffee")) n += 2;
        n = Math.max(1, n);
        p.wasta = c === "item:wasta" && use(w, "wasta");
        p.passed = dist(from, S.dallah) >= 1 && dist(from, S.dallah) <= n;
        p.node = (from + n) % N;
        if (from + n >= N) pay(w, C.SALARY);
        if (c === "save") pay(w, C.SAVE);
        if (c === "bold") pay(w, -C.FUEL);
        moves.push({ id: p.id, from, n, to: p.node });
      }
      return moves;
    }
    /* who may buy this turn: one bidder per wallet */
    function buyers() {
      const seen = new Set(), out = [];
      for (const p of S.players.filter(p => p.passed).sort((a, b) => dist(a.node, S.dallah) - dist(b.node, S.dallah))) {
        const w = key(p);
        if (seen.has(w) || S.wallets[w].money < price(p, p.wasta)) continue;
        seen.add(w); out.push(p);
      }
      return out;
    }
    function moveDallah() {
      const ok = [...Array(N).keys()].filter(i => i && dist(S.dallah, i) >= 5 && dist(i, S.dallah) >= 3 && !S.players.some(p => p.node === i));
      S.dallah = ok.length ? pick(ok) : (S.dallah + 9) % N;
    }
    function sold(p, paid) {
      pay(key(p), -paid); W(p).dallah++; S.sales++;
      S.price = Math.min(C.CAP, S.price + C.RAISE); moveDallah();
      return { id: p.id, paid };
    }
    /* one buyer says yes or no; several bid in secret: highest wins, a tie goes to whoever has fewer dallahs */
    function auction(list, bids) {
      const valid = list.map(p => ({ p, v: Math.min(W(p).money, Math.round(+bids[p.id] || 0)) })).filter(x => x.v >= price(x.p, x.p.wasta))
        .sort((a, b) => b.v - a.v || W(a.p).dallah - W(b.p).dallah || random() - .5);
      return valid.length ? sold(valid[0].p, valid[0].v) : null;
    }
    /* the tile under each player, all at once */
    function tiles() {
      const out = [];
      for (const p of S.players) {
        const w = key(p), n = p.node, t = TYPE[n], x = p.choice === "bold" ? 2 : 1, r = { id: p.id, node: n, lines: [] };
        const add = (text, v = 0) => r.lines.push([text, v ? pay(w, v) : 0]);
        const owner = S.traps[n];
        if (owner && owner !== w) {
          if (use(w, "shield")) add("الدرع صدّ الساهر");
          else { const v = -pay(w, -C.TRAP * x); S.wallets[owner].money += v; r.lines.push(["ساهر منصوب لك", -v]); r.trapped = owner; }
        }
        if (t === "points") add("نقاط", C.POINTS * x);
        else if (t === "luck") {
          const [text, v, extra] = pick(LUCK[side(n)]);
          if (extra === "item") { const got = give(w, pick(Object.keys(ITEMS))); add(got ? "أخذت " + got : "مبلغ صغير +٨٠"); }
          else if (extra === "jam") { if (x === 2) add("زحمة", -100); p.jam = true; add(text); }
          else if (extra === "scooter") { p.node = (p.node + 2) % N; add(text, 40 * x); }
          else add(text, v * x);
        } else if (t !== "start") add(NAMES[n], C.LAND * x);
        if (t === "mark") {
          if (S.rival[n]) add("برهوم ياخذ رسوم", -C.TOLL * x);
          else if (S.owners[n] !== undefined && S.owners[n] !== w) { S.wallets[S.owners[n]].money += C.RENT * x; r.rent = S.owners[n]; }
        }
        out.push(r);
      }
      return out;
    }
    /* at most one more question for each player: sponsor this landmark, or take the metro */
    function offer(p) {
      const w = key(p), n = p.node, money = S.wallets[w].money;
      if (p.asked >= 2) return null;
      if (TYPE[n] === "mark" && sponsoring() && !S.rival[n] && S.owners[n] === undefined && n !== S.dallah && owned(w) < C.MAX_OWN && money >= cost(w, C.SPONSOR))
        return { kind: "sponsor", node: n, cost: cost(w, C.SPONSOR) };
      if (CORNERS.includes(n) && extras() && money >= cost(w, C.METRO)) {
        const stops = CORNERS.filter(c => c !== n).sort((a, b) => dist(a, S.dallah) - dist(b, S.dallah));
        const best = stops.find(c => dist(c, S.dallah) >= 1);
        if (best !== undefined && dist(best, S.dallah) < dist(n, S.dallah)) return { kind: "metro", to: best, cost: cost(w, C.METRO) };
      }
      return null;
    }
    function accept(p, o) {
      const w = key(p);
      if (o.kind === "sponsor") { if (S.owners[o.node] !== undefined) return false; pay(w, -o.cost); S.owners[o.node] = w; }
      else { pay(w, -o.cost); p.node = o.to; }
      return true;
    }
    /* one show a turn: prefer a game not seen lately and a player who has had the fewest; never the same one twice running */
    function nextEvent() {
      const cands = [];
      for (const p of S.players) {
        const list = EVENT_AT[p.node] || EVENT_KIND[TYPE[p.node]];
        if (!list) continue;
        for (const ev of list) cands.push({ ev, id: p.id, node: p.node, score: (S.seen[ev] || 0) * 10 + p.events * 2 + (p.id === S.lastActor ? 100 : 0) + (p.asked >= 2 ? 50 : 0) + random() });
      }
      // nobody on an event tile: the host still gets a show, from the game seen least
      if (!cands.length) for (const ev of ["hum", "snap", "who", "lie"]) { const p = pick(S.players); cands.push({ ev, id: p.id, node: p.node, score: (S.seen[ev] || 0) * 10 + random() }); }
      const best = cands.sort((a, b) => a.score - b.score)[0];
      S.seen[best.ev] = (S.seen[best.ev] || 0) + 1; S.lastActor = best.id; byId(best.id).events++;
      return best;
    }
    const rivalOf = p => { const list = S.players.filter(x => key(x) !== key(p)); return list.sort((a, b) => a.events - b.events || random() - .5)[0]; };
    /* results of a show: money for players; winning at a landmark takes it from its owner or from برهوم */
    function settle(event, money, winner) {
      for (const [id, v] of Object.entries(money)) { const p = byId(id); if (!p || !v) continue; pay(key(p), v); if (v > 0) p.stars += v; }
      const n = event.node, p = winner !== undefined && winner !== null ? byId(winner) : null;
      if (p && TYPE[n] === "mark") {
        if (S.rival[n]) { delete S.rival[n]; return { freed: n, by: p.id }; }
        if (S.owners[n] !== undefined && S.owners[n] !== key(p) && owned(key(p)) < C.MAX_OWN) { const from = S.owners[n]; S.owners[n] = key(p); return { stolen: n, by: p.id, from }; }
      }
      return null;
    }
    /* story twist: برهوم takes the four landmarks furthest from their owners' hands first */
    function doTwist() {
      const free = MARKS.filter(n => S.owners[n] === undefined), held = MARKS.filter(n => S.owners[n] !== undefined);
      const take = [...free.sort(() => random() - .5), ...held.sort(() => random() - .5)].slice(0, 4);
      for (const n of take) { S.rival[n] = true; delete S.owners[n]; }
      const [a, b] = rank(); S.borrowed = null;
      if (b && S.wallets[a].dallah >= 2 && S.wallets[a].dallah > S.wallets[b].dallah) { S.wallets[a].dallah--; S.borrowed = a; }
      return take;
    }
    /* the finale: everyone bids against برهوم for the last two dallahs; money spent is gone */
    const rivalBid = () => { const m = Object.values(S.wallets).map(w => w.money).sort((a, b) => a - b); return Math.round((m[Math.floor(m.length / 2)] || 300) * (.5 + random() * .4)); };
    function finale(bids, boss) {
      const list = Object.entries(bids).map(([w, v]) => ({ w, v: Math.min(S.wallets[w].money, Math.round(+v || 0)) })).sort((a, b) => b.v - a.v || S.wallets[a.w].dallah - S.wallets[b.w].dallah || random() - .5);
      /* the first pot goes to the best bid; the second is one the leader cannot have */
      const over = list.filter(x => x.v > boss), lead = rank()[0], won = over.slice(0, 1);
      const second = over.find(x => x !== won[0] && x.w !== lead);
      if (second) won.push(second);
      for (const x of won) { S.wallets[x.w].money -= x.v; S.wallets[x.w].dallah++; }
      return won;
    }
    const steps = n => S.players.map(p => ({ id: p.id, away: dist(p.node, S.dallah) }));
    return { S, C, key, W, byId, rank, isLast, isLead, dist, price, cost, setSteps, options, move, buyers, auction, sold, tiles, offer, accept, nextEvent, rivalOf, settle, doTwist, rivalBid, finale, steps, owned, extras, sponsoring };
  }
  const api = { Game, C, NAMES, TYPE, MARKS, CORNERS, ITEMS, N };
  if (typeof module !== "undefined") module.exports = api; else root.MM = api;
})(typeof window !== "undefined" ? window : globalThis);
