/* The board's cards: what the TV presents before the first round, what «دليل البطاقات» shows on the TV and on every
   phone, and what appears again during the game. Every number comes from the game settings (mm-rules.js), and the
   event names and lines from mm-events.js. */
"use strict";
const Cards = (() => {
  const C = MM.C, places = MM.NAMES;
  const luck = name => [...new Set(Object.values(MM.LUCK).flat().filter(x => x[0].startsWith(name)).map(x => Math.abs(x[1])))].sort((a, b) => a - b).join(" أو ");
  const gain = name => `لك ${luck(name)} نقطة.`, loss = name => `ينخصم منك ${luck(name)} نقطة.`;
  const card = (id, name, pic, line, effect, extra = {}) => ({ id, name, pic, line, effect, ...extra });

  function groups(short = false) {
    const list = [
      { id: "dallah", title: "الدلّة", color: "#ffc933", cards: [
        card("dallah", "الدلّة", { em: "dallah" }, "الكنز اللي على اللوحة.", "وقفت عندها أو عدّيتها؟ لك تشتريها."),
        card("price", "سعرها", { img: "cards/price" }, `سعرها ${C.PRICE} نقطة.`, `يزيد ${C.RAISE} مع كل دلّة تنباع، لين ${C.CAP}. الأخير أرخص له بـ${C.LAST_OFF}، والمتصدر اللي عنده دلّة أغلى عليه بـ${C.LEAD_ADD}.`),
        card("win", "ليش تفوّزك", { em: "crown" }, "أكثر دلال يفوز بالسهرة.", "تعادلتوا؟ أكثر نقاط يفوز."),
      ] },
      { id: "good", title: "حظ حلو", color: "#12a982", cards: [
        card("eid", "عيدية", { img: "icons/eid" }, "العيد وصل!", gain("عيدية")),
        card("salary", "نزل الراتب", { img: "icons/salary" }, "أحلى يوم في الشهر.", gain("نزل الراتب")),
        card("ticket", "تذكرة ذهبية", { img: "cards/ticket" }, "حظك من ذهب.", gain("تذكرة ذهبية")),
        card("pearl", "صيد لؤلؤ", { img: "cards/pearl" }, "غصت وطلعت بلؤلؤة.", gain("صيد لؤلؤ")),
        card("famous", "صوّروك مع المشاهير", { img: "cards/famous" }, "صرت ترند الليلة.", gain("صوّروك")),
        card("invest", "ربح استثمار", { img: "cards/invest" }, "فلوسك اشتغلت عنك.", gain("ربح استثمار")),
        card("scooter", "سكوتر", { img: "icons/scooter" }, "سكوتر قدّامك، اركب!", `تقدّم خطوتين، ولك ${C.SCOOTER} نقطة.`),
        ...(short ? [card("box", "صندوق العفش وقهوة مختصة", { img: "cards/box" }, "لقيت شي حلو.", `لك ${C.NO_ITEM} نقطة.`)] : []),
      ] },
      { id: "bad", title: "حظ شين", color: "#e0314d", cards: [
        card("saher", "ساهر", { img: "icons/saher" }, "فلاش! صادك ساهر.", loss("ساهر")),
        card("fine", "غرامة", { img: "cards/fine" }, "وصلتك رسالة ما تسرّك.", loss("غرامة")),
        card("bag", "ضاعت الشنطة", { img: "cards/bag" }, "الشنطة راحت مع رحلة ثانية.", loss("ضاعت الشنطة")),
        card("wallet", "نسيت المحفظة", { img: "cards/wallet" }, "وصلت الكاشير ويدك فاضية.", loss("نسيت المحفظة")),
        card("jam", "زحمة", { img: "cards/jam" }, "الدائري واقف.", `خطواتك الجولة الجاية أقل بوحدة. وإذا اخترت «خطوتين زيادة»، ينخصم ${C.JAM_BOLD} بعد.`),
      ] },
      ...(short ? [] : [{ id: "items", title: "الأغراض", color: "#2b7fd6", later: true,
        note: `تجيك من خانة «صندوق العفش» أو «قهوة مختصة». تشيل ${C.MAX_ITEMS} بالكثير.`, cards: [
          card("shield", "درع", { em: "shield" }, "يصدّ كمين مرة وحدة.", "يشتغل لحاله لو وقفت عند كمين."),
          card("coffee", "قهوة", { img: "cards/coffee" }, "خطوتين زيادة ببلاش.", "اخترها وقت اختيارك السري."),
          card("magnet", "مغناطيس", { img: "cards/magnet" }, "يقرّب الدلّة خانتين.", "اختاره وقت اختيارك، والدلّة أبعد من خانتين."),
          card("wasta", "واسطة", { img: "cards/wasta" }, "الدلّة بنص السعر.", "اختارها في الجولة اللي بتوصل فيها الدلّة."),
        ] }]),
      { id: "choices", title: "اختياراتك كل جولة", color: "#ff8a3d", note: "تختار وحدة بالسر. ما اخترت؟ تاخذ النقاط.", cards: [
        card("bold", "خطوتين زيادة", { img: "cards/bold" }, "تمشي أبعد.", `تدفع ${C.FUEL} نقطة، ونقاط خانتك دبل.`),
        card("save", "خذ النقاط", { img: "cards/save" }, "تمشي عادي.", `لك ${C.SAVE} نقطة.`),
        card("trap", "كمين", { img: "cards/trap" }, "تنصبه قدّام منافس.", `لو وقف عنده، يدفع لك ${C.TRAP} نقطة.`),
        card("plus", "خطوة زيادة", { img: "cards/plus" }, "خانة وحدة أبعد.", "بدون مقابل."),
        card("minus", "خطوة أقل", { img: "cards/minus" }, "خانة وحدة أقرب.", "بدون مقابل."),
      ] },
      { id: "places", title: "مميزات الأماكن", color: "#d9a400", cards: [
        card("buy", "اشترِ المكان", { img: "map/kafd" }, "من الجولة 3، وقفت عند معلم ما له صاحب؟", `اشتره بـ${C.SPONSOR} نقطة. لك ${C.MAX_OWN} أماكن بالكثير، والمتصدر يدفع مرة ونص.`),
        card("rent", "المكان يجيب لك", { img: "cards/rent" }, `كل ما وقف عنده غيرك، لك ${C.RENT} نقطة.`, "فاز غيرك بحدث عند مكانك؟ ممكن ياخذه."),
        ...(short ? [] : [card("metro", "المترو", { img: "cards/metro" }, "من زوايا اللوحة، تركب لزاوية أقرب للدلّة.", `بـ${C.METRO} نقطة.`, { later: true })]),
      ] },
      { id: "events", title: "الأحداث", color: "#7049f0", cards: [
        card("event", "وش هو الحدث؟", { em: "star" }, "تحدّي سريع على اللوحة نفسها.", `يطلع كل ${short ? C.EVENT_SHORT : C.EVENT_FULL} جولات، والفايز ياخذ نقاط.`),
        ...["penalty", "tower", "stage", "who"].map(k => card("ev:" + k, EVENT_INFO[k][0], { img: EVENT_INFO[k][1] }, EVENT_INFO[k][2], "حدث على اللوحة.")),
      ] },
    ];
    return list.map(g => ({ ...g, cards: g.cards.map(c => ({ ...c, color: g.color, later: g.later || c.later })) }));
  }
  /** one group per screen, at most 6 cards; a longer group goes over two screens */
  function screens(short) {
    return groups(short).flatMap(g => {
      if (g.cards.length <= 6) return [g];
      const half = Math.ceil(g.cards.length / 2);
      return [{ ...g, cards: g.cards.slice(0, half), part: "1 من 2" }, { ...g, cards: g.cards.slice(half), part: "2 من 2" }];
    });
  }
  const pic = c => c.pic.img ? `<img src="assets/${c.pic.img}.webp" alt="">` : emblem(c.pic.em);
  const face = (c, i = 0) => `<article class="gcard" style="--c:${c.color};--d:${i * .45}s"><div class="gpic">${pic(c)}</div><h3>${c.name}</h3><p>${c.line}</p><b>${c.effect}</b>${c.later ? "<em>تطلع بعد نص السهرة</em>" : ""}</article>`;
  const screen = g => `<div class="cardhead" style="--c:${g.color}"><h2>${g.title}${g.part ? ` <small>${g.part}</small>` : ""}</h2>${g.later ? "<em>تطلع بعد نص السهرة</em>" : ""}${g.note ? `<p>${g.note}</p>` : ""}</div>
    <div class="cardrow n${g.cards.length}">${g.cards.map(face).join("")}</div>`;
  const find = id => groups(false).flatMap(g => g.cards).find(c => c.id === id) || groups(true).flatMap(g => g.cards).find(c => c.id === id);
  /** which card a luck tile is */
  const LUCK_ID = [["عيدية", "eid"], ["نزل الراتب", "salary"], ["تذكرة", "ticket"], ["صيد", "pearl"], ["صوّروك", "famous"], ["ربح", "invest"], ["سكوتر", "scooter"], ["ساهر", "saher"], ["غرامة", "fine"], ["ضاعت", "bag"], ["نسيت", "wallet"], ["زحمة", "jam"]];
  const ofLuck = text => LUCK_ID.find(([start]) => text.startsWith(start))?.[1];
  /** the same picture and colour, with the effect in one line */
  /* on a tile: an item shows what it does, and «كمين» is told from the side of whoever fell in it */
  const IN_ONE_LINE = { shield: "يصدّ كمين مرة.", coffee: "خطوتين زيادة ببلاش.", magnet: "يقرّب الدلّة خانتين.", wasta: "الدلّة بنص السعر.", trap: `تدفع لصاحبه ${C.TRAP} نقطة، ودبل مع «خطوتين زيادة».` };
  const chip = (id, effect = true) => { const c = find(id); return c ? `<i class="chip" style="--c:${c.color}">${pic(c)}<b>${c.name}</b>${effect ? `<u>${IN_ONE_LINE[id] || c.effect}</u>` : ""}</i>` : ""; };
  return { groups, screens, screen, face, pic, find, ofLuck, chip };
})();
