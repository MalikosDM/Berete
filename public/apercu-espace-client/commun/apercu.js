/* Aperçu de l'espace client : passer d'un écran à l'autre (Salon, commande, messages) ; ce qui paierait ou enverrait dit « Aperçu ». */
(function () {
  var inFrame = window.parent !== window;
  function tell(msg) { if (inFrame) window.parent.postMessage(msg, location.origin); }
  var box = null, timer = 0;
  // La bulle se pose juste au-dessus de ce qui a été touché (dessous quand il est tout en haut), sans sortir de l'écran.
  function toast(text, el) {
    if (!box) {
      var s = document.createElement("style");
      s.textContent = ".apercu-toast{position:fixed;left:50%;top:50%;z-index:2147483000;transform:translate(-50%,-100%);padding:15px 28px;border-radius:99px;background:rgba(20,10,6,.88);color:#f6efe7;font:600 15px/1 \"Manrope\",system-ui,sans-serif;letter-spacing:.02em;box-shadow:inset 0 0 0 1px rgba(246,239,231,.22),0 18px 50px rgba(0,0,0,.45);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);opacity:0;transition:opacity .25s;pointer-events:none}.apercu-toast.on{opacity:1}";
      document.head.appendChild(s);
      box = document.createElement("div"); box.className = "apercu-toast"; box.setAttribute("role", "status"); box.setAttribute("data-apercu-toast", "");
      document.body.appendChild(box);
    }
    box.textContent = text;
    var r = el ? el.getBoundingClientRect() : { left: innerWidth / 2, width: 0, top: innerHeight / 2, bottom: innerHeight / 2 };
    var x = Math.max(64, Math.min(innerWidth - 64, r.left + r.width / 2)), above = r.top > 80;
    box.style.left = x + "px"; box.style.top = (above ? r.top - 12 : r.bottom + 12) + "px";
    box.style.transform = above ? "translate(-50%,-100%)" : "translate(-50%,0)";
    box.classList.add("on");
    clearTimeout(timer); timer = setTimeout(function () { box.classList.remove("on"); }, 1500);
  }
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("[data-go]") : null;
    if (!a) return;
    e.preventDefault(); e.stopPropagation();
    var to = a.getAttribute("data-go");
    if (to === "apercu") return toast("Aperçu", a);
    if (inFrame) tell({ apercu: to });
    else if (to !== "back") location.href = to + ".html";
    else history.back();
  }, true);
  document.addEventListener("submit", function (e) { e.preventDefault(); e.stopPropagation(); toast("Aperçu", e.target.querySelector("button") || e.target); }, true);
  function ready() { requestAnimationFrame(function () { tell({ apercuReady: true }); }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready); else ready();
})();
