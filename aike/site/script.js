// Aike concept page: menus, demo notes and reveal on scroll.
(function () {
  var root = document.documentElement;
  var all = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

  // Short notes for the parts that a design concept cannot do
  var toast = document.getElementById('toast'), timer;
  all('[data-note]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      clearTimeout(timer);
      toast.textContent = btn.getAttribute('data-note');
      toast.classList.add('on');
      timer = setTimeout(function () { toast.classList.remove('on'); }, 5000);
    });
  });

  // The E-bikes list and the small-screen menu open and close the same way
  var bar = document.querySelector('.bar'), burger = document.querySelector('.burger'), drop = document.querySelector('.drop > button');
  var set = function (btn, open) { btn.setAttribute('aria-expanded', open ? 'true' : 'false'); };
  var isOpen = function (btn) { return btn.getAttribute('aria-expanded') === 'true'; };
  [burger, drop].forEach(function (btn) {
    btn.addEventListener('click', function () { set(btn, !isOpen(btn)); });
  });
  var closeAll = function () { set(burger, false); set(drop, false); };
  document.addEventListener('click', function (e) {
    if (e.target.closest('.menu a')) { closeAll(); return; }
    if (!e.target.closest('.drop')) set(drop, false);
    if (!bar.contains(e.target)) closeAll();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var btn = isOpen(drop) ? drop : isOpen(burger) ? burger : null;
    if (btn) { set(btn, false); btn.focus(); }
  });
  bar.addEventListener('focusout', function (e) {
    if (e.relatedTarget && !bar.contains(e.relatedTarget)) closeAll();
  });

  // Reveal on scroll, with a small stagger inside rows
  if (root.classList.contains('js')) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target, list = el.closest('.pills, .stats, .gallery ul');
        el.style.transitionDelay = (list ? Array.prototype.indexOf.call(list.children, el) * 80 : 0) + 'ms';
        el.classList.add('seen');
        setTimeout(function () { el.style.transitionDelay = ''; }, 1400);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    all('.reveal').forEach(function (el) { io.observe(el); });
  }
})();
