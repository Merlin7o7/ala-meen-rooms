/* One kind of number everywhere: 1 2 3.
   - Arabic-Indic digits typed by anyone are accepted and turned into 123.
   - A sign, score or time inside an Arabic sentence (+100, -150, 2-1, 50%) is kept left to right, so the sign stays
     on the correct side and the number never flips. */
"use strict";
(() => {
  const toLatin = s => s.replace(/[\u0660-\u0669\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) & 15));
  const KEEP = /[+\-−±×]\d+(?:[.,:\/\-–]\d+)*%?|\d+(?:[.,:\/\-–]\d+)+%?|\d+%/g;
  const clean = s => { const t = toLatin(s); return t.includes("\u2066") ? t : t.replace(KEEP, m => "\u2066" + m + "\u2069"); };
  const fix = node => { const t = clean(node.nodeValue); if (t !== node.nodeValue) node.nodeValue = t; };
  const walk = root => {
    if (root.nodeType === 3) return fix(root);
    if (root.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA)$/i.test(root.nodeName)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => /^(script|style|textarea)$/i.test(n.parentNode.nodeName) ? 2 : 1 });
    for (let n = w.nextNode(); n; n = w.nextNode()) fix(n);
  };
  new MutationObserver(list => {
    for (const m of list) m.type === "characterData" ? walk(m.target) : m.addedNodes.forEach(walk);
  }).observe(document.documentElement, { childList: true, characterData: true, subtree: true });
  addEventListener("input", e => {
    const el = e.target, v = el.value;
    if (typeof v !== "string") return;
    const t = toLatin(v);
    if (t !== v) { const at = el.selectionStart; el.value = t; try { el.setSelectionRange(at, at); } catch {} }
  }, true);
})();
