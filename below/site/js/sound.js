/* The sound of the dive, made on the spot: waves at the surface, a deep hum that gets darker as you go down, bubbles while she swims
   and a heartbeat from the free fall on. Off until someone presses the button. */
(() => {
  const b = document.querySelector('#sound'); if (!b || !(window.AudioContext || window.webkitAudioContext)) { if (b) b.hidden = true; return; }
  let ac = null, out, hum, humLow, wave, waveBand, on = false, beat = 0, pop = 0, last = 0, u0 = 0; const clamp = (v, a = 0, c = 1) => Math.min(c, Math.max(a, v)), lerp = (a, c, t) => a + (c - a) * t;
  function build() {
    ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = 0; const soft = ac.createDynamicsCompressor(); soft.threshold.value = -18; soft.ratio.value = 6; out.connect(soft).connect(ac.destination);
    const n = ac.sampleRate * 8, brown = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = brown.getChannelData(c); let v = 0; for (let i = 0; i < n; i++) { v = (v + (Math.random() * 2 - 1) * .02) / 1.02; d[i] = v * 3.4; } const k = Math.round(ac.sampleRate * .6); for (let i = 0; i < k; i++) { const t = i / k; d[i] = d[i] * t + d[n - k + i] * (1 - t); } }
    const loop = rate => { const s = ac.createBufferSource(); s.buffer = brown; s.loop = true; s.loopEnd = 8 - .6; s.playbackRate.value = rate; s.start(); return s; };
    humLow = ac.createBiquadFilter(); humLow.type = 'lowpass'; humLow.frequency.value = 600; humLow.Q.value = .4; hum = ac.createGain(); hum.gain.value = .2; loop(.8).connect(humLow).connect(hum).connect(out);
    waveBand = ac.createBiquadFilter(); waveBand.type = 'bandpass'; waveBand.frequency.value = 700; waveBand.Q.value = .5; wave = ac.createGain(); wave.gain.value = 0; loop(1.6).connect(waveBand).connect(wave).connect(out);
  }
  const tone = (t, f0, f1, len, g, type = 'sine') => { const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + Math.min(.03, len * .3)); a.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(a).connect(out); o.start(t); o.stop(t + len + .02); };
  // how deep each part of the page sounds, 0 is open air
  const DEEP = { boat: 0, places: 0, globe: 12, events: 9, questions: 14, book: 24, contact: 24 }, zones = [...document.querySelectorAll('main > section, .cave > section, .cave > .foot')];
  function step() {
    if (!on) return; setTimeout(step, 120); const t = ac.currentTime, z = zones.filter(q => q.getBoundingClientRect().top < innerHeight * (q.id === 'events' ? -.3 : .5)).pop() || zones[0], d = z.id === 'dive' ? window.dive.depth : DEEP[z.id] || 0, k = clamp(d / 30), air = 1 - clamp(d / 3), v = Math.abs(scrollY - u0); u0 = scrollY;
    humLow.frequency.setTargetAtTime(lerp(620, 150, k ** .6), t, .5); hum.gain.setTargetAtTime(lerp(.05, .34, Math.min(1, k * 2.2 + (1 - air) * .3)), t, .6); wave.gain.setTargetAtTime(air * (.18 + .15 * (Math.sin(t * .55) + Math.sin(t * .31 + 1)) * .5) + .012, t, .5); waveBand.frequency.setTargetAtTime(620 + 260 * Math.sin(t * .4), t, .6);
    if (z.id === 'dive' && d > 22 && t > beat) { const bpm = lerp(70, 42, clamp((d - 22) / 8)); tone(t + .02, 62, 38, .22, .5); tone(t + .27, 54, 34, .20, .3); beat = t + 60 / bpm; }
    if (d > 1 && v > 6 && t > pop) { const n = 1 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) { const f = 320 + Math.random() * 620; tone(t + i * (.05 + Math.random() * .07), f, f * 1.7, .07 + Math.random() * .05, .035); } pop = t + .25 + Math.random() * .7; }
  }
  b.addEventListener('click', () => { on = !on; b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Turn the sound off' : 'Turn the sound on'); if (!ac) build(); ac.resume(); out.gain.cancelScheduledValues(ac.currentTime); out.gain.setTargetAtTime(on ? .8 : 0, ac.currentTime, on ? .5 : .15); if (on) step(); else setTimeout(() => !on && ac.suspend(), 900); });
  document.addEventListener('visibilitychange', () => { if (!ac || !on) return; if (document.hidden) ac.suspend(); else ac.resume(); }); window.diveSound = { get ctx() { return ac; }, get out() { return out; } };
})();
