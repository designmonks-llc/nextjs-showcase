// EchoWay concept page: menu, trailer note, sign-up demo and reveal on scroll.
(function () {
  var root = document.documentElement;

  // Mobile menu
  var btn = document.querySelector('.menu-btn');
  var links = document.getElementById('nav-links');
  var setOpen = function (open) {
    btn.setAttribute('aria-expanded', String(open));
    links.classList.toggle('open', open);
  };
  btn.addEventListener('click', function () { setOpen(btn.getAttribute('aria-expanded') !== 'true'); });
  links.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { setOpen(false); btn.focus(); }
  });

  // The design has no video file, so the play button says so
  document.querySelector('.play').addEventListener('click', function () {
    document.getElementById('trailer-note').textContent = 'This is a design concept, so there is no trailer to play yet.';
  });

  // The form is a demo: nothing leaves the page
  var form = document.getElementById('join-form');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    form.reset();
    document.getElementById('form-note').textContent = 'Thanks! This is a design concept, so nothing was sent or saved.';
  });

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
