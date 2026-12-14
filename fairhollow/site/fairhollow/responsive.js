/* Fairhollow — responsive + accessibility behaviour, loaded after the built bundle.
   - below 1200px: a menu button with a full-screen menu (aria-expanded, focus kept inside, Esc closes, scroll locked)
   - keeps the hero's word above its description on narrow screens (measures the description)
   - on narrow screens the survey drawing in The Land is framed tighter so its labels stay legible
   - skip link to the main content; reduced-motion: looping films hold still */
(function () {
  var NARROW = window.matchMedia("(max-width: 1199px)");
  var STACKED = window.matchMedia("(max-width: 1023px)");
  var REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)");

  function ready(fn) {
    // wait for React to hydrate the page before adding to it (React marks its nodes once it owns them)
    var tries = 0;
    (function check() {
      var nav = document.querySelector("header.nav");
      // effects run only once the whole page has hydrated: the hero's timeline then styles its veil
      var veil = document.querySelector("#top .hero-veil");
      var hydrated = nav && Object.keys(nav).some(function (k) { return k.indexOf("__react") === 0; }) && veil && veil.style.opacity !== "";
      if (hydrated || tries > 200) return fn();
      tries++;
      setTimeout(check, 50);
    })();
  }

  /* ---------------------------------------------------------------- skip link */
  function skipLink() {
    var main = document.querySelector("main");
    if (!main || document.querySelector(".fh-skip")) return;
    if (!main.id) main.id = "main";
    main.setAttribute("tabindex", "-1");
    var a = document.createElement("a");
    a.className = "fh-skip";
    a.href = "#the-land";
    a.textContent = "Skip to content";
    document.body.insertBefore(a, document.body.firstChild);
  }

  /* ---------------------------------------------------------------- menu */
  function menu() {
    var nav = document.querySelector("header.nav");
    if (!nav || nav.querySelector(".fh-menu-btn")) return;

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "fh-menu-btn";
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-controls", "fh-menu");
    btn.innerHTML = '<span class="fh-menu-label">Menu</span><span class="fh-bars" aria-hidden="true"></span>';

    var links = Array.prototype.slice.call(nav.querySelectorAll("nav a"));
    var panel = document.createElement("div");
    panel.className = "fh-menu";
    panel.id = "fh-menu";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-label", "Menu");
    panel.setAttribute("data-lenis-prevent", "");
    var html = '<nav aria-label="Sections"><ul>';
    links.forEach(function (l) {
      var label = (l.querySelector("span span") || l).textContent;
      html += '<li><a href="' + l.getAttribute("href") + '">' + label + "</a></li>";
    });
    html += "</ul></nav>";
    var when = nav.querySelector(":scope > div");
    var whenText = when ? when.querySelectorAll("span") : [];
    html += '<div class="fh-menu-foot">';
    if (whenText.length === 2) html += '<p class="fh-menu-when"><span>' + whenText[0].textContent + "</span>" + whenText[1].textContent + "</p>";
    html += '<a class="fh-menu-contact" href="#the-cup">Contact</a></div>';
    panel.innerHTML = html;

    // on phones the bar's own button is hidden: the menu carries the invitation
    var cta = document.createElement("a");
    cta.className = "fh-menu-cta";
    cta.href = "#membership";
    cta.textContent = "Request an introduction";
    var hook = nav.querySelector('a[href="#membership"] svg');
    if (hook) cta.insertBefore(hook.cloneNode(true), cta.firstChild);
    panel.insertBefore(cta, panel.querySelector(".fh-menu-foot"));

    nav.appendChild(btn);
    nav.appendChild(panel);

    var lastFocus = null;
    function focusables() {
      return [btn].concat(Array.prototype.slice.call(panel.querySelectorAll("a[href], button")));
    }
    function open() {
      lastFocus = document.activeElement;
      panel.classList.add("is-open");
      btn.setAttribute("aria-expanded", "true");
      btn.querySelector(".fh-menu-label").textContent = "Close";
      document.documentElement.classList.add("fh-menu-open");
      var first = panel.querySelector("a");
      if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 60);
    }
    function close(returnFocus) {
      panel.classList.remove("is-open");
      btn.setAttribute("aria-expanded", "false");
      btn.querySelector(".fh-menu-label").textContent = "Menu";
      document.documentElement.classList.remove("fh-menu-open");
      if (returnFocus) btn.focus({ preventScroll: true });
    }
    btn.addEventListener("click", function () {
      panel.classList.contains("is-open") ? close(true) : open();
    });
    panel.addEventListener("click", function (e) {
      var a = e.target.closest("a");
      if (a) close(false);
    });
    document.addEventListener("keydown", function (e) {
      if (!panel.classList.contains("is-open")) return;
      if (e.key === "Escape") {
        e.preventDefault();
        close(true);
      } else if (e.key === "Tab") {
        var f = focusables();
        var i = f.indexOf(document.activeElement);
        if (e.shiftKey && (i <= 0)) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && i === f.length - 1) {
          e.preventDefault();
          f[0].focus();
        }
      }
    });
    function onBreak() {
      if (!NARROW.matches) close(false);
    }
    NARROW.addEventListener ? NARROW.addEventListener("change", onBreak) : NARROW.addListener(onBreak);
  }

  /* ---------------------------------------------------------------- hero: the word above the description */
  function heroDesc() {
    var desc = document.querySelector("#top .hero-copy.flex");
    if (!desc) return;
    var set = function () {
      document.documentElement.style.setProperty("--fh-desc-h", desc.offsetHeight + "px");
    };
    set();
    if (window.ResizeObserver) new ResizeObserver(set).observe(desc);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(set);
  }

  /* ---------------------------------------------------------------- the land: the survey sheet, framed tighter */
  function survey() {
    var svg = document.querySelector("#the-land .land-panel-b svg");
    if (!svg) return;
    var full = svg.getAttribute("viewBox");
    var apply = function () {
      // the drawing and its labels sit between x 120–600 and y 128–690 of the 720 × 836 sheet
      svg.setAttribute("viewBox", STACKED.matches ? "100 112 520 600" : full);
    };
    apply();
    STACKED.addEventListener ? STACKED.addEventListener("change", apply) : STACKED.addListener(apply);
  }

  /* ---------------------------------------------------------------- reduced motion: films hold their first frame */
  function stillFilms() {
    if (!REDUCED.matches) return;
    var hold = function (v) {
      v.removeAttribute("autoplay");
      v.pause();
    };
    document.querySelectorAll("video").forEach(function (v) {
      hold(v);
      v.addEventListener("play", function () { hold(v); });
      // the hero's clip has no poster: show it once its first frame is there
      v.addEventListener("loadeddata", function () { v.style.opacity = "1"; });
    });
  }

  /* ---------------------------------------------------------------- the close: lines set with <br> keep a space when they rejoin */
  function softBreaks() {
    document.querySelectorAll(".hw-words p br").forEach(function (br) {
      var prev = br.previousSibling;
      if (prev && prev.nodeType === 3 && !/\s$/.test(prev.textContent)) prev.textContent += " ";
    });
  }

  /* ---------------------------------------------------------------- keyboard: the footer's links appear only at the
     end of the scroll; tabbing into them while they are still hidden brings the page to the end */
  function footerFocus() {
    var info = document.querySelector(".hw-info");
    if (!info) return;
    info.addEventListener("focusin", function () {
      if (parseFloat(getComputedStyle(info).opacity) < 0.5) window.scrollTo(0, document.documentElement.scrollHeight);
    });
  }

  function start() {
    softBreaks();
    footerFocus();
    skipLink();
    menu();
    heroDesc();
    survey();
    stillFilms();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { ready(start); });
  else ready(start);
})();
