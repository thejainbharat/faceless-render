// U-1206: THE U-BOAT SUNK BY A TOILET (OR WAS IT?) : paper cut-out animation.
// Everything is cut paper (grain, light edge, soft drop shadow). Written for this video: cutaway U-boat, paper crew, aircraft, seabed.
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
const R2 = (i) => { const v = Math.sin(i * 91.7 + 17.3) * 43758.5453; return v - Math.floor(v); };
function stroke(pts, col, w, close = false) { ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); if (close) ctx.closePath(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
const view = (cx, cy, z, sx = 540, sy = 820) => { ctx.translate(sx, sy); ctx.scale(z, z); ctx.translate(-cx, -cy); };
const BEZ = (pts) => { const p = new Path2D(); p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i + 2 < pts.length; i += 3) p.bezierCurveTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i + 2][0], pts[i + 2][1]); p.closePath(); return p; };

// ═══════════════ U-1206 KIT ═══════════════
const NAVY = '#2F3A4A', STEEL = '#58626E', STEEL_L = '#7C8794', CREAM = '#EFE4CC', CREAM_D = '#D9CBAA', WATER = '#3E8FC4', FOAM = '#EAF6FB', RED = '#C8322B', GOLD = '#D9A93A', GREEN = '#6FC24A';
const mix2 = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };

/** paper sea behind surface scenes; k 0 = day sky, 1 = dusk */
function skyAndSea(t, hor = 900, o = {}) {
  const g = ctx.createLinearGradient(0, -300, 0, hor); g.addColorStop(0, o.top || '#7FA6C8'); g.addColorStop(1, o.bot || '#E9D8B4'); ctx.fillStyle = g; ctx.fillRect(-600, -600, W + 1200, hor + 600);
  for (let i = 0; i < 4; i++) { const cx = (R2(i) * 1500 - 200 + t * (8 + i * 3)) % 1500 - 200; piece(ELL(cx, 220 + i * 160, 170 + R2(i + 2) * 90, 46), 'rgba(246,240,228,0.9)', 0.4, false); piece(ELL(cx + 90, 195 + i * 160, 110, 40), 'rgba(246,240,228,0.9)', 0.3, false); }
  const sg = ctx.createLinearGradient(0, hor, 0, H + 400); sg.addColorStop(0, '#2F6C93'); sg.addColorStop(1, '#14324F'); ctx.fillStyle = sg; ctx.fillRect(-600, hor, W + 1200, 1600);
}
function wavesFront(t, y, n = 3, base = '#2A6A92') {
  for (let i = 0; i < n; i++) { const yy = y + i * 90, p = new Path2D(); p.moveTo(-400, H + 400); p.lineTo(-400, yy); for (let x = -400; x <= W + 400; x += 30) p.lineTo(x, yy + Math.sin(x * 0.011 + t * 1.6 + i * 2) * 20 + Math.sin(x * 0.027 + t * 2.3 + i) * 7); p.lineTo(W + 400, H + 400); p.closePath(); piece(p, mix2(base, '#143A5C', i / Math.max(1, n - 1)), 0.9); }
}
function deepSea(t, o = {}) {
  const g = ctx.createLinearGradient(0, -300, 0, H + 300); g.addColorStop(0, o.top || '#2D7BA8'); g.addColorStop(1, o.bot || '#0B2440'); ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, H + 1400);
  if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.22; ctx.fillStyle = PAT; ctx.fillRect(-700, -700, W + 1400, H + 1400); ctx.restore();
  for (let i = 0; i < 5; i++) { ctx.save(); ctx.globalAlpha = 0.06 + 0.03 * Math.sin(t * 0.8 + i); ctx.fillStyle = '#BFE4FF'; ctx.beginPath(); ctx.moveTo(100 + i * 230, -100); ctx.lineTo(180 + i * 230, -100); ctx.lineTo(40 + i * 280, H); ctx.lineTo(-60 + i * 280, H); ctx.closePath(); ctx.fill(); ctx.restore(); }
  for (let i = 0; i < 46; i++) { const ph = (t * 0.05 + R2(i)) % 1; ctx.fillStyle = 'rgba(210,235,255,0.4)'; ctx.beginPath(); ctx.arc(R2(i + 4) * 1080 + Math.sin(t + i) * 8, H - ph * (H + 100), 2 + R2(i) * 4, 0, TAU); ctx.fill(); }
}
function bubblesUp(x, y, t, n = 10, spread = 60, k = 1) { for (let i = 0; i < n; i++) { const ph = (t * 0.7 + R2(i * 3)) % 1; ctx.save(); ctx.globalAlpha = (1 - ph) * 0.8 * k; ctx.strokeStyle = '#EAF6FB'; ctx.lineWidth = 3; ctx.fillStyle = 'rgba(234,246,251,0.25)'; ctx.beginPath(); ctx.arc(x + (R2(i) - 0.5) * spread + Math.sin(t * 3 + i) * 8, y - ph * 360, 6 + R2(i + 7) * 14, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); } }

// ── the outside of a U-boat, side view, bow to the right. ~1300 long at s = 1 ──
function uboat(x, y, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  // simple capsule via explicit path (clearer than the bezier list)
  const b = new Path2D(); b.moveTo(-640, 0); b.bezierCurveTo(-640, -50, -540, -78, -400, -78); b.lineTo(380, -78); b.bezierCurveTo(540, -78, 660, -40, 680, 6); b.bezierCurveTo(660, 50, 540, 80, 380, 80); b.lineTo(-400, 80); b.bezierCurveTo(-540, 80, -640, 52, -640, 0); b.closePath();
  const rust = o.rust || 0, base = rust ? mix2(NAVY, '#6B5A44', rust) : NAVY;
  // rudder + stern planes + props (behind the hull)
  piece(POLY([[-600, -10], [-700, -150], [-660, -150], [-540, -30]]), '#242C38', 0.6); piece(POLY([[-620, 20], [-730, 120], [-690, 130], [-560, 40]]), '#242C38', 0.6);
  piece(ELL(-660, 30, 16, 76, 0.2), STEEL_L, 0.5);
  piece(b, base, 1);
  ctx.save(); ctx.clip(b); piece(RR(-700, 20, 1400, 80, 0), mix2('#6D2F2C', '#4A3A2A', rust), 0, false); ctx.restore();   // red lower hull
  piece(POLY([[-620, -30], [-560, -50], [380, -50], [520, -42], [580, -10], [-620, -10]]), '#3C4757', 0.4, false);                  // deck casing
  for (let i = 0; i < 24; i++) piece(RR(-560 + i * 48, -48, 32, 5, 2), STEEL_L, 0, false);                                           // deck slats
  stroke([[-600, 4], [640, 4]], 'rgba(255,255,255,0.12)', 3);
  // conning tower, bridge rail, periscope, antenna
  piece(RR(-150, -190, 230, 130, 26), base, 0.9); piece(RR(-160, -204, 250, 28, 8), STEEL, 0.5); for (let i = 0; i < 9; i++) stroke([[-150 + i * 28, -204], [-150 + i * 28, -236]], STEEL_L, 3);
  stroke([[-155, -236], [95, -236]], STEEL_L, 4); piece(RR(-70, -330, 12, 130, 4), '#242C38', 0.4); piece(RR(-70, -336, 46, 12, 4), '#242C38', 0.3);
  stroke([[40, -190], [40, -300], [330, -90]], 'rgba(40,46,56,0.8)', 3);
  for (let i = 0; i < 5; i++) piece(CIR(-110 + i * 48, -125, 9), '#1D232C', 0, false);                                                   // portholes
  for (let i = 0; i < 12; i++) stroke([[-540 + i * 90, -76], [-540 + i * 90, -52]], 'rgba(255,255,255,0.1)', 3);
  // bow: torpedo-tube doors
  if (!o.noBow) { piece(ELL(612, 10, 32, 52), '#222A34', 0.3, false); stroke([[590, -10], [640, -10]], STEEL_L, 3); }
  if (o.crack) { ctx.save(); ctx.clip(b); stroke([[560, -40], [585, -10], [570, 14], [600, 44]], '#0C1218', 6); ctx.restore(); }
  ctx.restore();
}

// ── interior cut-away of the middle of the boat. local: x -700..700, y -250..250. floor y = 20 ──
function battery(x, y, w, h) { piece(RR(x, y, w, h, 8), '#5E7A5A', 0.5); piece(RR(x, y, w, 26, 8), '#7E9A74', 0, false); piece(RR(x + w * 0.2, y - 18, 16, 20, 3), '#A9B0B8', 0, false); piece(RR(x + w * 0.65, y - 18, 16, 20, 3), '#A9B0B8', 0, false); piece(RR(x + 8, y + h * 0.45, w - 16, 20, 4), '#E9E2CE', 0, false); stroke([[x + 18, y + h * 0.55], [x + w - 18, y + h * 0.55]], '#7A7A6A', 3); }
function gauge(x, y, r, a) { piece(CIR(x, y, r), '#E9E2CE', 0.5); piece(CIR(x, y, r * 0.84), '#F6F1E2', 0, false); for (let i = 0; i < 9; i++) { const q = -2.4 + i * 0.6; stroke([[x + Math.cos(q) * r * 0.62, y + Math.sin(q) * r * 0.62], [x + Math.cos(q) * r * 0.78, y + Math.sin(q) * r * 0.78]], '#3A2A1E', 2); } stroke([[x, y], [x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6]], RED, 4); piece(CIR(x, y, 5), '#3A2A1E', 0, false); }
function valveWheel(x, y, r, rot, col = RED) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.strokeStyle = col; ctx.lineWidth = r * 0.22; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); for (let i = 0; i < 4; i++) { stroke([[0, 0], [Math.cos(i * TAU / 4) * r, Math.sin(i * TAU / 4) * r]], col, r * 0.14); } piece(CIR(0, 0, r * 0.22), '#8E2018', 0.4, false); ctx.restore(); }
function toiletShape(x, y, s = 1, lid = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  piece(RR(-70, -170, 120, 70, 12), '#F4F1EA', 0.7); piece(RR(-18, -182, 24, 18, 6), '#A9B0B8', 0.4, false);          // cistern + button
  piece(RR(-50, -100, 80, 90, 14), '#F4F1EA', 0.7);                                                                    // bowl back
  const bowl = new Path2D(); bowl.moveTo(-50, -60); bowl.bezierCurveTo(-130, -60, -130, 10, -40, 20); bowl.lineTo(30, 20); bowl.bezierCurveTo(60, 14, 70, -30, 50, -60); bowl.closePath(); piece(bowl, '#FFFFFF', 0.9);
  piece(ELL(-4, -62, 66, 16), '#D9E4EA', 0.3, false); piece(ELL(-4, -60, 52, 10), '#8FB4C8', 0, false);
  piece(RR(-30, 20, 60, 60, 8), '#E3DED2', 0.5);
  if (lid > 0) { ctx.save(); ctx.translate(-48, -64); ctx.rotate(-lid * 1.4); piece(RR(0, -8, 112, 16, 8), '#E9E2CE', 0.6); ctx.restore(); }
  ctx.restore();
}
/** water jets: n arcs from (x,y); k intensity 0..1; dir -1 left 1 right */
function jets(x, y, t, k, o = {}) {
  if (k <= 0) return; const n = Math.floor((o.n || 34) * k);
  for (let i = 0; i < n; i++) {
    const ph = (t * (o.sp || 1.4) + R2(i * 5)) % 1, a = (o.ang ?? -1.1) + (R2(i + 2) - 0.5) * (o.fan ?? 1.2), v = (o.v || 520) * (0.6 + R2(i + 9) * 0.6);
    const px = x + Math.cos(a) * v * ph + (o.dx || 0) * ph, py = y + Math.sin(a) * v * ph + 900 * ph * ph;
    ctx.save(); ctx.globalAlpha = (1 - ph * 0.5) * Math.min(1, k * 1.4); ctx.fillStyle = R2(i) > 0.45 ? WATER : FOAM; ctx.beginPath(); ctx.arc(px, py, (o.r || 12) * (1 - ph * 0.4) + R2(i + 3) * 6, 0, TAU); ctx.fill(); ctx.restore();
  }
}
function gasClouds(x0, x1, y, t, k, h = 380) {
  if (k <= 0) return;
  for (let i = 0; i < 16; i++) { const ph = (t * 0.32 + R2(i * 7)) % 1, cx = lerp(x0, x1, R2(i)) + Math.sin(t * 1.6 + i * 2) * 26, cy = y - ph * h, r = (60 + R2(i + 1) * 60) * (0.5 + ph); ctx.save(); ctx.globalAlpha = Math.min(1, k) * 0.5 * Math.sin(Math.min(1, ph * 1.2) * Math.PI); ctx.fillStyle = i % 3 ? '#9BE05A' : '#C6EE86'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.arc(cx + r * 0.7, cy + r * 0.2, r * 0.7, 0, TAU); ctx.arc(cx - r * 0.7, cy + r * 0.15, r * 0.65, 0, TAU); ctx.arc(cx + r * 0.1, cy - r * 0.6, r * 0.6, 0, TAU); ctx.fill(); ctx.restore(); }
}
/** the cut-away slice. o = { t, spray 0..1, flood 0..1 (water in the cabin), drip 0..1 (down onto the batteries), gas 0..1, valve (wheel angle), lid } */
function boatSlice(o = {}) {
  const t = o.t || 0, shell = new Path2D(); shell.moveTo(-760, 0); shell.bezierCurveTo(-760, -300, -560, -330, -400, -330); shell.lineTo(400, -330); shell.bezierCurveTo(560, -330, 760, -300, 760, 0); shell.bezierCurveTo(760, 300, 560, 330, 400, 330); shell.lineTo(-400, 330); shell.bezierCurveTo(-560, 330, -760, 300, -760, 0); shell.closePath();
  piece(shell, NAVY, 1.2);
  const inner = new Path2D(); inner.moveTo(-724, 0); inner.bezierCurveTo(-724, -270, -540, -296, -400, -296); inner.lineTo(400, -296); inner.bezierCurveTo(540, -296, 724, -270, 724, 0); inner.bezierCurveTo(724, 270, 540, 296, 400, 296); inner.lineTo(-400, 296); inner.bezierCurveTo(-540, 296, -724, 270, -724, 0); inner.closePath();
  ctx.save(); ctx.clip(inner); ctx.fillStyle = CREAM; ctx.fillRect(-800, -340, 1600, 680);
  // ribs
  for (let i = 0; i < 15; i++) stroke([[-700 + i * 100, -296], [-700 + i * 100, 296]], 'rgba(150,130,100,0.18)', 6);
  // back wall pipes
  stroke([[-720, -250], [720, -250]], '#9A8F7C', 16); stroke([[-720, -222], [720, -222]], '#B2A78F', 9); for (let i = 0; i < 7; i++) piece(RR(-640 + i * 220, -262, 18, 36, 4), '#8C8270', 0, false);
  // left: bunks + lockers
  piece(RR(-690, -190, 330, 36, 6), '#7E6A52', 0.5); piece(RR(-690, -100, 330, 36, 6), '#7E6A52', 0.5); piece(RR(-690, -190, 120, 36, 10), '#EDE6D4', 0.3, false); piece(RR(-690, -100, 120, 36, 10), '#EDE6D4', 0.3, false);
  stroke([[-360, -250], [-360, 20]], '#A99E86', 8);
  // right: gauges, wheels, pipes
  piece(RR(190, -230, 480, 240, 14), '#B7AD96', 0.6); gauge(260, -160, 46, -1.3 + 0.2 * Math.sin(t * 3)); gauge(380, -160, 46, -0.6 + 0.3 * Math.sin(t * 2.1)); gauge(500, -160, 46, -1.8); valveWheel(300, -50, 38, t * 0.2 * 0, '#2F6FB5'); valveWheel(460, -50, 38, 0.4, '#C8892B'); piece(RR(560, -200, 80, 190, 10), '#8C8270', 0.5);
  // floor plate
  piece(RR(-760, 20, 1520, 30, 0), '#6E7783', 0.7); for (let i = 0; i < 30; i++) piece(CIR(-740 + i * 52, 35, 4), '#4A525C', 0, false);
  // below the floor: battery room (darker)
  ctx.fillStyle = '#B9AB8B'; ctx.fillRect(-760, 50, 1520, 280);
  for (let i = 0; i < 12; i++) battery(-640 + i * 100, 120, 78, 170);
  stroke([[-640, 108], [540, 108]], '#B7BDC4', 5);
  // the toilet cubicle
  const cx0 = -130, cw = 250;
  piece(RR(cx0, -290, cw, 306, 8), '#D9E2E4', 0.8); piece(RR(cx0 + 14, -276, cw - 28, 292, 6), '#EEF3F2', 0, false);
  piece(RR(cx0 - 10, -300, cw + 20, 18, 4), '#8C8270', 0.4, false);
  piece(RR(cx0 + 150, -250, 70, 120, 6), '#C9D3D4', 0.3, false); stroke([[cx0 + 170, -200], [cx0 + 200, -200]], '#9AA8AB', 4);
  toiletShape(cx0 + 90, 16, 1.0, o.lid || 0);
  // the pipe from the sea valve
  piece(RR(cx0 + 190, -140, 26, 170, 4), '#8A949C', 0.4, false); valveWheel(cx0 + 203, -160, 30, o.valve || 0);
  // cabin water
  if (o.flood > 0) { const wl = 16 - o.flood * 220; ctx.save(); ctx.beginPath(); ctx.rect(cx0 + 14, wl, cw - 28, 16 - wl); ctx.clip(); const g = ctx.createLinearGradient(0, wl, 0, 16); g.addColorStop(0, 'rgba(90,170,220,0.85)'); g.addColorStop(1, 'rgba(40,110,170,0.9)'); ctx.fillStyle = g; ctx.fillRect(cx0, wl, cw, 300); ctx.strokeStyle = FOAM; ctx.lineWidth = 6; ctx.beginPath(); for (let x = cx0; x <= cx0 + cw; x += 10) ctx.lineTo(x, wl + Math.sin(x * 0.07 + t * 5) * 5); ctx.stroke(); ctx.restore(); }
  if (o.spray > 0) { jets(cx0 + 203, -150, t, o.spray, { ang: -2.5, fan: 1.0, v: 470, dx: -60, r: 11 }); jets(cx0 + 90, -80, t + 0.3, o.spray * 0.9, { ang: -1.57, fan: 1.6, v: 430, r: 10, n: 26 }); }
  // water falling through the floor onto the batteries
  if (o.drip > 0) { const k = o.drip; ctx.save(); ctx.globalAlpha = 0.95; for (let i = 0; i < 5; i++) { const x = cx0 + 40 + i * 42; ctx.fillStyle = WATER; ctx.fillRect(x - 5, 48, 10, 70 * k + 40); for (let j = 0; j < 4; j++) { const ph = (t * 1.6 + R2(i * 4 + j)) % 1; ctx.fillStyle = FOAM; ctx.beginPath(); ctx.arc(x + Math.sin(t * 6 + i) * 3, 52 + ph * 150 * k, 6, 0, TAU); ctx.fill(); } } ctx.restore(); for (let i = 0; i < 6; i++) { const ph = (t * 2 + R2(i)) % 1; ctx.save(); ctx.globalAlpha = (1 - ph) * k; ctx.fillStyle = FOAM; ctx.beginPath(); ctx.arc(cx0 + 20 + i * 46 + (R2(i + 5) - 0.5) * 30, 118 - ph * 36, 7, 0, TAU); ctx.fill(); ctx.restore(); } }
  if (o.sparks) { for (let i = 0; i < 12; i++) { const ph = (t * 3 + R2(i)) % 1; ctx.save(); ctx.globalAlpha = 1 - ph; ctx.fillStyle = '#FFD84A'; ctx.beginPath(); ctx.arc(cx0 + 120 + (R2(i + 1) - 0.5) * 260, 108 - ph * 90, 5, 0, TAU); ctx.fill(); ctx.restore(); } }
  if (o.gas > 0) gasClouds(-660, 400, 300, t, o.gas, 560);
  ctx.restore();
  stroke([[-724, 0], [-724, 0]], NAVY, 1);
  ctx.save(); ctx.strokeStyle = 'rgba(255,250,240,0.4)'; ctx.lineWidth = 4; ctx.stroke(inner); ctx.restore();
}

// ── paper people, side view facing right, feet at (x, y), ~430 tall at s = 1 ──
function person(o) {
  const s = o.s || 1, d = o.dir || 1, wk = o.walk != null ? Math.sin(o.walk) : 0, cap = o.kind === 'captain';
  const coat = cap ? '#26324A' : '#6B7C89', coatD = cap ? '#1B2438' : '#566672', SK = '#EDBB93';
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s * d, s);
  for (const k of [-1, 1]) { ctx.save(); ctx.translate(k * 20, -150); ctx.rotate(k * wk * 0.35); piece(RR(-24, 0, 48, 140, 14), k > 0 ? coat : coatD, 0.5); piece(RR(-30, 124, 74, 34, 14), '#1D1A18', 0.4); ctx.restore(); }
  // back arm
  ctx.save(); ctx.translate(-10, -290); ctx.rotate(D(10 - wk * 25)); piece(RR(-17, -6, 34, 140, 17), coatD, 0.5); ctx.restore();
  piece(RR(-62, -320, 124, 190, 34), coat, 0.9); piece(RR(-62, -190, 124, 20, 4), '#1A1614', 0, false);
  if (cap) { for (let i = 0; i < 3; i++) piece(CIR(26, -290 + i * 36, 7), GOLD, 0, false); piece(RR(-62, -320, 124, 14, 6), '#C9CED6', 0, false); } else { piece(RR(-30, -300, 60, 86, 8), '#566672', 0, false); piece(CIR(0, -246, 8), '#A9B0B8', 0, false); }
  piece(RR(-14, -350, 34, 40, 12), '#D99E76', 0.3, false);                                                                       // neck
  const hd = new Path2D(); hd.ellipse(8, -388, 50, 56, 0, 0, TAU); piece(hd, SK, 0.9);
  piece(POLY([[52, -392], [74, -378], [52, -366]]), '#D99E76', 0, false);                                                         // nose
  piece(CIR(30, -396, 6), '#2B1D17', 0, false); stroke([[16, -414], [44, -418]], '#4A2E22', 5); stroke([[28, -362], [50, -362]], '#7A3A2E', 4);
  piece(ELL(-26, -388, 14, 20), '#D99E76', 0, false);
  if (cap) { piece(RR(-46, -452, 112, 34, 12), '#F2EEE2', 0.8); piece(RR(-50, -424, 120, 18, 5), '#16161A', 0.3, false); piece(POLY([[60, -424], [100, -418], [64, -408]]), '#16161A', 0.3, false); piece(CIR(10, -436, 8), GOLD, 0, false); }
  else { piece(RR(-42, -444, 100, 30, 14), '#2F5B8C', 0.7); piece(POLY([[50, -430], [88, -420], [52, -412]]), '#244A74', 0.3, false); }
  // front arm: o.arm = degrees forward from straight down; o.tool draws in the hand
  ctx.save(); ctx.translate(14, -290); ctx.rotate(-D((o.arm ?? 8) + wk * 25)); piece(RR(-17, -6, 34, 136, 17), coat, 0.6); piece(CIR(0, 136, 22), SK, 0.4, false); if (o.tool) { ctx.translate(0, 136); o.tool(); } ctx.restore();
  ctx.restore();
}
function wrench() { ctx.rotate(0.3); piece(RR(-8, -8, 16, 100, 6), '#A9B0B8', 0.5); piece(RR(-24, 84, 48, 36, 10), '#A9B0B8', 0.5); piece(RR(-8, 90, 16, 26, 3), '#58626E', 0, false); }

// ── aircraft (side view facing right, ~620 long) ──
function plane(x, y, s = 1, rot = 0, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  piece(POLY([[-300, -20], [-380, -150], [-330, -150], [-210, -10]]), '#586A52', 0.6);                                      // tail fin
  piece(POLY([[-280, 0], [-420, 8], [-420, 28], [-250, 26]]), '#586A52', 0.5);                                              // tail plane
  const f = new Path2D(); f.moveTo(-340, 4); f.bezierCurveTo(-200, -60, 120, -76, 270, -30); f.bezierCurveTo(330, -10, 330, 24, 270, 44); f.bezierCurveTo(100, 76, -200, 62, -340, 22); f.closePath(); piece(f, '#7C8E6E', 1);
  ctx.save(); ctx.clip(f); piece(RR(-380, 22, 760, 60, 0), '#C9CED0', 0, false); ctx.restore();
  piece(POLY([[170, -46], [250, -22], [168, -24]]), '#B6D6E4', 0.3, false);                                                // glazed nose
  piece(POLY([[-70, -10], [-10, -22], [80, 60], [90, 84], [20, 70]]), '#68795A', 0.7);                                      // wing
  piece(RR(10, 40, 130, 44, 20), '#4F5E48', 0.7);                                                                           // engine
  ctx.save(); ctx.translate(140, 62); ctx.globalAlpha = 0.5; ctx.fillStyle = '#EDEDED'; ctx.beginPath(); ctx.ellipse(0, 0, 10, 62, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 0.9; ctx.rotate(t * 40); piece(RR(-5, -60, 10, 120, 4), '#2A2A2A', 0, false); ctx.restore();
  piece(CIR(-120, -10, 38), '#F2F2F2', 0, false); piece(CIR(-120, -10, 29), '#2E5AA0', 0, false); piece(CIR(-120, -10, 17), '#F2F2F2', 0, false); piece(CIR(-120, -10, 9), RED, 0, false);
  piece(CIR(240, 4, 8), '#222', 0, false); piece(RR(-4, 62, 20, 10, 3), '#222', 0, false);
  ctx.restore();
}
function bomb(x, y, rot, s = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); piece(POLY([[-70, 0], [-110, -30], [-110, 30]]), '#2A2F36', 0.4, false); const b = new Path2D(); b.moveTo(-60, 0); b.bezierCurveTo(-40, -34, 60, -34, 80, 0); b.bezierCurveTo(60, 34, -40, 34, -60, 0); piece(b, '#3C4450', 0.9); piece(RR(-20, -26, 14, 52, 3), '#E7B73A', 0, false); ctx.restore(); }
function splash(x, y, k, s = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const h = 300 * Math.sin(Math.min(1, k) * Math.PI) ** 0.7; for (let i = -2; i <= 2; i++) { const hh = h * (1 - Math.abs(i) * 0.22); piece(POLY([[i * 44 - 26, 20], [i * 44 - 6 + i * 6, -hh], [i * 44 + 26, 20]]), FOAM, 0.4, false); } for (let i = 0; i < 12; i++) { const a = -0.2 - R2(i) * 2.7, r = k * (150 + R2(i + 3) * 200); piece(CIR(Math.cos(a) * r, Math.sin(a) * r * 0.8 - 20, 12 - k * 5), FOAM, 0, false); } ctx.restore(); }

// ── small props ──
function stamp(text, x, y, sc = 1, rot = -0.12, col = RED, size = 120) { if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.font = `700 ${size}px ${SERIF}`; const w = ctx.measureText(text).width + 70; ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.strokeRect(-w / 2, -size * 0.75, w, size * 1.5); ctx.lineWidth = 4; ctx.strokeRect(-w / 2 + 14, -size * 0.75 + 14, w - 28, size * 1.5 - 28); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 6); ctx.restore(); }
function sheetPaper(x, y, rot, s = 1, lines = 7, tear = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); piece(RR(-130, -170, 260, 340, 6), '#F6F0DF', 0.8); for (let i = 0; i < lines; i++) stroke([[-100, -120 + i * 36], [100 - (i % 3) * 30, -120 + i * 36]], '#8A7F6A', 5); ctx.restore(); }
function personIcon(x, y, s, col, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); piece(CIR(0, -52, 22), o.dead ? '#B8B2A6' : '#EDBB93', 0.5, false); piece(RR(-24, -28, 48, 70, 18), o.dead ? '#8E8A82' : col, 0.5, false); piece(RR(-22, 36, 18, 38, 6), o.dead ? '#6E6A64' : '#2F3A4A', 0, false); piece(RR(4, 36, 18, 38, 6), o.dead ? '#6E6A64' : '#2F3A4A', 0, false); ctx.restore(); }
function calendarPage(x, y, s, flip, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); piece(RR(-250, -300, 500, 600, 16), '#FBF6E8', 1.2); piece(RR(-250, -300, 500, 120, 16), RED, 0, false); ctx.fillStyle = '#FBF6E8'; ctx.font = `700 78px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('APRIL', 0, -236); for (const sx of [-130, 130]) { piece(CIR(sx, -300, 16), '#A9B0B8', 0, false); } ctx.fillStyle = '#3A2A1E'; ctx.font = `700 260px ${SERIF}`; ctx.fillText('14', 0, -10); ctx.font = `700 90px ${SERIF}`; ctx.fillText('1945', 0, 170); if (flip > 0 && flip < 1) { ctx.save(); ctx.translate(0, -180); ctx.scale(1, 1 - flip); piece(RR(-250, 0, 500, 300, 8), '#F1EADA', 0.6, false); ctx.restore(); } ctx.restore(); }
function pinTag(x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const p = new Path2D(); p.moveTo(0, 0); p.bezierCurveTo(-60, -80, -50, -150, 0, -150); p.bezierCurveTo(50, -150, 60, -80, 0, 0); piece(p, RED, 1); piece(CIR(0, -100, 20), '#F6F0DF', 0, false); ctx.restore(); }
function bigQ(x, y, s, rot = 0, col = '#F2C14E') { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.font = `700 400px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 36; ctx.strokeStyle = '#FBF6E8'; ctx.lineJoin = 'round'; ctx.strokeText('?', 0, 0); ctx.fillStyle = col; ctx.fillText('?', 0, 0); ctx.restore(); }
// ── seabed, wrecks, sonar ──
function seabed(y0, t = 0, o = {}) {
  const p = new Path2D(); p.moveTo(-400, H + 400); p.lineTo(-400, y0); for (let x = -400; x <= W + 400; x += 30) p.lineTo(x, y0 + Math.sin(x * 0.008 + 1) * 40 + Math.sin(x * 0.03) * 10 + R2(x) * 6); p.lineTo(W + 400, H + 400); p.closePath(); piece(p, '#B9A87E', 1);
  ctx.save(); ctx.clip(p); for (let i = 0; i < 26; i++) { ctx.fillStyle = 'rgba(120,100,60,0.18)'; ctx.beginPath(); ctx.ellipse(R2(i) * 1500 - 200, y0 + 40 + R2(i + 1) * 500, 80 + R2(i + 2) * 120, 6 + R2(i + 3) * 10, 0, 0, TAU); ctx.fill(); } ctx.restore();
  for (let i = 0; i < 9; i++) piece(ELL(R2(i + 11) * 1200 - 60, y0 + 70 + R2(i + 5) * 400, 20 + R2(i) * 30, 14 + R2(i + 2) * 16), '#8E8268', 0.5, false);
}
function oldWreck(x, y, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s); const dark = '#6A5238', mid = '#8B6C4A', moss = '#5E7A56';
  const h = new Path2D(); h.moveTo(-420, -20); h.bezierCurveTo(-380, 120, -200, 190, 40, 190); h.bezierCurveTo(260, 190, 400, 120, 460, -40); h.lineTo(430, -70); h.lineTo(-380, -60); h.closePath(); piece(h, mid, 1);
  ctx.save(); ctx.clip(h); for (let i = 0; i < 6; i++) stroke([[-440, 10 + i * 34], [480, -20 + i * 34]], 'rgba(40,24,10,0.35)', 4); ctx.restore();
  for (let i = 0; i < 9; i++) { ctx.save(); ctx.translate(-340 + i * 90, -60); ctx.rotate(-0.08 + R2(i) * 0.16); piece(RR(-10, -220 + (i % 3) * 40, 20, 230 - (i % 3) * 40, 6), dark, 0.6, false); ctx.restore(); }   // broken ribs
  piece(RR(-30, -400, 22, 360, 6), dark, 0.7, false); ctx.save(); ctx.translate(-19, -400); ctx.rotate(0.7); piece(RR(-12, -100, 24, 130, 5), dark, 0.5, false); ctx.restore();   // snapped mast
  piece(ELL(-300, -50, 70, 22), moss, 0.3, false); piece(ELL(300, -60, 60, 18), moss, 0.3, false);
  if (o.glow) { ctx.save(); ctx.globalAlpha = o.glow; stroke([[-420, -20], [-380, 120], [-200, 190], [40, 190], [260, 190], [400, 120], [460, -40]], '#F2C14E', 10); ctx.restore(); }
  ctx.restore();
}
function sonarShip(x, y, s = 1, t = 0) { ctx.save(); ctx.translate(x, y + Math.sin(t * 2) * 8); ctx.scale(s, s); piece(POLY([[-300, -40], [320, -40], [250, 70], [-230, 70]]), '#3E5C7A', 1); piece(RR(-100, -150, 190, 110, 10), '#F1ECE0', 0.8); for (let i = 0; i < 3; i++) piece(RR(-80 + i * 56, -128, 40, 36, 4), '#7BA6C4', 0, false); piece(RR(150, -190, 36, 150, 6), '#C8322B', 0.6); piece(RR(-250, -90, 70, 50, 6), '#E8D7A8', 0.5); ctx.restore(); }
function sonarBeam(x, y, spread, len, t, k = 1) { ctx.save(); ctx.globalAlpha = 0.25 * k; const g = ctx.createLinearGradient(0, y, 0, y + len); g.addColorStop(0, '#FFF2A8'); g.addColorStop(1, 'rgba(255,242,168,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 12, y); ctx.lineTo(x + 12, y); ctx.lineTo(x + spread, y + len); ctx.lineTo(x - spread, y + len); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 0.7 * k; ctx.strokeStyle = '#FFF2A8'; ctx.lineWidth = 4; for (let i = 0; i < 4; i++) { const ph = ((t * 0.8 + i / 4) % 1); const r = ph * len; ctx.beginPath(); ctx.ellipse(x, y + r, spread * ph * 0.9, 18 + 10 * ph, 0, 0, TAU); ctx.stroke(); } ctx.restore(); }
function versionCard(x, y, rot, sc, title, icon, col = '#FBF6E8', border = '#3A2A1E') { if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); piece(RR(-210, -300, 420, 600, 18), col, 1.2); ctx.strokeStyle = border; ctx.lineWidth = 6; ctx.strokeRect(-190, -280, 380, 560); ctx.font = `700 48px ${SERIF}`; const tw = ctx.measureText(title).width; if (tw > 340) ctx.font = `700 ${Math.floor(48 * 340 / tw)}px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = border; ctx.fillText(title, 0, -230); stroke([[-150, -190], [150, -190]], border, 4); ctx.save(); ctx.translate(0, 30); icon(); ctx.restore(); ctx.restore(); }

// ═══════════════ shots ═══════════════
function sliceView(cx, cy, z, o, over, bg = '#1E2736') {
  ctx.fillStyle = bg; ctx.fillRect(-700, -700, W + 1400, H + 1400);
  ctx.save(); view(cx, cy, z, 540, 900); boatSlice(o); if (over) over(); ctx.restore();
}
const FLOORY = 22;
function bubbleThought(x, y, s, text, sc = 1) { if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); piece(CIR(-120, 260, 18), '#FBF6E8', 0.5, false); piece(CIR(-80, 200, 28), '#FBF6E8', 0.5, false); const c = new Path2D(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.arc(Math.cos(a) * 190 * s, Math.sin(a) * 100 * s, 90 * s, 0, TAU); } piece(c, '#FBF6E8', 1); ctx.fillStyle = '#3A2A1E'; ctx.font = `700 ${56 * s}px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; text.split('\n').forEach((l, i, a) => ctx.fillText(l, 0, (i - (a.length - 1) / 2) * 62 * s)); ctx.restore(); }
function hullIcon() { oldWreck(0, 60, 0.34, {}); }
function toiletIcon() { toiletShape(0, 70, 1.5); }

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const tag = (lt, a, d = 0.3) => (lt > a ? eob(seg(lt, a, a + d)) : 0);
  const shot = (id, st, note, fn, zoom = 0.04, cam = [540, 900]) => add({ id, at: st, cam, zoom, note, draw(lt, d, t) { fn(lt, d, t, (w, i) => Wd(w, i) - st); } });
  const w0 = (w, i) => Wd(w, i);

  // ── line 0: How does a German submarine end up sunk by its own toilet? ──
  const s01 = 0, s02 = w0('sunk', 0) - 0.3;
  shot('S01', s01, 'HOOK frame 0: cut-open U-boat fills the screen, seawater already spraying from the tiny toilet cabin down onto the green batteries, green gas starting to curl up; SUNK BY A TOILET?', (lt, d, t) => {
    sliceView(0, 10, lerp(1.45, 1.6, eio(seg(lt, 0, d))), { t, spray: 1, flood: 0.25, drip: 0.8, gas: 0.45, valve: t * 5 });
    label('SUNK BY A TOILET?', 540, 215, tag(lt, 0, 0.15) || 1, -0.03, 76, '#FBF6E8', RED);
  }, 0.02);
  shot('S02', s02, 'closer on the toilet cabin: jets of seawater, the tiny toilet in front, water raining on the batteries; tag TOILET on the word', (lt, d, t, a) => {
    sliceView(-30, -20, lerp(2.2, 2.5, eio(seg(lt, 0, d))), { t: t + 1, spray: 1, flood: 0.5, drip: 1, gas: 0.6, valve: t * 6 });
    label('SUNK BY A TOILET?', 540, 215, 1, -0.03, 76, '#FBF6E8', RED);
    label('TOILET', 540, 1440, tag(lt, a('toilet', 0) - 0.1), 0.03, 70, '#FBF6E8', '#2F6FB5');
  }, 0.02);
  cue(0, 'slam', { gain: 0.5 }); cue(0.5, 'bubbles', { dur: 1.4, gain: 0.3 }); cue(s02, 'whoosh', { gain: 0.35 }); cue(w0('toilet', 0) - 0.08, 'pop', { gain: 0.5 });

  // ── line 1: U-1206, 14 April 1945, off the coast of Scotland ──
  const s03 = L(1) - 0.08, s04 = w0('and', 1) - 0.1, s05 = w0('it', 1) - 0.1;
  shot('S03', s03, 'the U-boat on a dusk sea, waves in front, the name slip U-1206 pinned over it', (lt, d, t, a) => {
    skyAndSea(t, 1000, { top: '#6E8FB5', bot: '#F0D3A0' }); piece(CIR(820, 840, 120), '#F7D58A', 0.5, false);
    uboat(lerp(430, 620, eio(seg(lt, 0, d))), 1040 + Math.sin(t * 2) * 8, 0.95, { rot: Math.sin(t * 1.6) * 0.02 }); wavesFront(t, 1130, 3);
    label('U-1206', 540, 330, tag(lt, a('U-1206', 1) - 0.1), -0.03, 92, '#FBF6E8', '#2F3A4A');
  }, 0.03);
  shot('S04', s04, 'a paper calendar page flips onto the dusk sea: 14 APRIL, then a gold ribbon with 1945', (lt, d, t, a) => {
    skyAndSea(t, 1100, { top: '#4A5E85', bot: '#D9A27A' }); wavesFront(t, 1250, 3);
    const k = eob(seg(lt, 0, 0.35)); calendarPage(540, 880 + (1 - k) * -500, 1.45 * k, 0, t);
    if (lt > a('1945', 1)) { const g = eob(seg(lt, a('1945', 1), a('1945', 1) + 0.3)); ctx.save(); ctx.translate(540, 1330); ctx.scale(g, g); const w = 380; piece(POLY([[-w, -60], [w, -60], [w - 50, 0], [w, 60], [-w, 60], [-w + 50, 0]]), GOLD, 1); ctx.fillStyle = '#3A2A1E'; ctx.font = `700 110px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('1945', 0, 6); ctx.restore(); }
  }, 0.03);
  shot('S05', s05, 'a paper map: the coast of Scotland on the left, the North Sea on the right, a red pin on Peterhead, a small boat marker offshore with a dashed ring', (lt, d, t, a) => {
    ctx.fillStyle = '#9DB4B0'; ctx.fillRect(-400, -400, W + 800, H + 800); if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = PAT; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.restore();
    ctx.strokeStyle = 'rgba(62,44,30,0.15)'; ctx.lineWidth = 2; for (let x = 0; x <= W; x += 120) { ctx.beginPath(); ctx.moveTo(x, -100); ctx.lineTo(x, 2000); ctx.stroke(); } for (let y = 0; y <= 2000; y += 130) { ctx.beginPath(); ctx.moveTo(-100, y); ctx.lineTo(1200, y); ctx.stroke(); }
    const land = POLY([[-300, -300], [600, -300], [640, 120], [560, 330], [660, 500], [590, 640], [520, 700], [590, 790], [500, 900], [430, 1010], [320, 1130], [210, 1300], [90, 1480], [-300, 1700]]); piece(land, '#DCC9A0', 1.4);
    ctx.save(); ctx.clip(land); ctx.fillStyle = 'rgba(126,139,90,0.45)'; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.ellipse(120 + R2(i) * 300, 150 + i * 190, 120, 70, 0.4, 0, TAU); ctx.fill(); } ctx.restore();
    const k = tag(lt, a('coast', 1) - 0.3, 0.3); label('SCOTLAND', 210, 300, tag(lt, a('Scotland', 1) - 0.2), -0.05, 70, '#F3E9D2', '#3A2A1E');
    ctx.save(); ctx.translate(780, 780); ctx.rotate(Math.sin(t * 2) * 0.03); ctx.strokeStyle = RED; ctx.lineWidth = 8; ctx.setLineDash([22, 14]); ctx.beginPath(); ctx.arc(0, 0, 130 + 10 * Math.sin(t * 3), 0, TAU); ctx.stroke(); ctx.setLineDash([]); uboat(0, 0, 0.19); ctx.restore();
    stroke([[560, 700], [680, 740]], RED, 6);
    pinTag(520, 700, 0.7 * eob(seg(lt, 0.1, 0.4))); label('PETERHEAD', 520, 520, k, -0.04, 64, '#FBF6E8', RED); label('NORTH SEA', 800, 1180, tag(lt, 0.6), 0.04, 56, '#FBF6E8', '#2F6FB5');
  }, 0.04);
  cue(s03, 'whoosh', { gain: 0.35 }); cue(w0('U-1206', 1) - 0.1, 'pop', { gain: 0.4 }); cue(s04, 'slam', { gain: 0.45 }); cue(s05, 'slide', { dur: 0.6, gain: 0.35 }); cue(w0('coast', 1) - 0.3, 'pop', { gain: 0.4 });

  // ── line 2: the captain used the toilet without asking the trained crewman ──
  const s06 = L(2) - 0.08, s07 = w0('used', 2) - 0.08, s08 = w0('asking', 2) - 0.1;
  shot('S06', s06, 'inside the boat the captain walks along the deck toward the tiny toilet cabin; tag THE STORY GOES', (lt, d, t, a) => {
    const px = lerp(-330, 40, eio(seg(lt, 0, d)));
    sliceView(lerp(-250, -40, seg(lt, 0, d)), -40, 2.3, { t, flood: 0 }, () => person({ kind: 'captain', x: px, y: FLOORY, s: 0.72, dir: 1, walk: t * 7, arm: 6 }));
    label('THE STORY GOES...', 540, 230, tag(lt, 0.1), -0.03, 70, '#FBF6E8', '#3A2A1E'); label('THE CAPTAIN', 540, 1440, tag(lt, a('captain', 2) - 0.1), 0.03, 64, '#FBF6E8', '#26324A');
  }, 0.02);
  shot('S07', s07, 'close on the captain turning the red valve wheel beside the toilet; tag USED THE TOILET', (lt, d, t, a) => {
    sliceView(110, -80, lerp(2.4, 2.8, eio(seg(lt, 0, d))), { t, valve: lt * 3 }, () => person({ kind: 'captain', x: 222, y: FLOORY, s: 0.78, dir: -1, arm: 70 + 8 * Math.sin(lt * 5) }));
    label('USED THE TOILET', 540, 230, tag(lt, a('toilet', 2) - 0.1), -0.03, 66, '#FBF6E8', '#2F6FB5');
  }, 0.02);
  shot('S08', s08, 'both men in the cabin: the trained crewman with a wrench stands aside, ignored, a red question mark above him; tags WITHOUT ASKING, THE CREWMAN, TRAINED', (lt, d, t, a) => {
    sliceView(0, -60, 1.8, { t, valve: lt * 2 }, () => { person({ kind: 'crew', x: -250, y: FLOORY, s: 0.74, dir: 1, arm: 30, tool: wrench }); person({ kind: 'captain', x: 230, y: FLOORY, s: 0.74, dir: -1, arm: 68 }); ctx.save(); ctx.translate(-250, -330 - 30 * Math.sin(t * 3) * 0); bigQ(0, -30, 0.3 * eob(seg(lt, 0.2, 0.5)), -0.1); ctx.restore(); });
    label('WITHOUT ASKING', 540, 230, tag(lt, a('asking', 2) - 0.2), -0.03, 66, '#FBF6E8', RED); label('TRAINED CREWMAN', 540, 1440, tag(lt, a('crewman', 2) - 0.1), 0.03, 60, '#FBF6E8', '#566672');
  }, 0.02);
  cue(s07, 'tock', { gain: 0.5 }); cue(w0('toilet', 2) - 0.1, 'pop', { gain: 0.4 }); 

  // ── line 3: something went wrong, seawater flooding in ──
  const s09 = L(3) - 0.08, s10 = w0('seawater', 3) - 0.1;
  shot('S09', s09, 'the valve wheel spins loose and jets of seawater burst across the cabin; tag SOMETHING WENT WRONG', (lt, d, t, a) => {
    sliceView(-20, -90, 2.4, { t, spray: eo(seg(lt, 0.05, 0.4)), flood: 0.2 * seg(lt, 0.3, d), valve: lt * 14 * (1 - 0.0) }, () => { });
    label('SOMETHING WENT WRONG', 540, 230, tag(lt, 0.1), -0.03, 62, '#FBF6E8', RED);
  }, 0.03);
  shot('S10', s10, 'pulled back: the cabin fills with seawater as the jets keep pouring; tag SEAWATER', (lt, d, t, a) => {
    sliceView(-20, 10, lerp(2.0, 1.8, eio(seg(lt, 0, d))), { t: t + 2, spray: 1, flood: lerp(0.35, 0.95, seg(lt, 0, d)), drip: seg(lt, 0.8, d), valve: t * 10 });
    label('SEAWATER FLOODING IN', 540, 230, tag(lt, 0.1), -0.03, 62, '#FBF6E8', '#2F6FB5');
  }, 0.02);
  cue(s09, 'slam', { gain: 0.5 }); cue(s09 + 0.5, 'bubbles', { dur: 1.8, gain: 0.35 }); cue(s10, 'whoosh', { gain: 0.3 }); cue(s10 + 0.5, 'plop', { gain: 0.4 });

  // ── line 4: batteries under the toilet, water gets in, chlorine gas ──
  const s11 = L(4) - 0.08, s12 = w0('so', 4) - 0.1, s13 = w0('chlorine', 4) - 0.1;
  shot('S11', s11, 'wide on the cut-away: the cabin above, the row of green batteries directly below it; tags BATTERIES and an arrow UNDER THE TOILET', (lt, d, t, a) => {
    sliceView(-60, 20, lerp(1.8, 1.95, eio(seg(lt, 0, d))), { t, flood: 0.55, spray: 0.3, valve: t * 4 }, () => { const k = tag(lt, a('under', 4) - 0.1); if (k > 0) { ctx.save(); ctx.globalAlpha = k; stroke([[-5, -250], [-5, 80]], '#C8322B', 10); stroke([[-35, 50], [-5, 90], [25, 50]], '#C8322B', 10); ctx.restore(); } });
    label('BATTERIES', 300, 1430, tag(lt, a('batteries', 4) - 0.1), -0.04, 64, '#FBF6E8', '#3F7F36'); label('RIGHT UNDER THE TOILET', 540, 230, tag(lt, a('under', 4) - 0.1), 0.03, 56, '#FBF6E8', '#2F6FB5');
  }, 0.02);
  shot('S12', s12, 'the water pours through the floor onto the batteries, sparks flicker; tag WATER GETS IN', (lt, d, t, a) => {
    sliceView(-30, 100, lerp(2.0, 2.3, eio(seg(lt, 0, d))), { t: t + 3, flood: 0.8, drip: 1, sparks: lt > 0.5, spray: 0.4 });
    label('WATER GETS IN', 540, 230, tag(lt, 0.05), -0.03, 70, '#FBF6E8', '#2F6FB5');
  }, 0.02);
  shot('S13', s13, 'green chlorine gas billows out of the battery room and fills the boat; hazard slip CHLORINE GAS', (lt, d, t, a) => {
    sliceView(0, 20, lerp(2.0, 1.6, eio(seg(lt, 0, d))), { t: t + 1, flood: 0.8, drip: 0.6, gas: eo(seg(lt, 0, 0.6)) * 1.4, sparks: lt < 0.8 });
    ctx.save(); ctx.fillStyle = 'rgba(111,194,74,0.18)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    label('CHLORINE GAS', 540, 230, tag(lt, 0.05), -0.03, 76, '#F1F6D8', '#3F7F36');
  }, 0.02);
  cue(w0('batteries', 4) - 0.1, 'pop', { gain: 0.4 }); cue(w0('under', 4) - 0.1, 'tock', { gain: 0.45 }); cue(s12, 'plop', { gain: 0.45 }); cue(s12 + 0.5, 'sizzle', { dur: 1.2, gain: 0.35 }); cue(s13, 'inhale', { dur: 1.2, gain: 0.45 }); cue(s13 + 0.3, 'pop', { gain: 0.4 });

  // ── line 5: had to surface; British aircraft found it and bombed it ──
  const s14 = L(5) - 0.08, s15 = w0('and', 5) - 0.1 + 0.0, s16 = w0('bombed', 5) - 0.2;
  shot('S14', s14, 'the whole boat tilts up out of the deep, bubbles streaming, light from the surface above; tag HAD TO SURFACE', (lt, d, t, a) => {
    deepSea(t, { top: '#4BA3C9', bot: '#0D2B4A' }); const k = eio(seg(lt, 0, d)); uboat(540, lerp(1500, 760, k), 1.0, { rot: lerp(-0.2, -0.5, k) - 0.25 }); bubblesUp(300, lerp(1500, 760, k), t, 12, 120); bubblesUp(780, lerp(1400, 700, k), t + 0.4, 10, 120);
    label('HAD TO SURFACE', 540, 230, tag(lt, a('surface', 5) - 0.4), -0.03, 70, '#FBF6E8', '#2F6FB5');
  }, 0.03);
  shot('S15', s15, 'surface at dusk: the boat on the waves, a paper British aircraft with roundel flies in from the left; tag BRITISH AIRCRAFT', (lt, d, t, a) => {
    skyAndSea(t, 1050, { top: '#6C86AC', bot: '#EBC79B' }); uboat(600, 1135 + Math.sin(t * 2) * 8, 1.0, { rot: 0.02 }); wavesFront(t, 1180, 3);
    plane(lerp(-300, 560, eio(seg(lt, 0, d + 0.2))), lerp(560, 520, seg(lt, 0, d)), 1.15, 0.06, t); label('BRITISH AIRCRAFT', 540, 230, tag(lt, a('British', 5) - 0.1), -0.03, 66, '#FBF6E8', '#2E5AA0');
  }, 0.03);
  shot('S16', s16, 'bombs tumble from the aircraft and big white splashes burst around the boat; tag BOMBED', (lt, d, t, a) => {
    skyAndSea(t, 1050, { top: '#6C86AC', bot: '#EBC79B' }); uboat(600, 1135 + Math.sin(t * 5) * 6, 1.0, { rot: 0.02 }); wavesFront(t, 1180, 3);
    plane(lerp(560, 1300, eio(seg(lt, 0, d + 0.6))), 500, 1.15, -0.04, t);
    for (let i = 0; i < 3; i++) { const b0 = i * 0.18, f = seg(lt, b0, b0 + 0.45); if (f > 0 && f < 1) bomb(lerp(520, 300 + i * 260, f), lerp(560, 1160, f * f), 1.2 + f * 0.6, 0.9); if (f >= 1) splash(300 + i * 260, 1170, seg(lt, b0 + 0.45, b0 + 1.1), 1.0); }
    label('BOMBED', 540, 230, tag(lt, 0.1), -0.03, 84, '#FBF6E8', RED);
  }, 0.03);
  cue(s14, 'whoosh', { gain: 0.3 }); cue(s15, 'whoosh', { gain: 0.35 }); cue(s16 + 0.35, 'thud', { gain: 0.5 }); 

  // ── line 6: captain destroyed the secret material, the boat was scuttled ──
  const s17 = L(6) - 0.08, s18 = w0('and', 6) - 0.1 + 0.08;
  shot('S17', s17, 'a warm desk: papers stamped SECRET, ripped in half and flung apart; tags SECRET MATERIAL', (lt, d, t, a) => {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8A6A4A'); g.addColorStop(1, '#5A4230'); ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, H + 800); if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = PAT; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.restore();
    const rip = seg(lt, a('destroyed', 6) - 0.1, a('destroyed', 6) + 0.9);
    for (let i = 0; i < 5; i++) { const bx = 250 + i * 145, by = 780 + (i % 2) * 90 + Math.sin(t + i) * 4, rot = -0.3 + i * 0.15; if (rip < 0.05) sheetPaper(bx, by, rot, 1.35 - (i % 2) * 0.1, 7); else { for (const sd of [-1, 1]) { ctx.save(); ctx.translate(bx + sd * rip * (120 + i * 30), by + rip * rip * 420 + (i % 2) * 20); ctx.rotate(rot + sd * rip * 1.6); ctx.globalAlpha = 1 - rip * 0.4; ctx.beginPath(); ctx.rect(sd < 0 ? -300 : 0, -300, 300, 600); ctx.clip(); ctx.translate(-bx, -by); ctx.translate(bx, by); sheetPaper(0, 0, 0, 1.35 - (i % 2) * 0.1, 7); ctx.restore(); } } }
    stamp('SECRET', 540, 760 - 60 * (1 - eob(seg(lt, 0.1, 0.4))), eob(seg(lt, 0.1, 0.4)) * (1 - 0.0), -0.14, RED, 140);
    label('DESTROYED', 540, 230, tag(lt, a('destroyed', 6) - 0.1), -0.03, 70, '#FBF6E8', RED); label('THE SECRET MATERIAL', 540, 400, tag(lt, a('secret', 6) - 0.1), 0.03, 58, '#FBF6E8', '#3A2A1E');
  }, 0.03);
  shot('S18', s18, 'the boat slips stern first under the waves, bubbles rising, the surface closing over it; tag SCUTTLED', (lt, d, t, a) => {
    const k = 0.8 * eio(seg(lt, 0, d + 1.2)); skyAndSea(t, 1000, { top: '#5C6F96', bot: '#C9A184' });
    ctx.save(); ctx.beginPath(); ctx.rect(-400, 0, W + 800, 1130 + 20 * Math.sin(t)); ctx.restore();
    uboat(560 - k * 40, lerp(1090, 1420, k), 1.0, { rot: lerp(0.02, 0.38, k) }); wavesFront(t, lerp(1150, 1110, k), 3); bubblesUp(300, 1150, t, 14, 200, k);
    label('SCUTTLED', 540, 230, tag(lt, a('scuttled', 6) - 0.3), -0.03, 84, '#FBF6E8', '#3A2A1E');
  }, 0.03);
  cue(s17, 'slam', { gain: 0.45 }); cue(w0('destroyed', 6) + 0.1, 'zip', { gain: 0.5 }); cue(w0('secret', 6) - 0.1, 'pop', { gain: 0.4 }); cue(s18, 'whoosh', { gain: 0.3 }); cue(w0('scuttled', 6) - 0.2, 'bubbles', { dur: 1.4, gain: 0.35 });

  // ── line 7: four men died, forty six survived ──
  const s19 = L(7) - 0.08;
  shot('S19', s19, 'fifty paper crew figures in rows; four turn grey with red crosses, forty six stay in colour; numbers 4 and 46', (lt, d, t, a) => {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2C3E5C'); g.addColorStop(1, '#16233A'); ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, H + 800); if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = PAT; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.restore();
    const died = tag(lt, a('died', 7) - 0.05, 0.25), surv = tag(lt, a('forty', 7) - 0.05, 0.3);
    for (let i = 0; i < 50; i++) { const col = i % 10, row = Math.floor(i / 10), x = 95 + col * 99, y = 620 + row * 190, dead = i < 4 && died > 0; const pop = eob(seg(lt, 0.02 + i * 0.006, 0.3 + i * 0.006)); personIcon(x, y + (i >= 4 ? -surv * 6 * Math.sin(t * 4 + i) * 0 : 0), 1.55 * pop, '#D9A93A', { dead }); if (dead) redX(x, y - 20, 0.7 * died); }
    label('4', 270, 330, died, -0.05, 150, '#FBF6E8', RED); label('DIED', 270, 440, died, -0.03, 50, '#FBF6E8', RED); label('46', 780, 330, surv, 0.04, 150, '#FBF6E8', '#3F7F36'); label('SURVIVED', 780, 440, surv, 0.03, 50, '#FBF6E8', '#3F7F36');
  }, 0.03);
  cue(s19, 'whoosh', { gain: 0.3 }); cue(w0('died', 7) - 0.05, 'thud', { gain: 0.5 }); cue(w0('forty', 7) - 0.05, 'pop', { gain: 0.45 });

  // ── line 8: only the version everybody tells ──
  const s20 = L(8) - 0.08;
  shot('S20', s20, 'a paper poster of the toilet story pinned on a wall; it peels away and falls, leaving a dark wall with a question mark; tag ONLY ONE VERSION', (lt, d, t, a) => {
    ctx.fillStyle = '#26303F'; ctx.fillRect(-400, -400, W + 800, H + 800); if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = PAT; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.restore();
    const f = eio(seg(lt, a('only', 8) - 0.1, a('only', 8) + 0.7)); bigQ(540, 800, 1.5 * f, 0.1 * Math.sin(t * 1.5), '#F2C14E');
    versionCard(540 + f * 120, 840 + f * f * 1200, f * 0.7, 1.55, 'THE TOILET STORY', toiletIcon);
    label('ONLY ONE VERSION', 540, 230, tag(lt, a('version', 8) - 0.3), -0.03, 66, '#FBF6E8', '#3A2A1E');
  }, 0.03);
  cue(s20, 'slam', { gain: 0.4 }); cue(w0('only', 8), 'slide', { dur: 0.8, gain: 0.4 }); cue(w0('version', 8) - 0.3, 'pop', { gain: 0.4 });

  // ── line 9: the wreck turned up; a survey suggests it ran into an older wreck ──
  const s21 = L(9) - 0.08, s22 = w0('survey', 9) - 0.12, s23 = w0('leak', 9) - 0.1, s24 = w0('ran', 9) - 0.1, s25 = w0('older', 9) - 0.1;
  shot('S21', s21, 'the seabed in dark green water: the rusty wreck of the U-boat lies on the sand, light shafts from above; tags THE WRECK, SEABED', (lt, d, t, a) => {
    deepSea(t, { top: '#2A6F8E', bot: '#0A2338' }); seabed(1130, t); uboat(540, 1060, 1.12, { rot: 0.08, rust: 1, crack: true }); for (let i = 0; i < 7; i++) piece(ELL(100 + i * 140, 1240 + (i % 2) * 20, 50, 24), '#6E7E58', 0.3, false);
    label('THE WRECK', 540, 230, tag(lt, a('wreck', 9) - 0.1), -0.03, 76, '#FBF6E8', '#6B5A44'); label('ON THE SEABED', 540, 1440, tag(lt, a('seabed', 9) - 0.1), 0.03, 56, '#FBF6E8', '#2F6FB5');
  }, 0.05);
  shot('S22', s22, 'a survey ship on the surface sends sonar beams down; the beam sweeps along the seabed and outlines two wrecks; tag A SURVEY', (lt, d, t, a) => {
    deepSea(t, { top: '#4F9CC0', bot: '#0A2338' }); seabed(1300, t); const sx = lerp(300, 780, eio(seg(lt, 0, d))); piece(RR(-400, 380, W + 800, 40, 0), 'rgba(200,235,255,0.7)', 0, false);
    uboat(330, 1250, 0.62, { rot: 0.1, rust: 1 }); oldWreck(790, 1250, 0.5, { glow: 0.5 + 0.5 * Math.sin(t * 6) });
    sonarShip(sx, 330, 1.1, t); sonarBeam(sx, 400, 220, 880, t, 1);
    label('A SURVEY OF THE SITE', 540, 190, tag(lt, a('survey', 9) - 0.1), -0.03, 60, '#FBF6E8', '#2F6FB5');
  }, 0.03);
  shot('S23', s23, 'close on the seabed: the boat glides toward an older wooden-ribbed wreck lying ahead; tags MAYBE, THE LEAK', (lt, d, t, a) => {
    deepSea(t, { top: '#2F7FA3', bot: '#0A2338' }); seabed(1260, t); oldWreck(830, 1170, 1.0, {});
    const k = eio(seg(lt, 0, d)); uboat(lerp(60, 330, k), 1090, 0.9, { rot: 0.0, rust: 0.3 }); bubblesUp(lerp(60, 330, k) - 300, 1100, t, 6, 80, 0.7);
    label('MAYBE...', 300, 230, tag(lt, a('may', 9) - 0.15), -0.04, 80, '#FBF6E8', '#6B5A44');
  }, 0.04);
  shot('S24', s24, 'the boat bumps into the older wreck: a shudder, bubbles pouring out of its bow, a thin leak; tag RAN INTO IT', (lt, d, t, a) => {
    deepSea(t, { top: '#2F7FA3', bot: '#0A2338' }); const hit = seg(lt, 0.1, 0.25), rec = seg(lt, 0.25, 0.9); const shake = Math.sin(lt * 60) * 8 * (1 - seg(lt, 0.1, 0.5)) * hit;
    ctx.save(); view(560, 1150, lerp(1.0, 1.3, eio(seg(lt, 0, d))), 540, 980); seabed(1260, t); oldWreck(830 + shake * 0.6, 1170, 1.0, {}); uboat(lerp(330, 360, hit) - rec * 40 + shake, 1090, 0.9, { rust: 0.3, crack: lt > 0.2 }); bubblesUp(640, 1090, t, 14, 120, hit); ctx.restore();
    burst(lerp(0, 1, 1) * 760, 1090, 0.8 * eob(seg(lt, 0.08, 0.3)) * (1 - seg(lt, 0.4, 0.7)), '#FBF6E8', lt * 3);
    label('RAN INTO IT', 540, 230, tag(lt, 0.05), -0.03, 80, '#FBF6E8', RED);
  }, 0.03);
  shot('S25', s25, 'the older wreck lit up gold with a dashed ring around both wrecks; tags OLDER WRECK and SAME SPOT', (lt, d, t, a) => {
    deepSea(t, { top: '#2F7FA3', bot: '#0A2338' }); seabed(1260, t); oldWreck(700, 1120, 1.05, { glow: 0.6 + 0.4 * Math.sin(t * 5) }); uboat(330, 1180, 0.55, { rot: 0.12, rust: 0.7 });
    const r = tag(lt, a('same', 9) - 0.2); if (r > 0) { ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 9; ctx.setLineDash([26, 16]); ctx.beginPath(); ctx.ellipse(560, 1150, 480 * r, 300 * r, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
    label('OLDER WRECK', 540, 230, tag(lt, a('older', 9) - 0.05), -0.03, 74, '#FBF6E8', '#6B5A44'); label('SAME SPOT', 540, 1440, r, 0.03, 66, '#FBF6E8', RED);
  }, 0.03);
  cue(s21, 'whoosh', { gain: 0.3 }); cue(w0('wreck', 9) - 0.1, 'thud', { gain: 0.4 }); cue(s22, 'sparkle', { dur: 1.2, gain: 0.35 }); cue(w0('may', 9) - 0.15, 'pop', { gain: 0.4 }); cue(s24 + 0.1, 'slam', { gain: 0.55 }); cue(s24 + 0.55, 'bubbles', { dur: 1.2, gain: 0.35 }); cue(s25, 'pop', { gain: 0.4 }); cue(w0('same', 9) - 0.2, 'tock', { gain: 0.5 });

  // ── line 10: a third version, the captain thought the war was lost and caused the leak on purpose ──
  const s26 = L(10) - 0.45, s27 = w0('where', 10) - 0.12, s28 = w0('caused', 10) - 0.12;
  shot('S26', s26, 'three paper cards fan out: THE TOILET, OLDER WRECK, then a third card flips in showing a big question mark; tag A THIRD VERSION', (lt, d, t, a) => {
    ctx.fillStyle = '#26303F'; ctx.fillRect(-400, -400, W + 800, H + 800); if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = PAT; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.restore();
    const k1 = eob(seg(lt, 0, 0.35)), k2 = eob(seg(lt, 0.2, 0.55)), k3 = eob(seg(lt, 0.55, 0.95));
    versionCard(210 - (1 - k1) * 600, 880, -0.16, 0.82 * k1, 'THE TOILET', () => { ctx.scale(0.9, 0.9); toiletShape(0, 70, 1.5); });
    versionCard(540, 960 + (1 - k2) * 700, 0.0, 0.82 * k2, 'OLDER WRECK', () => { ctx.scale(0.9, 0.9); hullIcon(); });
    ctx.save(); ctx.translate(860, 880); ctx.scale(Math.max(0.02, Math.abs(Math.cos((1 - k3) * Math.PI / 2))), 1); versionCard(0, 0, 0.16, 0.82 * (k3 > 0.01 ? 1 : 0), 'A THIRD ONE', () => bigQ(0, 0, 0.55, 0, '#C8322B'), '#FBF6E8'); ctx.restore();
    label('A THIRD VERSION', 540, 230, tag(lt, a('third', 10) - 0.1), -0.03, 70, '#FBF6E8', '#3A2A1E');
  }, 0.03);
  shot('S27', s27, 'dim control room: the captain stares ahead, a thought cloud above him reads WAR LOST; tag THOUGHT THE WAR WAS LOST', (lt, d, t, a) => {
    sliceView(-110, -80, 2.4, { t, flood: 0 }, () => { person({ kind: 'captain', x: -110, y: FLOORY, s: 0.72, dir: 1, arm: 4 }); }); ctx.save(); ctx.fillStyle = 'rgba(8,12,24,0.45)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    bubbleThought(640, 520, 1, 'THE WAR\nIS LOST', eob(seg(lt, a('thought', 10) - 0.1, a('thought', 10) + 0.4)));
    label('THE CAPTAIN THOUGHT...', 540, 230, tag(lt, a('captain', 10) - 0.1), -0.03, 58, '#FBF6E8', '#26324A');
  }, 0.02);
  shot('S28', s28, 'close on the captain turning the valve wheel himself and the water starting to jet; tag ON PURPOSE?', (lt, d, t, a) => {
    sliceView(110, -90, lerp(2.4, 2.8, eio(seg(lt, 0, d))), { t, valve: lt * 6, spray: eo(seg(lt, 0.5, 0.9)), flood: 0.1 * seg(lt, 0.8, d) }, () => person({ kind: 'captain', x: 222, y: FLOORY, s: 0.78, dir: -1, arm: 72 }));
    label('ON PURPOSE?', 540, 230, tag(lt, a('purpose', 10) - 0.35), -0.03, 84, '#FBF6E8', RED);
  }, 0.02);
  cue(w0('third', 10) - 0.1, 'boing', { gain: 0.4 }); cue(s27, 'heartbeat', { gain: 0.35 }); cue(w0('thought', 10) - 0.1, 'pop', { gain: 0.4 }); cue(s28, 'whoosh', { gain: 0.3 }); cue(w0('purpose', 10) - 0.3, 'slam', { gain: 0.45 });

  // ── line 11: did a toilet sink U-1206, or did something on the seabed get there first? ──
  const s29 = L(11) - 0.08, s30 = w0('or', 11) - 0.2 + 0.0;
  shot('S29', s29, 'split screen: above, the toilet cabin spraying; below, the old wreck on the seabed; a big question mark on the seam; tags TOILET, U-1206', (lt, d, t, a) => {
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 960); ctx.clip(); ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, 960); ctx.save(); ctx.translate(540, 500); view(-20, -20, 1.7, 0, 0); boatSlice({ t, spray: 1, flood: 0.3, drip: 0.5, valve: t * 5 }); ctx.restore(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(0, 960, W, 960); ctx.clip(); deepSea(t, { top: '#2F7FA3', bot: '#0A2338' }); seabed(1460, t); oldWreck(560, 1400, 0.95, { glow: 0.3 + 0.3 * Math.sin(t * 4) }); ctx.restore();
    ctx.fillStyle = '#FBF6E8'; ctx.fillRect(0, 950, W, 20); bigQ(540, 960, 0.8 * eob(seg(lt, 0.1, 0.5)), 0.08 * Math.sin(t * 3), '#F2C14E');
    label('THE TOILET', 300, 250, tag(lt, a('toilet', 11) - 0.1), -0.04, 56, '#FBF6E8', '#2F6FB5'); label('SOMETHING ON THE SEABED', 540, 1450, tag(lt, 0.3), 0.03, 48, '#FBF6E8', '#6B5A44');
  }, 0.02);
  shot('S30', s30, 'the camera dives down to the seabed: the lit older wreck waiting in the dark, the U-boat sinking toward it, a big question mark landing; tag GOT THERE FIRST?', (lt, d, t, a) => {
    const z = eio(seg(lt, 0, d)); deepSea(t, { top: '#1D5C7E', bot: '#06121F' }); ctx.save(); view(540, lerp(700, 1150, z), lerp(0.9, 1.25, z), 540, 900); seabed(1330, t); oldWreck(600, 1230, 1.05, { glow: 0.5 + 0.4 * Math.sin(t * 5) }); uboat(300 + z * 100, lerp(800, 1100, z), 0.7, { rot: 0.2, rust: 0.2 }); ctx.restore();
    label('GOT THERE FIRST?', 540, 230, tag(lt, a('there', 11) - 0.2), -0.03, 80, '#FBF6E8', RED); bigQ(540, 760, 1.0 * eob(seg(lt, a('first', 11) - 0.1, a('first', 11) + 0.35)), -0.05, '#F2C14E');
  }, 0.02);
  cue(s29, 'whoosh', { gain: 0.3 }); cue(s29 + 1.2, 'heartbeat', { gain: 0.3 }); cue(w0('toilet', 11) - 0.1, 'pop', { gain: 0.4 }); cue(s30, 'whoosh', { gain: 0.35 }); cue(s30 + 0.5, 'bubbles', { dur: 1.4, gain: 0.3 }); cue(w0('first', 11) - 0.1, 'boing', { gain: 0.4 });

  return { shots: S, cues: CUES };
}
