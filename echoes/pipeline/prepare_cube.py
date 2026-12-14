"""Pack the reflection volume (be_extract_cube.m) for the flashes.

Reflection strength is the envelope (magnitude of the analytic signal, Hilbert
transform) of each recorded full-stack trace, kept every 4 ms, from 0.760 s.
One 8-bit scale for both years (the 99.9th percentile of 2010), so 1994 stays
as dark as it was. Also writes, per year, the mean strength over the window,
used while a held sound keeps every layer sounding at once.

    python prepare_cube.py <export folder> docs/data
"""
import json, sys, base64, hashlib
from pathlib import Path
import numpy as np
from scipy.signal import hilbert

src, out = Path(sys.argv[1]), Path(sys.argv[2])
m = json.loads((src / "cube.json").read_text()); ni, nx, ns = m["n_inline"], m["n_crossline"], m["ns"]
env = {y: np.abs(hilbert(np.fromfile(src / f"cube_{y}.i16", "<i2").reshape(ni, nx, ns).astype(np.float64), axis=2))[:, :, ::2] for y in (1994, 2010)}
scale = float(np.percentile(env[2010], 99.9)); nt = env[2010].shape[2]
q = lambda a: np.clip(np.round(a / scale * 255), 0, 255).astype(np.uint8)
vol = {y: q(env[y]).transpose(2, 1, 0).copy() for y in env}            # [t][j][i], i fastest
mean = {y: q(env[y].mean(axis=2) * 2.2).T.copy() for y in env}           # [j][i]; x2.2 lifts the mean into the display range
x = np.array(m["x"]).reshape(ni, nx); y = np.array(m["y"]).reshape(ni, nx)
I, J = np.meshgrid(np.arange(ni), np.arange(nx), indexing="ij"); A = np.c_[np.ones(I.size), I.ravel(), J.ravel()]
cx = np.linalg.lstsq(A, x.ravel(), rcond=None)[0]; cy = np.linalg.lstsq(A, y.ravel(), rcond=None)[0]
b = {f"v{k}": base64.b64encode(vol[k].tobytes()).decode() for k in vol} | {f"m{k}": base64.b64encode(mean[k].tobytes()).decode() for k in mean}
(out / "cube.json").write_text(json.dumps({
    "schema": "gg.boundary-echoes.cube.v1", "source": "Sleipner 4D Seismic Dataset, 2010 time-lapse processing (94p10ful, 10p10ful); Equinor 2020, doi:10.11582/2020.00005",
    "quantity": "reflection strength: envelope of the full-stack trace, 8-bit, one scale for both years",
    "n_inline": ni, "n_crossline": nx, "nt": nt, "t0_s": m["t0_s"], "dt_s": 0.004, "spacing_m": 50,
    "affine": {"x": [round(v, 3) for v in cx], "y": [round(v, 3) for v in cy]},
    "layout": "volume bytes [t][j][i] with i (inline) fastest; mean bytes [j][i]",
    "mean_gain": 2.2, "envelope_scale_int16": scale, "data": b}, separators=(",", ":")))
print("cube.json", (out / "cube.json").stat().st_size, "bytes", nt, "slices")
