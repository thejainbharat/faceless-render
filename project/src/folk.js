// FOLK: jointed cartoon people for FFO history films. Long legs, three-quarter faces, thin eye lines, worn kit. Figure faces +x; dir -1 flips it.
import { ctx, clamp, lerp, rnd, TAU } from './core/lib.js';
export const INK = '#1c1233';
export const LIGHT = { x: 1, warm: 'rgba(255,176,84,.62)', dark: 'rgba(34,12,86,.34)' };
const sh2 = (dx) => dx * (LIGHT._d || 1);
/** filled shape with an outside ink line, a shadow side and a warm rim on the light side */
export function ink(p, fill, o = {}) {
  const lw = o.lw ?? 5;
  if (lw) { ctx.strokeStyle = o.line || INK; ctx.lineWidth = lw * 2; ctx.lineJoin = ctx.lineCap = 'round'; ctx.stroke(p); }
  ctx.fillStyle = fill; ctx.fill(p);
  if (o.sh || o.rim || o.in) {
    ctx.save(); ctx.clip(p); const big = (dx, dy, c) => { const q = new Path2D(); q.rect(-3000, -3000, 6000, 6000); q.addPath(p, new DOMMatrix().translate(dx, dy)); ctx.fillStyle = c; ctx.fill(q, 'evenodd'); };
    const L = sh2(LIGHT.x); if (o.sh) big(L * o.sh, -o.sh * 0.5, LIGHT.dark); if (o.rim) big(-L * o.rim, o.rim * 0.35, LIGHT.warm); if (o.in) o.in(); ctx.restore();
  }
  return p;
}
export const P = (f) => { const p = new Path2D(); f(p); return p; };
export const pl = (pts, close = 1) => P((p) => { pts.forEach((a, i) => (i ? p.lineTo(a[0], a[1]) : p.moveTo(a[0], a[1]))); if (close) p.closePath(); });
export const el = (x, y, a, b = a, r = 0) => P((p) => p.ellipse(x, y, a, b, r, 0, TAU));
export const bx = (x, y, w, h, r = 0) => P((p) => p.roundRect(x, y, w, h, r));
export function ln(pts, c = INK, w = 3) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); if (pts.length === 3) ctx.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); else pts.slice(1).forEach((a) => ctx.lineTo(a[0], a[1])); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(); }
export const at = (x, y, s, r, f, sx = 1) => { ctx.save(); ctx.translate(x, y); if (r) ctx.rotate(r); ctx.scale(s * sx, s); f(); ctx.restore(); };
const quad = (p, a, b, wa, wb) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d; let q = [[a[0] + nx * wa, a[1] + ny * wa], [b[0] + nx * wb, b[1] + ny * wb], [b[0] - nx * wb, b[1] - ny * wb], [a[0] - nx * wa, a[1] - ny * wa]]; let A = 0; q.forEach((v, i) => { const w = q[(i + 1) % 4]; A += v[0] * w[1] - w[0] * v[1]; }); if (A < 0) q.reverse(); q.forEach((v, i) => (i ? p.lineTo(...v) : p.moveTo(...v))); p.closePath(); };
const tube = (a, b, c, wa, wb, wc) => P((p) => { for (const [v, w] of [[a, wa], [b, wb], [c, wc]]) { p.moveTo(v[0] + w, v[1]); p.arc(v[0], v[1], w, 0, TAU); } quad(p, a, b, wa, wb); quad(p, b, c, wb, wc); });
const ik = (a, b, l1, l2, bend) => { let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-3; const m = (l1 + l2) * 0.995; if (d > m) { dx *= m / d; dy *= m / d; d = m; } const e = [a[0] + dx, a[1] + dy], c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), h = Math.atan2(dy, dx) + bend * Math.acos(c); return [[a[0] + Math.cos(h) * l1, a[1] + Math.sin(h) * l1], e]; };
/** sleeve or trouser leg with shade strip, rim and folds */
function limb(a, b, c, w, fill, o = {}) {
  const p = tube(a, b, c, ...w); ink(p, fill, { lw: o.lw ?? 5 }); ctx.save(); ctx.clip(p); const L = sh2(LIGHT.x), k = w[0];
  ln([[a[0] - L * k, a[1] + 4], [b[0] - L * w[1], b[1] + 4], [c[0] - L * w[2], c[1] + 4]].flatMap((v, i) => (i === 1 ? [v] : [v])), LIGHT.dark, k * 0.95);
  if (!o.far) ln([[a[0] + L * k * 1.08, a[1]], [b[0] + L * w[1] * 1.1, b[1]], [c[0] + L * w[2] * 1.1, c[1]]], LIGHT.warm, k * 0.34); else { ctx.fillStyle = 'rgba(28,12,70,.3)'; ctx.fill(p); }
  const f = 'rgba(28,18,51,.55)', dx = b[0] - (a[0] + c[0]) / 2, dy = b[1] - (a[1] + c[1]) / 2, n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n;
  for (const q of [-7, 2, 11]) ln([[b[0] - ux * w[1] + q * -uy, b[1] - uy * w[1] + q * ux], [b[0] - ux * 2 + q * -uy * 0.4, b[1] - uy * 2 + q * ux * 0.4]], f, 2.4);
  if (o.patch) { ctx.translate(b[0] + ux * 2, b[1] + uy * 2); ctx.rotate(0.3); ctx.fillStyle = o.patch; ctx.fillRect(-10, -10, 20, 20); ctx.setLineDash([4, 4]); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(-10, -10, 20, 20); ctx.setLineDash([]); }
  ctx.restore();
}
const finger = (a, b, c, w, skin) => { ln([a, b, c], INK, w + 6); };
export function hand(x, y, ang, type, skin, sx = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(1.12, 1.12 * sx);
  const F = (l) => { l.forEach((f) => ln(f, INK, 14.5)); ink(P((p) => p.roundRect(-7, -11, 22, 22, 9)), skin, { lw: 3.6 }); l.forEach((f) => ln(f, skin, 8)); };
  if (type === 'open') { F([[[10, -8], [24, -14], [33, -16]], [[13, -3], [28, -5], [38, -5]], [[13, 3], [28, 5], [36, 6]], [[10, 8], [22, 13], [29, 16]], [[0, -9], [4, -20], [13, -27]]]); }
  else if (type === 'point') { F([[[12, -6], [26, -7], [40, -7]], [[10, 1], [19, 2], [14, 5]], [[9, 7], [16, 9], [11, 10]], [[2, -9], [10, -16], [17, -15]]]); }
  else if (type === 'flat') { F([[[10, -7], [24, -7], [35, -5]], [[12, -2], [26, -2], [37, 0]], [[12, 3], [25, 4], [34, 5]], [[2, 8], [10, 14], [19, 13]]]); }
  else { ink(P((p) => p.roundRect(-7, -12, 25, 24, 10)), skin, { lw: 3.6 }); for (const q of [-5, 1, 7]) ln([[8, q], [17, q]], INK, 2.2); ln([[0, -9], [9, -15], [15, -9]], INK, 12); ln([[0, -9], [9, -15], [15, -9]], skin, 6.5); }
  ctx.restore();
}
// ------------------------------------------------------------------ faces
export const M = {
  calm: { lid: 0.18, br: [0, 0], m: 'flat' }, tired: { lid: 0.55, br: [2, -0.12], m: 'flat', bag: 1 }, cold: { lid: 0.3, br: [2, -0.25], m: 'wobble', bag: 1 }, happy: { lid: 0.12, low: 0.25, br: [-5, 0.05], m: 'grin' }, smirk: { lid: 0.35, br: [0, 0.18], m: 'smirk' },
  shock: { lid: -0.1, big: 1.22, pup: 0.62, br: [-15, -0.1], m: 'o' }, scared: { lid: 0, big: 1.14, pup: 0.7, br: [-10, -0.38], m: 'wobble', sweat: 1 }, yell: { lid: 0.08, low: 0.1, br: [2, 0.42], m: 'yell' }, grit: { lid: 0.16, low: 0.14, br: [3, 0.4], m: 'grit', sweat: 1 }, puzzled: { lid: 0.1, br: [-4, 0.24], br2: [-14, -0.12], m: 'side' }, sleep: { lid: 1, br: [2, -0.08], m: 'snore' }, sus: { lid: 0.42, low: 0.26, br: [5, 0.3], m: 'side' }, think: { lid: 0.12, br: [-3, 0.15], br2: [-12, 0], m: 'small' }, mad: { lid: 0.2, low: 0.15, br: [6, 0.5], m: 'grit' }, awe: { lid: 0, big: 1.15, br: [-12, 0], m: 'small' },
};
function eye(x, y, a, b, f, skin, t, seed) {
  const g = f.big || 1; a *= g; b *= g; const bl = f.lid >= 1 ? 0 : clamp(1 - Math.abs(((t * 0.31 + rnd(seed) * 3) % 1) - 0.5) * 34); const lid = Math.max(f.lid ?? 0.15, bl), p = el(x, y, a, b); ctx.fillStyle = '#FFFDF6'; ctx.fill(p); ctx.save(); ctx.clip(p);
  const [lx, ly] = f.look || [0.2, 0], r = 7.6 * (f.pup || 1) * (0.9 + a / 60), px = x + lx * (a - r * 0.8), py = y + ly * (b - r * 0.9); ctx.fillStyle = f.iris || '#5a3418'; ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill(); ctx.fillStyle = '#120a22'; ctx.beginPath(); ctx.arc(px, py, r * 0.62, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px + r * 0.34, py - r * 0.38, r * 0.34, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(60,30,110,.16)'; ctx.fillRect(x - a, y - b, a * 2, b * 0.55);
  if (lid > 0) { ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(x, y - b * 2 + b * 2 * lid, a * 1.5, b * 1.08, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3.4; ctx.stroke(); }
  if (f.low) { ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(x, y + b * 2 - b * 2 * f.low, a * 1.5, b * 1.05, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke(); } ctx.restore();
  ctx.strokeStyle = 'rgba(150,70,60,.75)'; ctx.lineWidth = 2; ctx.stroke(p); ctx.beginPath(); ctx.ellipse(x, y, a, b, 0, Math.PI * 1.04, Math.PI * 1.96); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
}
function mouth(m, t, o) {
  const x = 26, y = 41, d = '#5b1530', talk = o.talk ? Math.abs(Math.sin(t * 13) * 0.6 + Math.sin(t * 21) * 0.4) : 1;
  const hole = (p) => { ink(p, d, { lw: 2.8, in: () => { ctx.fillStyle = '#fff8ea'; ctx.fillRect(-20, y - 24, 90, 13); ctx.fillStyle = '#e2566d'; ctx.beginPath(); ctx.ellipse(x, y + 17, 13, 9, 0, 0, TAU); ctx.fill(); } }); };
  if (m === 'flat') ln([[12, y], [24, y + 1], [38, y - 1]], INK, 4); else if (m === 'small') ln([[20, y], [27, y + 2], [33, y]], INK, 4); else if (m === 'side') ln([[14, y + 3], [27, y - 4], [39, y - 3]], INK, 4);
  else if (m === 'smirk') { ln([[12, y], [28, y + 7], [42, y - 8]], INK, 4); ln([[41, y - 12], [45, y - 8], [43, y - 3]], INK, 3); }
  else if (m === 'wobble') { ctx.beginPath(); for (let i = 0; i <= 14; i++) ctx.lineTo(10 + i * 2.1, y + Math.sin(i * 1.3 + t * 9) * 3); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); }
  else if (m === 'o') hole(el(x, y + 5, 10 + talk * 2, 12 + talk * 4)); else if (m === 'snore') hole(el(x + 2, y + 2, 6 + 2 * Math.sin(t * 2.2), 5 + 3 * Math.sin(t * 2.2)));
  else if (m === 'yell') { const h = 8 + 15 * talk; hole(P((p) => { p.moveTo(8, y - 10); p.quadraticCurveTo(28, y - 15, 44, y - 11); p.quadraticCurveTo(48, y + h, 26, y + h + 3); p.quadraticCurveTo(8, y + h, 8, y - 10); })); }
  else if (m === 'grin' || m === 'grit') { const u = m === 'grin'; ink(P((p) => { p.moveTo(6, y - (u ? 7 : 5)); p.quadraticCurveTo(26, y + (u ? 1 : -9), 45, y - (u ? 11 : 6)); p.quadraticCurveTo(44, y + 12, 25, y + 13); p.quadraticCurveTo(8, y + 11, 6, y - 5); }), '#FFFBEF', { lw: 2.8, in: () => { for (let i = 1; i < 6; i++) ln([[5 + i * 6.8, y - 14], [6 + i * 6.6, y + 16]], INK, 1.8); ln([[4, y + 2], [26, y + 4], [48, y]], INK, 1.8); } }); }
}
const HAIRC = ['#6b3d1f', '#d9a441', '#2c1c1a', '#a8552a', '#8a6a42', '#c9c3bd'];
export const HATS = {};
export function hat(k, o = {}) {
  const c = o.hatC; if (HATS[k]) return HATS[k](c, o);
  if (k === 'helm') {
    const f = c || '#6f8f7a';
    ln([[-30, 10], [-20, 52], [16, 70]], INK, 9); ln([[-30, 10], [-20, 52], [16, 70]], '#7a4a2a', 5); ink(bx(-27, 34, 10, 11, 2), '#d9d3c4', { lw: 2 });
    ink(P((p) => { p.moveTo(-82, 16); p.quadraticCurveTo(-70, -8, -72, -34); p.bezierCurveTo(-70, -112, 58, -116, 64, -40); p.quadraticCurveTo(80, -32, 84, -20); p.quadraticCurveTo(40, -36, -6, -26); p.quadraticCurveTo(-34, -18, -42, 14); p.quadraticCurveTo(-62, 26, -82, 16); }), f, { sh: 13, rim: 7, in: () => { ln([[-76, -20], [-4, -48], [70, -36]], 'rgba(28,18,51,.3)', 3); if (o.net) { for (let i = -5; i < 7; i++) { ln([[i * 16 - 40, -110], [i * 16 + 10, 20]], 'rgba(28,18,51,.4)', 2); ln([[i * 16 + 40, -110], [i * 16 - 30, 20]], 'rgba(28,18,51,.4)', 2); } } for (let i = 0; i < 7; i++) { const x = -60 + rnd(i + (o.seed || 1) * 3) * 110, y = -90 + rnd(i * 3 + (o.seed || 1)) * 60; ln([[x, y], [x + 7, y + 3]], 'rgba(255,255,255,.35)', 2); } } });
    ln([[-52, -62], [-38, -90], [-6, -96]], 'rgba(255,255,255,.75)', 7); ink(el(-40, -26, 4), '#c9c3a8', { lw: 2 }); ln([[-78, 13], [-62, 20], [-46, 10]], 'rgba(255,255,255,.35)', 3);
    if (o.leaf) for (let i = 0; i < 9; i++) at(-58 + i * 14, -80 - Math.sin(i / 8 * 3.1) * 18 + rnd(i) * 10, 1, i * 1.7, () => ink(el(0, 0, 12, 6), ['#5fae5a', '#8cc152', '#d98f3a'][i % 3], { lw: 2.4 }));
  } else if (k === 'cap') {
    const f = c || '#7d9484'; ink(P((p) => { p.moveTo(-64, -20); p.bezierCurveTo(-70, -84, -40, -98, 0, -94); p.bezierCurveTo(46, -96, 62, -66, 56, -28); p.quadraticCurveTo(0, -40, -64, -20); }), f, { sh: 11, rim: 6 }); ink(P((p) => { p.moveTo(-65, -22); p.quadraticCurveTo(-20, -58, 34, -52); p.lineTo(57, -30); p.quadraticCurveTo(0, -38, -64, -12); p.closePath(); }), f, { lw: 3.4, sh: 5 }); ink(P((p) => { p.moveTo(24, -36); p.quadraticCurveTo(66, -44, 92, -20); p.quadraticCurveTo(60, -20, 26, -24); p.closePath(); }), '#566b5e', { rim: 4 }); ink(el(33, -42, 3.6), '#d8dcd0', { lw: 2 }); ink(el(43, -40, 3.6), '#d8dcd0', { lw: 2 });
  } else if (k === 'peak') {
    ink(P((p) => { p.moveTo(-66, -44); p.bezierCurveTo(-96, -100, -30, -112, 10, -124); p.bezierCurveTo(56, -132, 92, -96, 66, -52); p.quadraticCurveTo(0, -70, -66, -44); }), c || '#8fa79a', { sh: 12, rim: 7 }); ln([[-74, -68], [0, -96], [78, -84]], 'rgba(28,18,51,.35)', 3);
    ink(P((p) => { p.moveTo(-66, -46); p.quadraticCurveTo(0, -72, 66, -54); p.lineTo(64, -28); p.quadraticCurveTo(0, -46, -64, -20); p.closePath(); }), '#2f4a44', { lw: 4 }); ln([[-65, -45], [0, -70], [66, -53]], '#e9e4d0', 3); ink(P((p) => { p.moveTo(8, -40); p.quadraticCurveTo(64, -46, 88, -12); p.quadraticCurveTo(56, -20, 10, -24); p.closePath(); }), '#20182e', { in: () => ln([[30, -34], [60, -32], [78, -18]], 'rgba(255,255,255,.7)', 4) }); ln([[-20, -40], [20, -42], [60, -36]], '#f0ead2', 5); ink(el(42, -60, 6), '#f1d36a', { lw: 2.4 }); ink(el(40, -92, 6, 5), '#e9e4d0', { lw: 2.4 });
  } else if (k === 'nightcap') {
    ink(P((p) => { p.moveTo(-62, -26); p.bezierCurveTo(-60, -110, 10, -120, 10, -118); p.quadraticCurveTo(-90, -150, -112, -40 + (o.sw || 0)); p.lineTo(-92, -36 + (o.sw || 0)); p.quadraticCurveTo(-80, -90, -50, -90); p.lineTo(56, -40); p.closePath(); }), c || '#ff7d8a', { sh: 9, rim: 6, in: () => { for (let i = 0; i < 6; i++) ln([[-110 + i * 30, -10], [-80 + i * 30, -140]], '#fff3dc', 9); } }); ink(el(-102, -32 + (o.sw || 0), 13), '#fff7e6', { sh: 4 }); ink(bx(-66, -42, 126, 22, 11), '#fff7e6', { sh: 5 });
  } else if (k === 'brodie') {
    ink(P((p) => { p.moveTo(-88, -30); p.quadraticCurveTo(-70, -48, -60, -58); p.bezierCurveTo(-46, -112, 40, -114, 56, -58); p.quadraticCurveTo(70, -46, 90, -32); p.quadraticCurveTo(0, -56, -88, -30); }), c || '#8d8a4c', { sh: 11, rim: 7, in: () => { for (let i = -6; i < 8; i++) { ln([[i * 15 - 30, -112], [i * 15 + 20, -20]], 'rgba(28,18,51,.45)', 2.2); ln([[i * 15 + 30, -112], [i * 15 - 20, -20]], 'rgba(28,18,51,.45)', 2.2); } } }); ln([[-46, -30], [-34, 30], [8, 68]], INK, 7); ln([[-46, -30], [-34, 30], [8, 68]], '#c9b27a', 3.6);
  }
}
/** o: skin, hair, nose 0-3, jaw, tash, stubble, freckles, scar, specs, bandage, hat, f (mood) */
export function head(f, o, t) {
  const sk = o.skin || '#f3bd93', j = o.jaw ?? 1, hc = o.hairC || HAIRC[(o.seed || 0) % 6]; f = { ...f, look: f.look };
  if (o.hat !== 'helm') ink(P((p) => { p.moveTo(-58, -46); p.quadraticCurveTo(-74, 0, -52, 42); p.lineTo(-24, 34); p.lineTo(-20, -40); p.closePath(); }), hc, { sh: 6 });
  const face = P((p) => { p.moveTo(-58, -14); p.bezierCurveTo(-60, -76, 52, -80, 54, -18); p.bezierCurveTo(57, 6, 56 * j, 30, 48 * j, 50); p.bezierCurveTo(40 * j, 74, 4, 76, -14 * j, 64); p.bezierCurveTo(-42 * j, 52, -57, 30, -58, -14); });
  ink(face, sk, { sh: 13, rim: 6, in: () => {
    ctx.fillStyle = 'rgba(240,80,90,.3)'; ctx.beginPath(); ctx.ellipse(-2, 27, 15, 9, 0, 0, TAU); ctx.ellipse(50, 26, 9, 8, 0, 0, TAU); ctx.fill();
    if (o.stubble) for (let i = 0; i < 46; i++) { const a = rnd(i + (o.seed || 0) * 9) * 2.7 + 0.1, r = 0.72 + rnd(i * 3) * 0.3; ctx.fillStyle = 'rgba(50,26,40,.5)'; ctx.beginPath(); ctx.ellipse(11.2 + Math.cos(a) * 46 * r, 23.8 + Math.sin(a) * 47 * r, 1.15, 2.1, 0.25, 0, 7); ctx.fill(); }
    if (o.freckles) for (let i = 0; i < 8; i++) { ctx.fillStyle = 'rgba(170,80,40,.7)'; ctx.beginPath(); ctx.arc(-8.3 + rnd(i) * 22, 19.7 + rnd(i * 5) * 12, 1.9, 0, 7); ctx.fill(); }
    if (o.soot) { ctx.fillStyle = 'rgba(40,24,50,.35)'; ctx.beginPath(); ctx.ellipse(-26, 40, 16, 7, -0.6, 0, TAU); ctx.ellipse(30, -34, 14, 5, 0.3, 0, TAU); ctx.fill(); }
    if (o.old) { ln([[-6, -34], [18, -38], [44, -34]], 'rgba(120,50,40,.5)', 2.4); ln([[-4, -42], [18, -46], [40, -42]], 'rgba(120,50,40,.4)', 2.2); ln([[-16, 2], [-24, 6]], 'rgba(120,50,40,.6)', 2.2); ln([[-16, 6], [-23, 12]], 'rgba(120,50,40,.6)', 2.2); }
    if (o.scar) { ln([[-14, 14], [-2, 34]], '#b0504a', 3.4); ln([[-14, 24], [-4, 20]], '#b0504a', 2.4); }
  } });
  ink(P((p) => { p.ellipse(-35, 10, 13, 18, -0.15, 0, TAU); }), sk, { lw: 3.6, sh: 4 }); ln([[-30, 2], [-42, 6], [-34, 18]], 'rgba(150,60,50,.8)', 3);
  if (o.hair !== 'bald' && o.hat !== 'helm') ink(P((p) => { p.moveTo(-46, -30); p.lineTo(-24, -34); p.quadraticCurveTo(-20, -8, -26, 2); p.quadraticCurveTo(-34, -10, -46, -8); p.closePath(); }), hc, { lw: 3 });
  if (f.bag) { ln([[0, 18], [10, 23], [22, 18]], 'rgba(130,60,90,.7)', 2.6); ln([[33, 17], [41, 21], [48, 16]], 'rgba(130,60,90,.7)', 2.6); }
  const s = o.seed || 0; eye(42, -3, 11, 17, f, sk, t, s); eye(9, -3, 15.5, 18.5, f, sk, t, s);
  const br = f.br || [0, 0], b2 = f.br2 || br, bw = o.brow || 8, bc = o.browC || (hc === '#d9a441' ? '#a8742a' : hc); at(9, -31 + br[0], 1, br[1], () => { ln([[-17, 2], [0, -5], [16, 1]], INK, bw + 4); ln([[-17, 2], [0, -5], [16, 1]], bc, bw - 1); }); at(43, -30 + b2[0], 1, -b2[1], () => { ln([[-10, 1], [1, -4], [11, 2]], INK, bw + 3); ln([[-10, 1], [1, -4], [11, 2]], bc, bw - 2); });
  mouth(f.m, t, f);
  if (o.tash) { const c = o.tash; ink(P((p) => { if (o.tashS === 'big') { p.moveTo(28, 22); p.bezierCurveTo(6, 20, -4, 36, -16, 32); p.bezierCurveTo(-8, 50, 18, 44, 30, 36); p.bezierCurveTo(42, 44, 56, 40, 62, 26); p.bezierCurveTo(50, 32, 46, 20, 28, 22); } else { p.moveTo(28, 24); p.quadraticCurveTo(10, 24, 5, 37); p.quadraticCurveTo(28, 32, 48, 35); p.quadraticCurveTo(46, 23, 28, 24); } }), c, { lw: 3, sh: 4 }); }
  const N = [[[30, -4], [56, 6], [58, 20], [40, 28], [26, 20]], [[32, -8], [72, 16], [66, 24], [42, 27], [28, 19]], [[30, 0], [52, 0], [62, 16], [46, 30], [24, 20]], [[32, -6], [62, -2], [66, 26], [44, 27], [28, 18]]][o.nose ?? s % 4];
  ink(P((p) => { p.moveTo(...N[0]); p.quadraticCurveTo(...N[1], ...N[2]); p.quadraticCurveTo(N[2][0] - 4, N[2][1] + 10, ...N[3]); p.quadraticCurveTo(N[4][0], N[4][1] + 8, ...N[4]); p.lineTo(30, 6); }), sk, { lw: 3, in: () => { ctx.fillStyle = 'rgba(240,70,80,.35)'; ctx.beginPath(); ctx.arc(N[2][0] - 3, N[2][1], 13, 0, TAU); ctx.fill(); } }); ctx.fillStyle = sk; ctx.fillRect(26, -4, 9, 20); ln([[46, 27], [40, 24]], INK, 2.6);
  if (o.specs) { for (const [x, r] of [[9, 20], [43, 15]]) { ctx.strokeStyle = INK; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.ellipse(x, -2, r, 21, 0, 0, TAU); ctx.stroke(); } ln([[29, -4], [28, -4]], INK, 3); ln([[-11, -4], [-32, 0]], INK, 3); ln([[0, -14], [8, -6]], 'rgba(255,255,255,.8)', 4); }
  if (o.plaster) at(-8, -34, 1, -0.5, () => { ink(bx(-15, -6, 30, 12, 5), '#ffdcae', { lw: 2.6 }); ctx.fillStyle = '#e9b27c'; ctx.fillRect(-5, -5, 10, 10); });
  hat(o.hat, { ...o, seed: s });
  if (o.hat === 'none' || !o.hat) ink(P((p) => { p.moveTo(-62, -8); p.bezierCurveTo(-76, -96, 30, -104, 58, -30); p.quadraticCurveTo(34, -30, 20, -50); p.quadraticCurveTo(-6, -30, -40, -34); p.closePath(); }), hc, { sh: 9, rim: 6 });
  if (o.cig) { ln([[40, 44], [66, 50]], INK, 9); ln([[40, 44], [62, 49]], '#fff7e6', 5); ln([[62, 49], [66, 50]], '#ff7a2a', 5); for (let i = 0; i < 4; i++) { const q = (t * 0.5 + i / 4) % 1; ctx.fillStyle = `rgba(235,225,255,${0.45 * (1 - q)})`; ctx.beginPath(); ctx.arc(70 + Math.sin(q * 7 + i) * 9, 42 - q * 80, 5 + q * 13, 0, TAU); ctx.fill(); } }
  if (f.sweat) for (let i = 0; i < 3; i++) { const q = (t * 0.8 + i / 3) % 1; ink(P((p) => { const x = [-20, 58, -48][i], y = -20 + q * 60; p.moveTo(x, y - 11); p.quadraticCurveTo(x + 8, y + 4, x, y + 6); p.quadraticCurveTo(x - 8, y + 4, x, y - 11); }), '#a5ecff', { lw: 2.2 }); }
  if (o.over) o.over();
  if (f.fog) for (let i = 0; i < 3; i++) { const q = (t * 0.7 + i / 3) % 1; ctx.fillStyle = `rgba(225,230,255,${0.4 * (1 - q)})`; ctx.beginPath(); ctx.arc(62 + q * 60, 42 - q * 16, 7 + q * 20, 0, TAU); ctx.fill(); }
}
// ------------------------------------------------------------------ outfits
export const FIT = {
  heer: { coat: '#6f9079', coatD: '#3f5f56', leg: '#7583a0', boot: '#2a2036', kit: 1 }, coat: { coat: '#7e8fa6', coatD: '#3d5570', leg: '#68748f', boot: '#2a2036', kit: 1, long: 1 }, off: { coat: '#8aa694', coatD: '#2f4a44', leg: '#9aa0aa', boot: '#241a30', off: 1, breech: 1 },
  ww1g: { coat: '#7f978c', coatD: '#8a3f4a', leg: '#7a8494', boot: '#2a2036', kit: 1 }, ww1c: { coat: '#b08d4e', coatD: '#8a6d35', leg: '#b08d4e', boot: '#4a2c24', can: 1, putt: 1 }, para: { coat: '#9db06a', coatD: '#5f7a4a', leg: '#7583a0', boot: '#2a2036', kit: 1, camo: ['#5f7a4a', '#c9a45a', '#4a5f52'] }, civ: { coat: '#4a72c9', coatD: '#2f4a8a', leg: '#6a4a5a', boot: '#4a2c24', can: 0, civ: 1 }, police: { coat: '#33407a', coatD: '#1f2850', leg: '#33407a', boot: '#1a1428', off: 1 },
  can: { coat: '#a8894a', coatD: '#8a6d35', leg: '#a8894a', boot: '#3a2430', can: 1 }, night: { coat: '#fff0d6', coatD: '#e8b9a0', leg: '#f3bd93', boot: '#d8604f', gown: 1 },
};
function boot(k, a, fit, skin) {
  at(k[0], k[1], 1, a, () => {
    if (fit.sock) { ink(P((p) => { p.moveTo(-15, -30); p.lineTo(13, -30); p.quadraticCurveTo(16, -10, 34, -8); p.quadraticCurveTo(46, -2, 42, 10); p.lineTo(-16, 10); p.closePath(); }), '#fff3dc', { sh: 6, in: () => { ln([[-18, -22], [16, -22]], '#e2404a', 6); ln([[-18, -10], [18, -10]], '#e2404a', 5); } }); ink(el(40, 1, 7), '#f3bd93', { lw: 2.6 }); return; }
    if (fit.gown) { ink(P((p) => { p.moveTo(-16, -14); p.quadraticCurveTo(0, -20, 14, -12); p.quadraticCurveTo(40, -8, 38, 8); p.lineTo(-18, 8); p.closePath(); }), fit.boot, { sh: 6 }); ink(el(20, -12, 8), '#fff7e6', { lw: 2.6 }); return; }
    ink(P((p) => { p.moveTo(-17, -20); p.lineTo(15, -20); p.quadraticCurveTo(20, -8, 38, -6); p.quadraticCurveTo(52, -2, 50, 11); p.lineTo(-18, 11); p.closePath(); }), fit.boot, { sh: 7, rim: 4 }); ln([[-18, 11], [50, 11]], '#8a5a3a', 6); ln([[-18, 15], [52, 15]], INK, 4); ln([[26, -2], [38, 0]], 'rgba(255,255,255,.75)', 4); for (const q of [-10, 6, 22, 36]) ln([[q, 13], [q + 3, 13]], '#d9d3c4', 3);
  });
}
/** pose: hip [x,up], lean, head, feet [[x,up,ang],[...]] (near, far), hands [[x,y,type,ang],[...]] from the shoulder (near, far), knee/elbow bend signs */
export function fig(o) {
  const { x, y, s = 1, dir = 1, t = 0, f = M.calm } = o, fit = { ...FIT[o.fit || 'heer'], ...(o.col || {}) }, p = { ...o.p }, skin = o.skin || '#f3bd93', sd = o.seed || 0;
  // raised arms go beside the head, never across the face
  { let [a, b] = p.hands.map((h) => [...h]); const up = (h) => h[1] < -25 && !h[6]; if (up(a) && a[0] >= 48 && !o.propN && !o.propF && !up(b)) [a, b] = [b, a]; if (up(a)) { a[0] = -66; a[4] = -1; } if (up(b)) b[0] = Math.max(b[0], 84); p.hands = [a, b]; }
  const nUp = p.hands[0][1] < -25 && !p.hands[0][6];
  ctx.save(); ctx.translate(x, y);
  if (o.shadow !== 0) { ctx.fillStyle = 'rgba(20,8,60,.4)'; ctx.beginPath(); ctx.ellipse(0, 6 * s, (o.sw || 88) * s, 14 * s, 0, 0, TAU); ctx.fill(); }
  ctx.scale(s * dir, s); const L0 = LIGHT._d; LIGHT._d = dir;
  const br = Math.sin(t * 2.1 + sd) * 1.8, hip = [p.hip[0], -p.hip[1]], c = Math.cos(p.lean || 0), n = Math.sin(p.lean || 0), B = (u, v) => [hip[0] + u * c - v * n, hip[1] + u * n + v * c], W = o.wide || 1;
  const sN = B(-27 * W, -100 + br), sF = B(30 * W, -100 + br), hN = B(-14, 2), hF = B(15, 0), out = {};
  const leg = (h, ft, far) => { const a = [ft[0], -ft[1] - 20], [k, e] = ik(h, a, 82, 80, -(p.knee ?? 1)); const w = fit.gown ? [16, 13, 11] : fit.breech ? [31, 19, 17] : [25, 20, 17]; limb(h, k, e, w, fit.leg, { far, patch: !far && !fit.gown && sd % 3 === 1 ? '#5a6a8a' : null });
    if (!fit.gown && !fit.can && !fit.civ) { const m = [lerp(k[0], e[0], 0.3), lerp(k[1], e[1], 0.3)]; limb(m, [lerp(k[0], e[0], 0.65), lerp(k[1], e[1], 0.65)], e, [22, 20, 17], fit.boot, { far }); const u = [m[0] - e[0], m[1] - e[1]], d = Math.hypot(...u) || 1, nx = -u[1] / d, ny = u[0] / d; ln([[m[0] - nx * 21, m[1] - ny * 21], [m[0] + nx * 21, m[1] + ny * 21]], INK, 11); ln([[m[0] - nx * 20, m[1] - ny * 20], [m[0] + nx * 20, m[1] + ny * 20]], '#5b4a68', 5); ln([[lerp(k[0], e[0], 0.5) + 10, lerp(k[1], e[1], 0.5)], [lerp(k[0], e[0], 0.85) + 9, lerp(k[1], e[1], 0.85)]], 'rgba(255,255,255,.55)', 4); }
    if (fit.can) { const m = [lerp(k[0], e[0], 0.72), lerp(k[1], e[1], 0.72)]; limb(m, [(m[0] + e[0]) / 2, (m[1] + e[1]) / 2], e, [18, 18, 17], '#cdbb84', { far }); if (fit.putt) for (let i = 0; i < 4; i++) { const q = i / 4, X = lerp(m[0], e[0], q), Yy = lerp(m[1], e[1], q); ln([[X - 16, Yy + 2], [X + 16, Yy + 8]], 'rgba(28,18,51,.55)', 2.6); } }
    boot([e[0], e[1] + 8], ft[2] || 0, !far && o.sock ? { sock: 1 } : fit); };
  const arm = (sh, h, far) => { const a = [sh[0] + h[0], sh[1] + h[1]], [k, e] = ik(sh, a, 60, 56, h[4] ?? 1); const key = far ? 'F' : 'N', ang = h[3] ?? Math.atan2(e[1] - k[1], e[0] - k[0]), pr = far ? o.propF : o.propN; if (pr && !(far ? o.overF : o.overN)) at(e[0], e[1], 1, 0, () => pr(ang));
    const g = o.gloves; limb(sh, k, e, [20, 17, 14], fit.coat, { far, patch: !far && sd % 4 === 2 ? fit.coatD : null }); const d = Math.atan2(e[1] - k[1], e[0] - k[0]); at(e[0], e[1], 1, d, () => { ink(bx(-13, -16, 15, 32, 4), fit.coatD, { lw: 3.6 }); ink(el(-6, 9, 2.6), '#d8dcd0', { lw: 1.6 }); }); if (h[2] !== 'none') hand(e[0] + Math.cos(d) * 6, e[1] + Math.sin(d) * 6, ang, h[2] || 'fist', g || skin, h[5] || 1); if (pr && (far ? o.overF : o.overN)) at(e[0], e[1], 1, 0, () => pr(ang)); out[key] = e; };
  if (o.back) at(hip[0], hip[1], 1, p.lean || 0, () => o.back());
  if (!o.farFront) arm(sF, p.hands[1], 1);
  leg(hF, p.feet[1], 1); leg(hN, p.feet[0], 0);
  at(hip[0], hip[1], 1, p.lean || 0, () => {
    const hem = fit.skirt ? 96 : fit.long ? 78 : fit.gown ? 104 : fit.can ? 8 : 34, sw = (p.swing || 0) + Math.sin(t * 2 + sd) * 2, w = W;
    if (fit.kit) { ink(P((q) => { q.roundRect(-62 * w, -26, 30, 66, 8); }), '#7a8a80', { sh: 6, rim: 4, in: () => { for (let i = 0; i < 5; i++) ln([[-60 * w + i * 7, -12], [-60 * w + i * 7, 40]], 'rgba(28,18,51,.45)', 2.4); } }); ln([[-62 * w, -12], [-32, -12]], INK, 3); }
    ink(P((q) => { q.moveTo(-34 * w, -112 + br); q.quadraticCurveTo(0, -124 + br, 36 * w, -112 + br); q.quadraticCurveTo(52 * w, -100, 48 * w, -70); q.quadraticCurveTo(48 * w, -40, 38 * w, -14); q.lineTo((fit.long ? 58 : 46) * w + sw, hem); q.quadraticCurveTo(0, hem + 12, (fit.long ? -54 : -46) * w + sw, hem - 2); q.lineTo(-38 * w, -14); q.quadraticCurveTo(-50 * w, -50, -50 * w, -74); q.quadraticCurveTo(-50 * w, -104, -34 * w, -112 + br); }), fit.coat, { sh: 15, rim: 7, in: () => {
      if (fit.camo) for (let i = 0; i < 26; i++) { ctx.fillStyle = fit.camo[i % 3]; ctx.beginPath(); const X = (rnd(i + sd) - 0.5) * 110, Yy = -112 + rnd(i * 3 + sd) * 160; ctx.moveTo(X, Yy); ctx.lineTo(X + 18 + rnd(i) * 10, Yy + 5); ctx.lineTo(X + 12, Yy + 16); ctx.lineTo(X - 6, Yy + 11); ctx.fill(); } const F = 'rgba(28,18,51,.5)'; ln([[14, -110], [22, -50], [16, -12]], F, 3); ln([[16, -6], [20, 30], [24 + sw, hem + 8]], F, 3); for (const [a, b, d, e2] of [[-34, -26, -20, -34], [-30, -18, -14, -24], [40, -28, 28, -34], [-40, -86, -30, -78], [36, 14, 32, 30], [-20, 10, -24, 30]]) ln([[a, b], [d, e2]], F, 2.6);
      if (fit.gown) { for (let i = 0; i < 4; i++) ln([[-34 + i * 22, 0], [-40 + i * 26, 110]], 'rgba(200,90,110,.55)', 5); ln([[-60, hem - 8], [0, hem + 4], [60, hem - 6]], '#fff', 8); }
    } });
    if (fit.civ) { for (const by of [-92, -68, -44, -20]) ink(el(17 + (by + 94) * 0.06, by, 4), '#fff3dc', { lw: 2 }); ink(bx(-34 * w, 6, 26, 5, 2), fit.coatD, { lw: 2.4 }); if (fit.vest) ink(P((q) => { q.moveTo(-32 * w, -110); q.lineTo(4, -60); q.lineTo(34 * w, -110); q.lineTo(42 * w, -10); q.lineTo(-40 * w, -10); q.closePath(); }), fit.vest, { lw: 3.4, sh: 8 }); if (fit.apron) ink(P((q) => { q.moveTo(-26, -70); q.lineTo(34, -70); q.lineTo(48, 70); q.quadraticCurveTo(6, 82, -40, 70); q.closePath(); }), fit.apron, { lw: 3.6, sh: 8, rim: 4 }); }
    if (!fit.gown && !fit.civ) {
      for (const [px, py, pw] of [[-30, -78, 27], [25, -76, 20]].concat(fit.can ? [] : [[-34, 8, 28], [27, 8, 18]])) { ink(bx(px * w, py, pw, 25, 4), fit.coat, { lw: 2.8, sh: 4 }); ink(P((q) => { q.moveTo(px * w - 1, py); q.lineTo(px * w + pw + 1, py); q.lineTo(px * w + pw, py + 8); q.lineTo(px * w + pw / 2, py + 12); q.lineTo(px * w, py + 8); q.closePath(); }), fit.coat, { lw: 2.6 }); ink(el(px * w + pw / 2, py + 7, 2.5), '#e2e0c8', { lw: 1.6 }); }
      for (const by of [-94, -72, -50, -28]) { ink(el(17 + (by + 94) * 0.06, by, 3.8), fit.off ? '#f1d36a' : '#dcdcc8', { lw: 2 }); }
      if (fit.long) for (const by of [-94, -72, -50, 14, 36]) ink(el(36, by, 3.8), '#dcdcc8', { lw: 2 });
    } else for (const by of [-92, -72, -52]) ink(el(16, by, 4), '#ff7d8a', { lw: 2 });
    if (fit.kit) { ln([[-30 * w, -112], [-24, -60], [-20, -12]], INK, 10); ln([[-30 * w, -112], [-24, -60], [-20, -12]], '#4a3040', 5.4); ln([[38 * w, -108], [36, -60], [32, -12]], INK, 9); ln([[38 * w, -108], [36, -60], [32, -12]], '#4a3040', 4.6); }
    if (fit.off) { ln([[-36 * w, -104], [0, -60], [36 * w, -14]], INK, 11); ln([[-36 * w, -104], [0, -60], [36 * w, -14]], '#8a4f2a', 6); }
    if (!fit.gown && !fit.civ) { ink(P((q) => { q.moveTo(-41 * w, -20); q.quadraticCurveTo(0, -12, 42 * w, -20); q.lineTo(42 * w, -5); q.quadraticCurveTo(0, 4, -41 * w, -5); q.closePath(); }), fit.off ? '#8a4f2a' : fit.can ? '#d9c98f' : '#2a1c30', { lw: 3.6, rim: 3 }); ink(bx(11, -18, 17, 18, 3), '#d9d5cc', { lw: 2.8 }); ln([[15, -14], [20, -14]], '#fff', 3); }
    if (fit.kit) { for (const px of [-32, -19, -6, 31]) { if (px * w < 42) { ink(bx(px * w, -8, 12, 23, 3), '#4a3040', { lw: 2.8, sh: 3, rim: 2 }); ln([[px * w + 6, 0], [px * w + 6, 10]], '#c98f5a', 2.4); } } at(-44 * w, 14, 1, 0.08 + Math.sin(t * 3 + sd) * 0.03, () => { ink(P((q) => { q.moveTo(-15, -14); q.lineTo(13, -14); q.lineTo(16, 24); q.quadraticCurveTo(0, 32, -18, 24); q.closePath(); }), '#c2b184', { lw: 3.4, sh: 5 }); ink(P((q) => { q.moveTo(-16, -14); q.lineTo(14, -14); q.lineTo(12, 6); q.lineTo(-14, 6); q.closePath(); }), '#cfc096', { lw: 2.4 }); ink(P((q) => { q.roundRect(-8, -6, 22, 32, 10); }), '#8a5236', { lw: 3, sh: 4, rim: 3 }); ink(bx(-2, -12, 11, 9, 2), '#2a2036', { lw: 2.4 }); ln([[3, -4], [3, 26]], INK, 2.6); }); }
    if (fit.off) { at(-34, 16, 1, 0.1, () => { ink(bx(-14, -14, 30, 36, 4), '#8a4f2a', { lw: 3.4, sh: 5, rim: 3 }); ink(bx(-15, -15, 32, 16, 4), '#a5663a', { lw: 2.6 }); }); ln([[-20, -108], [12, -76], [30, -108]], INK, 5); at(8, -72, 1, 0.1, () => { ink(bx(-19, -10, 16, 26, 5), '#3a3048', { lw: 3, rim: 3 }); ink(bx(3, -10, 16, 26, 5), '#3a3048', { lw: 3, rim: 3 }); ink(bx(-6, -6, 12, 10, 2), '#5b4a68', { lw: 2 }); }); }
    if (fit.can) { ink(bx(-52 * w, -98, 14, 20, 3), '#c4402f', { lw: 2.6 }); }
    if (!fit.gown) for (const q of [-1, 1]) ink(P((r) => { r.moveTo(q * 20 + 1, -119 + br); r.lineTo(q * 43 * w, -109 + br); r.lineTo(q * 42 * w, -100 + br); r.lineTo(q * 20, -108 + br); r.closePath(); }), fit.coatD, { lw: 2.6 });
    ink(P((q) => { q.moveTo(-18, -124 + br); q.lineTo(30, -124 + br); q.lineTo(34, -104 + br); q.lineTo(18, -98 + br); q.lineTo(8, -106 + br); q.lineTo(-20, -104 + br); q.closePath(); }), fit.coatD, { lw: 3.4 }); if (fit.kit || fit.off) { ln([[22, -116], [30, -110]], '#d9e0d0', 4); }
    if (o.front) o.front();
    if (o.scarf) { ink(P((q) => { q.moveTo(-26, -132 + br); q.quadraticCurveTo(6, -112, 36, -132 + br); q.quadraticCurveTo(44, -112, 30, -100 + br); q.quadraticCurveTo(0, -88, -28, -106 + br); q.closePath(); }), o.scarf, { sh: 6, rim: 4, in: () => { for (let i = 0; i < 6; i++) ln([[-26 + i * 11, -132], [-22 + i * 11, -92]], 'rgba(180,60,20,.45)', 3); } }); at(24, -104, 1, -0.15 + (o.wind || 0) + Math.sin(t * 4) * 0.05, () => { ink(bx(-9, 0, 19, 48, 4), o.scarf, { sh: 5, rim: 3 }); for (const q of [-6, 0, 6]) ln([[q, 48], [q, 58]], INK, 3); ln([[-8, 34], [9, 34]], '#e2583a', 5); }); }
  });
  if (o.farFront) arm(sF, p.hands[1], 1);
  if (nUp) arm(sN, p.hands[0], 0);
  const hd = B(4, -166 + br); at(hd[0], hd[1], o.hs || 1.06, (p.lean || 0) * 0.35 + (p.head || 0) + Math.sin(t * 1.3 + sd) * 0.015, () => head(f, { ...o.face, skin, seed: sd }, t));
  if (!nUp) arm(sN, p.hands[0], 0);
  LIGHT._d = L0; ctx.restore(); return out;
}
// ------------------------------------------------------------------ poses
export const pose = {
  stand: (o = {}) => ({ hip: [0, 172], lean: 0.02, feet: [[-24, 0], [24, 0]], hands: [[-14, 100, 'fist'], [12, 98, 'fist']], ...o }),
  run: (ph, o = {}) => { const ft = (q) => { const c = Math.cos(q), s = Math.sin(q); return [c * 78 - 12, Math.max(0, s) * 62 + (s > 0 && c < 0 ? 26 * -c : 0), s > 0 ? 0.75 * Math.max(0, -c) + 0.1 : c > 0.4 ? -0.3 : 0.12]; }; return { hip: [0, 158 + 10 * Math.abs(Math.sin(ph))], lean: 0.26, feet: [ft(-ph), ft(-ph + Math.PI)], hands: [[-Math.cos(ph) * 62 + 10, 62 - 22 * Math.abs(Math.cos(ph)), 'fist'], [Math.cos(ph) * 60 + 10, 60 - 22 * Math.abs(Math.cos(ph)), 'fist']], swing: -10 + Math.sin(ph * 2) * 5, ...o }; },
  sit: (o = {}) => ({ hip: [-10, 82], lean: 0.12, feet: [[72, 0], [104, 0]], hands: [[62, 50, 'fist'], [52, 52, 'fist']], ...o }),
  crouch: (o = {}) => ({ hip: [-10, 112], lean: 0.34, feet: [[-44, 0], [50, 0]], hands: [[74, 60, 'fist'], [70, 52, 'fist']], ...o }),
};
// ------------------------------------------------------------------ things held
export const rifle = (a = 0) => at(0, 0, 1, a, () => { ink(P((p) => { p.moveTo(-92, 2); p.lineTo(-86, 26); p.lineTo(-34, 11); p.lineTo(92, 6); p.lineTo(92, -5); p.lineTo(-30, -7); p.closePath(); }), '#a3602f', { sh: 5, rim: 3 }); ln([[88, -3], [150, -5]], INK, 11); ln([[88, -3], [150, -5]], '#6b6a80', 5); ink(bx(-30, -14, 50, 10, 3), '#5b5a70', { lw: 3 }); ink(el(-14, -20, 5), '#8d8ca3', { lw: 2.6 }); ink(bx(140, -16, 5, 10), '#5b5a70', { lw: 2 }); for (const q of [38, 74]) ink(bx(q, -9, 8, 18, 2), '#5b5a70', { lw: 2.4 }); ctx.beginPath(); ctx.moveTo(-60, 16); ctx.quadraticCurveTo(10, 44, 76, 6); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); });
export const mug = (t, c = '#5cb7d8') => { ctx.save(); ctx.translate(18, -14); mug0(t, c); ctx.restore(); };
const mug0 = (t, c) => { ln([[14, -4], [30, 2], [14, 14]], INK, 9); ln([[14, -4], [30, 2], [14, 14]], c, 4); ink(bx(-15, -18, 30, 38, 5), c, { sh: 6, rim: 4 }); ink(el(0, -18, 15, 5), '#5a2f1c', { lw: 3 }); ln([[-15, 12], [15, 12]], '#fff', 3); for (let i = 0; i < 3; i++) { const q = (t * 0.6 + i / 3) % 1; ctx.strokeStyle = `rgba(255,245,235,${0.7 * (1 - q)})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-8 + i * 8, -26 - q * 40); ctx.quadraticCurveTo(-16 + i * 8 + Math.sin(t * 3 + i) * 8, -38 - q * 40, -8 + i * 8, -52 - q * 40); ctx.stroke(); } };
export const pot = () => { ln([[-22, -30], [0, -56], [22, -30]], INK, 6); ink(P((p) => { p.moveTo(-24, -26); p.lineTo(24, -26); p.lineTo(32, 26); p.quadraticCurveTo(0, 34, -32, 26); p.closePath(); }), '#e2583a', { sh: 9, rim: 6 }); ink(P((p) => { p.moveTo(27, -2); p.lineTo(52, -24); p.lineTo(58, -16); p.lineTo(30, 16); p.closePath(); }), '#e2583a', { lw: 4 }); ink(el(0, -28, 24, 6), '#f07a4a', { lw: 3.6 }); ink(el(0, -36, 5), '#2a2036', { lw: 2 }); for (const [x, y] of [[-14, 0], [4, 12], [12, -10]]) { ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(x, y, 5, 4); } };
export const torch = (a = 0) => at(0, 0, 1, a, () => { ink(bx(-24, -8, 44, 16, 4), '#4a4766', { lw: 3.6, rim: 3 }); ink(P((p) => { p.moveTo(18, -9); p.lineTo(34, -16); p.lineTo(34, 16); p.lineTo(18, 9); p.closePath(); }), '#8d8ca3', { lw: 3.6 }); ink(el(34, 0, 5, 15), '#fff3b0', { lw: 2.6 }); });
export const map = () => { ink(pl([[-70, -46], [-24, -54], [22, -44], [70, -52], [74, 38], [24, 48], [-22, 38], [-68, 48]]), '#fff0cf', { sh: 7, in: () => { ctx.fillStyle = '#9ed68a'; ctx.beginPath(); ctx.ellipse(-30, 0, 34, 26, 0.3, 0, TAU); ctx.fill(); ln([[-70, 20], [0, -20], [74, 10]], '#5cb7e8', 7); ln([[-24, -54], [-22, 40]], 'rgba(28,18,51,.35)', 3); ln([[22, -44], [24, 48]], 'rgba(28,18,51,.35)', 3); ln([[-50, 30], [10, 16], [60, -30]], '#e2583a', 4); for (const [x, y] of [[34, -14], [-6, 22], [-44, -20]]) { ln([[x - 6, y - 6], [x + 6, y + 6]], '#e2283a', 4); ln([[x + 6, y - 6], [x - 6, y + 6]], '#e2283a', 4); } } }); };
export const mp40 = (a = 0) => at(0, 0, 1, a, () => { ln([[-40, -2], [-84, 14]], INK, 10); ln([[-40, -2], [-84, 14]], '#6b6a80', 4); ink(bx(-42, -11, 84, 18, 4), '#4a4766', { lw: 4, rim: 3 }); ink(bx(40, -7, 44, 9, 3), '#6b6a80', { lw: 3.4 }); ink(bx(24, 4, 12, 46, 2), '#5b5a70', { lw: 3.4 }); ink(bx(-26, 4, 12, 26, 3), '#8a4f2a', { lw: 3.4 }); });

// ------------------------------------------------------------------ more hats (video 3)
const strap = (c = '#7a4a2a') => { ln([[-42, -24], [-30, 34], [10, 68]], INK, 8); ln([[-42, -24], [-30, 34], [10, 68]], c, 4); };
Object.assign(HATS, {
  brodie17: (c) => { ink(P((p) => { p.moveTo(-94, -28); p.quadraticCurveTo(-70, -48, -58, -56); p.bezierCurveTo(-44, -106, 40, -108, 56, -56); p.quadraticCurveTo(74, -46, 96, -30); p.quadraticCurveTo(0, -54, -94, -28); }), c || '#9a8f55', { sh: 12, rim: 8, in: () => { for (let i = 0; i < 6; i++) ln([[-46 + rnd(i) * 90, -92 + rnd(i * 3) * 40], [-38 + rnd(i) * 90, -89 + rnd(i * 3) * 40]], 'rgba(255,255,255,.4)', 2.4); } }); ln([[-44, -62], [-30, -86], [0, -94]], 'rgba(255,255,255,.7)', 6); strap('#c9a45a'); },
  para: (c) => { strap(); ink(P((p) => { p.moveTo(-68, -8); p.bezierCurveTo(-78, -104, 60, -112, 62, -34); p.quadraticCurveTo(66, -26, 66, -20); p.quadraticCurveTo(0, -36, -46, -4); p.quadraticCurveTo(-60, 2, -68, -8); }), c || '#8a9a62', { sh: 12, rim: 7, in: () => { for (let i = 0; i < 9; i++) { ctx.fillStyle = ['#5f7a4a', '#c9a45a', '#4a5f52'][i % 3]; ctx.beginPath(); ctx.ellipse(-60 + rnd(i) * 116, -94 + rnd(i * 5) * 74, 13, 7, i, 0, TAU); ctx.fill(); } } }); ln([[-48, -58], [-36, -82], [-6, -90]], 'rgba(255,255,255,.65)', 6); },
  wool: (c) => { ink(P((p) => { p.moveTo(-64, -14); p.bezierCurveTo(-72, -100, 48, -112, 58, -36); p.quadraticCurveTo(0, -48, -64, -14); }), c || '#5f7a5a', { sh: 11, rim: 6, in: () => { for (let i = -5; i < 6; i++) ln([[i * 13, -110], [i * 14 - 6, -20]], 'rgba(28,18,51,.32)', 2.4); } }); ink(P((p) => { p.moveTo(-67, -30); p.quadraticCurveTo(0, -66, 60, -54); p.lineTo(61, -30); p.quadraticCurveTo(0, -44, -65, -6); p.closePath(); }), c || '#5f7a5a', { lw: 4, sh: 5, rim: 3 }); },
  tam: (c) => { ink(P((p) => { p.moveTo(-60, -34); p.bezierCurveTo(-112, -62, -60, -112, 10, -98); p.bezierCurveTo(70, -92, 84, -50, 54, -38); p.quadraticCurveTo(0, -52, -60, -34); }), c || '#b0935a', { sh: 11, rim: 7 }); ink(P((p) => { p.moveTo(-62, -36); p.quadraticCurveTo(0, -60, 57, -42); p.lineTo(56, -26); p.quadraticCurveTo(0, -42, -60, -16); p.closePath(); }), '#8a6d35', { lw: 4 }); ink(el(-2, -101, 9), '#e2404a', { lw: 3.4 }); ink(el(-30, -52, 9, 11), '#e9e4d0', { lw: 2.8 }); },
  flat: (c) => { ink(P((p) => { p.moveTo(-64, -22); p.bezierCurveTo(-80, -82, -10, -100, 40, -74); p.quadraticCurveTo(70, -60, 62, -36); p.quadraticCurveTo(0, -48, -64, -22); }), c || '#7a5a8a', { sh: 10, rim: 6, in: () => { for (let i = -4; i < 6; i++) ln([[i * 18, -100], [i * 18 - 12, -20]], 'rgba(28,18,51,.25)', 2.4); } }); ink(P((p) => { p.moveTo(16, -44); p.quadraticCurveTo(66, -50, 88, -24); p.quadraticCurveTo(56, -28, 18, -30); p.closePath(); }), c || '#7a5a8a', { lw: 4, sh: 4 }); },
  felt: (c) => { ink(P((p) => { p.moveTo(-104, -26); p.quadraticCurveTo(-60, -44, -52, -48); p.bezierCurveTo(-56, -120, -20, -112, 0, -100); p.bezierCurveTo(24, -116, 58, -108, 52, -48); p.quadraticCurveTo(70, -42, 104, -28); p.quadraticCurveTo(0, -10, -104, -26); }), c || '#2e2440', { sh: 12, rim: 8 }); ln([[-52, -52], [0, -40], [52, -52]], '#8a4f2a', 9); ln([[30, -60], [62, -112]], '#ff7a5c', 5); },
  shawl: (c) => { ink(P((p) => { p.moveTo(-56, 58); p.bezierCurveTo(-96, -20, -70, -104, 4, -98); p.bezierCurveTo(56, -96, 64, -50, 56, -30); p.quadraticCurveTo(20, -66, -26, -44); p.quadraticCurveTo(-46, 0, -20, 60); p.quadraticCurveTo(-10, 92, 14, 84); p.lineTo(-10, 98); p.closePath(); }), c || '#e2404a', { sh: 12, rim: 7, in: () => { for (let i = 0; i < 16; i++) { ctx.fillStyle = '#fff3dc'; ctx.beginPath(); ctx.arc(-80 + rnd(i) * 140, -96 + rnd(i * 3) * 170, 5, 0, TAU); ctx.fill(); } } }); },
  bun: (c, o) => { const h = o.hairC || '#6b3d1f'; ink(el(-60, -58, 24), h, { sh: 6, rim: 4 }); ink(P((p) => { p.moveTo(-60, -4); p.bezierCurveTo(-84, -96, 40, -108, 57, -26); p.quadraticCurveTo(28, -62, -10, -46); p.quadraticCurveTo(-44, -36, -44, 4); p.closePath(); }), h, { sh: 9, rim: 6 }); },
});
