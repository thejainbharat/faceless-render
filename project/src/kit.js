// Elephant + bee paper cut-out kit (adapted from the paper cut-out helpers in crab-parasite/src/shots.js).
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';

export const SERIF = 'Caladea';
export const D = (a) => a * Math.PI / 180;

// ── paper pieces ────────────────────────────────────────────────────────────
let PAT = null;
function paperPattern() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${rnd(i) > 0.5 ? '255,255,255' : '60,40,20'},${0.08 + rnd(i + 1) * 0.12})`; g.fillRect(rnd(i + 2) * 256, rnd(i + 3) * 256, 1 + rnd(i + 4) * 2, 1 + rnd(i + 5) * 2); }
  g.strokeStyle = 'rgba(255,255,255,0.10)'; g.lineWidth = 1; for (let i = 0; i < 70; i++) { const x0 = rnd(i + 9) * 256, y0 = rnd(i + 19) * 256; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + 10 + rnd(i) * 30, y0 + (rnd(i + 7) - 0.5) * 8); g.stroke(); }
  return ctx.createPattern(c, 'repeat');
}
export function piece(p, fill, sh = 1, edge = true) {
  if (!PAT) PAT = paperPattern();
  ctx.save(); if (sh) { ctx.shadowColor = 'rgba(55,35,15,0.38)'; ctx.shadowBlur = 16 * sh; ctx.shadowOffsetX = 5 * sh; ctx.shadowOffsetY = 9 * sh; } ctx.fillStyle = fill; ctx.fill(p); ctx.restore();
  ctx.save(); ctx.clip(p); ctx.fillStyle = PAT; ctx.globalAlpha = 0.9; ctx.fill(p); ctx.restore();
  if (edge) { ctx.save(); ctx.strokeStyle = 'rgba(255,250,240,0.45)'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke(p); ctx.restore(); }
}
export const RR = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
export const CIR = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, TAU); return p; };
export const ELL = (x, y, rx, ry, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, TAU); return p; };
export const POLY = (pts) => { const p = new Path2D(); pts.forEach(([a, b], i) => (i ? p.lineTo(a, b) : p.moveTo(a, b))); p.closePath(); return p; };
export const SVGP = (d) => new Path2D(d);
export function pin(x, y, r = 9) { ctx.fillStyle = '#B8902F'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.fillStyle = '#E9C96A'; ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.4, 0, TAU); ctx.fill(); }
/** a torn paper label pinned on; auto-fits to maxW */
export function label(text, x, y, sc = 1, rot = -0.04, size = 52, fill = '#FBF6E8', col = '#3A2A1E', maxW = 960) {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.font = `700 ${size}px ${SERIF}`;
  let w = ctx.measureText(text).width + 60; const fit = Math.min(1, maxW / w); ctx.scale(fit, fit);
  const p = new Path2D(); p.moveTo(-w / 2, -size * 0.8); for (let i = 0; i <= 10; i++) p.lineTo(-w / 2 + w * i / 10, -size * 0.8 + (rnd(i + text.length) - 0.5) * 8); p.lineTo(w / 2, size * 0.8); for (let i = 10; i >= 0; i--) p.lineTo(-w / 2 + w * i / 10, size * 0.8 + (rnd(i + 30) - 0.5) * 8); p.closePath();
  piece(p, fill, 0.7); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); pin(0, -size * 0.8 + 6, 7); ctx.restore();
}
export function redX(x, y, s) { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(0.1); piece(POLY([[-50, -36], [-36, -50], [0, -14], [36, -50], [50, -36], [14, 0], [50, 36], [36, 50], [0, 14], [-36, 50], [-50, 36], [-14, 0]]), '#C8322B', 0.8); ctx.restore(); }
/** tapered ribbon along a centre line */
export function taper(pts, w0, w1) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const w = lerp(w0, w1, i / (n - 1)) / 2; L.push([pts[i][0] - dy * w, pts[i][1] + dx * w]); R.push([pts[i][0] + dy * w, pts[i][1] - dx * w]);
  }
  const p = new Path2D(); L.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); for (let i = n - 1; i >= 0; i--) p.lineTo(R[i][0], R[i][1]); p.closePath();
  const e = pts[n - 1], r = lerp(w0, w1, 1) / 2; p.moveTo(e[0] + r, e[1]); p.arc(e[0], e[1], r, 0, TAU); return p;
}
const crv = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1)));

// ── elephant colours ────────────────────────────────────────────────────────
const SK = '#A39C93', SK_D = '#827B73', SK_L = '#BDB6AC', EAR_IN = '#CFA39B', IVORY = '#F3EAD2', NAIL = '#D9D0BC';

function trunkPts(x0, y0, th0, len, curl, t, sway) {
  const n = 16; let x = x0, y = y0; const out = [[x, y]];
  for (let i = 1; i < n; i++) { const u = i / (n - 1), th = th0 - 1.15 * curl * u * u + Math.sin(t * 2.4 - u * 3) * sway * u; x += Math.cos(th) * len / n; y += Math.sin(th) * len / n; out.push([x, y]); }
  return out;
}
function trunk(pts, w0, w1, col = SK) {
  piece(taper(pts, w0, w1), col, 0.9, false);
  ctx.save(); ctx.strokeStyle = 'rgba(70,60,52,0.35)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 1; i < pts.length - 1; i += 1) { const a = pts[i - 1], b = pts[i + 1]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; const w = lerp(w0, w1, i / (pts.length - 1)) / 2 * 0.85; ctx.beginPath(); ctx.moveTo(pts[i][0] - dy * w, pts[i][1] + dx * w); ctx.quadraticCurveTo(pts[i][0] + dx * 6, pts[i][1] + dy * 6, pts[i][0] + dy * w, pts[i][1] - dx * w); ctx.stroke(); }
  ctx.restore();
}
function wrinkles(list) { ctx.save(); ctx.strokeStyle = 'rgba(60,52,46,0.38)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; list.forEach(([a, b, c, d, e, f]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo(c, d, e, f); ctx.stroke(); }); ctx.restore(); }
function leg(hx, ang, col, dark) {
  ctx.save(); ctx.translate(hx, -255); ctx.rotate(ang);
  piece(SVGP('M-58,0 C-66,90,-60,170,-56,238 L56,238 C62,170,66,90,58,0 Z'), col, 0.7);
  piece(ELL(0, 244, 66, 24), dark, 0.3, false); for (const nx of [-38, -13, 13, 38]) piece(ELL(nx, 252, 11, 13), NAIL, 0, false);
  wrinkles([[-44, 70, 0, 84, 44, 70], [-46, 130, 0, 144, 46, 130]]);
  ctx.restore();
}

/** side-view African elephant facing right; origin = ground under the middle of the body.
 *  o = { x, y, s, dir, t, gait (phase, 0 = standing), amp (leg swing), ear (0..1 flare), curl (trunk up 0..1), sway, bob } */
export function elephantSide(o) {
  const s = o.s ?? 1, t = o.t ?? 0, ph = o.gait ?? 0, amp = o.amp ?? 0.35, flare = o.ear ?? 0.15, bob = o.bob ? Math.abs(Math.sin(ph)) * 14 * o.bob : 0;
  ctx.save(); ctx.translate(o.x, o.y - bob * s); ctx.scale(s * (o.dir || 1), s);
  if (o.shadow !== false) { ctx.save(); ctx.fillStyle = 'rgba(60,40,20,0.22)'; ctx.beginPath(); ctx.ellipse(0, 6 + bob, 430, 34, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  const sw = (k) => (ph ? Math.sin(ph + k) * amp : 0);
  leg(-140, sw(Math.PI), SK_D, '#6E6862'); leg(240, sw(0), SK_D, '#6E6862');            // far legs
  // tail
  ctx.save(); ctx.translate(-318, -420); ctx.rotate(Math.sin(t * 3) * 0.12); ctx.strokeStyle = SK_D; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-34, 90, -22, 200); ctx.stroke(); piece(ELL(-22, 214, 18, 34, 0.1), '#4A4440', 0.4, false); ctx.restore();
  // body
  const body = SVGP('M-300,-250 C-395,-290,-410,-500,-290,-560 C-170,-625,60,-630,180,-575 C275,-535,340,-450,336,-340 C332,-270,280,-218,200,-214 C100,-205,-100,-195,-300,-250 Z');
  piece(body, SK, 1);
  ctx.save(); ctx.clip(body); const g = ctx.createLinearGradient(0, -620, 0, -190); g.addColorStop(0, 'rgba(255,255,255,0.16)'); g.addColorStop(0.55, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,30,25,0.30)'); ctx.fillStyle = g; ctx.fillRect(-460, -640, 900, 460); ctx.restore();
  wrinkles([[-250, -520, -140, -480, -40, -520], [-300, -430, -190, -380, -60, -420], [-220, -330, -110, -300, 0, -330], [60, -560, 130, -500, 200, -530], [-340, -360, -300, -310, -250, -280], [120, -300, 190, -270, 250, -300]]);
  // head + trunk
  piece(SVGP('M200,-585 C290,-640,420,-620,462,-520 C480,-470,470,-420,452,-385 L400,-300 C340,-250,250,-260,215,-330 C180,-400,160,-520,200,-585 Z'), SK, 1);
  ctx.save(); ctx.translate(300, -600); wrinkles([[-60, 20, 0, 40, 70, 20], [-30, 60, 40, 80, 100, 60]]); ctx.restore();
  const tp = trunkPts(436, -400, o.th0 ?? 1.45, 380 * (o.tl ?? 1), o.curl ?? 0, t, o.sway ?? 0.12);
  trunk(tp, 92, 34);
  // tusk
  const tk = crv(10, (u) => [418 + 150 * u - 60 * u * u, -318 + 190 * u - 230 * u * u * 0.9 + 40 * u * u * u]);
  piece(taper(tk, 34, 7), IVORY, 0.7, false);
  // mouth + eye
  ctx.strokeStyle = 'rgba(50,40,35,0.6)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(396, -330); ctx.quadraticCurveTo(368, -318, 346, -336); ctx.stroke();
  const blink = (Math.floor(t * 0.9) % 4 === 0 && (t * 0.9) % 1 < 0.12) ? 0.15 : 1;
  ctx.save(); ctx.translate(372, -450); ctx.scale(1, blink); ctx.fillStyle = '#2A211C'; ctx.beginPath(); ctx.arc(0, 0, 13, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(4, -4, 4, 0, TAU); ctx.fill(); ctx.restore();
  ctx.strokeStyle = 'rgba(50,40,35,0.45)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(346, -478); ctx.quadraticCurveTo(372, -496, 402, -476); ctx.stroke();
  // ear (flares forward with `flare`)
  ctx.save(); ctx.translate(250, -520); ctx.rotate(-0.1 - 0.7 * flare + Math.sin(t * 5) * 0.03 * (flare + 0.3)); ctx.scale(1 - 0.18 * flare, 1);
  const ear = SVGP('M0,-20 C-70,-110,-215,-100,-262,10 C-300,115,-215,265,-92,245 C-30,225,16,120,10,30 Z');
  piece(ear, SK_L, 1); ctx.save(); ctx.clip(ear); piece(SVGP('M-8,-2 C-70,-70,-180,-66,-218,18 C-246,100,-186,214,-96,200 C-44,182,-8,106,-8,30 Z'), EAR_IN, 0, false);
  ctx.strokeStyle = 'rgba(150,80,80,0.5)'; ctx.lineWidth = 3; for (const [x2, y2] of [[-150, 40], [-160, 110], [-110, 170], [-180, 0]]) { ctx.beginPath(); ctx.moveTo(-6, 20); ctx.quadraticCurveTo(-60, 40 + (y2 - 40) * 0.3, x2, y2); ctx.stroke(); } ctx.restore(); ctx.restore();
  leg(-240, sw(0), SK, SK_D); leg(140, sw(Math.PI), SK, SK_D);                                  // near legs
  ctx.restore();
}

/** front-view elephant. origin = middle of the face. o = { x, y, s, t, flare (0..1), curl, sway, lean } */
export function elephantFront(o) {
  const s = o.s ?? 1, t = o.t ?? 0, fl = o.flare ?? 0.6, st = Math.sin(t * 7) * 0.5 * (o.step ?? 0);
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s, s); ctx.rotate(o.lean ?? 0);
  // legs
  for (const [k, a] of [[-1, st], [1, -st]]) { ctx.save(); ctx.translate(k * 175, 300 + (a > 0 ? -a * 40 : 0)); piece(SVGP('M-95,0 L95,0 C100,200,96,360,100,470 L-100,470 C-96,360,-100,200,-95,0 Z'), SK_D, 0.8); piece(ELL(0, 478, 112, 34), '#6E6862', 0.3, false); for (const nx of [-64, -22, 22, 64]) piece(ELL(nx, 492, 17, 20), NAIL, 0, false); ctx.restore(); }
  // shoulders
  const sh = SVGP('M-330,330 C-420,100,-300,-120,-120,-190 L120,-190 C300,-120,420,100,330,330 C200,400,-200,400,-330,330 Z'); piece(sh, SK_D, 1);
  // ears
  for (const k of [-1, 1]) {
    ctx.save(); ctx.translate(k * 120, -120); ctx.rotate(k * (-0.18 + 0.28 * (1 - fl)) + Math.sin(t * 6 + k) * 0.03); ctx.scale(k * (0.55 + 0.5 * fl), 1);
    const ear = SVGP('M0,0 C100,-210,440,-230,540,-50 C610,80,500,270,350,340 C230,380,110,250,50,150 Z'); piece(ear, SK_L, 1);
    ctx.save(); ctx.clip(ear); piece(SVGP('M30,-6 C130,-170,400,-190,490,-40 C550,70,460,240,340,296 C250,326,150,230,90,140 Z'), EAR_IN, 0, false);
    ctx.strokeStyle = 'rgba(150,80,80,0.5)'; ctx.lineWidth = 4; for (const [x2, y2] of [[300, -90], [440, 20], [420, 170], [300, 240], [170, 160]]) { ctx.beginPath(); ctx.moveTo(40, 10); ctx.quadraticCurveTo((40 + x2) / 2, (10 + y2) / 2 - 30, x2, y2); ctx.stroke(); } ctx.restore();
    ctx.restore();
  }
  // head
  const head = new Path2D(); head.ellipse(0, -130, 165, 150, 0, 0, TAU); head.ellipse(0, 20, 190, 210, 0, 0, TAU); head.ellipse(0, 150, 130, 170, 0, 0, TAU);
  piece(head, SK, 1.1, false);
  ctx.save(); ctx.clip(head); const g = ctx.createLinearGradient(0, -280, 0, 330); g.addColorStop(0, 'rgba(255,255,255,0.18)'); g.addColorStop(1, 'rgba(40,30,25,0.22)'); ctx.fillStyle = g; ctx.fillRect(-300, -300, 600, 650); ctx.restore();
  wrinkles([[-110, -190, 0, -230, 110, -190], [-130, -140, 0, -176, 130, -140], [-120, -86, 0, -118, 120, -86], [-140, 60, -110, 120, -70, 190], [140, 60, 110, 120, 70, 190]]);
  // trunk
  const tp = crv(14, (u) => [Math.sin(t * 2.6 - u * 3) * (o.sway ?? 0.12) * 260 * u * u, 60 + u * 470 * (1 - (o.curl ?? 0) * 0.35 * u)]);
  trunk(tp, 150, 52);
  // tusks
  for (const k of [-1, 1]) { const tk = crv(10, (u) => [k * (120 + 62 * u + 30 * u * u), 215 + 330 * u - 110 * u * u]); piece(taper(tk, 40, 9), IVORY, 0.8, false); }
  // eyes + brows
  for (const k of [-1, 1]) { ctx.save(); ctx.translate(k * 112, -22); ctx.fillStyle = '#2A211C'; ctx.beginPath(); ctx.arc(0, 0, 15, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(4, -4, 4.5, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(50,40,35,0.5)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-26, -24); ctx.quadraticCurveTo(0, -42 * (0.7 + fl * 0.3), 28, -20); ctx.stroke(); ctx.restore(); }
  ctx.restore();
}

// ── bee ─────────────────────────────────────────────────────────────────────
/** a honey bee seen from the side, flying right. origin = middle of the thorax. o = { x, y, s, t, rot, dir } */
export function bee(o) {
  const s = o.s ?? 1, t = o.t ?? 0;
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot ?? 0); ctx.scale(s * (o.dir || 1), s);
  const wing = (k) => { ctx.save(); ctx.translate(-10, -26); ctx.rotate(-0.5 - k * 0.3 + Math.sin(t * 70 + k * 2) * 0.45); ctx.globalAlpha = 0.62; piece(ELL(-8, -62, 30, 78, 0.12), '#DDEBF2', 0.3, false); ctx.strokeStyle = 'rgba(100,130,150,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(-10, -120); ctx.stroke(); ctx.restore(); };
  wing(1);
  ctx.strokeStyle = '#3A2A1E'; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (const [x1, x2] of [[-20, -34], [0, 4], [22, 40]]) { ctx.beginPath(); ctx.moveTo(x1, 28); ctx.lineTo(x2, 62); ctx.lineTo(x2 + 8, 80); ctx.stroke(); }
  const ab = ELL(-92, 6, 92, 52); piece(ab, '#F2B92E', 0.8);
  ctx.save(); ctx.clip(ab); ctx.fillStyle = '#2E2118'; for (const bx of [-130, -78, -26]) ctx.fillRect(bx, -60, 26, 130); ctx.restore();
  piece(POLY([[-184, 2], [-214, 8], [-184, 14]]), '#2E2118', 0.3, false);
  piece(ELL(0, 0, 58, 50), '#C99A3A', 0.8); ctx.save(); ctx.fillStyle = 'rgba(255,230,160,0.4)'; for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.arc(-40 + rnd(i) * 80, -36 + rnd(i + 3) * 60, 6, 0, TAU); ctx.fill(); } ctx.restore();
  piece(ELL(66, 6, 36, 34), '#3A2A1E', 0.8); piece(ELL(76, -2, 18, 22), '#6B7C3A', 0.2, false); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(80, -8, 5, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#3A2A1E'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(90, -18); ctx.quadraticCurveTo(116, -50, 136, -46); ctx.stroke();
  wing(0);
  ctx.restore();
}
export function ring(x, y, r, p, col = '#C8322B') {
  if (p <= 0) return; ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 9; ctx.setLineDash([26, 14]); ctx.lineDashOffset = -p * 80; ctx.beginPath(); ctx.arc(x, y, r * (1 + 0.12 * Math.sin(p * 20)) * eob(clamp(p * 2)), 0, TAU); ctx.stroke(); ctx.restore();
}

// ── speaker, waves ──────────────────────────────────────────────────────────
export function speaker(o) {
  const s = o.s ?? 1, t = o.t ?? 0;
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s, s);
  piece(RR(-14, 160, 28, 380, 8), '#6A5238', 0.6);                                           // pole
  piece(RR(-130, -170, 260, 340, 36), '#3C3A40', 1);
  piece(RR(-110, -150, 220, 300, 26), '#4A484F', 0, false);
  const k = o.on ? 1 + Math.sin(t * 38) * 0.04 : 1;
  piece(CIR(0, -60, 54 * k), '#222126', 0.6); piece(CIR(0, -60, 22 * k), '#5A5860', 0.2, false);
  piece(CIR(0, 62, 74 * k), '#222126', 0.6); piece(CIR(0, 62, 34 * k), '#5A5860', 0.2, false); piece(CIR(0, 62, 10), '#8A8890', 0, false);
  ctx.restore();
}
/** sound arcs from (x, y) travelling outwards (dir 1 right, -1 left, 0 = all round) */
export function waves(x, y, t, dir = 1, n = 5, maxR = 520, col = '#C8322B') {
  ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const u = ((t * 0.9 + i / n) % 1), r = 40 + u * maxR; ctx.globalAlpha = (1 - u) * 0.85; ctx.lineWidth = 10 * (1 - u * 0.6) + 2; ctx.beginPath(); if (dir) ctx.arc(x, y, r, dir > 0 ? -0.9 : Math.PI - 0.9, dir > 0 ? 0.9 : Math.PI + 0.9); else ctx.arc(x, y, r, 0, TAU); ctx.stroke(); }
  ctx.restore();
}

// ── scenery ─────────────────────────────────────────────────────────────────
export function acacia(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  piece(SVGP('M-26,0 C-20,-120,-30,-200,-90,-300 L-60,-308 C-20,-240,0,-200,10,-190 C30,-230,60,-270,100,-310 L128,-292 C70,-240,40,-190,34,0 Z'), '#6B4A2E', 0.7);
  piece(ELL(-10, -350, 250, 62), '#5E8A3E', 0.9); piece(ELL(60, -396, 190, 48), '#6F9C48', 0.8); piece(ELL(-110, -318, 130, 36), '#4E7A34', 0.6);
  ctx.restore();
}
export function hut(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  piece(RR(-110, -150, 220, 150, 10), '#C98F57', 0.8);
  piece(POLY([[-150, -140], [0, -290], [150, -140]]), '#B9954A', 0.9);
  ctx.save(); ctx.strokeStyle = 'rgba(90,60,25,0.45)'; ctx.lineWidth = 4; for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(i * 8, -285 + Math.abs(i) * 6); ctx.lineTo(i * 32, -140); ctx.stroke(); } ctx.restore();
  piece(RR(-34, -100, 68, 100, 30), '#4A3220', 0.3, false);
  ctx.restore();
}
/** savanna: layered paper sky, sun, hills, far trees and ground bands; scrolls slowly with t. kind: 'day' | 'dusk' */
export function savanna(t, o = {}) {
  const dusk = o.kind === 'dusk', hz = o.horizon ?? 1010;
  const sky = ctx.createLinearGradient(0, -200, 0, hz); sky.addColorStop(0, dusk ? '#E58F4F' : '#79B6D6'); sky.addColorStop(1, dusk ? '#F7D08A' : '#E4F0E2'); ctx.fillStyle = sky; ctx.fillRect(-400, -400, W + 800, hz + 400);
  piece(CIR(dusk ? 800 : 230, dusk ? 560 : 330, dusk ? 170 : 110), dusk ? '#F9E2A0' : '#FBEFC0', 0.4, false);
  for (let i = 0; i < 4; i++) { const x = ((i * 420 - t * 22) % 1800 + 1800) % 1800 - 360, y = 230 + (i % 2) * 190; const p = new Path2D(); for (const [dx, dy, r] of [[-70, 0, 54], [0, -30, 72], [72, 0, 52]]) { p.moveTo(x + dx + r, y + dy); p.arc(x + dx, y + dy, r, 0, TAU); } piece(p, dusk ? '#F6C58F' : '#FBF7EC', 0.5); }
  const hills = (base, amp, col, sp, seed) => { const off = (t * sp) % 1200; const p = new Path2D(); p.moveTo(-400, H + 400); for (let x = -400; x <= W + 400; x += 40) p.lineTo(x, base - Math.abs(Math.sin((x + off) / 320 + seed)) * amp); p.lineTo(W + 400, H + 400); p.closePath(); piece(p, col, 0.8); };
  hills(hz - 20, 120, dusk ? '#B58A55' : '#A8B878', 8, 1); hills(hz + 70, 80, dusk ? '#A5783F' : '#C7B66E', 14, 2.3);
  for (const [x, s] of [[130, 0.34], [900, 0.4], [520, 0.26]]) acacia(((x - t * 6) % 1300 + 1300) % 1300 - 100, hz + 40, s);
  piece(RR(-400, hz + 120, W + 800, H, 0), dusk ? '#9B6B34' : '#C9A765', 0.6);
  piece(RR(-400, hz + 330, W + 800, H, 0), dusk ? '#8A5B2B' : '#B88F4E', 0.6);
  ctx.save(); ctx.strokeStyle = dusk ? 'rgba(70,45,15,0.4)' : 'rgba(90,110,40,0.5)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = ((rnd(i) * 1500 - t * 14) % 1500 + 1500) % 1500 - 200, y = hz + 160 + rnd(i + 4) * 700; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + k * 14, y - 26 - rnd(i + k) * 14); ctx.stroke(); } } ctx.restore();
}
/** dust puffs drifting behind a runner at (x, y) heading dir */
export function dust(x, y, t, dir = 1, k = 1, sc = 1) {
  for (let i = 0; i < 9; i++) { const u = (t * 1.3 + i / 9) % 1, px = x - dir * (40 + u * 380) * sc, py = y - u * 120 * sc - rnd(i) * 30, r = (34 + u * 70) * sc; ctx.save(); ctx.globalAlpha = (1 - u) * 0.8 * k; piece(CIR(px, py, r), '#D9C196', 0.2, false); ctx.restore(); }
}
export function speedLines(x, y, t, dir = 1, k = 1) {
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.globalAlpha = k;
  for (let i = 0; i < 7; i++) { const yy = y - 300 + i * 90 + rnd(i) * 30, u = (t * 3 + rnd(i + 2)) % 1, xx = x - dir * (120 + u * 260); ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx - dir * (80 + rnd(i + 5) * 90), yy); ctx.stroke(); }
  ctx.restore();
}
