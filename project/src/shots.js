// THE QUIETEST ROOM ON EARTH: paper cut-out animation (Fold & Find Out). Helpers, heart and person adapted from hummingbird-heart; the wedge room, scales and body-sound pieces are new.
import { ctx, setCtx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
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
const R2 = (i) => { const v = Math.sin(i * 91.7 + 17.3) * 43758.5453; return v - Math.floor(v); };
function pin(x, y, r = 9) { ctx.fillStyle = '#B8902F'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.fillStyle = '#E9C96A'; ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.4, 0, TAU); ctx.fill(); }
function label(text, x, y, sc = 1, rot = -0.04, size = 52, fill = '#FBF6E8', col = '#3A2A1E') {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.font = `700 ${size}px ${SERIF}`;
  const w = ctx.measureText(text).width + 60, p = new Path2D(); p.moveTo(-w / 2, -size * 0.8); for (let i = 0; i <= 10; i++) p.lineTo(-w / 2 + w * i / 10, -size * 0.8 + (rnd(i + text.length) - 0.5) * 8); p.lineTo(w / 2, size * 0.8); for (let i = 10; i >= 0; i--) p.lineTo(-w / 2 + w * i / 10, size * 0.8 + (rnd(i + 30) - 0.5) * 8); p.closePath();
  piece(p, fill, 0.7); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); pin(0, -size * 0.8 + 6, 7); ctx.restore();
}
function redX(x, y, s) { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(0.1); piece(POLY([[-50, -36], [-36, -50], [0, -14], [36, -50], [50, -36], [14, 0], [50, 36], [36, 50], [0, 14], [-36, 50], [-50, 36], [-14, 0]]), '#C8322B', 0.8); ctx.restore(); }
function stroke(pts, col, w, close = false) { ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); if (close) ctx.closePath(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
function text(s, x, y, size, col = '#2A2E36', align = 'center') { ctx.font = `700 ${size}px ${SERIF}`; ctx.fillStyle = col; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); }
function plain(col) { ctx.fillStyle = col; ctx.fillRect(-600, -600, W + 1200, H + 1200); if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = PAT; ctx.fillRect(-600, -600, W + 1200, H + 1200); ctx.restore(); }
const view = (cx, cy, z) => { ctx.translate(540, 820); ctx.scale(z, z); ctx.translate(-cx, -cy); };
const fmt = (n) => Math.round(n).toLocaleString('en-US');

// ── heartbeat pulse: 0..1 spike per beat. Very fast rates are shown at a readable 7 beats a second ──
function pulse(t, bpm) { const r = Math.min(bpm, 420) / 60, ph = (t * r) % 1; return ph < 0.18 ? Math.sin(ph / 0.18 * Math.PI) : 0; }

// ═══════════════ HUMMINGBIRD KIT ═══════════════
function heartShape(x, y, k, col) { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); const p = new Path2D(); p.moveTo(-10, -120); p.bezierCurveTo(-150, -140, -190, 20, -60, 150); p.quadraticCurveTo(10, 220, 60, 230); p.bezierCurveTo(150, 120, 190, -40, 110, -110); p.quadraticCurveTo(50, -150, -10, -120); p.closePath(); ctx.fillStyle = col; ctx.fill(p); ctx.restore(); }

// ── BIG ANATOMICAL HEART (front view, paper layers). Origin = centre of the heart, ~520 px tall at s = 1. o = { beat 0..1 } ──
function heartArt(x, y, s, o = {}) {
  const b = o.beat || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // great vessels (behind)
  piece(RR(-128, -300, 56, 200, 28), '#4E6FA8', 0.5);                                                       // superior vena cava
  for (const [bx, a] of [[-20, -0.25], [20, 0], [56, 0.25]]) { ctx.save(); ctx.translate(bx, -250); ctx.rotate(a); piece(RR(-12, -90, 24, 100, 12), '#C8323A', 0.3); ctx.restore(); } // aortic branches
  const ao = new Path2D(); ao.moveTo(-40, -90); ao.bezierCurveTo(-50, -290, 130, -300, 130, -170); ao.lineTo(130, -60); ao.lineTo(80, -60); ao.lineTo(80, -170); ao.bezierCurveTo(80, -240, 10, -240, 10, -90); ao.closePath(); piece(ao, '#D23C44', 0.6);
  const pt = new Path2D(); pt.moveTo(10, -60); pt.bezierCurveTo(20, -150, 60, -170, 110, -190); pt.lineTo(122, -158); pt.bezierCurveTo(80, -140, 64, -110, 62, -60); pt.closePath(); piece(pt, '#5C6EB4', 0.5);
  // the muscle, squeezes on each beat
  ctx.save(); ctx.translate(0, 30); ctx.scale(1 - b * 0.06, 1 - b * 0.09); ctx.translate(0, -30);
  piece(ELL(-118, -62, 62, 52, -0.3), '#B0303A', 0.5);                                                     // right atrium
  piece(ELL(118, -86, 42, 30, 0.4), '#A82A36', 0.4);                                                       // left auricle
  const hp = new Path2D(); hp.moveTo(-20, -110); hp.bezierCurveTo(-170, -120, -210, 40, -70, 170); hp.quadraticCurveTo(10, 240, 70, 260); hp.bezierCurveTo(160, 140, 200, -30, 120, -100); hp.quadraticCurveTo(50, -130, -20, -110); hp.closePath();
  piece(hp, '#C8323A', 1);
  ctx.save(); ctx.clip(hp);
  piece(ELL(-60, 40, 120, 170, 0.25), '#D84650', 0, false);                                                // right ventricle (front)
  ctx.globalAlpha = 0.55; stroke([[30, -100], [40, 20], [55, 140], [70, 250]], '#E8C060', 16); ctx.globalAlpha = 1; // groove fat
  stroke([[30, -100], [40, 20], [55, 140], [70, 250]], '#8E1E28', 6);                                      // coronary artery
  for (let i = 0; i < 5; i++) { const yy = -40 + i * 50; stroke([[40 + i * 3, yy], [90 + i * 8, yy + 30]], '#8E1E28', 3); stroke([[38 + i * 3, yy + 10], [-20 - i * 6, yy + 40]], '#8E1E28', 3); }
  stroke([[-150, -40], [-120, 40], [-60, 110]], '#8E1E28', 5);
  piece(ELL(-90, -10, 34, 70, 0.4), 'rgba(255,255,255,0.18)', 0, false);
  ctx.restore(); ctx.restore();
  ctx.restore();
}

function person(x, y, s, o = {}) {
  const t = o.t || 0, br = Math.sin(t * 2) * 4;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const sd of [-1, 1]) { piece(RR(sd * 62 - 40, -470, 80, 450, 30), '#34405C', 0.6); piece(RR(sd * 62 - 52, -40, 104, 44, 20), '#2A2522', 0.5); }
  piece(RR(-170, -860 + br, 340, 420, 80), '#D95B43', 1);                                                     // shirt
  piece(RR(-165, -500, 330, 60, 24), '#2A2E36', 0.5);                                                         // belt
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 158, -820 + br); ctx.rotate(sd * -0.12); piece(RR(-36, 0, 72, 330, 34), '#B9462F', 0.6); piece(CIR(0, 350, 40), '#EDBB93', 0.5); ctx.restore(); }
  piece(RR(-38, -920 + br, 76, 80, 24), '#D99E76', 0.4);                                                      // neck
  ctx.save(); ctx.translate(0, br);
  piece(ELL(-116, -1010, 20, 30), '#D99E76', 0.3); piece(ELL(116, -1010, 20, 30), '#D99E76', 0.3);
  piece(ELL(0, -1010, 112, 132), '#EDBB93', 1);
  const hp = new Path2D(); hp.moveTo(-116, -1000); hp.bezierCurveTo(-140, -1200, 140, -1200, 116, -1000); hp.quadraticCurveTo(96, -1070, 20, -1072); hp.quadraticCurveTo(-60, -1095, -116, -1000); hp.closePath(); piece(hp, '#4A2E22', 0.7);
  for (const sd of [-1, 1]) { piece(ELL(sd * 40, -1010, 11, 15), '#2B1D17', 0, false); piece(CIR(sd * 40 + 3, -1015, 4), '#FFFFFF', 0, false); stroke([[sd * 24, -1048], [sd * 58, -1052]], '#4A2E22', 7); }
  stroke([[0, -1000], [-8, -965], [6, -962]], '#C98B66', 5);
  if (o.mouth === 'o') piece(ELL(0, -930, 16, 20), '#7A3A2E', 0, false); else { ctx.beginPath(); ctx.moveTo(-32, -935); ctx.quadraticCurveTo(0, -915, 32, -935); ctx.strokeStyle = '#7A3A2E'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke(); }
  if (o.sweat) { ctx.save(); ctx.globalAlpha = o.sweat; for (const [dx, dy] of [[-120, -1070], [128, -1040], [-96, -960]]) { const yy = dy + ((t * 60) % 40); piece(POLY([[dx, yy - 18], [dx + 10, yy], [dx, yy + 10], [dx - 10, yy]]), '#8FD0F0', 0, false); } ctx.restore(); }
  ctx.restore();
  // x-ray chest window with the heart (on the person's left = viewer's right)
  const wn = clamp(o.win || 0); if (wn > 0) {
    ctx.save(); ctx.globalAlpha = wn; const win = ELL(0, -680 + br, 150, 190);
    ctx.fillStyle = '#0B2238'; ctx.fill(win); ctx.save(); ctx.clip(win);
    ctx.strokeStyle = 'rgba(79,209,232,0.8)'; ctx.lineWidth = 6; for (let i = 0; i < 6; i++) { const yy = -820 + i * 46 + br; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, yy); ctx.quadraticCurveTo(sd * 120, yy - 10, sd * 160, yy + 40); ctx.stroke(); } }
    stroke([[0, -870 + br], [0, -500 + br]], 'rgba(79,209,232,0.9)', 14);
    const b = pulse(t, o.bpm ?? 70), k = (o.heart ?? 1) * 0.27 * (1 + b * 0.08);
    heartArt(28, -690 + br, k, { beat: b });
    ctx.restore(); ctx.save(); ctx.lineWidth = 8; ctx.strokeStyle = '#F7EFDC'; ctx.setLineDash([16, 10]); ctx.stroke(win); ctx.restore(); ctx.restore();
  }
  ctx.restore();
}

function burst(x, y, s, col = '#F2C14E', rot = 0) { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); const p = new Path2D(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = i % 2 ? 60 : 120; i ? p.lineTo(Math.cos(a) * r, Math.sin(a) * r) : p.moveTo(Math.cos(a) * r, Math.sin(a) * r); } p.closePath(); piece(p, col, 0.8); ctx.restore(); }

// ═══════════════ ANECHOIC ROOM KIT (new) ═══════════════
const BPM = 54, PER = 60 / BPM;
const mix2 = (a, b, k) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; };
const poly = (pts, fill, edge) => { ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.stroke(); } };
const lp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

// the wedge room is drawn once into an offscreen canvas (it never changes), then stamped
let ROOM = null;
function drawRoom() {
  const O = { l: -100, r: 1180, t: 60, b: 1960 }, I = { l: 270, r: 810, t: 560, b: 1160 };
  ctx.fillStyle = '#23262C'; ctx.fillRect(0, 0, W, H);
  const bands = (oa, ob, ia, ib, n, cA, cB, edge) => { for (let k = 0; k < n; k++) { const f = (j) => [lp(oa, ob, j), lp(ia, ib, j)]; const [o0, i0] = f(k / n), [om, im] = f((k + 0.5) / n), [o1, i1] = f((k + 1) / n); poly([o0, i0, im, om], cA, edge); poly([om, im, i1, o1], cB, edge); } };
  const E = 'rgba(247,239,220,0.35)';
  bands([O.l, O.t], [O.l, O.b], [I.l, I.t], [I.l, I.b], 9, '#A3A8B0', '#72777F', E);     // left wall
  bands([O.r, O.t], [O.r, O.b], [I.r, I.t], [I.r, I.b], 9, '#8B9098', '#5B6068', E);     // right wall
  bands([O.l, O.t], [O.r, O.t], [I.l, I.t], [I.r, I.t], 9, '#8A8F97', '#5E636B', E);     // ceiling
  // wire mesh floor
  poly([[O.l, O.b], [O.r, O.b], [I.r, I.b], [I.l, I.b]], '#1B1E23');
  ctx.strokeStyle = 'rgba(150,156,166,0.75)'; ctx.lineWidth = 3;
  for (let k = 0; k <= 14; k++) { const a = lp([O.l, O.b], [O.r, O.b], k / 14), b = lp([I.l, I.b], [I.r, I.b], k / 14); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); }
  for (let j = 1; j <= 9; j++) { const u = Math.pow(j / 10, 1.9), y = I.b + (O.b - I.b) * u, xl = I.l + (O.l - I.l) * u, xr = I.r + (O.r - I.r) * u; ctx.beginPath(); ctx.moveTo(xl, y); ctx.lineTo(xr, y); ctx.stroke(); }
  // back wall: tiles of wedges, every second tile turned 90 degrees
  for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) {
    const x = I.l + c * 90, y = I.t + r * 100, vert = (r + c) % 2 === 0;
    poly([[x, y], [x + 90, y], [x + 90, y + 100], [x, y + 100]], '#7A7F87', 'rgba(247,239,220,0.35)');
    for (let s = 0; s < 3; s++) {
      if (vert) { const w = 30; poly([[x + s * w, y], [x + s * w + w / 2, y], [x + s * w + w / 2, y + 100], [x + s * w, y + 100]], '#B0B5BC'); poly([[x + s * w + w / 2, y], [x + s * w + w, y], [x + s * w + w, y + 100], [x + s * w + w / 2, y + 100]], '#62676F'); }
      else { const h = 100 / 3; poly([[x, y + s * h], [x + 90, y + s * h], [x + 90, y + s * h + h / 2], [x, y + s * h + h / 2]], '#B0B5BC'); poly([[x, y + s * h + h / 2], [x + 90, y + s * h + h / 2], [x + 90, y + s * h + h], [x, y + s * h + h]], '#62676F'); }
    }
  }
  // ceiling lamp glow
  const g = ctx.createRadialGradient(540, 280, 20, 540, 560, 900); g.addColorStop(0, 'rgba(255,240,200,0.30)'); g.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.4; ctx.fillStyle = PAT; ctx.fillRect(0, 0, W, H); ctx.restore();
  const v = ctx.createRadialGradient(540, 900, 450, 540, 960, 1250); v.addColorStop(0, 'rgba(10,12,16,0)'); v.addColorStop(1, 'rgba(10,12,16,0.55)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
function roomBG(dim = 0) {
  if (!ROOM) { ROOM = document.createElement('canvas'); ROOM.width = W; ROOM.height = H; const prev = ctx; setCtx(ROOM.getContext('2d')); drawRoom(); setCtx(prev); }
  ctx.fillStyle = '#23262C'; ctx.fillRect(-600, -600, W + 1200, H + 1200); ctx.drawImage(ROOM, 0, 0);
  if (dim) { ctx.fillStyle = `rgba(10,12,16,${dim})`; ctx.fillRect(-600, -600, W + 1200, H + 1200); }
}
/** sound rings sent out on every beat from (x, y) */
function rings(x, y, t, col = '#F7EFDC', maxR = 420, n = 3, w = 9, bpm = BPM) {
  const per = 60 / bpm;
  for (let k = 0; k < n; k++) { const bt = Math.floor(t / per) - k; if (bt < 0) continue; const u = (t - bt * per) / (per * n); if (u < 0 || u > 1) continue;
    ctx.save(); ctx.globalAlpha = (1 - u) * 0.9; ctx.strokeStyle = col; ctx.lineWidth = w * (1 - u * 0.5); ctx.beginPath(); ctx.arc(x, y, 50 + eo(u) * maxR, 0, TAU); ctx.stroke(); ctx.restore(); }
}
/** the paper figure standing in the room */
function figureRoom(t, o = {}) {
  roomBG(o.dim || 0);
  piece(ELL(540, 1478, 190, 28), 'rgba(0,0,0,0.35)', 0, false);
  person(540, 1470, 0.78, { t, win: 1, heart: 1.7, bpm: BPM, mouth: o.mouth, sweat: o.sweat });
  if (o.rings !== 0) rings(562, 932, t, '#F7EFDC', o.maxR || 420);
}
function medal(x, y, s, txt) { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); piece(POLY([[-50, -170], [-10, -170], [20, -60], [-20, -60]]), '#3D5A80', 0.4); piece(POLY([[50, -170], [10, -170], [-20, -60], [20, -60]]), '#A8322D', 0.4); piece(CIR(0, 0, 80), '#C8952F', 0.8); piece(CIR(0, 0, 60), '#E0B04A', 0, false); text(txt, 0, 6, 64, '#5A3E12'); ctx.restore(); }

/** office building with a window that opens onto the wedge room. k = window open 0..1 */
function building(x, y, s, k, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  piece(RR(-300, -980, 600, 980, 18), '#C3CBD3', 1); piece(RR(-300, -1010, 600, 44, 14), '#8E9BA8', 0.6);
  for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) { if (r === 7 && (c === 1 || c === 2)) continue; const lit = R2(r * 5 + c) > 0.62; piece(RR(-250 + c * 128, -920 + r * 105, 92, 70, 8), lit ? '#F2D27A' : '#7C9AB0', 0.3, false); }
  if (k > 0) { const w = 330, h = 250 * k, wx = -165, wy = -236; ctx.save(); const cp = RR(wx, wy, w, h, 14); ctx.clip(cp); ctx.drawImage(ROOM, 160, 380, 760, 760 * 250 / 330, wx, wy, w, 250); ctx.restore(); ctx.strokeStyle = '#F7EFDC'; ctx.lineWidth = 8; ctx.stroke(cp); }
  piece(RR(-380, 0, 760, 40, 6), '#6A7A5A', 0.6);
  ctx.restore();
}
function skyDay(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#BFE3EE'); g.addColorStop(1, '#EAF4E2'); ctx.fillStyle = g; ctx.fillRect(-600, -600, W + 1200, H + 1200);
  if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = PAT; ctx.fillRect(-600, -600, W + 1200, H + 1200); ctx.restore();
  piece(CIR(880, 260, 90), '#F3D27A', 0.4);
  for (const [cx, cy, sc, sp] of [[200, 330, 1.2, 14], [700, 520, 0.9, -10]]) { const px = cx + Math.sin(t * 0.3 + cx) * 30 + t * sp * 0.2; piece(ELL(px, cy, 150 * sc, 50 * sc), '#FFFFFF', 0.5, false); piece(ELL(px - 70 * sc, cy - 30 * sc, 70 * sc, 44 * sc), '#FFFFFF', 0.3, false); piece(ELL(px + 60 * sc, cy - 36 * sc, 80 * sc, 50 * sc), '#FFFFFF', 0.3, false); }
  piece(POLY([[-600, 1500], [100, 1380], [600, 1470], [1100, 1400], [1700, 1500], [1700, 2500], [-600, 2500]]), '#A9C08A', 0.4, false);
}
/** decibel board. markers: [{ v, label, col, k, fill }] */
const DB = { top: 20, bot: -30 };
function dbScale(x, y, h, markers = [], zero = 1) {
  const yv = (v) => y + (DB.top - v) / (DB.top - DB.bot) * h;
  piece(RR(x - 85, y - 40, 170, h + 80, 30), '#F3E9D2', 1);
  ctx.save(); ctx.clip(RR(x - 85, y - 40, 170, h + 80, 30)); ctx.fillStyle = '#B9D3E6'; ctx.fillRect(x - 90, yv(0), 180, h + 100); ctx.restore();
  for (let v = DB.top; v >= DB.bot; v -= 10) { const yy = yv(v); stroke([[x + 20, yy], [x + 85, yy]], '#3A2A1E', v === 0 ? 8 : 4); text(String(v), x - 30, yy, 50, v === 0 ? '#A8322D' : '#3A2A1E'); }
  for (let v = DB.top - 5; v > DB.bot; v -= 10) stroke([[x + 50, yv(v)], [x + 85, yv(v)]], '#3A2A1E', 3);
  if (zero) stroke([[x - 85, yv(0)], [x + 85, yv(0)]], '#A8322D', 7);
  text('dB', x, y - 72, 56, '#F3E9D2');
  for (const m of markers) { if (m.k <= 0) continue; const yy = yv(m.v); ctx.save(); ctx.globalAlpha = Math.min(1, m.k * 2);
    stroke([[x - 85, yy], [x + 85 + 90 * m.k, yy]], m.col, 9);
    piece(POLY([[x + 85, yy], [x + 140, yy - 26], [x + 140, yy + 26]]), m.col, 0.5); ctx.restore();
    label(m.label, x + 400, yy + (m.dy || 0), m.k, 0.02, m.size || 46, m.fill || '#FBF6E8', m.tc || '#3A2A1E'); }
  return yv;
}
function earthIcon(x, y, s) { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); piece(CIR(0, 0, 110), '#4A86B8', 0.8); ctx.save(); ctx.clip(CIR(0, 0, 110)); piece(ELL(-40, -30, 54, 40, 0.5), '#6FA05A', 0, false); piece(ELL(50, 40, 40, 52, -0.3), '#6FA05A', 0, false); piece(ELL(-20, 70, 30, 20, 0), '#6FA05A', 0, false); ctx.restore(); ctx.restore(); }
function plaque(x, y, s, txt, sub) { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); piece(POLY([[-130, 120], [-60, 360], [0, 300], [60, 360], [130, 120]]), '#A8322D', 0.6); piece(CIR(0, 0, 240), '#C8952F', 1); piece(CIR(0, 0, 200), '#E0B04A', 0, false); ctx.strokeStyle = '#8A6420'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 214, 0, TAU); ctx.stroke(); text(txt, 0, -14, 150, '#5A3E12'); if (sub) text(sub, 0, 96, 46, '#5A3E12'); ctx.restore(); }
/** wedge absorber wall, top view: big paper wedges pointing left, sound arcs fade out inside them */
function absorberWall(t, k) {
  plain('#2A2E35');
  const x0 = 560, n = 6, hh = 1200 / n;
  piece(RR(900, 300, 400, 1400, 0), '#5E636B', 0.6, false);
  for (let i = 0; i < n; i++) { const y = 360 + i * hh; piece(POLY([[1000, y], [x0, y + hh / 2], [1000, y + hh]]), i % 2 ? '#A9AEB6' : '#8E939B', 0.8); piece(POLY([[1000, y + 6], [x0 + 60, y + hh / 2], [1000, y + hh / 2]]), 'rgba(255,255,255,0.14)', 0, false); stroke([[1000, y], [x0, y + hh / 2], [1000, y + hh]], 'rgba(30,32,38,0.7)', 5); }
  const sx = 90, sy = 960;
  for (let j = 0; j < 4; j++) { const r = ((t * 0.5 + j / 4) % 1) * 620 + 40, a = Math.max(0, 1 - Math.max(0, (sx + r - 480)) / 300);
    ctx.save(); ctx.globalAlpha = a * k; ctx.strokeStyle = '#F7EFDC'; ctx.lineWidth = 10 * a + 2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(sx, sy, r, -0.75, 0.75); ctx.stroke(); ctx.restore(); }
  burst(sx, sy, 0.5 * k, '#F2C14E', t);
}
/** an arm cutaway: skin window onto a vein with red cells rushing */
function veinArm(t, k) {
  ctx.save(); ctx.translate(540, 940); ctx.rotate(-0.12);
  piece(RR(-640, -190, 1280, 380, 190), '#EDBB93', 1.2); piece(RR(-640, -190, 1280, 70, 36), 'rgba(255,255,255,0.12)', 0, false);
  const win = ELL(0, 0, 440 * k, 150 * k); ctx.fillStyle = '#5A2A30'; ctx.fill(win);
  ctx.save(); ctx.clip(win); ctx.fillStyle = '#7C3A40'; ctx.fillRect(-460, -160, 920, 320);
  for (let i = 0; i < 6; i++) stroke([[-460, -120 + i * 50], [0, -100 + i * 50 + Math.sin(i) * 14], [460, -120 + i * 50]], 'rgba(240,200,180,0.18)', 10);
  piece(RR(-470, -62, 940, 124, 62), '#3B4F86', 0.6);
  piece(RR(-470, -50, 940, 36, 18), 'rgba(160,190,240,0.28)', 0, false);
  for (let i = 0; i < 16; i++) { const u = ((t * 0.9 + i / 16) % 1), px = -450 + u * 900, py = -20 + (R2(i + 3) - 0.5) * 70; ctx.save(); ctx.translate(px, py); piece(ELL(0, 0, 30, 24, 0), '#C8262E', 0.3, false); ctx.fillStyle = '#8E1A22'; ctx.beginPath(); ctx.ellipse(0, 0, 13, 9, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  for (let i = 0; i < 5; i++) { const u = ((t * 0.9 + i / 5) % 1), px = -450 + u * 900; stroke([[px - 70, 78], [px - 20, 78]], 'rgba(255,255,255,0.7)', 6); }
  ctx.restore(); ctx.lineWidth = 8; ctx.strokeStyle = '#F7EFDC'; ctx.setLineDash([16, 10]); ctx.stroke(win); ctx.setLineDash([]);
  ctx.restore();
}
/** skull from the front with a scalp cap sliding across it. sl = -1..1 */
function skullScalp(x, y, s, sl, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const sk = new Path2D(); sk.moveTo(-210, 40); sk.bezierCurveTo(-250, -300, 250, -300, 210, 40); sk.bezierCurveTo(200, 120, 150, 140, 130, 190); sk.lineTo(90, 280); sk.quadraticCurveTo(0, 310, -90, 280); sk.lineTo(-130, 190); sk.bezierCurveTo(-150, 140, -200, 120, -210, 40); sk.closePath();
  piece(sk, '#EFE6CF', 1);
  stroke([[-120, -170], [-40, -240], [40, -180], [120, -230]], 'rgba(120,100,70,0.5)', 5);
  piece(ELL(-82, 20, 56, 48, 0.1), '#2A2522', 0, false); piece(ELL(82, 20, 56, 48, -0.1), '#2A2522', 0, false);
  piece(POLY([[0, 70], [-26, 140], [0, 128], [26, 140]]), '#2A2522', 0, false);
  piece(RR(-80, 200, 160, 52, 14), '#FBF6E8', 0, false); for (let i = 1; i < 6; i++) stroke([[-80 + i * 26.6, 202], [-80 + i * 26.6, 250]], '#B5AA90', 3);
  // the scalp: hair-covered skin cap over the top of the skull, slides side to side
  ctx.save(); ctx.translate(sl * 38, 0);
  const cap = new Path2D(); cap.moveTo(-232, 24); cap.bezierCurveTo(-290, -330, 290, -330, 232, 24); cap.quadraticCurveTo(190, -70, 110, -100); cap.quadraticCurveTo(0, -60, -110, -100); cap.quadraticCurveTo(-190, -70, -232, 24); cap.closePath();
  piece(cap, '#EDBB93', 1.2); ctx.save(); ctx.clip(cap); piece(RR(-300, -340, 600, 190, 60), '#4A2E22', 0, false); for (let i = 0; i < 18; i++) stroke([[-250 + i * 28, -230], [-240 + i * 28 + sl * 6, -120 + (i % 3) * 10]], 'rgba(120,80,56,0.5)', 4); ctx.restore();
  ctx.restore(); ctx.restore();
}
function qBubble(x, y, s, t) { if (s <= 0) return; ctx.save(); ctx.translate(x, y + Math.sin(t * 2.4) * 8); ctx.scale(s, s); piece(ELL(0, 0, 150, 110), '#FBF6E8', 1); piece(POLY([[-40, 90], [-10, 160], [30, 100]]), '#FBF6E8', 0.4, false); text('?', 0, 6, 150, '#A8322D'); ctx.restore(); }

// ═══════════════ SHOTS ═══════════════
export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (w, i) => Wd(w, i) - cut(i);
  const tag = (lt, a, d = 0.3) => (lt > a ? eob(seg(lt, a, a + d)) : 0);
  const beat = (t0, n, gain = 0.4) => { const k0 = Math.ceil(t0 / PER); for (let k = 0; k < n; k++) cue((k0 + k) * PER, 'heartbeat', { gain }); };
  const GOLD = '#FBF6E8', RED = '#C8322B', BLUE = '#2E5A8A';

  // 1 · quietest room on Earth, the loudest thing is you (frame 0 = figure in wedge room, heart already pulsing)
  { const st = 0, lo = at('loudest', 0), yo = at('you', 0);
    add({ id: 'S01', at: st, cam: [540, 960], zoom: 0.1, note: 'paper figure in the wedge-walled room, heart pulsing in the chest window from frame 0, sound rings leave the chest; hook text; LOUDEST THING and YOU tags', draw(lt, d, t) {
      figureRoom(t, { maxR: lt > lo ? 600 : 420 });
      const hk = lt < 2.4 ? 1 : 1 - seg(lt, 2.4, 2.7); if (hk > 0) label('BELOW ZERO DECIBELS', 540, 250, hk, -0.03, 54, GOLD, RED);
      label('THE LOUDEST THING', 800, 660, tag(lt, lo), 0.03, 44); label('YOU', 800, 1150, tag(lt, yo), -0.03, 80, GOLD, RED);
      if (lt > yo) { ctx.save(); ctx.globalAlpha = tag(lt, yo); stroke([[690, 1130], [640, 1000]], '#F7EFDC', 8); ctx.restore(); }
    } });
    beat(0, 3, 0.45); cue(lo, 'pop', { gain: 0.4 }); cue(yo - 0.1, 'thud', { gain: 0.5 }); }

  // 2 · a room at Microsoft in Redmond ... Guinness record, quietest place on the planet
  { const st = cut(1), ms = at('microsoft', 1), rd = at('redmond', 1), gu = at('guinness', 1);
    add({ id: 'S02', at: st, cam: [540, 960], zoom: 0.06, note: 'paper office building; a window opens onto the wedge room; MICROSOFT and REDMOND slips', draw(lt, d, t) {
      skyDay(t); building(540, 1500, 1.05, eio(seg(lt, ms - 0.2, ms + 0.6)), t);
      label('A ROOM AT MICROSOFT', 540, 250, tag(lt, ms - 0.1), -0.03, 52); label('REDMOND', 820, 520, tag(lt, rd), 0.04, 50, GOLD, BLUE);
    } });
    cue(st, 'whoosh', { gain: 0.35 }); cue(st + ms + 0.2, 'slide', { dur: 0.8, gain: 0.3 }); cue(st + rd, 'pop', { gain: 0.4 });
    const g0 = gu - 0.1 + st; const gt = (gu + st) ;
    add({ id: 'S02b', at: Wd('guinness', 1) - 0.15, cam: [540, 900], zoom: 0.06, note: 'gold medal with GUINNESS RECORD and QUIETEST PLACE ON THE PLANET slips', draw(lt, d, t) {
      const t0 = Wd('guinness', 1) - 0.15, q = Wd('quietest', 1) - t0, pl = Wd('planet', 1) - t0;
      roomBG(0.55); ctx.save(); ctx.translate(540, 900); const bob = Math.sin(t * 2) * 8; ctx.translate(0, bob); medal(0, 0, 2.6 * (0.5 + 0.5 * eob(seg(lt, 0, 0.35))), '1'); ctx.restore();
      label('GUINNESS RECORD', 540, 420, tag(lt, 0.25), -0.03, 58, GOLD, RED); label('QUIETEST PLACE', 540, 1330, tag(lt, q), 0.03, 54); label('ON THE PLANET', 540, 1440, tag(lt, pl), -0.02, 50, GOLD, BLUE);
    } });
    cue(Wd('guinness', 1) - 0.15, 'whoosh', { gain: 0.35 }); cue(Wd('guinness', 1) + 0.3, 'sparkle', { dur: 0.8, gain: 0.35 }); cue(Wd('quietest', 1), 'tock', { gain: 0.35 }); }

  // 3 · verified in 2015, about minus twenty decibels, below zero
  { const st = cut(2), f = at('fifteen', 2), bg = at('background', 2), mi = at('minus', 2), be = at('below', 2);
    add({ id: 'S03', at: st, cam: [540, 920], zoom: 0.06, note: 'gold 2015 plaque on the dim wedge wall, VERIFIED slip', draw(lt, d, t) {
      roomBG(0.5); plaque(540, 880, 1.7 * (0.55 + 0.45 * eob(seg(lt, 0.0, 0.5))) * (1 + 0.05 * Math.sin(t * 5) * seg(lt, f, f + 0.3)), '2015', ''); label('GUINNESS VERIFIED IT', 540, 330, tag(lt, 0.1), -0.03, 52);
    } });
    cue(st, 'whoosh', { gain: 0.35 }); cue(st + f - 0.3, 'slam', { gain: 0.45 });
    const t1 = Wd('background', 2) - 0.2;
    add({ id: 'S03b', at: t1, cam: [540, 900], zoom: 0.05, note: 'decibel board: marker slides down past 0 to about -20; BELOW ZERO slip', draw(lt, d, t) {
      const b0 = Wd('background', 2) - t1, m0 = Wd('minus', 2) - t1, z0 = Wd('below', 2) - t1;
      plain('#2E343C'); const v = lerp(10, -20, eio(seg(lt, m0 - 0.2, m0 + 1.3)));
      dbScale(330, 380, 1100, [{ v, label: lt > m0 - 0.2 ? `ABOUT ${Math.round(v)} dB`.replace('ABOUT -', 'ABOUT -') : 'BACKGROUND NOISE', col: '#C8322B', k: tag(lt, 0.1), size: 58, fill: GOLD, tc: RED }]);
      label('BELOW ZERO', 760, 1500, tag(lt, z0), -0.03, 64, GOLD, BLUE);
    } });
    cue(t1, 'whoosh', { gain: 0.35 }); cue(Wd('minus', 2), 'slide', { dur: 1.0, gain: 0.3 }); cue(Wd('below', 2), 'thud', { gain: 0.5 }); }

  // 4 · old record minus thirteen, this room about minus twenty
  { const st = cut(3), ol = at('old', 3), th = at('thirteen', 3), me = at('measured', 3), tw = at('twenty', 3);
    add({ id: 'S04', at: st, cam: [540, 900], zoom: 0.05, note: 'same board: grey flag at -13 for the old record, then the red flag slides down to about -20', draw(lt, d, t) {
      plain('#2E343C'); const v2 = lerp(-13, -20, eio(seg(lt, me, tw + 0.3)));
      dbScale(330, 380, 1100, [{ v: -13, label: 'OLD RECORD -13', col: '#8E939B', k: tag(lt, ol + 0.1), size: 54, fill: '#E6E0D0' }, { v: v2, label: 'THIS ROOM ABOUT -20', col: '#C8322B', k: tag(lt, me - 0.2), size: 54, fill: GOLD, tc: RED }]);
      label('7 dB QUIETER', 760, 1500, 0, 0, 40);
    } });
    cue(st, 'whoosh', { gain: 0.35 }); cue(st + ol + 0.1, 'tock', { gain: 0.4 }); cue(st + me, 'slide', { dur: 0.8, gain: 0.3 }); cue(st + tw + 0.3, 'pop', { gain: 0.45 }); }

  // 5 · wedge shaped sound absorbers take the vibrations and dampen them
  { const st = cut(4), we = at('wedge', 4), vi = at('vibrations', 4), da = at('dampen', 4);
    add({ id: 'S05', at: st, cam: [640, 960], zoom: 0.06, note: 'top view of big paper wedges; a sound burst on the left sends arcs that fade as they enter the wedges', draw(lt, d, t) {
      absorberWall(t, 1);
      label('WEDGE SHAPED ABSORBERS', 540, 250, tag(lt, we - 0.2), -0.03, 50); label('VIBRATIONS IN THE AIR', 400, 1470, tag(lt, vi), 0.03, 44, GOLD, BLUE); label('DAMPENED', 760, 1250, tag(lt, da), -0.03, 60, GOLD, RED);
    } });
    cue(st, 'whoosh', { gain: 0.35 }); cue(st + we, 'pop', { gain: 0.4 }); cue(st + vi, 'bubbles', { dur: 1.2, gain: 0.3 }); cue(st + da, 'plop', { gain: 0.45 }); }

  // 6 · once the sound is gone, visitors report you hear your own body
  { const st = cut(5), go = at('gone', 5), vr = at('visitors', 5), re = at('report', 5), bo = at('body', 5);
    add({ id: 'S06', at: st, cam: [540, 960], zoom: 0.08, note: 'figure in the room, wall dimmed as the sound goes; VISITORS REPORT slip; dashed lines from heart to ears with YOUR OWN BODY', draw(lt, d, t) {
      figureRoom(t, { dim: 0.15 * seg(lt, go - 0.3, go + 0.5), maxR: 520 });
      if (lt > bo - 0.5) { ctx.save(); ctx.globalAlpha = tag(lt, bo - 0.5); ctx.setLineDash([18, 14]); ctx.lineDashOffset = -t * 40; stroke([[562, 900], [640, 720], [620, 690]], '#F7EFDC', 7); stroke([[562, 900], [450, 760], [455, 700]], '#F7EFDC', 7); ctx.setLineDash([]); ctx.restore(); }
      label('SOUND GONE', 300, 360, tag(lt, go), -0.04, 50); label('VISITORS REPORT', 760, 300, tag(lt, vr), 0.03, 54, GOLD, RED); label('YOUR OWN BODY', 540, 1560, tag(lt, bo), -0.02, 52, GOLD, BLUE);
    } });
    cue(st, 'whoosh', { gain: 0.35 }); cue(st + go, 'sizzle', { dur: 0.8, gain: 0.25 }); cue(st + vr, 'pop', { gain: 0.4 }); beat(st + bo - 0.2, 3, 0.4); }

  // 7 · blood rushing through veins, scalp moving across the skull
  { const st = cut(6), bl = at('blood', 6), ve = at('veins', 6);
    add({ id: 'S07', at: st, cam: [540, 940], zoom: 0.06, note: 'giant paper arm with a window onto a blue vein, red cells rushing; BLOOD RUSHING THROUGH VEINS', draw(lt, d, t) {
      plain('#E7DCC4'); veinArm(t, eio(seg(lt, 0.0, 0.5)));
      label('BLOOD RUSHING', 540, 380, tag(lt, bl), -0.03, 64, GOLD, RED); label('THROUGH THEIR VEINS', 540, 1360, tag(lt, ve), 0.03, 52, GOLD, BLUE);
    } });
    cue(st, 'whoosh', { gain: 0.35 }); cue(st + bl, 'zip', { gain: 0.4 }); cue(st + ve + 0.2, 'bubbles', { dur: 1.2, gain: 0.3 });
    const t1 = Wd('scalp', 6) - 0.3;
    add({ id: 'S07b', at: t1, cam: [540, 930], zoom: 0.06, note: 'front view of a paper skull; the hairy scalp cap slides side to side over it; SCALP MOVING ACROSS THE SKULL', draw(lt, d, t) {
      const sc = Wd('scalp', 6) - t1, sk = Wd('skull', 6) - t1;
      plain('#2E343C'); skullScalp(540, 960, 2.0 * eob(seg(lt, 0, 0.35)), Math.sin(t * 4.2));
      label('SCALP MOVING', 540, 300, tag(lt, sc), -0.03, 62, GOLD, RED); label('ACROSS THE SKULL', 540, 1560, tag(lt, sk - 0.2), 0.03, 52);
      if (lt > sc) { ctx.save(); ctx.globalAlpha = tag(lt, sc); stroke([[150, 420], [60, 420]], '#F7EFDC', 9); stroke([[930, 420], [1020, 420]], '#F7EFDC', 9); ctx.restore(); }
    } });
    cue(t1, 'whoosh', { gain: 0.35 }); cue(Wd('scalp', 6), 'boing', { gain: 0.35 }); cue(Wd('skull', 6), 'tock', { gain: 0.4 }); }

  // 8 · the noise your own body makes quickly becomes disconcerting
  { const st = cut(7), no = at('noise', 7), qu = at('quickly', 7), di = at('disconcerting', 7);
    add({ id: 'S08', at: st, cam: [540, 880], zoom: 0.08, note: 'figure close: mouth o, sweat drops, rings from the chest and the head overlap; DISCONCERTING', draw(lt, d, t) {
      roomBG(0.1); ctx.save(); view(540, 900, 1.45); ctx.translate(540 - 540, 0);
      piece(ELL(540, 1478, 190, 28), 'rgba(0,0,0,0.35)', 0, false);
      person(540, 1470, 0.78, { t, win: 1, heart: 1.7, bpm: BPM, mouth: lt > qu ? 'o' : '', sweat: seg(lt, qu, qu + 0.8) });
      const sp = seg(lt, no, no + 0.4); rings(562, 932, t, '#F7EFDC', 520 * (1 + sp * 0.4)); if (sp > 0) rings(540, 690, t + 0.5, '#E8C060', 420, 3, 8);
      ctx.restore();
      label('THE NOISE YOU MAKE', 540, 250, tag(lt, no), -0.03, 52); label('DISCONCERTING', 540, 1500, tag(lt, di - 0.1), 0.03, 70, GOLD, RED);
    } });
    cue(st, 'whoosh', { gain: 0.35 }); cue(st + no, 'pop', { gain: 0.4 }); beat(st + qu, 2, 0.45); cue(st + di - 0.1, 'boing', { gain: 0.4 }); }

  // 9 · limit about minus twenty three, this room gets amazingly close
  { const st = cut(8), li = at('limit', 8), pl = at('planet', 8), mi = at('minus', 8), am = at('amazingly', 8), cl = at('close', 8);
    add({ id: 'S09', at: st, cam: [540, 900], zoom: 0.05, note: 'board again: red floor line at -23 for the planet limit with a paper Earth; the -20 flag sits just above it', draw(lt, d, t) {
      plain('#2E343C'); const yv = dbScale(330, 380, 1100, [{ v: -23, label: 'THE LIMIT ABOUT -23', dy: 48, col: '#E8C060', k: tag(lt, mi - 0.2), size: 54, fill: GOLD, tc: '#8A5A00' }, { v: -20, label: 'THIS ROOM ABOUT -20', dy: -34, col: '#C8322B', k: tag(lt, am - 0.3), size: 54, fill: GOLD, tc: RED }]);
      earthIcon(830, 360, tag(lt, pl)); label('HOW QUIET OUR PLANET CAN GET', 540, 170, tag(lt, li - 0.1), -0.02, 40);
      label('SO CLOSE', 780, 1500, tag(lt, cl), 0.03, 68, GOLD, RED);
    } });
    cue(st, 'whoosh', { gain: 0.35 }); cue(st + li, 'tock', { gain: 0.4 }); cue(st + pl, 'pop', { gain: 0.4 }); cue(st + mi, 'slide', { dur: 0.7, gain: 0.3 }); cue(st + am - 0.3, 'tock', { gain: 0.4 }); cue(st + cl, 'thud', { gain: 0.5 }); }

  // 10 · which sound would you notice first? (loops back to frame 0)
  { const st = cut(9), wk = at('walked', 9), wh = at('which', 9), no = at('notice', 9);
    add({ id: 'S10', at: st, cam: [540, 960], zoom: 0.1, note: 'the figure stands in the wedge room again, heart pulsing, a big question mark bubble over the head; the same picture as frame 0', draw(lt, d, t) {
      figureRoom(t, { mouth: '' }); qBubble(540, 400, eob(seg(lt, wh - 0.2, wh + 0.3)), t);
      label('IF YOU WALKED IN TONIGHT', 540, 1560, tag(lt, wk), -0.02, 46); label('WHICH SOUND FIRST?', 540, 180, tag(lt, no - 0.4), 0.03, 52, GOLD, RED);
    } });
    cue(st, 'whoosh', { gain: 0.35 }); cue(st + wk, 'pop', { gain: 0.4 }); beat(st + wh, 3, 0.4); cue(st + no, 'boing', { gain: 0.35 }); }

  return { shots: S, cues: CUES };
}
