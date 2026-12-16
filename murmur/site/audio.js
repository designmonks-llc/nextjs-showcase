// The sound engine. Every sound is synthesised live with the Web Audio API: no audio files.
// One event clock schedules what you hear and reports the same events to the visuals (drops, clacks, waves),
// so the floor ripples exactly when the sound happens.

const wall = () => performance.now() / 1000;
const rate = (perSec) => -Math.log(1 - Math.random()) / perSec; // poisson spacing

export function createEngine(ids, onEvent) {
  let ac = null, master = null, playing = false;
  const voice = {}; // per sound: gain, tone, pan, meter, and what its scheduler needs
  const BUF = {};
  const levels = Object.fromEntries(ids.map((id) => [id, 0])); // what the room asks for: distance x trim
  const meter = Object.fromEntries(ids.map((id) => [id, 0])); // what is actually heard, 0..1

  const atAudio = (t) => ac.currentTime + (t - wall());
  const filt = (type, freq, q = 0.7) => {
    const f = ac.createBiquadFilter();
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    return f;
  };
  const amp = (v) => {
    const a = ac.createGain();
    a.gain.value = v;
    return a;
  };
  const chain = (...n) => {
    for (let i = 0; i < n.length - 1; i++) n[i].connect(n[i + 1]);
    return n[n.length - 1];
  };
  function noiseBuffer(kind) {
    const len = ac.sampleRate * 4, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === "white") d[i] = w;
      else if (kind === "pink") {
        // Paul Kellet's pink noise filter
        b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
        b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
        d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
        b6 = w * 0.115926;
      } else {
        last = (last + 0.02 * w) / 1.02; // brown: integrated white noise
        d[i] = last * 3.5;
      }
    }
    return buf;
  }
  const loop = (kind) => {
    const s = ac.createBufferSource();
    s.buffer = BUF[kind];
    s.loop = true;
    s.start(0, Math.random() * 3);
    return s;
  };
  // a short burst of noise through a filter, with a fast attack and decay: drops, crackles, clacks
  function burst(out, at, { kind = "white", type = "bandpass", freq = 2000, q = 1, peak = 0.3, len = 0.02 }) {
    const s = ac.createBufferSource();
    s.buffer = BUF[kind];
    const e = ac.createGain();
    e.gain.setValueAtTime(0, at);
    e.gain.linearRampToValueAtTime(peak, at + 0.002);
    e.gain.exponentialRampToValueAtTime(0.0001, at + len);
    chain(s, filt(type, freq, q), e, out);
    s.start(at, Math.random() * 3, len + 0.05);
  }

  const build = {
    rain(v) {
      chain(loop("pink"), filt("highpass", 450), filt("lowpass", 8000), amp(0.55), v.out);
    },
    wind(v) {
      v.band = filt("bandpass", 420, 0.9);
      v.gust = amp(0.5);
      chain(loop("pink"), v.band, v.gust, v.out);
      v.whistle = filt("bandpass", 1300, 9);
      chain(loop("white"), v.whistle, amp(0.05), v.gust);
    },
    fire(v) {
      chain(loop("brown"), filt("lowpass", 320), amp(0.55), v.out);
      chain(loop("white"), filt("highpass", 4200), amp(0.018), v.out);
    },
    sea(v) {
      v.lp = filt("lowpass", 300);
      v.swell = amp(0.2);
      chain(loop("brown"), v.lp, v.swell, v.out);
      v.foam = amp(0);
      chain(loop("white"), filt("highpass", 2200), v.foam, v.out);
    },
    train(v) {
      chain(loop("brown"), filt("lowpass", 130), amp(0.9), v.out);
      chain(loop("pink"), filt("bandpass", 320, 0.8), amp(0.12), v.out);
    },
    drone(v) {
      const lp = filt("lowpass", 520, 1.2);
      for (const [type, f, a] of [["sawtooth", 55, 0.16], ["sawtooth", 55.35, 0.16], ["triangle", 82.6, 0.22], ["sine", 110.2, 0.08]]) {
        const o = ac.createOscillator();
        o.type = type; o.frequency.value = f;
        chain(o, amp(a), lp);
        o.start();
      }
      const lfo = ac.createOscillator(), depth = amp(260);
      lfo.frequency.value = 0.045;
      chain(lfo, depth, lp.frequency);
      lfo.start();
      chain(lp, amp(0.7), v.out);
    },
  };

  function start() {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    for (const k of ["white", "pink", "brown"]) BUF[k] = noiseBuffer(k);
    // the room: a short generated reverb around everything, then a gentle limiter
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4;
    master = amp(0.8);
    chain(comp, master, ac.destination);
    const bus = amp(1), wet = amp(0.22), verb = ac.createConvolver();
    const ir = ac.createBuffer(2, ac.sampleRate * 2.6, ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    }
    verb.buffer = ir;
    bus.connect(comp);
    chain(bus, verb, wet, comp);
    for (const id of ids) {
      const v = (voice[id] = { out: amp(1), gain: amp(0), tone: filt("lowpass", 16000, 0.5), pan: ac.createStereoPanner(), meter: ac.createAnalyser() });
      v.meter.fftSize = 256;
      v.buf = new Float32Array(v.meter.fftSize);
      chain(v.out, v.gain, v.tone, v.pan, bus);
      v.tone.connect(v.meter);
      build[id](v);
    }
  }

  // ---- the event clock ----
  const st = { rainNext: 0, crackNext: 0, popNext: 0, seaNext: 0, clackNext: 0, windNext: 0, gust: 0.6 };
  function schedule() {
    const now = wall(), until = now + 0.15, v = voice, sound = playing && ac;
    const on = (id) => levels[id] > 0.01;
    while (st.rainNext < until) {
      st.rainNext = Math.max(st.rainNext, now) + rate(38);
      if (!on("rain")) continue;
      const peak = 0.05 + Math.random() * 0.22;
      if (sound) burst(v.rain.out, atAudio(st.rainNext), { freq: 2200 + Math.random() * 5000, q: 2.5, peak, len: 0.008 + Math.random() * 0.02 });
      if (Math.random() < 0.6) onEvent("rain", st.rainNext, peak / 0.27);
    }
    while (st.crackNext < until) {
      st.crackNext = Math.max(st.crackNext, now) + rate(9);
      if (!on("fire")) continue;
      const peak = 0.15 + Math.random() * 0.5;
      if (sound) burst(v.fire.out, atAudio(st.crackNext), { type: "highpass", freq: 1200 + Math.random() * 2200, peak, len: 0.004 + Math.random() * 0.012 });
      onEvent("fire", st.crackNext, peak / 0.65);
    }
    while (st.popNext < until) {
      st.popNext = Math.max(st.popNext, now) + rate(0.45);
      if (!on("fire")) continue;
      if (sound) burst(v.fire.out, atAudio(st.popNext), { kind: "brown", type: "lowpass", freq: 700, peak: 0.9, len: 0.05 });
      onEvent("pop", st.popNext, 1);
    }
    // sea: one wave every 7 to 12 s; the swell opens the filter, the foam hisses at the crest
    if (st.seaNext < until) {
      const t = Math.max(st.seaNext, now), dur = 7 + Math.random() * 5, crest = t + dur * 0.42;
      if (on("sea")) onEvent("wave", t, dur);
      if (sound) {
        const a = atAudio(t), c = atAudio(crest), e = atAudio(t + dur);
        v.sea.lp.frequency.setValueAtTime(260, a); v.sea.lp.frequency.linearRampToValueAtTime(1500, c); v.sea.lp.frequency.linearRampToValueAtTime(260, e);
        v.sea.swell.gain.setValueAtTime(0.18, a); v.sea.swell.gain.linearRampToValueAtTime(1, c); v.sea.swell.gain.linearRampToValueAtTime(0.18, e);
        v.sea.foam.gain.setValueAtTime(0, a); v.sea.foam.gain.linearRampToValueAtTime(0.05, c + 0.4); v.sea.foam.gain.linearRampToValueAtTime(0, c + 2.6);
      }
      st.seaNext = t + dur * 0.8;
    }
    // train: "ta-tak" over the rail joints, about once a second
    while (st.clackNext < until) {
      st.clackNext = Math.max(st.clackNext, now) + 1.05 + (Math.random() - 0.5) * 0.04;
      if (!on("train")) continue;
      for (const off of [0, 0.15]) {
        const t = st.clackNext + off;
        if (sound) {
          burst(v.train.out, atAudio(t), { freq: 900, q: 2, peak: 0.5, len: 0.05 });
          burst(v.train.out, atAudio(t), { kind: "brown", type: "lowpass", freq: 160, peak: 1.4, len: 0.09 });
        }
        onEvent("clack", t, off ? 0.7 : 1);
      }
    }
    // wind: the gusts wander
    if (st.windNext < until) {
      st.windNext = Math.max(st.windNext, now) + 1.6 + Math.random() * 2;
      st.gust = 0.25 + Math.random() * 0.75;
      if (sound) {
        const a = atAudio(st.windNext);
        v.wind.band.frequency.setTargetAtTime(240 + Math.random() * 700, a, 1.2);
        v.wind.gust.gain.setTargetAtTime(st.gust, a, 1.4);
        v.wind.whistle.frequency.setTargetAtTime(900 + Math.random() * 1200, a, 2);
      }
    }
  }
  setInterval(schedule, 50);

  return {
    get started() { return !!ac; },
    get playing() { return playing; },
    get gust() { return st.gust; },
    meter,
    play() {
      if (!ac) start();
      if (ac.state === "suspended") ac.resume();
      playing = true;
    },
    pause() {
      playing = false;
      ac?.suspend();
    },
    volume(v) {
      if (master) master.gain.setTargetAtTime(v * 0.8, ac.currentTime, 0.05);
    },
    // per frame: where each sound sits (level 0..1, pan -1..1) and its tone (0 dark .. 1 open)
    set(id, level, pan, tone) {
      levels[id] = level;
      const v = voice[id];
      if (!v) return;
      const t = ac.currentTime;
      v.gain.gain.setTargetAtTime(level, t, 0.06);
      v.pan.pan.setTargetAtTime(pan, t, 0.06);
      v.tone.frequency.setTargetAtTime(300 * Math.pow(16000 / 300, tone), t, 0.08);
    },
    // per frame: how loud each sound really is right now (RMS, eased), for the visuals
    measure() {
      for (const id of ids) {
        const v = voice[id];
        if (!v || !playing) { meter[id] *= 0.9; continue; }
        v.meter.getFloatTimeDomainData(v.buf);
        let s = 0;
        for (let i = 0; i < v.buf.length; i++) s += v.buf[i] * v.buf[i];
        const rms = Math.min(1, Math.sqrt(s / v.buf.length) * 6);
        meter[id] += (rms - meter[id]) * (rms > meter[id] ? 0.5 : 0.12);
      }
    },
  };
}
