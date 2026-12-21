// NestCRM concept page: menu, reveal on scroll, video note.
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
    var items = document.querySelectorAll('.reveal');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var parent = el.parentElement;
        var index = parent ? Array.prototype.indexOf.call(parent.children, el) : 0;
        el.style.transitionDelay = Math.min(index, 5) * 70 + 'ms';
        el.classList.add('in');
        el.addEventListener('transitionend', function clear() { el.style.transitionDelay = ''; el.removeEventListener('transitionend', clear); });
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }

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
})();
