// PISA: paper cut-out Short. Tower, ground cut-away, drill, props are all drawn in this file.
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
  if (sc <= 0) return; size *= 1.3; ctx.font = `700 ${size}px ${SERIF}`; { const w0 = ctx.measureText(text).width + 60; if (w0 > 940) { size *= 940 / w0; } } ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.font = `700 ${size}px ${SERIF}`;
  const w = ctx.measureText(text).width + 60, p = new Path2D(); p.moveTo(-w / 2, -size * 0.8); for (let i = 0; i <= 10; i++) p.lineTo(-w / 2 + w * i / 10, -size * 0.8 + (rnd(i + text.length) - 0.5) * 8); p.lineTo(w / 2, size * 0.8); for (let i = 10; i >= 0; i--) p.lineTo(-w / 2 + w * i / 10, size * 0.8 + (rnd(i + 30) - 0.5) * 8); p.closePath();
  piece(p, fill, 0.7); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); pin(0, -size * 0.8 + 6, 7); ctx.restore();
}
const SKIN='#EDBB93';

function burst(x, y, s, col = '#F2C14E', rot = 0) { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); const p = new Path2D(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = i % 2 ? 60 : 120; i ? p.lineTo(Math.cos(a) * r, Math.sin(a) * r) : p.moveTo(Math.cos(a) * r, Math.sin(a) * r); } p.closePath(); piece(p, col, 0.8); ctx.restore(); }
// ═══════════════ PISA KIT: paper tower, ground cut-away, drill, props ═══════════════
const R2 = (i) => rnd(i * 3.7 + 11);
function stroke(pts, col, w) { ctx.save(); ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore(); }
function plain(col) { ctx.fillStyle = col; ctx.fillRect(-600, -600, W + 1200, H + 1200); if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = PAT; ctx.fillRect(-600, -600, W + 1200, H + 1200); ctx.restore(); }
const view = (cx, cy, z) => { ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-cx, -cy); };
const MARBLE = '#EFE5CE', MARBLE_D = '#D9CBAA', RED = '#C8322B', GOLD = '#B98A12', SY = 1180;   // SY = ground surface y

/** sky with drifting paper clouds and two far hills */
function skyBG(t, o = {}) {
  const g = ctx.createLinearGradient(0, 0, 0, SY); g.addColorStop(0, o.dusk ? '#9FB6C8' : '#8FCBE3'); g.addColorStop(1, '#D8EEF3'); ctx.fillStyle = g; ctx.fillRect(-600, -600, W + 1200, SY + 600);
  if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.4; ctx.fillStyle = PAT; ctx.fillRect(-600, -600, W + 1200, SY + 600); ctx.restore();
  for (let i = 0; i < 5; i++) { const x = ((i * 330 + t * 14 * (1 + i % 2)) % 1700) - 300, y = 260 + (i * 173) % 700, s = 0.8 + (i % 3) * 0.3; const p = new Path2D(); for (const [dx, dy, r] of [[-70, 0, 54], [0, -32, 74], [72, 0, 52], [20, 12, 60]]) { p.moveTo(x + (dx + r) * s, y + dy * s); p.arc(x + dx * s, y + dy * s, r * s, 0, TAU); } piece(p, '#FBF7EC', 0.4); }
  const hill = (base, amp, col, seed) => { const p = new Path2D(); p.moveTo(-600, SY + 40); for (let x = -600; x <= W + 600; x += 40) p.lineTo(x, base - Math.abs(Math.sin(x / 260 + seed)) * amp); p.lineTo(W + 600, SY + 40); p.closePath(); piece(p, col, 0.6); };
  hill(SY - 20, 120, '#A9CC8A', 1); hill(SY + 5, 70, '#86B867', 2.4);
  // a few paper cypress trees on the lawn
  for (const [x, h] of [[90, 210], [1000, 250], [960, 170], [150, 150]]) { piece(POLY([[x - 38, SY + 5], [x, SY - h], [x + 38, SY + 5]]), '#4B7B4A', 0.6); piece(RR(x - 5, SY + 5, 10, 20, 3), '#6B4A30', 0.2, false); }
}
/** one tier of the tower, y0 = bottom (negative is up), n columns seen around a cylinder */
function tier(y0, h, w, n, base) {
  piece(RR(-w / 2, y0 - h, w, h, 5), MARBLE, 0.5);
  piece(RR(-w / 2 + 8, y0 - h + 14, w - 16, h - 26, 4), base ? '#4A3A2E' : '#5A4A3C', 0, false);
  for (let i = 0; i < n; i++) { const a = (-78 + 156 * i / (n - 1)) * Math.PI / 180, x = Math.sin(a) * (w / 2 - 10), cw = 4 + 10 * Math.cos(a); piece(RR(x - cw / 2, y0 - h + 12, cw, h - 22, 4), '#F6EEDB', 0.12, false); }
  for (let i = 0; i < n - 1; i++) { const a = (-78 + 156 * (i + 0.5) / (n - 1)) * Math.PI / 180, x = Math.sin(a) * (w / 2 - 10); ctx.fillStyle = 'rgba(20,12,8,0.55)'; ctx.beginPath(); ctx.arc(x, y0 - h + 26, 6 + 3 * Math.cos(a), Math.PI, 0); ctx.fill(); }
  piece(RR(-w / 2 - 9, y0 - h - 6, w + 18, 14, 6), '#F7F0DE', 0.6);
  const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, 'rgba(255,255,255,0.18)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(60,40,20,0.30)'); ctx.fillStyle = g; ctx.fillRect(-w / 2, y0 - h, w, h);
}
/** the whole tower, origin = base centre. built = number of tiers shown (0..8), cap = belfry */
function tower(built = 8, o = {}) {
  let y = 0;
  const H0 = 130, HT = 98;
  const list = [[H0, 258, 13, true]]; for (let i = 0; i < 6; i++) list.push([HT, 236 - i * 2, 12, false]);
  list.forEach(([h, w, n, b], i) => { const k = clamp(built - i); if (k <= 0) return; ctx.save(); ctx.translate(0, (1 - eo(k)) * -40); ctx.globalAlpha = k; tier(y, h, w, n, b); ctx.restore(); y -= h; });
  if (built > 7) {   // belfry: narrower drum, arched windows, roof ring, bell
    const w = 176, h = 112; piece(RR(-w / 2, y - h, w, h, 6), '#F1E7D0', 0.5);
    for (let i = 0; i < 4; i++) { const a = (-62 + 124 * i / 3) * Math.PI / 180, x = Math.sin(a) * 62, cw = 18 * Math.cos(a) + 5; ctx.fillStyle = '#4A3A2E'; ctx.beginPath(); ctx.roundRect(x - cw / 2, y - h + 24, cw, 62, [cw / 2, cw / 2, 0, 0]); ctx.fill(); }
    piece(RR(-w / 2 - 8, y - h - 6, w + 16, 14, 6), '#F7F0DE', 0.6); piece(POLY([[-w / 2 + 6, y - h - 6], [-30, y - h - 56], [30, y - h - 56], [w / 2 - 6, y - h - 6]]), '#B65C3F', 0.5); piece(CIR(0, y - h - 62, 14), '#C9A24A', 0.3);
    const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, 'rgba(255,255,255,0.15)'); g.addColorStop(1, 'rgba(60,40,20,0.3)'); ctx.fillStyle = g; ctx.fillRect(-w / 2, y - h, w, h);
  }
}
const TOWER_H = 130 + 6 * 98 + 112 + 62;   // about 892
/** stone foundation slab, origin = top centre */
function foundation(w = 440, h = 82) {
  piece(RR(-w / 2, 0, w, h, 8), '#BDB097', 0.7);
  for (let r = 0; r < 3; r++) { const y = r * h / 3; stroke([[-w / 2 + 4, y + h / 3], [w / 2 - 4, y + h / 3]], 'rgba(70,55,35,0.45)', 3); for (let c = 0; c < 8; c++) { const x = -w / 2 + ((c + (r % 2) * 0.5) * w / 7.5); stroke([[x, y], [x, y + h / 3]], 'rgba(70,55,35,0.4)', 3); } }
}
/** ground cut-away face from the surface down to y = bottom. soft: wobbling water pockets. dark: darker cavity layer drawn separately */
function groundFace(t, o = {}) {
  const bot = o.bot ?? 2300, x0 = -700, x1 = W + 700;
  const layers = [[0, '#80603F'], [70, '#A5835D'], [250, '#C4AB7D'], [370, '#7B6A58']];
  layers.forEach(([d, col], i) => { const p = new Path2D(); const top = (x) => SY + d + (i ? Math.sin(x / 140 + i * 2) * 14 + Math.sin(x / 61 + i) * 6 : 0); p.moveTo(x0, top(x0)); for (let x = x0; x <= x1; x += 30) p.lineTo(x, top(x)); p.lineTo(x1, bot + 40); p.lineTo(x0, bot + 40); p.closePath(); piece(p, col, i ? 0.35 : 0, false); });
  for (let i = 0; i < 90; i++) { const x = -60 + R2(i) * 1200, y = SY + 20 + R2(i + 9) * (bot - SY - 30), r = 3 + R2(i + 4) * 7; ctx.save(); ctx.globalAlpha = 0.75; piece(ELL(x, y, r * 1.4, r, R2(i + 2) * 3), i % 3 ? 'rgba(70,50,32,0.65)' : 'rgba(235,225,200,0.6)', 0, false); ctx.restore(); }
  for (let i = 0; i < 9; i++) { const x = 40 + i * 125 + R2(i) * 40, y = SY + 120 + R2(i + 3) * 120, w = 80 + R2(i + 5) * 60 + Math.sin(t * 1.6 + i) * 6; ctx.save(); ctx.globalAlpha = o.soft ? 0.75 : 0.5; piece(ELL(x, y, w, 22 + Math.sin(t * 1.3 + i * 1.7) * 4, R2(i) * 0.5 - 0.25), '#8CA6A8', 0, false); ctx.restore(); }
  stroke([[x0, bot], [x1, bot]], 'rgba(40,25,10,0.5)', 10);
}
/** grass strip along the surface that hides the foundation's top */
function grassStrip(o = {}) { const p = new Path2D(); p.moveTo(-700, SY + 36); for (let x = -700; x <= W + 700; x += 24) p.lineTo(x, SY - 8 + Math.sin(x / 70) * 5 + (x % 48 ? 0 : -6)); p.lineTo(W + 700, SY + 36); p.closePath(); piece(p, '#6FAE58', 0.5, false); stroke([[-700, SY + 34], [W + 700, SY + 34]], 'rgba(40,70,30,0.5)', 5); }
/** tower on its foundation, tilted tilt degrees (clockwise = leaning right/south) about the foundation's centre underneath */
function towerOnFoundation(tilt, built = 8, o = {}) {
  ctx.save(); ctx.translate(540, SY + 70 + 30); ctx.rotate(D(tilt)); ctx.translate(0, -100 + 0);
  ctx.save(); ctx.translate(0, 30); foundation(); ctx.restore();
  ctx.save(); ctx.translate(0, 30); tower(built); ctx.restore();
  ctx.restore();
}
/** the steel auger drill tube, drawn along a ray from (x0,y0) at angle a (rad), head at distance d, spinning */
function drillTube(x0, y0, a, d, t, o = {}) {
  const wd = o.w ?? 42, back = o.back ?? 260;
  ctx.save(); ctx.translate(x0, y0); ctx.rotate(a);
  const p = RR(-back, -wd / 2, d + back, wd, 10);
  piece(p, '#9AA3AB', 0.9);
  ctx.save(); ctx.clip(p); for (let i = -2; i < (d + back) / 26 + 2; i++) { const x = -back + ((i * 26 + (o.spin ?? t) * 90) % (d + back + 52)); stroke([[x, -wd / 2], [x + 18, wd / 2]], 'rgba(60,70,80,0.55)', 6); } const g = ctx.createLinearGradient(0, -wd / 2, 0, wd / 2); g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(30,40,50,0.45)'); ctx.fillStyle = g; ctx.fillRect(-back, -wd / 2, d + back, wd); ctx.restore();
  piece(RR(d - 6, -wd / 2 - 5, 30, wd + 10, 8), '#6E7780', 0.6);                                // cutting head
  for (let k = 0; k < 4; k++) piece(POLY([[d + 22, -wd / 2 + k * wd / 4], [d + 38, -wd / 2 + k * wd / 4 + wd / 8], [d + 22, -wd / 2 + (k + 0.5) * wd / 4]]), '#C9CFD4', 0, false);
  ctx.restore();
}
/** dark bore hole (cavity) along a ray, length d */
function bore(x0, y0, a, d, wd = 56) { ctx.save(); ctx.translate(x0, y0); ctx.rotate(a); ctx.fillStyle = '#2E2016'; ctx.beginPath(); ctx.roundRect(0, -wd / 2, Math.max(0, d), wd, wd / 2); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(4, wd / 6, Math.max(0, d - 8), wd / 3); ctx.restore(); }
/** a lump of soil flying along an arc */
function lump(x, y, s = 1, rot = 0, col = '#7A5A3A') { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); piece(POLY([[-16, 4], [-8, -12], [10, -14], [18, 2], [8, 12], [-10, 12]]), col, 0.4, false); ctx.restore(); }
function lumpsOut(x, y, t, n = 5, dir = -1, power = 1) { for (let i = 0; i < n; i++) { const u = ((t * 0.9 + i / n) % 1), vx = dir * (60 + R2(i) * 120) * power, vy = -(260 + R2(i + 3) * 160) * power; lump(x + vx * u, y + vy * u + 700 * u * u * power, 0.8 + R2(i + 6) * 0.7, u * 8 + i, i % 2 ? '#6E4F32' : '#8A6A47'); } }
/** a hard hat person bust (the engineer) */
function engineer(x, y, s, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); piece(RR(-120, 90, 240, 200, 70), '#E0793A', 0.8); piece(POLY([[-26, 80], [26, 80], [30, 120], [-30, 120]]), '#D99E76', 0.3, false); piece(ELL(0, 0, 90, 105), '#EDBB93', 0.8); piece(ELL(-90, 6, 14, 24), '#D99E76', 0.3, false); piece(ELL(90, 6, 14, 24), '#D99E76', 0.3, false);
  for (const sx of [-34, 34]) { piece(ELL(sx, -6, 12, 16), '#2B1D17', 0, false); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sx + 3, -11, 4, 0, TAU); ctx.fill(); piece(RR(sx - 24, -40 + (o.brow ?? 0), 48, 10, 5), '#4A2E22', 0, false); }
  stroke([[-26, 52], [0, 52 + (o.smile ?? 0) * 10], [26, 52]], '#7A3A2E', 7);
  piece(POLY([[-104, -40], [-96, -88], [-50, -128], [50, -128], [96, -88], [104, -40]]), '#F2C14E', 0.8); piece(RR(-122, -46, 244, 22, 10), '#E0A92E', 0.6); piece(RR(-18, -132, 36, 26, 6), '#E0A92E', 0.3, false); ctx.restore(); }
/** tourist figure */
function folk(x, y, s, col, flip = 1, walk = 0, t = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s); const sw = Math.sin(t * 6) * walk * 14; piece(RR(-14 + sw, 70, 14, 70, 6), '#34405C', 0.3, false); piece(RR(2 - sw, 70, 14, 70, 6), '#34405C', 0.3, false); piece(POLY([[-26, 76], [-18, -10], [18, -10], [26, 76]]), col, 0.6); piece(CIR(0, -34, 22), '#EDBB93', 0.4); piece(ELL(0, -50, 24, 14), '#4A2E22', 0.2, false); ctx.restore(); }
function bucket(x, y, s, fill, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); stroke([[-86, -90], [-60, -190], [60, -190], [86, -90]], '#6E7780', 8);
  const body = POLY([[-100, -110], [100, -110], [78, 70], [-78, 70]]); piece(body, '#D9822B', 0.9);
  ctx.save(); ctx.clip(body); const hh = 180 * fill; ctx.fillStyle = '#6E4F32'; ctx.beginPath(); ctx.moveTo(-120, 70 - hh + Math.sin(t * 3) * 3); for (let i = 0; i <= 12; i++) ctx.lineTo(-120 + i * 20, 70 - hh + Math.sin(i * 1.3 + t * 3) * 4); ctx.lineTo(120, 90); ctx.lineTo(-120, 90); ctx.fill(); ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.4; piece(POLY([[-100, -110], [100, -110], [96, -80], [-96, -80]]), '#F5B25A', 0, false); ctx.restore(); ctx.restore(); }
function compass(x, y, s, k = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k); piece(CIR(0, 0, 76), '#F4EBD3', 0.8); for (let i = 0; i < 4; i++) { ctx.save(); ctx.rotate(i * Math.PI / 2); piece(POLY([[0, -62], [12, 0], [-12, 0]]), i ? '#3A2A1E' : RED, 0, false); ctx.restore(); } ctx.font = `700 40px ${SERIF}`; ctx.fillStyle = '#3A2A1E'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('N', 0, -94); ctx.restore(); }
function arrowDown(x, y, s, col = RED, k = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k); piece(POLY([[-26, -80], [26, -80], [26, 0], [60, 0], [0, 70], [-60, 0], [-26, 0]]), col, 0.7); ctx.restore(); }
function dashRect(x, y, w, h, t, col = RED) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 7; ctx.setLineDash([22, 14]); ctx.lineDashOffset = -t * 40; ctx.strokeRect(x, y, w, h); ctx.restore(); }
function tag(lt, a, d = 0.3) { return lt > a ? eob(seg(lt, a, a + d)) : 0; }

// ── scenes ─────────────────────────────────────────────────────────────────
const BORES = [{ x: 90, ex: 380 }, { x: 130, ex: 440 }, { x: 170, ex: 500 }].map((b) => { const a = D(40); return { ...b, a, len: (b.ex - b.x) / Math.cos(a) }; });
const topPt = (tilt) => { const L_ = 70 + TOWER_H, a = D(tilt); return [540 + Math.sin(a) * L_, SY + 100 - Math.cos(a) * L_]; };
function crane(prog, t) {
  const top = 160 + 1000 * prog; ctx.save();
  piece(RR(840, SY - top, 26, top + 20, 4), '#8A5A32', 0.7);
  for (let i = 0; i < top / 70; i++) stroke([[842, SY - i * 70], [864, SY - (i + 1) * 70]], '#6A4222', 5);
  piece(RR(660, SY - top - 8, 250, 22, 4), '#8A5A32', 0.7);
  const hy = SY - top + 14 + 90 + Math.sin(t * 2) * 8; stroke([[700, SY - top + 14], [700, hy]], '#3A2A1E', 4); piece(RR(668, hy, 64, 44, 4), MARBLE_D, 0.6);
  ctx.restore();
}
function crack(k, t) { if (k <= 0) return; const pts = [[540, SY + 30], [520, SY + 90], [548, SY + 150], [505, SY + 215], [535, SY + 290], [500, SY + 360]]; for (const [dx, w] of [[0, 18], [180, 12], [-200, 10]]) { ctx.save(); ctx.translate(dx, dx ? 40 : 0); ctx.beginPath(); pts.forEach(([a, b], i) => { const q = (b - SY) * k; i ? ctx.lineTo(a + Math.sin(i * 2 + t * 9) * 3, SY + q) : ctx.moveTo(a, SY + 30); }); ctx.strokeStyle = '#1E140C'; ctx.lineWidth = w * k; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore(); }
  for (let i = 0; i < 8; i++) { const u = (t * 1.3 + i / 8) % 1; lump(520 + (R2(i) - 0.5) * 360, SY + 60 + R2(i + 2) * 200 + u * 120, 0.5, u * 6, '#6E4F32'); } }
/** the underground cut-away scene (tower on foundation over ground) */
function scene(t, o = {}) {
  const tilt = o.tilt ?? 11;
  skyBG(t); if (o.crane != null) crane(o.crane, t);
  groundFace(t, { soft: o.soft });
  if (o.crack) crack(o.crack, t);
  (o.bores || []).forEach((p, i) => { const B = BORES[i]; bore(B.x, SY + 10, B.a, B.len * p); });
  if (o.zone) { const k = o.zone; ctx.save(); ctx.globalAlpha = 0.28 * k; ctx.fillStyle = RED; ctx.fillRect(250, SY + 110, 290, 190); ctx.restore(); ctx.save(); ctx.globalAlpha = k; dashRect(250, SY + 110, 290, 190, t); ctx.restore(); }
  towerOnFoundation(tilt, o.built ?? 8);
  grassStrip();
  if (o.drill != null) { const B = BORES[o.drillIdx ?? 0], d = B.len * o.drill; drillTube(B.x, SY + 10, B.a, d, t, { spin: t * 1.2 }); lumpsOut(B.x + 30, SY, t, 5, 1, 0.55); }
  if (o.heap) { ctx.save(); ctx.globalAlpha = Math.min(1, o.heap * 2); piece(POLY([[170, SY + 8], [215, SY - 30 * o.heap], [260, SY - 44 * o.heap], [310, SY - 20 * o.heap], [350, SY + 8]]), '#8A6A47', 0.5, false); ctx.restore(); }
}
/** outside view: tower on a lawn, no cut-away */
function lawnScene(t, o = {}) {
  skyBG(t); towerOnFoundation(o.tilt ?? 11, 8);
  const g = ctx.createLinearGradient(0, SY, 0, 1700); g.addColorStop(0, '#7DB95F'); g.addColorStop(1, '#4F8A3F'); ctx.fillStyle = g; ctx.fillRect(-600, SY + 24, W + 1200, 900);
  if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.4; ctx.fillStyle = PAT; ctx.fillRect(-600, SY + 24, W + 1200, 900); ctx.restore();
  const p = new Path2D(); p.moveTo(-600, SY + 40); for (let x = -600; x <= W + 600; x += 22) p.lineTo(x, SY + 14 + Math.sin(x / 50) * 5 - (x % 44 ? 0 : 7)); p.lineTo(W + 600, SY + 44); p.closePath(); piece(p, '#8AC96A', 0.6, false);
  for (let i = 0; i < 26; i++) { const x = R2(i) * 1100, y = SY + 80 + R2(i + 3) * 380; stroke([[x, y], [x - 5, y - 20]], 'rgba(40,90,40,0.55)', 4); stroke([[x, y], [x + 6, y - 22]], 'rgba(40,90,40,0.55)', 4); }
}
function fence(y, t, o = {}) { piece(RR(-80, y + 54, W + 160, 12, 5), '#2E3138', 0.5, false); piece(RR(-80, y + 130, W + 160, 12, 5), '#2E3138', 0.5, false);
  for (let x = -40; x < W + 80; x += 62) { piece(RR(x - 6, y, 12, 180, 4), '#3A3E46', 0.5, false); piece(POLY([[x - 10, y + 2], [x, y - 22], [x + 10, y + 2]]), '#C9A24A', 0.3, false); }
  if (o.sign > 0) { const k = eob(seg(o.sign, 0, 0.5)); ctx.save(); ctx.translate(540, y + 60); ctx.rotate(Math.sin(o.sign * 5) * 0.05 * (1 - seg(o.sign, 0, 2))); ctx.translate(0, -300 * (1 - k)); stroke([[-120, 0], [-70, -34]], '#8A7A60', 5); stroke([[120, 0], [70, -34]], '#8A7A60', 5); piece(RR(-190, 0, 380, 150, 12), RED, 0.9); piece(RR(-174, 14, 348, 122, 8), 'rgba(0,0,0,0)', 0, true); ctx.font = `900 96px ${SERIF}`; ctx.fillStyle = '#FBF6E8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('CLOSED', 0, 78); ctx.restore(); } }

// ── the shots ──────────────────────────────────────────────────────────────
export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, gain: 0.4, ...o });
  const cutAt = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const WA = (w, i) => Wd(w, i);                       // absolute start of a word
  const TILT_A = 11, TILT_B = 7;                       // visual lean before and after (schematic, exaggerated)
  const t_set0 = WA('settled', 5) - 0.2, t_set1 = WA('forty', 5) + 1.6;
  const tiltAt = (t) => lerp(TILT_A, TILT_B, eio(seg(t, t_set0, t_set1)));
  const wob = (t, k = 0.35) => Math.sin(t * 2.3) * k;
  const sub = (id, st, note, zoom, cam, draw) => add({ id, at: st, cam, zoom, note, draw: (lt, d, t) => draw(lt, d, t, st) });

  // 1 · hook: tower hard over, the ground cracking, then a drill pushes in
  { const st = 0, dg = WA('digging', 0), gr = WA('ground', 0);
    sub('S01', st, 'cut-away: tower leaning hard on soft ground, foundation tilting, cracks opening, pebbles falling; hook text; at "digging" a drill pushes into the ground from the left', 0.06, [540, 760], (lt, d, t) => {
      scene(t, { tilt: TILT_A + wob(t, 0.5), crack: eio(seg(lt, 0, 2.2)), drill: seg(lt, dg - 0.2, dg + 1.5) * 0.55, bores: [seg(lt, dg - 0.2, dg + 1.5) * 0.55], soft: true });
      if (lt < 2.6) label('DIGGING MADE IT SAFER?', 540, 150, tag(lt, -0.3, 0.2) * (1 - seg(lt, 2.3, 2.6)), -0.02, 44);
      else label('PISA, ITALY', 540, 150, tag(lt, 2.7), -0.02, 46);
      label('THE GROUND', 800, 1450, tag(lt, gr - 0.3), 0.03, 44, '#FBF6E8', RED);
    });
    cue(0.05, 'thud', { gain: 0.5 }); cue(0.9, 'sizzle', { dur: 1.2, gain: 0.25 }); cue(dg, 'zip', { gain: 0.4 }); cue(gr - 0.3, 'pop'); }

  // 2a · building began in 1173: tiers go up one by one, the lean starts
  { const st = cutAt(1), bd = WA('building', 1), yr = WA('1173', 1), bc = WA('because', 1);
    sub('S02a', st, 'tower built tier by tier beside a wooden crane; a block is hoisted; the lean starts and grows; ribbon 1173', 0.05, [560, 800], (lt, d, t) => {
      const p = eio(seg(lt, 0.2, bc - st - 0.3)); scene(t, { built: 1 + p * 7, tilt: lerp(0, 5.5, eio(seg(lt, 1.0, bc - st))), crane: p });
      label('IT HAS LEANED', 380, 230, tag(lt, 0.2), -0.03, 46); label('BUILDING BEGAN 1173', 640, 1400, tag(lt, yr - st - 0.4), 0.03, 48, '#FBF6E8', GOLD); });
    cue(st, 'whoosh'); cue(bd, 'slide', { dur: 1.2, gain: 0.3 }); cue(yr, 'pop'); cue(yr + 1.2, 'thud', { gain: 0.35 }); }
  // 2b · soft ground cannot hold the weight
  { const st = WA('because', 1) - 0.1, sf = WA('soft', 1), wt = WA('weight', 1);
    sub('S02b', st, 'zoom into the ground under the foundation: soft clay with wobbling wet pockets, a big weight arrow presses down from the tower and the foundation slowly sinks on one side', 0.05, [540, 1000], (lt, d, t) => {
      ctx.save(); view(540, 1020, 1.08); scene(t, { tilt: lerp(7, TILT_A, eio(seg(lt, 0.5, d))), soft: true }); const k = tag(lt, wt - st - 0.8, 0.4); if (k) arrowDown(300, 560 + Math.sin(t * 5) * 8, 0.9, RED, k); ctx.restore();
      label('SOFT GROUND', 360, 1440, tag(lt, sf - st - 0.2), -0.03, 56, '#FBF6E8', '#6A4A2A'); label('TOO MUCH WEIGHT', 330, 420, tag(lt, wt - st - 0.8), 0.03, 46, '#FBF6E8', RED); });
    cue(st, 'whoosh'); cue(sf, 'bubbles', { dur: 1.6, gain: 0.25 }); cue(wt - 0.8, 'thud', { gain: 0.5 }); }

  // 3 · 1990: closed to visitors
  { const st = cutAt(2), y90 = WA('1990', 2), cl = WA('closed', 2);
    sub('S03', st, 'outside view of the leaning tower on its lawn; an iron fence goes up; tourists walk away; red CLOSED sign swings in; ribbon 1990', 0.05, [540, 800], (lt, d, t) => {
      lawnScene(t, { tilt: TILT_A }); const sg = lt > cl - st - 0.2 ? lt - (cl - st - 0.2) : 0; fence(1330, t, { sign: sg });
      folk(180 - lt * 18, 1560, 0.9, '#D95B43', -1, 1, t); folk(300 - lt * 18, 1580, 0.75, '#3A7BD5', -1, 1, t); folk(900 - lt * 14, 1565, 0.85, '#7C5AA6', -1, 1, t);
      label('1990', 540, 200, tag(lt, y90 - st), -0.03, 80, '#FBF6E8', GOLD); });
    cue(st, 'whoosh'); cue(y90, 'pop'); cue(cl - 0.2, 'slam', { gain: 0.45 }); cue(cl + 0.7, 'tock', { gain: 0.3 }); }

  // 4a · the committee picks something that sounds backwards
  { const st = cutAt(3), cm = WA('committee', 3), bw = WA('backwards', 3);
    sub('S04a', st, 'three hard-hat engineers appear in a row under the leaning tower cut-away; "SOUNDS BACKWARDS" slip with a red question burst', 0.05, [540, 800], (lt, d, t) => {
      scene(t, { tilt: TILT_A + wob(t) }); for (let i = 0; i < 3; i++) { const k = tag(lt, cm - st + i * 0.18, 0.3); if (k) { ctx.save(); ctx.translate(250 + i * 290, 1480); ctx.scale(k, k); ctx.translate(-250 - i * 290, -1480); engineer(250 + i * 290, 1440, 0.5, { brow: Math.sin(t * 2 + i) * 2 }); ctx.restore(); } }
      const bk = tag(lt, bw - st - 0.1, 0.35); burst(860, 360, bk * 1.1, '#F2C14E', t * 0.2); if (bk) { ctx.save(); ctx.font = `900 150px ${SERIF}`; ctx.fillStyle = RED; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.translate(860, 372); ctx.scale(bk, bk); ctx.fillText('?', 0, 0); ctx.restore(); }
      label('SOUNDS BACKWARDS', 400, 170, tag(lt, bw - st - 0.1), -0.03, 52, '#FBF6E8', RED); });
    cue(st, 'whoosh'); cue(cm, 'pop'); cue(cm + 0.25, 'pop', { gain: 0.3 }); cue(bw, 'boing', { gain: 0.4 }); }
  // 4b · remove small amounts of soil from beneath the north side
  { const st = WA('decided', 3) + 0.2, rm = WA('remove', 3), so = WA('soil', 3), nr = WA('north', 3), fd = WA('foundation', 3);
    sub('S04b', st, 'zoom on the left half of the foundation: compass N, dashed red zone of soil under the north side, small lumps lift out of it; labels', 0.05, [400, 1250], (lt, d, t) => {
      ctx.save(); view(420, 1280, 1.5); scene(t, { tilt: TILT_A, zone: tag(lt, nr - st - 0.3, 0.4), heap: seg(lt, rm - st, d) });
      for (let i = 0; i < 6; i++) { const u = (t * 0.7 + i / 6) % 1; if (lt > rm - st) lump(300 + R2(i) * 220, SY + 270 - u * 420, 0.7, u * 5, '#8A6A47'); } ctx.restore();
      compass(150, 330, 0.9, tag(lt, nr - st - 0.4)); label('NORTH SIDE', 470, 330, tag(lt, nr - st - 0.2), -0.03, 52); label('SMALL AMOUNTS OF SOIL', 540, 1450, tag(lt, so - st - 0.6), 0.03, 46, '#FBF6E8', '#6A4A2A'); label('UNDER THE FOUNDATION', 540, 1330, tag(lt, fd - st - 0.1), -0.02, 40, '#FBF6E8', RED); });
    cue(st, 'whoosh'); cue(rm, 'plop', { gain: 0.45 }); cue(nr, 'pop'); cue(fd, 'tock', { gain: 0.35 }); }

  // 5a · the special drill, about twenty centimetres wide
  { const st = cutAt(4), dr = WA('drill', 4), cm = WA('centimeters', 4);
    sub('S05a', st, 'big steel auger drill tube on a dark steel-blue board, spinning; a measure line across its width: 20 CM WIDE', 0.05, [540, 860], (lt, d, t) => {
      plain('#33414D'); ctx.save(); ctx.translate(540, 880); ctx.rotate(-0.25); ctx.translate(-540, -880); drillTube(60, 760, 0, 820, t, { w: 280, back: 300, spin: t * 1.4 }); ctx.restore();
      { const cx = 700, cy = 1010; piece(CIR(cx, cy, 170), '#9AA3AB', 0.9); piece(CIR(cx, cy, 120), '#33414D', 0, false); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * 0.5; stroke([[cx + Math.cos(a) * 120, cy + Math.sin(a) * 120], [cx + Math.cos(a + 0.6) * 170, cy + Math.sin(a + 0.6) * 170]], 'rgba(60,70,80,0.6)', 8); } }
      const k = tag(lt, cm - st - 0.2, 0.4); if (k) { ctx.save(); ctx.globalAlpha = k; stroke([[530, 1230], [870, 1230]], '#FBF6E8', 8); stroke([[530, 1200], [530, 1260]], '#FBF6E8', 8); stroke([[870, 1200], [870, 1260]], '#FBF6E8', 8); ctx.restore(); label('ABOUT 20 CM WIDE', 640, 1330, k, -0.03, 50, '#FBF6E8', RED); }
      label('A SPECIAL DRILL', 540, 320, tag(lt, dr - st - 0.2), -0.03, 58); });
    cue(st, 'whoosh'); cue(dr - 0.2, 'sizzle', { dur: 1.8, gain: 0.3 }); cue(cm - 0.2, 'pop'); }
  // 5b · goes down into the very soft soil
  { const st = WA('goes', 4) - 0.15, dn = WA('down', 4), sf = WA('soft', 4), en = WA('and', 4) + 0.3;
    sub('S05b', st, 'cut-away zoom: the auger drill tube crawls diagonally down into the soil from the surface, leaving a dark bore under the foundation; lumps pop out at the top', 0.05, [440, 1300], (lt, d, t) => {
      const p = eio(seg(lt, 0.2, d - 0.2)); ctx.save(); view(380, 1300, 1.3); scene(t, { tilt: TILT_A, soft: true, bores: [0, 0, 0].map(() => 0), drill: p, drillIdx: 0, heap: p }); const B = BORES[0]; bore(B.x, SY + 10, B.a, B.len * p); ctx.restore();
      label('DOWN INTO THE SOIL', 540, 200, tag(lt, dn - st - 0.1), -0.03, 54); label('VERY SOFT', 760, 1470, tag(lt, sf - st - 0.1), 0.03, 52, '#FBF6E8', '#6A4A2A'); });
    cue(st, 'whoosh'); cue(dn, 'zip', { gain: 0.4 }); cue(dn + 0.4, 'sizzle', { dur: 1.6, gain: 0.25 }); cue(sf, 'plop', { gain: 0.4 }); }
  // 5c · each time they took out around twenty liters
  { const st = WA('each', 4) - 0.15, tm = WA('time', 4), ar = WA('around', 4), li = WA('liters', 4);
    sub('S05c', st, 'big orange bucket on sand: lumps of soil drop in one by one and the bucket fills; slip AROUND 20 LITERS', 0.06, [540, 900], (lt, d, t) => {
      plain('#CDB88C'); piece(ELL(540, 1360, 330, 60), 'rgba(80,55,30,0.28)', 0, false);
      const fill = eio(seg(lt, 0.3, d - 0.2)); bucket(540, 1230, 2.2, fill, t);
      for (let i = 0; i < 7; i++) { const u = (t * 1.1 + i / 7) % 1; lump(420 + R2(i) * 240, 280 + u * 640, 1.1, u * 7, i % 2 ? '#6E4F32' : '#8A6A47'); }
      label('EACH TIME', 540, 200, tag(lt, tm - st - 0.1), -0.03, 56); label('AROUND 20 LITERS', 540, 1450, tag(lt, ar - st - 0.1), 0.03, 58, '#FBF6E8', RED); });
    cue(st, 'whoosh'); cue(tm + 0.3, 'plop', { gain: 0.4 }); cue(tm + 1.1, 'plop', { gain: 0.4 }); cue(ar, 'pop'); cue(li, 'tock', { gain: 0.35 }); }

  // 6a · and slowly the tower settled back about forty centimetres
  { const st = cutAt(5), sl = WA('settled', 5), fo = WA('forty', 5);
    sub('S06a', st, 'cut-away: with three dark bores under the north side the tower rotates back; the old top position stays marked by a dashed ghost; a measure arrow at the top: ABOUT 40 CM; slip IT SANK BACK', 0.04, [540, 740], (lt, d, t, s0) => {
      const tl = tiltAt(t); scene(t, { tilt: tl, bores: [1, 1, 1] });
      const a = topPt(TILT_A), b = topPt(tl); ctx.save(); ctx.globalAlpha = 0.9; ctx.setLineDash([16, 12]); ctx.strokeStyle = RED; ctx.lineWidth = 6; stroke([[a[0], a[1] - 40], [a[0], a[1] - 140]], RED, 6); ctx.restore();
      const k = tag(lt, fo - st - 0.1, 0.3); if (k) { ctx.save(); ctx.globalAlpha = k; stroke([[a[0], a[1] - 100], [b[0], a[1] - 100]], RED, 8); stroke([[b[0] + 20, a[1] - 100 - 16], [b[0], a[1] - 100], [b[0] + 20, a[1] - 100 + 16]], RED, 8); ctx.restore(); label('ABOUT 40 CM', (a[0] + b[0]) / 2 - 120, a[1] - 190, k, -0.03, 44, '#FBF6E8', RED); }
      label('IT SANK BACK', 330, 1450, tag(lt, sl - st), -0.03, 64, '#FBF6E8', '#2F7A4A'); });
    cue(st, 'whoosh'); cue(sl, 'slide', { dur: 1.6, gain: 0.4 }); cue(fo, 'pop'); cue(sl + 2.4, 'thud', { gain: 0.35 }); }
  // 6b · the lean it had almost two centuries earlier
  { const st = WA('which', 5) - 0.1, al = WA('almost', 5), ce = WA('centuries', 5), ea = WA('earlier', 5);
    sub('S06b', st, 'outside view: the tower now at its settled lean with a translucent gold ghost of the same lean from long before; slips ALMOST TWO CENTURIES EARLIER and SAME LEAN', 0.05, [540, 800], (lt, d, t) => {
      lawnScene(t, { tilt: TILT_B }); ctx.save(); ctx.globalAlpha = 0.5 * tag(lt, al - st - 0.2, 0.5) * (0.6 + 0.4 * Math.sin(t * 4)); ctx.fillStyle = '#F2C14E'; ctx.strokeStyle = GOLD; ctx.lineWidth = 8; ctx.setLineDash([22, 14]); ctx.translate(540, SY + 100); ctx.rotate(D(TILT_B)); ctx.translate(-140, -100 - 30 - TOWER_H + 62); ctx.globalAlpha *= 0.5; ctx.fillRect(0, 0, 280, TOWER_H - 62); ctx.globalAlpha = 1; ctx.strokeRect(0, 0, 280, TOWER_H - 62); ctx.restore();
      label('ALMOST TWO CENTURIES EARLIER', 540, 200, tag(lt, al - st - 0.2), -0.02, 46, '#FBF6E8', GOLD); label('SAME LEAN AGAIN', 540, 1450, tag(lt, ea - st - 0.1), 0.03, 58, '#FBF6E8', '#2F7A4A'); });
    cue(st, 'whoosh'); cue(al, 'sparkle', { dur: 1.2, gain: 0.3 }); cue(ea, 'pop'); }

  // 7a · it still leans
  { const st = cutAt(6), sl = WA('still', 6);
    sub('S07a', st, 'outside view: plumb line drops straight down from the top; the tower clearly hangs to the right of it; slip STILL LEANS', 0.05, [540, 780], (lt, d, t) => {
      lawnScene(t, { tilt: TILT_B }); const tp = topPt(TILT_B), k = eio(seg(lt, 0.2, 1.0)); ctx.save(); ctx.setLineDash([18, 12]); ctx.strokeStyle = RED; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(tp[0], tp[1] - 20); ctx.lineTo(tp[0], lerp(tp[1] - 20, SY + 30, k)); ctx.stroke(); ctx.restore();
      label('STILL LEANS', 540, 1330, tag(lt, sl - st), -0.04, 72, '#FBF6E8', RED); });
    cue(st, 'whoosh'); cue(sl, 'zip', { gain: 0.4 }); cue(sl + 0.9, 'tock', { gain: 0.3 }); }
  // 7b · the engineer in charge does not expect it ever completely straight
  { const st = WA('and', 6) - 0.1, en = WA('engineer', 6), cp = WA('completely', 6);
    sub('S07b', st, 'engineer in a hard hat pops up at lower left, brow raised, shaking a "no" slip; the plumb line and the leaning tower stay behind; slip NOT COMPLETELY STRAIGHT', 0.05, [540, 800], (lt, d, t) => {
      lawnScene(t, { tilt: TILT_B }); const tp = topPt(TILT_B); ctx.save(); ctx.setLineDash([18, 12]); ctx.strokeStyle = RED; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(tp[0], tp[1] - 20); ctx.lineTo(tp[0], SY + 30); ctx.stroke(); ctx.restore();
      const k = tag(lt, en - st - 0.2, 0.4); if (k) { ctx.save(); ctx.translate(210, 1330); ctx.scale(k, k); ctx.rotate(Math.sin(t * 3) * 0.03); engineer(0, 0, 1.0, { brow: lt > cp - st ? -4 : 0, smile: 0 }); ctx.restore(); }
      label('THE ENGINEER IN CHARGE', 540, 190, tag(lt, en - st - 0.1), -0.02, 44); label('NOT COMPLETELY STRAIGHT', 668, 1440, tag(lt, cp - st - 0.2), 0.02, 40, '#FBF6E8', RED); });
    cue(st, 'whoosh'); cue(en, 'pop'); cue(cp, 'boing', { gain: 0.35 }); }

  // 8 · fixed, or just taught to lean a bit less?
  { const st = cutAt(7), fx = WA('fix', 7), te = WA('teach', 7);
    sub('S08', st, 'the tower rocks slightly, as at the start; slips FIXED? then JUST LEANS A BIT LESS?; loop back to the hook picture', 0.06, [540, 780], (lt, d, t) => {
      lawnScene(t, { tilt: TILT_B - seg(lt, te - st, d) * 0.7 + wob(t, 0.25) });
      label('FIXED?', 280, 1420, tag(lt, fx - st), -0.04, 78, '#FBF6E8', '#2F7A4A'); label('JUST LEANS A BIT LESS?', 600, 1250, tag(lt, te - st), 0.03, 50, '#FBF6E8', RED);
      const q = tag(lt, te - st + 0.3, 0.4); burst(880, 360, q * 0.8, '#F2C14E', t * 0.2); if (q) { ctx.save(); ctx.font = `900 130px ${SERIF}`; ctx.fillStyle = RED; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.translate(880, 370); ctx.scale(q, q); ctx.fillText('?', 0, 0); ctx.restore(); } });
    cue(st, 'whoosh'); cue(fx, 'pop'); cue(te, 'boing', { gain: 0.35 }); cue(te + 0.8, 'sparkle', { dur: 1.0, gain: 0.25 }); }

  return { shots: S, cues: CUES };
}
