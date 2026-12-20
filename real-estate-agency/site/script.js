// Homora landing page: reveal on scroll, and the search form jumps to the listings.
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

  // Search: this is a concept, so it shows the hand-picked listings
  var form = document.querySelector(".search");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var target = document.getElementById("listings");
      if (target) target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    });
  }
})();
