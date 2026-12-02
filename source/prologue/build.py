#!/usr/bin/env python3
"""Build GEOLOGO-GRAPHIA Field Instrument 008 from source.

  python3 build.py            -> dist/index.html     (standalone, self-contained, offline)
Validates every cross-reference in the data before writing. No network, no dependencies.
"""
from pathlib import Path
import base64, json, sys, hashlib

ROOT = Path(__file__).resolve().parent
SRC = ROOT / 'src'
DIST = ROOT / 'dist'
TITLE = 'GEOLOGO–GRAPHIA · Situated Mapping Prologue'

FONTS = [  # family, weight, file stem, subset
    ('JetBrains Mono', 400, 'jetbrains-mono-{s}-400-normal'), ('JetBrains Mono', 700, 'jetbrains-mono-{s}-700-normal'),
    ('Fira Sans', 400, 'fira-sans-{s}-400-normal'), ('Fira Sans', 600, 'fira-sans-{s}-600-normal'),
    ('Fira Sans Extra Condensed', 600, 'fira-sans-extra-condensed-{s}-600-normal'),
]
RANGES = {
    'latin': 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
    'greek': 'U+0370-0377,U+037A-037F,U+0384-038A,U+038C,U+038E-03A1,U+03A3-03FF',
}


def font_css():
    # Uses browser/system font stacks, so the distributed artifact includes no font files.
    return ''


def load(name):
    return json.loads((SRC / name).read_text(encoding='utf-8'))


def validate(model, theory, sources, i18n):
    errs = []
    tok = {t['id'] for t in model['tokens']}
    mech = {m['id'] for m in model['mechanisms']}
    conc = {c['id'] for c in theory['concepts']}
    facts, refs = sources['facts'], sources['refs']
    if len(tok) != 20: errs.append('expected 20 samples')
    pairs = set()
    for l in model['landscapes']:
        lid = l['id']
        if not set(l['requires']) <= tok or len(l['requires']) != 2: errs.append(f'{lid}: bad requires')
        key = frozenset(l['requires'])
        if key in pairs: errs.append(f'{lid}: duplicate pair')
        pairs.add(key)
        if l['status'] not in model['status']: errs.append(f'{lid}: unknown status')
        for m in l['mechanisms']:
            if m not in mech: errs.append(f'{lid}: unknown mechanism {m}')
        for c in l['concepts']:
            if c not in conc: errs.append(f'{lid}: unknown concept {c}')
        for f in l['facts']:
            if f not in facts: errs.append(f'{lid}: unknown fact {f}')
        ids = {n['id'] for n in l['nodes']}
        if not any(n['t'] == 'v' for n in l['nodes']): errs.append(f'{lid}: no visible node')
        for a, b, _ in l['flows']:
            if a not in ids or b not in ids: errs.append(f'{lid}: flow to unknown node {a}->{b}')
        for fld in ('title', 'sub', 'copy', 'visible', 'omitted', 'reason', 'evidence'):
            if not (l[fld].get('en') and l[fld].get('el')): errs.append(f'{lid}: missing {fld} translation')
        for v in ('human', 'nonhuman', 'systems'):
            if not (l['views'][v].get('en') and l['views'][v].get('el')): errs.append(f'{lid}: missing view {v}')
        for k in ('built', 'life', 'flows', 'unknown'):
            if not (l['lens'][k].get('en') and l['lens'][k].get('el')): errs.append(f'{lid}: missing lens {k}')
        if not l.get('doc'): errs.append(f'{lid}: no thesis source reference')
    for c in theory['concepts']:
        for r in c['refs']:
            if r not in refs: errs.append(f"concept {c['id']}: unknown ref {r}")
        for o in c['links']:
            if o not in conc: errs.append(f"concept {c['id']}: unknown link {o}")
        if c['origin'] not in ('project', 'thesis', 'added'): errs.append(f"concept {c['id']}: origin")
        if c['cl'] not in {x['id'] for x in theory['clusters']}: errs.append(f"concept {c['id']}: cluster")
        for fld in ('term', 'gloss', 'ask'):
            if not (c[fld].get('en') and c[fld].get('el')): errs.append(f"concept {c['id']}: missing {fld}")
    for fid, f in facts.items():
        for r in f['refs']:
            if r not in refs: errs.append(f'fact {fid}: unknown ref {r}')
        if not (f.get('en') and f.get('el')): errs.append(f'fact {fid}: translation')
    missing = sorted(set(i18n['en']) ^ set(i18n['el']))
    if missing: errs.append(f'i18n keys differ: {missing}')
    return errs


def main():
    model, theory, sources, i18n, config = load('data/model.json'), load('data/theory.json'), load('data/sources.json'), load('data/i18n.json'), load('config.json')
    errs = validate(model, theory, sources, i18n)
    if errs:
        print('DATA VALIDATION FAILED'); [print(' -', e) for e in errs]; sys.exit(1)
    data = json.dumps({'model': model, 'theory': theory, 'sources': sources, 'i18n': i18n, 'config': config}, ensure_ascii=False, separators=(',', ':'))
    js = '\n'.join(p.read_text(encoding='utf-8') for p in sorted((SRC / 'js').glob('*.js')))
    css = (SRC / 'styles.css').read_text(encoding='utf-8')
    body = (SRC / 'body.html').read_text(encoding='utf-8')
    fonts = font_css()
    data = data.replace('</', '<\\/')
    scripts = f'<script>const DATA={data};</script>\n<script>(function(){{\n{js}\n}})();</script>'
    head_common = f'<title>{TITLE}</title>\n<meta name="description" content="Fullscreen interactive cartographic prologue for GEOLOGO–GRAPHIA; concept-led exploration of synthetic landscapes before Boundary Conditions CCS.">\n'
    style = f'<style>\n{fonts}\n{css}\n</style>'
    full = ('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
            '<meta name="theme-color" content="#e5e6e1">\n' + head_common + style + '\n</head>\n<body>\n' + body + '\n' + scripts + '\n</body>\n</html>\n')
    DIST.mkdir(exist_ok=True)
    (DIST / 'index.html').write_text(full, encoding='utf-8')
    h = hashlib.sha256(full.encode()).hexdigest()[:16]
    print(f"Built dist/index.html ({len(full.encode())/1024:.0f} KB, sha256 {h})")
    print(f"Model: {len(model['tokens'])} samples, {len(model['landscapes'])} landscapes, {len(theory['concepts'])} concepts, {len(sources['refs'])} references, {len(sources['facts'])} context facts")


if __name__ == '__main__':
    main()
