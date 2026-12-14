"""Envelope volume for the flashes (Boundary Echoes, sea view).
Input  export/cube_1994.i16, cube_2010.i16, cube.json (be_extract_cube.m)
Output docs/data/cube.u8 (two uint8 volumes, 1994 then 2010) and docs/data/cube.json.
Envelope = |analytic signal| (Hilbert) of each trace, one scale for both years,
every 2nd sample (4 ms), 8-bit with a square-root curve. Nothing else is applied."""
import json, sys, hashlib
from pathlib import Path
import numpy as np
def hilbert(x, axis=1):
    n = x.shape[axis]; X = np.fft.fft(x, axis=axis); h = np.zeros(n); h[0] = 1
    if n % 2 == 0: h[n // 2] = 1; h[1:n // 2] = 2
    else: h[1:(n + 1) // 2] = 2
    return np.fft.ifft(X * h, axis=axis)
src, out = Path(sys.argv[1]), Path(sys.argv[2])
c = json.loads((src / 'cube.json').read_text())
ni, nx, ns = c['n_inline'], c['n_crossline'], c['ns']
V = {y: np.fromfile(src / f'cube_{y}.i16', '<i2').reshape(ni * nx, ns).astype(np.float64) / c['int16_scale'] for y in (1994, 2010)}
E = {y: np.abs(hilbert(V[y], axis=1))[:, ::2] for y in V}
top = np.percentile(E[2010], 99.8)
Q = {y: np.clip(np.round(255 * np.sqrt(np.clip(E[y] / top, 0, 1))), 0, 255).astype(np.uint8) for y in E}
# store time-major: slice s, then i, then j
buf = b''.join(Q[y].reshape(ni, nx, -1).transpose(2, 0, 1).tobytes() for y in (1994, 2010))
(out / 'cube.u8').write_bytes(buf)
x = np.array(c['x']).reshape(ni, nx); y = np.array(c['y']).reshape(ni, nx)
I, J = np.meshgrid(np.arange(ni), np.arange(nx), indexing='ij'); A = np.c_[np.ones(I.size), I.ravel(), J.ravel()]
cx = np.linalg.lstsq(A, x.ravel(), rcond=None)[0]; cy = np.linalg.lstsq(A, y.ravel(), rcond=None)[0]
err = float(max(np.abs(A @ cx - x.ravel()).max(), np.abs(A @ cy - y.ravel()).max()))
meta = {'schema': 'gg.boundary-echoes.envelope.v1', 'source_files': c['files'], 'n_inline': ni, 'n_crossline': nx,
        'n_slices': int(Q[2010].shape[1]), 'dt_s': 2 * c['dt_s'], 't0_s': c['t0_s'], 'spacing_m': c['spacing_m'],
        'encoding': 'uint8, 1994 volume then 2010 volume; each volume slice-major (slice, inline i, crossline j); value = 255*sqrt(envelope/E), E = 99.8th percentile of the 2010 envelope, clipped',
        'E_amplitude': float(top),
        'affine': {'x': [round(v, 3) for v in cx], 'y': [round(v, 3) for v in cy], 'max_fit_error_m': round(err, 2)},
        'sha256': hashlib.sha256(buf).hexdigest()}
(out / 'cube.json').write_text(json.dumps(meta, separators=(',', ':')))
print(meta['n_slices'], len(buf), err, top)
# quick check: plume visible?
for y in (1994, 2010):
    m = Q[y].reshape(ni, nx, -1).max(axis=2); print(y, m.mean(), (m > 200).mean())
