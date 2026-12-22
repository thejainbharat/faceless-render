// THE GIANT RING OF ANTS NOBODY LED : paper cut-out animation (Fold & Find Out). Top-down paper army ants, spiral and ring mills, a paper naturalist for scale.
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
const view = (cx, cy, z) => { ctx.translate(540, 820); ctx.scale(z, z); ctx.translate(-cx, -cy); };
const R2 = (i) => { const v = Math.sin(i * 91.7 + 17.3) * 43758.5453; return v - Math.floor(v); };
function stroke(pts, col, w, close = false) { ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); if (close) ctx.closePath(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
function curve(x0, y0, cx, cy, x1, y1, col, w) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke(); }
function plain(col) { ctx.fillStyle = col; ctx.fillRect(-600, -600, W + 1200, H + 1200); if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = PAT; ctx.fillRect(-600, -600, W + 1200, H + 1200); ctx.restore(); }

// ═══════════════ ANT MILL video: kit + shots ═══════════════
const GOLD = '#E3B341', CRIM = '#C8322B', CREAM = '#FBF6E8', INK = '#3A2A1E';
const ANT = { b: '#A24528', d: '#6A2816', hi: 'rgba(255,200,160,0.35)' };
const flat = (p, fill) => { ctx.fillStyle = fill; ctx.fill(p); };

// leaf-litter jungle floor seen from above (slow drift)
function floorBG(t, o = {}) {
  plain(o.col || '#4C3B28');
  const cols = ['#5E7A3A', '#7A5A32', '#8A6C3E', '#3F5A2C', '#6E5A36', '#4F7A44'];
  for (let i = 0; i < 26; i++) {
    const x = (R2(i) * 1500 - 210 + t * (4 + R2(i + 1) * 6)) % 1500 - 210, y = R2(i + 2) * 2100 - 100, s = 0.8 + R2(i + 3) * 1.1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(R2(i + 4) * TAU + Math.sin(t * 0.2 + i) * 0.05); ctx.scale(s, s);
    piece(leafP(150, 55), cols[i % cols.length], 0.5); stroke([[0, 0], [150, 0]], 'rgba(30,25,10,0.35)', 3); ctx.restore();
  }
  const g = ctx.createRadialGradient(540, 900, 300, 540, 900, 1300); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,6,0,0.55)'); ctx.fillStyle = g; ctx.fillRect(-600, -600, W + 1200, H + 1200);
}
function leafP(len, w) { const p = new Path2D(); p.moveTo(0, 0); p.bezierCurveTo(len * 0.25, -w, len * 0.7, -w * 0.9, len, 0); p.bezierCurveTo(len * 0.7, w * 0.9, len * 0.25, w, 0, 0); p.closePath(); return p; }

// jungle side view: layered paper foliage behind a ground plane
function jungleBG(t) {
  const g = ctx.createLinearGradient(0, 0, 0, 1000); g.addColorStop(0, '#2E6A4A'); g.addColorStop(1, '#1C4430'); ctx.fillStyle = g; ctx.fillRect(-600, -600, W + 1200, 1700);
  if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.4; ctx.fillStyle = PAT; ctx.fillRect(-600, -600, W + 1200, 1700); ctx.restore();
  const layers = [['#1F5236', 0.4, 120], ['#2A6B44', 0.7, 80], ['#3A8650', 1.0, 50]];
  layers.forEach(([c, k, amp], li) => {
    for (let i = 0; i < 9; i++) { const x = i * 150 - 40 + Math.sin(t * 0.4 + i + li) * 14 * k, y = 120 + li * 190 + R2(i + li * 7) * 120; ctx.save(); ctx.translate(x, y); ctx.rotate(1.25 + R2(i + li) * 0.5); piece(leafP(520 * k + 100, 80 * k + 30), c, 0.6); ctx.restore(); }
  });
  piece(POLY([[-600, 1020], [300, 990], [800, 1010], [W + 600, 985], [W + 600, H + 600], [-600, H + 600]]), '#6B4E30', 0.8, false);
  ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = PAT; ctx.fillRect(-600, 1000, W + 1200, 1600); ctx.restore();
}

// top-down army ant, facing +x. s = scale (length about 150 s), rot = heading, o: t phase, lite, tint
function antTop(x, y, s, rot, o = {}) {
  const t = o.t || 0, ph = o.ph || 0, walk = o.walk ?? 1, lite = !!o.lite;
  const col = o.col || ANT.b, dk = o.dk || ANT.d;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const lw = lite ? 9 : 7;
  for (let k = 0; k < 3; k++) for (const sd of [-1, 1]) {
    const sw = Math.sin(t * 11 + ph + k * 2.1 + (sd > 0 ? Math.PI : 0)) * walk;
    const bx = 22 - k * 14, by = sd * 7, kx = bx + (k - 1) * 12 + sw * 9, ky = by + sd * (30 + k * 3), fx = kx + (k === 0 ? 22 : k === 1 ? 2 : -24) + sw * 13, fy = ky + sd * 24;
    stroke([[bx, by], [kx, ky], [fx, fy]], dk, lw);
  }
  for (const sd of [-1, 1]) { const sw = Math.sin(t * 7 + ph + sd) * 5 * walk; stroke([[62, sd * 6], [84, sd * 20 + sw], [106, sd * 12 + sw]], dk, lite ? 6 : 5); }
  const gast = ELL(-40, 0, 42, 23), thor = ELL(12, 0, 27, 12.5), head = ELL(54, 0, 21, 18);
  if (lite) { flat(gast, col); flat(thor, col); flat(head, col); flat(CIR(-6, 0, 7), dk); }
  else { piece(gast, col, 0.5); piece(CIR(-6, 0, 7), dk, 0.2, false); piece(thor, col, 0.4); piece(head, col, 0.4); }
  if (!lite) {
    for (let k = 0; k < 4; k++) stroke([[-62 + k * 16, -17 + Math.abs(k - 1.5) * 3], [-62 + k * 16, 17 - Math.abs(k - 1.5) * 3]], dk, 3);
    ctx.fillStyle = ANT.hi; ctx.fill(ELL(-44, -8, 26, 7)); ctx.fill(ELL(8, -4, 14, 4));
    for (const sd of [-1, 1]) { stroke([[70, sd * 7], [86, sd * 9], [92, sd * 3]], '#3A160C', 4); flat(CIR(62, sd * 11, 3.5), '#F3E0C0'); }
  }
  ctx.restore();
}
// a tiny top-down paper person (shoulders, head, hat)
function personTop(x, y, s, rot, col = '#3A7BD5') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  flat(ELL(0, 0, 8, 19), col); flat(CIR(1, 0, 10), '#EDBB93'); flat(ELL(0, 0, 11.5, 11.5), 'rgba(0,0,0,0)'); flat(CIR(0, 0, 8), '#7A5A32');
  ctx.restore();
}
// paper man (front view) with pith helmet; h = height in px, feet at (x, y)
function man(x, y, h, o = {}) {
  const s = h / 520, w = Math.sin((o.t || 0) * 6) * (o.walk ? 1 : 0);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  piece(RR(-46, -240 + 0, 40, 250, 14), '#4A5668', 0.5); piece(RR(6 + w * 4, -240, 40, 250, 14), '#4A5668', 0.5);
  piece(ELL(-26, 10, 34, 14), '#2B1D17', 0.3); piece(ELL(26, 10, 34, 14), '#2B1D17', 0.3);
  piece(RR(-82, -440, 164, 220, 40), '#B7A27A', 0.7);
  piece(RR(-118, -430, 40, 190 + w * 10, 18), '#B7A27A', 0.5); piece(RR(78, -430, 40, 190 - w * 10, 18), '#B7A27A', 0.5);
  piece(CIR(-98, -236 + w * 8, 22), '#EDBB93', 0.3); piece(CIR(98, -236 - w * 8, 22), '#EDBB93', 0.3);
  piece(RR(-18, -468, 36, 40, 10), '#D99E76', 0.3);
  piece(ELL(0, -520, 46, 54), '#EDBB93', 0.6);
  piece(ELL(0, -566, 92, 22), '#E8DAC0', 0.6); piece(ELL(0, -592, 64, 46), '#EFE4CC', 0.7);
  ctx.fillStyle = '#2B1D17'; ctx.fillRect(-24, -526, 10, 14); ctx.fillRect(14, -526, 10, 14);
  ctx.strokeStyle = '#7A3A2E'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-14, -494); ctx.quadraticCurveTo(0, -484, 14, -494); ctx.stroke();
  ctx.restore();
}
function clock(x, y, r, hrs, k = 1) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  piece(CIR(0, 0, r + 16), '#B8902F', 0.8); piece(CIR(0, 0, r), CREAM, 0.2, false);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; stroke([[Math.sin(a) * r * 0.82, -Math.cos(a) * r * 0.82], [Math.sin(a) * r * 0.94, -Math.cos(a) * r * 0.94]], INK, i % 3 ? 4 : 8); }
  const ah = hrs / 12 * TAU, am = hrs * TAU;
  stroke([[0, 0], [Math.sin(ah) * r * 0.5, -Math.cos(ah) * r * 0.5]], INK, 12); stroke([[0, 0], [Math.sin(am) * r * 0.78, -Math.cos(am) * r * 0.78]], CRIM, 7);
  flat(CIR(0, 0, 9), INK); ctx.restore();
}
function wheel(x, y, r, k) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 10; ctx.strokeStyle = '#2E3440'; ctx.lineWidth = r * 0.22; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); ctx.restore();
  for (const a of [Math.PI / 2, Math.PI * 7 / 6, Math.PI * 11 / 6]) stroke([[0, 0], [Math.cos(a) * r, Math.sin(a) * r]], '#3E4452', r * 0.16);
  piece(CIR(0, 0, r * 0.22), '#B8902F', 0.4); ctx.restore();
}
function xmark(x, y, s, a = 1) { if (s <= 0) return; ctx.save(); ctx.globalAlpha = a; redX(x, y, s); ctx.restore(); }
function qmark(x, y, s, rot = 0) { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); piece(CIR(0, 0, 40), GOLD, 0.7); ctx.fillStyle = INK; ctx.font = `700 64px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 0, 4); ctx.restore(); }
function ribbonT(text, x, y, sc) { if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(-0.04); ctx.scale(sc, sc); ctx.font = `700 110px ${SERIF}`; const w = ctx.measureText(text).width + 120; const p = POLY([[-w / 2, -70], [w / 2, -70], [w / 2 - 30, 0], [w / 2, 70], [-w / 2, 70], [-w / 2 + 30, 0]]); piece(p, GOLD, 0.9); ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 8); ctx.restore(); }
function curveArrow(cx, cy, r, a0, a1, col = CREAM, w = 14) {
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1); ctx.stroke();
  const x = cx + Math.cos(a1) * r, y = cy + Math.sin(a1) * r, d = a1 + Math.PI / 2; ctx.translate(x, y); ctx.rotate(d); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(-24, 14); ctx.lineTo(24, 14); ctx.closePath(); ctx.fill(); ctx.restore();
}
// ants on a ring (ellipse allowed). th0 = angle offset. Returns nothing. ants move anticlockwise (screen)
function ringAnts(cx, cy, rx, ry, n, th0, s, t, o = {}) {
  for (let i = 0; i < n; i++) {
    const th = th0 + i / n * TAU, px = cx + Math.cos(th) * rx, py = cy + Math.sin(th) * ry;
    const hd = Math.atan2(Math.cos(th) * ry, -Math.sin(th) * rx) * (o.rev ? 1 : 1);
    const k = o.persp ? 0.75 + 0.25 * (Math.sin(th) + 1) / 2 : 1;
    if (o.skip && o.skip(i)) continue;
    antTop(px, py, s * k, o.rev ? hd + Math.PI : hd, { t, ph: i * 1.7, lite: o.lite ?? true, col: o.col, dk: o.dk, walk: o.walk ?? 1 });
  }
}
// spiral mill: tightening spiral of ants (rigid rotation)
function spiral(cx, cy, R0, R1, turns, n, th0, s, t, o = {}) {
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), th = th0 + u * turns * TAU, r = R0 + (R1 - R0) * u;
    const dr = (R1 - R0), dth = turns * TAU;
    const hx = dr * Math.cos(th) - r * dth * Math.sin(th), hy = dr * Math.sin(th) + r * dth * Math.cos(th);
    antTop(cx + Math.cos(th) * r, cy + Math.sin(th) * r, s * (o.sk ? o.sk(u) : 1), Math.atan2(hy, hx) * 1 + (dth > 0 ? 0 : Math.PI), { t, ph: i * 1.3, lite: true, col: o.col, dk: o.dk });
  }
}
const mixC = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };
const bez = (p0, p1, p2, p3, u) => { const v = 1 - u; return [0, 1].map((k) => v * v * v * p0[k] + 3 * v * v * u * p1[k] + 3 * v * u * u * p2[k] + u * u * u * p3[k]); };
const TR = [[160, 1700], [980, 1300], [60, 760], [860, 200]];
const trailAt = (u) => { const a = bez(...TR, u), b = bez(...TR, Math.min(1, u + 0.01)), c = bez(...TR, Math.max(0, u - 0.01)); return [a[0], a[1], Math.atan2(b[1] - c[1], b[0] - c[0])]; };
function trailDots(u0, u1, t, a = 1) {
  ctx.save(); ctx.globalAlpha = a;
  for (let u = u0; u < u1; u += 0.014) { const [x, y] = trailAt(u); const k = 0.7 + 0.3 * Math.sin(t * 5 + u * 60); ctx.fillStyle = 'rgba(255,170,60,0.28)'; ctx.beginPath(); ctx.arc(x, y, 20 * k, 0, TAU); ctx.fill(); ctx.fillStyle = '#F5A33A'; ctx.beginPath(); ctx.arc(x, y, 8, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function scentWisps(x, y, t, n = 3) { ctx.save(); ctx.strokeStyle = 'rgba(255,200,110,0.75)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (let i = 0; i < n; i++) { const u = (t * 0.9 + i / n) % 1; ctx.globalAlpha = Math.sin(u * Math.PI); const yy = y - 20 - u * 70, xx = x + (i - 1) * 24 + Math.sin(u * 9 + i) * 8; ctx.beginPath(); ctx.moveTo(xx, yy + 22); ctx.quadraticCurveTo(xx + 10, yy + 11, xx, yy); ctx.quadraticCurveTo(xx - 10, yy - 11, xx, yy - 22); ctx.stroke(); } ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (w, i) => Wd(w, i) - cut(i);
  const tag = (lt, a, d = 0.3) => (lt > a ? eob(seg(lt, a, a + d)) : 0);
  const CX = 540, CY = 840;

  // 0 · hook: a huge spiral of ants from above, a tiny person beside it
  { const st = cut(0), lp = at('loop', 0), ld = at('leader', 0);
    add({ id: 'S00', at: st, cam: [540, 840], zoom: 0.08, note: 'frame 0: paper army ants already marching in a huge tightening spiral from above, a tiny paper person with a red ring beside it for scale; hook text A LOOP WITH NO LEADER', draw(lt, d, t) {
      floorBG(t); spiral(CX, CY, 500, 70, 3.1, 230, t * 0.55, 0.19, t);
      personTop(CX + 585, CY + 360, 0.9, 0.5);
      ctx.save(); ctx.strokeStyle = CRIM; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(CX + 585, CY + 360, 34 + Math.sin(t * 6) * 4, 0, TAU); ctx.stroke(); ctx.restore();
      label('A LOOP WITH NO LEADER', 540, 250, 1, -0.03, 60);
    } });
    cue(st, 'sizzle', { dur: 1.6, gain: 0.25 }); cue(st + lp, 'pop', { gain: 0.45 }); cue(st + ld, 'tock', { gain: 0.4 }); }

  // 1 · 1921, William Beebe comes across a ring of army ants
  { const st = cut(1), yr = at('1921', 1), be = at('beebe', 1), ac = at('across', 1), ri = at('ring', 1);
    add({ id: 'S01', at: st, cam: [540, 840], zoom: 0.07, note: 'jungle in layered paper; a paper naturalist in a pith helmet walks in from the left with the 1921 ribbon; on the ground ahead a big ring of marching ants', draw(lt, d, t) {
      jungleBG(t);
      ringAnts(740, 1190, 420, 120, 64, t * 0.5, 0.17, t, { persp: true });
      man(lerp(-120, 250, eio(seg(lt, 0, ac + 0.2))), 1330, 640, { t, walk: lt < ac + 0.2 });
      ribbonT('1921', 540, 250, tag(lt, yr, 0.35));
      label('WILLIAM BEEBE', 270, 1700, tag(lt, be), -0.03, 46); label('A RING OF ARMY ANTS', 740, 1790, tag(lt, ri), 0.03, 46, CREAM, CRIM);
    } });
    cue(st, 'whoosh'); cue(st + yr, 'pop'); cue(st + be, 'tock', { gain: 0.4 }); cue(st + ri, 'slide', { dur: 0.7, gain: 0.35 }); }

  // 2 · reported as about 370 meters around, a person for scale
  { const st = cut(2), rp = at('reported', 2), me = at('370', 2), pe = at('person', 2), sc = at('scale', 2);
    add({ id: 'S02', at: st, cam: [540, 880], zoom: 0.05, note: 'pulled back: the ring is huge on the ground, a tiny paper man stands at its edge with a red ring; a dimension arc labelled ABOUT 370 METERS AROUND', draw(lt, d, t) {
      jungleBG(t); const k = eio(seg(lt, 0, me + 0.6)), rx = lerp(260, 500, k), ry = lerp(80, 190, k);
      ringAnts(540, 1130, rx, ry, 100, t * 0.4, lerp(0.1, 0.14, k), t, { persp: true });
      const mx = 540 - rx - 60 + 30, my = 1215; man(mx, my, 70, {}); 
      if (lt > pe - 0.2) { ctx.save(); ctx.strokeStyle = CRIM; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(mx, my - 36, 60 * eob(seg(lt, pe - 0.2, pe + 0.2)), 0, TAU); ctx.stroke(); ctx.restore(); }
      if (lt > me - 0.2) curveArrow(540, 1130, rx + 50, Math.PI * 0.05, Math.PI * 0.95, GOLD, 10);
      label('REPORTED BY BEEBE, 1921', 540, 250, tag(lt, rp), -0.03, 52); label('ABOUT 370 METERS AROUND', 540, 1650, tag(lt, me), 0.02, 52, CREAM, CRIM); label('A PERSON, FOR SCALE', 330, 1480, tag(lt, pe), -0.04, 44);
    } });
    cue(st, 'whoosh'); cue(st + rp, 'pop', { gain: 0.45 }); cue(st + me, 'zip', { gain: 0.45 }); cue(st + pe, 'plop', { gain: 0.4 }); cue(st + sc, 'tock', { gain: 0.4 }); }

  // 3 · each ant needs about two and a half hours to go around once
  { const st = cut(3), tw = at('two', 3), ho = at('hours', 3), on = at('once', 3), dur = Math.max(1.2, on + 0.5 - tw);
    add({ id: 'S03', at: st, cam: [540, 880], zoom: 0.05, note: 'one ant glows gold and walks one lap of the big ring while a paper clock sweeps to two and a half hours', draw(lt, d, t) {
      jungleBG(t); const rx = 500, ry = 190, c = 1130;
      ringAnts(540, c, rx, ry, 70, t * 0.4, 0.13, t, { persp: true, col: '#7C3A22', dk: '#4F2112' });
      const u = eio(seg(lt, tw - 0.1, tw + dur)), th = Math.PI * 0.5 + u * TAU * 1.0;
      const px = 540 + Math.cos(th) * rx, py = c + Math.sin(th) * ry;
      ctx.save(); ctx.fillStyle = 'rgba(255,220,90,0.35)'; ctx.beginPath(); ctx.arc(px, py, 70, 0, TAU); ctx.fill(); ctx.restore();
      antTop(px, py, 0.32, Math.atan2(Math.cos(th) * ry, -Math.sin(th) * rx), { t, col: '#C8582F', dk: '#7A2A14' });
      clock(820, 470, 140, 2.5 * u, tag(lt, 0.0 + Math.max(0, tw - 0.5)));
      label('ABOUT 2.5 HOURS A LAP', 540, 250, tag(lt, ho - 0.2), -0.03, 54, CREAM, CRIM);
    } });
    cue(st, 'whoosh'); cue(st + tw - 0.4, 'pop', { gain: 0.45 }); cue(st + tw, 'tock', { gain: 0.35 }); cue(st + ho + 0.4, 'zip', { gain: 0.35 }); cue(st + on, 'plop', { gain: 0.4 }); }

  // 4 · army ants follow a scent trail left by the ants ahead
  { const st = cut(4), sc = at('scent', 4), ah = at('ahead', 4);
    add({ id: 'S04', at: st, cam: [540, 880], zoom: 0.06, note: 'top-down: a file of big paper army ants walks along a glowing orange scent trail, wisps rising from the trail', draw(lt, d, t) {
      floorBG(t); trailDots(0, Math.min(1, 0.05 + lt * 0.35 + 0.3), t);
      for (let i = 0; i < 9; i++) { const u = ((i * 0.115 + t * 0.07) % 1.1) - 0.05; if (u < 0 || u > 1) continue; const [x, y, a] = trailAt(u); antTop(x, y, 0.42, a, { t, ph: i }); if (i % 3 === 0) scentWisps(x - Math.cos(a) * 70, y - Math.sin(a) * 70, t + i, 2); }
      label('A SCENT TRAIL', 300, 250, tag(lt, sc), -0.04, 56, CREAM, '#C8731B'); label('LEFT BY THE ANTS AHEAD', 700, 1700, tag(lt, ah), 0.03, 44);
    } });
    cue(st, 'whoosh'); cue(st + sc, 'sparkle', { dur: 0.7, gain: 0.3 }); cue(st + ah, 'tock', { gain: 0.4 }); }

  // 5 · some get separated and lose the trail
  { const st = cut(5), se = at('separated', 5), lo = at('lose', 5);
    add({ id: 'S05', at: st, cam: [540, 880], zoom: 0.06, note: 'same trail: a big leaf drops across it and cuts it; three ants on the far side stop, turn about and wander off the trail with question marks', draw(lt, d, t) {
      floorBG(t); const lk = eio(seg(lt, se - 0.3, se + 0.5)), gap0 = 0.42, gap1 = 0.6;
      trailDots(0, gap0, t); trailDots(gap1, 1, t, 1 - 0.7 * seg(lt, lo, lo + 0.8)); trailDots(gap0, gap1, t, 0);
      for (let i = 0; i < 5; i++) { const u = ((i * 0.09 + t * 0.07) % 0.42); const [x, y, a] = trailAt(u); antTop(x, y, 0.42, a, { t, ph: i, walk: lt > lo ? 0.3 : 1 }); }
      for (let i = 0; i < 3; i++) { const u = gap1 + 0.04 + i * 0.07, [x, y, a] = trailAt(u), w = seg(lt, se - 0.2, se + 0.9), ang = a + Math.sin(t * 2 + i) * 1.6 * w; antTop(x + Math.cos(t + i) * 40 * w, y + Math.sin(t * 1.2 + i * 2) * 50 * w, 0.42, ang, { t, ph: i + 3, walk: w > 0 ? 0.8 : 1 }); if (lt > lo - 0.1) qmark(x + 70, y - 60 - i * 6, 0.7 * eob(seg(lt, lo - 0.1 + i * 0.12, lo + 0.25 + i * 0.12)), 0.2 * (i - 1)); }
      const [lx, ly] = trailAt(0.51); ctx.save(); ctx.translate(lerp(lx + 900, lx, lk), ly); ctx.rotate(0.6); ctx.scale(2.3, 2.3); if (lk > 0) piece(leafP(260, 90), '#5E8A3C', 1); ctx.restore();
      label('SEPARATED', 300, 250, tag(lt, se), -0.04, 62, CREAM, CRIM); label('LOST THE TRAIL', 640, 1700, tag(lt, lo), 0.03, 52);
    } });
    cue(st, 'whoosh'); cue(st + se - 0.2, 'thud', { gain: 0.45 }); cue(st + lo, 'boing', { gain: 0.35 }); }

  // 6 · each ant follows the one in front, the front ends up following the back
  { const st = cut(6), fo = at('follows', 6), fr = at('front', 6), en = at('end', 6), bk = at('back', 6);
    add({ id: 'S06', at: st, cam: [540, 840], zoom: 0.05, note: 'a chain of big ants nose to tail curls round; the front ant turns back and its nose meets the tail ant, closing a circle with an arrow', draw(lt, d, t) {
      floorBG(t); const R = 330, n = 14, step = lerp(14, 25.5, eio(seg(lt, fr - 0.3, bk + 0.2))) * Math.PI / 180, base = t * 0.55 + (-Math.PI / 2 - 0.4);
      for (let i = n - 1; i >= 0; i--) { const th = base - i * step, hd = th + Math.PI / 2; antTop(CX + Math.cos(th) * R, CY + Math.sin(th) * R, 0.4, hd, { t, ph: i * 1.7 }); }
      if (lt > fo) { const th = base - 3 * step; ctx.save(); ctx.globalAlpha = tag(lt, fo, 0.2); ctx.strokeStyle = GOLD; ctx.lineWidth = 8; ctx.setLineDash([16, 14]); const ax = CX + Math.cos(th) * R, ay = CY + Math.sin(th) * R; ctx.beginPath(); ctx.arc(CX + Math.cos(base - 4 * step) * R, CY + Math.sin(base - 4 * step) * R, 70, 0, TAU); ctx.stroke(); ctx.restore(); }
      if (lt > en) curveArrow(CX, CY, R + 110, base - 0.2, base + 1.4, GOLD, 12);
      label('FOLLOW THE ANT IN FRONT', 540, 250, tag(lt, fo), -0.03, 52); label('THE FRONT FOLLOWS THE BACK', 540, 1700, tag(lt, en), 0.03, 48, CREAM, CRIM);
    } });
    cue(st, 'whoosh'); cue(st + fo, 'pop', { gain: 0.45 }); cue(st + fr + 0.1, 'tock', { gain: 0.35 }); cue(st + en, 'slide', { dur: 0.7, gain: 0.35 }); cue(st + bk, 'zip', { gain: 0.5 }); }

  // 7 · that closes the ring and the whole thing starts to turn
  { const st = cut(7), cl = at('closes', 7), wh = at('whole', 7), tu = at('turn', 7);
    add({ id: 'S07', at: st, cam: [540, 840], zoom: 0.06, note: 'the closed ring of big ants; more rings fade in inside and outside until a whole mill turns, with a curved arrow', draw(lt, d, t) {
      floorBG(t); const om = 0.55 + 0.9 * eio(seg(lt, wh, tu + 0.8)), th0 = t * 0.55 + 0.5 * lt * om;
      const k = eob(seg(lt, wh - 0.1, wh + 0.5));
      if (k > 0) { ringAnts(CX, CY, 190 * k, 190 * k, 14, -th0 * 0.9, 0.26, t, { rev: false }); ringAnts(CX, CY, 470 * k, 470 * k, 40, th0 * 0.85, 0.26, t); }
      ringAnts(CX, CY, 330, 330, 14, th0, 0.4, t, { lite: false });
      curveArrow(CX, CY, 560, -1.2, -0.2, GOLD, 14);
      label('THE RING CLOSES', 540, 250, tag(lt, cl), -0.03, 56, CREAM, CRIM); label('IT STARTS TO TURN', 540, 1700, tag(lt, tu), 0.03, 52);
    } });
    cue(st, 'whoosh'); cue(st + cl, 'thud', { gain: 0.5 }); cue(st + wh, 'sparkle', { dur: 0.7, gain: 0.3 }); cue(st + tu, 'zip', { gain: 0.5 }); }

  // 8 · nobody is steering it, every ant does what it always does
  { const st = cut(8), no = at('nobody', 8), sr = at('steering', 8), al = at('always', 8);
    add({ id: 'S08', at: st, cam: [540, 900], zoom: 0.05, note: 'the mill keeps turning; a paper steering wheel pops above it and a red X crosses it; NOBODY AT THE WHEEL', draw(lt, d, t) {
      floorBG(t); const th0 = t * 0.7 + 3;
      ringAnts(CX, 950, 190, 190, 14, -th0 * 0.9, 0.26, t); ringAnts(CX, 950, 330, 330, 14, th0, 0.4, t, { lite: false }); ringAnts(CX, 950, 470, 470, 40, th0 * 0.85, 0.26, t);
      const k = eob(seg(lt, sr - 0.1, sr + 0.4)); wheel(CX, 330, 150, k); xmark(CX, 330, 2.0 * tag(lt, sr + 0.5), 0.95);
      label('NOBODY AT THE WHEEL', 540, 1700, tag(lt, no), -0.03, 56, CREAM, CRIM); label('JUST DOING WHAT THEY ALWAYS DO', 540, 560, tag(lt, al), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + no, 'tock', { gain: 0.4 }); cue(st + sr, 'pop', { gain: 0.5 }); cue(st + sr + 0.5, 'thud', { gain: 0.5 }); cue(st + al, 'slide', { dur: 0.6, gain: 0.3 }); }

  // 9 · can circle until exhausted
  { const st = cut(9), ci = at('circle', 9), ex = at('exhausted', 9);
    add({ id: 'S09', at: st, cam: [540, 880], zoom: 0.05, note: 'the mill keeps turning while a paper clock spins and the light goes dusk; the ants slowly pale; CAN CIRCLE UNTIL EXHAUSTED', draw(lt, d, t) {
      floorBG(t); const pl = eio(seg(lt, ci, ex + 0.8)), col = mixC('#A24528', '#D9C7A8', pl * 0.8), dk = mixC('#6A2816', '#A89878', pl * 0.8), th0 = t * 0.7 * (1 - 0.5 * pl) + 5;
      ringAnts(CX, 950, 190, 190, 14, -th0 * 0.9, 0.26, t, { col, dk, walk: 1 - 0.6 * pl }); ringAnts(CX, 950, 330, 330, 14, th0, 0.4, t, { col, dk, lite: false, walk: 1 - 0.6 * pl }); ringAnts(CX, 950, 470, 470, 40, th0 * 0.85, 0.26, t, { col, dk, walk: 1 - 0.6 * pl });
      ctx.fillStyle = `rgba(20,25,60,${0.5 * pl})`; ctx.fillRect(-600, -600, W + 1200, H + 1200);
      clock(840, 380, 120, lt * 3.0, tag(lt, 0.1));
      label('CAN CIRCLE UNTIL EXHAUSTED', 540, 1700, tag(lt, ci - 0.1), -0.03, 50, CREAM, CRIM);
    } });
    cue(st, 'whoosh'); cue(st + 0.5, 'tock', { gain: 0.3 }); cue(st + ci, 'pop', { gain: 0.45 }); cue(st + ex, 'thud', { gain: 0.5 }); }

  // 10 · no leader went wrong, there never was one
  { const st = cut(10), le = at('leader', 10), wr = at('wrong', 10), ne = at('never', 10);
    add({ id: 'S10', at: st, cam: [540, 880], zoom: 0.05, note: 'a gold marker hops from ant to ant on the ring looking for a leader; each gets a red X; a paper crown with a red X; THERE NEVER WAS ONE', draw(lt, d, t) {
      floorBG(t); const th0 = t * 0.45 + 1, n = 40, R = 470, C0 = 950;
      ringAnts(CX, C0, 190, 190, 14, -th0 * 0.9, 0.26, t); ringAnts(CX, C0, 330, 330, 14, th0, 0.4, t, { lite: false }); ringAnts(CX, C0, R, R, n, th0 * 0.85, 0.26, t);
      const pos = (i) => { const th = th0 * 0.85 + i / n * TAU; return [CX + Math.cos(th) * R, C0 + Math.sin(th) * R]; };
      const picks = [3, 14, 27], times = [le - 0.5, le + 0.15, wr - 0.1];
      picks.forEach((p, j) => { if (lt < times[j]) return; const [x, y] = pos(p), k = eob(seg(lt, times[j], times[j] + 0.25)); ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(x, y, 46 * k, 0, TAU); ctx.stroke(); ctx.restore(); xmark(x, y, 0.8 * tag(lt, times[j] + 0.3)); });
      if (lt > ne - 0.2) { const k = eob(seg(lt, ne - 0.2, ne + 0.3)); ctx.save(); ctx.translate(CX, C0); ctx.scale(2.2 * k, 2.2 * k); ctx.rotate(-0.08); piece(POLY([[-80, 40], [-90, -50], [-45, -10], [0, -70], [45, -10], [90, -50], [80, 40]]), GOLD, 0.9); ctx.restore(); xmark(CX, C0, 3.2 * tag(lt, ne + 0.15), 0.95); }
      label('NO LEADER WENT WRONG', 540, 250, tag(lt, le - 0.2), -0.03, 52); label('THERE NEVER WAS ONE', 540, 1700, tag(lt, ne), 0.03, 58, CREAM, CRIM);
    } });
    cue(st, 'whoosh'); cue(st + le - 0.4, 'tock', { gain: 0.4 }); cue(st + le + 0.2, 'tock', { gain: 0.4 }); cue(st + wr, 'plop', { gain: 0.45 }); cue(st + ne, 'slam', { gain: 0.5 }); }

  // 11 · a loop with no leader; how many loops do we follow
  { const st = cut(11), lo = at('loop', 11), wo = at('wonder', 11), lps = at('loops', 11);
    add({ id: 'S11', at: st, cam: [540, 840], zoom: -0.06, note: 'the spiral of ants (as frame 0) turns; at wonder the ants swap into tiny paper people following each other in the same loop; the camera pulls back', draw(lt, d, t) {
      floorBG(t); const th0 = t * 0.55, sw = eio(seg(lt, wo - 0.2, wo + 1.0));
      ctx.save(); ctx.globalAlpha = 1 - sw; spiral(CX, CY, 500, 70, 3.1, 230, th0, 0.19, t); ctx.restore();
      if (sw > 0) { const cols = ['#3A7BD5', '#D95B43', '#4E8A4A', '#E3B341', '#8A5AA8', '#2E8A8A']; ctx.save(); ctx.globalAlpha = sw; for (let i = 0; i < 150; i++) { const u = i / 149, th = th0 + u * 3.1 * TAU, r = 500 + (70 - 500) * u, dr = -430, dth = 3.1 * TAU, hx = dr * Math.cos(th) - r * dth * Math.sin(th), hy = dr * Math.sin(th) + r * dth * Math.cos(th); personTop(CX + Math.cos(th) * r, CY + Math.sin(th) * r, 1.2, Math.atan2(hy, hx) - Math.PI / 2, cols[i % 6]); } ctx.restore(); }
      label('A LOOP WITH NO LEADER', 540, 250, tag(lt, lo - 0.3), -0.03, 56, CREAM, CRIM); label('HOW MANY LOOPS DO WE FOLLOW?', 540, 1700, tag(lt, lps - 0.1), 0.02, 46);
    } });
    cue(st, 'whoosh'); cue(st + lo, 'pop', { gain: 0.4 }); cue(st + wo, 'sparkle', { dur: 0.9, gain: 0.3 }); cue(st + lps, 'tock', { gain: 0.35 }); }

  return { shots: S, cues: CUES };
}
