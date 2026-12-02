/* LOGOS ring: a complete circle that indexes the 20 samples. Micro-text and dot
   matrices encode the actual research model (codes, mechanisms, partners, landscapes). */
const RING_INFO = TOK.map(t => {
  const lands = LAND.filter(l => l.requires.includes(t.id));
  const mech = [...new Set(lands.flatMap(l => l.mechanisms))].map(m => mechById[m].code);
  const docs = [...new Set(lands.flatMap(l => (l.doc || []).slice(0, 1)))].map(d => d.split(',')[0]);
  return { lands, mech, docs, partnerCodes: [...partners[t.id]].map(p => tokById[p].code) };
});

function drawRing(ctx) {
  const win = visibleAngles();
  ctx.save();
  // band
  ctx.fillStyle = C.paper2;
  ctx.beginPath(); ctx.arc(G.cx, G.cy, G.rout, -win - 0.15, win + 0.15); ctx.arc(G.cx, G.cy, G.rin, win + 0.15, -win - 0.15, true); ctx.closePath(); ctx.fill();
  ctx.lineWidth = 0.7; ctx.strokeStyle = ink(0.18);
  [30, 58, 102, 128, 146].forEach(d => { ctx.beginPath(); ctx.arc(G.cx, G.cy, G.rin + d, -win - 0.15, win + 0.15); ctx.stroke(); });
  ctx.strokeStyle = C.ink; ctx.lineWidth = 2.8; ctx.beginPath(); ctx.arc(G.cx, G.cy, G.rout, -win - 0.15, win + 0.15); ctx.stroke();
  ctx.lineWidth = 2.1; ctx.beginPath(); ctx.arc(G.cx, G.cy, G.rin, -win - 0.15, win + 0.15); ctx.stroke();

  // ticks fixed to the ring (they rotate with it)
  ctx.font = `9px ${C.fMono}`; ctx.fillStyle = ink(0.62);
  for (let k = 0; k < 360; k++) {
    const a = k * DEG + S.angle, w = wrapPI(a);
    if (Math.abs(w) > win + 0.06) continue;
    const major = k % 18 === 0, mid = k % 6 === 0;
    const len = major ? 26 : mid ? 14 : 6;
    const c = Math.cos(a), s = Math.sin(a);
    ctx.strokeStyle = ink(major ? 0.85 : mid ? 0.55 : 0.32); ctx.lineWidth = major ? 1.6 : 0.8;
    ctx.beginPath(); ctx.moveTo(G.cx + G.rout * c, G.cy + G.rout * s); ctx.lineTo(G.cx + (G.rout - len) * c, G.cy + (G.rout - len) * s); ctx.stroke();
    if (k % 3 === 0) { ctx.strokeStyle = ink(0.4); ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(G.cx + G.rin * c, G.cy + G.rin * s); ctx.lineTo(G.cx + (G.rin + (mid ? 12 : 6)) * c, G.cy + (G.rin + (mid ? 12 : 6)) * s); ctx.stroke(); }
    if (major) {
      ctx.save(); ctx.translate(G.cx + (G.rout + 8) * c, G.cy + (G.rout + 8) * s); ctx.rotate(a);
      ctx.fillText(String(k).padStart(3, '0') + '°', 0, 3); ctx.restore();
    }
  }

  // sectors: micro index text + relation matrix
  const one = S.selected.length === 1 ? S.selected[0] : null;
  const cHi = (S.proj === 'concepts' && S.concept) ? new Set(conceptById[S.concept].lands.flatMap(id => landById[id].requires)) : null;
  for (let i = 0; i < N; i++) {
    const a = sampleAngle(i), w = wrapPI(a);
    if (Math.abs(w) > win + SECTOR * 0.6) continue;
    const t = TOK[i], info = RING_INFO[i];
    const lines = [
      `${t.code} ${t[lang] || t.en}`,
      info.mech.join('·') || '—',
      '↔ ' + (info.partnerCodes.join(' ') || '—'),
      info.lands.map(l => l.code + (S.visited.has(l.id) ? '•' : '')).join(' '),
      (info.docs[0] || 'NO SRC').replace('§', '§'),
      `R${String(Math.round(((i * 18) % 360))).padStart(3, '0')}`
    ];
    const offs = [-7.2, -5.7, -4.2, 4.2, 5.7, 7.2];
    ctx.font = `8.5px ${C.fMono}`; ctx.fillStyle = ink(0.68);
    for (let j = 0; j < offs.length; j++) {
      const aa = a + offs[j] * DEG, p = polar(aa, G.rin + 16);
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(aa); ctx.fillText(lines[j].slice(0, 26), 0, 3); ctx.restore();
    }
    // relation matrix (rows of 5): filled = pair read, outlined = pair in model, dot = no relation
    const m0 = polar(a, G.rmid + 30);
    ctx.save(); ctx.translate(m0.x, m0.y); ctx.rotate(a);
    for (let j = 0; j < N; j++) {
      const rr = Math.floor(j / 5), cc = j % 5, x = rr * 8, y = (cc - 2) * 7;
      const pl = j !== i ? findLand(t.id, TOK[j].id) : null;
      if (pl && S.visited.has(pl.id)) { ctx.fillStyle = C.ink; ctx.fillRect(x - 2.4, y - 2.4, 4.8, 4.8); }
      else if (pl) { ctx.strokeStyle = C.ink; ctx.lineWidth = 0.9; ctx.strokeRect(x - 2.2, y - 2.2, 4.4, 4.4); }
      else { ctx.fillStyle = ink(0.35); ctx.fillRect(x - 0.6, y - 0.6, 1.2, 1.2); }
    }
    ctx.restore();
    // sector boundary
    const sb = a - SECTOR / 2, c1 = Math.cos(sb), s1 = Math.sin(sb);
    ctx.strokeStyle = ink(0.28); ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(G.cx + (G.rin + 4) * c1, G.cy + (G.rin + 4) * s1); ctx.lineTo(G.cx + (G.rout - 30) * c1, G.cy + (G.rout - 30) * s1); ctx.stroke();
  }

  // reading head: fixed horizontal index
  const hx0 = G.cx + G.rin - 26, hx1 = G.cx + G.rout + 26;
  ctx.strokeStyle = C.ink; ctx.lineWidth = 1.3; ctx.setLineDash([]);
  ctx.beginPath(); ctx.moveTo(hx0, G.cy); ctx.lineTo(hx1, G.cy); ctx.stroke();
  ctx.fillStyle = C.ink;
  ctx.beginPath(); ctx.moveTo(hx0, G.cy - 7); ctx.lineTo(hx0 + 12, G.cy); ctx.lineTo(hx0, G.cy + 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(hx1, G.cy - 7); ctx.lineTo(hx1 - 12, G.cy); ctx.lineTo(hx1, G.cy + 7); ctx.fill();
  ctx.setLineDash([3, 4]); ctx.strokeStyle = ink(0.45); ctx.lineWidth = 0.9;
  [-SECTOR / 2, SECTOR / 2].forEach(o => { const c = Math.cos(o), s = Math.sin(o); ctx.beginPath(); ctx.moveTo(G.cx + G.rin * c, G.cy + G.rin * s); ctx.lineTo(G.cx + G.rout * c, G.cy + G.rout * s); ctx.stroke(); });
  ctx.setLineDash([]);

  // sample marks + labels
  const head = headIndex();
  for (let i = 0; i < N; i++) {
    const a = sampleAngle(i); if (Math.abs(wrapPI(a)) > win) continue;
    const t = TOK[i], p = samplePos(i), on = S.selected.includes(t.id);
    const hint = one && !on && partners[one].has(t.id);
    if (hint) { ctx.setLineDash([3, 4]); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x, p.y, 30, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
    if (cHi && cHi.has(t.id)) { ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, 25, 0, TAU); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(p.x, p.y, on ? 20 : 16, 0, TAU);
    ctx.fillStyle = on ? C.ink : (i === head ? C.wash : C.paper2); ctx.fill();
    ctx.strokeStyle = C.ink; ctx.lineWidth = on ? 3 : (i === head ? 2.2 : 1.4); ctx.stroke();
    ctx.strokeStyle = on ? C.paper2 : C.ink; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(p.x - 7, p.y); ctx.lineTo(p.x + 7, p.y); ctx.moveTo(p.x, p.y - 7); ctx.lineTo(p.x, p.y + 7); ctx.stroke();
    // read relations as ticks around the mark
    const read = RING_INFO[i].lands.filter(l => S.visited.has(l.id)).length;
    for (let k = 0; k < read; k++) { const aa = -Math.PI / 2 + k * 0.5; ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x + Math.cos(aa) * 21, p.y + Math.sin(aa) * 21); ctx.lineTo(p.x + Math.cos(aa) * 27, p.y + Math.sin(aa) * 27); ctx.stroke(); }
    const label = t[lang] || t.en;
    ctx.font = `700 15px ${C.fMono}`;
    const tw = ctx.measureText(label).width, lx = p.x + 30, ly = p.y + 5;
    ctx.fillStyle = pap(0.9); ctx.fillRect(lx - 4, ly - 14, tw + 8, 19);
    ctx.fillStyle = C.ink; ctx.fillText(label, lx, ly);
    ctx.font = `10px ${C.fMono}`; ctx.fillStyle = ink(0.75); ctx.fillText(t.code, p.x - 11, p.y - 25);
    t._hit = { x: p.x, y: p.y, lx: lx - 4, ly: ly - 14, lw: tw + 8, lh: 19 };
  }
  ctx.restore();
}

function hitSample(wx, wy) {
  const win = visibleAngles(); let best = null, bd = Infinity;
  const hr = Math.max(34, 22 / S.scale);
  for (let i = 0; i < N; i++) {
    const a = sampleAngle(i); if (Math.abs(wrapPI(a)) > win) continue;
    const h = TOK[i]._hit; if (!h) continue;
    const d = Math.hypot(wx - h.x, wy - h.y);
    const inLabel = wx >= h.lx && wx <= h.lx + h.lw && wy >= h.ly - 4 && wy <= h.ly + h.lh + 4;
    if ((d < hr || inLabel) && d < bd) { bd = d; best = TOK[i]; }
  }
  return best;
}
