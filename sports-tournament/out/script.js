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

  /* Highlight arrows swap the big and the small photo */
  var media = document.querySelector(".hl-media");
  function swap() {
    var big = media.querySelector(".hl-big img");
    var small = media.querySelector(".hl-small img");
    function doSwap() {
      var b = { src: big.src, alt: big.alt }, s = { src: small.src, alt: small.alt };
      big.src = s.src; big.alt = s.alt; small.src = b.src; small.alt = b.alt;
      media.classList.remove("is-swapping");
    }
    if (reduce) { doSwap(); return; }
    media.classList.add("is-swapping");
    setTimeout(doSwap, 250);
  }
  if (media) {
    document.querySelector(".hl-prev").addEventListener("click", swap);
    document.querySelector(".hl-next").addEventListener("click", swap);
  }

  /* FAQ: one answer open at a time */
  var qas = Array.prototype.slice.call(document.querySelectorAll(".qa"));
  qas.forEach(function (qa) {
    var btn = qa.querySelector("button");
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      qas.forEach(function (other) {
        other.classList.remove("is-open");
        other.querySelector("button").setAttribute("aria-expanded", "false");
        other.querySelector(".answer").hidden = true;
      });
      if (!open) {
        qa.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
        qa.querySelector(".answer").hidden = false;
      }
    });
  });
})();
