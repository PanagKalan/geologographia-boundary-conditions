/* GRAPHIA rays: the ring projects its index outward. Each ray reads the sector of the
   ring it passes through, so rotating the ring scrolls the projection. Ray length grows
   with the number of relations of that sample in the model; selected samples project
   strongest. The GEO overlay marks traces "collected" for the active landscape. */
const RAY_BUCKETS = 7;
function drawRays(ctx) {
  const right = S.vX + S.vW;
  const n = S.vW < 1000 ? 560 : 1150;
  const r0 = G.rout + 6;
  const reach = clamp((right - 620) / 820, 1, 2.6);
  const sel = new Set(S.selected.map(id => tokById[id].i));
  const buckets = Array.from({ length: RAY_BUCKETS }, () => []);
  const strong = [];
  const push = (a, p, q) => buckets[Math.min(RAY_BUCKETS - 1, Math.floor(a / 0.055))].push([p, q]);
  for (let j = 0; j < n; j++) {
    const phi = (-44 + 88 * j / (n - 1)) * DEG;
    const u = ((phi - S.angle) % TAU + TAU) % TAU;
    const s = Math.round(u / SECTOR) % N;
    const key = Math.floor(u * 340), n1 = hash1(key), n2 = hash1(key + 7919), n3 = hash1(key + 104729);
    const t = TOK[s], deg = partners[t.id].size;
    const read = RING_INFO[s].lands.some(l => S.visited.has(l.id));
    const local = Math.abs(((u / SECTOR) % 1 + 1) % 1 - 0.5) * 2; // 0 at sector centre, 1 at boundary
    let len = 70 + 480 * n1 * n1 + 150 * deg * (1 - 0.6 * local) + (read ? 120 : 0) + (sel.has(s) ? 420 : 0);
    len *= reach;
    const a = 0.05 + 0.24 * n2 * n2 + (deg > 1 ? 0.06 : 0) + (n3 > 0.9 ? 0.12 : 0);
    const p0 = polar(phi, r0), pm = polar(phi, r0 + len * 0.42), p1 = polar(phi, r0 + len);
    if (sel.has(s) && j % 3 === 0) { strong.push([p0, p1]); }
    else if (sel.has(s)) { push(a + 0.08, p0, pm); push(a * 0.6, pm, p1); }
    else { push(a, p0, pm); push(a * 0.55, pm, p1); }
    if (n2 > 0.955) { const q = polar(phi, r0 + len + 12); strong.push([p1, q]); }
  }
  ctx.save(); ctx.lineWidth = 0.75;
  buckets.forEach((b, i) => {
    if (!b.length) return; ctx.strokeStyle = ink(0.04 + i * 0.068); ctx.beginPath();
    b.forEach(([p, q]) => { ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); }); ctx.stroke();
  });
  if (strong.length) { ctx.strokeStyle = ink(0.42); ctx.lineWidth = 0.9; ctx.beginPath(); strong.forEach(([p, q]) => { ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); }); ctx.stroke(); }
  ctx.restore();
}

function drawRuler(ctx) {
  const x = S.vX + 10 / S.scale;
  ctx.save(); ctx.font = `9px ${C.fMono}`; ctx.fillStyle = ink(0.55); ctx.strokeStyle = ink(0.4); ctx.lineWidth = 0.8;
  for (let y = 40; y < 840; y += 40) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 6, y); ctx.stroke(); if (y % 80 === 0) ctx.fillText(String(y).padStart(3, '0'), x + 9, y + 3); }
  ctx.restore();
}

function drawGeoOverlay(ctx) {
  const l = S.land; if (!l) return;
  const r = seeded(hashStr(l.id));
  const win = visibleAngles();
  const marks = S.selected.map(id => tokById[id].i).filter(i => Math.abs(wrapPI(sampleAngle(i))) < win).map(i => samplePos(i, G.rin - 4));
  ctx.save();
  const picks = [];
  for (let k = 0; k < 22 && TRACE_SEGS.length; k++) picks.push(TRACE_SEGS[Math.floor(r() * TRACE_SEGS.length)]);
  ctx.font = `9px ${C.fMono}`;
  picks.forEach((sg, k) => {
    const [x0, y0, x1, y1] = sg; if (x1 > G.geoRight + 160 || x0 > G.geoRight + 160) return;
    ctx.strokeStyle = ink(0.82); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.fillRect(x0 - 2.5, y0 - 2.5, 5, 5); ctx.strokeRect(x1 - 3, y1 - 3, 6, 6);
    if (k % 3 === 0) ctx.fillText('T-' + String(k + 1).padStart(2, '0'), x1 + 6, y1 - 4);
    if (marks.length) {
      const m = marks[k % marks.length];
      ctx.setLineDash([2, 5]); ctx.strokeStyle = ink(0.42); ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + m.x) / 2, y1 + (m.y - y1) * 0.2, m.x, m.y); ctx.stroke(); ctx.setLineDash([]);
    }
  });
  ctx.restore();
}

function drawStageCaptions(ctx) {
  ctx.save();
  if (!S.land && !S.selected.length && S.proj === 'map' && S.vW >= 1000) {
    ctx.font = `12.5px ${C.fMono}`;
    const x = Math.min(S.vX + S.vW - 380, 1080), y = 150;
    const ann = lang === 'el'
      ? ['ΑΚΤΙΝΙΚΗ ΠΡΟΒΟΛΗ', 'ΑΡΧΗ: ΚΕΝΤΡΟ ΤΟΥ ΔΑΚΤΥΛΙΟΥ', 'ΜΗΚΟΣ ΑΚΤΙΝΑΣ ∝ ΣΧΕΣΕΙΣ ΤΟΥ ΔΕΙΓΜΑΤΟΣ', 'ΠΟΥ ΔΙΑΣΧΙΖΕΙ · ΣΥΝΘΕΤΙΚΟ']
      : ['RADIAL PROJECTION', 'ORIGIN: CENTRE OF THE RING', 'RAY LENGTH ∝ RELATIONS OF THE', 'SAMPLE IT CROSSES · SYNTHETIC'];
    ctx.fillStyle = pap(0.9); ctx.fillRect(x - 10, y - 20, 350, ann.length * 18 + 16);
    ctx.strokeStyle = ink(0.6); ctx.lineWidth = 0.9; ctx.strokeRect(x - 10, y - 20, 350, ann.length * 18 + 16);
    ctx.fillStyle = ink(0.9); ann.forEach((a, i) => ctx.fillText(a, x, y + i * 18));
  }
  ctx.restore();
}
