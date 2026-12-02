/* Exhibition: the preserved circular mapping engine is the whole visitor screen.
   Five editable readings, many provisional typologies; no site data claimed. */
(function initImmersive(){
  const I = id => document.getElementById(id);
  const ROUTES = {
    dwelling:{land:'infrastructural_dwelling',lens:'infrastructure_invisibility',view:'human',layers:['built'],question:'What sustains an inhabited place?',summary:'Begin with lived activity. Trace only those distant conditions that change what we understand about dwelling.',hint:'ROTATE THE RING · SELECT A MARK · REVEAL A RELATION'},
    matter:{land:'cloud_body',lens:'geology_of_media',view:'systems',layers:['built','flows'],question:'What materials and work sustain a digital service?',summary:'Trace infrastructures, maintenance and material effects; a diagram alone cannot prove a particular dependency.',hint:'CHANGE THE CATEGORIES · WATCH THE REPRESENTATION CHANGE'},
    life:{land:'more_than_human',lens:'umwelt',view:'nonhuman',layers:['life','flows'],question:'Whose conditions of life does this map consider?',summary:'Other organisms and materials shape places, without sharing the same intentions, power or responsibility.',hint:'COMPARE HUMAN AND MORE-THAN-HUMAN PERSPECTIVES'},
    representation:{land:'negative_atlas',lens:'classification',view:'human',layers:['built','unknown'],question:'What is this map made to explain?',summary:'A useful map can be selective. Ask what matters to its purpose, and where the drawing needs another kind of evidence.',hint:'TRY INVERT ↔ · REVISE THE MAP · RECOGNISE ITS LIMITS'},
    depth:{land:'subsurface_storage',lens:'volume',view:'systems',layers:['built','flows'],question:'What can a surface map establish about underground storage?',summary:'Separate what can be observed, inferred and questioned. Continue into Boundary Conditions to examine a particular case.',hint:'A PROVISIONAL QUESTION · CONTINUE INTO THE CCS ARTWORK'}
  };
  const enOrder=['infrastructural_dwelling','cloud_body','more_than_human','negative_atlas','subsurface_storage'];
  let currentRoute='dwelling';
  let hasInteracted=false;
  function engage(){
    if(hasInteracted)return;
    hasInteracted=true;
    document.body.classList.add('im-engaged');
  }
  function syncMotion(){
    document.body.classList.toggle('im-motion-paused',S.paused||S.reduced);
    const b=I('btnMotion');
    if(b){b.title=S.paused?'Resume ring movement':'Pause ring movement';}
  }
  function pairInfo(){
    const first=S.selected.length===1 ? S.selected[0]:null;
    const candidate=TOK[headIndex()];
    if(first && candidate && candidate.id!==first){
      const l=findLand(first,candidate.id);
      return l?('● AUTHORED LANDSCAPE · '+l.code):'○ OPEN QUESTION · NOT A VERIFIED CONNECTION';
    }
    if(S.unsupported) return '○ OPEN QUESTION · CONNECTION NOT ESTABLISHED';
    if(S.land) return '● '+S.land.code+' · INTERPRETIVE LANDSCAPE';
    return '● DASHED MARKS = AUTHORED PAIRS · ○ OTHERS = QUESTIONS';
  }
  function sync(){
    const l=S.land;
    if(currentRoute && (!l || l.id!==ROUTES[currentRoute].land)) currentRoute='';
    for(const b of document.querySelectorAll('[data-im-route]')) b.setAttribute('aria-pressed',String(b.dataset.imRoute===currentRoute));
    for(const b of document.querySelectorAll('[data-im-layer]')) {b.setAttribute('aria-pressed',String(S.layers.has(b.dataset.imLayer)));b.disabled=!S.land; b.title=S.land?'Reveal a category in this authored landscape':'Select an authored landscape to reveal categories';}
    document.querySelectorAll('[data-im-view]').forEach(b=>{
      b.setAttribute('aria-pressed',String(b.dataset.imView===S.view));
      b.disabled=!S.land;
    });
    I('imPairGuide').textContent=pairInfo();
    syncMotion();
    I('imNegative').setAttribute('aria-pressed',String(S.negative));
    I('imNegative').disabled=!S.land;
    I('imNegative').title=S.land?'Optional inversion of the selected map':'The inversion requires an authored landscape';
    const ids=S.selected;
    const t1=tokById[ids[0]], t2=tokById[ids[1]];
    I('imLandName').textContent=l?l.code+' · '+L(l.title):S.unsupported&&t1&&t2?('QUESTION · '+t1.code+' + '+t2.code):t1?('SELECT PARTNER FOR '+t1.code):'SELECT TWO MARKS';
    if(!currentRoute){
      if(l){
        I('imQuestion').textContent=L(l.title);
        I('imSummary').textContent=L(l.copy);
        I('imInstruction').textContent='INTERPRETIVE MAP · CHANGE CATEGORIES OR CHOOSE ANOTHER RELATION';
      } else if(t1&&t2){
        I('imQuestion').textContent='What would connect '+(t1.en||'').toLowerCase()+' and '+(t2.en||'').toLowerCase()+'?';
        I('imSummary').textContent='An open research question, not a demonstrated relationship. Try another mark or explore an authored landscape with the arrows.';
        I('imInstruction').textContent='SPECULATIVE PAIR · NO RELATION ASSERTED';
      } else if(t1){
        I('imQuestion').textContent='Which relation is worth following?';
        I('imSummary').textContent='Choose a second mark. Highlighted partners open authored landscape interpretations.';
        I('imInstruction').textContent='SELECT A HIGHLIGHTED PARTNER OR MAKE A NEW QUESTION';
      }
    }
  }
  function chooseRoute(key){
    const r=ROUTES[key]; if(!r) return;
    currentRoute=key;
    jScene(r.land); // reuse existing measured-data-safe model and rotating index
    S.view=r.view; S.layers=new Set(r.layers); S.negative=false;
    // The conceptual lens records the research question; no automatic scientific claim.
    S.concept=r.lens; S.lensNote='';
    USED.concept=true;
    if(S.W<850) setZone('graphia'); else setZone('all');
    I('imQuestion').textContent=r.question;
    I('imSummary').textContent=r.summary;
    I('imInstruction').textContent=r.hint;
    S.paused=S.reduced?true:false;
    input();markDirty();sync();
  }
  document.querySelectorAll('[data-im-route]').forEach(b=>b.addEventListener('click',()=>{engage();chooseRoute(b.dataset.imRoute);}));
  document.querySelectorAll('[data-im-view]').forEach(b=>b.addEventListener('click',()=>{
    if(!S.land)return; engage();setView(b.dataset.imView);sync();
  }));
  // Direct interaction with the ring / reading head is also a meaningful first action.
  I('ringzone').addEventListener('pointerdown',engage,{passive:true});
  I('ringzone').addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter',' '].includes(e.key))engage();});
  I('headSelect').addEventListener('click',engage,true);
  I('btnMotion').addEventListener('click',()=>{
    if(S.paused){S.vel=0;S.angleTarget=null;S.snapAt=0;}
    syncMotion();
  });
  document.querySelectorAll('[data-im-layer]').forEach(b=>b.addEventListener('click',()=>{engage();toggleLayer(b.dataset.imLayer);sync();}));
  I('imNegative').addEventListener('click',()=>{engage();setNegative(!S.negative);sync();});
  I('imExport').addEventListener('click',exportPlatePng);
  I('imEnter').addEventListener('click',enterCCSDirect);
  const all=LAND.map(l=>l.id);
  function stepLand(dir){let i=all.indexOf(S.land?.id);openLand(all[(i+dir+all.length)%all.length]);
    S.layers=new Set(['built','life','flows']);S.view='human';S.negative=false;
    currentRoute=''; const l=S.land;
    I('imQuestion').textContent=l?L(l.title):'Choose two marks';
    I('imSummary').textContent=l?L(l.copy):'Select another pair to continue.';
    I('imInstruction').textContent='A SYNTHETIC RELATIONSHIP · THE MAP CAN ALWAYS BE REVISED';
    if(S.W<850)setZone('graphia');else setZone('all');
    input();markDirty();sync();
  }
  I('imPrev').addEventListener('click',()=>{engage();stepLand(-1)});I('imNext').addEventListener('click',()=>{engage();stepLand(1)});
  I('imShowRing').addEventListener('click',()=>{setZone('logos');I('imShowRing').setAttribute('aria-pressed','true');I('imShowMap').setAttribute('aria-pressed','false');});
  I('imShowMap').addEventListener('click',()=>{setZone('graphia');I('imShowRing').setAttribute('aria-pressed','false');I('imShowMap').setAttribute('aria-pressed','true');});
  // Accessible keyboard map exploration as well as the original draggable ring.
  document.addEventListener('keydown',e=>{
    if(e.altKey&&!e.ctrlKey&&!e.metaKey&&e.key==='ArrowRight'){stepLand(1);e.preventDefault();}
    if(e.altKey&&!e.ctrlKey&&!e.metaKey&&e.key==='ArrowLeft'){stepLand(-1);e.preventDefault();}
  });
  let last='';
  function updateIfChanged(){
    const key=[S.land?.id||'',S.selected.join(','),S.unsupported,Array.from(S.layers).join(','),S.view,S.negative,S.paused,lang,headIndex()].join('|');
    if(key!==last){last=key;sync();}
  }
  setInterval(updateIfChanged,220);
  chooseRoute('dwelling');
  syncMotion();
  document.body.classList.add('im-live');
  window.GEOLOGOGRAPHIA.immersive={chooseRoute,stepLand};
})();
