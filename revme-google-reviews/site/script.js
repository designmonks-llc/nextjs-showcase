// Revme concept page: menu, booking note and reveal on scroll.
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

  // The booking button has no calendar behind it, so it says so
  var book = document.getElementById('book-btn');
  var note = document.querySelector('#book-note span');
  if (book && note) {
    book.addEventListener('click', function () { note.textContent = 'This is a concept page, so no call is booked.'; });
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
