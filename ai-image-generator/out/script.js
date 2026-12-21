(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Logo marquee: a second copy of the row makes the loop seamless */
  var track = document.querySelector(".marquee-track");
  if (track && !reduce) {
    var copy = track.firstElementChild.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    track.appendChild(copy);
  } else if (track) {
    track.parentElement.style.overflowX = "auto";
  }

  /* Reveal on scroll, with a small stagger inside each group */
  var items = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
  items.forEach(function (el) {
    var siblings = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.hasAttribute("data-reveal"); });
    var i = siblings.indexOf(el);
    if (i > 0) el.style.setProperty("--d", Math.min(i, 5) * 0.07 + "s");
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
    window.addEventListener("resize", function () { if (window.innerWidth > 960) setMenu(false); });
  }

  /* FAQ: one answer open at a time */
  var qas = Array.prototype.slice.call(document.querySelectorAll(".qa"));
  qas.forEach(function (qa) {
    var btn = qa.querySelector("button");
    var answer = qa.querySelector(".answer");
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
        answer.hidden = false;
      }
    });
  });

  /* Testimonial arrows scroll the row by one card */
  var tTrack = document.querySelector(".t-track");
  var prev = document.querySelector(".t-prev");
  var next = document.querySelector(".t-next");
  function step() {
    var card = tTrack.querySelector(".t-card");
    return card ? card.getBoundingClientRect().width + 16 : 300;
  }
  function update() {
    var max = tTrack.scrollWidth - tTrack.clientWidth - 2;
    if (max <= 0) { prev.disabled = false; next.disabled = false; return; }
    prev.disabled = tTrack.scrollLeft <= 2;
    next.disabled = tTrack.scrollLeft >= max;
  }
  if (tTrack && prev && next) {
    prev.addEventListener("click", function () { tTrack.scrollBy({ left: -step(), behavior: reduce ? "auto" : "smooth" }); });
    next.addEventListener("click", function () { tTrack.scrollBy({ left: step(), behavior: reduce ? "auto" : "smooth" }); });
    tTrack.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }
})();
