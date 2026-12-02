/* Synthetic sound layer (off by default). Ticks when a sample crosses the reading
   head; a quiet drone per landscape class; NEGATIVE muffles the sound. It is a
   sonification of the instrument's state, not a field recording. */
const AU = { ctx: null, master: null, filter: null, voices: [], timer: null, grammar: null };
function audioInit() {
  if (AU.ctx) return true;
  try {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    AU.ctx = new AC(); AU.filter = AU.ctx.createBiquadFilter(); AU.filter.type = 'lowpass'; AU.filter.frequency.value = 6000;
    AU.master = AU.ctx.createGain(); AU.master.gain.value = 0; AU.filter.connect(AU.master); AU.master.connect(AU.ctx.destination);
    const len = AU.ctx.sampleRate * 2, buf = AU.ctx.createBuffer(1, len, AU.ctx.sampleRate), d = buf.getChannelData(0);
    let last = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = i % 2 ? w * 0.5 : last * 3.5; }
    AU.noise = buf; return true;
  } catch (e) { AU.ctx = null; return false; }
}
function audioSet(on) {
  if (on && !audioInit()) return false;
  if (!AU.ctx) return false;
  const now = AU.ctx.currentTime;
  if (on) { try { AU.ctx.resume(); } catch (e) { } AU.master.gain.cancelScheduledValues(now); AU.master.gain.setTargetAtTime(0.16, now, 0.4); audioLandscape(S.land ? S.land.grammar : null, true); }
  else { AU.master.gain.cancelScheduledValues(now); AU.master.gain.setTargetAtTime(0, now, 0.15); stopVoices(); }
  return true;
}
function stopVoices() {
  if (AU.timer) { clearInterval(AU.timer); AU.timer = null; }
  const now = AU.ctx ? AU.ctx.currentTime : 0;
  AU.voices.forEach(v => { try { v.g.gain.setTargetAtTime(0, now, 0.3); v.nodes.forEach(n => n.stop && n.stop(now + 1.5)); } catch (e) { } });
  AU.voices = [];
}
function voiceOsc(type, freq, gain, filterFreq) {
  const c = AU.ctx, o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
  o.type = type; o.frequency.value = freq; f.type = 'lowpass'; f.frequency.value = filterFreq || 800; g.gain.value = 0;
  o.connect(f); f.connect(g); g.connect(AU.filter); o.start(); g.gain.setTargetAtTime(gain, c.currentTime, 0.8);
  AU.voices.push({ g, nodes: [o] }); return { o, g, f };
}
function voiceNoise(type, freq, q, gain) {
  const c = AU.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = AU.noise; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q || 0.7; g.gain.value = 0;
  s.connect(f); f.connect(g); g.connect(AU.filter); s.start(); g.gain.setTargetAtTime(gain, c.currentTime, 0.8);
  AU.voices.push({ g, nodes: [s] }); return { s, f, g };
}
function blip(freq, dur, gain, type) {
  if (!AU.ctx || !S.sound) return;
  const c = AU.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
  o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(AU.filter); o.start(t); o.stop(t + dur + 0.05);
}
function audioTick() { if (S.sound) blip(1900, 0.03, 0.05, 'square'); }
function audioLandscape(grammar, force) {
  if (!AU.ctx || !S.sound) return;
  if (!force && grammar === AU.grammar) return;
  AU.grammar = grammar; stopVoices();
  if (!grammar) { voiceNoise('lowpass', 220, 0.5, 0.05); return; }
  const every = (ms, fn) => { AU.timer = setInterval(() => { if (S.sound && !S.paused) fn(); }, ms); };
  switch (grammar) {
    case 'server': voiceOsc('sawtooth', 55, 0.05, 380); voiceOsc('sawtooth', 110.6, 0.03, 420); voiceNoise('bandpass', 1300, 0.6, 0.05); break;
    case 'thermal': { const n = voiceNoise('lowpass', 500, 0.8, 0.09); const lfo = AU.ctx.createOscillator(), lg = AU.ctx.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 300; lfo.connect(lg); lg.connect(n.f.frequency); lfo.start(); AU.voices.push({ g: lg, nodes: [lfo] }); voiceOsc('sine', 82, 0.04, 300); break; }
    case 'benthic': case 'sediment': voiceOsc('sine', 36, 0.09, 200); voiceOsc('sine', 54.3, 0.04, 200); voiceNoise('lowpass', 140, 0.5, 0.12); if (grammar === 'sediment') every(900, () => blip(300 + Math.random() * 500, 0.05, 0.02)); break;
    case 'atmos': voiceNoise('highpass', 2400, 0.5, 0.04); voiceNoise('bandpass', 700, 0.4, 0.04); break;
    case 'strata': case 'capture': voiceNoise('lowpass', 120, 0.5, 0.08); every(2200, () => blip(41, 1.4, 0.18)); break;
    case 'machine': voiceOsc('square', 98, 0.02, 300); every(500, () => blip(900, 0.02, 0.04, 'square')); break;
    case 'mesh': voiceNoise('lowpass', 600, 0.5, 0.04); every(1100, () => { if (Math.random() < 0.7) blip(2200 + Math.random() * 1800, 0.09 + Math.random() * 0.1, 0.03); }); break;
    case 'redact': every(1600, () => { if (Math.random() < 0.5) blip(60 + Math.random() * 4000, 0.04, 0.03, 'sawtooth'); }); break;
    case 'chain': voiceNoise('lowpass', 300, 0.5, 0.05); every(1200, () => blip(62, 0.5, 0.15)); break;
    case 'grid': voiceOsc('sine', 50, 0.06, 400); voiceOsc('sine', 100, 0.025, 400); break;
    case 'scan': voiceOsc('sine', 70, 0.03, 300); every(3000, () => { if (!AU.ctx) return; const c = AU.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime; o.frequency.setValueAtTime(400, t); o.frequency.linearRampToValueAtTime(1200, t + 1.2); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.03, t + 0.1); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3); o.connect(g); g.connect(AU.filter); o.start(t); o.stop(t + 1.4); }); break;
  }
}
function audioNegative(on) { if (!AU.ctx) return; AU.filter.frequency.setTargetAtTime(on ? 320 : 6000, AU.ctx.currentTime, 0.3); }
