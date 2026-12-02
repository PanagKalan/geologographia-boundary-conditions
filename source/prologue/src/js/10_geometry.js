/* World geometry. The plate is drawn in a fixed world of 1440 × 840 units that may
   extend sideways on wide screens. The ring is a complete circle whose centre lies
   off-plate to the left; only an arc is ever visible. */
const G = {
  H: 840, cx: -180, cy: 420, rin: 640, rout: 800, rmid: 720,
  plate: { x: 700, y: 60, w: 700, h: 690 },
  geoRight: 300
};
G.plate.cx = G.plate.x + G.plate.w / 2; G.plate.cy = G.plate.y + G.plate.h / 2;

function sampleAngle(i) { return i * SECTOR + S.angle; }
function polar(a, r) { return { x: G.cx + r * Math.cos(a), y: G.cy + r * Math.sin(a) }; }
function samplePos(i, r) { return polar(sampleAngle(i), r == null ? G.rmid : r); }
function headIndex(angle) {
  const a = angle == null ? S.angle : angle;
  let u = ((-a) % TAU + TAU) % TAU; return Math.round(u / SECTOR) % N;
}
function angleForIndex(i) { // nearest rotation that puts sample i on the reading head
  const target = -i * SECTOR; return S.angle + wrapPI(target - S.angle);
}

/* viewport: world x range shown on screen; height always fits the world height */
function zoneCenter(z) {
  const vW = S.vW;
  if (vW >= 1900) return 720;
  if (z === 'geo') return 140;
  if (z === 'logos') return 520;
  if (z === 'graphia') return 1052;
  return vW >= 1000 ? 1432 - vW / 2 : 540; // 'all'
}
function computeViewTarget() {
  const c = zoneCenter(S.zone);
  S.vXTarget = c - S.vW / 2;
}
const w2s = (x, y) => ({ x: (x - S.vX) * S.scale, y: y * S.scale });
const s2w = (x, y) => ({ x: x / S.scale + S.vX, y: y / S.scale });
function visibleAngles() { // angular window of the ring that can appear on screen
  return 52 * DEG;
}
