/* Exports: PNG plate, PNG atlas sheet, JSON session with full provenance.
   Every export states that the drawing is synthetic and interpretive. */
let DL = null;
function download(blob, name) {
  if (!blob) return;
  if (DL) {
    DL.save({ filename: name, data: blob }).then(r => { if (r && r.status === 'saved') toast(T('saved')); })
      .catch(e => { if (!e || e.code !== 'declined') toast(T('export_blocked')); });
    return;
  }
  try {
    const u = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 10000); toast(T('saved'));
  } catch (e) { toast(T('export_blocked')); }
}
const stamp = () => new Date().toISOString().slice(0, 10);

function withState(tmp, fn) {
  const keys = Object.keys(tmp), saved = {}; keys.forEach(k => { saved[k] = S[k]; S[k] = tmp[k]; });
  try { return fn(); } finally { keys.forEach(k => { S[k] = saved[k]; }); }
}
function withHiResBase(fn) {
  const old = BASE.cv, oldK = BASE.k, tmp = document.createElement('canvas');
  paintBase(tmp, 2); BASE.cv = tmp; BASE.k = 2;
  try { return fn(); } finally { BASE.cv = old; BASE.k = oldK; }
}
function renderRegion(c, x0, x1, k, oy) {
  withState({ vX: x0, vW: x1 - x0, scale: k }, () => {
    c.save(); c.setTransform(k, 0, 0, k, -x0 * k, (oy || 0) * k); c.beginPath(); c.rect(x0, 0, x1 - x0, 840); c.clip();
    renderScene(c, { exporting: true }); c.restore();
  });
}
function plateMeta(st) {
  const l = st.land;
  const layerTxt = l ? (st.layers.length ? st.layers.map(k => T('layer_' + k)).join(' + ') : T('plate_standard')) : '—';
  return [
    `GEOLOGO—GRAPHIA · ${T('brand_sub')} · ${stamp()}`,
    l ? `${l.code} ${L(l.title)} — ${L(M.status[l.status])} — ${l.requires.map(id => tokById[id].code + ' ' + tokById[id][lang]).join(' + ')}` : S.unsupported ? `OPEN QUESTION — ${S.selected.map(id=>tokById[id].code+' '+tokById[id].en).join(' + ')}` : T('no_reading'),
    l ? `${T('m_counter')}: ${layerTxt}${st.negative ? ' · ' + T('negative') : ''} · ${T('m_dwelling')}: ${T('view_' + st.view)}` : '',
    T('foot_status'),
    l ? `${T('doc_label')}: ${l.doc.join(' · ')}` : S.unsupported ? 'Speculative juxtaposition only. No documented relation, model, site measurement or invented source.' : '',
    l && l.facts.length ? `${T('field_notes')}: ` + l.facts.map(f => SRC.facts[f].refs.map(r => SRC.refs[r].cite.split('.')[0]).join('/')).join('; ') : ''
  ].filter(Boolean);
}
function drawFooter(c, x, y, w, lines, k) {
  c.save(); c.setTransform(k, 0, 0, k, 0, 0);
  c.fillStyle = C.ink; c.fillRect(x, y, w, 150);
  c.fillStyle = C.paper2; c.font = `700 15px ${C.fMono}`; c.fillText(lines[0], x + 24, y + 30);
  c.font = `13px ${C.fMono}`; lines.slice(1).forEach((t, i) => { c.fillText(t.length > 190 ? t.slice(0, 189) + '…' : t, x + 24, y + 54 + i * 18); });
  c.restore();
}
function exportPlatePng() {
  input();
  const x0 = -160, x1 = 1460, k = 2, W = x1 - x0, foot = 150;
  const cv = document.createElement('canvas'); cv.width = W * k; cv.height = (840 + foot) * k;
  const c = cv.getContext('2d'); c.fillStyle = C.paper; c.fillRect(0, 0, cv.width, cv.height);
  const st = { land: S.land, layers: [...S.layers], negative: S.negative, view: S.view };
  withHiResBase(() => withState({ nodePos: S.land ? JSON.parse(JSON.stringify(layoutFor(S.land, S.view))) : {}, compare: false }, () => renderRegion(c, x0, x1, k)));
  drawFooter(c, 0, 840, W, plateMeta(st), k);
  cv.toBlob(b => download(b, `GEOLOGO-GRAPHIA_plate_${S.land ? S.land.code + '_' + S.land.id : 'field'}_${stamp()}.png`), 'image/png');
}
function exportAtlasSheet() {
  input(); if (!S.atlas.length) return;
  const plates = S.atlas.slice(-12), cols = Math.min(3, plates.length), rows = Math.ceil(plates.length / cols);
  const x0 = -160, x1 = 1460, k = 0.75, cw = (x1 - x0) * k, ch = 840 * k, cap = 64, head = 150, pad = 24;
  const cv = document.createElement('canvas'); cv.width = Math.round(cols * cw + (cols + 1) * pad); cv.height = Math.round(head + rows * (ch + cap + pad) + pad);
  const c = cv.getContext('2d'); c.fillStyle = C.paper; c.fillRect(0, 0, cv.width, cv.height);
  c.fillStyle = C.ink; c.font = `700 30px ${C.fMono}`; c.fillText('GEOLOGO—GRAPHIA · ' + (lang === 'el' ? 'Ο ΑΡΝΗΤΙΚΟΣ ΑΤΛΑΝΤΑΣ ΜΟΥ' : 'MY NEGATIVE ATLAS'), pad, 56);
  c.font = `15px ${C.fMono}`; c.fillText(`${stamp()} · ${plates.length} · ${T('foot_status')}`, pad, 88);
  c.font = `14px ${C.fBody}`; c.fillText(T('method_line'), pad, 116);
  withHiResBase(() => {
    plates.forEach((p, i) => {
      const l = landById[p.land], col = i % cols, row = Math.floor(i / cols);
      const ox = pad + col * (cw + pad), oy = head + row * (ch + cap + pad);
      const sub = document.createElement('canvas'); sub.width = Math.round(cw); sub.height = Math.round(ch); const sc = sub.getContext('2d');
      withState({ selected: [...l.requires], land: l, unsupported: false, layers: new Set(p.layers), negative: !!p.negative, view: p.view || 'human', compare: false, proj: 'map', concept: null,
        angle: -tokById[l.requires[1]].i * SECTOR, nodePos: JSON.parse(JSON.stringify(layoutFor(l, p.view || 'human'))) }, () => renderRegion(sc, x0, x1, k));
      c.drawImage(sub, ox, oy); c.strokeStyle = C.ink; c.lineWidth = 1; c.strokeRect(ox, oy, cw, ch);
      c.fillStyle = C.ink; c.font = `700 15px ${C.fMono}`; c.fillText(`${String(i + 1).padStart(2, '0')} · ${l.code} ${L(l.title)}`, ox, oy + ch + 22);
      c.font = `12px ${C.fMono}`; c.fillText(`${L(M.status[l.status])} · ${(p.layers.length ? p.layers.map(k2 => T('layer_' + k2)).join('+') : T('plate_standard'))}${p.negative ? ' · ' + T('negative') : ''} · ${T('view_' + (p.view || 'human'))}`, ox, oy + ch + 42);
    });
  });
  cv.toBlob(b => download(b, `GEOLOGO-GRAPHIA_atlas_${stamp()}.png`), 'image/png');
}
function exportJson() {
  input();
  const landRec = l => ({
    id: l.id, code: l.code, title: l.title, requires: l.requires, status: l.status, statusLabel: M.status[l.status],
    shows: l.visible, leavesOut: l.omitted, whyHidden: l.reason, mechanisms: l.mechanisms.map(id => ({ id, label: mechById[id].en, canBeDeliberate: mechById[id].deliberate })),
    evidenceNeeded: l.evidence, thesisSources: l.doc,
    contextFacts: l.facts.map(fid => ({ id: fid, en: SRC.facts[fid].en, el: SRC.facts[fid].el, status: SRC.facts[fid].status, scope: SRC.facts[fid].scope, sources: SRC.facts[fid].refs.map(r => SRC.refs[r]) })),
    concepts: l.concepts.map(id => ({ id, term: conceptById[id].term, who: conceptById[id].who, origin: conceptById[id].origin }))
  });
  const data = {
    title: 'GEOLOGO-GRAPHIA · Field Instrument 008', version: CFG.version, exportedAt: new Date().toISOString(), language: lang,
    statement: 'Interpretive typologies derived from the thesis documents. All drawings are synthetic. No coordinates, site measurements or causal claims. Context facts are global or sector-level, checked on ' + SRC.accessed + '.',
    session: sessionSummary(),
    current: S.land ? landRec(S.land) : S.unsupported ? {status:'OPEN QUESTION / NOT IN AUTHORED TYPOLOGIES',selectedTokens:S.selected,relationshipEstablished:false,siteData:false} : null,
    visited: [...S.visited].map(id => landRec(landById[id])),
    atlas: S.atlas,
    thesisDocuments: SRC.docs
  };
  download(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), `GEOLOGO-GRAPHIA_session_${stamp()}.json`);
}
