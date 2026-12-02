// A structured reading of the current drawing, derived from its export record.
// Visitor words and exact source values are retained; no answer is inferred.
import {hasNavigationModifier} from '../keyboard.mjs';
const ACCOUNT_NAMES = {
 comparison: 'Computed targets, ML estimate and simpler estimate',
 computed: 'Computed targets', learned: 'ML estimate', reference: 'Simpler estimate',
 error: 'Signed difference: ML minus computed',
 COMPUTED_ML_DIFFERENCE_RESEARCH_LAYOUT: 'Computed targets, ML estimate and signed difference'
};
const EMPHASIS = {relation: 'The relation between places', ground: 'Interpreted ground', model: 'The numerical account'};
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
 const frame = `${record.source_family} / ${record.source_role || 'unexported account'} / ${record.source_time_seconds / 3600} model hours`;
 const account = ACCOUNT_NAMES[a.model_account] || 'The numerical account';
 const numerical = s.spatial_available
  ? 'One point represents one dimensionless, pore-volume-weighted numerical target. It is not a CO₂ molecule, a mass in tonnes or a field measurement.'
  : 'No spatial field is supplied for this account at this time. An unavailable field is not a field of zero values.';
 let encoding = record.artistic_encoding
  ? `Nonzero targets follow a fixed logarithmic radius and opacity scale. The paper uses a minimum opacity of ${record.artistic_encoding.positive_opacity_floor}. Grey flecks locate present zero values. Hollow difference marks mean ML lower; filled difference marks mean ML higher.`
  : `Target opacity follows the fixed logarithmic value scale, with a minimum opacity of ${s.positive_mark_opacity_floor}. Circles retain a fixed radius. Hollow difference marks mean ML lower; filled difference marks mean ML higher.`;
 if(a.plate_style==='horizon')encoding+=' This sheet is an authored section. The world drawing is azimuthal around the archival Sleipner locator. The nine interpreted footprints sit at their exact representative mean depths on a vertical scale broken at 790 metres. The numerical account is drawn as its nine model layers pulled apart: positions within each layer and every value are exact, the spacing is graphic, and a ladder gives the largest exported value of each layer at this frame. ML, the simpler estimate and the signed difference follow as small multiples with the same camera and scale. Frames, brackets, the axis and the connector are drawing. After 24 model hours the time line continues as VOID.';
 else if(a.plate_style==='montage')encoding+=' The evidence retains counts at exported positions in fixed logarithmic value bins. Ink offsets and the bridge between drawings are graphic choices. Geography, interpreted rings and model coordinates have no verified registration.';
 else if(record.analytical_drawing)encoding+=' The distribution bars count nonzero targets at the exported positions in fixed logarithmic value bins. Each Zero count names present zero values at those positions. The chain follows your selected order; it is not a pipeline or a measured flow.';
 const point = record.kept_target;
 const values = point.values_at_map_time;
 const targetRows = values ? [
  {account: 'Computed', value: exact(values.computed.value), missing: values.computed.missing_reason},
  {account: 'ML', value: exact(values.learned.value), missing: values.learned.missing_reason},
  {account: 'Simpler estimate', value: exact(values.simpler_reference.value), missing: values.simpler_reference.missing_reason},
  {account: 'ML minus computed', value: exact(values.signed_error), missing: values.signed_error === null ? 'The comparison is unavailable.' : null}
 ] : [];
 const target = point.target_id === null ? 'No target has been kept.'
  : `Target ${point.target_id} / map time ${point.map_time_seconds / 3600} h${point.available ? ' / dimensionless' : ' / values unavailable for this map account'}.`;
 const test = `On the documented TEST relative L1 metric, the simpler estimate has ${(record.recorded_test_relative_L1.simpler_reference * 100).toFixed(2)}% error and ML has ${(record.recorded_test_relative_L1.ML * 100).toFixed(2)}% error. Lower is closer to the calculation. This is not field validation or an assessment of the whole storage system.`;
 const limit = s.future_request
  ? 'A 48-hour image was requested during the visit. The recorded numerical fields end at 24 hours; no supported image answers that request.'
  : 'The recorded numerical fields end at 24 model hours. They do not describe the later life or continuing care of a storage site.';
 const description = {
  question, questionOrigin: keptPrompt ? 'Question kept from the artwork' : 'Your question',
  relation: a.visitor_relation, response: a.visitor_response, places, depths,
  frame, account, example: !!record.example_when_opened,
  emphasis: EMPHASIS[a.composition_emphasis] || 'Separate research accounts',
  arrangement: (places.length>1 ? 'The numbered places form a relation you compose.' : places.length===1 ? 'One place has been kept. A relation between places remains open.' : 'No places have been kept. The geography provides context; no personal relation has been composed.') + ' Interpreted outlines and a numerical field share the paper with the question. Their coordinates are separate; no verified spatial alignment is implied. Connecting lines are authored relations, not measured carbon flows or pipelines.',
  numerical, encoding, target, targetRows, test, limit, care: a.care,
  scale: `Shared value scale: 0 to ${String(s.fixed_value_maximum)}. Signed-difference magnitude: 0 to ${String(s.fixed_error_absolute_maximum)}. Units are dimensionless.`,
  referenceScope: 'Representative mean depths below sea level. These interpreted footprints do not define a geological volume. Their alignment with the numerical model is unverified.',
  credit: `${record.artist} / ${record.title} / 2026`, datasetCredit: record.credit, sourceTerms: record.source_terms
 };
 description.summary = `Cartography with ${places.length} selected ${places.length === 1 ? 'place' : 'places'}, ${depths.length} interpreted outlines and ${account.toLowerCase()}. ${record.example_when_opened ? 'The numerical image is a supplied example.' : frame + '.'} Read this cartography opens its words, places, depths and exact kept-target values.`;
 description.text = [description.credit, '', description.questionOrigin, question, '',
  'The relation I keep', a.visitor_relation || 'No written relation has been kept.',
  ...places.map(p => p.text), '', description.arrangement,
  'Interpreted ground', ...depths.map(p => `${p.id}: ${p.depth} m below sea level`), description.referenceScope, '',
  'The numerical account', frame, account, record.example_when_opened ? 'A supplied example, not a model reading kept in this visit.' : '',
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
