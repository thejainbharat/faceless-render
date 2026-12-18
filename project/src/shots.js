// WHERE DOES THE SPACE STATION GO WHEN IT DIES? : paper cut-out animation (Fold & Find Out). The ISS, its deorbit vehicle, the drift down, the breakup and a steered splashdown in the South Pacific, all cut paper.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';

const SERIF = 'Caladea';
const D = (a) => a * Math.PI / 180;

// ── paper texture (built once) ─────────────────────────────────────────────
let PAT = null;
function paperPattern() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${rnd(i) > 0.5 ? '255,255,255' : '60,40,20'},${0.08 + rnd(i + 1) * 0.12})`; g.fillRect(rnd(i + 2) * 256, rnd(i + 3) * 256, 1 + rnd(i + 4) * 2, 1 + rnd(i + 5) * 2); }
  g.strokeStyle = 'rgba(255,255,255,0.10)'; g.lineWidth = 1; for (let i = 0; i < 70; i++) { const x0 = rnd(i + 9) * 256, y0 = rnd(i + 19) * 256; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + 10 + rnd(i) * 30, y0 + (rnd(i + 7) - 0.5) * 8); g.stroke(); }
  return ctx.createPattern(c, 'repeat');
}
/** a cut paper piece: soft shadow, fill, paper grain, light cut edge. p = Path2D in the current transform */
function piece(p, fill, sh = 1, edge = true) {
  if (!PAT) PAT = paperPattern();
  ctx.save(); if (sh) { ctx.shadowColor = 'rgba(55,35,15,0.38)'; ctx.shadowBlur = 16 * sh; ctx.shadowOffsetX = 5 * sh; ctx.shadowOffsetY = 9 * sh; } ctx.fillStyle = fill; ctx.fill(p); ctx.restore();
  ctx.save(); ctx.clip(p); const m = ctx.getTransform(), k = 1 / (Math.hypot(m.a, m.b) || 1); PAT.setTransform(new DOMMatrix([k, 0, 0, k, 0, 0])); ctx.fillStyle = PAT; ctx.globalAlpha = 0.9; ctx.fill(p); PAT.setTransform(new DOMMatrix()); ctx.restore();
  if (edge) { ctx.save(); ctx.strokeStyle = 'rgba(255,250,240,0.45)'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke(p); ctx.restore(); }
}
const RR = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
const CIR = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, TAU); return p; };
const ELL = (x, y, rx, ry, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, TAU); return p; };
const POLY = (pts) => { const p = new Path2D(); pts.forEach(([a, b], i) => (i ? p.lineTo(a, b) : p.moveTo(a, b))); p.closePath(); return p; };
function pin(x, y, r = 9) { ctx.fillStyle = '#B8902F'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.fillStyle = '#E9C96A'; ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.4, 0, TAU); ctx.fill(); }
function label(text, x, y, sc = 1, rot = -0.04, size = 52, fill = '#FBF6E8', col = '#3A2A1E') {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.font = `700 ${size}px ${SERIF}`;
  const w = ctx.measureText(text).width + 60, p = new Path2D(); p.moveTo(-w / 2, -size * 0.8); for (let i = 0; i <= 10; i++) p.lineTo(-w / 2 + w * i / 10, -size * 0.8 + (rnd(i + text.length) - 0.5) * 8); p.lineTo(w / 2, size * 0.8); for (let i = 10; i >= 0; i--) p.lineTo(-w / 2 + w * i / 10, size * 0.8 + (rnd(i + 30) - 0.5) * 8); p.closePath();
  piece(p, fill, 0.7); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); pin(0, -size * 0.8 + 6, 7); ctx.restore();
}
function redX(x, y, s) { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(0.1); piece(POLY([[-50, -36], [-36, -50], [0, -14], [36, -50], [50, -36], [14, 0], [50, 36], [36, 50], [0, 14], [-36, 50], [-50, 36], [-14, 0]]), '#C8322B', 0.8); ctx.restore(); }
function burst(x, y, s, col = '#F2C14E', rot = 0) { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); const p = new Path2D(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = i % 2 ? 60 : 120; i ? p.lineTo(Math.cos(a) * r, Math.sin(a) * r) : p.moveTo(Math.cos(a) * r, Math.sin(a) * r); } p.closePath(); piece(p, col, 0.8); ctx.restore(); }

// ═══════════════ small shared helpers ═══════════════
const R2 = (i) => { const v = Math.sin(i * 91.7 + 17.3) * 43758.5453; return v - Math.floor(v); };
function stroke(pts, col, w, close = false) { ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); if (close) ctx.closePath(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
function curve(x0, y0, cx, cy, x1, y1, col, w) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke(); }
function mixCol(a, b, t) { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b), k = clamp(t); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; }
/** point at fraction u (0..1) of the way along a polyline */
function along(pts, u) { const ls = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); ls.push(l); tot += l; } let left = clamp(u) * tot; for (let i = 0; i < ls.length; i++) { if (left <= ls[i]) { const k = left / (ls[i] || 1); return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; } left -= ls[i]; } return pts[pts.length - 1]; }
const view = (cx, cy, z) => { ctx.translate(540, 820); ctx.scale(z, z); ctx.translate(-cx, -cy); };
function plain(col) { ctx.fillStyle = col; ctx.fillRect(-600, -600, W + 1200, H + 1200); if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = PAT; ctx.fillRect(-600, -600, W + 1200, H + 1200); ctx.restore(); }
const DESK = '#E8DAC0';
function studio() { ctx.fillStyle = DESK; ctx.fillRect(-600, -600, W + 1200, H + 1200); if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = PAT; ctx.fillRect(-600, -600, W + 1200, H + 1200); ctx.restore(); const g = ctx.createRadialGradient(540, 820, 300, 540, 900, 1300); g.addColorStop(0, 'rgba(90,60,30,0)'); g.addColorStop(1, 'rgba(90,60,30,0.35)'); ctx.fillStyle = g; ctx.fillRect(-600, -600, W + 1200, H + 1200); }
function leader(x0, y0, x1, y1, k = 1) { if (k <= 0) return; ctx.save(); ctx.globalAlpha = clamp(k); stroke([[x0, y0], [x1, y1]], '#3A2A1E', 5); ctx.fillStyle = '#3A2A1E'; ctx.beginPath(); ctx.arc(x1, y1, 9, 0, TAU); ctx.fill(); ctx.restore(); }
function arrowP(x, y, rot, s, col = '#C8322B') { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); piece(POLY([[-80, -18], [6, -18], [6, -44], [78, 0], [6, 44], [6, 18], [-80, 18]]), col, 0.7); ctx.restore(); }

// ═══════════════ ASTRONAUT NAILS KIT ═══════════════
// Spacewalk suit, pressurised glove, bare hand with fingernails and blood vessels, fingertip cut in half (side view).
const SKIN = '#EDBB93', SKIN_D = '#D99E76';
const SUIT = '#EEECE6', SUIT_D = '#D2CEC3', SUIT_S = 'rgba(120,112,98,0.55)', METAL = '#9AA3AB', METAL_D = '#6F7982', GOLD = '#D9A53A', RTV = '#8F9AA3', RED = '#C8322B';

// ── space: stars, paper Earth along the bottom ──
function blob(cx, cy, rx, ry, seed, n = 20) { const p = new Path2D(); for (let i = 0; i <= n; i++) { const a = i / n * TAU, k = 0.78 + 0.3 * R2(seed + (i % n)); const px = cx + Math.cos(a) * rx * k, py = cy + Math.sin(a) * ry * k; i ? p.lineTo(px, py) : p.moveTo(px, py); } p.closePath(); return p; }
function star4(x, y, r, t) { const k = 0.8 + 0.2 * Math.sin(t * 2); const p = new Path2D(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, q = i % 2 ? r * 0.3 : r * k; const px = x + Math.cos(a) * q, py = y + Math.sin(a) * q; i ? p.lineTo(px, py) : p.moveTo(px, py); } p.closePath(); piece(p, '#FBF3D0', 0.3, false); }
function earth(top, t) {
  const R = 1900, cx = 540, cy = top + R;
  ctx.save(); ctx.fillStyle = '#9FDCF5'; ctx.globalAlpha = 0.2; ctx.beginPath(); ctx.arc(cx, cy, R + 36, 0, TAU); ctx.fill(); ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.arc(cx, cy, R + 14, 0, TAU); ctx.fill(); ctx.restore();
  const p = CIR(cx, cy, R); piece(p, '#2C6CA6', 0, false);
  ctx.save(); ctx.clip(p); const dx = t * 5;
  [[160, 170, 260, 110, 3, '#6FA35C'], [700, 230, 330, 130, 9, '#6FA35C'], [840, 140, 150, 60, 14, '#C9B078'], [380, 350, 200, 80, 21, '#C9B078'], [1080, 350, 220, 100, 27, '#6FA35C']].forEach(([x, y, rx, ry, sd, c]) => piece(blob(x - dx, top + y, rx, ry, sd), c, 0.25, false));
  ctx.globalAlpha = 0.85; [[250, 110, 190, 30], [640, 90, 240, 28], [900, 280, 210, 34], [120, 320, 170, 28], [520, 270, 150, 24], [760, 420, 260, 38]].forEach(([x, y, rx, ry], i) => piece(ELL(x - dx * 1.6 + Math.sin(i) * 20, top + y, rx, ry, -0.08 + i * 0.03), '#F4F6F8', 0.2, false));
  ctx.restore();
}
/** o = { earth: y of the top of the Earth (leave out for deep space only) } */
function spaceBG(t, o = {}) {
  const g = ctx.createLinearGradient(0, -300, 0, H); g.addColorStop(0, '#070B1C'); g.addColorStop(1, '#18244A'); ctx.fillStyle = g; ctx.fillRect(-600, -600, W + 1200, H + 1200);
  if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = PAT; ctx.fillRect(-600, -600, W + 1200, H + 1200); ctx.restore();
  ctx.save(); ctx.fillStyle = '#FBF6E8'; for (let i = 0; i < 110; i++) { ctx.globalAlpha = 0.45 + 0.4 * Math.sin(t * 1.5 + i); ctx.beginPath(); ctx.arc(R2(i) * 1400 - 160, R2(i + 200) * 2100 - 100, 1.5 + R2(i + 400) * 3, 0, TAU); ctx.fill(); } ctx.restore();
  if (!o.plain) for (let i = 0; i < 6; i++) star4(R2(i + 50) * 1000 + 40, R2(i + 60) * 1100 + 60, 14 + R2(i + 70) * 12, t + i);
  if (o.earth != null) earth(o.earth, t);
}

// ═══════════════ ISS KIT ═══════════════
const WHITE = '#EFEDE6', WHITE_D = '#CFCBC0', GREY = '#8E979F', GREY_D = '#5E666D', PANEL = '#2A4A8C', GOLDC = '#D9A53A', RED = '#C8322B', FIRE = '#F08A2C', FIRE_L = '#FFD25A';
const dashed = (a, b) => ctx.setLineDash([a, b]);

/** one solar array: two blue blankets on a mast (origin = centre, h tall) */
function panelArr(h = 380) {
  piece(RR(-7, -h / 2 - 12, 14, h + 24, 4), '#A4ADB5', 0.4);
  for (const sx of [-1, 1]) {
    const x0 = sx < 0 ? -48 : 6;
    piece(RR(x0, -h / 2, 42, h, 4), PANEL, 0.7);
    ctx.save(); ctx.beginPath(); ctx.rect(x0, -h / 2, 42, h); ctx.clip();
    ctx.strokeStyle = 'rgba(222,196,126,0.8)'; ctx.lineWidth = 2;
    for (let y = -h / 2 + 24; y < h / 2; y += 24) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + 42, y); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(x0 + 21, -h / 2); ctx.lineTo(x0 + 21, h / 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.beginPath(); ctx.moveTo(x0, -h / 2); ctx.lineTo(x0 + 18, -h / 2); ctx.lineTo(x0 + 42, h / 2); ctx.lineTo(x0 + 24, h / 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = GOLDC; ctx.lineWidth = 3; ctx.strokeRect(x0, -h / 2, 42, h);
  }
}
function trussPart() {
  piece(RR(-462, -13, 924, 26, 6), '#B4BAC0', 0.5);
  ctx.strokeStyle = 'rgba(90,100,110,0.8)'; ctx.lineWidth = 3; ctx.beginPath();
  for (let x = -450; x < 450; x += 36) { ctx.moveTo(x, -10); ctx.lineTo(x + 18, 10); ctx.lineTo(x + 36, -10); } ctx.stroke();
  for (const x of [-300, -100, 100, 300]) piece(CIR(x, 0, 17), '#D8DCE0', 0.4);
}
function radiator() {
  piece(RR(-34, -64, 68, 128, 4), '#F2F0EA', 0.5);
  ctx.strokeStyle = 'rgba(150,150,150,0.7)'; ctx.lineWidth = 2; for (let y = -48; y < 64; y += 16) { ctx.beginPath(); ctx.moveTo(-34, y); ctx.lineTo(34, y); ctx.stroke(); }
}
function clusterPart() {                               // pressurised modules; origin = middle of the long tube
  piece(RR(-110, -22, 220, 52, 22), '#E6E3D8', 0.7);
  piece(RR(-32, -210, 64, 380, 26), WHITE, 0.8);
  piece(RR(-32, -90, 64, 18, 0), WHITE_D, 0, false); piece(RR(-32, 60, 64, 18, 0), WHITE_D, 0, false);
  piece(CIR(0, 6, 44), '#F4F2EB', 0.6); piece(CIR(0, 6, 22), WHITE_D, 0, false);
  piece(RR(-22, 96, 44, 66, 6), GOLDC, 0.4);
  piece(RR(-90, -2, 28, 16, 4), GREY, 0.3, false); piece(RR(62, -2, 28, 16, 4), GREY, 0.3, false);
  piece(RR(-24, -240, 48, 32, 6), GREY, 0.5); piece(CIR(0, -242, 17), GREY_D, 0, false);
}
const ISS_PARTS = [
  { id: 'truss', c: [0, 0], draw: trussPart, big: 1 },
  ...[-400, -190, 190, 400].flatMap((x, i) => [{ id: 'au' + i, c: [x, -208], draw: () => panelArr(380) }, { id: 'ad' + i, c: [x, 208], draw: () => panelArr(380) }]),
  { id: 'rl', c: [-300, -78], draw: radiator }, { id: 'rr', c: [300, -78], draw: radiator },
  { id: 'cluster', c: [0, -170], draw: clusterPart, big: 1 },
];
const ISS_PORT = [0, -170 - 242 - 17];                  // docking port (ISS-local), the front
/** the station, front view. o.part(i, part) may return { dx, dy, rot, a } to move pieces (breakup) */
function iss(x, y, s, rot = 0, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * (o.sx ?? 1), s);
  ISS_PARTS.forEach((p, i) => {
    const m = o.part ? o.part(i, p) : null; if (m && m.a <= 0) return;
    ctx.save(); if (m && m.a < 1) ctx.globalAlpha = m.a;
    ctx.translate(p.c[0] + (m ? m.dx : 0), p.c[1] + (m ? m.dy : 0)); if (m) ctx.rotate(m.rot);
    p.draw(); ctx.restore();
  });
  ctx.restore();
}
/** the US Deorbit Vehicle: nose (docking ring) at the bottom, engines at the top. o.burn = flame 0..1 */
function dv(x, y, s, rot = 0, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  if (o.burn > 0) {
    const f = o.burn * (0.85 + 0.15 * Math.sin((o.t || 0) * 40)), len = 300 * f;
    for (const bx of [-48, -16, 16, 48]) { const p = POLY([[bx - 14, -178], [bx + 14, -178], [bx + 5, -178 - len * 0.55], [bx, -178 - len], [bx - 5, -178 - len * 0.55]]); piece(p, FIRE, 0, false); }
    piece(POLY([[-26, -178], [26, -178], [0, -178 - len * 0.6]]), FIRE_L, 0, false);
  }
  for (const bx of [-48, -16, 16, 48]) piece(POLY([[bx - 12, -178], [bx + 12, -178], [bx + 18, -150], [bx - 18, -150]]), GREY_D, 0.3, false);
  piece(RR(-72, -150, 144, 62, 10), '#B9BEC4', 0.8);
  piece(RR(-64, -92, 128, 168, 16), '#E8E6E0', 0.9);
  piece(RR(-64, -20, 128, 26, 0), '#E0762E', 0, false);
  piece(RR(-64, 38, 128, 8, 0), WHITE_D, 0, false);
  piece(POLY([[-64, 76], [64, 76], [34, 128], [-34, 128]]), '#F3F1EA', 0.7);
  piece(RR(-34, 126, 68, 22, 5), GREY, 0.5); piece(RR(-22, 144, 44, 8, 3), GREY_D, 0, false);
  for (const sx of [-1, 1]) piece(RR(sx * 64 - (sx > 0 ? 0 : 14), -60, 14, 48, 3), GREY, 0.3, false);
  ctx.restore();
}
/** a plain paper launch rocket (nose up). ghost = dashed outline only. */
function rocket(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const body = new Path2D(); body.moveTo(-48, 270); body.lineTo(-48, -110); body.quadraticCurveTo(-48, -270, 0, -340); body.quadraticCurveTo(48, -270, 48, -110); body.lineTo(48, 270); body.closePath();
  if (o.flame > 0) { const len = 260 * o.flame * (0.85 + 0.15 * Math.sin((o.t || 0) * 38)); piece(POLY([[-34, 270], [34, 270], [14, 270 + len * 0.6], [0, 270 + len], [-14, 270 + len * 0.6]]), FIRE, 0, false); piece(POLY([[-18, 270], [18, 270], [0, 270 + len * 0.55]]), FIRE_L, 0, false); }
  if (o.ghost) {
    ctx.fillStyle = 'rgba(251,246,232,0.07)'; ctx.fill(body);
    for (const sx of [-1, 1]) { const f = POLY([[sx * 48, 150], [sx * 112, 290], [sx * 48, 250]]); ctx.fillStyle = 'rgba(251,246,232,0.07)'; ctx.fill(f); ctx.strokeStyle = 'rgba(251,246,232,0.85)'; ctx.lineWidth = 6; dashed(18, 14); ctx.stroke(f); }
    ctx.strokeStyle = 'rgba(251,246,232,0.85)'; ctx.lineWidth = 6; dashed(18, 14); ctx.stroke(body); dashed(1, 0); ctx.setLineDash([]);
  } else {
    for (const sx of [-1, 1]) piece(POLY([[sx * 48, 150], [sx * 112, 290], [sx * 48, 250]]), '#C9CDD1', 0.5);
    piece(body, '#F1EFE8', 1); piece(RR(-48, -60, 96, 20, 0), '#2A2E36', 0, false); piece(RR(-48, 170, 96, 16, 0), '#2A2E36', 0, false);
    piece(CIR(0, -150, 22), '#4A6A8C', 0.2, false);
  }
  ctx.restore();
}
/** a drifting field of thin-air specks moving left across a band (drag) */
function airSpecks(t, y0, y1, k = 1) {
  ctx.save(); ctx.fillStyle = '#CFE8F6';
  for (let i = 0; i < 46; i++) { const x = ((R2(i) * 1500 - t * (120 + R2(i + 3) * 160)) % 1500 + 1500) % 1500 - 200, y = y0 + R2(i + 9) * (y1 - y0); ctx.globalAlpha = (0.3 + 0.4 * R2(i + 5)) * k; ctx.beginPath(); ctx.arc(x, y, 2.5 + R2(i + 7) * 3.5, 0, TAU); ctx.fill(); ctx.globalAlpha = 0.18 * k; ctx.fillRect(x, y - 1.5, 40 + R2(i + 2) * 50, 3); }
  ctx.restore();
}
const issAt = (t, a = 0.1) => ({ rot: 0.07 * Math.sin(t * 0.5) + a * 0, sx: 0.93 + 0.07 * Math.cos(t * 0.6) });
function checkTick(x, y, k) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); stroke([[-20, 0], [-6, 16], [24, -18]], '#3E9A52', 11); ctx.restore(); }
function pinMark(x, y, s, t, k = 1) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y + Math.sin(t * 3 + x) * 6); ctx.scale(s * k, s * k);
  piece(POLY([[0, 0], [-30, -58], [30, -58]]), RED, 0.6); piece(CIR(0, -78, 38), RED, 0.6);
  ctx.fillStyle = '#FBF6E8'; ctx.font = `900 54px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 0, -76); ctx.restore();
}
function ripple(x, y, t0, t, r = 140, n = 3) { for (let i = 0; i < n; i++) { const u = ((t - t0) * 0.7 + i / n) % 1; if (t < t0) return; ctx.save(); ctx.globalAlpha = (1 - u) * 0.9; ctx.strokeStyle = '#FBF6E8'; ctx.lineWidth = 8 * (1 - u) + 2; ctx.beginPath(); ctx.ellipse(x, y, r * u + 10, (r * u + 10) * 0.4, 0, 0, TAU); ctx.stroke(); ctx.restore(); } }
function target(x, y, k, t) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k * (1 + 0.04 * Math.sin(t * 5)), k * (1 + 0.04 * Math.sin(t * 5)) * 0.55); for (const [r, c] of [[110, RED], [78, '#FBF6E8'], [46, RED], [16, '#FBF6E8']]) piece(CIR(0, 0, r), c, r > 100 ? 0.6 : 0, false); ctx.restore(); }

/** the map of the South Pacific as paper: sea, Australia and New Zealand on the left, South America on the right, Antarctica below */
function pacific(t, o = {}) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2C7AA8'); g.addColorStop(1, '#1B5680'); ctx.fillStyle = g; ctx.fillRect(-600, -600, W + 1200, H + 1200);
  if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.4; ctx.fillStyle = PAT; ctx.fillRect(-600, -600, W + 1200, H + 1200); ctx.restore();
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 4; for (let r = 0; r < 14; r++) for (let c = 0; c < 4; c++) { const x = c * 330 + (r % 2) * 160 - ((t * 14) % 330) + 40, y = 160 + r * 130; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 30, y - 18, x + 60, y); ctx.quadraticCurveTo(x + 90, y + 18, x + 120, y); ctx.stroke(); } ctx.restore();
  const land = '#CDB57C', land2 = '#B79F66';
  piece(POLY([[-200, 90], [140, 130], [300, 260], [380, 420], [330, 560], [180, 640], [60, 600], [-200, 700]]), land, 0.9);
  piece(POLY([[-60, 200], [120, 240], [200, 360], [120, 470], [-60, 430]]), land2, 0, false);
  piece(POLY([[420, 880], [470, 800], [520, 860], [480, 960], [430, 1000]]), land, 0.6); piece(POLY([[540, 1010], [600, 960], [620, 1040], [570, 1100]]), land, 0.6);
  piece(POLY([[1240, 160], [1000, 220], [900, 360], [960, 520], [880, 700], [940, 900], [900, 1100], [960, 1300], [1020, 1500], [1240, 1500]]), land, 0.9);
  piece(POLY([[1240, 300], [1040, 330], [1000, 480], [1060, 700], [1000, 960], [1240, 960]]), '#8CA365', 0, false);
  piece(POLY([[-200, 1560], [200, 1500], [500, 1560], [800, 1500], [1240, 1540], [1240, 2200], [-200, 2200]]), '#F1F4F6', 0.9);
  if (o.names) {
    label('AUSTRALIA', 160, 720, clamp(o.names), -0.03, 36); label('SOUTH AMERICA', 860, 1240, clamp(o.names * 1.5 - 0.3), 0.03, 36);
  }
}

// ═══════════════ shot helpers ═══════════════
/** the station with the deorbit vehicle docked on its front port (drawn in station coordinates so they move together) */
function issDV(x, y, s, rot, o = {}) {
  iss(x, y, s, rot, o);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * (o.sx ?? 1), s);
  const ds = o.dvs ?? 0.62; dv(ISS_PORT[0] + (o.gx || 0), ISS_PORT[1] - 148 * ds - 6 - (o.gap || 0), ds, 0, { burn: o.burn, t: o.t });
  ctx.restore();
}
function leader2(x0, y0, x1, y1, k = 1, col = '#FBF6E8') { if (k <= 0) return; ctx.save(); ctx.globalAlpha = clamp(k); stroke([[x0, y0], [x0 + (x1 - x0) * clamp(k), y0 + (y1 - y0) * clamp(k)]], col, 5); ctx.restore(); }
function calendar(x, y, n, k, flip = 0) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k * (1 - 0.35 * flip));
  piece(RR(-250, -170, 500, 340, 22), '#F8F2E2', 1.1); piece(RR(-250, -170, 500, 82, 22), '#C8322B', 0.2, false); piece(RR(-250, -120, 500, 32, 0), '#C8322B', 0, false);
  for (const px of [-140, 140]) { piece(RR(px - 8, -196, 16, 56, 8), '#5E666D', 0.5); }
  ctx.fillStyle = '#FBF6E8'; ctx.font = `700 48px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('DAYS LATER', 0, -128);
  ctx.fillStyle = '#3A2A1E'; ctx.font = `900 170px Inter`; ctx.fillText(String(n), 0, 30);
  ctx.restore();
}
function contractDoc(x, y, n, k, rot = -0.03) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  piece(RR(-380, -310, 760, 620, 14), '#F6EEDB', 1.2);
  ctx.fillStyle = '#3A2A1E'; ctx.font = `700 60px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('CONTRACT', 0, -235);
  for (let i = 0; i < 3; i++) piece(RR(-300, -170 + i * 36, 600 - (i === 2 ? 220 : 0), 12, 6), '#CFC4A8', 0, false);
  if (n != null) {
    ctx.fillStyle = '#A8322D'; ctx.font = `700 54px ${SERIF}`; ctx.fillText('UP TO', -170, -10);
    ctx.fillStyle = '#3A2A1E'; ctx.font = `700 100px ${SERIF}`; ctx.fillText(`$${n} MILLION`, 0, 100);
  }
  piece(CIR(250, 230, 52), '#C8952F', 0.6); ctx.strokeStyle = '#8A6A28'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(250, 230, 36, 0, TAU); ctx.stroke();
  ctx.restore();
}
function ribbonGold(text, x, y, k, rot = -0.03) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  piece(POLY([[-210, -56], [210, -56], [236, 0], [210, 56], [-210, 56], [-184, 0]]), '#C8952F', 0.9);
  ctx.fillStyle = '#3A2A1E'; ctx.font = `700 92px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 6); ctx.restore();
}
function debrisBit(kind, x, y, s, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  if (kind === 0) panelArr(380); else if (kind === 1) { ctx.translate(0, 170); clusterPart(); } else trussPart();
  ctx.restore();
}
function fireTrail(x, y, len, w, k = 1) {
  if (k <= 0) return; const g = ctx.createLinearGradient(x, y, x, y - len); g.addColorStop(0, `rgba(255,210,90,${0.9 * k})`); g.addColorStop(0.4, `rgba(240,138,44,${0.7 * k})`); g.addColorStop(1, 'rgba(200,60,30,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w * 0.2, y - len); ctx.lineTo(x - w * 0.2, y - len); ctx.fill();
}
const fallBG = (t, k) => {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0B1030'); g.addColorStop(0.55, '#2A1E48'); g.addColorStop(1, '#8A3A24'); ctx.fillStyle = g; ctx.fillRect(-600, -600, W + 1200, H + 1200);
  if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = PAT; ctx.fillRect(-600, -600, W + 1200, H + 1200); ctx.restore();
  const r = ctx.createRadialGradient(540, 1700, 100, 540, 1700, 1100); r.addColorStop(0, `rgba(255,170,70,${0.55 * k})`); r.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = r; ctx.fillRect(-600, 400, W + 1200, 2200);
  ctx.save(); ctx.strokeStyle = 'rgba(255,230,190,0.35)'; ctx.lineWidth = 3; for (let i = 0; i < 26; i++) { const x = R2(i) * 1200 - 60, sp = 900 + R2(i + 4) * 900, y = ((t * sp + R2(i + 8) * 2400) % 2600) - 300; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 120 - R2(i + 2) * 160); ctx.stroke(); } ctx.restore();
};

// ═══════════════ WHERE DOES THE SPACE STATION GO WHEN IT DIES? : shots ═══════════════
export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (w, i) => Wd(w, i) - cut(i);
  const tag = (lt, a, d = 0.3) => (lt > a ? eob(seg(lt, a, a + d)) : 0);

  // 1 · how do you throw away a space station that is still overhead (frame 0: ISS full screen, vehicle already sliding in)
  { const st = cut(0), th = at('throw', 0), fl = at('flying', 0), nw = at('now', 0);
    add({ id: 'S01', at: st, cam: [540, 900], zoom: 0.05, note: 'paper ISS full screen, slowly turning over a paper Earth, a small paper spacecraft already sliding in to its front port; hook text THE ISS HAS AN END DATE', draw(lt, d, t) {
      spaceBG(t, { earth: 1490 + Math.sin(t) * 6 });
      const a = issAt(t), k = eio(seg(lt, 0, Math.max(3, nw))), hk = lt < 2.3 ? 1 : 1 - seg(lt, 2.3, 2.6);
      issDV(540, 1010, 0.92, a.rot, { sx: a.sx, gap: (1 - k) * 330, dvs: 0.58, t });
      label('THE ISS HAS AN END DATE', 540, 180, hk, -0.03, 50, '#FBF6E8', '#C8322B');
      label('STILL FLYING OVERHEAD', 540, 180, tag(lt, fl), 0.03, 50);
      label('THROW IT AWAY?', 540, 1470, tag(lt, th), -0.03, 56, '#FBF6E8', '#C8322B');
    } });
    cue(st + 0.05, 'slide', { dur: 1.4, gain: 0.3 }); cue(st + th, 'pop', { gain: 0.5 }); cue(st + fl, 'pop', { gain: 0.45 }); }

  // 2 · NASA picked SpaceX to build a spacecraft, contract worth up to 843 million dollars
  { const st = cut(1), pk = at('picked', 1), sx = at('spacex', 1), sc = at('spacecraft', 1), co = at('contract', 1), ei = at('eight', 1), mi = at('million', 1);
    add({ id: 'S02', at: st, cam: [540, 900], zoom: 0.05, note: 'the deorbit vehicle big in space, tags NASA PICKED and SPACEX, then a paper contract slides up and the amount counts up to UP TO $843 MILLION with a gold seal', draw(lt, d, t) {
      spaceBG(t);
      dv(540, 610, 1.02, 0.08 * Math.sin(t * 0.8) + 0.05, { t });
      label('NASA PICKED', 290, 240, tag(lt, pk), -0.04, 52); label('SPACEX', 800, 310, tag(lt, sx), 0.04, 56, '#FBF6E8', '#C8322B');
      const k = eo(seg(lt, co - 0.5, co + 0.3)), n = Math.round(843 * eo(seg(lt, ei - 0.1, mi + 0.15)));
      contractDoc(540, lerp(2200, 1140, k), lt > ei - 0.2 ? n : null, 1);
      if (lt > mi + 0.15) burst(900, 900, 0.5 * eob(seg(lt, mi + 0.15, mi + 0.5)), '#F2C14E', t * 0.5);
    } });
    cue(st, 'whoosh', { gain: 0.35 }); cue(st + pk, 'pop', { gain: 0.45 }); cue(st + sx, 'pop', { gain: 0.5 }); cue(st + co - 0.3, 'slide', { dur: 0.7, gain: 0.4 }); cue(st + ei, 'tock', { gain: 0.4 }); cue(st + mi + 0.15, 'thud', { gain: 0.5 }); }

  // 3 · that price is only the vehicle, the launch is a separate deal that comes later
  { const st = cut(2), pr = at('price', 2), ve = at('vehicle', 2), la = at('launch', 2), se = at('separate', 2), lt2 = at('later', 2);
    add({ id: 'S03', at: st, cam: [540, 900], zoom: 0.05, note: 'split: the vehicle on the left with a $843M price tag and VEHICLE ONLY bracket; on the right a dashed ghost rocket with LAUNCH, SEPARATE DEAL and LATER', draw(lt, d, t) {
      spaceBG(t); ctx.save(); ctx.strokeStyle = 'rgba(251,246,232,0.35)'; ctx.lineWidth = 5; dashed(22, 18); ctx.beginPath(); ctx.moveTo(540, 300); ctx.lineTo(540, 1420); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      dv(285, 800 + Math.sin(t * 1.2) * 12, 0.88, 0.1, { t });
      rocket(805, 830 + Math.sin(t * 1.2 + 1) * 12, 0.82, { ghost: 1 });
      label('UP TO $843M', 285, 380, tag(lt, pr), -0.04, 52, '#FBF6E8', '#C8322B');
      const kb = eio(seg(lt, ve - 0.1, ve + 0.4)); if (kb > 0) { ctx.save(); ctx.globalAlpha = kb; stroke([[110, 1090], [110, 1130], [460, 1130], [460, 1090]], '#FBF6E8', 7); ctx.restore(); }
      label('VEHICLE ONLY', 285, 1240, tag(lt, ve), -0.03, 46);
      label('LAUNCH', 805, 380, tag(lt, la), 0.04, 56); label('SEPARATE DEAL', 805, 1240, tag(lt, se), -0.03, 44, '#FBF6E8', '#C8322B'); label('COMES LATER', 805, 1360, tag(lt, lt2), 0.03, 44);
      if (lt > la) { ctx.save(); ctx.globalAlpha = tag(lt, la); ctx.fillStyle = '#FBF6E8'; ctx.font = '900 150px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 805, 830); ctx.restore(); }
    } });
    cue(st, 'whoosh', { gain: 0.35 }); cue(st + pr, 'pop', { gain: 0.5 }); cue(st + ve + 0.1, 'tock', { gain: 0.4 }); cue(st + la, 'whoosh', { gain: 0.3 }); cue(st + se, 'pop', { gain: 0.45 }); cue(st + lt2, 'tock', { gain: 0.4 }); }

  // 4 · it goes up about a year and a half before the end, then it docks with the station
  { const st = cut(3), gu = at('goes', 3), ye = at('year', 3), en = at('end', 3), dk = at('docks', 3), sn = at('station', 3);
    add({ id: 'S04', at: st, cam: [540, 900], zoom: 0.04, note: 'a launch from the paper Earth with a timeline bar LAUNCH to THE END (ABOUT 1.5 YEARS), then the vehicle slides down onto the station front port and locks on', draw(lt, d, t) {
      if (lt < dk - 0.3) {
        spaceBG(t, { earth: 1400 });
        issDV(540, 820, 0.5, issAt(t).rot, { sx: issAt(t).sx, noDV: true });
        const u = eio(seg(lt, gu - 0.2, dk - 0.5)); rocket(lerp(220, 380, u), lerp(1700, 1020, u), 0.4, { flame: 1, t });
        piece(RR(120, 392, 840, 20, 10), '#CFC4A8', 0.5); const p = eio(seg(lt, ye - 0.1, en + 0.3)); piece(RR(120, 392, 840 * p, 20, 10), '#C8952F', 0, false);
        piece(CIR(120, 402, 26), '#C8322B', 0.7); piece(CIR(960, 402, 26), p > 0.99 ? '#C8322B' : '#8A8F96', 0.7);
        label('LAUNCH', 150, 480, tag(lt, gu), -0.03, 40); label('THE END', 930, 480, tag(lt, en), 0.03, 40, '#FBF6E8', '#C8322B'); label('ABOUT 1.5 YEARS', 540, 290, tag(lt, ye), -0.02, 56);
      } else {
        spaceBG(t, { earth: 1750 });
        const a = issAt(t), g = 1 - eio(seg(lt, dk - 0.2, dk + 0.9));
        issDV(540, 1100, 0.95, a.rot * 0.5, { sx: 1, gap: g * 700, dvs: 0.8, t });
        const k = seg(lt, dk + 0.9, dk + 1.6); if (k > 0 && k < 1) { ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#FBF6E8'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(540, 693, 40 + k * 140, 0, TAU); ctx.stroke(); ctx.restore(); }
        label('DOCKS', 540, 290, tag(lt, dk), -0.03, 70, '#FBF6E8', '#C8322B');
        label('THE STATION', 830, 470, tag(lt, sn), 0.04, 48); leader2(830, 505, 610, 830, eio(seg(lt, sn, sn + 0.4)));
      }
    } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(st + gu, 'zip', { gain: 0.4 }); cue(st + ye, 'pop', { gain: 0.45 }); cue(st + en, 'pop', { gain: 0.45 }); cue(st + dk - 0.3, 'whoosh', { gain: 0.35 }); cue(st + dk + 0.9, 'thud', { gain: 0.55 }); cue(st + sn, 'pop', { gain: 0.4 }); }

  // 5 · once it checks out NASA lets the station start drifting down
  { const st = cut(4), ch = at('checks', 4), le = at('lets', 4), dr = at('drifting', 4), dn = at('down', 4);
    add({ id: 'S05', at: st, cam: [540, 900], zoom: 0.04, note: 'station with the vehicle docked, a paper checklist ticks off three boxes, then the station slowly sinks toward the Earth with red down arrows at the side', draw(lt, d, t) {
      const u = eio(seg(lt, dr - 0.2, d)), a = issAt(t);
      spaceBG(t, { earth: lerp(1580, 1390, u) });
      issDV(540, lerp(870, 1010, u), 0.8, a.rot * 0.6, { sx: a.sx, dvs: 0.7, t });
      const k = eob(seg(lt, ch - 0.2, ch + 0.2));
      if (k > 0) { ctx.save(); ctx.translate(850, 470); ctx.scale(k, k); piece(RR(-190, -120, 380, 250, 18), '#F6EEDB', 1);
        for (let i = 0; i < 3; i++) { piece(RR(-150, -80 + i * 70, 56, 56, 8), '#E3D9BE', 0, false); piece(RR(-70, -60 + i * 70, 190, 14, 6), '#CFC4A8', 0, false); checkTick(-122, -52 + i * 70, eob(seg(lt, ch + 0.2 + i * 0.3, ch + 0.45 + i * 0.3))); }
        ctx.restore(); }
      label('CHECKS OUT', 850, 250, tag(lt, ch), 0.03, 48, '#FBF6E8', '#3E9A52'); label('NASA LETS IT GO', 300, 230, tag(lt, le), -0.03, 44);
      label('DRIFTING DOWN', 540, 1480, tag(lt, dr), -0.03, 58, '#FBF6E8', '#C8322B');
      if (lt > dr - 0.2) for (let i = 0; i < 2; i++) { const p = ((t * 0.7 + i / 2) % 1); ctx.save(); ctx.globalAlpha = Math.sin(p * Math.PI) * tag(lt, dr - 0.1); arrowP(80, 520 + p * 700, Math.PI / 2, 0.8); ctx.restore(); }
    } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(st + ch, 'tock', { gain: 0.4 }); cue(st + ch + 0.5, 'tock', { gain: 0.4 }); cue(st + ch + 1.0, 'pop', { gain: 0.5 }); cue(st + le, 'pop', { gain: 0.4 }); cue(st + dr, 'slide', { dur: 1.2, gain: 0.35 }); }

  // 6 · drifts because it is so low, thin air pulls it closer; an uncontrolled fall leaves very large pieces over a large area
  { const st = cut(5), lo = at('low', 5), th = at('thin', 5), cl = at('closer', 5), un = at('uncontrolled', 5), pi = at('pieces', 5), ar = at('area', 5);
    add({ id: 'S06', at: st, cam: [540, 900], zoom: 0.04, note: 'A: station low over the thin glowing air, specks of air streaming past, red arrow pulling it down. B: a big map with huge pieces of the station raining over a very wide red dashed area', draw(lt, d, t) {
      if (lt < un - 0.3) {
        const u = seg(lt, 0, un);
        spaceBG(t, { earth: lerp(1180, 1260, u) });
        airSpecks(t, 620, 1180, tag(lt, th - 0.2));
        issDV(540, lerp(680, 770, u), 0.55, issAt(t).rot * 0.5, { sx: issAt(t).sx, dvs: 0.7, t });
        if (lt > lo - 0.1) { const k = tag(lt, lo - 0.1); ctx.save(); ctx.globalAlpha = k; stroke([[950, 900], [950, lerp(1180, 1260, u) - 10]], '#FBF6E8', 6); stroke([[930, 920], [950, 890], [970, 920]], '#FBF6E8', 6); stroke([[930, 1160], [950, 1190], [970, 1160]], '#FBF6E8', 6); ctx.restore(); }
        label('SO LOW', 770, 1060, tag(lt, lo), 0.03, 48); label('THIN AIR', 270, 560, tag(lt, th), -0.04, 50);
        if (lt > cl - 0.3) { const k = tag(lt, cl - 0.3); ctx.save(); ctx.globalAlpha = k; arrowP(540, 1010 + 20 * Math.sin(t * 6), Math.PI / 2, 1.1); ctx.restore(); }
        label('PULLS IT CLOSER', 540, 1500, tag(lt, cl), -0.03, 58, '#FBF6E8', '#C8322B');
      } else {
        const lt0 = lt - (un - 0.3);
        pacific(t);
        const oa = eio(seg(lt, ar - 0.6, ar + 0.2)); if (oa > 0) { ctx.save(); ctx.globalAlpha = oa; ctx.fillStyle = 'rgba(200,50,43,0.22)'; ctx.beginPath(); ctx.ellipse(540, 860, 470, 600, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#FBF6E8'; ctx.lineWidth = 10; dashed(26, 20); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }
        for (let i = 0; i < 12; i++) {
          const ang = R2(i + 40) * TAU, rad = Math.sqrt(R2(i + 50)) * 0.85, tx = 540 + Math.cos(ang) * 400 * rad, ty = 860 + Math.sin(ang) * 520 * rad, t0 = (un - 0.3) + i * 0.17, f = seg(lt, t0, t0 + 0.55);
          if (f <= 0) continue; const px = lerp(tx + 300, tx, eo(f)), py = lerp(ty - 1100, ty, eo(f));
          if (f < 1) fireTrail(px, py, 320, 20, 1); debrisBit(i % 3, px, py, 0.3, f < 1 ? 0.5 : (R2(i) - 0.5) * 1.5);
          if (f >= 1) ripple(tx, ty, t0 + 0.55, t, 80, 1);
        }
        label('UNCONTROLLED FALL', 540, 230, tag(lt, un), -0.03, 56, '#FBF6E8', '#C8322B'); label('VERY LARGE PIECES', 300, 1500, tag(lt, pi), 0.03, 46); label('LARGE AREA', 800, 1400, tag(lt, ar), -0.03, 52);
      }
    } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(st + th, 'pop', { gain: 0.4 }); cue(st + cl, 'slide', { dur: 0.8, gain: 0.35 }); cue(st + un - 0.3, 'whoosh', { gain: 0.35 }); cue(st + un + 0.3, 'thud', { gain: 0.35 }); cue(st + pi, 'thud', { gain: 0.4 }); cue(st + ar, 'pop', { gain: 0.45 }); }

  // 7 · about four days later the vehicle does the final reentry burn
  { const st = cut(6), ab = at('about', 6), fo = at('four', 6), da = at('days', 6), fi = at('final', 6), bu = at('burn', 6);
    add({ id: 'S07', at: st, cam: [540, 900], zoom: 0.04, note: 'a paper calendar page flips 1, 2, 3, 4 (DAYS LATER) above the station; then the vehicle fires its four engines and FINAL REENTRY BURN appears', draw(lt, d, t) {
      spaceBG(t, { earth: 1720 });
      const n = clamp(Math.floor(1 + (lt - fo) / 0.28), 1, 4), fl = lt > fo ? Math.max(0, 1 - ((lt - fo) % 0.28) / 0.1) * (n < 4 || lt - fo < 0.9 ? 1 : 0) : 0;
      const b = eio(seg(lt, bu - 0.15, bu + 0.4)), sink = eio(seg(lt, bu, d));
      issDV(540, 1090 + sink * 80, 0.5, issAt(t).rot * 0.4 + sink * 0.12, { sx: 1, dvs: 0.9, burn: b, t });
      calendar(540, 400, n, tag(lt, ab - 0.1), fl * 0.6);
      label('FINAL REENTRY BURN', 540, 1480, tag(lt, fi), -0.03, 58, '#FBF6E8', '#C8322B');
    } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(st + ab, 'pop', { gain: 0.4 }); for (let i = 0; i < 3; i++) cue(st + fo + 0.28 * (i + 1) - 0.0, 'tock', { gain: 0.35 }); cue(st + fi, 'pop', { gain: 0.45 }); cue(st + bu, 'sizzle', { dur: 1.5, gain: 0.4 }); }

  // 8 · the station breaks up on the way down, some bigger pieces survive
  { const st = cut(7), br = at('breaks', 7), wy = at('way', 7), bg = at('bigger', 7), sv = at('survive', 7);
    const V = ISS_PARTS.map((p, i) => ({ vx: (R2(i + 60) - 0.5) * 900 + p.c[0] * 0.6, vy: (R2(i + 70) - 0.2) * 500 + p.c[1] * 0.3, vr: (R2(i + 80) - 0.5) * 3 }));
    add({ id: 'S08', at: st, cam: [540, 900], zoom: 0.04, note: 'orange glow and speed lines; the station falls and flies apart piece by piece with fiery trails; the small arrays burn away, the big truss and modules keep going', draw(lt, d, t) {
      const u = seg(lt, br - 0.1, d), k = tag(lt, br - 0.3);
      fallBG(t, 0.4 + 0.6 * seg(lt, br - 0.3, d));
      const fall = 520 + 560 * eio(seg(lt, 0, d)), a = issAt(t);
      iss(540, fall * 0.95, 0.62, 0, { sx: 1, part: (i, p) => {
        const e = u * u * 1.4 + u * 0.3, burnOut = p.big ? 0 : seg(lt, bg - 0.2, sv + 0.5);
        return { dx: V[i].vx * e * 0.8, dy: V[i].vy * e * 0.8, rot: V[i].vr * e, a: 1 - burnOut };
      } });
      if (u > 0) { ISS_PARTS.forEach((p, i) => { const e = u * u * 1.4 + u * 0.3, burnOut = p.big ? 0 : seg(lt, bg - 0.2, sv + 0.5); const wx = 540 + (p.c[0] + V[i].vx * e * 0.8) * 0.62, wy2 = fall * 0.95 + (p.c[1] + V[i].vy * e * 0.8) * 0.62; fireTrail(wx, wy2 - 20, p.big ? 330 : 220, p.big ? 34 : 22, (1 - burnOut) * clamp(u * 3)); }); }
      label('BREAKS UP', 540, 230, tag(lt, br), -0.03, 70, '#FBF6E8', '#C8322B'); label('BIGGER PIECES', 290, 1460, tag(lt, bg), 0.03, 48); label('SURVIVE', 790, 1350, tag(lt, sv), -0.04, 62, '#FBF6E8', '#3E9A52');
    } });
    cue(st, 'whoosh', { gain: 0.35 }); cue(st + br, 'slam', { gain: 0.4 }); cue(st + br + 0.15, 'sizzle', { dur: 2.0, gain: 0.35 }); cue(st + bg, 'pop', { gain: 0.45 }); cue(st + sv, 'thud', { gain: 0.5 }); }

  // 9 · a targeted deorbit into a remote ocean area, the South Pacific has unpopulated splashdown zones
  { const st = cut(8), ta = at('targeted', 8), rm = at('remote', 8), so = at('south', 8), un = at('unpopulated', 8);
    const A = [60, -80], B = [420, 140], C = [660, 930];                       // the steered path (quadratic)
    const bez = (u) => [(1 - u) * (1 - u) * A[0] + 2 * (1 - u) * u * B[0] + u * u * C[0], (1 - u) * (1 - u) * A[1] + 2 * (1 - u) * u * B[1] + u * u * C[1]];
    add({ id: 'S09', at: st, cam: [540, 900], zoom: 0.05, note: 'a paper map of the South Pacific (Australia left, South America right, Antarctica below): a dotted red path arcs from the top down to a red target ring in the empty middle of the sea, ripples spread there', draw(lt, d, t) {
      pacific(t, { names: eio(seg(lt, so - 0.2, so + 0.6)) });
      const p = eio(seg(lt, ta - 0.1, rm + 0.6));
      ctx.save(); ctx.strokeStyle = '#FBF6E8'; ctx.lineWidth = 10; dashed(26, 18); ctx.lineCap = 'butt'; ctx.beginPath(); for (let i = 0; i <= 40; i++) { const q = bez(p * i / 40); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      if (p > 0 && p < 1) { const q = bez(p); fireTrail(q[0] - 14, q[1] + 20, 200, 20, 1); piece(CIR(q[0], q[1], 26), FIRE, 0.4, false); piece(CIR(q[0], q[1], 12), FIRE_L, 0, false); }
      target(C[0], C[1], eob(seg(lt, rm - 0.2, rm + 0.3)), t); if (lt > un - 0.1) ripple(C[0], C[1] + 6, un - 0.1, t, 190, 3);
      label('TARGETED DEORBIT', 540, 230, tag(lt, ta), -0.03, 60, '#FBF6E8', '#C8322B'); label('REMOTE OCEAN AREA', 640, 1100, tag(lt, rm), 0.03, 48); label('SOUTH PACIFIC', 330, 1350, tag(lt, so), -0.04, 56); label('UNPOPULATED', 300, 1000, tag(lt, un), -0.03, 46, '#FBF6E8', '#2E6A8A');
    } });
    cue(st, 'whoosh', { gain: 0.35 }); cue(st + ta, 'zip', { gain: 0.45 }); cue(st + rm + 0.3, 'plop', { gain: 0.55 }); cue(st + so, 'pop', { gain: 0.4 }); cue(st + un, 'bubbles', { dur: 1.4, gain: 0.3 }); }

  // 10 · planned around 2030, where in all that empty ocean should it land?
  { const st = cut(9), pl = at('planned', 9), ar = at('around', 9), wh = at('where', 9), em = at('empty', 9), ld = at('land', 9);
    const PINS = [[400, 720], [720, 560], [660, 1020], [330, 1130], [800, 1300]];
    add({ id: 'S10', at: st, cam: [540, 900], zoom: 0.05, note: 'the Pacific map again with a gold 2030 ribbon; red question-mark pins pop up one after another over the empty sea while a tiny paper station drifts across the top, looping back to the first shot', draw(lt, d, t) {
      pacific(t, { names: 1 });
      ribbonGold('2030', 540, 240, eob(seg(lt, ar - 0.3, ar + 0.1)));
      PINS.forEach(([x, y], i) => pinMark(x, y, 1, t, eob(seg(lt, wh + i * 0.25, wh + 0.3 + i * 0.25))));
      label('ALL THAT EMPTY OCEAN', 540, 1480, tag(lt, em), -0.03, 52);
      const f = seg(lt, 0, d); iss(lerp(-150, 1250, f), 420 + 30 * Math.sin(t * 2), 0.22, 0.05 * Math.sin(t), { sx: 1 });
      if (lt > pl - 0.2) label('PLANNED', 540, 380, tag(lt, pl - 0.2), 0.03, 50);
    } });
    cue(st, 'whoosh', { gain: 0.35 }); cue(st + ar, 'sparkle', { dur: 0.8, gain: 0.35 }); for (let i = 0; i < 3; i++) cue(st + wh + i * 0.5, 'pop', { gain: 0.4 }); cue(st + em, 'bubbles', { dur: 1.4, gain: 0.25 }); cue(st + ld, 'plop', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
