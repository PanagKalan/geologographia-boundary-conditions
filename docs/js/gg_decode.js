/* GEOLOGOGRAPHIA · Atlas | GRAPHIA | decoder for the data bundle (zlib+base64 -> Uint8Array).
 * Works in browsers with DecompressionStream (Chrome 80+, Firefox 113+, Safari 16.4+) and in Node 18+.
 * Grid: 720 rows x 1440 columns, 0.25 deg, row 0 = 90..89.75 N, column 0 = 180..179.75 W. */
(function (root) {
  "use strict";
  var NX = 1440, NY = 720;
  function b64ToBytes(s) {
    if (typeof atob === "function") { var bin = atob(s), n = bin.length, out = new Uint8Array(n); for (var i = 0; i < n; i++) out[i] = bin.charCodeAt(i); return out; }
    return new Uint8Array(Buffer.from(s, "base64"));
  }
  async function inflate(packed) {
    var ds = new DecompressionStream("deflate");
    var stream = new Blob([b64ToBytes(packed.data)]).stream().pipeThrough(ds);
    var buf = new Uint8Array(await new Response(stream).arrayBuffer());
    if (buf.length !== packed.bytes) throw new Error("decoded length " + buf.length + " != " + packed.bytes);
    return buf;
  }
  /* bits -> Uint8Array(NX*NY) of 0/1 */
  async function bits(packed) {
    var b = await inflate(packed), out = new Uint8Array(NX * NY), ones = 0;
    for (var i = 0; i < out.length; i++) { var v = (b[i >> 3] >> (7 - (i & 7))) & 1; out[i] = v; ones += v; }
    if (packed.ones !== undefined && ones !== packed.ones) throw new Error("signal count " + ones + " != " + packed.ones);
    return out;
  }
  async function u8(packed) { return inflate(packed); }
  /* readout for a display-value code: a range or a class, never a false exact value */
  function readout(value, code) {
    if (code === 0) return { text: "no data" };
    var t = value.transform;
    if (t === "log") {
      if (code === 1) return { text: "0", lo: 0, hi: 0 };
      var r = Math.pow(value.vmax / value.vmin, 1 / 254), k = code - 2, lo = value.vmin * Math.pow(r, k), hi = k >= 253 ? value.vmax : value.vmin * Math.pow(r, k + 1);
      if (value.integer) { var a = Math.ceil(lo - 1e-9), b = k >= 253 ? Math.floor(value.vmax) : Math.ceil(hi - 1e-9) - 1; if (b < a) b = a; return { lo: a, hi: b, text: a === b ? fmt(a) : fmt(a) + "-" + fmt(b) }; }
      return { lo: lo, hi: hi, text: fmt(lo) + "-" + fmt(hi) };
    }
    if (t === "linear") { var step = (value.hi - value.lo) / 254, c = value.lo + (code - 1) * step; return { lo: c - step / 2, hi: c + step / 2, text: "about " + fmt(c) }; }
    if (t === "ordinal") { var lv = value.levels[code - 1]; return lv === undefined ? { text: "no data" } : { text: String(lv), level: lv }; }
    if (t === "class") { var cl = value.classes[code - 1]; return cl ? { text: cl.name, code: cl.code } : { text: "no data" }; }
    return { text: String(code) };
  }
  function fmt(x) { if (x === 0) return "0"; var a = Math.abs(x); if (a >= 1e9) return (x / 1e9).toPrecision(3) + " billion"; if (a >= 1e6) return (x / 1e6).toPrecision(3) + " million"; if (a >= 1000) return Math.round(x).toLocaleString("en-GB"); if (Number.isInteger(x)) return String(x); return x.toPrecision(3); }
  function cellOf(lon, lat) { return { row: Math.min(NY - 1, Math.max(0, Math.floor((90 - lat) / 0.25))), col: Math.min(NX - 1, Math.max(0, Math.floor((lon + 180) / 0.25))) }; }
  root.GGDecode = { NX: NX, NY: NY, bits: bits, u8: u8, readout: readout, cellOf: cellOf, fmt: fmt };
})(typeof self !== "undefined" ? self : globalThis);
