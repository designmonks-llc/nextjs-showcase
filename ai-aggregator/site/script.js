(function () {
  "use strict";
  document.documentElement.classList.add("js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Reveal on scroll, with a small stagger inside each group */
  var items = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
  items.forEach(function (el) {
    var siblings = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.hasAttribute("data-reveal"); });
    var i = siblings.indexOf(el);
    if (i > 0) el.style.setProperty("--d", Math.min(i, 4) * 0.08 + "s");
  });
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* Mobile menu */
  var menuBtn = document.querySelector(".menu-btn");
  var mobileNav = document.getElementById("mobile-nav");
  function setMenu(open) {
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    mobileNav.hidden = !open;
  }
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", function () { setMenu(menuBtn.getAttribute("aria-expanded") !== "true"); });
    mobileNav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !mobileNav.hidden) { setMenu(false); menuBtn.focus(); }
    });
    window.addEventListener("resize", function () { if (window.innerWidth > 1080) setMenu(false); });
  }

  /* Email form: a concept, so nothing is sent */
  var form = document.querySelector(".email-pill");
  var note = document.querySelector(".form-note");
  if (form && note) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = form.querySelector("input");
      var ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
      note.textContent = ok ? "Thanks! This is a concept page, so no email was sent." : "Please type a valid email address.";
      if (!ok) input.focus();
    });
  }

  /* Review slider */
  var track = document.querySelector(".track");
  if (track) {
    var cards = track.children;
    var prev = document.querySelector(".round.prev");
    var next = document.querySelector(".round.next");
    var cur = document.querySelector(".count .cur");
    var index = 0;
    function go(i) {
      index = Math.max(0, Math.min(cards.length - 1, i));
      var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      var x = index * (cards[0].getBoundingClientRect().width + gap);
      track.style.transform = "translateX(" + -x + "px)";
      prev.disabled = index === 0;
      next.disabled = index === cards.length - 1;
      cur.textContent = String(index + 1);
      Array.prototype.forEach.call(cards, function (c, n) { c.setAttribute("aria-hidden", String(n !== index)); });
    }
    prev.addEventListener("click", function () { go(index - 1); });
    next.addEventListener("click", function () { go(index + 1); });
    window.addEventListener("resize", function () { go(index); });
    go(0);
  }
})();
