// New paper cut-out drawings for "5 animals that seem to break physics": trap-jaw ant (top and side), froghopper,
// click beetle + its latch and spring diagram, and backgrounds. Built on the paper kit in kit.js.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { piece, RR, CIR, ELL, POLY, SERIF } from './kit.js';
import { stroke, LG, RG, R2 } from './reuse.js';

const lrp = (a, b, k) => a + (b - a) * k;
/** two-bone leg: hip h, foot f, returns knee */
function ik(h, f, l1, l2, flip = 1) {
  let dx = f[0] - h[0], dy = f[1] - h[1], d = Math.hypot(dx, dy) || 1; d = Math.min(d, l1 + l2 - 0.5); const ux = dx / Math.hypot(dx, dy || 1e-6 ), uy = dy / (Math.hypot(dx, dy) || 1);
  const a = (d * d + l1 * l1 - l2 * l2) / (2 * d), hh = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  return [h[0] + ux * a - uy * hh * flip, h[1] + uy * a + ux * hh * flip];
}
/** a jointed paper leg: thick outline + colour, optional spines */
function jleg(pts, col, dark, w, spines = 0) {
  stroke(pts, dark, w + 6); stroke(pts, col, w);
  for (let i = 0; i < pts.length - 1; i++) { if (i === pts.length - 2 && spines) for (let k = 1; k <= spines; k++) { const u = k / (spines + 1), x = lrp(pts[i][0], pts[i + 1][0], u), y = lrp(pts[i][1], pts[i + 1][1], u); stroke([[x, y], [x + 11, y + 12]], dark, 3); } }
  for (let i = 1; i < pts.length - 1; i++) { piece(CIR(pts[i][0], pts[i][1], w * 0.62), dark, 0, false); piece(CIR(pts[i][0] - 1, pts[i][1] - 1, w * 0.4), col, 0, false); }
}

// ───────────────────────────── TRAP-JAW ANT ─────────────────────────────
const ANT = { head: '#9A3F24', headD: '#5A2012', body: '#7A3220', dark: '#2E120A', leg: '#B25A32', mand: '#D9A054' };
/** one mandible in local coords pointing +x from its hinge; teeth on the +y side */
function mandible(open = 0) {
  const p = new Path2D(); p.moveTo(0, -15); p.bezierCurveTo(60, -17, 120, -12, 178, -3); p.lineTo(178, 3); // outer edge, tip at the end
  p.lineTo(150, 9); p.lineTo(138, 20); p.lineTo(122, 8); p.lineTo(104, 18); p.lineTo(88, 8); p.lineTo(70, 14); p.lineTo(0, 20); p.closePath();
  piece(p, LG(0, -16, 0, 20, [[0, '#F0C070'], [0.6, ANT.mand], [1, '#8A5A22']]), 0.7);
  stroke([[8, -9], [140, -6]], 'rgba(255,245,210,0.55)', 4);
  piece(ELL(14, 2, 22, 18), '#6A2A16', 0.3, false);
}
/** top view, faces right, origin = middle of the head. o = { t, jaw 0 wide open .. 1 shut, walk 0..1, body (draw the body behind the head), shake } */
export function tjAnt(o = {}) {
  const t = o.t || 0, w = o.walk || 0, sh = o.shake || 0;
  ctx.save(); ctx.translate(o.x + Math.sin(t * 80) * 5 * sh, o.y + Math.cos(t * 70) * 4 * sh); ctx.rotate(o.rot || 0); ctx.scale(o.s || 1, o.s || 1);
  if (o.body !== false) {
    // legs (3 pairs) from the thorax
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) {
      const bx = -190 - i * 36, sw = Math.sin(t * 12 * w + i * 2.1 + (sd > 0 ? 1.7 : 0)) * 20 * w;
      const k1 = [bx + (i - 1) * 40 + sw, sd * 100], f = [bx + (i - 1) * 90 + sw * 1.4, sd * 190 - 6 * i];
      jleg([[bx, sd * 20], k1, f], ANT.leg, ANT.dark, 11, 0); stroke([f, [f[0] + 16, f[1] + sd * 22]], ANT.dark, 6);
    }
    // gaster, waist, thorax
    piece(ELL(-470, 0, 110, 70), LG(-570, -70, -400, 70, [[0, '#4A1E12'], [1, '#2E120A']]), 1.1);
    for (let i = 0; i < 5; i++) stroke([[-540 + i * 36, -62 + Math.abs(i - 2) * 6], [-540 + i * 36 + 8, 62 - Math.abs(i - 2) * 6]], 'rgba(150,80,50,0.35)', 4);
    piece(ELL(-495, -26, 70, 16, -0.15), 'rgba(255,220,190,0.22)', 0, false);
    piece(ELL(-360, 0, 26, 22), ANT.body, 0.8); piece(ELL(-322, 0, 20, 18), ANT.body, 0.8);
    piece(ELL(-250, 0, 84, 40), LG(-330, -40, -170, 40, [[0, '#8A3A22'], [1, '#6A2A18']]), 1);
    piece(ELL(-230, -12, 46, 12, -0.1), 'rgba(255,220,190,0.28)', 0, false);
    piece(ELL(-150, 0, 30, 24), ANT.body, 0.8);
  }
  // antennae (bent, beaded)
  for (const sd of [-1, 1]) { let px = 92, py = sd * 30, a = sd * 0.9 + Math.sin(t * 3 + sd) * 0.1; for (let k = 0; k < 7; k++) { const L = k === 0 ? 70 : 34, nx = px + Math.cos(a) * L, ny = py + Math.sin(a) * L; stroke([[px, py], [nx, ny]], ANT.dark, 8 - k * 0.5); stroke([[px, py], [nx, ny]], ANT.leg, 4); px = nx; py = ny; a += (k === 0 ? -sd * 1.3 : sd * 0.05); } }
  // mandibles behind the head edge so their bases tuck under the plate
  const ang = lrp(1.25, 0.04, clamp(o.jaw ?? 0));
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(92, sd * 26); ctx.rotate(sd * ang); ctx.scale(1, sd); mandible(); ctx.restore(); }
  // head capsule
  const hd = new Path2D(); hd.moveTo(-112, 0); hd.bezierCurveTo(-112, -64, -40, -84, 30, -76); hd.bezierCurveTo(72, -72, 98, -46, 104, -22); hd.lineTo(104, 22); hd.bezierCurveTo(98, 46, 72, 72, 30, 76); hd.bezierCurveTo(-40, 84, -112, 64, -112, 0); hd.closePath();
  piece(hd, LG(0, -80, 0, 80, [[0, '#C45A32'], [0.5, ANT.head], [1, '#6A2A16']]), 1.2);
  ctx.save(); ctx.clip(hd); ctx.strokeStyle = 'rgba(60,20,8,0.4)'; ctx.lineWidth = 3; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(-110, i * 18); ctx.quadraticCurveTo(0, i * 18 - Math.sign(i) * 8, 100, i * 12); ctx.stroke(); }
  for (let i = 0; i < 30; i++) piece(CIR(-100 + R2(i) * 190, -70 + R2(i + 9) * 140, 1.5 + R2(i + 3) * 2), 'rgba(255,220,180,0.35)', 0, false); ctx.restore();
  stroke([[-90, -40], [-30, -56], [40, -54]], 'rgba(255,235,210,0.4)', 5);
  piece(POLY([[88, -22], [112, -14], [112, 14], [88, 22]]), '#4A1E10', 0.4, false);   // front plate (clypeus)
  stroke([[90, -10], [104, -4]], '#D9A054', 4); stroke([[90, 10], [104, 4]], '#D9A054', 4);  // trigger hairs
  for (const sd of [-1, 1]) { const ex = 6, ey = sd * 72; piece(ELL(ex, ey, 30, 22, sd * 0.2), '#120806', 0.6); piece(ELL(ex - 6, ey - sd * 5, 11, 7, sd * 0.4), 'rgba(255,255,255,0.7)', 0, false); for (let i = 0; i < 6; i++) piece(CIR(ex - 18 + i * 7, ey + (R2(i) - 0.5) * 20, 3), 'rgba(120,70,60,0.5)', 0, false); }
  ctx.restore();
}
/** side view, faces right, origin = middle of the head. o = { t, jaw 0 open..1 shut, rot, legs 0 stand..1 tucked, x,y,s } */
export function tjSide(o = {}) {
  const t = o.t || 0, tk = o.legs || 0;
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot || 0); ctx.scale(o.s || 1, o.s || 1);
  const far = (f) => (f ? '#8A4A2A' : ANT.leg), farD = (f) => (f ? '#3A180C' : ANT.dark);
  for (const [fr, i] of [[true, 0], [true, 1], [true, 2], [false, 0], [false, 1], [false, 2]]) {
    const bx = -190 - i * 34 + (fr ? 14 : 0), by = 20, stand = [bx + (i - 1) * 70 + (fr ? 24 : 0), 186], tuck = [bx - 10, 70], f = [lrp(stand[0], tuck[0], tk), lrp(stand[1], tuck[1], tk)];
    const kn = ik([bx, by], f, 90, 96, -1); jleg([[bx, by], kn, f], far(fr), farD(fr), 12, 0); stroke([f, [f[0] + 18, f[1] + 5]], farD(fr), 6);
  }
  piece(ELL(-470, 6, 120, 78), LG(0, -70, 0, 90, [[0, '#6A2A18'], [1, '#2E120A']]), 1.1); piece(ELL(-490, -26, 70, 18, -0.1), 'rgba(255,220,190,0.22)', 0, false);
  piece(ELL(-350, -6, 24, 30), ANT.body, 0.8); piece(ELL(-322, -4, 16, 22), ANT.body, 0.8);
  piece(ELL(-250, -4, 92, 50, 0.04), LG(0, -50, 0, 50, [[0, '#B25A32'], [1, '#6A2A18']]), 1); piece(ELL(-240, -22, 52, 12, -0.05), 'rgba(255,220,190,0.3)', 0, false);
  piece(ELL(-150, 4, 28, 26), ANT.body, 0.8);
  // head side view with big mandible hanging forward
  const hd = new Path2D(); hd.moveTo(-100, 10); hd.bezierCurveTo(-100, -50, -30, -78, 40, -62); hd.bezierCurveTo(88, -52, 104, -20, 100, 14); hd.bezierCurveTo(90, 56, 20, 66, -40, 58); hd.bezierCurveTo(-80, 52, -100, 40, -100, 10); hd.closePath();
  ctx.save(); ctx.translate(98, 22); ctx.rotate(lrp(0.5, 1.45, clamp(o.jaw ?? 0))); ctx.scale(0.95, 0.95); mandible(); ctx.restore();
  piece(hd, LG(0, -70, 0, 66, [[0, '#C45A32'], [0.55, ANT.head], [1, '#6A2A16']]), 1.2);
  piece(ELL(20, -14, 34, 28, 0.3), '#120806', 0.5); piece(ELL(12, -24, 12, 8, 0.5), 'rgba(255,255,255,0.7)', 0, false);
  stroke([[-80, -34], [-20, -52], [60, -44]], 'rgba(255,235,210,0.4)', 5);
  { let px = 80, py = -40, a = -0.7 + Math.sin(t * 3) * 0.1; for (let k = 0; k < 6; k++) { const L = k === 0 ? 60 : 32, nx = px + Math.cos(a) * L, ny = py + Math.sin(a) * L; stroke([[px, py], [nx, ny]], ANT.dark, 8 - k * 0.6); stroke([[px, py], [nx, ny]], ANT.leg, 4); px = nx; py = ny; a += (k === 0 ? 1.2 : 0.06); } }
  ctx.restore();
}

// ───────────────────────────── FROGHOPPER ─────────────────────────────
const FH = { body: '#C2A468', dark: '#6A4E26', wing: '#D8C28C', leg: '#B58E4C', legD: '#4E3616' };
/** side view, faces right, origin = middle of the body. o = { t, k 0 crouched .. 1 hind legs fully extended, x,y,s,rot, ground y offset (feet at +gy when standing) } */
export function hopper(o = {}) {
  const t = o.t || 0, k = clamp(o.k ?? 0), gy = o.gy ?? 120;
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot || 0); ctx.scale(o.s || 1, o.s || 1);
  // far legs
  for (const [bx, fx] of [[70, 130], [10, 60], [-40, -20]]) { const f = [fx - 14, gy - 4 * (k > 0.5 ? 0 : 1)], kn = ik([bx - 14, 40], f, 56, 70, 1); jleg([[bx - 14, 40], kn, f], '#8A6A36', '#3A280E', 8, 0); }
  // near front legs
  for (const [bx, fx] of [[84, 150], [24, 80]]) { const f = [fx, gy], kn = ik([bx, 44], f, 56, 70, 1); jleg([[bx, 44], kn, f], FH.leg, FH.legD, 9, 2); stroke([f, [f[0] + 14, f[1] + 3]], FH.legD, 5); }
  // big hind leg: fat femur, long spiny tibia
  { const hip = [-80, 38], foot = [lrp(-70, -250, k), lrp(gy - 6, gy + 26, k)], kn = ik(hip, foot, 100, 140, 1);
    stroke([hip, kn], FH.legD, 46); stroke([hip, kn], LG(0, 0, 0, 0, [[0, FH.leg], [1, FH.leg]]), 38); stroke([hip, kn], 'rgba(255,240,200,0.28)', 8);
    jleg([kn, foot], FH.leg, FH.legD, 12, 4); piece(CIR(kn[0], kn[1], 15), FH.legD, 0, false); stroke([foot, [foot[0] - 16, foot[1] + 4]], FH.legD, 5); }
  // body: wedge with wings along the back
  const bd = new Path2D(); bd.moveTo(150, 12); bd.bezierCurveTo(146, -34, 80, -62, 0, -66); bd.bezierCurveTo(-90, -70, -160, -34, -196, 24); bd.lineTo(-170, 52); bd.bezierCurveTo(-80, 64, 70, 64, 150, 12); bd.closePath();
  piece(bd, LG(0, -66, 0, 60, [[0, '#E0C586'], [0.55, FH.body], [1, '#8A6C34']]), 1.2);
  ctx.save(); ctx.clip(bd);
  for (let i = 0; i < 6; i++) { const x = -150 + i * 50; ctx.fillStyle = i % 2 ? 'rgba(90,62,26,0.38)' : 'rgba(250,235,190,0.30)'; ctx.beginPath(); ctx.moveTo(x, -80); ctx.lineTo(x + 36, -80); ctx.lineTo(x + 6, 70); ctx.lineTo(x - 30, 70); ctx.closePath(); ctx.fill(); }
  for (let i = 0; i < 40; i++) piece(CIR(-170 + R2(i) * 300, -60 + R2(i + 5) * 110, 2 + R2(i + 9) * 3.5), R2(i + 2) > 0.5 ? 'rgba(70,46,20,0.5)' : 'rgba(255,245,210,0.5)', 0, false);
  ctx.restore();
  const wg = new Path2D(); wg.moveTo(80, -50); wg.bezierCurveTo(10, -66, -110, -50, -190, 20); wg.bezierCurveTo(-120, 40, -20, 30, 80, -50); wg.closePath(); piece(wg, 'rgba(225,205,150,0.8)', 0.4, false);
  for (let i = 0; i < 5; i++) stroke([[70 - i * 6, -44 + i * 5], [-60 - i * 18, -26 + i * 12], [-180 + i * 8, 20]], 'rgba(100,70,30,0.5)', 2.5);
  stroke([[-170, 26], [-190, 40]], FH.legD, 5);
  // head, eye, antenna
  piece(ELL(132, -4, 40, 44), LG(0, -40, 0, 40, [[0, '#D8BC7C'], [1, '#9A7C42']]), 0.8);
  piece(CIR(118, -16, 25), '#2A1A0C', 0.5); piece(CIR(118, -16, 18), RG(112, -22, 2, 18, [[0, '#E6B24E'], [1, '#6A3A12']]), 0, false); piece(CIR(111, -24, 6), 'rgba(255,255,255,0.8)', 0, false);
  stroke([[160, -10], [186, -24 + Math.sin(t * 5) * 3]], FH.legD, 3);
  ctx.restore();
}

// ───────────────────────────── CLICK BEETLE ─────────────────────────────
const CB = { ely: '#5A3A24', elyD: '#2E1C10', pro: '#6A4630', gold: 'rgba(230,190,110,0.5)', leg: '#7A5236' };
/** side view, faces right, origin = hinge between the prothorax and the wing covers. o = { t, bend 0..1 (front half arches up), legs 0 splayed/stand .. 1 tucked, x,y,s,rot } */
export function clickBeetle(o = {}) {
  const t = o.t || 0, tk = o.legs ?? 0, bend = o.bend || 0;
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot || 0); ctx.scale(o.s || 1, o.s || 1);
  // legs
  for (const [fr, i] of [[true, 0], [true, 1], [true, 2], [false, 0], [false, 1], [false, 2]]) {
    const bx = 60 - i * 70 + (fr ? -10 : 0), by = 40, stand = [bx + (i - 1) * 40 + (fr ? 20 : 0), 120], tuck = [bx - 6, 62], f = [lrp(stand[0], tuck[0], tk), lrp(stand[1], tuck[1], tk)];
    const kn = ik([bx, by], f, 56, 60, 1); jleg([[bx, by], kn, f], fr ? '#5A3A24' : CB.leg, '#241206', 9, 0); stroke([f, [f[0] + 12, f[1] + 4]], '#241206', 5);
  }
  // wing covers (elytra): long, parallel sided, pointed rear, ridged
  const el = new Path2D(); el.moveTo(40, 44); el.bezierCurveTo(30, -56, 120 - 330, -62, -250, -20); el.bezierCurveTo(-310, 0, -330, 20, -340, 36); el.bezierCurveTo(-200, 60, -60, 60, 40, 44); el.closePath();
  piece(el, LG(0, -60, 0, 60, [[0, '#8A5E3A'], [0.5, CB.ely], [1, CB.elyD]]), 1.2);
  ctx.save(); ctx.clip(el); ctx.strokeStyle = 'rgba(30,14,6,0.5)'; ctx.lineWidth = 3;
  for (let i = 1; i <= 6; i++) { const yy = -52 + i * 17; ctx.beginPath(); ctx.moveTo(40, yy + 16); ctx.bezierCurveTo(-60, yy - 6, -200, yy - 8, -340, 30); ctx.stroke(); }
  for (let i = 0; i < 90; i++) piece(CIR(-330 + R2(i) * 360, -54 + R2(i + 7) * 110, 1.6 + R2(i + 3) * 2), CB.gold, 0, false);
  piece(ELL(-120, -44, 140, 12, 0.02), 'rgba(255,230,190,0.22)', 0, false); ctx.restore();
  // front half: pronotum (sharp rear corners) + head, rotates about the hinge
  ctx.save(); ctx.rotate(-bend * 0.5);
  const pr = new Path2D(); pr.moveTo(-26, 42); pr.lineTo(-44, -66); pr.lineTo(20, -48); pr.bezierCurveTo(100, -60, 150, -34, 168, 8); pr.bezierCurveTo(150, 40, 90, 52, 20, 52); pr.closePath();
  piece(pr, LG(0, -66, 0, 56, [[0, '#9A6A44'], [1, '#4E3020']]), 1.1); piece(ELL(70, -30, 60, 10, -0.05), 'rgba(255,230,190,0.28)', 0, false);
  stroke([[10, -34], [100, -26], [150, -2]], 'rgba(30,14,6,0.4)', 3);
  for (let i = 0; i < 30; i++) piece(CIR(-10 + R2(i + 40) * 160, -40 + R2(i + 50) * 80, 1.5 + R2(i) * 1.5), CB.gold, 0, false);
  piece(ELL(184, 8, 34, 34), LG(0, -30, 0, 40, [[0, '#7A4E30'], [1, '#2E1C10']]), 0.8);
  piece(CIR(190, -2, 14), '#0E0806', 0.3, false); piece(CIR(185, -7, 4.5), 'rgba(255,255,255,0.8)', 0, false);
  { let px = 200, py = -14; for (let k = 0; k < 7; k++) { const nx = px + 24, ny = py - 14 + Math.sin(t * 3 + k) * 3 + k * 3; piece(POLY([[px, py], [nx, ny - 8], [nx + 10, ny + 4], [nx - 4, ny + 8]]), '#3A2210', 0, false); px = nx; py = ny; } }
  ctx.restore();
  ctx.restore();
}
/** cross-section of the hinge: rear body with a lip, front body with a peg, soft spring strip between. o = { th front body angle (rad, negative = lifted), glow 0..1 (stored energy), t, x,y,s } */
export function clickMech(o = {}) {
  const t = o.t || 0, th = o.th || 0, glow = o.glow || 0;
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s || 1, o.s || 1);
  // rear body with a socket and a lip
  const rb = new Path2D(); rb.moveTo(-460, 40); rb.lineTo(-90, 40); rb.lineTo(-90, 62); rb.lineTo(-52, 62); rb.lineTo(-30, 40); rb.lineTo(0, 40); rb.lineTo(0, 260); rb.lineTo(-460, 260); rb.closePath();
  piece(rb, LG(0, 40, 0, 260, [[0, '#7A5236'], [1, '#3E2616']]), 1.1);
  for (let i = 0; i < 6; i++) stroke([[-440 + i * 74, 80], [-420 + i * 74, 240]], 'rgba(30,14,6,0.25)', 4);
  piece(RR(-70, 36, 50, 8, 4), '#F2C14E', 0, false);                                       // the lip glints
  // soft cuticle spring across the top of the gap (stretches when loaded)
  const sp = []; const N = 14, x0 = -20, x1 = 20; for (let i = 0; i <= N; i++) { const u = i / N; sp.push([lrp(x0, x1, u) + 0, 36 - 60 * Math.sin(Math.PI * u) * (1 - glow * 0.4) + (i % 2 ? 10 : -10) * (1 - glow * 0.7) ]); }
  // front body rotating about the hinge (0,40)
  ctx.save(); ctx.translate(0, 40); ctx.rotate(th);
  const fb = new Path2D(); fb.moveTo(0, 0); fb.lineTo(0, -200); fb.lineTo(380, -200); fb.bezierCurveTo(430, -150, 430, -60, 380, 0); fb.lineTo(40, 0); fb.lineTo(40, 14); fb.lineTo(-14, 70); fb.lineTo(-52, 128); fb.lineTo(-70, 128); fb.lineTo(-60, 60); fb.lineTo(-30, 0); fb.closePath();
  piece(fb, LG(0, -200, 0, 0, [[0, '#B07C54'], [1, '#6A4630']]), 1.1);
  piece(POLY([[-52, 128], [-70, 128], [-60, 60], [-32, 6], [-22, 14], [-40, 70]]), '#F2C14E', 0.2, false);  // the peg tip glints
  for (let i = 0; i < 5; i++) stroke([[60 + i * 60, -170], [70 + i * 60, -20]], 'rgba(30,14,6,0.22)', 4);
  piece(CIR(200, -90, 52), '#2E1C10', 0.4, false); piece(CIR(200, -90, 34), '#4E3020', 0, false); piece(CIR(188, -102, 10), 'rgba(255,255,255,0.5)', 0, false);  // muscle attachment
  ctx.restore();
  // spring drawn on top
  { const pts = sp; stroke(pts, 'rgba(60,20,10,0.9)', 14); stroke(pts, glow > 0.05 ? `rgb(${Math.round(lrp(120, 255, glow))},${Math.round(lrp(190, 150, glow))},${Math.round(lrp(120, 40, glow))})` : '#8AC0A0', 8); }
  if (glow > 0.15) { ctx.save(); ctx.globalAlpha = glow * 0.5; const g = RG(0, 40, 4, 120, [[0, 'rgba(255,220,120,0.9)'], [1, 'rgba(255,160,40,0)']]); ctx.fillStyle = g; ctx.fillRect(-120, -80, 240, 240); ctx.restore(); }
  piece(CIR(0, 40, 14), '#B8902F', 0.5, false); piece(CIR(-3, 37, 5), '#E9C96A', 0, false);   // hinge pin
  ctx.restore();
}

// ───────────────────────────── BACKGROUNDS ─────────────────────────────
function sky(c0, c1) { const g = ctx.createLinearGradient(0, -300, 0, H + 300); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.fillRect(-500, -500, W + 1000, H + 1000); }
function hills(y, amp, col, seed, drift = 0, w = 1400) { const p = new Path2D(); p.moveTo(-300, H + 400); for (let x = -300; x <= W + 300; x += 60) p.lineTo(x, y + Math.sin((x + drift) / w * TAU * 1.3 + seed) * amp + Math.sin((x + drift) * 0.011 + seed * 3) * amp * 0.35); p.lineTo(W + 300, H + 400); p.closePath(); piece(p, col, 0.4, false); }
function blades(y, t, col, n = 26, hmin = 90, hmax = 240, seed = 0, sway = 1) {
  for (let i = 0; i < n; i++) { const x = -60 + i * (W + 120) / n + R2(i + seed) * 40, h = hmin + R2(i + seed + 5) * (hmax - hmin), sw = Math.sin(t * 1.6 + i * 0.7) * 16 * sway;
    const p = new Path2D(); p.moveTo(x - 16, y); p.quadraticCurveTo(x - 6 + sw * 0.4, y - h * 0.6, x + sw, y - h); p.quadraticCurveTo(x + 10 + sw * 0.4, y - h * 0.5, x + 16, y); p.closePath(); piece(p, col, 0.3, false); }
}
function motes(t, n = 30, col = 'rgba(255,255,230,0.5)', speed = 18) { for (let i = 0; i < n; i++) { const x = ((R2(i) * 1300 + t * speed * (0.5 + R2(i + 1))) % 1300) - 110, y = ((R2(i + 2) * 2200 - t * speed * 0.6 * (0.4 + R2(i + 3))) % 2200 + 2200) % 2200 - 150; piece(CIR(x, y, 2 + R2(i + 4) * 4), col, 0, false); } }
/** meadow / leaf litter: sunny layered paper hills and grass. ground = y of the soil line */
export function meadow(t, o = {}) {
  const gy = o.ground ?? 1250;
  sky(o.sky0 ?? '#9ED6E8', o.sky1 ?? '#EAF3D2');
  piece(CIR(900, 260, 120), 'rgba(255,248,200,0.8)', 0, false); piece(CIR(900, 260, 80), '#FFF3B0', 0, false);
  hills(gy - 360, 70, '#8FC273', 1, t * 6); hills(gy - 250, 60, '#6FAE5E', 4, -t * 10); blades(gy - 120, t, '#5B9A4E', 22, 120, 260, 3);
  piece(RR(-300, gy, W + 600, H), '#8A6238', 0.6, false); piece(RR(-300, gy, W + 600, 24), '#6FAE5E', 0.5, false);
  for (let i = 0; i < 14; i++) piece(ELL(-100 + i * 100 + R2(i) * 40, gy + 80 + R2(i + 3) * 250, 20 + R2(i + 6) * 30, 10 + R2(i + 8) * 12), 'rgba(70,40,18,0.5)', 0, false);
  motes(t, 18);
}
export function ground(gy, col = '#8A6238') { piece(RR(-300, gy, W + 600, H), col, 0.6, false); piece(RR(-300, gy, W + 600, 22), 'rgba(255,230,180,0.25)', 0, false); for (let i = 0; i < 14; i++) piece(ELL(-100 + i * 100 + R2(i) * 40, gy + 60 + R2(i + 3) * 300, 20 + R2(i + 6) * 30, 9 + R2(i + 8) * 12), 'rgba(50,28,12,0.45)', 0, false); }
/** deep blue water with light shafts, weed and drifting bubbles */
export function water(t, o = {}) {
  sky(o.c0 ?? '#2A9DB8', o.c1 ?? '#0B3550');
  ctx.save(); ctx.globalAlpha = 0.14; ctx.fillStyle = '#fff'; for (const [x0, w0] of [[100, 120], [420, 70], [780, 140]]) { ctx.beginPath(); ctx.moveTo(x0 + Math.sin(t * 0.4 + x0) * 30, -100); ctx.lineTo(x0 + w0 + Math.sin(t * 0.4 + x0) * 30, -100); ctx.lineTo(x0 + w0 * 2.6 - 200, H); ctx.lineTo(x0 - 200, H); ctx.closePath(); ctx.fill(); } ctx.restore();
  hills(1450, 50, '#C9B27A', 2, t * 4); hills(1550, 40, '#A89258', 5, -t * 6);
  for (let i = 0; i < 9; i++) { const x = 40 + i * 125 + R2(i) * 50, h = 160 + R2(i + 3) * 220, pts = []; for (let j = 0; j <= 8; j++) { const u = j / 8; pts.push([x + Math.sin(t * 1.3 + i + u * 3) * 24 * u, 1560 - u * h]); } stroke(pts, i % 2 ? '#2E8A5A' : '#3FA66B', 22); }
  for (let i = 0; i < 22; i++) { const life = (t * 0.12 * (0.6 + R2(i)) + R2(i + 3)) % 1, x = R2(i + 5) * 1100 + Math.sin(t + i) * 14, y = 1700 - life * 1900, r = 6 + R2(i + 7) * 14; ctx.save(); ctx.globalAlpha = 0.55; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); ctx.restore(); }
}
/** dark spotlight page: near-black with one warm pool of light */
export function spot(t, x = 540, y = 800, col = '#3A2A1E') { ctx.fillStyle = '#0E0A08'; ctx.fillRect(-500, -500, W + 1000, H + 1000); const g = ctx.createRadialGradient(x, y, 60, x, y, 900); g.addColorStop(0, col); g.addColorStop(1, 'rgba(14,10,8,0)'); ctx.fillStyle = g; ctx.fillRect(-500, -500, W + 1000, H + 1000); motes(t, 16, 'rgba(255,230,190,0.35)', 10); }
/** warm paper page with a faint grid */
export function page(col = '#EADFC4') { ctx.fillStyle = col; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.save(); ctx.strokeStyle = 'rgba(120,90,50,0.10)'; ctx.lineWidth = 2; for (let x = 0; x <= W; x += 90) { ctx.beginPath(); ctx.moveTo(x, -400); ctx.lineTo(x, H + 400); ctx.stroke(); } for (let y = 0; y <= H; y += 90) { ctx.beginPath(); ctx.moveTo(-400, y); ctx.lineTo(W + 400, y); ctx.stroke(); } const g = ctx.createRadialGradient(540, 900, 400, 540, 900, 1250); g.addColorStop(0, 'rgba(90,60,30,0)'); g.addColorStop(1, 'rgba(90,60,30,0.32)'); ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.restore(); }
/** a starburst for an impact */
export function burst(x, y, s, col = '#F2C14E', rot = 0, spikes = 14) { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); const p = new Path2D(); for (let i = 0; i < spikes * 2; i++) { const a = i / (spikes * 2) * TAU, r = i % 2 ? 56 : 120; i ? p.lineTo(Math.cos(a) * r, Math.sin(a) * r) : p.moveTo(Math.cos(a) * r, Math.sin(a) * r); } p.closePath(); piece(p, col, 0.8); piece(CIR(0, 0, 40), '#FFF3C8', 0, false); ctx.restore(); }
/** an arrow along a curve of points with a head at the end */
export function trail(pts, col, w, k = 1) { const n = Math.max(2, Math.floor(pts.length * clamp(k))); const p = pts.slice(0, n); if (p.length < 2) return; ctx.save(); ctx.globalAlpha = 0.9; stroke(p, col, w); ctx.restore(); }
export function disc(txt, x, y, s, col = '#C8322B', size = 110) { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); piece(CIR(0, 0, 86), col, 1); piece(CIR(0, 0, 70), 'rgba(255,255,255,0.14)', 0, false); ctx.fillStyle = '#FBF3DC'; ctx.font = `700 ${size}px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 6); ctx.restore(); }
