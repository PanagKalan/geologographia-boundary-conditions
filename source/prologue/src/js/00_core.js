/* GEOLOGO–GRAPHIA · Field Instrument 008 — core: data access, i18n, state, storage.
   All drawn content is synthetic and interpretive; see docs/PROVENANCE_REGISTER.md. */
'use strict';
const $ = id => document.getElementById(id);
const TAU = Math.PI * 2, DEG = Math.PI / 180;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const wrapPI = a => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
function seeded(seed) { let v = (seed >>> 0) || 1; return () => { v = (Math.imul(1664525, v) + 1013904223) >>> 0; return v / 4294967296; }; }
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function hash1(n) { n = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b); n ^= n >>> 13; n = Math.imul(n, 0xc2b2ae35); n ^= n >>> 16; return (n >>> 0) / 4294967296; }

const M = DATA.model, TH = DATA.theory, SRC = DATA.sources, I18N = DATA.i18n, CFG = DATA.config;
const TOK = M.tokens, LAND = M.landscapes, CONC = TH.concepts, MECH = M.mechanisms;
const N = TOK.length, SECTOR = TAU / N;
const tokById = {}; TOK.forEach((t, i) => { t.i = i; tokById[t.id] = t; });
const landById = {}; LAND.forEach(l => { landById[l.id] = l; });
const conceptById = {}; CONC.forEach(c => { conceptById[c.id] = c; });
const mechById = {}; MECH.forEach(m => { mechById[m.id] = m; });
CONC.forEach(c => { c.lands = LAND.filter(l => l.concepts.includes(c.id)).map(l => l.id); });
const partners = {}; TOK.forEach(t => { partners[t.id] = new Set(); });
LAND.forEach(l => { partners[l.requires[0]].add(l.requires[1]); partners[l.requires[1]].add(l.requires[0]); });
function findLand(a, b) { return LAND.find(l => l.requires.includes(a) && l.requires.includes(b)) || null; }

/* i18n */
let lang = 'en';
const T = k => (I18N[lang] && I18N[lang][k] != null) ? I18N[lang][k] : (I18N.en[k] != null ? I18N.en[k] : k);
const L = o => o == null ? '' : (typeof o === 'string' ? o : (o[lang] != null ? o[lang] : (o.en != null ? o.en : '')));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* storage: per-viewer convenience only; the page works without it */
const store = {
  read() { try { return JSON.parse(localStorage.getItem(CFG.storageKey) || '{}') || {}; } catch (e) { return {}; } },
  write(o) { try { localStorage.setItem(CFG.storageKey, JSON.stringify(o)); } catch (e) { /* storage unavailable */ } }
};

/* palette read from CSS tokens so canvas and DOM share one source */
const C = {};
function readPalette() {
  const cs = getComputedStyle(document.documentElement);
  const g = (k, d) => (cs.getPropertyValue(k) || '').trim() || d;
  C.paper = g('--paper', '#e5e6e1'); C.paper2 = g('--paper2', '#eff0eb'); C.wash = g('--wash', '#f3f4ef');
  C.ink = g('--ink', '#141515'); C.ink2 = g('--ink2', '#363937'); C.muted = g('--muted', '#5f6360');
  C.inkRGB = g('--ink-rgb', '20,21,21'); C.paperRGB = g('--paper-rgb', '229,230,225');
  C.fMono = g('--f-mono', 'monospace'); C.fDisplay = g('--f-display', 'sans-serif'); C.fBody = g('--f-body', 'sans-serif');
}
const ink = a => `rgba(${C.inkRGB},${a})`;
const pap = a => `rgba(${C.paperRGB},${a})`;

/* application state */
const S = {
  angle: -0.31, angleTarget: null, vel: 0, paused: false, reduced: false,
  selected: [], land: null, unsupported: false,
  layers: new Set(), negative: false, compare: false, view: 'human', proj: 'map',
  concept: null, lensNote: '',
  visited: new Set(), atlas: [], sound: false,
  zone: 'all', vX: 0, vXTarget: 0, scale: 1, vW: 1440, W: 0, H: 0, dpr: 1,
  t: 0, last: 0, lastInput: 0, dirtyDom: true, drag: null, cue: 'cue_idle', cuesSeen: new Set(),
  nodePos: {}, kiosk: false, lastHead: -1, flash: { zone: null, until: 0 }, descending: false
};

function persist() {
  store.write({ lang, visited: [...S.visited], atlas: S.atlas.slice(-24), cuesSeen: [...S.cuesSeen], sound: false });
}
function restore() {
  const o = store.read();
  if (Array.isArray(o.visited)) o.visited.filter(id => landById[id]).forEach(id => S.visited.add(id));
  if (Array.isArray(o.atlas)) S.atlas = o.atlas.filter(p => p && landById[p.land]).slice(-24);
  if (Array.isArray(o.cuesSeen)) o.cuesSeen.forEach(c => S.cuesSeen.add(c));
  return o;
}

/* small event bus for embedding pages (iframe) and the CCS hand-off */
function emit(type, detail) {
  const msg = Object.assign({ type: 'geologographia:' + type, version: CFG.version }, detail || {});
  try { window.dispatchEvent(new CustomEvent('geologographia:' + type, { detail: msg })); } catch (e) { }
  try { if (window.parent && window.parent !== window) window.parent.postMessage(msg, '*'); } catch (e) { }
}
