// HOOVER DAM STAR CLOCK : paper cut-out animation (Paper Atlas look, cut paper with grain, light edge, soft shadow).
// A navy terrazzo star map turns on a tan paper plaza; one marker is circled in crimson.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { ribbon } from './core/kit.js';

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
function label0(text, x, y, sc = 1, rot = -0.04, size = 52, fill = '#FBF6E8', col = '#3A2A1E') {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.font = `700 ${size}px ${SERIF}`;
  const w = ctx.measureText(text).width + 60, p = new Path2D(); p.moveTo(-w / 2, -size * 0.8); for (let i = 0; i <= 10; i++) p.lineTo(-w / 2 + w * i / 10, -size * 0.8 + (rnd(i + text.length) - 0.5) * 8); p.lineTo(w / 2, size * 0.8); for (let i = 10; i >= 0; i--) p.lineTo(-w / 2 + w * i / 10, size * 0.8 + (rnd(i + 30) - 0.5) * 8); p.closePath();
  piece(p, fill, 0.7); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); pin(0, -size * 0.8 + 6, 7); ctx.restore();
}
function label(text, x, y, sc = 1, rot = -0.04, size = 52, fill = '#FBF6E8', col = '#3A2A1E') {
  size *= 1.25; ctx.save(); ctx.font = `700 ${size}px ${SERIF}`; const w = ctx.measureText(text).width + 60; ctx.restore();
  if (w > 990) size *= 990 / w;
  label0(text, x, y, sc, rot, size, fill, col);
}

// ── palette ────────────────────────────────────────────────────────────────
const TAN = '#D9C7A0', TAN_D = '#BFA97D', NAVY = '#2C3852', NAVY_D = '#222C43', CREAM = '#F4E7BE', CRIM = '#A8322D', GOLD = '#C8952F', INK = '#3E2C1E';
const R2 = (i) => rnd(i * 7 + 3);

// ── plaza paper background: tan paving with expansion joints and grain ─────
function plaza(t, o = {}) {
  if (!PAT) PAT = paperPattern();
  ctx.fillStyle = o.col || TAN; ctx.fillRect(-400, -400, W + 800, H + 800);
  ctx.strokeStyle = 'rgba(120,95,55,0.30)'; ctx.lineWidth = 5;
  const off = o.off || 0;
  for (let x = -300 + off; x < W + 400; x += 270) { ctx.beginPath(); ctx.moveTo(x, -400); ctx.lineTo(x, H + 400); ctx.stroke(); }
  for (let y = -300; y < H + 400; y += 270) { ctx.beginPath(); ctx.moveTo(-400, y); ctx.lineTo(W + 400, y); ctx.stroke(); }
  ctx.save(); ctx.globalAlpha = 0.7; ctx.fillStyle = PAT; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.restore();
}
function nightSky(t) {
  const g = ctx.createLinearGradient(0, -200, 0, H + 200); g.addColorStop(0, '#141B30'); g.addColorStop(1, '#2E3B5C');
  ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, H + 800);
  for (let i = 0; i < 90; i++) { const x = R2(i) * W, y = R2(i + 100) * H, tw = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7); ctx.fillStyle = `rgba(244,231,190,${0.25 + 0.5 * tw})`; ctx.beginPath(); ctx.arc(x, y, 2 + R2(i + 200) * 3, 0, TAU); ctx.fill(); }
}
function star4(x, y, r, rot, fill) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = fill; ctx.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.38 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill(); ctx.restore();
}
function star5(x, y, r, fill, rot = -Math.PI / 2) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = fill; ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill(); ctx.restore();
}

// ── the terrazzo star map floor (top-down). o: rot, circ 0..1 (crimson axis circle drawn), mark 0..1, hand 0..1, glow, t ─────
const STARS = Array.from({ length: 64 }, (_, i) => ({ a: R2(i + 1) * TAU, r: 0.10 + 0.84 * Math.sqrt(R2(i + 2)), s: 7 + R2(i + 3) * 15 }));
const PC = { x: 0.04, y: -0.14, r: 0.40 };           // the axis circle (centre and radius as a share of the disc radius)
const MARK = { a: -0.55, r: 0.66 };                    // the circled marker, angle and radius (turns with the disc)
function floorDisc(cx, cy, R, o = {}) {
  const t = o.t || 0, rot = o.rot ?? t * 0.28;
  ctx.save(); ctx.translate(cx, cy);
  piece(CIR(0, 0, R * 1.07), '#B8902F', 1.3);
  piece(CIR(0, 0, R * 1.02), '#8A6A2A', 0, false);
  piece(CIR(0, 0, R), NAVY, 0.4);
  // ring of tick marks (a clock rim) turning slowly the other way
  ctx.save(); ctx.rotate(-rot * 0.6);
  ctx.strokeStyle = 'rgba(244,231,190,0.55)'; ctx.lineCap = 'round';
  for (let i = 0; i < 72; i++) { const a = i / 72 * TAU, big = i % 6 === 0; ctx.lineWidth = big ? 6 : 3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * R * 0.90, Math.sin(a) * R * 0.90); ctx.lineTo(Math.cos(a) * R * (big ? 0.80 : 0.85), Math.sin(a) * R * (big ? 0.80 : 0.85)); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = 'rgba(244,231,190,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, R * 0.93, 0, TAU); ctx.stroke();
  // the star field turns
  ctx.save(); ctx.rotate(rot);
  for (const s of STARS) { const x = Math.cos(s.a) * s.r * R * 0.76, y = Math.sin(s.a) * s.r * R * 0.76; star4(x, y, s.r < 0.3 ? s.s * 0.8 : s.s, s.a, CREAM); }
  ctx.strokeStyle = 'rgba(244,231,190,0.5)'; ctx.lineWidth = 3; ctx.setLineDash([2, 10]); ctx.lineCap = 'round';
  [[3, 9, 14], [20, 27, 33, 40], [47, 52, 58]].forEach((grp) => { ctx.beginPath(); grp.forEach((k, j) => { const s = STARS[k], x = Math.cos(s.a) * s.r * R * 0.76, y = Math.sin(s.a) * s.r * R * 0.76; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); });
  ctx.setLineDash([]);
  // the axis circle with its own ticks
  const px = PC.x * R, py = PC.y * R, pr = PC.r * R;
  ctx.strokeStyle = 'rgba(244,231,190,0.45)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(px, py, pr, 0, TAU); ctx.stroke();
  for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(244,231,190,0.6)'; ctx.beginPath(); ctx.moveTo(px + Math.cos(a) * pr * 0.92, py + Math.sin(a) * pr * 0.92); ctx.lineTo(px + Math.cos(a) * pr * 1.08, py + Math.sin(a) * pr * 1.08); ctx.stroke(); }
  if ((o.circ || 0) > 0) { ctx.strokeStyle = '#E2574C'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(px, py, pr, -Math.PI / 2, -Math.PI / 2 + TAU * o.circ); ctx.stroke(); }
  star5(px, py, R * 0.05, GOLD);
  // planets
  [[0.72, 0.9, '#C98B55', 17], [0.80, 2.2, '#E2C27D', 22], [0.58, 3.7, '#8EB6C8', 15], [0.74, 4.8, '#C8574C', 16], [0.62, 5.7, '#D9C7A0', 13]].forEach(([r, a, c, s]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(Math.cos(a) * r * R, Math.sin(a) * r * R, s, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(255,250,240,0.6)'; ctx.lineWidth = 3; ctx.stroke(); });
  // the clock hand from the axis centre to the marker
  const mx = Math.cos(MARK.a) * MARK.r * R, my = Math.sin(MARK.a) * MARK.r * R;
  if ((o.hand || 0) > 0) { ctx.strokeStyle = CRIM; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(lerp(px, mx, o.hand), lerp(py, my, o.hand)); ctx.stroke(); }
  // one circled marker
  star5(mx, my, R * 0.075, '#F2C14E');
  const mk = o.mark ?? 1, pulse = 1 + 0.08 * Math.sin(t * 6);
  if (mk > 0) { ctx.strokeStyle = '#E2574C'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(mx, my, R * 0.13 * pulse, -Math.PI / 2, -Math.PI / 2 + TAU * mk); ctx.stroke(); }
  ctx.restore();
  if (o.glow) { const g = ctx.createRadialGradient(0, 0, R * 0.2, 0, 0, R); g.addColorStop(0, `rgba(255,236,170,${0.25 * o.glow})`); g.addColorStop(1, 'rgba(255,236,170,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill(); }
  ctx.restore();
}
/** where the marker is on screen (for rings, magnifier) */
function markerPos(cx, cy, R, rot) { const a = MARK.a + rot; return [cx + Math.cos(a) * MARK.r * R, cy + Math.sin(a) * MARK.r * R]; }

// ── a pair of paper shoes seen from above, walking over the floor ──────────
function shoes(x, y, t, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  [[-80, 0], [80, 1]].forEach(([dx, k]) => {
    const step = Math.sin(t * 5 + k * Math.PI) * 40; ctx.save(); ctx.translate(dx, step); ctx.rotate(dx < 0 ? -0.08 : 0.08);
    piece(ELL(0, 0, 54, 105), '#6B4A33', 1.1); piece(ELL(0, -40, 40, 50), '#85613F', 0.4, false); piece(ELL(0, 70, 36, 36), '#4A3122', 0, false);
    ctx.restore();
  });
  ctx.restore();
}

// ── Earth with a tilted axis that wobbles round a circle ───────────────────
function wobbleGlobe(x, y, s, t, o = {}) {
  const cx = x, cy = y - 360 * s, rx = 190 * s, ry = 70 * s, th = (o.th ?? t * 1.6);
  const tx = cx + Math.cos(th) * rx, ty = cy + Math.sin(th) * ry;
  ctx.save(); ctx.strokeStyle = CRIM; ctx.lineWidth = 8 * s; ctx.setLineDash([22, 16]); ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(62,44,30,0.55)'; ctx.lineWidth = 5 * s; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty); ctx.stroke();
  const tilt = Math.atan2(tx - x, y - ty);
  ctx.translate(x, y); ctx.rotate(tilt);
  const R = 170 * s;
  // axis line through the globe
  ctx.strokeStyle = INK; ctx.lineWidth = 9 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -R * 1.45); ctx.lineTo(0, R * 1.45); ctx.stroke();
  piece(CIR(0, 0, R), '#4C8FB8', 1.3);
  ctx.save(); ctx.clip(CIR(0, 0, R)); const sp = (t * 70) % (R * 2.6);
  for (const k of [0, 1]) { ctx.save(); ctx.translate(-sp + k * R * 2.6, 0);
    piece(POLY([[-110, -60], [-40, -110], [30, -70], [10, -10], [-50, 20], [-100, 0]].map(([a, b]) => [a * s, b * s])), '#6FA05A', 0, false);
    piece(POLY([[40, 20], [110, 0], [130, 60], [80, 120], [30, 90]].map(([a, b]) => [a * s, b * s])), '#6FA05A', 0, false); ctx.restore(); }
  const sh = ctx.createRadialGradient(-R * 0.35, -R * 0.35, R * 0.2, 0, 0, R); sh.addColorStop(0, 'rgba(255,255,255,0.18)'); sh.addColorStop(1, 'rgba(10,20,50,0.35)'); ctx.fillStyle = sh; ctx.fillRect(-R, -R, R * 2, R * 2); ctx.restore();
  star5(0, -R * 1.45, 26 * s, '#F2C14E');
  ctx.restore();
  star5(tx, ty, 18 * s, '#F2C14E'); ctx.save(); ctx.translate(0, 0); ctx.restore();
}

// ── the dam, a stack of paper layers ───────────────────────────────────────
function dam(x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  piece(POLY([[-760, 0], [-760, -420], [-560, -520], [-380, -330], [-300, 0]]), '#B07A4E', 1.4);
  piece(POLY([[760, 0], [760, -440], [560, -540], [380, -340], [300, 0]]), '#9C6842', 1.4);
  piece(POLY([[-520, -330], [-300, -250], [-300, 0], [-520, 0]]), '#4F8CA8', 0.6, false);
  for (let i = 0; i < 5; i++) { ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 4; const yy = -300 + i * 52 + Math.sin(t * 2 + i) * 3; ctx.beginPath(); ctx.moveTo(-500, yy); ctx.lineTo(-310, yy + 30); ctx.stroke(); }
  const p = new Path2D(); p.moveTo(-320, -330); p.quadraticCurveTo(0, -270, 320, -330); p.lineTo(260, 0); p.lineTo(-260, 0); p.closePath();
  piece(p, '#DCD6C6', 1.6);
  ctx.save(); ctx.clip(p); ctx.strokeStyle = 'rgba(120,110,90,0.35)'; ctx.lineWidth = 4;
  for (let i = 1; i < 7; i++) { ctx.beginPath(); ctx.moveTo(-340, -300 + i * 52); ctx.quadraticCurveTo(0, -240 + i * 52, 340, -300 + i * 52); ctx.stroke(); } ctx.restore();
  for (const dx of [-200, -100, 0, 100, 200]) piece(RR(dx - 14, -320 + Math.abs(dx) * 0.12, 28, 44, 6), '#C9C1AE', 0.4);
  ctx.restore();
}
function pyramid(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  piece(POLY([[-260, 0], [0, -300], [260, 0]]), '#E2C27D', 1.2);
  piece(POLY([[0, -300], [260, 0], [60, 0]]), '#C9A55C', 0, false);
  ctx.strokeStyle = 'rgba(120,90,40,0.35)'; ctx.lineWidth = 3; for (let i = 1; i < 6; i++) { const yy = -i * 50, w = 260 * (1 + yy / 300); ctx.beginPath(); ctx.moveTo(-w, yy); ctx.lineTo(w, yy); ctx.stroke(); }
  ctx.restore();
}
function magnifier(x, y, s, rot = 0.5) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  piece(RR(-14, 110, 28, 170, 12), '#6B4A33', 1);
  ctx.strokeStyle = '#B8902F'; ctx.lineWidth = 22; ctx.beginPath(); ctx.arc(0, 0, 120, 0, TAU); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.arc(0, 0, 112, 0, TAU); ctx.fill();
  ctx.restore();
}
function dust(t, n = 40, alpha = 0.5) { for (let i = 0; i < n; i++) { const x = ((R2(i) * W + t * (20 + R2(i + 9) * 40)) % (W + 100)) - 50, y = (R2(i + 50) * H + Math.sin(t + i) * 20); ctx.fillStyle = `rgba(255,248,225,${alpha * (0.3 + 0.5 * R2(i + 70))})`; ctx.beginPath(); ctx.arc(x, y, 2 + R2(i + 3) * 4, 0, TAU); ctx.fill(); } }
function skyRing(cx, cy, R, o = {}) {
  // the pole-star circle in the night sky: Polaris, Thuban and Vega sit on it; `at` = angle of the lit ring
  const pos = { thuban: D(-62), polaris: D(0), vega: D(165) };
  ctx.save(); ctx.translate(cx, cy);
  ctx.strokeStyle = 'rgba(244,231,190,0.5)'; ctx.lineWidth = 6; ctx.setLineDash([6, 16]); ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  const pt = (k) => [Math.sin(pos[k]) * R, -Math.cos(pos[k]) * R];
  for (const k of ['thuban', 'polaris', 'vega']) { const [x, y] = pt(k); star5(x, y, 44, k === 'polaris' ? '#F4E7BE' : '#C9B98A'); }
  const a = o.at ?? pos.polaris, lx = Math.sin(a) * R, ly = -Math.cos(a) * R;
  ctx.strokeStyle = '#E2574C'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(lx, ly, 72 + 5 * Math.sin((o.t || 0) * 6), 0, TAU); ctx.stroke();
  ctx.restore();
  return { pos, at: (k) => [cx + Math.sin(pos[k]) * R, cy - Math.cos(pos[k]) * R] };
}
const angOf = (a, b, k) => lerp(a, b, k);

// ═════════════════════════ THE SHOTS ═════════════════════════
export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, gain: 0.4, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  // word anchor relative to the shot start; if the voice transcript spelled a word differently, fall back to a share of the line
  const at = (w, i, fb = 0.5) => { try { return Wd(w, i) - cut(i); } catch (e) { return L(i) + (Le(i) - L(i)) * fb - cut(i); } };
  const tag = (lt, a, d = 0.3) => (lt > a ? eob(seg(lt, a, a + d)) : 0);
  const CX = 540;

  // 1 · hook: the plaza floor, already turning, one marker circled; feet walk over it
  { const st = cut(0), ck = at('clock', 0, 0.55), yr = at('years', 0, 0.85);
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.06, note: 'paper plaza floor from above, navy star map turning with one circled marker, paper shoes walking across it; hook text THE DATE IS HIDDEN', draw(lt, d, t) {
      plaza(t); floorDisc(CX, 840, 520, { t, mark: 1 }); shoes(CX, 1480, t, 0.85);
      const hk = lt < 2.4 ? 1 : Math.max(0, 1 - (lt - 2.4) / 0.2); label('THE DATE IS HIDDEN', CX, 215, hk, -0.03, 60, '#FBF6E8', CRIM);
      label('BUILT FOR 26,000 YEARS', CX, 215, Math.max(0, tag(lt, Math.max(ck, 2.7))), 0.03, 52);
    } });
    cue(st, 'slide', { dur: 0.9, gain: 0.35 }); cue(st + 2.6, 'pop', { gain: 0.35 }); cue(st + yr, 'thud', { gain: 0.45 }); }

  // 2 · how does a floor tell time when nothing ticks
  { const st = cut(1), fl = at('floor', 1, 0.3), ti = at('time', 1, 0.55), no = at('nothing', 1, 0.7);
    add({ id: 'S02', at: st, cam: [540, 860], zoom: 0.05, note: 'same floor, a frozen paper clock hand pair on top while the stars keep turning; HOW DOES A FLOOR TELL TIME, NOTHING TICKS', draw(lt, d, t) {
      plaza(t); floorDisc(CX, 840, 490, { t: t, mark: 1 });
      if (lt > ti - 0.2) { const k = eob(seg(lt, ti - 0.2, ti + 0.3)); ctx.save(); ctx.translate(CX, 840); ctx.scale(k, k);
        for (const [a, len, w] of [[D(-60), 220, 22], [D(70), 340, 14]]) { ctx.strokeStyle = 'rgba(244,231,190,0.95)'; ctx.lineWidth = w + 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len); ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len); ctx.stroke(); }
        pin(0, 0, 18); ctx.restore(); }
      label('HOW DOES A FLOOR TELL TIME?', CX, 215, tag(lt, fl), -0.03, 46);
      label('NOTHING TICKS', CX, 1470, tag(lt, no), 0.03, 64, '#FBF6E8', CRIM);
    } });
    cue(st, 'whoosh'); cue(st + fl, 'pop', { gain: 0.35 }); cue(st + ti, 'tock', { gain: 0.4 }); cue(st + no, 'thud', { gain: 0.45 }); }

  // 3 · Oskar Hansen's star map, the night the dam was dedicated
  { const st = cut(2), os = at('oskar', 2, 0.25), sc = at('sculptor', 2, 0.2), sh = at('showing', 2, 0.45), se = at('september', 2, 0.75), ni = at('night', 2, 0.55);
    add({ id: 'S03', at: st, cam: [540, 860], zoom: 0.05, note: 'paper dam above a tilted floor map, then the floor swings to top-down with sparkles and a gold ribbon with the date', draw(lt, d, t) {
      if (lt < sh - 0.1) {
        ctx.fillStyle = '#CFE3E8'; ctx.fillRect(-400, -400, W + 800, H + 800);
        for (let i = 0; i < 3; i++) { const x = ((i * 520 + t * 12) % 1500) - 200; piece(ELL(x, 300 + i * 70, 150, 42), '#F4F1E6', 0.3, false); }
        dam(CX, 860, 1.05, t);
        ctx.save(); ctx.beginPath(); ctx.rect(-400, 860, W + 800, H); ctx.clip(); plaza(t); ctx.restore();
        ctx.save(); ctx.translate(CX, 1250); ctx.scale(1, 0.46); floorDisc(0, 0, 520, { t, mark: 1 }); ctx.restore();
        label('OSKAR HANSEN', CX, 215, tag(lt, os), -0.03, 56); label('SCULPTOR', CX, 330, tag(lt, sc), 0.03, 46);
      } else {
        const k = eob(seg(lt, sh - 0.1, sh + 0.45)); plaza(t); floorDisc(CX, 860, 520 * (0.7 + 0.3 * k), { t, mark: 1, glow: 1 });
        for (let i = 0; i < 9; i++) { const a = i * 0.7 + t * 0.8, rr = 300 + 160 * Math.sin(t * 1.3 + i), tw = 0.5 + 0.5 * Math.sin(t * 5 + i * 2); star4(CX + Math.cos(a) * rr, 860 + Math.sin(a) * rr, 20 + 14 * tw, t, `rgba(255,236,170,${0.5 + 0.4 * tw})`); }
        ribbon('SEPT 30, 1935', CX, 230, tag(lt, se, 0.4), 78); label('THE NIGHT IT WAS DEDICATED', CX, 1500, tag(lt, ni), 0.03, 44);
      }
    } });
    cue(st, 'whoosh'); cue(st + os, 'pop', { gain: 0.35 }); cue(st + sh, 'sparkle', { dur: 1.0, gain: 0.35 }); cue(st + se, 'slam', { gain: 0.4 }); cue(st + ni, 'pop', { gain: 0.3 }); }

  // 4 · Earth wobbles on its tilted axis, one wobble about 26,000 years
  { const st = cut(3), cl = at('clever', 3, 0.1), wo = at('wobbles', 3, 0.35), ti = at('tilted', 3, 0.6), ab = at('about', 3, 0.8);
    add({ id: 'S04', at: st, cam: [540, 900], zoom: 0.05, note: 'night sky, a paper Earth turning while its tilted axis sweeps round a dashed circle; one wobble about 26,000 years', draw(lt, d, t) {
      nightSky(t); wobbleGlobe(CX, 1060, 1.6, t);
      label('THE CLEVER PART', CX, 215, tag(lt, cl) * (lt < wo ? 1 : 0), -0.03, 56); label('EARTH WOBBLES', CX, 215, tag(lt, wo), -0.03, 60, '#FBF6E8', CRIM);
      label('ON A TILTED AXIS', CX, 1390, tag(lt, ti), 0.03, 48); label('ONE WOBBLE: ABOUT 26,000 YEARS', CX, 1490, tag(lt, ab), -0.02, 40, '#FBF6E8', CRIM);
    } });
    cue(st, 'whoosh'); cue(st + wo, 'boing', { gain: 0.3 }); cue(st + ti, 'pop', { gain: 0.3 }); cue(st + ab, 'thud', { gain: 0.45 }); }

  // 5 · Hansen marked that circle in the floor: the stars against it work like a clock face
  { const st = cut(4), ma = at('marked', 4, 0.15), ci = at('circle', 4, 0.3), sta = at('stars', 4, 0.55), cf = at('clock', 4, 0.75);
    add({ id: 'S05', at: st, cam: [540, 860], zoom: 0.03, note: 'top-down floor pushes in; a crimson circle draws round the axis ring, then a crimson hand sweeps from its centre to the circled marker like a clock hand', draw(lt, d, t) {
      plaza(t); const z = lerp(1, 1.3, eio(seg(lt, ma - 0.2, cf + 0.8)));
      ctx.save(); ctx.translate(CX, 860); ctx.scale(z, z); ctx.translate(-CX, -860);
      floorDisc(CX, 860, 520, { t, mark: 1, circ: eio(seg(lt, ma, ma + 1.3)), hand: eio(seg(lt, cf - 0.1, cf + 0.7)) }); ctx.restore();
      label('HANSEN MARKED A CIRCLE', CX, 215, tag(lt, ma), -0.03, 46); label('STARS AGAINST IT', 330, 1450, tag(lt, sta), -0.03, 42);
      label('A CLOCK FACE', 700, 1360, tag(lt, cf), 0.03, 58, '#FBF6E8', CRIM);
    } });
    cue(st, 'whoosh'); cue(st + ma + 0.2, 'sizzle', { dur: 1.2, gain: 0.25 }); cue(st + sta, 'pop', { gain: 0.3 }); cue(st + cf, 'tock', { gain: 0.4 }); cue(st + cf + 0.5, 'thud', { gain: 0.4 }); }

  // 6 · far future: someone reads the floor, Long Now says within a day
  { const st = cut(5), fa = at('far', 5, 0.15), fi = at('finished', 5, 0.55), lo = at('long', 5, 0.7), wi = at('within', 5, 0.85);
    add({ id: 'S06', at: st, cam: [540, 900], zoom: 0.05, note: 'dusty night, the floor glowing; a paper magnifier follows the circled marker; FAR FUTURE, then a gold ribbon WITHIN A DAY and a Long Now slip', draw(lt, d, t) {
      nightSky(t); const R = 430, cy = 960; floorDisc(CX, cy, R, { t, mark: 1, glow: 1, hand: 1 });
      const [mx, my] = markerPos(CX, cy, R, t * 0.28); const k = eob(seg(lt, fa, fa + 0.5)); if (k > 0) magnifier(mx + 30, my + 40, 1.15 * k, 0.6);
      dust(t, 40, 0.5);
      label('THE FAR FUTURE', CX, 215, tag(lt, fa), -0.03, 58); label('WHEN WAS IT FINISHED?', CX, 1450, tag(lt, fi) * (lt < lo ? 1 : 0), 0.03, 46);
      ribbon('WITHIN A DAY', CX, 1480, tag(lt, wi, 0.4), 70); label('LONG NOW SAYS', CX, 1340, tag(lt, lo), -0.03, 44);
    } });
    cue(st, 'whoosh'); cue(st + fa, 'sparkle', { dur: 1.0, gain: 0.3 }); cue(st + fi, 'pop', { gain: 0.3 }); cue(st + lo, 'pop', { gain: 0.3 }); cue(st + wi, 'slam', { gain: 0.4 }); }

  // 7 · the wobble moves the North Star: Polaris today, Thuban in Egypt's pyramid days
  { const st = cut(6), no = at('north', 6, 0.15), po = at('polaris', 6, 0.4), th = at('thuban', 6, 0.6), eg = at('egypt', 6, 0.75), gp = at('pyramid', 6, 0.95);
    add({ id: 'S07', at: st, cam: [540, 800], zoom: 0.05, note: 'night sky with the dashed pole star circle: lit ring on Polaris, then it slides back along the circle to Thuban while a paper pyramid rises', draw(lt, d, t) {
      nightSky(t);
      const a = lerp(0, D(-62), eio(seg(lt, th - 0.1, th + 0.8))); const ring = skyRing(CX, 760, 400, { at: a, t });
      const pk = eob(seg(lt, eg - 0.2, eg + 0.5)); if (pk > 0.02) pyramid(CX, 1480 + (1 - pk) * 300, 1.0);
      label('THE NORTH STAR MOVES', CX, 205, tag(lt, no), -0.03, 52);
      label('TODAY: POLARIS', CX + 300, 470, tag(lt, po) * (lt < th ? 1 : 0), 0.03, 44);
      const [tx, ty] = ring.at('thuban'); label('THUBAN', tx + 130, ty - 100, tag(lt, th), -0.03, 46, '#FBF6E8', CRIM);
      label('GREAT PYRAMID', CX, 1440, tag(lt, gp), 0.03, 50);
    } });
    cue(st, 'whoosh'); cue(st + no, 'pop', { gain: 0.3 }); cue(st + po, 'tock', { gain: 0.35 }); cue(st + th, 'slide', { dur: 0.8, gain: 0.35 }); cue(st + eg, 'plop', { gain: 0.45 }); cue(st + gp, 'thud', { gain: 0.4 }); }

  // 8 · and it marks Vega, our North Star in about 12,000 years
  { const st = cut(7), ve = at('vega', 7, 0.2), no = at('north', 7, 0.5), ab = at('about', 7, 0.75);
    add({ id: 'S08', at: st, cam: [540, 800], zoom: 0.05, note: 'same night sky circle, the lit ring slides from Polaris round to Vega at the bottom; VEGA, IN ABOUT 12,000 YEARS', draw(lt, d, t) {
      nightSky(t);
      const a = lerp(D(-62), D(165), eio(seg(lt, ve - 0.1, ve + 1.2))); const ring = skyRing(CX, 760, 400, { at: a, t });
      const [vx, vy] = ring.at('vega'); label('VEGA', vx + 60, vy + 110, tag(lt, ve), -0.03, 64, '#FBF6E8', CRIM);
      label('OUR NORTH STAR', CX, 205, tag(lt, no), -0.03, 52); label('IN ABOUT 12,000 YEARS', CX, 1400, tag(lt, ab), 0.03, 50);
    } });
    cue(st, 'whoosh'); cue(st + ve, 'slide', { dur: 1.0, gain: 0.35 }); cue(st + no, 'pop', { gain: 0.3 }); cue(st + ab, 'thud', { gain: 0.45 }); }

  // 9 · the dam will likely stand hundreds of thousands of years, so the clock may get read; back to the floor
  { const st = cut(8), li = at('likely', 8, 0.2), st2 = at('standing', 8, 0.3), hu = at('hundreds', 8, 0.4), cl = at('clock', 8, 0.65), re = at('read', 8, 0.95);
    add({ id: 'S09', at: st, cam: [540, 860], zoom: 0.05, note: 'paper dam with a timeline of ticks sliding past (years passing), then the floor returns turning with its circled marker, READY TO BE READ', draw(lt, d, t) {
      if (lt < cl - 0.15) {
        ctx.fillStyle = '#CFE3E8'; ctx.fillRect(-400, -400, W + 800, H + 800);
        for (let i = 0; i < 3; i++) { const x = ((i * 520 + t * 14) % 1500) - 200; piece(ELL(x, 360 + i * 60, 150, 42), '#F4F1E6', 0.3, false); }
        dam(CX, 1080, 1.0, t);
        const off = (t * 220) % 120; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-100, 1360); ctx.lineTo(W + 100, 1360); ctx.stroke();
        for (let x = -120; x < W + 140; x += 120) { ctx.beginPath(); ctx.moveTo(x - off, 1340); ctx.lineTo(x - off, 1380); ctx.stroke(); }
        label('MAJOR PARTS OF THE DAM', CX, 205, tag(lt, 0.2), -0.03, 46); label('LIKELY STILL STANDING', CX, 320, tag(lt, li), 0.03, 50, '#FBF6E8', CRIM);
        label('HUNDREDS OF THOUSANDS OF YEARS', CX, 1470, tag(lt, hu), -0.02, 38);
      } else {
        const k = eob(seg(lt, cl - 0.15, cl + 0.5)); plaza(t); floorDisc(CX, 840, 520 * (0.75 + 0.25 * k), { t, mark: 1, hand: 1 });
        label('A CLOCK WAITING TO BE READ', CX, 215, tag(lt, cl + 0.1), -0.03, 44);
      }
    } });
    cue(st, 'whoosh'); cue(st + li, 'pop', { gain: 0.3 }); cue(st + hu, 'slide', { dur: 1.0, gain: 0.3 }); cue(st + cl - 0.1, 'whoosh', { gain: 0.35 }); cue(st + re, 'tock', { gain: 0.4 }); }

  return { shots: S, cues: CUES };
}
