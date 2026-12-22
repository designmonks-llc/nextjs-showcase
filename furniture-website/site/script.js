// Ekoa concept page: product slider, photo viewer, page search, demo notes and reveal on scroll.
(function () {
  var root = document.documentElement;
  var all = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };
  var calm = function () { return matchMedia('(prefers-reduced-motion: reduce)').matches; };

  // Short notes for the parts that a design concept cannot do
  var toast = document.getElementById('toast'), timer;
  var say = function (text) {
    clearTimeout(timer);
    toast.textContent = text;
    toast.classList.add('on');
    timer = setTimeout(function () { toast.classList.remove('on'); }, 5000);
  };
  all('[data-note]').forEach(function (btn) {
    btn.addEventListener('click', function () { say(btn.getAttribute('data-note')); });
  });

  // Product slider: a normal scroll area, moved one card at a time by the arrows
  var track = document.getElementById('track');
  var prev = document.querySelector('.prev'), next = document.querySelector('.next');
  var sync = function () {
    var max = track.scrollWidth - track.clientWidth, active = document.activeElement;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= max - 2;
    // Keep keyboard focus on a working arrow when one end is reached
    if (active === prev && prev.disabled && !next.disabled) next.focus();
    if (active === next && next.disabled && !prev.disabled) prev.focus();
  };
  var move = function (dir) {
    var card = track.querySelector('.card');
    track.scrollBy({ left: dir * (card.offsetWidth + 12), behavior: calm() ? 'auto' : 'smooth' });
  };
  prev.addEventListener('click', function () { move(-1); });
  next.addEventListener('click', function () { move(1); });
  track.addEventListener('scroll', sync, { passive: true });
  addEventListener('resize', sync);
  sync();

  // Photo viewer for the slider and the gallery
  var viewer = document.getElementById('viewer');
  var photo = viewer.querySelector('img'), title = document.getElementById('viewer-name');
  var pieces = all('[data-view]');
  var nameOf = function (btn) { return btn.getAttribute('aria-label').replace('View ', ''); };
  pieces.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var small = btn.querySelector('.shot img');
      photo.width = small.getAttribute('width');
      photo.height = small.getAttribute('height');
      photo.src = btn.getAttribute('data-view');
      photo.alt = btn.getAttribute('data-alt');
      title.textContent = nameOf(btn);
      viewer.showModal();
    });
  });
  viewer.querySelector('.close').addEventListener('click', function () { viewer.close(); });
  viewer.addEventListener('click', function (e) { if (e.target === viewer) viewer.close(); });

  // Search looks through the pieces on this page and moves to the first match
  var form = document.getElementById('search');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var q = form.q.value.trim().toLowerCase();
    if (!q) { form.q.focus(); return; }
    var hit = pieces.filter(function (btn) { return nameOf(btn).toLowerCase().indexOf(q) > -1; })[0];
    if (!hit) { say('No piece on this page matches that search.'); return; }
    hit.focus({ preventScroll: true });
    hit.scrollIntoView({ block: 'center', inline: 'center', behavior: calm() ? 'auto' : 'smooth' });
    say('Found: ' + nameOf(hit));
  });

  // Reveal on scroll, with a small stagger inside grids
  if (root.classList.contains('js')) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target, parent = el.parentElement;
        var index = parent.classList.contains('grid') ? Array.prototype.indexOf.call(parent.children, el) % 3 : el.classList.contains('b') ? 2 : 0;
        el.style.transitionDelay = index * 90 + 'ms';
        el.classList.add('in');
        setTimeout(function () { el.style.transitionDelay = ''; }, 1400);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    all('.reveal').forEach(function (el) { io.observe(el); });
  }
})();
