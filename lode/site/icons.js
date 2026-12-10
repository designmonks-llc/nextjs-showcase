/* Lucide icons (lucide.dev, ISC licence), inlined so the page has no icon dependency.
   Usage: <i data-i="plus"></i> is replaced with the matching 24px stroke SVG. */
(function () {
  const P = d => `<path d="${d}"/>`;
  const I = {
    plus: P('M5 12h14') + P('M12 5v14'),
    x: P('M18 6 6 18') + P('m6 6 12 12'),
    'arrow-left': P('m12 19-7-7 7-7') + P('M19 12H5'),
    'arrow-right': P('M5 12h14') + P('m12 5 7 7-7 7'),
    'arrow-up-right': P('M7 7h10v10') + P('M7 17 17 7'),
    'corner-down-left': P('M20 4v7a4 4 0 0 1-4 4H4') + P('m9 10-5 5 5 5'),
    user: P('M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2') + '<circle cx="12" cy="7" r="4"/>',
    calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/>' + P('M16 2v4M8 2v4M3 10h18'),
    menu: P('M4 12h16') + P('M4 6h16') + P('M4 18h16'),
    phone: P('M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z'),
    'map-pin': P('M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0') + '<circle cx="12" cy="10" r="3"/>',
    clock: '<circle cx="12" cy="12" r="10"/>' + P('M12 6v6l4 2'),
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/>' + P('m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7'),
    'shield-check': P('M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z') + P('m9 12 2 2 4-4'),
    wrench: P('M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z'),
    banknote: '<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/>' + P('M6 12h.01M18 12h.01'),
    /* filled brand glyphs */
    facebook: 'F|<path d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v7h4v-7H16l.6-4h-3.1V9c0-.6.4-1 1-1z"/>',
    instagram: 'F|<path fill-rule="evenodd" d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm5 5.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zm0 2a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zm5.5-4.2a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z"/>',
    youtube: 'F|<path fill-rule="evenodd" d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3z"/>',
    /* sharp text-CTA arrow: the return arrow flipped horizontally, square ends */
    'arrow-cta': 'S|<path d="M5 4v11h14"/><path d="m14 10 5 5-5 5"/>'
  };
  document.querySelectorAll('i[data-i]').forEach(el => {
    let body = I[el.dataset.i]; if (!body) return;
    // F| filled glyph, S| sharp stroke, G| heavy geometric stroke; default Lucide line
    let attrs = 'fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"';
    if (body.startsWith('F|')) attrs = 'fill="currentColor" stroke="none"';
    if (body.startsWith('S|')) attrs = 'fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square" stroke-linejoin="miter"';
    if (body.startsWith('G|')) attrs = 'fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="square" stroke-linejoin="miter"';
    body = body.replace(/^[FSG]\|/, '');
    el.outerHTML = `<svg class="ic ${el.className}" viewBox="0 0 24 24" ${attrs} aria-hidden="true">${body}</svg>`;
  });
})();
