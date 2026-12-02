/* Scene composition, animation loop, boot, kiosk mode, embedding API. */
/* An unmodelled pair is a QUESTION, not a failed query. The two terms are
   presented side by side without asserting a factual/causal relation. These
   marks are a generative typographic field, never geographic measurements. */
function drawUnsupported(c) {
  const ids = S.selected;
  const a = ids[0] ? tokById[ids[0]] : null, b = ids[1] ? tokById[ids[1]] : null;
  const pair = !!(a && b);
  const english = lang !== 'el';
  const X=P.x,Y=P.y,W=P.w,H=P.h;
  const fg=ink;
  c.save();c.beginPath();c.rect(X,Y,W,H);c.clip();
  c.fillStyle=pap(.88);c.fillRect(X,Y,W,H);
  c.strokeStyle=fg(.12);c.lineWidth=.8;
  for(let ix=0;ix<=8;ix++) {const x=X+ix*W/8;c.beginPath();c.moveTo(x,Y+105);c.lineTo(x,Y+H-60);c.stroke();}
  for(let iy=0;iy<=9;iy++){const y=Y+116+iy*(H-200)/9;c.beginPath();c.moveTo(X+12,y);c.lineTo(X+W-12,y);c.stroke();}
  c.strokeStyle=fg(.7);c.lineWidth=1.3;c.strokeRect(X+1,Y+1,W-2,H-2);
  c.fillStyle=C.ink;c.font=`600 36px ${C.fDisplay}`;
  if(S.vW>=850)c.fillText(pair?(english?'AN OPEN QUESTION':'ΑΝΟΙΧΤΟ ΕΡΩΤΗΜΑ'):(english?'CHOOSE A SECOND MARK':'ΕΠΙΛΕΞΕ ΕΝΑ ΔΕΥΤΕΡΟ ΙΧΝΟΣ'),X+30,Y+60);
  c.font=`11px ${C.fMono}`;c.fillStyle=fg(.72);
  if(S.vW>=850)c.fillText(pair?(english?'SPECULATIVE JUXTAPOSITION · NOT AN ESTABLISHED RELATION':'ΥΠΟΘΕΤΙΚΗ ΠΑΡΑΘΕΣΗ · ΟΧΙ ΤΕΚΜΗΡΙΩΜΕΝΗ ΣΧΕΣΗ'):(english?'FOLLOW AN EXISTING PAIR OR TEST YOUR OWN QUESTION':'ΔΙΑΛΕΞΕ ΕΝΑ ΥΠΑΡΧΟΝ ΖΕΥΓΟΣ Ή ΚΑΝΕ ΔΙΚΗ ΣΟΥ ΕΡΩΤΗΣΗ'),X+30,Y+87);
  const compact=S.vW<850;
  const p1={x:X+(compact?W*.35:164),y:Y+300},p2={x:X+(compact?W*.67:W-165),y:Y+300};
  const drawField=(p,t,num)=>{
    c.save();const seed=hashStr('question-'+t.id),r=seeded(seed);
    for(let i=0;i<34;i++){
      const angle=i*TAU/34+.06, rr=32+r()*86;
      const x=p.x+Math.cos(angle)*rr,y=p.y+Math.sin(angle)*rr*.9;
      c.strokeStyle=fg(.11+r()*.17);c.lineWidth=.65+r()*.9;
      c.beginPath();c.moveTo(p.x,p.y);c.lineTo(x,y);c.stroke();
      c.fillStyle=fg(.2+r()*.4);c.fillRect(x-1.3,y-1.3,2.6,2.6);
    }
    c.strokeStyle=fg(.72);c.lineWidth=1.4;c.beginPath();c.arc(p.x,p.y,36,0,TAU);c.stroke();
    c.fillStyle=C.paper2;c.beginPath();c.arc(p.x,p.y,33,0,TAU);c.fill();
    c.fillStyle=C.ink;c.font=`700 23px ${C.fMono}`;c.textAlign='center';c.fillText(num,p.x,p.y+8);
    c.font=`700 14px ${C.fMono}`;c.fillText((t[lang]||t.en).toUpperCase(),p.x,p.y+120);
    c.font=`10px ${C.fMono}`;c.fillStyle=fg(.72);c.fillText(t.code,p.x,p.y+140);
    c.restore();
  };
  if(a)drawField(p1,a,'01');
  if(pair){drawField(p2,b,'02');
    c.setLineDash([4,8]);c.lineWidth=1.2;c.strokeStyle=fg(.38);
    c.beginPath();c.moveTo(p1.x+48,p1.y);c.bezierCurveTo(X+W*.46,p1.y-110,X+W*.57,p1.y+110,p2.x-48,p2.y);c.stroke();c.setLineDash([]);
    c.fillStyle=C.paper2;c.beginPath();c.arc(X+W/2,p1.y,32,0,TAU);c.fill();
    c.strokeStyle=fg(.7);c.setLineDash([3,4]);c.beginPath();c.arc(X+W/2,p1.y,31,0,TAU);c.stroke();c.setLineDash([]);
    c.fillStyle=C.ink;c.font=`700 37px ${C.fDisplay}`;c.textAlign='center';c.fillText('?',X+W/2,p1.y+12);c.textAlign='left';
  } else if(a) {
    const ps=[...(partners[a.id]||[])].slice(0,3);
    c.font=`12px ${C.fMono}`;c.fillStyle=fg(.73);
    ps.forEach((id,j)=>c.fillText('↗ '+tokById[id].code+' '+(tokById[id][lang]||tokById[id].en),X+W*.50,Y+230+j*28));
  }
  c.fillStyle=fg(.9);c.font=`600 17px ${C.fDisplay}`;
  wrapText(c,pair?(english?'What evidence would make this relation relevant to dwelling?':'Ποια τεκμήρια θα συνέδεαν τη σχέση με την κατοίκηση;'):(english?'Highlighted partners have authored landscape interpretations.':'Τα επισημασμένα ζεύγη έχουν σχεδιασμένα ερμηνευτικά τοπία.'),compact?Math.max(X+20,S.vX+20):X+31,Y+H-148,compact?Math.min(W-40,S.vW-40):W-62,23,3);
  c.strokeStyle=fg(.4);c.beginPath();c.moveTo(X+30,Y+H-95);c.lineTo(X+W-30,Y+H-95);c.stroke();
  c.font=`11px ${C.fMono}`;c.fillStyle=fg(.75);
  wrapText(c,pair?(english?'UNTESTED PAIR · NO CONNECTION ASSERTED · EXPLORE ANOTHER MARK':'ΧΩΡΙΣ ΤΕΚΜΗΡΙΩΜΕΝΗ ΣΧΕΣΗ · ΕΠΙΛΕΞΕ ΑΛΛΟ ΣΗΜΕΙΟ'):(english?'SELECT ONE MORE MARK ON THE RING':'ΕΠΙΛΕΞΕ ΑΚΟΜΗ ΕΝΑ ΣΗΜΕΙΟ'),compact?Math.max(X+20,S.vX+20):X+30,Y+H-67,compact?Math.min(W-40,S.vW-40):W-65,17,2);
  c.restore();
}

function drawLinks(c) {
  if (!S.land || S.proj !== 'map') return;
  const win = visibleAngles();
  c.save(); c.setLineDash([3, 5]); c.strokeStyle = ink(0.55); c.lineWidth = 1.1;
  S.selected.forEach((id, n) => { const i = tokById[id].i; if (Math.abs(wrapPI(sampleAngle(i))) > win) return; const p = samplePos(i, G.rout + 4); c.beginPath(); c.moveTo(p.x, p.y); c.bezierCurveTo(p.x + 80, p.y, P.x - 60, P.y + 50 + n * 30, P.x - 2, P.y + 56 + n * 20); c.stroke(); });
  c.restore();
}
function drawFlash(c) {
  if (!S.flash.zone || performance.now() > S.flash.until) return;
  const reg = { geo: [S.vX + 6, 300], logos: [296, 672], graphia: [676, S.vX + S.vW - 6] }[S.flash.zone];
  c.save(); c.strokeStyle = C.ink; c.lineWidth = 3; c.setLineDash([10, 6]); c.strokeRect(reg[0], 6, reg[1] - reg[0], 828); c.restore();
}
function renderScene(c, opt) {
  c.fillStyle = C.paper; c.fillRect(S.vX - 4, -4, S.vW + 8, 848);
  c.drawImage(BASE.cv, BASE.x0, 0, BASE.x1 - BASE.x0, G.H);
  drawRuler(c);
  drawRays(c);
  if (S.land && S.proj === 'map') drawGeoOverlay(c);
  drawRing(c);
  if (S.proj === 'concepts') drawConcepts(c);
  else if (S.land) drawPlate(c, { land: S.land, layers: S.layers, negative: S.negative, compare: S.compare, view: S.view, t: S.t, pos: S.nodePos });
  else if (S.unsupported || S.selected.length === 1) drawUnsupported(c);
  drawStageCaptions(c);
  drawLinks(c);
  if (!opt || !opt.exporting) drawFlash(c);
}
function draw() {
  const k = S.dpr * S.scale;
  ctx.setTransform(k, 0, 0, k, -S.vX * k, 0);
  renderScene(ctx, {});
}
function resize() {
  const r = canvas.getBoundingClientRect(); if (!r.width || !r.height) return;
  S.W = r.width; S.H = r.height; S.dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(S.W * S.dpr); canvas.height = Math.round(S.H * S.dpr);
  S.scale = S.H / G.H; S.vW = S.W / S.scale; computeViewTarget(); S.vX = S.vXTarget;
  buildBase(); positionOverlays(); markDirty(); draw();
}
let lastMini = 0, lastAngleMini = 0;
function frame(ts) {
  const dt = Math.min(50, ts - (S.last || ts)); S.last = ts;
  if (!S.paused) S.t += dt;
  const moving = S.drag && S.drag.moved;
  if (!moving) {
    if (S.angleTarget != null) { const k = S.reduced ? 1 : 1 - Math.exp(-dt / 110); S.angle = lerp(S.angle, S.angleTarget, k); if (Math.abs(S.angle - S.angleTarget) < 0.0004) { S.angle = S.angleTarget; S.angleTarget = null; } }
    else if (Math.abs(S.vel) > 0.00001 && !S.drag) { S.angle += S.vel * dt; S.vel *= Math.exp(-dt / 320); if (Math.abs(S.vel) < 0.00004) { S.vel = 0; S.angleTarget = angleForIndex(headIndex()); } }
    else if (S.snapAt && ts > S.snapAt) { S.snapAt = 0; S.angleTarget = angleForIndex(headIndex()); }
    else if (!S.paused && !S.drag && ts - S.lastInput > 3500) S.angle += dt * 0.000055;
  }
  if (!moving) S.angle = wrapPI(S.angle);
  if (S.angleTarget != null && Math.abs(S.angleTarget - S.angle) > Math.PI) S.angleTarget = S.angle + wrapPI(S.angleTarget - S.angle);
  S.vX = S.reduced ? S.vXTarget : lerp(S.vX, S.vXTarget, 1 - Math.exp(-dt / 170));
  if (S.land) {
    const target = layoutFor(S.land, S.compare ? 'human' : S.view), k = S.reduced ? 1 : 1 - Math.exp(-dt / 210);
    for (const id in target) { if (id === '_ranks') continue; const p = S.nodePos[id] || (S.nodePos[id] = { ...target[id] }); p.x = lerp(p.x, target[id].x, k); p.y = lerp(p.y, target[id].y, k); }
    S.nodePos._ranks = target._ranks;
  }
  if (!document.hidden) draw();
  if (S.dirtyDom) renderDom(); else updateHeadDom(false);
  if (ts - lastMini > 140) {
    lastMini = ts; positionOverlays();
    const deg = ((-S.angle / DEG) % 360 + 360) % 360;
    $('dial').textContent = `${deg.toFixed(1).padStart(5, '0')}° · ${String(S.visited.size).padStart(2, '0')}/${LAND.length} · ${S.paused ? T('play') : 'Δθ'}`;
    if (Math.abs(S.angle - lastAngleMini) > 0.004) { lastAngleMini = S.angle; drawMiniRing(); }
    if (S.kiosk && performance.now() - S.lastInput > (CFG.kioskIdleSeconds || 120) * 1000 && (S.selected.length || S.proj !== 'map' || !$('help').hidden || !$('descent').hidden || S.atlas.length)) {
      if (!$('help').hidden) closeHelp(); if (!$('descent').hidden) closeDescent();
      S.atlas = []; S.visited.clear(); resetAll(); setLang(bootLang); toast(T('idle_reset')); S.lastInput = performance.now();
    }
  }
  requestAnimationFrame(frame);
}

let bootLang = 'en';
function boot() {
  readPalette();
  const params = new URLSearchParams(location.search);
  const saved = restore();
  S.kiosk = params.get('kiosk') === '1';
  const auto = (navigator.language || '').toLowerCase().startsWith('el') ? 'el' : 'en';
  bootLang = params.get('lang') || (CFG.defaultLang && CFG.defaultLang !== 'auto' ? CFG.defaultLang : auto);
  lang = params.get('lang') || bootLang; if (lang !== 'el') lang = 'en'; if (bootLang !== 'el') bootLang = 'en';
  if (S.kiosk) { S.visited.clear(); S.atlas = []; }
  const mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  S.reduced = !!(mq && mq.matches) || params.get('motion') === 'reduced'; S.paused = S.reduced;
  if (mq && mq.addEventListener) mq.addEventListener('change', e => { S.reduced = e.matches; if (e.matches) S.paused = true; markDirty(); });
  buildDom(); resize();
  window.addEventListener('resize', resize);
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => resize()).observe(stage);
  const fromHash = () => { const h = (location.hash || '').slice(1).replace(/-/g, '_'); if (landById[h] && (!S.land || S.land.id !== h)) openLand(h); };
  fromHash(); if (!S.land) { openLand('infrastructural_dwelling'); S.layers.clear(); S.view='human'; } window.addEventListener('hashchange', fromHash);
  window.addEventListener('message', e => {
    const d = e.data || {}; if (d.type !== 'geologographia:command') return;
    if (d.cmd === 'reset') resetAll(); else if (d.cmd === 'lang' && (d.arg === 'el' || d.arg === 'en')) setLang(d.arg); else if (d.cmd === 'open' && landById[d.arg]) openLand(d.arg); else if (d.cmd === 'descend') descend();
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { readPalette(); buildBase(true); CONCEPT_POS = null; markDirty(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && AU.ctx && S.sound) AU.ctx.suspend && AU.ctx.suspend(); else if (!document.hidden && AU.ctx && S.sound) AU.ctx.resume && AU.ctx.resume(); });
  S.lastInput = -1e9; // allow idle drift from the start
  emit('ready', { landscapes: LAND.length, samples: N, concepts: CONC.length, lang });
  window.GEOLOGOGRAPHIA = { version: CFG.version, open: openLand, reset: resetAll, setLang, descend, state: () => sessionSummary(),
    _debug: { S, pick, resolveLand, headIndex, samplePos, w2s, CFG, angleForIndex, layoutFor } };
  requestAnimationFrame(frame);
}
boot();
