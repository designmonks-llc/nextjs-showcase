// BeSound Balance concept page: reveal on scroll, mobile menu, colour picker, FAQ and demo forms.
(function () {
  var root = document.documentElement;
  root.classList.add("js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Reveal on scroll, with a small stagger inside each group
  var items = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
  var groups = new Map();
  items.forEach(function (el) {
    var key = el.parentElement;
    var n = groups.get(key) || 0;
    el.style.setProperty("--d", (n * 0.08).toFixed(2) + "s");
    groups.set(key, n + 1);
  });
  if (reduce.matches || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }

  // Mobile menu
  var menuBtn = document.querySelector(".menu-btn");
  var menu = document.getElementById("mobile-nav");
  function setMenu(open) {
    if (!menuBtn || !menu) return;
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.hidden = !open;
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () {
      setMenu(menuBtn.getAttribute("aria-expanded") !== "true");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        menuBtn.focus();
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 1100) setMenu(false);
    });
  }

  // Colour picker swaps the product view
  var productImg = document.getElementById("product-img");
  document.querySelectorAll('.swatch input[name="color"]').forEach(function (input) {
    input.addEventListener("change", function () {
      if (!productImg || !input.checked) return;
      var src = input.getAttribute("data-img");
      var alt = "BeSound Balance in " + input.getAttribute("data-name");
      if (reduce.matches) {
        productImg.src = src;
        productImg.alt = alt;
        return;
      }
      productImg.classList.add("is-fading");
      window.setTimeout(function () {
        productImg.src = src;
        productImg.alt = alt;
        productImg.classList.remove("is-fading");
      }, 220);
    });
  });

  // Demo cart buttons
  var cartNote = document.querySelector(".cart-note");
  document.querySelectorAll("[data-cart]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (!cartNote) return;
      cartNote.textContent = "This is a concept page, so there is no real cart or checkout.";
      if (!btn.closest(".product-info")) cartNote.scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth", block: "center" });
    });
  });

  // FAQ accordion
  document.querySelectorAll(".qa").forEach(function (qa) {
    var btn = qa.querySelector("button");
    var answer = qa.querySelector(".answer");
    var icon = btn && btn.querySelector("img");
    if (!btn || !answer) return;
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      answer.hidden = !open;
      qa.classList.toggle("is-open", open);
      if (icon) icon.src = open ? "img/minus.svg" : "img/plus.svg";
    });
  });

  // Newsletter demo
  var form = document.querySelector(".newsletter");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var note = form.querySelector(".news-note");
      var email = form.querySelector("input[type=email]");
      if (!note || !email) return;
      if (!email.value || !email.checkValidity()) {
        note.textContent = "Please enter a valid email address.";
        email.focus();
        return;
      }
      note.textContent = "Thanks. This is a concept page, so no email was sent or stored.";
      form.reset();
    });
  }
})();
