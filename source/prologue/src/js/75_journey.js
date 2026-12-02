/* Carmentalia Research Prologue.
   Based on the GEOLOGO–GRAPHIA Research Architecture & Critical Literature Review (29 Oct 2026):
   dwelling is the centre; mapping is the action; GEO / LOGOS / GRAPHIA are
   provisional, iterative research obligations, not a proved novel method.
   The marks in this instrument are synthetic, NEVER measured site observations.
   No visitor data is transmitted or collected. */
let journeyStep = 0;
let journeyStudio = false;
const JOURNEY_SCENES = [
 {id:'infrastructural_dwelling',en:'A dwelling and its networks',el:'Κατοίκηση και δίκτυα',tag:'01 / LIVED PLACE'},
 {id:'cloud_body',en:'A digital service and its ground',el:'Ψηφιακές υπηρεσίες και έδαφος',tag:'02 / MATERIAL DEPENDENCY'},
 {id:'seafloor_ecology',en:'A seabed and its inhabitants',el:'Βυθός και έμβια',tag:'03 / OTHER LIVES'},
 {id:'subsurface_storage',en:'CO₂ and geological storage',el:'CO₂ και γεωλογική αποθήκευση',tag:'04 / PROVISIONAL CASE'}
];
const J11 = {
 en: {
  brow:'CARMENTALIA / A PRACTICE-BASED RESEARCH PROLOGUE',
  title:'How do we <em>dwell</em><br>on a changing Earth?',
  sub:'A place is lived in, altered and understood through relations that extend beyond a single view. Make a map, question your choices, and decide what your evidence can support.',
  begin:'EXPLORE THE INSTRUMENT',studioLink:'FREE RESEARCH INSTRUMENT',
  rail:'FOUR REVERSIBLE MOVEMENTS',steps:['RELATION','POSITION','MAP','LIMITS'],
  stepTags:['01 / BEGIN WITH A RELATION','02 / CHANGE YOUR POSITION','03 / MAKE A SELECTIVE MAP','04 / LIMITS & RESPONSIBILITIES'],
  headings:['Where does dwelling extend?','Who and what enters this account?','Every map is made for a purpose.','What can you responsibly show?'],
  intros:[
   'Choose a question about an inhabited or materially connected place. These are interpretive landscape typologies, not measured sites.',
   'Change perspective and test a theoretical question. Another interpretation may fit the same material. No view is complete.',
   'Select which relations your map needs. Showing more is not always better: relevance depends on your stated purpose.',
   'Choose one category and make an accountable decision. Show it, omit it, mark it unresolved, or flag it for disclosure review. Revisit any earlier choice.'
  ],
  scene:'CHOOSE A SITUATED RELATION', purpose:'WHAT IS THIS MAP FOR?',
  purposes:['Tracing lived dependencies','Investigating ecological relationships','Examining a representation'],
  perspective:'SHIFT THE PERSPECTIVE',lens:'ASK A THEORETICAL QUESTION',
  mapLayers:'CATEGORIES TO REPRESENT',layerNames:['Built structures','Living relations','Material flows','Uncertainty'],
  focus:'WHICH CATEGORY NEEDS A DECISION?',policy:'CHOOSE A REPRESENTATIONAL ACTION',
  choices:['SHOW IN THIS MAP','OMIT FOR THIS PURPOSE','MARK UNRESOLVED','FLAG FOR DISCLOSURE REVIEW'],
  why:'STATE THE LIMIT OR REASON',reasons:['Relevant to this map’s purpose','Outside this map’s declared purpose','Source or measurement insufficient','Access, consent or possible harm requires review'],
  alt:'TEST AN ALTERNATIVE READING',alternatives:['The selected view reveals a relevant relation.','A simpler map may already be adequate for the stated purpose.'],
  negative:'INVERT THE MAP (OPTIONAL TECHNIQUE)',normal:'RETURN TO SELECTIVE MAP',
  next:'NEXT MOVEMENT →',prev:'← PREVIOUS',finish:'CONTINUE TO THE CCS INVESTIGATION ↘',
  viewMap:'EXAMINE MAP ↓',backMap:'↑ RETURN TO DECISIONS',mode:'SYNTHETIC MARKS · NO SITE MEASUREMENTS',
  response:['CHOSEN QUESTION','POSITION & COUNTER-READING','FORMAL CHOICES','REPRESENTATIONAL DECISION'],
  chosen:'Exploring',shown:'INITIAL REPRESENTATION',question:'QUESTION',
  responseView:'This perspective can foreground:',responsePurpose:'Declared map purpose:',
  responseParts:'Included categories',responseOmit:'A category left out may be appropriate to a defined task.',
  policyResult:'The selected category is', policyNames:['included','omitted by selection','unresolved','flagged for disclosure review'],
  policyCaution:'These are visitor modelling decisions, not verified site claims. A disclosure restriction requires evidence of authority, purpose and possible harm; the button does not establish a right to conceal.',
  reasonLabel:'Reason',revise:'REVISE AN EARLIER CHOICE ←',
  traceTitle:'Your research trace',traceK:'EVIDENCE · INTERPRETATION · RESPONSIBILITY',
  traceIntro:'This trace records the choices made while composing a synthetic diagram. It is not scientific data or visitor feedback.',
  traceFields:['Question / typology','Declared purpose','Theoretical perspective','Conceptual lens','Included categories','Accountability decision','Reason','Alternative reading','Evidence status'],
  sourceClass:'INTERPRETIVE / SYNTHETIC',contextClass:'DATED CONTEXT',noLocal:'No local measurements supplied; contextual facts are not measurements of these marks.',
  thesis:'Source-based theoretical lead',context:'Contextual sources',contextNote:'These references do not validate the geometry or a specific case.',
  traceSave:'KEEP IN ATLAS +',tracePng:'EXPORT MAP IMAGE ↓',traceExport:'EXPORT TRACE JSON ↓',
  doorK:'A PARTICULAR PRACTICE INQUIRY / NOT A CONCLUSION',doorText:'Geological carbon storage poses a more specific test: what is measured, what is modelled, whose dwelling is implicated, and how are uncertainties and responsibilities represented?',
  doorNote:'Boundary Conditions is a separate, developing practice investigation. Its claims require site-specific data and independent scientific scrutiny.',doorButton:'ENTER THE CCS ARTWORK',
  studioHead:'OPTIONAL RESEARCH INSTRUMENT / 39 INHERITED CONCEPTS · 14 PROVISIONAL LANDSCAPES',
  studioOpen:'EXPLORE ALL RESEARCH MATERIAL +',studioClose:'CLOSE FULL INSTRUMENT −',
  optional:'The older Negative Atlas inversion is retained as an optional formal experiment, not a central concept or complete truth.',
  stepBack:'Return to previous steps to change the reading; no earlier decision is fixed.',
  sourceContext:'Heritage references support a question or typology, not proof of its artistic rendering.'
 },
 el: {
  brow:'CARMENTALIA / ΕΙΣΑΓΩΓΗ ΣΕ ΚΑΛΛΙΤΕΧΝΙΚΗ ΕΡΕΥΝΑ',title:'Πώς <em>κατοικούμε</em><br>τη μεταβαλλόμενη Γη;',
  sub:'Ένας τόπος βιώνεται, μεταβάλλεται και γίνεται γνωστός μέσω σχέσεων που ξεπερνούν κάθε οπτική. Σχεδίασε, αμφισβήτησε τις επιλογές σου και εξέτασε τι στηρίζει η τεκμηρίωση.',begin:'ΕΞΕΡΕΥΝΗΣΕ ΤΟ ΟΡΓΑΝΟ',studioLink:'ΠΛΗΡΕΣ ΟΡΓΑΝΟ',
  rail:'ΤΕΣΣΕΡΙΣ ΑΝΑΣΤΡΕΨΙΜΕΣ ΚΙΝΗΣΕΙΣ',steps:['ΣΧΕΣΗ','ΘΕΣΗ','ΧΑΡΤΗΣ','ΟΡΙΑ'],stepTags:['01 / ΜΙΑ ΣΧΕΣΗ','02 / ΑΛΛΑΓΗ ΟΠΤΙΚΗΣ','03 / ΕΠΙΛΕΚΤΙΚΟΣ ΧΑΡΤΗΣ','04 / ΟΡΙΑ ΚΑΙ ΕΥΘΥΝΗ'],
  headings:['Πού εκτείνεται η κατοίκηση;','Ποιος και τι περιλαμβάνεται;','Κάθε χάρτης έχει σκοπό.','Τι μπορούμε να δείξουμε υπεύθυνα;'],
  intros:['Επίλεξε ένα ερώτημα για έναν τόπο. Αυτά είναι ερμηνευτικά τοπία, όχι μετρημένες θέσεις.','Άλλαξε οπτική και δοκίμασε ένα θεωρητικό ερώτημα. Μια άλλη ερμηνεία μπορεί να είναι κατάλληλη.','Διάλεξε τι χρειάζεται ο χάρτης. Περισσότερα στοιχεία δεν σημαίνουν πάντα καλύτερο χάρτη.','Επίλεξε μία κατηγορία: εμφάνιση, παράλειψη, αβεβαιότητα ή ανάγκη ελέγχου πριν από την αποκάλυψη. Μπορείς να αναθεωρήσεις.' ],
  scene:'ΔΙΑΛΕΞΕ ΣΧΕΣΗ',purpose:'ΓΙΑ ΠΟΙΟ ΣΚΟΠΟ ΦΤΙΑΧΝΕΤΑΙ;',purposes:['Καθημερινές εξαρτήσεις','Οικολογικές σχέσεις','Κριτική αναπαράστασης'],perspective:'ΑΛΛΑΞΕ ΟΠΤΙΚΗ',lens:'ΕΞΕΤΑΣΕ ΕΝΝΟΙΑ',mapLayers:'ΚΑΤΗΓΟΡΙΕΣ ΧΑΡΤΗ',layerNames:['Κατασκευές','Έμβια','Ροές','Αβεβαιότητα'],focus:'ΠΟΙΑ ΚΑΤΗΓΟΡΙΑ ΕΞΕΤΑΖΕΙΣ;',policy:'ΔΙΑΛΕΞΕ ΧΑΡΤΟΓΡΑΦΙΚΗ ΠΡΑΞΗ',choices:['ΔΕΙΞΕ ΣΤΟΝ ΧΑΡΤΗ','ΠΑΡΑΛΕΙΨΕ ΓΙΑ ΑΥΤΟ ΤΟΝ ΣΚΟΠΟ','ΣΗΜΕΙΩΣΕ ΑΒΕΒΑΙΟΤΗΤΑ','ΣΗΜΕΙΩΣΕ ΓΙΑ ΕΛΕΓΧΟ ΑΠΟΚΑΛΥΨΗΣ'],why:'ΑΙΤΙΟΛΟΓΗΣΕ ΤΟ ΟΡΙΟ',reasons:['Αναγκαίο για τον σκοπό του χάρτη','Εκτός σκοπού του χάρτη','Ανεπαρκείς μετρήσεις ή πηγές','Πρόσβαση / συναίνεση / πιθανή βλάβη'],alt:'ΔΟΚΙΜΑΣΕ ΕΝΑΛΛΑΚΤΙΚΗ ΑΝΑΓΝΩΣΗ',alternatives:['Αυτή η οπτική φανερώνει μια σημαντική σχέση.','Ένας απλούστερος χάρτης ίσως αρκεί για τον συγκεκριμένο σκοπό.'],negative:'ΑΝΤΙΣΤΡΟΦΗ (ΠΡΟΑΙΡΕΤΙΚΟ)',normal:'ΕΠΙΣΤΡΟΦΗ ΣΤΟΝ ΧΑΡΤΗ',next:'ΕΠΟΜΕΝΟ →',prev:'← ΠΡΟΗΓΟΥΜΕΝΟ',finish:'ΣΥΝΕΧΕΙΑ ΠΡΟΣ CCS ↘',viewMap:'ΔΕΣ ΤΟΝ ΧΑΡΤΗ ↓',backMap:'↑ ΠΙΣΩ ΣΤΙΣ ΕΠΙΛΟΓΕΣ',mode:'ΣΥΝΘΕΤΙΚΕΣ ΣΧΕΣΕΙΣ / ΧΩΡΙΣ ΜΕΤΡΗΣΕΙΣ',response:['ΕΡΩΤΗΜΑ','ΟΠΤΙΚΗ & ΑΝΤΙΛΟΓΟΣ','ΑΝΑΠΑΡΑΣΤΑΣΗ','ΑΠΟΦΑΣΗ'],chosen:'Διερεύνηση',shown:'ΑΡΧΙΚΗ ΑΠΕΙΚΟΝΙΣΗ',question:'ΕΡΩΤΗΜΑ',responseView:'Η οπτική αναδεικνύει:',responsePurpose:'Σκοπός χάρτη:',responseParts:'Κατηγορίες που περιλαμβάνονται',responseOmit:'Κάθε παράλειψη δεν είναι απαραίτητα λάθος.',policyResult:'Η κατηγορία',policyNames:['περιλαμβάνεται','παραλείπεται με επιλογή','παραμένει αβέβαιη','απαιτεί έλεγχο αποκάλυψης'],policyCaution:'Επιλογές συνθετικού μοντέλου, όχι δεδομένα θέσης. Ο περιορισμός αποκάλυψης χρειάζεται τεκμηρίωση αρμοδιότητας, σκοπού και πιθανής βλάβης.',reasonLabel:'Αιτία',revise:'ΑΝΑΘΕΩΡΗΣΕ ←',traceTitle:'Ίχνος ερευνητικών επιλογών',traceK:'ΤΕΚΜΗΡΙΑ · ΕΡΜΗΝΕΙΑ · ΕΥΘΥΝΗ',traceIntro:'Καταγραφή επιλογών συνθετικού διαγράμματος, όχι επιστημονικό δεδομένο ούτε έρευνα επισκεπτών.',traceFields:['Τυπολογία','Σκοπός','Οπτική','Έννοια','Κατηγορίες','Απόφαση','Αιτία','Εναλλακτική ανάγνωση','Καθεστώς τεκμηρίωσης'],sourceClass:'ΣΥΝΘΕΤΙΚΟ / ΕΡΜΗΝΕΥΤΙΚΟ',contextClass:'ΔΕΔΟΜΕΝΑ ΠΛΑΙΣΙΟΥ',noLocal:'Δεν υπάρχουν τοπικές μετρήσεις· τα στοιχεία πλαισίου δεν μετρούν το σχέδιο.',thesis:'Βιβλιογραφική βάση',context:'Στοιχεία πλαισίου',contextNote:'Οι πηγές δεν επαληθεύουν τη γεωμετρία ή τη συγκεκριμένη θέση.',traceSave:'ΚΡΑΤΗΣΕ ΣΤΟΝ ΑΤΛΑΝΤΑ +',tracePng:'ΕΞΑΓΩΓΗ ΕΙΚΟΝΑΣ ↓',traceExport:'ΕΞΑΓΩΓΗ ΙΧΝΟΥΣ JSON ↓',doorK:'ΣΥΓΚΕΚΡΙΜΕΝΗ ΕΡΕΥΝΑ / ΟΧΙ ΣΥΜΠΕΡΑΣΜΑ',doorText:'Η αποθήκευση CO₂ επιτρέπει συγκεκριμένη διερεύνηση: τι μετριέται, τι προκύπτει από μοντέλο, ποιους αφορά και πώς αναπαρίσταται η αβεβαιότητα;',doorNote:'Το Boundary Conditions είναι ξεχωριστή υπό ανάπτυξη διερεύνηση. Χρειάζονται δεδομένα θέσης και ανεξάρτητος επιστημονικός έλεγχος.',doorButton:'ΕΙΣΟΔΟΣ ΣΤΟ ΕΡΓΟ CCS',studioHead:'ΠΡΟΑΙΡΕΤΙΚΟ / 39 ΕΝΝΟΙΕΣ · 14 ΠΡΟΣΩΡΙΝΑ ΤΟΠΙΑ',studioOpen:'ΠΛΗΡΕΣ ΕΡΕΥΝΗΤΙΚΟ ΟΡΓΑΝΟ +',studioClose:'ΚΛΕΙΣΕ ΤΟ ΟΡΓΑΝΟ −',optional:'Η παλιά αρνητική αντιστροφή παραμένει προαιρετικό πείραμα, όχι κεντρική αλήθεια.',stepBack:'Επίστρεψε σε προηγούμενες επιλογές. Καμία απόφαση δεν είναι οριστική.',sourceContext:'Οι παλαιές πηγές στηρίζουν την τυπολογία, όχι το σχέδιο.'
 }
};
const JPERS = ['human','nonhuman','systems'];
const JLAYERS = ['built','life','flows','unknown'];
const JCHOICES = ['show','omit','unresolved','withhold'];
const JREASONS = ['relevance','scope','evidence','ethics'];
const JVIEWS = {en:['Human / lived situation','More-than-human','Systems / maintenance'],el:['Ανθρώπινη εμπειρία','Πέρα-από-ανθρώπινο','Συστήματα / συντήρηση']};
const journeyState = {purpose:'dwelling',alternative:0,focus:'flows',decision:null,reason:'scope',policies:{},stepsRevisited:0};
function JT11(k){return J11[lang][k];}
function jLabel(s){return s[lang]||s.en;}
function jPurposeIndex(){return ['dwelling','ecology','representation'].indexOf(journeyState.purpose);}
function jContext(){const l=S.land;return l?{category:l.id,code:l.code,title:L(l.title),status:l.status,refs:l.doc,facts:l.facts}:null;}
function jStatus(){
 const l=S.land; const c=conceptById[S.concept];const j=JT11;
 return {version:CFG.version,kind:'visitor-made synthetic representation (not observed site data)',landscape:jContext(),purpose:journeyState.purpose,perspective:S.view,concept:c?{id:c.id,term:L(c.term),question:L(c.ask)}:null,
 categories:Object.fromEntries(JLAYERS.map(k=>[k,S.layers.has(k)?'visible':'not displayed'])),
 decision:{focus:journeyState.focus,action:journeyState.decision||'no decision recorded',reason:journeyState.decision?journeyState.reason:null,allPolicies:journeyState.policies},alternative:J11.en.alternatives[journeyState.alternative],
 optional_negative_inversion:S.negative,limitations:['Not a georeferenced site measurement','Source claims do not validate synthetic geometry','Not a verified account of environmental impact','Non-disclosure requires a real authority and reason at a real site']};
}
function jResetDecision(){journeyState.focus='flows';journeyState.decision=null;journeyState.reason='scope';journeyState.policies={};journeyState.alternative=0;}
function jScene(id){if(!landById[id])return;input();openLand(id);S.layers.clear();S.negative=false;S.compare=false;S.view='human';S.concept=null;S.lensNote='';jResetDecision();setProj('map');if(S.vW<1000)setZone('graphia');else setZone('all');emit('journey',{action:'scene',id});markDirty();}
function jView(v){if(!JPERS.includes(v))return;setView(v);emit('journey',{action:'perspective',value:v});}
function jLens(id){if(!S.land||!S.land.concepts.includes(id))return;applyLens(id,true);emit('journey',{action:'theoretical_lens',id});}
function jLayer(k){if(!JLAYERS.includes(k))return;toggleLayer(k);emit('journey',{action:'layer',category:k,visible:S.layers.has(k)});}
function jPolicy(policy){
 if(!S.land||!JCHOICES.includes(policy))return;
 journeyState.decision=policy;
 const k=journeyState.focus;
 journeyState.reason=policy==='unresolved'?'evidence':policy==='withhold'?'ethics':policy==='show'?'relevance':'scope';
 if(policy==='show')S.layers.add(k); else S.layers.delete(k);
 if(policy==='unresolved')S.layers.add('unknown');
 else if(k!=='unknown' && !Object.values(journeyState.policies).some(p=>p.policy==='unresolved'))S.layers.delete('unknown');
 S.negative=false;S.compare=false;
 journeyState.policies[k]={policy,reason:journeyState.reason};
 if(S.proj!=='map')setProj('map');
 emit('journey',{action:'accountability_choice',category:k,decision:policy,reason:journeyState.reason});markDirty();
}
function jStepTo(step){journeyStep=Math.max(0,Math.min(3,step));journeyState.stepsRevisited++;input();if(S.proj!=='map')setProj('map');markDirty();$('journey').scrollIntoView({block:'start',behavior:S.reduced?'instant':'smooth'});}
function jChip(title,act,v,active=false,cls=''){
 return `<button type="button" class="journey-choice ${cls}" data-action="${act}" data-value="${esc(v)}" aria-pressed="${!!active}"><span>${title}</span><span class="choice-symbol" aria-hidden="true">${active?'●':'↗'}</span></button>`;
}
function jButtons(k,entries){return `<p class="choice-k">${esc(k)}</p><div class="choice-grid">${entries.join('')}</div>`;}
function jChoices(){
 const j=JT11,l=S.land;
 if(journeyStep===0)return jButtons(j('scene'),JOURNEY_SCENES.map(x=>jChip(`<small>${esc(x.tag)}</small>${esc(jLabel(x))}`,'scene',x.id,l&&l.id===x.id)))+
 jButtons(j('purpose'),['dwelling','ecology','representation'].map((x,i)=>jChip(esc(j('purposes')[i]),'purpose',x,journeyState.purpose===x,'short-choice')));
 if(journeyStep===1){const concepts=l?l.concepts.slice(0,5):[];
  return jButtons(j('perspective'),JPERS.map((v,i)=>jChip(esc(JVIEWS[lang][i]),'view',v,S.view===v)))+
   `<p class="choice-k choice-k-second">${esc(j('lens'))}</p><div class="lens-grid">${concepts.map(id=>jChip(esc(L(conceptById[id].term)),'lens',id,S.concept===id,'lens-choice')).join('')}</div>`+
   `<p class="choice-k choice-k-second">${esc(j('alt'))}</p><div class="choice-grid">${[0,1].map(i=>jChip(esc(j('alternatives')[i]),'alternative',i,journeyState.alternative===i,'long-choice')).join('')}</div>`;
 }
 if(journeyStep===2)return jButtons(j('mapLayers'),JLAYERS.map((k,i)=>jChip(`<small>0${i+1}</small>${esc(j('layerNames')[i])}`,'layer',k,S.layers.has(k))))+
  `<p class="journey-smallnote">${esc(j('responseOmit'))} ${esc(j('stepBack'))}</p>`;
 const focus=JLAYERS.map((k,i)=>jChip(esc(j('layerNames')[i]),'focus',k,journeyState.focus===k,'short-choice'));
 const acts=JCHOICES.map((a,i)=>jChip(esc(j('choices')[i]),'policy',a,journeyState.decision===a,'short-choice'));
 const rs=JREASONS.map((a,i)=>jChip(esc(j('reasons')[i]),'reason',a,journeyState.reason===a,'long-choice'));
 return jButtons(j('focus'),focus)+jButtons(j('policy'),acts)+jButtons(j('why'),rs)+
  `<div class="journey-extra"><button type="button" data-action="negative" data-value="flip" aria-pressed="${S.negative}">${esc(S.negative?j('normal'):j('negative'))}</button><button type="button" data-action="revise" data-value="2">${esc(j('revise'))}</button></div><p class="journey-smallnote">${esc(j('optional'))}</p>`;
}
function jEvidence(l){
 if(!l)return '';const j=JT11;
 const facts=(l.facts||[]).map(id=>SRC.facts[id]).filter(Boolean).slice(0,2);
 const ctx=facts.map(f=>{const ref=(f.refs||[]).map(id=>SRC.refs[id]).find(Boolean);const url=ref&&(ref.doi?'https://doi.org/'+ref.doi:ref.url);return `<div class="fact-line"><span>${esc(L(f))}</span><small>${url?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(ref.cite.split('.')[0])} ↗</a>`:''} · ${esc(j('contextNote'))}</small></div>`;}).join('');
 return `<div class="research-evidence"><div><span class="evidence-mark model-mark">${esc(j('sourceClass'))}</span><span>${esc(l.doc.join(' · '))} · ${esc(j('sourceContext'))}</span></div><div><span class="evidence-mark ${facts.length?'context-mark':'empty-mark'}">${esc(j('contextClass'))}</span><div>${ctx||esc(j('noLocal'))}</div></div></div>`;
}
function jTrace(){
 const j=JT11,s=jStatus(),l=S.land,c=S.concept?conceptById[S.concept]:null;
 const field=[l?`${l.code} · ${L(l.title)}`:'—',j('purposes')[jPurposeIndex()],JVIEWS[lang][JPERS.indexOf(S.view)],c?L(c.term):'Not applied',JLAYERS.filter(k=>S.layers.has(k)).map(k=>j('layerNames')[JLAYERS.indexOf(k)]).join(', ')||'None',`${j('layerNames')[JLAYERS.indexOf(journeyState.focus)]} · ${(journeyState.decision?j('policyNames')[JCHOICES.indexOf(journeyState.decision)]:(lang==='el'?'Καμία απόφαση ακόμη':'No decision made yet'))}`,(journeyState.decision?j('reasons')[JREASONS.indexOf(journeyState.reason)]:(lang==='el'?'—':'Not selected')),j('alternatives')[journeyState.alternative],`${j('sourceClass')} · ${j('noLocal')}`];
 return `<div class="trace-grid">${j('traceFields').map((f,i)=>`<div class="trace-field"><span>${esc(f)}</span><strong>${esc(field[i])}</strong></div>`).join('')}</div>`;
}
function renderJourney(){
 if(!$('journey'))return;
 const j=JT11,l=S.land,c=S.concept?conceptById[S.concept]:null;
 const set=(id,v)=>{const el=$(id);if(el&&el.textContent!==v)el.textContent=v;};
 $('openingTitle').innerHTML=j('title');set('openingEyebrow',j('brow'));set('openingSub',j('sub'));
 $('btnBeginJourney').firstChild.textContent=j('begin')+' ';set('btnSkipStudio',j('studioLink')+' ↗');
 set('journeyK',j('rail'));set('journeyCounter',`0${journeyStep+1} / 04`);$('btnJourneyReset').setAttribute('aria-label',lang==='el'?'Επανεκκίνηση χαρτογράφησης':'Restart mapping');set('journeyLabel',j('stepTags')[journeyStep]);set('journeyTitle',j('headings')[journeyStep]);set('journeyIntro',j('intros')[journeyStep]);
 $('journeySteps').innerHTML=j('steps').map((x,i)=>`<button type="button" data-step="${i}" aria-current="${i===journeyStep?'step':'false'}" ${i<journeyStep?'class="completed"':''}><b>0${i+1}</b><span>${esc(x)}</span></button>`).join('');
 $('journeyChoices').innerHTML=jChoices();set('journeyStatus',j('mode'));set('journeyPrev',j('prev'));set('journeyNext',journeyStep===3?j('finish'):j('next'));$('journeyPrev').disabled=journeyStep===0;set('btnShowMap',j('viewMap'));set('btnReturnToJourney',j('backMap'));
 let msg='';
 if(l){
  if(journeyStep===0)msg=`<h3>${j('chosen')} · ${esc(L(l.title))}</h3><p>${esc(L(l.copy))}</p><p><b>${j('responsePurpose')}</b> ${esc(j('purposes')[jPurposeIndex()])}</p>`;
  if(journeyStep===1)msg=`<h3>${esc(JVIEWS[lang][JPERS.indexOf(S.view)])}</h3><p>${j('responseView')} ${esc(L(l.views[S.view]))}</p>${c?`<p class="response-question"><b>${j('question')} · ${esc(L(c.term))}</b> ${esc(L(c.ask))}</p>`:''}<p><b>${j('alt')}: </b>${esc(j('alternatives')[journeyState.alternative])}</p>`;
  if(journeyStep===2)msg=`<h3>${j('responseParts')} · ${S.layers.size}/4</h3><p>${JLAYERS.filter(k=>S.layers.has(k)).map(k=>esc(j('layerNames')[JLAYERS.indexOf(k)])).join(' · ')||'—'}</p><p><b>${j('responsePurpose')}</b> ${esc(j('purposes')[jPurposeIndex()])}</p><p>${esc(j('responseOmit'))}</p>`;
  if(journeyStep===3)msg=`<h3>${esc(j('layerNames')[JLAYERS.indexOf(journeyState.focus)])} · ${esc((journeyState.decision?j('policyNames')[JCHOICES.indexOf(journeyState.decision)]:(lang==='el'?'Καμία απόφαση ακόμη':'No decision made yet')))}</h3><p><b>${j('reasonLabel')}:</b> ${esc((journeyState.decision?j('reasons')[JREASONS.indexOf(journeyState.reason)]:(lang==='el'?'—':'Not selected')))}</p><p>${esc(j('policyCaution'))}</p>`;
 }
 $('journeyResponse').innerHTML=`<span class="response-k">${esc(j('response')[journeyStep])}</span><div>${msg}</div>`;
 set('interpretK',j('traceK'));set('interpretTitle',j('traceTitle'));set('interpretText',j('traceIntro'));
 $('journeyTrace').innerHTML=jTrace();$('interpretSources').innerHTML=jEvidence(l);
 set('journeySave',j('traceSave'));set('journeyPng',j('tracePng'));set('journeyJson',j('traceExport'));set('journeyRevise',j('revise'));
 set('doorK',j('doorK'));set('doorText',j('doorText'));set('doorNote',j('doorNote'));$('btnJourneyPortal').firstChild.textContent=j('doorButton')+' ';
 set('studioIntro',j('studioHead'));set('btnStudio',journeyStudio?j('studioClose'):j('studioOpen'));
 const ma=$('mapAccountability');
 if(ma){const p=journeyState; ma.hidden=journeyStep<3||!p.decision;ma.textContent=journeyStep<3||!p.decision?'':`${j('layerNames')[JLAYERS.indexOf(p.focus)]}: ${j('policyNames')[JCHOICES.indexOf(p.decision)]} · ${j('reasons')[JREASONS.indexOf(p.reason)]}`;}
 $('exhibitionDoor').classList.toggle('ready',journeyStep===3);
 document.body.classList.toggle('journey-full',journeyStudio);
}
function jExport(){
 const data=jStatus();const raw=JSON.stringify(data,null,2);
 const blob=new Blob([raw],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='GEOLOGO_GRAPHIA_v11_research_trace.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),500);
 emit('journey',{action:'export_trace'});
}
function buildJourney(){
 $('btnBeginJourney').addEventListener('click',()=>jStepTo(0));
 const showStudio=()=>{journeyStudio=true;$('advancedArea').hidden=false;$('btnStudio').setAttribute('aria-expanded','true');markDirty();$('advancedArea').scrollIntoView({block:'start',behavior:S.reduced?'instant':'smooth'});};
 $('btnSkipStudio').addEventListener('click',showStudio);
 $('btnStudio').addEventListener('click',()=>{journeyStudio=!journeyStudio;$('advancedArea').hidden=!journeyStudio;$('btnStudio').setAttribute('aria-expanded',String(journeyStudio));markDirty();if(journeyStudio)$('advancedArea').scrollIntoView({block:'start',behavior:S.reduced?'instant':'smooth'});});
 $('journeySteps').addEventListener('click',e=>{const b=e.target.closest('button[data-step]');if(b)jStepTo(Number(b.dataset.step));});
 $('journeyChoices').addEventListener('click',e=>{
 const b=e.target.closest('button[data-action]');if(!b)return;const a=b.dataset.action,v=b.dataset.value;
 if(a==='scene')jScene(v);
 else if(a==='purpose'){journeyState.purpose=v;markDirty();}
 else if(a==='view')jView(v);
 else if(a==='lens')jLens(v);
 else if(a==='alternative'){journeyState.alternative=Number(v);markDirty();}
 else if(a==='layer')jLayer(v);
 else if(a==='focus') {journeyState.focus=v;const p=journeyState.policies[v];if(p){journeyState.decision=p.policy;journeyState.reason=p.reason;}else {journeyState.decision=null;journeyState.reason='scope';}markDirty();}
 else if(a==='policy')jPolicy(v);
 else if(a==='reason'){journeyState.reason=v;if(journeyState.decision)journeyState.policies[journeyState.focus]={policy:journeyState.decision,reason:v};markDirty();}
 else if(a==='negative'){setNegative(!S.negative);}
 else if(a==='revise')jStepTo(2);
 });
 $('journeyPrev').addEventListener('click',()=>jStepTo(journeyStep-1));
 $('journeyNext').addEventListener('click',()=>journeyStep===3?$('exhibitionDoor').scrollIntoView({block:'start',behavior:S.reduced?'instant':'smooth'}):jStepTo(journeyStep+1));
 $('btnShowMap').addEventListener('click',()=>stage.scrollIntoView({block:'start',behavior:S.reduced?'instant':'smooth'}));
 $('btnReturnToJourney').addEventListener('click',()=>$('journey').scrollIntoView({block:'start',behavior:S.reduced?'instant':'smooth'}));
 const resetVisitor=()=>{journeyStep=0;journeyState.purpose='dwelling';jResetDecision();openLand('infrastructural_dwelling');S.layers.clear();S.negative=false;S.view='human';markDirty();};
 $('btnReset').addEventListener('click',resetVisitor);
 $('btnJourneyReset').addEventListener('click',()=>{resetVisitor();$('journey').scrollIntoView({block:'start',behavior:S.reduced?'instant':'smooth'});});
 $('btnJourneyPortal').addEventListener('click',enterCCSDirect);
 $('journeySave').addEventListener('click',()=>addPlate());
 $('journeyPng').addEventListener('click',()=>exportPlatePng());
 $('journeyJson').addEventListener('click',jExport);
 $('journeyRevise').addEventListener('click',()=>jStepTo(1));
}
