// A TARANTULA'S WORST ENEMY IS NOT ANOTHER SPIDER : paper cut-out animation (Fold and Find Out).
// Everything is a cut paper piece (paper texture, light edge, soft drop shadow).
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
function curve(x0, y0, cx, cy, x1, y1, col, w) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke(); }
function arrow(x0, y0, x1, y1, col = '#FBF6E8', w = 14) {
  const a = Math.atan2(y1 - y0, x1 - x0); stroke([[x0, y0], [x1 - Math.cos(a) * 20, y1 - Math.sin(a) * 20]], 'rgba(40,25,15,0.55)', w + 6); stroke([[x0, y0], [x1 - Math.cos(a) * 20, y1 - Math.sin(a) * 20]], col, w);
  ctx.save(); ctx.translate(x1, y1); ctx.rotate(a); piece(POLY([[8, 0], [-34, -26], [-34, 26]]), col, 0.4); ctx.restore();
}

const view = (cx, cy, z, ay = 900) => { ctx.translate(540, ay); ctx.scale(z, z); ctx.translate(-cx, -cy); };
const tag = (lt, a, d = 0.3) => (lt > a ? eob(seg(lt, a, a + d)) : 0);
const hide = (k, lt, a) => (lt > a ? 0 : k);   // hide a tag after time a

// ═══════════════ COLOURS ═══════════════
const SAND = '#DDBB80', SAND_D = '#C79F5E', SOILS = ['#A07B4C', '#8A6639', '#745230', '#5F4128'];
const TB = '#4B3226', TD = '#2A1B14', TH = '#A06C44', TK = '#E4782C';         // tarantula body, dark, hair, knee
const WB = '#1B2840', WS = '#3F6EA0', WW = '#DB7E2E', WL = '#12151E';            // wasp body, sheen, wing, legs

// ═══════════════ DESERT BACKDROP ═══════════════
function desertSky(t, o = {}) {
  const g = ctx.createLinearGradient(0, -200, 0, 1500); g.addColorStop(0, o.top || '#F0B878'); g.addColorStop(1, o.bot || '#FBE7BC'); ctx.fillStyle = g; ctx.fillRect(-900, -900, W + 1800, H + 1800);
  if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.4; ctx.fillStyle = PAT; ctx.fillRect(-900, -900, W + 1800, H + 1800); ctx.restore();
  piece(CIR(820, 330, 120), '#F7D277', 0.5); piece(CIR(820, 330, 88), '#FBE49A', 0, false);
  const G = o.G ?? 1180;
  // layered paper mesas
  const mesa = (y, col, seed, amp) => { const p = new Path2D(); p.moveTo(-900, G + 300); p.lineTo(-900, y); for (let x = -900; x <= 1980; x += 90) { const k = Math.floor(x / 90) + seed; p.lineTo(x, y - (R2(k) > 0.55 ? amp : amp * 0.25) * (0.5 + R2(k + 5))); p.lineTo(x + 90, y - (R2(k) > 0.55 ? amp : amp * 0.25) * (0.5 + R2(k + 5))); } p.lineTo(1980, G + 300); p.closePath(); piece(p, col, 0.4, false); };
  mesa(G - 280, '#D69A5E', 3, 160); mesa(G - 170, '#C0804A', 11, 110);
  // cactus + joshua silhouettes
  for (const [cx, h, k] of [[170, 300, 0], [900, 380, 1], [-250, 340, 2]]) { ctx.save(); ctx.translate(cx + (o.sway ? Math.sin(t) * 2 : 0), G); piece(RR(-24, -h, 48, h + 20, 24), '#6C8F4E', 0.5); piece(RR(-24 - 70, -h * 0.55, 44, 40, 20), '#6C8F4E', 0.4); piece(RR(-70 - 24, -h * 0.55 - 100, 44, 130, 22), '#6C8F4E', 0.4); piece(RR(30, -h * 0.7, 70, 40, 20), '#6C8F4E', 0.4); piece(RR(56, -h * 0.7 - 90, 44, 120, 22), '#6C8F4E', 0.4); ctx.restore(); void k; }
}
function ground(G, t = 0, o = {}) {
  piece(RR(-900, G, W + 1800, 1500, 0), SAND, 0.5, false);
  if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = PAT; ctx.fillRect(-900, G, W + 1800, 1500); ctx.restore();
  piece(RR(-900, G + 140, W + 1800, 1500, 0), SAND_D, 0.3, false);
  for (let i = 0; i < 60; i++) { const x = -500 + R2(i) * 2000, y = G + 20 + R2(i + 7) * 700; piece(ELL(x, y, 6 + R2(i + 2) * 22, 4 + R2(i + 4) * 10, R2(i) * 3), i % 3 ? '#B48C52' : '#EBD0A0', 0, false); }
  for (let i = 0; i < 26; i++) { const x = -500 + R2(i + 40) * 2000, h = 30 + R2(i + 3) * 60; for (let k = -1; k <= 1; k++) stroke([[x, G + 6], [x + k * 14 + Math.sin(t * 1.5 + i) * 3, G - h * (k ? 0.8 : 1)]], '#9C8A4E', 4); }
}
/** falling crumbs of dirt (or dust) in a box */
function crumbs(t, n, x0, x1, y0, y1, seed = 0, col = '#B48C52', sp = 0.7) {
  for (let i = 0; i < n; i++) { const ph = (t * sp * (0.6 + R2(i + seed) * 0.8) + R2(i + seed + 9)) % 1, x = x0 + R2(i + seed + 3) * (x1 - x0) + Math.sin(t * 2 + i) * 8, y = y0 + ph * (y1 - y0); ctx.save(); ctx.translate(x, y); ctx.rotate(t * 2 + i); piece(POLY([[-9, -6], [8, -9], [10, 7], [-6, 9]].map(([a, b]) => [a * (0.7 + R2(i) * 1.4), b * (0.7 + R2(i + 1) * 1.4)])), i % 3 ? col : '#7A5A38', 0.25, false); ctx.restore(); }
}
function puff(x, y, k, s = 1) { if (k <= 0 || k >= 1) return; ctx.save(); ctx.globalAlpha = (1 - k) * 0.8; for (let i = 0; i < 5; i++) { const a = i * 1.3 + 0.5; piece(CIR(x + Math.cos(a) * 50 * k * s, y - 20 * k * s + Math.sin(a) * 26 * k * s, (30 + 24 * R2(i)) * s * (0.5 + k)), '#EBD3A0', 0, false); } ctx.restore(); }

// ═══════════════ TARANTULA (side view, faces right, origin = ground under the middle) ═══════════════
/** o = { t, walk 0..1, curl 0..1 (paralysed: legs folded, body sunk), dir, gray 0..1, rot, bites: [[x,y,r]] } */
function tarantula(x, y, s, o = {}) {
  const t = o.t || 0, curl = o.curl || 0, walk = o.walk || 0, drop = 110 * curl;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.dir || 1), s); if (o.rot) ctx.rotate(o.rot);
  if (o.gray) ctx.filter = `grayscale(${o.gray}) brightness(${1 - o.gray * 0.12})`;
  const hx = [150, 70, -40, -135], kx = [165, 100, -85, -185], fx = [290, 215, -165, -300];
  const leg = (i, far) => {
    const ph = t * 4.2 + [0, 2.4, 4.6, 1.2][i] + (far ? Math.PI : 0), sw = Math.sin(ph) * walk, lift = Math.max(0, Math.cos(ph)) * walk;
    const off = far ? 26 : 0, hip = [hx[i] + off * 0.4, -215 + drop + (far ? -16 : 0)];
    let kn = [hip[0] + kx[i] * 0.78 + sw * 18, -430 + drop * 0.3 - lift * 55 + (far ? 30 : 0)], ft = [fx[i] + sw * 34 + off, -lift * 70];
    const f2 = [hip[0] + fx[i] * 0.2, -35 + drop * 0.1]; kn = [lerp(kn[0], hip[0] + kx[i] * 0.55, curl), lerp(kn[1], -330 + drop * 0.5, curl)]; ft = [lerp(ft[0], f2[0], curl), lerp(ft[1], f2[1], curl)];
    const sg = fx[i] > 0 ? 1 : -1, an = [lerp(ft[0] - sg * 24, ft[0], curl), ft[1] - lerp(86, 20, curl)];
    const col = far ? '#35241B' : TB, dk = far ? '#1B110C' : TD;
    const seg3 = [[hip, kn, 36], [kn, an, 28], [an, ft, 19]];
    for (const [a, b, w] of seg3) { stroke([a, b], dk, w + 9); }
    for (const [a, b, w] of seg3) { stroke([a, b], col, w); stroke([[a[0], a[1] - w * 0.18], [b[0], b[1] - w * 0.18]], far ? '#6A4A34' : TH, w * 0.22); }
    for (let k = 0; k < 6; k++) { const u = 0.15 + k * 0.14, px = lerp(hip[0], kn[0], u), py = lerp(hip[1], kn[1], u); stroke([[px, py - 12], [px + (R2(k + i) - 0.5) * 22, py - 30]], far ? '#6A4A34' : TH, 3.5); }
    piece(CIR(kn[0], kn[1], 21), far ? '#A8581F' : TK, far ? 0 : 0.25, false); piece(CIR(kn[0] - 5, kn[1] - 6, 8), 'rgba(255,225,170,0.55)', 0, false);
    piece(CIR(ft[0], ft[1] - 2, 12), dk, 0, false);
  };
  ctx.save(); ctx.shadowColor = 'rgba(55,35,15,0.35)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 8; for (const i of [0, 2, 1, 3]) leg(i, true); ctx.restore();
  // spinnerets, abdomen, carapace
  piece(RR(-300, -240 + drop, 70, 40, 18), '#2A1B14', 0.3, false);
  ctx.save(); ctx.translate(-85, -245 + drop); ctx.rotate(-0.08);
  const ab = ELL(0, 0, 200, 150); piece(ab, '#583624', 1.1);
  ctx.save(); ctx.clip(ab); for (let i = 0; i < 260; i++) { const a = R2(i) * TAU, r = Math.sqrt(R2(i + 3)) * 190, px = Math.cos(a) * r, py = Math.sin(a) * r * 0.74; stroke([[px, py], [px + Math.cos(a) * 22 + 6, py + Math.sin(a) * 22 - 8]], i % 3 ? 'rgba(170,110,66,0.55)' : 'rgba(40,24,16,0.5)', 3.4); }
  piece(ELL(-20, -70, 130, 56, -0.1), 'rgba(224,150,98,0.38)', 0, false); piece(ELL(30, 70, 190, 60, 0.08), 'rgba(20,10,6,0.35)', 0, false);
  for (let k = 0; k < 4; k++) stroke([[-120 + k * 55, -108 + k * 6], [-110 + k * 55, 104 - k * 6]], 'rgba(224,150,98,0.28)', 8); ctx.restore(); ctx.restore();
  ctx.save(); ctx.translate(120, -265 + drop); const cp = ELL(0, 0, 135, 92); piece(cp, '#3F2A20', 1);
  ctx.save(); ctx.clip(cp); piece(ELL(-14, -34, 90, 38, -0.12), 'rgba(190,130,90,0.42)', 0, false); for (let i = 0; i < 90; i++) { const a = R2(i + 40) * TAU, r = Math.sqrt(R2(i + 50)) * 130; stroke([[Math.cos(a) * r, Math.sin(a) * r * 0.7], [Math.cos(a) * r + 14, Math.sin(a) * r * 0.7 - 10]], 'rgba(176,120,80,0.5)', 3); } curve(-10, -14, 6, 4, -6, 26, 'rgba(15,8,5,0.6)', 7); ctx.restore(); ctx.restore();
  // chelicerae + fangs + pedipalps + eyes
  const fx0 = 232, fy0 = -262 + drop;
  stroke([[fx0 - 20, fy0 + 10], [fx0 + 22, fy0 + 52]], TD, 52); stroke([[fx0 - 20, fy0 + 10], [fx0 + 22, fy0 + 52]], '#5A3A2A', 38);
  curve(fx0 + 20, fy0 + 70, fx0 + 40, fy0 + 100, fx0 + 24, fy0 + 134, '#E9D7B2', 13); curve(fx0 + 20, fy0 + 70, fx0 + 40, fy0 + 100, fx0 + 24, fy0 + 134, '#8A6A44', 3);
  stroke([[fx0 - 8, fy0 + 40], [fx0 + 52, fy0 + 70], [fx0 + 62, fy0 + 120]], TD, 24); stroke([[fx0 - 8, fy0 + 40], [fx0 + 52, fy0 + 70], [fx0 + 62, fy0 + 120]], TB, 16); piece(CIR(fx0 + 62, fy0 + 124, 17), '#6A4630', 0.2, false);
  for (const [ex, ey, er] of [[196, -318, 11], [214, -308, 9], [182, -300, 7], [204, -292, 6]]) { piece(CIR(ex, ey + drop, er), '#0C0806', 0, false); piece(CIR(ex - er * 0.3, ey + drop - er * 0.3, er * 0.35), '#FFF', 0, false); }
  // far legs were behind; near legs in front
  ctx.save(); ctx.shadowColor = 'rgba(55,35,15,0.35)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 8; for (const i of [3, 1, 2, 0]) leg(i, false); ctx.restore();
  (o.bites || []).forEach(([bx, by, br]) => { ctx.save(); ctx.translate(bx, by + drop); piece(POLY([[-br, 0], [-br * 0.5, -br * 0.8], [0, -br * 0.3], [br * 0.5, -br * 0.8], [br, 0], [0, br * 0.9]]), '#F1DDB8', 0, false); piece(CIR(0, 0, br * 0.45), '#9A4A3A', 0, false); ctx.restore(); });
  ctx.restore();
}
/** world point for a spot on the tarantula (sp: 'belly', 'abdomen', 'front', 'leg') in tarantula-local coords -> screen */
const TP = (x, y, s, dir, lx, ly) => [x + lx * s * dir, y + ly * s];

// ═══════════════ TARANTULA HAWK WASP (side view, faces right, origin = middle of the thorax) ═══════════════
/** o = { t, flap 0..1 (wings up and beating), sting 0..1 (abdomen curls forward and down), dir, rot, footY (ground level below origin; legs reach it, else they dangle), walk, mouthOpen } */
function wasp(x, y, s, o = {}) {
  const t = o.t || 0, flap = o.flap ?? 1, sting = o.sting || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.dir || 1), s); if (o.rot) ctx.rotate(o.rot);
  const legs = (far) => { for (let i = 0; i < 3; i++) { const hxx = -30 + i * 38 + (far ? 10 : 0), hy = 36; let kn, ft;
      if (o.footY != null) { const ph = t * 5 + i * 2.1 + (far ? Math.PI : 0), w = (o.walk || 0), sw = Math.sin(ph) * 22 * w, li = Math.max(0, Math.cos(ph)) * 36 * w; kn = [hxx + (i - 1) * 40 + 20 + sw * 0.5, hy + 70 - li * 0.5]; ft = [hxx + (i - 1) * 78 + sw, o.footY - li]; }
      else { const sw = Math.sin(t * 6 + i) * 8; kn = [hxx - 40 - i * 14, hy + 70]; ft = [hxx - 90 - i * 26 + sw, hy + 150 + sw]; }
      const mid = [(kn[0] + ft[0]) / 2 + 10, (kn[1] + ft[1]) / 2];
      stroke([[hxx, hy], kn, mid, ft], far ? '#07080C' : WL, 16); stroke([[hxx, hy], kn, mid, ft], far ? '#10131B' : '#1F2433', 8);
      piece(CIR(kn[0], kn[1], 9), far ? '#10131B' : '#2A3144', 0, false); stroke([ft, [ft[0] + 18, ft[1] + 6]], WL, 9); } };
  legs(true);
  // wings: two, rust orange, veins, beat fast when flapping, folded flat when not
  const wing = (a0, len, wd, alpha) => { ctx.save(); ctx.translate(-10, -44); const fl = flap > 0 ? Math.sin(t * 46 + a0 * 3) * 0.32 * flap : 0; ctx.rotate(a0 * flap - 0.14 * (1 - flap) * 0 + fl - (1 - flap) * 0.12); ctx.globalAlpha = alpha;
    const wp = new Path2D(); wp.moveTo(0, 0); wp.bezierCurveTo(len * 0.25, -wd * 1.1, len * 0.85, -wd * 0.8, len, -wd * 0.1); wp.bezierCurveTo(len * 0.8, wd * 0.35, len * 0.3, wd * 0.2, 0, 0); wp.closePath(); piece(wp, WW, 0.5);
    ctx.save(); ctx.clip(wp); stroke([[0, 0], [len * 0.7, -wd * 0.38]], 'rgba(90,40,10,0.55)', 4); stroke([[0, 0], [len * 0.55, wd * 0.06]], 'rgba(90,40,10,0.45)', 3); stroke([[len * 0.3, -wd * 0.18], [len * 0.52, -wd * 0.62]], 'rgba(90,40,10,0.4)', 3); piece(ELL(len * 0.92, -wd * 0.1, len * 0.14, wd * 0.34, -0.2), 'rgba(110,50,16,0.5)', 0, false); piece(ELL(len * 0.3, -wd * 0.4, len * 0.3, wd * 0.14, -0.3), 'rgba(255,215,150,0.35)', 0, false); ctx.restore(); ctx.restore(); };
  wing(-1.25, 400, 150, 0.78); wing(-0.95, 360, 130, 0.9);
  // abdomen (long, curls forward under the body with sting)
  ctx.save(); ctx.translate(-48, 8); ctx.rotate(-sting * 1.15 + Math.sin(t * 7) * 0.02);
  const ab = new Path2D(); ab.moveTo(0, -30); ab.bezierCurveTo(-120, -66, -250, -52, -330, -6); ab.bezierCurveTo(-345, 10, -340, 26, -326, 34); ab.bezierCurveTo(-240, 62, -110, 58, 0, 30); ab.closePath(); piece(ab, WB, 1);
  ctx.save(); ctx.clip(ab); piece(ELL(-160, -34, 150, 20, 0.02), 'rgba(110,160,220,0.5)', 0, false); for (let k = 0; k < 5; k++) stroke([[-60 - k * 58, -62], [-56 - k * 58, 62]], 'rgba(6,10,20,0.55)', 6); piece(ELL(-170, 44, 170, 16), 'rgba(0,0,10,0.35)', 0, false); ctx.restore();
  piece(POLY([[-330, 2], [-420, 16], [-330, 22]]), '#CFC9BC', 0.2, false); stroke([[-330, 12], [-410, 16]], '#8A8678', 3); ctx.restore();
  // thorax, head, eye, mandibles, antennae
  piece(ELL(0, 0, 78, 62), WB, 1); piece(ELL(-8, -26, 54, 20, -0.1), 'rgba(110,160,220,0.55)', 0, false);
  piece(CIR(100, -14, 48), WB, 0.8); piece(ELL(112, -26, 24, 32, 0.3), '#0A0D16', 0, false); piece(ELL(104, -36, 8, 12, 0.3), 'rgba(255,255,255,0.75)', 0, false);
  const mo = (o.mouthOpen || 0) * 0.5; stroke([[134, 4], [162, 22 + mo * 30]], '#2A1B14', 12); stroke([[132, 16], [160, 30 - mo * 20]], '#2A1B14', 10);
  for (const [a, b] of [[0, 0], [1, 14]]) { ctx.beginPath(); ctx.moveTo(120, -50 + b * 0.4); ctx.bezierCurveTo(170, -110 + Math.sin(t * 5 + a) * 6, 230, -70, 250 + b, -120); ctx.strokeStyle = '#1E1812'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.stroke(); ctx.strokeStyle = '#E88A32'; ctx.lineWidth = 7; ctx.stroke(); piece(CIR(250 + b, -120, 8), '#E88A32', 0, false); }
  legs(false);
  ctx.restore();
}

// ═══════════════ LARVA, EGG, ORGANS, ECG ═══════════════
/** cream grub, ~260 long at s=1, head on the right. o = { t, chew 0..1 (mandibles working), curl } */
function larva(x, y, s, o = {}) {
  const t = o.t || 0, N = 9; ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.dir || 1), s); if (o.rot) ctx.rotate(o.rot);
  const pts = []; for (let i = 0; i < N; i++) { const u = i / (N - 1); pts.push([-130 + u * 250, -Math.sin(u * Math.PI) * 36 * (1 + (o.curl || 0)) + Math.sin(t * 5 - i * 0.7) * 5 * (o.chew ?? 0.6)]); }
  const rad = (i) => 17 + Math.sin((i / (N - 1)) * Math.PI) * 26 - (i === N - 1 ? 8 : 0);
  for (let i = 0; i < N; i++) { const [px, py] = pts[i]; piece(CIR(px, py, rad(i)), i % 2 ? '#F5EAD0' : '#F0E1BE', i === 0 ? 0.9 : 0.4); }
  for (let i = 1; i < N - 1; i++) { const [px, py] = pts[i]; piece(ELL(px - 6, py - rad(i) * 0.45, rad(i) * 0.45, rad(i) * 0.2, -0.2), 'rgba(255,255,255,0.55)', 0, false); piece(CIR(px + 2, py + rad(i) * 0.1, 3.2), '#C79B62', 0, false); }
  const [hx, hy] = pts[N - 1]; piece(CIR(hx + 14, hy + 2, 22), '#C58E48', 0.5); piece(ELL(hx + 10, hy - 8, 12, 7, -0.4), 'rgba(255,235,190,0.6)', 0, false);
  const m = (Math.sin(t * 14) * 0.5 + 0.5) * (o.chew ?? 0.6); stroke([[hx + 30, hy + 4], [hx + 46, hy + 14 + m * 8]], '#4A2E18', 8); stroke([[hx + 30, hy + 12], [hx + 46, hy + 2 - m * 8]], '#4A2E18', 7);
  piece(CIR(hx + 20, hy - 4, 3.4), '#2A1B14', 0, false);
  ctx.restore();
}
function egg(x, y, s, rot = 0, glow = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); if (glow > 0) { ctx.globalAlpha = glow * 0.55; piece(CIR(0, 0, 70), '#FFF2B0', 0, false); ctx.globalAlpha = 1; } piece(ELL(0, 0, 52, 24), '#F7F1DE', 0.8); piece(ELL(-12, -8, 30, 7, -0.05), 'rgba(255,255,255,0.8)', 0, false); piece(ELL(14, 8, 34, 8), 'rgba(190,170,130,0.35)', 0, false); ctx.restore(); }
/** cross-section of the spider's abdomen. o = { t, beat 0..1 (heart pulsing), glow 0..1 (vital organs lit), alive 0..1 (colour), bite 0..1 (bitten fringe) } */
function abdomenX(x, y, s, o = {}) {
  const t = o.t || 0, beat = o.beat ?? 1, pulse = beat ? 1 + 0.08 * Math.max(0, Math.sin(t * 7.5)) : 1; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const sh = ELL(0, 0, 380, 300); piece(sh, '#6A4230', 1.1);
  ctx.save(); ctx.clip(sh); for (let i = 0; i < 160; i++) { const a = R2(i) * TAU, r = 300 + R2(i + 3) * 80; stroke([[Math.cos(a) * r, Math.sin(a) * r * 0.8], [Math.cos(a) * (r + 40), Math.sin(a) * (r + 40) * 0.8]], 'rgba(176,120,80,0.6)', 4); } ctx.restore();
  const inner = ELL(0, 0, 330, 252); piece(inner, o.alive === 0 ? '#CFC4B6' : '#EBC8B6', 0.3, false);
  ctx.save(); ctx.clip(inner);
  piece(ELL(-20, 70, 230, 100, 0.05), '#D9B48C', 0, false); for (let i = 0; i < 6; i++) stroke([[-200 + i * 70, 40], [-180 + i * 70, 130]], 'rgba(160,110,70,0.5)', 6);   // gut
  for (const sd of [-1, 1]) { piece(ELL(sd * 190, -20, 78, 96, sd * 0.3), '#F1A9B4', 0.3, false); for (let k = 0; k < 6; k++) stroke([[sd * 150, -90 + k * 26], [sd * 232, -80 + k * 26]], 'rgba(255,255,255,0.55)', 4); }   // book lungs
  ctx.save(); ctx.translate(0, -105); ctx.scale(pulse, pulse); const hr = ELL(0, 0, 250, 46); if (o.glow) { ctx.save(); ctx.shadowColor = 'rgba(255,60,50,0.95)'; ctx.shadowBlur = 40 * o.glow; piece(hr, '#D8332E', 0, false); ctx.restore(); } piece(hr, o.alive === 0 ? '#9A7B74' : '#D8332E', 0.5); piece(ELL(-20, -14, 170, 12), 'rgba(255,200,190,0.6)', 0, false); for (let k = -2; k <= 2; k++) stroke([[k * 90, -44], [k * 90 + 30, -90]], '#B02A2A', 9); ctx.restore();
  if (o.glow) { ctx.save(); ctx.globalAlpha = 0.4 * o.glow * (0.7 + 0.3 * Math.sin(t * 6)); ctx.strokeStyle = '#FFE27A'; ctx.lineWidth = 14; ctx.beginPath(); ctx.ellipse(0, -10, 300, 200, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
  ctx.restore();
  if (o.bite) { for (let i = 0; i < 7; i++) { const a = 2.6 + i * 0.28; ctx.save(); ctx.translate(Math.cos(a) * 372, Math.sin(a) * 292); piece(CIR(0, 0, 34 * o.bite), '#FFE9C8', 0, false); piece(CIR(2, 4, 22 * o.bite), '#C98B6A', 0, false); ctx.restore(); } }
  ctx.restore();
}
/** heart-monitor card. state: 'beat' | 'flat'; k = pop scale */
function ecg(x, y, s, t, state = 'beat', k = 1, title = 'HEART') {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k);
  piece(RR(-250, -120, 500, 240, 26), '#FBF6E8', 0.9); ctx.fillStyle = '#3A2A1E'; ctx.font = `700 38px ${SERIF}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(title, -222, -82);
  ctx.save(); ctx.beginPath(); ctx.rect(-226, -56, 452, 150); ctx.clip();
  ctx.strokeStyle = 'rgba(180,150,110,0.35)'; ctx.lineWidth = 2; for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(i * 38, -56); ctx.lineTo(i * 38, 94); ctx.stroke(); }
  ctx.beginPath(); const sx = (t * 160) % 150; for (let xx = -230; xx <= 230; xx += 3) { const ph = (((xx + sx) % 150) + 150) % 150, yy = state === 'flat' ? 0 : ph < 20 ? 0 : ph < 28 ? -(ph - 20) * 3 : ph < 34 ? (ph - 28) * 14 - 24 : ph < 42 ? 60 - (ph - 34) * 8 : ph < 50 ? -(ph - 42) * 1 : 0; ctx.lineTo(xx, 20 - (state === 'flat' ? 0 : yy * 0.9)); }
  ctx.strokeStyle = state === 'flat' ? '#8A8474' : '#C8322B'; ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore(); ctx.restore();
}
/** a hole-in-the-ground cut-away. Returns nothing. o = { seal 0..1 plug } ; coordinates: surface y = SY */
const SY = 430, TUN = [[250, SY + 10], [330, 640], [470, 860], [600, 1010]], CH = [680, 1110, 380, 205];
function section(t, o = {}) {
  desertSky(t, { G: SY });
  // surface strip + soil layers
  piece(RR(-900, SY - 6, W + 1800, 60, 0), SAND, 0.6, false);
  const band = (y, col, seed) => { const p = new Path2D(); p.moveTo(-900, 2400); p.lineTo(-900, y); for (let x = -900; x <= 1980; x += 60) p.lineTo(x, y + Math.sin(x * 0.011 + seed) * 22 + (R2(x + seed) - 0.5) * 14); p.lineTo(1980, 2400); p.closePath(); piece(p, col, 0.4, false); };
  band(SY + 40, SOILS[0], 1); band(760, SOILS[1], 2); band(1100, SOILS[2], 3); band(1500, SOILS[3], 4);
  if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = PAT; ctx.fillRect(-900, SY, W + 1800, 2400); ctx.restore();
  for (let i = 0; i < 70; i++) { const x = -400 + R2(i) * 1900, y = SY + 80 + R2(i + 7) * 1250; piece(ELL(x, y, 8 + R2(i + 2) * 22, 6 + R2(i + 4) * 13, R2(i) * 3), i % 3 ? '#B09068' : '#6A4C30', 0.2, false); }
  for (let i = 0; i < 12; i++) { const x = -300 + R2(i + 60) * 1700, y0 = SY + 30; stroke([[x, y0], [x + (R2(i) - 0.5) * 80, y0 + 90], [x + (R2(i + 2) - 0.5) * 140, y0 + 190 + R2(i + 3) * 120]], 'rgba(222,200,160,0.5)', 4); }
  // tunnel + chamber
  const tp = TUN; stroke(tp, '#3A2416', 168); stroke(tp, '#2B190E', 140);
  ctx.save(); ctx.translate(CH[0], CH[1]); piece(ELL(0, 0, CH[2] + 26, CH[3] + 24), '#3A2416', 0.8, false); piece(ELL(0, 0, CH[2], CH[3]), '#2B190E', 0, false); piece(ELL(-10, -40, CH[2] * 0.85, CH[3] * 0.6), 'rgba(80,50,28,0.35)', 0, false); ctx.restore();
  stroke(tp, '#2B190E', 130);
  if (o.seal > 0) { const k = o.seal, a = tp[0], b = tp[1]; const q = [[a[0], a[1]], [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]]; stroke(q, SOILS[0], 132); for (let i = 0; i < 8; i++) { const u = (i + 0.5) / 8 * k; piece(ELL(lerp(a[0], b[0], u) + (R2(i) - 0.5) * 70, lerp(a[1], b[1], u) + (R2(i + 4) - 0.5) * 20, 18 + R2(i + 2) * 14, 11 + R2(i + 3) * 8, R2(i) * 3), i % 2 ? '#B09068' : '#6A4C30', 0, false); } if (k > 0.8) piece(ELL(a[0] + 4, SY + 4, 90, 20), SAND, 0.4, false); }
  else { piece(ELL(TUN[0][0], SY + 4, 78, 18), '#2B190E', 0, false); }
  for (let i = 0; i < 4; i++) piece(ELL(TUN[0][0] - 100 + i * 66, SY - 6, 40, 18), SAND_D, 0.4, false);
}

// ═══════════════ SCENES SHARED BY SEVERAL SHOTS ═══════════════
const SP = { x: 660, y: 1275, s: 0.95 };                       // the paralysed spider lying in the chamber
const onTunnel = (p) => { const n = TUN.length - 1, f = clamp(p) * n, i = Math.min(n - 1, Math.floor(f)), u = f - i, a = TUN[i], b = TUN[i + 1]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(b[1] - a[1], b[0] - a[0])]; };
/** the cut-away with the spider lying in the chamber. o = { t, egg 0..1, larvae: [[x,y,s,chew]], bites, wasp: {...}, seal } */
function chamber(t, o = {}) {
  section(t, { seal: o.seal ?? 1 });
  tarantula(SP.x, SP.y, SP.s, { t, curl: 1, gray: o.gray ?? 0.3, bites: o.bites });
  if (o.egg > 0) egg(530, 1062, 0.9 * o.egg, -0.5, 0.6);
  (o.larvae || []).forEach(([x, y, s, ch, rot]) => larva(x, y, s, { t, chew: ch, rot }));
  if (o.wasp) wasp(o.wasp.x, o.wasp.y, o.wasp.s, { t, ...o.wasp });
}
/** wasp behind a tarantula, tail curled under its belly (frame 0 and the sting shot) */
function stingScene(t, o) {
  desertSky(t, { G: 1250 }); ground(1250, t);
  const sx = o.sx ?? 500, sy = o.sy ?? 1330, ss = o.ss ?? 1.8;
  wasp(sx - 60, sy - 430 * ss * 0.5, 1.15 * ss / 1.8, { t, flap: o.flap ?? 1, sting: o.sting ?? 1.7, dir: 1 });
  tarantula(sx, sy, ss, { t, walk: o.walk ?? 0.8, curl: o.curl || 0, gray: o.gray || 0 });
}
function paperBG(col = '#D5B684', a = 0.5) { ctx.fillStyle = col; ctx.fillRect(-900, -900, W + 1800, H + 1800); if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = PAT; ctx.fillRect(-900, -900, W + 1800, H + 1800); ctx.restore(); const g = ctx.createRadialGradient(540, 900, 400, 540, 900, 1300); g.addColorStop(0, 'rgba(60,35,15,0)'); g.addColorStop(1, 'rgba(60,35,15,0.35)'); ctx.fillStyle = g; ctx.fillRect(-900, -900, W + 1800, H + 1800); }
function disc(x, y, r, txt, fill = '#C8322B', size = 70) { piece(CIR(x, y, r), fill, 0.8); ctx.fillStyle = '#FBF6E8'; ctx.font = `700 ${size}px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, x, y + 4); }
function heartIcon(x, y, s, beat, col = '#D8332E') { ctx.save(); ctx.translate(x, y); const k = s * (1 + (beat ? 0.12 * Math.max(0, Math.sin(beat)) : 0)); ctx.scale(k, k); const p = new Path2D(); p.moveTo(0, 60); p.bezierCurveTo(-120, -20, -70, -90, 0, -35); p.bezierCurveTo(70, -90, 120, -20, 0, 60); p.closePath(); piece(p, col, 0.8); piece(ELL(-34, -34, 22, 12, -0.5), 'rgba(255,230,220,0.6)', 0, false); ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cutT = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const R = (st) => (w, i) => Wd(w, i) - st;          // word time relative to a shot that starts at st

  // 1 · frame 0: huge tarantula, wasp stinger pulling out from under it, dirt falling
  { const st = 0, en = Wd('three', 0) - 0.1;
    add({ id: 'S01', at: st, cam: [540, 900], zoom: 0.07, note: 'huge paper tarantula mid-step, wasp behind it with the stinger pulling out from between its legs, dirt falling; STILL ALIVE?', draw(lt, d, t) {
      stingScene(t, { sting: lerp(1.95, 1.2, eio(clamp(lt / 2))), flap: 1, walk: 0.9 });
      crumbs(t, 22, 80, 1000, 150, 1250, 3, '#B48C52', 0.9);
      label('STILL ALIVE?', 540, 215, tag(lt, 0.04), -0.03, 92, '#FBF6E8', '#C8322B');
    } });
    cue(0.05, 'thud', { gain: 0.5 }); cue(0.9, 'tock', { gain: 0.4 }); void en; }

  // 2 · three weeks, still alive: the larva on the lying spider, a heartbeat card
  { const st = Wd('three', 0) - 0.1, a = R(st)('three', 0), al = R(st)('alive', 0);
    add({ id: 'S02', at: st, cam: [540, 900], zoom: 0.06, note: 'cut-away chamber close: a larva chews on the lying spider, heart card pulses; ABOUT 3 WEEKS, ALIVE', draw(lt, d, t) {
      ctx.save(); view(640, 1130, 1.5); chamber(t, { larvae: [[560, 985, 0.62, 0.9, 0.0]], bites: [[-50, -170, 24]] }); ctx.restore();
      label('ABOUT 3 WEEKS', 540, 250, tag(lt, a), -0.03, 70);
      ecg(540, 520, 0.85, t, 'beat', tag(lt, al - 0.2)); label('ALIVE', 800, 640, tag(lt, al), 0.04, 66, '#FBF6E8', '#3F7A2E');
    } });
    cue(st, 'whoosh', { gain: 0.45 }); cue(st + a, 'pop', { gain: 0.5 }); cue(st + al - 0.2, 'heartbeat', { gain: 0.5 }); }

  // 3 · a tarantula hawk is a wasp
  { const st = cutT(1), hk = R(st)('hawk', 1), wa = R(st)('wasp', 1), en = Wd('stings', 1) - 0.5;
    add({ id: 'S03', at: st, cam: [540, 900], zoom: 0.05, note: 'desert, a big wasp flies across the sky, wings beating; TARANTULA HAWK, A WASP; a small tarantula walks below', draw(lt, d, t) {
      desertSky(t, { G: 1250 }); ground(1250, t);
      tarantula(250, 1370, 0.85, { t, walk: 1 });
      const k = eio(clamp(lt / 2.0)); wasp(lerp(-250, 560, k), 760 + Math.sin(t * 3) * 26 + (1 - k) * 80, 1.25, { t, flap: 1, sting: 0.15, rot: -0.1 });
      crumbs(t, 8, 100, 1000, 300, 1300, 7, '#EBD3A0', 0.3);
      label('TARANTULA HAWK', 540, 250, tag(lt, hk - 0.4), -0.03, 74); label('A WASP', 800, 1380, tag(lt, wa), 0.04, 66, '#FBF6E8', '#C8322B');
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + hk - 0.4, 'pop', { gain: 0.5 }); cue(st + wa, 'pop', { gain: 0.5 }); void en; }

  // 4 · she stings the tarantula between the legs
  { const st = Wd('stings', 1) - 0.5, sn = R(st)('stings', 1), bt = R(st)('between', 1), en = L(2) - 0.08;
    add({ id: 'S04', at: st, cam: [540, 900], zoom: 0.06, note: 'wasp lands behind the walking tarantula and curls her tail under its belly; red burst at the sting; BETWEEN THE LEGS with an arrow', draw(lt, d, t) {
      const k = eio(seg(lt, sn - 0.5, sn + 0.2));
      stingScene(t, { sting: lerp(0.4, 1.8, k), flap: lerp(1, 0.4, k), walk: lerp(0.9, 0.2, seg(lt, sn, sn + 0.8)), ss: 1.6, sx: 480, sy: 1340 });
      if (lt > sn - 0.05) burst(470, 1110, 1.1 * eob(seg(lt, sn - 0.05, sn + 0.35)) * (1 - seg(lt, sn + 0.9, sn + 1.4) * 0.6), '#E8443A', lt * 2);
      label('STINGS IT', 540, 235, tag(lt, sn), -0.03, 80, '#FBF6E8', '#C8322B');
      if (lt > bt - 0.1) { label('BETWEEN THE LEGS', 330, 1560 - 120, tag(lt, bt), 0.03, 52); const q = tag(lt, bt); if (q > 0) arrow(330, 1440, 450, 1190, '#FBF6E8', 12); }
    } });
    cue(st, 'whoosh', { gain: 0.45 }); cue(st + sn, 'thud', { gain: 0.55 }); cue(st + sn + 0.1, 'zip', { gain: 0.4 }); cue(st + bt, 'pop', { gain: 0.5 }); void en; }

  // 5 · the venom paralyses it but doesn't kill it
  { const st = cutT(2), pa = R(st)('paralyses', 2), kl = R(st)('kill', 2), en = Wd('because', 2) - 0.15;
    add({ id: 'S05', at: st, cam: [540, 900], zoom: 0.06, note: 'the spider sags and curls up grey as the venom works; PARALYSED; then a heart card keeps beating: NOT DEAD', draw(lt, d, t) {
      const c = eio(seg(lt, pa - 0.1, pa + 1.3));
      desertSky(t, { G: 1250 }); ground(1250, t);
      const wy = lerp(560, -300, eio(seg(lt, 0.2, 1.8))); wasp(lerp(420, 1100, eio(seg(lt, 0.2, 1.8))), wy, 1.0, { t, flap: 1, sting: 0.3, rot: -0.15 });
      tarantula(500, 1340, 1.6, { t, walk: lerp(0.5, 0, c), curl: c, gray: c * 0.45 });
      if (lt < pa + 1) crumbs(t, 6, 380, 560, 1000, 1300, 5, '#E4782C', 0.6);
      label('PARALYSED', 540, 235, tag(lt, pa), -0.03, 84, '#FBF6E8', '#C8322B');
      label('NOT DEAD', 540, 400, tag(lt, kl), 0.03, 70, '#FBF6E8', '#3F7A2E');
      ecg(540, 620, 0.8, t, 'beat', tag(lt, kl + 0.1));
    } });
    cue(st, 'slide', { dur: 0.8, gain: 0.35 }); cue(st + pa, 'plop', { gain: 0.55 }); cue(st + kl, 'pop', { gain: 0.5 }); cue(st + kl + 0.5, 'heartbeat', { gain: 0.45 }); void en; }

  // 6 · the larva needs it alive to feed on
  { const st = Wd('because', 2) - 0.15, la = R(st)('larva', 2), al = R(st)('alive', 2), fd = R(st)('feed', 2), en = L(3) - 0.08;
    add({ id: 'S06', at: st, cam: [540, 900], zoom: 0.05, note: 'a hungry larva on top, an arrow down to the paralysed spider with a heart card: NEEDS IT ALIVE, TO FEED ON', draw(lt, d, t) {
      paperBG(); const k = eob(seg(lt, 0.0, 0.45));
      larva(520, 590, 1.35 * k, { t, chew: 1 });
      if (lt > la) arrow(540, 740, 540, 900, '#FBF6E8', 18);
      tarantula(520, 1350, 1.0, { t, curl: 1, gray: 0.35 });
      ecg(790, 1050, 0.62, t, 'beat', tag(lt, al - 0.1));
      label('THE LARVA', 300, 300, tag(lt, la - 0.2), -0.03, 64); label('NEEDS IT ALIVE', 540, 1480, tag(lt, al), 0.02, 62, '#FBF6E8', '#3F7A2E'); label('TO FEED ON', 800, 330, tag(lt, fd), 0.04, 54);
    } });
    cue(st, 'whoosh', { gain: 0.45 }); cue(st + la, 'pop', { gain: 0.5 }); cue(st + al, 'heartbeat', { gain: 0.5 }); cue(st + fd, 'tock', { gain: 0.4 }); void en; }

  // 7 · she drags it across the sand to the burrow
  { const st = cutT(3), dr = R(st)('drags', 3), en = Wd('burrow', 3) - 0.25;
    add({ id: 'S07', at: st, cam: [540, 900], zoom: 0.05, note: 'desert: the wasp walks backwards pulling the grey curled spider by a leg across the sand toward a dark hole; dust puffs; DRAGS IT', draw(lt, d, t) {
      const G = 1250; desertSky(t, { G }); ground(G, t);
      piece(ELL(1010, G + 24, 120, 30), '#2B190E', 0.4, false); piece(ELL(1010, G + 30, 100, 20), '#120A05', 0, false);
      const u = lt / Math.max(d, 0.1), wx = lerp(430, 760, u), ws = 0.95, wy = G - 150 * ws;
      const spx = wx - 600 * ws, sps = 1.0;
      tarantula(spx, G + 90, sps, { t, curl: 1, gray: 0.4 });
      wasp(wx, wy, ws, { t, dir: -1, flap: 0, sting: 0.1, footY: 160 + 60, walk: 1, mouthOpen: 0.2 });
      const mx = wx - 150 * ws, my = wy + 22 * ws, hx = spx + 160 * sps, hy = G + 90 - 215 * sps + 110 * sps; const mid = [(mx + hx) / 2, Math.min(my, hy) - 40];
      stroke([[hx, hy], mid, [mx, my]], TD, 30); stroke([[hx, hy], mid, [mx, my]], TB, 20); piece(CIR(mid[0], mid[1], 15), TK, 0, false);
      for (let i = 0; i < 4; i++) puff(wx + 20 - i * 30, G + 6, ((t * 1.8 + i * 0.25) % 1), 0.8);
      label('DRAGS IT', 540, 250, tag(lt, dr), -0.03, 84);
    } });
    cue(st, 'slide', { dur: 1.0, gain: 0.35 }); cue(st + dr, 'pop', { gain: 0.5 }); cue(st + dr + 0.9, 'tock', { gain: 0.35 }); void en; }

  // 8 · down into the burrow she prepared
  { const st = Wd('burrow', 3) - 0.25, bu = R(st)('burrow', 3), pr = R(st)('prepared', 3), en = Wd('lays', 3) - 0.3;
    add({ id: 'S08', at: st, cam: [540, 900], zoom: 0.03, note: 'cut-away: the wasp backs down the tunnel pulling the spider; A BURROW SHE PREPARED', draw(lt, d, t) {
      const p = lerp(0.12, 0.8, eio(lt / Math.max(d, 0.1)));
      ctx.save(); view(lerp(420, 560, p), lerp(600, 900, p), lerp(1.0, 1.35, p)); section(t, { seal: 0 });
      const [wx, wy, a] = onTunnel(p), [sx, sy, sa] = onTunnel(p - 0.3);
      tarantula(sx, sy + 40, 0.5, { t, curl: 1, gray: 0.4, rot: sa, dir: 1 });
      wasp(wx, wy, 0.6, { t, dir: -1, flap: 0, sting: 0.1, rot: -a, footY: 150, walk: 0.5 });
      ctx.restore();
      label('HER BURROW', 540, 260, tag(lt, bu), -0.03, 74); label('SHE PREPARED IT', 540, 400, tag(lt, pr), 0.03, 60);
    } });
    cue(st, 'whoosh', { gain: 0.45 }); cue(st + bu, 'pop', { gain: 0.5 }); cue(st + pr, 'tock', { gain: 0.4 }); void en; }

  // 9 · she lays a single egg on it
  { const st = Wd('lays', 3) - 0.3, ly = R(st)('lays', 3), sg = R(st)('single', 3), eg = R(st)('egg', 3), en = L(4) - 0.08;
    add({ id: 'S09', at: st, cam: [540, 900], zoom: 0.06, note: 'chamber close: the wasp curls her tail to the spider abdomen and a glowing egg appears; ONE EGG', draw(lt, d, t) {
      ctx.save(); view(640, 1080, 1.55);
      chamber(t, { egg: eob(seg(lt, eg - 0.1, eg + 0.3)), wasp: { x: 710, y: 900, s: 0.55, dir: 1, flap: 0, sting: 0.78, footY: 65, walk: 0 } });
      ctx.restore();
      label('LAYS AN EGG', 540, 250, tag(lt, ly), -0.03, 74); label('JUST ONE', 800, 1480, tag(lt, sg), 0.04, 66, '#FBF6E8', '#C8322B');
    } });
    cue(st, 'slide', { dur: 0.7, gain: 0.35 }); cue(st + ly, 'pop', { gain: 0.5 }); cue(st + eg, 'sparkle', { dur: 0.8, gain: 0.4 }); void en; }

  // 10 · she seals the burrow and flies off, the spider is left paralysed
  { const st = cutT(4), se = R(st)('seals', 4), fl = R(st)('flies', 4), pa = R(st)('paralysed', 4), en = L(5) - 0.08;
    add({ id: 'S10', at: st, cam: [540, 900], zoom: 0.02, note: 'cut-away wide: the wasp climbs out, pushes soil into the hole (SEALED), flies off over the desert; camera sinks to the spider and egg in the dark chamber; LEFT PARALYSED', draw(lt, d, t) {
      const z = lerp(1.0, 1.65, eio(seg(lt, fl + 0.8, d))), cy = lerp(700, 1130, eio(seg(lt, fl + 0.8, d)));
      ctx.save(); view(lerp(540, 640, eio(seg(lt, fl + 0.8, d))), cy, z);
      const sealK = eio(seg(lt, se, se + 1.1));
      chamber(t, { egg: 1, seal: sealK });
      const out = lt < fl;
      if (lt < se - 0.3) { const [wx, wy, a] = onTunnel(lerp(0.4, 0.0, eio(seg(lt, 0, se - 0.3)))); wasp(wx, wy - 4, 0.6, { t, dir: -1, flap: 0, sting: 0.1, rot: -a, footY: 150, walk: 1 }); }
      else if (out) { const bob = Math.sin(t * 9) * 6; wasp(lerp(420, 380, sealK), SY - 100 + bob, 0.7, { t, dir: -1, flap: 0, sting: 0.05, footY: 160, walk: 0.3 }); }
      else { const u = eio(seg(lt, fl, fl + 1.2)); wasp(lerp(380, 1500, u), lerp(SY - 100, -250, u), 0.7, { t, dir: 1, flap: 1, sting: 0.1, rot: -0.35 * u }); }
      ctx.restore();
      label('SEALS IT', 540, 220, tag(lt, se) * (lt < fl - 0.2 ? 1 : 0), -0.03, 80, '#FBF6E8', '#C8322B'); label('FLIES OFF', 700, 330, tag(lt, fl) * (lt < pa - 0.5 ? 1 : 0), 0.04, 70);
      label('LEFT PARALYSED', 540, 300, tag(lt, pa - 0.2), -0.03, 74, '#FBF6E8', '#C8322B');
    } });
    cue(st + 0.1, 'slide', { dur: 0.8, gain: 0.3 }); cue(st + se, 'thud', { gain: 0.5 }); cue(st + se + 0.5, 'tock', { gain: 0.35 }); cue(st + fl, 'whoosh', { gain: 0.5 }); cue(st + pa - 0.2, 'plop', { gain: 0.5 }); cue(st + pa + 1.0, 'heartbeat', { gain: 0.4 }); void en; }

  // 11 · the egg hatches
  { const st = cutT(5), hc = R(st)('hatches', 5), en = Wd('chews', 5) - 0.3;
    add({ id: 'S11', at: st, cam: [540, 900], zoom: 0.07, note: 'extreme close on the egg stuck to the spider: it wobbles, cracks in two and a tiny larva wriggles out; THE EGG HATCHES', draw(lt, d, t) {
      ctx.save(); view(520, 1050, 2.4);
      section(t, { seal: 1 }); tarantula(SP.x, SP.y, SP.s, { t, curl: 1, gray: 0.3 });
      const k = seg(lt, hc, hc + 0.5), wob = lt < hc ? Math.sin(t * 22) * 0.06 * seg(lt, 0, hc) : 0;
      if (k <= 0) egg(530, 1062, 0.9, -0.5 + wob, 0.5);
      else { for (const sd of [-1, 1]) { ctx.save(); ctx.translate(530 + sd * 40 * k, 1062 + 8 * k); ctx.rotate(-0.5 + sd * 0.5 * k); ctx.scale(0.9, 0.9); ctx.beginPath(); ctx.rect(sd < 0 ? -80 : 0, -50, 80, 100); ctx.clip(); egg(sd * -26 * 0, 0, 1, 0, 0); ctx.restore(); }
        larva(530, 1062 - 14 * k, 0.22 + 0.2 * eo(k), { t, chew: 0.4, rot: -0.3 }); }
      ctx.restore();
      label('THE EGG HATCHES', 540, 250, tag(lt, hc - 0.1), -0.03, 70);
    } });
    cue(st, 'zip', { gain: 0.4 }); cue(st + hc, 'pop', { gain: 0.6 }); cue(st + hc + 0.2, 'plop', { gain: 0.45 }); void en; }

  // 12 · the larva chews on the spider's body to grow
  { const st = Wd('chews', 5) - 0.3, ch = R(st)('chews', 5), gr = R(st)('grow', 5), en = Wd('avoids', 5) - 0.3;
    add({ id: 'S12', at: st, cam: [540, 900], zoom: 0.05, note: 'chamber close: the larva chews the spider body, crumbs fly, bite marks appear and the larva swells; CHEWS ITS BODY, TO GROW', draw(lt, d, t) {
      const gk = eio(seg(lt, 0, d)), n = Math.floor(lerp(1, 4, gk));
      ctx.save(); view(600, 1100, 1.7);
      chamber(t, { larvae: [[580, 985, lerp(0.45, 0.9, gk), 1, 0.0]], bites: [[-30, -178, 22], [-110, -150, 20], [20, -190, 18], [-170, -110, 22]].slice(0, n) });
      ctx.restore();
      label('CHEWS ITS BODY', 540, 250, tag(lt, ch), -0.03, 70); label('TO GROW', 540, 1450, tag(lt, gr), 0.03, 70, '#FBF6E8', '#C8322B');
    } });
    cue(st, 'slide', { dur: 0.8, gain: 0.3 }); cue(st + ch, 'tock', { gain: 0.45 }); cue(st + ch + 0.7, 'tock', { gain: 0.4 }); cue(st + gr, 'pop', { gain: 0.5 }); void en; }

  // 13 · but it avoids the vital organs until almost fully grown
  { const st = Wd('avoids', 5) - 0.3, av = R(st)('avoids', 5), vi = R(st)('vital', 5), fu = R(st)('fully', 5), en = Wd('which', 5) - 0.2;
    add({ id: 'S13', at: st, cam: [540, 900], zoom: 0.04, note: 'cross-section of the spider abdomen: heart, lungs, gut; the larva nibbles around the edge and curls past the glowing vital organs; AVOIDS, VITAL ORGANS, ALMOST FULLY GROWN', draw(lt, d, t) {
      paperBG('#5E4630', 0.5);
      const g = eio(seg(lt, vi - 0.3, vi + 0.5));
      abdomenX(560, 900, 1.0, { t, glow: g, bite: eio(seg(lt, 0, d)) });
      const gk = eio(seg(lt, 0, d)); larva(190, 1190 - gk * 40, lerp(0.7, 1.15, gk), { t, chew: 1, rot: -0.5 });
      if (lt > av) { const k = eio(seg(lt, av, av + 0.7)); ctx.save(); ctx.setLineDash([24, 18]); ctx.strokeStyle = '#FBF6E8'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(250, 1000); ctx.quadraticCurveTo(300, 1380, 640, 1360); ctx.quadraticCurveTo(960, 1330, 1000, 1160); ctx.stroke(); ctx.restore(); void k; }
      label('AVOIDS', 300, 300, tag(lt, av), -0.04, 84, '#FBF6E8', '#C8322B'); label('THE VITAL ORGANS', 640, 410, tag(lt, vi), 0.03, 62); label('UNTIL ALMOST FULLY GROWN', 540, 1480, tag(lt, fu - 0.2), -0.02, 46);
    } });
    cue(st, 'zip', { gain: 0.4 }); cue(st + av, 'plop', { gain: 0.5 }); cue(st + vi, 'sparkle', { dur: 0.8, gain: 0.4 }); cue(st + vi + 0.3, 'heartbeat', { gain: 0.5 }); cue(st + fu, 'pop', { gain: 0.5 }); void en; }

  // 14 · which keeps the spider alive and fresh
  { const st = Wd('which', 5) - 0.2, ke = R(st)('keeps', 5), al = R(st)('alive', 5), fr = R(st)('fresh', 5), en = L(6) - 0.08;
    add({ id: 'S14', at: st, cam: [540, 900], zoom: 0.05, note: 'chamber: big larva on the spider, heart card beating; KEEPS IT ALIVE, ALIVE AND FRESH', draw(lt, d, t) {
      ctx.save(); view(620, 1120, 1.45); chamber(t, { larvae: [[570, 975, 0.95, 1, 0]], bites: [[-30, -178, 22], [-110, -150, 20], [20, -190, 18], [-170, -110, 22]] }); ctx.restore();
      ecg(540, 450, 0.9, t, 'beat', tag(lt, ke));
      label('KEEPS IT ALIVE', 540, 250, tag(lt, ke), -0.03, 70); label('ALIVE AND FRESH', 540, 1480, tag(lt, al), 0.03, 66, '#FBF6E8', '#3F7A2E');
    } });
    cue(st, 'whoosh', { gain: 0.45 }); cue(st + ke, 'heartbeat', { gain: 0.5 }); cue(st + al, 'pop', { gain: 0.5 }); void en; }

  // 15a · five growth stages over about three weeks
  { const st = cutT(6), fv = R(st)('five', 6), th = R(st)('three', 6), en = Wd('eating', 6) - 0.3;
    add({ id: 'S15', at: st, cam: [540, 900], zoom: 0.04, note: 'a staircase of five larvae, each bigger, with number discs 1 to 5; then a three week bar; FIVE GROWTH STAGES, ABOUT 3 WEEKS', draw(lt, d, t) {
      paperBG('#D9BC88', 0.5);
      const sc = [0.42, 0.62, 0.85, 1.1, 1.4];
      for (let i = 0; i < 5; i++) { const a = fv - 0.1 + i * 0.36, k = eob(seg(lt, a, a + 0.3)); if (k <= 0) continue; const y = 470 + i * 215;
        ctx.save(); ctx.translate(540, y); ctx.scale(k, k); ctx.translate(-540, -y); piece(RR(130, y - 92, 820, 184, 20), '#F1E4C6', 0.7); disc(215, y, 60, String(i + 1), i === 4 ? '#C8322B' : '#8A6A3A', 66); larva(640 + (i - 2) * 12, y + 20, sc[i] * 0.95, { t, chew: 0.5 }); ctx.restore(); }
      label('FIVE GROWTH STAGES', 540, 250, tag(lt, fv), -0.03, 66);
      if (lt > th - 0.1) { const k = tag(lt, th - 0.1); ctx.save(); ctx.translate(540, 1500); ctx.scale(k, k); piece(RR(-390, -42, 780, 84, 18), '#FBF6E8', 0.7); piece(RR(-370, -22, 740 * eio(seg(lt, th, d)), 44, 12), '#C8322B', 0, false); ctx.restore(); label('ABOUT 3 WEEKS', 540, 1420, k, 0.0, 50); }
    } });
    cue(st, 'whoosh', { gain: 0.45 }); for (let i = 0; i < 5; i += 2) cue(st + fv - 0.1 + i * 0.36, 'pop', { gain: 0.45 }); cue(st + th - 0.1, 'tock', { gain: 0.45 }); void en; }

  // 15b · eating its host bit by bit
  { const st = Wd('eating', 6) - 0.3, ea = R(st)('eating', 6), bi = R(st)('bit', 6), en = L(7) - 0.08;
    add({ id: 'S15b', at: st, cam: [540, 900], zoom: 0.05, note: 'chamber close: the big larva takes bite after bite; EATING ITS HOST, BIT BY BIT', draw(lt, d, t) {
      const n = (lt > bi ? 1 : 0) + (lt > bi + 0.35 ? 1 : 0) + (lt > bi + 0.7 ? 1 : 0);
      ctx.save(); view(600, 1100, 1.55); chamber(t, { larvae: [[570, 975, 1.0, 1, 0]], bites: [[-30, -178, 22], [-110, -150, 20], [20, -190, 18], [-170, -110, 22], [-60, -110, 24], [-140, -190, 20], [60, -140, 20]].slice(0, 4 + n) }); ctx.restore();
      label('EATING ITS HOST', 540, 250, tag(lt, ea), -0.03, 66); label('BIT BY BIT', 540, 1450, tag(lt, bi), 0.03, 80, '#FBF6E8', '#C8322B');
    } });
    cue(st, 'slide', { dur: 0.7, gain: 0.3 }); cue(st + bi, 'tock', { gain: 0.45 }); cue(st + bi + 0.4, 'tock', { gain: 0.4 }); void en; }

  // 16a · the spider only dies once the larva reaches the vital organs
  { const st = cutT(7), di = R(st)('dies', 7), rc = R(st)('reaches', 7), vi = R(st)('vital', 7), en = Wd('which', 7) - 0.2;
    add({ id: 'S16', at: st, cam: [540, 900], zoom: 0.04, note: 'abdomen cross-section: the larva creeps across to the heart; the heart card goes flat when it reaches it; ONLY THEN, VITAL ORGANS', draw(lt, d, t) {
      paperBG('#5E4630', 0.5); const k = eio(seg(lt, di, rc + 0.3)), dead = lt > rc + 0.3;
      abdomenX(560, 880, 1.0, { t, glow: 0.9, beat: dead ? 0 : 1, alive: dead ? 0 : 1, bite: 1 });
      larva(lerp(190, 440, k), lerp(1160, 640, k), 1.1, { t, chew: 1, rot: lerp(-0.5, -0.2, k) });
      ecg(540, 1400, 0.82, t, dead ? 'flat' : 'beat', tag(lt, 0.2), dead ? 'FLAT' : 'HEART');
      label('ONLY THEN DIES', 540, 250, tag(lt, di), -0.03, 70, '#FBF6E8', '#C8322B'); label('THE VITAL ORGANS', 640, 1130, tag(lt, vi), 0.03, 58);
    } });
    cue(st, 'whoosh', { gain: 0.45 }); cue(st + di, 'pop', { gain: 0.5 }); cue(st + rc, 'thud', { gain: 0.55 }); cue(st + vi, 'tock', { gain: 0.4 }); void en; }

  // 16b · which it leaves until last
  { const st = Wd('which', 7) - 0.2, ls = R(st)('last', 7), le = R(st)('leaves', 7), en = L(8) - 0.08;
    add({ id: 'S16b', at: st, cam: [540, 900], zoom: 0.04, note: 'a bar with five stage ticks: the larva travels along it to the heart at the far end; LAST', draw(lt, d, t) {
      paperBG('#D9BC88', 0.5);
      piece(RR(70, 800, 940, 110, 40), '#FBF6E8', 0.8); for (let i = 0; i < 5; i++) { piece(RR(120 + i * 150, 800, 8, 110, 4), '#8A6A3A', 0, false); ctx.fillStyle = '#3A2A1E'; ctx.font = `700 36px ${SERIF}`; ctx.textAlign = 'center'; ctx.fillText(String(i + 1), 160 + i * 150, 960); }
      const u = eio(seg(lt, 0, ls)); larva(lerp(190, 800, u), 770, 0.7, { t, chew: 0.6 });
      heartIcon(930, 600, 1.1, lt < ls ? t * 7.5 : 0, lt < ls ? '#D8332E' : '#9A7B74');
      label('THE VITAL ORGANS', 540, 300, tag(lt, 0.1), -0.03, 70); label('LAST', 540, 1250, tag(lt, ls - 0.1), 0.03, 130, '#FBF6E8', '#C8322B');
    } });
    cue(st, 'slide', { dur: 0.8, gain: 0.3 }); cue(st + le, 'tock', { gain: 0.4 }); cue(st + ls - 0.1, 'slam', { gain: 0.5 }); void en; }

  // 17 · so would you have guessed
  { const st = cutT(8), gu = R(st)('guessed', 8), al = R(st)('alive', 8), ea = R(st)('eaten', 8);
    add({ id: 'S17', at: st, cam: [540, 900], zoom: 0.07, note: 'back to the huge tarantula walking, calm now; WOULD YOU GUESS?, STILL ALIVE?', draw(lt, d, t) {
      desertSky(t, { G: 1250 }); ground(1250, t); tarantula(500, 1330, 1.8, { t, walk: 0.8 }); crumbs(t, 10, 80, 1000, 150, 1250, 9, '#EBD3A0', 0.4);
      label('WOULD YOU HAVE GUESSED?', 540, 215, tag(lt, gu - 0.2), -0.03, 62); label('STILL ALIVE?', 540, 330, tag(lt, al), 0.03, 92, '#FBF6E8', '#C8322B');
    } });
    cue(st, 'whoosh', { gain: 0.45 }); cue(st + gu - 0.2, 'pop', { gain: 0.5 }); cue(st + al, 'heartbeat', { gain: 0.5 }); cue(st + ea + 0.4, 'boing', { gain: 0.35 }); }

  return { shots: S, cues: CUES };
}
