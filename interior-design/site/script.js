// Château Élise concept page: photo slider, video notes, sign-up demo and reveal on scroll.
(function () {
  var root = document.documentElement;

  // The arrows step through photos of the one project in the design
  var slides = Array.prototype.slice.call(document.querySelectorAll('.slides img'));
  var prev = document.querySelector('.prev'), next = document.querySelector('.next'), at = 0;
  var go = function (i) {
    at = i;
    slides.forEach(function (s, n) {
      s.classList.toggle('on', n === i);
      if (n === i) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true');
    });
    // Keep keyboard focus on a working arrow when one end is reached
    var active = document.activeElement;
    prev.disabled = i === 0;
    next.disabled = i === slides.length - 1;
    if (active === prev && prev.disabled) next.focus();
    if (active === next && next.disabled) prev.focus();
  };
  prev.addEventListener('click', function () { if (at > 0) go(at - 1); });
  next.addEventListener('click', function () { if (at < slides.length - 1) go(at + 1); });

  // The design has no video files, so the play buttons say so
  document.querySelectorAll('.play').forEach(function (btn) {
    btn.addEventListener('click', function () {
      btn.parentElement.querySelector('.play-note').textContent = 'This is a design concept, so there is no video to play yet.';
    });
  });

  // The form is a demo: nothing leaves the page
  var form = document.getElementById('signup');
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
