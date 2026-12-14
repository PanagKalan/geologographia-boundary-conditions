// Boundary Echoes · the sea · GeoLogoGraphia
// Press and hold the sea: a sound is made. Release: it goes down, there is a pause,
// and the ground answers. The echo is the sound convolved with the 2010 trace
// recorded at that place (archival). The light is the reflection envelope of the same
// survey, slice by slice from 0.76 to 1.14 s, 2010 against 1994 (archival, computed).
// The pause and the movement of the surface are composed.
const $ = id => document.getElementById(id);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const DOWN = 2.4, PAUSE = 0.9, FLASH = 3.4, AFTER = 2.6;     // seconds, composed
const RADIUS = 1100;                                          // metres lit by one sounding
const S = { mode: 'pulse', speed: 4, started: false, holding: null, shots: 0, unlocked: false, outlineT: 0 };
const D = {};
const V = { k: 1, ox: 0, oy: 0, x0: 0, y0: 0, dpr: 1, W: 0, H: 0 };
const shots = [];

// ---------- data ----------
async function load() {
  const get = (f, t) => fetch('data/' + f).then(r => { if (!r.ok) throw Error(f + ' ' + r.status); return r[t](); });
  const [meta, cm, b94, b10, maps, cube] = await Promise.all([get('echoes.json', 'json'), get('cube.json', 'json'),
    get('traces_1994.i16', 'arrayBuffer'), get('traces_2010.i16', 'arrayBuffer'), get('maps.u16', 'arrayBuffer'), get('cube.u8', 'arrayBuffer')]);
  D.meta = meta; D.t = meta.traces; D.m = meta.maps; D.c = cm;
  D.tr = { 1994: new Int16Array(b94), 2010: new Int16Array(b10) };
  const n = D.m.n_inline * D.m.n_crossline, all = new Uint16Array(maps), change = all.subarray(2 * n, 3 * n);
  const diff = Array.from(change).sort((a, b) => a - b), med = diff[Math.floor(diff.length / 2)];
  D.foot = change.map(v => v > 4 * med ? 1 : 0); D.footN = D.foot.reduce((a, b) => a + b, 0); D.heard = new Uint8Array(n);
  const cn = cm.n_inline * cm.n_crossline, u = new Uint8Array(cube);
  D.v94 = u.subarray(0, cn * cm.n_slices); D.v10 = u.subarray(cn * cm.n_slices, 2 * cn * cm.n_slices);
  D.ghost = new Float32Array(cn); D.lit = new Float32Array(cn); D.tint = new Float32Array(cn);
  D.img = document.createElement('canvas'); D.img.width = cm.n_inline; D.img.height = cm.n_crossline;
  D.imgData = D.img.getContext('2d').createImageData(cm.n_inline, cm.n_crossline);
  const A = D.t.affine, ni = D.t.n_inline, nx = D.t.n_crossline, w = (i, j) => [A.x[0] + A.x[1] * i + A.x[2] * j, A.y[0] + A.y[1] * i + A.y[2] * j];
  D.frame = [w(-.5, -.5), w(ni - .5, -.5), w(ni - .5, nx - .5), w(-.5, nx - .5)];
  D.inj = meta.injection_point;
}
function toGrid(A, x, y) {
  const a = A.x[1], b = A.x[2], c = A.y[1], d = A.y[2], det = a * d - b * c, X = x - A.x[0], Y = y - A.y[0];
  return [(d * X - b * Y) / det, (-c * X + a * Y) / det];
}
function traceAt(x, y) {
  const [fi, fj] = toGrid(D.t.affine, x, y), i = Math.round(fi), j = Math.round(fj);
  if (i < 0 || j < 0 || i >= D.t.n_inline || j >= D.t.n_crossline) return null;
  const A = D.t.affine;
  return { k: i * D.t.n_crossline + j, x: A.x[0] + A.x[1] * i + A.x[2] * j, y: A.y[0] + A.y[1] * i + A.y[2] * j };
}
function rawTrace(k, year) {
  const ns = D.t.ns, o = new Float32Array(ns), a = D.tr[year];
  for (let n = 0; n < ns; n++) o[n] = a[k * ns + n] / 32000;
  return o;
}
function changeDb(k) {             // loudness of the 0.80-1.10 s window, 2010 against 1994
  const r = y => { const t = rawTrace(k, y); let s = 0, c = 0; for (let n = 400; n <= 550; n++) { s += t[n] * t[n]; c++; } return Math.sqrt(s / c); };
  return 20 * Math.log10(r(2010) / r(1994));
}
function hear(x, y, R = 600) {
  const ni = D.m.n_inline, nx = D.m.n_crossline, [ci, cj] = toGrid(D.m.affine, x, y), r = R / D.m.spacing_m;
  for (let i = Math.max(0, Math.floor(ci - r)); i <= Math.min(ni - 1, Math.ceil(ci + r)); i++)
    for (let j = Math.max(0, Math.floor(cj - r)); j <= Math.min(nx - 1, Math.ceil(cj + r)); j++)
      if (Math.hypot(i - ci, j - cj) <= r) D.heard[i * nx + j] = 1;
  let h = 0; for (let n = 0; n < D.foot.length; n++) if (D.foot[n] && D.heard[n]) h++;
  return h / D.footN;
}

// ---------- view ----------
const cv = $('sea'), g = cv.getContext('2d');
function fit() {
  V.dpr = Math.min(2, devicePixelRatio || 1); V.W = cv.width = innerWidth * V.dpr; V.H = cv.height = innerHeight * V.dpr;
  if (!D.frame) return;
  const xs = D.frame.map(p => p[0]), ys = D.frame.map(p => p[1]);
  const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
  V.k = Math.min(V.W * .62 / w, V.H * .74 / h); V.x0 = (Math.max(...xs) + Math.min(...xs)) / 2; V.y0 = (Math.max(...ys) + Math.min(...ys)) / 2;
  V.ox = V.W / 2; V.oy = V.H / 2; V.base = { k: V.k, x0: V.x0, y0: V.y0 };
}
const sx = x => V.ox + (x - V.x0) * V.k, sy = y => V.oy - (y - V.y0) * V.k;
const wx = px => V.x0 + (px - V.ox) / V.k, wy = py => V.y0 - (py - V.oy) / V.k;

// the surface: slow engraved swell lines, no data
function surface(t) {
  const W = V.W, H = V.H, gap = 15 * V.dpr, amp = 2.2 * V.dpr;
  g.fillStyle = '#0b1418'; g.fillRect(0, 0, W, H);
  const grd = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.hypot(W, H) * .6);
  grd.addColorStop(0, 'rgba(24,40,46,.55)'); grd.addColorStop(1, 'rgba(4,9,11,.6)'); g.fillStyle = grd; g.fillRect(0, 0, W, H);
  g.lineWidth = V.dpr * .8;
  for (let y = -gap, r = 0; y < H + gap; y += gap, r++) {
    g.strokeStyle = `rgba(190,210,212,${.035 + .025 * Math.sin(r * .7 + t * .2)})`; g.beginPath();
    for (let x = 0; x <= W; x += 14 * V.dpr) {
      let d = Math.sin(x * .0045 + t * .35 + r * .55) * amp + Math.sin(x * .011 - t * .5 + r * 1.3) * amp * .45;
      for (const s of shots) {                       // the surface lifts as the sound goes out
        const a = t - s.t0; if (a < 0 || a > DOWN + 1) continue;
        const dist = Math.hypot(x - sx(s.x), y - sy(s.y)), front = a * 260 * V.dpr;
        d += Math.exp(-Math.pow((dist - front) / (26 * V.dpr), 2)) * 7 * V.dpr * Math.exp(-a * 1.1);
      }
      x ? g.lineTo(x, y + d) : g.moveTo(x, y + d);
    }
    g.stroke();
  }
}

// the cloud: reflection envelope, lit around each sounding, slice by slice
const lum = v => { const q = clamp((v - 118) / 137); return q * q; };
function cloud(t) {
  const c = D.c, ni = c.n_inline, nx = c.n_crossline, cn = ni * nx, L = D.lit, T = D.tint;
  L.fill(0); T.fill(0); let any = false;
  for (const s of shots) {
    const a = t - s.tR; if (a < 0 || a > FLASH + AFTER || !s.trace) continue; any = true;
    const p = clamp(a / FLASH), sl = Math.min(c.n_slices - 1, Math.floor(p * (c.n_slices - 1))), o = sl * cn;
    // lightning: a strike, a few flickers driven by the echo itself, then a long glow
    const strike = Math.exp(-a * 7) * 1.4 + .35 * Math.exp(-Math.pow((a - .22) / .05, 2)) + .25 * Math.exp(-Math.pow((a - .5) / .06, 2));
    const I = clamp((strike + .55 * Math.exp(-a / 2.2) + s.env * 2.5) * (1 - smooth((a - FLASH) / AFTER)) , 0, 1.6);
    s.slice = sl; s.I = I;
    const [ci, cj] = s.grid, r = RADIUS * (.55 + .45 * smooth(a / 1.2)) / c.spacing_m;
    for (let i = Math.max(0, Math.floor(ci - r)); i <= Math.min(ni - 1, Math.ceil(ci + r)); i++)
      for (let j = Math.max(0, Math.floor(cj - r)); j <= Math.min(nx - 1, Math.ceil(cj + r)); j++) {
        const d = Math.hypot(i - ci, j - cj) / r; if (d >= 1) continue;
        const w = 1 - smooth((d - .35) / .65), n = i * nx + j, v10 = D.v10[o + n], v94 = D.v94[o + n];
        const l = lum(v10) * w * I; if (l > L[n]) { L[n] = l; T[n] = clamp((v10 - v94) / 70); }
        const gh = lum(v10) * w * .3; if (gh > D.ghost[n]) D.ghost[n] = gh;
      }
  }
  const px = D.imgData.data;
  for (let i = 0; i < ni; i++) for (let j = 0; j < nx; j++) {
    const n = i * nx + j, q = (j * ni + i) * 4, l = Math.min(1, L[n]), gh = D.ghost[n] * (.55 + .45 * Math.sin(t * .4 + i * .05) * .3);
    const tt = T[n], a = Math.max(l, gh);
    // pale (already there in 1994) to clear blue (stronger in 2010)
    px[q] = 214 - 70 * tt; px[q + 1] = 226 - 10 * tt; px[q + 2] = 228 + 8 * tt; px[q + 3] = 255 * clamp(a);
  }
  D.img.getContext('2d').putImageData(D.imgData, 0, 0);
  const A = c.affine, k = V.k;
  g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true;
  g.setTransform(k * A.x[1], -k * A.y[1], k * A.x[2], -k * A.y[2], V.ox + (A.x[0] - V.x0) * k, V.oy - (A.y[0] - V.y0) * k);
  g.filter = `blur(${(7 * V.dpr).toFixed(1)}px)`; g.globalAlpha = .7; g.drawImage(D.img, -.5, -.5);
  g.filter = 'none'; g.globalAlpha = .85; g.drawImage(D.img, -.5, -.5);
  g.restore();
  return any;
}

function frameLine() {
  g.save(); g.strokeStyle = 'rgba(212,221,220,.22)'; g.lineWidth = V.dpr; g.setLineDash([2 * V.dpr, 6 * V.dpr]);
  g.beginPath(); D.frame.forEach((p, i) => i ? g.lineTo(sx(p[0]), sy(p[1])) : g.moveTo(sx(p[0]), sy(p[1]))); g.closePath(); g.stroke(); g.restore();
  // Sleipner: a small cross, nothing else
  const x = sx(D.inj.x), y = sy(D.inj.y), r = 4 * V.dpr, pulse = S.shots >= 5 && !S.unlocked ? .25 + .2 * Math.sin(performance.now() / 500) : 0;
  g.strokeStyle = `rgba(212,221,220,${.35 + pulse})`; g.lineWidth = V.dpr;
  g.beginPath(); g.moveTo(x - r, y); g.lineTo(x + r, y); g.moveTo(x, y - r); g.lineTo(x, y + r); g.stroke();
  g.fillStyle = 'rgba(212,221,220,.32)'; g.font = `500 ${9.5 * V.dpr}px Manrope, sans-serif`; g.textAlign = 'left';
  g.fillText('SLEIPNER', x + 8 * V.dpr, y + 3.5 * V.dpr);
}

// soft light helpers
function glow(x, y, r, rgb, al) {
  if (al <= .002 || r <= 0) return;
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, `rgba(${rgb},${al})`); gr.addColorStop(.35, `rgba(${rgb},${al * .45})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
}
function band(x, y, r, w, rgb, al) {          // a ring of light with soft edges
  if (al <= .002 || r <= 1) return;
  const r0 = Math.max(0, r - w), r1 = r + w, gr = g.createRadialGradient(x, y, r0, x, y, r1);
  gr.addColorStop(0, `rgba(${rgb},0)`); gr.addColorStop(.5, `rgba(${rgb},${al})`); gr.addColorStop(.62, `rgba(${rgb},${al * .35})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r1, 0, Math.PI * 2); g.moveTo(x + r0, y); g.arc(x, y, r0, Math.PI * 2, 0, true); g.fill();
}
const PALE = '214,228,230', DEEP = '96,170,196';
function rings(t) {
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const s of shots) {
    const a = t - s.t0, x = sx(s.x), y = sy(s.y), u = V.dpr;
    if (a >= 0 && a < DOWN + PAUSE) {
      // 1. the release: a bloom on the water
      glow(x, y, (40 + 60 * smooth(a / .5)) * u, PALE, .32 * Math.exp(-a * 4));
      // 2. the surface wavefronts: soft bands going out, each one weaker and wider
      for (let q = 0; q < 3; q++) {
        const b = a - q * .22; if (b < 0) continue;
        const p = b / (DOWN * .75), r = (10 + 240 * (1 - Math.pow(1 - clamp(p), 2.2))) * u;
        const al = .2 * (1 - smooth(p)) * Math.pow(.65, q);
        band(x, y, r, (7 + 34 * clamp(p)) * u, PALE, al);
        // glints where the front catches the light
        if (!s.glints) s.glints = Array.from({ length: 46 }, () => ({ th: Math.random() * 6.283, j: .9 + Math.random() * .2, f: Math.random() * 6.283, z: Math.random() }));
        if (q === 0 && p < 1) for (const k of s.glints) {
          const rr = r * k.j, tw = .5 + .5 * Math.sin(t * 9 + k.f), gx = x + Math.cos(k.th) * rr, gy = y + Math.sin(k.th) * rr * .96;
          g.fillStyle = `rgba(${PALE},${.5 * tw * (1 - smooth(p)) * (k.z > .5 ? 1 : .5)})`; g.fillRect(gx, gy, 1.3 * u, 1.3 * u);
        }
      }
      // 3. going down: the light gathers inward and darkens, rings closing toward the point
      const d = clamp((a - .7) / (DOWN - .7));
      if (d > 0 && d < 1) for (let q = 0; q < 3; q++) {
        const p = (d * 1.4 + q / 3) % 1, r = (150 * (1 - p) + 6) * u;
        band(x, y, r, (10 - 6 * p) * u, DEEP, .16 * Math.sin(Math.PI * p) * (1 - d * .5));
      }
      // 4. the pause: one point of light, breathing
      if (a > DOWN) { const b = a - DOWN; glow(x, y, (14 + 6 * Math.sin(b * 7)) * u, DEEP, .35 + .15 * Math.sin(b * 7)); }
      else glow(x, y, 10 * u, PALE, .5 * (1 - d * .4));
    }
    if (s.trace && t >= s.tR && t < s.tR + .6) {   // the strike: a flash across the sea, centred on the point
      const b = t - s.tR;
      g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(200,225,232,${.10 * Math.exp(-b * 12)})`; g.fillRect(0, 0, V.W, V.H);
      g.globalCompositeOperation = 'lighter'; glow(x, y, (120 + 500 * b) * u, '190,225,236', .4 * Math.exp(-b * 6));
    }
  }
  g.restore();
}

function outlines(t) {
  if (!S.unlocked) return;
  const p = smooth((t - S.outlineT) / 6); if (p <= 0) return;
  g.save(); g.lineWidth = V.dpr * .8; g.lineJoin = 'round';
  D.meta.outlines.layers.forEach((L, li) => {
    const q = smooth(p * 9 - li); if (q <= 0) return;   // deepest first, rising to layer 9
    g.strokeStyle = `rgba(143,216,230,${.12 + .28 * q * (li === 8 ? 1.4 : 1)})`;
    for (const ring of L.rings) { g.beginPath(); ring.forEach((pt, i) => i ? g.lineTo(sx(pt[0]), sy(pt[1])) : g.moveTo(sx(pt[0]), sy(pt[1]))); g.stroke(); }
  });
  g.restore();
}

function holdMark(t) {
  const h = S.holding; if (!h || h.sail) return;
  const a = t - h.t, x = sx(h.x), y = sy(h.y), u = V.dpr;
  g.save(); g.globalCompositeOperation = 'lighter';
  if (h.voice) {                                // listening: the light breathes with the voice
    const lv = audio.mic ? clamp(audio.mic.level * 14) : 0;
    glow(x, y, (26 + 60 * lv) * u, DEEP, .25 + .35 * lv);
    band(x, y, (18 + 40 * lv) * u, 6 * u, PALE, .25 + .3 * lv);
    if (h.auto) { const p = clamp((performance.now() / 1000 - h.autoT) / VOICE_AUTO);
      g.strokeStyle = `rgba(${PALE},.35)`; g.lineWidth = u; g.beginPath(); g.arc(x, y, 54 * u, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); g.stroke(); }
    g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(212,221,220,.6)'; g.font = `500 ${9.5 * u}px Manrope, sans-serif`; g.textAlign = 'center';
    g.fillText('LISTENING', x, y + 72 * u);
  } else {                                      // charging: light gathers, small ripples leave while you hold
    const c = 1 - Math.exp(-a * 1.2);
    glow(x, y, (24 + 50 * c) * u, PALE, .16 + .22 * c);
    for (let q = 0; q < 3; q++) { const p = ((a * .9) + q / 3) % 1; band(x, y, (8 + 46 * c * p + 6) * u, 4 * u, PALE, .18 * (1 - p) * c); }
  }
  glow(x, y, 6 * u, PALE, .9);
  g.restore();
}

function readout(t) {
  const s = shots[shots.length - 1]; if (!s) return;
  const a = t - s.t0, lines = [`E ${Math.round(s.x)}  N ${Math.round(s.y)}`];
  if (!s.trace) lines.push(a > DOWN ? 'no recording here' : '');
  else if (t < s.tR) lines.push(`${(Math.min(a, DOWN) / DOWN * .76).toFixed(2)} s ↓`);
  else {
    const sl = s.slice ?? D.c.n_slices - 1, tw = D.c.t0_s + sl * D.c.dt_s;
    lines.push(`${tw.toFixed(3)} s ↑`, `1994 → 2010  ${s.db >= 0 ? '+' : '−'}${Math.abs(s.db).toFixed(1)} dB`);
  }
  const txt = lines.join('\n'); if (txt !== S.lastText) { $('readout').textContent = txt; S.lastText = txt; }
}

function loop(now) {
  const t = now / 1000;
  if (D.frame) {
    let dv = 0;
    if (S.dive) {                                  // the dive: the view falls toward the store, the sea goes dark
      dv = smooth((t - S.dive) / DIVE);
      const B = V.base, f = 1 + 7 * dv * dv;
      V.k = B.k * f; V.x0 = B.x0 + (D.inj.x - B.x0) * dv; V.y0 = B.y0 + (D.inj.y - B.y0) * dv;
      if (t - S.dive > DIVE + .2 && !S.gone) { S.gone = true; location.href = $('descend').href; }
    }
    for (const s of shots) s.env = s.trace && audio.ac ? envelope() : 0;
    surface(reduced ? 0 : t);
    frameLine(); cloud(t); outlines(t); track(t); rings(t); holdMark(t); readout(t);
    if (S.dive) { g.fillStyle = `rgba(3,7,9,${clamp(dv * 1.15)})`; g.fillRect(0, 0, V.W, V.H); }
    idle(t);
    while (shots.length && t - shots[0].t0 > DOWN + PAUSE + FLASH + AFTER + 1) shots.shift();
  }
  requestAnimationFrame(loop);
}

// ---------- the dive into the descent ----------
const DIVE = reduced ? 1.2 : 3.4;
function dive(e) {
  e.preventDefault(); if (S.dive) return;
  S.dive = performance.now() / 1000; $('descend').classList.remove('on'); hint('');
  // keep the cloud lit while falling: one last sounding over the store
  const t = traceAt(D.inj.x, D.inj.y);
  if (t) shots.push({ x: t.x, y: t.y, t0: S.dive - DOWN - PAUSE, tR: S.dive, trace: t, env: 0, grid: toGrid(D.c.affine, t.x, t.y), db: changeDb(t.k) });
  if (audio.ac) {                                  // a low, falling rush of water
    const ac = audio.ac, now = ac.currentTime, N = ac.sampleRate * (DIVE + .5), b = ac.createBuffer(1, N, ac.sampleRate), d = b.getChannelData(0);
    for (let n = 0; n < N; n++) d[n] = Math.random() * 2 - 1;
    const src = ac.createBufferSource(); src.buffer = b;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 4; lp.frequency.setValueAtTime(900, now); lp.frequency.exponentialRampToValueAtTime(45, now + DIVE);
    const gn = ac.createGain(); gn.gain.setValueAtTime(0, now); gn.gain.linearRampToValueAtTime(.35, now + DIVE * .5); gn.gain.linearRampToValueAtTime(0, now + DIVE + .3);
    src.connect(lp).connect(gn).connect(audio.master); src.start(now);
  }
}

// ---------- exhibition: a ghost ship when no one is here, and a fresh sea for the next visitor ----------
const IDLE_GHOST = 60, GHOST_EVERY = 45, IDLE_RESET = 240;
function touched() { S.lastInput = performance.now() / 1000; if (S.ghostShip) { S.ghostShip = null; S.trackEnd = S.lastInput; } }
function idle(t) {
  if (!S.started || S.dive) return;
  const q = t - (S.lastInput || t);
  if (q > IDLE_RESET) { reset(); return; }
  const G = S.ghostShip;
  if (!G && q > IDLE_GHOST && t - (S.ghostAt ?? -1e9) > GHOST_EVERY && !S.holding) {
    // a line roughly north-south across the survey, offset a little each time
    const off = (Math.random() - .5) * 1400, ang = (Math.random() - .5) * .5, L = 4200;
    const cx = D.inj.x + off, cy = D.inj.y + (Math.random() - .5) * 800;
    const from = [cx - Math.sin(ang) * L / 2, cy - Math.cos(ang) * L / 2], to = [cx + Math.sin(ang) * L / 2, cy + Math.cos(ang) * L / 2];
    if (Math.random() < .5) from.reverse(), to.reverse();
    S.ghostShip = { t0: t, dur: 9, from, to, last: from.slice(), lastT: 0 }; S.ghostAt = t; S.track = [{ x: from[0], y: from[1], t }];
    return;
  }
  if (G) {
    const p = (t - G.t0) / G.dur;
    if (p >= 1) { S.ghostShip = null; S.trackEnd = t; return; }
    const x = G.from[0] + (G.to[0] - G.from[0]) * p, y = G.from[1] + (G.to[1] - G.from[1]) * p;
    S.track.push({ x, y, t }); if (S.track.length > 400) S.track.shift();
    if (Math.hypot(x - G.last[0], y - G.last[1]) >= SAIL_STEP * 1.6 && t - G.lastT >= .6) { G.last = [x, y]; G.lastT = t; send(x, y, pulse(audio.ac.sampleRate, .12), true); }
  }
}
function reset() {
  shots.length = 0; D.ghost.fill(0); D.heard.fill(0); S.track = null; S.ghostShip = null;
  Object.assign(S, { shots: 0, unlocked: false, sailed: false, holding: null, started: false, lastText: '' });
  $('readout').textContent = ''; const a = $('descend'); a.classList.remove('on'); a.hidden = true; hint('');
  const th = $('threshold'); th.hidden = false; requestAnimationFrame(() => th.classList.remove('gone'));
}

// ---------- sound ----------
const audio = {};
async function initAudio() {
  if (audio.ac) return audio.ac.resume();
  const ac = audio.ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
  audio.master = ac.createGain(); audio.master.gain.value = .9;
  const lim = ac.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .001; lim.release.value = .25;
  audio.master.connect(lim).connect(ac.destination);
  audio.echo = ac.createGain(); audio.an = ac.createAnalyser(); audio.an.fftSize = 1024; audio.buf = new Float32Array(1024);
  audio.echo.connect(audio.an); audio.echo.connect(audio.master);
  audio.dry = ac.createGain(); audio.dry.gain.value = .3; audio.dry.connect(audio.master);
  // the sea, very quietly: brown noise through a slowly moving low-pass
  const N = ac.sampleRate * 4, b = ac.createBuffer(1, N, ac.sampleRate), d = b.getChannelData(0); let last = 0;
  for (let n = 0; n < N; n++) { last = (last + .02 * (Math.random() * 2 - 1)) / 1.02; d[n] = last * 3.5; }
  const src = ac.createBufferSource(); src.buffer = b; src.loop = true;
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380;
  const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = .07; lg.gain.value = 160; lfo.connect(lg).connect(lp.frequency); lfo.start();
  const sg = ac.createGain(); sg.gain.value = .0; sg.gain.linearRampToValueAtTime(.05, ac.currentTime + 4);
  src.connect(lp).connect(sg).connect(audio.master); src.start();
  audio.irCache = new Map();
  return ac.resume();
}
function envelope() {
  audio.an.getFloatTimeDomainData(audio.buf); let s = 0; for (const v of audio.buf) s += v * v; return Math.sqrt(s / audio.buf.length);
}
// A pulse like a seismic source: a sharp primary and a train of bubble pulses,
// with a falling body that the ear can follow. A longer hold makes a longer sound.
function pulse(sr, hold) {
  const L = clamp(.12 + hold * .9, .12, 2.2), N = Math.round(L * sr), x = new Float32Array(N);
  const bump = (t0, w, a) => { const n0 = Math.round(t0 * sr), m = Math.max(2, Math.round(w * sr));
    for (let n = 0; n < 2 * m && n0 + n < N; n++) x[n0 + n] += a * .5 * (1 - Math.cos(Math.PI * n / m)); };
  bump(0, .002, 1);
  const P = .11 + .05 * clamp(hold / 2);                  // bubble period
  for (let q = 1; q * P < L; q++) bump(q * P, .005 + .003 * q, .62 * Math.pow(.72, q));
  let ph = 0;
  for (let n = 0; n < N; n++) { const t = n / sr, f = 46 + 70 * Math.exp(-t * 3 / L); ph += 2 * Math.PI * f / sr;
    const e = Math.min(1, t / .004) * Math.exp(-t * 3.2 / L); x[n] += .5 * Math.tanh(1.8 * Math.sin(ph)) * e; }
  return x;
}
function irBuffer(k, speed) {
  const key = k + '|' + speed; if (audio.irCache.has(key)) return audio.irCache.get(key);
  const ac = audio.ac, sr = ac.sampleRate, tr = rawTrace(k, 2010), dt = D.t.dt_s, ns = tr.length, N = Math.ceil(ns * dt / speed * sr);
  const b = ac.createBuffer(1, N, sr), o = b.getChannelData(0), a = 3, gn = .18 * Math.sqrt(speed) / (sr * dt);
  for (let n = 0; n < N; n++) {
    const p = n * speed / sr / dt, q = Math.floor(p); let v = 0;
    for (let m = q - a + 1; m <= q + a; m++) { if (m < 0 || m >= ns) continue; const d = p - m;
      v += tr[m] * (d === 0 ? 1 : a * Math.sin(Math.PI * d) * Math.sin(Math.PI * d / a) / (Math.PI * Math.PI * d * d)); }
    o[n] = v * gn * Math.min(1, (N - n) / (sr * .05));
  }
  if (audio.irCache.size > 40) audio.irCache.delete(audio.irCache.keys().next().value);
  audio.irCache.set(key, b); return b;
}
const buffer = x => { const b = audio.ac.createBuffer(1, x.length, audio.ac.sampleRate); b.getChannelData(0).set(x); return b; };

// voice: recorded only while the sea is held
async function micOn() {
  if (audio.mic) return true;
  try {
    const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } });
    const src = audio.ac.createMediaStreamSource(st), sp = audio.ac.createScriptProcessor(2048, 1, 1), mute = audio.ac.createGain(); mute.gain.value = 0;
    audio.mic = { chunks: null, level: 0 }; sp.onaudioprocess = e => {
      const c = e.inputBuffer.getChannelData(0); let q = 0; for (const v of c) q += v * v; audio.mic.level = Math.sqrt(q / c.length);
      if (audio.mic.chunks && audio.mic.n < audio.ac.sampleRate * 4) { audio.mic.chunks.push(c.slice()); audio.mic.n += c.length; } };
    src.connect(sp).connect(mute).connect(audio.ac.destination); return true;
  } catch (e) { hint('The microphone is not available. The pulse is used instead.'); setMode('pulse'); return false; }
}
function voiceTake() {
  const ch = audio.mic?.chunks; audio.mic && (audio.mic.chunks = null); if (!ch || !ch.length) return null;
  const n = ch.reduce((a, c) => a + c.length, 0), x = new Float32Array(n); let o = 0; for (const c of ch) { x.set(c, o); o += c.length; }
  let pk = 0; for (const v of x) pk = Math.max(pk, Math.abs(v)); if (pk < .003) return null;
  const f = Math.round(audio.ac.sampleRate * .02); for (let i = 0; i < f; i++) { x[i] *= i / f; x[n - 1 - i] *= i / f; }
  return x;
}

function drawWave(x) {             // the last pulse, drawn small beside its name
  const c = $('wave'); if (!c) return; const w = c.width, h = c.height, q = c.getContext('2d'); q.clearRect(0, 0, w, h);
  let pk = 1e-9; for (const v of x) pk = Math.max(pk, Math.abs(v));
  q.strokeStyle = 'rgba(212,221,220,.85)'; q.lineWidth = 1; q.beginPath();
  for (let p = 0; p < w; p++) { const a = Math.floor(p / w * x.length), b = Math.max(a + 1, Math.floor((p + 1) / w * x.length)); let lo = 0, hi = 0;
    for (let n = a; n < b; n++) { lo = Math.min(lo, x[n]); hi = Math.max(hi, x[n]); } q.moveTo(p + .5, h / 2 - hi / pk * h * .45); q.lineTo(p + .5, h / 2 - lo / pk * h * .45 + .5); }
  q.stroke(); c.animate?.([{ opacity: 1 }, { opacity: .55 }], { duration: 1200, fill: 'forwards' });
}
function send(x, y, src, ghost) {
  drawWave(src);
  const ac = audio.ac, t = traceAt(x, y), now = ac.currentTime + .02, wall = performance.now() / 1000;
  let pk = 1e-9, e = 0; for (const v of src) { pk = Math.max(pk, Math.abs(v)); e += v * v; }
  const pan = clamp((x - V.x0) / 2500, -.6, .6), p = ac.createStereoPanner(); p.pan.value = pan; p.connect(audio.dry);
  const d = ac.createBufferSource(); d.buffer = buffer(src.map(v => v / pk * .9)); d.connect(p); d.start(now);
  const s = { x, y, t0: wall, tR: wall + DOWN + PAUSE, trace: t, env: 0 };
  if (t) {
    s.grid = toGrid(D.c.affine, t.x, t.y); s.db = changeDb(t.k);
    const k = Math.sqrt(.02 * ac.sampleRate / Math.max(e, 1e-12));
    const c = ac.createConvolver(); c.normalize = false; c.buffer = irBuffer(t.k, S.speed);
    const b = ac.createBufferSource(); b.buffer = buffer(src.map(v => v * k));
    const ep = ac.createStereoPanner(); ep.pan.value = pan; b.connect(c).connect(ep).connect(audio.echo); b.start(now + DOWN + PAUSE);
    b.onended = () => setTimeout(() => { try { c.disconnect(); ep.disconnect(); p.disconnect(); } catch (e) { } }, 3000);
    const f = ghost ? 0 : hear(t.x, t.y);
    if (!S.unlocked && f >= .55 && S.shots >= 4) setTimeout(unlock, (DOWN + PAUSE + FLASH) * 1000);
  }
  shots.push(s); if (shots.length > 16) shots.shift(); if (ghost) return; S.shots++;
  if (!t) setTimeout(() => hint('Nothing came back from here. Try inside the dotted line, near Sleipner.'), (DOWN + PAUSE) * 1000);
  if (S.shots === 1 && S.mode !== 'voice' && t) setTimeout(() => hint(''), 2500);
  if (S.shots === 4 && !S.unlocked) hint('Listen across the sea. Where the light returns stronger, something has changed.');
  if (S.shots === 6) hint('');
}
function unlock() {
  if (S.unlocked) return; S.unlocked = true; S.outlineT = performance.now() / 1000;
  const a = $('descend'); a.hidden = false; requestAnimationFrame(() => a.classList.add('on'));
}

// ---------- gesture ----------
let hintTimer;
function hint(text) { const h = $('hint'); h.style.opacity = 0; clearTimeout(hintTimer); if (text) hintTimer = setTimeout(() => { h.textContent = text; h.style.opacity = 1; }, 500); }
function setMode(m) {
  S.mode = m; document.querySelectorAll('.mode button').forEach(b => b.setAttribute('aria-checked', b.dataset.mode === m));
}
const VOICE_AUTO = 3;
const SAIL_STEP = 160, SAIL_GAP = .38;   // metres between shots along a sailed line, and the shortest gap in seconds
async function press(px, py) {
  if (!S.started || !D.frame || S.holding) return;
  S.holding = { x: wx(px * V.dpr), y: wy(py * V.dpr), px, py, t: performance.now() / 1000, voice: false, sail: false };
}
function move(px, py) {
  const h = S.holding; if (!h) return;
  const x = wx(px * V.dpr), y = wy(py * V.dpr), now = performance.now() / 1000;
  if (!h.sail) {
    if (Math.hypot(px - h.px, py - h.py) < 14) return;
    h.sail = true; h.last = [h.x, h.y]; h.lastT = 0; S.track = [{ x: h.x, y: h.y, t: now }];
    if (!S.sailed) { S.sailed = true; hint('You are sailing a survey line. Each pulse goes down as you pass.'); }
  }
  h.x = x; h.y = y; S.track.push({ x, y, t: now }); if (S.track.length > 400) S.track.shift();
  if (Math.hypot(x - h.last[0], y - h.last[1]) >= SAIL_STEP && now - h.lastT >= SAIL_GAP) {
    h.last = [x, y]; h.lastT = now; send(x, y, pulse(audio.ac.sampleRate, .12));
  }
}
function release() {
  const h = S.holding; if (!h) return; S.holding = null;
  if (h.sail) { S.trackEnd = performance.now() / 1000; return; }
  send(h.x, h.y, pulse(audio.ac.sampleRate, performance.now() / 1000 - h.t));
}
function track(t) {                       // the ship's wake: a thin line that fades
  const T = S.track; if (!T || T.length < 2) return;
  const end = S.holding?.sail || S.ghostShip ? t : (S.trackEnd || t), fade = 1 - smooth((t - end) / 4); if (fade <= 0) { S.track = null; return; }
  g.save(); g.lineCap = 'round';
  for (let i = 1; i < T.length; i++) {
    const age = t - T[i].t, al = .35 * Math.exp(-age / 3) * fade; if (al < .01) continue;
    g.strokeStyle = `rgba(212,221,220,${al})`; g.lineWidth = V.dpr * (1 + 2 * Math.exp(-age));
    g.beginPath(); g.moveTo(sx(T[i - 1].x), sy(T[i - 1].y)); g.lineTo(sx(T[i].x), sy(T[i].y)); g.stroke();
  }
  if (S.holding?.sail || S.ghostShip) {                   // the ship: a small point of light at the head
    const p = T[T.length - 1]; g.globalCompositeOperation = 'lighter'; glow(sx(p.x), sy(p.y), 14 * V.dpr, PALE, .5); glow(sx(p.x), sy(p.y), 4 * V.dpr, PALE, .9);
  }
  g.restore();
}

function bind() {
  ['pointerdown', 'pointermove', 'keydown'].forEach(ev => addEventListener(ev, touched, { capture: true }));
  $('descend').addEventListener('click', dive);
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); press(e.clientX, e.clientY); });
  cv.addEventListener('pointermove', e => move(e.clientX, e.clientY));
  cv.addEventListener('pointerup', release); cv.addEventListener('pointercancel', release);
  cv.addEventListener('keydown', e => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && !S.holding) { e.preventDefault(); press(innerWidth / 2 + (Math.random() - .5) * 200, innerHeight / 2 + (Math.random() - .5) * 300); }
  });
  cv.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') release(); });
  document.querySelectorAll('.mode button').forEach(b => b.addEventListener('click', async () => {
    if (b.dataset.mode === 'voice') { setMode('voice'); if (audio.ac && await micOn()) hint('Now click the sea and speak. The sea listens for 3 seconds.'); }
    else { setMode('pulse'); hint('Click the sea. Hold longer for a longer, deeper sound.'); }
  }));
  document.querySelectorAll('[data-start]').forEach(b => b.addEventListener('click', async () => {
    S.speed = +b.dataset.start; await initAudio(); S.started = true; touched();
    $('threshold').classList.add('gone'); setTimeout(() => $('threshold').hidden = true, 1500); cv.focus();
    hint('Click the sea inside the dotted line, or drag to sail a line. Then wait.');
  }));
  $('about-open').addEventListener('click', () => { $('about').hidden = false; $('about-close').focus(); });
  $('about-close').addEventListener('click', () => { $('about').hidden = true; cv.focus(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') $('about').hidden = true; });
  addEventListener('resize', fit);
}

bind(); fit(); requestAnimationFrame(loop); drawWave(pulse(8000, .3));
load().then(fit).catch(e => { $('hint').textContent = 'The data could not be loaded (' + e.message + '). Open this page through a web server.'; $('hint').style.opacity = 1; });
