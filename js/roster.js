/* One players-and-teams screen for every mode, at the start and from the host menu during the night. Phone players
   land in the same list. Names, characters and teams are saved for next time. */
"use strict";
const MAX_PLAYERS = 16;
/* with phones there are no sample names: a name is typed on a phone, or by the host */
const freshName = () => {
  const free = n => !live().some(p => p.name === n);
  if (S.secrets !== "phones") return NAMES.find(free) || "لاعب " + AR(live().length + 1);
  let i = 1; while (!free("لاعب " + AR(i))) i++;
  return "لاعب " + AR(i);
};
/** no two players share a character while a free one is left: `want` if free, else the next free one after it */
function freeHero(people, want = 0, except = null) {
  const used = new Set(people.filter(p => p !== except && !p.out).map(p => p.hero));
  for (let k = 0; k < 16; k++) if (!used.has((want + k) % 16)) return (want + k) % 16;
  return want % 16;
}
/** the phones show which characters are gone, and which one each player ended up with */
function publishHeroes() {
  if (!Room.code || !S) return;
  const taken = Object.fromEntries(live().filter(p => p.phone).map(p => [p.phone, p.hero]));
  const others = live().filter(p => !p.phone).map(p => p.hero);
  Net.set(Room.path("meta/heroes"), { ...taken, ...Object.fromEntries(others.map((h, i) => ["x" + i, h])) }).catch(() => {});
}

/** a night built from the saved list (or a starter list of four) */
function newNight() {
  let last = store.get("roster", null);
  if (!(last?.reduce((n, t) => n + t.players.length, 0) >= 2)) last = [0, 1].map(k => ({ name: MASCOTS[k].team, players: [NAMES[k * 2], NAMES[k * 2 + 1]] }));
  const S_ = { v: 4, format: "mix", secrets: "screen", people: [], pturn: 0, solo: [], teams: last.map(t => newTeam(t.name, [])), plan: [], at: 0, mode: "quick", len: "quick", mult: 1, boost: null, hist: [], recap: [], most: [], live: false, ignored: [] };
  last.forEach((t, k) => t.players.forEach(x => {
    const i = S_.people.length;
    if (i < MAX_PLAYERS) S_.people.push({ id: i, name: x.name ?? x, team: k, hero: freeHero(S_.people, x.hero ?? i % 16), score: 0, dallah: 0, phone: null });
  }));
  return S_;
}
function addPerson(team, name, hero_, phone = null) {
  const p = { id: S.people.length, name, team, hero: freeHero(S.people, hero_ ?? S.people.length % 16), score: 0, dallah: 0, phone };
  S.people.push(p);
  return p;
}
const smallestTeam = () => teamIds().sort((a, b) => members(a).length - members(b).length)[0];
/** keep the team lists, the board and the saved copy in step with the people */
function syncTeams() {
  S.teams.forEach((t, k) => t.players = members(k).map(p => p.name));
  store.set("roster", S.teams.map((t, k) => ({ name: t.name, players: members(k).map(p => ({ name: p.name, hero: p.hero })) })));
  if (typeof mmSync === "function") mmSync();
  if (S.live) { save(); paintBar(); }
  publishHeroes();
}
/** put every joined phone against a name: same name, or a new player */
function linkPhones() {
  if (!S?.people || !Room.code) return false;
  let changed = false;
  for (const s of seats()) {
    if (S.ignored.includes(s.sid) || live().some(p => p.phone === s.sid)) continue;
    let p = live().find(p => p.name.trim() === s.name.trim() && !Room.players[p.phone?.split("_")[0]]);
    if (!p) { if (live().length >= MAX_PLAYERS) continue; p = addPerson(smallestTeam(), s.name, s.hero); p.auto = true; }
    else p.hero = freeHero(S.people, s.hero, p);
    p.phone = s.sid; changed = true;
  }
  if (changed) syncTeams();
  return changed;
}
/** turn the room on the first time phones are wanted */
async function ensureRoom() {
  if (!Room.code) await openRoom();
  peopleButton(true);
}

/** the panel. mid = opened from the host menu while a night is running. Resolves true, or false for "back" */
function rosterPanel(mid = false) {
  return new Promise(done => {
    $("#roster")?.remove();
    const box = document.createElement("div"); box.id = "roster"; $("#stage").appendChild(box);
    const before = Room.changed;
    const close = v => { Room.changed = before; box.remove(); done(v); };
    const paint = () => {
      if (!box.isConnected) return;
      const focus = document.activeElement?.dataset?.n, caret = document.activeElement?.selectionStart;
      const phones = S.secrets === "phones" && Room.code;
      box.innerHTML = `<header><h2>اللاعبين والفرق <small>${AR(live().length)} من ${AR(MAX_PLAYERS)}</small></h2>
        ${mid ? "" : `<div class="fmt">${Object.entries(FORMATS).map(([id, f]) => `<button data-fmt="${id}" class="${S.format === id ? "on" : ""}">${f.name}</button>`).join("")}</div>`}</header>
        <div class="cols n${S.teams.length}${phones ? " qr-on" : ""}">${S.teams.map((t, k) => `<section style="--c:${color(k)}"><input data-t="${k}" data-n="t${k}" maxlength="14" value="${esc(t.name)}">
          <div class="rows">${members(k).map(p => `<div><button data-hero="${p.id}" title="الشخصية">${hero(p.hero, "happy")}</button><input data-p="${p.id}" data-n="p${p.id}" maxlength="14" value="${esc(p.name)}">
            <button data-move="${p.id}" title="فريق ثاني">⇄</button>${phones ? `<button data-link="${p.id}" class="${Secret.seat(p) ? "on" : ""}" title="الجوال">📱</button>` : ""}<button data-del="${p.id}" title="شيلوه">✕</button></div>`).join("")}</div>
          <button class="add" data-add="${k}" ${live().length >= MAX_PLAYERS ? "disabled" : ""}>+ لاعب</button></section>`).join("")}
        ${phones ? `<aside><div class="qr">${qr(PLAY_URL())}</div><div class="code" dir="ltr">${Room.code}</div><p>امسحوا المربع، واكتبوا أساميكم.<br>أو افتحوا العنوان واكتبوا الرمز:</p><p class="addr" dir="ltr">${ADDRESS()}</p>
          <button data-hostphone>جوال المضيف: ${Room.host && Room.players[Room.host] ? esc(Object.values(Room.players[Room.host].seats)[0].name) : askForHost() ? "أول جوال يدخل ينسأل" : "ما اخترتوا"}</button></aside>` : ""}</div>
        ${mid ? "" : `<p class="dnd">🔕 شغّلوا «عدم الإزعاج» على الجهاز المربوط بالتلفزيون، عشان ما تطلع رسائلكم الخاصة.</p>`}
        <footer><button class="gold" data-ok>${mid ? "رجوع للعبة" : "جاهزين"}</button>${mid ? "" : `${S.teams.length < 4 ? "<button data-team-add>+ فريق</button>" : ""}${S.teams.length > 2 ? "<button data-team-del>− فريق</button>" : ""}<button data-back>رجوع</button>`}</footer>`;
      const person = b => S.people[+b];
      box.querySelectorAll("[data-t]").forEach(e => e.oninput = () => { S.teams[+e.dataset.t].name = e.value || MASCOTS[+e.dataset.t].team; syncTeams(); });
      box.querySelectorAll("[data-p]").forEach(e => e.oninput = () => { if (!e.value.trim()) return; person(e.dataset.p).name = e.value.trim(); person(e.dataset.p).auto = false; syncTeams(); });
      const on = (sel, f) => box.querySelectorAll(`[${sel}]`).forEach(b => b.onclick = () => { Sound.unlock(); Sound.tap(); f(b.getAttribute(sel)); paint(); });
      on("data-hero", id => { const p = person(id); p.hero = freeHero(S.people, (p.hero + 1) % 16, p); syncTeams(); });
      on("data-move", id => { const p = person(id); if (mid && members(p.team).length <= 1) return toast("كل فريق يحتاج لاعب"); p.team = (p.team + 1) % S.teams.length; syncTeams(); });
      on("data-del", id => {
        const p = person(id);
        if ((mid || S.secrets !== "phones") && live().length <= 2) return toast("أقل شي لاعبين");
        if (mid && members(p.team).length <= 1) return toast("كل فريق يحتاج لاعب");
        p.out = true; if (p.phone) S.ignored.push(p.phone); p.phone = null; syncTeams();
      });
      on("data-add", k => { addPerson(+k, freshName()); syncTeams(); });
      on("data-link", id => {                                   // cycle this name through the joined phones
        const p = person(id), list = [null, ...seats().map(s => s.sid)], next = list[(list.indexOf(p.phone) + 1) % list.length];
        const other = next && live().find(x => x !== p && x.phone === next);
        if (other) { other.phone = null; if (other.auto && !other.score) other.out = true; }
        if (next) S.ignored = S.ignored.filter(x => x !== next); else if (p.phone) S.ignored.push(p.phone);
        p.phone = next; p.auto = false; syncTeams();
      });
      on("data-fmt", id => S.format = id);
      on("data-hostphone", () => { const uids = ["", ...Object.keys(Room.players)]; Room.host = uids[(uids.indexOf(Room.host) + 1) % uids.length]; Net.set(Room.path("meta/host"), Room.host); });
      on("data-team-add", () => { S.teams.push(newTeam(MASCOTS[S.teams.length].team, [])); if (S.secrets !== "phones") addPerson(S.teams.length - 1, freshName()); syncTeams(); });
      on("data-team-del", () => { const k = S.teams.length - 1; for (const p of members(k)) p.team = p.id % k; S.teams.pop(); syncTeams(); });
      box.querySelector("[data-ok]").onclick = () => {
        if (live().length < 2) return toast("أقل شي لاعبين");
        if (!mid) {                                              // empty teams go, and there are always two
          let keep = teamIds().filter(k => members(k).length);
          if (keep.length < 2) {                                 // everyone ended up on one side: split them
            const other = keep[0] ? 0 : 1;
            live().forEach((p, i) => { if (i % 2) p.team = other; });
            keep = teamIds().filter(k => members(k).length);
          }
          live().forEach(p => p.team = keep.indexOf(p.team));
          S.teams = keep.map(k => S.teams[k]);
        }
        syncTeams(); close(true);
      };
      box.querySelector("[data-back]")?.addEventListener("click", () => close(false));
      if (focus) { const e = box.querySelector(`[data-n="${focus}"]`); e?.focus(); e?.setSelectionRange(caret, caret); }
    };
    Room.changed = () => { linkPhones(); paint(); };
    linkPhones(); publishHeroes(); paint();
  });
}
