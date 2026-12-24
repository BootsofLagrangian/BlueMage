/* BlueMage project page: lock highlighting, section tracking, and the BibTeX copy button.
   The page is complete without this file; every lock card and table stays readable. */
(function () {
  "use strict";

  /* ---------- lock cards and the tape light each other up ---------- */
  var figure = document.getElementById("tape-fig");
  if (figure) {
    var cards = Array.prototype.slice.call(figure.querySelectorAll(".lock"));
    var groups = Array.prototype.slice.call(figure.querySelectorAll(".lk"));
    var pinned = null;

    var show = function (id) {
      if (id) figure.setAttribute("data-active", id); else figure.removeAttribute("data-active");
      cards.forEach(function (card) { card.classList.toggle("on", card.dataset.lock === id); });
    };
    var pin = function (id) {
      pinned = pinned === id ? null : id;
      cards.forEach(function (card) {
        card.querySelector(".lock-btn").setAttribute("aria-pressed", String(card.dataset.lock === pinned));
      });
      show(pinned);
    };

    cards.concat(groups).forEach(function (node) {
      node.addEventListener("mouseenter", function () { show(node.dataset.lock); });
      node.addEventListener("mouseleave", function () { show(pinned); });
      node.addEventListener("click", function () {
        var selection = window.getSelection();
        if (selection && String(selection).length) return; /* let readers select text */
        pin(node.dataset.lock);
      });
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && pinned) pin(pinned);
    });
  }

  /* ---------- links to the definitions table open it ---------- */
  var map = document.getElementById("formal-map");
  if (map) {
    var openMap = function () { if (window.location.hash === "#formal-map") map.open = true; };
    document.addEventListener("click", function (event) {
      var link = event.target.closest ? event.target.closest('a[href="#formal-map"]') : null;
      if (link) map.open = true;
    });
    window.addEventListener("hashchange", openMap);
    openMap();
  }

  /* ---------- the jump bar follows the reader ---------- */
  var bar = document.querySelector(".jump ul");
  if (bar && "IntersectionObserver" in window) {
    var links = {};
    Array.prototype.forEach.call(bar.querySelectorAll("a"), function (link) { links[link.hash.slice(1)] = link; });
    var current = null;
    var mark = function (id) {
      var link = links[id === "bibtex" ? "release" : id];
      if (link === current) return;
      if (current) current.removeAttribute("aria-current");
      current = link || null;
      if (!current) return;
      current.setAttribute("aria-current", "true");
      bar.scrollLeft = current.offsetLeft - (bar.clientWidth - current.offsetWidth) / 2;
    };
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { if (entry.isIntersecting) mark(entry.target.id); });
    }, { rootMargin: "-25% 0px -70% 0px" });
    Array.prototype.forEach.call(document.querySelectorAll("main > section[id], .hero"), function (section) { observer.observe(section); });
  }

  /* ---------- copy the BibTeX entry ---------- */
  var button = document.getElementById("copy-bib");
  var source = document.getElementById("bibtex-text");
  if (!button || !source) return;

  function done(label) {
    button.textContent = label;
    window.setTimeout(function () { button.textContent = "Copy"; }, 1800);
  }

  function fallback(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(area);
    return ok;
  }

  button.addEventListener("click", function () {
    var text = source.textContent;
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { done("Copied"); }, function () {
        done(fallback(text) ? "Copied" : "Select and copy");
      });
    } else {
      done(fallback(text) ? "Copied" : "Select and copy");
    }
  });
})();
