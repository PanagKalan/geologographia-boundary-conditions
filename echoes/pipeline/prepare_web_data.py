"""Pack the MATLAB export for the web page.

Input  (written by be_extract_traces.m, in ../data or the folder given):
  traces_1994.i16, traces_2010.i16, traces.json, maps.json
  and the nine plume-boundary files of the Sleipner 2019 Benchmark Model.
Output (docs/data/):
  binaries.json  base64 of the two trace files (unchanged int16) and of the RMS
                 maps 1994, 2010 and difference (uint16), so any static host serves them
  echoes.json    geometry, sampling, provenance, outlines
No value is changed except the outline coordinates, rounded to 0.1 m.
"""
import json, shutil, sys, hashlib, base64
from pathlib import Path
import numpy as np

src = Path(sys.argv[1]); bnd = Path(sys.argv[2]); out = Path(sys.argv[3]); out.mkdir(parents=True, exist_ok=True)
DEPTHS = {"L1": 1033.7, "L2": 968.3, "L3": 932.9, "L4": 906.8, "L5": 885.2, "L6": 879.5, "L7": 855.7, "L8": 829.9, "L9": 802.1}

def affine(d, ni, nx):
    x = np.array(d["x"]).reshape(ni, nx); y = np.array(d["y"]).reshape(ni, nx)
    I, J = np.meshgrid(np.arange(ni), np.arange(nx), indexing="ij")
    A = np.c_[np.ones(I.size), I.ravel(), J.ravel()]
    cx = np.linalg.lstsq(A, x.ravel(), rcond=None)[0]; cy = np.linalg.lstsq(A, y.ravel(), rcond=None)[0]
    err = float(max(np.abs(A @ cx - x.ravel()).max(), np.abs(A @ cy - y.ravel()).max()))
    return {"x": [round(v, 3) for v in cx], "y": [round(v, 3) for v in cy], "max_fit_error_m": round(err, 2),
            "rule": "x = x[0] + x[1]*i + x[2]*j ; y = y[0] + y[1]*i + y[2]*j ; i inline index, j crossline index"}

def zpoly(f):
    L = Path(f).read_text().splitlines(); at = [i for i, l in enumerate(L) if l.strip().startswith("@")]
    rings, cur, seg = [], [], None
    for l in L[at[1] + 1:]:
        p = l.split()
        if len(p) < 3: continue
        x, y = float(p[0]), float(p[1]); s = p[3] if len(p) > 3 else "0"
        if x > 1e29:
            if cur: rings.append(cur); cur = []
            continue
        if seg is not None and s != seg and cur: rings.append(cur); cur = []
        seg = s; cur.append([round(x, 1), round(y, 1)])
    if cur: rings.append(cur)
    return rings

t = json.loads((src / "traces.json").read_text()); m = json.loads((src / "maps.json").read_text())
for y in (1994, 2010): shutil.copy(src / f"traces_{y}.i16", out / f"traces_{y}.i16")
grids = [np.array(m[k], dtype=np.float64) for k in ("rms_1994", "rms_2010", "rms_difference")]
assert all(g.min() >= 0 and g.max() < 65535 for g in grids)
np.concatenate([g.astype("<u2") for g in grids]).tofile(out / "maps.u16")
sha = lambda p: hashlib.sha256(Path(p).read_bytes()).hexdigest()
meta = {
  "schema": "gg.boundary-echoes.v1",
  "traces": {k: t[k] for k in ("source", "files", "crs", "dt_s", "ns", "t0_s", "n_traces", "spacing_m", "n_inline", "n_crossline", "int16_scale", "amplitude_unit", "processing_applied", "shallow_control_rms_0p3_0p7s")}
            | {"order": "trace index = i * n_crossline + j", "affine": affine(t, t["n_inline"], t["n_crossline"]),
               "sha256": {str(y): sha(out / f"traces_{y}.i16") for y in (1994, 2010)}},
  "maps": {"window_s": m["window_s"], "spacing_m": m["spacing_m"], "n_inline": m["n_inline"], "n_crossline": m["n_crossline"],
           "layers": ["rms_1994", "rms_2010", "rms_difference"], "encoding": "uint16 little-endian, layer after layer, index = i * n_crossline + j, same int16 scale as the traces",
           "affine": affine(m, m["n_inline"], m["n_crossline"]), "sha256": sha(out / "maps.u16")},
  "outlines": {"source": "Equinor (2020). Sleipner 2019 Benchmark Model, plume boundary polygons L1-L9 (2010). CO2DataShare. doi:10.11582/2020.00004",
               "kind": "interpreted", "year": 2010,
               "mean_depth_source": "representative mean depths in metres below sea level, from the reference-geometry study used in Boundary Conditions",
               "layers": [{"id": k, "mean_depth_m_bsl": DEPTHS[k], "rings": zpoly(bnd / k)} for k in DEPTHS]},
  "injection_point": {"x": 438535.156, "y": 6471229.5, "source": "Layer 9 study grid (study/layer9 in Boundary Conditions)"},
  "licence": "Sleipner CO2 Reference Dataset Licence, https://co2datashare.org/sleipner-2019-benchmark-model/static/license.pdf",
  "attribution": "The Sleipner Group. No endorsement by the Sleipner Group is claimed."
}
(out / "echoes.json").write_text(json.dumps(meta, separators=(",", ":")))
enc = lambda p: base64.b64encode(Path(p).read_bytes()).decode()
(out / "binaries.json").write_text(json.dumps({"t1994": enc(out / "traces_1994.i16"), "t2010": enc(out / "traces_2010.i16"), "maps": enc(out / "maps.u16")}))
for f in ("traces_1994.i16", "traces_2010.i16", "maps.u16"): (out / f).unlink()
print("ok", {p.name: p.stat().st_size for p in out.iterdir()})
