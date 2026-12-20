(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Reveal on scroll, with a small stagger inside each group */
  var items = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
  items.forEach(function (el) {
    var group = el.parentElement;
    var siblings = Array.prototype.filter.call(group.children, function (c) { return c.hasAttribute("data-reveal"); });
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
    window.addEventListener("resize", function () { if (window.innerWidth > 1100) setMenu(false); });
  }

  /* FAQ accordion: one answer open at a time */
  var qas = Array.prototype.slice.call(document.querySelectorAll(".qa"));
  qas.forEach(function (qa) {
    var btn = qa.querySelector("button");
    var panel = qa.querySelector(".qa-a");
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      qas.forEach(function (other) {
        other.classList.remove("is-open");
        other.querySelector("button").setAttribute("aria-expanded", "false");
        other.querySelector(".qa-a").hidden = true;
      });
      if (!open) {
        qa.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
        panel.hidden = false;
      }
    });
  });

  /* Blog arrows scroll the track by one card */
  var track = document.querySelector(".blog-track");
  var arrows = Array.prototype.slice.call(document.querySelectorAll(".arrow-btn"));
  function updateArrows() {
    if (!track) return;
    var max = track.scrollWidth - track.clientWidth - 2;
    arrows.forEach(function (b) {
      var dir = Number(b.getAttribute("data-dir"));
      var off = dir < 0 ? track.scrollLeft <= 2 : track.scrollLeft >= max;
      b.disabled = off;
      var img = b.querySelector("img");
      img.src = off ? "img/icons/arrow-grey.svg" : "img/icons/arrow-white.svg";
    });
  }
  if (track) {
    arrows.forEach(function (b) {
      b.addEventListener("click", function () {
        var card = track.querySelector(".post");
        var step = card ? card.getBoundingClientRect().width + 32 : 400;
        track.scrollBy({ left: Number(b.getAttribute("data-dir")) * step, behavior: reduce ? "auto" : "smooth" });
      });
    });
    track.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);
    updateArrows();
  }

  /* Newsletter: a concept page, so nothing is sent */
  var form = document.querySelector(".news");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = form.querySelector("input");
      var msg = form.querySelector(".news-msg");
      var ok = input.value && input.checkValidity();
      msg.textContent = ok ? "Thanks. This is a concept page, so nothing was sent." : "Please enter a valid email address.";
      if (ok) input.value = "";
    });
  }
})();
