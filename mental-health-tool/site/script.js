// Neuro Pulse concept page: menu, offer card, plan switch, demo notes and reveal on scroll.
(function () {
  var root = document.documentElement;
  var all = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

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
  document.getElementById('news').addEventListener('submit', function (e) {
    e.preventDefault();
    e.target.reset();
    say('Thank you. This is a design concept, so your email was not sent or saved.');
  });

  // Small-screen menu
  var bar = document.querySelector('.bar'), burger = document.querySelector('.burger');
  var set = function (open) { burger.setAttribute('aria-expanded', open ? 'true' : 'false'); };
  burger.addEventListener('click', function () { set(burger.getAttribute('aria-expanded') !== 'true'); });
  document.addEventListener('click', function (e) {
    if (!bar.contains(e.target) || e.target.closest('.menu a, .menu .btn')) set(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { set(false); burger.focus(); }
  });
  bar.addEventListener('focusout', function (e) {
    if (e.relatedTarget && !bar.contains(e.relatedTarget)) set(false);
  });

  // Offer card
  document.querySelector('.close').addEventListener('click', function () {
    document.getElementById('offer').classList.add('closed');
  });

  // Monthly or annual prices, annual is 15% lower
  var pick = function (mode) {
    all('.switch button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-mode') === mode ? 'true' : 'false'); });
    all('.price b').forEach(function (b) { b.textContent = b.getAttribute('data-' + mode); });
  };
  all('.switch button').forEach(function (b) {
    b.addEventListener('click', function () { pick(b.getAttribute('data-mode')); });
  });
  document.querySelector('.deal').addEventListener('click', function () { pick('annual'); });

  // Reveal on scroll, with a small stagger inside rows
  if (root.classList.contains('js')) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target, list = el.closest('.cards, .process, .collage, .plans');
        el.style.transitionDelay = (list ? Array.prototype.indexOf.call(list.children, el) * 80 : 0) + 'ms';
        el.classList.add('is-shown');
        setTimeout(function () { el.style.transitionDelay = ''; }, 1600);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    all('.reveal').forEach(function (el) { io.observe(el); });
  }
})();
