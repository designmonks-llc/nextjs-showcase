// Monks HR concept page: menu, demo notes and reveal on scroll.
(function () {
  var root = document.documentElement;

  // Small screens: the links open below the bar
  var nav = document.querySelector('.nav'), menu = document.querySelector('.menu');
  var open = function (on) {
    nav.classList.toggle('open', on);
    menu.setAttribute('aria-expanded', String(on));
  };
  menu.addEventListener('click', function () { open(!nav.classList.contains('open')); });
  nav.querySelector('nav').addEventListener('click', function (e) { if (e.target.closest('a')) open(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { open(false); menu.focus(); }
  });
  document.addEventListener('click', function (e) { if (!nav.contains(e.target)) open(false); });

  // Buttons without a page behind them say so
  var toast = document.querySelector('.toast'), timer;
  document.querySelectorAll('[data-note]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      toast.textContent = btn.dataset.note;
      toast.classList.add('on');
      clearTimeout(timer);
      timer = setTimeout(function () { toast.classList.remove('on'); }, 4000);
    });
  });

  // Reveal on scroll, with a small stagger inside grids
  if (root.classList.contains('js')) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target, parent = el.parentElement;
        var index = parent.classList.contains('grid') ? Array.prototype.indexOf.call(parent.children, el) : 0;
        el.style.transitionDelay = (index % 3) * 90 + 'ms';
        el.classList.add('in');
        setTimeout(function () { el.style.transitionDelay = ''; }, 1400);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  }
})();
