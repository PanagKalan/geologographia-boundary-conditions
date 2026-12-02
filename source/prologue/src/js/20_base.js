/* GEO field: a dense, static trace field rendered once into an offscreen canvas.
   It is a procedural drawing of "material traces", not data. */
const BASE = { cv: document.createElement('canvas'), k: 0, x0: -900, x1: 660 };
const TRACE_SEGS = []; // a reusable sample of segments for the GEO "collection" overlay

function buildBase(force) {
  const k = clamp(S.scale * S.dpr, 0.7, 2);
  if (!force && BASE.k && Math.abs(BASE.k - k) / BASE.k < 0.22) return;
  BASE.k = k; paintBase(BASE.cv, k);
}
function paintBase(cv, k) {
  const W = BASE.x1 - BASE.x0;
  cv.width = Math.round(W * k); cv.height = Math.round(G.H * k);
  const b = cv.getContext('2d');
  b.setTransform(k, 0, 0, k, -BASE.x0 * k, 0);
  b.clearRect(BASE.x0, 0, W, G.H);
  const r = seeded(4242);
  TRACE_SEGS.length = 0;
  const xMin = BASE.x0, xMax = 610;
  // 1. long faint crossing lines (two dominant families plus noise)
  for (let j = 0; j < 1900; j++) {
    const fam = r();
    const ang = fam < 0.42 ? (-0.35 + r() * 0.5) : fam < 0.8 ? (1.05 + r() * 0.6) : r() * Math.PI;
    const len = 60 + Math.pow(r(), 1.6) * 520;
    const x = xMin + r() * (xMax - xMin + 80), y = -40 + r() * 920;
    b.strokeStyle = ink(0.045 + r() * 0.17); b.lineWidth = 0.45 + r() * 0.65;
    b.beginPath(); b.moveTo(x, y); b.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len); b.stroke();
    if (j % 9 === 0) TRACE_SEGS.push([x, y, x + Math.cos(ang) * Math.min(len, 160), y + Math.sin(ang) * Math.min(len, 160)]);
  }
  // 2. darker short strokes
  for (let j = 0; j < 420; j++) {
    const x = xMin + r() * (xMax - xMin), y = r() * 840, ang = r() * Math.PI, len = 20 + r() * 150;
    b.strokeStyle = ink(0.16 + r() * 0.3); b.lineWidth = 0.6 + r() * 0.7;
    b.beginPath(); b.moveTo(x, y); b.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len); b.stroke();
  }
  // 3. jittered polylines (turbulent traces)
  for (let j = 0; j < 520; j++) {
    let px = xMin + r() * (xMax - xMin), py = r() * 840; const n = 5 + Math.floor(r() * 16);
    b.strokeStyle = ink(0.04 + r() * 0.16); b.lineWidth = 0.4 + r() * 0.6; b.beginPath(); b.moveTo(px, py);
    for (let z = 0; z < n; z++) { px += (r() - 0.45) * 26; py += (r() - 0.5) * 26; b.lineTo(px, py); }
    b.stroke();
  }
  // 4. curved bundles: smooth parallel arcs, a few of them dark
  for (let g = 0; g < 8; g++) {
    const cx0 = xMin + 220 + r() * (xMax - xMin - 160), cy0 = 60 + r() * 720, rad = 110 + r() * 420, a0 = r() * TAU, span = 0.3 + r() * 0.75;
    const n = 9 + Math.floor(r() * 24), dark = g < 3;
    for (let s2 = 0; s2 < n; s2++) {
      b.strokeStyle = ink(dark ? 0.28 + r() * 0.42 : 0.05 + r() * 0.1); b.lineWidth = dark ? 0.8 + r() * 0.7 : 0.55;
      b.beginPath(); b.arc(cx0, cy0, rad + s2 * (1.3 + r() * 0.9), a0 + r() * 0.05, a0 + span + r() * 0.07); b.stroke();
    }
  }
  // 5. faint orbits
  for (let g = 0; g < 7; g++) {
    const x = xMin + 150 + r() * 600, y = 100 + r() * 640;
    b.strokeStyle = ink(0.05 + r() * 0.06); b.lineWidth = 0.6;
    b.beginPath(); b.ellipse(x, y, 60 + r() * 260, 30 + r() * 180, r() * Math.PI, 0, TAU); b.stroke();
  }
  // 6. chains of small rings
  for (let g = 0; g < 4; g++) {
    let x = xMin + 200 + r() * 500, y = 60 + r() * 700; const a = r() * TAU, n = 7 + Math.floor(r() * 9), step = 16 + r() * 12;
    for (let s = 0; s < n; s++) {
      b.strokeStyle = ink(0.45); b.lineWidth = 0.9; b.beginPath(); b.arc(x, y, 3.2 + r() * 2.6, 0, TAU); b.stroke();
      x += Math.cos(a + s * 0.08) * step; y += Math.sin(a + s * 0.08) * step;
    }
  }
  // 7. stipple
  for (let j = 0; j < 2600; j++) { b.fillStyle = ink(0.06 + r() * 0.16); b.fillRect(xMin + r() * (xMax - xMin + 60), r() * 840, 0.9, 0.9); }
}
