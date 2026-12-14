// Boundary Echoes · GeoLogoGraphia
// Your sound, convolved with recorded seismic traces from Sleipner (1994, 2010).
// The traces are archival and unchanged; the convolution, the maps of loudness and
// the evidence count are computed here; the outlines are interpreted (2010).
const $ = id => document.getElementById(id);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const S = {
  kind: 'pulse', pitch: .32, length: .25, character: .5, year: '2010', speed: 1, volume: .7,
  voice: null, cursor: null, revealed: false, revealT: 0, shots: 0, last: null, lastShotAt: 0, lastShotXY: null
};
const D = {};                       // data
const V = { k: 1, ox: 0, oy: 0, x0: 0, y0: 0, dpr: 1 };  // view
const active = [];                  // sounding shots

// ---------- data ----------
async function load() {
  const get = (f, t) => fetch('data/' + f).then(r => { if (!r.ok) throw Error(f + ' ' + r.status); return r[t](); });
  const [meta, b94, b10, maps] = await Promise.all([get('echoes.json', 'json'), get('traces_1994.i16', 'arrayBuffer'), get('traces_2010.i16', 'arrayBuffer'), get('maps.u16', 'arrayBuffer')]);
  D.meta = meta; D.t = meta.traces; D.m = meta.maps;
  D.tr = { 1994: new Int16Array(b94), 2010: new Int16Array(b10) };
  const n = D.m.n_inline * D.m.n_crossline, all = new Uint16Array(maps);
  D.maps = { 1994: all.subarray(0, n), 2010: all.subarray(n, 2 * n), change: all.subarray(2 * n, 3 * n) };
  // one colour scale for all three maps, so that louder stays louder
  const s = Array.from(D.maps[2010]).sort((a, b) => a - b); D.vmax = s[Math.floor(s.length * .995)];
  const diff = Array.from(D.maps.change).sort((a, b) => a - b), med = diff[Math.floor(diff.length / 2)];
  D.foot = D.maps.change.map(v => v > 4 * med ? 1 : 0); D.footN = D.foot.reduce((a, b) => a + b, 0);
  D.heard = new Float32Array(n);
  // survey outline from the trace grid corners
  const A = D.t.affine, ni = D.t.n_inline, nx = D.t.n_crossline, w = (i, j) => [A.x[0] + A.x[1] * i + A.x[2] * j, A.y[0] + A.y[1] * i + A.y[2] * j];
  D.frame = [w(-.5, -.5), w(ni - .5, -.5), w(ni - .5, nx - .5), w(-.5, nx - .5)];
  buildMask(); colourMap();
}

// trace grid: world <-> (i, j)
function toGrid(A, x, y) {
  const a = A.x[1], b = A.x[2], c = A.y[1], d = A.y[2], det = a * d - b * c, X = x - A.x[0], Y = y - A.y[0];
  return [(d * X - b * Y) / det, (-c * X + a * Y) / det];
}
function traceAt(x, y) {
  const [fi, fj] = toGrid(D.t.affine, x, y), i = Math.round(fi), j = Math.round(fj);
  if (i < 0 || j < 0 || i >= D.t.n_inline || j >= D.t.n_crossline) return null;
  const A = D.t.affine;
  return { k: i * D.t.n_crossline + j, i, j, x: A.x[0] + A.x[1] * i + A.x[2] * j, y: A.y[0] + A.y[1] * i + A.y[2] * j,
    inline: 1720 + 8 * i, crossline: 898 + 8 * j };
}
function rawTrace(k, year) {
  const ns = D.t.ns, o = new Float32Array(ns), a = D.tr[1994], b = D.tr[2010];
  for (let n = 0; n < ns; n++) o[n] = year === 'change' ? (b[k * ns + n] - a[k * ns + n]) / 32000 : D.tr[year][k * ns + n] / 32000;
  return o;
}
function windowRms(k, year) {
  const t = rawTrace(k, year), dt = D.t.dt_s; let s = 0, c = 0;
  for (let n = 0; n < t.length; n++) { const tt = n * dt; if (tt >= .8 && tt <= 1.1) { s += t[n] * t[n]; c++; } }
  return Math.sqrt(s / c);
}

// ---------- map colour + heard mask ----------
const RAMP = [[0, [10, 13, 15]], [.18, [20, 40, 48]], [.42, [57, 124, 170]], [.66, [99, 201, 211]], [.86, [210, 231, 137]], [1, [246, 217, 160]]];
function ramp(v) {
  v = clamp(v); for (let q = 1; q < RAMP.length; q++) if (v <= RAMP[q][0]) {
    const [a, ca] = RAMP[q - 1], [b, cb] = RAMP[q], t = (v - a) / (b - a); return ca.map((c, i) => c + (cb[i] - c) * t);
  } return RAMP.at(-1)[1];
}
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function colourMap() {
  const ni = D.m.n_inline, nx = D.m.n_crossline, src = D.maps[S.year];
  D.mapImg ??= canvas(ni, nx); const g = D.mapImg.getContext('2d'), im = g.createImageData(ni, nx);
  for (let i = 0; i < ni; i++) for (let j = 0; j < nx; j++) {
    const c = ramp(Math.pow(src[i * nx + j] / D.vmax, .85)), p = (j * ni + i) * 4;
    im.data[p] = c[0]; im.data[p + 1] = c[1]; im.data[p + 2] = c[2]; im.data[p + 3] = 255;
  }
  g.putImageData(im, 0, 0); compose();
}
function buildMask() { D.maskImg = canvas(D.m.n_inline, D.m.n_crossline); D.reveal = canvas(D.m.n_inline, D.m.n_crossline); }
function hear(x, y, R = 190) {
  const ni = D.m.n_inline, nx = D.m.n_crossline, [ci, cj] = toGrid(D.m.affine, x, y), r = R / D.m.spacing_m + 1;
  for (let i = Math.max(0, Math.floor(ci - r)); i <= Math.min(ni - 1, Math.ceil(ci + r)); i++)
    for (let j = Math.max(0, Math.floor(cj - r)); j <= Math.min(nx - 1, Math.ceil(cj + r)); j++) {
      const d = Math.hypot(i - ci, j - cj) * D.m.spacing_m, v = 1 - smooth((d - R * .45) / (R * .55));
      if (v > D.heard[i * nx + j]) D.heard[i * nx + j] = v;
    }
  const g = D.maskImg.getContext('2d'), im = g.createImageData(ni, nx);
  for (let i = 0; i < ni; i++) for (let j = 0; j < nx; j++) im.data[(j * ni + i) * 4 + 3] = D.heard[i * nx + j] * 255;
  g.putImageData(im, 0, 0); compose(); evidence();
}
function compose() {
  if (!D.reveal) return; const g = D.reveal.getContext('2d');
  g.globalCompositeOperation = 'copy'; g.drawImage(D.mapImg, 0, 0);
  g.globalCompositeOperation = 'destination-in'; g.drawImage(D.maskImg, 0, 0); g.globalCompositeOperation = 'source-over';
}
function evidence() {
  let h = 0; for (let n = 0; n < D.foot.length; n++) if (D.foot[n] && D.heard[n] >= .5) h++;
  const f = h / D.footN; $('heard-bar').style.width = (f * 100).toFixed(1) + '%';
  const unlocked = f >= .35;
  $('evidence-text').textContent = S.shots === 0 ? 'The ground has not been heard yet.' :
    `${S.shots} sound${S.shots === 1 ? '' : 's'} sent. You have listened over ${Math.round(f * 100)}% of the ground where the echo changed between 1994 and 2010.` +
    (S.revealed ? '' : unlocked ? ' Enough has been heard to compare with what was interpreted.' : ' Keep listening; at 35% the interpreted outlines can be shown.');
  $('reveal').disabled = !unlocked || S.revealed;
}

// ---------- view ----------
const map = $('map'), mg = map.getContext('2d');
function fit() {
  const r = map.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
  map.width = Math.round(r.width * dpr); map.height = Math.round(r.height * dpr); V.dpr = dpr;
  if (!D.frame) return;
  const xs = D.frame.map(p => p[0]), ys = D.frame.map(p => p[1]), pad = 450;
  const x0 = Math.min(...xs) - pad, x1 = Math.max(...xs) + pad, y0 = Math.min(...ys) - pad, y1 = Math.max(...ys) + pad;
  const top = 64 * dpr, bottom = 70 * dpr, W = map.width, H = map.height - top - bottom;
  V.k = Math.min(W / (x1 - x0), H / (y1 - y0)); V.x0 = (x0 + x1) / 2; V.y0 = (y0 + y1) / 2; V.ox = W / 2; V.oy = top + H / 2;
  $('work').style.setProperty('--km', (V.k * 1000 / dpr).toFixed(1) + 'px');
  document.querySelector('.legend .scale i').style.width = (V.k * 1000 / dpr).toFixed(1) + 'px';
}
const sx = x => V.ox + (x - V.x0) * V.k, sy = y => V.oy - (y - V.y0) * V.k;
const wx = px => V.x0 + (px - V.ox) / V.k, wy = py => V.y0 - (py - V.oy) / V.k;

function draw(now) {
  requestAnimationFrame(draw);
  if (!D.frame) return;
  const g = mg, W = map.width, H = map.height, dpr = V.dpr;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  // graticule, 500 m
  const gx0 = Math.floor(wx(0) / 500) * 500, gx1 = wx(W), gy0 = Math.floor(wy(H) / 500) * 500, gy1 = wy(0);
  g.lineWidth = 1; g.font = `${10 * dpr}px ui-monospace, monospace`; g.fillStyle = '#a9aca880';
  for (let x = gx0; x <= gx1; x += 500) { g.strokeStyle = x % 1000 ? '#f0eee50d' : '#f0eee51f'; g.beginPath(); g.moveTo(sx(x), 0); g.lineTo(sx(x), H); g.stroke(); if (!(x % 1000)) g.fillText((x / 1000).toFixed(0) + ' E', sx(x) + 4 * dpr, H - 36 * dpr); }
  for (let y = gy0; y <= gy1; y += 500) { g.strokeStyle = y % 1000 ? '#f0eee50d' : '#f0eee51f'; g.beginPath(); g.moveTo(0, sy(y)); g.lineTo(W, sy(y)); g.stroke(); if (!(y % 1000)) g.fillText((y / 1000).toFixed(0) + ' N', W - 52 * dpr, sy(y) - 4 * dpr); }
  // the heard ground
  const M = D.m.affine, k = V.k;
  g.save(); g.imageSmoothingEnabled = true;
  g.setTransform(k * M.x[1], -k * M.y[1], k * M.x[2], -k * M.y[2],
    V.ox + k * (M.x[0] - V.x0 - .5 * M.x[1] - .5 * M.x[2]), V.oy - k * (M.y[0] - V.y0 - .5 * M.y[1] - .5 * M.y[2]));
  g.drawImage(D.reveal, 0, 0); g.restore();
  // survey frame
  g.setLineDash([4 * dpr, 5 * dpr]); g.strokeStyle = '#f6d9a066'; g.beginPath();
  D.frame.forEach((p, n) => n ? g.lineTo(sx(p[0]), sy(p[1])) : g.moveTo(sx(p[0]), sy(p[1]))); g.closePath(); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#f6d9a0aa'; g.fillText('SURVEYED 1994 AND 2010 · ARCHIVAL', sx(D.frame[3][0]), sy(D.frame[3][1]) - 8 * dpr);
  // interpreted outlines
  if (S.revealed) drawOutlines(g, now);
  // shots
  const env = envelope();
  for (let n = active.length - 1; n >= 0; n--) {
    const s = active[n], age = (now / 1000) - s.wall, life = s.dur + .6;
    if (age > life) { active.splice(n, 1); continue; }
    const X = sx(s.x), Y = sy(s.y);
    if (!reduced) for (let q = 0; q < 3; q++) {           // sent down: rings
      const a = (age * 1.6 - q * .18); if (a < 0 || a > 1) continue;
      g.strokeStyle = `rgba(210,231,137,${(1 - a) * .7})`; g.lineWidth = 1.2 * dpr; g.beginPath(); g.arc(X, Y, a * 46 * dpr, 0, 7); g.stroke();
    }
    const e = n === active.length - 1 ? env : 0;           // sent back: the echo's own loudness
    if (e > .002) { const r = (8 + Math.sqrt(e) * 70) * dpr, gr = g.createRadialGradient(X, Y, 0, X, Y, r);
      gr.addColorStop(0, `rgba(246,217,160,${clamp(e * 6, .15, .9)})`); gr.addColorStop(1, 'rgba(246,217,160,0)'); g.fillStyle = gr; g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill(); }
    g.fillStyle = s.none ? '#a9aca8' : '#f0eee5'; g.fillRect(X - 1.5 * dpr, Y - 1.5 * dpr, 3 * dpr, 3 * dpr);
  }
  // cursor
  if (S.cursor) { const X = sx(S.cursor[0]), Y = sy(S.cursor[1]); g.strokeStyle = '#f0eee5aa'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(X - 10 * dpr, Y); g.lineTo(X + 10 * dpr, Y); g.moveTo(X, Y - 10 * dpr); g.lineTo(X, Y + 10 * dpr); g.stroke(); }
  drawTrace(now);
}
function drawOutlines(g, now) {
  const L = D.meta.outlines.layers, t = (now - S.revealT) / 1000, dpr = V.dpr;
  L.slice().sort((a, b) => b.mean_depth_m_bsl - a.mean_depth_m_bsl).forEach((l, n) => {   // deepest first
    const a = reduced ? 1 : clamp((t - n * .35) / .8); if (a <= 0) return;
    const deep = (l.mean_depth_m_bsl - 800) / 235;
    g.strokeStyle = `rgba(229,155,139,${a * (.95 - deep * .55)})`; g.lineWidth = (l.id === 'L9' ? 1.8 : 1) * dpr;
    for (const r of l.rings) { if (r.length < 6) continue; g.beginPath(); r.forEach((p, q) => q ? g.lineTo(sx(p[0]), sy(p[1])) : g.moveTo(sx(p[0]), sy(p[1]))); g.closePath(); g.stroke(); }
  });
  const ip = D.meta.injection_point, X = sx(ip.x), Y = sy(ip.y);
  g.strokeStyle = '#f0eee5'; g.lineWidth = 1.2 * dpr; g.beginPath(); g.arc(X, Y, 5 * dpr, 0, 7); g.stroke();
  g.fillStyle = '#f0eee5cc'; g.fillText('injection point', X + 9 * dpr, Y + 3 * dpr);
  g.fillStyle = '#e59b8bdd'; g.fillText('INTERPRETED OUTLINES, 2010 · NINE LAYERS, ABOUT 800–1030 M BELOW SEA LEVEL', sx(D.frame[0][0]), sy(D.frame[0][1]) + 18 * dpr);
}

// ---------- the trace column ----------
const tc = $('trace'), tg = tc.getContext('2d');
function drawTrace(now) {
  const dpr = V.dpr, W = tc.clientWidth * dpr, H = tc.clientHeight * dpr;
  if (tc.width !== W || tc.height !== H) { tc.width = W; tc.height = H; }
  tg.clearRect(0, 0, W, H); const top = 6 * dpr, bot = H - 14 * dpr, ty = t => top + (t / 1.4) * (bot - top), mid = W * .58;
  tg.font = `${9 * dpr}px ui-monospace, monospace`; tg.fillStyle = '#a9aca8'; tg.strokeStyle = '#f0eee522'; tg.lineWidth = 1;
  for (let t = 0; t <= 1.4001; t += .2) { tg.beginPath(); tg.moveTo(W * .3, ty(t)); tg.lineTo(W, ty(t)); tg.stroke(); tg.fillText(t.toFixed(1) + ' s', 0, ty(t) + 3 * dpr); }
  tg.fillStyle = '#63c9d314'; tg.fillRect(W * .3, ty(.8), W * .7, ty(1.1) - ty(.8));
  tg.fillStyle = '#63c9d3'; tg.fillText('Utsira', 0, ty(.95) + 3 * dpr);
  if (!S.last || S.last.none) return;
  const draw1 = (tr, col, fill) => {
    const amp = W * .36 / .5; tg.beginPath(); tg.moveTo(mid, ty(0));
    for (let n = 0; n < tr.length; n++) tg.lineTo(mid + clamp(tr[n] * amp, -W * .4, W * .4), ty(n * D.t.dt_s));
    tg.strokeStyle = col; tg.lineWidth = 1 * dpr; tg.stroke();
    if (fill) { tg.lineTo(mid, ty(1.4)); tg.closePath(); tg.save(); tg.clip(); tg.fillStyle = fill; tg.fillRect(mid, 0, W, H); tg.restore(); }
  };
  if (S.year !== '1994') draw1(rawTrace(S.last.k, 1994), '#6f757299');
  draw1(rawTrace(S.last.k, S.year), S.year === 'change' ? '#63c9d3' : '#f6d9a0', S.year === 'change' ? '#63c9d355' : '#f6d9a066');
  const s = active.at(-1);
  if (s && !s.none && audio.ac) { const t = (audio.ac.currentTime - s.t0) * s.speed; if (t >= 0 && t <= 1.4) {
    tg.strokeStyle = '#f0eee5'; tg.lineWidth = 1.5 * dpr; tg.beginPath(); tg.moveTo(W * .3, ty(t)); tg.lineTo(W, ty(t)); tg.stroke(); } }
}

// ---------- sound ----------
const audio = {};
function initAudio() {
  if (audio.ac) return audio.ac.resume();
  const ac = audio.ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
  audio.master = ac.createGain(); audio.master.gain.value = volumeGain();
  const lim = ac.createDynamicsCompressor(); lim.threshold.value = -2; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .001; lim.release.value = .2;
  audio.master.connect(lim).connect(ac.destination);
  audio.echo = ac.createGain(); audio.an = ac.createAnalyser(); audio.an.fftSize = 2048; audio.buf = new Float32Array(2048);
  audio.echo.connect(audio.an); audio.echo.connect(audio.master);
  audio.dry = ac.createGain(); audio.dry.gain.value = .25; audio.dry.connect(audio.master);
  audio.irCache = new Map(); updateSource();
  return ac.resume();
}
const volumeGain = () => Math.pow(S.volume, 2) * 1.2;
function envelope() {
  if (!audio.an) return 0; audio.an.getFloatTimeDomainData(audio.buf); let s = 0;
  for (const v of audio.buf) s += v * v; return Math.sqrt(s / audio.buf.length);
}
const pitchHz = () => 12 * Math.pow(400 / 12, S.pitch);
const lengthS = () => .03 * Math.pow(100, S.length);
// The source, drawn as numbers. Returns a mono Float32Array at the context rate.
function synth(sr) {
  const f = pitchHz(), L = lengthS(), c = S.character, N = Math.max(8, Math.round(L * sr)), x = new Float32Array(N);
  if (S.kind === 'pulse') {             // a sharp primary and a train of weaker bubble pulses
    const bump = (t0, w, a) => { const n0 = Math.round(t0 * sr), m = Math.max(2, Math.round(w * sr));
      for (let n = 0; n < 2 * m && n0 + n < N; n++) x[n0 + n] += a * .5 * (1 - Math.cos(Math.PI * n / m)); };
    bump(0, .002, 1);
    for (let q = 1; q / f < L; q++) bump(q / f, .004 + .004 * q, .7 * Math.pow(c, q) * Math.exp(-q / f / L * 2));
  } else if (S.kind === 'sweep') {      // a tapered linear sweep upward from the pitch
    const f1 = Math.min(f * Math.pow(2, 1 + 4 * c), sr * .45); let ph = 0;
    for (let n = 0; n < N; n++) { const t = n / N, fr = f + (f1 - f) * t; ph += 2 * Math.PI * fr / sr; const tp = Math.min(1, t / .1, (1 - t) / .1); x[n] = Math.sin(ph) * .5 * (1 - Math.cos(Math.PI * tp)); }
  } else if (S.kind === 'tone') {       // a held tone; character adds overtones
    for (let n = 0; n < N; n++) { const t = n / sr, e = Math.min(1, t / .01, (L - t) / Math.min(.3 * L, .25)); let v = 0;
      for (let h = 1; h <= 8; h++) v += Math.pow(1 / h, 2.2 - 1.8 * c) * Math.sin(2 * Math.PI * h * f * t); x[n] = v * Math.max(0, e); }
  } else if (S.voice) {                 // the visitor's voice, transposed by the pitch control
    const rate = Math.pow(2, (S.pitch - .5) * 4), v = S.voice, M = Math.min(N * 4, Math.round(v.length / rate)), y = new Float32Array(M);
    for (let n = 0; n < M; n++) { const p = n * rate, q = Math.floor(p), a = p - q; y[n] = (v[q] || 0) * (1 - a) + (v[q + 1] || 0) * a; }
    return y;
  } else return new Float32Array(8);
  return x;
}
// Upsample one trace (500 Hz) to the context rate with a Lanczos kernel.
// speed > 1 compresses time. 1/sr keeps the convolution's level independent of
// the sample rate; sqrt(speed) partly offsets the shorter echo at higher speeds.
function irBuffer(k, year, speed) {
  const key = k + '|' + year + '|' + speed; if (audio.irCache.has(key)) return audio.irCache.get(key);
  const ac = audio.ac, sr = ac.sampleRate, tr = rawTrace(k, year), dt = D.t.dt_s, ns = tr.length, N = Math.ceil(ns * dt / speed * sr);
  const b = ac.createBuffer(1, N, sr), o = b.getChannelData(0), a = 3, g = IR_GAIN * Math.sqrt(speed) / (sr * dt);
  for (let n = 0; n < N; n++) {
    const p = n * speed / sr / dt, q = Math.floor(p); let v = 0;
    for (let m = q - a + 1; m <= q + a; m++) { if (m < 0 || m >= ns) continue; const d = p - m;
      v += tr[m] * (d === 0 ? 1 : a * Math.sin(Math.PI * d) * Math.sin(Math.PI * d / a) / (Math.PI * Math.PI * d * d)); }
    const tail = Math.min(1, (N - n) / (sr * .05)); o[n] = v * g * tail;
  }
  if (audio.irCache.size > 60) audio.irCache.delete(audio.irCache.keys().next().value);
  audio.irCache.set(key, b); return b;
}
const IR_GAIN = .18;  // one gain for every point and year
function updateSource() {
  if (!audio.ac) { drawWave(synth(8000)); return; }
  const x = synth(audio.ac.sampleRate); let peak = 1e-9, e = 0;
  for (const v of x) { peak = Math.max(peak, Math.abs(v)); e += v * v; }
  audio.srcDry = x.map(v => v / peak * .9);                       // heard as sent
  const k = Math.sqrt(.02 * audio.ac.sampleRate / Math.max(e, 1e-12));
  audio.srcConv = x.map(v => v * k);                              // every source sent with the same energy
  drawWave(audio.srcDry);
}
function drawWave(x) {
  const c = $('wave'), dpr = Math.min(2, devicePixelRatio || 1), W = c.clientWidth * dpr, H = c.clientHeight * dpr, g = c.getContext('2d');
  c.width = W; c.height = H; g.clearRect(0, 0, W, H); let peak = 1e-9; for (const v of x) peak = Math.max(peak, Math.abs(v));
  g.strokeStyle = '#d2e789'; g.lineWidth = dpr; g.beginPath();
  for (let p = 0; p < W; p++) { const a = Math.floor(p / W * x.length), b = Math.max(a + 1, Math.floor((p + 1) / W * x.length)); let lo = 0, hi = 0;
    for (let n = a; n < b; n++) { lo = Math.min(lo, x[n]); hi = Math.max(hi, x[n]); } g.moveTo(p, H / 2 - hi / peak * H * .45); g.lineTo(p, H / 2 - lo / peak * H * .45 + .5); }
  g.stroke();
}
function buffer(x) { const b = audio.ac.createBuffer(1, x.length, audio.ac.sampleRate); b.getChannelData(0).set(x); return b; }

async function shoot(x, y) {
  if (!audio.ac || !D.frame) return;
  const ac = audio.ac, t = traceAt(x, y), pan = clamp((x - V.x0) / 1800, -.7, .7), now = ac.currentTime + .03;
  const p = ac.createStereoPanner(); p.pan.value = pan; p.connect(audio.dry);
  const d = ac.createBufferSource(); d.buffer = buffer(audio.srcDry); d.connect(p); d.start(now);
  const shot = { x, y, t0: now, wall: performance.now() / 1000, speed: S.speed, dur: audio.srcDry.length / ac.sampleRate + 1.4 / S.speed, none: !t };
  active.push(shot); while (active.length > 8) active.shift();
  S.shots++;
  if (!t) { S.last = { none: true }; $('readout').textContent = 'No survey here. No recording, so nothing comes back.'; traceText(null); evidence(); return; }
  const c = ac.createConvolver(); c.normalize = false; c.buffer = irBuffer(t.k, S.year, S.speed);
  const s = ac.createBufferSource(); s.buffer = buffer(audio.srcConv);
  const ep = ac.createStereoPanner(); ep.pan.value = pan;
  s.connect(c).connect(ep).connect(audio.echo); s.start(now);
  s.onended = () => setTimeout(() => { try { c.disconnect(); ep.disconnect(); p.disconnect(); } catch (e) { } }, 1600 / S.speed + 400);
  S.last = t; hear(t.x, t.y); traceText(t);
  $('readout').textContent = `E ${Math.round(t.x).toLocaleString('en')} · N ${Math.round(t.y).toLocaleString('en')} · inline ${t.inline}, crossline ${t.crossline} · ${S.year === 'change' ? 'change 2010 − 1994' : S.year}`;
}
// ---------- take the sound away (WAV) ----------
function wav(x, sr) {
  const b = new DataView(new ArrayBuffer(44 + x.length * 2)), w = (o, t) => [...t].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); b.setUint32(4, 36 + x.length * 2, true); w(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
  b.setUint32(24, sr, true); b.setUint32(28, sr * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); w(36, 'data'); b.setUint32(40, x.length * 2, true);
  for (let n = 0; n < x.length; n++) b.setInt16(44 + 2 * n, clamp(x[n], -1, 1) * 32767, true);
  return new Blob([b], { type: 'audio/wav' });
}
function save(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
async function saveEcho(withSound) {
  const t = S.last; if (!t || t.none || !audio.ac) return;
  const sr = audio.ac.sampleRate, ir = irBuffer(t.k, S.year, S.speed), name = `sleipner_${Math.round(t.x)}E_${Math.round(t.y)}N_${S.year}_x${S.speed}`;
  if (!withSound) { save(wav(ir.getChannelData(0).map(v => v / (IR_GAIN * Math.sqrt(S.speed) / (sr * D.t.dt_s)) * .5), sr), name + '_ground.wav'); return; }
  const src = audio.srcConv, ctx = new OfflineAudioContext(1, src.length + ir.length, sr), b = ctx.createBuffer(1, src.length, sr);
  b.getChannelData(0).set(src); const s = ctx.createBufferSource(); s.buffer = b; const c = ctx.createConvolver(); c.normalize = false; c.buffer = ir;
  s.connect(c).connect(ctx.destination); s.start(); const r = (await ctx.startRendering()).getChannelData(0);
  save(wav(r, sr), name + '_' + S.kind + '_echo.wav');
}
function traceText(t) {
  const el = $('trace-text');
  if (!t) { el.innerHTML = '<p><b>Outside the survey.</b> Nothing was recorded here, so nothing comes back.</p>'; return; }
  const a = windowRms(t.k, 1994), b = windowRms(t.k, 2010), db = 20 * Math.log10(b / a);
  el.innerHTML = `<p class="db">${db >= 0 ? '+' : '−'}${Math.abs(db).toFixed(1)} dB</p>
   <p>The echo from the Utsira Sand window (0.80–1.10 s) at this point is ${db >= 0 ? 'louder' : 'quieter'} in 2010 than in 1994.</p>
   <p>${S.year === '2010' ? 'Filled: 2010. Grey: 1994.' : S.year === '1994' ? 'The recording of 1994, before any CO₂ reached this layer.' : 'Filled: 2010 minus 1994, the change. Grey: 1994.'}</p>
   <p>The first strong echo, near 0.1 s, is the sea floor, about 80 m down.</p>
   <p><button class="link" data-save="1">Download this echo (WAV)</button><br><button class="link" data-save="0">Download the ground alone (WAV)</button></p>`;
  el.querySelectorAll('[data-save]').forEach(b => b.addEventListener('click', () => saveEcho(b.dataset.save === '1')));
}

// ---------- controls ----------
const SOURCE_NOTES = {
  pulse: ['Bubble', 'A sharp pulse followed by weaker ones, like the air bubble of a marine survey gun. Pitch sets how fast the bubble pulses follow.'],
  sweep: ['Range', 'A rising sweep, like a vibrating survey source. Range sets how many octaves it climbs.'],
  tone: ['Overtones', 'A held tone. Low pitches reach the ground; high ones pass it by.'],
  voice: ['', 'Your voice, recorded here and never stored. Pitch transposes it.']
};
function seg(id, attr, on) {
  $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
    $(id).querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x === b)); on(b.dataset[attr]); });
}
function labels() {
  const [cl, note] = SOURCE_NOTES[S.kind]; $('char-label').textContent = cl; $('character').closest('label').hidden = S.kind === 'voice';
  $('source-note').textContent = note; $('voice-row').hidden = S.kind !== 'voice';
  $('pitch-out').textContent = S.kind === 'voice' ? (Math.pow(2, (S.pitch - .5) * 4)).toFixed(2) + '×' : Math.round(pitchHz()) + ' Hz';
  $('length-out').textContent = (lengthS() >= 1 ? lengthS().toFixed(2) + ' s' : Math.round(lengthS() * 1000) + ' ms');
  $('char-out').textContent = Math.round(S.character * 100) + '%'; $('volume-out').textContent = Math.round(S.volume * 100) + '%';
  $('year-note').textContent = { 1994: 'Recorded in 1994, two years before injection began.', 2010: 'Recorded in 2010, about 14 years after injection began.', change: 'The 2010 recording minus the 1994 recording: what changed. A change sent back.' }[S.year];
  $('speed-note').textContent = S.speed === 1 ? 'One second of sound is one second of travel down and back. Use headphones or a subwoofer.' : `Time is compressed ${S.speed}× and every pitch rises ${Math.log2(S.speed)} octaves, so small speakers can play it.`;
}
function bind() {
  seg('source-kind', 'kind', v => { S.kind = v; labels(); updateSource(); });
  seg('year', 'year', v => { S.year = v; labels(); colourMap(); if (S.last && !S.last.none) traceText(S.last); });
  seg('speed', 'speed', v => { S.speed = +v; labels(); });
  for (const id of ['pitch', 'length', 'character']) $(id).addEventListener('input', e => { S[id] = +e.target.value; labels(); updateSource(); });
  $('volume').addEventListener('input', e => { S.volume = +e.target.value; labels(); if (audio.master) audio.master.gain.setTargetAtTime(volumeGain(), audio.ac.currentTime, .05); });
  $('audition').addEventListener('click', async () => { await initAudio(); const s = audio.ac.createBufferSource(); s.buffer = buffer(audio.srcDry); s.connect(audio.master); s.start(); });
  $('record').addEventListener('click', record);
  $('reveal').addEventListener('click', () => { S.revealed = true; S.revealT = performance.now(); $('reveal').disabled = true; $('descend').hidden = false;
    $('evidence-text').textContent = 'These are the outlines interpreted from the 2010 survey, nine layers of CO₂ between about 800 and 1030 m below sea level. You heard them before you saw them.'; });
  $('about-open').addEventListener('click', () => { $('about').hidden = false; $('about-close').focus(); });
  $('about-close').addEventListener('click', () => { $('about').hidden = true; });
  addEventListener('keydown', e => { if (e.key === 'Escape') $('about').hidden = true; });
  document.querySelectorAll('[data-start]').forEach(b => b.addEventListener('click', async () => {
    S.speed = +b.dataset.start; $('speed').querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', +x.dataset.speed === S.speed)); labels();
    await initAudio(); $('threshold').classList.add('gone'); setTimeout(() => $('threshold').hidden = true, 900); map.focus();
  }));
  // the sea: click, drag a line, or keys
  const pt = e => { const r = map.getBoundingClientRect(); return [wx((e.clientX - r.left) * V.dpr), wy((e.clientY - r.top) * V.dpr)]; };
  let down = false;
  map.addEventListener('pointerdown', e => { down = true; map.setPointerCapture(e.pointerId); const [x, y] = pt(e); S.cursor = [x, y]; fire(x, y, true); });
  map.addEventListener('pointermove', e => { const [x, y] = pt(e); S.cursor = [x, y]; if (down) fire(x, y, false); });
  map.addEventListener('pointerup', () => { down = false; }); map.addEventListener('pointercancel', () => { down = false; });
  map.addEventListener('pointerleave', () => { if (!down) S.cursor = null; });
  map.addEventListener('keydown', e => {
    if (!D.frame) return; S.cursor ??= [D.meta.injection_point.x - 900, D.meta.injection_point.y - 1800];
    const step = e.shiftKey ? 500 : 100, m = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[e.key];
    if (m) { S.cursor = [S.cursor[0] + m[0], S.cursor[1] + m[1]]; e.preventDefault(); }
    if (e.key === 'Enter' || e.key === ' ') { fire(...S.cursor, true); e.preventDefault(); }
  });
  new ResizeObserver(() => fit()).observe(map);
}
function fire(x, y, force) {
  const t = performance.now(), L = S.lastShotXY;
  if (!force && (t - S.lastShotAt < 230 || (L && Math.hypot(x - L[0], y - L[1]) < 140))) return;
  S.lastShotAt = t; S.lastShotXY = [x, y]; shoot(x, y);
}
async function record() {
  const b = $('record'), st = $('voice-state');
  try {
    await initAudio(); const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const rec = new MediaRecorder(stream), parts = []; rec.ondataavailable = e => parts.push(e.data);
    b.classList.add('recording'); b.textContent = 'Recording…'; st.textContent = 'Speak or sing now.';
    rec.start(); await new Promise(r => setTimeout(r, 2500)); rec.stop(); await new Promise(r => rec.onstop = r); stream.getTracks().forEach(t => t.stop());
    const ab = await new Blob(parts).arrayBuffer(), buf = await audio.ac.decodeAudioData(ab), x = buf.getChannelData(0);
    let peak = 1e-9; for (const v of x) peak = Math.max(peak, Math.abs(v)); S.voice = x.map(v => v / peak);
    st.textContent = 'Recorded. Send it down.'; updateSource();
  } catch (e) { st.textContent = 'The microphone is not available here.'; }
  b.classList.remove('recording'); b.textContent = 'Record 2.5 s';
}

// ---------- start ----------
bind(); labels(); updateSource(); fit(); requestAnimationFrame(draw);
load().then(() => { fit(); evidence(); }).catch(err => {
  console.error(err);
  document.querySelector('.threshold-inner').insertAdjacentHTML('beforeend', '<p class="note" style="color:#e59b8b">The recordings could not be loaded. Open this page through a web server (see the README), not as a local file.</p>');
});
window.GG_ECHOES = { S, D, audio, shoot, traceAt, windowRms, irBuffer, updateSource };
