/* The board: a rectangle of 24 touching tiles on a 9×5 grid that fills the screen. The middle is the stage.
   Tile art is generated to one style (assets/map landmarks, assets/icons). */
"use strict";
const MAP = { w: 1920, h: 1080, tw: 1920 / 9, th: 216, strip: 58, name: "المملكة", nodes: {}, forks: {} };
(() => {
  /* id: [type, tile name, picture]. 0 is bottom right; play runs right to left, up, across the top and down. */
  const T = [
    ["start", "البداية", "icons/start"], ["points", "+٥٠", "icons/points"], ["personal"], ["duel", "ملعب أرامكو", "map/stadium", "stadium"],
    ["duel"], ["everyone"], ["personal", "المكعّب", "map/mukaab", "mukaab"], ["points", "+٥٠", "icons/points"],
    ["personal", "القدية", "map/qiddiya", "qiddiya"], ["personal"], ["personal", "البحر الأحمر", "map/resort", "resort"], ["duel"],
    ["everyone", "البوليفارد", "map/boulevard", "boulevard"], ["everyone"], ["duel", "كافد", "map/kafd", "kafd"], ["points", "+٥٠", "icons/points"],
    ["duel", "مرايا العلا", "map/maraya", "maraya"], ["personal"], ["personal", "برج جدة", "map/jtower", "jtower"], ["duel"],
    ["everyone", "حلبة جدة", "map/f1", "f1"], ["points", "+٥٠", "icons/points"], ["everyone", "ذا لاين", "map/line", "line"], ["everyone"],
  ];
  T.forEach(([type, label, art, mark], i) => {
    const col = i <= 8 ? 8 - i : i <= 12 ? 0 : i <= 20 ? i - 12 : 8, row = i <= 8 ? 4 : i <= 12 ? 12 - i : i <= 20 ? 0 : i - 20;
    MAP.nodes[i] = { id: String(i), col, row, left: col * MAP.tw, top: row * MAP.th, x: (col + .5) * MAP.tw, y: (row + .5) * MAP.th,
      type, label, art, mark, corner: i === 0 || i === 8 || i === 12 || i === 20, next: [String((i + 1) % T.length)] };
  });
})();
