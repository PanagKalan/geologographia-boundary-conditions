/* DOM: diagnostics, controls, keyboard and pointer handling. */
const canvas = $('plate'), ctx = canvas.getContext('2d', { alpha: false });
const stage = $('stage'), ringzone = $('ringzone');
const USED = { layer: false, negative: false, view: false, concept: false };
let lastFocus = null;

function markDirty() { if (!S.dirtyDom) { S.dirtyDom = true; queueMicrotask(() => { if (S.dirtyDom && typeof renderDom === 'function') renderDom(); }); } }
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2600); }
function input() { S.lastInput = performance.now(); }

/* ---------- actions ---------- */
function pick(id, rotate) {
  if (!tokById[id]) return; input();
  if (S.selected.includes(id)) S.selected = S.selected.filter(x => x !== id);
  else if (S.selected.length >= 2) S.selected = [S.selected[1], id];
  else S.selected = [...S.selected, id];
  if (rotate !== false) { S.vel = 0; S.angleTarget = angleForIndex(tokById[id].i); }
  resolveLand();
}
function resolveLand() {
  const prev = S.land;
  S.land = S.selected.length === 2 ? findLand(S.selected[0], S.selected[1]) : null;
  S.unsupported = S.selected.length === 2 && !S.land;
  if(S.unsupported) { S.concept = null; S.lensNote = ''; } // no automatic interpretation for an unstudied pair
  if (S.land !== prev) {
    S.layers.clear(); S.negative = false; S.compare = false; S.nodePos = {};
    if (S.land) {
      const fresh = !S.visited.has(S.land.id);
      S.visited.add(S.land.id); persist();
      const start = { x: P.x + 30, y: P.cy };
      S.land.nodes.forEach(n => { S.nodePos[n.id] = { ...start }; }); S.nodePos.home = { ...start };
      if (S.reduced) Object.assign(S.nodePos, JSON.parse(JSON.stringify(layoutFor(S.land, S.view))));
      emit('landscape', { id: S.land.id, code: S.land.code, fresh });
      audioLandscape(S.land.grammar);
      if (S.vW < 1000 && S.proj === 'map') setZone('graphia');
      setHash(S.land.id.replace(/_/g, '-'));
    } else {
      audioLandscape(null); setHash('');
      if (S.vW < 1000 && S.zone === 'graphia' && S.proj === 'map' && !S.selected.length) setZone('all');
    }
  }
  markDirty();
}
function openLand(id) { const l = landById[id]; if (!l) return; S.selected = [...l.requires]; S.vel = 0; S.angleTarget = angleForIndex(tokById[l.requires[1]].i); resolveLand(); }
function toggleLayer(k) { if (!S.land) return; input(); S.layers.has(k) ? S.layers.delete(k) : S.layers.add(k); USED.layer = true; if (S.proj !== 'map') setProj('map'); markDirty(); }
function setNegative(v) { if (!S.land) return; input(); S.negative = v; USED.negative = USED.negative || v; audioNegative(v); if (S.proj !== 'map') setProj('map'); markDirty(); }
function setCompare(v) { if (!S.land && v) return; S.compare = v; markDirty(); }
function setView(v) { input(); if (S.view !== v) USED.view = true; S.view = v; markDirty(); }
function setProj(p) { input(); S.proj = p; if (p === 'concepts' && S.vW < 1000) setZone('graphia'); markDirty(); }
function setZone(z) { S.zone = z; computeViewTarget(); if (S.reduced) S.vX = S.vXTarget; markDirty(); }
function selectConcept(id) { input(); S.concept = S.concept === id ? null : id; USED.concept = USED.concept || !!S.concept; markDirty(); }
function applyLens(id, quiet=false) {
  const c = conceptById[id]; if (!c) return; input();
  const op = c.op || {};
  if (op.view) S.view = op.view;
  if (op.cycle) { const vs = ['human', 'nonhuman', 'systems']; S.view = vs[(vs.indexOf(S.view) + 1) % 3]; }
  if (S.land) {
    if (op.layers) { S.layers = new Set(op.layers); S.negative = !!op.negative; }
    else if (op.negative) S.negative = true;
    audioNegative(S.negative);
  }
  USED.concept = true; USED.view = true; S.concept = id;
  S.lensNote = T('lens_applied') + L(c.term) + ' — ' + L(c.ask);
  setProj('map'); if(!quiet) toast(S.lensNote); markDirty();
}
function addPlate() {
  if (!S.land) return; input();
  S.atlas.push({ land: S.land.id, layers: [...S.layers], negative: S.negative, view: S.view, researchTrace: (typeof jStatus === 'function' ? jStatus() : null), t: new Date().toISOString() });
  S.atlas = S.atlas.slice(-24); persist(); toast(T('plate_added')); markDirty();
}
function resetAll() {
  playRoute = null; input(); S.selected = []; S.unsupported = false; S.land = null; S.layers.clear(); S.negative = false; S.compare = false;
  S.view = 'human'; S.proj = 'map'; S.concept = null; S.lensNote = ''; S.vel = 0; S.angleTarget = null; S.nodePos = {};
  audioLandscape(null); setHash(''); setZone('all'); markDirty();
}
function setLang(l) { lang = l; document.documentElement.lang = l; CONCEPT_POS = null; persist(); markDirty(); emit('language', { lang: l }); }
function setHash(h) { try { if (h) history.replaceState(null, '', '#' + h); else history.replaceState(null, '', location.pathname + location.search); } catch (e) { } }

/* ---------- playable concept routes ---------- */
// Every route points to an existing thesis-supported typology and a real cited concept.
// Nothing here is a georeferenced site measurement or a quantitative simulation.
const PLAY_ROUTES = {
  material: {land:'cloud_body', concept:'geology_of_media'},
  dwelling: {land:'more_than_human', concept:'posthuman'},
  omission: {land:'negative_atlas', concept:'negative_atlas'},
  carbon: {land:'subsurface_storage', concept:'volume'}
};
let playRoute = null;
function playConcept(route) {
  const r = PLAY_ROUTES[route]; if (!r || !landById[r.land] || !conceptById[r.concept]) return;
  playRoute = route; input(); openLand(r.land); applyLens(r.concept, true); setProj('map');
  if (S.vW < 1000) setZone('graphia');
  markDirty();
  // Keep the artwork visible while visitors manipulate the research layers below.
  document.getElementById('conceptPlay').scrollIntoView({block:'nearest',behavior:S.reduced?'instant':'smooth'});
  emit('play', {route,landscape:r.land,concept:r.concept});
}
function renderPlay() {
  ['playKicker','playTitle','playIntro','portalKicker','portalTitle','portalCopy','portalHint','portalButtonText','playNext'].forEach(id => {
    const k={playKicker:'play_kicker',playTitle:'play_title',playIntro:'play_intro',portalKicker:'play_portal_kicker',portalTitle:'play_portal_title',portalCopy:'play_portal_copy',portalHint:'play_portal_hint',portalButtonText:'play_portal_button',playNext:'play_guide'}[id]; setText(id,T(k));
  });
  setText('btnPlayTheory',T('play_open_theory'));
  [1,2,3,4].forEach(j=>setText('playLabel'+j,T('play_'+j)));
  document.querySelectorAll('.play-choice').forEach(b=>b.setAttribute('aria-pressed',String(playRoute===b.dataset.route)));
  if(!playRoute) {
    setText('playReadingK',T('play_choose'));setText('playQuestion',T('play_none'));
    setText('playExplanation','');setText('playProvenance','');setText('playNext','');
    return;
  }
  const r=PLAY_ROUTES[playRoute], c=conceptById[r.concept], l=landById[r.land];
  setText('playReadingK',T('play_selected'));
  setText('playQuestion',L(c.ask));
  setText('playExplanation',L(c.gloss));
  setText('playProvenance',`${T('play_source')}: ${c.doc||c.who} · ${l.code} ${L(l.title)} · ${l.facts.length} ${T('play_context')}`);
}

/* ---------- static DOM ---------- */
function buildDom() {
  const box = $('samples');
  TOK.forEach(t => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'sample'; b.dataset.id = t.id;
    b.innerHTML = `<i>${t.code}</i><span></span>`; b.addEventListener('click', () => pick(t.id)); box.appendChild(b);
  });
  document.querySelectorAll('#layerBtns .layer').forEach(b => b.addEventListener('click', () => toggleLayer(b.dataset.layer)));
  $('btnNeg').addEventListener('click', () => setNegative(!S.negative));
  const cmp = $('btnCompare');
  const on = e => { if (e.button > 0) return; setCompare(true); cmp.classList.add('holding'); };
  const off = () => { setCompare(false); cmp.classList.remove('holding'); };
  cmp.addEventListener('pointerdown', on); ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach(ev => cmp.addEventListener(ev, off));
  cmp.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setCompare(true); cmp.classList.add('holding'); } });
  cmp.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') off(); });
  document.querySelectorAll('#viewBtns .btn').forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
  $('projMap').addEventListener('click', () => setProj('map'));
  $('projConcepts').addEventListener('click', () => setProj('concepts'));
  $('btnTheory').addEventListener('click', () => setProj(S.proj === 'concepts' ? 'map' : 'concepts'));
  $('btnAddPlate').addEventListener('click', addPlate);
  $('btnLang').addEventListener('click', () => setLang(lang === 'en' ? 'el' : 'en'));
  $('btnSound').addEventListener('click', () => { S.sound = !S.sound; if (!audioSet(S.sound)) { S.sound = false; } else if (S.sound) toast(T('sound_note')); markDirty(); });
  $('btnMotion').addEventListener('click', () => { S.paused = !S.paused; markDirty(); });
  $('btnReset').addEventListener('click', resetAll);
  $('btnClearPair').addEventListener('click', resetAll);
  $('btnHelp').addEventListener('click', () => openHelp('use'));
  $('helpClose').addEventListener('click', closeHelp);
  $('help').addEventListener('click', e => { if (e.target === $('help')) closeHelp(); });
  document.querySelectorAll('#helpTabs .btn').forEach(b => b.addEventListener('click', () => openHelp(b.dataset.tab)));
  document.querySelectorAll('.play-choice').forEach(b => b.addEventListener('click',() => playConcept(b.dataset.route)));
  $('btnPlayTheory').addEventListener('click',() => { setProj('concepts'); stage.scrollIntoView({block:'start',behavior:S.reduced?'instant':'smooth'}); });
  $('btnPortal').addEventListener('click', enterCCSDirect);
  $('btnExhibit').addEventListener('click', descend);
  $('btnDescend').addEventListener('click', descend);
  $('dReturn').addEventListener('click', closeDescent);
  $('headSelect').addEventListener('click', () => pick(TOK[headIndex()].id));
  document.querySelectorAll('#zones .zone').forEach(b => b.addEventListener('click', () => {
    input(); const z = b.dataset.zone;
    if (S.vW >= 1900) { S.flash = { zone: z, until: performance.now() + 1600 }; toast(T('zone_' + z) + ' — ' + T('zone_' + z + '_sub')); }
    else setZone(S.zone === z ? 'all' : z);
    markDirty();
  }));
  $('btnPng').addEventListener('click', exportPlatePng);
  $('btnSheet').addEventListener('click', exportAtlasSheet);
  $('btnJson').addEventListener('click', exportJson);
  $('btnClear').addEventListener('click', () => { S.atlas = []; persist(); markDirty(); });
  bindPointer(); bindKeys(); buildJourney();
}

/* ---------- help sheet ---------- */
function sourcesHtml() {
  const docs = Object.entries(SRC.docs).map(([k, d]) => `<li><b>${k}</b> — ${esc(d.author)}. <i>${esc(d.title)}</i>. ${esc(d.context)}.</li>`).join('');
  const vt = { crossref: 'DOI CHECKED (CROSSREF)', publisher: 'CHECKED AT SOURCE', secondary: 'VIA NAMED SECONDARY REPORT', thesis: 'FROM THESIS BIBLIOGRAPHY', bibliographic: 'BIBLIOGRAPHIC RECORD CHECKED', standard: 'STANDARD RECORD' };
  const refs = Object.values(SRC.refs).slice().sort((a, b) => a.cite.localeCompare(b.cite)).map(r => {
    const link = r.doi ? ` <a href="https://doi.org/${esc(r.doi)}" target="_blank" rel="noopener">doi:${esc(r.doi)}</a>` : (r.url ? ` <a href="${esc(r.url)}" target="_blank" rel="noopener">${lang === 'el' ? 'σύνδεσμος' : 'link'}</a>` : '');
    return `<li>${esc(r.cite)}${link} <span class="vtag">[${vt[r.verify] || r.verify}${r.origin === 'added' ? ' · ADDED' : ''}]</span></li>`;
  }).join('');
  return I18N.help[lang].sources_intro + `<ol class="refs">${docs}</ol><ol class="refs">${refs}</ol>`;
}
function openHelp(tab) {
  const wrap = $('help'); if (wrap.hidden) lastFocus = document.activeElement;
  wrap.hidden = false; wrap.dataset.tab = tab;
  const H = I18N.help[lang];
  $('helpBody').innerHTML = tab === 'sources' ? sourcesHtml() : (H[tab] || '');
  document.querySelectorAll('#helpTabs .btn').forEach(b => { b.setAttribute('aria-selected', String(b.dataset.tab === tab)); b.setAttribute('aria-pressed', String(b.dataset.tab === tab)); });
  $('helpClose').focus(); markDirty();
}
function closeHelp() { $('help').hidden = true; if (lastFocus && lastFocus.focus) lastFocus.focus(); }

/* ---------- descent / threshold ---------- */
function exhibitUrl() {
  let u = (new URLSearchParams(location.search)).get('next') || (CFG.exhibit && CFG.exhibit.url) || '';
  if (!u) return '';
  try { const url = new URL(u, location.href); if (!['http:','https:','file:'].includes(url.protocol)) return ''; url.searchParams.set('from', 'geologographia-instrument'); url.searchParams.set('lang', lang); return url.href; } catch (e) { return u; }
}
function sessionSummary() {
  return { from: 'geologographia-instrument', version: CFG.version, lang, at: new Date().toISOString(),
    visited: [...S.visited], current: S.land ? S.land.id : null, layers: [...S.layers], negative: S.negative, view: S.view,
    atlas: S.atlas.map(p => p.land), note: 'Interpretive typologies; synthetic drawing; no site data.' };
}
function descend() {
  input(); const d = $('descent'); lastFocus = document.activeElement;
  const url = exhibitUrl(), sum = sessionSummary();
  try { localStorage.setItem('geologographia-session', JSON.stringify(sum)); } catch (e) { }
  emit('descend', { session: sum, url });
  $('dKicker').textContent = T('descent_kicker'); $('dTitle').textContent = L(CFG.exhibit.title); $('dSub').textContent = L(CFG.exhibit.subtitle);
  $('dRatio').textContent = lang === 'el' ? 'Εννοιολογική τομή. Όχι μετρημένη γεωλογική διατομή.' : 'Interpretive sequence, not a measured site section.'; $('dScale').textContent = lang === 'el' ? 'Τα δεδομένα, οι περιορισμοί και η επιστημονική επαλήθευση ανήκουν στο ξεχωριστό έργο CCS.' : 'Site evidence, monitoring limits and scientific claims belong to the separate CCS work.';
  const a = $('dEnter'); a.textContent = T('enter');
  if (url) { a.href = url; a.target = CFG.exhibit.target || '_self'; a.removeAttribute('aria-disabled'); $('dNote').textContent = ''; }
  else { a.removeAttribute('href'); a.setAttribute('aria-disabled', 'true'); $('dNote').textContent = T('not_connected'); }
  $('dReturn').textContent = T('return');
  d.hidden = false; d.classList.toggle('animate', !S.reduced);
  S.descending = true; audioLandscape('strata', true);
  (url ? a : $('dReturn')).focus();
  if (url && CFG.exhibit.autoNavigate) setTimeout(() => { location.href = url; }, S.reduced ? 0 : 1800);
}
function enterCCSDirect() {
  // Large portal: a single intentional action enters the linked CCS work.
  // When no real destination has been provided, show the honest threshold instead.
  const url = exhibitUrl();
  if (!url) { descend(); return; }
  input();
  const sum = sessionSummary();
  try { localStorage.setItem('geologographia-session',JSON.stringify(sum)); } catch(e) {}
  emit('descend', {session:sum,url});
  location.assign(url);
}
function closeDescent() { $('descent').hidden = true; S.descending = false; audioLandscape(S.land ? S.land.grammar : null, true); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
/* ---------- pointer + keys ---------- */
function stagePoint(e) { const r = canvas.getBoundingClientRect(); return s2w(e.clientX - r.left, e.clientY - r.top); }
function tapAt(e) {
  const p = stagePoint(e);
  if (S.proj === 'concepts') { const c = hitConcept(p.x, p.y); if (c) { selectConcept(c.id); return true; } }
  const t = hitSample(p.x, p.y); if (t) { pick(t.id); return true; }
  return false;
}
function bindPointer() {
  let down = null;
  ringzone.addEventListener('pointerdown', e => {
    if (e.button > 0) return; input();
    down = { id: e.pointerId, x: e.clientX, y: e.clientY, a: S.angle, lastA: S.angle, t: performance.now(), lastT: performance.now(), moved: false };
    S.vel = 0; S.angleTarget = null; S.drag = down;
    try { ringzone.setPointerCapture(e.pointerId); } catch (er) { }
  });
  ringzone.addEventListener('pointermove', e => {
    if (!down || down.id !== e.pointerId) return;
    const dy = e.clientY - down.y, dx = e.clientX - down.x;
    if (!down.moved && Math.hypot(dx, dy) > 7) { down.moved = true; ringzone.classList.add('dragging'); }
    if (down.moved) {
      const now = performance.now(), na = down.a + dy / (G.rmid * S.scale);
      const dt = Math.max(1, now - down.lastT); S.vel = (na - down.lastA) / dt; down.lastA = na; S.angle = na; down.lastT = now; input();
    }
  });
  const up = e => {
    if (!down || down.id !== e.pointerId) return;
    ringzone.classList.remove('dragging');
    if (!down.moved) { tapAt(e); S.vel = 0; }
    else if (performance.now() - down.lastT > 80) S.vel = 0;
    S.drag = null; down = null;
  };
  ringzone.addEventListener('pointerup', up); ringzone.addEventListener('pointercancel', e => { if (down) { S.drag = null; down = null; ringzone.classList.remove('dragging'); } });
  ringzone.addEventListener('wheel', e => { e.preventDefault(); input(); S.angleTarget = null; S.vel = 0; S.angle += clamp(e.deltaY, -120, 120) * 0.0012; S.snapAt = performance.now() + 260; }, { passive: false });
  let sd = null;
  canvas.addEventListener('pointerdown', e => { if (e.button > 0) return; sd = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  canvas.addEventListener('pointerup', e => { if (!sd) return; const moved = Math.hypot(e.clientX - sd.x, e.clientY - sd.y); if (moved < 9 && performance.now() - sd.t < 700) { input(); tapAt(e); } sd = null; });
}
function bindKeys() {
  ringzone.addEventListener('keydown', e => {
    const h = S.angleTarget != null ? headIndex(S.angleTarget) : headIndex();
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); input(); S.vel = 0; S.angleTarget = angleForIndex((h + 1) % N); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); input(); S.vel = 0; S.angleTarget = angleForIndex((h - 1 + N) % N); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(TOK[h].id); }
  });
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (!$('help').hidden) closeHelp(); else if (!$('descent').hidden) closeDescent(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!$('help').hidden) { if (e.key === 'Tab') trapTab(e, $('help')); return; }
    if (!$('descent').hidden) { if (e.key === 'Tab') trapTab(e, $('descent')); return; }
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const k = e.key.toLowerCase();
    if (['1', '2', '3', '4'].includes(k)) toggleLayer(['built', 'life', 'flows', 'unknown'][+k - 1]);
    else if (k === 'n') setNegative(!S.negative);
    else if (k === 'c' && !e.repeat) setCompare(true);
    else if (k === 'h') setView('human'); else if (k === 'u') setView('nonhuman'); else if (k === 's') setView('systems');
    else if (k === 't') setProj(S.proj === 'concepts' ? 'map' : 'concepts');
    else if (k === 'p') { S.paused = !S.paused; markDirty(); }
  });
  window.addEventListener('keyup', e => { if (e.key.toLowerCase() === 'c') setCompare(false); });
}
function trapTab(e, root) {
  const f = [...root.querySelectorAll('button:not([disabled]), a[href], [tabindex="0"]')].filter(el => el.offsetParent !== null);
  if (!f.length) return; const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

/* ---------- cue: one literal sentence at a time ---------- */
function currentCue() {
  if (S.proj === 'concepts') return 'cue_concepts';
  if (!S.selected.length) return 'cue_idle';
  if (S.selected.length === 1) return 'cue_one';
  if (S.unsupported) return 'cue_none';
  if (S.land.threshold && !S.cuesSeen.has('threshold:' + S.land.id) && S.layers.size === 0) return 'cue_threshold';
  if (!S.layers.size && !S.negative) return 'cue_found';
  if (!USED.negative) return 'cue_layer';
  if (!USED.view) return 'cue_negative';
  if (!USED.concept) return 'cue_view';
  return 'cue_more';
}

const SCOPE_EL = { 'global': 'παγκόσμιο', 'national': 'εθνικό', 'illustrative estimate': 'ενδεικτική εκτίμηση', 'documented local case': 'τεκμηριωμένη τοπική περίπτωση', 'governance': 'διακυβέρνηση', 'regional': 'περιφερειακό', 'general process': 'γενική διεργασία', 'single study': 'μία μελέτη', 'documented case': 'τεκμηριωμένη περίπτωση', 'documented site': 'τεκμηριωμένη θέση', 'planetary': 'πλανητικό', 'science governance': 'επιστημονική διακυβέρνηση', 'artwork': 'έργο τέχνης' };
const scopeL = s => lang === 'el' ? (SCOPE_EL[s] || s) : s;
/* ---------- DOM render ---------- */
function setBtn(id, long, short, aria) { const el = $(id); const h = `<span class="l">${esc(long)}</span><span class="s" aria-hidden="true">${esc(short)}</span>`; if (el.innerHTML !== h) el.innerHTML = h; el.setAttribute('aria-label', aria || long); }
function setText(id, v) { const el = $(id); if (el && el.textContent !== v) el.textContent = v; }
function renderDom() {
  S.dirtyDom = false;
  const l = S.land;
  document.documentElement.lang = lang;
  setText('brandSub', T('brand_sub')); setText('methodLine', T('method_line'));
  setBtn('btnLang', T('lang'), T('lang'), T('lang_label'));
  setBtn('btnSound', S.sound ? T('sound_on') : T('sound_off'), S.sound ? '♪' : '♪̸'); $('btnSound').setAttribute('aria-pressed', String(S.sound));
  setBtn('btnMotion', S.paused ? (lang==='el'?'ΣΥΝΕΧΕΙΑ ΚΙΝΗΣΗΣ':'RESUME MOTION') : (lang==='el'?'ΠΑΥΣΗ ΚΙΝΗΣΗΣ':'PAUSE MOTION'), S.paused ? '▶' : 'Ⅱ'); $('btnMotion').setAttribute('aria-pressed', String(S.paused));
  setBtn('btnReset', T('reset'), '↺'); setBtn('btnExhibit', T('exhibit'), '↘ CCS'); $('btnHelp').setAttribute('aria-label', T('help_title'));
  renderPlay(); renderJourney();
  const cue = currentCue(); if (cue === 'cue_threshold' && l) S.cuesSeen.add('threshold:' + l.id);
  setText('cue', S.lensNote && cue === 'cue_more' ? S.lensNote : T(cue)); S.cue = cue;
  setText('projMap', T('proj_map')); setText('projConcepts', T('proj_concepts'));
  $('projMap').setAttribute('aria-pressed', String(S.proj === 'map')); $('projConcepts').setAttribute('aria-pressed', String(S.proj === 'concepts'));
  setText('headK', T('head'));
  document.querySelectorAll('#zones .zone').forEach(b => { b.querySelector('span').textContent = T('zone_' + b.dataset.zone + '_sub'); b.setAttribute('aria-pressed', String(S.vW < 1900 && S.zone === b.dataset.zone)); });
  ringzone.setAttribute('aria-label', T('sr_ring'));
  canvas.setAttribute('aria-label', T('sr_canvas') + ': ' + (l ? `${l.code} ${L(l.title)}. ${T('shows')}: ${L(l.visible)}` : T('cue_idle')));
  // M1 samples
  setText('hIndex', T('m_index')); setText('tIndex', T('m_index_tag'));
  const sa = S.selected[0], sb = S.selected[1];
  setText('slotA', `${T('slot_a')} · ${sa ? tokById[sa][lang] : T('slot_empty')}`); $('slotA').classList.toggle('on', !!sa);
  setText('slotB', `${T('slot_b')} · ${sb ? tokById[sb][lang] : T('slot_empty')}`); $('slotB').classList.toggle('on', !!sb);
  setText('readCount', `${String(S.visited.size).padStart(2, '0')}/${LAND.length} ${T('discovered')}`); $('btnClearPair').setAttribute('aria-label', T('reset')); $('btnClearPair').title = T('reset'); $('btnClearPair').disabled = !S.selected.length;
  const one = S.selected.length === 1 ? S.selected[0] : null;
  document.querySelectorAll('#samples .sample').forEach(b => {
    const t = tokById[b.dataset.id]; b.querySelector('span').textContent = t[lang];
    b.setAttribute('aria-pressed', String(S.selected.includes(t.id))); b.classList.toggle('partner', !!one && partners[one].has(t.id) && !S.selected.includes(t.id));
    b.title = L(t.desc);
  });
  // M2 reading
  setText('hReading', T('m_reading')); setText('tReading', T('m_reading_tag'));
  const st = $('rStatus');
  if (l) {
    const badge = { typology: '', interpretation: 'dashed', proposal: 'dotted', theoretical: 'dashed', method: '', addition: 'dotted' }[l.status];
    st.innerHTML = `<span class="badge ${badge}">${esc(l.code)} · ${esc(L(M.status[l.status]))}</span><span class="badge dashed">${esc(T('status_drawing'))}</span>`;
    setText('rTitle', L(l.title)); setText('rSub', L(l.sub)); setText('rCopy', L(l.copy));
    $('rPair').hidden = false; setText('rShowsK', T('shows')); setText('rShows', L(l.visible)); setText('rLeavesK', T('leaves')); setText('rLeaves', L(l.omitted));
    setText('rDoc', T('doc_label') + ': ' + l.doc.join(' · '));
  } else {
    st.innerHTML = ''; setText('rTitle', S.unsupported ? T('unsupported_title') : T('no_reading'));
    setText('rSub', S.unsupported ? S.selected.map(id => tokById[id].code + ' ' + tokById[id][lang]).join(' + ') : '');
    setText('rCopy', S.unsupported ? T('cue_none') : T('no_reading_text')); $('rPair').hidden = true; setText('rDoc', '');
  }
  // M3 mechanisms
  setText('hWhy', T('m_why')); setText('tWhy', T('m_why_tag'));
  const mechList = l ? l.mechanisms.map(id => mechById[id]) : MECH;
  $('mechs').innerHTML = mechList.map(m => `<li><b class="${m.deliberate ? 'delib' : ''}">${esc(m.code)} ${esc(m[lang])}</b><span>${esc(L(m.desc))}</span>${l ? `<em>${esc(m.deliberate ? T('deliberate_yes') : T('deliberate_no'))}</em>` : ''}</li>`).join('');
  setText('whyText', l ? L(l.reason) : ''); setText('absNote', T('absence_note'));
  // M4 evidence
  setText('hEvidence', T('m_evidence')); setText('tEvidence', T('m_evidence_tag'));
  setText('evNeedK', l ? T('evidence_need') : ''); setText('evNeed', l ? L(l.evidence) : ''); setText('evHere', l && !l.facts.length ? (lang === 'el' ? 'Δεν υπάρχουν στοιχεία πλαισίου συνδεδεμένα με αυτή την ερμηνευτική απεικόνιση.' : 'No contextual measurement is linked to this interpretive model.') : T('evidence_here'));
  setText('fnK', T('field_notes'));
  const facts = l ? l.facts : [];
  $('facts').innerHTML = facts.length ? facts.map(fid => {
    const f = SRC.facts[fid]; const refs = f.refs.map(r => SRC.refs[r]).filter(Boolean);
    const links = refs.map(r => { const href = r.doi ? 'https://doi.org/' + r.doi : r.url; return href ? `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(r.cite.split('.')[0])}</a>` : esc(r.cite.split('.')[0]); }).join('; ');
    return `<li class="${f.status === 'contested' ? 'contested' : ''}">${esc(L(f))}<small>${esc(f.status === 'contested' ? T('contested') : T('verified'))} · ${esc(T('fact_scope'))}: ${esc(scopeL(f.scope))} · ${esc(T('cite_label'))}: ${links}</small></li>`;
  }).join('') : `<li>${esc(T('no_facts'))}</li>`;
  // M5 concepts
  setText('hConcepts', T('m_concepts')); setText('tConcepts', T('m_concepts_tag'));
  const cl = $('clist');
  if (l) cl.innerHTML = l.concepts.map(id => { const c = conceptById[id]; return `<button type="button" class="chip reads" data-c="${c.id}" aria-pressed="${S.concept === c.id}">${esc(L(c.term))}</button>`; }).join('');
  else cl.innerHTML = TH.clusters.map(g => `<span class="cgroup">${esc(L(g))}</span>` + CONC.filter(c => c.cl === g.id).map(c => `<button type="button" class="chip" data-c="${c.id}" aria-pressed="${S.concept === c.id}">${esc(L(c.term))}</button>`).join('')).join('');
  cl.querySelectorAll('.chip').forEach(b => b.addEventListener('click', () => selectConcept(b.dataset.c)));
  const cd = $('cdetail');
  if (S.concept) {
    const c = conceptById[S.concept];
    const refs = c.refs.map(r => SRC.refs[r]).filter(Boolean).map(r => esc(r.cite)).join('<br>');
    const lands = c.lands.map(id => `<button type="button" class="chip" data-l="${id}">${esc(landById[id].code)} ${esc(L(landById[id].title))}</button>`).join('');
    cd.innerHTML = `<h3>${esc(L(c.term))}</h3><span class="who">${esc(c.who)}${lang === 'el' && c.term.en !== c.term.el ? ' · ' + esc(c.term.en) : ''}</span><p class="body">${esc(L(c.gloss))}</p><p class="ask">${esc(L(c.ask))}</p>` +
      `<button type="button" class="btn btn-ink wide" id="btnLens">${esc(T('apply_lens'))}</button>` +
      (lands ? `<span class="k">${esc(T('concept_reads'))}</span><div class="clist">${lands}</div>` : '') +
      `<span class="origin">${esc(T('origin_' + c.origin))}${c.doc ? ' · ' + esc(c.doc) : ''}</span>` + (refs ? `<p class="srcline">${refs}</p>` : '');
    $('btnLens').addEventListener('click', () => applyLens(c.id));
    cd.querySelectorAll('[data-l]').forEach(b => b.addEventListener('click', () => openLand(b.dataset.l)));
  } else cd.innerHTML = `<p class="note">${esc(T('no_concept'))}</p>`;
  setText('btnTheory', S.proj === 'concepts' ? T('close_map') : T('open_map'));
  // M6 counter-map
  setText('hCounter', T('m_counter')); setText('tCounter', T('m_counter_tag'));
  document.querySelectorAll('#layerBtns .layer').forEach(b => { const k = b.dataset.layer; b.querySelector('b').textContent = T('layer_' + k); b.querySelector('span').textContent = l ? L(l.lens[k]) : '—'; b.disabled = !l; b.setAttribute('aria-pressed', String(S.layers.has(k))); });
  const nb = $('btnNeg'); nb.querySelector('b').textContent = T('negative'); nb.querySelector('span').textContent = T('negative_sub'); nb.disabled = !l; nb.setAttribute('aria-pressed', String(S.negative));
  const cb = $('btnCompare'); cb.querySelector('b').textContent = T('compare'); cb.querySelector('span').textContent = T('compare_sub'); cb.disabled = !l;
  setText('counterNote', !l ? '' : S.negative ? (S.layers.size === 4 ? T('negative_full') : T('negative_on')) : S.layers.size === 0 ? T('layers_none') : S.layers.size === 4 ? T('layers_all') : T('layers_some'));
  setText('btnAddPlate', T('add_plate')); $('btnAddPlate').disabled = !l;
  // M7 dwelling
  setText('hDwelling', T('m_dwelling')); setText('tDwelling', T('m_dwelling_tag'));
  document.querySelectorAll('#viewBtns .btn').forEach(b => { b.textContent = T('view_' + b.dataset.view); b.setAttribute('aria-pressed', String(S.view === b.dataset.view)); });
  setText('viewText', l ? L(l.views[S.view]) : T('view_idle'));
  // M8 atlas + threshold
  setText('hAtlas', T('m_atlas')); setText('tAtlas', T('m_atlas_tag'));
  $('plates').innerHTML = S.atlas.length ? S.atlas.map((p, i) => { const pl = landById[p.land]; return `<li><b>${String(i + 1).padStart(2, '0')}</b><span>${esc(pl.code)} ${esc(L(pl.title))} · ${p.layers.length}/4${p.negative ? ' · NEG' : ''} · ${esc(T('view_' + p.view))}</span></li>`; }).join('') : `<li>${esc(T('atlas_empty'))}</li>`;
  setText('btnPng', T('export_png')); setText('btnSheet', T('export_sheet')); setText('btnJson', T('export_json')); setText('btnClear', T('clear_atlas'));
  $('btnSheet').disabled = !S.atlas.length; $('btnClear').disabled = !S.atlas.length;
  setText('exportNote', T('mini_caption') + ' ' + T('export_blocked'));
  setText('thK', T('threshold_title') + ' · ' + L(CFG.exhibit.title).toUpperCase()); setText('thText', T('threshold_text')); setText('btnDescend', T('descend'));
  $('threshold').classList.toggle('open', !!(l && l.threshold));
  setText('footStatus', T('foot_status')); setText('footCredit', T('credit'));
  setText('helpTitle', T('help_title')); setText('helpClose', T('close')); setText('helpKbd', T('kbd'));
  document.querySelectorAll('#helpTabs .btn').forEach(b => { b.textContent = T('tab_' + b.dataset.tab); });
  if (!$('help').hidden) { const tab = $('help').dataset.tab || 'use'; $('helpBody').innerHTML = tab === 'sources' ? sourcesHtml() : I18N.help[lang][tab]; }
  drawMiniRing();
  updateHeadDom(true);
}

function updateHeadDom(force) {
  const h = headIndex(); if (!force && h === S.lastHead) return;
  if (S.lastHead !== -1 && h !== S.lastHead) audioTick();
  S.lastHead = h; const t = TOK[h];
  setText('headName', `${t.code} ${t[lang]}`);
  const sel = S.selected.includes(t.id); setText('headSelect', sel ? T('head_selected') : T('head_select')); $('headSelect').setAttribute('aria-pressed', String(sel));
  ringzone.setAttribute('aria-valuenow', String(h + 1)); ringzone.setAttribute('aria-valuetext', `${t.code} ${t[lang]} ${T('head_hint')}`);
  document.querySelectorAll('#samples .sample').forEach(b => b.classList.toggle('head', b.dataset.id === t.id));
}

function drawMiniRing() {
  const cv = $('miniRing'), c = cv.getContext('2d'), W = cv.width, cx = W / 2, cy = W / 2, R = W * 0.4;
  c.fillStyle = C.paper2; c.fillRect(0, 0, W, W);
  c.fillStyle = 'rgba(' + C.inkRGB + ',0.12)'; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R + 14, -visibleAngles(), visibleAngles()); c.closePath(); c.fill();
  c.strokeStyle = C.ink; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke();
  const pt = i => { const a = sampleAngle(i); return { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) }; };
  LAND.forEach(l => { if (!S.visited.has(l.id)) return; const a = pt(tokById[l.requires[0]].i), b = pt(tokById[l.requires[1]].i); c.strokeStyle = (S.land && S.land.id === l.id) ? C.ink : 'rgba(' + C.inkRGB + ',0.45)'; c.lineWidth = (S.land && S.land.id === l.id) ? 3 : 1.4; c.beginPath(); c.moveTo(a.x, a.y); c.quadraticCurveTo(cx, cy, b.x, b.y); c.stroke(); });
  for (let i = 0; i < N; i++) { const p = pt(i), on = S.selected.includes(TOK[i].id); c.beginPath(); c.arc(p.x, p.y, on ? 7 : 4.5, 0, TAU); c.fillStyle = on ? C.ink : C.paper2; c.fill(); c.strokeStyle = C.ink; c.lineWidth = 1.5; c.stroke(); }
  c.strokeStyle = C.ink; c.lineWidth = 1.5; c.beginPath(); c.moveTo(cx + R - 18, cy); c.lineTo(cx + R + 18, cy); c.stroke();
}

/* overlays follow the world */
function positionOverlays() {
  const zx0 = w2s(G.cx + G.rin * Math.cos(Math.asin(Math.min(1, 420 / G.rin))) - 10, 0).x, zx1 = w2s(G.cx + G.rout + 24, 0).x;
  const left = clamp(zx0, 0, S.W), right = clamp(zx1, 0, S.W);
  ringzone.style.left = left + 'px'; ringzone.style.width = Math.max(0, right - left) + 'px'; ringzone.hidden = right - left < 20;
  const hr = $('headRead'), docked = S.vW < 1000; hr.classList.toggle('docked', docked);
  const ringVisible = w2s(G.cx + G.rout, 0).x > 30 && w2s(G.cx + G.rin * 0.75, 0).x < S.W - 30;
  hr.hidden = !ringVisible;
  if (!docked) { const hp = w2s(G.cx + G.rin - 34, G.cy), hw = hr.offsetWidth || 240; hr.style.left = clamp(hp.x - hw, 8, Math.max(8, S.W - hw - 8)) + 'px'; hr.style.top = hp.y + 'px'; }
  else { hr.style.left = ''; hr.style.top = ''; }
  const zones = $('zones'), anchored = S.vW >= 1900; zones.classList.toggle('anchored', anchored);
  zones.querySelectorAll('.zone').forEach(b => {
    if (anchored) { const wx = { geo: -120, logos: 470, graphia: 1050 }[b.dataset.zone]; const sx = w2s(wx, 0).x; b.style.left = clamp(sx - b.offsetWidth / 2, 16, S.W - b.offsetWidth - 16) + 'px'; }
    else b.style.left = '';
    b.classList.toggle('lit', S.flash.zone === b.dataset.zone && performance.now() < S.flash.until);
  });
}
