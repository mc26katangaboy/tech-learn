/* Shared polish: WhatsApp button + copy-code buttons. */
(function () {
  "use strict";

  if (!document.getElementById("tl-chrome-style")) {
    var style = document.createElement("style");
    style.id = "tl-chrome-style";
    style.textContent = [
      ".tl-wa{position:fixed;right:18px;bottom:18px;z-index:80;display:flex;align-items:center;gap:8px;",
      "background:#128C7E;color:#fff;text-decoration:none;font-family:Inter,Arial,sans-serif;",
      "font-size:13px;font-weight:800;padding:12px 16px;border-radius:999px;",
      "box-shadow:0 10px 30px rgba(0,0,0,.28);}",
      ".tl-wa:hover{transform:translateY(-2px)}",
      ".tl-copy{position:absolute;top:8px;right:8px;border:0;border-radius:8px;padding:6px 8px;",
      "font-size:11px;font-weight:700;background:#ffffff1a;color:#fff;cursor:pointer}",
      ".code,.lesson pre{position:relative}"
    ].join("");
    document.head.appendChild(style);
  }

  if (!document.querySelector(".tl-wa")) {
    var link = document.createElement("a");
    link.className = "tl-wa";
    link.href = "https://wa.me/255614505389";
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = "WhatsApp · 0614505389";
    document.body.appendChild(link);
  }

  document.querySelectorAll(".code").forEach(function (block) {
    if (block.querySelector(".tl-copy")) return;
    var button = document.createElement("button");
    button.type = "button";
    button.className = "tl-copy";
    button.textContent = "Copy";
    button.addEventListener("click", function () {
      var text = block.innerText.replace(/^Copy\s*/, "");
      navigator.clipboard.writeText(text).then(function () {
        button.textContent = "Copied";
        setTimeout(function () { button.textContent = "Copy"; }, 1200);
      }).catch(function () {
        button.textContent = "Select";
      });
    });
    block.appendChild(button);
  });
})();
