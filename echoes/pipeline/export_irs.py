"""Export Sleipner echoes as impulse responses (WAV) for sound software.

Each file is one recorded full-stack trace of the Sleipner 4D seismic data,
2010 time-lapse processing (1994 baseline, 2010 monitor), or their difference,
resampled from 500 Hz to 48 kHz with a polyphase filter. Time is not changed:
1 s in the file is 1 s of two-way travel time. All files share one gain, so
their loudness can be compared; none is normalised on its own.

    python export_irs.py docs/data sound/impulse-responses            # the survey line
    python export_irs.py docs/data out --at 438535 6471230             # one point (UTM 31N, ED50)

Use in SuperCollider (Convolution2 / PartConv), Pure Data (e.g. a convolution
external), Max (buffer~ + a convolution object) or any convolution reverb.
"""
import json, sys, argparse
from pathlib import Path
import numpy as np
from scipy.signal import resample_poly
from scipy.io import wavfile

ap = argparse.ArgumentParser(); ap.add_argument("data"); ap.add_argument("out"); ap.add_argument("--at", nargs=2, type=float)
a = ap.parse_args(); d = Path(a.data); o = Path(a.out); o.mkdir(parents=True, exist_ok=True)
meta = json.loads((d / "echoes.json").read_text())["traces"]
ns, ni, nx = meta["ns"], meta["n_inline"], meta["n_crossline"]; A = meta["affine"]
T = {y: np.fromfile(d / f"traces_{y}.i16", "<i2").reshape(ni * nx, ns).astype(np.float64) for y in (1994, 2010)}
T["change"] = T[2010] - T[1994]
def index(x, y):
    M = np.array([[A["x"][1], A["x"][2]], [A["y"][1], A["y"][2]]]); i, j = np.linalg.solve(M, [x - A["x"][0], y - A["y"][0]])
    i, j = int(round(i)), int(round(j)); assert 0 <= i < ni and 0 <= j < nx, "outside the survey"; return i * nx + j
pts = [tuple(a.at)] if a.at else [(438535.0, y) for y in range(6469000, 6474600, 400)]
GAIN = 0.9 / np.abs(np.r_[T[1994], T[2010], T["change"]]).max()     # one gain for every file
for x, y in pts:
    k = index(x, y)
    for key in (1994, 2010, "change"):
        s = resample_poly(T[key][k], 96, 1) * GAIN                    # 500 Hz -> 48 kHz
        wavfile.write(o / f"sleipner_{int(x)}E_{int(y)}N_{key}.wav", 48000, s.astype(np.float32))
(o / "line.json").write_text(json.dumps({"points_utm31n_ed50": pts, "gain": GAIN, "sample_rate": 48000,
    "source": meta["source"], "processing": meta["files"]}, indent=1))
print(len(pts) * 3, "files in", o)
