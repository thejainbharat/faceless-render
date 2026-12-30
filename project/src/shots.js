// WHAT HAPPENS IF YOU HOLD IN A SNEEZE? : paper cut-out animation.
// Everything is a cut paper piece (paper texture, light edge, soft drop shadow). A jointed paper puppet (brass pins at
// the shoulder and elbow) drives a paper car; a paper "cutaway" window shows the windpipe inside his neck.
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
  ctx.save(); ctx.clip(p); ctx.fillStyle = PAT; ctx.globalAlpha = 0.9; ctx.fill(p); ctx.restore();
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

// ── the spacewalker (EMU style suit, front view). Origin = chest. About 1000 px tall at s = 1 ──
function miniGlove(w, sp = 0.5) {
  piece(RR(-w * 0.56, -10, w * 1.12, 26, 8), METAL, 0.3); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-w * 0.5, -6, w, 6);
  ctx.save(); ctx.translate(-w * 0.44, 30); ctx.rotate(0.8); piece(RR(-11, 0, 22, 48, 11), SUIT, 0.2); piece(RR(-11, 30, 22, 18, [4, 4, 11, 11]), RTV, 0, false); ctx.restore();
  piece(RR(-w * 0.5, 12, w, 64, 20), SUIT, 0.4);
  for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(-w * 0.36 + i * w * 0.24, 62); ctx.rotate((1.5 - i) * 0.24 * sp); const l = [46, 54, 50, 38][i]; piece(RR(-9, 0, 18, l, 9), SUIT, 0.2); piece(RR(-9, l - 18, 18, 18, [3, 3, 9, 9]), RTV, 0, false); ctx.restore(); }
  stroke([[-w * 0.4, 40], [w * 0.4, 40]], SUIT_S, 3);
}
/** jointed suit limb from (x, y): upper part turned a1 (0 = straight down), lower part bent a2 more */
function suitLimb(x, y, a1, l1, a2, l2, w, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a1);
  piece(RR(-w / 2, -w * 0.3, w, l1 + w * 0.5, w / 2), SUIT, 0.5);
  if (o.stripe) { ctx.fillStyle = RED; ctx.fillRect(-w / 2 + 3, l1 * 0.42, w - 6, 18); }
  ctx.translate(0, l1); ctx.rotate(a2);
  piece(RR(-w * 0.46, -w * 0.2, w * 0.92, l2 + w * 0.3, w * 0.42), SUIT, 0.5);
  for (let i = -1; i <= 1; i++) curve(-w * 0.46, i * 10, 0, i * 10 + 6, w * 0.46, i * 10, SUIT_S, 4);
  if (o.end === 'glove') { ctx.translate(0, l2 + 4); miniGlove(w * 0.84, o.spread ?? 0.5); }
  else { piece(RR(-w * 0.56, l2 - 6, w * 1.12, 74, 24), SUIT, 0.5); piece(RR(-w * 0.56, l2 + 50, w * 1.12, 20, 8), '#8C939A', 0, false); for (let i = -1; i <= 1; i++) curve(-w * 0.46, l2 * 0.5 + i * 10, 0, l2 * 0.5 + i * 10 + 6, w * 0.46, l2 * 0.5 + i * 10, SUIT_S, 3); }
  ctx.restore();
}
/** o = { t, rot, aL: [upper, fore], aR: [upper, fore], tether } */
function astronaut(x, y, s, o = {}) {
  const t = o.t || 0, aL = o.aL || [0.45, 0.55], aR = o.aR || [-0.45, -0.55], sw = Math.sin(t * 0.9) * 0.04;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  if (o.tether !== false) { ctx.save(); ctx.strokeStyle = '#C9A24A'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-90, 170); ctx.bezierCurveTo(-320, 330 + Math.sin(t) * 30, -430, 60, -1000, 280); ctx.stroke(); ctx.restore(); }
  // life support backpack
  piece(RR(-170, -252, 340, 452, 46), SUIT_D, 0.9); for (const sd of [-1, 1]) piece(RR(sd * 152 - 13, -200, 26, 130, 10), '#BDB8AB', 0, false);
  // legs
  suitLimb(-62, 185, 0.1 + sw, 175, -0.16, 170, 94, { stripe: true }); suitLimb(62, 185, -0.1 - sw, 175, 0.16, 170, 94, { stripe: true });
  // hard upper torso
  const tp = new Path2D(); tp.moveTo(-130, -170); tp.quadraticCurveTo(-142, -204, -96, -208); tp.lineTo(96, -208); tp.quadraticCurveTo(142, -204, 130, -170); tp.lineTo(120, 190); tp.quadraticCurveTo(0, 232, -120, 190); tp.closePath(); piece(tp, SUIT, 0.8);
  curve(-122, 128, 0, 158, 122, 128, METAL, 12); curve(-124, 60, 0, 84, 124, 60, SUIT_S, 4);
  // chest control box: display, buttons, switches, hoses
  curve(-76, -10, -136, 40, -112, 118, '#8FA8C0', 9); curve(76, -10, 136, 40, 112, 118, '#8FA8C0', 9);
  piece(RR(-80, -72, 160, 124, 14), '#DAD6CA', 0.5); piece(RR(-64, -58, 72, 38, 5), '#22303E', 0, false); ctx.fillStyle = '#7FE0A0'; ctx.fillRect(-57, -46, 42, 5); ctx.fillRect(-57, -35, 26, 5);
  [[28, -42, RED], [54, -42, '#3A7BD5'], [28, -14, '#E9C24A'], [54, -14, '#5A5F66']].forEach(([bx, by, c]) => piece(CIR(bx, by, 9), c, 0, false));
  for (let i = 0; i < 4; i++) piece(RR(-60 + i * 22, 8, 13, 30, 4), '#8C939A', 0, false);
  // patch and name tag
  piece(CIR(-82, -134, 25), '#2F5FA8', 0.2); piece(CIR(-82, -134, 10), '#F2E6C0', 0, false); piece(RR(46, -154, 62, 36, 4), '#F6F2E6', 0.2); ctx.fillStyle = 'rgba(60,70,90,0.5)'; ctx.fillRect(54, -144, 46, 5); ctx.fillRect(54, -132, 30, 5);
  // arms and shoulder bearings
  suitLimb(-132, -150, aL[0], 150, aL[1], 140, 84, { end: 'glove', spread: o.spread });
  suitLimb(132, -150, aR[0], 150, aR[1], 140, 84, { end: 'glove', spread: o.spread });
  for (const sd of [-1, 1]) { piece(CIR(sd * 132, -150, 50), SUIT_D, 0.4); ctx.strokeStyle = METAL; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(sd * 132, -150, 36, 0, TAU); ctx.stroke(); }
  // helmet: neck ring, shell, lights, camera, gold visor with reflections
  piece(ELL(0, -206, 102, 26), METAL, 0.4);
  for (const sd of [-1, 1]) { piece(RR(sd * 124 - 20, -332, 40, 62, 10), '#C4C0B4', 0.3); piece(CIR(sd * 128, -301, 11), '#F7F1C8', 0, false); }
  piece(RR(-36, -440, 72, 34, 8), '#C4C0B4', 0.3); piece(CIR(0, -424, 9), '#2A2F36', 0, false);
  piece(CIR(0, -302, 124), SUIT, 0.9);
  const vp = new Path2D(); vp.moveTo(-98, -322); vp.bezierCurveTo(-98, -400, 98, -400, 98, -322); vp.bezierCurveTo(98, -238, 42, -212, 0, -212); vp.bezierCurveTo(-42, -212, -98, -238, -98, -322); vp.closePath();
  piece(vp, GOLD, 0.3);
  ctx.save(); ctx.clip(vp);
  ctx.fillStyle = 'rgba(70,35,10,0.4)'; ctx.beginPath(); ctx.ellipse(0, -396, 140, 70, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(90,170,220,0.6)'; ctx.beginPath(); ctx.ellipse(0, -160, 160, 74, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(-50, -342, 12, 32, 0.5, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(-24, -366, 6, 12, 0.5, 0, TAU); ctx.fill();
  ctx.restore(); ctx.strokeStyle = '#8A6A1E'; ctx.lineWidth = 5; ctx.stroke(vp);
  ctx.restore();
}

// ── hand layout shared by the bare hand and the big glove. RIGHT hand seen from the back, fingers up. Origin = wrist ──
const FG = [{ x: -99, y: -292, len: 232, w: 60, r: -0.07 }, { x: -33, y: -306, len: 262, w: 62, r: -0.015 }, { x: 33, y: -300, len: 242, w: 60, r: 0.04 }, { x: 97, y: -276, len: 190, w: 54, r: 0.11 }];
const THUMB = { x: -124, y: -120, len: 200, w: 70, r: -0.72 };

// ═══════════════ HUBBLE KIT (paper cut-out) ═══════════════
const SIL = '#D9DDE2', SIL_D = '#A9B0B9', SIL_L = '#F2F4F6', FOIL_D = '#A97E22', PANEL = '#1E3C78', PANEL_L = '#4A78C2', DARKM = '#1B222C', CREAM = '#FBF6E8', INK = '#3A2A1E';
const rad = (a) => a * Math.PI / 180;
const starPath = (x, y, r, rot = -Math.PI / 2) => { const p = new Path2D(); for (let i = 0; i < 10; i++) { const a = rot + i / 10 * TAU, q = i % 2 ? r * 0.44 : r; const px = x + Math.cos(a) * q, py = y + Math.sin(a) * q; i ? p.lineTo(px, py) : p.moveTo(px, py); } p.closePath(); return p; };
function glow(x, y, r, col, a = 0.5) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
/** a paper star. k = 0 sharp .. 1 smeared into a blur */
function starSmear(x, y, r, k, t = 0) {
  k = clamp(k);
  glow(x, y, r * (1.6 + 3.4 * k), 'rgba(255,240,190,A)', 0.25 + 0.5 * k);
  if (k > 0.02) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * 0.6, dx = Math.cos(a) * r * 1.5 * k, dy = Math.sin(a) * r * 1.15 * k; ctx.save(); ctx.globalAlpha = 0.22 + 0.12 * k; ctx.fillStyle = '#FBF3D0'; ctx.fill(starPath(x + dx, y + dy, r * (1 + 0.15 * k), -Math.PI / 2 + a * 0.15)); ctx.restore(); }
  ctx.save(); ctx.globalAlpha = 1 - 0.55 * k; piece(starPath(x, y, r), '#FBF3D0', 0.4 * (1 - k), false); ctx.restore();
  if (k < 0.35) { ctx.save(); ctx.globalAlpha = 1 - k / 0.35; ctx.strokeStyle = 'rgba(255,250,225,0.8)'; ctx.lineWidth = 3; for (const [dx, dy] of [[1, 0], [0, 1]]) { ctx.beginPath(); ctx.moveTo(x - dx * r * 1.9, y - dy * r * 1.9); ctx.lineTo(x + dx * r * 1.9, y + dy * r * 1.9); ctx.stroke(); } ctx.restore(); }
}
/** the red paper arrow, pointing along rot (0 = right) with its tip at (x, y) */
function redArrow(x, y, rot, s, k = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * k, s * k); piece(POLY([[-190, -26], [-40, -26], [-40, -64], [0, 0], [-40, 64], [-40, 26], [-190, 26]]), RED, 0.8); ctx.restore(); }
function dashLine(pts, col, w, dash = [14, 10]) { ctx.save(); ctx.setLineDash(dash); stroke(pts, col, w); ctx.restore(); }
function lensPath(cx, cy, w, h) { const p = new Path2D(); p.moveTo(cx - w / 2, cy); p.bezierCurveTo(cx - w / 4, cy - h, cx + w / 4, cy - h, cx + w / 2, cy); p.bezierCurveTo(cx + w / 4, cy + h, cx - w / 4, cy + h, cx - w / 2, cy); p.closePath(); return p; }
function glassLens(cx, cy, w, h, a = 0.9) { ctx.save(); ctx.globalAlpha = a; piece(lensPath(cx, cy, w, h), '#A8DCEC', 0.6); ctx.restore(); ctx.save(); ctx.clip(lensPath(cx, cy, w, h)); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(cx - w * 0.16, cy - h * 0.3, w * 0.12, h * 0.34, 0.5, 0, TAU); ctx.fill(); ctx.restore(); ctx.strokeStyle = '#5E93A8'; ctx.lineWidth = 3; ctx.stroke(lensPath(cx, cy, w, h)); }

/** HUBBLE, side view, nose to the right. ~680 px long at s = 1, origin = centre of the tube. o = { t, rot, cut: 0..1 window on the mirror end } */
function hubble(x, y, s, o = {}) {
  const t = o.t || 0; ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  // solar wings behind the tube
  for (const dir of [-1, 1]) {
    const P0 = POLY([[60, dir * 82], [215, dir * 98], [215, dir * 440], [60, dir * 418]]);
    piece(P0, PANEL, 0.7);
    ctx.save(); ctx.clip(P0);
    for (let i = 1; i < 6; i++) { const u = i / 6; stroke([[60, dir * lerp(82, 418, u)], [215, dir * lerp(98, 440, u)]], PANEL_L, 3); }
    for (let j = 1; j < 4; j++) { const u = j / 4; stroke([[lerp(60, 215, u), dir * lerp(82, 98, u)], [lerp(60, 215, u), dir * lerp(418, 440, u)]], PANEL_L, 3); }
    ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fill(POLY([[60, dir * 82], [120, dir * 90], [120, dir * 428], [60, dir * 418]])); ctx.restore();
    stroke([[60, dir * 82], [215, dir * 98], [215, dir * 440], [60, dir * 418], [60, dir * 82]], SIL, 7);
    piece(RR(128, dir > 0 ? 70 : -102, 20, 36, 4), SIL_D, 0.3, false);
  }
  // antenna masts
  for (const dir of [-1, 1]) { stroke([[-30, dir * 78], [-30, dir * 190]], SIL_D, 8); piece(ELL(-30, dir * 200, 44, 15, dir * 0.25), SIL_L, 0.5); piece(ELL(-30, dir * 200, 20, 6, dir * 0.25), SIL_D, 0, false); }
  // aft shroud: gold foil, crumpled
  const aft = RR(-345, -108, 205, 216, 22); piece(aft, '#D9A53A', 0.9);
  ctx.save(); ctx.clip(aft); for (let i = 0; i < 9; i++) { stroke([[-345 + i * 26, -108], [-300 + i * 26, 108]], i % 2 ? FOIL_D : '#F0CB6A', 5); } ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(-345, -108, 205, 40); ctx.restore();
  // main tube
  const tube = RR(-150, -82, 392, 164, 10); piece(tube, SIL, 0.9);
  ctx.save(); ctx.clip(tube); ctx.fillStyle = SIL_L; ctx.fillRect(-150, -82, 392, 30); ctx.fillStyle = 'rgba(120,130,145,0.45)'; ctx.fillRect(-150, 40, 392, 42);
  for (const px of [-60, 30, 120, 200]) stroke([[px, -82], [px, 82]], 'rgba(100,110,125,0.5)', 3);
  for (let i = 0; i < 28; i++) for (const yy of [-66, 66]) { ctx.fillStyle = 'rgba(110,120,135,0.55)'; ctx.beginPath(); ctx.arc(-140 + i * 13.5, yy, 2.4, 0, TAU); ctx.fill(); }
  ctx.restore();
  piece(RR(-20, -18, 70, 36, 6), '#F6F2E6', 0.3, false); ctx.fillStyle = '#2F5FA8'; ctx.fillRect(-14, -12, 58, 6); ctx.fillStyle = RED; ctx.fillRect(-14, 0, 40, 6);
  // light shield and the open aperture door
  piece(RR(242, -92, 100, 184, 8), SIL_L, 0.8); ctx.fillStyle = 'rgba(120,130,145,0.35)'; ctx.fillRect(242, 50, 100, 42);
  piece(ELL(342, 0, 16, 90), DARKM, 0.4, false);
  ctx.save(); ctx.translate(250, -92); ctx.rotate(-0.95 + Math.sin(t * 0.8) * 0.02); piece(RR(0, -16, 150, 16, 4), SIL_D, 0.6); ctx.restore();
  // cut-away window on the mirror end: a dark window with the curved mirror inside
  const ck = o.cut ?? 0;
  if (ck > 0) {
    ctx.save(); ctx.translate(-72, 0); ctx.scale(ck, ck);
    piece(RR(-72, -68, 144, 136, 16), DARKM, 0.8);
    ctx.save(); ctx.clip(RR(-72, -68, 144, 136, 16));
    for (let i = 0; i < 4; i++) stroke([[60, -40 + i * 26], [-28, 0]], 'rgba(255,240,170,0.22)', 4);
    const m = new Path2D(); m.moveTo(-6, -60); m.quadraticCurveTo(-58, 0, -6, 60); m.lineTo(8, 60); m.quadraticCurveTo(-42, 0, 8, -60); m.closePath();
    piece(m, '#C9D3DC', 0.5, false); ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.fill(new Path2D('M-30 -28 Q-40 0 -30 28 L-22 28 Q-32 0 -22 -28 Z')); ctx.restore();
    ctx.strokeStyle = SIL_L; ctx.lineWidth = 6; ctx.stroke(RR(-72, -68, 144, 136, 16));
    ctx.restore();
  }
  ctx.restore();
}
/** where the mirror window sits in the world, for arrows: returns [x, y] for a hubble() drawn with the same x, y, s, rot */
const hubWin = (x, y, s, rot = 0, lx = -72, ly = 0) => [x + (Math.cos(rot) * lx - Math.sin(rot) * ly) * s, y + (Math.sin(rot) * lx + Math.cos(rot) * ly) * s];

/** the primary mirror lying flat, seen from a little above: silver disc with a hole and sheen. o = { glow } */
function mirrorDisc(x, y, rx, ry, o = {}) {
  const th = o.th ?? 56;
  ctx.save(); ctx.translate(x, y);
  piece(ELL(0, th + 18, rx * 0.8, ry * 0.5), 'rgba(0,0,0,0.25)', 0, false);
  const side = new Path2D(); side.moveTo(-rx, 0); side.lineTo(-rx, th); side.ellipse(0, th, rx, ry, 0, Math.PI, 0, true); side.lineTo(rx, 0); side.ellipse(0, 0, rx, ry, 0, 0, Math.PI, false); side.closePath();
  piece(side, '#8E98A3', 0.9);
  piece(ELL(0, 0, rx, ry), '#D5DCE3', 0.2);
  ctx.save(); ctx.clip(ELL(0, 0, rx, ry)); const g = ctx.createRadialGradient(-rx * 0.3, -ry * 0.35, rx * 0.05, 0, 0, rx); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.55, 'rgba(210,220,230,0.2)'); g.addColorStop(1, 'rgba(70,85,105,0.5)'); ctx.fillStyle = g; ctx.fillRect(-rx, -ry, rx * 2, ry * 2);
  ctx.strokeStyle = 'rgba(90,105,125,0.25)'; ctx.lineWidth = 2; for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.ellipse(0, 0, rx * i / 5, ry * i / 5, 0, 0, TAU); ctx.stroke(); }
  if (o.glow) { glow(0, 0, rx, 'rgba(255,235,150,A)', o.glow * 0.5); }
  ctx.restore();
  piece(ELL(0, 0, rx * 0.2, ry * 0.2), DARKM, 0, false); ctx.strokeStyle = SIL_L; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, 0, rx * 0.2, ry * 0.2, 0, 0, TAU); ctx.stroke();
  ctx.restore();
}

/** the test tool: a tall steel tube with a window showing two glass lenses. o = { off: px the lower lens sits off, ghost: dashed right place, beam: px of light below, rot } */
function nullCorrector(x, y, s, o = {}) {
  const t = o.t || 0; ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  if (o.beam) { const g = ctx.createLinearGradient(0, 280, 0, 280 + o.beam); g.addColorStop(0, 'rgba(255,238,150,0.75)'); g.addColorStop(1, 'rgba(255,238,150,0.12)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-70, 280); ctx.lineTo(70, 280); ctx.lineTo(o.beamW ?? 330, 280 + o.beam); ctx.lineTo(-(o.beamW ?? 330), 280 + o.beam); ctx.closePath(); ctx.fill(); }
  piece(RR(-115, -280, 230, 560, 30), '#56606E', 0.9);
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(-100, -270, 40, 540);
  for (const yy of [-296, 260]) piece(RR(-138, yy, 276, 40, 14), '#8793A0', 0.6);
  piece(RR(-40, -330, 80, 44, 12), '#8793A0', 0.5); piece(CIR(0, -334, 22), '#F2D36B', 0.2, false); glow(0, -334, 60, 'rgba(255,230,130,A)', 0.5 + 0.15 * Math.sin(t * 4));
  const win = RR(-84, -214, 168, 420, 22); piece(win, DARKM, 0.6);
  ctx.save(); ctx.clip(win);
  stroke([[0, -214], [0, 206]], 'rgba(255,240,170,0.18)', 40);
  const off = o.off || 0;
  glassLens(0, -80, 138, 54);
  if (o.ghost) { ctx.save(); ctx.setLineDash([10, 8]); ctx.strokeStyle = '#7FE0A0'; ctx.lineWidth = 5; ctx.stroke(lensPath(0, 90, 138, 54)); ctx.restore(); }
  glassLens(0, 90 + off, 138, 54);
  ctx.restore(); ctx.strokeStyle = '#B9C3CE'; ctx.lineWidth = 7; ctx.stroke(win);
  ctx.restore();
}
/** a ruler lying flat. pxmm = px per millimetre. o = { n: mm shown, hl: [a, b] mm highlighted red, mark: mm of a red tick } */
function ruler(cx, y, pxmm, o = {}) {
  const n = o.n ?? 6, w = n * pxmm + 80, x0 = cx - (n * pxmm) / 2;
  piece(RR(cx - w / 2, y - 80, w, 170, 12), '#EBCB74', 0.9);
  ctx.save(); ctx.strokeStyle = INK; ctx.fillStyle = INK; ctx.lineCap = 'butt';
  for (let i = 0; i <= n; i++) { const L5 = i % 5 === 0, ln = L5 ? 62 : 38; ctx.lineWidth = L5 ? 5 : 3; ctx.beginPath(); ctx.moveTo(x0 + i * pxmm, y - 80); ctx.lineTo(x0 + i * pxmm, y - 80 + ln); ctx.stroke(); if (L5 || n <= 6) { ctx.font = `700 ${L5 ? 40 : 32}px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(i), x0 + i * pxmm, y - 80 + ln + 30); } }
  ctx.font = `700 34px ${SERIF}`; ctx.textAlign = 'right'; ctx.fillText('mm', x0 + n * pxmm + 70, y + 66); ctx.restore();
  if (o.hl) { const [a, b] = o.hl, k = o.k ?? 1; ctx.save(); ctx.globalAlpha = 0.8; ctx.fillStyle = RED; ctx.fillRect(x0 + a * pxmm, y - 80, (b - a) * pxmm * k, 170); ctx.restore(); }
}
/** a pair of eyeglasses, centred, ~460 px wide at s = 1 */
function glasses(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  stroke([[-210, -10], [-300, -30]], '#2A2F36', 14); stroke([[210, -10], [300, -30]], '#2A2F36', 14);
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 118, 0); piece(CIR(0, 0, 92), 'rgba(190,232,245,0.55)', 0.7, false); ctx.save(); ctx.clip(CIR(0, 0, 92)); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(-30, -34, 14, 38, 0.6, 0, TAU); ctx.fill(); ctx.restore(); ctx.strokeStyle = '#2A2F36'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(0, 0, 92, 0, TAU); ctx.stroke(); ctx.restore(); }
  ctx.strokeStyle = '#2A2F36'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(-26, -8); ctx.quadraticCurveTo(0, -30, 26, -8); ctx.stroke();
  ctx.restore();
}
/** COSTAR: a gold and black box with two small folding mirrors on arms */
function costar(x, y, s, o = {}) {
  const t = o.t || 0; ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 120, -150); ctx.rotate(sd * (0.25 + 0.05 * Math.sin(t * 2))); piece(RR(-8, -110, 16, 120, 6), SIL_D, 0.4, false); piece(ELL(0, -118, 50, 20, sd * 0.4), '#C9D3DC', 0.5); piece(ELL(0, -118, 26, 9, sd * 0.4), '#EEF3F7', 0, false); ctx.restore(); }
  piece(RR(-220, -160, 440, 320, 20), '#2E3440', 1);
  const f = RR(-196, -136, 392, 272, 14); piece(f, '#D9A53A', 0.4);
  ctx.save(); ctx.clip(f); for (let i = 0; i < 12; i++) stroke([[-196 + i * 36, -136], [-170 + i * 36, 136]], i % 2 ? FOIL_D : '#F0CB6A', 5); ctx.restore();
  piece(RR(-130, -44, 260, 88, 10), '#1B222C', 0.3, false); ctx.font = `900 64px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#F6E7B4'; ctx.fillText('COSTAR', 0, 4);
  for (const [bx, by] of [[-178, -120], [178, -120], [-178, 120], [178, 120]]) piece(CIR(bx, by, 9), '#8793A0', 0, false);
  ctx.restore();
}
/** a small science instrument with one big eye. o = { star: 0 blurry .. 1 sharp not used here } */
function instrument(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  piece(RR(-200, -160, 400, 320, 30), '#7C8A99', 1); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(-190, -150, 380, 40);
  piece(RR(-80, -200, 160, 50, 12), '#5D6978', 0.5); piece(CIR(0, 0, 112), '#F6F2E6', 0.6);
  const bl = o.blur ?? 0; ctx.save(); ctx.globalAlpha = 1; piece(CIR(0, 0, 66), '#2F5FA8', 0, false); piece(CIR(0, 0, 32), DARKM, 0, false); ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(-22, -24, 14, 0, TAU); ctx.fill();
  if (bl > 0) { ctx.save(); ctx.globalAlpha = 0.5 * bl; ctx.fillStyle = '#F6F2E6'; ctx.beginPath(); ctx.arc(0, 0, 112, 0, TAU); ctx.fill(); ctx.restore(); }
  for (const bx of [-165, 165]) for (const by of [-125, 125]) piece(CIR(bx, by, 8), '#5D6978', 0, false);
  ctx.restore();
}
/** the Space Shuttle stack on its way up (side view). Origin = bottom centre of the stack. */
function shuttle(x, y, s, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const fl = 0.9 + 0.25 * Math.sin(t * 22);
  for (const [c, w, h] of [['#E86A2B', 120, 360 * fl], ['#F6B23A', 78, 260 * fl], ['#FFF2B0', 36, 160 * fl]]) piece(POLY([[-w, -10], [w, -10], [w * 0.5, h * 0.55], [0, h], [-w * 0.5, h * 0.55]]), c, 0, false);
  glow(0, 120, 380, 'rgba(255,170,60,A)', 0.4);
  for (const sd of [-1, 1]) { piece(RR(sd * 96 - 30, -640, 60, 620, 30), '#F2F0EA', 0.8); piece(POLY([[sd * 96 - 30, -620], [sd * 96, -760], [sd * 96 + 30, -620]]), '#F2F0EA', 0.5); ctx.fillStyle = 'rgba(160,160,170,0.35)'; ctx.fillRect(sd * 96 - 30 + (sd > 0 ? 36 : 0), -620, 24, 580); piece(RR(sd * 96 - 30, -440, 60, 22, 2), RED, 0, false); piece(POLY([[sd * 96 - 24, -20], [sd * 96 + 24, -20], [sd * 96 + 36, 20], [sd * 96 - 36, 20]]), '#7A828C', 0, false); }
  piece(RR(-52, -930, 104, 920, 52), '#E27A33', 0.9); ctx.fillStyle = 'rgba(120,50,10,0.3)'; ctx.fillRect(14, -900, 36, 880);
  piece(RR(-18, -820, 36, 640, 16), '#F2F0EA', 0.7);
  piece(POLY([[-16, -700], [0, -790], [16, -700], [20, -300], [-20, -300]]), '#F2F0EA', 0.5); piece(POLY([[0, -790], [8, -752], [-8, -752]]), '#2A2F36', 0, false);
  piece(POLY([[-18, -420], [-110, -250], [-110, -200], [-18, -270]]), '#E6E4DD', 0.5); piece(POLY([[18, -420], [110, -250], [110, -200], [18, -270]]), '#CFCDC6', 0.5);
  piece(POLY([[-8, -330], [8, -330], [8, -190], [-8, -190]]), '#CFCDC6', 0.3, false);
  ctx.restore();
}
function smokeCloud(x, y, r, k, t = 0) { if (k <= 0) return; const ps = [[-1.1, 0.1, 0.9], [-0.4, -0.5, 1.0], [0.5, -0.4, 1.0], [1.15, 0.05, 0.85], [0, 0.2, 1.0]]; ps.forEach(([dx, dy, rr_], i) => { ctx.save(); ctx.globalAlpha = 0.92 * k; piece(CIR(x + dx * r * k + Math.sin(t + i) * 6, y + dy * r * k, r * rr_ * (0.55 + 0.45 * k)), i % 2 ? '#E9E4DA' : '#F6F2EA', 0.7); ctx.restore(); }); }
/** a polaroid-like photo of the sky: stars (sharp or blurry). o = { k blur 0..1, label } */
function photoCard(x, y, s, rot, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  piece(RR(-250, -290, 500, 600, 12), '#F6F0E0', 1);
  const im = RR(-220, -260, 440, 440, 6); piece(im, '#0B1228', 0, false);
  ctx.save(); ctx.clip(im);
  const g = ctx.createRadialGradient(0, -20, 40, 0, 0, 300); g.addColorStop(0, '#1E2F66'); g.addColorStop(1, '#070B1C'); ctx.fillStyle = g; ctx.fillRect(-220, -260, 440, 440);
  const k = o.k ?? 0;
  for (let i = 0; i < 9; i++) { const px = (R2(i + 40) - 0.5) * 360, py = (R2(i + 90) - 0.5) * 360 - 40, rr_ = 5 + R2(i + 7) * 7; starSmear(px, py, rr_, k * 0.9, o.t || 0); }
  starSmear(0, -30, 44, k, o.t || 0);
  ctx.restore();
  ctx.font = `700 54px ${SERIF}`; ctx.fillStyle = o.red ? RED : INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.label || '', 0, 236);
  ctx.restore();
}
function magnifier(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  piece(RR(70, -16, 150, 32, 14), '#7A4B2A', 0.6, false); piece(CIR(0, 0, 100), 'rgba(220,240,255,0.22)', 0.6, false);
  ctx.strokeStyle = '#B98A3A'; ctx.lineWidth = 20; ctx.beginPath(); ctx.arc(0, 0, 100, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#E9C96A'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 110, 0.2, 1.4); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.ellipse(-36, -40, 14, 34, 0.6, 0, TAU); ctx.fill();
  ctx.restore();
}
/** the mirror in cross-section as a paper slab. flat: 0 = the right curve, 0.25 = too flat toward the edges */
const MIR = { Wm: 380, D: 150 };
const mirY = (u, flat) => -MIR.D * (u * u - flat * u * u * u * u);
function mirrorSlab(cx, yc, flat, o = {}) {
  const N = 40, top = [], hw = MIR.Wm;
  for (let i = 0; i <= N; i++) { const u = -1 + 2 * i / N; top.push([cx + u * hw, yc + mirY(u, flat)]); }
  const p = new Path2D(); top.forEach(([a, b], i) => (i ? p.lineTo(a, b) : p.moveTo(a, b))); p.lineTo(cx + hw, yc + 70); p.lineTo(cx - hw, yc + 70); p.closePath();
  piece(p, o.col || '#8FA3B5', 0.9);
  stroke(top, '#EEF3F7', 10);
  return top;
}
/** rays of a star's light falling on the cross-section mirror and bouncing back. flat as above, p = progress 0..1 */
function rayFan(cx, yc, flat, p, top = -300) {
  const hw = MIR.Wm, n = 9, f = hw * hw / (4 * MIR.D);
  for (let i = 0; i < n; i++) {
    const u = (i - (n - 1) / 2) / ((n - 1) / 2) * 0.92, x = u * hw; if (Math.abs(u) < 0.08) continue;
    const y0 = yc + mirY(u, flat), g1 = (mirY(u + 0.001, flat) - mirY(u - 0.001, flat)) / (0.002 * hw), N2 = 1 + g1 * g1;
    const rx = 2 * g1 / N2, ry = (g1 * g1 - 1) / N2;
    const tAxis = -x / rx, len = tAxis * 1.28;
    const P = [[cx + x, yc + top], [cx + x, y0], [cx + x + rx * len, y0 + ry * len]];
    const segLen = [y0 - (yc + top), len], tot = segLen[0] + segLen[1];
    let left = tot * clamp(p); const pts = [P[0]];
    if (left <= segLen[0]) pts.push([P[0][0], P[0][1] + left]); else { pts.push(P[1]); const k = (left - segLen[0]) / segLen[1]; pts.push([lerp(P[1][0], P[2][0], k), lerp(P[1][1], P[2][1], k)]); }
    stroke(pts, 'rgba(255,226,120,0.95)', 6);
  }
}
function card(x, y, w, h, col = '#F3E9D2', r = 22) { piece(RR(x - w / 2, y - h / 2, w, h, r), col, 0.9); }
function questionMark(x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.font = `900 320px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 36; ctx.strokeStyle = '#F3E9D2'; ctx.strokeText('?', 0, 0); ctx.fillStyle = RED; ctx.fillText('?', 0, 0); ctx.restore(); }
function workshop(t) {
  plain('#9DB2B4');
  for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.05)'; ctx.fillRect(-100 + i * 260, -100, 260, 1300); }
  ctx.save(); ctx.fillStyle = '#6B787C'; ctx.fillRect(-600, 1180, W + 1200, 900); ctx.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 9; i++) ctx.fillRect(-600, 1180 + i * i * 14, W + 1200, 4); ctx.restore();
  piece(RR(-80, 90, 1240, 70, 0), '#5A666B', 0.8, false);
  for (const lx of [210, 540, 870]) { piece(RR(lx - 60, 160, 120, 22, 6), '#E8E2CF', 0.4, false); }
  const g = ctx.createLinearGradient(0, 160, 0, 1180); g.addColorStop(0, 'rgba(255,248,220,0.28)'); g.addColorStop(1, 'rgba(255,248,220,0)'); ctx.fillStyle = g; ctx.fillRect(100, 160, 880, 1020);
}
function testRig(t, o = {}) {
  workshop(t);
  for (const cx of [120, 960]) piece(RR(cx - 24, 150, 48, 1100, 8), '#4E5A60', 0.9);
  piece(RR(96, 270, 888, 46, 8), '#4E5A60', 0.9);
  mirrorDisc(540, 1090, 400, 112, { glow: o.glow ?? 0.5 });
  nullCorrector(540, 520, 0.62, { t, beam: 600, beamW: 360, off: o.off || 0, rot: o.rot || 0 });
}
function testRigFrame() { for (const cx of [120, 960]) piece(RR(cx - 24, 150, 48, 1100, 8), '#4E5A60', 0.9); piece(RR(96, 270, 888, 46, 8), '#4E5A60', 0.9); mirrorDisc(540, 1090, 400, 112, { glow: 0.6 }); }

// ═══════════════ THE SHOTS ═══════════════
export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const tag = (lt, a, d = 0.3) => (lt > a ? eob(seg(lt, a, a + d)) : 0);
  const GOLDF = '#E9C96A', CR = '#FBF6E8';
  const dark = () => plain('#141C33');

  // 1a · FIRST FRAME: paper Hubble over a paper Earth, a paper star smeared into a blur, BLURRY? and a red arrow at the mirror
  { const en = Wd('launched', 0) - 0.2;
    add({ id: 'S01a', at: 0, cam: [540, 860], zoom: 0.05, note: 'frame 0: paper Hubble (mirror window cut-away, red arrow at the mirror) over a paper Earth, a paper star that smears into a blur and sharpens again; hook BLURRY? at the top', draw(lt, d, t) {
      spaceBG(t, { earth: 1450 });
      const hx = 420 + Math.sin(t * 0.9) * 18, hy = 880 + Math.sin(t * 1.3) * 14, hr = -0.1 + Math.sin(t * 0.7) * 0.03;
      hubble(hx, hy, 1.05, { t, rot: hr, cut: 1 });
      starSmear(905, 600 + Math.sin(t * 1.7) * 12, 64, 0.5 + 0.5 * Math.cos(t * 2.6), t);
      const [wx, wy] = hubWin(hx, hy, 1.05, hr); const bob = Math.sin(t * 5) * 8;
      redArrow(wx - 8 + bob, wy + 64 + bob, -0.95, 1.0, 1);
      const hk = lt < 2.2 ? 1 : 1 - seg(lt, 2.2, 2.5);
      if (hk > 0) label('BLURRY?', 540, 215, hk * (1 + 0.05 * Math.sin(t * 6)), -0.03, 124, CR, RED);
    } });
    cue(0.05, 'whoosh', { gain: 0.45 }); cue(1.1, 'pop', { gain: 0.4 }); cue(2.0, 'sparkle', { dur: 0.8, gain: 0.3 }); }

  // 1b · launched blurry: a huge smeared star
  { const st = Wd('launched', 0) - 0.2;
    add({ id: 'S01b', at: st, cam: [640, 800], zoom: 0.06, note: 'close on the star: a big paper star smearing into a blur beside a small Hubble; LAUNCHED BLURRY', draw(lt, d, t) {
      spaceBG(t, { earth: 1500 });
      hubble(380, 1170 + Math.sin(t) * 10, 0.62, { t, rot: -0.08 });
      starSmear(690, 690, 120, 0.72 + 0.28 * Math.sin(t * 2.2), t);
      label('LAUNCHED', 540, 250, tag(lt, 0.15), -0.04, 76, CR, '#3A2A1E'); label('BLURRY', 540, 380, tag(lt, Wd('blurry', 0) - st - 0.1), 0.03, 110, CR, RED);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.2, 'pop', { gain: 0.35 }); cue(Wd('blurry', 0) - 0.05, 'thud', { gain: 0.45 }); }

  // 2a · a lens in the testing tool; its mirror
  { const st = cut(1), lz = Wd('lens', 1) - st, tl = Wd('tool', 1) - st, mi = Wd('mirror', 1) - st;
    add({ id: 'S02a', at: st, cam: [540, 760], zoom: 0.05, note: 'a mirror-testing rig: a steel tube (the test tool) with two glass lenses seen in a window, shining a beam down onto the big lying mirror disc', draw(lt, d, t) {
      testRig(t, { glow: 0.5 });
      const lk = tag(lt, lz); if (lk > 0) { ctx.save(); ctx.globalAlpha = lk; stroke([[690, 440], [606, 440]], INK, 5); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(606, 440, 8, 0, TAU); ctx.fill(); ctx.restore(); } label('A LENS', 830, 440, lk, 0.03, 60);
      label('THE TESTING TOOL', 540, 215, tag(lt, tl), -0.03, 56); label('ITS MIRROR', 540, 1420, tag(lt, mi), 0.03, 62);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + lz, 'pop', { gain: 0.35 }); cue(st + tl, 'pop', { gain: 0.35 }); cue(st + mi, 'sparkle', { dur: 0.8, gain: 0.3 }); }

  // 2b · about a millimetre off
  { const st = Wd('millimetre', 1) - 0.6, ab = Wd('about', 1) - st, mm = Wd('millimetre', 1) - st, of = Wd('off', 1) - st;
    add({ id: 'S02b', at: st, cam: [540, 880], zoom: 0.05, note: 'a big paper ruler: one red millimetre grows along it; ABOUT A MILLIMETRE OFF', draw(lt, d, t) {
      plain('#E8DAC0'); ruler(540, 930, 130, { n: 6, hl: [0, 1], k: eio(seg(lt, ab - 0.1, mm + 0.4)) });
      label('ABOUT', 540, 450, tag(lt, ab), -0.04, 64); label('A MILLIMETRE', 540, 570, tag(lt, mm), 0.03, 86, CR, RED); label('OFF', 540, 700, tag(lt, of), -0.03, 70);
      redArrow(540 - 390 + 65, 1170, -1.3, 0.9, tag(lt, mm + 0.2)); }
    });
    cue(st, 'slide', { dur: 0.8, gain: 0.35 }); cue(st + ab, 'pop', { gain: 0.35 }); cue(st + mm, 'zip', { gain: 0.5 }); cue(st + of, 'thud', { gain: 0.4 }); }

  // 3a · Hubble went up in April 1990
  { const st = cut(2), ap = Wd('april', 2) - st, up = Wd('went', 2) - st;
    add({ id: 'S03a', at: st, cam: [540, 900], zoom: 0.05, note: 'a paper shuttle stack lifts off with a layered flame and growing smoke clouds; gold ribbon APRIL 1990', draw(lt, d, t) {
      plain('#9ED3F0'); for (let i = 0; i < 4; i++) { const cx0 = ((i * 380 + t * 18) % 1500) - 200, cy0 = 300 + i * 300; piece((() => { const p = new Path2D(); for (const [dx, dy, r] of [[-70, 0, 56], [0, -32, 76], [72, 0, 54]]) { p.moveTo(cx0 + dx + r, cy0 + dy); p.arc(cx0 + dx, cy0 + dy, r, 0, TAU); } return p; })(), '#F6F2EA', 0.5); }
      ctx.save(); ctx.translate(0, 0); piece(RR(-100, 1500, 1300, 600, 0), '#D8C79A', 0.6, false); ctx.restore();
      const p = eio(seg(lt, 0.1, d)); shuttle(540, lerp(1300, 880, p), 0.88, t);
      smokeCloud(540, 1500, 240, eo(seg(lt, 0.1, 1.2)), t);
      label('HUBBLE GOES UP', 540, 250, tag(lt, up - 0.2), -0.03, 60); const k = tag(lt, ap - 0.1, 0.35); if (k > 0) { ctx.save(); ctx.translate(540, 410); ctx.scale(k, k); label('APRIL 1990', 0, 0, 1, 0.02, 100, GOLDF, INK); ctx.restore(); }
    } });
    cue(st, 'slam', { gain: 0.3 }); cue(st + 0.15, 'sizzle', { dur: 2.2, gain: 0.25 }); cue(st + up - 0.2, 'pop', { gain: 0.35 }); cue(st + ap, 'pop', { gain: 0.5 }); }

  // 3b · its pictures came out blurry
  { const st = Wd('pictures', 2) - 0.35, pi = Wd('pictures', 2) - st, bl = Wd('blurry', 2) - st;
    add({ id: 'S03b', at: st, cam: [540, 860], zoom: 0.05, note: 'a paper photo card of a star field: sharp for a moment, then every star smears into a blur; BLURRY in red', draw(lt, d, t) {
      spaceBG(t, { plain: true });
      photoCard(540, 840, 1.55, -0.04 + Math.sin(t) * 0.01, { k: eio(seg(lt, bl - 0.7, bl + 0.35)), label: lt > bl ? 'BLURRY' : 'A HUBBLE PICTURE', red: lt > bl, t });
      label('ITS PICTURES', 540, 230, tag(lt, pi), -0.03, 66); label('BLURRY', 540, 1480, tag(lt, bl), 0.03, 110, CR, RED);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + pi, 'pop', { gain: 0.35 }); cue(st + bl - 0.3, 'boing', { gain: 0.3 }); cue(st + bl + 0.1, 'thud', { gain: 0.45 }); }

  // 4a · the mirror had the wrong curve (zoom in on Hubble's mirror)
  { const st = cut(3), mi = Wd('mirror', 3) - st;
    add({ id: 'S04a', at: st, cam: [540, 800], zoom: 0.05, note: 'big Hubble with the mirror window cut open and a red arrow on it; NASA SAYS, THE MIRROR', draw(lt, d, t) {
      spaceBG(t, { plain: true });
      const hx = 655 + Math.sin(t) * 10, hy = 840, hs = 1.6; hubble(hx, hy, hs, { t, cut: eob(seg(lt, 0.0, 0.35)) });
      const [wx, wy] = hubWin(hx, hy, hs); const bob = Math.sin(t * 5) * 8; redArrow(wx - 30 + bob, wy + 150 + bob, -1.2, 1.1, tag(lt, mi - 0.2));
      label('NASA SAYS', 540, 250, tag(lt, 0.05), -0.04, 60); label('THE MIRROR', 540, 1370, tag(lt, mi), 0.03, 80);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.1, 'pop', { gain: 0.3 }); cue(st + mi, 'pop', { gain: 0.4 }); }

  // 4b · the wrong curve, spherical aberration (mirror cross-section)
  { const st = Wd('wrong', 3) - 0.5, wr = Wd('wrong', 3) - st, sp = Wd('spherical', 3) - st;
    add({ id: 'S04b', at: st, cam: [540, 880], zoom: 0.05, note: 'the mirror cut in half as a paper slab: a dashed green RIGHT CURVE and the slab that is too flat toward its edges; WRONG CURVE, SPHERICAL ABERRATION; SHOWN EXAGGERATED', draw(lt, d, t) {
      plain('#1E2A36'); card(540, 960, 980, 900, '#F3E9D2');
      const fl = 0.25 * eio(seg(lt, wr - 0.3, wr + 0.5)), yc = 1060;
      mirrorSlab(540, yc, fl);
      const ideal = []; for (let i = 0; i <= 40; i++) { const u = -1 + 2 * i / 40; ideal.push([540 + u * MIR.Wm, yc + mirY(u, 0)]); } dashLine(ideal, '#2F8F4E', 7, [16, 12]);
      label('RIGHT CURVE', 330, 720, tag(lt, 0.3), -0.03, 40, CR, '#2F8F4E');
      label('WRONG CURVE', 540, 330, tag(lt, wr), -0.03, 84, CR, RED); label('SPHERICAL ABERRATION', 540, 470, tag(lt, sp), 0.02, 56);
      label('SHOWN EXAGGERATED', 540, 1330, tag(lt, wr + 0.6), -0.02, 34);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + wr, 'boing', { gain: 0.35 }); cue(st + sp, 'pop', { gain: 0.4 }); }

  // 5 · the light from one star did not all land on the same spot
  { const st = cut(4), lg = Wd('light', 4) - st, sr = Wd('star', 4) - st, ld = Wd('land', 4) - st, spt = Wd('spot', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 880], zoom: 0.04, note: 'two paper cards: the right mirror sends all rays to one spot; the real mirror sends the edge rays to different spots', draw(lt, d, t) {
      plain('#1E2A36');
      card(540, 500, 980, 640, '#F3E9D2'); card(540, 1220, 980, 640, '#F3E9D2');
      label('HOW IT SHOULD BE', 540, 235, 1, -0.02, 46, CR, '#2F8F4E'); label('HOW IT WAS', 540, 955, tag(lt, ld - 0.9), 0.02, 46, CR, RED);
      starSmear(850, 300, 26, 0, t); starSmear(850, 1020, 26, 0, t);
      mirrorSlab(540, 700, 0, { col: '#8FA3B5' }); ctx.save(); ctx.clip(RR(60, 270, 960, 550, 0)); rayFan(540, 700, 0, eio(seg(lt, lg - 0.1, lg + 1.4)), -330); ctx.restore();
      mirrorSlab(540, 1420, 0.25); ctx.save(); ctx.clip(RR(60, 1000, 960, 540, 0)); rayFan(540, 1420, 0.25, eio(seg(lt, ld - 0.8, ld + 1.0)), -330); ctx.restore();
      label('ONE STAR', 250, 300, tag(lt, sr), -0.04, 44); label('NOT ONE SPOT', 540, 860, tag(lt, spt - 0.1), 0.02, 46, CR, RED);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + lg, 'sparkle', { dur: 0.9, gain: 0.3 }); cue(st + sr, 'pop', { gain: 0.3 }); cue(st + ld - 0.8, 'slide', { dur: 0.8, gain: 0.3 }); cue(st + spt - 0.1, 'thud', { gain: 0.4 }); }

  // 6 · so where did it come from?
  { const st = cut(5), co = Wd('come', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 860], zoom: 0.06, note: 'Hubble with its mirror window open; a paper magnifier sweeps over it and a big red question mark pops up', draw(lt, d, t) {
      spaceBG(t, { plain: true });
      const hx = 600, hy = 960, hs = 1.15; hubble(hx, hy, hs, { t, cut: 1, rot: -0.06 });
      const [wx, wy] = hubWin(hx, hy, hs, -0.06); const k = eio(seg(lt, 0, 0.9)); magnifier(lerp(900, wx - 20, k) + Math.sin(t * 6) * 6, lerp(560, wy - 40, k), 1.3, -0.5);
      questionMark(800, 470, tag(lt, 0.15, 0.3) * 0.9, 0.12); label('WHERE FROM?', 400, 330, tag(lt, co - 0.5), -0.04, 64);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.2, 'boing', { gain: 0.35 }); }

  // 7 · a null corrector checked the curve while the mirror was shaped
  { const st = cut(6), nu = Wd('null', 6) - st, ch = Wd('checked', 6) - st, sh = Wd('shaped', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 760], zoom: 0.06, note: 'the grinding workshop: the null corrector hangs on a steel frame and beams light down onto the big mirror disc; sparkles of polishing; NULL CORRECTOR, CHECKS THE CURVE, WHILE IT WAS SHAPED', draw(lt, d, t) {
      testRig(t, { glow: 0.6 });
      for (let i = 0; i < 5; i++) { const a = (t * 1.3 + i * 1.7) % 6.28; const sx = 540 + Math.cos(a) * 280, sy = 1090 + Math.sin(a) * 70, k = 0.5 + 0.5 * Math.sin(t * 5 + i * 2); if (lt > sh - 0.5) piece(starPath(sx, sy, 10 + 10 * k), '#FFF6C8', 0, false); }
      label('NULL CORRECTOR', 540, 200, tag(lt, nu), -0.03, 70); label('CHECKS THE CURVE', 800, 860, tag(lt, ch), 0.03, 46);
      label('WHILE THE MIRROR', 540, 1400, tag(lt, sh - 0.5), -0.02, 52); label('IS SHAPED', 540, 1480, tag(lt, sh - 0.3), 0.02, 52);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + nu, 'pop', { gain: 0.4 }); cue(st + ch, 'slide', { dur: 0.7, gain: 0.3 }); cue(st + sh - 0.5, 'pop', { gain: 0.3 }); cue(st + sh + 0.3, 'sparkle', { dur: 0.9, gain: 0.3 }); }

  // 8 · NASA found the contractors had set it up wrong
  { const st = cut(7), co = Wd('contractors', 7) - st, wr = Wd('wrong', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 860], zoom: 0.06, note: 'push in on the test tool: it wobbles, its lower lens slips out of place, a big red X and SET UP WRONG', draw(lt, d, t) {
      workshop(t); const z = lerp(1, 1.6, eio(seg(lt, 0, d)));
      ctx.save(); view(540, 540, z); testRigFrame(); nullCorrector(540, 520, 0.62, { t, beam: 600, beamW: 360, off: 18 * eob(seg(lt, wr - 0.4, wr + 0.3)), rot: 0.05 * Math.sin(t * 3) * seg(lt, wr - 0.6, wr) }); ctx.restore();
      label('NASA FOUND', 540, 250, tag(lt, 0.05), -0.04, 56); label('THE CONTRACTORS', 540, 360, tag(lt, co), 0.02, 60);
      redX(820, 760, tag(lt, wr, 0.35) * 1.5); label('SET UP WRONG', 540, 1420, tag(lt, wr), -0.03, 84, CR, RED);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + co, 'pop', { gain: 0.35 }); cue(st + wr, 'thud', { gain: 0.5 }); cue(st + wr + 0.1, 'boing', { gain: 0.3 }); }

  // 9 · one lens spaced 1.3 millimetres off
  { const st = cut(8), ln = Wd('lens', 8) - st, sp = Wd('spaced', 8) - st, m13 = Wd('1.3', 8) - st, of = Wd('off', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 860], zoom: 0.05, note: 'close-up of the tool window: the lower lens sits a hair below its dashed right place; a red bracket marks 1.3, and a ruler shows 1.3 millimetres in red', draw(lt, d, t) {
      plain('#2A3441'); const off = 20 * eio(seg(lt, sp - 0.2, sp + 0.5));
      nullCorrector(540, 780, 1.45, { t, ghost: lt > sp - 0.3, off });
      const gy = 780 + 90 * 1.45, ay = gy + off * 1.45;
      label('ONE LENS', 190, 700, tag(lt, ln), -0.04, 52); const lk = tag(lt, ln); if (lk > 0) { ctx.save(); ctx.globalAlpha = lk; stroke([[290, 700], [440, 700]], CR, 5); ctx.restore(); }
      const bk = tag(lt, m13 - 0.1); if (bk > 0) { ctx.save(); ctx.globalAlpha = bk; stroke([[760, gy], [800, gy], [800, ay], [760, ay]], RED, 8); ctx.restore(); label('1.3', 910, 870, bk, 0.03, 100, CR, RED); label('MILLIMETRES', 910, 960, tag(lt, m13 + 0.2), -0.02, 40); }
      label('SPACED OFF', 190, 820, tag(lt, sp), 0.03, 48);
      if (lt > of - 0.9) { ruler(540, 1450, 120, { n: 5, hl: [0, 1.3], k: eio(seg(lt, of - 0.9, of - 0.1)) }); }
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + ln, 'pop', { gain: 0.35 }); cue(st + sp, 'slide', { dur: 0.6, gain: 0.3 }); cue(st + m13, 'pop', { gain: 0.5 }); cue(st + of - 0.7, 'zip', { gain: 0.45 }); }

  // 10 · so the mirror ended up too flat away from its center
  { const st = cut(9), fl = Wd('flat', 9) - st, ce = Wd('center', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 880], zoom: 0.05, note: 'mirror cross-section again: the dashed right curve above the real slab, a red arrow at the flat edge, a pin at the centre; TOO FLAT, AWAY FROM ITS CENTER', draw(lt, d, t) {
      plain('#1E2A36'); card(540, 1000, 980, 760, '#F3E9D2'); const yc = 1110;
      mirrorSlab(540, yc, 0.25);
      const ideal = []; for (let i = 0; i <= 40; i++) { const u = -1 + 2 * i / 40; ideal.push([540 + u * MIR.Wm, yc + mirY(u, 0)]); } dashLine(ideal, '#2F8F4E', 7, [16, 12]);
      redArrow(540 + MIR.Wm - 30, yc + mirY(1, 0.25) - 16, Math.PI / 2, 0.8, tag(lt, fl - 0.1)); redArrow(540 - MIR.Wm + 30, yc + mirY(-1, 0.25) - 16, Math.PI / 2, 0.8, tag(lt, fl + 0.1));
      const ck = tag(lt, ce - 0.1); if (ck > 0) { ctx.save(); ctx.translate(540, yc + 0); ctx.scale(ck, ck); piece(CIR(0, -6, 18), GOLDF, 0.6); ctx.restore(); }
      label('TOO FLAT', 540, 330, tag(lt, fl), -0.03, 96, CR, RED); label('AWAY FROM ITS', 540, 460, tag(lt, ce - 0.5), 0.02, 62); label('CENTER', 540, 770, tag(lt, ce), -0.03, 70);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + fl, 'thud', { gain: 0.45 }); cue(st + ce - 0.5, 'pop', { gain: 0.3 }); cue(st + ce, 'pop', { gain: 0.4 }); }

  // 11 · the flaw was tiny, less than one millionth of a meter
  { const st = cut(10), ti = Wd('tiny', 10) - st, le = Wd('less', 10) - st, mm = Wd('millionth', 10) - st, me = Wd('meter', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 860], zoom: 0.05, note: 'a big mirror disc; a zoom bubble on its edge shows the dashed right curve and the real curve almost on top of each other; TINY, LESS THAN ONE MILLIONTH OF A METER', draw(lt, d, t) {
      dark(); spaceBG(t, { plain: true }); mirrorDisc(540, 560, 420, 130, { glow: 0.4 });
      label('TINY', 540, 200, tag(lt, ti), -0.04, 130, CR, RED);
      const zk = eob(seg(lt, le - 0.9, le - 0.3));
      if (zk > 0) { ctx.save(); stroke([[900, 600], [760, 860]], CR, 5); ctx.translate(540, 1000); ctx.scale(zk, zk); piece(CIR(0, 0, 310), '#F3E9D2', 1, true); ctx.save(); ctx.clip(CIR(0, 0, 300)); ctx.fillStyle = '#1B222C'; ctx.fillRect(-300, -300, 600, 600);
        const c0 = [[-300, 150], [-100, 60], [100, -30], [300, -140]], c1 = c0.map(([a, b], i) => [a, b + 8 + i * 6]);
        ctx.save(); ctx.setLineDash([18, 12]); stroke(c0, '#6BE08C', 8); ctx.restore(); stroke(c1, '#F2F4F6', 8); ctx.restore(); ctx.restore(); }
      label('LESS THAN', 540, 1390, tag(lt, le), -0.03, 56); label('ONE MILLIONTH', 540, 1480, tag(lt, mm - 0.2), 0.02, 74, CR, RED); label('OF A METER', 540, 1565, tag(lt, me - 0.1), -0.02, 56);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + ti, 'pop', { gain: 0.5 }); cue(st + le - 0.9, 'zip', { gain: 0.4 }); cue(st + le, 'pop', { gain: 0.3 }); cue(st + mm - 0.2, 'pop', { gain: 0.4 }); cue(st + me, 'tock', { gain: 0.35 }); }

  // 12a · engineers built an optical box called COSTAR
  { const st = cut(11), op = Wd('optical', 11) - st, co = Wd('costar', 11) - st;
    add({ id: 'S12a', at: st, cam: [540, 860], zoom: 0.06, note: 'a gold-and-black paper box with two small folding mirrors slides in; AN OPTICAL BOX; the name COSTAR on a gold ribbon', draw(lt, d, t) {
      spaceBG(t, { plain: true }); const k = eob(seg(lt, 0.1, 0.8));
      costar(lerp(1500, 540, k), 840, 1.35, { t }); label('ENGINEERS BUILT', 540, 250, tag(lt, 0.15), -0.04, 52); label('AN OPTICAL BOX', 540, 380, tag(lt, op), 0.03, 70);
      const rk = tag(lt, co, 0.35); if (rk > 0) { ctx.save(); ctx.translate(540, 1390); ctx.scale(rk, rk); label('COSTAR', 0, 0, 1, -0.02, 110, GOLDF, INK); ctx.restore(); }
    } });
    cue(st, 'slide', { dur: 0.8, gain: 0.4 }); cue(st + 0.8, 'thud', { gain: 0.35 }); cue(st + op, 'pop', { gain: 0.35 }); cue(st + co, 'pop', { gain: 0.5 }); }

  // 12b · NASA compares it to eyeglasses for Hubble's other instruments
  { const st = Wd('compares', 11) - 0.3, ey = Wd('eyeglasses', 11) - st, ot = Wd('other', 11) - st;
    add({ id: 'S12b', at: st, cam: [540, 860], zoom: 0.05, note: 'a paper instrument with one big blurry eye; a pair of eyeglasses slides onto it and the star in the bubble sharpens; EYEGLASSES, FOR HUBBLE\'S OTHER INSTRUMENTS', draw(lt, d, t) {
      plain('#CFE3EE'); const gk = eio(seg(lt, ey - 0.1, ey + 0.7));
      instrument(540, 860, 1.3, { blur: 1 - gk });
      glasses(lerp(-250, 540, gk), 860, 1.55, lerp(-0.2, 0, gk));
      card(850, 330, 300, 300, '#14203A', 22); ctx.save(); ctx.clip(RR(700, 180, 300, 300, 22)); starSmear(850, 330, 40, 1 - gk, t); ctx.restore();
      label('EYEGLASSES', 540, 1330, tag(lt, ey), -0.03, 96, CR, RED); label('FOR HUBBLE\'S OTHER INSTRUMENTS', 540, 1450, tag(lt, ot), 0.02, 40);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + ey, 'pop', { gain: 0.45 }); cue(st + ey + 0.6, 'sparkle', { dur: 0.9, gain: 0.35 }); cue(st + ot, 'pop', { gain: 0.3 }); }

  // 13 · astronauts installed it in December 1993
  { const st = cut(12), as = Wd('astronauts', 12) - st, de = Wd('december', 12) - st;
    add({ id: 'S13', at: st, cam: [540, 860], zoom: 0.05, note: 'a paper astronaut floats beside Hubble carrying the COSTAR box over a paper Earth; ASTRONAUTS, DECEMBER 1993 on a gold ribbon', draw(lt, d, t) {
      spaceBG(t, { earth: 1470 });
      hubble(260, 1170, 0.85, { t, rot: 0.1 }); const by = Math.sin(t * 1.2) * 14;
      astronaut(720, 850 + by, 0.55, { t, rot: -0.08, tether: false, aL: [0.6, 0.9], aR: [-0.6, -0.9] }); costar(720, 1000 + by, 0.34, { t, rot: -0.08 });
      label('ASTRONAUTS', 540, 240, tag(lt, as), -0.04, 80); const rk = tag(lt, de - 0.1, 0.35); if (rk > 0) { ctx.save(); ctx.translate(540, 400); ctx.scale(rk, rk); label('DECEMBER 1993', 0, 0, 1, 0.02, 90, GOLDF, INK); ctx.restore(); }
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + as, 'pop', { gain: 0.4 }); cue(st + de, 'pop', { gain: 0.5 }); cue(st + de + 0.3, 'sparkle', { dur: 0.8, gain: 0.3 }); }

  // 14a · a spacing error of about a millimetre in a testing tool
  { const st = cut(13), sp = Wd('spacing', 13) - st, mi = Wd('millimetre', 13) - st, te = Wd('testing', 13) - st;
    add({ id: 'S14a', at: st, cam: [540, 860], zoom: 0.05, note: 'the test tool with its lower lens off its dashed place, and a ruler beneath with one red millimetre; SPACING ERROR, ABOUT A MILLIMETRE, A TESTING TOOL', draw(lt, d, t) {
      plain('#E8DAC0'); nullCorrector(540, 640, 0.8, { t, ghost: true, off: 16 });
      ruler(540, 1330, 130, { n: 6, hl: [0, 1], k: eio(seg(lt, mi - 0.3, mi + 0.4)) });
      label('A SPACING ERROR', 540, 250, tag(lt, sp), -0.03, 64); label('OF ABOUT A MILLIMETRE', 540, 1130, tag(lt, mi - 0.1), 0.02, 54, CR, RED); label('IN A TESTING TOOL', 790, 560, tag(lt, te), -0.03, 40);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + sp, 'pop', { gain: 0.35 }); cue(st + mi - 0.1, 'zip', { gain: 0.4 }); cue(st + te, 'pop', { gain: 0.3 }); }

  // 14b · left Hubble blurry (loop to the first frame)
  { const st = Wd('left', 13) - 0.25, le = Wd('left', 13) - st, bl = Wd('blurry', 13) - st;
    add({ id: 'S14b', at: st, cam: [540, 860], zoom: 0.05, note: 'the opening picture again: Hubble over Earth with a star smearing into a blur; LEFT HUBBLE BLURRY', draw(lt, d, t) {
      spaceBG(t, { earth: 1450 }); const hx = 420 + Math.sin(t * 0.9) * 18, hy = 880 + Math.sin(t * 1.3) * 14, hr = -0.1 + Math.sin(t * 0.7) * 0.03;
      hubble(hx, hy, 1.05, { t, rot: hr, cut: 1 }); starSmear(905, 600 + Math.sin(t * 1.7) * 12, 64, 0.6 + 0.4 * Math.cos(t * 2.6), t);
      label('LEFT HUBBLE', 540, 230, tag(lt, le), -0.03, 64); label('BLURRY', 540, 360, tag(lt, bl - 0.1), 0.03, 110, CR, RED);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + le, 'pop', { gain: 0.35 }); cue(st + bl, 'thud', { gain: 0.45 }); }

  // 15 · would you have noticed a millimetre?
  { const st = cut(14), no = Wd('noticed', 14) - st, mm = Wd('millimetre', 14) - st;
    add({ id: 'S15', at: st, cam: [540, 880], zoom: 0.06, note: 'a big ruler with the one red millimetre and a paper magnifier moving over it; WOULD YOU HAVE NOTICED, A MILLIMETRE?', draw(lt, d, t) {
      plain('#E8DAC0'); ruler(540, 900, 150, { n: 6, hl: [0, 1] });
      const k = eio(seg(lt, 0, 1.0)); magnifier(lerp(840, 540 - 450 + 75, k), lerp(740, 900, k), 1.6, -0.5);
      label('WOULD YOU HAVE', 540, 330, tag(lt, 0.05), -0.03, 60); label('NOTICED', 540, 450, tag(lt, no), 0.02, 100, CR, RED); label('A MILLIMETRE?', 540, 1340, tag(lt, mm - 0.1), -0.02, 82);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + no, 'pop', { gain: 0.45 }); cue(st + mm, 'boing', { gain: 0.35 }); }

  // thin the sound cues so cue_lint passes: 0.3 s apart, one whoosh per scene change, no sound over 28%
  const all = CUES.slice().sort((a, b) => a.t - b.t), keep = [];
  for (const q of all) { const last = keep[keep.length - 1]; if (last && q.t - last.t < 0.3) continue; if (q.type === 'whoosh') { const lw = keep.filter((k) => k.type === 'whoosh').pop(); if (lw && q.t - lw.t < 1.3) continue; } keep.push(q); }
  let guard = 0; while (guard++ < 40) { const pops = keep.filter((k) => k.type === 'pop'); if (keep.length <= 58 && pops.length <= 0.27 * keep.length) break; const victim = pops[Math.floor(pops.length / 2)]; if (!victim) break; keep.splice(keep.indexOf(victim), 1); }
  CUES.length = 0; keep.forEach((q) => CUES.push(q));
  return { shots: S, cues: CUES };
}
