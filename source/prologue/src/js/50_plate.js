/* GRAPHIA plate: the map of the active landscape. The standard map shows only the
   'visible' node; layers add structures, living beings, flows and unknowns; NEGATIVE
   prints the complement of what is shown. Node positions encode the point of view,
   never geography. */
const P = G.plate;
const LAYOUT_CACHE = {};
const FB = () => clamp(0.62 / S.scale, 1, 1.45); // label boost on small screens
const AV = () => (P.h - 130 - 120) / 2;           // usable half-height between title and legend
const MIDY = () => P.y + 130 + AV();
const RING_LBL = {
  en: { v: 'NEAR · VISIBLE', b: 'INFRASTRUCTURE', l: 'LIVING BEINGS', u: 'UNKNOWN · FAR' },
  el: { v: 'ΚΟΝΤΑ · ΟΡΑΤΟ', b: 'ΥΠΟΔΟΜΕΣ', l: 'ΕΜΒΙΑ ΟΝΤΑ', u: 'ΑΓΝΩΣΤΟ · ΜΑΚΡΙΑ' }
};
const VIEW_LBL = {
  en: { umwelt: 'UMWELT · what this organism can sense', source: 'SOURCES', sink: 'SINKS', isolated: 'NOT IN A FLOW' },
  el: { umwelt: 'UMWELT · ό,τι αντιλαμβάνεται αυτός ο οργανισμός', source: 'ΠΗΓΕΣ', sink: 'ΑΠΟΔΕΚΤΕΣ', isolated: 'ΕΚΤΟΣ ΡΟΗΣ' }
};

function layoutFor(land, view) {
  const key = land.id + '|' + view; if (LAYOUT_CACHE[key]) return LAYOUT_CACHE[key];
  const r = seeded(hashStr(key)); const pos = {};
  const by = { v: [], b: [], l: [], u: [] }; land.nodes.forEach(n => by[n.t].push(n));
  if (view === 'human') {
    const hx = P.x + 64, hy = MIDY(); pos.home = { x: hx, y: hy };
    const rings = { v: 150, b: 290, l: 425, u: 560 };
    ['v', 'b', 'l', 'u'].forEach(t => {
      const arr = by[t], rad = rings[t], maxA = Math.min(62 * DEG, Math.asin(Math.min(0.97, (AV() - 8) / rad)));
      arr.forEach((n, k) => {
        let a = arr.length === 1 ? (r() - 0.5) * 0.6 : -maxA + 2 * maxA * (k / (arr.length - 1));
        a += (r() - 0.5) * 0.08;
        pos[n.id] = { x: hx + rad * Math.cos(a), y: hy + rad * Math.sin(a) };
      });
    });
  } else if (view === 'nonhuman') {
    const cx = P.cx + 30, cy = MIDY(), av = AV();
    by.l.forEach((n, k) => { const a = k / by.l.length * TAU + r() * 0.5 - 0.6; const rad = by.l.length > 1 ? 105 + r() * 40 : 0; pos[n.id] = { x: cx + rad * Math.cos(a) * 1.15, y: cy + rad * Math.sin(a) * 0.8 }; });
    by.b.forEach((n, k) => { const a = -Math.PI * 0.92 + (by.b.length > 1 ? k / (by.b.length - 1) : 0.5) * Math.PI * 1.84; pos[n.id] = { x: cx + 290 * Math.cos(a), y: cy + (av - 12) * Math.sin(a) }; });
    const corners = [[P.x + 110, cy + av - 10], [P.x + P.w - 190, cy + av - 4], [P.x + P.w - 180, cy - av + 20]];
    by.u.forEach((n, k) => { const c = corners[k % 3]; pos[n.id] = { x: c[0] + (k > 2 ? 40 : 0), y: c[1] - (k > 2 ? 54 : 0) }; });
    by.v.forEach((n, k) => { pos[n.id] = { x: P.x + 70, y: cy - av + 30 + k * 46 }; });
  } else {
    const rank = {}; const ids = land.nodes.map(n => n.id); const inFlow = new Set();
    land.flows.forEach(([a, b]) => { inFlow.add(a); inFlow.add(b); });
    ids.forEach(id => { if (inFlow.has(id)) rank[id] = 0; });
    for (let it = 0; it < ids.length; it++) land.flows.forEach(([a, b]) => { if (rank[b] < rank[a] + 1 && rank[a] < ids.length) rank[b] = rank[a] + 1; });
    const maxR = Math.max(1, ...Object.values(rank));
    const cols = {}; Object.entries(rank).forEach(([id, rk]) => { (cols[rk] = cols[rk] || []).push(id); });
    Object.entries(cols).forEach(([rk, arr]) => {
      const y0 = P.y + 150, y1 = P.y + P.h - 200;
      arr.forEach((id, k) => { pos[id] = { x: P.x + 90 + rk * (P.w - 220) / maxR, y: arr.length === 1 ? (y0 + y1) / 2 : y0 + k * (y1 - y0) / (arr.length - 1) }; });
    });
    const iso = ids.filter(id => !inFlow.has(id));
    iso.forEach((id, k) => { pos[id] = { x: P.x + 110 + k * Math.min(200, (P.w - 220) / Math.max(1, iso.length - 1 || 1)), y: P.y + P.h - 150 }; });
    pos._ranks = maxR;
  }
  LAYOUT_CACHE[key] = pos; return pos;
}

function wrapText(ctx, text, x, y, maxW, lh, maxLines) {
  const words = String(text).split(/\s+/); let line = '', n = 0;
  for (let i = 0; i < words.length; i++) {
    const test = line ? line + ' ' + words[i] : words[i];
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, y + n * lh); n++; line = words[i]; if (maxLines && n >= maxLines) return n; }
    else line = test;
  }
  if (line) { ctx.fillText(line, x, y + n * lh); n++; }
  return n;
}

/* grammar backgrounds: distinct procedural vocabularies per landscape class */
function drawGrammar(ctx, l, t, fg) {
  const r = seeded(hashStr(l.id + 'g')); const X = P.x, Y = P.y, W = P.w, H = P.h; const tt = t / 1000;
  const boost = ['strata', 'capture', 'benthic', 'sediment', 'chain', 'grid', 'thermal', 'atmos', 'mesh'].includes(l.grammar) ? 1.7 : 1;
  const fg0 = fg; fg = a => fg0(Math.min(1, a * boost));
  ctx.save(); ctx.beginPath(); ctx.rect(X, Y, W, H); ctx.clip(); ctx.lineWidth = 1.1;
  switch (l.grammar) {
    case 'server': {
      for (let row = 0; row < 15; row++) { const y = Y + 120 + row * 38; ctx.strokeStyle = fg(0.09); ctx.strokeRect(X + 30, y, W - 60, 22);
        for (let k = 0; k < 40; k++) { const on = (Math.sin(tt * 1.7 + k * 1.3 + row * 2.1) + 1) / 2; ctx.fillStyle = fg(0.03 + on * 0.08); ctx.fillRect(X + 38 + k * 15.6, y + 8, 6, 6); } }
      break; }
    case 'thermal': {
      for (let k = 0; k < 16; k++) { ctx.strokeStyle = fg(0.08 + (k % 4) * 0.04); ctx.beginPath();
        for (let a = 0; a <= 64; a++) { const th = a / 64 * TAU, rr = 40 + k * 22 + Math.sin(th * 3 + k + tt * 0.4) * 9; const x = X + W * 0.62 + Math.cos(th) * rr * 1.25, y = Y + H * 0.55 + Math.sin(th) * rr; a ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
      for (let k = 0; k < 12; k++) { const x0 = X + 60 + k * 52; ctx.strokeStyle = fg(0.12); ctx.beginPath(); for (let y = Y + H; y > Y + 80; y -= 8) { const x = x0 + Math.sin(y * 0.03 + tt + k) * 10; y === Y + H ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
      break; }
    case 'benthic': case 'sediment': {
      const deep = l.grammar === 'benthic';
      for (let k = 0; k < 30; k++) { const y0 = Y + 150 + k * 18; ctx.strokeStyle = fg(0.05 + (k % 5) * 0.035); ctx.beginPath();
        for (let x = X; x <= X + W; x += 8) { const y = y0 + Math.sin(x * 0.011 + k * 0.4 + tt * 0.12) * 12 + Math.sin(x * 0.031 + k) * 5; x === X ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
      for (let k = 0; k < (deep ? 150 : 90); k++) { const x = X + r() * W, y = Y + H * 0.62 + r() * H * 0.36; ctx.fillStyle = fg(0.18 + r() * 0.3); ctx.beginPath(); ctx.ellipse(x, y, 2 + r() * 5, 1.5 + r() * 3, r(), 0, TAU); ctx.fill(); }
      if (!deep) for (let k = 0; k < 40; k++) { const x = X + r() * W, y = Y + H * 0.6 + r() * H * 0.36; ctx.strokeStyle = fg(0.25); ctx.beginPath(); ctx.arc(x, y, 6 + r() * 10, r() * TAU, r() * TAU + 1.6); ctx.stroke(); }
      ctx.setLineDash([2, 6]); for (let k = 0; k < 9; k++) { const x = X + 50 + k * 75; ctx.strokeStyle = fg(0.12); ctx.beginPath(); ctx.moveTo(x, Y + 70); ctx.lineTo(x, Y + H * 0.6); ctx.stroke(); } ctx.setLineDash([]);
      ctx.font = `9px ${C.fMono}`; ctx.fillStyle = fg(0.5); for (let k = 0; k < 6; k++) ctx.fillText((lang === 'el' ? 'ΣΧΗΜ. ΒΑΘΟΣ ' : 'SCHEM. DEPTH ') + (k + 1), X + W - 118, Y + 120 + k * 100);
      break; }
    case 'atmos': {
      const ox = X + 140, oy = Y + H * 0.42;
      for (let k = 0; k < 320; k++) { const a = -0.9 + r() * 1.8, rr = 30 + r() * 560, cur = Math.sin(tt * 0.3 + k) * 0.05; const x = ox + Math.cos(a + cur) * rr, y = oy + Math.sin(a + cur) * rr * 0.75; ctx.strokeStyle = fg(0.05 + r() * 0.2); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 18, y - 6, x + 30 + r() * 30, y + (r() - 0.5) * 12); ctx.stroke(); }
      for (let k = 0; k < 7; k++) { ctx.strokeStyle = fg(0.12); ctx.beginPath(); ctx.ellipse(X + W * 0.55, Y + H * 0.5, 80 + k * 45, 50 + k * 30, 0.1, 0, TAU); ctx.stroke(); }
      break; }
    case 'strata': case 'capture': {
      const top = Y + (l.grammar === 'capture' ? H * 0.5 : H * 0.28);
      ctx.strokeStyle = fg(0.6); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(X, top); ctx.lineTo(X + W, top); ctx.stroke(); ctx.lineWidth = 0.8;
      for (let k = 0; k < 9; k++) { const y0 = top + 28 + k * ((Y + H - top - 30) / 9); ctx.strokeStyle = fg(0.25);
        ctx.beginPath(); for (let x = X; x <= X + W; x += 10) { const dome = k >= 4 && k <= 5 ? -Math.exp(-Math.pow((x - (X + W * 0.6)) / 140, 2)) * 34 : 0; const y = y0 + Math.sin(x * 0.006 + k) * 6 + dome; x === X ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
        if (k % 2) for (let x = X + 8; x < X + W; x += 14 + (k % 3) * 4) { ctx.strokeStyle = fg(0.1); ctx.beginPath(); ctx.moveTo(x, y0 + 6); ctx.lineTo(x + 7, y0 + 16); ctx.stroke(); } }
      if (l.grammar === 'capture') { for (let k = 0; k < 5; k++) { const bx = X + 50 + k * 128, by = Y + 150 + k * 34; ctx.strokeStyle = fg(0.2); ctx.strokeRect(bx, by, 82, 40); if (k < 4) { ctx.beginPath(); ctx.moveTo(bx + 82, by + 20); ctx.lineTo(bx + 128, by + 54); ctx.stroke(); } } }
      const pulse = (Math.sin(tt * 1.2) + 1) / 2; ctx.strokeStyle = fg(0.12 + pulse * 0.15); ctx.beginPath(); ctx.ellipse(X + W * 0.6, top + 200, 120 + pulse * 18, 40 + pulse * 6, 0, 0, TAU); ctx.stroke();
      break; }
    case 'machine': {
      for (let x = X + 20; x < X + W; x += 28) { ctx.strokeStyle = fg(0.08); ctx.beginPath(); ctx.moveTo(x, Y + 90); ctx.lineTo(x, Y + H - 20); ctx.stroke(); }
      for (let y = Y + 90; y < Y + H; y += 28) { ctx.strokeStyle = fg(0.08); ctx.beginPath(); ctx.moveTo(X + 20, y); ctx.lineTo(X + W - 20, y); ctx.stroke(); }
      for (let k = 0; k < 26; k++) { const lane = Math.floor(r() * 22), sp = 0.4 + r(); const p = ((tt * sp * 60 + r() * 900) % (W - 40)); const horiz = k % 2; ctx.fillStyle = fg(0.55); horiz ? ctx.fillRect(X + 20 + p, Y + 90 + lane * 28 - 3, 7, 7) : ctx.fillRect(X + 20 + lane * 28 - 3, Y + 90 + (p % (H - 110)), 7, 7); }
      break; }
    case 'mesh': {
      const pts = []; for (let k = 0; k < 70; k++) pts.push([X + 20 + r() * (W - 40), Y + 90 + r() * (H - 110)]);
      pts.forEach((p, i) => { let best = [], d = []; pts.forEach((q, j) => { if (i !== j) d.push([Math.hypot(p[0] - q[0], p[1] - q[1]), j]); }); d.sort((a, b) => a[0] - b[0]); best = d.slice(0, 3); best.forEach(([dd, j]) => { ctx.strokeStyle = fg(0.08 + (dd < 60 ? 0.08 : 0)); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo((p[0] + pts[j][0]) / 2 + 8, (p[1] + pts[j][1]) / 2 - 8, pts[j][0], pts[j][1]); ctx.stroke(); }); });
      ctx.strokeStyle = fg(0.3); ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(X, Y + H * 0.66); for (let x = X; x <= X + W; x += 12) ctx.lineTo(x, Y + H * 0.66 + Math.sin(x * 0.02) * 6); ctx.stroke(); ctx.setLineDash([]);
      break; }
    case 'redact': {
      for (let k = 0; k < 22; k++) { const x = X + 20 + r() * W, y = Y + 90 + r() * H; ctx.strokeStyle = fg(0.14); ctx.beginPath(); ctx.moveTo(x - 300, y + (r() - 0.5) * 80); ctx.lineTo(x + 300, y + (r() - 0.5) * 80); ctx.stroke(); }
      for (let k = 0; k < 9; k++) { const x = X + 40 + r() * (W - 160), y = Y + 120 + r() * (H - 220), w = 40 + r() * 110, h = 24 + r() * 60; ctx.fillStyle = fg(0.6); ctx.fillRect(x, y, w, h); }
      break; }
    case 'chain': {
      for (let k = 0; k < 14; k++) { ctx.strokeStyle = fg(0.08 + (k % 3) * 0.03); ctx.beginPath(); for (let x = X; x <= X + W; x += 10) { const y = Y + 120 + k * 42 + Math.sin(x * 0.008 + k * 0.7) * 22; x === X ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
      for (let k = 0; k < 8; k++) { const x = X + 40 + k * 82, y = Y + H * 0.5 + Math.sin(k) * 40; ctx.strokeStyle = fg(0.25); ctx.strokeRect(x, y - 10, 40, 20); if (k < 7) { ctx.beginPath(); ctx.moveTo(x + 40, y); ctx.lineTo(x + 82, Y + H * 0.5 + Math.sin(k + 1) * 40); ctx.stroke(); } }
      break; }
    case 'grid': {
      for (let k = 0; k < 12; k++) { const y = Y + 120 + k * 50; ctx.strokeStyle = fg(0.1); ctx.beginPath(); ctx.moveTo(X + 20, y); ctx.lineTo(X + W - 20, y); ctx.stroke(); }
      for (let k = 0; k < 12; k++) { const x = X + 40 + k * 55; ctx.strokeStyle = fg(0.1); ctx.beginPath(); ctx.moveTo(x, Y + 90); ctx.lineTo(x, Y + H - 20); ctx.stroke(); }
      for (let k = 0; k < 60; k++) { const x = X + 40 + Math.floor(r() * 12) * 55, y = Y + 120 + Math.floor(r() * 12) * 50; ctx.fillStyle = fg(0.35); ctx.fillRect(x - 2.5, y - 2.5, 5, 5); }
      break; }
    case 'scan': {
      const sy = (tt * 80) % (H - 90);
      for (let y = Y + 90; y < Y + H; y += 6) { ctx.strokeStyle = fg(Math.abs(y - (Y + 90 + sy)) < 14 ? 0.35 : 0.06); ctx.beginPath(); ctx.moveTo(X + 10, y); ctx.lineTo(X + W - 10, y); ctx.stroke(); }
      ctx.font = `10px ${C.fMono}`;
      for (let k = 0; k < 7; k++) { const x = X + 40 + r() * (W - 200), y = Y + 120 + r() * (H - 220), w = 60 + r() * 90, h = 40 + r() * 70; ctx.strokeStyle = fg(0.45); ctx.setLineDash([4, 3]); ctx.strokeRect(x, y, w, h); ctx.setLineDash([]); ctx.fillStyle = fg(0.6); ctx.fillText(lang === 'el' ? 'ΚΛΑΣΗ: ?' : 'CLASS: ?', x + 3, y - 4); }
      break; }
  }
  ctx.restore();
}

function nodeShown(n, layers) {
  return n.t === 'v' || (n.t === 'b' && layers.has('built')) || (n.t === 'l' && layers.has('life')) || (n.t === 'u' && layers.has('unknown'));
}

function drawGlyph(ctx, n, x, y, fg, bg, faded) {
  const r = seeded(hashStr(n.id + 'glyph'));
  ctx.save(); if (faded) ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1.6; ctx.strokeStyle = fg(1); ctx.fillStyle = bg;
  if (n.t === 'v') { ctx.fillRect(x - 15, y - 11, 30, 22); ctx.strokeRect(x - 15, y - 11, 30, 22); ctx.strokeRect(x - 9, y - 5, 18, 10); }
  else if (n.t === 'b') { ctx.fillRect(x - 13, y - 13, 26, 26); ctx.strokeRect(x - 13, y - 13, 26, 26); ctx.save(); ctx.beginPath(); ctx.rect(x - 13, y - 13, 26, 26); ctx.clip(); ctx.lineWidth = 0.9; for (let k = -26; k < 26; k += 6) { ctx.beginPath(); ctx.moveTo(x + k, y - 13); ctx.lineTo(x + k + 26, y + 13); ctx.stroke(); } ctx.restore(); }
  else if (n.t === 'l') { ctx.lineWidth = 0.9; for (let k = 0; k < 11; k++) { const a = k / 11 * TAU + r() * 0.3, len = 12 + r() * 12; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(a + 0.4) * len * 0.5, y + Math.sin(a + 0.4) * len * 0.5, x + Math.cos(a) * len, y + Math.sin(a) * len); ctx.stroke(); } ctx.fillStyle = fg(1); ctx.beginPath(); ctx.arc(x, y, 6, 0, TAU); ctx.fill(); }
  else if (n.t === 'u') { ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.ellipse(x, y, 20, 14, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = fg(1); ctx.font = `700 15px ${C.fMono}`; ctx.textAlign = 'center'; ctx.fillText('?', x, y + 5); ctx.textAlign = 'left'; }
  ctx.restore();
}
function drawHole(ctx, n, x, y) { // NEGATIVE: what was shown becomes blank paper
  ctx.save(); ctx.fillStyle = C.paper2; ctx.strokeStyle = C.paper2;
  if (n.t === 'l') { ctx.beginPath(); ctx.arc(x, y, 15, 0, TAU); ctx.fill(); }
  else if (n.t === 'u') { ctx.beginPath(); ctx.ellipse(x, y, 20, 14, 0, 0, TAU); ctx.fill(); }
  else ctx.fillRect(x - 16, y - 13, 32, 26);
  ctx.restore();
}
function drawLabel(ctx, txt, x, y, fg, bg, bold, small, below) {
  const fs = (small ? 12 : 15) * FB();
  ctx.font = `${bold ? 700 : 400} ${fs}px ${C.fMono}`;
  const w = ctx.measureText(txt).width; let tx, ty;
  if (below) { tx = clamp(x - w / 2, P.x + 6, P.x + P.w - w - 6); ty = y + 22 + fs * 0.8; }
  else { const left = x + 26 + w > P.x + P.w - 8; tx = left ? x - 26 - w : x + 26; ty = y + fs * 0.33; }
  ctx.fillStyle = bg; ctx.fillRect(tx - 4, ty - fs * 0.95, w + 8, fs * 1.27); ctx.fillStyle = fg(1); ctx.fillText(txt, tx, ty);
  return { x: tx - 4, y: ty - fs, w: w + 8, h: fs * 1.27 };
}
function drawHouse(ctx, x, y, fg) {
  ctx.save(); ctx.strokeStyle = fg(1); ctx.fillStyle = fg(1); ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - 14, y + 12); ctx.lineTo(x - 14, y - 4); ctx.lineTo(x, y - 16); ctx.lineTo(x + 14, y - 4); ctx.lineTo(x + 14, y + 12); ctx.closePath(); ctx.stroke();
  ctx.fillRect(x - 4, y + 1, 8, 11); ctx.restore();
}
function curve(a, b, sign) {
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
  return { cx: mx - dy / d * d * 0.16 * sign, cy: my + dx / d * d * 0.16 * sign };
}

/* st: {land, layers:Set, negative, compare, view, t, pos} */
function drawPlate(ctx, st) {
  const l = st.land; if (!l) return;
  const neg = st.negative && !st.compare, layers = st.compare ? new Set() : st.layers, view = st.compare ? 'human' : st.view;
  const fg = neg ? pap : ink, bg = neg ? ink(0.9) : pap(0.9), bgSolid = neg ? C.ink : C.wash;
  const pos = st.pos;
  ctx.save();
  // plate ground over the rays
  ctx.fillStyle = neg ? C.ink : pap(0.84); ctx.fillRect(P.x - 16, P.y - 16, P.w + 32, P.h + 32);
  if (neg) { // the frame of the model is itself a limit
    ctx.save(); ctx.beginPath(); ctx.rect(P.x - 16, P.y - 16, P.w + 32, P.h + 32); ctx.rect(P.x + 4, P.y + 4, P.w - 8, P.h - 8); ctx.clip('evenodd');
    ctx.strokeStyle = pap(0.5); ctx.lineWidth = 1; for (let k = -P.h; k < P.w + P.h; k += 9) { ctx.beginPath(); ctx.moveTo(P.x - 16 + k, P.y - 16); ctx.lineTo(P.x - 16 + k - P.h - 32, P.y + P.h + 16); ctx.stroke(); }
    ctx.restore();
  }
  ctx.strokeStyle = fg(0.9); ctx.lineWidth = 1.4; ctx.strokeRect(P.x, P.y, P.w, P.h);
  // map grid references along the frame (map convention, not coordinates)
  ctx.font = `10px ${C.fMono}`; ctx.fillStyle = fg(0.6);
  for (let k = 0; k < 8; k++) { const x = P.x + (k + 0.5) * P.w / 8, y = P.y + (k + 0.5) * P.h / 8; ctx.fillText('ABCDEFGH'[k], x - 3, P.y + 13); ctx.fillText(String(k + 1), P.x + 5, y + 4); ctx.strokeStyle = fg(0.4); ctx.beginPath(); ctx.moveTo(P.x + k * P.w / 8, P.y); ctx.lineTo(P.x + k * P.w / 8, P.y + 5); ctx.stroke(); }
  drawGrammar(ctx, l, st.t, fg);

  const nodeById = {}; l.nodes.forEach(n => { nodeById[n.id] = n; });
  const flowsOn = layers.has('flows');
  const order = ['built', 'life', 'flows', 'unknown'];
  const on = order.filter(k => layers.has(k));
  const boxH = 30 + Math.max(1, on.length) * 17 + (neg ? 34 : 0);
  // label placement: every label avoids the title, the legend, glyphs and other labels
  const obstacles = [{ x: P.x, y: P.y + 16, w: P.w, h: 96 }, { x: P.x, y: P.y + P.h - boxH - 2, w: P.w, h: boxH + 2 }];
  const placed = [], labels = [];
  const overlaps = (r, o) => !(r.x + r.w <= o.x || o.x + o.w <= r.x || r.y + r.h <= o.y || o.y + o.h <= r.y);
  const free = r => r.x >= P.x + 2 && r.x + r.w <= P.x + P.w - 2 && r.y >= P.y + 2 && r.y + r.h <= P.y + P.h - 2 && !obstacles.some(o => overlaps(r, o)) && !placed.some(o => overlaps(r, o));
  l.nodes.forEach(n => { const p = pos[n.id]; if (p && (neg || nodeShown(n, layers))) obstacles.push({ x: p.x - 22, y: p.y - 18, w: 44, h: 36 }); });
  if (view === 'human' && pos.home) obstacles.push({ x: pos.home.x - 18, y: pos.home.y - 20, w: 36, h: 38 });
  const placeLabel = lb => {
    const fs = (lb.small ? 12 : 15) * FB(); ctx.font = `${lb.bold ? 700 : 400} ${fs}px ${C.fMono}`;
    const w = ctx.measureText(lb.txt).width + 8, h = fs * 1.3;
    const cands = lb.flow ? [[-w / 2, 0], [-w / 2, 17], [-w / 2, -17], [-w / 2, 32], [-w / 2, -32], [14, 0], [-w - 14, 0]]
      : lb.below ? [[-w / 2, 30], [-w / 2, -32], [24, 0], [-w - 24, 0], [-w / 2, 50], [24, 20], [-w - 24, 20]]
      : [[24, 0], [-w - 24, 0], [24, 20], [24, -20], [-w - 24, 20], [-w - 24, -20], [-w / 2, 30], [-w / 2, -32], [24, 40], [24, -40], [-w / 2, 50], [-w / 2, -52]];
    let pick = null;
    for (const [dx, dy] of cands) { const r = { x: lb.x + dx, y: lb.y + dy - h / 2, w, h }; if (free(r)) { pick = r; break; } }
    if (!pick) { const [dx, dy] = cands[0]; pick = { x: clamp(lb.x + dx, P.x + 2, P.x + P.w - w - 2), y: lb.y + dy - h / 2, w, h }; }
    placed.push(pick);
    ctx.save(); ctx.globalAlpha = lb.alpha || 1;
    ctx.fillStyle = bg; ctx.fillRect(pick.x, pick.y, w, h); ctx.fillStyle = fg(lb.flow ? 0.9 : 1); ctx.fillText(lb.txt, pick.x + 4, pick.y + h * 0.74);
    ctx.restore();
  };
  // point-of-view scaffolding
  if (view === 'human' && pos.home) {
    const h = pos.home; ctx.save(); ctx.beginPath(); ctx.rect(P.x, P.y + 112, P.w, P.h - 112); ctx.clip(); ctx.setLineDash([2, 6]); ctx.lineWidth = 0.9; ctx.font = `${11 * FB()}px ${C.fMono}`;
    [['v', 150], ['b', 290], ['l', 425], ['u', 560]].forEach(([t, rad]) => {
      ctx.strokeStyle = fg(0.3); ctx.beginPath(); ctx.arc(h.x, h.y, rad, -1.25, 1.25); ctx.stroke();
      const a = -Math.asin(Math.min(0.95, (AV() - 14) / rad)), tx = h.x + rad * Math.cos(a) + 6, ty = h.y + rad * Math.sin(a) + 14, w = ctx.measureText(RING_LBL[lang][t]).width;
      ctx.fillStyle = fg(0.65); ctx.fillText(RING_LBL[lang][t], tx, ty); obstacles.push({ x: tx - 2, y: ty - 12, w: w + 4, h: 15 });
    });
    ctx.restore();
    l.nodes.forEach(n => { const show = neg ? !nodeShown(n, layers) || n.t === 'v' : nodeShown(n, layers); if (!show || !pos[n.id]) return; ctx.save(); ctx.setLineDash([2, 4]); ctx.strokeStyle = fg(0.35); ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.lineTo(pos[n.id].x, pos[n.id].y); ctx.stroke(); ctx.restore(); });
    drawHouse(ctx, h.x, h.y, fg); labels.push({ txt: T('home'), x: h.x, y: h.y, bold: true, small: true, below: true, pri: 0 });
  }
  if (view === 'nonhuman') {
    l.nodes.filter(n => n.t === 'l' && pos[n.id] && (neg ? !layers.has('life') : layers.has('life'))).forEach((n, k) => { const p = pos[n.id]; ctx.save(); ctx.setLineDash([1, 4]); ctx.strokeStyle = fg(0.45); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(p.x, p.y, 58 + (k % 3) * 14, 0, TAU); ctx.stroke(); ctx.restore(); if (k === 0) { ctx.font = `${10 * FB()}px ${C.fMono}`; ctx.fillStyle = fg(0.65); ctx.fillText(VIEW_LBL[lang].umwelt, p.x - 60, p.y - 78); } });
  }
  if (view === 'systems' && pos._ranks) {
    ctx.save(); ctx.setLineDash([2, 6]); ctx.strokeStyle = fg(0.2); for (let k = 0; k <= pos._ranks; k++) { const x = P.x + 90 + k * (P.w - 220) / pos._ranks; ctx.beginPath(); ctx.moveTo(x, P.y + 120); ctx.lineTo(x, P.y + P.h - 130); ctx.stroke(); } ctx.restore();
    ctx.font = `${10 * FB()}px ${C.fMono}`; ctx.fillStyle = fg(0.6); ctx.fillText(VIEW_LBL[lang].source + ' →', P.x + 70, P.y + 128); ctx.textAlign = 'right'; ctx.fillText('→ ' + VIEW_LBL[lang].sink, P.x + P.w - 20, P.y + 128); ctx.textAlign = 'left';
  }

  // flows
  const drawFlow = (f, i, mode) => {
    const a = pos[f[0]], b = pos[f[1]]; if (!a || !b) return;
    const c = curve(a, b, i % 2 ? 1 : -1);
    ctx.save();
    if (mode === 'hole') { ctx.strokeStyle = C.paper2; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(c.cx, c.cy, b.x, b.y); ctx.stroke(); ctx.restore(); return; }
    ctx.strokeStyle = fg(0.85); ctx.lineWidth = view === 'systems' ? 2.2 : 1.5; ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = (S.paused || S.reduced) ? 0 : -st.t * 0.03;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(c.cx, c.cy, b.x, b.y); ctx.stroke(); ctx.setLineDash([]);
    const ang = Math.atan2(b.y - c.cy, b.x - c.cx), ex = b.x - Math.cos(ang) * 20, ey = b.y - Math.sin(ang) * 20;
    ctx.fillStyle = fg(0.95); ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex - Math.cos(ang - 0.4) * 11, ey - Math.sin(ang - 0.4) * 11); ctx.lineTo(ex - Math.cos(ang + 0.4) * 11, ey - Math.sin(ang + 0.4) * 11); ctx.fill();
    ctx.restore();
    labels.push({ txt: L(f[2]), x: 0.25 * a.x + 0.5 * c.cx + 0.25 * b.x, y: 0.25 * a.y + 0.5 * c.cy + 0.25 * b.y, small: true, flow: true, pri: 5 });
  };
  if (!neg && flowsOn) l.flows.forEach((f, i) => drawFlow(f, i, 'line'));
  if (neg && !flowsOn) l.flows.forEach((f, i) => drawFlow(f, i, 'line'));
  if (neg && flowsOn) l.flows.forEach((f, i) => drawFlow(f, i, 'hole'));
  // ghosts: flow endpoints whose layer is off
  if (!neg && flowsOn) {
    const ghosts = new Set(); l.flows.forEach(f => [f[0], f[1]].forEach(id => { const n = nodeById[id]; if (n && !nodeShown(n, layers)) ghosts.add(id); }));
    ghosts.forEach(id => { const p = pos[id]; if (!p) return; ctx.save(); ctx.strokeStyle = fg(0.6); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(p.x - 7, p.y - 7); ctx.lineTo(p.x + 7, p.y + 7); ctx.moveTo(p.x + 7, p.y - 7); ctx.lineTo(p.x - 7, p.y + 7); ctx.stroke(); ctx.restore(); obstacles.push({ x: p.x - 9, y: p.y - 9, w: 18, h: 18 }); labels.push({ txt: T('ghost'), x: p.x, y: p.y, small: true, alpha: 0.7, pri: 6 }); });
  }
  // nodes
  const pri = { v: 1, b: 2, l: 3, u: 4 };
  l.nodes.forEach(n => {
    const p = pos[n.id]; if (!p) return;
    const shown = nodeShown(n, layers), txt = (n.t === 'u' ? '? ' : '') + L(n);
    if (!neg) {
      if (!shown) return;
      drawGlyph(ctx, n, p.x, p.y, fg, bgSolid, view === 'nonhuman' && n.t === 'b');
      labels.push({ txt, x: p.x, y: p.y, bold: n.t === 'v', below: view === 'systems', pri: pri[n.t], alpha: view === 'nonhuman' && n.t === 'b' ? 0.6 : 1 });
    } else {
      if (shown) { drawHole(ctx, n, p.x, p.y); return; }
      drawGlyph(ctx, n, p.x, p.y, fg, bgSolid, false);
      labels.push({ txt, x: p.x, y: p.y, below: view === 'systems', pri: pri[n.t] });
    }
  });
  labels.sort((a, b) => a.pri - b.pri).forEach(placeLabel);

  // title block
  ctx.fillStyle = bg; ctx.fillRect(P.x + 1, P.y + 18, P.w - 2, 92);
  ctx.font = `10.5px ${C.fMono}`; ctx.fillStyle = fg(0.75);
  ctx.fillText(`${l.code} · ${L(M.status[l.status])} · ${l.requires.map(id => tokById[id].code).join(' + ')}`, P.x + 20, P.y + 36);
  let fs = 38; ctx.font = `600 ${fs}px ${C.fDisplay}`;
  while (ctx.measureText(L(l.title)).width > P.w - 40 && fs > 22) { fs -= 2; ctx.font = `600 ${fs}px ${C.fDisplay}`; }
  ctx.fillStyle = fg(1); ctx.fillText(L(l.title), P.x + 18, P.y + 74);
  ctx.font = `15px ${C.fBody}`; ctx.fillStyle = fg(0.8); ctx.fillText(L(l.sub), P.x + 20, P.y + 98);

  // legend + status
  ctx.fillStyle = bg; ctx.fillRect(P.x + 1, P.y + P.h - boxH - 1, P.w - 2, boxH);
  ctx.font = `11px ${C.fMono}`; ctx.fillStyle = fg(0.9);
  let y = P.y + P.h - boxH + 18;
  if (st.compare || !on.length) { ctx.font = `700 11px ${C.fMono}`; ctx.fillText(T('plate_standard') + ' · ', P.x + 16, y); const w0 = ctx.measureText(T('plate_standard') + ' · ').width; ctx.font = `11px ${C.fMono}`; wrapText(ctx, L(l.visible), P.x + 16 + w0, y, P.w - 40 - w0, 14, 1); y += 17; }
  else on.forEach((k, i) => { ctx.fillText(`${String(i + 1).padStart(2, '0')}  ${T('layer_' + k)} — ${L(l.lens[k])}`, P.x + 16, y); y += 17; });
  if (neg) { ctx.font = `700 11px ${C.fMono}`; ctx.fillText(T('negative').toUpperCase(), P.x + 16, y + 2); ctx.font = `11px ${C.fMono}`; wrapText(ctx, on.length === 4 ? T('negative_full') : T('negative_on'), P.x + 110, y + 2, P.w - 130, 13, 2); }
  ctx.font = `10px ${C.fMono}`; ctx.fillStyle = fg(0.6); ctx.textAlign = 'right'; ctx.fillText(T('status_drawing'), P.x + P.w - 14, P.y + P.h - 8); ctx.textAlign = 'left';
  if (st.compare) { ctx.save(); ctx.strokeStyle = fg(1); ctx.lineWidth = 2; ctx.font = `700 16px ${C.fMono}`; const txt = (lang === 'el' ? 'ΣΥΓΚΡΙΣΗ' : 'COMPARE') + ' · ' + T('plate_standard'); const w = ctx.measureText(txt).width; ctx.strokeRect(P.x + P.w - w - 40, P.y + 128, w + 24, 30); ctx.fillStyle = fg(1); ctx.fillText(txt, P.x + P.w - w - 28, P.y + 149); ctx.restore(); }
  ctx.restore();
}
