// Fee. landing page: reveal on scroll, carousel arrows, save (heart) and buy buttons.
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.classList.add("js");

  // Reveal on scroll, with a small stagger for siblings that enter together
  var items = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      var batch = entries.filter(function (e) { return e.isIntersecting; });
      batch.forEach(function (e, i) {
        e.target.style.setProperty("--d", Math.min(i * 0.08, 0.32) + "s");
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }

  // Carousel arrows scroll their track by one card
  document.querySelectorAll("[data-scroll]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var track = document.getElementById(btn.getAttribute("data-scroll"));
      if (!track) return;
      var card = track.firstElementChild;
      var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      var step = card ? card.getBoundingClientRect().width + gap : track.clientWidth * 0.8;
      track.scrollBy({ left: step * Number(btn.getAttribute("data-dir")), behavior: reduce ? "auto" : "smooth" });
    });
  });

  // Save buttons toggle
  document.querySelectorAll(".heart").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var on = btn.getAttribute("aria-pressed") !== "true";
      btn.setAttribute("aria-pressed", String(on));
    });
  });

  // Buy buttons: a small bag counter in the header, for the concept
  var count = 0;
  var badge = document.querySelector(".bag-count");
  document.querySelectorAll(".buy, .glow-buy").forEach(function (btn) {
    var label = btn.textContent;
    btn.addEventListener("click", function () {
      count += 1;
      if (badge) { badge.hidden = false; badge.textContent = String(count); }
      btn.textContent = "Added to bag";
      clearTimeout(btn._t);
      btn._t = setTimeout(function () { btn.textContent = label; }, 1600);
    });
  });
})();
