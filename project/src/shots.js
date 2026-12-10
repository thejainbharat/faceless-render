// BEHIND LINCOLN: paper cut-out Short about the Hall of Records at Mount Rushmore.
// Everything is a cut paper piece (paper texture, light edge, soft drop shadow); rock gets a granite grain on top.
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
const view = (cx, cy, z) => { ctx.translate(540, 820); ctx.scale(z, z); ctx.translate(-cx, -cy); };

// ── palette ────────────────────────────────────────────────────────────────
const G = { hi: '#D8D1C2', lt: '#C2BAAA', md: '#A59D8E', dk: '#82796B', dd: '#5E564B', night: '#2B2A33' };
const WOOD = '#9A5B2E', WOOD_D = '#7A431F', WOOD_L = '#B9783F', TI = '#9FB1BD', TI_D = '#7C8E9B', TI_L = '#C9D6DF', GOLD = '#C8952F', RED = '#C8322B';

/** granite grain over a path (call after piece): cracks + strata, seeded */
function grain(p, seed = 0, n = 26, col = 'rgba(60,52,42,0.28)') {
  ctx.save(); ctx.clip(p); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const x = (R2(i + seed) * 1.4 - 0.2) * W, y = (R2(i + seed + 40) * 1.2 - 0.1) * H, l = 40 + R2(i + seed + 9) * 120; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + l * 0.6, y + (R2(i + seed + 3) - 0.4) * 50); ctx.lineTo(x + l, y + (R2(i + seed + 7) - 0.5) * 70); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,255,245,0.18)'; for (let i = 0; i < n / 2; i++) { const x = R2(i + seed + 70) * W, y = R2(i + seed + 90) * H; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 70 + R2(i) * 60, y + 8); ctx.stroke(); }
  ctx.restore();
}
function stone(p, fill = G.md, seed = 0, sh = 1) { piece(p, fill, sh); grain(p, seed); }
function motes(t, n = 24, col = 'rgba(255,240,200,0.55)', x0 = 0, x1 = W, y0 = 0, y1 = H, sp = 30) {
  ctx.save(); ctx.fillStyle = col;
  for (let i = 0; i < n; i++) { const x = x0 + ((R2(i) * (x1 - x0) + Math.sin(t * 0.7 + i) * 24 + t * sp * (0.4 + R2(i + 3))) % (x1 - x0)), y = y0 + ((R2(i + 9) * (y1 - y0) - t * sp * 0.5 * (0.3 + R2(i + 5))) % (y1 - y0) + (y1 - y0)) % (y1 - y0), r = 2 + R2(i + 2) * 5; ctx.globalAlpha = 0.35 + 0.4 * R2(i + 6); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
  ctx.restore(); ctx.globalAlpha = 1;
}
function sky(t, top = '#8FBBD0', bot = '#F0DDB0') {
  const g = ctx.createLinearGradient(0, -200, 0, 1500); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, H + 800);
  for (let i = 0; i < 4; i++) { const x = ((i * 380 + t * 18) % 1700) - 300, y = 180 + (i % 2) * 230 + i * 40; const p = new Path2D(); for (const [dx, dy, r] of [[-70, 0, 54], [0, -30, 72], [72, 0, 52]]) { p.moveTo(x + dx + r, y + dy); p.arc(x + dx, y + dy, r, 0, TAU); } piece(p, 'rgba(255,252,242,0.92)', 0.5); }
}
function pine(x, y, s, col = '#3F5B3C', col2 = '#2F4A33') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); piece(RR(-9, -10, 18, 46, 4), '#5A3E28', 0.4);
  for (let i = 0; i < 4; i++) piece(POLY([[-70 + i * 10, -i * 52], [70 - i * 10, -i * 52], [0, -110 - i * 52]]), i % 2 ? col : col2, 0.5);
  ctx.restore();
}

// ── Lincoln, carved profile facing left. origin = middle of the ear; about 700 units tall at s = 1 ──
function lincolnPath() {
  const p = new Path2D(); p.moveTo(130, -300);
  p.bezierCurveTo(60, -392, -95, -380, -142, -286); p.lineTo(-166, -222); p.quadraticCurveTo(-196, -194, -182, -162); p.lineTo(-156, -150); p.lineTo(-172, -108);
  p.lineTo(-238, -48); p.lineTo(-198, -30); p.lineTo(-192, -10); p.lineTo(-210, 6); p.lineTo(-192, 20); p.lineTo(-204, 38); p.lineTo(-186, 62);
  p.bezierCurveTo(-222, 112, -208, 206, -150, 282); p.lineTo(-44, 316); p.lineTo(10, 350); p.lineTo(70, 470); p.lineTo(190, 470); p.lineTo(190, -110); p.bezierCurveTo(190, -210, 176, -262, 130, -300); p.closePath();
  return p;
}
/** o = { glow, eye } */
function lincoln(x, y, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const p = lincolnPath(); piece(p, G.lt, 1.1); grain(p, 5, 18);
  ctx.save(); ctx.clip(p);
  // shadow side (back of the head) and light side
  piece(POLY([[40, -420], [260, -420], [260, 520], [20, 520], [60, 60], [30, -200]]), 'rgba(80,70,60,0.28)', 0, false);
  // hair mass + wavy strands
  const h = new Path2D(); h.moveTo(190, -110); h.bezierCurveTo(200, -250, 150, -330, 130, -300); h.bezierCurveTo(60, -396, -96, -384, -144, -290); h.quadraticCurveTo(-60, -300, -30, -250); h.quadraticCurveTo(10, -200, 6, -150); h.quadraticCurveTo(40, -110, 30, -40); h.lineTo(190, 40); h.closePath();
  piece(h, G.dk, 0.6, false); ctx.strokeStyle = 'rgba(40,34,28,0.4)'; ctx.lineWidth = 4; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(-120 + i * 24, -340 + Math.abs(i - 4) * 14); ctx.quadraticCurveTo(-90 + i * 26, -250, -60 + i * 28, -150 + i * 4); ctx.stroke(); }
  // beard: chin curtain with carved strokes
  const b = new Path2D(); b.moveTo(-186, 62); b.bezierCurveTo(-222, 112, -208, 206, -150, 282); b.lineTo(-44, 316); b.lineTo(30, 120); b.lineTo(-20, 30); b.lineTo(-100, 50); b.closePath(); piece(b, G.md, 0.5, false);
  ctx.strokeStyle = 'rgba(40,34,28,0.35)'; ctx.lineWidth = 4; for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(-170 + i * 18, 80 + i * 4); ctx.quadraticCurveTo(-150 + i * 18, 190, -120 + i * 12, 290 - i * 4); ctx.stroke(); }
  ctx.restore();
  // eye socket, brow, ear, cheek
  piece(ELL(-128, -146, 34, 16, -0.15), G.dd, 0, false); piece(ELL(-122, -144, 15, 8, -0.15), '#E9E2D2', 0, false);
  ctx.strokeStyle = G.dd; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-178, -170); ctx.quadraticCurveTo(-130, -190, -86, -168); ctx.stroke();
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-196, -28); ctx.lineTo(-150, -22); ctx.stroke();               // mouth
  piece(ELL(52, -96, 26, 50, 0.1), G.md, 0.4); piece(ELL(54, -96, 12, 30, 0.1), G.dk, 0, false);
  ctx.strokeStyle = 'rgba(40,34,28,0.35)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-132, -92); ctx.quadraticCurveTo(-96, -50, -92, 10); ctx.stroke();  // cheek crease
  if (o.glow) { ctx.save(); ctx.globalAlpha = o.glow; ctx.fillStyle = 'rgba(255,214,140,0.5)'; ctx.fill(p); ctx.restore(); }
  ctx.restore();
}

// ── Mount Rushmore side view: cliff + Lincoln on the left, rock wall and the tunnel mouth behind his head ──
function mountain(t, o = {}) {
  sky(t, '#86B4CC', '#F2E1B8');
  // far ridges
  for (const [base, amp, col, sd] of [[1050, 120, '#9DB0A0', 1], [1180, 90, '#7F9786', 2.4]]) { const p = new Path2D(); p.moveTo(-400, H + 400); for (let x = -400; x <= W + 400; x += 40) p.lineTo(x, base - Math.abs(Math.sin(x / 260 + sd)) * amp); p.lineTo(W + 400, H + 400); p.closePath(); piece(p, col, 0.7); }
  // the big granite wall (right and below)
  const wall = new Path2D(); wall.moveTo(-60, 1500); wall.lineTo(-60, 980); wall.lineTo(250, 900); wall.lineTo(330, 520); wall.lineTo(700, 330); wall.lineTo(1160, 260); wall.lineTo(1160, 1600); wall.lineTo(-60, 1600); wall.closePath();
  stone(wall, G.md, 11); 
  const ledge = new Path2D(); ledge.moveTo(480, 1500); ledge.lineTo(520, 1180); ledge.lineTo(900, 1110); ledge.lineTo(1160, 1160); ledge.lineTo(1160, 1600); ledge.lineTo(480, 1600); ledge.closePath(); stone(ledge, G.dk, 31);
  // Lincoln comes out of the wall on the left
  lincoln(330, 800, o.ls ?? 1.12, { glow: o.glow });
  // tunnel mouth in the rock behind his head
  const tx = 800, ty = 1040, tw = 190, th = 250, k = o.door ?? 1;
  ctx.save(); ctx.translate(tx, ty); ctx.scale(k, k);
  const arch = new Path2D(); arch.moveTo(-tw, 0); arch.lineTo(-tw, -th * 0.5); arch.quadraticCurveTo(-tw, -th, 0, -th); arch.quadraticCurveTo(tw, -th, tw, -th * 0.5); arch.lineTo(tw, 0); arch.closePath();
  piece(arch, '#1A1612', 0.2, false);
  ctx.save(); ctx.clip(arch); const g = ctx.createRadialGradient(0, -80, 10, 0, -80, 300); g.addColorStop(0, `rgba(255,205,120,${0.55 + 0.15 * Math.sin((o.t || 0) * 5)})`); g.addColorStop(1, 'rgba(255,205,120,0)'); ctx.fillStyle = g; ctx.fillRect(-300, -400, 600, 500);
  for (let i = 1; i < 5; i++) { ctx.strokeStyle = `rgba(0,0,0,${0.12 * i})`; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-tw + i * 28, 0); ctx.lineTo(-tw + i * 28, -th * 0.5 - i * 8); ctx.quadraticCurveTo(-tw + i * 28, -th + i * 24, 0, -th + i * 24); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = G.hi; ctx.lineWidth = 12; ctx.lineJoin = 'round'; ctx.stroke(arch);
  ctx.restore();
  // rubble + pines at the bottom
  for (let i = 0; i < 9; i++) piece(ELL(560 + i * 70, 1480 + (i % 3) * 18, 50 + R2(i) * 40, 24, 0.1), G.dk, 0.5);
  pine(80, 1520, 1.5); pine(210, 1560, 1.2); pine(960, 1560, 1.4); pine(1060, 1530, 1.2);
}

// ── tunnel seen from inside: receding stone arches, moving forward. o = { speed, end: 0..1 glow, floor } ──
function tunnel(t, o = {}) {
  ctx.fillStyle = '#120F0C'; ctx.fillRect(-400, -400, W + 800, H + 800);
  const vx = 540, vy = o.vy ?? 800, N = 9, sp = o.speed ?? 0.9;
  for (let i = N - 1; i >= 0; i--) {
    const ph = (i - (t * sp) % 1 + N) % N, sc = Math.pow(1.5, ph) * 0.1 * 1.2, w = 420 * sc * 1.6, h = 560 * sc * 1.6;
    if (w > 2600) continue;
    const a = new Path2D(); a.moveTo(vx - w, vy + h * 0.55); a.lineTo(vx - w, vy - h * 0.1); a.quadraticCurveTo(vx - w, vy - h * 0.62, vx, vy - h * 0.62); a.quadraticCurveTo(vx + w, vy - h * 0.62, vx + w, vy - h * 0.1); a.lineTo(vx + w, vy + h * 0.55); a.closePath();
    const sh = clamp(0.2 + ph / N * 0.8); ctx.save(); ctx.strokeStyle = `rgba(${Math.round(70 + 120 * sh)},${Math.round(62 + 108 * sh)},${Math.round(52 + 96 * sh)},1)`; ctx.lineWidth = 10 + 40 * sc; ctx.lineJoin = 'round'; ctx.fillStyle = `rgba(20,16,12,${0.3})`; ctx.stroke(a); ctx.restore();
  }
  // floor strip + rough rock texture at the sides
  const fl = new Path2D(); fl.moveTo(-200, H); fl.lineTo(vx - 60, vy + 90); fl.lineTo(vx + 60, vy + 90); fl.lineTo(W + 200, H); fl.closePath(); ctx.save(); ctx.fillStyle = 'rgba(120,104,84,0.5)'; ctx.fill(fl); ctx.restore();
  const g = ctx.createRadialGradient(vx, vy - 20, 10, vx, vy - 20, 420 * (0.6 + (o.end ?? 0.4))); g.addColorStop(0, 'rgba(255,214,140,0.95)'); g.addColorStop(0.35, 'rgba(255,190,100,0.35)'); g.addColorStop(1, 'rgba(255,190,100,0)'); ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, H + 800);
  const v = ctx.createRadialGradient(540, 860, 300, 540, 900, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.62)'); ctx.fillStyle = v; ctx.fillRect(-400, -400, W + 800, H + 800);
}

// ── the teakwood box ──
function teakBox(x, y, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const w = 360, h = 220, lid = (o.lid || 0);
  if (o.glow) { const g = ctx.createRadialGradient(0, -20, 10, 0, -20, 360); g.addColorStop(0, `rgba(255,214,140,${0.7 * o.glow})`); g.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = g; ctx.fillRect(-400, -400, 800, 800); }
  piece(RR(-w / 2, -h / 2, w, h, 18), WOOD, 1);
  ctx.save(); ctx.clip(RR(-w / 2, -h / 2, w, h, 18)); ctx.strokeStyle = WOOD_D; ctx.lineWidth = 3; for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2 + 8 + i * 12.5); ctx.quadraticCurveTo(-60 + R2(i) * 40, -h / 2 + 2 + i * 12.5 + (R2(i + 3) - 0.5) * 12, w / 2, -h / 2 + 8 + i * 12.5 + (R2(i + 5) - 0.5) * 8); ctx.stroke(); } ctx.restore();
  piece(RR(-w / 2 - 6, -h / 2 + 70, w + 12, 18, 6), GOLD, 0.4); piece(RR(-w / 2 - 6, -h / 2 + 130, w + 12, 18, 6), GOLD, 0.4);
  ctx.save(); ctx.translate(0, -h / 2 - lid * 150); ctx.rotate(-lid * 0.25); piece(RR(-w / 2 - 8, -46, w + 16, 52, 12), WOOD_L, 1); piece(RR(-24, -10, 48, 34, 8), GOLD, 0.4); ctx.restore();
  ctx.restore();
}
// ── enamel panel: glossy porcelain card with a coloured border, a header bar and lines of text ──
function panel(x, y, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  const w = 200, h = 260, col = o.col || '#2F5B8A';
  piece(RR(-w / 2, -h / 2, w, h, 14), '#F7F3E8', 1); piece(RR(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 10), col, 0, false); piece(RR(-w / 2 + 16, -h / 2 + 16, w - 32, h - 32, 6), '#FBF8EF', 0, false);
  ctx.fillStyle = col; ctx.fillRect(-w / 2 + 30, -h / 2 + 34, w - 60, 18);
  ctx.fillStyle = 'rgba(60,50,40,0.55)'; const rows = Math.round((o.rows ?? 1) * 8); for (let i = 0; i < rows; i++) ctx.fillRect(-w / 2 + 30, -h / 2 + 72 + i * 22, (w - 60) * (i % 3 === 2 ? 0.6 : 1), 7);
  ctx.save(); ctx.clip(RR(-w / 2, -h / 2, w, h, 14)); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(-w / 2 + 90, -h / 2); ctx.lineTo(-w / 2 - 20, h / 2); ctx.lineTo(-w / 2 - 20, h / 2); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.restore();
}
function scroll(x, y, s = 1, rot = 0, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  piece(RR(-130, -170, 260, 340, 8), '#EFE2BE', 0.9);
  ctx.fillStyle = 'rgba(90,60,30,0.5)'; for (let i = 0; i < 9; i++) ctx.fillRect(-100, -120 + i * 28, i % 4 === 3 ? 110 : 200, 7);
  piece(RR(-150, -190, 300, 36, 18), '#D9C58F', 0.6); piece(RR(-150, 154, 300, 36, 18), '#D9C58F', 0.6);
  if (o.seal !== false) { piece(CIR(70, 120, 28), RED, 0.5); piece(CIR(70, 120, 15), '#A82620', 0, false); }
  ctx.restore();
}
function flag(x, y, s = 1, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const wv = (i) => Math.sin(t * 2.2 + i * 0.7) * 6;
  for (let i = 0; i < 7; i++) piece(POLY([[0, i * 26 + wv(0)], [360, i * 26 + wv(5)], [360, i * 26 + 26 + wv(5)], [0, i * 26 + 26 + wv(0)]]), i % 2 ? '#F7F3E8' : '#B8352E', 0.3, false);
  piece(POLY([[0, wv(0)], [150, wv(2)], [150, 26 * 4 + wv(2)], [0, 26 * 4 + wv(0)]]), '#2B3F6B', 0.4, false);
  ctx.fillStyle = '#F7F3E8'; for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { ctx.beginPath(); ctx.arc(20 + c * 28, 18 + r * 26 + wv(c) * 0.5, 4, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function worker(x, y, s = 1, t = 0, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.dir || 1), s);
  piece(RR(-26, -150, 52, 120, 22), '#5B6E8A', 0.6); piece(RR(-24, -40, 20, 80, 8), '#3A3F52', 0.5); piece(RR(4, -40, 20, 80, 8), '#3A3F52', 0.5);
  piece(CIR(0, -184, 26), '#E3B98F', 0.5); piece(POLY([[-32, -190], [32, -190], [28, -216], [-28, -216]]), '#E8B93A', 0.5); piece(RR(-38, -194, 76, 10, 5), '#C99A22', 0.3);
  ctx.save(); ctx.translate(14, -120); ctx.rotate(-0.6 + Math.sin(t * 28) * 0.05); piece(RR(0, -10, 90, 20, 10), '#5B6E8A', 0.5); piece(RR(80, -26, 22, 52, 6), '#6B6B70', 0.5); ctx.restore();
  ctx.restore();
}
function dome(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  piece(RR(-300, 0, 600, 90, 6), '#E9E3D3', 0.9); for (let i = -4; i <= 4; i++) piece(RR(i * 54 - 14, -150, 28, 150, 4), '#F5F0E2', 0.4);
  piece(POLY([[-330, -150], [330, -150], [0, -250]]), '#E9E3D3', 0.7);
  piece(RR(-120, -300, 240, 60, 4), '#F5F0E2', 0.5); const d = new Path2D(); d.moveTo(-110, -300); d.bezierCurveTo(-110, -460, 110, -460, 110, -300); d.closePath(); piece(d, '#F7F3E8', 0.8);
  piece(RR(-8, -520, 16, 70, 6), '#C8C0AC', 0.3); ctx.restore();
}
/** four presidents as paper heads (small icon): Washington, Jefferson, Roosevelt, Lincoln */
function fourHeads(x, y, s = 1, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const faces = [[-225, 'W'], [-75, 'J'], [75, 'R'], [225, 'L']];
  faces.forEach(([fx, ch], i) => { const kk = eob(clamp(k * 4 - i)); if (kk <= 0) return; ctx.save(); ctx.translate(fx, 0); ctx.scale(kk, kk);
    piece(RR(-56, 40, 112, 70, 16), G.dk, 0.6); piece(ELL(0, -10, 56, 74), G.lt, 0.8); grain(ELL(0, -10, 56, 74), i * 7, 6);
    if (ch === 'W' || ch === 'J') piece(POLY([[-62, -20], [-40, -90], [0, -100], [40, -90], [62, -20], [48, -16], [40, -60], [-40, -60], [-48, -16]]), ch === 'W' ? '#E6E1D6' : G.dk, 0.4, false);
    if (ch === 'R') { piece(RR(-30, 0, 60, 18, 8), G.dd, 0, false); piece(RR(-44, -34, 88, 9, 4), G.dd, 0, false); }
    if (ch === 'L') { piece(POLY([[-52, 10], [-40, 74], [0, 92], [40, 74], [52, 10], [30, 40], [-30, 40]]), G.dk, 0.3, false); piece(RR(-54, -78, 108, 28, 12), G.dd, 0.2, false); }
    piece(ELL(-20, -22, 11, 6), G.dd, 0, false); piece(ELL(20, -22, 11, 6), G.dd, 0, false); ctx.restore(); });
  ctx.restore();
}
function mountainFaces(x, y, s = 1) { // wide rock with four heads
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const p = new Path2D(); p.moveTo(-420, 220); p.lineTo(-380, -60); p.lineTo(-120, -190); p.lineTo(200, -210); p.lineTo(430, -90); p.lineTo(440, 220); p.closePath(); stone(p, G.md, 3, 1);
  fourHeads(0, -10, 0.78, 1); ctx.restore();
}
function padlock(x, y, s, swing = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(swing); ctx.scale(s, s);
  ctx.strokeStyle = '#8D9199'; ctx.lineWidth = 26; ctx.beginPath(); ctx.arc(0, -60, 54, Math.PI, 0); ctx.lineTo(54, -40); ctx.moveTo(-54, -60); ctx.lineTo(-54, -40); ctx.stroke();
  piece(RR(-90, -40, 180, 150, 26), '#C9A23A', 1); piece(CIR(0, 20, 18), '#5A4515', 0, false); piece(RR(-7, 24, 14, 44, 6), '#5A4515', 0, false); ctx.restore();
}
function ranger(x, y, s = 1) { // campaign hat
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); piece(ELL(0, 40, 170, 40), '#8B7A58', 0.9); piece(RR(-80, -80, 160, 120, 26), '#9A8962', 0.9); piece(RR(-80, 0, 160, 22, 4), '#4F3F22', 0.3); piece(POLY([[-70, -70], [70, -70], [60, -50], [-60, -50]]), '#7E6E4C', 0, false); ctx.restore();
}
function qmark(x, y, s, col = '#FBF6E8', rot = 0) { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.font = `900 260px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 34; ctx.strokeStyle = '#3A2A1E'; ctx.strokeText('?', 0, 0); ctx.fillStyle = col; ctx.fillText('?', 0, 0); ctx.restore(); }
function ribbon(text, x, y, sc = 1, rot = -0.03, size = 64) { if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.font = `700 ${size}px ${SERIF}`; const w = ctx.measureText(text).width + 120; piece(POLY([[-w / 2 - 36, -size * 0.7], [w / 2 + 36, -size * 0.7], [w / 2 + 6, 0], [w / 2 + 36, size * 0.7], [-w / 2 - 36, size * 0.7], [-w / 2 - 6, 0]]), GOLD, 0.8); ctx.fillStyle = '#3A2A1E'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore(); }
function dustPuff(x, y, s, k) { if (k <= 0 || k >= 1) return; ctx.save(); ctx.globalAlpha = 0.7 * (1 - k); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; piece(CIR(x + Math.cos(a) * 70 * k * s, y + Math.sin(a) * 50 * k * s - 30 * k, (30 + 24 * R2(i)) * s * (0.5 + k)), '#D9D0C0', 0, false); } ctx.restore(); }
function flash(x, y, k) { if (k <= 0 || k >= 1) return; ctx.save(); ctx.globalAlpha = 1 - k; ctx.translate(x, y); ctx.scale(0.5 + 2 * k, 0.5 + 2 * k); const p = new Path2D(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = i % 2 ? 50 : 110; i ? p.lineTo(Math.cos(a) * r, Math.sin(a) * r) : p.moveTo(Math.cos(a) * r, Math.sin(a) * r); } p.closePath(); ctx.fillStyle = '#FFE08A'; ctx.fill(p); ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (w, i) => Wd(w, i) - cut(i);
  const tag = (lt, a, d = 0.3) => (lt > a ? eob(seg(lt, a, a + d)) : 0);
  const CREAM = '#FBF6E8', INK = '#3A2A1E';

  // 1 · hook: Lincoln's carved face, push in, dark tunnel behind his head
  { const st = cut(0), bh = at('behind', 0), tu = at('tunnel', 0), hd = at('head', 0);
    add({ id: 'S01', at: st, cam: [640, 980], zoom: 0.22, note: 'Mount Rushmore side view: Lincoln carved in profile, the glowing tunnel mouth in the rock behind his head, dust drifting, camera pushes in on the tunnel; hook text WHAT IS BEHIND LINCOLN?', draw(lt, d, t) {
      mountain(t, { t, glow: 0 });
      motes(t, 28, 'rgba(255,240,200,0.6)', 0, W, 200, 1500, 60);
      const k = eio(seg(lt, tu - 0.5, tu + 1.2)); if (k > 0) { ctx.save(); ctx.globalAlpha = 0.35 * k; ctx.fillStyle = '#120F0C'; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); }
      if (lt < 2.6) label('WHAT IS BEHIND LINCOLN?', 540, 230, tag(lt, 0.05, 0.25), -0.02, 54);
      label('A TUNNEL', 800, 790, tag(lt, tu), 0.03, 52, '#FBF6E8', RED);
    } });
    cue(st, 'thud', { gain: 0.5 }); cue(st + 1.4, 'whoosh', { gain: 0.35 }); cue(st + tu, 'pop', { gain: 0.4 }); }

  // 2 · it's a box, left there for people in the far future
  { const st = cut(1), bx = at('box', 1), lf = at('left', 1), pe = at('people', 1), fu = at('future', 1);
    add({ id: 'S02', at: st, cam: [540, 860], zoom: 0.1, note: 'camera glides down the tunnel toward a glowing teakwood box on the floor; calendar pages flutter past toward the far future', draw(lt, d, t) {
      tunnel(t, { speed: 0.55, end: 0.5 + 0.5 * seg(lt, 0, bx + 1) });
      const z = 0.35 + 0.65 * eio(seg(lt, 0, bx + 1.2)); teakBox(540, 780 + 40 * (1 - z), 0.55 + 0.75 * z, { glow: 1 });
      motes(t, 26, 'rgba(255,230,170,0.7)', 100, 980, 200, 1300, 40);
      label('A BOX', 540, 300, tag(lt, bx), -0.04, 70, CREAM, INK); label('LEFT FOR PEOPLE', 540, 1230, tag(lt, pe), 0.02, 52); label('IN THE FAR FUTURE', 540, 1340, tag(lt, fu - 0.1), -0.02, 52, CREAM, RED);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + bx, 'thud', { gain: 0.5 }); cue(st + fu, 'sparkle', { dur: 1, gain: 0.3 }); }

  // 3 · the sculptor planned a huge room inside the mountain (blueprint)
  { const st = cut(2), sc = at('sculptor', 2), gu = at('gutzon', 2), pl = at('planned', 2), hu = at('huge', 2), ro = at('room', 2);
    add({ id: 'S03', at: st, cam: [540, 780], zoom: 0.06, note: 'blueprint paper: a mountain cross-section with four faces; a pencil draws a huge room inside it, a tiny worker figure for scale', draw(lt, d, t) {
      ctx.fillStyle = '#21507F'; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 2; for (let x = 0; x <= W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = 0; y <= H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      piece(RR(70, 360, 940, 1000, 8), 'rgba(33,80,127,0.0)', 0, false);
      const m = new Path2D(); m.moveTo(110, 1260); m.lineTo(150, 760); m.lineTo(420, 520); m.lineTo(780, 470); m.lineTo(980, 680); m.lineTo(990, 1260); m.closePath(); ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fill(m); ctx.strokeStyle = '#EAF2FA'; ctx.lineWidth = 6; ctx.stroke(m); ctx.restore();
      ctx.save(); ctx.translate(540, 640); ctx.scale(0.62, 0.62); ctx.globalAlpha = 0.9; fourHeads(0, 0, 1, 1); ctx.restore();
      // the room being drawn
      const rk = eio(seg(lt, pl - 0.1, ro + 0.6)), rx = 330, ry = 930, rw = 560, rh = 260; ctx.save(); ctx.strokeStyle = '#FFE08A'; ctx.lineWidth = 8; ctx.setLineDash([26, 14]); ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + rw * clamp(rk * 2), ry); if (rk > 0.5) { ctx.lineTo(rx + rw, ry + rh * clamp(rk * 2 - 1)); } if (rk > 0.99) { ctx.lineTo(rx, ry + rh); ctx.lineTo(rx, ry); } ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      if (rk > 0.99) { ctx.save(); ctx.fillStyle = `rgba(255,224,138,${0.25 * tag(lt, ro + 0.6)})`; ctx.fillRect(rx, ry, rw, rh); ctx.restore(); worker(rx + 120, ry + rh - 4, 0.42 * tag(lt, ro + 0.7), t); }
      // the dashed passage in from the back of the head
      ctx.save(); ctx.strokeStyle = '#EAF2FA'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(990, 1010); ctx.lineTo(rx + rw, 1010); ctx.stroke(); ctx.restore();
      label('GUTZON BORGLUM', 540, 270, tag(lt, gu - 0.3), -0.03, 56, CREAM, INK); label('A HUGE ROOM', 540, 1470, tag(lt, hu), 0.02, 62, CREAM, RED);
    } });
    cue(st, 'slide', { dur: 0.6, gain: 0.35 }); cue(st + gu, 'pop', { gain: 0.4 }); cue(st + hu, 'whoosh', { gain: 0.35 }); }

  // 4 · meant to hold the documents most central to American democratic history
  { const st = cut(3), ho = at('hold', 3), dc = at('documents', 3), am = at('american', 3);
    add({ id: 'S04', at: st, cam: [540, 800], zoom: 0.06, note: 'cutaway of the planned hall: stone walls, shelves, a flag; scrolls with wax seals glide in and settle on the shelves', draw(lt, d, t) {
      ctx.fillStyle = '#4A4136'; ctx.fillRect(-400, -400, W + 800, H + 800);
      const room = new Path2D(); room.roundRect(70, 330, 940, 1000, 20); stone(room, G.dk, 51, 1.2);
      ctx.save(); ctx.clip(room); const gl = ctx.createRadialGradient(540, 760, 80, 540, 760, 700); gl.addColorStop(0, 'rgba(255,214,140,0.45)'); gl.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = gl; ctx.fillRect(0, 300, W, 1100); ctx.restore();
      flag(360, 380, 1.0, t);
      for (let r = 0; r < 3; r++) piece(RR(120, 740 + r * 190, 840, 22, 6), WOOD, 0.8);
      const sc = [[220, 700], [380, 700], [540, 700], [700, 700], [860, 700], [300, 890], [460, 890], [620, 890], [780, 890], [240, 1080], [420, 1080], [600, 1080], [780, 1080]];
      sc.forEach(([x, y], i) => { const a = ho - 0.2 + i * 0.12, k = eo(seg(lt, a, a + 0.5)); if (k <= 0) return; const fy = lerp(-250, y, k) - Math.sin(k * Math.PI) * 40; ctx.save(); ctx.translate(x, fy); ctx.rotate((1 - k) * 0.8 + 1.5708 * 0.0); ctx.scale(0.42, 0.42); scroll(0, 0, 1, 0, {}); ctx.restore(); });
      label('DOCUMENTS', 540, 1450, tag(lt, dc), -0.03, 64, CREAM, INK); label('OF AMERICAN DEMOCRACY', 540, 250, tag(lt, am), 0.02, 50);
    } });
    cue(st, 'whoosh', { gain: 0.35 }); cue(st + ho + 0.3, 'tock', { gain: 0.35 }); cue(st + dc, 'pop', { gain: 0.4 }); }

  // 5 · by July 1939 his crew blasted a seventy foot tunnel into the rock
  { const st = cut(4), ju = at('july', 4), cr = at('crew', 4), bl = at('blasted', 4), se = at('seventy', 4), ft = at('foot', 4);
    add({ id: 'S05', at: st, cam: [600, 800], zoom: 0.06, note: 'side cutaway of the cliff: crew with drills at the tunnel mouth, blast flashes, rock dust; the tunnel stretches inward with a ruler growing along it and a 70 FT tag; gold ribbon JULY 1939', draw(lt, d, t) {
      sky(t, '#9CC3D5', '#F0DDB0');
      const rock = new Path2D(); rock.moveTo(-60, 480); rock.lineTo(700, 400); rock.lineTo(1160, 300); rock.lineTo(1160, 1500); rock.lineTo(-60, 1500); rock.closePath(); stone(rock, G.md, 71);
      const len = 620 * eio(seg(lt, cr - 0.3, ft + 0.6)), ty = 960;
      const tun = new Path2D(); tun.rect(1160 - len, ty - 110, len + 80, 220); piece(tun, '#1A1612', 0, false);
      ctx.save(); ctx.clip(tun); const gl = ctx.createLinearGradient(1160 - len, 0, 1160, 0); gl.addColorStop(0, 'rgba(255,200,120,0.5)'); gl.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = gl; ctx.fillRect(0, ty - 120, W, 240); ctx.restore();
      for (let i = 0; i < 7; i++) piece(ELL(1000 - i * 20 + R2(i) * 60, 1090 + (i % 3) * 8, 40, 20, 0.1), G.dk, 0.5);
      worker(1020, 1075, 1.0, t, { dir: -1 }); worker(900, 1080, 0.95, t + 1, { dir: -1 });
      flash(1160 - len, ty, ((t * 1.7) % 1)); dustPuff(1160 - len + 20, ty + 10, 1.4, (t * 1.1) % 1);
      // ruler along the tunnel
      if (lt > se - 0.2) { const k = eo(seg(lt, se - 0.2, ft + 0.5)); ctx.save(); ctx.translate(0, ty + 190); ctx.strokeStyle = '#FFE08A'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(1160, 0); ctx.lineTo(1160 - 620 * k, 0); ctx.moveTo(1160, -22); ctx.lineTo(1160, 22); ctx.moveTo(1160 - 620 * k, -22); ctx.lineTo(1160 - 620 * k, 22); ctx.stroke(); for (let i = 1; i < 7; i++) if (i * 88 < 620 * k) { ctx.beginPath(); ctx.moveTo(1160 - i * 88, -12); ctx.lineTo(1160 - i * 88, 12); ctx.lineWidth = 5; ctx.stroke(); } ctx.restore(); }
      ribbon('JULY 1939', 540, 300, tag(lt, ju - 0.1), -0.03, 72); label('70 FT TUNNEL', 450, 1330, tag(lt, se), 0.03, 62, CREAM, RED); label('BLASTED INTO ROCK', 540, 1450, tag(lt, bl), -0.02, 46);
    } });
    cue(st, 'whoosh', { gain: 0.35 }); cue(st + bl, 'slam', { gain: 0.5 }); cue(st + bl + 0.55, 'thud', { gain: 0.4 }); cue(st + se, 'pop', { gain: 0.4 }); }

  // 6 · Congress said work only on the faces, so the work stopped
  { const st = cut(5), cg = at('congress', 5), on = at('only', 5), fa = at('faces', 5), sp = at('stopped', 5);
    add({ id: 'S06', at: st, cam: [540, 800], zoom: 0.05, note: 'top: a domed paper Capitol with an arrow to the four faces; bottom: the tunnel mouth, boards nailed across, big red STOP', draw(lt, d, t) {
      sky(t, '#A6C6D6', '#F2E4C0');
      const k1 = eob(seg(lt, 0.05, 0.55)); ctx.save(); ctx.translate(300, 760 + 300 * (1 - k1)); dome(0, 0, 0.78); ctx.restore();
      const k2 = eob(seg(lt, fa - 0.3, fa + 0.2)); if (k2 > 0) { ctx.save(); ctx.translate(760, 560); ctx.scale(k2, k2); mountainFaces(0, 0, 0.56); ctx.restore(); ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.setLineDash([24, 16]); ctx.beginPath(); ctx.moveTo(430, 520); ctx.quadraticCurveTo(520, 400, 590, 480); ctx.stroke(); ctx.restore(); }
      // the tunnel mouth, blocked
      const kb = eob(seg(lt, sp - 0.4, sp + 0.1)); const g = new Path2D(); g.moveTo(190, 1480); g.lineTo(190, 1230); g.quadraticCurveTo(190, 1080, 380, 1080); g.quadraticCurveTo(570, 1080, 570, 1230); g.lineTo(570, 1480); g.closePath();
      stone(RR(90, 1020, 580, 520, 30), G.md, 91); piece(g, '#1A1612', 0, false);
      if (kb > 0) { ctx.save(); ctx.translate(380, 1300); for (const r of [-0.3, 0.3, 0]) { ctx.save(); ctx.rotate(r); ctx.scale(kb, 1); piece(RR(-250, -30 + (r === 0 ? 70 : r > 0 ? -30 : 20), 500, 60, 8), WOOD_L, 0.8); ctx.restore(); } ctx.restore(); }
      if (lt > sp - 0.2) { const ks = eob(seg(lt, sp - 0.2, sp + 0.25)); ctx.save(); ctx.translate(840, 1260); ctx.rotate(-0.08); ctx.scale(ks, ks); piece(POLY(Array.from({ length: 8 }, (_, i) => [Math.cos(i / 8 * TAU + 0.3927) * 140, Math.sin(i / 8 * TAU + 0.3927) * 140])), RED, 1); ctx.font = `900 84px ${SERIF}`; ctx.fillStyle = '#FBF6E8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('STOP', 0, 6); ctx.restore(); }
      label('CONGRESS', 300, 1000 - 20, tag(lt, cg), -0.04, 52, CREAM, INK); label('ONLY THE FACES', 760, 330, tag(lt, on), 0.03, 50, CREAM, RED);
    } });
    cue(st, 'whoosh', { gain: 0.35 }); cue(st + cg, 'thud', { gain: 0.5 }); cue(st + fa, 'pop', { gain: 0.4 }); cue(st + sp, 'slam', { gain: 0.55 }); }

  // 7 · 1998: the National Park Service put something in the floor of the entry
  { const st = cut(6), y98 = at('1998', 6), np = at('national', 6), so = at('something', 6), fl = at('floor', 6), en = at('entry', 6);
    add({ id: 'S07', at: st, cam: [540, 880], zoom: 0.06, note: 'the tunnel entrance floor in cutaway: a ranger hat icon, ribbon 1998, a small box lowered on ropes into a pit cut in the stone floor', draw(lt, d, t) {
      tunnel(t, { speed: 0.0, end: 0.2, vy: 700 });
      // foreground floor slab (cutaway)
      const floor = new Path2D(); floor.rect(-60, 1000, W + 120, 700); stone(floor, G.dk, 61, 1.2);
      const pit = new Path2D(); pit.rect(340, 1000, 400, 380); piece(pit, '#171310', 0, false); ctx.save(); ctx.clip(pit); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(340, 1000, 60, 380); ctx.restore();
      const dk = eio(seg(lt, so - 0.2, en + 0.7)), by = lerp(560, 1130, dk);
      ctx.strokeStyle = '#6A4A2A'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(430, 360); ctx.lineTo(430, by - 70); ctx.moveTo(650, 360); ctx.lineTo(650, by - 70); ctx.stroke();
      teakBox(540, by, 0.6 - 0.05 * dk, {});
      ranger(240, 540, 1.0 * tag(lt, np) + 0.001); ribbon('1998', 540, 280, tag(lt, y98 - 0.1), -0.03, 84);
      label('NATIONAL PARK SERVICE', 540, 1500, tag(lt, np), 0.02, 46); label('IN THE FLOOR', 540, 1400, tag(lt, fl), -0.03, 52, CREAM, RED);
    } });
    cue(st, 'whoosh', { gain: 0.35 }); cue(st + y98, 'pop', { gain: 0.4 }); cue(st + so + 0.4, 'slide', { dur: 1.2, gain: 0.3 }); cue(st + fl + 0.2, 'thud', { gain: 0.5 }); }

  // 8 · teakwood box inside a titanium vault with a granite cap on top
  { const st = cut(7), tk = at('teakwood', 7), ti = at('titanium', 7), gr = at('granite', 7), cp = at('cap', 7);
    add({ id: 'S08', at: st, cam: [540, 860], zoom: 0.05, note: 'cross-section of the pit in the floor: a silver titanium vault, a teak box nesting inside it, then a granite capstone slides on top; labels follow each word', draw(lt, d, t) {
      ctx.fillStyle = '#3C342B'; ctx.fillRect(-400, -400, W + 800, H + 800);
      const floor = new Path2D(); floor.rect(-60, 640, 260, 1200); stone(floor, G.dk, 81); const floor2 = new Path2D(); floor2.rect(880, 640, 260, 1200); stone(floor2, G.dk, 82);
      ctx.fillStyle = '#171310'; ctx.fillRect(200, 640, 680, 760);
      // vault (titanium) cross-section
      const vk = eob(seg(lt, ti - 0.5, ti)); ctx.save(); ctx.translate(0, (1 - vk) * -800 * (vk < 1 ? 1 : 0)); if (lt > ti - 0.6 || true) { piece(RR(240, 800, 600, 560, 24), TI, 1.1); piece(RR(276, 836, 528, 488, 14), '#1E1A16', 0, false); for (let i = 0; i < 5; i++) { piece(CIR(262 + i * 14, 820, 5), TI_D, 0, false); } for (const [bx, by] of [[256, 816], [824, 816], [256, 1344], [824, 1344]]) piece(CIR(bx, by, 9), TI_L, 0.3, false); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(262, 1330); ctx.lineTo(262, 840); ctx.stroke(); } ctx.restore();
      if (lt < ti - 0.5) { ctx.fillStyle = '#3C342B'; ctx.fillRect(220, 790, 640, 600); }
      // teak box nested inside
      const tkk = eob(seg(lt, tk - 0.6, tk - 0.05)); if (tkk > 0) { ctx.save(); ctx.translate(540, lerp(300, 1090, tkk)); ctx.scale(1.28, 1.28); teakBox(0, 0, 1, { glow: 0.5 * tag(lt, tk) }); ctx.restore(); }
      // granite cap
      const ck = eio(seg(lt, gr - 0.6, cp + 0.1)); const capY = lerp(-250, 640 - 70, ck); ctx.save(); const cap = new Path2D(); cap.roundRect(190, capY, 700, 150, 14); stone(cap, G.hi, 83, 1.2); ctx.restore();
      label('TEAKWOOD BOX', 330, 430, tag(lt, tk), -0.04, 50, CREAM, INK); label('TITANIUM VAULT', 760, 560, tag(lt, ti), 0.03, 50, CREAM, '#3A5F7A'); label('GRANITE CAP', 540, 1470, tag(lt, gr), -0.02, 58, CREAM, RED);
      if (lt > cp + 0.15 && lt < cp + 0.6) dustPuff(540, 640, 1.6, seg(lt, cp + 0.15, cp + 0.6));
    } });
    cue(st, 'whoosh', { gain: 0.35 }); cue(st + tk, 'tock', { gain: 0.4 }); cue(st + ti, 'thud', { gain: 0.45 }); cue(st + cp + 0.15, 'slam', { gain: 0.55 }); }

  // 9 · sixteen enamel panels: what do they say?
  { const st = cut(8), ins = at('inside', 8), sx = at('sixteen', 8), pa = at('panels', 8), sy = at('say', 8);
    add({ id: 'S09', at: st, cam: [540, 820], zoom: 0.06, note: 'the lid lifts off a glowing teak box and enamel panels fan out and settle into a 4 by 4 grid, a counter ticks to 16, then a big question mark', draw(lt, d, t) {
      ctx.fillStyle = '#2E2820'; ctx.fillRect(-400, -400, W + 800, H + 800); const gl = ctx.createRadialGradient(540, 820, 50, 540, 820, 900); gl.addColorStop(0, 'rgba(255,214,140,0.45)'); gl.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = gl; ctx.fillRect(-400, -400, W + 800, H + 800);
      const gk = eio(seg(lt, ins + 0.1, pa + 0.6));
      teakBox(540, lerp(820, 1500, gk), lerp(1.2, 0.8, gk), { lid: eio(seg(lt, 0.05, 0.6)) });
      const cols = ['#2F5B8A', '#9C3B33', '#2F6B52', '#8A6A2F'];
      for (let i = 0; i < 16; i++) { const r = Math.floor(i / 4), c = i % 4, a = sx - 0.3 + i * 0.07, k = eob(seg(lt, a, a + 0.45)); if (k <= 0) continue; const gx = 540 + (c - 1.5) * 220, gy = 520 + r * 290, fx = 540 + (i - 8) * 8, fy = 1000; panel(lerp(fx, gx, k), lerp(fy, gy, k), 0.82 * (0.4 + 0.6 * k), { col: cols[(r + c) % 4], rot: (1 - k) * (R2(i) - 0.5) * 1.2, rows: 0.75 }); }
      const n = Math.min(16, Math.max(0, Math.floor((lt - (sx - 0.3)) / 0.07) + 1)); if (lt > sx - 0.3) label(String(n), 900, 1190, 1, 0.05, 78, CREAM, RED);
      label('16 ENAMEL PANELS', 540, 250, tag(lt, sx), -0.03, 58, CREAM, INK); qmark(540, 1370, eob(seg(lt, sy - 0.3, sy + 0.1)), '#FFE08A', -0.08);
    } });
    cue(st, 'slide', { dur: 0.7, gain: 0.35 }); cue(st + sx, 'sparkle', { dur: 1.2, gain: 0.35 }); cue(st + sy, 'pop', { gain: 0.5 }); }

  // 10 · the words of historical documents, like the Declaration of Independence
  { const st = cut(9), ca = at('carry', 9), wo = at('words', 9), hi = at('historical', 9), de = at('declaration', 9), ind = at('independence', 9);
    add({ id: 'S10', at: st, cam: [540, 830], zoom: 0.07, note: 'one panel full size: lines of engraved text write in; a quill moves along; a parchment scroll with a red seal slides beside it; ribbon DECLARATION OF INDEPENDENCE', draw(lt, d, t) {
      ctx.fillStyle = '#2E2820'; ctx.fillRect(-400, -400, W + 800, H + 800); const gl = ctx.createRadialGradient(540, 760, 50, 540, 760, 900); gl.addColorStop(0, 'rgba(255,214,140,0.4)'); gl.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = gl; ctx.fillRect(-400, -400, W + 800, H + 800);
      const pk = eob(seg(lt, 0, 0.5)); panel(540, 800, 3.0 * (0.8 + 0.2 * pk), { col: '#2F5B8A', rows: eio(seg(lt, wo - 0.3, ind + 0.2)) });
      const dk = eob(seg(lt, hi - 0.2, hi + 0.5)); if (dk > 0) { ctx.save(); ctx.translate(lerp(1300, 880, dk), 1120); scroll(0, 0, 0.9, 0.12); ctx.restore(); }
      const qk = eio(seg(lt, wo - 0.3, ind + 0.2)); ctx.save(); ctx.translate(300 + 300 * qk, 540 + 380 * qk); ctx.rotate(0.7); piece(POLY([[0, 0], [30, -8], [150, -150], [170, -170], [110, -100], [20, 12]]), '#F5F0E2', 0.6); ctx.restore();
      ribbon('DECLARATION OF INDEPENDENCE', 540, 1440, tag(lt, de - 0.1), -0.02, 44); label('THE WORDS OF HISTORY', 540, 250, tag(lt, wo), 0.02, 50);
    } });
    cue(st, 'slide', { dur: 0.7, gain: 0.35 }); cue(st + wo, 'sizzle', { dur: 1.2, gain: 0.25 }); cue(st + de, 'tock', { gain: 0.4 }); }

  // 11 · how it was carved, who carved it, why those four presidents
  { const st = cut(10), tl = at('tell', 10), who = at('who', 10), why = at('why', 10), fo = at('four', 10);
    add({ id: 'S11', at: st, cam: [540, 800], zoom: 0.05, note: 'three enamel-style cards slide in: a mountain with drill and dynamite, a crew hanging on ropes, four heads with a question mark', draw(lt, d, t) {
      ctx.fillStyle = '#E4D6B4'; ctx.fillRect(-400, -400, W + 800, H + 800);
      const rows = [[tl, 'HOW IT WAS CARVED', (x, y) => { piece(POLY([[x - 120, y + 90], [x - 40, y - 100], [x + 40, y - 30], [x + 120, y + 90]]), G.md, 0.8); ctx.save(); ctx.translate(x + 80, y - 70 + Math.sin(t * 30) * 3); ctx.rotate(0.5); piece(RR(-12, -70, 24, 120, 8), '#6B6B70', 0.5); piece(RR(-24, -86, 48, 22, 6), '#E8B93A', 0.4); ctx.restore(); }], [who, 'WHO CARVED IT', (x, y) => { for (let i = 0; i < 3; i++) { ctx.strokeStyle = '#6A4A2A'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 90 + i * 90, y - 130); ctx.lineTo(x - 90 + i * 90, y - 40 + Math.sin(t * 2 + i) * 8); ctx.stroke(); piece(CIR(x - 90 + i * 90, y + Math.sin(t * 2 + i) * 8, 26), '#E3B98F', 0.4); piece(RR(x - 112 + i * 90, y + 26 + Math.sin(t * 2 + i) * 8, 44, 70, 14), '#5B6E8A', 0.5); piece(POLY([[x - 118 + i * 90, y - 6 + Math.sin(t * 2 + i) * 8], [x - 62 + i * 90, y - 6 + Math.sin(t * 2 + i) * 8], [x - 66 + i * 90, y - 28 + Math.sin(t * 2 + i) * 8], [x - 114 + i * 90, y - 28 + Math.sin(t * 2 + i) * 8]]), '#E8B93A', 0.3, false); } }], [why, 'WHY THESE FOUR?', (x, y) => { fourHeads(x + 10, y, 0.62, 1); }]];
      rows.forEach(([a, txt, fn], i) => { const y = 440 + i * 430, k = eob(seg(lt, a - 0.35, a + 0.05)); if (k <= 0) return; ctx.save(); ctx.translate((1 - k) * (i % 2 ? 900 : -900), 0); piece(RR(60, y - 180, 960, 360, 30), '#F7F3E8', 0.9); piece(RR(76, y - 164, 928, 328, 22), '#2F5B8A', 0, false); piece(RR(90, y - 150, 900, 300, 16), '#FBF8EF', 0, false); fn(280, y + 10); ctx.fillStyle = '#2A2E36'; ctx.font = `700 52px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 740, y); ctx.restore(); });
      if (lt > fo) qmark(930, 1060, tag(lt, fo, 0.25) * 0.55, RED, 0.2);
    } });
    cue(st, 'whoosh', { gain: 0.35 }); cue(st + who, 'whoosh', { gain: 0.35 }); cue(st + why, 'whoosh', { gain: 0.35 }); cue(st + fo, 'pop', { gain: 0.45 }); }

  // 12 · you can't go see them, not open to visitors
  { const st = cut(11), se = at('see', 11), be = at('because', 11), op = at('open', 11), vi = at('visitors', 11);
    add({ id: 'S12', at: st, cam: [540, 840], zoom: 0.07, note: 'an iron gate across the tunnel mouth swings shut, a padlock drops and swings, a sign NOT OPEN TO VISITORS; small tourists look up from below', draw(lt, d, t) {
      sky(t, '#7FA9C2', '#E9D6AA'); const rock = new Path2D(); rock.rect(-60, 360, W + 120, 1400); stone(rock, G.md, 101);
      const g = new Path2D(); g.moveTo(190, 1360); g.lineTo(190, 940); g.quadraticCurveTo(190, 640, 540, 640); g.quadraticCurveTo(890, 640, 890, 940); g.lineTo(890, 1360); g.closePath(); piece(g, '#171310', 0, false);
      const gk = eio(seg(lt, 0.05, op - 0.3)); ctx.save(); ctx.clip(g); const w2 = 350 * gk; piece(RR(190, 640, w2, 740, 0), 'rgba(50,50,56,0.0)', 0, false);
      ctx.strokeStyle = '#4A4D55'; ctx.lineWidth = 18; for (let i = 0; i < 9; i++) { const x = 190 + i * 87.5; if (x < 190 + w2 || x > 890 - w2) { ctx.beginPath(); ctx.moveTo(x, 600); ctx.lineTo(x, 1400); ctx.stroke(); } } for (const y of [800, 1030, 1260]) { ctx.beginPath(); ctx.moveTo(190, y); ctx.lineTo(190 + w2, y); ctx.moveTo(890 - w2, y); ctx.lineTo(890, y); ctx.stroke(); } ctx.restore();
      ctx.strokeStyle = G.hi; ctx.lineWidth = 14; ctx.stroke(g);
      const pk = eob(seg(lt, op - 0.4, op + 0.1)); if (pk > 0) padlock(540, 1000 + (1 - pk) * -500, 1.0, Math.sin(t * 7) * 0.08 * (1 - clamp((lt - op) / 1.5)));
      // tourists
      for (let i = 0; i < 5; i++) { const x = 160 + i * 190, y = 1560, k = eob(seg(lt, se - 0.2 + i * 0.05, se + 0.3 + i * 0.05)); if (k <= 0) continue; ctx.save(); ctx.translate(x, y); ctx.scale(k * 0.9, k * 0.9); piece(RR(-24, -90, 48, 90, 18), ['#C8564A', '#4A7BA6', '#E0A93A', '#5A9A6A', '#7A5A9A'][i], 0.5); piece(CIR(0, -116, 22), '#E3B98F', 0.4); ctx.restore(); }
      ctx.save(); ctx.translate(540, 1370); ctx.rotate(-0.02); piece(RR(-300, -70, 600, 120, 12), '#FBF6E8', 0.9); ctx.fillStyle = RED; ctx.font = `900 54px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('NOT OPEN TO VISITORS', 0, -10); ctx.restore();
      label("YOU CAN'T GO SEE THEM", 540, 250, tag(lt, se - 0.1), -0.03, 52, CREAM, INK);
      if (lt > vi) redX(900, 400, 1.0 * tag(lt, vi));
    } });
    cue(st, 'slide', { dur: 0.8, gain: 0.35 }); cue(st + op - 0.1, 'slam', { gain: 0.5 }); cue(st + vi, 'tock', { gain: 0.4 }); }

  // 13 · for people who might wonder about this memorial in the distant future
  { const st = cut(12), pe = at('people', 12), wo = at('wonder', 12), me = at('memorial', 12), di = at('distant', 12), fu = at('future', 12);
    add({ id: 'S13', at: st, cam: [540, 880], zoom: 0.06, note: 'the mountain at dusk with stars turning, sun and moon sweeping past, a clock spinning; small future figures look up at the faces with a question mark', draw(lt, d, t) {
      const nk = seg(lt, 0, d); sky(t, mixc('#8FBBD0', '#1E2540', nk), mixc('#F0DDB0', '#6A5A7A', nk));
      for (let i = 0; i < 40; i++) { ctx.globalAlpha = nk * (0.4 + 0.5 * R2(i + t)); ctx.fillStyle = '#FFF6D8'; ctx.beginPath(); ctx.arc(R2(i) * W, R2(i + 20) * 700, 2 + R2(i + 5) * 3, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
      const a = lt * 0.9; piece(CIR(540 + Math.cos(a * 2) * 520, 520 - Math.sin(a * 2) * 300, 60), '#FFD86B', 0.0, false); piece(CIR(540 - Math.cos(a * 2) * 520, 520 + Math.sin(a * 2) * 300, 46), '#E8ECF2', 0, false);
      mountainFaces(540, 1080, 1.28);
      const rk = eob(seg(lt, wo - 0.3, wo + 0.1)); for (let i = 0; i < 3; i++) { const x = 330 + i * 190, y = 1500; ctx.save(); ctx.translate(x, y); ctx.scale(0.9 * rk, 0.9 * rk); piece(RR(-24, -96, 48, 96, 18), ['#7A9AC8', '#C8805A', '#7AB08A'][i], 0.5); piece(CIR(0, -124, 22), '#E3B98F', 0.4); ctx.restore(); }
      qmark(540, 1370, tag(lt, wo, 0.3) * 0.9, '#FFE08A', 0.1);
      // clock
      const ck = tag(lt, di - 0.2); if (ck > 0) { ctx.save(); ctx.translate(880, 300); ctx.scale(ck, ck); piece(CIR(0, 0, 120), '#F7F3E8', 1); for (let i = 0; i < 12; i++) { ctx.save(); ctx.rotate(i * TAU / 12); piece(RR(-4, -108, 8, 20), INK, 0, false); ctx.restore(); } ctx.save(); ctx.rotate(lt * 6); piece(RR(-6, -84, 12, 90), INK, 0, false); ctx.restore(); ctx.save(); ctx.rotate(lt * 0.5); piece(RR(-8, -60, 16, 66), RED, 0, false); ctx.restore(); ctx.restore(); }
      label('PEOPLE OF THE', 300, 250, tag(lt, pe), -0.03, 46); label('DISTANT FUTURE', 300, 340, tag(lt, di), 0.03, 52, CREAM, RED);
    } });
    cue(st, 'whoosh', { gain: 0.35 }); cue(st + wo, 'tock', { gain: 0.35 }); cue(st + di, 'sparkle', { dur: 1.2, gain: 0.3 }); }

  // 14 · what do you think they'll make of us?
  { const st = cut(13), th = at('think', 13), mk = at('make', 13), us = at('us', 13);
    add({ id: 'S14', at: st, cam: [420, 880], zoom: 0.12, note: 'dusk, close on carved Lincoln with the tunnel glowing behind, a huge question mark floats in; loops back to the first frame', draw(lt, d, t) {
      mountain(t, { t, glow: 0.15 }); ctx.save(); ctx.globalAlpha = 0.28; ctx.fillStyle = '#1E2540'; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore();
      motes(t, 26, 'rgba(255,230,170,0.6)', 0, W, 200, 1500, 50);
      qmark(800, 520 + Math.sin(t * 2) * 12, eob(seg(lt, th - 0.2, th + 0.3)) * 1.1, '#FFE08A', 0.08);
      label('WHAT WILL THEY', 540, 250, tag(lt, th), -0.03, 52, CREAM, INK); label('MAKE OF US?', 540, 350, tag(lt, mk), 0.03, 64, CREAM, RED);
    } });
    cue(st, 'tock', { gain: 0.35 }); cue(st + mk, 'sparkle', { dur: 1.4, gain: 0.3 }); }

  return { shots: S, cues: CUES };
}
function mixc(a, b, t) { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; }
