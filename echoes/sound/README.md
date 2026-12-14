# Sleipner echoes as impulse responses

Each WAV file is one recorded full-stack trace of the Sleipner 4D seismic data (2010 time-lapse processing), resampled from 500 Hz to 48 kHz with a polyphase filter. Time is unchanged: one second in the file is one second of two-way travel time, from the sea surface down and back. Files are mono, 32-bit float, 1.4 s.

- `…_1994.wav`: the baseline, recorded two years before injection began.
- `…_2010.wav`: the monitor survey of 2010.
- `…_change.wav`: 2010 minus 1994.

The points lie on a south–north line at easting 438,535 m (ED50 / UTM 31N), from northing 6,469,000 to 6,474,200 m every 400 m, through the injection point of the Layer 9 study. `line.json` lists them with the shared gain. No file is normalised on its own, so loudness can be compared across files: where the line crosses the plume (northing 6,470,600 to 6,472,200 m), the 2010 echo between 0.8 and 1.1 s is 6.7 to 13.2 dB louder than in 1994; elsewhere on the line the two years differ by less than 3 dB.

The first strong arrival, near 0.1 s, is the sea floor. The band 0.8–1.1 s holds the Utsira Sand, where the CO₂ is. Most of the energy lies below 50 Hz.

Use them in any convolution tool, for example:

```supercollider
// SuperCollider: send a pulse into the 2010 ground near the injection point
(
s.waitForBoot {
    var ir = Buffer.read(s, "sleipner_438535E_6471000N_2010.wav");
    s.sync;
    ~fft = 2048;
    ~spec = Buffer.alloc(s, PartConv.calcBufSize(~fft, ir), 1);
    s.sync;
    ~spec.preparePartConv(ir, ~fft);
    s.sync;
    { PartConv.ar(Impulse.ar(0.5) * 0.5, ~fft, ~spec.bufnum) ! 2 }.play;   // or SoundIn.ar(0)
};
)
```

To export other points: `python ../pipeline/export_irs.py ../docs/data out --at <easting> <northing>`.

Licence: Sleipner CO₂ Reference Dataset Licence, attribution to The Sleipner Group (see `../NOTICE.md`).
