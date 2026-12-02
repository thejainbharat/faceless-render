// Reused drawings (copied and adapted, originals untouched): peacock mantis shrimp from mantis-shrimp-glass-v2, bombardier beetle + hot jet from bombardier-beetle-spray.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { piece, RR, CIR, ELL, POLY, SERIF } from './kit.js';
const D = (a) => a * Math.PI / 180;
const R2 = (i) => { const v = Math.sin(i * 91.7 + 17.3) * 43758.5453; return v - Math.floor(v); };
export const stroke = (pts, col, w, close = false) => { ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); if (close) ctx.closePath(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
export const LG = (x0, y0, x1, y1, stops) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
export const RG = (x, y, r0, r1, stops) => { const g = ctx.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
const lrp = (a, b, k) => a + (b - a) * k;
export { R2 };
const GR = '#3FA66B', GRD = '#2A7F52', GRL = '#86D49A', RED = '#E2603B', REDD = '#B8432A', TQ = '#2FA3B8', TQD = '#1D7488', CLUB = '#F08A3B', HEEL = '#C9402B';
/** tapered limb segment from (x,y) in direction a (radians), returns end point */
function limb(x, y, a, len, w0, w1, fill, sh = 0.6, bulge = 0) {
  const c = Math.cos(a), s = Math.sin(a), nx = -s, ny = c, mx = x + c * len / 2, my = y + s * len / 2, k = (w0 + w1) / 4 + bulge;
  const p = new Path2D(); p.moveTo(x + nx * w0 / 2, y + ny * w0 / 2); p.quadraticCurveTo(mx + nx * k, my + ny * k, x + c * len + nx * w1 / 2, y + s * len + ny * w1 / 2);
  p.lineTo(x + c * len - nx * w1 / 2, y + s * len - ny * w1 / 2); p.quadraticCurveTo(mx - nx * k, my - ny * k, x - nx * w0 / 2, y - ny * w0 / 2); p.closePath(); piece(p, fill, sh);
  piece(CIR(x + c * len, y + s * len, w1 / 2), fill, 0, false);
  stroke([[x - nx * w0 * 0.27, y - ny * w0 * 0.27], [x + c * len - nx * w1 * 0.27, y + s * len - ny * w1 * 0.27]], 'rgba(255,255,255,0.3)', Math.max(4, w1 * 0.13));
  stroke([[x + nx * w0 * 0.33, y + ny * w0 * 0.33], [x + c * len + nx * w1 * 0.33, y + s * len + ny * w1 * 0.33]], 'rgba(40,10,0,0.22)', Math.max(4, w1 * 0.16));
  return [x + c * len, y + s * len];
}
/** the smasher's club (dactyl) in local coords, pointing +x, origin at its base */
function clubShape(glow = 0) {
  piece(ELL(48, 0, 72, 40), LG(0, -40, 0, 40, [[0, '#F8A858'], [0.6, CLUB], [1, '#C8631F']]), 0.8);
  ctx.save(); ctx.clip(ELL(48, 0, 72, 40)); ctx.strokeStyle = 'rgba(150,60,20,0.45)'; ctx.lineWidth = 4;
  for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(-10, i * 11); ctx.quadraticCurveTo(48, i * 11 - 10, 120, i * 11); ctx.stroke(); }
  ctx.restore();
  piece(ELL(4, 0, 26, 32), HEEL, 0.5);                                                   // the heel
  for (let i = 0; i < 6; i++) piece(CIR(60 + R2(i) * 40, (R2(i + 4) - 0.5) * 44, 5 + R2(i + 2) * 3), 'rgba(255,230,190,0.8)', 0, false);
  piece(ELL(60, -18, 36, 8, -0.1), 'rgba(255,255,255,0.35)', 0, false);
  if (glow > 0) { ctx.save(); ctx.globalAlpha = glow; ctx.shadowColor = '#FFE27A'; ctx.shadowBlur = 40; ctx.strokeStyle = '#FFE27A'; ctx.lineWidth = 6; ctx.stroke(ELL(48, 0, 72, 40)); ctx.restore(); }
}
/** the raptorial arm; k 0 = folded back (cocked), 1 = fully swung out. returns club base point + angle */
function arm(k, glow = 0, alpha = 1) {
  const a1 = D(lerp(74, 20, k)), a2 = D(lerp(194, 4, k)), S = [100, 40];
  ctx.save(); ctx.globalAlpha = alpha;
  const m = limb(S[0], S[1], a1, 118, 70, 54, LG(0, 0, 100, 100, [[0, '#F07A52'], [1, RED]]), 1.2, 16);
  for (let i = 0; i < 4; i++) { const u = 0.2 + i * 0.2, cx = S[0] + Math.cos(a1) * 118 * u, cy = S[1] + Math.sin(a1) * 118 * u, nx = -Math.sin(a1), ny = Math.cos(a1); stroke([[cx - nx * 22, cy - ny * 22], [cx + nx * 24, cy + ny * 24]], 'rgba(120,30,10,0.35)', 4); piece(ELL(cx + nx * 4 * (i % 2 ? 1 : -1), cy + ny * 4 * (i % 2 ? 1 : -1), 5 + (i % 2) * 2, 4, a1), 'rgba(255,240,215,0.8)', 0, false); }
  piece(ELL(S[0], S[1], 17, 13, a1), REDD, 0.4, false);
  const c = Math.cos(a2), s = Math.sin(a2);
  for (let i = 0; i < 7; i++) { const u = 0.08 + i * 0.13, bx = m[0] + c * 150 * u, by = m[1] + s * 150 * u; piece(POLY([[bx - c * 10 - s * 14, by - s * 10 + c * 14], [bx + c * 10 - s * 14, by + s * 10 + c * 14], [bx - s * 34 + c * 3, by + c * 34 + s * 3]]), '#F3E4C4', 0.2, false); }
  const pe = limb(m[0], m[1], a2, 150, 44, 34, LG(0, 0, 0, 80, [[0, '#4FC3D6'], [1, TQD]]), 0.9);
  piece(ELL(m[0], m[1], 14, 11, a2), '#B8432A', 0.4, false);
  ctx.save(); ctx.translate(pe[0], pe[1]); ctx.rotate(a2); clubShape(glow); ctx.restore();
  ctx.restore();
  return { base: pe, a: a2 };
}
/** one detailed peacock mantis shrimp, facing right. origin = carapace centre. o = { t, k (strike), trail:[k..], glow, eyes } */
export function shrimp(x, y, s, o = {}) {
  const t = o.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0);
  // tail fan + abdomen plates
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(-470, 20); ctx.rotate(sd * 0.5 + Math.sin(t * 2) * 0.03); piece(ELL(-50, 0, 70, 26), LG(0, 0, -120, 0, [[0, RED], [1, REDD]]), 0.6); for (let i = 0; i < 4; i++) stroke([[-14 - i * 28, -18], [-14 - i * 28, 18]], 'rgba(120,30,20,0.4)', 3); ctx.restore(); }
  piece(POLY([[-440, 5], [-520, -30], [-560, 20], [-520, 70], [-440, 40]]), GRD, 0.6);
  for (let i = 0; i < 5; i++) piece(POLY([[-520 - i * 4, -24 + i * 12], [-545 - i * 6, -20 + i * 14], [-522 - i * 4, -14 + i * 12]]), '#F3E4C4', 0, false);
  for (let i = 5; i >= 0; i--) {
    const px = -120 - i * 56, py = 6 + i * 3 + Math.sin(t * 2 - i * 0.6) * 3, h = 118 - i * 8;
    for (let f = 0; f < 2; f++) stroke([[px + 4 - f * 14, py + h / 2 - 4], [px - 8 - f * 14, py + h / 2 + 34 + Math.sin(t * 6 + i + f) * 6]], '#F2A0A0', 7);   // swimmerets
    piece(RR(px - 36, py - h / 2, 86, h, 36), LG(0, py - h / 2, 0, py + h / 2, [[0, GRL], [0.45, GR], [1, GRD]]), 0.8);
    piece(RR(px - 36, py + h / 2 - 20, 86, 20, 10), i % 2 ? RED : REDD, 0, false);
    piece(POLY([[px - 8, py - h / 2 + 4], [px + 14, py - h / 2 - 16], [px + 30, py - h / 2 + 4]]), GRD, 0.2, false);
    stroke([[px - 20, py - h / 2 + 22], [px + 36, py - h / 2 + 22]], 'rgba(255,255,255,0.35)', 4);
  }
  // legs under the carapace
  for (let i = 0; i < 4; i++) { const bx = -50 + i * 36, w = Math.sin(t * 3 + i * 1.5) * 8; stroke([[bx, 50], [bx - 12 + w, 100], [bx + 8 + w, 138]], REDD, 12); stroke([[bx, 50], [bx - 12 + w, 100], [bx + 8 + w, 138]], RED, 7); piece(CIR(bx + 8 + w, 138, 6), '#F3E4C4', 0, false); }
  // antennae + antennal scale
  for (const [dy, ph] of [[-40, 0], [-24, 1.4]]) { const pts = []; for (let i = 0; i <= 14; i++) pts.push([130 + i * 24, dy - i * 3 + Math.sin(t * 3 + ph + i * 0.5) * (2 + i * 0.7)]); stroke(pts, '#E8A04A', 5); }
  { const sc = new Path2D(); sc.moveTo(112, -2); sc.bezierCurveTo(150, -40, 232, -26, 268, 10); sc.bezierCurveTo(232, 52, 150, 44, 112, 24); sc.closePath(); piece(sc, LG(112, 0, 268, 20, [[0, '#F7B4A0'], [1, '#E2603B']]), 0.6); stroke([[120, 11], [240, 12]], 'rgba(150,40,20,0.5)', 4); for (let i = 0; i < 4; i++) stroke([[150 + i * 28, 11], [160 + i * 28, -8 + i * 2]], 'rgba(150,40,20,0.3)', 3); }
  // eyes on stalks
  for (const [ex, ey, ph] of [[124, -96, 0], [78, -108, 1]]) {
    const wob = (o.eyes ?? 1) * Math.sin(t * 4 + ph * 2) * 5;
    stroke([[ex - 12, ey + 70], [ex + wob * 0.4, ey + 18]], '#1F6A44', 34); stroke([[ex - 12, ey + 70], [ex + wob * 0.4, ey + 18]], '#6DB84A', 24); stroke([[ex - 4, ey + 40], [ex + 4, ey + 40]], '#E2603B', 30);
    ctx.save(); ctx.translate(ex + wob, ey - 6);
    piece(ELL(0, 0, 52, 42), RG(-10, -10, 4, 60, [[0, '#F7E96A'], [0.6, '#C9D43E'], [1, '#6E8C2A']]), 0.7);
    ctx.save(); ctx.clip(ELL(0, 0, 52, 42)); [['#E2603B', -22, 6], ['#F2C14E', -13, 5], ['#101010', -3, 14], ['#3FA6C8', 12, 5], ['#E2603B', 20, 6]].forEach(([cl, yy, hh]) => { ctx.fillStyle = cl; ctx.fillRect(-60, yy, 120, hh); }); ctx.restore(); piece(CIR(14, 0, 8), '#101010', 0, false); ctx.strokeStyle = '#2B3A16'; ctx.lineWidth = 4; ctx.stroke(ELL(0, 0, 52, 42));
    piece(ELL(-16, -18, 14, 8, -0.4), 'rgba(255,255,255,0.7)', 0, false); ctx.restore();
  }
  // carapace
  { const cp = new Path2D(); cp.moveTo(-124, -30); cp.bezierCurveTo(-132, -72, -60, -84, 10, -78); cp.bezierCurveTo(70, -74, 110, -58, 146, -12); cp.lineTo(200, 6); cp.lineTo(138, 20); cp.bezierCurveTo(112, 52, 60, 66, -10, 66); cp.bezierCurveTo(-82, 68, -132, 42, -124, -30); cp.closePath();
    piece(cp, LG(0, -80, 0, 66, [[0, '#5FD0DC'], [0.35, TQ], [0.65, GR], [1, GRD]]), 1.1);
    ctx.save(); ctx.clip(cp); ctx.strokeStyle = 'rgba(15,70,60,0.45)'; ctx.lineWidth = 4; for (const gx of [-70, -10, 50]) { ctx.beginPath(); ctx.moveTo(gx + 10, -80); ctx.quadraticCurveTo(gx - 20, 0, gx + 12, 66); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.arc(-100 + R2(i) * 220, -50 + R2(i + 6) * 100, 4 + R2(i + 2) * 5, 0, TAU); ctx.fill(); }
    ctx.fillStyle = 'rgba(226,96,59,0.55)'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(-80 + i * 46, 50, 14, 8, 0.2, 0, TAU); ctx.fill(); } ctx.restore();
    ctx.strokeStyle = '#1F5E48'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke(cp);
    piece(ELL(-50, 52, 60, 20, 0.05), 'rgba(160,230,170,0.7)', 0.3, false); }
  stroke([[-80, -58], [-20, -48], [60, -50], [120, -28]], 'rgba(255,255,255,0.4)', 5);
  stroke([[-10, -66], [-18, 0], [0, 54]], 'rgba(20,70,50,0.5)', 4);
  for (let i = 0; i < 9; i++) piece(CIR(-90 + i * 24, -20 + R2(i) * 50, 5 + R2(i + 3) * 3), 'rgba(255,255,255,0.28)', 0, false);
  piece(POLY([[120, -20], [190, -4], [128, 12]]), '#F3E4C4', 0.3, false);
  const A = arm(o.k ?? 0, o.glow || 0);
  for (const kk of (o.trail || [])) arm(kk, 0, 0.1 + 0.1 * kk);
  ctx.restore();
  return A;
}
/** big view of the club only, pointing right, origin at the club centre */
export function clubBig(x, y, s, rot = 0, glow = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(rot); ctx.translate(-48, 0); clubShape(glow); ctx.restore(); }
export function bubble(x, y, r, a = 1) { if (r <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = RG(x - r * 0.3, y - r * 0.3, r * 0.1, r, [[0, 'rgba(255,255,255,0.7)'], [0.7, 'rgba(190,235,250,0.3)'], [1, 'rgba(255,255,255,0.55)']]); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = Math.max(2, r * 0.08); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.ellipse(x - r * 0.35, y - r * 0.4, r * 0.22, r * 0.12, -0.6, 0, TAU); ctx.fill(); ctx.restore(); }
export function rings(x, y, u, n = 4, col = '255,255,255', maxR = 420) { for (let i = 0; i < n; i++) { const k = (u - i * 0.12) / (1 - (n - 1) * 0.12); if (k <= 0 || k >= 1) continue; ctx.strokeStyle = `rgba(${col},${(1 - k) * 0.9})`; ctx.lineWidth = 14 * (1 - k) + 3; ctx.beginPath(); ctx.arc(x, y, 30 + k * maxR, 0, TAU); ctx.stroke(); } }
export function speedLines(x, y, u, n = 9, len = 420, dir = 1) { ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < n; i++) { const yy = y + (i - n / 2) * 34 + R2(i) * 14, l = len * (0.5 + R2(i + 3) * 0.7) * clamp(u * 1.5); ctx.strokeStyle = `rgba(255,255,255,${0.6 * (1 - clamp(u - 0.6, 0, 1) * 2.5)})`; ctx.lineWidth = 6 + R2(i + 8) * 6; ctx.beginPath(); ctx.moveTo(x - dir * (40 + u * 80 + R2(i) * 120), yy); ctx.lineTo(x - dir * (40 + u * 80 + R2(i) * 120) - dir * l, yy); ctx.stroke(); } ctx.restore(); }

  for (let i = -2; i < 14; i++) { ctx.beginPath(); ctx.moveTo(i * 100, -100); ctx.lineTo(i * 100, H + 100); ctx.stroke(); }
  for (let i = -2; i < 22; i++) { ctx.beginPath(); ctx.moveTo(-100, i * 100); ctx.lineTo(W + 100, i * 100); ctx.stroke(); } ctx.restore();
  for (let i = 0; i < 30; i++) { const px = (R2(i) * 1200 + t * 6) % 1200, py = ((R2(i + 2) * 2000 - t * 10) % 2000 + 2000) % 2000; piece(CIR(px - 60, py - 40, 2 + R2(i + 3) * 3), 'rgba(160,220,255,0.35)', 0, false); }
}

// ── the beetle (side view, faces right, tail at -x; origin = middle of the wing covers) ───────────────────────
const BCOL = { elyA: '#34568A', elyB: '#101D38', orange: '#E8742E', orangeD: '#B94E1A', head: '#C9531F', leg: '#D9843A', legD: '#7A3A12' };
function leg(ax, ay, a1, a2, a3, w, far) {
  const col = far ? '#A4642A' : BCOL.leg, dark = far ? '#4E2408' : BCOL.legD;
  const L1 = 92, L2 = 118, L3 = 70;
  const p1 = [ax + Math.cos(a1) * L1, ay + Math.sin(a1) * L1], p2 = [p1[0] + Math.cos(a2) * L2, p1[1] + Math.sin(a2) * L2], p3 = [p2[0] + Math.cos(a3) * L3, p2[1] + Math.sin(a3) * L3];
  stroke([[ax, ay], p1], dark, w + 7); stroke([[ax, ay], p1], col, w);
  stroke([p1, p2], dark, w * 0.8 + 7); stroke([p1, p2], col, w * 0.8);
  stroke([p2, p3], dark, w * 0.55 + 6); stroke([p2, p3], col, w * 0.55);
  for (let k = 1; k <= 4; k++) { const u = k / 5, sx = lrp(p1[0], p2[0], u), sy = lrp(p1[1], p2[1], u); stroke([[sx, sy], [sx + Math.cos(a2 + 1.2) * 14, sy + Math.sin(a2 + 1.2) * 14]], dark, 3); } // shin spines
  ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(p1[0], p1[1], w * 0.55, 0, TAU); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p1[0] - 2, p1[1] - 2, w * 0.35, 0, TAU); ctx.fill();
  stroke([p3, [p3[0] + 22, p3[1] + 8]], dark, 6); stroke([p3, [p3[0] + 8, p3[1] + 20]], dark, 6);
}
/** o: { t, walk 0..1, rot, flip } */
export function beetle(x, y, s, o = {}) {
  const t = o.t || 0, w = o.walk || 0, ph = (i) => Math.sin(t * 9 * w + i * 2.1) * 0.28 * w;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  // far legs (darker)
  [[70, 40, 0], [140, 44, 1], [195, 40, 2]].forEach(([ax, ay, i]) => leg(ax - 20 + 14 * i, ay - 6, 1.25 + ph(i + 3), 1.95 + ph(i + 3) * 0.6, 1.5, 16, true));
  // abdomen tip (orange segments) peeking out behind the wing covers, ending in a dark nozzle
  piece(POLY([[-150, 4], [-236, 12], [-270, -2], [-262, -26], [-150, -46]]), BCOL.orange, 0.8);
  piece(ELL(-200, -10, 60, 30, 0.1), '#F08A3E', 0, false);
  for (let i = 0; i < 4; i++) stroke([[-176 - i * 24, -36 + i * 5], [-176 - i * 24 + 8, 6 + i * 2]], BCOL.orangeD, 5);
  piece(ELL(-268, -10, 13, 16), '#3A1A0C', 0.3, false); piece(ELL(-272, -11, 6, 8), '#120804', 0, false);
  // wing covers (elytra): blue-black, ridged, glossy
  const el = new Path2D(); el.moveTo(-182, 24); el.bezierCurveTo(-198, -74, -96, -122, 20, -116); el.bezierCurveTo(106, -112, 144, -52, 132, 24); el.bezierCurveTo(60, 56, -80, 58, -182, 24); el.closePath();
  ctx.save(); ctx.translate(-8, 9); piece(el, '#0A1426', 0.2, false); ctx.restore();
  ctx.save(); ctx.translate(-18, 20); ctx.rotate(0.06); piece(POLY([[-120, 10], [-210, 34], [-190, 52], [-60, 50]]), 'rgba(210,200,170,0.55)', 0.3, false); ctx.restore();
  const gr = ctx.createLinearGradient(0, -120, 0, 56); gr.addColorStop(0, BCOL.elyA); gr.addColorStop(1, BCOL.elyB);
  piece(el, gr, 1.1);
  ctx.save(); ctx.clip(el);
  for (let i = 1; i <= 6; i++) { const yy = -112 + i * 24; ctx.beginPath(); ctx.moveTo(-200, yy + 34); ctx.bezierCurveTo(-90, yy - 8, 30, yy - 12, 140, yy + 4); ctx.strokeStyle = i % 2 ? 'rgba(10,20,40,0.55)' : 'rgba(140,180,240,0.22)'; ctx.lineWidth = i % 2 ? 6 : 3; ctx.stroke(); }
  for (let i = 0; i < 70; i++) piece(CIR(-190 + R2(i) * 330, -110 + R2(i + 7) * 160, 1.5 + R2(i + 11) * 2), 'rgba(160,200,255,0.22)', 0, false);
  piece(ELL(-20, -74, 120, 20, -0.05), 'rgba(255,255,255,0.22)', 0, false);
  stroke([[-182, 24], [60, 52], [132, 22]], 'rgba(0,0,0,0.35)', 8);
  ctx.restore();
  // thorax shield (pronotum) with shading and highlight
  piece(ELL(168, -22, 62, 68, -0.1), BCOL.orange, 1);
  piece(ELL(190, -4, 40, 48, -0.1), BCOL.orangeD, 0, false); piece(ELL(160, -50, 30, 14, -0.4), 'rgba(255,230,180,0.5)', 0, false);
  stroke([[130, -20], [200, -14]], 'rgba(120,40,10,0.5)', 5);
  // head, eye, mandibles
  piece(ELL(240, 4, 48, 42, 0.1), BCOL.head, 1);
  piece(CIR(258, -12, 17), '#1B1210', 0.3, false); piece(CIR(252, -19, 5), '#FFFFFF', 0, false); piece(CIR(262, -6, 2.5), 'rgba(255,255,255,0.5)', 0, false);
  const open = o.jaw || 0;
  ctx.save(); ctx.translate(280, 20); ctx.rotate(-0.2 - open * 0.5); piece(POLY([[0, -6], [34, 6], [4, 16]]), '#4A1E0C', 0.3, false); ctx.restore();
  ctx.save(); ctx.translate(276, 30); ctx.rotate(0.2 + open * 0.5); piece(POLY([[0, -6], [34, -2], [2, 12]]), '#3A160A', 0.3, false); ctx.restore();
  // antennae: 9 beaded segments
  for (const [ph0, a0] of [[0, -0.9], [1.4, -0.55]]) {
    let px = 262, py = -34, a = a0 + Math.sin(t * 2.4 + ph0) * 0.14;
    for (let k = 0; k < 9; k++) { const nx = px + Math.cos(a) * 30, ny = py + Math.sin(a) * 30; stroke([[px, py], [nx, ny]], '#5A2410', 6 - k * 0.3); piece(CIR(nx, ny, 5.5 - k * 0.2), BCOL.leg, 0, false); px = nx; py = ny; a += 0.11 + Math.sin(t * 2.4 + ph0 + k * 0.4) * 0.03; }
  }
  // near legs
  [[70, 44, 0], [140, 48, 1], [195, 44, 2]].forEach(([ax, ay, i]) => leg(ax, ay, 1.0 + ph(i), 1.75 + ph(i) * 0.6, 1.45, 19, false));
  ctx.restore();
}
/** world position of a point in the beetle's local coordinates */
export function bpt(B, lx, ly) { const c = Math.cos(B.rot || 0), sn = Math.sin(B.rot || 0); return [B.x + (lx * c - ly * sn) * B.s, B.y + (lx * sn + ly * c) * B.s]; }
export const NOZ = [-276, -11];
export function jet(x, y, ang, len, t, k = 1, o = {}) {
  if (k <= 0) return; const pulse = o.pulse || 0, n = 30;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  for (let i = n - 1; i >= 0; i--) {
    const u = (i / n), life = ((t * (o.speed || 1.6) + u) % 1), d = life * len * k, r = (22 + life * 100) * (o.fat || 1);
    const wob = Math.sin(life * 9 + i) * 16 * life, a = (1 - life * 0.8) * 0.95 * clamp(k * 1.5);
    let m = 1; if (pulse) m = Math.sin(life * pulse - t * 40) > 0.2 ? 1 : 0;
    ctx.globalAlpha = a * m;
    ctx.fillStyle = life < 0.25 ? '#FFB347' : life < 0.5 ? '#FFE6B0' : '#F4F4F0'; ctx.beginPath(); ctx.arc(d, wob, r, 0, TAU); ctx.fill();
    ctx.globalAlpha = a * m * 0.5; ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(d - r * 0.25, wob - r * 0.25, r * 0.45, 0, TAU); ctx.fill();
  }
  // hot droplets
  ctx.globalAlpha = 1; for (let i = 0; i < 16; i++) { const life = ((t * 2.2 + R2(i)) % 1), d = life * len * k * (0.7 + R2(i + 1) * 0.5), yy = (R2(i + 2) - 0.5) * 140 * life; ctx.globalAlpha = (1 - life); piece(CIR(d, yy, 4 + R2(i + 3) * 4), '#FFD27A', 0, false); }
  ctx.restore(); ctx.globalAlpha = 1;
}
export function steamPuffs(x, y, t, k = 1, n = 6, sc = 1) { if (k <= 0) return; for (let i = 0; i < n; i++) { const life = (t * 0.7 + i / n) % 1; ctx.save(); ctx.globalAlpha = (1 - life) * 0.8 * k; piece(CIR(x + Math.sin(life * 6 + i) * 30 * sc, y - life * 220 * sc, (26 + life * 50) * sc), '#F6F2EA', 0, false); ctx.restore(); } }
function starburst(x, y, s, col = '#F2C14E', rot = 0) { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); const p = new Path2D(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = i % 2 ? 50 : 100; i ? p.lineTo(Math.cos(a) * r, Math.sin(a) * r) : p.moveTo(Math.cos(a) * r, Math.sin(a) * r); } p.closePath(); piece(p, col, 0.8); ctx.restore(); }

// ── cutaway of the abdomen (tail points right) ─────────────────────────────
/** o: { t, valve 0..1, drops 0..1 (drops travelling to the chamber), react 0..1 (heat), fill 0..1 (chamber liquid), cool 0..1, empty } */
export function cutaway(x, y, s, o = {}) {
  const t = o.t || 0, react = o.react || 0, cool = o.cool || 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  // outer shell: layered cuticle
  const body = new Path2D(); body.moveTo(-440, -10); body.bezierCurveTo(-450, -260, -150, -300, 100, -270); body.bezierCurveTo(300, -250, 420, -160, 490, -40); body.lineTo(500, 30); body.bezierCurveTo(420, 190, 300, 290, 100, 290); body.bezierCurveTo(-160, 300, -450, 250, -440, -10); body.closePath();
  piece(body, '#2A4170', 1.2);
  const inner = new Path2D(); inner.moveTo(-410, -8); inner.bezierCurveTo(-416, -232, -150, -268, 100, -240); inner.bezierCurveTo(290, -222, 400, -140, 462, -32); inner.lineTo(470, 26); inner.bezierCurveTo(400, 170, 290, 258, 100, 258); inner.bezierCurveTo(-150, 268, -416, 226, -410, -8); inner.closePath();
  piece(inner, '#F3D8A4', 0.2, false);
  ctx.save(); ctx.clip(inner); for (let i = 0; i < 30; i++) piece(CIR(-400 + R2(i) * 860, -250 + R2(i + 5) * 520, 8 + R2(i + 9) * 22), 'rgba(200,150,90,0.16)', 0, false); ctx.restore();
  // muscle bands around the pouch
  // storage pouch (reservoir): big, pale, with glossy bubbles of the stored mix
  const pouch = new Path2D(); pouch.moveTo(-370, -20); pouch.bezierCurveTo(-380, -190, -130, -200, -50, -130); pouch.bezierCurveTo(10, -70, 0, 90, -60, 150); pouch.bezierCurveTo(-140, 220, -370, 170, -370, -20); pouch.closePath();
  piece(pouch, '#F4E58C', 0.8); ctx.save(); ctx.clip(pouch); const sq = o.squeeze || 0;
  for (let i = 0; i < 22; i++) { const bx = -340 + R2(i + 20) * 320, by = -140 + R2(i + 30) * 280 + Math.sin(t * 2 + i) * 6; piece(CIR(bx, by, 10 + R2(i + 40) * 20 - sq * 4), 'rgba(255,250,200,0.55)', 0, false); }
  piece(ELL(-250, -90, 80, 24, -0.4), 'rgba(255,255,255,0.4)', 0, false);
  if (sq) { ctx.fillStyle = `rgba(210,150,40,${0.25 * sq})`; ctx.fillRect(-400, -220, 420, 450); }
  ctx.restore();
  // duct with a valve flap
  piece(RR(-60, -12, 210, 38, 19), '#E9B6A0', 0.5); piece(RR(-48, -4, 190, 22, 11), '#F8D96A', 0, false);
  ctx.save(); ctx.translate(40, 6); ctx.rotate(-o.valve * 1.2 || 0); piece(RR(-6, -34, 14, 70, 7), '#8A4A22', 0.4); ctx.restore(); pin(40, 6, 8);
  // drops travelling through the duct into the chamber
  if (o.drops) for (let i = 0; i < 4; i++) { const u = ((o.drops * 1.4 + i * 0.27) % 1); piece(CIR(-50 + u * 230, 6, 11), '#F2C030', 0.3, false); }
  // reaction chamber: SMALL, thick tough wall (rings), enzymes inside
  const cx = 250, cy = 6;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(1.2, 1.2);
  piece(CIR(0, 0, 116), '#5A2A14', 1); piece(CIR(0, 0, 104), '#8A4A22', 0, false); piece(CIR(0, 0, 90), '#B4743A', 0, false); piece(CIR(0, 0, 74), '#F6E0B8', 0, false);
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; stroke([[Math.cos(a) * 80, Math.sin(a) * 80], [Math.cos(a) * 112, Math.sin(a) * 112]], 'rgba(60,24,8,0.35)', 3); }
  ctx.save(); ctx.clip(CIR(0, 0, 74));
  if (o.fill) { ctx.fillStyle = '#F2C030'; ctx.fillRect(-80, 74 - 150 * o.fill, 160, 160); }
  if (react > 0) { const gq = ctx.createRadialGradient(0, 0, 4, 0, 0, 76); gq.addColorStop(0, `rgba(255,250,200,${react})`); gq.addColorStop(0.5, `rgba(255,140,40,${react * 0.95})`); gq.addColorStop(1, `rgba(220,50,20,${react})`); ctx.fillStyle = gq; ctx.fillRect(-80, -80, 160, 160); for (let i = 0; i < 12; i++) { const a = R2(i) * TAU + t * 3; piece(CIR(Math.cos(a) * (10 + R2(i + 1) * 50), Math.sin(a) * (10 + R2(i + 2) * 50), 5 + R2(i + 3) * 8), 'rgba(255,255,235,0.8)', 0, false); } }
  if (cool > 0) { ctx.fillStyle = `rgba(120,200,255,${0.4 * cool})`; ctx.fillRect(-80, -80, 160, 160); }
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.4; piece(CIR(Math.cos(a) * 36 * (0.5 + R2(i) * 0.7), Math.sin(a) * 36 * (0.5 + R2(i) * 0.7), 6), '#2E8A7A', 0, false); piece(CIR(Math.cos(a) * 36 * (0.5 + R2(i) * 0.7) - 2, Math.sin(a) * 36 * (0.5 + R2(i) * 0.7) - 2, 2), '#B4F0E0', 0, false); }
  ctx.restore();
  if (cool > 0) for (let i = 0; i < 3; i++) { const life = (t * 1.5 + i / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - life) * cool; ctx.strokeStyle = '#8AD8FF'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 116 + life * 50, 0, TAU); ctx.stroke(); ctx.restore(); }
  if (react > 0.4) for (let i = 0; i < 3; i++) { const life = (t * 2 + i / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - life) * react * 0.7; ctx.strokeStyle = '#FF6A2A'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 116 + life * 60, 0, TAU); ctx.stroke(); ctx.restore(); }
  ctx.restore();
  // exit tube to the tail tip, with the dark nozzle
  piece(RR(380, -22, 120, 56, 20), '#5A2A14', 0.8); piece(RR(380, -10, 120, 32, 14), react > 0.3 ? '#FF9A3A' : '#F6E0B8', 0, false); piece(ELL(498, 6, 14, 26), '#120804', 0.3, false);
  ctx.restore();
}
export function thermo(x, y, s, k) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  piece(RR(-38, -330, 76, 560, 38), '#F4ECD8', 1); piece(RR(-18, -300, 36, 500, 18), '#CFC8B4', 0, false);
  piece(CIR(0, 250, 70), '#F4ECD8', 1); piece(CIR(0, 250, 54), '#D62839', 0, false);
  const h = 500 * k; piece(RR(-18, 200 - h, 36, h + 50, 18), '#D62839', 0, false);
  for (let i = 0; i <= 10; i++) { stroke([[38, 200 - i * 50], [i % 5 ? 62 : 84, 200 - i * 50]], '#5A4420', 5); }
  ctx.fillStyle = '#E8DAC0'; ctx.font = `700 64px ${SERIF}`; ctx.textAlign = 'left'; ctx.fillText('100', 96, -300 + 22); ctx.fillText('0', 96, 200 + 20);
  piece(CIR(-8, 240, 14), 'rgba(255,255,255,0.45)', 0, false);
  ctx.restore();
}
