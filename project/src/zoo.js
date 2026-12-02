// Shared drawing kit for TINY ANIMALS THAT SCARE OFF GIANTS: birds, orca, pilot whale, sea, plus helpers.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { piece, RR, CIR, ELL, POLY, pin } from './kit.js';
const R2 = (i) => { const v = Math.sin(i * 91.7 + 17.3) * 43758.5453; return v - Math.floor(v); };
function stroke(pts, col, w) { ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
function curve(x0, y0, cx, cy, x1, y1, col, w) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke(); }
function mixCol(a, b, t) { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; }
function mixHex(a, b, k) { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); }
let GR = null;
function grain(a = 0.15) { if (!GR) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${rnd(i) > 0.5 ? '255,255,255' : '60,40,20'},${0.08 + rnd(i + 1) * 0.12})`; g.fillRect(rnd(i + 2) * 256, rnd(i + 3) * 256, 1 + rnd(i + 4) * 2, 1 + rnd(i + 5) * 2); } GR = ctx.createPattern(c, 'repeat'); } ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = GR; ctx.fillRect(-800, -800, W + 1600, H + 1600); ctx.restore(); }
// ═══════════════ BIRD KIT ═══════════════
const PAL = {
  cowM: { back: '#24222A', belly: '#26242C', head: '#5E4430', wing: '#2A2830', wingEdge: '#44505E', tail: '#222028', bill: '#2B2725', leg: '#3A3434' },
  cowF: { back: '#7D6C5B', belly: '#A6927C', head: '#857261', wing: '#6E5E4E', wingEdge: '#A2927E', tail: '#6A5A4A', bill: '#4A423C', leg: '#4A403A', throat: '#B5A592', bar: 'rgba(80,60,45,0.5)' },
  reed: { back: '#9C7C55', belly: '#EEDDBE', head: '#95754E', wing: '#8C6E4A', wingEdge: '#BC9C74', tail: '#8A6A46', bill: '#5A4A3A', leg: '#A08C70', throat: '#F6EBD6' },
  proth: { back: '#B4A43A', belly: '#F2C230', head: '#F4C431', wing: '#7D8898', wingEdge: '#B2BCCA', tail: '#7A8494', bill: '#1E1C1C', leg: '#5A5A62', throat: '#F6CB3A' },
  cuck: { back: '#78808A', belly: '#F2EFE6', head: '#7C848E', wing: '#68707A', wingEdge: '#9098A2', tail: '#4E5560', bill: '#2E2A2A', leg: '#E8B630', throat: '#A2AAB4', bar: 'rgba(40,44,52,0.75)' },
  juv: { back: '#76593F', belly: '#E8DCC6', head: '#76593F', wing: '#6A4F38', wingEdge: '#D2AE84', tail: '#5E4A3A', bill: '#3A302A', leg: '#E8B630', throat: '#D8C8AE', bar: 'rgba(70,48,32,0.75)' },
};
/** side view bird facing right. origin = body centre, body ~260 long at s=1, feet at y ~ +146.
 o = { pal, bill: thin|cone|cuckoo, tail, graduated, tailSpots, barred, streaked, sheen, super, eyeRing, nape, zygo, wing 0..1 (raise), head (rad), gape 0..1, gapeCol, lean, flip, noLegs } */
function bird(x, y, s, o = {}) {
  const P = o.pal;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s); ctx.rotate(o.lean || 0);
  const leg = (dx, far) => {
    const c = far ? mixCol(P.leg, '#000000', 0.3) : P.leg, kx = dx - 4, ky = 96, fx = dx - 12, fy = 134;
    stroke([[dx, 50], [kx, ky]], c, 10); stroke([[kx, ky], [fx, fy]], c, 8);
    for (let i = 1; i < 4; i++) { const u = i / 4; stroke([[lerp(kx, fx, u) - 5, lerp(ky, fy, u)], [lerp(kx, fx, u) + 5, lerp(ky, fy, u) + 1]], 'rgba(0,0,0,0.25)', 2); }
    const toes = o.zygo ? [[32, 6], [24, 14], [-28, 6], [-20, 12]] : [[36, 4], [30, 12], [20, 16], [-28, 6]];
    toes.forEach(([a, b]) => { stroke([[fx, fy], [fx + a, fy + b]], c, 6); stroke([[fx + a, fy + b], [fx + a + Math.sign(a) * 7, fy + b + 5]], '#2A2420', 3); });
  };
  if (!o.noLegs) leg(-8, true);
  // tail: overlapping feathers with shafts
  const TL = o.tail || 150;
  ctx.save(); ctx.translate(-118, -20); ctx.rotate(0.2 + (o.tailUp || 0));
  for (let i = 0; i < 5; i++) {
    const len = TL * (o.graduated ? 1 - Math.abs(i - 2) * 0.14 : 1) * (o.fork ? 0.5 + 0.5 * Math.abs(i - 2) / 2 : 1);
    ctx.save(); ctx.rotate((i - 2) * (o.fork ? 0.11 : 0.05)); const f = new Path2D(); f.moveTo(0, -13); f.lineTo(-len, -15); f.quadraticCurveTo(-len - 20, 0, -len, 15); f.lineTo(0, 13); f.closePath();
    piece(f, i % 2 ? P.tail : mixCol(P.tail, '#000000', 0.14), 0.35); if (o.tailTip) piece(ELL(-len + 4, 0, 22, 15), o.tailTip, 0, false); stroke([[0, 0], [-len - 6, 0]], 'rgba(0,0,0,0.25)', 2);
    if (o.tailSpots) { for (let k = 1; k < 6; k++) piece(CIR(-len * k / 6, i % 2 ? 6 : -6, 5), '#F4F1EA', 0, false); piece(ELL(-len - 4, 0, 10, 12), '#F4F1EA', 0, false); }
    ctx.restore();
  }
  ctx.restore();
  if (o.span) openWing(o, true);
  // body
  const body = new Path2D(); body.moveTo(92, -58); body.bezierCurveTo(40, -88, -60, -82, -126, -32); body.lineTo(-130, -4); body.bezierCurveTo(-92, 40, -30, 80, 40, 72); body.bezierCurveTo(100, 64, 130, 20, 120, -18); body.bezierCurveTo(116, -40, 106, -52, 92, -58); body.closePath();
  piece(body, P.back, 1);
  ctx.save(); ctx.clip(body);
  const bel = ELL(22, 48, 132, 56, -0.12); piece(bel, P.belly, 0, false);
  if (P.throat) piece(ELL(100, 6, 44, 40), P.throat, 0, false);
  ctx.save(); ctx.clip(bel);
  if (o.barred) for (let i = 0; i < 12; i++) { const yy = 2 + i * 9.5; ctx.beginPath(); for (let xx = -110; xx <= 140; xx += 10) { const v = yy + Math.sin(xx / 14 + i) * 2.5; xx === -110 ? ctx.moveTo(xx, v) : ctx.lineTo(xx, v); } ctx.strokeStyle = P.bar; ctx.lineWidth = 3.4; ctx.stroke(); }
  if (o.streaked) for (let i = 0; i < 40; i++) { const sx = -90 + R2(i) * 220, sy = 10 + R2(i + 4) * 90; stroke([[sx, sy], [sx - 6, sy + 12]], P.bar, 3); }
  ctx.restore();
  for (let i = 0; i < 26; i++) { const sx = -110 + R2(i + 11) * 220, sy = -70 + R2(i + 13) * 60; ctx.beginPath(); ctx.arc(sx, sy, 10, 0.2, Math.PI - 0.2); ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 2; ctx.stroke(); }
  if (o.sheen) for (let i = 0; i < 6; i++) curve(-90 + i * 30, -60 + (i % 2) * 10, -70 + i * 30, -76, -40 + i * 30, -60, 'rgba(110,160,170,0.45)', 3);
  ctx.restore();
  if (o.span) openWing(o, false); else {
  // folded wing: primaries under, coverts on top, pale feather edges
  ctx.save(); ctx.translate(58, -40); ctx.rotate(-(o.wing || 0) * 1.5);
  for (let i = 5; i >= 0; i--) { const len = (o.wingLen || 128) - i * 11; ctx.save(); ctx.translate(-70 + i * 7, 6 + i * 3); ctx.rotate(0.06 + i * 0.03); const f = new Path2D(); f.moveTo(0, -10); f.lineTo(-len, -6); f.quadraticCurveTo(-len - 16, 2, -len, 9); f.lineTo(0, 10); f.closePath(); piece(f, i % 2 ? P.wing : mixCol(P.wing, '#000000', 0.16), 0.3); stroke([[-4, 0], [-len, 1]], 'rgba(255,255,255,0.16)', 2); ctx.restore(); }
  const cv = new Path2D(); cv.moveTo(10, -8); cv.bezierCurveTo(-30, -32, -120, -26, -152, 6); cv.bezierCurveTo(-110, 34, -30, 36, 10, 14); cv.closePath(); piece(cv, P.wing, 0.6);
  ctx.save(); ctx.clip(cv); for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) { const fx = -10 - k * 20 - r * 8, fy = -16 + r * 14; ctx.beginPath(); ctx.arc(fx, fy, 12, 0.3, Math.PI - 0.3); ctx.strokeStyle = P.wingEdge; ctx.lineWidth = 3; ctx.stroke(); } ctx.restore();
  ctx.restore();
  }
  // head
  ctx.save(); ctx.translate(96, -62); ctx.rotate(o.head || 0);
  const hd = CIR(0, 0, 44); piece(hd, P.head, 0.8);
  ctx.save(); ctx.clip(hd); if (P.throat) piece(ELL(22, 36, 38, 26), P.throat, 0, false); if (o.nape) piece(ELL(-36, -8, 14, 20), o.nape, 0, false); ctx.restore();
  if (o.super) curve(-10, -22, 16, -32, 42, -18, o.super, 6);
  if (o.eyeRing) piece(CIR(20, -8, 13), o.eyeRing, 0, false);
  piece(CIR(20, -8, 9), '#15110E', 0, false); piece(CIR(17, -11, 3), '#FFFFFF', 0, false);
  const g = o.gape || 0, bt = o.bill || 'thin';
  const B = bt === 'hook' ? { up: [[32, -16], [72, -16], [100, 6], [84, 22], [72, 6], [38, 4]], lo: [[38, 4], [78, 8], [34, 18]] } : bt === 'cone' ? { up: [[30, -20], [86, -3], [32, 2]], lo: [[32, 2], [82, 0], [30, 18]] }
    : bt === 'cuckoo' ? { up: [[34, -12], [64, -10], [92, 4], [38, 2]], lo: [[38, 2], [86, 5], [36, 11]] }
    : { up: [[36, -10], [98, -2], [38, 1]], lo: [[38, 1], [94, 1], [36, 9]] };
  if (g > 0) { const a = g * 0.75, tip = B.lo[1], rt = [36 + (tip[0] - 36) * Math.cos(a) - (tip[1] - 2) * Math.sin(a), 2 + (tip[0] - 36) * Math.sin(a) + (tip[1] - 2) * Math.cos(a)]; piece(POLY([[32, 0], B.up[B.up.length - 2], rt]), o.gapeCol || '#C8463A', 0, false); }
  piece(POLY(B.up), P.bill, 0.3);
  ctx.save(); ctx.translate(36, 2); ctx.rotate(g * 0.75); piece(POLY(B.lo.map(([a, b]) => [a - 36, b - 2])), mixCol(P.bill, '#FFFFFF', bt === 'thin' ? 0.25 : 0.1), 0.3); ctx.restore();
  if (g > 0 && o.flange) piece(CIR(34, 2, 9), o.flange, 0, false);
  ctx.restore();
  if (!o.noLegs) leg(12, false);
  ctx.restore();
}

/** open flying wing for bird(): o.span = wing length px, o.flapA = angle (0 = straight up, + = forward/down), o.pal */
function openWing(o, far) {
  const P = o.pal, Lw = o.span, a = (o.flapA || 0) * (far ? 0.82 : 1);
  ctx.save(); ctx.translate(far ? 40 : 60, -50); ctx.rotate(a); if (far) ctx.scale(0.9, 0.95);
  const col = far ? mixCol(P.wing, '#000000', 0.25) : P.wing;
  const w = new Path2D(); w.moveTo(34, 6); w.bezierCurveTo(30, -Lw * 0.4, 0, -Lw * 0.85, -34, -Lw);
  const nf = 6; for (let i = 0; i <= nf; i++) { const u = i / nf; w.lineTo(lerp(-34, -150, u) - 6, lerp(-Lw, -6, u * u) + (i % 2 ? 14 : 0)); }
  w.lineTo(-120, 20); w.lineTo(30, 24); w.closePath(); piece(w, col, far ? 0.4 : 0.9);
  ctx.save(); ctx.clip(w); for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) { const fx = 6 - k * 24 - r * 3, fy = -Lw * 0.15 - r * Lw * 0.19 + k * 6; ctx.beginPath(); ctx.arc(fx, fy, 15, 0.3, Math.PI - 0.3); ctx.strokeStyle = P.wingEdge; ctx.lineWidth = 3; ctx.stroke(); } 
  for (let i = 1; i < 6; i++) stroke([[-30 - i * 16, -Lw * (1 - i * 0.12)], [-70 - i * 8, 10]], 'rgba(0,0,0,0.22)', 2); ctx.restore();
  ctx.restore();
}
/** world point of a bird's bill tip (ignores lean) */
function billTip(x, y, s, o = {}) { const a = o.head || 0, wx = 96 + 96 * Math.cos(a) + 2 * Math.sin(a), wy = -62 + 96 * Math.sin(a) - 2 * Math.cos(a); return [x + (o.flip ? -1 : 1) * wx * s, y + wy * s]; }
function blueWater(t, o = {}) {
  const dp = o.depth ?? 0.2;
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mixHex('#4FB4D6', '#0A2236', dp)); g.addColorStop(0.5, mixHex('#1F78A0', '#07182A', dp)); g.addColorStop(1, mixHex('#0E3F63', '#030A12', Math.min(1, dp + 0.35))); ctx.fillStyle = g; ctx.fillRect(-800, -800, W + 1600, H + 1600);
  grain(0.15);
  const bm = o.beams ?? 1, bx = o.bx ?? 900;
  if (bm > 0) for (let i = 0; i < 7; i++) {
    const x0 = bx - 800 + i * 250 + Math.sin(t * 0.25 + i * 1.7) * 40, w = 50 + 50 * R2(i + 5), slope = 200 + 80 * R2(i);
    ctx.save(); ctx.globalAlpha = (0.12 + 0.08 * R2(i + 2)) * bm * (1 - dp * 0.7); const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#E8FAFF'); bg.addColorStop(1, 'rgba(232,250,255,0)'); ctx.fillStyle = bg;
    ctx.beginPath(); ctx.moveTo(x0, -40); ctx.lineTo(x0 + w, -40); ctx.lineTo(x0 + w + slope + 100, H); ctx.lineTo(x0 + slope - 40, H); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  for (let i = 0; i < 100; i++) { const ph = (t * (0.01 + 0.02 * R2(i + 9)) + R2(i)) % 1; ctx.fillStyle = `rgba(225,242,250,${0.12 + 0.3 * R2(i + 3)})`; ctx.beginPath(); ctx.arc(R2(i + 4) * 2200 - 140 + Math.sin(t * 0.3 + i) * 10, -40 + ph * (H + 80), 1.4 + R2(i) * 3, 0, TAU); ctx.fill(); }
  for (let i = 0; i < (o.fish || 0); i++) { const fx = (R2(i + 50) * 2400 - 200 + t * (14 + 10 * R2(i))) % 2400 - 200, fy = 160 + R2(i + 51) * (H - 420); ctx.save(); ctx.translate(fx, fy); const fp = new Path2D(); fp.moveTo(-18, 0); fp.quadraticCurveTo(0, -9, 18, 0); fp.quadraticCurveTo(0, 9, -18, 0); piece(fp, 'rgba(210,230,240,0.7)', 0, false); piece(POLY([[-18, 0], [-30, -8], [-30, 8]]), 'rgba(210,230,240,0.6)', 0, false); ctx.restore(); }
  if (o.floor != null) { const fy = o.floor, f = new Path2D(); f.moveTo(-800, fy); for (let x = -800; x <= W + 800; x += 80) f.lineTo(x, fy + Math.sin(x * 0.004) * 14 + Math.sin(x * 0.013) * 6); f.lineTo(W + 800, H + 800); f.lineTo(-800, H + 800); f.closePath(); piece(f, mixHex('#6B6A5A', '#1A1E24', dp), 0.4, false); }
  if (o.surf != null) surfaceBand(o.surf, t);
}
/** sea surface seen from below: wavy bright band at y */
function surfaceBand(y, t) {
  const p = new Path2D(); p.moveTo(-100, -400); p.lineTo(W + 100, -400); for (let x = W + 100; x >= -100; x -= 30) p.lineTo(x, y + Math.sin(x * 0.02 + t * 1.5) * 10); p.closePath();
  piece(p, '#D8F4FF', 0.3, false); ctx.save(); ctx.globalAlpha = 0.5; const g = ctx.createLinearGradient(0, y, 0, y + 280); g.addColorStop(0, '#DDF6FF'); g.addColorStop(1, 'rgba(221,246,255,0)'); ctx.fillStyle = g; ctx.fillRect(-100, y, W + 200, 280); ctx.restore();
}
/** above water: pale sky down to a horizon at hy, then a blue sea with paper wave strokes. o = { hy (default 560), calm } */
function skySea(t, o = {}) {
  const hy = o.hy ?? 560;
  const g = ctx.createLinearGradient(0, 0, 0, hy); g.addColorStop(0, '#8FC9E8'); g.addColorStop(1, '#E9F4F6'); ctx.fillStyle = g; ctx.fillRect(-800, -800, W + 1600, hy + 800);
  for (let i = 0; i < 5; i++) { const cx = ((R2(i + 80) * 2400 + t * (6 + 3 * i)) % 2600) - 300, cy = 90 + R2(i + 81) * 260; for (let k = 0; k < 4; k++) piece(ELL(cx + k * 70 - 100, cy + (k % 2) * 16, 110 + 20 * k, 44), 'rgba(255,255,255,0.88)', 0.2, false); }
  const sg = ctx.createLinearGradient(0, hy, 0, H + 400); sg.addColorStop(0, '#2C86AE'); sg.addColorStop(1, '#0F3F63'); ctx.fillStyle = sg; ctx.fillRect(-800, hy, W + 1600, H + 800);
  grain(0.14);
  for (let r = 0; r < 9; r++) { const wy = hy + 30 + r * r * 8 + r * 14; for (let i = 0; i < 12; i++) { const wx = ((R2(i + r * 13) * 2400 + t * (10 + r * 4)) % 2500) - 300; stroke([[wx, wy], [wx + 60 + r * 14, wy - 5 - r], [wx + 120 + r * 28, wy]], `rgba(220,245,255,${0.25 + r * 0.04})`, 3 + r * 0.6); } }
}

/** SPERM WHALE, side view, head to the LEFT, about 1000 px long at s = 1 (nose tip at about -500, flukes to about +640). Huge square blunt head about a third of the body, narrow underslung lower jaw with a row of cone teeth, wrinkled "prune" skin on the back half, ridge of bumps along the back, small paddle flipper, small eye, S-shaped blowhole on the left of the head top, pale scars (squid sucker rings) on the head.
 *  o = { t, flip, rot (radians; +1.5708 = hanging vertical with the head UP, tail down), open 0..1 (jaw), sleep 0..1 (eye closed), swim 0..1 (tail beat, default 0.6), glow 0..1 (cold rim light), scars (default 1), calf (smaller lighter, no effect on size, pass s) } */

// ═══════════════ ORCA (side view facing right, ~880 long at s=1, origin = middle) ═══════════════
const ORC = '#22252D', ORC_L = '#3B404C', ORC_W = '#F5F2EA';
function orcaBodyPath() { const p = new Path2D(); p.moveTo(440, 16); p.bezierCurveTo(432, -40, 360, -86, 270, -94); p.bezierCurveTo(150, -102, 60, -114, -30, -106); p.bezierCurveTo(-170, -92, -300, -52, -430, -14); p.lineTo(-430, 16); p.bezierCurveTo(-300, 52, -170, 92, -30, 102); p.bezierCurveTo(90, 110, 240, 104, 330, 74); p.bezierCurveTo(395, 56, 440, 44, 440, 16); p.closePath(); return p; }
function orca(o) {
  const s = o.s || 1, t = o.t || 0, gp = o.gape || 0, sw = o.swim ?? 1;
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  // tail flukes (behind the body)
  ctx.save(); ctx.translate(-420, 0); ctx.rotate(Math.sin(t * 3) * 0.08 * sw);
  piece(POLY([[12, -8], [-50, -30], [-124, -46], [-112, -10], [-134, 26], [-50, 24], [12, 8]]), ORC, 0.6); piece(POLY([[-40, -10], [-110, -30], [-100, -8], [-118, 18], [-40, 10]]), ORC_L, 0, false); ctx.restore();
  // far pectoral fin
  ctx.save(); ctx.translate(150, 66); ctx.rotate(0.7 + Math.sin(t * 2) * 0.06 * sw); piece(ELL(60, 0, 84, 34), '#181A20', 0.3, false); ctx.restore();
  // dorsal fin
  const df = new Path2D(); df.moveTo(80, -104); df.bezierCurveTo(60, -180, 10, -260, -4, -300); df.bezierCurveTo(-30, -240, -60, -170, -66, -102); df.closePath(); piece(df, ORC, 0.7);
  stroke([[40, -120], [12, -230]], 'rgba(255,255,255,0.12)', 6);
  // body
  const b = orcaBodyPath(); piece(b, ORC, 1);
  ctx.save(); ctx.clip(b);
  stroke([[-420, -26], [-200, -70], [40, -96], [250, -86], [380, -50]], 'rgba(120,130,150,0.38)', 14);       // sheen along the back
  piece(ELL(-150, -84, 96, 28, 0.2), '#8E94A0', 0, false); piece(ELL(-150, -84, 70, 16, 0.2), '#A8AEB9', 0, false);   // grey saddle patch
  const wb = new Path2D(); wb.moveTo(440, 40); wb.bezierCurveTo(380, 62, 330, 84, 240, 96); wb.bezierCurveTo(130, 108, 30, 98, -70, 86); wb.bezierCurveTo(-10, 62, 90, 50, 190, 52); wb.bezierCurveTo(290, 50, 390, 36, 440, 24); wb.closePath(); piece(wb, ORC_W, 0, false);
  const wb2 = new Path2D(); wb2.moveTo(-60, 82); wb2.bezierCurveTo(-170, 90, -300, 50, -430, 4); wb2.lineTo(-430, 24); wb2.bezierCurveTo(-300, 56, -170, 100, -60, 100); wb2.closePath(); piece(wb2, ORC_W, 0, false);
  piece(ELL(292, -34, 64, 20, -0.4), ORC_W, 0, false);                                                           // eye patch
  ctx.restore();
  // eye
  piece(CIR(350, -10, 11), '#0C0D10', 0, false); piece(CIR(353, -14, 3.4), '#FFFFFF', 0, false);
  // mouth: wedge of pink inside, tongue, teeth, then the lower jaw rotated open
  const hx = 292, hy = 56;
  if (gp > 0.03) {
    const a = gp * 0.62, rot = (x, y) => [hx + (x - hx) * Math.cos(a) - (y - hy) * Math.sin(a), hy + (x - hx) * Math.sin(a) + (y - hy) * Math.cos(a)];
    const tip = rot(438, 34), low = rot(300, 84);
    piece(POLY([[hx, hy - 4], [442, 24], tip]), '#B8475F', 0, false);
    piece(POLY([[hx + 20, hy + 6], [400, 32], rot(396, 54), rot(310, 70)]), '#E0808F', 0, false);
    for (let i = 0; i < 9; i++) { const x = 330 + i * 13, u = rot(x, 60 + (x - 330) * 0.06); piece(POLY([[x, 28 + (x - 330) * 0.05], [x + 5, 28 + (x - 330) * 0.05 + 18], [x + 10, 28 + (x - 330) * 0.05]]), '#FFFDF4', 0, false); }
    const jaw = new Path2D(); [[hx, hy - 4], [440, 32], [432, 50], [388, 90], [hx, 92]].forEach(([x, y], i) => { const q = rot(x, y); i ? jaw.lineTo(q[0], q[1]) : jaw.moveTo(q[0], q[1]); }); jaw.closePath(); piece(jaw, ORC_W, 0.3, false);
    for (let i = 0; i < 8; i++) { const x = 336 + i * 13, y0 = 56 + (x - 336) * 0.1, q0 = rot(x, y0), q1 = rot(x + 5, y0 - 18), q2 = rot(x + 10, y0); piece(POLY([q0, q1, q2]), '#FFFDF4', 0, false); }
  } else curve(440, 26, 370, 52, 296, 58, 'rgba(255,255,255,0.35)', 4);
  // near pectoral fin
  ctx.save(); ctx.translate(170, 74); ctx.rotate(0.9 + Math.sin(t * 2 + 1) * 0.07 * sw); piece(ELL(64, 0, 92, 38), '#15171C', 0.6); stroke([[10, 0], [120, 8]], 'rgba(255,255,255,0.15)', 4); ctx.restore();
  ctx.restore();
}

const orcaAt2 = (mx, my, rot, s, extra = {}) => ({ x: mx - s * (430 * Math.cos(rot) - 25 * Math.sin(rot)), y: my - s * (430 * Math.sin(rot) + 25 * Math.cos(rot)), s, rot, ...extra });

// ═══════════════ PILOT WHALE (side view facing RIGHT, ~640 long at s=1, origin = middle) ═══════════════
// Long-finned pilot whale: all dark charcoal, globe-shaped bulbous forehead (melon) overhanging a short beak, tall dorsal fin set well forward with a long base, swept back, long sickle flippers, pale grey anchor patch on the throat and a pale saddle patch behind the dorsal fin.
// o = { x, y, s, rot, t, flip, swim 0..1, call 0..1 (sound arcs from the melon), glow }
const PW = '#2A2F38', PW_L = '#4A515D', PW_P = '#B9BFC6';
function pwhale(o) {
  const s = o.s || 1, t = o.t || 0, sw = o.swim ?? 1;
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot || 0); ctx.scale(o.flip ? -s : s, s);
  // flukes
  ctx.save(); ctx.translate(-300, 2); ctx.rotate(Math.sin(t * 3) * 0.1 * sw);
  piece(POLY([[10, -6], [-40, -24], [-100, -44], [-92, -8], [-110, 28], [-40, 22], [10, 8]]), PW, 0.6); ctx.restore();
  // far flipper
  ctx.save(); ctx.translate(90, 54); ctx.rotate(0.8 + Math.sin(t * 2) * 0.06 * sw); piece(POLY([[0, 0], [60, 18], [140, 70], [60, 36], [-6, 16]]), '#1E2229', 0.3, false); ctx.restore();
  // dorsal fin: broad base, forward set, swept back
  const df = new Path2D(); df.moveTo(150, -84); df.bezierCurveTo(110, -150, 40, -170, -30, -158); df.bezierCurveTo(-20, -130, -20, -110, -40, -80); df.closePath(); piece(df, PW, 0.7);
  // body
  const b = new Path2D(); b.moveTo(330, 8); b.bezierCurveTo(332, -40, 300, -92, 240, -112); b.bezierCurveTo(200, -118, 170, -96, 120, -88); b.bezierCurveTo(30, -84, -80, -76, -200, -50); b.bezierCurveTo(-260, -34, -300, -14, -310, 0);
  b.bezierCurveTo(-300, 14, -260, 30, -200, 44); b.bezierCurveTo(-80, 70, 40, 88, 130, 86); b.bezierCurveTo(220, 84, 290, 56, 322, 30); b.bezierCurveTo(332, 24, 332, 14, 330, 8); b.closePath();
  piece(b, PW, 1);
  ctx.save(); ctx.clip(b);
  stroke([[-300, -8], [-100, -52], [100, -76], [230, -96]], 'rgba(130,140,155,0.32)', 12);
  piece(ELL(-20, -40, 80, 20, 0.2), '#7B828E', 0, false);                                    // pale saddle behind the dorsal fin
  const an = new Path2D(); an.moveTo(250, 58); an.bezierCurveTo(200, 70, 150, 74, 110, 64); an.bezierCurveTo(140, 50, 200, 44, 250, 40); an.closePath(); piece(an, PW_P, 0, false);   // throat anchor patch
  stroke([[70, 70], [-60, 60], [-190, 40]], 'rgba(185,191,198,0.55)', 9);                    // pale belly stripe
  ctx.restore();
  // short beak line and eye
  curve(325, 22, 280, 38, 232, 40, 'rgba(255,255,255,0.28)', 3);
  piece(CIR(262, 6, 8), '#0C0D10', 0, false); piece(CIR(264, 3, 2.6), '#FFFFFF', 0, false);
  // near flipper
  ctx.save(); ctx.translate(100, 64); ctx.rotate(0.85 + Math.sin(t * 2 + 1) * 0.07 * sw); piece(POLY([[0, 0], [70, 16], [160, 74], [70, 40], [-8, 20]]), '#171A20', 0.6); ctx.restore();
  if ((o.call || 0) > 0) for (let i = 0; i < 4; i++) { const u = ((t * 0.9 + i / 4) % 1), r = 30 + u * 160; ctx.save(); ctx.globalAlpha = (1 - u) * 0.7 * o.call; ctx.strokeStyle = '#E8F7FF'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(330, -40, r, -0.9, 0.9); ctx.stroke(); ctx.restore(); }
  ctx.restore();
  ctx.restore();
}


export { openWing, stroke, curve, mixCol, R2, grain, bird, billTip, blueWater, skySea, orca, pwhale, mixHex };
