// WAS IT A PROPHECY? Futility (1898) vs the Titanic: paper cut-out animation, paper atlas look.
// Everything is cut paper (grain, light edge, soft shadow). Night sea, a paper liner, a paper iceberg, an open book.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';

const SERIF = 'Caladea';
const D = (a) => a * Math.PI / 180;

// ── paper texture ──────────────────────────────────────────────────────────
let PAT = null;
function paperPattern() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${rnd(i) > 0.5 ? '255,255,255' : '60,40,20'},${0.08 + rnd(i + 1) * 0.12})`; g.fillRect(rnd(i + 2) * 256, rnd(i + 3) * 256, 1 + rnd(i + 4) * 2, 1 + rnd(i + 5) * 2); }
  g.strokeStyle = 'rgba(255,255,255,0.10)'; g.lineWidth = 1; for (let i = 0; i < 70; i++) { const x0 = rnd(i + 9) * 256, y0 = rnd(i + 19) * 256; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + 10 + rnd(i) * 30, y0 + (rnd(i + 7) - 0.5) * 8); g.stroke(); }
  return ctx.createPattern(c, 'repeat');
}
function piece(p, fill, sh = 1, edge = true) {
  if (!PAT) PAT = paperPattern();
  ctx.save(); if (sh) { ctx.shadowColor = 'rgba(15,20,35,0.45)'; ctx.shadowBlur = 16 * sh; ctx.shadowOffsetX = 5 * sh; ctx.shadowOffsetY = 9 * sh; } ctx.fillStyle = fill; ctx.fill(p); ctx.restore();
  ctx.save(); ctx.clip(p); ctx.fillStyle = PAT; ctx.globalAlpha = 0.9; ctx.fill(p); ctx.restore();
  if (edge) { ctx.save(); ctx.strokeStyle = 'rgba(255,250,240,0.40)'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke(p); ctx.restore(); }
}
const RR = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
const CIR = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, TAU); return p; };
const ELL = (x, y, rx, ry, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, TAU); return p; };
const POLY = (pts) => { const p = new Path2D(); pts.forEach(([a, b], i) => (i ? p.lineTo(a, b) : p.moveTo(a, b))); p.closePath(); return p; };
function stroke(pts, col, w) { ctx.save(); ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore(); }
function pin(x, y, r = 9) { ctx.fillStyle = '#B8902F'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.fillStyle = '#E9C96A'; ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.4, 0, TAU); ctx.fill(); }
function label(text, x, y, sc = 1, rot = -0.04, size = 52, fill = '#FBF6E8', col = '#3A2A1E') {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `700 ${size}px ${SERIF}`;
  const w = ctx.measureText(text).width + 60, h = size * 1.6, fit = Math.min(1, 1000 / w); ctx.scale(sc * fit, sc * fit);
  piece(RR(-w / 2, -h / 2, w, h, 6), fill, 0.7); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); pin(0, -h / 2 + 6, 7); ctx.restore();
}
const RED = '#C8322B', GOLD = '#B98A12';
function ribbon(text, x, y, sc = 1, size = 90) {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = `700 ${size}px ${SERIF}`;
  const w = ctx.measureText(text).width + size * 1.1, h = size * 1.3;
  for (const s of [-1, 1]) piece(POLY([[s * w / 2, -h / 2 + 24], [s * (w / 2 + 90), -h / 2 + 24], [s * (w / 2 + 56), 24], [s * (w / 2 + 90), h / 2 + 24], [s * w / 2, h / 2 + 24]]), '#A87A22', 0.5);
  piece(RR(-w / 2, -h / 2, w, h, 6), '#D9A93A', 0.9); ctx.fillStyle = '#3A2A1E'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 5); ctx.restore();
}
function redX(x, y, s) { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(0.1); piece(POLY([[-50, -36], [-36, -50], [0, -14], [36, -50], [50, -36], [14, 0], [50, 36], [36, 50], [0, 14], [-36, 50], [-50, 36], [-14, 0]]), RED, 0.6); ctx.restore(); }
function tick(x, y, s, col = '#2F8F4E') { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); piece(POLY([[-48, 4], [-30, -14], [-12, 8], [38, -50], [56, -32], [-12, 46]]), col, 0.6); ctx.restore(); }
function sparkle(x, y, r, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.fillStyle = '#FFF3C4'; ctx.beginPath(); for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * 0.28 : r; ctx.lineTo(Math.cos(i * TAU / 8) * rr, Math.sin(i * TAU / 8) * rr); } ctx.closePath(); ctx.fill(); ctx.restore(); }

// ── night sea, sky and stars ───────────────────────────────────────────────
function sky(hz, c0 = '#0E1A33', c1 = '#44688C') {
  const g = ctx.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, hz + 400);
}
function stars(t, y0 = 0, y1 = 600, n = 36) { for (let i = 0; i < n; i++) { const x = rnd(i * 3 + 1) * W, y = y0 + rnd(i * 5 + 2) * (y1 - y0), a = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7); sparkle(x, y, 5 + rnd(i) * 7, 0.35 + 0.5 * a); } }
function sea(t, hz, o = {}) {
  const cols = o.cols || ['#2C4F63', '#24445A', '#1B3850', '#142D43'];
  ctx.fillStyle = cols[0]; ctx.fillRect(-400, hz, W + 800, H + 400);
  for (let i = 0; i < cols.length; i++) { const y = hz + 10 + i * (o.gap || 90) + (o.drop || 0); const p = new Path2D(); p.moveTo(-400, H + 500); p.lineTo(-400, y); for (let x = -400; x <= W + 400; x += 40) p.lineTo(x, y + Math.sin(x * 0.011 + t * 1.6 + i * 1.3) * (14 + i * 3)); p.lineTo(W + 400, H + 500); p.closePath(); piece(p, cols[i], 0.7, i < 2); }
}
function seaFront(t, y, col = '#17344A', amp = 18) { const p = new Path2D(); p.moveTo(-400, H + 500); p.lineTo(-400, y); for (let x = -400; x <= W + 400; x += 40) p.lineTo(x, y + Math.sin(x * 0.013 - t * 1.9) * amp); p.lineTo(W + 400, H + 500); p.closePath(); piece(p, col, 0.9); }

// ── the open book, with pages that flip ────────────────────────────────────
function pageLines(x, y, w, h, seed, dim = 1) { ctx.fillStyle = `rgba(70,50,30,${0.34 * dim})`; for (let i = 0; i < 17; i++) { const lw = w * (0.78 + rnd(i + seed) * 0.2); ctx.fillRect(x + (w - lw) / 2, y + 36 + i * (h - 70) / 17, i === 16 ? lw * 0.5 : lw, 9); } }
function openBook(t, x, y, w, h, o = {}) {
  ctx.save(); ctx.translate(x, y); const hw = w / 2;
  piece(RR(-hw - 22, -16, w + 44, h + 38, 14), o.cover || '#6B2D2A', 1);
  piece(RR(-hw, 0, hw, h, 4), '#F2EAD3', 0.5, false); piece(RR(0, 0, hw, h, 4), '#EFE5CA', 0.5, false);
  pageLines(-hw + 24, 0, hw - 48, h, 1); pageLines(24, 0, hw - 48, h, 9);
  const sp = o.flips ?? 1.1;
  for (let k = 0; k < 3; k++) { const ph = ((t * sp + k / 3) % 1), a = ph * Math.PI, cx = Math.cos(a), pw = hw * Math.abs(cx), left = cx < 0; if (pw < 3) continue;
    const lift = Math.sin(a) * 26, sh = 1 - Math.sin(a) * 0.28; const px = left ? -pw : 0;
    const p = POLY([[px, -lift * 0.3], [px + pw, -lift * 0.3 - 0], [px + pw, h - lift * 0.15], [px, h]]);
    piece(p, `rgb(${Math.round(244 * sh)},${Math.round(236 * sh)},${Math.round(212 * sh)})`, 0.6, false);
    ctx.save(); ctx.clip(p); ctx.fillStyle = 'rgba(70,50,30,0.30)'; for (let i = 0; i < 16; i++) { const lw = pw * 0.8; ctx.fillRect(px + (pw - lw) / 2, 36 + i * (h - 70) / 16, lw, 8); } ctx.restore(); }
  const gr = ctx.createLinearGradient(-30, 0, 30, 0); gr.addColorStop(0, 'rgba(60,40,20,0)'); gr.addColorStop(0.5, 'rgba(60,40,20,0.35)'); gr.addColorStop(1, 'rgba(60,40,20,0)'); ctx.fillStyle = gr; ctx.fillRect(-30, 0, 60, h);
  ctx.restore();
}
function closedBook(x, y, s, title, sub, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const w = 520, h = 720, col = o.col || '#5A2A2D';
  piece(RR(-w / 2 - 20, -h / 2 + 14, w, h, 10), '#E8DDBF', 0.6, false);
  piece(RR(-w / 2, -h / 2, w, h, 12), col, 1); piece(RR(-w / 2, -h / 2, 46, h, 8), 'rgba(0,0,0,0.22)', 0, false);
  ctx.strokeStyle = '#D9A93A'; ctx.lineWidth = 6; ctx.strokeRect(-w / 2 + 70, -h / 2 + 34, w - 104, h - 68);
  ctx.fillStyle = '#E9C96A'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `700 ${o.size || 78}px ${SERIF}`;
  title.split('\n').forEach((ln, i, a) => ctx.fillText(ln, 24, -110 + (i - (a.length - 1) / 2) * (o.size || 78) * 1.2));
  if (sub) { ctx.font = `700 44px ${SERIF}`; ctx.fillText(sub, 24, 170); }
  stroke([[-w / 2 + 120, 240], [w / 2 - 70, 240]], '#D9A93A', 5); ctx.restore();
}

// ── the paper liner (side view, bow to the right). Local box about 790 x 420. name on the hull ──────────────
function liner(x, y, s, o = {}) {
  const t = o.t || 0; ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  if (o.smoke !== 0) for (const fx of [-150, -20, 110]) for (let k = 0; k < 4; k++) { const ph = ((t * 0.5 + k / 4 + fx * 0.003) % 1), px = fx - ph * 120 - 10, py = -395 - ph * 160; ctx.globalAlpha = 0.5 * (1 - ph); piece(CIR(px, py, 22 + ph * 44), '#C9CED6', 0, false); } ctx.globalAlpha = 1;
  // masts and funnels
  piece(RR(236, -352, 8, 290, 3), '#2B2420', 0.3, false); piece(RR(-352, -330, 8, 262, 3), '#2B2420', 0.3, false); stroke([[240, -352], [380, -96]], '#2B2420', 3); stroke([[240, -352], [-330, -330]], '#2B2420', 2);
  for (const fx of [-150, -20, 110]) { piece(POLY([[fx - 40, -150], [fx + 40, -150], [fx + 34, -380], [fx - 34, -380]]), '#D8A23A', 0.8); piece(POLY([[fx - 35, -330], [fx + 35, -330], [fx + 34, -380], [fx - 34, -380]]), '#1E1B1B', 0, false); piece(RR(fx - 6, -250, 14, 70, 4), 'rgba(255,255,255,0.28)', 0, false); }
  // decks
  const tiers = [[-300, 262, -130, -70], [-262, 206, -190, -130], [-204, 130, -240, -190]];
  tiers.forEach(([a, b, y0, y1], i) => { piece(RR(a, y0, b - a, y1 - y0, 6), '#F1EAD8', 0.8); const n = Math.floor((b - a) / 34); for (let k = 0; k < n; k++) { const lit = (o.lights ?? 1) * (0.55 + 0.45 * rnd(k * 7 + i * 3)); ctx.fillStyle = `rgba(250,205,90,${lit})`; ctx.fillRect(a + 18 + k * 34, y0 + 16, 17, 20); } });
  // lifeboats on the top of the first tier
  const nb = o.boats ?? 8; for (let k = 0; k < nb; k++) { const bx = -260 + k * (500 / Math.max(1, nb - 1)) * (nb > 1 ? 1 : 0) + (nb === 1 ? 250 : 0); piece(POLY([[bx - 30, -158], [bx + 30, -158], [bx + 22, -134], [bx - 22, -134]]), '#E27D2F', 0.4, false); piece(RR(bx - 32, -164, 64, 8, 3), '#F1EAD8', 0, false); }
  // hull
  const hull = POLY([[-392, -72], [322, -72], [394, -100], [346, 64], [-350, 64], [-394, -10]]); piece(hull, '#1F2330', 1.2);
  ctx.save(); ctx.clip(hull); ctx.fillStyle = '#B23A2C'; ctx.fillRect(-420, 26, 860, 50); ctx.fillStyle = '#F1EAD8'; ctx.fillRect(-420, -72, 860, 9); ctx.restore();
  for (let k = 0; k < 22; k++) { ctx.fillStyle = 'rgba(250,205,90,0.85)'; ctx.beginPath(); ctx.arc(-340 + k * 31, -30, 6, 0, TAU); ctx.fill(); }
  if (o.name) { ctx.fillStyle = '#F7F1E2'; ctx.font = `900 ${o.nameSize || 52}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '8px'; ctx.fillText(o.name, o.nameX ?? 120, 4); ctx.letterSpacing = '0px'; }
  ctx.restore();
}

// ── the iceberg: faceted paper, a ghost shape underwater ───────────────────
function iceberg(x, hz, w, h, o = {}) {
  const sh = (o.shake || 0) * Math.sin((o.t || 0) * 60) * 5; ctx.save(); ctx.translate(x + sh, 0);
  ctx.save(); ctx.globalAlpha = 0.32; piece(POLY([[-w / 2, hz + 6], [w / 2, hz + 6], [w * 0.36, hz + h * 0.5], [w * 0.05, hz + h * 0.82], [-w * 0.32, hz + h * 0.55]]), '#7FC4DD', 0, false); ctx.restore();
  const body = POLY([[-w / 2, hz + 6], [-w * 0.46, hz - h * 0.45], [-w * 0.28, hz - h * 0.72], [-w * 0.14, hz - h * 1.0], [w * 0.02, hz - h * 0.78], [w * 0.14, hz - h * 0.93], [w * 0.3, hz - h * 0.52], [w * 0.42, hz - h * 0.3], [w / 2, hz + 6]]);
  piece(body, '#E9F4F8', 1.1);
  ctx.save(); ctx.clip(body);
  ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(-w * 0.28, hz - h * 0.72); ctx.lineTo(-w * 0.14, hz - h); ctx.lineTo(-w * 0.1, hz - h * 0.4); ctx.lineTo(-w * 0.4, hz - h * 0.2); ctx.fill();
  ctx.fillStyle = '#B7D3E2'; ctx.beginPath(); ctx.moveTo(w * 0.02, hz - h * 0.78); ctx.lineTo(w * 0.14, hz - h * 0.93); ctx.lineTo(w * 0.3, hz - h * 0.52); ctx.lineTo(w * 0.1, hz - h * 0.1); ctx.lineTo(-w * 0.1, hz - h * 0.4); ctx.fill();
  ctx.fillStyle = '#8FB4CB'; ctx.beginPath(); ctx.moveTo(w * 0.3, hz - h * 0.52); ctx.lineTo(w * 0.42, hz - h * 0.3); ctx.lineTo(w / 2, hz + 6); ctx.lineTo(w * 0.1, hz + 6); ctx.fill();
  ctx.strokeStyle = 'rgba(80,130,160,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-w * 0.1, hz - h * 0.4); ctx.lineTo(w * 0.1, hz - h * 0.1); ctx.moveTo(-w * 0.2, hz - h * 0.55); ctx.lineTo(-w * 0.05, hz - h * 0.6); ctx.stroke();
  ctx.restore(); ctx.restore();
}
function spray(x, y, lt, n = 18, s = 1) { if (lt <= 0) return; const k = clamp(lt / 1.2); for (let i = 0; i < n; i++) { const a = -Math.PI * (0.15 + rnd(i) * 0.7), v = (140 + rnd(i + 4) * 280) * s, px = x + Math.cos(a) * v * k * 1.0, py = y + Math.sin(a) * v * k + 520 * k * k * s; ctx.globalAlpha = 1 - k; piece(POLY([[0, -9], [8, 7], [-8, 7]].map(([a2, b]) => [a2 + px, b + py])), i % 3 ? '#F4FAFC' : '#CFE6F0', 0, false); } ctx.globalAlpha = 1; }

// ── crowds, boats, wheel, crystal ball ─────────────────────────────────────
function dot(x, y, r, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
function lifeboat(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); piece(POLY([[-190, -30], [190, -30], [140, 56], [-140, 56]]), '#E27D2F', 0.9); piece(RR(-200, -44, 400, 18, 8), '#F1EAD8', 0.4, false); ctx.restore(); }
function wheel(x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(rot);
  for (let i = 0; i < 8; i++) { ctx.save(); ctx.rotate(i * TAU / 8); piece(RR(-9, -250, 18, 250, 6), '#8A5A33', 0.4, false); piece(RR(-14, -300, 28, 70, 12), '#A8743F', 0.6, false); ctx.restore(); }
  const ring = new Path2D(); ring.arc(0, 0, 200, 0, TAU); ring.arc(0, 0, 160, 0, TAU, true); piece(ring, '#9A6A3A', 1); piece(CIR(0, 0, 54), '#D9A93A', 0.9); pin(0, 0, 14); ctx.restore(); }
function ball(x, y, s, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  piece(POLY([[-130, 250], [130, 250], [90, 170], [-90, 170]]), '#5A3A6B', 1); piece(RR(-150, 236, 300, 36, 10), '#7A4F8E', 0.8);
  piece(CIR(0, 0, 190), '#4B6FA8', 1.2); ctx.save(); ctx.clip(CIR(0, 0, 190)); const g = ctx.createRadialGradient(-60, -70, 10, 0, 0, 190); g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(0.5, 'rgba(120,150,220,0.15)'); g.addColorStop(1, 'rgba(10,20,60,0.5)'); ctx.fillStyle = g; ctx.fillRect(-200, -200, 400, 400);
  if (o.ship) liner(0 + Math.sin((o.t || 0) * 1.3) * 10, 40, 0.34, { t: o.t, name: '', smoke: 0, boats: 4 });
  ctx.restore(); piece(ELL(-70, -90, 46, 26, -0.6), 'rgba(255,255,255,0.45)', 0, false); ctx.restore(); }

// ── the shots ──────────────────────────────────────────────────────────────
export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (w, i) => Wd(w, i) - cut(i);
  const tag = (lt, a, d = 0.3) => (lt > a ? eob(seg(lt, a, a + d)) : 0);
  const HZ = 1080;

  // 1 · hook: Titan ploughs into the iceberg while book pages flip; then 1898 to 1912; then the four things to compare
  { const st = cut(0), tc = at('titanic', 0), fy = at('fourteen', 0), so = at('so', 0), ye = at('years', 0);
    add({ id: 'S01', at: st, cam: [540, 900], zoom: 0.05, note: 'frame 0: paper liner TITAN already sliding into a paper iceberg at night, an open book with flipping pages as the sky behind; then ribbons 1898 and 1912 with 14 YEARS between; then four empty check cards to fill', draw(lt, d, t) {
      if (lt < tc - 0.25) {
        sky(HZ); openBook(t, 540, 70, 1000, 840, { flips: 1.3 }); ctx.fillStyle = 'rgba(8,16,36,0.42)'; ctx.fillRect(-400, -400, W + 800, 1300);
        const hit = 1.7, k = eio(seg(lt, 0, hit)), sx = lerp(250, 372, k), after = lt > hit ? eo(seg(lt, hit, hit + 0.5)) : 0;
        sea(t, HZ, { drop: 0 }); iceberg(800, HZ, 640, 640, { shake: lt > hit && lt < hit + 0.5 ? 1 : 0, t });
        liner(sx + Math.sin(lt * 40) * after * (lt < hit + 0.6 ? 5 : 0), HZ + 8 + Math.sin(t * 2) * 5, 1.15, { t, name: 'TITAN', nameX: -30, nameSize: 62, rot: -0.04 * after, boats: 8 });
        spray(rrx(sx), HZ - 30, lt - hit, 22); seaFront(t, HZ + 120); seaFront(t, HZ + 230, '#122A3E', 22);
        const hk = lt < 2.6 ? tag(lt, 0, 0.22) * (1 - seg(lt, 2.3, 2.6)) : 0; label('HOW CLOSE WAS IT?', 540, 1300, hk, -0.02, 58, '#FBF6E8', RED);
        if (lt > at('unsinkable', 0) - 0.1 && lt > 3) label('CALLED UNSINKABLE', 540, 1330, tag(lt, at('unsinkable', 0), 0.3), 0.03, 52);
      } else if (lt < so - 0.15) {
        sky(900, '#E8DCC0', '#F2E8CE'); ctx.fillStyle = '#E9DCBC'; ctx.fillRect(-400, -400, W + 800, H + 800);
        closedBook(310, 760, 0.62, 'FUTILITY', '', { size: 68 }); ribbon('1898', 310, 330, tag(lt, tc - 0.2, 0.35), 100);
        const k = tag(lt, tc, 0.35); liner(760, 760 + Math.sin(t * 2) * 6, 0.52 * k + 0.001, { t, name: 'TITANIC', nameX: 40, nameSize: 54, boats: 8 }); ribbon('1912', 770, 330, tag(lt, tc + 0.15, 0.35), 100);
        label('14 YEARS', 540, 1130, tag(lt, ye, 0.3), -0.03, 80, '#FBF6E8', RED);
        if (lt > fy - 0.1) { const a = eio(seg(lt, fy - 0.1, fy + 0.7)); stroke([[320, 1010], [lerp(320, 760, a), 1010]], RED, 14); if (a > 0.99) piece(POLY([[760, 975], [820, 1010], [760, 1045]]), RED, 0, false); }
      } else {
        ctx.fillStyle = '#E9DCBC'; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.fillStyle = 'rgba(120,90,50,0.1)';
        ['SIZE', 'ICEBERG', 'LIFEBOATS', 'SURVIVORS'].forEach((nm, i) => { const k = tag(lt, so + 0.1 + i * 0.35, 0.3); if (k <= 0) return; ctx.save(); ctx.translate(540, 470 + i * 235); ctx.scale(k, k); piece(RR(-420, -90, 840, 180, 16), '#FBF6E8', 0.9); piece(RR(-380, -50, 100, 100, 12), '#E9DCBC', 0, true); ctx.fillStyle = '#3A2A1E'; ctx.font = `700 80px ${SERIF}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(nm, -240, 4); ctx.fillStyle = RED; ctx.font = `700 70px ${SERIF}`; ctx.textAlign = 'center'; ctx.fillText('?', -330, 6); ctx.restore(); });
        label('HOW MUCH DID HE GET RIGHT?', 540, 190, tag(lt, so, 0.3), -0.02, 50);
      }
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.45 }); cue(st + 1.7, 'thud', { gain: 0.6 }); cue(st + 1.78, 'slam', { gain: 0.3 }); cue(st + tc - 0.25, 'whoosh', { gain: 0.4 }); cue(st + tc + 0.15, 'pop', { gain: 0.35 }); cue(st + ye, 'pop', { gain: 0.4 }); cue(st + so, 'slide', { dur: 0.8, gain: 0.35 }); cue(st + so + 1.0, 'pop', { gain: 0.3 }); cue(st + so + 1.7, 'pop', { gain: 0.3 }); }

  // 2 · the book is Futility; ship lengths side by side
  { const st = cut(1), fu = at('futility', 1), ei = at('eight', 1), ti = at('titanic', 1), ey = at('eighty', 1);
    add({ id: 'S02', at: st, cam: [540, 900], zoom: 0.05, note: 'big paper book FUTILITY with 1898 ribbon; then two liners stacked at true relative length: Titan 800 FT, Titanic 882 FT, with a ruler line', draw(lt, d, t) {
      if (lt < ei - 0.35) {
        ctx.fillStyle = '#E9DCBC'; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.save(); ctx.translate(540, 820); ctx.rotate(-0.04 + Math.sin(t * 1.2) * 0.012); ctx.translate(-540, -820); closedBook(540, 820, 1.2, 'FUTILITY', '', { size: 88 }); ctx.restore();
        ribbon('1898', 540, 330, tag(lt, fu, 0.35), 110); label('THE BOOK', 540, 1400, tag(lt, 0.15, 0.3), 0.03, 56);
      } else {
        sky(1080, '#101C36', '#34567A'); stars(t, 0, 800, 30); sea(t, 1080, { cols: ['#2C4F63', '#24445A', '#1B3850', '#142D43'] });
        const k1 = eo(seg(lt, ei - 0.35, ei + 0.4)), k2 = eo(seg(lt, ti - 0.2, ti + 0.45));
        liner(lerp(-500, 520, k1) + Math.sin(t) * 6, 700 + Math.sin(t * 1.9) * 6, 1.25 * 800 / 882, { t, name: 'TITAN', nameX: -30, nameSize: 56, boats: 8, rot: 0.01 });
        liner(lerp(1600, 520, k2) + Math.sin(t + 1) * 6, 1230 + Math.sin(t * 1.7) * 6, 1.25, { t, name: 'TITANIC', nameX: -10, nameSize: 52, boats: 8, rot: 0.01 });
        label('ABOUT 800 FEET', 540, 360, tag(lt, ei, 0.3), -0.03, 60); label('882 FEET', 540, 910, tag(lt, ey - 0.3, 0.3), 0.03, 60, '#FBF6E8', RED);
        const m = 1.25 * 794, x0 = 540 - m / 2 + 4; if (lt > ey - 0.2) { const a = eio(seg(lt, ey - 0.2, ey + 0.6)); stroke([[x0, 1010], [x0 + m * a, 1010]], '#F2C14E', 8); for (let i = 0; i <= 10; i++) if (i / 10 <= a) stroke([[x0 + m * i / 10, 995], [x0 + m * i / 10, 1025]], '#F2C14E', 6); }
      }
    } });
    cue(st, 'slide', { dur: 0.8, gain: 0.4 }); cue(st + fu, 'pop', { gain: 0.4 }); cue(st + ei - 0.35, 'whoosh', { gain: 0.45 }); cue(st + ti - 0.2, 'whoosh', { gain: 0.35 }); cue(st + ey - 0.2, 'zip', { gain: 0.35 }); cue(st + ey, 'pop', { gain: 0.4 }); }

  // 3 · iceberg in the North Atlantic; not enough lifeboats
  { const st = cut(2), ic = at('iceberg', 2), no = at('north', 2), tt = at('titanic', 2), lb = at('lifeboats', 2);
    add({ id: 'S03', at: st, cam: [540, 900], zoom: 0.05, note: 'night sea, the liner scrapes a big iceberg, label NORTH ATLANTIC; then zoom on the boat deck: only a few orange lifeboats and a crowd of paper people', draw(lt, d, t) {
      if (lt < tt - 0.2) {
        sky(HZ); stars(t, 0, 700, 40); sea(t, HZ); const k = eio(seg(lt, 0, ic + 0.5));
        iceberg(lerp(1150, 740, eo(seg(lt, 0, ic))), HZ, 700, 760, { t, shake: lt > ic + 0.2 && lt < ic + 0.7 ? 1 : 0 });
        liner(lerp(60, 330, k), HZ + 6 + Math.sin(t * 2) * 5, 1.15, { t, name: 'TITAN', nameX: -30, nameSize: 60, boats: 8, rot: -0.03 * eo(seg(lt, ic, ic + 0.5)) });
        spray(rrx(lerp(60, 330, k)), HZ - 30, lt - ic - 0.2, 18); seaFront(t, HZ + 130); label('ICEBERG', 380, 330, tag(lt, ic, 0.3), -0.04, 58, '#FBF6E8', RED); label('NORTH ATLANTIC', 540, 1330, tag(lt, no, 0.3), 0.03, 54);
      } else {
        sky(1500, '#0E1A33', '#2E4A6E'); stars(t, 0, 600, 24); const z = eio(seg(lt, tt - 0.2, tt + 0.5));
        ctx.save(); ctx.translate(540, 1000); ctx.scale(2.4, 2.4); ctx.translate(-30, 80); liner(0, 0, 1, { t, boats: 3, name: '', smoke: 0 }); ctx.restore();
        const N = 26; for (let i = 0; i < N; i++) { const px = 80 + (i % 13) * 74, py = 1250 + Math.floor(i / 13) * 100 + Math.sin(t * 2 + i) * 4, a = tag(lt, tt + 0.1 + i * 0.03, 0.2); if (a <= 0) continue; ctx.save(); ctx.translate(px, py); ctx.scale(a, a); piece(RR(-20, -4, 40, 60, 16), ['#D95B43', '#3D7A9B', '#E9C46A', '#6B8F5A'][i % 4], 0.5); piece(CIR(0, -24, 20), '#EDBB93', 0.4); ctx.restore(); }
        label('NOT ENOUGH LIFEBOATS', 540, 360, tag(lt, lb - 0.3, 0.3), -0.03, 58, '#FBF6E8', RED);
      }
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + ic + 0.2, 'thud', { gain: 0.55 }); cue(st + ic, 'pop', { gain: 0.3 }); cue(st + no, 'pop', { gain: 0.3 }); cue(st + tt - 0.2, 'whoosh', { gain: 0.4 }); cue(st + lb - 0.3, 'pop', { gain: 0.4 }); }

  // 4 · only thirteen survive in the book, 705 on the Titanic
  { const st = cut(3), dr = at('only', 3), th = at('thirteen', 3), ti = at('titanic', 3), se = at('seven', 3);
    add({ id: 'S04', at: st, cam: [540, 900], zoom: 0.04, note: 'two panels: THE BOOK: an orange lifeboat holding 13 paper dots, counter 13; THE TITANIC: 705 dots in a grid, counter counting up; dots all the same size so it is an honest comparison', draw(lt, d, t) {
      ctx.fillStyle = '#E9DCBC'; ctx.fillRect(-400, -400, W + 800, H + 800);
      piece(RR(60, 120, 960, 560, 20), '#16294A', 1); piece(RR(60, 770, 960, 640, 20), '#16294A', 1);
      const k1 = tag(lt, 0.1, 0.3); ctx.save(); ctx.translate(540, 400); ctx.scale(k1, k1); ctx.translate(-540, -400);
      lifeboat(540, 540, 0.95); const n = Math.min(13, Math.floor(seg(lt, th - 0.3, th + 1.2) * 13.99)); for (let i = 0; i < 13; i++) { const px = 540 - 160 + (i % 7) * 53 - (i >= 7 ? -26 : 0) , py = 470 - Math.floor(i / 7) * 54; if (i < n) { dot(px, py, 20, ['#F2C14E', '#EDBB93'][i % 2]); } else { ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(px, py, 20, 0, TAU); ctx.stroke(); } }
      ctx.restore();
      label('THE BOOK', 300, 190, tag(lt, 0.15, 0.3), -0.03, 52); ctx.save(); ctx.font = `900 150px Inter`; ctx.textAlign = 'center'; ctx.fillStyle = '#F2C14E'; ctx.fillText(String(Math.max(0, Math.min(13, Math.floor(seg(lt, th - 0.3, th + 1.2) * 13.99)))) || '0', 800, 330); ctx.restore();
      const k2 = tag(lt, ti, 0.3), cntN = Math.floor(seg(lt, se, se + 1.8) * 705);
      label('THE TITANIC', 300, 830, k2, 0.03, 52); ctx.save(); ctx.font = `900 150px Inter`; ctx.textAlign = 'center'; ctx.fillStyle = '#F2C14E'; ctx.globalAlpha = k2; ctx.fillText(String(cntN), 800, 970); ctx.restore();
      for (let i = 0; i < 705; i++) { const px = 100 + (i % 40) * 22.8, py = 1060 + Math.floor(i / 40) * 20; if (i < cntN) dot(px, py, 7.5, i % 3 ? '#F2C14E' : '#EDBB93'); else { ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.arc(px, py, 5, 0, TAU); ctx.fill(); } }
      label('THE NUMBERS DRIFT APART', 540, 1500, tag(lt, dr, 0.3), -0.02, 48, '#FBF6E8', RED);
    } });
    cue(st, 'slide', { dur: 0.8, gain: 0.4 }); cue(st + dr, 'pop', { gain: 0.35 }); cue(st + th, 'tock', { gain: 0.4 }); cue(st + ti, 'whoosh', { gain: 0.4 }); cue(st + se, 'sparkle', { dur: 1.6, gain: 0.35 }); }

  // 5 · printed again after the Titanic sank, with changes
  { const st = cut(4), sk = at('sank', 4), pr = at('printed', 4), ch = at('changes', 4), ve = 999, y98 = 999;
    add({ id: 'S05', at: st, cam: [540, 900], zoom: 0.05, note: 'open book on a desk: red pencil strikes lines out and new lines appear; ribbon 1912 REPRINT; the cover changes to THE WRECK OF THE TITAN; at the end ribbon 1898 with ?', draw(lt, d, t) {
      ctx.fillStyle = '#B99A6B'; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.fillStyle = 'rgba(60,30,10,0.12)'; for (let i = 0; i < 9; i++) ctx.fillRect(-100, i * 230 - 40, W + 200, 5);
      if (lt < ve - 0.2) {
        openBook(t, 540, 520, 980, 860, { flips: lt > pr ? 0.7 : 0.0001 + 0.1 }); 
        const strikes = [[0.3, 160, 0], [0.55, 280, 0], [0.8, 400, 1], [1.05, 520, 1], [1.3, 640, 0]]; strikes.forEach(([a, y, side], i) => { const q = eo(seg(lt, ch - 0.2 + a * 1.2, ch - 0.2 + a * 1.2 + 0.35)); if (q > 0) stroke([[side ? 580 : 90, 520 + y], [(side ? 580 : 90) + 380 * q, 520 + y]], RED, 11); });
        ribbon('1912 REPRINT', 540, 250, tag(lt, sk, 0.35), 78); label('A NUMBER OF CHANGES', 540, 1490, tag(lt, ch, 0.3), -0.03, 52, '#FBF6E8', RED);
        if (lt > pr - 0.2) { const k = eob(seg(lt, pr - 0.2, pr + 0.4)); ctx.save(); ctx.translate(540, 1180); ctx.scale(k, k); ctx.rotate(-0.04); piece(RR(-310, -120, 620, 240, 14), '#6B2D2A', 1); ctx.fillStyle = '#E9C96A'; ctx.font = `700 52px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('THE WRECK OF', 0, -36); ctx.fillText('THE TITAN', 0, 24); ctx.font = `700 34px ${SERIF}`; ctx.fillText('or, Futility', 0, 82); ctx.restore(); }
      } else {
        ctx.fillStyle = '#E9DCBC'; ctx.fillRect(-400, -400, W + 800, H + 800); closedBook(540, 860, 1.12, 'FUTILITY', '', { size: 88 }); ribbon('1898', 540, 330, tag(lt, y98 - 0.1, 0.35), 110); label('NOT QUITE THE SAME', 540, 1450, tag(lt, y98 + 0.1, 0.3), 0.03, 54, '#FBF6E8', RED);
        ctx.save(); ctx.font = `900 200px Inter`; ctx.fillStyle = RED; ctx.textAlign = 'center'; ctx.globalAlpha = tag(lt, y98 + 0.2, 0.3); ctx.fillText('?', 880, 700 + Math.sin(t * 3) * 10); ctx.restore();
      }
    } });
    cue(st, 'slide', { dur: 0.8, gain: 0.4 }); cue(st + sk, 'pop', { gain: 0.35 }); cue(st + pr, 'whoosh', { gain: 0.4 }); cue(st + ch + 0.1, 'zip', { gain: 0.4 }); cue(st + ch + 0.8, 'zip', { gain: 0.35 }); }

  // 6 · so was it a prophecy?
  { const st = cut(5), pw = at('prophecy', 5);
    add({ id: 'S06', at: st, cam: [540, 860], zoom: 0.07, note: 'paper crystal ball on a stand with the liner inside, sparkles, big red question mark; label PROPHECY?', draw(lt, d, t) {
      sky(1920, '#1A1236', '#3A2A66'); stars(t, 0, 1800, 50); ball(540, 860, 2.0 + Math.sin(t * 2) * 0.03, { ship: 1, t });
      ctx.save(); ctx.font = `900 260px Inter`; ctx.fillStyle = RED; ctx.strokeStyle = '#FBF6E8'; ctx.lineWidth = 16; ctx.lineJoin = 'round'; ctx.textAlign = 'center'; const q = tag(lt, pw - 0.1, 0.3); ctx.translate(540, 300); ctx.scale(q, q); ctx.rotate(Math.sin(t * 3) * 0.05); ctx.strokeText('?', 0, 0); ctx.fillText('?', 0, 0); ctx.restore();
      label('PROPHECY?', 540, 1450, tag(lt, pw, 0.3), -0.03, 64, '#FBF6E8', RED);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + pw, 'sparkle', { dur: 1.0, gain: 0.35 }); }

  // 7 · Robertson only tried to write a good story, not be a prophet
  { const st = cut(6), ro = at('robertson', 6), me = at('merely', 6), sy = at('story', 6), pp = at('prophet', 6);
    add({ id: 'S07', at: st, cam: [540, 900], zoom: 0.05, note: 'a writing desk by lamp light: quill writes lines on a page, inkwell; label JUST A GOOD STORY; then the crystal ball appears small with a red X: NOT A PROPHET', draw(lt, d, t) {
      ctx.fillStyle = '#4A2F22'; ctx.fillRect(-400, -400, W + 800, H + 800); const g = ctx.createRadialGradient(540, 700, 60, 540, 800, 1100); g.addColorStop(0, 'rgba(255,214,120,0.55)'); g.addColorStop(1, 'rgba(30,15,5,0.0)'); ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, H + 800);
      piece(RR(-60, 1300, 1200, 700, 0), '#6B452E', 0.4, false);
      ctx.save(); ctx.translate(540, 880); ctx.rotate(-0.03); piece(RR(-380, -520, 760, 980, 8), '#F4ECD6', 1.2);
      const nl = 17, wr = clamp((lt - 0.2) / (sy + 0.6) * nl); ctx.fillStyle = 'rgba(40,30,20,0.55)'; for (let i = 0; i < nl; i++) { const f = clamp(wr - i); if (f <= 0) continue; ctx.fillRect(-320, -440 + i * 50, (i % 5 === 4 ? 340 : 640) * f, 9); }
      const pi = Math.min(nl - 1, Math.floor(wr)), pf = clamp(wr - pi); ctx.save(); ctx.translate(-320 + (pi % 5 === 4 ? 340 : 640) * pf, -440 + pi * 50); ctx.rotate(0.5); piece(POLY([[0, 0], [30, -420], [-8, -420]]), '#EDE6D6', 0.6, false); piece(POLY([[0, 0], [30, -420], [60, -380], [20, -300]]), '#D8D0BC', 0.3, false); ctx.restore();
      ctx.restore(); piece(RR(760, 1060, 120, 110, 22), '#1E2430', 0.9); piece(RR(790, 1030, 60, 40, 8), '#2B3242', 0.4);
      label('ROBERTSON', 540, 250, tag(lt, ro, 0.3), -0.03, 56); label('JUST A GOOD STORY', 540, 1480, tag(lt, sy - 0.2, 0.3), 0.03, 58, '#FBF6E8', RED);
      if (lt > pp - 0.35) { const k = eob(seg(lt, pp - 0.35, pp + 0.15)); ball(830, 700, 0.8 * k, { ship: 1, t }); redX(830, 700, 3.0 * eob(seg(lt, pp, pp + 0.3))); label('NOT A PROPHET', 540, 380, tag(lt, pp, 0.3), -0.04, 56, '#FBF6E8', RED); }
    } });
    cue(st, 'slide', { dur: 0.8, gain: 0.4 }); cue(st + ro, 'pop', { gain: 0.35 }); cue(st + me, 'tock', { gain: 0.3 }); cue(st + sy - 0.2, 'pop', { gain: 0.4 }); cue(st + pp, 'boing', { gain: 0.35 }); cue(st + pp + 0.15, 'thud', { gain: 0.45 }); }

  // 8 · scholars think it came from what he knew about ships: a former sailor and a captain's son
  { const sc = at('scholars', 7), ma = at('matches', 7), sh = at('ships', 7), sa = at('sailor', 7), ca = at('captain', 7), st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 880], zoom: 0.05, note: 'blue ship plan on the wall (liner outline drawn in white lines), a big brass-handled ship wheel turning, a captain cap that drops on the wheel; labels WHAT HE KNEW ABOUT SHIPS, FORMER SAILOR, A CAPTAIN\'S SON', draw(lt, d, t) {
      ctx.fillStyle = '#2C5C8F'; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 2; for (let i = 0; i < 24; i++) { ctx.beginPath(); ctx.moveTo(i * 50, 0); ctx.lineTo(i * 50, H); ctx.moveTo(0, i * 90); ctx.lineTo(W, i * 90); ctx.stroke(); }
      const dr = eio(seg(lt, 0.1, sh + 0.6)); ctx.save(); ctx.translate(540, 560); ctx.scale(1.25, 1.25); ctx.strokeStyle = '#F4F1E6'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.setLineDash([2200 * dr, 3000]);
      ctx.beginPath(); [[-392, -72], [322, -72], [394, -100], [346, 64], [-350, 64], [-394, -10], [-392, -72]].forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.stroke();
      for (const fx of [-150, -20, 110]) { ctx.beginPath(); ctx.rect(fx - 36, -380, 72, 230); ctx.stroke(); } ctx.beginPath(); ctx.rect(-300, -190, 560, 120); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      label('WHAT HE KNEW ABOUT SHIPS', 540, 190, tag(lt, ma - 0.1, 0.3), -0.02, 48);
      wheel(540, 1130, 1.25, t * 0.5 + (lt > sa ? 0 : 0)); label('FORMER SAILOR', 270, 1470, tag(lt, sa, 0.3), -0.04, 50);
      if (lt > ca - 0.25) { const q = eo(seg(lt, ca - 0.25, ca + 0.15)); ctx.save(); ctx.translate(540, lerp(300, 880, q)); ctx.rotate(-0.1 * (1 - q)); piece(ELL(0, 22, 190, 40), '#1B2A44', 0.9); piece(POLY([[-150, 20], [150, 20], [120, -60], [-120, -60]]), '#F4F1E6', 0.9); piece(RR(-150, -8, 300, 30, 6), '#1B2A44', 0, false); pin(0, -26, 22); ctx.restore(); label('A CAPTAIN\'S SON', 770, 1470, tag(lt, ca, 0.3), 0.04, 50, '#FBF6E8', RED); }
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + sc, 'tock', { gain: 0.3 }); cue(st + ma - 0.1, 'pop', { gain: 0.35 }); cue(st + sh, 'zip', { gain: 0.35 }); cue(st + sa, 'pop', { gain: 0.4 }); cue(st + ca, 'thud', { gain: 0.45 }); }

  // 9 · less a prophecy, more a sailor's guess; which part was hardest to guess? (checklist filled in)
  { const st = cut(8), pr = at('prophecy', 8), sa = at('sailor', 8), ha = at('hardest', 8), wh = at('which', 8);
    add({ id: 'S09', at: st, cam: [540, 900], zoom: 0.05, note: 'the four check cards from the hook, now filled: SIZE close (800 vs 882 feet), ICEBERG both, LIFEBOATS both, SURVIVORS 13 vs 705 with a red X; question mark wobbles; label WHICH WAS HARDEST TO GUESS?', draw(lt, d, t) {
      ctx.fillStyle = '#E9DCBC'; ctx.fillRect(-400, -400, W + 800, H + 800);
      const rows = [['SIZE', '800 vs 882 FT', 'ok'], ['ICEBERG', 'BOTH', 'ok'], ['LIFEBOATS', 'BOTH', 'ok'], ['SURVIVORS', '13 vs 705', 'no']];
      rows.forEach(([nm, sub, r], i) => { const a = st, k = tag(lt, [0.05, 0.4, 0.8, 1.2][i] + 0.0, 0.3); if (k <= 0) return; ctx.save(); ctx.translate(540, 450 + i * 235); ctx.scale(k, k); piece(RR(-420, -90, 840, 180, 16), '#FBF6E8', 0.9); ctx.fillStyle = '#3A2A1E'; ctx.font = `700 74px ${SERIF}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(nm, -380, -22); ctx.font = `700 44px ${SERIF}`; ctx.fillStyle = '#7A5A3A'; ctx.fillText(sub, -378, 44);
        const q = eob(seg(lt, [0.05, 0.4, 0.8, 1.2][i] + 0.25, [0.05, 0.4, 0.8, 1.2][i] + 0.6)); if (r === 'ok') tick(320, 0, q * 0.9); else redX(320, 0, q * 0.9); ctx.restore(); });
      label('LESS A PROPHECY', 540, 190, tag(lt, pr, 0.3), -0.03, 56); label('MORE A SAILOR\'S GUESS', 540, 1480, tag(lt, sa, 0.3), 0.03, 52, '#FBF6E8', RED);
      if (lt > wh - 0.1) { const q = tag(lt, wh - 0.1, 0.3); ctx.save(); ctx.translate(540, 330); ctx.scale(q, q); ctx.rotate(Math.sin(t * 3) * 0.06); ctx.fillStyle = RED; ctx.font = `900 150px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.strokeStyle = '#FBF6E8'; ctx.lineWidth = 12; ctx.strokeText('WHICH ONE?', 0, 0); ctx.fillText('WHICH ONE?', 0, 0); ctx.restore(); }
    } });
    cue(st + 0.05, 'pop', { gain: 0.35 }); cue(st + 0.4, 'pop', { gain: 0.3 }); cue(st + 0.8, 'pop', { gain: 0.3 }); cue(st + 1.2, 'thud', { gain: 0.45 }); cue(st + pr, 'whoosh', { gain: 0.3 }); cue(st + sa, 'pop', { gain: 0.35 }); cue(st + wh - 0.1, 'boing', { gain: 0.35 }); }

  function rrx(sx) { return sx + 450; }
  return { shots: S, cues: CUES };
}
