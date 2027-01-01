/* Installing on a phone: the hint for iPhone browsers, and offline play once the page is on a web address. */
"use strict";
(() => {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const installed = navigator.standalone || matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches;
  if (ios && !installed) document.getElementById("install").hidden = false;
  if ("serviceWorker" in navigator && location.protocol === "https:" && window === window.top) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
