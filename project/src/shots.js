// SEAL BARELY SLEEPS: paper cut-out animation (engine from crab-parasite; orca, dolphin and brain kits reused, seals and sandpiper drawn new).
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

// ── helpers ──
const R2 = (i) => { const v = Math.sin(i * 91.7 + 17.3) * 43758.5453; return v - Math.floor(v); };
function stroke(pts, col, w, close = false) { ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); if (close) ctx.closePath(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
function curve(x0, y0, cx, cy, x1, y1, col, w) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke(); }
const view = (cx, cy, z) => { ctx.translate(540, 820); ctx.scale(z, z); ctx.translate(-cx, -cy); };
/** world position of a point (lx, ly) in an animal's local frame {x, y, s, rot} */
const loc = (o, lx, ly) => { const r = o.rot || 0, s = o.s || 1; return [o.x + s * (lx * Math.cos(r) - ly * Math.sin(r)), o.y + s * (lx * Math.sin(r) + ly * Math.cos(r))]; };
/** orca placed so its mouth tip is at (mx, my) */
const orcaAt = (mx, my, rot, s, extra = {}) => ({ x: mx - s * (430 * Math.cos(rot) - 25 * Math.sin(rot)), y: my - s * (430 * Math.sin(rot) + 25 * Math.cos(rot)), s, rot, ...extra });


function cloud(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); piece(ELL(0, 0, 120, 36), '#FFFFFF', 0.3, false); piece(ELL(-40, -22, 56, 36), '#FFFFFF', 0.3, false); piece(ELL(30, -30, 66, 42), '#FFFFFF', 0.3, false); ctx.restore(); }
/** layered paper sea, scrolling waves (speed in px/s) */
function sea(t, wy, night = 0, sp = 120) {
  const cols = night > 0.5 ? ['#27447A', '#1D3766', '#142A52', '#0C1C3C'] : ['#4FA6C4', '#3A92B4', '#2A7BA2', '#1B6490'];
  const g = ctx.createLinearGradient(0, wy, 0, H + 600); g.addColorStop(0, cols[0]); g.addColorStop(1, cols[3]); ctx.fillStyle = g; ctx.fillRect(-600, wy, W + 1200, H - wy + 700);
  for (let L2 = 0; L2 < 5; L2++) {
    const y0 = wy + 20 + L2 * L2 * 34 + L2 * 40, amp = 8 + L2 * 7, wl = 90 + L2 * 60, ph = t * sp * (0.4 + L2 * 0.35) / wl * TAU;
    const p = new Path2D(); p.moveTo(-600, H + 700); for (let x = -600; x <= W + 600; x += 24) p.lineTo(x, y0 + Math.sin(x / wl * TAU * 0.5 - ph) * amp); p.lineTo(W + 600, H + 700); p.closePath();
    ctx.save(); ctx.globalAlpha = 0.55; piece(p, cols[Math.min(3, L2 % 4)], 0.4, false); ctx.restore();
    ctx.beginPath(); for (let x = -600; x <= W + 600; x += 24) { const y = y0 + Math.sin(x / wl * TAU * 0.5 - ph) * amp; x === -600 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.strokeStyle = night > 0.5 ? 'rgba(200,215,255,0.3)' : 'rgba(255,255,255,0.45)'; ctx.lineWidth = 4; ctx.stroke();
  }
}
function pinMark(x, y, s, col = '#C8322B') { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); piece(POLY([[0, 0], [-26, -56], [0, -80], [26, -56]]), col, 0.6); piece(CIR(0, -56, 10), '#FFF', 0, false); ctx.restore(); }
function bigQ(x, y, s, rot = 0) { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.font = `700 360px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 26; ctx.strokeStyle = '#FFF8E6'; ctx.lineJoin = 'round'; ctx.strokeText('?', 0, 0); ctx.fillStyle = '#C8322B'; ctx.fillText('?', 0, 0); ctx.restore(); }
const flap = (t, f = 3.2) => 0.5 - 0.5 * Math.cos(t * f * TAU);
function plainP(col, a = 0.5) { ctx.fillStyle = col; ctx.fillRect(-600, -600, W + 1200, H + 1200); if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = PAT; ctx.fillRect(-600, -600, W + 1200, H + 1200); ctx.restore(); }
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

/** smaller dolphin facing RIGHT, about 330 long at s=1. o = { t, flip, rot, ph } */
function dolphin(x, y, s, o = {}) {
  const t = o.t || 0; ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(o.flip ? -s : s, s);
  ctx.save(); ctx.translate(-135, 0); ctx.rotate(Math.sin(t * 5 + (o.ph || 0)) * 0.14); piece(POLY([[12, -5], [-26, -22], [-66, -30], [-46, 0], [-66, 30], [-26, 22], [12, 5]]), '#5F7F9C', 0.5); ctx.restore();
  piece(POLY([[30, -42], [-8, -92], [-44, -96], [-56, -40]]), '#56768F', 0.6);
  const b = new Path2D(); b.moveTo(196, 10); b.lineTo(160, 0); b.bezierCurveTo(140, -16, 120, -50, 40, -52); b.bezierCurveTo(-50, -50, -110, -26, -140, -2); b.bezierCurveTo(-110, 22, -40, 46, 30, 44); b.bezierCurveTo(100, 42, 140, 30, 160, 22); b.closePath();
  piece(b, '#6F90AC', 1); ctx.save(); ctx.clip(b); piece(ELL(20, 40, 200, 26), '#CFDCE6', 0, false); stroke([[-120, -8], [0, -34], [110, -34]], 'rgba(255,255,255,0.25)', 8); ctx.restore();
  piece(CIR(118, -10, 7), '#0C0D10', 0, false); curve(196, 10, 170, 14, 140, 10, 'rgba(20,40,60,0.5)', 3);
  ctx.save(); ctx.translate(60, 30); ctx.rotate(0.7); piece(POLY([[0, 0], [50, 8], [86, 40], [40, 22], [-4, 10]]), '#4D6C86', 0.4); ctx.restore(); ctx.restore();
}
/** brain from above, two halves. a/b: 0 awake (pink), 1 asleep (blue glow) */
function brain(x, y, s, a, b, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const half = (side, v) => {
    ctx.save(); ctx.scale(side, 1); const p = new Path2D(); p.moveTo(10, -150); p.bezierCurveTo(120, -170, 220, -80, 215, 10); p.bezierCurveTo(210, 110, 120, 165, 10, 135); p.closePath();
    if (v > 0.5) { const g = ctx.createRadialGradient(110, 0, 20, 110, 0, 260); g.addColorStop(0, 'rgba(110,160,255,0.55)'); g.addColorStop(1, 'rgba(110,160,255,0)'); ctx.fillStyle = g; ctx.fillRect(-150, -300, 600, 600); }
    piece(p, v > 0.5 ? '#86A9EC' : '#EFA4B2', 1); ctx.save(); ctx.clip(p);
    for (let i = 0; i < 7; i++) { const yy = -120 + i * 40; ctx.beginPath(); ctx.moveTo(24, yy); ctx.bezierCurveTo(80, yy - 26, 130, yy + 26, 200, yy - 8); ctx.strokeStyle = v > 0.5 ? '#4F72BE' : '#C5707F'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke(); }
    ctx.restore(); ctx.restore();
  };
  half(-1, a); half(1, b); stroke([[0, -160], [0, 145]], '#5A3F46', 5); ctx.restore();
}
function zzz(x, y, t, n = 3) { for (let i = 0; i < n; i++) { const u = ((t * 0.55 + i / n) % 1); ctx.save(); ctx.globalAlpha = Math.sin(u * Math.PI); ctx.font = `700 ${70 + i * 20}px ${SERIF}`; ctx.fillStyle = CRM; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.textAlign = 'center'; ctx.strokeText('z', x + u * 80 + i * 40, y - u * 120 - i * 30); ctx.fillText('z', x + u * 80 + i * 40, y - u * 120 - i * 30); ctx.restore(); } }

// ═══════════════ SEAL SLEEP kit (new drawings: elephant seal, fur seal, pectoral sandpiper, water, gauges) ═══════════════
const INK = '#3A2A1E', CRM = '#FBF6E8', RED = '#C8322B', BLU = '#2E5A8A', GOLD = '#F2B33D', SLEEP = '#5B86D6';
const ES = '#8F8576', ES_D = '#6A6155', ES_L = '#CFC4AC';

// ── northern elephant seal, young female (no big nose yet), facing RIGHT, about 920 long at s=1, origin = body centre ──
function esealBody() {
  const p = new Path2D(); p.moveTo(468, 14);
  p.bezierCurveTo(466, -14, 440, -40, 400, -52); p.bezierCurveTo(340, -76, 280, -86, 220, -104);
  p.bezierCurveTo(120, -150, -40, -160, -170, -124); p.bezierCurveTo(-290, -92, -380, -50, -450, -8);
  p.lineTo(-452, 14); p.bezierCurveTo(-380, 50, -280, 100, -170, 128); p.bezierCurveTo(-40, 150, 120, 150, 220, 112);
  p.bezierCurveTo(300, 86, 360, 66, 410, 52); p.bezierCurveTo(446, 42, 468, 34, 468, 14); p.closePath(); return p;
}
/** o = { x, y, s, rot, t, roll (radians, 0 = back up, PI = belly up), eyes (0 open .. 1 shut), limp (0..1 slack flippers) } */
function eseal(o) {
  const s = o.s || 1, t = o.t || 0, cr = Math.cos(o.roll || 0), sy = Math.abs(cr) < 0.08 ? 0.08 * (cr < 0 ? -1 : 1) : cr, lp = o.limp || 0;
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot || 0); ctx.scale(o.flip ? -s : s, s * sy);
  // rear flippers (fan), tail wag
  ctx.save(); ctx.translate(-440, 6); ctx.rotate(Math.sin(t * 2.2) * (0.1 + 0.12 * lp));
  const rf = POLY([[10, -8], [-60, -50], [-122, -52], [-110, -24], [-150, 6], [-112, 30], [-136, 58], [-62, 50], [10, 18]]); piece(rf, ES_D, 0.8);
  for (let i = 0; i < 5; i++) stroke([[-10, -2 + i * 4], [-110 - (i % 2) * 20, -34 + i * 17]], 'rgba(40,32,26,0.4)', 4);
  piece(POLY([[-20, -10], [-70, -34], [-110, -40], [-100, -18], [-20, 2]]), 'rgba(255,255,255,0.1)', 0, false);
  ctx.restore();
  // far fore flipper
  ctx.save(); ctx.translate(210, 100); ctx.rotate(1.1 + lp * 0.5 + Math.sin(t * 1.7) * 0.08); piece(ELL(70, 0, 96, 28), ES_D, 0.3, false); ctx.restore();
  const b = esealBody(); piece(b, ES, 1);
  ctx.save(); ctx.clip(b);
  piece(ELL(20, 150, 520, 76, 0.02), ES_L, 0, false); piece(ELL(60, 142, 380, 36, 0.02), '#DDD3BE', 0, false);                     // lighter belly
  stroke([[-420, -10], [-250, -78], [-60, -126], [130, -118], [300, -76]], 'rgba(235,225,205,0.32)', 16);                             // sheen on the back
  for (let i = 0; i < 9; i++) piece(ELL(-300 + i * 85 + R2(i) * 20, -70 + R2(i + 3) * 120, 24 + R2(i + 6) * 30, 12 + R2(i + 9) * 16, R2(i) * 3), 'rgba(80,70,58,0.22)', 0, false);   // scuffs
  for (let i = 0; i < 4; i++) { const x = 190 + i * 22; curve(x, -100 + i * 6, x + 26, -10, x + 8, 120 - i * 8, 'rgba(60,50,40,0.32)', 4); }     // neck folds
  for (let i = 0; i < 10; i++) stroke([[-330 + i * 70, 40 + R2(i) * 30], [-300 + i * 70, 60 + R2(i + 4) * 30]], 'rgba(60,50,40,0.14)', 3);
  ctx.restore();
  // face
  const cl = o.eyes || 0;
  piece(ELL(374, -14, 38, 30, -0.1), '#5E554A', 0.2, false);
  if (cl < 0.5) { piece(ELL(374, -14, 24, 20), '#1E1A17', 0, false); piece(CIR(382, -22, 6.5), '#FFFFFF', 0, false); piece(CIR(364, -6, 3), 'rgba(255,255,255,0.5)', 0, false); }
  else { curve(348, -14, 374, 2, 400, -14, '#1E1A17', 6); stroke([[352, -8], [344, 0]], '#1E1A17', 3); stroke([[374, 0], [374, 10]], '#1E1A17', 3); stroke([[396, -8], [404, 0]], '#1E1A17', 3); }
  piece(ELL(450, -14, 10, 7, 0.4), '#2A2420', 0, false);                                                                              // nostril
  curve(468, 24, 420, 40, 372, 36, 'rgba(40,30,25,0.6)', 5);                                                                          // mouth
  for (let k = -2; k <= 2; k++) { const w = Math.sin(t * 2 + k) * 4; stroke([[438, 14], [492, 6 + k * 18 + w]], '#EFE7D6', 3.5); piece(CIR(438 + 4, 16 + k * 3, 3), '#4A4036', 0, false); }
  // near fore flipper with claws
  ctx.save(); ctx.translate(200, 96); ctx.rotate(0.95 + lp * 0.55 + Math.sin(t * 1.7 + 1) * 0.1); piece(ELL(80, 0, 110, 34), ES_D, 0.7);
  for (let i = 0; i < 4; i++) stroke([[170, -10 + i * 7], [196, -12 + i * 8]], '#E9E1CF', 4);
  stroke([[20, -4], [150, 4]], 'rgba(255,255,255,0.14)', 4); ctx.restore();
  ctx.restore();
}

// ── northern fur seal, facing RIGHT, about 640 long at s=1 ──
const FS = '#4A3A30', FS_L = '#B9A183';
function fseal(o) {
  const s = o.s || 1, t = o.t || 0;
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot || 0); ctx.scale(o.flip ? -s : s, s);
  ctx.save(); ctx.translate(-300, 0); ctx.rotate(Math.sin(t * 2.4) * 0.12);
  piece(POLY([[10, -6], [-40, -40], [-100, -50], [-90, -18], [-124, 10], [-86, 34], [-104, 62], [-40, 50], [10, 16]]), '#2F241D', 0.7);
  for (let i = 0; i < 4; i++) stroke([[-6, -2 + i * 4], [-90, -28 + i * 20]], 'rgba(255,255,255,0.10)', 3);
  ctx.restore();
  ctx.save(); ctx.translate(120, 60); ctx.rotate(1.2 + Math.sin(t * 1.9) * 0.1); piece(ELL(80, 0, 112, 20), '#2F241D', 0.3, false); ctx.restore();
  const b = new Path2D(); b.moveTo(318, 12); b.bezierCurveTo(312, -10, 280, -34, 240, -46); b.bezierCurveTo(200, -64, 150, -76, 90, -92); b.bezierCurveTo(-20, -112, -150, -92, -240, -50);
  b.bezierCurveTo(-290, -28, -310, -10, -316, 4); b.bezierCurveTo(-300, 24, -250, 46, -170, 66); b.bezierCurveTo(-60, 92, 70, 92, 150, 70); b.bezierCurveTo(210, 54, 264, 38, 296, 28); b.bezierCurveTo(312, 24, 318, 20, 318, 12); b.closePath();
  piece(b, FS, 1); ctx.save(); ctx.clip(b);
  piece(ELL(150, 74, 190, 38, -0.08), FS_L, 0, false); stroke([[-250, -40], [-80, -84], [100, -84], [220, -50]], 'rgba(255,235,205,0.22)', 12);
  for (let i = 0; i < 22; i++) stroke([[-200 + i * 22, -80 + (i % 3) * 8], [-190 + i * 22, -50 + (i % 4) * 10]], 'rgba(255,230,200,0.08)', 3);
  ctx.restore();
  piece(POLY([[176, -50], [196, -86], [212, -48]]), '#2F241D', 0.4, false);                                                          // small ear flap
  piece(CIR(244, -16, 17), '#1C1612', 0, false); piece(CIR(250, -22, 5), '#FFFFFF', 0, false);
  if (o.eyes > 0.5) { piece(CIR(244, -16, 18), FS, 0, false); curve(228, -16, 244, -6, 260, -16, '#1C1612', 5); }
  piece(CIR(314, 8, 8), '#17110D', 0, false);
  curve(316, 22, 280, 32, 250, 28, 'rgba(20,12,8,0.6)', 4);
  for (let k = -2; k <= 2; k++) stroke([[292, 18], [350 + Math.abs(k) * 6, 8 + k * 22 + Math.sin(t * 2 + k) * 3]], '#F1EADB', 3);
  ctx.save(); ctx.translate(132, 66); ctx.rotate(1.0 + Math.sin(t * 1.9 + 1) * 0.1); piece(ELL(80, 0, 118, 22), '#3A2D25', 0.6); ctx.restore();
  ctx.restore();
}

// ── male pectoral sandpiper, facing RIGHT, about 480 long at s=1 (origin = body centre, feet at y = +150) ──
function sandpiper(o) {
  const s = o.s || 1, t = o.t || 0, sl = o.sleep || 0, wk = o.walk ?? 1;
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot || 0); ctx.scale(o.flip ? -s : s, s);
  const bob = sl ? 0 : Math.abs(Math.sin(t * 6)) * 6 * wk;
  ctx.translate(0, -bob);
  // legs (yellowish) with toes
  for (const k of [0, 1]) { const sw = sl ? 0 : Math.sin(t * 6 + k * Math.PI) * 26 * wk, fx = 20 + k * 36 + sw, fy = 150 + bob;
    stroke([[20 + k * 36, 52], [fx, fy]], '#C9A63B', 9); for (const d of [-28, 0, 24]) stroke([[fx, fy], [fx + 24 + d * 0.3, fy + 2 + Math.abs(d) * 0.1]], '#C9A63B', 5); }
  // tail
  piece(POLY([[-126, -40], [-250, -22], [-244, 0], [-120, 16]]), '#4C3B2A', 0.6); stroke([[-130, -14], [-240, -10]], 'rgba(255,255,255,0.18)', 3);
  // body
  const b = new Path2D(); b.moveTo(-190, -4); b.bezierCurveTo(-170, -64, -80, -92, 20, -92); b.bezierCurveTo(100, -92, 150, -64, 162, -20); b.bezierCurveTo(166, 30, 110, 66, 20, 66); b.bezierCurveTo(-70, 66, -150, 44, -190, -4); b.closePath();
  piece(b, '#8A6B4A', 1); ctx.save(); ctx.clip(b);
  const wb = new Path2D(); wb.moveTo(-200, 10); wb.bezierCurveTo(-120, 4, -20, 6, 60, 6); wb.bezierCurveTo(100, 6, 130, 0, 180, -6); wb.lineTo(180, 100); wb.lineTo(-200, 100); wb.closePath(); piece(wb, '#F6F1E3', 0, false);   // white belly, sharp line
  piece(ELL(110, -26, 74, 38, 0.5), '#A98862', 0, false);                                                                            // buff breast
  for (let i = 0; i < 20; i++) { const x = 40 + (i % 7) * 18 + R2(i) * 6, y = -52 + Math.floor(i / 7) * 22 + (i % 2) * 6; stroke([[x, y], [x + 3, y + 12]], '#3E2C1D', 4); }
  ctx.restore();
  // folded wing
  const w = new Path2D(); w.moveTo(120, -50); w.bezierCurveTo(60, -86, -60, -80, -170, -34); w.bezierCurveTo(-110, -6, -20, 10, 60, -8); w.bezierCurveTo(100, -14, 120, -30, 120, -50); w.closePath(); piece(w, '#6B4F35', 0.8);
  ctx.save(); ctx.clip(w); for (let i = 0; i < 9; i++) stroke([[100 - i * 30, -60 + i * 5], [70 - i * 30, -10 + i * 3]], 'rgba(214,184,140,0.55)', 4); ctx.restore();
  // neck and head
  if (!sl) {
    const nk = new Path2D(); nk.moveTo(70, -60); nk.bezierCurveTo(110, -100, 140, -130, 156, -140); nk.lineTo(212, -120); nk.bezierCurveTo(190, -80, 176, -50, 164, -14); nk.closePath(); piece(nk, '#A98862', 0.5, false);
    for (let i = 0; i < 5; i++) stroke([[120 + i * 10, -80 + i * 12], [124 + i * 10, -66 + i * 12]], '#3E2C1D', 3);
    piece(CIR(180, -130, 36), '#8A6B4A', 0.6); piece(ELL(176, -150, 30, 14, -0.1), '#5A4330', 0, false); stroke([[170, -134], [214, -134]], '#EDE3CC', 4);
    piece(CIR(192, -128, 7), '#14100C', 0, false); piece(CIR(194, -131, 2.4), '#FFFFFF', 0, false);
    const bl = new Path2D(); bl.moveTo(208, -138); bl.quadraticCurveTo(262, -134, 298, -108); bl.lineTo(292, -102); bl.quadraticCurveTo(250, -118, 206, -118); bl.closePath(); piece(bl, '#B9953A', 0.4, false);
    piece(POLY([[262, -132], [298, -108], [292, -102], [258, -122]]), '#3E2C1D', 0, false);
  } else {
    piece(CIR(70, -76, 40), '#8A6B4A', 0.6); piece(ELL(64, -92, 30, 14), '#5A4330', 0, false); curve(52, -74, 68, -66, 84, -76, '#14100C', 5);
    for (let i = 0; i < 6; i++) stroke([[40 + i * 10, -40], [44 + i * 10, -22]], 'rgba(60,40,26,0.5)', 3);
  }
  ctx.restore();
}
/** a fluffy chick, about 70 wide */
function chick(x, y, s = 1, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); piece(CIR(0, 0, 32), '#D8B668', 0.6); piece(ELL(-6, 8, 22, 14), '#F2DFA6', 0, false); piece(CIR(22, -22, 17), '#C79A4E', 0.4, false); piece(CIR(28, -25, 3.6), '#1A1410', 0, false); piece(POLY([[36, -22], [54, -17], [36, -14]]), '#B9953A', 0, false); stroke([[-6, 30], [-6, 48]], '#C9A63B', 4); stroke([[8, 30], [8, 48]], '#C9A63B', 4); ctx.restore(); }
function egg(x, y, s = 1, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); piece(ELL(0, 0, 26, 34), '#D6CBA2', 0.6); for (let i = 0; i < 6; i++) piece(CIR(-10 + R2(i) * 20, -16 + R2(i + 2) * 30, 3 + R2(i + 5) * 3), 'rgba(110,80,50,0.45)', 0, false); ctx.restore(); }

// ── backgrounds and props ──
function deepWater(t, dk = 0.5, rays = 1) {
  const g = ctx.createLinearGradient(0, -200, 0, H + 200); g.addColorStop(0, `rgb(${Math.round(60 - 40 * dk)},${Math.round(130 - 80 * dk)},${Math.round(176 - 90 * dk)})`); g.addColorStop(1, `rgb(${Math.round(12 - 6 * dk)},${Math.round(40 - 22 * dk)},${Math.round(80 - 38 * dk)})`);
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, H + 1400);
  if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.28; ctx.fillStyle = PAT; ctx.fillRect(-700, -700, W + 1400, H + 1400); ctx.restore();
  if (rays > 0) for (let i = 0; i < 6; i++) { const x0 = 80 + i * 190 + Math.sin(t * 0.5 + i) * 40; ctx.save(); ctx.globalAlpha = 0.09 * rays * (1 - dk * 0.6); ctx.fillStyle = '#E6F7FF'; ctx.beginPath(); ctx.moveTo(x0, -100); ctx.lineTo(x0 + 70, -100); ctx.lineTo(x0 + 330 - i * 30, H); ctx.lineTo(x0 + 130, H); ctx.closePath(); ctx.fill(); ctx.restore(); }
  for (let i = 0; i < 3; i++) { const y0 = 1500 + i * 120, p = new Path2D(); p.moveTo(-600, H + 700); for (let x = -600; x <= W + 600; x += 40) p.lineTo(x, y0 + Math.sin(x * 0.006 + i * 2 + t * 0.2) * 60); p.lineTo(W + 600, H + 700); p.closePath(); ctx.save(); ctx.globalAlpha = 0.35; piece(p, i % 2 ? '#0C2A4A' : '#12365C', 0.6, false); ctx.restore(); }
  for (let i = 0; i < 38; i++) { const u = (t * (0.02 + R2(i + 7) * 0.03) + R2(i)) % 1; ctx.globalAlpha = 0.5 * Math.sin(u * Math.PI); piece(CIR(R2(i + 2) * 1100 - 10 + Math.sin(t + i) * 12, lerp(-40, H + 40, u), 2 + R2(i + 5) * 4), '#EAF6FF', 0, false); } ctx.globalAlpha = 1;
}
function bubbles(t, n, x0, y0, spread = 160, rise = 600) { for (let i = 0; i < n; i++) { const u = (t * 0.35 + R2(i)) % 1; ctx.globalAlpha = 0.65 * Math.sin(u * Math.PI); piece(CIR(x0 + (R2(i + 4) - 0.5) * spread + Math.sin(t * 2 + i) * 14, y0 - u * rise, 6 + R2(i + 9) * 12), 'rgba(235,248,255,0.8)', 0, false); } ctx.globalAlpha = 1; }
function tagIn(lt, a, d = 0.3) { return lt > a ? eob(seg(lt, a, a + d)) : 0; }
function arcArrow(cx, cy, r, a0, a1, col = '#F2B33D', w = 22) {
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
  const ex = cx + Math.cos(a1) * r, ey = cy + Math.sin(a1) * r, ang = a1 + Math.PI / 2; ctx.translate(ex, ey); ctx.rotate(ang); piece(POLY([[0, -34], [34, 14], [-34, 14]]), col, 0.5, false); ctx.restore();
}
/** paper stopwatch with a 60 minute dial; wedge = minutes lit (0..60) */
function stopwatch(cx, cy, R, wedge, hand) {
  piece(RR(cx - 34, cy - R - 76, 68, 60, 12), '#8D8C93', 0.8); piece(CIR(cx, cy, R + 34), '#2B3140', 1.2); piece(CIR(cx, cy, R), '#F6EEDB', 0.2, false);
  if (wedge > 0) { const p = new Path2D(); p.moveTo(cx, cy); p.arc(cx, cy, R - 6, -Math.PI / 2, -Math.PI / 2 + wedge / 60 * TAU); p.closePath(); piece(p, GOLD, 0.6, false); }
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU - Math.PI / 2, mj = i % 5 === 0, r0 = R - (mj ? 40 : 22); stroke([[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0], [cx + Math.cos(a) * (R - 8), cy + Math.sin(a) * (R - 8)]], INK, mj ? 8 : 3); }
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(hand / 60 * TAU); stroke([[0, 40], [0, -R + 50]], RED, 12); piece(CIR(0, 0, 24), RED, 0.4, false); ctx.restore();
}
/** autumn paper leaf, about 200 tall */
function leaf(x, y, s, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const p = new Path2D(); p.moveTo(0, -110); p.bezierCurveTo(70, -80, 96, -10, 60, 50); p.bezierCurveTo(40, 86, 12, 96, 0, 100); p.bezierCurveTo(-12, 96, -40, 86, -60, 50); p.bezierCurveTo(-96, -10, -70, -80, 0, -110); p.closePath();
  piece(p, '#C9742F', 1); ctx.save(); ctx.clip(p); piece(ELL(-26, -10, 36, 80, 0.2), '#DB8C3C', 0, false); ctx.restore();
  stroke([[0, 100], [0, -90]], '#7A3F18', 6); for (let i = 0; i < 4; i++) { stroke([[0, 60 - i * 38], [44, 30 - i * 38]], '#7A3F18', 4); stroke([[0, 60 - i * 38], [-44, 30 - i * 38]], '#7A3F18', 4); }
  stroke([[0, 100], [6, 140]], '#7A3F18', 8); ctx.restore();
}
function sky(wy, t) {
  const g = ctx.createLinearGradient(0, -300, 0, wy); g.addColorStop(0, '#9FD3EE'); g.addColorStop(1, '#E9F6FB'); ctx.fillStyle = g; ctx.fillRect(-600, -600, W + 1200, wy + 600);
  if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = PAT; ctx.fillRect(-600, -600, W + 1200, wy + 600); ctx.restore();
  for (let i = 0; i < 3; i++) { ctx.save(); ctx.globalAlpha = 0.9; cloud(((120 + i * 480 - t * 20 * (1 + i * 0.4)) % 1500 + 1500) % 1500 - 200, wy - 280 - i * 120, 1.4 - i * 0.2); ctx.restore(); }
}
function waterTop(t, wy) {
  const cols = ['#4FA6C4', '#3A92B4', '#2A7BA2', '#1B6490', '#134E78'];
  for (let L2 = 0; L2 < 5; L2++) { const y0 = wy + L2 * 110, p = new Path2D(); p.moveTo(-600, H + 700); for (let x = -600; x <= W + 600; x += 24) p.lineTo(x, y0 + Math.sin(x / 120 * Math.PI - t * (1.2 + L2 * 0.2)) * (10 + L2 * 4)); p.lineTo(W + 600, H + 700); p.closePath(); piece(p, cols[L2], 0.6, false); }
  ctx.beginPath(); for (let x = -600; x <= W + 600; x += 24) { const y = wy + Math.sin(x / 120 * Math.PI - t * 1.2) * 10; x === -600 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 6; ctx.stroke();
}
function stamp(text, x, y, sc, rot = -0.1, col = RED, size = 120) { if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.font = `700 ${size}px ${SERIF}`; const w = ctx.measureText(text).width + 80; ctx.fillStyle = 'rgba(251,246,232,0.92)'; ctx.fillRect(-w / 2, -size * 0.8, w, size * 1.6); ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.strokeRect(-w / 2 + 6, -size * 0.8 + 6, w - 12, size * 1.6 - 12); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 6); ctx.restore(); }
function bigText(text, x, y, size, fill, sc = 1, rot = 0, stk = INK) { if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.font = `700 ${size}px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.16; ctx.strokeStyle = stk; ctx.strokeText(text, 0, 0); ctx.fillStyle = fill; ctx.fillText(text, 0, 0); ctx.restore(); }
function ring(cx, cy, R, w, p, col, back = 'rgba(255,255,255,0.18)') { ctx.save(); ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.strokeStyle = back; ctx.lineWidth = w; ctx.stroke(); if (p > 0) { ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + TAU * p); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); } ctx.restore(); }
/** a calendar day box with an optional cross or fill */
function dayBox(x, y, w, h, k, mode = 'x') { piece(RR(x, y, w, h, 10), '#FBF6E8', 0.5); if (k > 0) { if (mode === 'x') { stroke([[x + 14, y + 14], [x + 14 + (w - 28) * k, y + 14 + (h - 28) * k]], RED, 9); stroke([[x + w - 14, y + 14], [x + w - 14 - (w - 28) * k, y + 14 + (h - 28) * k]], RED, 9); } else piece(RR(x + 6, y + 6, w - 12, h - 12, 8), GOLD, 0.2, false); } }
function zCross(x, y, s, k) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.font = `700 160px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; for (const [dx, dy, sz] of [[-60, 40, 1], [10, -30, 1.3], [90, -110, 1.7]]) { ctx.font = `700 ${100 * sz}px ${SERIF}`; ctx.strokeText('z', dx, dy); ctx.fillStyle = CRM; ctx.fillText('z', dx, dy); }
  const e = k; stroke([[-170, -190], [-170 + 340 * e, 130 * e - 190 + 60 * e]], RED, 26); stroke([[170, -190], [170 - 340 * e, 130 * e - 190 + 60 * e]], RED, 26); ctx.restore(); }

// ═══════════════ SEAL SLEEP video: shots ═══════════════
export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, gain: 0.4, ...o });
  const A = (w, i, off = -0.08) => Wd(w, i) + off;                  // absolute start of a shot at a word
  const R = (st) => (w, i) => Wd(w, i) - st;                        // time of a word inside a shot
  const tag = (lt, a, d = 0.3) => (lt > a ? eob(seg(lt, a, a + d)) : 0);
  const lab = (text, x, y, k, rot, size, fill, col) => label(text, x, y, k, rot, size, fill, col);
  const pulse = (t, f = 5, a = 0.03) => 1 + a * Math.sin(t * f);

  // 1 · hook, frame 0: the seal upside down and spinning as it sinks, hook text and the SLEEPS 2 HOURS A DAY tag
  { const st = 0, end = L(1) - 0.08;
    add({ id: 'S01', at: st, cam: [540, 960], zoom: 0.07, note: 'frame 0: huge young elephant seal head down, belly up, rolling slowly as it sinks through dark blue water with a bubble trail; hook text A SEAL NAPS WHILE SINKING / PLUS 4 THAT BARELY SLEEP; tag SLEEPS 2 HOURS A DAY', draw(lt, d, t) {
      deepWater(t, 0.65, 1);
      const roll = 2.5 + Math.sin(t * 0.9) * 0.55, sink = (lt * 26) % 60;
      bubbles(t, 16, 360, 700, 240, 520);
      eseal({ x: 560 + Math.sin(t * 1.4) * 22, y: 1010 + sink * 0.2, s: 1.08, rot: 1.12 + Math.sin(t * 1.1) * 0.05, t, roll, eyes: 1 });
      lab('A SEAL NAPS WHILE SINKING', 540, 150, pulse(t), -0.02, 70, CRM, INK);
      lab('PLUS 4 THAT BARELY SLEEP', 540, 296, pulse(t, 5, 0.025), 0.02, 70, CRM, RED);
      const k = 0.75 + 0.25 * eob(seg(lt, 0, 0.25)); lab('SLEEPS 2 HOURS A DAY', 540, 1400, k * pulse(t, 4, 0.02), -0.03, 74, CRM, BLU);
    } });
    cue(0.02, 'whoosh', { gain: 0.45 }); cue(0.5, 'pop', { gain: 0.35 }); cue(Wd('two', 0) + 0.15, 'thud', { gain: 0.35 }); }

  // 2 · so where does it nap?
  { const st = L(1) - 0.08, at = R(st), wh = at('where', 1), na = at('nap', 1), end = L(2) - 0.08;
    add({ id: 'S02', at: st, cam: [540, 900], zoom: 0.07, note: 'the seal swims level through blue open water with a giant red question mark; tags WHERE DOES IT NAP?', draw(lt, d, t) {
      deepWater(t, 0.4, 1); bubbles(t, 10, 300, 1200, 260, 520);
      eseal({ x: 520, y: 1010 + Math.sin(t * 1.6) * 14, s: 0.98, rot: -0.08 + Math.sin(t * 1.2) * 0.03, t, roll: 0, eyes: 0 });
      bigQ(800, 560, eob(seg(lt, wh - 0.1, wh + 0.3)) * pulse(t, 4), Math.sin(t * 2) * 0.05);
      lab('WHERE DOES IT NAP?', 540, 215, tag(lt, wh - 0.15), -0.02, 84, CRM, RED);
    } });
    cue(st, 'whoosh'); cue(st + wh, 'boing', { gain: 0.35 }); }

  // 3 · it falls asleep in the middle of a dive
  { const st = L(2) - 0.08, at = R(st), fa = at('falls', 2), mi = at('middle', 2), di = at('dive', 2), end = L(3) - 0.08;
    add({ id: 'S03', at: st, cam: [540, 880], zoom: 0.06, note: 'a depth gauge on the left from SURFACE downwards, the seal swims down a long diagonal dive, zzz appear in the middle of the dive; tags FALLS ASLEEP and MID-DIVE', draw(lt, d, t) {
      const u = clamp(lt / (d - 0.1)), dk = 0.2 + 0.7 * u; deepWater(t, dk, 1 - u);
      ctx.save(); ctx.globalAlpha = 0.85; stroke([[130, 300], [130, 1440]], CRM, 8); for (let i = 0; i <= 8; i++) stroke([[110, 300 + i * 142.5], [150, 300 + i * 142.5]], CRM, 6); ctx.restore();
      lab('SURFACE', 215, 255, 1, -0.03, 38, CRM, BLU);
      const p = eio(u), sx = 360 + p * 420, sy = 420 + p * 900, ph = tag(lt, mi - 0.3), asleep = lt > fa ? 1 : 0;
      piece(POLY([[130, sy - 20], [160, sy], [130, sy + 20]]), GOLD, 0.5, false);
      eseal({ x: sx, y: sy, s: 0.62, rot: 1.0, t, roll: asleep ? 0.3 : 0, eyes: asleep });
      if (asleep) zzz(sx + 120, sy - 200, t);
      bubbles(t, 8, sx - 120, sy - 100, 120, 300);
      lab('FALLS ASLEEP', 540, 160, tag(lt, fa - 0.1), -0.02, 84, CRM, RED); lab('IN THE MIDDLE OF A DIVE', 540, 1470, tag(lt, mi - 0.2), 0.02, 66, CRM, INK);
    } });
    cue(st, 'slide', { dur: 0.7, gain: 0.3 }); cue(st + fa + 0.05, 'pop', { gain: 0.35 }); cue(st + mi, 'plop', { gain: 0.3 }); }

  // 4 · naps of about ten minutes
  { const st = L(3) - 0.08, at = R(st), na = at('naps', 3), te = at('ten', 3), mn = at('minutes', 3), end = L(4) - 0.08;
    add({ id: 'S04', at: st, cam: [540, 800], zoom: 0.07, note: 'a big paper stopwatch with a 60 minute dial, a gold wedge grows to the first ten minutes while the hand sweeps; a small sleeping seal at the bottom; tags NAPS and ABOUT 10 MINUTES', draw(lt, d, t) {
      deepWater(t, 0.75, 0.3);
      const k = eio(seg(lt, te - 0.3, mn + 0.1)); stopwatch(540, 830, 380, 10 * k, 10 * k);
      eseal({ x: 540, y: 1360, s: 0.4, rot: -0.04, t, roll: 0.2, eyes: 1 }); zzz(740, 1280, t);
      lab('NAPS', 270, 215, tag(lt, na - 0.1), -0.04, 90, CRM, BLU); lab('ABOUT 10 MINUTES', 540, 1500, tag(lt, te - 0.2), 0.02, 78, CRM, RED);
    } });
    cue(st, 'whoosh'); cue(st + na, 'pop', { gain: 0.35 }); cue(st + te - 0.2, 'tock', { gain: 0.35 }); }

  // 5 · it loses control of its body and flips upside down
  { const st = L(4) - 0.08, at = R(st), lo = at('loses', 4), co = at('control', 4), fl = at('flips', 4), up = at('upside', 4), end = L(5) - 0.08;
    add({ id: 'S05', at: st, cam: [540, 960], zoom: 0.07, note: 'big close seal: first normal, flippers go slack, then it rolls over until it floats belly up, a curved arrow shows the flip; tags LOSES CONTROL and FLIPS UPSIDE DOWN', draw(lt, d, t) {
      deepWater(t, 0.6, 0.6);
      const k = eio(seg(lt, fl - 0.3, up + 0.4)), roll = Math.PI * k, limp = eio(seg(lt, lo, co + 0.4));
      bubbles(t, 12, 540, 1300, 400, 700);
      eseal({ x: 520, y: 900 + 30 * limp + Math.sin(t * 1.3) * 10, s: 0.95, rot: -0.05 + limp * 0.1, t, roll, limp, eyes: limp });
      if (k > 0.02 && k < 0.98) arcArrow(540, 880, 440, -2.4, -2.4 + 3.6 * k, GOLD, 24);
      lab('LOSES CONTROL', 540, 215, tag(lt, lo - 0.2), -0.02, 92, CRM, RED); lab('FLIPS UPSIDE DOWN', 540, 1480, tag(lt, fl - 0.1), 0.02, 82, CRM, BLU);
    } });
    cue(st, 'slide', { dur: 0.6, gain: 0.3 }); cue(st + lo, 'pop', { gain: 0.35 }); cue(st + fl, 'whoosh', { gain: 0.4 }); }

  // 6 · spins as it sinks, like a falling leaf
  { const st = L(5) - 0.08, at = R(st), sp = at('spins', 5), si = at('sinks', 5), fa = at('falling', 5), lf = at('leaf', 5), end = L(6) - 0.08;
    add({ id: 'S06', at: st, cam: [540, 900], zoom: 0.07, note: 'the seal rolls full circles while it sinks along a spiral of white dots, a paper leaf drifts down beside it the same way; tags SPINS AS IT SINKS and LIKE A FALLING LEAF', draw(lt, d, t) {
      deepWater(t, 0.7, 0.5);
      const u = clamp(lt / d), roll = lt * 4.2, sx = 420 + Math.sin(lt * 2.4) * 130, sy = 420 + u * 780;
      for (let i = 0; i < 26; i++) { const uu = u - i * 0.018; if (uu < 0) break; ctx.globalAlpha = 0.55 * (1 - i / 26); piece(CIR(420 + Math.sin((uu * d) * 2.4) * 130, 420 + uu * 780 - 30, 9 - i * 0.2), '#EAF6FF', 0, false); } ctx.globalAlpha = 1;
      eseal({ x: sx, y: sy, s: 0.62, rot: 1.05 + Math.cos(lt * 2.4) * 0.15, t, roll, eyes: 1, limp: 1 });
      const lk = eob(seg(lt, fa - 0.4, fa)), ly = 520 + u * 650, lx = 800 + Math.sin(lt * 2.4 + 0.5) * 120;
      if (lk > 0) { ctx.save(); ctx.globalAlpha = lk; leaf(lx, ly, 1.05, Math.sin(lt * 2.4) * 0.7 + 0.6); ctx.restore(); }
      lab('SPINS AS IT SINKS', 540, 215, tag(lt, sp - 0.1), -0.02, 88, CRM, RED); lab('LIKE A FALLING LEAF', 540, 1480, tag(lt, fa - 0.15), 0.02, 76, CRM, INK);
    } });
    cue(st, 'whoosh'); cue(st + sp + 0.1, 'pop', { gain: 0.35 }); cue(st + fa + 0.05, 'slide', { dur: 0.8, gain: 0.3 }); }

  // 7 · then it wakes up and swims back to the surface
  { const st = L(6) - 0.08, at = R(st), wk = at('wakes', 6), sw = at('swims', 6), su = at('surface', 6), end = L(7) - 0.08;
    add({ id: 'S07', at: st, cam: [540, 900], zoom: 0.06, note: 'the seal turns upright with open eyes and swims up towards a bright surface with sky and clouds, bubbles rising; tags WAKES UP and BACK TO THE SURFACE', draw(lt, d, t) {
      const u = clamp(lt / d); deepWater(t, 0.6 * (1 - u), 1); sky(180 - 20 * u, t); waterTop(t, 300 - 40 * u);
      const up = eio(seg(lt, wk - 0.2, wk + 0.5)), swim = eio(seg(lt, sw - 0.3, su + 0.3));
      bubbles(t, 14, 540, 1500, 360, 900);
      eseal({ x: 540 + (1 - up) * 10, y: 1280 - swim * 650, s: 0.78, rot: lerp(0.95, -1.15, up) + Math.sin(t * 3) * 0.03 * up, t, roll: (1 - up) * 1.2, eyes: 1 - up, limp: 1 - up });
      lab('WAKES UP', 300, 200, tag(lt, wk - 0.1), -0.04, 100, CRM, RED); lab('BACK TO THE SURFACE', 540, 1500, tag(lt, su - 0.5), 0.02, 74, CRM, BLU);
    } });
    cue(st, 'whoosh'); cue(st + wk, 'inhale', { dur: 0.7, gain: 0.3 }); cue(st + su + 0.2, 'plop', { gain: 0.35 }); }

  // 8 · only the first of five animals that barely sleep
  { const st = L(7) - 0.08, at = R(st), on = at('only', 7), fi = at('first', 7), fv = at('five', 7), ba = at('barely', 7), end = L(8) - 0.08;
    add({ id: 'S08', at: st, cam: [540, 900], zoom: 0.06, note: 'five numbered paper cards stacked: card 1 shows the seal, cards 2 to 5 show big question marks that pop in one after another; tags 5 ANIMALS and BARELY SLEEP', draw(lt, d, t) {
      plainP('#1E2E4D', 0.5); for (let i = 0; i < 14; i++) { const x = ((i * 130 - t * 90) % 1500 + 1500) % 1500 - 200; stroke([[x, 90 + (i % 4) * 14], [x + 100, 90 + (i % 4) * 14]], 'rgba(255,255,255,0.08)', 5); }
      for (let i = 0; i < 5; i++) {
        const k = i === 0 ? eob(seg(lt, 0.05, 0.4)) : eob(seg(lt, fv - 0.1 + i * 0.28, fv + 0.25 + i * 0.28)); if (k <= 0) continue;
        const y = 440 + i * 215; ctx.save(); ctx.translate(540, y); ctx.scale(k, k);
        piece(RR(-440, -90, 880, 180, 26), i === 0 ? CRM : '#E8DFC8', 1); piece(CIR(-350, 0, 62), i === 0 ? RED : BLU, 0.5, false);
        ctx.font = `700 80px ${SERIF}`; ctx.fillStyle = CRM; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(i + 1), -350, 6);
        if (i === 0) { ctx.save(); ctx.beginPath(); ctx.rect(-270, -84, 700, 168); ctx.clip(); eseal({ x: 120, y: 10, s: 0.34, rot: 0, t, roll: 0.3, eyes: 1 }); ctx.restore(); }
        else { ctx.font = `700 130px ${SERIF}`; ctx.fillStyle = '#9AA8BA'; ctx.fillText('?', 0, 8); }
        ctx.restore();
      }
      lab('5 ANIMALS THAT', 540, 170, tag(lt, fv - 0.2), -0.02, 78, CRM, INK); lab('BARELY SLEEP', 540, 296, tag(lt, ba - 0.1), 0.02, 92, CRM, RED);
      lab('THE SEAL IS ONLY #1', 540, 1560, tag(lt, fi - 0.1), -0.02, 56, CRM, BLU);
    } });
    cue(st, 'slide', { dur: 0.6, gain: 0.3 }); cue(st + fi, 'pop', { gain: 0.35 }); cue(st + fv + 0.15, 'pop', { gain: 0.3 }); }

  // 9 · killer whale mothers and calves: no normal sleep in the first month
  { const st = L(8) - 0.08, at = R(st), ki = at('killer', 8), mo = at('mothers', 8), ca = at('calves', 8), no = at('normal', 8), mn = at('month', 8), bi = at('birth', 8), end = L(9) - 0.08;
    add({ id: 'S09', at: st, cam: [540, 900], zoom: 0.06, note: 'a killer whale mother and her small calf swimming side by side with open eyes, a crossed-out zzz appears above them; tags KILLER WHALE MOM AND CALF, NO NORMAL SLEEP, FIRST MONTH', draw(lt, d, t) {
      deepWater(t, 0.35, 1); bubbles(t, 12, 300, 1500, 500, 700);
      const sw = Math.sin(t * 1.2) * 14; orca({ x: 540, y: 880 + sw, s: 1.0, t, rot: -0.05, swim: 1 });
      const ck = eob(seg(lt, ca - 0.5, ca - 0.1)); if (ck > 0) { ctx.save(); ctx.globalAlpha = ck; orca({ x: 620, y: 1150 + sw * 1.4 + (1 - ck) * 60, s: 0.46, t: t + 1, rot: -0.04, swim: 1 }); ctx.restore(); }
      zCross(300, 480, 0.8, eob(seg(lt, no - 0.1, no + 0.4)));
      lab('KILLER WHALE MOM AND CALF', 540, 215, tag(lt, ki - 0.15), -0.02, 66, CRM, INK); lab('NO NORMAL SLEEP', 540, 1470, tag(lt, no - 0.15), 0.02, 84, CRM, RED);
      lab('FIRST MONTH', 790, 560, tag(lt, mn - 0.1), 0.05, 64, CRM, BLU);
    } });
    cue(st, 'whoosh'); cue(st + ki, 'pop', { gain: 0.35 }); cue(st + no + 0.1, 'slam', { gain: 0.4 }); }

  // 10 · dolphins sleep with half the brain
  { const st = L(9) - 0.08, at = R(st), dol = at('dolphins', 9), ha = at('half', 9), br = at('brain', 9), end = L(10) - 0.08;
    add({ id: 'S10', at: st, cam: [540, 880], zoom: 0.06, note: 'a bottlenose dolphin swimming big in the lower half, a paper brain above it with its left half glowing blue; tags DOLPHINS and HALF THE BRAIN', draw(lt, d, t) {
      deepWater(t, 0.4, 1); bubbles(t, 10, 700, 1500, 400, 600);
      dolphin(560, 1130 + Math.sin(t * 1.5) * 16, 2.5, { t, rot: -0.04 });
      const k = eob(seg(lt, ha - 0.3, ha + 0.1)); ctx.save(); ctx.translate(540, 560); ctx.scale(k, k); ctx.translate(-540, -560); brain(540, 560, 1.4, 1, 0, t); ctx.restore();
      lab('DOLPHINS', 330, 180, tag(lt, dol - 0.1), -0.04, 96, CRM, BLU); lab('HALF THE BRAIN', 540, 1500, tag(lt, br - 0.35), 0.02, 84, CRM, RED);
    } });
    cue(st, 'whoosh'); cue(st + dol, 'pop', { gain: 0.35 }); cue(st + ha, 'plop', { gain: 0.35 }); }

  // 11 · one half rests while the other stays awake
  { const st = L(10) - 0.08, at = R(st), on = at('one', 10), re = at('rests', 10), ot = at('other', 10), aw = at('awake', 10), end = L(11) - 0.08;
    add({ id: 'S11', at: st, cam: [540, 850], zoom: 0.06, note: 'the big paper brain: left half glowing blue and asleep with zzz, right half pink and awake; a small dolphin swims along the bottom; tags RESTS and STAYS AWAKE', draw(lt, d, t) {
      plainP('#1E2740', 0.5);
      const k = eob(seg(lt, 0, 0.3)); ctx.save(); ctx.translate(540, 700); ctx.scale(k, k); ctx.translate(-540, -700); brain(540, 700, 2.15, 1, 0, t); ctx.restore();
      zzz(250, 500, t); dolphin(540 + Math.sin(t * 0.8) * 60, 1380, 1.2, { t });
      lab('RESTS', 270, 1090, tag(lt, re - 0.1), -0.04, 82, CRM, BLU); lab('STAYS AWAKE', 800, 1090, tag(lt, aw - 0.2), 0.04, 70, CRM, RED);
      lab('ONE HALF AT A TIME', 540, 190, tag(lt, on - 0.1), -0.02, 76, CRM, INK);
    } });
    cue(st, 'slide', { dur: 0.6, gain: 0.3 }); cue(st + re, 'pop', { gain: 0.35 }); cue(st + aw + 0.1, 'sparkle', { dur: 0.8, gain: 0.3 }); }

  // 12 · northern fur seals do the same in the water
  { const st = L(11) - 0.08, at = R(st), no = at('northern', 11), fu = at('fur', 11), sa = at('same', 11), wa = at('water', 11), end = L(12) - 0.08;
    add({ id: 'S12', at: st, cam: [540, 900], zoom: 0.06, note: 'a dark northern fur seal swimming at the surface with a paper brain with one blue half beside it; tags NORTHERN FUR SEAL, SAME TRICK, IN THE WATER', draw(lt, d, t) {
      sky(520, t); waterTop(t, 640);
      fseal({ x: 520, y: 760 + Math.sin(t * 1.4) * 14, s: 1.25, rot: Math.sin(t * 0.9) * 0.04, t });
      const k = eob(seg(lt, sa - 0.3, sa + 0.1)); ctx.save(); ctx.translate(780, 1250); ctx.scale(k, k); ctx.translate(-780, -1250); brain(780, 1250, 0.95, 1, 0, t); ctx.restore();
      lab('NORTHERN FUR SEAL', 540, 215, tag(lt, no - 0.1), -0.02, 78, CRM, INK); lab('IN THE WATER', 340, 1480, tag(lt, wa - 0.3), 0.03, 84, CRM, BLU);
      lab('SAME TRICK', 300, 1180, tag(lt, sa - 0.1), -0.04, 68, CRM, RED);
    } });
    cue(st, 'whoosh'); cue(st + fu, 'pop', { gain: 0.35 }); cue(st + sa, 'plop', { gain: 0.35 }); }

  // 13 · no REM sleep for days or weeks
  { const st = L(12) - 0.08, at = R(st), re = at('rem', 12), da = at('days', 12), we = at('weeks', 12), end = L(13) - 0.08;
    add({ id: 'S13', at: st, cam: [540, 880], zoom: 0.06, note: 'a paper card REM SLEEP stamped with a red cross, below it a calendar strip of day boxes that get crossed out one after another; a small fur seal in the corner; tags NO REM SLEEP and DAYS OR WEEKS', draw(lt, d, t) {
      plainP('#E9E0CB', 0.5);
      ctx.save(); ctx.translate(540, 520); ctx.rotate(-0.02); piece(RR(-400, -170, 800, 340, 26), CRM, 1.1); piece(RR(-400, -170, 800, 90, 26), BLU, 0, false); ctx.fillStyle = CRM; ctx.font = `700 54px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('SLEEP STAGE', 0, -124);
      ctx.fillStyle = INK; ctx.font = `700 170px ${SERIF}`; ctx.fillText('REM', 0, 30); ctx.restore();
      const xk = eob(seg(lt, re + 0.1, re + 0.45)); if (xk > 0) { ctx.save(); ctx.translate(540, 520); ctx.scale(xk, xk); stroke([[-300, -130], [300, 130]], RED, 24); stroke([[300, -130], [-300, 130]], RED, 24); ctx.restore(); }
      for (let r = 0; r < 2; r++) for (let c = 0; c < 7; c++) { const n = r * 7 + c, kx = clamp((lt - (da - 0.1) - n * 0.2) / 0.25); dayBox(95 + c * 128, 960 + r * 140, 108, 112, kx, 'x'); }
      fseal({ x: 540, y: 1370, s: 0.55, rot: 0, t, flip: false });
      lab('NO REM SLEEP', 540, 200, tag(lt, re - 0.1), -0.02, 92, CRM, RED); lab('DAYS OR WEEKS', 540, 880, tag(lt, da - 0.2), 0.02, 78, CRM, BLU);
    } });
    cue(st, 'slide', { dur: 0.6, gain: 0.3 }); cue(st + re + 0.3, 'slam', { gain: 0.4 }); cue(st + da, 'tock', { gain: 0.3 }); }

  // 14 · the male pectoral sandpiper, active up to 95 percent of the time
  { const st = L(13) - 0.08, at = R(st), ma = at('male', 13), pe = at('pectoral', 13), ac = at('active', 13), ni = at('ninety', 13), pc = at('percent', 13), end = L(14) - 0.08;
    add({ id: 'S14', at: st, cam: [540, 860], zoom: 0.07, note: 'a male pectoral sandpiper (streaked breast, white belly) striding big across the frame over a golden ring filling to 95 percent; tags MALE PECTORAL SANDPIPER and ACTIVE UP TO 95%', draw(lt, d, t) {
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#F1D9A2'); g.addColorStop(1, '#C9A867'); ctx.fillStyle = g; ctx.fillRect(-600, -600, W + 1200, H + 1200); if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.4; ctx.fillStyle = PAT; ctx.fillRect(-600, -600, W + 1200, H + 1200); ctx.restore();
      for (let i = 0; i < 40; i++) { const x = ((i * 53 - t * 40) % 1300 + 1300) % 1300 - 100, y = 1300 + R2(i) * 300; stroke([[x, y], [x + 8, y - 60 - R2(i + 3) * 50]], 'rgba(120,96,48,0.4)', 4); }
      const pk = eio(seg(lt, ni - 0.3, pc + 0.4)); ring(540, 720, 340, 70, 0.95 * pk, '#E24C3B', 'rgba(255,255,255,0.35)');
      bigText('95%', 540, 720, 200, CRM, tag(lt, ni - 0.1) * pulse(t, 5, 0.03), 0, INK);
      sandpiper({ x: 520 + Math.sin(t * 1.5) * 20, y: 1060, s: 1.55, t, walk: 1 });
      lab('MALE PECTORAL SANDPIPER', 540, 190, tag(lt, ma - 0.1), -0.02, 66, CRM, INK); lab('ACTIVE UP TO', 340, 1500, tag(lt, ac - 0.15), -0.03, 70, CRM, BLU);
    } });
    cue(st, 'whoosh'); cue(st + ma, 'pop', { gain: 0.35 }); cue(st + ni, 'sparkle', { dur: 0.9, gain: 0.35 }); cue(st + pc + 0.15, 'thud', { gain: 0.35 }); }

  // 15 · the three week mating period
  { const st = L(14) - 0.08, at = R(st), du = at('during', 14), th = at('three', 14), we = at('week', 14), ma = at('mating', 14), pe = at('period', 14), end = L(15) - 0.08;
    add({ id: 'S15', at: st, cam: [540, 880], zoom: 0.06, note: 'a calendar of three rows of seven day boxes filling gold week by week, a small sandpiper runs along the top; tags THREE WEEKS and MATING PERIOD', draw(lt, d, t) {
      plainP('#E9E0CB', 0.5);
      for (let r = 0; r < 3; r++) { lab(`WEEK ${r + 1}`, 140, 470 + r * 215, tag(lt, th - 0.2 + r * 0.2), -0.03, 42, CRM, BLU); for (let c = 0; c < 7; c++) { const n = r * 7 + c, kx = clamp((lt - (th - 0.1) - n * 0.085) / 0.2); dayBox(240 + c * 118 - 50, 420 + r * 215, 100, 100, kx, 'fill'); } }
      sandpiper({ x: ((t * 120) % 1500) - 200, y: 250, s: 0.55, t, walk: 1 });
      lab('THREE WEEKS', 540, 1180, tag(lt, th - 0.1), -0.02, 100, CRM, RED); lab('MATING PERIOD', 540, 1340, tag(lt, ma - 0.1), 0.02, 84, CRM, INK);
    } });
    cue(st, 'slide', { dur: 0.6, gain: 0.3 }); cue(st + th, 'pop', { gain: 0.35 }); cue(st + ma, 'plop', { gain: 0.35 }); }

  // 16 · the males that slept the least fathered the most young
  { const st = L(15) - 0.08, at = R(st), sl = at('slept', 15), le = at('least', 15), fa = at('fathering', 15), mo = at('most', 15), yo = at('young', 15), end = L(16) - 0.08;
    add({ id: 'S16', at: st, cam: [540, 900], zoom: 0.06, note: 'two columns: left a sandpiper asleep with its head tucked and only a few chicks, right a wide awake sandpiper with a big crowd of chicks; tags SLEPT THE LEAST and MOST YOUNG', draw(lt, d, t) {
      plainP('#E9E0CB', 0.5); stroke([[540, 330], [540, 1400]], 'rgba(58,42,30,0.25)', 6);
      sandpiper({ x: 290, y: 820, s: 0.82, t, sleep: 1, walk: 0 }); sandpiper({ x: 800, y: 820, s: 0.82, t, flip: true, walk: 1 });
      for (let i = 0; i < 3; i++) chick(210 + i * 80, 1180 + (i % 2) * 40, 0.9, Math.sin(t * 3 + i) * 0.08);
      const ck = eob(seg(lt, fa - 0.4, mo + 0.2)); for (let i = 0; i < 12; i++) { const kk = clamp(ck * 12 - i); if (kk > 0) chick(620 + (i % 4) * 85, 1050 + Math.floor(i / 4) * 95, 0.9 * kk, Math.sin(t * 3 + i) * 0.1); }
      lab('SLEPT MORE', 290, 330, tag(lt, 0.1), -0.03, 56, CRM, BLU); lab('SLEPT THE LEAST', 800, 330, tag(lt, sl - 0.1), 0.03, 58, CRM, RED);
      lab('MOST YOUNG', 540, 1500, tag(lt, mo - 0.2), -0.02, 100, CRM, RED);
    } });
    cue(st, 'whoosh'); cue(st + sl, 'pop', { gain: 0.35 }); cue(st + mo, 'sparkle', { dur: 0.9, gain: 0.35 }); }

  // 17 · so which of these would you trade sleep with?
  { const st = L(16) - 0.08, at = R(st), wh = at('which', 16), th = at('these', 16), yo = at('you', 16), tr = at('trade', 16);
    add({ id: 'S17', at: st, cam: [540, 880], zoom: 0.07, note: 'five round paper portraits of the five animals (elephant seal, killer whale, dolphin, fur seal, sandpiper) and a big question mark; tags WHICH ONE? and TRADE SLEEP WITH?', draw(lt, d, t) {
      plainP('#1E2E4D', 0.5);
      const ps = [[210, 640, (c) => eseal({ x: 0, y: 0, s: 0.3, rot: 0, t, roll: 0.2, eyes: 1 })], [540, 640, (c) => orca({ x: 0, y: 0, s: 0.3, t, swim: 1 })], [870, 640, (c) => dolphin(0, 0, 0.7, { t })], [375, 960, (c) => fseal({ x: 0, y: 0, s: 0.42, t })], [705, 960, (c) => sandpiper({ x: 0, y: -10, s: 0.5, t, walk: 1 })]];
      ps.forEach(([x, y, fn], i) => { const k = eob(seg(lt, 0.05 + i * 0.12, 0.35 + i * 0.12)); if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); piece(CIR(0, 0, 150), i === 0 ? '#5B86D6' : '#3A5C8E', 1); ctx.save(); ctx.clip(CIR(0, 0, 142)); piece(CIR(0, 0, 142), i % 2 ? '#2C6C8C' : '#35789A', 0, false); fn(); ctx.restore(); ctx.restore(); });
      bigQ(540, 1290, eob(seg(lt, wh - 0.1, wh + 0.3)) * pulse(t, 4), Math.sin(t * 2) * 0.05);
      lab('WHICH ONE?', 540, 215, tag(lt, wh - 0.1), -0.02, 100, CRM, RED); lab('TRADE SLEEP WITH?', 540, 1500, tag(lt, tr - 0.2), 0.02, 80, CRM, INK);
    } });
    cue(st, 'slide', { dur: 0.6, gain: 0.3 }); cue(st + wh, 'pop', { gain: 0.35 }); cue(st + th + 0.1, 'boing', { gain: 0.35 }); }

  return { shots: S, cues: CUES };
}
