/* Theory constellation. Distance from the ring centre = year of the cited text
   (true piecewise scale, marked by year arcs); horizontal lanes = clusters
   (GEO, LOGOS, GRAPHIA, DWELLING). Lines = links between concepts. */
const YEAR_STOPS = [[1850, 0], [1930, 0.1], [1980, 0.24], [1990, 0.36], [2000, 0.5], [2010, 0.68], [2020, 0.88], [2026, 1]];
const CR0 = 950, CR1 = 1575;
function yearT(y) { for (let i = 1; i < YEAR_STOPS.length; i++) { const [y0, t0] = YEAR_STOPS[i - 1], [y1, t1] = YEAR_STOPS[i]; if (y <= y1) return t0 + (t1 - t0) * clamp((y - y0) / (y1 - y0), 0, 1); } return 1; }
const yearR = y => CR0 + yearT(y) * (CR1 - CR0);
const LANES = (() => {
  const order = ['geo', 'logos', 'graphia', 'dwelling'], counts = order.map(c => CONC.filter(k => k.cl === c).length), total = counts.reduce((a, b) => a + b, 0);
  let y = 92; const out = {}; const H = 690;
  order.forEach((c, i) => { const h = H * counts[i] / total; out[c] = [y, y + h]; y += h; });
  return out;
})();
let CONCEPT_POS = null;
const CFBf = () => clamp(0.55 / S.scale, 1, 1.18);
function conceptLayout() {
  if (CONCEPT_POS && CONCEPT_POS.lang === lang) return CONCEPT_POS;
  const pos = { lang }; const ctxM = document.createElement('canvas').getContext('2d'); ctxM.font = `13px ${C.fMono}`;
  Object.entries(LANES).forEach(([cl, [y0, y1]]) => {
    const list = CONC.filter(c => c.cl === cl).sort((a, b) => a.year - b.year);
    const rows = Math.max(3, Math.floor((y1 - y0 - 30) / 22)); const occupied = Array.from({ length: rows }, () => []);
    list.forEach((c, k) => {
      const r = yearR(c.year); const label = L(c.term); const w = Math.min(220, ctxM.measureText(label).width + 30);
      let best = 0, bestScore = Infinity;
      for (let row = 0; row < rows; row++) {
        const y = y0 + 30 + row * ((y1 - y0 - 36) / (rows - 1 || 1));
        const x = G.cx + Math.sqrt(Math.max(0, r * r - (y - G.cy) * (y - G.cy)));
        const clash = occupied[row].some(([a, b]) => !(x + w < a || x - 10 > b));
        const score = (clash ? 1000 : 0) + Math.abs(row - (k % rows)) * 2;
        if (score < bestScore) { bestScore = score; best = row; }
      }
      const y = y0 + 30 + best * ((y1 - y0 - 36) / (rows - 1 || 1));
      const x = G.cx + Math.sqrt(Math.max(0, r * r - (y - G.cy) * (y - G.cy)));
      occupied[best].push([x - 10, x + w]);
      pos[c.id] = { x, y, w };
    });
  });
  CONCEPT_POS = pos; return pos;
}

function drawConcepts(ctx) {
  const pos = conceptLayout();
  const X0 = 640, X1 = Math.max(1440, S.vX + S.vW);
  ctx.save();
  ctx.fillStyle = pap(0.8); ctx.fillRect(X0, 40, X1 - X0, 770);
  // year arcs
  ctx.font = `10px ${C.fMono}`;
  [1850, 1950, 1990, 2000, 2010, 2020].forEach(y => {
    const r = yearR(y); ctx.strokeStyle = ink(0.2); ctx.setLineDash([2, 5]); ctx.lineWidth = 0.9;
    const a0 = -Math.asin(Math.min(1, (G.cy - 60) / r)), a1 = -a0;
    ctx.beginPath(); ctx.arc(G.cx, G.cy, r, a0, a1); ctx.stroke(); ctx.setLineDash([]);
    const p = polar(a0, r); ctx.fillStyle = ink(0.6); ctx.fillText(String(y), p.x - 14, 56);
  });
  // lanes
  TH.clusters.forEach(cl => {
    const [y0, y1] = LANES[cl.id];
    ctx.strokeStyle = ink(0.35); ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(X0 + 8, y0); ctx.lineTo(X1, y0); ctx.stroke();
    ctx.font = `700 ${11 * CFBf()}px ${C.fMono}`; ctx.fillStyle = ink(0.85); ctx.fillText(L(cl).toUpperCase(), X0 + 12, y0 + 15);
  });
  const sel = S.concept, landC = S.land ? new Set(S.land.concepts) : null;
  const near = sel ? new Set([sel, ...conceptById[sel].links]) : null;
  // links
  const seen = new Set();
  CONC.forEach(c => c.links.forEach(o => {
    const k = [c.id, o].sort().join('|'); if (seen.has(k) || !pos[o]) return; seen.add(k);
    const a = pos[c.id], b = pos[o]; const hi = sel && (c.id === sel || o === sel);
    ctx.strokeStyle = ink(hi ? 0.75 : 0.1); ctx.lineWidth = hi ? 1.5 : 0.8;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo((a.x + b.x) / 2 - 60, (a.y + b.y) / 2, b.x, b.y); ctx.stroke();
  }));
  // projection back to the ring: the selected concept reads these samples
  if (sel) {
    const p = pos[sel], win = visibleAngles();
    const ids = new Set(conceptById[sel].lands.flatMap(id => landById[id].requires));
    ids.forEach(id => { const i = tokById[id].i; if (Math.abs(wrapPI(sampleAngle(i))) > win) return; const q = samplePos(i, G.rout); ctx.save(); ctx.setLineDash([3, 5]); ctx.strokeStyle = ink(0.5); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); ctx.restore(); });
  }
  // nodes
  CONC.forEach(c => {
    const p = pos[c.id]; const isSel = c.id === sel, inLand = landC && landC.has(c.id), dim = near && !near.has(c.id);
    ctx.globalAlpha = dim ? 0.38 : 1;
    ctx.beginPath(); ctx.arc(p.x, p.y, isSel ? 9 : 6, 0, TAU);
    ctx.fillStyle = (inLand || isSel) ? C.ink : C.wash; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.stroke();
    if (c.origin === 'project') { ctx.beginPath(); ctx.arc(p.x, p.y, 12, 0, TAU); ctx.stroke(); }
    if (isSel) { ctx.beginPath(); ctx.arc(p.x, p.y, 17, 0, TAU); ctx.lineWidth = 2.4; ctx.stroke(); }
    let label = L(c.term); if (label.length > 26 && !isSel) label = label.slice(0, 25) + '…';
    ctx.font = `${isSel || inLand ? 700 : 400} ${13 * CFBf()}px ${C.fMono}`;
    const w = ctx.measureText(label).width;
    const tx = p.x + w + 26 > X1 - 6 ? p.x - w - 16 : p.x + 14;
    const fs = 13 * CFBf(); ctx.fillStyle = pap(0.88); ctx.fillRect(tx - 3, p.y - fs * 0.85, w + 6, fs * 1.25); ctx.fillStyle = C.ink; ctx.fillText(label, tx, p.y + fs * 0.15);
    c._hit = { x: p.x, y: p.y, lx: tx - 3, ly: p.y - fs * 0.85, lw: w + 6, lh: fs * 1.25 };
  });
  ctx.globalAlpha = 1;
  ctx.font = `10px ${C.fMono}`; ctx.fillStyle = ink(0.65);
  ctx.fillText((lang === 'el' ? 'ΑΚΤΙΝΑ = ΕΤΟΣ ΚΕΙΜΕΝΟΥ · ◎ ΟΡΟΣ ΤΗΣ ΔΙΠΛΩΜΑΤΙΚΗΣ · ● ΔΙΑΒΑΖΕΙ ΤΟ ΤΡΕΧΟΝ ΤΟΠΙΟ · ΓΡΑΜΜΕΣ = ΣΥΝΔΕΣΕΙΣ' : 'RADIUS = YEAR OF TEXT · ◎ TERM OF THIS THESIS · ● READS THE CURRENT LANDSCAPE · LINES = LINKS'), X0 + 12, 800);
  ctx.restore();
}

function hitConcept(wx, wy) {
  let best = null, bd = 26;
  CONC.forEach(c => { const h = c._hit; if (!h) return; const d = Math.hypot(wx - h.x, wy - h.y); const inL = wx >= h.lx && wx <= h.lx + h.lw && wy >= h.ly - 3 && wy <= h.ly + h.lh + 3; if (inL && d > 0) { if (bd > 12) { bd = 12; best = c; } } else if (d < bd) { bd = d; best = c; } });
  return best;
}
