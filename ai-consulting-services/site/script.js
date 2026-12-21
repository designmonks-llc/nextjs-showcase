// Curelytics concept page: menu, reveal on scroll, sliders, video and form notes.
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && 'IntersectionObserver' in window) root.classList.add('js');

  // Mobile menu
  var btn = document.querySelector('.menu-btn');
  var links = document.getElementById('nav-links');
  if (btn && links) {
    var setOpen = function (open) {
      btn.setAttribute('aria-expanded', String(open));
      links.classList.toggle('open', open);
    };
    btn.addEventListener('click', function () { setOpen(btn.getAttribute('aria-expanded') !== 'true'); });
    links.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  }

  // Reveal on scroll, with a small stagger inside grids
  if (root.classList.contains('js')) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var parent = el.parentElement;
        var index = parent && parent.classList.contains('grid') ? Array.prototype.indexOf.call(parent.children, el) : 0;
        el.style.transitionDelay = Math.min(index, 5) * 80 + 'ms';
        el.classList.add('in');
        el.addEventListener('transitionend', function clear() { el.style.transitionDelay = ''; el.removeEventListener('transitionend', clear); });
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  }

  // Sliders: arrows scroll one card, the bar shows the visible part
  document.querySelectorAll('[data-slider]').forEach(function (slider) {
    var track = slider.querySelector('.track');
    var prev = slider.querySelector('.prev');
    var next = slider.querySelector('.next');
    var fill = slider.querySelector('.bar span');
    if (!track || !prev || !next || !fill) return;
    var step = function () {
      var first = track.firstElementChild;
      var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      return first ? first.getBoundingClientRect().width + gap : track.clientWidth;
    };
    var update = function () {
      var max = track.scrollWidth - track.clientWidth;
      if (max <= 2) {
        prev.disabled = true;
        next.disabled = true;
        fill.style.width = '';
        fill.style.left = '';
        return;
      }
      var ratio = track.clientWidth / track.scrollWidth;
      var progress = Math.min(Math.max(track.scrollLeft / max, 0), 1);
      fill.style.width = ratio * 100 + '%';
      fill.style.left = progress * (1 - ratio) * 100 + '%';
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= max - 2;
    };
    var go = function (dir) {
      track.scrollBy({ left: dir * step(), behavior: reduce ? 'auto' : 'smooth' });
    };
    prev.addEventListener('click', function () { go(-1); });
    next.addEventListener('click', function () { go(1); });
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('load', update);
    update();
  });

  // Play button: this concept has no video file
  var play = document.querySelector('.play');
  var note = document.querySelector('.play-note');
  if (play && note) {
    var timer;
    play.addEventListener('click', function () {
      note.textContent = 'Concept preview. No video is attached.';
      note.classList.add('show');
      clearTimeout(timer);
      timer = setTimeout(function () { note.classList.remove('show'); }, 2600);
    });
  }

  // Newsletter: nothing is sent from a concept page
  var form = document.querySelector('.news');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var out = form.querySelector('.form-note');
      if (out) out.textContent = 'This is a concept page, so no email was sent.';
    });
  }
})();
