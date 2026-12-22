// Innovibe concept page: menu, reveal on scroll and the phone guest strip.
(function () {
  var root = document.documentElement;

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
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { setOpen(false); btn.focus(); }
    });
  }

  // Guest strip on phones: start on the middle guest and let the keyboard scroll it
  var gallery = document.querySelector('.gallery');
  if (gallery) {
    var phone = window.matchMedia('(max-width: 600px)');
    var place = function () {
      if (phone.matches) {
        gallery.tabIndex = 0;
        gallery.scrollLeft = (gallery.scrollWidth - gallery.clientWidth) / 2;
      } else {
        gallery.removeAttribute('tabindex');
      }
    };
    phone.addEventListener('change', place);
    place();
  }

  // Reveal on scroll, with a small stagger inside grids
  if (root.classList.contains('js')) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var parent = el.parentElement;
        var index = parent.classList.contains('grid') ? Array.prototype.indexOf.call(parent.children, el) : 0;
        el.style.transitionDelay = Math.min(index, 5) * 80 + 'ms';
        el.classList.add('in');
        setTimeout(function () { el.style.transitionDelay = ''; }, 1400);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  }
})();
