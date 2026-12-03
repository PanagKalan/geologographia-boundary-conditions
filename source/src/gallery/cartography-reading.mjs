// A structured reading of the current drawing, derived from its export record.
// Visitor words and exact source values are retained; no answer is inferred.
import {hasNavigationModifier} from '../keyboard.mjs';
const ACCOUNT_NAMES = {comparison: 'Footprint, simulation and the 2006 map', computed: 'The seismic footprint', learned: 'The calibrated simulation', reference: 'The 2006 map, carried forward', error: 'The calibrated simulation'};
const EMPHASIS = {relation: 'The relation between places', ground: 'Interpreted ground', model: 'Layer 9'};
const exact = value => value === null || value === undefined ? 'Unavailable' : value === 0 ? '0 (present)' : String(value);

export function cartographyReading(record, reference) {
 const a = record.authored, s = record.scientific, composition = record.visitor_composition;
 const question = a.question || composition.question;
 const keptPrompt = /CURATORIAL/.test(a.question_source || '');
 const places = composition.places.map(p => ({
  ordinal: p.ordinal, name: p.name, country: p.country, colour: p.colour,
  archive: p.source_label, source: p.source_url,
  text: `${p.ordinal}. ${p.name}${p.country ? ' / ' + p.country : ''}${p.source_label ? ' / archive label ' + p.source_label : ''}`
 }));
 const depths = a.reference_layer_ids.map(id => reference.layers.find(p => p.id === id)).filter(Boolean)
  .map(p => ({id: p.id, depth: p.mean_depth_m_bsl}));
 const facts = s.year_facts;
 const frame = facts ? `Layer 9 / ${facts.year} / ${facts.role}` : 'Layer 9 / data unavailable';
 const account = ACCOUNT_NAMES[a.model_account] || 'Layer 9 in plan';
 const numerical = facts
  ? `Filled cells are my seismic footprint: where the echoes changed since 1994 by more than four times their typical level, ${facts.footprint_km2.toFixed(2)} km² in ${facts.year}. The line encloses the simulation calibrated on 2001–2006, where it holds more than half a metre of CO₂ (${facts.simulation_km2.toFixed(2)} km²). An area is not an amount of CO₂.`
  : 'The Layer 9 data are not available on this sheet. An unavailable field is not a field of zero values.';
 let encoding = 'Each cell is 50 by 50 metres on the 2019 benchmark grid. Ink offsets are graphic; positions stay fixed.';
 if(a.plate_style==='horizon')encoding+=' This sheet is an authored section. The world drawing is azimuthal around the archival Sleipner locator. The nine interpreted footprints sit at their exact representative mean depths on a vertical scale broken at 790 metres.';
 const target = '', targetRows = [];
 const test = facts ? `Overlap with the footprint in ${facts.year}: ${facts.overlap.toFixed(2)}${facts.persistence !== null ? `; the 2006 map, unchanged: ${facts.persistence.toFixed(2)}` : ''}. In the forecast years the calibrated simulation was level with the 2006 map in 2010 and behind it in 2008.` : '';
 const limit = 'The surveys continued in 2013, 2016 and 2020, but only those up to 2010 are public. Nothing later is drawn.';
 const description = {
  question, questionOrigin: keptPrompt ? 'Question kept from the artwork' : 'Your question',
  relation: a.visitor_relation, response: a.visitor_response, places, depths,
  frame, account, example: !!record.example_when_opened,
  emphasis: EMPHASIS[a.composition_emphasis] || 'Separate research accounts',
  arrangement: (places.length>1 ? 'The numbered places form a relation you compose.' : places.length===1 ? 'One place has been kept. A relation between places remains open.' : 'No places have been kept. The geography provides context; no personal relation has been composed.') + ' Interpreted outlines and a numerical field share the paper with the question. Their coordinates are separate; no verified spatial alignment is implied. Connecting lines are authored relations, not measured carbon flows or pipelines.',
  numerical, encoding, target, targetRows, test, limit, care: a.care,
  scale: 'Overlap is the shared area divided by the combined area; 1 is a perfect match.',
  referenceScope: 'Representative mean depths below sea level. These interpreted footprints do not define a geological volume. They are not registered to the Layer 9 grid.',
  credit: `${record.artist} / ${record.title} / 2026`, datasetCredit: record.credit, sourceTerms: record.source_terms
 };
 description.summary = `Cartography with ${places.length} selected ${places.length === 1 ? 'place' : 'places'}, ${depths.length} interpreted outlines and ${account.toLowerCase()}. ${frame}. Read this cartography opens its words, places, depths and the Layer 9 figures.`;
 description.text = [description.credit, '', description.questionOrigin, question, '',
  'The relation I keep', a.visitor_relation || 'No written relation has been kept.',
  ...places.map(p => p.text), '', description.arrangement,
  'Interpreted ground', ...depths.map(p => `${p.id}: ${p.depth} m below sea level`), description.referenceScope, '',
  'Layer 9', frame, account,
  numerical, encoding, description.scale, target,
  ...targetRows.map(p => `${p.account}: ${p.value}${p.missing ? ' (' + p.missing + ')' : ''}`), test, '',
  'After looking', a.visitor_response || 'No response has been written.', '',
  a.care.title, a.care.text, a.care.outside, limit,
  'What leaves our sight still occupies a place.', '', record.credit, record.source_terms
 ].filter(p => p !== undefined && p !== null).join('\n');
 return description;
}

export class CartographyReading {
 constructor({getReading, inspect, save}) {
  Object.assign(this, {getReading, inspect, save});
  this.dialog = document.getElementById('map-reading-dialog');
  document.getElementById('map-read-paper').addEventListener('click', () => this.open());
  document.getElementById('map-reading-close').addEventListener('click', () => this.close());
  this.dialog.addEventListener('cancel', e => {e.preventDefault(); this.close();});
  this.dialog.addEventListener('keydown', e => {
   if(e.key !== 'Tab' || hasNavigationModifier(e)) return;
   const first = document.getElementById('map-reading-close');
   const last = document.getElementById('map-reading-save');
   if(!e.shiftKey && document.activeElement === last) {e.preventDefault(); first.focus();}
   else if(e.shiftKey && document.activeElement === first) {e.preventDefault(); last.focus();}
  });
  document.getElementById('map-reading-inspect').addEventListener('click', () => {this.close(); this.inspect();});
  document.getElementById('map-reading-save').addEventListener('click', () => {
   this.save('GeoLogoGraphia_Cartography_reading.txt', this.reading.text, 'text/plain;charset=utf-8');
  });
 }
 sync(reading) {
  this.reading = reading;
  document.getElementById('map-reading-summary').textContent = reading.summary;
 }
 open() {
  this.sync(this.getReading());
  this.render();
  this.dialog.showModal();
  this.dialog.scrollTop = 0;
  document.getElementById('map-reading-title').focus({preventScroll: true});
 }
 close() {
  this.dialog.close();
  document.getElementById('map-read-paper').focus({preventScroll: true});
 }
 render() {
  const r = this.reading, root = document.getElementById('map-reading-content');
  const node = (tag, text, className) => {
   const n = document.createElement(tag);
   if(text !== undefined) n.textContent = text;
   if(className) n.className = className;
   return n;
  };
  const section = (heading, ...children) => {
   const n = node('section'); n.append(node('h3', heading), ...children); return n;
  };
  const inscription = section(r.questionOrigin, node('p', r.question, 'paper-reading-question'));
  if(r.response) inscription.append(node('h4', 'After looking'), node('p', r.response, 'paper-reading-response'));
  const list = node('ol');
  for(const p of r.places) {
   const item = node('li');
   item.style.borderColor = p.colour;
   item.append(node('strong', `${p.name}${p.country ? ' / ' + p.country : ''}`));
   if(p.archive) item.append(node('p', `Archive label ${p.archive} / approximate location`));
   if(/^https?:\/\//i.test(p.source || '')) {
    const link = node('a', 'Archive source ↗'); link.href = p.source; link.target = '_blank'; link.rel = 'noopener noreferrer'; item.append(link);
   }
   list.append(item);
  }
  const relation = section('The relation I keep', node('p', r.relation || 'No written relation has been kept.'),
   r.places.length ? list : node('p', 'No places have been kept.'));
  const groundList = node('dl');
  for(const p of r.depths) groundList.append(node('dt', p.id), node('dd', `${p.depth.toFixed(1)} m below sea level`));
  const ground = section('Interpreted ground', node('p', r.referenceScope), node('p', 'Overview rounded to 0.1 m; supplied decimal values remain below.'), groundList);
  const depthDetails = node('details'); depthDetails.append(node('summary', 'Reference values as supplied'));
  const depthTable = node('table'); depthTable.append(node('caption', 'Representative mean depth / metres below sea level'));
  const depthHead = node('thead'), depthLabels = node('tr');
  for(const title of ['Outline', 'Source value']){const th=node('th',title);th.setAttribute('scope','col');depthLabels.append(th);}
  depthHead.append(depthLabels);const depthBody=node('tbody');
  for(const p of r.depths){const row=node('tr'),th=node('th',p.id);th.setAttribute('scope','row');row.append(th,node('td',String(p.depth)));depthBody.append(row);}
  depthTable.append(depthHead,depthBody);depthDetails.append(depthTable);ground.append(depthDetails);
  const numerical = section('The numerical account', node('p', r.frame, 'paper-reading-frame'), node('h4', r.account));
  if(r.example) numerical.append(node('p', 'A supplied example, not a model reading kept in this visit.', 'paper-reading-example'));
  numerical.append(node('p', r.numerical), node('p', r.encoding), node('p', r.scale));
  const point = node('details'); point.append(node('summary', r.target));
  if(r.targetRows.length) {
   const table = node('table'); table.append(node('caption', 'Exact kept-target values at the map time / dimensionless'));
   const head = node('thead'), hr = node('tr');
   for(const title of ['Account', 'Value']) {const th = node('th', title); th.setAttribute('scope', 'col'); hr.append(th);}
   head.append(hr); const body = node('tbody');
   for(const row of r.targetRows) {
    const tr = node('tr'), th = node('th', row.account); th.setAttribute('scope', 'row');
    tr.append(th, node('td', `${row.value}${row.missing ? ' (' + row.missing + ')' : ''}`)); body.append(tr);
   }
   table.append(head, body); point.append(table);
  } else point.append(node('p', 'Use Inspect a target to keep an exact source ID, including a present zero.'));
  numerical.append(point, node('p', r.test));
  const care = section(r.care.title, node('p', r.care.text), node('p', r.care.outside), node('p', r.limit));
  const arrangement = section('The composition', node('p', `Emphasis / ${r.emphasis}`), node('p', r.arrangement));
  const sources = section('Sources carried with the drawing', node('p', r.datasetCredit));
  if(/^https?:\/\//i.test(r.sourceTerms || '')) {
   const link = node('a', 'Dataset terms ↗'); link.href = r.sourceTerms; link.target = '_blank'; link.rel = 'noopener noreferrer'; sources.append(link);
  }
  root.replaceChildren(inscription, relation, arrangement, ground, numerical, care, sources);
 }
}
