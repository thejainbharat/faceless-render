// WHAT HAPPENS IF YOU HOLD IN A SNEEZE? : paper cut-out animation.
// Everything is a cut paper piece (paper texture, light edge, soft drop shadow). A jointed paper puppet (brass pins at
// the shoulder and elbow) drives a paper car; a paper "cutaway" window shows the windpipe inside his neck.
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

// ── colours ────────────────────────────────────────────────────────────────
const SKIN = '#EDBB93', SKIN_D = '#D99E76', HAIR = '#4A2E22', SHIRT = '#D95B43', SHIRT_D = '#B9462F', PANTS = '#34405C', DESK = '#E8DAC0';

// ── the puppet (profile facing right). Origin = hips. Angles: f = degrees forward from straight down ──────────
const SH = [20, -270], NECK = [12, -320], UA = 150, FA = 140;
function arm(fUp, fFore, col, front) {
  ctx.save(); ctx.translate(...SH); ctx.rotate(-D(fUp));
  piece(RR(-26, -10, 52, UA + 20, 26), col, 0.6);
  ctx.translate(0, UA); ctx.rotate(-D(fFore - fUp));
  piece(RR(-21, -8, 42, FA + 10, 21), SKIN, 0.6);
  piece(ELL(0, FA + 8, 30, 34), SKIN, 0.5);
  if (front) pin(0, 0);
  ctx.restore();
  if (front) pin(...SH);
}
/** head pieces in head-local coords (pivot at the neck) */
function head(o) {
  const t = o.t || 0;
  piece(ELL(-16, -118, 22, 32), SKIN_D, 0.3);                                                       // ear (behind)
  const p = new Path2D(); p.moveTo(-50, 0); p.bezierCurveTo(-130, -20, -142, -205, -30, -248); p.bezierCurveTo(70, -262, 122, -192, 116, -138);
  p.lineTo(112, -120); p.lineTo(110, -78); p.quadraticCurveTo(112, -52, 104, -40); p.quadraticCurveTo(100, -10, 60, 0); p.closePath();
  piece(p, SKIN, 1);
  piece(ELL(-16, -118, 20, 30), SKIN_D, 0); piece(ELL(-12, -118, 9, 16), '#C98B66', 0, false);
  if (o.cheek) piece(ELL(72, -66, 24 + 20 * o.cheek, 18 + 16 * o.cheek), '#F2A98C', 0.2, false);
  // nose (own piece, twitches)
  ctx.save(); ctx.translate(110, -112); ctx.rotate(D(o.nose || 0)); piece(POLY([[-4, -16], [38, 18], [32, 26], [-4, 26]]), SKIN, 0.4); ctx.restore();
  // eye: squint by squashing; lid 0 open .. 1 shut
  const lid = clamp(o.lid || 0), wide = o.wide ? 1.35 : 1;
  if (lid > 0.92) { ctx.strokeStyle = '#2B1D17'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(52, -138); ctx.quadraticCurveTo(66, -130, 80, -138); ctx.stroke(); }
  else { ctx.save(); ctx.translate(66, -140); ctx.scale(wide, (1 - lid * 0.85) * wide); piece(ELL(0, 0, 12, 17), '#2B1D17', 0, false); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(4, -6, 4, 0, TAU); ctx.fill(); ctx.restore(); }
  ctx.save(); ctx.translate(66, -168 - (o.brow || 0) * 10); ctx.rotate(D(-8 + (o.frown || 0) * 18)); piece(RR(-30, -7, 60, 14, 7), HAIR, 0.2); ctx.restore();
  // mouth
  ctx.strokeStyle = '#7A3A2E'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath();
  if (o.mouth === 'o') { piece(ELL(98, -54, 9, 13), '#7A3A2E', 0, false); } else if (o.mouth === 'tight') { ctx.moveTo(86, -52); ctx.lineTo(104, -54); ctx.stroke(); } else { ctx.moveTo(84, -50); ctx.quadraticCurveTo(96, -46, 106, -52); ctx.stroke(); }
  // hair: back + top + fringe
  const h = new Path2D(); h.moveTo(-60, -40); h.bezierCurveTo(-148, -80, -138, -236, -30, -258); h.bezierCurveTo(48, -272, 104, -232, 112, -192);
  h.quadraticCurveTo(70, -210, 40, -196); h.quadraticCurveTo(10, -222, -20, -200); h.quadraticCurveTo(-60, -180, -70, -110); h.quadraticCurveTo(-74, -70, -60, -40); h.closePath();
  piece(h, HAIR, 0.7);
}
function puppet(o) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s || 1, o.s || 1); ctx.rotate(D(o.lean || 0));
  arm(o.farUp ?? 75, o.farFore ?? 110, SHIRT_D, false);                                             // far arm
  if (o.stand) { const sw = o.walk ? Math.sin(o.t * 6) * 0.25 : 0; for (const [lx, a, c] of [[-40, sw, '#2A3550'], [30, -sw, PANTS]]) { ctx.save(); ctx.translate(lx, 10); ctx.rotate(a); piece(RR(-34, 0, 68, 300, 30), c, 0.5); piece(RR(-40, 286, 110, 38, 16), '#3A2A1E', 0.4); ctx.restore(); } } else piece(POLY([[0, 10], [200, 20], [210, 60], [0, 60]]), PANTS, 0.5);                               // thigh
  piece(RR(-95, -310, 200, 330, 70), SHIRT, 1);                                                     // torso
  piece(RR(-14, -350, 56, 60, 20), SKIN_D, 0.3);                                                    // neck
  if (o.inside) o.inside();                                                                         // cutaway goes on the torso/neck
  ctx.save(); ctx.translate(...NECK); ctx.rotate(D(o.head || 0)); head(o); ctx.restore();
  if (o.insideHead) o.insideHead();
  if (!o.noNearArm) arm(o.up ?? 75, o.fore ?? 110, SHIRT, true);                                     // near arm
  ctx.restore();
}
// world position of a point given in head-local coords, for a puppet drawn at (x, y, s) with head tilt (deg)
function headPt(o, hx, hy) { const a = D(o.head || 0), s = o.s || 1; const rx = hx * Math.cos(a) - hy * Math.sin(a), ry = hx * Math.sin(a) + hy * Math.cos(a); return [o.x + (NECK[0] + rx) * s, o.y + (NECK[1] + ry) * s]; }

// ── the outside world: layered paper sky, hills, trees, road; scrolls with t ─────────────────────────
function outside(t, speed = 1) {
  ctx.fillStyle = '#A8D5E6'; ctx.fillRect(-400, -400, W + 800, H + 800);
  for (let i = 0; i < 4; i++) { const x = ((i * 380 - t * 40 * speed) % 1600 + 1600) % 1600 - 300, y = 220 + (i % 2) * 160; const p = new Path2D(); for (const [dx, dy, r] of [[-60, 0, 50], [0, -28, 66], [62, 0, 48]]) { p.moveTo(x + dx + r, y + dy); p.arc(x + dx, y + dy, r, 0, TAU); } piece(p, '#FBF7EC', 0.5); }
  const hills = (base, amp, col, sp, seed) => { const off = (t * sp * speed) % 600; const p = new Path2D(); p.moveTo(-400, H + 400); for (let x = -400; x <= W + 400; x += 40) p.lineTo(x, base - Math.abs(Math.sin((x + off) / 300 + seed)) * amp); p.lineTo(W + 400, H + 400); p.closePath(); piece(p, col, 0.8); };
  hills(1000, 140, '#9CC27A', 60, 1); hills(1100, 90, '#7CAE5E', 140, 2.2);
  for (let i = 0; i < 6; i++) { const x = ((i * 300 - t * 260 * speed) % 1800 + 1800) % 1800 - 400; piece(RR(x - 10, 980, 20, 160, 8), '#7A5236', 0.5); piece(CIR(x, 960, 70 + (i % 3) * 12), i % 2 ? '#5E9A4C' : '#6FAE58', 0.7); }
  piece(RR(-400, 1180, W + 800, 400, 0), '#6E6A66', 0.6);
  for (let i = 0; i < 8; i++) { const x = ((i * 260 - t * 500 * speed) % 2080 + 2080) % 2080 - 400; ctx.fillStyle = '#F4EFE2'; ctx.fillRect(x, 1290, 130, 16); }
}
// paper car body with a window hole (even-odd), tyres; drawn over the puppet
function carBody(t, bob = 0) {
  ctx.save(); ctx.translate(0, bob);
  const p = new Path2D(); p.moveTo(40, 1260); p.lineTo(40, 900); p.quadraticCurveTo(50, 815, 200, 800); p.lineTo(250, 800); p.lineTo(300, 420); p.quadraticCurveTo(312, 372, 380, 372);
  p.lineTo(760, 372); p.quadraticCurveTo(820, 372, 846, 420); p.lineTo(980, 800); p.quadraticCurveTo(1050, 812, 1050, 900); p.lineTo(1050, 1260); p.closePath();
  p.moveTo(318, 448); p.lineTo(770, 448); p.lineTo(900, 806); p.lineTo(300, 806); p.closePath();
  ctx.save(); ctx.shadowColor = 'rgba(55,35,15,0.38)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 10; ctx.fillStyle = '#2F8C8A'; ctx.fill(p, 'evenodd'); ctx.restore();
  ctx.save(); ctx.clip(p, 'evenodd'); ctx.fillStyle = PAT || (PAT = paperPattern()); ctx.fill(p, 'evenodd'); ctx.restore();
  ctx.save(); ctx.strokeStyle = 'rgba(255,250,240,0.5)'; ctx.lineWidth = 4; ctx.stroke(p); ctx.restore();
  piece(RR(60, 930, 980, 26, 13), '#257372', 0.3); piece(RR(640, 870, 90, 22, 11), '#E9E2D2', 0.4);      // trim + door handle
  ctx.restore();
  for (const wx of [250, 840]) { ctx.save(); ctx.translate(wx, 1250 + bob * 0.3); piece(CIR(0, 0, 110), '#2A2522', 1); piece(CIR(0, 0, 54), '#CFC6B4', 0.4); ctx.rotate(t * 9); for (let k = 0; k < 5; k++) { ctx.rotate(TAU / 5); piece(RR(-6, 10, 12, 34, 6), '#9C9282', 0, false); } ctx.restore(); }
}
function wheel(rot = 0) { ctx.save(); ctx.translate(735, 800); ctx.rotate(-0.28); piece(RR(-14, -10, 28, 140, 10), '#3A3330', 0.5); ctx.restore(); ctx.save(); ctx.translate(722, 775); ctx.rotate(-0.28 + rot); const p = new Path2D(); p.ellipse(0, 0, 34, 130, 0, 0, TAU); p.ellipse(0, 0, 16, 104, 0, 0, TAU, true); piece(p, '#2F2A27', 0.7); ctx.restore(); }
function seat() { ctx.save(); ctx.translate(330, 1060); ctx.rotate(D(-10)); piece(RR(-80, -420, 120, 440, 40), '#5B4E6E', 0.6); piece(RR(-70, -510, 100, 90, 30), '#5B4E6E', 0.5); ctx.restore(); }

// ── the inside view: cutaway window in his neck + chest showing the windpipe ─────────────────────────
// puppet-local coords (origin hips). Windpipe from under the jaw down to the chest.
const PIPE_TOP = -395, PIPE_BOT = -150, PIPE_X = 52, PIPE_R = 22, HOLE_Y = -300;
function cutaway(o) {
  const win = new Path2D(); win.roundRect(-40, -420, 190, 380, 40);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 20; ctx.fillStyle = '#5E1F28'; ctx.fill(win); ctx.restore();
  ctx.save(); ctx.clip(win);
  piece(RR(-60, -440, 240, 420, 0), '#7C2A35', 0, false);
  for (let i = 0; i < 6; i++) piece(ELL(-20 + rnd(i) * 180, -400 + rnd(i + 3) * 360, 40 + rnd(i + 5) * 30, 26, rnd(i) * 3), '#8E3541', 0, false);
  // lungs
  const lp = (o.lungs ?? 1); piece(ELL(18, -95, 54 * lp, 80 * lp, 0.15), '#E58C99', 0.6); piece(ELL(100, -95, 50 * lp, 76 * lp, -0.15), '#E58C99', 0.6);
  // windpipe: tube + cartilage rings, swells with pressure
  const sw = 1 + (o.swell || 0) * 0.35, r = PIPE_R * sw;
  piece(RR(PIPE_X - r, PIPE_TOP - 40, r * 2, PIPE_BOT - PIPE_TOP + 40, r), o.redPipe ? '#F08A8A' : '#F2B6BE', 0.5);
  for (let y = PIPE_TOP - 20; y < PIPE_BOT; y += 26) piece(RR(PIPE_X - r - 3, y, r * 2 + 6, 10, 5), '#FBE3E6', 0, false);
  piece(POLY([[PIPE_X - 10, PIPE_BOT - 10], [PIPE_X + 10, PIPE_BOT - 10], [26, -150], [10, -160]]), '#F2B6BE', 0.2, false);
  piece(POLY([[PIPE_X - 10, PIPE_BOT - 10], [PIPE_X + 10, PIPE_BOT - 10], [96, -160], [80, -150]]), '#F2B6BE', 0.2, false);
  // the tear
  if (o.tear) { const s = o.tear; ctx.save(); ctx.translate(PIPE_X + r - 2, HOLE_Y); ctx.scale(s, s); piece(POLY([[0, -22], [12, -12], [2, -4], [14, 6], [2, 14], [10, 24], [-4, 22], [-6, -20]]), '#3A0D12', 0.3, false); ctx.restore(); }
  // air balls
  (o.air || []).forEach(([ax, ay, ar]) => piece(CIR(ax, ay, ar), '#FFF4D2', 0.5));
  ctx.restore();
  ctx.save(); ctx.lineWidth = 8; ctx.strokeStyle = '#F7EFDC'; ctx.setLineDash([16, 10]); ctx.stroke(win); ctx.restore();
}
/** air ball positions (puppet-local) for a mode: 'up' bounce up and down the pipe, 'press' crowd at the top, 'leak' out of the tear */
function airBalls(t, mode, n = 14, swell = 0) {
  const out = [], r = PIPE_R * (1 + swell * 0.35);
  for (let i = 0; i < n; i++) {
    const a = rnd(i) - 0.5, br = 8 + rnd(i + 4) * 6;
    if (mode === 'up') { const ph = (t * 1.4 + rnd(i + 2)) % 2, u = ph < 1 ? ph : 2 - ph; out.push([PIPE_X + a * r * 1.2, lerp(PIPE_BOT - 10, PIPE_TOP - 20, u), br]); }
    else if (mode === 'press') { out.push([PIPE_X + a * r * 1.4 + Math.sin(t * 30 + i) * 2, PIPE_TOP - 20 + Math.pow(rnd(i + 2), 1.5) * 150, br]); }
    else { if (i % 2) out.push([PIPE_X + a * r * 1.2, lerp(PIPE_BOT - 10, HOLE_Y, (t * 0.8 + rnd(i + 2)) % 1), br]); else { const ph = (t * 0.7 + rnd(i + 6)) % 1; out.push([PIPE_X + r + ph * 90, HOLE_Y + (rnd(i + 8) - 0.5) * 120 * ph, br * (1 - ph * 0.4)]); } }
  }
  return out;
}
function studio(seed = 0) { ctx.fillStyle = DESK; ctx.fillRect(-400, -400, W + 800, H + 800); if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = PAT; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.restore(); const g = ctx.createRadialGradient(960, 540, 400, 960, 600, 1400); g.addColorStop(0, 'rgba(90,60,30,0)'); g.addColorStop(1, 'rgba(90,60,30,0.35)'); ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, H + 800); }
const view = (cx, cy, z) => { ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cx, -cy); };


// ═══════════════ PAPER CUT video: hand, paper sheet, fingertip skin cross-section, magnifier ═══════════════
/** close-up hand, index finger pointing right. Origin = wrist. o = { x, y, s, rot, bend (deg, index finger knuckle), cut (0..1), drop (0..1), sensors (0..1) } */
const KNUCKLE = [150, -80], FING = 250;
function hand(o) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s || 1, o.s || 1); ctx.rotate(o.rot || 0);
  piece(RR(-200, -100, 140, 200, 36), SHIRT, 0.8);
  for (let i = 0; i < 3; i++) piece(RR(110, -18 + i * 44, 92, 44, 22), SKIN_D, 0.4);
  piece(RR(-90, -120, 250, 210, 80), SKIN, 1);
  for (let i = 0; i < 3; i++) piece(RR(120, -14 + i * 44, 80, 38, 19), SKIN, 0.3);
  if (o.wrinkle) { ctx.save(); ctx.strokeStyle = `rgba(150,90,60,${0.7 * o.wrinkle})`; ctx.lineWidth = 3; for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) { const xx = 168 + k * 8; ctx.beginPath(); ctx.moveTo(xx, -10 + i * 44); ctx.quadraticCurveTo(xx + 5, 6 + i * 44, xx, 20 + i * 44); ctx.stroke(); } ctx.restore(); }
  if (o.nerve) { ctx.save(); ctx.strokeStyle = '#F2C14E'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(242,193,78,0.9)'; ctx.shadowBlur = 14 * o.nerve; ctx.globalAlpha = clamp(o.nerve); ctx.beginPath(); ctx.moveTo(-190, 10); ctx.quadraticCurveTo(0, 20, KNUCKLE[0], KNUCKLE[1] + 4); ctx.stroke(); ctx.restore(); }
  ctx.save(); ctx.translate(60, -110); ctx.rotate(-0.55); piece(RR(-20, -30, 130, 58, 29), SKIN, 0.5); ctx.restore();
  // index finger with a knuckle pin, nail, and the cut on its tip
  ctx.save(); ctx.translate(...KNUCKLE); ctx.rotate(-D(o.bend || 0));
  const pf = 1 + (o.puff || 0) * 0.28; piece(RR(-10, -32 * pf, FING + 20, 64 * pf, 32 * pf), SKIN, 0.8);
  piece(RR(FING - 58, -30, 56, 24, 11), '#F6D9C6', 0.2);
  if (o.wrinkle) { ctx.save(); ctx.strokeStyle = `rgba(150,90,60,${0.8 * o.wrinkle})`; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (let k = 0; k < 8; k++) { const xx = FING - 128 + k * 15; ctx.beginPath(); ctx.moveTo(xx, -27); ctx.quadraticCurveTo(xx + 9, -4, xx - 2, 27); ctx.stroke(); } ctx.restore(); }
  if (o.nerve) { ctx.save(); ctx.strokeStyle = '#F2C14E'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(242,193,78,0.9)'; ctx.shadowBlur = 14 * o.nerve; ctx.globalAlpha = clamp(o.nerve); ctx.beginPath(); ctx.moveTo(-10, 4); ctx.lineTo(o.nerveCut ? FING * 0.35 : FING - 30, 4); if (o.nerveCut) { ctx.moveTo(FING * 0.5, 4); ctx.lineTo(FING - 30, 4); } ctx.stroke(); ctx.restore(); if (o.nerveCut) redX(FING * 0.43, 4, 0.35); }
  if (o.cut) {
    const w = 3 + (o.open || 0) * 9;
    ctx.save(); ctx.strokeStyle = '#B5232B'; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(FING - 100, 30); ctx.lineTo(lerp(FING - 100, FING - 40, o.cut), 30 - 6 * o.cut); ctx.stroke(); ctx.restore();
    if (o.drop) piece(ELL(FING - 70, 40 + 8 * o.drop, 6 * o.drop, 8 * o.drop), '#C8322B', 0.2, false);
  }
  if (o.sensors) for (let i = 0; i < 40; i++) { const sx = FING - 70 + R2(i) * 80, sy = -26 + R2(i + 5) * 52; const a = clamp(o.sensors * 2 - R2(i + 9)); if (a > 0) { ctx.globalAlpha = a; ctx.fillStyle = o.hot ? '#E8443A' : '#F2C14E'; ctx.beginPath(); ctx.arc(sx, sy, 6, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; } }
  pin(0, 0, 8);
  ctx.restore();
  if (o.palmSensors) for (let i = 0; i < 6; i++) { const a = clamp(o.palmSensors * 2 - R2(i + 3)); if (a > 0) { ctx.globalAlpha = a; ctx.fillStyle = '#F2C14E'; ctx.beginPath(); ctx.arc(-40 + R2(i + 2) * 180, -90 + R2(i + 7) * 160, 6, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; } }
  ctx.restore();
}
const R2 = (i) => { const v = Math.sin(i * 91.7 + 17.3) * 43758.5453; return v - Math.floor(v); };
function tipWorld(o, along = FING - 70, off = 30) { const s = o.s || 1, a = (o.rot || 0), b = -D(o.bend || 0); const lx = KNUCKLE[0] + along * Math.cos(b) - off * Math.sin(b), ly = KNUCKLE[1] + along * Math.sin(b) + off * Math.cos(b); return [o.x + (lx * Math.cos(a) - ly * Math.sin(a)) * s, o.y + (lx * Math.sin(a) + ly * Math.cos(a)) * s]; }
/** a sheet of lined paper (local origin = centre) */
function sheet(x, y, rot, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  piece(POLY([[-260, -340], [190, -340], [260, -270], [260, 340], [-260, 340]]), '#FBF8EF', 1.1);
  piece(POLY([[190, -340], [190, -270], [260, -270]]), '#E6DDC8', 0.3);
  for (let i = 0; i < 11; i++) { ctx.fillStyle = 'rgba(80,130,190,0.35)'; ctx.fillRect(-230, -250 + i * 52, 460, 3); }
  ctx.fillStyle = 'rgba(200,60,60,0.35)'; ctx.fillRect(-190, -340, 3, 680);
  ctx.restore();
}
// fingertip skin cross-section (screen coords). Layers: epidermis, dermis with nerve endings, fat with blood vessels
const EPI = 600, DERM = 690, FAT = 920, BOT = 1180, CX = 540;
const NERVES = Array.from({ length: 24 }, (_, i) => ({ x: 70 + i * 40 + (R2(i) - 0.5) * 16, top: 705 + R2(i + 3) * 40 }));
function skinSection(o) {
  const t = o.t || 0, heal = 1 - (o.close || 0), depth = (o.cut || 0) * 125 * heal, w = ((o.cut || 0) * 70 + (o.open || 0) * 50) * heal;
  ctx.fillStyle = DESK; ctx.fillRect(-400, -400, W + 800, H + 800); if (!PAT) PAT = paperPattern(); ctx.save(); ctx.fillStyle = PAT; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.restore();
  const band = (y0, y1, col, sh) => piece(RR(40, y0, 1000, y1 - y0, y0 === EPI ? 30 : 0), col, sh);
  band(FAT, BOT, '#F4D58A', 0.8);
  for (let i = 0; i < 9; i++) piece(ELL(100 + i * 112, 1050 + (i % 2) * 40, 52, 34), '#F7E2A8', 0, false);
  for (const vy of [960, 1110]) { const p = new Path2D(); p.moveTo(40, vy); for (let px = 40; px <= 1040; px += 40) p.lineTo(px, vy + Math.sin(px / 90 + vy) * 12); for (let px = 1040; px >= 40; px -= 40) p.lineTo(px, vy + 30 * (1 - 0.6 * (o.squeeze || 0)) + Math.sin(px / 90 + vy) * 12); p.closePath(); piece(p, '#C8322B', 0.5); }
  band(DERM, FAT, '#E9A090', 0.8);
  // nerve endings: yellow branches up from the deep layer, ending just under the skin surface
  NERVES.forEach((n, i) => {
    const near = Math.abs(n.x - CX) < 150, hot = o.flash && near && (Math.sin(t * 14 + i * 1.7) > -0.2), col = hot ? '#E8443A' : '#F2C14E';
    const vis = clamp((o.nerves ?? 1) * 1.6 - R2(i + 1) * 0.6); if (vis <= 0) return;
    ctx.save(); ctx.globalAlpha = vis; ctx.strokeStyle = '#7A5A1A'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    const path = () => { ctx.beginPath(); ctx.moveTo(n.x + 10, FAT + 20); ctx.quadraticCurveTo(n.x - 18, (FAT + n.top) / 2, n.x, n.top); ctx.moveTo(n.x, n.top + 26); ctx.lineTo(n.x - 20, n.top + 6); ctx.moveTo(n.x, n.top + 34); ctx.lineTo(n.x + 22, n.top + 14); };
    path(); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 5; path(); ctx.stroke();
    for (const [dx, dy] of [[0, 0], [-20, 6], [22, 14]]) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(n.x + dx, n.top + dy, hot ? 10 : 7, 0, TAU); ctx.fill(); }
    ctx.restore();
  });
  if (o.ridges) { const rg = o.ridges, p = new Path2D(); p.moveTo(40, DERM); p.lineTo(40, EPI + 20 * rg); for (let px = 40; px <= 1040; px += 10) p.lineTo(px, EPI + 20 * rg + Math.sin(px / 36) * 26 * rg); p.lineTo(1040, DERM); p.closePath(); piece(p, '#F3C9A6', 1); } else band(EPI, DERM, '#F3C9A6', 1);
  for (let i = 0; i < 16; i++) { ctx.strokeStyle = 'rgba(160,100,70,0.25)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(70 + i * 62, EPI + 40, 26, 3.5, 5.9); ctx.stroke(); }
  // the cut: a ragged wedge
  if (depth > 1) {
    const p = new Path2D(); p.moveTo(CX - w, EPI - 4);
    for (let k = 1; k <= 6; k++) p.lineTo(lerp(CX - w, CX - 6, k / 6) + (R2(k) - 0.5) * 10, EPI + depth * k / 6);
    for (let k = 6; k >= 0; k--) p.lineTo(lerp(CX + w, CX + 6, k / 6) + (R2(k + 20) - 0.5) * 10, EPI + depth * k / 6 - 4);
    p.closePath(); ctx.save(); ctx.fillStyle = '#5A1E22'; ctx.fill(p); ctx.restore();
  }
  // air wisps over the open cut
  if (o.air) for (let i = 0; i < 4; i++) { const ph = (t * 0.6 + i * 0.25) % 1, ax = lerp(150, 950, ph); ctx.save(); ctx.globalAlpha = Math.sin(ph * Math.PI) * o.air; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); const ay = 470 + i * 34; ctx.moveTo(ax - 120, ay); ctx.bezierCurveTo(ax - 60, ay - 30, ax, ay + 30, ax + 70, ay); ctx.arc(ax + 70, ay - 22, 22, Math.PI / 2, -Math.PI * 0.8, true); ctx.stroke(); ctx.restore(); }
  // layer tags
  if (o.tags) { const s = o.tags; label('SKIN', 170, EPI + 45, s, -0.04, 44); label('NERVES', 880, 790, s, 0.03, 44); label('BLOOD VESSELS', 780, 1000, s, -0.03, 44); }
}
/** a paper edge seen up close; rough = 0 (smooth line) .. 1 (fibres and teeth) */
function paperEdge(y, rough, x0 = -300, x1 = W + 300, seed = 0) {
  const p = new Path2D(); p.moveTo(x0, H + 400); p.lineTo(x0, y);
  for (let px = x0; px <= x1; px += 14) p.lineTo(px, y + rough * ((R2(px * 0.37 + seed) - 0.5) * 40 + Math.sin(px / 23) * 10));
  p.lineTo(x1, H + 400); p.closePath(); piece(p, '#FBF8EF', 1);
  if (rough > 0.05) { ctx.save(); ctx.strokeStyle = 'rgba(150,130,100,0.8)'; ctx.lineWidth = 3; for (let i = 0; i < 60; i++) { const fx = x0 + R2(i + seed) * (x1 - x0), fy = y + (R2(i + 3) - 0.5) * 30 * rough; ctx.globalAlpha = rough; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.quadraticCurveTo(fx + 10, fy - 30 * rough, fx + (R2(i + 7) - 0.5) * 50, fy - (30 + R2(i + 9) * 50) * rough); ctx.stroke(); } ctx.restore(); }
}


// ═══════════════ DETAILED ANATOMY KIT (mosquito video) ═══════════════
// Real shapes in paper style: layered pieces, shading, fine strokes. All functions are pure (time in, drawing out).
const INK = '#26232A', CREAM = '#F3EFE6';
function stroke(pts, col, w, close = false) { ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); if (close) ctx.closePath(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
function curve(x0, y0, cx, cy, x1, y1, col, w) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke(); }

// ── MOSQUITO (Aedes look), side view facing right. Origin = thorax centre. ~560 px long at s = 1 ──
// o = { x, y, s, rot, flap (wing phase, radians) | wingUp (0..1 folded..raised), fill (0..1 blood in abdomen), fly (legs trail), male, sheathBend (0..1), proboscisLen }
function mosquito(o) {
  const s = o.s || 1, fill = o.fill || 0;
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  // far legs (lighter, behind)
  if (!o.noLegs) legs(o, true);
  // far wing
  wing(o, -1);
  // abdomen: 8 segments, white bands, swells red with blood
  const sw = 1 + fill * 0.75, abd = new Path2D(); abd.moveTo(-50, -14 * sw); abd.bezierCurveTo(-120, -30 * sw, -230, -10 * sw + 10, -300, 52); abd.quadraticCurveTo(-306, 66, -292, 70); abd.bezierCurveTo(-220, 70 + 22 * sw, -110, 62 + 18 * sw, -50, 50 + 8 * sw); abd.closePath();
  piece(abd, fill > 0.05 ? mixCol('#2B2A2E', '#B01E2A', Math.min(1, fill * 1.15)) : '#2B2A2E', 0.9, false);
  ctx.save(); ctx.clip(abd); for (let k = 0; k < 8; k++) { const bx = -78 - k * 30; ctx.fillStyle = fill > 0.3 ? 'rgba(255,190,190,0.55)' : '#ECE8DE'; ctx.beginPath(); ctx.moveTo(bx, -60); ctx.lineTo(bx + 8, -60); ctx.lineTo(bx + 10, 140); ctx.lineTo(bx + 2, 140); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(bx - 24, -60, 3, 200); }
  if (fill > 0.1) { ctx.globalAlpha = 0.5 * fill; ctx.fillStyle = '#FF7A7A'; ctx.beginPath(); ctx.ellipse(-170, -2 * sw + 8, 110, 14 * sw, -0.12, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
  ctx.restore();
  // thorax: humped, black with the white lyre markings on the back
  const th = new Path2D(); th.moveTo(-60, 30); th.bezierCurveTo(-70, -40, -10, -70, 40, -48); th.bezierCurveTo(78, -30, 82, 30, 60, 52); th.bezierCurveTo(30, 70, -40, 66, -60, 30); th.closePath();
  piece(th, '#2E2C31', 1);
  ctx.save(); ctx.clip(th); ctx.strokeStyle = '#EDEAE2'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-10, -52); ctx.quadraticCurveTo(30, -46, 46, -20); ctx.stroke(); ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(-24, -40); ctx.quadraticCurveTo(10, -26, 20, 6); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-40, 10); ctx.lineTo(-6, 30); ctx.stroke(); for (let i = 0; i < 14; i++) { ctx.fillStyle = 'rgba(240,236,226,0.5)'; ctx.beginPath(); ctx.arc(-40 + R2(i) * 100, -30 + R2(i + 3) * 80, 2.2, 0, TAU); ctx.fill(); } ctx.restore();
  // near wing over the body
  wing(o, 1);
  // head: small, almost all compound eye
  const hx = 84, hy = 22;
  piece(CIR(hx, hy, 33), '#2A282C', 0.6);
  const eye = CIR(hx + 4, hy - 2, 28); piece(eye, '#5B2E2C', 0.2, false);
  ctx.save(); ctx.clip(eye); for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) { const ex = hx - 26 + c * 7 + (r % 2) * 3.5, ey = hy - 30 + r * 7; ctx.fillStyle = (r + c) % 3 ? '#7A3E3A' : '#8E4B44'; ctx.beginPath(); ctx.arc(ex, ey, 2.8, 0, TAU); ctx.fill(); } ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(hx - 6, hy - 14, 10, 5, -0.5, 0, TAU); ctx.fill(); ctx.restore();
  // antennae: female = thin with short hair whorls; male = big feathery plumes
  for (const side of [0, 1]) {
    const ax = hx + 18, ay = hy - 18, ex = ax + 70 + side * 18, ey = ay - 120 + side * 10;
    curve(ax, ay, ax + 40 + side * 10, ay - 50, ex, ey, '#3A363C', 3.5);
    for (let k = 1; k <= 12; k++) { const t = k / 13, px = (1 - t) * (1 - t) * ax + 2 * (1 - t) * t * (ax + 40 + side * 10) + t * t * ex, py = (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * (ay - 50) + t * t * ey, L = o.male ? 46 : 8;
      ctx.strokeStyle = o.male ? '#5A5560' : '#4A4650'; ctx.lineWidth = o.male ? 1.6 : 1.4; for (let h = 0; h < (o.male ? 10 : 4); h++) { const a = h / (o.male ? 10 : 4) * TAU; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a) * L, py + Math.sin(a) * L * 0.8); ctx.stroke(); } }
  }
  // palps (short in females, long in males)
  stroke([[hx + 26, hy + 10], [hx + 48 + (o.male ? 120 : 0), hy + 40 + (o.male ? 150 : 0)]], '#2E2B31', 5);
  if (!o.male) stroke([[hx + 46, hy + 37], [hx + 52, hy + 44]], '#E9E5DA', 4);
  // proboscis: the labium sheath (scaly) with the labella lobes at the tip
  const pl = o.proboscisLen ?? 200, sb = o.sheathBend || 0;
  if (sb <= 0.01) { ctx.save(); ctx.translate(hx + 26, hy + 14); ctx.rotate(0.95); piece(RR(0, -5, pl, 10, 5), '#332F35', 0.4, false); for (let i = 1; i < 12; i++) stroke([[i * pl / 12, -5], [i * pl / 12 - 6, 5]], 'rgba(160,150,160,0.5)', 1.2); piece(ELL(pl + 4, 0, 9, 6), '#4A4450', 0.2, false); ctx.restore(); }
  // legs in front
  if (!o.noLegs) legs(o, false);
  ctx.restore();
}
function mixCol(a, b, t) { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; }
function wing(o, side) {
  const up = o.wingUp ?? 0, flap = o.flap != null ? Math.sin(o.flap) : 0, ang = -0.12 - up * 0.7 - flap * 0.6 + (side < 0 ? -0.08 : 0);
  ctx.save(); ctx.translate(-10, -40); ctx.rotate(ang);
  const w = new Path2D(); w.moveTo(0, 0); w.bezierCurveTo(-60, -34, -200, -34, -250, -8); w.bezierCurveTo(-210, 16, -80, 18, 0, 6); w.closePath();
  ctx.save(); ctx.globalAlpha = side < 0 ? 0.35 : 0.55; ctx.fillStyle = '#E8EEF3'; ctx.fill(w); ctx.restore();
  ctx.save(); ctx.clip(w); ctx.strokeStyle = 'rgba(70,80,95,0.55)'; ctx.lineWidth = 1.6; for (const [a, b] of [[-6, -22], [-2, -14], [2, -6], [4, 2], [6, 8]]) { ctx.beginPath(); ctx.moveTo(-6, a * 0.5); ctx.quadraticCurveTo(-130, b, -250, b * 0.5); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-120, -22); ctx.lineTo(-140, 6); ctx.moveTo(-170, -18); ctx.lineTo(-180, 8); ctx.stroke(); ctx.restore();
  ctx.strokeStyle = 'rgba(80,80,90,0.6)'; ctx.lineWidth = 1; for (let i = 0; i < 40; i++) { const t = i / 40, x = -250 * t, y = 6 + 12 * Math.sin(t * Math.PI) * (1 - t); ctx.beginPath(); ctx.moveTo(x, y + 4); ctx.lineTo(x - 3, y + 10); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2; ctx.stroke(w);
  ctx.restore();
}
function legs(o, far) {
  const base = [[30, 48], [8, 54], [-18, 50]];
  base.forEach(([bx, by], i) => {
    const f = o.fly ? 1 : 0, sgn = i === 0 ? 1 : i === 1 ? 0.2 : -1, wob = Math.sin((o.t || 0) * 3 + i) * 0.05 * f;
    const k1 = [bx + sgn * (60 + 20 * i) - f * 80, by + 70 - f * 20], k2 = [k1[0] + sgn * 70 - f * 100, k1[1] + (o.fly ? 30 : 110)], ft = [k2[0] + sgn * 50 - f * 60, k2[1] + (o.fly ? 20 : 40)];
    const dx = far ? -14 : 0, col = far ? '#5A5660' : '#2B2830';
    ctx.save(); ctx.translate(dx, far ? -6 : 0); ctx.rotate(wob);
    stroke([[bx, by], k1], col, far ? 5 : 6); stroke([k1, k2], col, far ? 4 : 5); stroke([k2, ft], col, far ? 3 : 3.5);
    for (const [p, q] of [[k1, k2], [k2, ft]]) for (let b = 0.2; b < 1; b += 0.33) { const mx = p[0] + (q[0] - p[0]) * b, my = p[1] + (q[1] - p[1]) * b; ctx.fillStyle = far ? 'rgba(235,232,224,0.6)' : '#EDEAE2'; ctx.beginPath(); ctx.arc(mx, my, far ? 2.5 : 3.2, 0, TAU); ctx.fill(); }
    ctx.restore();
  });
}

// ── THE SIX STYLETS (exploded view, each with its real shape). Origin = top of the bundle, pointing down. ──
const STY = [
  { k: 'maxilla', name: 'SAW', col: '#4E8FD6' }, { k: 'maxilla', name: 'SAW', col: '#4E8FD6' },
  { k: 'mandible', name: 'CLAMP', col: '#F2C14E' }, { k: 'mandible', name: 'CLAMP', col: '#F2C14E' },
  { k: 'labrum', name: 'STRAW', col: '#D9534F' }, { k: 'hypo', name: 'SPIT TUBE', col: '#6FAE58' },
];
function stylet(kind, len, col, w = 1) {
  // drawn pointing down from (0,0) to (0,len)
  if (kind === 'maxilla') { const tz = Math.min(len * 0.45, 26 * w), st2 = tz / 8, p = new Path2D(); p.moveTo(-5 * w, 0); p.lineTo(5 * w, 0); p.lineTo(5 * w, len - tz); for (let i = 0; i < 8; i++) { p.lineTo(5 * w + 6 * w, len - tz + i * st2 + st2 * 0.4); p.lineTo(5 * w, len - tz + i * st2 + st2); } p.lineTo(0, len); p.lineTo(-5 * w, len - tz); p.closePath(); piece(p, col, 0.4, false); }
  else if (kind === 'mandible') { const p = new Path2D(); p.moveTo(-3.5 * w, 0); p.lineTo(3.5 * w, 0); p.lineTo(3 * w, len - 20); p.quadraticCurveTo(0, len + 6, -3 * w, len - 20); p.closePath(); piece(p, col, 0.4, false); }
  else if (kind === 'labrum') { piece(RR(-8 * w, 0, 16 * w, len, 8 * w), col, 0.5, false); stroke([[0, 6], [0, len - 10]], 'rgba(90,20,20,0.55)', 4 * w); for (let i = 0; i < 5; i++) stroke([[-8 * w, len - 8 - i * 6], [-12 * w, len - 12 - i * 6]], col, 2); }
  else { piece(RR(-4 * w, 0, 8 * w, len, 4 * w), col, 0.4, false); stroke([[0, 4], [0, len - 6]], 'rgba(30,70,30,0.55)', 2 * w); }
}
/** fan of the six stylets spreading from a bundle point (x, y). spread 0..1 */
function styletFan(x, y, len, spread, labels = 0, w = 2.6) {
  STY.forEach((st, i) => { const a = (i - 2.5) * 0.2 * spread; ctx.save(); ctx.translate(x, y); ctx.rotate(a); stylet(st.k, len, st.col, w); ctx.restore(); });
  if (labels > 0) { const groups = [['SAW x2', [0, 1], '#2F6FB5'], ['CLAMP x2', [2, 3], '#8A6A12'], ['STRAW', [4], '#B5302C'], ['SPIT TUBE', [5], '#3F7F36']];
    groups.forEach(([name, ids, col], g) => { const a = ((ids[0] + ids[ids.length - 1]) / 2 - 2.5) * 0.2 * spread, tx = x + Math.sin(-a) * (len + 20), ty = y + Math.cos(a) * (len + 20), lx = Math.max(150, Math.min(930, tx)), ly = y + len + 110 + (g % 2) * 80;
      ctx.save(); ctx.globalAlpha = Math.min(1, labels); ctx.setLineDash([8, 8]); stroke([[tx, ty], [lx, ly - 30]], col, 3); ctx.restore(); label(name, lx, ly, labels, (g % 2 ? 0.03 : -0.03), 36, '#FBF6E8', col); }); }
}

// ── SKIN CROSS-SECTION, realistic layers. Screen space: surface at y = S0, from x = -100 to 1180 ──
const S0 = 560, SC = 16, EPI_B = 700, DERM_B = 1180, FAT_B = 1440;
const DEJ = (x) => EPI_B + Math.sin(x / 46) * 26 + Math.sin(x / 19) * 6;      // wavy epidermis/dermis border (rete ridges)
function skinDetail(o = {}) {
  const t = o.t || 0, bump = o.bump || 0, BX = o.bx ?? 540;
  const surf = (x) => S0 - bump * 110 * Math.exp(-Math.pow((x - BX) / 260, 2));
  // air above
  ctx.fillStyle = '#EADFCB'; ctx.fillRect(-400, -400, W + 800, S0 + 400); if (!PAT) PAT = paperPattern(); ctx.save(); ctx.fillStyle = PAT; ctx.fillRect(-400, -400, W + 800, S0 + 400); ctx.restore();
  // fat layer (hypodermis): lobules
  piece(RR(-300, DERM_B - 20, W + 600, 600, 0), '#F2D58C', 0.6, false);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) { const fx = -60 + c * 110 + (r % 2) * 55, fy = DERM_B + 40 + r * 90; piece(ELL(fx, fy, 52, 40, R2(c + r * 9) * 0.6), (r + c) % 2 ? '#F7E1A6' : '#F5DB98', 0.15, false); }
  // dermis
  const derm = new Path2D(); derm.moveTo(-300, DERM_B); for (let x = -300; x <= W + 300; x += 8) derm.lineTo(x, DEJ(x) - (surf(x) - S0) * -1 * 0); derm.lineTo(W + 300, DERM_B); derm.closePath();
  piece(derm, o.red ? mixCol('#EAA79A', '#E07A6E', o.red) : '#EAA79A', 0.4, false);
  ctx.save(); ctx.clip(derm); ctx.strokeStyle = 'rgba(255,235,228,0.55)'; ctx.lineWidth = 3; for (let i = 0; i < 26; i++) { const y = 760 + (i % 13) * 32, x0 = -100 + R2(i) * 200 + (i > 12 ? 600 : 0); ctx.beginPath(); ctx.moveTo(x0, y); for (let k = 1; k < 8; k++) ctx.lineTo(x0 + k * 60, y + Math.sin(k * 1.3 + i) * 12); ctx.stroke(); } ctx.restore();
  // hair follicle + sebaceous gland (left), sweat gland coil + duct (right)
  ctx.save(); ctx.translate(150, 0); const fol = new Path2D(); fol.moveTo(-20, S0); fol.lineTo(-60, 1010); fol.quadraticCurveTo(-58, 1060, -10, 1056); fol.lineTo(26, S0); fol.closePath(); piece(fol, '#E3AE93', 0.6, false); ctx.save(); ctx.strokeStyle = '#B97F65'; ctx.lineWidth = 3; ctx.stroke(fol); ctx.restore(); piece(ELL(-34, 1040, 34, 26), '#C9876B', 0.4, false); stroke([[-34, 1040], [4, S0], [30, S0 - 160]], '#4A3328', 10); piece(ELL(18, 840, 40, 30), '#F0D7A8', 0.4, false); for (let i = 0; i < 5; i++) piece(CIR(8 + (i % 3) * 14, 830 + Math.floor(i / 3) * 16, 6), '#E8C48C', 0, false); ctx.restore();
  ctx.save(); ctx.translate(930, 0); ctx.strokeStyle = '#E8D9B8'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, surf(930) + 4); for (let y = S0; y < 1040; y += 14) ctx.lineTo(Math.sin(y / 30) * 10, y); ctx.stroke(); for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(Math.cos(i * 1.4) * 22, 1080 + Math.sin(i * 1.4) * 18, 16, 0, TAU); ctx.stroke(); } ctx.restore();
  // blood vessels: an arteriole (red) and venule (blue-purple) running sideways, with capillary loops up into the papillae
  const vy = o.vy ?? 990, wide = 1 + (o.widen || 0) * 0.45;
  for (const [yy, col, r] of [[vy, '#C62A33', 28 * wide], [vy + 92, '#7A4D8C', 30 * wide]]) { const p = new Path2D(); p.moveTo(-300, yy - r); for (let x = -300; x <= W + 300; x += 20) p.lineTo(x, yy - r + Math.sin(x / 160 + yy) * 10); for (let x = W + 300; x >= -300; x -= 20) p.lineTo(x, yy + r + Math.sin(x / 160 + yy) * 10); p.closePath(); piece(p, col, 0.6, false); ctx.save(); ctx.clip(p); for (let i = 0; i < 18; i++) { const cx2 = ((i * 80 + t * 160 * (col === '#C62A33' ? 1 : -1)) % 1500 + 1500) % 1500 - 200; ctx.fillStyle = col === '#C62A33' ? '#E0505A' : '#9A6AAE'; ctx.beginPath(); ctx.ellipse(cx2, yy + Math.sin(i) * r * 0.4, 13, 9, i, 0, TAU); ctx.fill(); } ctx.restore(); }
  const PLX = 830; stroke(Array.from({ length: 70 }, (_, i) => [-300 + i * 24, PLX + Math.sin(i * 0.7) * 8]), '#C24A4F', 5 * wide); stroke(Array.from({ length: 70 }, (_, i) => [-300 + i * 24, PLX + 18 + Math.sin(i * 0.7 + 1) * 8]), '#8E5A9E', 5 * wide);
  for (let i = 0; i < 9; i++) { const cx2 = 46 + i * 144; const top = DEJ(cx2) - 6; ctx.lineCap = 'round'; ctx.strokeStyle = '#C24A4F'; ctx.lineWidth = 4 * wide; ctx.beginPath(); ctx.moveTo(cx2 - 8, PLX); ctx.bezierCurveTo(cx2 - 14, top + 40, cx2 - 8, top, cx2, top); ctx.stroke(); ctx.strokeStyle = '#8E5A9E'; ctx.beginPath(); ctx.moveTo(cx2, top); ctx.bezierCurveTo(cx2 + 8, top, cx2 + 14, top + 40, cx2 + 8, PLX + 18); ctx.stroke(); }
  for (const xx of [200, 640, 1000]) { stroke([[xx, PLX + 18], [xx + 20, vy - 24]], '#C24A4F', 6 * wide); }
  // nerves: yellow fibres from deep, ending in free endings just under the epidermis
  for (let i = 0; i < 6; i++) { const nx = 118 + i * 180 + (R2(i) - 0.5) * 20, top = DEJ(nx) + 16, hot = o.itch && Math.sin(t * 14 + i * 1.7) > -0.3, col = hot ? '#FF5040' : '#F2C14E';
    ctx.save(); if (hot) { ctx.shadowColor = 'rgba(255,80,60,0.9)'; ctx.shadowBlur = 16; } ctx.strokeStyle = '#7A5A1A'; ctx.lineWidth = 7; ctx.lineCap = 'round'; const path = () => { ctx.beginPath(); ctx.moveTo(nx + 30, DERM_B - 30); ctx.bezierCurveTo(nx - 20, 1000, nx + 20, 860, nx, top); ctx.moveTo(nx, top + 30); ctx.lineTo(nx - 22, top + 4); ctx.moveTo(nx, top + 40); ctx.lineTo(nx + 24, top + 16); }; path(); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 3.5; path(); ctx.stroke(); for (const [ddx, ddy] of [[0, 0], [-22, 4], [24, 16]]) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(nx + ddx, top + ddy, hot ? 7 : 5, 0, TAU); ctx.fill(); } ctx.restore(); }
  // mast cells near the vessels (lilac, packed with purple granules); burst releases histamine
  (o.mast || []).forEach(([mx, my, burst2], i) => { piece(ELL(mx, my, 34, 28, 0.3), '#C9A3DA', 0.5); piece(ELL(mx + 4, my, 12, 10), '#6B3D7E', 0, false); for (let g = 0; g < 18; g++) { const a = g / 18 * TAU + i, r = 16 + (g % 3) * 4 + (burst2 || 0) * (40 + R2(g + i) * 90); ctx.globalAlpha = 1 - (burst2 || 0) * 0.3; ctx.fillStyle = '#7D3C98'; ctx.beginPath(); ctx.arc(mx + Math.cos(a) * r, my + Math.sin(a) * r * 0.8, 4, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; } });
  // epidermis: rows of cells, flatter toward the top, dark basal row
  const epi = new Path2D(); epi.moveTo(-300, surf(-300)); for (let x = -300; x <= W + 300; x += 8) epi.lineTo(x, surf(x)); for (let x = W + 300; x >= -300; x -= 8) epi.lineTo(x, DEJ(x)); epi.closePath();
  piece(epi, '#F3C9A6', 0.8, false);
  ctx.save(); ctx.clip(epi); for (let r = 0; r < 7; r++) for (let c = -2; c < 40; c++) { const cx2 = c * 32 + (r % 2) * 16, cy2 = surf(cx2) + SC + 8 + r * 20, w2 = 13 - r * 0.5, h2 = 4 + r * 1.3; ctx.fillStyle = r === 6 ? '#D99877' : r > 3 ? '#EDB996' : '#F6D3B5'; ctx.beginPath(); ctx.ellipse(cx2, cy2, w2, h2, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(150,90,70,0.45)'; if (r > 1) { ctx.beginPath(); ctx.arc(cx2, cy2, 2.4, 0, TAU); ctx.fill(); } } ctx.restore();
  // stratum corneum: thin flaky top layer
  ctx.save(); ctx.strokeStyle = '#E9D7C2'; ctx.lineWidth = 3; for (let x = -300; x <= W + 300; x += 22) { ctx.beginPath(); ctx.moveTo(x, surf(x) + 4); ctx.lineTo(x + 26, surf(x + 26) + 2); ctx.stroke(); } ctx.restore();
  // fluid leak + redness around a widened vessel
  if (o.leak) { ctx.save(); ctx.globalAlpha = 0.4 * o.leak; ctx.fillStyle = '#F7E9A8'; ctx.beginPath(); ctx.ellipse(BX, 880, 300 * o.leak, 170 * o.leak, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  // layer tags
  if (o.tags) { const s2 = o.tags; label('SKIN SURFACE', 160, S0 - 60, s2, -0.04, 34); label('BLOOD VESSELS', 820, vy - 64, s2, 0.03, 34); label('NERVE', 620, 760, s2 * (o.nerveTag ? 1 : 0), -0.03, 30); }
}
/** a red blood cell, face on (biconcave: lighter dimple in the middle). */
function rbc(x, y, r, a = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); piece(ELL(0, 0, r, r * 0.92), '#C8262E', 0.4, false); ctx.fillStyle = 'rgba(240,110,110,0.6)'; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.5, r * 0.45, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(120,10,20,0.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.92, r * 0.84, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
function platelet(x, y, r, a) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); const p = new Path2D(); for (let i = 0; i < 9; i++) { const ang = i / 9 * TAU, rr2 = r * (0.7 + R2(i + Math.floor(a * 10)) * 0.5); i ? p.lineTo(Math.cos(ang) * rr2, Math.sin(ang) * rr2) : p.moveTo(Math.cos(ang) * rr2, Math.sin(ang) * rr2); } p.closePath(); piece(p, '#B89ACB', 0.2, false); ctx.restore(); }

// ── ARM SURFACE (macro, top view): skin lines, pores, fine hairs; bump = welt ──
function armSurface(o = {}) {
  const t = o.t || 0, cx = o.bx ?? 560, cy = o.by ?? 900, bump = o.bump || 0;
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#EBB894'); g.addColorStop(1, '#DE9F7A'); ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, H + 800);
  if (!PAT) PAT = paperPattern(); ctx.save(); ctx.fillStyle = PAT; ctx.globalAlpha = 0.9; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.restore();
  // skin lines: a fine diamond grid of creases
  ctx.save(); ctx.strokeStyle = 'rgba(160,95,65,0.22)'; ctx.lineWidth = 2; for (let i = -40; i < 60; i++) { ctx.beginPath(); ctx.moveTo(i * 46 - 600, -200); ctx.lineTo(i * 46 + 900, 2200); ctx.stroke(); ctx.beginPath(); ctx.moveTo(i * 52 + 1200, -200); ctx.lineTo(i * 52 - 400, 2200); ctx.stroke(); } ctx.restore();
  // pores
  for (let i = 0; i < 160; i++) { ctx.fillStyle = 'rgba(140,80,55,0.35)'; ctx.beginPath(); ctx.arc(R2(i) * 1300 - 100, R2(i + 7) * 2100 - 100, 2 + R2(i + 3) * 2, 0, TAU); ctx.fill(); }
  // welt
  if (bump > 0) { const halo = ctx.createRadialGradient(cx, cy, 10, cx, cy, 300 * bump); halo.addColorStop(0, 'rgba(220,70,70,0.55)'); halo.addColorStop(1, 'rgba(220,70,70,0)'); ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cx, cy, 300 * bump, 0, TAU); ctx.fill(); piece(ELL(cx, cy, 120 * bump, 100 * bump), '#F0A992', 0.9 * bump, false); ctx.fillStyle = `rgba(255,240,230,${0.45 * bump})`; ctx.beginPath(); ctx.ellipse(cx - 30 * bump, cy - 34 * bump, 50 * bump, 26 * bump, -0.4, 0, TAU); ctx.fill(); ctx.fillStyle = '#9C2A2E'; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, TAU); ctx.fill(); }
  // fine hairs, bending a little
  for (let i = 0; i < 70; i++) { const hx = R2(i + 11) * 1300 - 100, hy = R2(i + 23) * 2100 - 100, L = 40 + R2(i + 5) * 70, a = 0.6 + R2(i + 2) * 0.5 + Math.sin(t + i) * 0.03; ctx.fillStyle = 'rgba(120,70,45,0.6)'; ctx.beginPath(); ctx.arc(hx, hy, 3, 0, TAU); ctx.fill(); curve(hx, hy, hx + Math.cos(a) * L * 0.5, hy + Math.sin(a) * L * 0.3 - 10, hx + Math.cos(a) * L, hy + Math.sin(a) * L * 0.6, 'rgba(90,55,38,0.75)', 2.4); }
}
// ── DUSK PORCH (wide scene) ──
function dusk(t) {
  const g = ctx.createLinearGradient(0, 0, 0, 1300); g.addColorStop(0, '#2D2F5A'); g.addColorStop(0.55, '#B95A6C'); g.addColorStop(1, '#F2A65A'); ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, H + 800);
  piece(CIR(820, 900, 120), '#FCD38A', 0.3, false);
  const hills = (base, amp, col, seed) => { const p = new Path2D(); p.moveTo(-400, H + 400); for (let x = -400; x <= W + 400; x += 40) p.lineTo(x, base - Math.abs(Math.sin(x / 300 + seed)) * amp); p.lineTo(W + 400, H + 400); p.closePath(); piece(p, col, 0.8); };
  hills(1060, 120, '#5B4A6E', 1); hills(1140, 80, '#3E3557', 2.4);
  piece(RR(-300, 1200, W + 600, 700, 0), '#6B4A3A', 0.6, false); for (let i = 0; i < 14; i++) stroke([[-300 + i * 110, 1200], [-300 + i * 110, 1900]], 'rgba(40,25,20,0.35)', 4);
  for (let i = 0; i < 8; i++) { const bx = 120 + R2(i) * 860, by = 300 + R2(i + 4) * 600, a = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#FFF3A8'; ctx.shadowColor = '#FFF3A8'; ctx.shadowBlur = 16; ctx.beginPath(); ctx.arc(bx, by, 5, 0, TAU); ctx.fill(); ctx.restore(); }
}

// ═══════════════ EAR KIT (ear-water video): front cross-section of the right ear + detailed side-view outer ear ═══════════════
// Section layout (screen coords at view 1): outside air on the left, the canal runs right from the opening (300, 930)
// through a gentle S bend to the eardrum (~712, 928); middle ear (ossicles), inner ear (cochlea, canals), brain above.
const CAN0 = [300, 930], CAN3 = [705, 928];
function canalP(k = 0) {
  const S1 = [470, 838], S2 = [560, 1000], L1 = [435, 929], L2 = [570, 928];
  return [CAN0, [lerp(S1[0], L1[0], k), lerp(S1[1], L1[1], k)], [lerp(S2[0], L2[0], k), lerp(S2[1], L2[1], k)], CAN3];
}
function cb(P, u) { const a = 1 - u; return [0, 1].map((j) => a * a * a * P[0][j] + 3 * a * a * u * P[1][j] + 3 * a * u * u * P[2][j] + u * u * u * P[3][j]); }
function cnorm(P, u) { const p = cb(P, Math.max(0, u - 0.01)), q = cb(P, Math.min(1, u + 0.01)); const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; }
const canalR = (u) => 44 - 12 * Math.exp(-Math.pow((u - 0.62) / 0.18, 2));
function canalPt(P, u, off) { const c = cb(P, u), n = cnorm(P, u); return [c[0] + n[0] * off, c[1] + n[1] * off]; }
/** closed band along the canal from u0 to u1, half-width rf(u) */
function tube(P, u0, u1, rf, n = 32) {
  const p = new Path2D();
  for (let i = 0; i <= n; i++) { const u = lerp(u0, u1, i / n), q = canalPt(P, u, rf(u)); i ? p.lineTo(...q) : p.moveTo(...q); }
  for (let i = n; i >= 0; i--) { const u = lerp(u0, u1, i / n), q = canalPt(P, u, -rf(u)); p.lineTo(...q); }
  p.closePath(); return p;
}
const headX = (y) => 312 + Math.pow((y - 930) / 700, 2) * 90;
const rotP = (p, c, a) => [c[0] + (p[0] - c[0]) * Math.cos(a) - (p[1] - c[1]) * Math.sin(a), c[1] + (p[0] - c[0]) * Math.sin(a) + (p[1] - c[1]) * Math.cos(a)];
function arrow(x0, y0, x1, y1, col = '#FBF6E8', w = 14) {
  const a = Math.atan2(y1 - y0, x1 - x0); stroke([[x0, y0], [x1 - Math.cos(a) * 20, y1 - Math.sin(a) * 20]], 'rgba(40,25,15,0.55)', w + 6); stroke([[x0, y0], [x1 - Math.cos(a) * 20, y1 - Math.sin(a) * 20]], col, w);
  ctx.save(); ctx.translate(x1, y1); ctx.rotate(a); piece(POLY([[8, 0], [-34, -26], [-34, 26]]), col, 0.4); ctx.restore();
}

/** o = { t, k (0 natural bend .. 1 straightened), pinnaUp, water [u0,u1], air 0..1, soft 0..1, germs 0..1, drumGlow, swab (tip u), plug (wax u), cup (0 off, else lift 0..1) } */
function earSection(o = {}) {
  const t = o.t || 0, k = o.k || 0, P = canalP(k), soft = o.soft || 0;
  // the side of the head: skin, then soft tissue
  const hp = (inset) => { const p = new Path2D(); p.moveTo(headX(-900) + inset, -900); for (let y = -900; y <= 2800; y += 50) p.lineTo(headX(y) + inset, y); p.lineTo(2600, 2800); p.lineTo(2600, -900); p.closePath(); return p; };
  piece(hp(0), SKIN, 1); piece(hp(22), '#E2998A', 0, false);
  for (let i = 0; i < 16; i++) piece(ELL(380 + R2(i) * 320, 1130 + R2(i + 4) * 420, 40 + R2(i + 2) * 30, 26, R2(i) * 3), '#D98478', 0, false);
  // brain above, with its folds
  const br = new Path2D(); br.moveTo(440, -900); br.lineTo(440, 560); br.bezierCurveTo(600, 640, 800, 600, 2600, 560); br.lineTo(2600, -900); br.closePath(); piece(br, '#EDB9C0', 0.5);
  ctx.save(); ctx.clip(br); for (let i = 0; i < 30; i++) { const gx = 450 + (i % 6) * 120, gy = 60 + Math.floor(i / 6) * 110; curve(gx, gy, gx + 50, gy - 60 + (i % 2) * 120, gx + 120, gy + 10, '#C98A94', 6); } ctx.restore();
  // temporal bone (spongy) around the inner canal, middle ear and inner ear
  const bone = new Path2D(); bone.moveTo(420, 690); bone.bezierCurveTo(600, 620, 900, 640, 1500, 600); bone.lineTo(1500, 1180); bone.bezierCurveTo(900, 1220, 600, 1160, 430, 1120); bone.bezierCurveTo(400, 980, 400, 820, 420, 690); bone.closePath();
  piece(bone, '#EEE1C3', 0.8);
  ctx.save(); ctx.clip(bone); for (let i = 0; i < 140; i++) { ctx.fillStyle = 'rgba(190,165,115,0.45)'; ctx.beginPath(); ctx.ellipse(420 + R2(i) * 700, 620 + R2(i + 9) * 600, 4 + R2(i + 3) * 8, 3 + R2(i + 5) * 5, R2(i) * 3, 0, TAU); ctx.fill(); } ctx.restore();
  // middle ear: an air pocket behind the eardrum, tube down to the throat
  const mid = new Path2D(); mid.moveTo(705, 860); mid.bezierCurveTo(715, 770, 790, 760, 815, 800); mid.bezierCurveTo(850, 860, 852, 980, 830, 1030); mid.bezierCurveTo(800, 1062, 752, 1050, 735, 1000); mid.closePath();
  const et = [[810, 1030], [880, 1120], [990, 1260], [1120, 1400]]; stroke(et, '#C9707A', 30); stroke(et, '#F4D3CF', 16);
  piece(mid, '#FAF0E2', 0.3, false);
  // inner ear: three loop canals, vestibule, snail-shell cochlea, nerve to the brain
  const LAB = '#E9BE8E', LAB_D = '#9C6B3E';
  const loop = (cx, cy, rx, ry, rot) => { ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, rot, 0, TAU); ctx.strokeStyle = LAB_D; ctx.lineWidth = 18; ctx.stroke(); ctx.strokeStyle = LAB; ctx.lineWidth = 11; ctx.stroke(); };
  loop(905, 790, 46, 58, 0.2); loop(965, 845, 62, 36, -0.1); loop(930, 868, 34, 50, 0.9);
  const nv = [[970, 960], [1030, 930], [1120, 915]]; stroke(nv, '#9A7A1A', 18); stroke(nv, '#F2C14E', 11);
  piece(ELL(880, 905, 38, 30), LAB, 0.3);
  piece(ELL(915, 1000, 72, 64), '#E3B07E', 0.4);
  const sp = []; for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU * 2.6, r = 62 - i * 0.6; sp.push([915 + Math.cos(a) * r, 1000 + Math.sin(a) * r * 0.86]); }
  stroke(sp, LAB_D, 12); stroke(sp, '#F6D6A8', 6);
  // the 3 tiny bones: hammer (on the eardrum), anvil, stirrup (to the oval window)
  const OSS = '#FFF8EA', OSS_D = '#8E7C5A', bp2 = (p) => { piece(p, OSS, 0.3, false); ctx.save(); ctx.strokeStyle = OSS_D; ctx.lineWidth = 3; ctx.stroke(p); ctx.restore(); };
  const mh = [[752, 810], [740, 860], [724, 932]]; stroke(mh, OSS_D, 14); stroke(mh, OSS, 9); bp2(CIR(756, 800, 17));
  const ih = [[795, 815], [803, 880], [806, 905]]; stroke(ih, OSS_D, 12); stroke(ih, OSS, 7); bp2(ELL(790, 806, 17, 14));
  ctx.save(); ctx.strokeStyle = OSS_D; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(806, 905); ctx.quadraticCurveTo(820, 885, 846, 896); ctx.moveTo(806, 905); ctx.quadraticCurveTo(822, 930, 846, 922); ctx.stroke(); ctx.restore(); bp2(RR(842, 884, 11, 48, 4));
  // the outer ear flap (cut through): cartilage core under skin, soft lobe below; moves up and back when pulled
  ctx.save(); ctx.translate(-(o.pinnaUp || 0) * 20, -(o.pinnaUp || 0) * 45);
  const pn = new Path2D(); pn.moveTo(322, 870); pn.bezierCurveTo(250, 800, 150, 720, 130, 610); pn.bezierCurveTo(115, 520, 205, 480, 232, 555); pn.bezierCurveTo(246, 600, 210, 618, 196, 592); pn.bezierCurveTo(200, 690, 270, 770, 334, 822); pn.closePath();
  piece(pn, '#EDB38E', 0.9);
  ctx.save(); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(318, 842); ctx.bezierCurveTo(245, 778, 165, 705, 160, 612); ctx.bezierCurveTo(156, 548, 205, 530, 212, 570); ctx.strokeStyle = '#C99A5A'; ctx.lineWidth = 16; ctx.stroke(); ctx.strokeStyle = '#F2DCA8'; ctx.lineWidth = 10; ctx.stroke(); ctx.restore();
  const lob = new Path2D(); lob.moveTo(326, 990); lob.bezierCurveTo(265, 1030, 212, 1100, 222, 1165); lob.bezierCurveTo(232, 1230, 305, 1225, 322, 1150); lob.lineTo(332, 1000); lob.closePath(); piece(lob, '#F0BE9C', 0.9);
  ctx.restore();
  // the canal: cartilage sleeve (outer third), skin lining, open air inside
  const lin = 14 + soft * 10, rr = (u) => canalR(u) - soft * 9;
  piece(tube(P, 0, 0.36, (u) => rr(u) + lin + 18), '#F0D9A2', 0.4, false);
  piece(tube(P, 0, 1, (u) => rr(u) + lin), soft ? mixCol('#EFA894', '#F7E2D6', soft) : '#EFA894', 0.3, false);
  piece(tube(P, 0, 0.995, rr), '#FBF3E6', 0, false);
  if (soft > 0) for (let i = 0; i < 30; i++) { const u = 0.06 + i / 30 * 0.88, sd = i % 2 ? 1 : -1, q = canalPt(P, u, sd * rr(u)); ctx.save(); ctx.globalAlpha = soft; piece(CIR(q[0], q[1], 8), '#FBEDE6', 0, false); ctx.restore(); }
  for (let i = 0; i < 18; i++) { const u = 0.03 + R2(i) * 0.3, sd = i % 2 ? 1 : -1, a = canalPt(P, u, sd * rr(u)), b = canalPt(P, u + 0.03, sd * (rr(u) - 16)); stroke([a, b], '#5A3A2A', 3); }
  for (let i = 0; i < 10; i++) { const u = 0.04 + i * 0.03, sd = i % 2 ? 1 : -1, q = canalPt(P, u, sd * (rr(u) + lin + 6)); piece(CIR(q[0], q[1], 5), '#E9B44C', 0, false); }
  for (let i = 0; i < 6; i++) { const u = 0.08 + i * 0.045, sd = i % 2 ? 1 : -1, q = canalPt(P, u, sd * (rr(u) - 3)); piece(ELL(q[0], q[1], 11, 7, Math.atan2(cnorm(P, u)[0], -cnorm(P, u)[1])), '#C98A2E', 0.2, false); }
  // wax pushed by a swab
  if (o.plug != null) { const pu = o.plug; piece(tube(P, Math.max(0, pu - 0.04), Math.min(0.99, pu + 0.04), (u) => rr(u) - 1), '#B5762A', 0.3, false); for (let i = 0; i < 5; i++) { const q = canalPt(P, pu + (R2(i) - 0.5) * 0.05, (R2(i + 3) - 0.5) * rr(pu)); piece(CIR(q[0], q[1], 4), '#8A5418', 0, false); } }
  // water and the trapped air bubble
  if (o.water) { const [u0, u1] = o.water; if (u1 > u0 + 0.004) {
    const wob = (u) => rr(u) - 3 + Math.sin(t * 6 + u * 20) * 2; piece(tube(P, u0, u1, wob, 24), '#4FA3D9', 0.2, false);
    const sh = []; for (let i = 0; i <= 12; i++) { const u = lerp(u0, u1, i / 12); sh.push(canalPt(P, u, -rr(u) * 0.45)); } stroke(sh, 'rgba(255,255,255,0.6)', 5);
  } }
  if (o.air) { const a0 = o.water ? o.water[1] : 0.7, c = cb(P, (a0 + 0.985) / 2), n = cnorm(P, (a0 + 0.985) / 2); ctx.save(); ctx.globalAlpha = clamp(o.air); ctx.translate(c[0], c[1]); ctx.rotate(Math.atan2(-n[0], n[1])); const rx = Math.max(10, (0.985 - a0) * 205), ry = rr((a0 + 1) / 2) - 5; piece(ELL(0, 0, rx, ry), 'rgba(235,248,255,0.95)', 0.2, false); ctx.strokeStyle = '#6FAAD3'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.stroke(); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(-rx * 0.35, -ry * 0.45, rx * 0.22, ry * 0.18, -0.3, 0, TAU); ctx.fill(); ctx.restore(); }
  // germs on the soggy skin
  if (o.germs) { const n = Math.floor(o.germs * 36); for (let i = 0; i < n; i++) { const u = 0.12 + R2(i + 40) * 0.78, sd = R2(i + 2) > 0.5 ? 1 : -1, q = canalPt(P, u, sd * (rr(u) - 9 - R2(i + 7) * 12)); ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(R2(i) * 6 + Math.sin(t * 4 + i) * 0.3); piece(RR(-14, -6, 28, 12, 6), i % 3 ? '#6FAE58' : '#8E5BB5', 0.3, false); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(-8, -3, 10, 2); ctx.restore(); } }
  // the eardrum: a thin pearly membrane at an angle, hammer bone attached
  ctx.save(); if (o.drumGlow) { ctx.shadowColor = '#FFE680'; ctx.shadowBlur = 40 * o.drumGlow; }
  ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(694, 856); ctx.quadraticCurveTo(732, 930, 738, 1000); ctx.strokeStyle = o.drumGlow ? mixCol('#A99CB8', '#F2C14E', clamp(o.drumGlow)) : '#A99CB8'; ctx.lineWidth = 11; ctx.stroke(); ctx.strokeStyle = '#EEE8F4'; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
  // cotton swab
  if (o.swab != null) {
    const us = o.swab, tipAt = (u) => (u < 0 ? [CAN0[0] + u * 420, CAN0[1]] : cb(P, u)), tip = tipAt(us), path = [tip];
    if (us > 0) for (let i = 19; i >= 0; i--) path.push(cb(P, us * i / 20)); path.push([-500, CAN0[1]]);
    stroke(path, '#B9AE98', 20); stroke(path, '#F6F1E6', 13);
    const n = us > 0 ? cnorm(P, us) : [0, 1]; ctx.save(); ctx.translate(tip[0], tip[1]); ctx.rotate(Math.atan2(-n[0], n[1]));
    piece(ELL(0, 0, 38, 26), '#FFFFFF', 0.5); for (let i = 0; i < 9; i++) piece(CIR(-24 + (i % 3) * 22 + R2(i) * 6, -14 + Math.floor(i / 3) * 14, 9), '#F7F5F0', 0, false); ctx.restore();
  }
}

// ── side view of the head with a detailed outer ear (face to the right). o = { t, ex, ey, s, pull, water, wet } ──
function pinnaSide(o) {
  const SK = '#EDB38E', SH1 = '#D49270', SH2 = '#B97659', HL = '#F8D3B6';
  const outer = new Path2D(); outer.moveTo(28, -150); outer.bezierCurveTo(-10, -212, -125, -222, -152, -130); outer.bezierCurveTo(-176, -60, -152, 30, -112, 82); outer.bezierCurveTo(-95, 108, -88, 150, -55, 168); outer.bezierCurveTo(-18, 186, 18, 158, 14, 112); outer.lineTo(34, 40); outer.bezierCurveTo(40, -20, 42, -90, 28, -150); outer.closePath();
  piece(outer, SK, 1.2);
  // scapha: the groove inside the curled rim
  const sc = new Path2D(); sc.moveTo(12, -152); sc.bezierCurveTo(-20, -194, -116, -198, -135, -128); sc.bezierCurveTo(-153, -62, -133, 18, -98, 64); sc.bezierCurveTo(-92, 40, -100, -10, -104, -60); sc.bezierCurveTo(-110, -130, -60, -160, 12, -152); sc.closePath(); piece(sc, SH1, 0, false);
  ctx.save(); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(20, -166); ctx.bezierCurveTo(-12, -206, -120, -214, -146, -130); ctx.bezierCurveTo(-166, -64, -146, 26, -108, 78); ctx.strokeStyle = HL; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
  // triangular hollow between the two arms of the inner ridge
  piece(POLY([[-80, -104], [-58, -150], [-4, -102]]), SH1, 0, false);
  // inner Y ridge (antihelix)
  const ridge = (pts, w) => { stroke(pts.map(([a, b]) => [a + 4, b + 5]), SH2, w + 4); stroke(pts, '#F0BC97', w); stroke(pts.map(([a, b]) => [a - 3, b - 3]), HL, 4); };
  ridge([[-62, 50], [-80, 0], [-88, -50], [-82, -98]], 22); ridge([[-82, -98], [-70, -140], [-48, -160]], 14); ridge([[-82, -98], [-40, -104], [2, -94]], 14);
  // the bowl (concha) that funnels into the canal
  const con = new Path2D(); con.moveTo(-6, -84); con.bezierCurveTo(-60, -86, -76, -20, -64, 30); con.bezierCurveTo(-52, 70, -10, 70, 12, 46); con.bezierCurveTo(30, 10, 30, -40, 18, -60); con.closePath(); piece(con, SH2, 0, false);
  piece(ELL(-16, 2, 34, 44), '#A9654B', 0, false);
  stroke([[24, -98], [-10, -60], [-34, -44]], SH2, 18); stroke([[24, -98], [-10, -60], [-34, -44]], SK, 11);
  // canal opening, water glint
  piece(ELL(4, 6, 17, 23), '#4A2420', 0, false);
  if (o.water) { const w = clamp(o.water); piece(ELL(4, 10, 14 * w, 17 * w), '#5BB3E6', 0, false); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(0, 2, 4.5 * w, 0, TAU); ctx.fill(); }
  // tragus (the flap in front of the opening), antitragus, soft lobe
  const tr = new Path2D(); tr.moveTo(36, -32); tr.bezierCurveTo(12, -28, 8, 10, 16, 34); tr.bezierCurveTo(26, 48, 46, 30, 46, 0); tr.closePath(); piece(tr, SK, 0.5);
  piece(ELL(-36, 58, 22, 14, -0.5), '#EAAE88', 0.4);
  piece(ELL(-34, 128, 34, 30), '#F2C3A2', 0, false);
}
function sideHead(o = {}) {
  const t = o.t || 0, ex = o.ex ?? 540, ey = o.ey ?? 880, s = o.s ?? 1.7, pull = o.pull || 0;
  ctx.fillStyle = '#EDBB93'; ctx.fillRect(-1500, -1500, 4000, 5000); if (!PAT) PAT = paperPattern(); ctx.save(); ctx.fillStyle = PAT; ctx.globalAlpha = 0.9; ctx.fillRect(-1500, -1500, 4000, 5000); ctx.restore();
  const cheek = ctx.createRadialGradient(1000, 1050, 20, 1000, 1050, 320); cheek.addColorStop(0, 'rgba(230,120,110,0.35)'); cheek.addColorStop(1, 'rgba(230,120,110,0)'); ctx.fillStyle = cheek; ctx.fillRect(500, 600, 900, 900);
  // jaw line and neck in shadow
  const jaw = new Path2D(); jaw.moveTo(ex + 20, ey + 300); jaw.bezierCurveTo(ex + 160, ey + 470, ex + 380, ey + 560, 1600, ey + 600); jaw.lineTo(1600, 3000); jaw.lineTo(-1500, 3000); jaw.lineTo(-1500, ey + 420); jaw.bezierCurveTo(ex - 300, ey + 420, ex - 120, ey + 330, ex + 20, ey + 300); jaw.closePath(); piece(jaw, '#D99E76', 0.9);
  // hair: top, sideburn, behind the ear
  const hr = new Path2D(); hr.moveTo(-1500, -1500); hr.lineTo(1600, -1500); hr.lineTo(1600, ey - 520); hr.bezierCurveTo(1200, ey - 540, 860, ey - 470, ex + 170, ey - 370); hr.lineTo(ex + 160, ey - 120); hr.bezierCurveTo(ex + 140, ey - 70, ex + 105, ey - 80, ex + 100, ey - 130);
  hr.bezierCurveTo(ex + 80, ey - 300, ex - 50, ey - 360, ex - 170, ey - 330); hr.bezierCurveTo(ex - 330, ey - 290, ex - 390, ey - 100, ex - 380, ey + 140); hr.bezierCurveTo(ex - 375, ey + 300, ex - 420, ey + 380, -1500, ey + 420); hr.closePath();
  piece(hr, HAIR, 1);
  ctx.save(); ctx.clip(hr); for (let i = 0; i < 40; i++) { const hx = R2(i) * 1300 - 100, hy = ey - 700 + R2(i + 5) * 900; curve(hx, hy, hx + 60, hy + 40, hx + 30 + R2(i + 2) * 60, hy + 140, '#6A4434', 4); } ctx.restore();
  if (o.wet) for (let i = 0; i < 12; i++) { const ph = (t * 0.5 + R2(i + 9)) % 1, dx = ex - 360 + R2(i) * 700, dy = ey - 420 + R2(i + 1) * 100 + ph * 60; ctx.save(); ctx.globalAlpha = o.wet * (1 - ph * 0.5); piece(ELL(dx, dy, 9, 12), '#BFE6FA', 0.2, false); ctx.restore(); }
  ctx.save(); ctx.translate(ex - pull * 40, ey - pull * 55); ctx.rotate(-pull * 0.08); ctx.scale(s, s * (1 + pull * 0.06)); pinnaSide(o); ctx.restore();
}
/** where the top rim of the ear is on screen (for the pinching fingers) */
function earTop(o) { const s = o.s ?? 1.7, pull = o.pull || 0; return [(o.ex ?? 540) - pull * 40 - 66 * s, (o.ey ?? 880) - pull * 55 - 206 * s * (1 + pull * 0.06)]; }
function pinchFingers(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.translate(-500, -500); ctx.rotate(0.8); piece(RR(-170, -130, 340, 260, 40), SHIRT, 0.8); ctx.restore();
  ctx.save(); ctx.translate(-300, -300); ctx.rotate(0.8); piece(RR(-150, -115, 300, 230, 95), SKIN, 0.9); ctx.restore();
  ctx.save(); ctx.translate(-18, 10); ctx.rotate(2.35); piece(RR(-28, -6, 56, 300, 28), SKIN_D, 0.6); ctx.restore();
  ctx.save(); ctx.translate(18, -6); ctx.rotate(2.38); piece(RR(-32, -6, 64, 320, 32), SKIN, 1); piece(RR(-23, 2, 46, 52, 18), '#F6D9C6', 0.2); ctx.strokeStyle = 'rgba(150,90,60,0.5)'; ctx.lineWidth = 3; for (const yy of [130, 155]) { ctx.beginPath(); ctx.moveTo(-20, yy); ctx.quadraticCurveTo(0, yy + 8, 20, yy); ctx.stroke(); } ctx.restore();
  ctx.restore();
}
/** a flat palm cupped over the ear, fingers up and back. lift 0 pressed .. 1 pulled away */
function palmOver(x, y, lift = 0, s = 1) {
  ctx.save(); ctx.translate(x - lift * 70, y - lift * 30); ctx.scale(s * (1 + lift * 0.08), s * (1 + lift * 0.08)); ctx.rotate(-0.35);
  const sh = 1 + lift * 2.4;
  for (let i = 0; i < 4; i++) piece(RR(-150 + i * 76, -470 + (i === 1 || i === 2 ? -30 : 0) + (i === 3 ? 60 : 0), 66, 330, 33), SKIN, sh * 0.7);
  piece(RR(-170, -190, 340, 380, 150), SKIN, sh);
  ctx.save(); ctx.rotate(0.8); piece(RR(90, -40, 70, 250, 35), SKIN_D, sh * 0.6); ctx.restore();
  ctx.strokeStyle = 'rgba(150,90,60,0.45)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-110, -40); ctx.quadraticCurveTo(0, 30, 110, -60); ctx.moveTo(-90, 60); ctx.quadraticCurveTo(10, 100, 120, 40); ctx.stroke();
  piece(RR(-150, 170, 300, 400, 60), SHIRT, 0.8);
  ctx.restore();
}
function hairDryer(x, y, rot, glow = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  piece(RR(-90, 30, 76, 250, 34), '#25707A', 0.9);
  piece(RR(-230, -80, 320, 160, 74), '#2F8C8A', 1.1);
  piece(RR(80, -58, 110, 116, 24), '#257372', 0.8); piece(RR(176, -50, 20, 100, 10), '#1C5359', 0.3, false);
  piece(CIR(-196, 0, 62), '#257372', 0.4); ctx.strokeStyle = '#163F44'; ctx.lineWidth = 6; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(-196 + i * 20, -44); ctx.lineTo(-196 + i * 20, 44); ctx.stroke(); }
  piece(CIR(-52, 120, 22), '#F2C14E', 0.3); ctx.fillStyle = '#3A2A1E'; ctx.font = `700 22px ${SERIF}`; ctx.textAlign = 'center'; ctx.fillText('LOW', -52, 168);
  if (glow) { ctx.globalAlpha = glow; piece(RR(182, -44, 12, 88, 6), '#F29A4E', 0, false); }
  ctx.restore();
}
function otoscope(x, y, rot, light = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  if (light) { const g = ctx.createLinearGradient(150, 0, 420, 0); g.addColorStop(0, `rgba(255,236,150,${0.75 * light})`); g.addColorStop(1, 'rgba(255,236,150,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(150, -8); ctx.lineTo(420, -70); ctx.lineTo(420, 70); ctx.lineTo(150, 8); ctx.closePath(); ctx.fill(); }
  piece(RR(-34, 40, 68, 330, 26), '#2E2B30', 1); ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 3; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(-30, 120 + i * 18); ctx.lineTo(30, 120 + i * 18); ctx.stroke(); }
  piece(RR(-70, -60, 140, 110, 26), '#8D939C', 0.9); piece(CIR(-30, -6, 26), '#C9E2F2', 0.3);
  piece(POLY([[64, -40], [160, -10], [160, 10], [64, 40]]), '#EFEDE6', 0.6);
  ctx.restore();
}
// ── the pool scene ──
function poolBack() {
  ctx.fillStyle = '#DDEFF4'; ctx.fillRect(-600, -600, W + 1200, 1800); ctx.strokeStyle = '#B9DAE4'; ctx.lineWidth = 4;
  for (let x = -600; x < W + 600; x += 90) { ctx.beginPath(); ctx.moveTo(x, -600); ctx.lineTo(x, 1100); ctx.stroke(); }
  for (let y = -600; y < 1100; y += 90) { ctx.beginPath(); ctx.moveTo(-600, y); ctx.lineTo(W + 600, y); ctx.stroke(); }
  piece(RR(-600, 690, W + 1200, 70, 0), '#2F8C8A', 0.4, false); piece(RR(-600, 650, W + 1200, 18, 0), '#F2C14E', 0.2, false);
  piece(RR(860, 260, 70, 440, 30), '#C9CED3', 0.6); piece(RR(990, 260, 70, 440, 30), '#C9CED3', 0.6); for (let i = 0; i < 4; i++) piece(RR(860, 330 + i * 100, 200, 22, 10), '#B2B8BE', 0.3);
  piece(RR(-600, 1060, W + 1200, 80, 12), '#F4EFE2', 0.8);
}
function poolWater(t, top = 1140) {
  const g = ctx.createLinearGradient(0, top, 0, H); g.addColorStop(0, 'rgba(80,190,230,0.82)'); g.addColorStop(1, 'rgba(25,110,170,0.95)'); ctx.fillStyle = g; ctx.fillRect(-600, top, W + 1200, H + 600);
  for (let i = 0; i < 10; i++) { const yy = top + 30 + i * 70, pts = []; for (let x = -600; x <= W + 600; x += 40) pts.push([x, yy + Math.sin(x / 70 + t * 2 + i) * 8]); ctx.save(); ctx.globalAlpha = 0.35; stroke(pts, '#FFFFFF', 4); ctx.restore(); }
}

// ═══════════════ ARM + NERVE KIT (arm-asleep video) ═══════════════
// Arm in local coords: shoulder (0,0) → elbow (480, 10) → wrist (880, 20). Cutaway shows muscle, humerus, radius/ulna,
// artery, vein and the nerve (yellow cable). Nerve can be squeezed at sqX; signals flow, stop at the squeeze, or fire messily.
function armPath() { const p = new Path2D(); p.moveTo(-160, -112); p.bezierCurveTo(150, -142, 300, -86, 480, -62); p.bezierCurveTo(650, -48, 780, -40, 885, -30); p.lineTo(885, 72); p.bezierCurveTo(760, 86, 640, 100, 480, 84); p.bezierCurveTo(300, 112, 100, 132, -160, 112); p.closePath(); return p; }
const NY = 30;
const nerveW = (x, o) => 22 * (1 - 0.88 * (o.squeeze || 0) * Math.exp(-Math.pow((x - (o.sqX ?? 200)) / 70, 2)));
function bigArm(o = {}) {
  const t = o.t || 0, sqX = o.sqX ?? 200;
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot || 0); ctx.scale(o.s || 1, o.s || 1);
  // hand (side view), drops at the wrist
  ctx.save(); ctx.translate(880, 22); ctx.rotate((o.drop || 0) * 1.25 + (o.limp || 0) * 0.35);
  const wig = (i) => (o.wiggle ? Math.sin(t * 9 + i) * 0.25 : 0) + (o.drop || 0) * 0.5;
  for (let i = 3; i >= 0; i--) { ctx.save(); ctx.translate(140, -30 + i * 22); ctx.rotate(0.15 + wig(i)); piece(RR(-6, -13, 128 - i * 10, 26, 13), i % 2 ? SKIN_D : SKIN, 0.4); piece(RR(98 - i * 10, -10, 18, 18, 7), '#F6D9C6', 0, false); ctx.restore(); }
  piece(RR(-10, -54, 160, 108, 42), SKIN, 0.7);
  ctx.save(); ctx.translate(40, -44); ctx.rotate(-0.4 + wig(5) * 0.5); piece(RR(0, -14, 110, 30, 15), SKIN_D, 0.4); ctx.restore();
  ctx.restore();
  // the arm
  const ap = armPath(); piece(ap, SKIN, 1);
  piece(RR(-200, -122, 150, 250, 50), SHIRT, 0.8);
  const cut = o.cut || 0;
  if (cut > 0) {
    ctx.save(); ctx.clip(ap); ctx.globalAlpha = cut;
    const win = new Path2D(); win.roundRect(-40, -150, 900, 300, 40); ctx.clip(win);
    ctx.fillStyle = '#B94A52'; ctx.fillRect(-60, -160, 960, 320);
    ctx.strokeStyle = 'rgba(240,170,170,0.45)'; ctx.lineWidth = 3; for (let i = 0; i < 14; i++) { const y0 = -110 + i * 16; ctx.beginPath(); ctx.moveTo(-60, y0); ctx.bezierCurveTo(200, y0 + 20, 400, y0 - 10, 900, y0 + 10); ctx.stroke(); }
    // bones
    piece(RR(-80, -26, 560, 44, 22), '#F1E6CC', 0.6); piece(ELL(470, -4, 36, 34), '#F1E6CC', 0.5); piece(RR(500, -24, 380, 18, 9), '#EDE0C2', 0.4); piece(RR(500, 0, 380, 18, 9), '#EDE0C2', 0.4);
    ctx.strokeStyle = 'rgba(190,165,115,0.6)'; ctx.lineWidth = 2; for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.arc(-40 + i * 30, -4 + (i % 2) * 8, 3, 0, TAU); ctx.stroke(); }
    // artery + vein
    const vy = (x, b) => b + (x > 480 ? (x - 480) * -0.02 : 0);
    for (const [b, col, w] of [[56, '#C62A33', 14], [72, '#5A4E9A', 14]]) { const pts = []; for (let x = -60; x <= 900; x += 20) pts.push([x, vy(x, b)]); stroke(pts, col, w); }
    // the nerve: a yellow cable with fascicle bands, squeezable
    const top = [], bot = []; for (let x = -60; x <= 1000; x += 6) { const w2 = nerveW(x, { squeeze: o.squeeze, sqX }) / 2; top.push([x, NY - w2]); bot.push([x, NY + w2]); }
    const np = new Path2D(); top.forEach(([a, b], i) => (i ? np.lineTo(a, b) : np.moveTo(a, b))); bot.reverse().forEach(([a, b]) => np.lineTo(a, b)); np.closePath();
    ctx.save(); if (o.glow) { ctx.shadowColor = '#FFE680'; ctx.shadowBlur = 24 * o.glow; } ctx.fillStyle = '#F2C14E'; ctx.fill(np); ctx.restore(); ctx.strokeStyle = '#9A7A1A'; ctx.lineWidth = 3; ctx.stroke(np);
    ctx.save(); ctx.clip(np); ctx.strokeStyle = 'rgba(255,240,180,0.8)'; ctx.lineWidth = 2; for (let x = -60; x <= 1000; x += 14) { ctx.beginPath(); ctx.moveTo(x, NY - 10); ctx.lineTo(x + 8, NY + 10); ctx.stroke(); } ctx.restore();
    // signals
    const sig = o.sig;
    if (sig === 'flow' || sig === 'stop') for (let k = 0; k < 14; k++) {
      const ph = (t * 0.45 + k / 14) % 1, up = k % 2 === 0; let x = up ? lerp(1000, -60, ph) : lerp(-60, 1000, ph);
      if (sig === 'stop') { if (up && x < sqX + 50) x = sqX + 50 + (k % 6) * 14; if (!up && x > sqX - 50) x = sqX - 50 - (k % 6) * 14; }
      ctx.save(); ctx.shadowColor = up ? '#8FD3FF' : '#FFF3A8'; ctx.shadowBlur = 14; piece(CIR(x, NY, 9), up ? '#8FD3FF' : '#FFF3A8', 0, false); ctx.restore();
    }
    if (sig === 'messy') for (let i = 0; i < 46; i++) { const fr = Math.floor(t * 9), x = -60 + R2(i + fr * 7) * 1060, a = R2(i * 3 + fr); if (a < 0.35) continue; ctx.save(); ctx.shadowColor = '#FFFFFF'; ctx.shadowBlur = 16; ctx.fillStyle = ['#FF6B5A', '#8FD3FF', '#FFF3A8', '#C9A3FF'][i % 4]; ctx.beginPath(); ctx.arc(x, NY + (R2(i + fr) - 0.5) * 14, 6 + a * 6, 0, TAU); ctx.fill(); ctx.restore(); }
    ctx.restore();
    ctx.save(); ctx.globalAlpha = cut; ctx.lineWidth = 6; ctx.strokeStyle = '#F7EFDC'; ctx.setLineDash([16, 10]); ctx.save(); ctx.clip(ap); const win2 = new Path2D(); win2.roundRect(-40, -150, 900, 300, 40); ctx.stroke(win2); ctx.restore(); ctx.restore();
  }
  ctx.restore();
}
/** where a local arm point lands on screen */
function armPt(o, lx, ly) { const s = o.s || 1, a = o.rot || 0; return [o.x + (lx * Math.cos(a) - ly * Math.sin(a)) * s, o.y + (lx * Math.sin(a) + ly * Math.cos(a)) * s]; }

/** nerve cross-section: outer sheath, 7 bundles of fibres, tiny blood vessels between them. squash 0..1 flattens it and the vessels close */
function nerveCS(cx, cy, r, squash, t = 0) {
  const sy = 1 - 0.55 * squash; ctx.save(); ctx.translate(cx, cy); ctx.scale(1 + squash * 0.25, sy);
  piece(CIR(0, 0, r), '#F3DFA0', 1); piece(CIR(0, 0, r - 14), '#F6E7B8', 0, false);
  const F = [[0, 0, 0.3], [-0.45, -0.3, 0.24], [0.45, -0.32, 0.25], [-0.5, 0.35, 0.22], [0.42, 0.4, 0.24], [0, -0.62, 0.18], [0, 0.64, 0.17]];
  F.forEach(([fx, fy, fr], i) => { const x = fx * r, y = fy * r, rr = fr * r; piece(CIR(x, y, rr), '#E2B84E', 0.3, false); piece(CIR(x, y, rr - 6), '#FFF4D2', 0, false); for (let k = 0; k < 14; k++) { const a = k * 2.4 + i, d = (k % 4) / 4 * (rr - 14); ctx.fillStyle = '#C9A040'; ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 4, 0, TAU); ctx.fill(); } });
  const V = [[-0.12, -0.38], [0.2, 0.3], [-0.25, 0.12], [0.62, -0.02], [-0.7, -0.05]];
  V.forEach(([vx, vy], i) => { const vr = r * 0.06 * (1 - 0.8 * squash); piece(CIR(vx * r, vy * r, Math.max(2, vr)), squash > 0.5 ? mixCol('#C62A33', '#9A8E86', clamp((squash - 0.5) * 2)) : '#C62A33', 0.2, false); });
  ctx.restore();
}
/** paper brain, side view facing right. glow: which part lights. */
function brainSide(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  piece(RR(40, 100, 44, 150, 20), '#E7B0B8', 0.6);
  piece(ELL(118, 104, 74, 46), '#E3A3AE', 0.7); for (let i = 0; i < 6; i++) curve(54, 86 + i * 9, 118, 76 + i * 9, 186, 92 + i * 7, 'rgba(160,80,95,0.6)', 3);
  const cer = ELL(0, 0, 210, 145); piece(cer, '#EDB9C0', 1);
  ctx.save(); ctx.clip(cer); for (let i = 0; i < 22; i++) { const gx = -200 + (i % 6) * 72, gy = -130 + Math.floor(i / 6) * 70; curve(gx, gy, gx + 36, gy - 30 + (i % 2) * 60, gx + 80, gy + 8, '#C98A94', 6); } ctx.restore();
  curve(-60, -130, 0, -20, 30, 140, '#B26A78', 7);
  if (o.glow) { ctx.save(); ctx.globalAlpha = o.glow; ctx.fillStyle = 'rgba(255,230,120,0.6)'; ctx.beginPath(); ctx.ellipse(-10, -60, 40, 90, 0.2, 0, TAU); ctx.fill(); ctx.restore(); }
  ctx.restore();
}
/** front paper doll (the brain's body map). armFade 1 = right arm gone (dashed) */
function bodyMap(x, y, s, armFade, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const col = '#F6E2C8'; piece(CIR(0, -230, 60), col, 0.6); piece(RR(-70, -165, 140, 230, 40), col, 0.7); piece(RR(-66, 70, 56, 220, 26), col, 0.5); piece(RR(10, 70, 56, 220, 26), col, 0.5);
  piece(RR(-130, -150, 50, 220, 24), col, 0.5);
  ctx.save(); ctx.globalAlpha = 1 - armFade * 0.85; piece(RR(80, -150, 50, 220, 24), col, 0.5); ctx.restore();
  if (armFade > 0.3) { ctx.save(); ctx.globalAlpha = armFade; ctx.setLineDash([12, 10]); ctx.strokeStyle = '#3A2A1E'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(80, -150, 50, 220, 24); ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
function sewPin(x, y, a, col, s = 1) { stroke([[x, y], [x + Math.cos(a) * 70 * s, y + Math.sin(a) * 70 * s]], '#B9BEC4', 5 * s); stroke([[x, y], [x + Math.cos(a) * 70 * s, y + Math.sin(a) * 70 * s]], '#EEF1F4', 2 * s); piece(CIR(x + Math.cos(a) * 74 * s, y + Math.sin(a) * 74 * s, 12 * s), col, 0.4, false); }
function pinsField(t, amt, cx = 540, cy = 900, spread = 1) {
  for (let i = 0; i < 70; i++) { const fr = Math.floor(t * 7 + R2(i) * 10), on = R2(i + fr * 13) < amt; if (!on) continue;
    const x = cx + (R2(i + 2) - 0.5) * 900 * spread + Math.sin(t * 40 + i) * 2, y = cy + (R2(i + 5) - 0.5) * 520 * spread; sewPin(x, y, -0.9 - R2(i + 7) * 1.4, ['#C8322B', '#2F6FB5', '#F2C14E', '#3F7F36', '#7D3C98'][i % 5], 0.9);
    ctx.fillStyle = 'rgba(200,50,50,0.25)'; ctx.beginPath(); ctx.arc(x, y, 10, 0, TAU); ctx.fill(); }
}
// ── night bedroom ──
function bedroom(t) {
  ctx.fillStyle = '#2E3358'; ctx.fillRect(-600, -600, W + 1200, H + 1200); if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = PAT; ctx.fillRect(-600, -600, W + 1200, H + 1200); ctx.restore();
  piece(RR(620, 140, 340, 300, 16), '#1E2240', 0.6); piece(RR(640, 160, 300, 260, 8), '#4A5A8E', 0, false); piece(CIR(820, 250, 54), '#FCE29A', 0, false); piece(CIR(840, 236, 46), '#4A5A8E', 0, false); stroke([[790, 160], [790, 420]], '#1E2240', 10); stroke([[640, 290], [940, 290]], '#1E2240', 10);
  for (let i = 0; i < 6; i++) { const a = 0.4 + 0.6 * Math.abs(Math.sin(t + i)); ctx.fillStyle = `rgba(255,243,168,${a})`; ctx.beginPath(); ctx.arc(670 + R2(i) * 260, 180 + R2(i + 3) * 90, 3, 0, TAU); ctx.fill(); }
  piece(RR(-200, 640, 1100, 160, 30), '#E9E2D2', 1); piece(RR(-200, 780, 1100, 60, 20), '#B9A98E', 0.8); piece(RR(-200, 840, 1100, 1200, 0), '#3A3352', 0.6, false);
  piece(ELL(80, 610, 170, 70), '#F7F3EA', 0.8);
}
function chairScene(t, o = {}) {
  ctx.fillStyle = '#3A3F66'; ctx.fillRect(-600, -600, W + 1200, H + 1200);
  for (let i = 0; i < 5; i++) { const pts = []; for (let k = 0; k <= 20; k++) pts.push([-100 + k * 65, 120 + i * 40 + Math.sin(k * 0.9 + i) * 26]); stroke(pts, ['#F2C14E', '#E06A60', '#6FAE58', '#8FD3FF', '#C9A3FF'][i], 7); }
  piece(RR(-600, 1320, W + 1200, 900, 0), '#5B4636', 0.6, false);
}
function chair(x, y, bh = 420) { piece(RR(x - 30, y - bh, 44, bh + 340, 14), '#7A5236', 0.9); piece(RR(x - 40, y - bh - 20, 64, 40, 14), "#6A4630", 0.6); piece(RR(x - 30, y - 10, 380, 40, 12), '#8A5E3E', 0.9); piece(RR(x + 300, y + 20, 34, 320, 10), '#7A5236', 0.7); }
function calendarPad(x, y, s, n, flip) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); piece(RR(-110, -120, 220, 250, 16), '#FBF6E8', 0.9); piece(RR(-110, -120, 220, 60, 16), '#C8322B', 0.3, false);
  ctx.fillStyle = '#3A2A1E'; ctx.font = `700 110px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(n), 0, 40);
  if (flip > 0) { ctx.save(); ctx.scale(1, 1 - flip); piece(RR(-110, -60, 220, 190, 10), '#F1EAD8', 0.4); ctx.restore(); }
  for (const rx of [-60, 0, 60]) pin(rx, -116, 8);
  ctx.restore();
}

// ═══════════════ CARSICK KIT ═══════════════
// Balance organ (3 fluid loops + vestibule + cochlea + nerve), crystal-on-hair sensor close-up, big eye, phone,
// speech bubbles, stomach, poison bottle, windshield view with the horizon, back-seat passenger.
function vestibular(x, y, s, o = {}) {
  const t = o.t || 0, flow = o.flow || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const nv = [[40, 20], [180, 90], [320, 110]]; stroke(nv, '#9A7A1A', 30); stroke(nv, '#F2C14E', 20);
  if (o.sig) for (let k = 0; k < 6; k++) { const ph = (t * 0.9 + k / 6) % 1; ctx.save(); ctx.shadowColor = '#FFF3A8'; ctx.shadowBlur = 14; piece(CIR(lerp(40, 320, ph), lerp(20, 110, ph), 9), '#FFF3A8', 0, false); ctx.restore(); }
  // cochlea (hearing snail) at the front
  piece(ELL(-170, 110, 100, 88), '#E3B07E', 0.6); const sp = []; for (let i = 0; i <= 110; i++) { const a = i / 110 * TAU * 2.6, r = 86 - i * 0.62; sp.push([-170 + Math.cos(a) * r, 110 + Math.sin(a) * r * 0.86]); } stroke(sp, '#9C6B3E', 16); stroke(sp, '#F6D6A8', 8);
  // the three loops: tube, then fluid inside, with moving flow marks
  const loops = [[20, -170, 72, 130, 0.15], [150, -50, 120, 70, 1.15], [120, 40, 135, 52, -0.12]];
  loops.forEach(([cx, cy, rx, ry, rot]) => { ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, rot, 0, TAU); ctx.strokeStyle = '#9C6B3E'; ctx.lineWidth = 48; ctx.stroke(); ctx.strokeStyle = '#E9BE8E'; ctx.lineWidth = 40; ctx.stroke(); ctx.strokeStyle = '#7EC3EA'; ctx.lineWidth = 20; ctx.stroke();
    if (flow) { ctx.save(); ctx.setLineDash([18, 30]); ctx.lineDashOffset = -t * 260 * flow; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 6; ctx.stroke(); ctx.restore(); } });
  // ampullae (the bulges where the motion sensors sit)
  for (const [ax, ay] of [[-30, -60], [60, 40], [-10, 30]]) piece(CIR(ax, ay, 34), '#E9BE8E', 0.4);
  // vestibule (holds the crystal sensors)
  piece(ELL(0, 0, 80, 62), '#EBC596', 0.8); piece(ELL(-10, -6, 30, 18), '#F7EFE0', 0, false); piece(ELL(26, 18, 24, 14), '#F7EFE0', 0, false);
  for (let i = 0; i < 10; i++) piece(CIR(-24 + (i % 5) * 10, -10 + Math.floor(i / 5) * 8, 3), '#FFFFFF', 0, false);
  ctx.restore();
}
/** the crystal sensor up close: hair cells, hair bundles into a gel layer topped with crystals. shift -1..1 slides the gel */
function otolith(x, y, w, o = {}) {
  const t = o.t || 0, sh = (o.shift || 0) * 60;
  ctx.save(); ctx.translate(x, y);
  piece(RR(-w / 2, 120, w, 120, 20), '#D98478', 0.6, false);
  const n = 7, cw = w / n;
  for (let i = 0; i < n; i++) { const cx = -w / 2 + cw * (i + 0.5);
    for (let k = 0; k < 5; k++) { const hx = cx - 20 + k * 10, h = 70 + k * 10; ctx.strokeStyle = '#6A4A3A'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(hx, 0); ctx.quadraticCurveTo(hx + sh * 0.2, -h * 0.5, hx + sh * 0.7, -h); ctx.stroke(); }
    piece(RR(cx - cw * 0.4, 0, cw * 0.8, 130, 24), '#EBA8AE', 0.4); piece(CIR(cx, 80, 12), '#9C5A6A', 0, false);
    const fib = [[cx, 130], [cx + 6, 200], [cx - 4, 260]]; stroke(fib, '#9A7A1A', 10); stroke(fib, '#F2C14E', 6);
    if (Math.abs(o.shift || 0) > 0.3) { ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 14 + i); ctx.shadowColor = '#FFF3A8'; ctx.shadowBlur = 14; piece(CIR(cx + 3, 200 + ((t * 120 + i * 20) % 60), 8), '#FFF3A8', 0, false); ctx.restore(); }
  }
  ctx.save(); ctx.translate(sh, 0); ctx.globalAlpha = 0.8; piece(RR(-w / 2 - 20, -150, w + 40, 80, 26), '#CDE9F2', 0.5); ctx.globalAlpha = 1;
  for (let i = 0; i < 46; i++) { const cx = -w / 2 + R2(i) * w, cy = -170 - R2(i + 3) * 40, sz = 9 + R2(i + 6) * 8; ctx.save(); ctx.translate(cx, cy); ctx.rotate(R2(i + 9) * 3); piece(POLY([[0, -sz], [sz * 0.7, 0], [0, sz], [-sz * 0.7, 0]]), i % 3 ? '#F4F9FF' : '#DCEFF8', 0.3, false); ctx.strokeStyle = '#8FB8CC'; ctx.lineWidth = 2; ctx.stroke(POLY([[0, -sz], [sz * 0.7, 0], [0, sz], [-sz * 0.7, 0]])); ctx.restore(); }
  ctx.restore();
  ctx.restore();
}
function bubble(x, y, text, sc = 1, col = '#FBF6E8', ink = '#3A2A1E', tail = [0, 120], size = 54) {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = `700 ${size}px ${SERIF}`; const w = ctx.measureText(text).width + 80, h = size * 2;
  const p = new Path2D(); p.roundRect(-w / 2, -h / 2, w, h, h / 2); p.moveTo(-30, h / 2 - 4); p.lineTo(tail[0], tail[1]); p.lineTo(30, h / 2 - 4); p.closePath();
  piece(p, col, 0.9); ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore();
}
function eyeBig(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  piece(ELL(0, 0, 330, 210), SKIN, 0.8);
  const lid = new Path2D(); lid.moveTo(-230, 0); lid.bezierCurveTo(-120, -150, 120, -150, 230, 0); lid.bezierCurveTo(120, 120, -120, 120, -230, 0); lid.closePath();
  piece(lid, '#FBFAF6', 0.5); ctx.save(); ctx.clip(lid); const gx = (o.gx || 0) * 50, gy = (o.gy || 0) * 30;
  piece(CIR(gx, gy, 92), '#5A7A3A', 0.3, false); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; stroke([[gx + Math.cos(a) * 40, gy + Math.sin(a) * 40], [gx + Math.cos(a) * 88, gy + Math.sin(a) * 88]], 'rgba(40,60,20,0.5)', 3); }
  piece(CIR(gx, gy, 40), '#15110F', 0, false); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(gx - 26, gy - 30, 16, 0, TAU); ctx.fill();
  if (o.lock) { ctx.save(); ctx.globalAlpha = o.lock; ctx.strokeStyle = '#C8322B'; ctx.lineWidth = 6; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.arc(gx, gy, 110, 0, TAU); ctx.stroke(); ctx.restore(); }
  ctx.restore(); ctx.strokeStyle = '#3A2A1E'; ctx.lineWidth = 8; ctx.stroke(lid);
  for (let i = 0; i < 9; i++) { const u = 0.1 + i * 0.1, px = lerp(-200, 200, u), py = -112 * Math.sin(u * Math.PI) - 4; stroke([[px, py], [px + (u - 0.5) * 30, py - 36]], '#2B1D17', 5); }
  curve(-220, -190, 0, -260, 220, -200, HAIR, 22);
  ctx.restore();
}
function phoneBig(x, y, s, rot = 0, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  piece(RR(-150, -300, 300, 600, 44), '#1E2228', 1); piece(RR(-130, -270, 260, 540, 26), '#F4F1EA', 0, false);
  for (let i = 0; i < 4; i++) { piece(RR(-110, -250 + i * 130, 220, 110, 14), ['#F2C14E', '#8FD3FF', '#F29AC8', '#9FD18A'][i], 0, false); stroke([[-90, -170 + i * 130], [60, -170 + i * 130]], 'rgba(40,30,20,0.4)', 8); }
  piece(RR(-40, -290, 80, 10, 5), '#3A3F48', 0, false);
  ctx.restore();
}
function stomach(x, y, s, o = {}) {
  const t = o.t || 0, sq = o.squeeze || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (1 - sq * 0.06 * Math.sin(t * 10)), s * (1 + sq * 0.05 * Math.sin(t * 10)));
  const eso = [[0, -520], [10, -360], [0, -210]]; stroke(eso, '#B95C68', 74); stroke(eso, '#E58C99', 60); for (let i = 0; i < 8; i++) stroke([[-24, -500 + i * 38], [26, -496 + i * 38]], 'rgba(160,70,85,0.5)', 4);
  const p = new Path2D(); p.moveTo(-26, -220); p.bezierCurveTo(-200, -300, -300, -120, -250, 40); p.bezierCurveTo(-210, 210, -20, 280, 140, 210); p.bezierCurveTo(220, 170, 250, 110, 270, 70); p.lineTo(330, 90); p.lineTo(330, 20); p.lineTo(250, 0);
  p.bezierCurveTo(210, 80, 140, 120, 90, 100); p.bezierCurveTo(40, 80, 30, -100, 26, -210); p.closePath();
  piece(p, '#E58C99', 1.2);
  ctx.save(); ctx.clip(p);
  const lv = 40 - (o.rise || 0) * 260; ctx.fillStyle = '#A9B24A'; ctx.beginPath(); ctx.moveTo(-320, lv); for (let xx = -320; xx <= 340; xx += 20) ctx.lineTo(xx, lv + Math.sin(xx / 40 + t * 6) * 16 * (1 + sq)); ctx.lineTo(340, 400); ctx.lineTo(-320, 400); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 12; i++) { const yy = -180 + i * 34; curve(-240, yy, -60, yy + 40 + Math.sin(t * 3 + i) * 10, 200, yy + 10, 'rgba(160,70,85,0.55)', 6); }
  ctx.restore(); ctx.save(); ctx.strokeStyle = '#B95C68'; ctx.lineWidth = 6; ctx.stroke(p); ctx.restore();
  if (o.up) for (let k = 0; k < 6; k++) { const ph = (t * 1.2 + k / 6) % 1; ctx.save(); ctx.globalAlpha = o.up * (1 - ph * 0.3); piece(CIR(Math.sin(k * 2) * 10, lerp(-200, -540, ph), 16), '#A9B24A', 0.2, false); ctx.restore(); }
  ctx.restore();
}
function poisonBottle(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  piece(RR(-40, -240, 80, 70, 14), '#A47A4E', 0.6); piece(RR(-50, -180, 100, 70, 20), '#4A3060', 0.6);
  piece(RR(-120, -120, 240, 300, 60), '#5B3A6E', 1); piece(RR(-90, -60, 180, 180, 20), '#F4EFE2', 0.4);
  piece(CIR(0, 10, 46), '#FBF8EF', 0.3, false); piece(CIR(-17, 4, 12), '#2A1E2E', 0, false); piece(CIR(17, 4, 12), '#2A1E2E', 0, false); piece(RR(-22, 44, 44, 20, 6), '#FBF8EF', 0, false);
  stroke([[-60, 70], [60, 110]], '#2A1E2E', 10); stroke([[60, 70], [-60, 110]], '#2A1E2E', 10);
  ctx.restore();
}
/** looking out the front: windshield frame, sky, hills, road to the horizon, dashboard. glow = horizon highlight */
function windshieldView(t, o = {}) {
  const sway = Math.sin(t * 1.6) * 0.02 * (o.sway ?? 1);
  ctx.save(); ctx.translate(540, 900); ctx.rotate(sway); ctx.translate(-540, -900);
  const g = ctx.createLinearGradient(0, 200, 0, 900); g.addColorStop(0, '#8CCBE8'); g.addColorStop(1, '#DCEFF2'); ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, 1300);
  const HZ = 860;
  const hl = new Path2D(); hl.moveTo(-400, HZ + 10); for (let x = -400; x <= W + 400; x += 40) hl.lineTo(x, HZ - Math.abs(Math.sin(x / 160 + 1)) * 70); hl.lineTo(W + 400, HZ + 10); hl.closePath(); piece(hl, '#7CAE5E', 0.6);
  piece(RR(-400, HZ, W + 800, 1200, 0), '#9CC27A', 0.3, false);
  piece(POLY([[500, HZ], [580, HZ], [1300, 1700], [-220, 1700]]), '#6E6A66', 0.5);
  for (let i = 0; i < 8; i++) { const u = ((i / 8) + t * 0.6) % 1, yy = lerp(HZ, 1700, u * u), w2 = lerp(4, 60, u * u), h2 = lerp(6, 120, u * u); ctx.fillStyle = '#F4EFE2'; ctx.fillRect(540 - w2 / 2, yy, w2, h2); }
  if (o.glow) { ctx.save(); ctx.globalAlpha = o.glow; ctx.shadowColor = '#FFE680'; ctx.shadowBlur = 30; stroke([[-100, HZ], [1180, HZ]], '#FFE680', 10); ctx.restore(); }
  if (o.sign) { const sx = lerp(620, 1000, o.sign), sy = lerp(HZ - 20, 980, o.sign), ss = lerp(0.25, 1.4, o.sign); ctx.save(); ctx.translate(sx, sy); ctx.scale(ss, ss); piece(RR(-8, 0, 16, 160, 6), '#8A8A8A', 0.4); ctx.rotate(Math.PI / 4); piece(RR(-60, -60, 120, 120, 12), '#F2C14E', 0.6); ctx.rotate(-Math.PI / 4); ctx.strokeStyle = '#2A2522'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-14, 34); ctx.quadraticCurveTo(-14, -20, 24, -20); ctx.stroke(); piece(POLY([[24, -40], [48, -20], [24, 0]]), '#2A2522', 0, false); ctx.restore(); }
  ctx.restore();
  const fr = new Path2D(); fr.rect(-400, -400, W + 800, H + 800); fr.moveTo(60, 1180); fr.lineTo(110, 330); fr.quadraticCurveTo(540, 250, 970, 330); fr.lineTo(1020, 1180); fr.closePath();
  ctx.save(); ctx.fillStyle = '#2F3540'; ctx.fill(fr, 'evenodd'); ctx.restore();
  piece(RR(-100, 1150, W + 200, 900, 60), '#3A3F4A', 1); piece(RR(80, 1190, 300, 40, 20), '#4A505C', 0.3, false);
}
function passenger(t, o = {}) { return { x: 430, y: 1062, s: 1, t, up: 60, fore: 160, farUp: 56, farFore: 150, head: 18, lid: 0.35, mouth: 'flat', ...o }; }
function passengerPhone(o) { const r = (d) => d * Math.PI / 180, lx = 20 + 150 * Math.sin(r(o.up)) + 152 * Math.sin(r(o.fore)), ly = -270 + 150 * Math.cos(r(o.up)) + 152 * Math.cos(r(o.fore)), hx = o.x + lx * o.s, hy = o.y + ly * o.s; ctx.save(); ctx.translate(hx, hy); ctx.rotate(-1.2); piece(RR(-22, -36, 44, 72, 8), '#1E2228', 0.5); ctx.fillStyle = '#8FD3FF'; ctx.globalAlpha = 0.8; ctx.fillRect(-17, -30, 34, 58); ctx.restore(); }
function greenFace(o, k) { if (k <= 0) return; const [hx, hy] = headPt(o, 30, -120); ctx.save(); ctx.globalAlpha = 0.45 * k; const g = ctx.createRadialGradient(hx, hy, 10, hx, hy, 150); g.addColorStop(0, '#7FBF4A'); g.addColorStop(1, 'rgba(127,191,74,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, 150, 0, TAU); ctx.fill(); ctx.restore(); }

// ═══════════════ CUTE KIT ═══════════════
/** front-facing sitting puppy (or kitten). o = { t, squish 0..1, kitten, blink, tongue, look } ~ 420 px tall at s=1, origin = chest */
function puppy(x, y, s, o = {}) {
  const t = o.t || 0, sq = o.squish || 0, kit = o.kitten;
  const FUR = kit ? '#9AA0A8' : '#E3B26A', FUR_D = kit ? '#6E747C' : '#B9823E', CREAM = kit ? '#EEF0F2' : '#F7E6C4';
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (1 + sq * 0.22), s * (1 - sq * 0.18));
  // tail wag
  ctx.save(); ctx.translate(120, 120); ctx.rotate(-0.6 + Math.sin(t * (kit ? 3 : 12)) * 0.4); piece(RR(-14, -110, 28, 120, 14), FUR_D, 0.5); ctx.restore();
  // body with fluffy edge
  const body = new Path2D(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, r = (i % 2 ? 1 : 1.05); const px = Math.cos(a) * 150 * r, py = 80 + Math.sin(a) * 140 * r; i ? body.lineTo(px, py) : body.moveTo(px, py); } body.closePath(); piece(body, FUR, 1);
  piece(ELL(0, 70, 70, 100), CREAM, 0, false);
  // paws with toe beans
  for (const sd of [-1, 1]) { piece(ELL(sd * 62, 210, 52, 34), FUR, 0.6); piece(ELL(sd * 62, 214, 18, 12), '#E89AA0', 0, false); for (let k = -1; k <= 1; k++) piece(CIR(sd * 62 + k * 18, 192, 7), '#E89AA0', 0, false); }
  // ears (behind head)
  if (kit) { for (const sd of [-1, 1]) { piece(POLY([[sd * 150, -260], [sd * 70, -330], [sd * 175, -400]]), FUR_D, 0.7); piece(POLY([[sd * 145, -280], [sd * 95, -320], [sd * 160, -370]]), '#E89AA0', 0, false); } }
  else for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 150, -250); ctx.rotate(sd * (0.35 + Math.sin(t * 3) * 0.05)); piece(ELL(0, 70, 56, 120), FUR_D, 0.8); ctx.strokeStyle = 'rgba(80,50,20,0.35)'; ctx.lineWidth = 3; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-20 + k * 12, 20); ctx.quadraticCurveTo(-10 + k * 12, 90, -18 + k * 12, 170); ctx.stroke(); } ctx.restore(); }
  // big head with fluffy cheeks
  const hd = new Path2D(); for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, r = (i % 2 ? 1 : 1.04) * (Math.sin(a) > 0.3 ? 1.06 : 1); const px = Math.cos(a) * 185 * r, py = -230 + Math.sin(a) * 160 * r; i ? hd.lineTo(px, py) : hd.moveTo(px, py); } hd.closePath(); piece(hd, FUR, 1.1);
  piece(ELL(0, -170, 105, 80), CREAM, 0, false);
  for (const sd of [-1, 1]) piece(ELL(sd * 110, -175, 36, 24), 'rgba(240,140,140,0.45)', 0, false);
  // eyes: huge, glossy
  const bl = o.blink ? Math.max(0, Math.sin(t * 2.2) > 0.97 ? 1 : 0) : 0;
  for (const sd of [-1, 1]) { const ex = sd * 78, ey = -250; if (bl) { stroke([[ex - 34, ey], [ex + 34, ey]], '#1A1412', 8); continue; }
    piece(ELL(ex, ey, 44, 52), '#1A1412', 0.3, false); piece(ELL(ex + (o.look || 0) * 6, ey + 6, 30, 36), '#3A2A22', 0, false); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(ex - 14, ey - 18, 14, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(ex + 14, ey + 14, 6, 0, TAU); ctx.fill(); }
  // tiny nose + mouth (+ tongue)
  if (kit) piece(POLY([[-14, -190], [14, -190], [0, -172]]), '#E89AA0', 0.2, false); else { piece(ELL(0, -188, 26, 18), '#2A1E1A', 0.3, false); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(-8, -194, 8, 4, 0, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = '#3A2A22'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -172); ctx.lineTo(0, -156); ctx.moveTo(-26, -150); ctx.quadraticCurveTo(-12, -140, 0, -156); ctx.quadraticCurveTo(12, -140, 26, -150); ctx.stroke();
  if (o.tongue) piece(RR(-12, -150, 24, 32, 12), '#E8737E', 0.2, false);
  if (kit) for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) stroke([[sd * 40, -170 + k * 10], [sd * 130, -186 + k * 16]], 'rgba(255,255,255,0.8)', 3);
  // fur tufts on top
  for (let k = -2; k <= 2; k++) piece(POLY([[k * 26 - 14, -380], [k * 26 + 4, -412 - Math.abs(k) * -6], [k * 26 + 16, -382]]), FUR, 0.2, false);
  ctx.restore();
}
/** brain (from the arm kit) with the reward path lit: midbrain → deep reward centre → front of the brain, dopamine dots flowing */
function rewardBrain(x, y, s, o = {}) {
  const t = o.t || 0; brainSide(x, y, s, {});
  if (!o.lit) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = clamp(o.lit);
  const P = [[60, 95], [10, 60], [-60, 25], [-130, -20], [-175, -40]];
  ctx.save(); ctx.shadowColor = '#FFD84A'; ctx.shadowBlur = 30; stroke(P, '#F2C14E', 16); ctx.restore(); stroke(P, '#FFF3A8', 6);
  for (const [px, py, r] of [[60, 95, 18], [-60, 25, 22], [-175, -40, 18]]) { ctx.save(); ctx.shadowColor = '#FFD84A'; ctx.shadowBlur = 30; piece(CIR(px, py, r), '#FFD84A', 0, false); ctx.restore(); }
  for (let k = 0; k < 10; k++) { const ph = (t * 0.8 + k / 10) % 1, seg2 = Math.min(3, Math.floor(ph * 4)), u = ph * 4 - seg2; const a = P[seg2], b = P[seg2 + 1]; piece(CIR(lerp(a[0], b[0], u), lerp(a[1], b[1], u), 7), '#FFFFFF', 0, false); }
  ctx.restore();
}
/** electrode cap drawn over a profile head made with head() at (hx, hy, hs) */
function eegCap(hx, hy, hs, t) {
  ctx.save(); ctx.translate(hx, hy); ctx.scale(hs, hs);
  const cap = new Path2D(); cap.moveTo(-138, -120); cap.bezierCurveTo(-142, -220, -60, -268, 10, -262); cap.bezierCurveTo(80, -258, 118, -200, 114, -150); cap.lineTo(-138, -120); cap.closePath();
  ctx.save(); ctx.globalAlpha = 0.85; piece(cap, '#3E5A8E', 0.6); ctx.restore();
  const E = [[-110, -150], [-70, -200], [-20, -230], [40, -228], [90, -190], [-100, -200], [0, -180], [60, -170], [-50, -150]];
  E.forEach(([ex, ey], i) => { piece(CIR(ex, ey, 11), '#E9E2D2', 0.3, false); piece(CIR(ex, ey, 5), '#8A8A8A', 0, false); curve(ex, ey, ex - 80, ey - 40 + i * 6, -260, -140 + i * 12, ['#C8322B', '#2F6FB5', '#F2C14E', '#3F7F36'][i % 4], 3); });
  ctx.restore();
}
function waveScreen(x, y, w, h, t, amp = 1, label2 = '') {
  piece(RR(x, y, w, h, 18), '#1E2228', 1); piece(RR(x + 14, y + 14, w - 28, h - 28, 10), '#0F2A22', 0, false);
  for (let r = 0; r < 4; r++) { const pts = []; for (let i = 0; i <= 60; i++) { const px = x + 24 + i * (w - 48) / 60, base = y + 50 + r * (h - 80) / 4; pts.push([px, base + Math.sin(i * 0.7 + t * 8 + r) * 10 * amp + Math.sin(i * 2.3 + t * 13) * 6 * amp * (r === 1 ? 2 : 1)]); } stroke(pts, ['#7DDB6A', '#FFE680', '#8FD3FF', '#F29AC8'][r], 3); }
}
function meter(x, y, h, v, col, title) {
  piece(RR(x - 40, y - h, 80, h, 20), '#FBF6E8', 0.8); piece(RR(x - 28, y - 12 - (h - 24) * clamp(v), 56, (h - 24) * clamp(v), 14), col, 0.2, false);
  ctx.fillStyle = '#3A2A1E'; ctx.font = `700 30px ${SERIF}`; ctx.textAlign = 'center'; title.split(' ').forEach((wd, i) => ctx.fillText(wd, x, y + 44 + i * 34));
}
/** paper seesaw: tilt -1..1 (positive = right side down). left / right = draw callbacks for the load in local coords */
function seesaw(x, y, tilt, left, right) {
  piece(POLY([[x - 70, y + 140], [x + 70, y + 140], [x, y]]), '#7A5236', 0.8);
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt * 0.3); piece(RR(-420, -22, 840, 34, 12), '#A47A4E', 1); pin(0, -5, 12);
  ctx.save(); ctx.translate(-300, -22); ctx.rotate(-tilt * 0.3); left && left(); ctx.restore();
  ctx.save(); ctx.translate(300, -22); ctx.rotate(-tilt * 0.3); right && right(); ctx.restore();
  ctx.restore();
}
function heart(x, y, s, col = '#E8443A') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const p = new Path2D(); p.moveTo(0, 30); p.bezierCurveTo(-60, -10, -40, -60, 0, -30); p.bezierCurveTo(40, -60, 60, -10, 0, 30); piece(p, col, 0.5); ctx.restore(); }
function tick(x, y, s) { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); piece(CIR(0, 0, 50), '#6FAE58', 0.8); ctx.strokeStyle = '#FBF6E8'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-5, 18); ctx.lineTo(24, -16); ctx.stroke(); ctx.restore(); }
function food(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); piece(ELL(0, -30, 90, 50), '#D9963E', 0.7); piece(RR(-94, -10, 188, 26, 10), '#6B3A22', 0.4); piece(RR(-98, 14, 196, 14, 6), '#7DBA4E', 0.3); piece(RR(-90, 26, 180, 34, 16), '#D9963E', 0.6); for (let i = 0; i < 6; i++) piece(ELL(-50 + i * 20, -50 + (i % 2) * 8, 5, 3), '#F7E6C4', 0, false); ctx.restore(); }
function cash(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (let i = 0; i < 3; i++) { ctx.save(); ctx.rotate(-0.15 + i * 0.12); piece(RR(-100, -50, 200, 100, 10), '#7DBA6E', 0.6); piece(CIR(0, 0, 30), '#9FD18A', 0, false); ctx.fillStyle = '#2F5E2A'; ctx.font = `700 40px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, 2); ctx.restore(); } ctx.restore(); }

// ═══════════════ OWN VOICE KIT ═══════════════
/** vocal cords seen from above (as a throat camera sees them): epiglottis at the top, two white-edged folds in a V, arytenoid cartilages at the back. open 0..1 */
function vocalFolds(x, y, s, o = {}) {
  const t = o.t || 0, buzz = o.buzz ? Math.abs(Math.sin(t * 60)) : 0, open = (o.open ?? 0.15) + buzz * 0.25;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  piece(ELL(0, 0, 330, 380), '#7A2A35', 1); piece(ELL(0, 0, 300, 350), '#B9505A', 0, false);
  for (let i = 0; i < 10; i++) curve(-260 + i * 50, -300, -240 + i * 52, 0, -260 + i * 50, 300, 'rgba(240,150,150,0.25)', 4);
  // epiglottis (leaf at the front)
  const ep = new Path2D(); ep.moveTo(-170, -250); ep.quadraticCurveTo(0, -400, 170, -250); ep.quadraticCurveTo(0, -300, -170, -250); ep.closePath(); piece(ep, '#E8A3A8', 0.6);
  // the airway gap between the folds (dark)
  const gw = 20 + open * 120; const g = new Path2D(); g.moveTo(0, -200); g.lineTo(-gw, 190); g.quadraticCurveTo(0, 210, gw, 190); g.closePath(); ctx.fillStyle = '#1A0A0E'; ctx.fill(g);
  // the folds: pearly white edges
  for (const sd of [-1, 1]) { const f = new Path2D(); f.moveTo(0, -205); f.lineTo(sd * gw, 190); f.lineTo(sd * (gw + 70), 200); f.quadraticCurveTo(sd * (gw + 60), 0, sd * 30, -200); f.closePath(); piece(f, '#F4E9E4', 0.4); for (let k = 0; k < 3; k++) { const u = (t * 3 + k / 3) % 1; ctx.save(); ctx.globalAlpha = (o.buzz ? 0.6 : 0) * (1 - u); stroke([[sd * (8 + u * 30), -190 + u * 20], [sd * (gw + 10 + u * 40), 180]], '#FFFFFF', 3); ctx.restore(); } }
  // arytenoid cartilages + false folds
  for (const sd of [-1, 1]) { piece(ELL(sd * (gw + 60), 250, 70, 50, sd * 0.4), '#D98478', 0.5); piece(ELL(sd * (gw + 150), -10, 60, 210, sd * 0.1), '#C9707A', 0.3, false); }
  ctx.restore();
}
/** x-ray skull inside the profile head (head-local coords of head(); call inside the same transform as head()). vib 0..1 shows ripples */
function skullXray(o = {}) {
  const t = o.t || 0;
  ctx.save(); ctx.globalAlpha = o.alpha ?? 0.92;
  const cr = new Path2D(); cr.moveTo(104, -150); cr.bezierCurveTo(100, -230, 40, -258, -20, -252); cr.bezierCurveTo(-110, -246, -142, -170, -128, -110); cr.bezierCurveTo(-120, -76, -90, -62, -50, -66); cr.lineTo(-24, -84); cr.lineTo(10, -96); cr.lineTo(70, -104); cr.lineTo(108, -112); cr.closePath();
  piece(cr, '#F1E6CC', 0.4); ctx.save(); ctx.clip(cr); for (let i = 0; i < 40; i++) { ctx.fillStyle = 'rgba(190,165,115,0.35)'; ctx.beginPath(); ctx.arc(-120 + R2(i) * 220, -250 + R2(i + 4) * 170, 3, 0, TAU); ctx.fill(); } ctx.restore();
  piece(CIR(66, -142, 24), '#3A2A30', 0, false);
  piece(POLY([[96, -126], [114, -112], [100, -92]]), '#3A2A30', 0, false);
  const jaw = new Path2D(); jaw.moveTo(-14, -94); jaw.lineTo(-10, -36); jaw.quadraticCurveTo(-6, -18, 20, -18); jaw.lineTo(92, -22); jaw.quadraticCurveTo(102, -30, 96, -46); jaw.lineTo(20, -50); jaw.lineTo(8, -88); jaw.closePath(); piece(jaw, '#EDE0C2', 0.4);
  piece(RR(26, -100, 84, 30, 10), '#EDE0C2', 0.3); for (let i = 0; i < 6; i++) { piece(RR(48 + i * 9, -72, 8, 12, 3), '#FFFFFF', 0, false); piece(RR(48 + i * 9, -58, 8, 10, 3), '#FFFFFF', 0, false); }
  stroke([[-10, -108], [30, -106], [70, -110]], '#E3D3AE', 8);
  // ear canal + inner ear snail
  piece(CIR(-16, -116, 9), '#3A2A30', 0, false);
  const sp = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU * 2.4, r = 16 - i * 0.22; sp.push([-34 + Math.cos(a) * r, -112 + Math.sin(a) * r]); }
  ctx.save(); if (o.cochlea) { ctx.shadowColor = '#FFE680'; ctx.shadowBlur = 20 * o.cochlea; } stroke(sp, o.cochlea ? '#F2C14E' : '#B98A5A', 4); ctx.restore();
  // larynx in the neck
  piece(RR(30, -20, 30, 50, 10), '#E8A3A8', 0.3);
  if (o.vib) { ctx.save(); ctx.clip(cr); for (let k = 0; k < 6; k++) { const u = (t * 0.9 + k / 6) % 1; ctx.globalAlpha = o.vib * (1 - u) * 0.9; ctx.strokeStyle = '#FF8A3A'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(44, -10, 30 + u * 260, 0, TAU); ctx.stroke(); } ctx.restore();
    ctx.save(); ctx.clip(jaw); for (let k = 0; k < 4; k++) { const u = (t * 0.9 + k / 4) % 1; ctx.globalAlpha = o.vib * (1 - u); ctx.strokeStyle = '#FF8A3A'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(44, -10, 20 + u * 140, 0, TAU); ctx.stroke(); } ctx.restore(); }
  ctx.restore();
}
/** sound arcs leaving the mouth (head-local), travelling along a curve to the ear */
function airPath(o = {}) {
  const t = o.t || 0, k = o.k ?? 1;
  for (let i = 0; i < 4; i++) { const u = (t * 1.2 + i / 4) % 1; ctx.save(); ctx.globalAlpha = (1 - u) * k; ctx.strokeStyle = '#2F6FB5'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(104, -50, 20 + u * 90, -0.9, 0.9); ctx.stroke(); ctx.restore(); }
  const P = [[140, -50], [230, -120], [200, -300], [40, -330], [-90, -280], [-60, -160], [-20, -120]];
  ctx.save(); ctx.globalAlpha = 0.8 * k; ctx.setLineDash([10, 10]); stroke(P, '#2F6FB5', 4); ctx.restore();
  for (let i = 0; i < 5; i++) { const ph = (t * 0.5 + i / 5) % 1, seg2 = Math.min(P.length - 2, Math.floor(ph * (P.length - 1))), u = ph * (P.length - 1) - seg2; ctx.save(); ctx.globalAlpha = k; piece(CIR(lerp(P[seg2][0], P[seg2 + 1][0], u), lerp(P[seg2][1], P[seg2 + 1][1], u), 8), '#8FD3FF', 0, false); ctx.restore(); }
}
function waveBox(x, y, w, h, t, o) {
  piece(RR(x, y, w, h, 20), '#FBF8EF', 0.9); const pts = []; for (let i = 0; i <= 120; i++) { const u = i / 120; pts.push([x + 20 + u * (w - 40), y + h / 2 + Math.sin(u * TAU * o.f + t * 6) * o.a + Math.sin(u * TAU * o.f * 3.1 + t * 9) * o.a2]); } stroke(pts, o.col, 6);
  ctx.fillStyle = '#3A2A1E'; ctx.font = `700 34px ${SERIF}`; ctx.textAlign = 'left'; ctx.fillText(o.title, x + 24, y + 46);
}
function eqBars(x, y, vals, col, t) { vals.forEach((v, i) => { const h = v * 260 * (0.92 + 0.08 * Math.sin(t * 7 + i)); piece(RR(x + i * 56, y - h, 42, h, 8), col, 0.3, false); }); stroke([[x - 10, y], [x + vals.length * 56, y]], '#3A2A1E', 4); }
function mic(x, y, s, glow = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  piece(RR(-12, 60, 24, 420, 10), '#3A3F48', 0.6); piece(ELL(0, 490, 140, 30), '#2A2E36', 0.6);
  piece(RR(-40, 0, 80, 110, 20), '#4A505C', 0.7); const cap = ELL(0, -40, 74, 96); piece(cap, '#C9CED3', 0.8);
  ctx.save(); ctx.clip(cap); ctx.strokeStyle = 'rgba(80,80,90,0.6)'; ctx.lineWidth = 3; for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(i * 14, -150); ctx.lineTo(i * 14 + 40, 60); ctx.stroke(); ctx.beginPath(); ctx.moveTo(i * 14, -150); ctx.lineTo(i * 14 - 40, 60); ctx.stroke(); } ctx.restore();
  if (glow) { ctx.globalAlpha = glow; piece(CIR(0, 160, 10), '#E8443A', 0, false); }
  ctx.restore();
}
/** profile head (head()) at x,y,s with optional skull x-ray / air path, all aligned */
function voiceHead(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); piece(RR(-14, -40, 56, 80, 20), SKIN_D, 0.5);
  head({ t: o.t, lid: o.lid || 0, mouth: o.mouth || 'flat', wide: o.wide, frown: o.frown || 0, cheek: o.cheek || 0 });
  if (o.skull) skullXray({ t: o.t, vib: o.vib, cochlea: o.cochlea, alpha: o.skull });
  if (o.air) airPath({ t: o.t, k: o.air });
  ctx.restore();
}

// ═══════════════ HORSE FLY KIT ═══════════════
// Side-view horse fly (Tabanus look: huge banded iridescent eyes, short stout antennae, grey-brown thorax with stripes,
// broad abdomen with pale triangles, smoky veined wings held in a delta), the blade mouthparts, the skin cut + blood pool,
// paper zebra and horse.
function hfLegs(o, far) {
  const fly = o.fly, col = far ? '#3E3226' : '#5A4632', col2 = far ? '#7A6448' : '#B08A5C';
  [[-34, -1], [4, 0.25], [40, 1]].forEach(([hx, dir], i) => {
    const sx = hx + (far ? 12 : 0), knee = fly ? [sx - 40, 112] : [sx + dir * 70, 118], foot = fly ? [sx - 120, 150 + i * 8] : [sx + dir * 40 + (far ? 10 : 0), 215];
    stroke([[sx, 50], knee], col, 13); stroke([knee, foot], col2, 9); stroke([foot, [foot[0] + (fly ? -30 : dir * 22 + 8), foot[1] + (fly ? 6 : 8)]], col, 6);
    for (let k = 1; k < 4; k++) { const p = [lerp(knee[0], foot[0], k / 4), lerp(knee[1], foot[1], k / 4)]; stroke([p, [p[0] + 9, p[1] - 4]], '#2A2018', 2); }
  });
}
function hfWing(o, near) {
  ctx.save(); ctx.translate(-6, -62);
  const fl = o.flap != null ? Math.sin(o.flap) : null; if (fl != null) ctx.rotate(-0.25 - fl * 0.8); else ctx.rotate(near ? 0.02 : -0.08);
  const p = new Path2D(); p.moveTo(0, 0); p.bezierCurveTo(-110, -60, -290, -52, -350, -6); p.bezierCurveTo(-372, 22, -300, 44, -200, 36); p.lineTo(-10, 18); p.closePath();
  ctx.save(); ctx.globalAlpha = near ? 0.55 : 0.4; piece(p, '#DCE3E6', 0.4, false); ctx.restore();
  ctx.save(); ctx.clip(p); ctx.fillStyle = 'rgba(90,70,50,0.22)'; ctx.beginPath(); ctx.ellipse(-150, -30, 110, 26, 0.05, 0, TAU); ctx.fill(); ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.75; stroke([[0, 0], [-120, -46], [-300, -40], [-348, -8]], '#4A3C2E', 3);
  for (const [a, b] of [[[-20, 6], [-330, 10]], [[-30, 12], [-250, 32]], [[-90, -30], [-160, 28]], [[-180, -38], [-230, 30]], [[-60, -20], [-100, 22]]]) stroke([a, b], '#4A3C2E', 2);
  ctx.restore(); ctx.restore();
}
/** o = { x, y, s, rot, t, flap (wing phase) or null for folded, fly (legs trail), noLegs } ~560 px long at s = 1 */
function horsefly(o) {
  const t = o.t || 0;
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot || 0); ctx.scale(o.s || 1, o.s || 1);
  if (!o.noLegs) hfLegs(o, true);
  hfWing(o, false);
  // abdomen: broad, segmented, pale triangles down the middle
  const ab = new Path2D(); ab.moveTo(-60, -52); ab.bezierCurveTo(-180, -84, -320, -54, -332, 10); ab.bezierCurveTo(-326, 72, -190, 100, -60, 62); ab.closePath();
  piece(ab, '#6B5843', 1);
  ctx.save(); ctx.clip(ab);
  for (let i = 0; i < 6; i++) { const x = -96 - i * 40; curve(x, -90, x - 16, 10, x, 100, '#43362A', 5); piece(POLY([[x - 30, -70], [x - 4, -70], [x - 17, -36]]), '#CDB993', 0, false); piece(ELL(x - 18, 40, 12, 9), '#9C8566', 0, false); }
  for (let i = 0; i < 60; i++) { ctx.fillStyle = 'rgba(210,190,150,0.35)'; ctx.fillRect(-330 + R2(i) * 280, -70 + R2(i + 3) * 160, 2, 5); }
  ctx.restore();
  // thorax with grey stripes and hairs
  piece(ELL(0, -6, 88, 76), '#5C4C3B', 1);
  for (const yy of [-58, -40, -22]) curve(-70, yy + 10, 0, yy - 8, 70, yy + 10, 'rgba(190,180,160,0.55)', 5);
  for (let i = 0; i < 26; i++) { const a = -2.6 + i * 0.2; stroke([[Math.cos(a) * 86, -6 + Math.sin(a) * 74], [Math.cos(a) * 100, -6 + Math.sin(a) * 88]], '#8A7A62', 2); }
  // head and the huge banded eye
  piece(ELL(100, 4, 62, 78), '#4E4034', 0.8);
  const eye = ELL(100, -2, 58, 74); piece(eye, '#2C6B4A', 0.3, false);
  ctx.save(); ctx.clip(eye); const cols = ['#3E8E5A', '#7B3F8C', '#C8823A', '#2F7F86', '#4FA36A'];
  for (let i = -5; i <= 5; i++) { const pts = []; for (let x = 36; x <= 164; x += 8) pts.push([x, -2 + i * 15 + Math.sin(x / 14 + i) * 5]); stroke(pts, cols[(i + 5) % 5], 8); }
  for (let r = 0; r < 18; r++) for (let c = 0; c < 14; c++) { ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.beginPath(); ctx.arc(44 + c * 9 + (r % 2) * 4, -74 + r * 9, 2.4, 0, TAU); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(82, -42, 18, 10, -0.5, 0, TAU); ctx.fill(); ctx.restore();
  // short stout antennae
  stroke([[146, -48], [176, -60], [210, -56]], '#3A2E24', 9); piece(ELL(212, -56, 18, 7, 0.1), '#3A2E24', 0.2, false); for (let k = 0; k < 4; k++) stroke([[200 + k * 6, -62], [200 + k * 6, -50]], '#6A5848', 2);
  // mouthparts: short thick beak with two sponge pads at the tip
  ctx.save(); ctx.translate(132, 60); ctx.rotate(-0.25); piece(RR(-12, 0, 24, 94, 11), '#4A3A2A', 0.5); piece(ELL(-8, 102, 16, 20), '#B98A6A', 0.4); piece(ELL(8, 102, 16, 20), '#C99A7A', 0.4); ctx.restore();
  hfWing(o, true);
  if (!o.noLegs) hfLegs(o, false);
  ctx.restore();
}
/** where the mouth tip ends up on screen */
function hfMouthTip(o) { const s = o.s || 1, a = o.rot || 0, lx = 132 + 27, ly = 60 + 107; return [o.x + (lx * Math.cos(a) - ly * Math.sin(a)) * s, o.y + (lx * Math.sin(a) + ly * Math.cos(a)) * s]; }

// ── the blade mouthparts, big. o = { open 0..1 (scissor), spread 0..1 (exploded view), saw (phase), pads 0..1 } ──
function bladePath(len, w) { const p = new Path2D(); p.moveTo(-w / 2, 0); p.lineTo(w / 2, 0); p.lineTo(w * 0.38, len * 0.8); p.lineTo(0, len); p.lineTo(-w * 0.3, len * 0.82); p.closePath(); return p; }
function hfMouthBig(x, y, s, o = {}) {
  const sp = o.spread || 0, op = o.open || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // labium: the thick sheath, split down the front
  piece(RR(-70, -40, 140, 300, 60), '#4A3A2A', 1); piece(RR(-30, -30, 60, 260, 30), '#2E241A', 0, false);
  // 2 mandibles (scissor blades) and 2 maxillae (saw blades)
  const bl = (dx, rot, len, w, col, teeth) => { ctx.save(); ctx.translate(dx, -20); ctx.rotate(rot); const p = bladePath(len, w); piece(p, col, 0.6); ctx.save(); ctx.strokeStyle = 'rgba(255,240,200,0.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w * 0.3, 10); ctx.lineTo(w * 0.22, len * 0.78); ctx.stroke(); ctx.restore();
    if (teeth) { const tp = new Path2D(); tp.moveTo(w * 0.44, len * 0.25); for (let k = 0; k < 9; k++) { const yy = len * 0.25 + k * len * 0.06; tp.lineTo(w * 0.44 + 12, yy + len * 0.03); tp.lineTo(w * 0.44 - (k / 9) * 6, yy + len * 0.06); } piece(tp, col, 0.2, false); }
    ctx.restore(); };
  const sw = Math.sin(o.saw || 0) * 12 * (o.sawing || 0);
  ctx.save(); ctx.translate(0, sw); bl(-14 - sp * 150, -0.08 - op * 0.3, 360, 46, '#C77F3A', true); bl(14 + sp * 150, 0.08 + op * 0.3, 360, 46, '#C77F3A', true); ctx.restore();
  bl(-8 - sp * 60, -0.04 - op * 0.22, 400, 70, '#E3B04B', false); bl(8 + sp * 60, 0.04 + op * 0.22, 400, 70, '#EDBE5A', false);
  // the spongy pads at the tip (labellum), with fine grooves
  const pd = o.pads ?? 1; if (pd > 0) { ctx.save(); ctx.translate(0, 330 + sp * 120); ctx.scale(pd, pd); for (const sd of [-1, 1]) { const p = ELL(sd * 62, 0, 74, 92, sd * 0.25); piece(p, sd < 0 ? '#B98A6A' : '#C99A7A', 0.8); ctx.save(); ctx.clip(p); for (let k = 0; k < 9; k++) curve(sd * 10, -70 + k * 16, sd * 70, -50 + k * 16, sd * 130, -60 + k * 18, 'rgba(110,70,45,0.55)', 3); ctx.restore(); } ctx.restore(); }
  ctx.restore();
}

// ── the cut in the skin (cross-section coords of skinDetail): V wound, blood pool, blades, sponge pad ──
function woundV(o = {}) {
  const t = o.t || 0, BX = 540, depth = (o.depth || 0) * 290, w = (o.depth || 0) * 70 + (o.open || 0) * 50;
  if (depth < 2) return;
  const p = new Path2D(); p.moveTo(BX - w, S0 - 2);
  for (let k = 1; k <= 6; k++) p.lineTo(lerp(BX - w, BX - 8, k / 6) + (R2(k) - 0.5) * 12, S0 + depth * k / 6);
  for (let k = 6; k >= 0; k--) p.lineTo(lerp(BX + w, BX + 8, k / 6) + (R2(k + 20) - 0.5) * 12, S0 + depth * k / 6 - 2);
  p.closePath(); ctx.save(); ctx.fillStyle = '#4A1418'; ctx.fill(p); ctx.strokeStyle = '#7A2A30'; ctx.lineWidth = 5; ctx.stroke(p); ctx.restore();
  // cut capillaries leaking at the walls
  const lv = clamp(o.pool || 0);
  if (lv > 0) { ctx.save(); ctx.clip(p); const top = S0 + depth - lv * (depth + 10); ctx.fillStyle = '#C8262E'; ctx.fillRect(BX - 300, top, 600, 600);
    ctx.fillStyle = 'rgba(255,170,170,0.5)'; ctx.fillRect(BX - 300, top, 600, 6);
    for (let i = 0; i < 10; i++) { const yy = top + 20 + R2(i) * Math.max(10, S0 + depth - top - 20), xx = BX + (R2(i + 4) - 0.5) * w * 1.2 * (1 - (yy - S0) / depth); rbc(xx + Math.sin(t * 2 + i) * 6, yy, 10, i + t * 0.5); }
    if (o.spit) for (let k = 0; k < 12; k++) { const ph = (t * 0.7 + k / 12) % 1; ctx.globalAlpha = o.spit * (1 - ph); piece(CIR(BX + Math.cos(k * 2.4) * ph * w * 0.8, top + 20 + ph * 120, 9 - ph * 4), '#7DDB6A', 0.1, false); ctx.globalAlpha = 1; }
    ctx.restore(); }
  if (o.seep) for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { const ph = (t * 0.8 + i / 4) % 1, yy = S0 + depth * (0.45 + i * 0.12); ctx.globalAlpha = (1 - ph) * o.seep; rbc(BX + sd * (w * (1 - (yy - S0) / depth) + 20 - ph * 30), yy, 9, i + t); ctx.globalAlpha = 1; }
}
function bladesInCut(o) {
  const BX = 540, d = (o.depth || 0) * 290, cut = o.cutting ? Math.sin(o.t * 14) * 0.2 : 0;
  for (const [sd, col, wd] of [[-1, '#E3B04B', 34], [1, '#EDBE5A', 34], [-1, '#C77F3A', 22], [1, '#C77F3A', 22]]) {
    ctx.save(); ctx.translate(BX + sd * 6, S0 - 330 + d * 0.9 + (wd < 30 ? Math.sin(o.t * 22) * 8 * (o.cutting ? 1 : 0) : 0)); ctx.rotate(sd * (0.06 + Math.abs(cut) + (o.spread || 0) * 0.2)); piece(bladePath(340, wd), col, 0.5); ctx.restore();
  }
}
function padsInCut(o) {
  const BX = 540, y = S0 - 160 + (o.dip || 0) * 150;
  piece(RR(BX - 26, -300, 52, y + 40 + 300, 20), '#4A3A2A', 0.8);
  if (o.slurp) for (let k = 0; k < 8; k++) { const ph = (o.t * 1.2 + k / 8) % 1; ctx.globalAlpha = o.slurp; piece(CIR(BX + Math.sin(k) * 6, y - ph * 500, 9), '#C8262E', 0, false); ctx.globalAlpha = 1; }
  for (const sd of [-1, 1]) { const p = ELL(BX + sd * 52, y + 70, 62, 74, sd * 0.25); piece(p, sd < 0 ? '#B98A6A' : '#C99A7A', 0.7); ctx.save(); ctx.clip(p); for (let k = 0; k < 8; k++) curve(BX + sd * 8, y + 10 + k * 16, BX + sd * 60, y + 25 + k * 16, BX + sd * 120, y + 15 + k * 18, 'rgba(110,70,45,0.55)', 3); if (o.soak) { ctx.fillStyle = `rgba(200,38,46,${0.6 * o.soak})`; ctx.fillRect(BX - 200, y + 70, 400, 120); } ctx.restore(); }
}

// ── paper zebra and horse (side view facing right), origin = middle of the body ──
function equidPath() {
  const p = new Path2D();
  p.ellipse(0, 0, 220, 105, 0, 0, TAU);
  p.moveTo(120, -60); p.lineTo(200, -232); p.lineTo(272, -252); p.lineTo(262, -150); p.lineTo(200, 20); p.closePath();
  p.moveTo(200, -232); p.lineTo(250, -276); p.lineTo(292, -262); p.lineTo(384, -142); p.lineTo(376, -108); p.lineTo(338, -102); p.lineTo(262, -168); p.closePath();
  p.moveTo(232, -262); p.lineTo(244, -312); p.lineTo(264, -266); p.closePath();
  for (const lx of [-175, -125, 115, 160]) p.roundRect(lx - 18, 50, 36, 260, 16);
  return p;
}
/** kind: 'zebra' | 'horse' | 'coat' (brown horse wearing a striped coat) */
function equid(x, y, s, kind, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const tail = [[-212, -40], [-262, 30], [-282, 140]]; stroke(tail, kind === 'zebra' ? '#2A2426' : '#4A2E1E', 26);
  const p = equidPath(), base = kind === 'zebra' ? '#F3EEE4' : '#8A5A3A';
  piece(p, base, 1);
  if (kind === 'zebra') { ctx.save(); ctx.clip(p); ctx.lineCap = 'round';
    for (let i = 0; i < 16; i++) { const sx = -240 + i * 34; curve(sx, -120, sx + 30, 0, sx - 6, 110, '#1E1B1D', 15); }
    for (let i = 0; i < 9; i++) { const yy = -240 + i * 26; curve(170 + i * 4, yy + 30, 230, yy, 300 + i * 6, yy + 6 + i * 4, '#1E1B1D', 12); }
    for (const lx of [-175, -125, 115, 160]) for (let k = 0; k < 7; k++) stroke([[lx - 22, 120 + k * 26], [lx + 22, 126 + k * 26]], '#1E1B1D', 10);
    ctx.restore(); piece(ELL(368, -124, 22, 18, 0.8), '#2A2426', 0.2, false); }
  else ctx.save(), ctx.clip(p), ctx.fillStyle = 'rgba(50,30,20,0.25)', ctx.fillRect(-300, 40, 700, 300), ctx.restore();
  for (const lx of [-175, -125, 115, 160]) piece(RR(lx - 20, 290, 40, 26, 6), '#2A2426', 0.3, false);
  // mane
  for (let i = 0; i < 10; i++) { const u = i / 10; stroke([[lerp(132, 214, u), lerp(-80, -240, u)], [lerp(116, 200, u), lerp(-96, -262, u)]], kind === 'zebra' ? '#1E1B1D' : '#3A2416', 14); }
  pin(296, -214, 7);
  if (kind === 'coat') { const c = new Path2D(); c.roundRect(-205, -98, 330, 175, 50); piece(c, '#F3EEE4', 0.9); ctx.save(); ctx.clip(c); for (let i = 0; i < 13; i++) curve(-230 + i * 34, -110, -200 + i * 34, -10, -236 + i * 34, 90, '#1E1B1D', 15); ctx.restore(); }
  ctx.restore();
}
/** a tiny fly that circles a target point and either lands (lands=true) or bumps and bounces off */
function flyAround(t, i, cx, cy, r, lands, landAt) {
  const a = t * (1.6 + R2(i) * 0.8) + i * 2.1;
  if (lands && t > landAt + i * 0.25) { horsefly({ x: cx + (R2(i + 3) - 0.5) * r * 1.2, y: cy + (R2(i + 5) - 0.5) * r * 0.4, s: 0.12, t, rot: 0 }); return null; }
  const bump = !lands && Math.cos(a * 2) > 0.92, rr2 = r * (bump ? 0.62 : 1);
  const x = cx + Math.cos(a) * rr2, y = cy + Math.sin(a) * rr2 * 0.5;
  horsefly({ x, y, s: 0.12, t, flap: t * 60 + i, fly: true, rot: bump ? 0.6 : -0.1 });
  return bump ? [x, y] : null;
}

// ═══════════════ TAPEWORM KIT ═══════════════
function burger(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  piece(RR(-260, 70, 520, 90, 40), '#D9963E', 0.8);
  const cutOpen = o.cut || 0;
  piece(RR(-280, 0, 560, 90, 44), '#6B3A22', 0.9);
  if (cutOpen) { ctx.save(); ctx.globalAlpha = cutOpen; const g = ctx.createLinearGradient(0, 0, 0, 90); g.addColorStop(0, '#6B3A22'); g.addColorStop(0.25, '#C25A5E'); g.addColorStop(0.5, '#E8838A'); g.addColorStop(0.75, '#C25A5E'); g.addColorStop(1, '#6B3A22'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-150, 6, 300, 78, 20); ctx.fill(); ctx.restore(); }
  piece(POLY([[-280, -10], [280, -10], [300, 20], [-300, 20]]), '#F2C14E', 0.4);
  for (let i = 0; i < 9; i++) piece(ELL(-240 + i * 60, -20, 50, 22, R2(i) - 0.5), '#7DBA4E', 0.3);
  const top = new Path2D(); top.moveTo(-270, -20); top.bezierCurveTo(-260, -230, 260, -230, 270, -20); top.closePath(); piece(top, '#D9963E', 1);
  for (let i = 0; i < 14; i++) piece(ELL(-180 + (i % 7) * 60 + (i > 6 ? 30 : 0), -120 - (i > 6 ? 40 : 0) + Math.sin(i) * 10, 8, 4, 0.4), '#F7E6C4', 0, false);
  ctx.restore();
}
/** muscle fibres with a beef tapeworm cyst inside (pale bladder with the folded-in head) */
function meatCyst(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  piece(RR(-520, -360, 1040, 720, 40), '#C25A5E', 0.6, false);
  for (let i = 0; i < 18; i++) { const yy = -340 + i * 40; piece(RR(-520, yy, 1040, 34, 16), i % 2 ? '#D0666B' : '#B9505A', 0, false); stroke([[-520, yy + 30], [520, yy + 30]], 'rgba(255,220,220,0.35)', 2); }
  if (o.cyst !== false) { piece(ELL(0, 0, 150, 110), 'rgba(245,240,225,0.95)', 0.8); piece(ELL(0, 0, 130, 92), 'rgba(230,240,235,0.85)', 0, false); piece(ELL(-20, 10, 46, 40), '#F1E6CC', 0.3, false); for (let k = 0; k < 4; k++) piece(CIR(-38 + (k % 2) * 34, -6 + Math.floor(k / 2) * 30, 10), '#D8C9A6', 0, false); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(-60, -50, 40, 18, -0.4, 0, TAU); ctx.fill(); }
  ctx.restore();
}
/** the head seen front-on: 4 round suckers, no hooks (beef tapeworm). grip 0..1 */
function scolexFront(x, y, s, grip = 0, hooks = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  piece(RR(-90, 60, 180, 260, 60), '#EFE3C8', 0.8);
  piece(ELL(0, 0, 150, 130), '#F1E6CC', 1);
  for (const [sx, sy] of [[-70, -50], [70, -50], [-70, 50], [70, 50]]) { const r = 46 - grip * 6; piece(CIR(sx, sy, r), '#E3D3AE', 0.4); piece(CIR(sx, sy, r * 0.55), '#B8A07A', 0, false); ctx.strokeStyle = 'rgba(120,95,60,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(sx, sy, r * 0.8, 0, TAU); ctx.stroke(); }
  if (hooks) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; ctx.save(); ctx.translate(Math.cos(a) * 36, Math.sin(a) * 36); ctx.rotate(a); piece(POLY([[0, -4], [26, -2], [30, 8], [22, 2], [0, 4]]), '#8A6A3A', 0.2, false); ctx.restore(); }
  else piece(CIR(0, 0, 22), '#E9DCBC', 0, false);
  ctx.restore();
}
/** tapeworm along a polyline path: tiny head + neck, then segments that widen and lengthen; gravid end segments show egg-filled uterus */
function wormAlong(pts, n, o = {}) {
  const t = o.t || 0, L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
  const at = (u) => { let d = u * tot; for (let i = 0; i < L.length; i++) { if (d <= L[i]) { const k = d / L[i]; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k), Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0])]; } d -= L[i]; } const a = pts.length - 1; return [pts[a][0], pts[a][1], 0]; };
  const grow = o.grow ?? 1, shown = Math.max(1, Math.floor(n * grow));
  for (let i = shown - 1; i >= 0; i--) { const u = i / n, [px, py, a] = at(Math.min(1, u)), w = lerp(8, o.maxW || 44, Math.pow(u, 0.6)), len = (tot / n) * 1.04; ctx.save(); ctx.translate(px, py + Math.sin(t * 2 + i * 0.3) * 2); ctx.rotate(a); piece(RR(-len / 2, -w / 2, len, w, Math.min(6, w / 4)), i % 2 ? '#F1E6CC' : '#EADCBC', 0.25, false); ctx.strokeStyle = 'rgba(150,125,80,0.55)'; ctx.lineWidth = 2; ctx.strokeRect(-len / 2, -w / 2, len, w);
    if (o.eggs && u > 0.7) { ctx.fillStyle = 'rgba(130,95,55,0.75)'; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(-len / 3 + (k % 3) * len / 3, -w / 4 + Math.floor(k / 3) * w / 2, 2.5, 0, TAU); ctx.fill(); } stroke([[-len / 2 + 2, 0], [len / 2 - 2, 0]], 'rgba(130,95,55,0.6)', 2); }
    ctx.restore(); }
  const [hx, hy] = at(0); piece(CIR(hx, hy, 12), '#F1E6CC', 0.3);
}
/** small-intestine wall: finger-like villi with blood capillaries and a lacteal; nutrients drifting */
function gutWall(y0, t, o = {}) {
  ctx.fillStyle = '#3A1F24'; ctx.fillRect(-600, -600, W + 1200, H + 1200);
  piece(RR(-600, y0, W + 1200, 900, 0), '#C9707A', 0.6, false); piece(RR(-600, y0 + 260, W + 1200, 120, 0), '#B95C68', 0.4, false);
  for (let i = 0; i < 16; i++) { const vx = -40 + i * 76, h = 220 + Math.sin(i * 1.7) * 30, sw = Math.sin(t * 1.5 + i) * 6; const v = new Path2D(); v.moveTo(vx - 28, y0 + 10); v.bezierCurveTo(vx - 30 + sw, y0 - h * 0.6, vx - 26 + sw, y0 - h, vx + sw, y0 - h); v.bezierCurveTo(vx + 26 + sw, y0 - h, vx + 30 + sw, y0 - h * 0.6, vx + 28, y0 + 10); v.closePath(); piece(v, '#E8A3A8', 0.5); stroke([[vx - 10, y0], [vx - 10 + sw, y0 - h + 20], [vx + 10 + sw, y0 - h + 20], [vx + 10, y0]], 'rgba(198,42,51,0.7)', 3); stroke([[vx, y0], [vx + sw, y0 - h + 30]], 'rgba(240,230,170,0.9)', 4); }
  if (o.food) for (let i = 0; i < 40; i++) { const ph = (t * 0.2 + R2(i)) % 1; piece(CIR(R2(i + 3) * 1200 - 60, lerp(-100, y0 - 300, R2(i + 7)) + Math.sin(t + i) * 20, 6 + R2(i + 1) * 6), ['#F2C14E', '#7DDB6A', '#F29AC8'][i % 3], 0, false); }
}
function bus(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); piece(RR(-520, -180, 1040, 230, 30), '#F2C14E', 1); for (let i = 0; i < 8; i++) piece(RR(-470 + i * 115, -150, 90, 80, 10), '#9FD3E8', 0.2, false); piece(RR(-520, -40, 1040, 20, 0), '#C8822E', 0.2, false); for (const wx of [-330, 340]) { piece(CIR(wx, 60, 62), '#2A2522', 0.8); piece(CIR(wx, 60, 28), '#BDB4A4', 0, false); } ctx.restore(); }
function pills(x, y, s, n = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); piece(RR(-120, -200, 240, 330, 30), '#F4EFE2', 1); piece(RR(-130, -250, 260, 70, 20), '#2F6FB5', 0.6); piece(RR(-90, -110, 180, 120, 10), '#FBF8EF', 0.3, false); ctx.fillStyle = '#3A2A1E'; ctx.font = `700 26px ${SERIF}`; ctx.textAlign = 'center'; ctx.fillText('ANTI-WORM', 0, -50); for (let i = 0; i < n; i++) { ctx.save(); ctx.translate(200 + i * 70, 100); ctx.rotate(0.4); piece(RR(-40, -18, 80, 36, 18), '#F4EFE2', 0.6); piece(RR(0, -18, 40, 36, 0), '#C8322B', 0, false); ctx.restore(); } ctx.restore(); }
function pig(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (const lx of [-90, -40, 50, 100]) piece(RR(lx - 16, 40, 32, 110, 12), '#E8A3A8', 0.5); piece(ELL(0, 0, 160, 100), '#F2B6BE', 1); piece(CIR(150, -40, 80), '#F2B6BE', 0.8); piece(ELL(215, -30, 30, 24), '#E8939E', 0.3); for (const sd of [-1, 1]) piece(CIR(215 + sd * 9, -30, 5), '#A85C68', 0, false); piece(CIR(160, -70, 9), '#2A1E1A', 0, false); piece(POLY([[110, -110], [130, -160], [150, -105]]), '#E8939E', 0.3); stroke([[-160, -20], [-200, -50], [-185, -70], [-210, -80]], '#E8939E', 8); ctx.restore(); }
function thermometer(x, y, s, v) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); piece(RR(-12, -10, 24, 300, 12), '#C9CED3', 0.6); piece(CIR(0, -60, 70), '#FBF8EF', 0.9); ctx.strokeStyle = '#3A2A1E'; ctx.lineWidth = 3; for (let i = 0; i < 12; i++) { const a = -Math.PI * 1.2 + i * 0.2; stroke([[Math.cos(a) * 54, -60 + Math.sin(a) * 54], [Math.cos(a) * 64, -60 + Math.sin(a) * 64]], '#3A2A1E', 3); } const a = -Math.PI * 1.2 + v * 2.2; stroke([[0, -60], [Math.cos(a) * 50, -60 + Math.sin(a) * 50]], '#C8322B', 6); pin(0, -60, 8); ctx.restore(); }
function bodyCoil(x, y, s, t, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  piece(CIR(0, -330, 90), '#F6E2C8', 0.6); piece(RR(-150, -240, 300, 460, 90), '#F6E2C8', 0.7);
  const pts = []; for (let i = 0; i <= 120; i++) { const u = i / 120, a = u * TAU * 3.2, r = 40 + u * 70; pts.push([Math.cos(a) * r * 1.1, 20 + Math.sin(a) * r * 0.9]); }
  ctx.save(); ctx.globalAlpha = 0.9; stroke(pts, '#E8A3A8', 34); ctx.restore(); wormAlong(pts.slice(0, Math.max(2, Math.floor(120 * k))), 70, { t, maxW: 16 });
  ctx.restore();
}

// ═══════════════ WHALE FALL SHARED KIT (16:9, all 5 chapters) ═══════════════
// Copy, never edit per chapter. A chapter that needs a change adds its own function in its body.js.

/** Deep sea background: near-black blue water, faint marine snow drifting down, a dim seafloor plane.
 *  o = { floor: y of the seafloor (default 820), light: 0..1 a spotlight cone from above (sub lights), lx: spotlight x, glow: 0..1 } */
function deepSea(t, o = {}) {
  const fy = o.floor ?? 820;
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0B1A2E'); g.addColorStop(0.6, '#06101E'); g.addColorStop(1, '#030810'); ctx.fillStyle = g; ctx.fillRect(-800, -800, W + 1600, H + 1600);
  if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = PAT; ctx.fillRect(-800, -800, W + 1600, H + 1600); ctx.restore();
  // marine snow: tiny pale flakes drifting slowly down
  for (let i = 0; i < 110; i++) { const ph = (t * 0.02 + R2(i)) % 1; ctx.fillStyle = `rgba(210,225,240,${0.18 + 0.25 * R2(i + 3)})`; ctx.beginPath(); ctx.arc((R2(i + 4) * 2200 - 140 + Math.sin(t * 0.3 + i) * 8), -60 + ph * (fy + 120), 1.5 + R2(i) * 2.5, 0, TAU); ctx.fill(); }
  if (o.floor !== null) {
    const f = new Path2D(); f.moveTo(-800, fy); for (let x = -800; x <= W + 800; x += 80) f.lineTo(x, fy + Math.sin(x * 0.004) * 14 + Math.sin(x * 0.013) * 6); f.lineTo(W + 800, H + 800); f.lineTo(-800, H + 800); f.closePath();
    piece(f, '#3A3A3C', 0.4, false);
    ctx.save(); ctx.clip(f); const fg = ctx.createLinearGradient(0, fy, 0, H); fg.addColorStop(0, 'rgba(90,86,80,0.55)'); fg.addColorStop(1, 'rgba(10,12,16,0.8)'); ctx.fillStyle = fg; ctx.fillRect(-800, fy - 40, W + 1600, H); for (let i = 0; i < 70; i++) piece(ELL(R2(i + 11) * 2100 - 90, fy + 20 + R2(i + 12) * (H - fy), 6 + R2(i) * 18, 3 + R2(i + 1) * 5), 'rgba(120,114,104,0.5)', 0, false); ctx.restore();
  }
  const li = o.light || 0; if (li > 0) { const lx = o.lx ?? W / 2; ctx.save(); ctx.globalAlpha = 0.22 * li; const lg = ctx.createRadialGradient(lx, fy, 20, lx, fy, 900); lg.addColorStop(0, '#CFE6FF'); lg.addColorStop(1, 'rgba(207,230,255,0)'); ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(lx - 120, -100); ctx.lineTo(lx + 120, -100); ctx.lineTo(lx + 900, fy + 200); ctx.lineTo(lx - 900, fy + 200); ctx.closePath(); ctx.fill(); ctx.restore(); }
}

/** Gray whale skeleton lying on its side, head to the LEFT. Origin = middle of the spine at the seafloor line.
 *  About 1500 px long at s = 1. o = { t, mat: 0..1 white bacterial mat, worms: 0..1 red zombie worm fuzz, dim } */
function whaleSkeleton(x, y, s, o = {}) {
  const t = o.t || 0, bone = o.old ? '#C9BFA6' : '#E9E1CC', dark = '#8E846C';
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // spine: a gentle arch of vertebrae from skull to tail, getting smaller toward the tail
  const sp = (u) => [lerp(-470, 780, u), lerp(-175, -5, u) - Math.sin(u * Math.PI) * 55];
  // ribs (14 pairs show as one fan on this side)
  for (let i = 0; i < 14; i++) { const u = 0.04 + i * 0.026, [rx, ry] = sp(u), len = 110 + Math.sin(i / 13 * Math.PI) * 105; const p = new Path2D(); p.moveTo(rx, ry); p.quadraticCurveTo(rx + 70, ry + len * 0.5, rx + 20 - i * 3, ry + len); p.lineTo(rx + 4 - i * 3, ry + len - 6); p.quadraticCurveTo(rx + 52, ry + len * 0.5, rx - 10, ry + 4); p.closePath(); piece(p, bone, 0.5); }
  for (let i = 0; i < 52; i++) { const u = i / 51, [vx, vy] = sp(u), r = lerp(30, 9, u); piece(RR(vx - r, vy - r * 0.8, r * 1.6, r * 1.6, r * 0.4), bone, 0.4); if (i % 2 === 0 && u < 0.8) piece(POLY([[vx - 6, vy - r * 0.8], [vx + 6, vy - r * 0.8], [vx + 2, vy - r * 1.6]]), bone, 0.2, false); stroke([[vx - r * 0.6, vy], [vx + r * 0.6, vy]], 'rgba(120,110,90,0.35)', 2); }
  // flipper bones (arm with finger bones) lying below the ribs
  stroke([[-505, 5], [-470, 60]], bone, 22); stroke([[-470, 60], [-445, 100]], bone, 17); for (let f = 0; f < 4; f++) { stroke([[-448 + f * 6, 100], [-430 + f * 14, 140 + f * 4]], bone, 7); }
  // skull: long arched rostrum pointing left, wide braincase at the back, eye socket
  const sk = new Path2D(); sk.moveTo(-470, -190); sk.bezierCurveTo(-520, -260, -640, -230, -820, -170); sk.lineTo(-830, -150); sk.bezierCurveTo(-680, -170, -560, -150, -500, -110); sk.bezierCurveTo(-470, -100, -440, -130, -470, -190); sk.closePath(); piece(sk, bone, 0.8);
  piece(ELL(-505, -160, 52, 40), bone, 0.6); piece(ELL(-528, -150, 15, 12), 'rgba(40,36,30,0.75)', 0, false); stroke([[-800, -165], [-560, -170]], 'rgba(120,110,90,0.4)', 3);
  // lower jaw: two long bowed bones lying open below the skull
  const jw = new Path2D(); jw.moveTo(-480, -90); jw.bezierCurveTo(-600, -40, -760, -60, -840, -120); jw.lineTo(-830, -105); jw.bezierCurveTo(-750, -50, -600, -26, -470, -70); jw.closePath(); piece(jw, bone, 0.6);
  // tail vertebrae trail off; flukes are gone (cartilage)
  const mat = o.mat || 0; if (mat > 0) { ctx.save(); ctx.globalAlpha = 0.75 * mat; for (let i = 0; i < 46; i++) { const [mx, my] = sp(R2(i + 3) * 0.9); piece(ELL(mx + (R2(i) - 0.5) * 50, my + (R2(i + 1) - 0.3) * 90, 26 + R2(i + 2) * 30, 10 + R2(i) * 8), '#F4F2EA', 0, false); } ctx.restore(); }
  const wm = o.worms || 0; if (wm > 0) { for (let i = 0; i < Math.round(160 * wm); i++) { const [mx, my] = i % 3 ? sp(R2(i + 7) * 0.95) : [-660 + R2(i) * 300, -175 + R2(i + 1) * 30]; const px = mx + (R2(i + 2) - 0.5) * 40, py = my + (R2(i + 3) - 0.6) * 30, sw = Math.sin(t * 2 + i) * 3; stroke([[px, py], [px + sw, py - 14]], '#D9475A', 4); piece(CIR(px + sw, py - 16, 4), '#F06A7A', 0, false); } }
  ctx.restore();
}

/** Recommended placement on a 1920x1080 frame: whaleCarcass(940, 760, 0.9, ...) so the flukes stay on screen.
 *  Gray whale carcass lying on its side on the seafloor, head LEFT. Same origin and size as whaleSkeleton.
 *  o = { flesh: 1 full body .. 0 bare bones, t, bites: number of fresh bite holes, pale: 0..1 dead-skin paleness } */
function whaleCarcass(x, y, s, o = {}) {
  const fl = o.flesh ?? 1, t = o.t || 0;
  whaleSkeleton(x, y, s, { t, old: o.old });
  if (fl <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const b = new Path2D();
  b.moveTo(-850, -150); b.bezierCurveTo(-800, -260, -600, -330, -400, -330); b.bezierCurveTo(-100, -330, 300, -290, 560, -150); b.bezierCurveTo(700, -80, 800, -30, 860, 10);
  b.lineTo(860, 40); b.bezierCurveTo(700, 40, 500, 70, 200, 70); b.bezierCurveTo(-200, 70, -600, 60, -800, -40); b.bezierCurveTo(-860, -80, -870, -120, -850, -150); b.closePath();
  // eaten areas grow as flesh drops: a raw meat rim, and inside it the bones show through
  const n = Math.round((1 - fl) * 34), H1 = [], H2 = [];
  for (let i = 0; i < n; i++) { const hx = -520 + R2(i + 21) * 1100, hy = -230 + R2(i + 22) * 230, r = 40 + (1 - fl) * 150 * (0.5 + R2(i + 23)), rot = R2(i) * 3; H1.push([hx, hy, r * 1.18, r * 0.62 * 1.18 + 8, rot]); H2.push([hx, hy, r, r * 0.62, rot]); }
  const union = (L) => { const p = new Path2D(); for (const [hx, hy, rx, ry, rot] of L) { p.moveTo(hx + rx * Math.cos(rot), hy + rx * Math.sin(rot)); p.ellipse(hx, hy, rx, ry, rot, 0, TAU); } return p; };
  const col = mixHex('#5C6672', '#9A9C9A', o.pale || 0);
  piece(b, col, 0.9);
  ctx.save(); ctx.clip(b);
  // white throat side and mottled patches (barnacles and whale lice scars), throat grooves near the head
  piece(RR(-900, 10, 1800, 120, 0), '#AEB4BA', 0, false);
  for (let i = 0; i < 70; i++) piece(ELL(-760 + R2(i + 30) * 1500, -300 + R2(i + 31) * 330, 6 + R2(i + 32) * 22, 4 + R2(i + 33) * 12, R2(i) * 3), i % 4 ? 'rgba(220,222,214,0.55)' : 'rgba(240,200,150,0.5)', 0, false);
  for (let i = 0; i < 3; i++) stroke([[-820, -60 + i * 18], [-640, -30 + i * 22]], 'rgba(40,46,56,0.5)', 4);
  // dorsal hump and knuckles along the back
  for (let i = 0; i < 9; i++) piece(ELL(220 + i * 55, -250 + i * 24, 18, 10), 'rgba(80,88,98,0.9)', 0, false);
  for (const [hx, hy] of (o.biteMarks || [])) { piece(ELL(hx, hy, 38, 26), '#E9C9B8', 0, false); piece(ELL(hx, hy, 26, 16), '#B76A62', 0, false); }
  if (n) {
    ctx.fillStyle = '#9E4A44'; ctx.fill(union(H1));
    ctx.fillStyle = 'rgba(230,150,140,0.45)'; ctx.fill(union(H1.map(([x0, y0, rx, ry, r]) => [x0 - 4, y0 - 5, rx * 0.96, ry * 0.88, r])));
    ctx.save(); ctx.clip(union(H2)); ctx.fillStyle = '#1A0E10'; ctx.fillRect(-1000, -500, 2000, 800); whaleSkeleton(0, 0, 1, { t, old: o.old }); ctx.restore();
  }
  ctx.restore();
  // eye (closed) and flipper
  stroke([[-660, -150], [-630, -146]], '#1A1E26', 5);
  const fp = new Path2D(); fp.moveTo(-520, 10); fp.bezierCurveTo(-480, 120, -420, 170, -380, 160); fp.bezierCurveTo(-400, 100, -430, 40, -460, 0); fp.closePath(); piece(fp, col, 0.6);
  // flukes (fall away once the body is mostly gone)
  if (fl > 0.35) { ctx.save(); ctx.globalAlpha = Math.min(1, (fl - 0.35) * 3); ctx.translate(880, 20); ctx.rotate(0.15 + Math.sin(t * 0.2) * 0.02); piece(POLY([[0, 0], [130, -170], [190, -150], [110, 0], [190, 150], [130, 170]]), '#4E5864', 0.6); ctx.restore(); }
  ctx.restore();
}
function mixHex(a, b, k) { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); }

/** chapter card for the start of chapters 2 to 5: "STAGE 1 · THE SCAVENGERS" style torn slab, k = 0..1 */
function chapterCard(num, name, k) { if (k <= 0) return; label(num, W / 2, H * 0.22, k, -0.03, 60, '#FBF6E8', '#C8322B'); label(name, W / 2, H * 0.33, k, 0.02, 84, '#FBF6E8', '#2A2E36'); }

// ═══════════════ WHALE FALL chapter 2: SCAVENGER KIT ═══════════════
// hagfish (spine-driven, slime pores, barbels, paddle tail), hagfish face (front view), slime cloud, predator fish,
// Pacific sleeper shark, deep-sea crab (front view), amphipod (big + tiny swarm), scent plume, flesh lens, meat chunk.
const HAG = { body: '#C99A9C', back: '#A57A80', belly: '#E8C8C0', fin: 'rgba(222,176,178,0.8)', pore: '#F8E8E2', ink: '#4E2E34' };

/** spine points for a swimming hagfish: head at (x, y), heading ang (direction the head points), body trails behind */
function hagPts(x, y, len, ang, t, ph = 0, amp = 0.06, n = 30) {
  const c = Math.cos(ang), s = Math.sin(ang), P = [];
  for (let i = 0; i < n; i++) { const u = i / (n - 1), d = u * len, wv = Math.sin(u * 7 - t * 6 + ph) * amp * len * (0.12 + u * 0.88); P.push([x - c * d - s * wv, y - s * d + c * wv]); }
  return P;
}
/** point + angle at arc length s along polyline Q (extrapolates before the start) */
function polyAt(Q, s) {
  if (s <= 0) { const a = Math.atan2(Q[1][1] - Q[0][1], Q[1][0] - Q[0][0]); return [Q[0][0] + Math.cos(a) * s, Q[0][1] + Math.sin(a) * s, a]; }
  for (let i = 1; i < Q.length; i++) { const dx = Q[i][0] - Q[i - 1][0], dy = Q[i][1] - Q[i - 1][1], l = Math.hypot(dx, dy); if (s <= l || i === Q.length - 1) { const k = s / (l || 1); return [Q[i - 1][0] + dx * k, Q[i - 1][1] + dy * k, Math.atan2(dy, dx)]; } s -= l; }
  return [...Q[Q.length - 1], 0];
}
/** hagfish drawn along spine points P (head first). o = { w half width, t, belly: +1/-1 (auto), alpha } */
function hagfish(P, o = {}) {
  const n = P.length, w = o.w || 22, t = o.t || 0;
  const N = P.map((_, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)]; const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
  let sy = 0; N.forEach((v) => (sy += v[1])); const bs = o.belly ?? (sy >= 0 ? 1 : -1);
  const wf = (u) => (u < 0.05 ? 0.72 + 0.28 * Math.sin(u / 0.05 * Math.PI / 2) : u < 0.74 ? 1 : lerp(1, 0.42, (u - 0.74) / 0.26));
  const off = (i, k) => { const u = i / (n - 1); return [P[i][0] + N[i][0] * w * wf(u) * k, P[i][1] + N[i][1] * w * wf(u) * k]; };
  const d0 = (() => { const dx = P[0][0] - P[1][0], dy = P[0][1] - P[1][1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; })();
  const dn = (() => { const dx = P[n - 1][0] - P[n - 2][0], dy = P[n - 1][1] - P[n - 2][1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; })();
  const tip = [P[0][0] + d0[0] * w * 0.5, P[0][1] + d0[1] * w * 0.5], ha = Math.atan2(d0[1], d0[0]);
  ctx.save(); if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  // barbels (three pairs; four show from the side), under the head
  for (const [aa, ll] of [[0.55, 1.25], [-0.55, 1.25], [1.05, 0.95], [-1.05, 0.95], [0.25, 1.05]]) {
    const a = ha + aa + Math.sin(t * 3 + aa * 5) * 0.12, b0 = [tip[0] - d0[0] * w * 0.15 + N[0][0] * bs * aa * w * 0.3, tip[1] - d0[1] * w * 0.15 + N[0][1] * bs * aa * w * 0.3];
    curve(b0[0], b0[1], b0[0] + Math.cos(a) * w * ll * 0.6, b0[1] + Math.sin(a) * w * ll * 0.6, b0[0] + Math.cos(a + aa * 0.4) * w * ll, b0[1] + Math.sin(a + aa * 0.4) * w * ll, HAG.back, Math.max(1.5, w * 0.13));
  }
  // paddle fin fold around the tail
  const ff = (u) => wf(u) + (u > 0.66 ? 0.5 * Math.sin(Math.min(1, (u - 0.66) / 0.22) * Math.PI / 2) : 0);
  const fin = new Path2D(); const i0 = Math.floor((n - 1) * 0.64);
  for (let i = i0; i < n; i++) { const u = i / (n - 1), p = [P[i][0] + N[i][0] * w * ff(u), P[i][1] + N[i][1] * w * ff(u)]; i === i0 ? fin.moveTo(...p) : fin.lineTo(...p); }
  fin.bezierCurveTo(P[n - 1][0] + N[n - 1][0] * w * ff(1) + dn[0] * w * 1.3, P[n - 1][1] + N[n - 1][1] * w * ff(1) + dn[1] * w * 1.3, P[n - 1][0] - N[n - 1][0] * w * ff(1) + dn[0] * w * 1.3, P[n - 1][1] - N[n - 1][1] * w * ff(1) + dn[1] * w * 1.3, P[n - 1][0] - N[n - 1][0] * w * ff(1), P[n - 1][1] - N[n - 1][1] * w * ff(1));
  for (let i = n - 1; i >= i0; i--) { const u = i / (n - 1); fin.lineTo(P[i][0] - N[i][0] * w * ff(u), P[i][1] - N[i][1] * w * ff(u)); }
  fin.closePath(); piece(fin, HAG.fin, 0.3);
  if (w >= 12) for (let i = i0 + 2; i < n; i += 2) { const u = i / (n - 1); for (const k of [1, -1]) stroke([[P[i][0] + k * N[i][0] * w * wf(u) * 1.05, P[i][1] + k * N[i][1] * w * wf(u) * 1.05], [P[i][0] + k * N[i][0] * w * ff(u) * 0.95, P[i][1] + k * N[i][1] * w * ff(u) * 0.95]], 'rgba(150,100,105,0.18)', Math.max(1, w * 0.04)); }
  // body
  const b = new Path2D(); b.moveTo(...tip);
  for (let i = 0; i < n; i++) b.lineTo(...off(i, 1));
  b.quadraticCurveTo(P[n - 1][0] + dn[0] * w * 0.6, P[n - 1][1] + dn[1] * w * 0.6, ...off(n - 1, -1));
  for (let i = n - 1; i >= 0; i--) b.lineTo(...off(i, -1));
  b.closePath(); piece(b, HAG.body, o.shadow ?? 0.7);
  ctx.save(); ctx.clip(b);
  const band = (k, col, wd) => stroke(P.map((p, i) => { const u = i / (n - 1); return [p[0] + N[i][0] * w * wf(u) * k, p[1] + N[i][1] * w * wf(u) * k]; }), col, w * wd);
  band(-bs * 0.85, HAG.back, 0.7); band(bs * 0.75, HAG.belly, 0.6);
  ctx.restore();
  // gill openings (a short row behind the head) and the long row of slime pores along the lower side
  for (let k = 0; k < 7; k++) { const u = 0.17 + k * 0.012, i = Math.round(u * (n - 1)), p = off(i, bs * 0.3); piece(CIR(p[0], p[1], Math.max(1.2, w * 0.07)), 'rgba(90,40,50,0.75)', 0, false); }
  for (let u = 0.12; u < 0.93; u += 0.024) { const i = Math.floor(u * (n - 1)), f = u * (n - 1) - i, a = off(i, bs * 0.62), c = off(Math.min(n - 1, i + 1), bs * 0.62), p = [lerp(a[0], c[0], f), lerp(a[1], c[1], f)]; piece(CIR(p[0], p[1], Math.max(1.4, w * 0.1)), HAG.pore, 0, false); piece(CIR(p[0], p[1], Math.max(0.7, w * 0.045)), '#7A4A52', 0, false); }
  // eye spot (under the skin), nostril, round mouth
  const e = off(1, -bs * 0.28); ctx.save(); ctx.globalAlpha *= 0.6; piece(CIR(e[0] - d0[0] * w * 0.4, e[1] - d0[1] * w * 0.4, w * 0.2), '#EED8D6', 0, false); ctx.restore();
  const no = [tip[0] - N[0][0] * bs * w * 0.3, tip[1] - N[0][1] * bs * w * 0.3]; piece(ELL(no[0], no[1], w * 0.12, w * 0.08, ha), HAG.ink, 0, false);
  const mo = [tip[0] + N[0][0] * bs * w * 0.25, tip[1] + N[0][1] * bs * w * 0.25]; piece(ELL(mo[0], mo[1], w * 0.1, w * 0.2, ha), HAG.ink, 0, false);
  ctx.restore();
}
/** hagfish entering a hole: hole centre (hx, hy), dir = angle into the body, sIn = how far the head is past the hole (negative = still outside) */
function hagBurrow(hx, hy, dir, sIn, len, w, t, ph = 0) {
  const c = Math.cos(dir), s = Math.sin(dir), nx = -s, ny = c, P = [];
  for (let i = 0; i < 30; i++) { const u = i / 29, along = sIn - u * len, out = Math.max(0, -along), amp = Math.min(1, out / (w * 4)) * w * 1.3 * Math.sin(u * 8 - t * 7 + ph); P.push([hx + c * along + nx * amp, hy + s * along + ny * amp]); }
  ctx.save(); ctx.beginPath(); ctx.moveTo(hx + nx * 3000, hy + ny * 3000); ctx.lineTo(hx - nx * 3000, hy - ny * 3000); ctx.lineTo(hx - nx * 3000 - c * 3000, hy - ny * 3000 - s * 3000); ctx.lineTo(hx + nx * 3000 - c * 3000, hy + ny * 3000 - s * 3000); ctx.closePath(); ctx.clip();
  hagfish(P, { w, t }); ctx.restore();
}
/** a raw hole in the carcass skin */
function fleshHole(x, y, rx, ry, rot = 0) { piece(ELL(x, y, rx * 1.3, ry * 1.25, rot), '#9E4A44', 0.3, false); piece(ELL(x - rx * 0.1, y - ry * 0.12, rx * 1.15, ry * 1.08, rot), 'rgba(230,150,140,0.45)', 0, false); piece(ELL(x, y, rx, ry, rot), '#1E0C0E', 0, false); }

/** hagfish head, front view: round jawless mouth with two comb-like tooth plates, barbels, single nostril */
function hagFace(x, y, s, t, open = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const bar = (x0, y0, a, l) => { const sw = Math.sin(t * 2.5 + x0) * 0.15; ctx.save(); ctx.translate(x0, y0); ctx.rotate(a + sw); const p = new Path2D(); p.moveTo(0, -16); p.quadraticCurveTo(l * 0.5, -22, l, -4); p.quadraticCurveTo(l + 6, 2, l, 6); p.quadraticCurveTo(l * 0.5, 8, 0, 16); p.closePath(); piece(p, HAG.back, 0.4); ctx.restore(); };
  // the long body trails away behind the head (into the dark), then the blunt snout faces us
  ctx.save(); ctx.globalAlpha *= 0.85; const tb = new Path2D(); tb.moveTo(-150, 120); tb.bezierCurveTo(200, 260, 520, 220, 760, 330); tb.lineTo(780, 420); tb.bezierCurveTo(520, 330, 200, 360, -60, 230); tb.closePath(); piece(tb, HAG.back, 0.6); ctx.restore();
  const hd = new Path2D(); hd.moveTo(-200, -40); hd.bezierCurveTo(-210, -190, -90, -230, 0, -230); hd.bezierCurveTo(90, -230, 210, -190, 200, -40); hd.bezierCurveTo(195, 120, 120, 205, 0, 205); hd.bezierCurveTo(-120, 205, -195, 120, -200, -40); hd.closePath();
  piece(hd, HAG.body, 1);
  ctx.save(); ctx.clip(hd); piece(ELL(-40, -110, 160, 80), 'rgba(255,235,230,0.25)', 0, false); piece(ELL(0, 190, 260, 90), 'rgba(120,70,80,0.3)', 0, false); ctx.restore();
  piece(ELL(-115, -105, 20, 14), 'rgba(240,215,212,0.6)', 0, false); piece(ELL(115, -105, 20, 14), 'rgba(240,215,212,0.6)', 0, false);
  // single nostril on top with its barbel pair, round jawless mouth below with two pairs
  piece(ELL(0, -150, 30, 22), HAG.ink, 0, false); piece(ELL(-4, -154, 14, 9), '#1E0C10', 0, false);
  const mh = 62 + open * 22; piece(ELL(0, 55, 100, mh), '#3A1418', 0.3); piece(ELL(0, 70, 58, mh * 0.55), '#B8606A', 0, false);
  // two comb-like tooth plates (keratin), one each side of the tongue
  for (const sd of [-1, 1]) for (let i = 0; i < 8; i++) { const a = D(-58 + i * 16), px = sd * (14 + Math.cos(a) * 62), py = 60 + Math.sin(a) * 50; ctx.save(); ctx.translate(px, py); ctx.rotate(sd * (a + Math.PI / 2) * 0.6); piece(POLY([[-7, 0], [7, 0], [0, -18]]), '#F2E6C8', 0, false); ctx.restore(); }
  bar(-24, -160, D(-118), 150); bar(24, -160, D(-62), 150);
  bar(-80, 20, D(-160), 190); bar(80, 20, D(-20), 190); bar(-70, 100, D(150), 170); bar(70, 100, D(30), 170);
  ctx.restore();
}

/** slime cloud bursting out: centre (x, y), max radius r, k 0..1 growth */
function slimeCloud(x, y, r, k, t, seed = 0) {
  if (k <= 0) return; ctx.save(); const a0 = ctx.globalAlpha;
  for (let i = 0; i < 24; i++) { const a = R2(i + seed) * TAU, d = r * k * (0.15 + 0.75 * R2(i + seed + 5)), rr = r * k * (0.22 + 0.3 * R2(i + seed + 9)); ctx.globalAlpha = a0 * (0.11 + 0.09 * R2(i + seed + 2)); piece(ELL(x + Math.cos(a) * d + Math.sin(t * 0.8 + i) * 8, y + Math.sin(a) * d * 0.8, rr, rr * 0.75, a), '#E6ECE0', 0, false); }
  ctx.globalAlpha = a0 * 0.45;
  for (let i = 0; i < 30; i++) { const a = R2(i + seed + 40) * TAU, d0 = r * k * 0.1, d1 = r * k * (0.55 + 0.5 * R2(i + seed + 41)); curve(x + Math.cos(a) * d0, y + Math.sin(a) * d0, x + Math.cos(a + 0.5) * d1 * 0.6, y + Math.sin(a + 0.5) * d1 * 0.6, x + Math.cos(a + 0.1) * d1, y + Math.sin(a + 0.1) * d1, 'rgba(250,252,245,0.8)', 2.5); }
  ctx.restore();
}

/** big predator fish (wreckfish-like), side view facing RIGHT, ~620 long at s=1. o = { t, gape 0..1, flare 0..1 gill cover open, slime 0..1, flip } */
function predatorFish(x, y, s, o = {}) {
  const t = o.t || 0, gp = o.gape || 0, fl = o.flare || 0, col = '#6F6A56', dark = '#47432F', belly = '#A9A485';
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s); if (o.rot) ctx.rotate(o.rot);
  ctx.save(); ctx.translate(-285, 0); ctx.rotate(Math.sin(t * 4) * 0.1); piece(POLY([[12, 0], [-110, -120], [-150, -96], [-118, 0], [-150, 96], [-110, 120]]), dark, 0.6); for (let i = 0; i < 7; i++) stroke([[0, 0], [-122, -90 + i * 30]], 'rgba(20,20,10,0.35)', 3); ctx.restore();
  // spiny dorsal + soft dorsal, anal, pelvic
  const sd = new Path2D(); sd.moveTo(150, -112); for (let i = 0; i <= 9; i++) { const px = 150 - i * 21; sd.lineTo(px, -112 - (i < 2 ? 50 + i * 20 : 90 - i * 3)); sd.lineTo(px - 8, -120); } sd.lineTo(-50, -122); sd.closePath(); piece(sd, dark, 0.4);
  for (let i = 0; i <= 9; i++) stroke([[150 - i * 21, -112], [150 - i * 21, -112 - (i < 2 ? 50 + i * 20 : 90 - i * 3)]], '#2E2B1E', 3);
  const so = new Path2D(); so.moveTo(-50, -118); so.quadraticCurveTo(-130, -200, -230, -60); so.lineTo(-200, -50); so.closePath(); piece(so, dark, 0.4);
  piece(POLY([[-110, 100], [-150, 170], [-220, 120], [-210, 60]]), dark, 0.4); piece(POLY([[120, 100], [90, 180], [50, 110]]), dark, 0.4);
  // body
  const b = new Path2D(); b.moveTo(300, 0); b.bezierCurveTo(280, -90, 120, -132, -60, -122); b.bezierCurveTo(-180, -110, -260, -60, -290, -20); b.lineTo(-290, 20); b.bezierCurveTo(-240, 80, -120, 118, 40, 122); b.bezierCurveTo(180, 120, 280, 80, 300, 30); b.closePath();
  piece(b, col, 1);
  ctx.save(); ctx.clip(b); piece(RR(-320, 50, 640, 120, 0), belly, 0, false); for (let i = 0; i < 30; i++) piece(ELL(-250 + R2(i + 60) * 480, -100 + R2(i + 61) * 190, 10 + R2(i) * 16, 7 + R2(i + 1) * 8, R2(i)), 'rgba(40,36,24,0.45)', 0, false); for (let i = 0; i < 12; i++) curve(-260 + i * 40, -40, -250 + i * 40, 0, -260 + i * 40, 40, 'rgba(30,28,18,0.2)', 2); ctx.restore();
  // lower jaw (drops open)
  ctx.save(); ctx.translate(230, 40); ctx.rotate(gp * 0.55); piece(POLY([[0, 0], [90, -12], [86, 10], [0, 40]]), dark, 0.5); for (let i = 0; i < 6; i++) piece(POLY([[20 + i * 12, -2], [26 + i * 12, -2], [23 + i * 12, -14]]), '#EEE6CC', 0, false); ctx.restore();
  if (gp > 0) piece(ELL(272, 30, 30, 6 + gp * 26, 0.3), '#2A1412', 0, false);
  // gill cover: flares open to show red gills
  if (fl > 0) { piece(ELL(175, 10, 26 + fl * 20, 90), '#B23A3E', 0, false); for (let i = 0; i < 4; i++) curve(162 + i * 9, -70, 180 + i * 9 + fl * 10, 10, 162 + i * 9, 88, '#7E1E24', 4); }
  ctx.save(); ctx.translate(170, -80); ctx.rotate(-fl * 0.25); const gc = new Path2D(); gc.moveTo(0, 0); gc.bezierCurveTo(40, 40, 50, 120, 0, 175); gc.lineTo(60, 175); gc.bezierCurveTo(110, 110, 90, 30, 60, 0); gc.closePath(); piece(gc, col, 0.6); curve(0, 0, 50, 90, 0, 175, '#2A2618', 5); ctx.restore();
  ctx.save(); ctx.translate(140, 40); ctx.rotate(0.35 + Math.sin(t * 5) * 0.15); piece(ELL(-50, 0, 66, 26), dark, 0.4); ctx.restore();
  piece(CIR(240, -40, 21), '#E2C25A', 0.3, false); piece(CIR(243, -40, 12), '#141008', 0, false); piece(CIR(238, -45, 4), '#FFF', 0, false);
  const sl = o.slime || 0; if (sl > 0) { ctx.save(); ctx.globalAlpha *= sl; for (let i = 0; i < 9; i++) piece(ELL(175 + (R2(i + 80) - 0.5) * 60, -60 + i * 18, 26, 18), 'rgba(236,242,230,0.6)', 0, false); for (let i = 0; i < 6; i++) curve(170 + i * 8, 80, 160 + i * 10 + Math.sin(t * 2 + i) * 10, 150, 150 + i * 12, 200 + R2(i) * 60, 'rgba(240,245,236,0.75)', 4); for (let i = 0; i < 5; i++) piece(ELL(280 + (R2(i + 90) - 0.5) * 40, 20 + i * 10, 22, 14), 'rgba(236,242,230,0.55)', 0, false); ctx.restore(); }
  ctx.restore();
}

/** Pacific sleeper shark, side view facing LEFT, ~960 long at s=1, origin = middle. o = { t, bite 0..1 jaw open, chunk (meat in jaws), shade 0..1 } */
function sleeperShark(x, y, s, o = {}) {
  const t = o.t || 0, bt = o.bite || 0, col = '#5E554A', dark = '#3C352D', belly = '#7C7468';
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (o.rot) ctx.rotate(o.rot);
  // tail fin (lower lobe fairly big), swaying slowly
  ctx.save(); ctx.translate(345, -5); ctx.rotate(Math.sin(t * 1.6) * 0.08); const tl = new Path2D(); tl.moveTo(0, -36); tl.quadraticCurveTo(70, -90, 140, -150); tl.quadraticCurveTo(156, -150, 150, -130); tl.quadraticCurveTo(110, -50, 95, 0); tl.quadraticCurveTo(120, 50, 130, 85); tl.quadraticCurveTo(110, 96, 90, 80); tl.quadraticCurveTo(50, 50, 0, 36); tl.closePath(); piece(tl, dark, 0.6); stroke([[10, 0], [140, -140]], 'rgba(20,16,12,0.35)', 3); ctx.restore();
  // two small rounded dorsal fins of nearly the same size, set far back; small pectoral and pelvic; no anal fin
  const fin = (fx, fy, w, h, lean) => { const p = new Path2D(); p.moveTo(fx - w / 2, fy); p.quadraticCurveTo(fx - w / 2 + lean * 0.3, fy - h, fx + lean, fy - h * 0.95); p.quadraticCurveTo(fx + w * 0.35, fy - h * 0.5, fx + w / 2, fy + 4); p.closePath(); piece(p, dark, 0.4); };
  fin(30, -118, 100, 62, 20); fin(225, -82, 90, 58, 22);
  const b = new Path2D(); b.moveTo(-470, 12); b.bezierCurveTo(-470, -55, -400, -108, -260, -122); b.bezierCurveTo(-60, -145, 160, -118, 350, -36); b.lineTo(350, 36); b.bezierCurveTo(200, 80, 0, 128, -200, 112); b.bezierCurveTo(-360, 100, -450, 70, -470, 12); b.closePath();
  piece(b, col, 1);
  ctx.save(); ctx.clip(b); piece(RR(-500, 60, 900, 120, 0), belly, 0, false); for (let i = 0; i < 70; i++) piece(CIR(-420 + R2(i + 100) * 760, -110 + R2(i + 101) * 190, 3 + R2(i + 102) * 6), 'rgba(30,26,20,0.35)', 0, false); for (let i = 0; i < 18; i++) piece(ELL(-380 + R2(i + 140) * 700, -60 + R2(i + 141) * 120, 14, 8, R2(i)), 'rgba(200,190,170,0.18)', 0, false); ctx.restore();
  // pectoral and pelvic fins
  const pc = new Path2D(); pc.moveTo(-270, 70); pc.quadraticCurveTo(-240, 160, -170, 178); pc.quadraticCurveTo(-180, 120, -200, 78); pc.closePath(); piece(pc, dark, 0.5);
  piece(POLY([[150, 96], [190, 140], [230, 136], [215, 84]]), dark, 0.4);
  // five small gill slits
  for (let i = 0; i < 5; i++) curve(-320 + i * 15, -6, -314 + i * 15, 22, -320 + i * 15, 50, 'rgba(25,20,16,0.7)', 4);
  // mouth underneath the snout, opens to bite
  if (bt > 0) { const m = new Path2D(); m.moveTo(-445, 48); m.quadraticCurveTo(-400, 60 + bt * 70, -330, 64); m.quadraticCurveTo(-390, 50, -445, 48); m.closePath(); piece(m, '#2A1614', 0.2, false); for (let i = 0; i < 7; i++) { const px = -432 + i * 14; piece(POLY([[px - 4, 50], [px + 4, 50], [px, 62]]), '#EEE4CC', 0, false); piece(POLY([[px - 5, 52 + bt * 52], [px + 5, 52 + bt * 52], [px + 2, 40 + bt * 52]]), '#EEE4CC', 0, false); } }
  else curve(-440, 50, -390, 62, -335, 60, '#1E1814', 4);
  if (o.chunk) meatChunk(-400, 70 + bt * 40, 0.9, 0.3, 3);
  // small eye
  piece(ELL(-385, -42, 13, 9), '#14181C', 0, false); piece(CIR(-381, -45, 3.5), 'rgba(150,200,190,0.8)', 0, false);
  ctx.restore();
}

/** a torn chunk of whale: raw meat with a fat layer and a strip of grey skin */
function meatChunk(x, y, s, rot = 0, seed = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const pts = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = 60 + R2(i + seed * 13) * 26; pts.push([Math.cos(a) * r * 1.2, Math.sin(a) * r * 0.8]); }
  const p = POLY(pts); piece(p, '#A6403B', 0.6); ctx.save(); ctx.clip(p); piece(RR(-100, -80, 200, 34, 0), '#EAD7AE', 0, false); piece(RR(-100, -90, 200, 18, 0), '#5C6672', 0, false); for (let i = 0; i < 6; i++) curve(-80, -20 + i * 14, 0, -10 + i * 14 + 8, 80, -20 + i * 14, 'rgba(70,14,16,0.4)', 3); ctx.restore();
  ctx.restore();
}

/** deep-sea crab seen from the front, standing on (x, y). ~420 wide at s=1. o = { t, walk 0..1, col } */
function crabFront(x, y, s, o = {}) {
  const t = o.t || 0, wk = o.walk ?? 1, col = o.col || '#C96A3C', dark = '#7E3418';
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const sd of [-1, 1]) for (let i = 3; i >= 0; i--) {
    const lift = Math.max(0, Math.sin(t * 9 * wk + i * 1.7 + (sd > 0 ? 1.3 : 0))) * 22 * wk;
    const b0 = [sd * (70 + i * 10), -110 + i * 10], k = [sd * (170 + i * 34), -205 + i * 22 - lift], f = [sd * (215 + i * 42), -lift * 0.4];
    stroke([b0, k], dark, 24); stroke([b0, k], col, 17); stroke([k, f], dark, 18); stroke([k, f], col, 12); piece(CIR(k[0], k[1], 9), dark, 0, false);
  }
  for (const sd of [-1, 1]) { const e = [sd * 120, -60], c = [sd * 60, -40]; stroke([[sd * 70, -100], e], dark, 30); stroke([[sd * 70, -100], e], col, 23); stroke([e, c], dark, 28); stroke([e, c], col, 21); piece(ELL(sd * 45, -40, 40, 30, sd * 0.3), col, 0.5); piece(POLY([[sd * 10, -55], [sd * -10, -30], [sd * 20, -30]]), dark, 0, false); }
  const cp = new Path2D(); cp.moveTo(-130, -110); cp.bezierCurveTo(-140, -200, -60, -230, 0, -230); cp.bezierCurveTo(60, -230, 140, -200, 130, -110); cp.quadraticCurveTo(0, -80, -130, -110); cp.closePath(); piece(cp, col, 0.8);
  ctx.save(); ctx.clip(cp); for (let i = 0; i < 22; i++) piece(CIR(-120 + R2(i + 200) * 240, -225 + R2(i + 201) * 120, 4 + R2(i) * 5), i % 3 ? 'rgba(240,180,130,0.5)' : 'rgba(90,30,10,0.4)', 0, false); piece(ELL(0, -95, 140, 22), 'rgba(90,30,10,0.35)', 0, false); ctx.restore();
  for (const sd of [-1, 1]) { stroke([[sd * 22, -200], [sd * 34, -236]], dark, 9); piece(CIR(sd * 35, -240, 9), '#141010', 0, false); piece(CIR(sd * 33, -243, 2.5), '#fff', 0, false); }
  ctx.restore();
}

/** amphipod, side view facing RIGHT, ~260 long at s=1, origin = middle of the back arch. o = { t, swim 0..1, flip, rot } */
function amphipod(x, y, s, o = {}) {
  const t = o.t || 0, col = o.col || '#EAD4B8', dk = '#B08A66', sw = o.swim ?? 0.5;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s); if (o.rot) ctx.rotate(o.rot);
  const R = 120, C0 = [0, 95], A = (u) => { const th = lerp(D(-150), D(-38), u); return [C0[0] + Math.cos(th) * R, C0[1] + Math.sin(th) * R, th]; };
  // urosome curls down and forward under the tail, with forked uropods
  const U = [[-104, 40], [-110, 62], [-104, 82], [-90, 96], [-72, 104]];
  const ue = U[4]; for (const a of [-0.3, 0.15, 0.6]) stroke([ue, [ue[0] + Math.cos(a) * 30, ue[1] + Math.sin(a) * 30]], dk, 5);
  for (let k = 4; k >= 0; k--) { const [px, py] = U[k]; piece(ELL(px, py, 22 - k * 2.5, 15 - k, D(70 - k * 25)), k % 2 ? col : '#E2CAAA', 0.3); }
  // walking legs (pereopods) hang down under the body: back ones angle backward, front ones forward; the two front pairs
  // (gnathopods) are short with a grasping hand; pleopods paddle under the tail
  for (let i = 0; i < 7; i++) {
    const u = 0.36 + i * 0.085, [px, py, th] = A(u), inX = -Math.cos(th), inY = -Math.sin(th), w = Math.sin(t * 6 + i * 0.9) * 0.12 * sw, gn = i >= 5;
    const b0 = [px + inX * 28, py + inY * 28], a1 = lerp(D(118), D(62), i / 6) + w, l1 = gn ? 40 : (i < 3 ? 50 : 60), k1 = [b0[0] + Math.cos(a1) * l1, b0[1] + Math.sin(a1) * l1];
    const a2 = a1 + (i < 4 ? 0.45 : -0.45), l2 = gn ? 26 : 54, k2 = [k1[0] + Math.cos(a2) * l2, k1[1] + Math.sin(a2) * l2];
    stroke([b0, k1], dk, 8); stroke([k1, k2], dk, 6); if (!gn) stroke([k2, [k2[0] + Math.cos(a2 + (i < 4 ? 0.5 : -0.5)) * 14, k2[1] + Math.sin(a2 + (i < 4 ? 0.5 : -0.5)) * 14]], dk, 4);
    else { piece(ELL(k2[0], k2[1], 15, 9, a2), col, 0.2); stroke([[k2[0] + Math.cos(a2) * 12, k2[1] + Math.sin(a2) * 12], [k2[0] + Math.cos(a2 - 1.6) * 14, k2[1] + Math.sin(a2 - 1.6) * 14]], dk, 3); }
  }
  for (let i = 0; i < 3; i++) { const [px, py, th] = A(0.08 + i * 0.08), inX = -Math.cos(th), inY = -Math.sin(th), a = D(105) + Math.sin(t * 16 * sw + i) * 0.35; for (let f = -1; f <= 1; f += 2) stroke([[px + inX * 26, py + inY * 26], [px + inX * 26 + Math.cos(a + f * 0.18) * 30, py + inY * 26 + Math.sin(a + f * 0.18) * 30]], 'rgba(200,160,120,0.9)', 3); }
  // body segments, tail to head
  const NS = 11; for (let i = 0; i < NS; i++) { const u = (i + 0.5) / NS, [px, py, th] = A(u), th2 = th + Math.PI / 2, thick = 50 - Math.abs(u - 0.55) * 26; ctx.save(); ctx.translate(px, py); ctx.rotate(th2); piece(RR(-14, -thick * 0.55, 30, thick * 1.05, 10), i % 2 ? col : '#E2CAAA', 0.35); stroke([[-12, -thick * 0.5], [-12, thick * 0.4]], 'rgba(140,100,70,0.45)', 2); ctx.restore(); }
  // coxal plates hang below the front body segments
  for (let i = 0; i < 4; i++) { const u = 0.58 + i * 0.1, [px, py, th] = A(u), inX = -Math.cos(th), inY = -Math.sin(th); piece(ELL(px + inX * 34, py + inY * 34, 17, 26, th + Math.PI / 2), '#E6CEAE', 0.3); }
  // head with kidney eye and two pairs of antennae
  const [hx, hy, ht] = A(1.0), ha = ht + Math.PI / 2 - 0.55; ctx.save(); ctx.translate(hx, hy); ctx.rotate(ha);
  for (const [ang, len, segs] of [[-0.55, 110, 8], [-0.2, 150, 11]]) { const pts = []; for (let k = 0; k <= segs; k++) { const u = k / segs, a = ang - u * 0.4 + Math.sin(t * 3 + ang * 7) * 0.08 * u; pts.push([18 + Math.cos(a) * len * u, -6 + Math.sin(a) * len * u]); } stroke(pts, dk, 4); for (const p of pts.slice(1)) piece(CIR(p[0], p[1], 2.5), dk, 0, false); }
  piece(ELL(6, 4, 32, 26), col, 0.4); piece(ELL(2, -2, 10, 14, 0.4), '#3A1A12', 0, false);
  ctx.restore(); ctx.restore();
}
/** cheap tiny amphipod for swarms (~26 px at s = 1) */
function amphiTiny(x, y, s, a, t, i) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
  ctx.strokeStyle = '#E2CCAE'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 9, 12, D(-160), D(-25)); ctx.stroke();
  ctx.strokeStyle = 'rgba(120,86,60,0.9)'; ctx.lineWidth = 1.6; for (let k = 0; k < 4; k++) { const th = D(-140 + k * 30), px = Math.cos(th) * 8, py = 9 + Math.sin(th) * 8, w = Math.sin(t * 14 + i + k) * 2.5; ctx.beginPath(); ctx.moveTo(px, py + 3); ctx.lineTo(px + w, py + 10); ctx.stroke(); }
  ctx.fillStyle = '#2A1A14'; ctx.beginPath(); ctx.arc(9, 3, 1.8, 0, TAU); ctx.fill(); ctx.restore();
}
/** random points over the side of the carcass (local carcass coords, origin like whaleCarcass) */
const CAR_TOP = [[-850, -150], [-700, -268], [-400, -326], [0, -318], [300, -270], [560, -150], [860, 10]], CAR_BOT = [[-850, -150], [-800, -40], [-600, 30], [-200, 62], [200, 66], [500, 52], [860, 38]];
const pwl = (L, x) => { for (let i = 1; i < L.length; i++) if (x <= L[i][0]) return lerp(L[i - 1][1], L[i][1], (x - L[i - 1][0]) / (L[i][0] - L[i - 1][0])); return L[L.length - 1][1]; };
const SWARM = Array.from({ length: 1400 }, (_, i) => { const x = -780 + R2(i + 500) * 1560, top = pwl(CAR_TOP, x), bot = pwl(CAR_BOT, x); return [x, lerp(top + 10, bot - 6, R2(i + 900)), R2(i + 1300) * TAU]; });
/** a crawling carpet of n amphipods on a carcass placed at (cx, cy, cs) */
function swarmOn(cx, cy, cs, n, t, sz = 1) {
  for (let i = 0; i < Math.min(n, SWARM.length); i++) { const [lx, ly, a] = SWARM[i], dx = Math.cos(a + t * 0.3) * 10, dy = Math.sin(a * 1.3 + t * 0.4) * 6; amphiTiny(cx + (lx + dx) * cs, cy + (ly + dy) * cs, sz * (0.8 + R2(i) * 0.5), a + Math.sin(t + i) * 0.3, t, i); }
}

/** smell spreading through the water from (x, y): soft drifting clouds plus wavy scent lines, k 0..1 */
function scentPlume(x, y, k, t, spread = 1) {
  if (k <= 0) return; ctx.save(); const a0 = ctx.globalAlpha;
  for (let j = 0; j < 7; j++) { const ang = -Math.PI / 2 + (j - 3) * 0.38; for (let i = 0; i < 24; i++) { const u = i / 23; if (u > k) break; const d = u * 820 * spread, wob = Math.sin(u * 5 + t * 0.7 + j) * 60 * u, px = x + (j - 3) * 130 + Math.cos(ang) * d * 1.4 + wob + u * u * 260, py = y + Math.sin(ang) * d * 0.62; ctx.globalAlpha = a0 * 0.055 * (1 - u * 0.6) * Math.min(1, (k - u) * 5); ctx.fillStyle = '#D6E6A4'; ctx.beginPath(); ctx.arc(px, py, 50 + u * 150, 0, TAU); ctx.fill(); } }
  for (let j = 0; j < 9; j++) { const ph = (t * 0.25 + j / 9) % 1, life = Math.sin(ph * Math.PI); if (ph > k + 0.1) continue; const bx = x + (j - 4) * 170 + Math.sin(j * 3) * 40, by = y - 60 - ph * 380 * spread; ctx.globalAlpha = a0 * 0.55 * life * Math.min(1, k * 2); const pts = []; for (let q = 0; q <= 16; q++) { const v = q / 16; pts.push([bx + Math.sin(v * 9 + t * 2 + j) * 14, by - v * 150]); } stroke(pts, '#D9E8A8', 5); }
  ctx.restore();
}
/** darkness closing in from the edges */
function darkVeil(cx, cy, r0, r1, a) { const g = ctx.createRadialGradient(cx, cy, r0, cx, cy, r1); g.addColorStop(0, 'rgba(2,5,10,0)'); g.addColorStop(1, `rgba(2,5,10,${a})`); ctx.fillStyle = g; ctx.fillRect(-1200, -1200, W + 2400, H + 2400); }

/** a round magnifier lens cut into the whale: skin, blubber and muscle, with hagfish curled in tunnels */
function fleshLens(x, y, r, t, n = 3) {
  piece(CIR(x, y, r + 16), '#FBF6E8', 1.2); const c = CIR(x, y, r); ctx.save(); ctx.clip(c);
  ctx.fillStyle = '#8C2E2C'; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  for (let i = 0; i < 16; i++) { const yy = y - r * 0.35 + i * r * 0.1, pts = []; for (let q = 0; q <= 20; q++) pts.push([x - r + q * r / 10, yy + Math.sin(q * 0.7 + i) * 6]); stroke(pts, 'rgba(60,10,12,0.35)', 3); }
  piece(RR(x - r, y - r, 2 * r, r * 0.62, 0), '#E9D5AA', 0, false); for (let i = 0; i < 30; i++) { const fx = x - r + R2(i + 300) * 2 * r, fy = y - r * 0.8 + R2(i + 301) * r * 0.38; ctx.strokeStyle = 'rgba(180,150,100,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(fx, fy, 10 + R2(i) * 8, 0, TAU); ctx.stroke(); }
  piece(RR(x - r, y - r, 2 * r, r * 0.24, 0), '#5C6672', 0, false); stroke([[x - r, y - r * 0.76], [x + r, y - r * 0.76]], 'rgba(30,34,40,0.6)', 4);
  const HP = [[-0.55, 0.1, 0.4], [0.35, 0.45, -0.3], [0.0, -0.2, 0.9]];
  for (let k = 0; k < n; k++) { const [ox, oy, a] = HP[k], P = []; for (let i = 0; i < 30; i++) { const u = i / 29, d = u * r * 1.0; P.push([x + ox * r + Math.cos(a) * (d - r * 0.3) + Math.sin(u * 6 - t * 3 + k) * 22 * u * -Math.sin(a), y + oy * r + Math.sin(a) * (d - r * 0.3) + Math.sin(u * 6 - t * 3 + k) * 22 * u * Math.cos(a)]); } stroke(P, '#3A0E10', 46); hagfish(P, { w: 17, t: t + k }); }
  ctx.restore(); ctx.strokeStyle = 'rgba(58,42,30,0.6)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
}
/** day clock: a 24 hour dial with a sweeping hand */
function dayClock(x, y, r, k) {
  piece(CIR(x, y, r), '#FBF6E8', 1); ctx.save(); ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r * 0.86, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.closePath(); ctx.fillStyle = 'rgba(200,50,43,0.35)'; ctx.fill(); ctx.restore();
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; stroke([[x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78], [x + Math.cos(a) * r * (i % 6 ? 0.86 : 0.7), y + Math.sin(a) * r * (i % 6 ? 0.86 : 0.7)]], '#3A2A1E', i % 6 ? 3 : 6); }
  const a = -Math.PI / 2 + TAU * k; stroke([[x, y], [x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72]], '#C8322B', 9); pin(x, y, 10);
}
// ═══════════════ PIGS ON THE SEAFLOOR SHARED KIT (16:9, all 5 chapters) ═══════════════
// Copy, never edit per chapter. Also available: base.js, wfkit.js (deepSea, chapterCard, mixHex), scav.js (sleeperShark, crabFront, amphipod, scentPlume, darkVeil, pwl, swarmOn, dayClock, meatChunk).
// NOTE base.js already has a cartoon `pig()`; do not use it for the carcass, use pigCarcass().

/** Dead pig lying on its side on the seafloor, side view, head to the LEFT. Origin = middle of the belly at the floor line.
 *  About 640 px long at s = 1 (snout x -320, tail x +320), 300 px tall. Paper style: pink skin with dark hair flecks, curled tail, ear, closed eye.
 *  o = { t, flesh: 1..0 (1 = whole, intact skin; 0 = bare skeleton), skin: 1..0 (skin cover; at 0 raw tissue/bones show), holes: n eaten patches, dim: 0..1 grey-blue cast (deep light) } */
function pigCarcass(x, y, s, o = {}) {
  const fl = o.flesh ?? 1, sk = o.skin ?? fl, dim = o.dim || 0, bone = '#DCD3BC';
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // skeleton
  for (let i = 0; i < 22; i++) { const u = i / 21, vx = lerp(-130, 300, u), vy = -150 + Math.sin(u * 2.4) * -10 + u * 40, r = lerp(13, 4, u); piece(RR(vx - r, vy - r * 0.7, r * 1.7, r * 1.4, r * 0.4), bone, 0.3); }
  for (let i = 0; i < 11; i++) { const rx = -110 + i * 21, ry = -150 + i * 1.5, bl = 118 - Math.abs(i - 4) * 5; const p = new Path2D(); p.moveTo(rx, ry); p.quadraticCurveTo(rx + 20, ry + bl * 0.55, rx + 6, ry + bl); p.lineTo(rx - 1, ry + bl - 3); p.quadraticCurveTo(rx + 10, ry + bl * 0.5, rx - 7, ry + 2); p.closePath(); piece(p, bone, 0.3); }
  const sku = new Path2D(); sku.moveTo(-135, -190); sku.lineTo(-215, -178); sku.lineTo(-318, -118); sku.lineTo(-308, -92); sku.lineTo(-215, -100); sku.lineTo(-135, -96); sku.closePath(); piece(sku, bone, 0.6);
  piece(ELL(-190, -150, 16, 18), 'rgba(35,30,22,0.8)', 0, false);
  for (let i = 0; i < 6; i++) stroke([[-300 + i * 16, -96], [-298 + i * 16, -84]], '#F7F2E2', 4);
  for (const lx of [-90, 210]) { stroke([[lx, -60], [lx - 12, 20]], bone, 13); stroke([[lx - 12, 20], [lx - 40, 30]], bone, 9); }
  if (fl > 0) {
    const skinCol = mixHex('#E9A6A8', '#9A7F86', dim), dark = mixHex('#B9777C', '#6C5A62', dim);
    // legs under the body
    for (const lx of [-100, -30, 170, 235]) { const p = new Path2D(); p.moveTo(lx - 22, -50); p.lineTo(lx - 16, 36); p.lineTo(lx - 30, 58); p.lineTo(lx + 8, 58); p.lineTo(lx + 16, -40); p.closePath(); piece(p, mixHex('#D9959A', '#85707A', dim), 0.5); piece(RR(lx - 30, 52, 40, 12, 4), '#3A2A2A', 0, false); }
    // barrel body, head and snout
    const b = new Path2D();
    b.moveTo(-318, -112); b.bezierCurveTo(-322, -150, -270, -186, -200, -196); b.bezierCurveTo(-150, -230, -60, -240, 60, -236); b.bezierCurveTo(200, -232, 300, -200, 322, -130);
    b.bezierCurveTo(330, -70, 290, -22, 200, -8); b.bezierCurveTo(100, 0, -60, 2, -150, -8); b.bezierCurveTo(-210, -14, -250, -50, -290, -70); b.bezierCurveTo(-312, -80, -320, -96, -318, -112); b.closePath();
    if (sk > 0) {
      ctx.save(); ctx.globalAlpha = Math.min(1, sk * 1.4);
      piece(b, skinCol, 0.9);
      ctx.save(); ctx.clip(b);
      piece(RR(-340, -60, 700, 70, 0), dark, 0, false);               // darker belly shade
      for (let i = 0; i < 120; i++) { const px = -300 + R2(i + 90) * 620, py = -230 + R2(i + 91) * 220; stroke([[px, py], [px + 4, py + 7]], 'rgba(70,40,40,0.35)', 2); }
      for (let i = 0; i < 6; i++) stroke([[-60 + i * 70, -232], [-70 + i * 70, -30]], 'rgba(120,70,75,0.18)', 8);
      ctx.restore();
      // ear, snout disc with nostrils, closed eye, curled tail
      piece(POLY([[-215, -196], [-170, -250], [-120, -196]]), mixHex('#D9959A', '#85707A', dim), 0.5);
      piece(ELL(-312, -108, 22, 32), mixHex('#F0B5B6', '#A38A92', dim), 0.5); piece(ELL(-318, -112, 5, 8), '#6A3A3E', 0, false); piece(ELL(-309, -98, 5, 8), '#6A3A3E', 0, false);
      stroke([[-250, -150], [-232, -146], [-214, -150]], '#3A2226', 4);
      curve(322, -150, 380, -170, 360, -120, dark, 10); curve(360, -120, 345, -90, 372, -96, dark, 8);
      ctx.restore();
    }
    // raw tissue where skin is gone: rosy-brown flesh with bone ridges
    if (sk < 1) {
      ctx.save(); ctx.clip(b); ctx.globalAlpha = Math.min(1, (1 - sk) * 1.5) * Math.min(1, fl * 2);
      piece(b, mixHex('#8E4A48', '#5F4A4E', dim), 0, false);
      for (let i = 0; i < 11; i++) { const rx = -110 + i * 21; stroke([[rx, -150], [rx + 14, -60]], 'rgba(220,205,180,0.55)', 6); }
      ctx.restore();
    }
    // eaten holes with raw rims, bones showing inside
    const n = o.holes || 0;
    ctx.save(); ctx.clip(b);
    for (let i = 0; i < n; i++) { const hx = -120 + R2(i + 5) * 380, hy = -200 + R2(i + 6) * 120, r = 26 + R2(i + 7) * 28 + (1 - fl) * 30; piece(ELL(hx, hy, r * 1.25, r * 0.8), '#8E3F3C', 0.3, false); piece(ELL(hx, hy, r, r * 0.6), '#1A0E10', 0, false); piece(ELL(hx - 3, hy - 6, r * 1.1, r * 0.64), 'rgba(220,130,120,0.35)', 0, false); stroke([[hx - r * 0.7, hy + 2], [hx + r * 0.7, hy - 2]], 'rgba(220,210,185,0.8)', 5); }
    ctx.restore();
  }
  ctx.restore();
}

/** Squat lobster (Munida-like), seen from above, head toward +x at rot 0. About 150 px long at s = 1 including claws.
 *  Brick-orange body with a small tucked tail, two long slim claws held forward, long thin antennae, small walking legs. o = { t, rot, walk 0..1, ph } */
function squatLobster(x, y, s, o = {}) {
  const t = o.t || 0, wk = o.walk ?? 0.6, ph = o.ph || 0, col = o.col || '#D9663A', dk = '#8F3A20';
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); ctx.scale(s, s);
  for (let i = 0; i < 3; i++) for (const sd of [-1, 1]) { const bx = 10 - i * 18, sw = Math.sin(t * 7 * wk + i * 1.1 + (sd > 0 ? 1.6 : 0) + ph) * 6 * wk; stroke([[bx, sd * 14], [bx + 3 + sw, sd * 32], [bx - 10 + sw, sd * 44]], dk, 4); }
  for (const sd of [-1, 1]) { curve(52, sd * 8, 90, sd * 30, 140, sd * 40 + Math.sin(t * 2 + ph) * 5, '#C98060', 2.5); }
  // tail tucked under
  piece(ELL(-48, 0, 26, 12), dk, 0.4); for (const a of [-0.4, 0, 0.4]) { ctx.save(); ctx.translate(-70, 0); ctx.rotate(Math.PI + a); piece(ELL(10, 0, 12, 6), col, 0.2, false); ctx.restore(); }
  // claws: long slim arms with a pincer
  for (const sd of [-1, 1]) { const op = 0.15 + 0.12 * Math.sin(t * 2.2 + ph + sd); stroke([[44, sd * 14], [92, sd * 26], [124, sd * 18]], col, 9); stroke([[44, sd * 14], [92, sd * 26], [124, sd * 18]], 'rgba(255,200,150,0.3)', 3);
    ctx.save(); ctx.translate(124, sd * 18); ctx.rotate(-sd * 0.1); piece(ELL(14, 0, 18, 6), col, 0.3); ctx.rotate(sd * op); piece(ELL(16, -sd * 5, 14, 3), dk, 0.2, false); ctx.restore(); }
  // carapace, rostrum and eyes
  piece(ELL(0, 0, 46, 26), col, 0.7); piece(ELL(4, -4, 30, 12), 'rgba(255,190,140,0.35)', 0, false); stroke([[-30, 0], [30, 0]], 'rgba(120,50,30,0.4)', 2);
  piece(POLY([[40, -3], [66, 0], [40, 3]]), dk, 0.2, false);
  for (const sd of [-1, 1]) piece(CIR(48, sd * 9, 4), '#1B1416', 0, false);
  ctx.restore();
}

/** Remotely operated submersible (ROV): yellow-orange box frame with two lights and a short arm. About 380 px wide at s = 1. o = { t, light 0..1 (cone of light), arm 0..1 } */
function rov(x, y, s, o = {}) {
  const t = o.t || 0, li = o.light ?? 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (li > 0) { ctx.save(); ctx.globalAlpha = 0.28 * li; const g = ctx.createLinearGradient(0, 0, 0, 520); g.addColorStop(0, '#E8F4FF'); g.addColorStop(1, 'rgba(232,244,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-120, 30); ctx.lineTo(-300, 520); ctx.lineTo(60, 520); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(120, 30); ctx.lineTo(-60, 520); ctx.lineTo(300, 520); ctx.closePath(); ctx.fill(); ctx.restore(); }
  piece(RR(-190, -70, 380, 120, 18), '#E8A02C', 0.9); piece(RR(-170, -52, 340, 40, 10), '#C7821C', 0.2, false);
  piece(RR(-150, -110, 300, 50, 12), '#F4F1E6', 0.7);                // white float block on top
  for (const lx of [-120, 120]) { piece(CIR(lx, 40, 22), '#F6EFC4', 0.5); piece(CIR(lx, 40, 11), '#FFFFFF', 0, false); }
  piece(RR(-60, 10, 120, 34, 8), '#1E2A36', 0.4);                    // camera dome
  piece(CIR(0, 28, 12), '#5C86A8', 0, false);
  for (const sd of [-1, 1]) piece(RR(sd * 205 - 18, -30, 36, 70, 8), '#2F3236', 0.5);  // thrusters
  const a = (o.arm ?? 0.5); stroke([[160, 40], [215 + 20 * a, 90 + 20 * a], [245 + 30 * a, 70 + 60 * a]], '#B8BCC2', 14); piece(CIR(160, 40, 12), '#6E7278', 0.4); stroke([[245 + 30 * a, 70 + 60 * a], [262 + 30 * a, 96 + 60 * a]], '#6E7278', 8);
  stroke([[0, -110], [Math.sin(t) * 6, -600]], 'rgba(220,210,170,0.7)', 8);   // tether up
  ctx.restore();
}

/** Seafloor camera on a stand (the cabled observatory camera): grey frame, dark lens with a glint, a red recording light, a cable to the right. About 300 px tall at s = 1. o = { t, rot (lens turns toward -x when negative) } */
function venusCamera(x, y, s, o = {}) {
  const t = o.t || 0, aim = o.aim ?? 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  curve(60, 0, 300, -30, 700, 10, '#2C2F34', 14);                       // cable
  piece(ELL(0, 4, 120, 24), '#3A3C40', 0.8);                           // base plate sinking in mud
  for (const sd of [-1, 1]) stroke([[sd * 70, 0], [sd * 20, -190]], '#8E949B', 12);
  piece(RR(-24, -216, 48, 34, 8), '#6E7278', 0.5);
  ctx.save(); ctx.translate(0, -250); ctx.rotate(aim);
  piece(RR(-92, -54, 184, 108, 22), '#D8DCE0', 0.8); piece(RR(-80, -42, 160, 30, 12), 'rgba(255,255,255,0.45)', 0, false);
  piece(CIR(-92, 0, 46), '#1B2430', 0.6); piece(CIR(-92, 0, 30), '#0C1218', 0, false); piece(CIR(-102, -10, 8), 'rgba(190,220,255,0.8)', 0, false);
  piece(CIR(50, -20, 9), (Math.sin(t * 4) > 0) ? '#E8443A' : '#7A2A28', 0, false);
  piece(CIR(60, 22, 14), '#F6EFC4', 0.3);
  ctx.restore();
  ctx.restore();
}

/** Vertical oxygen gauge panel: a rounded card with a tube that fills with blue (full = lots of oxygen). k = 0..1 level. Title is drawn above when given (a short word from the narration, e.g. OXYGEN). About 150 x 420 at s = 1. */
function o2Gauge(x, y, s, k, title = 'OXYGEN', o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  piece(RR(-90, -250, 180, 500, 26), '#F4EFE2', 0.9);
  piece(RR(-24, -170, 48, 360, 24), '#2A3340', 0.4, false);
  const h = 352 * clamp(k, 0, 1), col = k < 0.25 ? '#C8322B' : k < 0.6 ? '#E9A13A' : '#4FA3D9';
  if (h > 2) { ctx.save(); ctx.clip(RR(-20, -166, 40, 352, 20)); ctx.fillStyle = col; ctx.fillRect(-24, 186 - h, 48, h + 4); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-14, 186 - h, 8, h); ctx.restore(); }
  for (let i = 0; i <= 4; i++) stroke([[30, -166 + i * 88], [54, -166 + i * 88]], '#3A2A1E', 4);
  ctx.font = '700 40px Inter, sans-serif'; ctx.fillStyle = '#3A2A1E'; ctx.textAlign = 'center'; ctx.fillText(title, 0, -196);
  ctx.restore();
}

/** Small round bubbles rising (for water scenes): n bubbles around (cx, cy), spread px wide. */
function risingBubbles(cx, cy, n, t, spread = 80, rise = 260) {
  for (let i = 0; i < n; i++) { const ph = (t * 0.25 + R2(i + 120)) % 1; const bx = cx + (R2(i + 121) - 0.5) * spread + Math.sin(t * 2 + i) * 6, by = cy - ph * rise; ctx.strokeStyle = `rgba(200,230,255,${0.6 * (1 - ph)})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(bx, by, 4 + R2(i + 122) * 7, 0, TAU); ctx.stroke(); }
}
// ═══ chapter 2 own drawings ═══
function skyAndSurface(sy, t) {
  const g = ctx.createLinearGradient(0, sy - 500, 0, sy); g.addColorStop(0, '#9FB8C8'); g.addColorStop(1, '#D8E2E4'); ctx.fillStyle = g; ctx.fillRect(-800, -800, W + 1600, sy + 800);
  const w = ctx.createLinearGradient(0, sy, 0, H); w.addColorStop(0, 'rgba(70,140,170,0.75)'); w.addColorStop(0.5, 'rgba(20,60,90,0.4)'); w.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = w; ctx.fillRect(-800, sy, W + 1600, H);
  for (let i = 0; i < 26; i++) { const wx = ((i * 97 + t * 14) % 2200) - 150; stroke([[wx, sy + 3 + (i % 3) * 5], [wx + 36, sy + (i % 3) * 5 - 2], [wx + 72, sy + 3 + (i % 3) * 5]], 'rgba(235,245,250,0.7)', 4); }
}
/** research ship, side view, bow to the RIGHT. waterline at y. 520 px long at s = 1 */
function ship(x, y, s, t) {
  const bob = Math.sin(t * 1.1) * 4 * s; ctx.save(); ctx.translate(x, y + bob); ctx.scale(s, s); ctx.rotate(Math.sin(t * 0.9) * 0.012);
  piece(POLY([[-260, -52], [285, -52], [330, -70], [235, 26], [-225, 26]]), '#7A2E2A', 0.9); piece(RR(-250, -52, 520, 14, 3), '#F0E8D4', 0.2, false);
  piece(RR(-70, -128, 190, 78, 5), '#F2EEE2', 0.8); for (let i = 0; i < 5; i++) piece(RR(-56 + i * 36, -112, 24, 22, 3), '#2F4A5E', 0, false);
  piece(RR(-24, -184, 96, 58, 5), '#F2EEE2', 0.8); for (let i = 0; i < 3; i++) piece(RR(-14 + i * 30, -172, 22, 24, 3), '#2F4A5E', 0, false);
  piece(RR(-110, -108, 32, 56, 4), '#C8322B', 0.6); stroke([[40, -184], [40, -230]], '#444', 5); piece(CIR(40, -232, 9), '#E8622A', 0.3, false);
  // A-frame crane at the stern (left) with a cable
  stroke([[-250, -52], [-218, -196], [-186, -52]], '#E8B33A', 10); stroke([[-218, -196], [-218, -190]], '#E8B33A', 14);
  ctx.restore();
}
/** downward-moving particle look: marine snow rushing UP as the camera sinks (speed px/s) */
function sinkSnow(t, speed, n = 70) { for (let i = 0; i < n; i++) { const y = ((R2(i + 80) * 1300 - t * speed * (0.6 + R2(i + 81))) % 1300 + 1300) % 1300 - 110; ctx.fillStyle = `rgba(215,230,242,${0.2 + 0.4 * R2(i + 82)})`; ctx.beginPath(); ctx.arc(R2(i + 83) * 1950, y, 2 + R2(i + 84) * 5, 0, TAU); ctx.fill(); } }
/** big soft flakes of marine snow in the foreground (the slow dead stuff), falling down */
function bigSnow(t, n = 40, sz = 1) { for (let i = 0; i < n; i++) { const ph = (t * (0.05 + 0.04 * R2(i + 90)) + R2(i + 91)) % 1, x = R2(i + 92) * 1950 + Math.sin(t * 0.5 + i) * 18, y = -40 + ph * 1160, r = (4 + R2(i + 93) * 9) * sz; ctx.fillStyle = `rgba(235,240,245,${0.35 + 0.4 * R2(i + 94)})`; ctx.beginPath(); ctx.ellipse(x, y, r * 1.3, r, R2(i) * 3, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(190,200,210,0.5)'; ctx.beginPath(); ctx.ellipse(x + r * 0.5, y + r * 0.3, r * 0.6, r * 0.4, 0, 0, TAU); ctx.fill(); } }

/** murky green-grey water tint (low oxygen): a flat tint plus drifting fog blobs. a = 0..1 strength */
function murk(t, a = 0.4) {
  if (a <= 0) return; ctx.save(); ctx.fillStyle = `rgba(70,98,66,${a})`; ctx.fillRect(-800, -800, W + 1600, H + 1600);
  for (let i = 0; i < 9; i++) { const x = ((R2(i + 300) * 2400 + t * (12 + i * 2)) % 2400) - 240, y = 260 + R2(i + 301) * 640; const g = ctx.createRadialGradient(x, y, 10, x, y, 280); g.addColorStop(0, `rgba(130,150,92,${a * 0.55})`); g.addColorStop(1, 'rgba(130,150,92,0)'); ctx.fillStyle = g; ctx.fillRect(x - 290, y - 290, 580, 580); }
  ctx.restore();
}
/** clear blue water wash (oxygen back / fresh supply) */
function clearWash(t, a = 0.3) {
  if (a <= 0) return; ctx.save(); ctx.fillStyle = `rgba(60,150,215,${a * 0.5})`; ctx.fillRect(-800, -800, W + 1600, H + 1600);
  for (let i = 0; i < 7; i++) { const y = 200 + i * 110, pts = []; for (let q = 0; q <= 30; q++) pts.push([q * 70 - 100, y + Math.sin(q * 0.5 + t * 1.5 + i) * 14]); ctx.globalAlpha = a * 0.6; stroke(pts, 'rgba(190,230,255,0.5)', 6); }
  ctx.restore();
}
/** sea-floor sensor post: yellow instrument body on legs with three probes, a status light and a cable to the right. about 360 tall at s = 1 */
function sensorPost(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  curve(40, 0, 220, -24, 560, 8, '#2C2F34', 10);
  piece(ELL(0, 4, 100, 18), '#3A3C40', 0.8);
  for (const sd of [-1, 1]) stroke([[sd * 56, 0], [sd * 20, -210]], '#8E949B', 11);
  piece(RR(-52, -340, 104, 150, 18), '#E8B33A', 0.8); piece(RR(-42, -328, 84, 30, 10), 'rgba(255,240,200,0.45)', 0, false);
  piece(RR(-66, -222, 132, 24, 8), '#6E7278', 0.5);
  for (const [px, h] of [[-34, 86], [0, 112], [34, 70]]) { stroke([[px, -200], [px, -200 + h]], '#B8BCC2', 9); piece(CIR(px, -200 + h, 10), '#4FA3D9', 0.3, false); }
  piece(RR(-32, -290, 64, 30, 6), '#1E2A36', 0.3, false); for (let i = 0; i < 4; i++) stroke([[-24 + i * 14, -270], [-20 + i * 14, -270 - 6 - 8 * Math.abs(Math.sin(t * 2 + i))]], '#7CE06A', 4);
  piece(CIR(0, -312, 8), Math.sin(t * 5) > 0 ? '#7CE06A' : '#2E5A2A', 0, false);
  ctx.restore();
}
/** one small instrument readout card. kind: oxygen | temperature | pressure | salinity. k 0..1 pop-in scale. About 340 x 250 at s = 1 */
function readout(x, y, s, kind, title, k, t, ph = 0, o = {}) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k);
  piece(RR(-170, -125, 340, 250, 22), '#F4EFE2', 0.9);
  ctx.font = `700 40px ${SERIF}`; ctx.fillStyle = '#3A2A1E'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(title, 0, -84);
  const wob = Math.sin(t * 1.7 + ph);
  if (kind === 'pressure') {
    piece(CIR(0, 20, 80), '#FBF8EF', 0.6); for (let i = 0; i <= 10; i++) { const a = Math.PI * (1.15 + i * 0.07 * 1.0 * 1.3) ; stroke([[Math.cos(a) * 62, 20 + Math.sin(a) * 62], [Math.cos(a) * 74, 20 + Math.sin(a) * 74]], '#3A2A1E', 3); }
    const a = Math.PI * 1.3 + (0.55 + 0.25 * wob) * Math.PI * 0.7; stroke([[0, 20], [Math.cos(a) * 60, 20 + Math.sin(a) * 60]], '#C8322B', 7); piece(CIR(0, 20, 9), '#3A2A1E', 0, false);
  } else if (kind === 'temperature') {
    piece(RR(-14, -50, 28, 130, 14), '#FBF8EF', 0.5); piece(CIR(0, 86, 28), '#E8443A', 0.5); const h = 40 + 26 * (0.5 + 0.5 * wob); piece(RR(-7, 90 - h - 30, 14, h + 20, 7), '#E8443A', 0, false);
    for (let i = 0; i < 5; i++) stroke([[22, -40 + i * 22], [40, -40 + i * 22]], '#3A2A1E', 3);
  } else if (kind === 'salinity') {
    ctx.save(); ctx.clip(RR(-120, -40, 240, 130, 14)); ctx.fillStyle = '#6FB6DC'; ctx.fillRect(-130, -50, 260, 150); const pts = []; for (let q = 0; q <= 24; q++) pts.push([-130 + q * 11, -20 + Math.sin(q * 0.8 + t * 2 + ph) * 8]); ctx.strokeStyle = '#E8F6FF'; ctx.lineWidth = 6; ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.stroke();
    for (let i = 0; i < 9; i++) { const px = -90 + (i % 5) * 44 + (i > 4 ? 22 : 0), py = 20 + Math.floor(i / 5) * 42 + Math.sin(t * 1.5 + i) * 5; piece(RR(px - 9, py - 9, 18, 18, 3), '#FFFFFF', 0.3, false); } ctx.restore();
    ctx.strokeStyle = 'rgba(58,42,30,0.5)'; ctx.lineWidth = 4; ctx.strokeRect(-120, -40, 240, 130);
  } else { // oxygen: blue tube with rising bubbles
    piece(RR(-110, -40, 220, 120, 16), '#2A3340', 0.4, false); const w = 140 + 40 * wob; piece(RR(-102, -32, w, 104, 12), '#4FA3D9', 0, false);
    for (let i = 0; i < 6; i++) { const ph2 = (t * 0.5 + i / 6) % 1; ctx.strokeStyle = 'rgba(230,245,255,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-80 + i * 32, 60 - ph2 * 90, 6 + (i % 3) * 2, 0, TAU); ctx.stroke(); }
  }
  ctx.restore();
}
/** round clock with ticks and a fast sweeping hand (one turn = a "minute"). r radius */
function minuteClock(x, y, r, t, turn = 2.2) {
  piece(CIR(x, y, r + 14), '#C8322B', 0.8); piece(CIR(x, y, r), '#FBF6E8', 0.6);
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; stroke([[x + Math.cos(a) * r * 0.84, y + Math.sin(a) * r * 0.84], [x + Math.cos(a) * r * (i % 5 ? 0.92 : 0.76), y + Math.sin(a) * r * (i % 5 ? 0.92 : 0.76)]], '#3A2A1E', i % 5 ? 3 : 6); }
  const ph = (t / turn) % 1, a = -Math.PI / 2 + ph * TAU; ctx.save(); ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r * 0.84, -Math.PI / 2, a); ctx.closePath(); ctx.fillStyle = 'rgba(200,50,43,0.22)'; ctx.fill(); ctx.restore();
  stroke([[x, y], [x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8]], '#C8322B', 9); pin(x, y, 11);
}
/** pig hung from a rope: rope goes from (ax, ay) to the pig's back. rot tilts the pig (nose down = positive-ish) */
function pigOnRope(ax, ay, x, y, s, rot, t, o = {}) {
  const wx = x + 230 * s * Math.sin(rot), wy = y - 230 * s * Math.cos(rot);
  curve(ax, ay, (ax + wx) / 2 + Math.sin(t * 1.3) * 10, (ay + wy) / 2, wx, wy, '#C9C1A8', 8); piece(CIR(wx, wy, 11), '#8C949C', 0.4);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); pigCarcass(0, 0, s, { t, dim: o.dim ?? 0.35, flesh: 1 }); ctx.restore();
}
/** map card of the south of Vancouver Island and the mainland, with an inlet notch and a red pin (pk 0..1 drops it). 900 x 640 at s = 1 */
function bcMap(x, y, s, t, pk) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  piece(RR(-470, -330, 940, 660, 14), '#F2E9D0', 1);
  const card = RR(-440, -300, 880, 600, 8); ctx.save(); ctx.clip(card);
  const sg = ctx.createLinearGradient(0, -300, 0, 300); sg.addColorStop(0, '#4F8CAA'); sg.addColorStop(1, '#1F4A68'); ctx.fillStyle = sg; ctx.fillRect(-460, -320, 920, 640);
  for (let i = 0; i < 16; i++) stroke([[-400 + i * 52 + Math.sin(t + i) * 4, 120 + (i % 5) * 36], [-372 + i * 52 + Math.sin(t + i) * 4, 116 + (i % 5) * 36]], 'rgba(220,240,250,0.35)', 4);
  const main = POLY([[460, -320], [-60, -320], [10, -230], [90, -150], [150, -60], [230, 30], [300, 130], [460, 180]]); piece(main, '#9DB57A', 0.5); piece(POLY([[460, -320], [200, -320], [260, -200], [330, -90], [460, -40]]), '#7E9A63', 0, false);
  const isl = POLY([[-440, -210], [-330, -262], [-250, -180], [-160, -80], [-80, 14], [10, 100], [62, 196], [-34, 256], [-130, 204], [-236, 112], [-336, 22], [-420, -96]]); piece(isl, '#B7C28A', 0.7);
  ctx.save(); ctx.clip(isl); for (let i = 0; i < 40; i++) piece(CIR(-420 + R2(i + 700) * 520, -250 + R2(i + 701) * 500, 8 + R2(i + 702) * 10), 'rgba(110,140,80,0.35)', 0, false); ctx.restore();
  stroke([[60, 190], [34, 150], [40, 104]], '#2E6586', 15);
  ctx.restore();
  if (pk > 0) { const py = lerp(-250, 96, eio(pk)), ring = seg(pk, 0.7, 1); ctx.save(); ctx.globalAlpha = 0.9 * ring; ctx.strokeStyle = '#C8322B'; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(40, 104, 26 + 50 * ring, 12 + 22 * ring, 0, 0, TAU); ctx.stroke(); ctx.restore(); stroke([[40, py], [40, py - 70]], '#8A6A2A', 8); piece(CIR(40, py - 78, 26), '#C8322B', 0.8); piece(CIR(33, py - 86, 8), 'rgba(255,255,255,0.5)', 0, false); }
  ctx.restore();
}
function sunIcon(x, y, r, t) { ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.3); for (let i = 0; i < 12; i++) { ctx.save(); ctx.rotate(i / 12 * TAU); piece(POLY([[r * 1.15, -r * 0.1], [r * 1.65, 0], [r * 1.15, r * 0.1]]), '#F2B63A', 0.3, false); ctx.restore(); } piece(CIR(0, 0, r), '#F6C84A', 0.8); piece(CIR(-r * 0.25, -r * 0.25, r * 0.3), 'rgba(255,245,200,0.6)', 0, false); ctx.restore(); }
function leaf(x, y, s, rot = 0, col = '#D9792E') { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); const p = new Path2D(); p.moveTo(0, -60); p.bezierCurveTo(52, -30, 56, 30, 0, 60); p.bezierCurveTo(-56, 30, -52, -30, 0, -60); p.closePath(); piece(p, col, 0.6); stroke([[0, -52], [0, 76]], '#7A3A14', 5); for (const d of [-1, 1]) for (const yy of [-22, 4, 28]) stroke([[0, yy], [d * 30, yy - 16]], '#7A3A14', 3); ctx.restore(); }
function fallLeaves(t, n = 14) { const cols = ['#D9792E', '#C8322B', '#E8A93A']; for (let i = 0; i < n; i++) { const ph = (t * (0.12 + 0.05 * R2(i + 400)) + R2(i + 401)) % 1; leaf(R2(i + 402) * 1900 + Math.sin(t * 1.2 + i) * 50, -80 + ph * 1200, 0.5 + R2(i + 403) * 0.5, Math.sin(t * 1.5 + i) * 0.9 + i, cols[i % 3]); } }
/** a year as 12 cells in a strip. o = { low: 0..1 (how many cells have turned low-oxygen green-grey), fresh: 0..1 (the one blue cell), leaf, t }. Width w, height 120 */
function yearStrip(x, y, w, o = {}) {
  const cw = w / 12, t = o.t || 0; ctx.save(); ctx.translate(x - w / 2, y);
  piece(RR(-18, -18, w + 36, 156, 18), '#2A2E36', 0.7);
  for (let i = 0; i < 12; i++) {
    const isF = i === 9, lowOn = (o.low ?? 0) * 12 > i, frOn = isF && (o.fresh ?? 0) > 0;
    const col = frOn ? '#4FA3D9' : lowOn ? mixHex('#6F8A68', '#7C9470', 0.5 + 0.5 * Math.sin(t * 1.2 + i)) : '#E9DFC4';
    piece(RR(i * cw + 4, 0, cw - 8, 120, 10), col, 0.5);
    if (lowOn && !frOn) for (let q = 0; q < 3; q++) stroke([[i * cw + 14, 30 + q * 28], [i * cw + cw - 18, 24 + q * 28]], 'rgba(40,60,40,0.3)', 4);
    if (frOn) { const g = (o.fresh ?? 0); for (let q = 0; q < 4; q++) { const ph = (t * 0.6 + q / 4) % 1; ctx.strokeStyle = `rgba(230,245,255,${0.8 * g})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(i * cw + 20 + q * (cw - 40) / 3, 100 - ph * 80, 6, 0, TAU); ctx.stroke(); } }
  }
  if (o.leaf) leaf(9 * cw + cw / 2, -62, 0.8, Math.sin(t * 2) * 0.3, '#D9792E');
  ctx.restore();
}
/** a ring for the year, 12 wedges. o = { low 0..1, fresh 0..1, ptr 0..1 (marker sweeping from late summer to early fall), t } */
function yearDial(x, y, r, o = {}) {
  const t = o.t || 0, A = (i) => -Math.PI / 2 + i / 12 * TAU; piece(CIR(x, y, r + 26), '#2A2E36', 0.8);
  for (let i = 0; i < 12; i++) {
    const isF = i === 9, lowOn = (o.low ?? 0) * 12 > i, frOn = isF && (o.fresh ?? 0) > 0, col = frOn ? '#4FA3D9' : lowOn ? '#6F8A68' : '#E9DFC4';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, A(i) + 0.02, A(i + 1) - 0.02); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = 'rgba(30,24,16,0.5)'; ctx.lineWidth = 3; ctx.stroke();
  }
  piece(CIR(x, y, r * 0.42), '#2A2E36', 0.4);
  if ((o.ptr ?? -1) >= 0) { const a = A(lerp(7.7, 8.7, o.ptr)); stroke([[x + Math.cos(a) * r * 0.42, y + Math.sin(a) * r * 0.42], [x + Math.cos(a) * (r + 40), y + Math.sin(a) * (r + 40)]], '#F4EFE2', 8); piece(CIR(x + Math.cos(a) * (r + 46), y + Math.sin(a) * (r + 46), 15), '#C8322B', 0.6); }
}
/** a crowd of squat lobsters closing in on a point (px, py). n animals, k 0..1 progress */
function lobsterCrowd(px, py, n, k, t, o = {}) {
  for (let i = 0; i < n; i++) {
    const a0 = R2(i + 500) * TAU, d0 = (o.far ?? 1500) + R2(i + 501) * 300, ex = px + Math.cos(a0) * (o.rx ?? 1) * d0, ey = py + Math.sin(a0) * 0.35 * d0 + 40;
    const gx = px + (R2(i + 502) - 0.5) * (o.sx ?? 700), gy = py + (R2(i + 503) - 0.5) * (o.sy ?? 120) + (o.dy ?? 0), kk = eo(seg(k, R2(i + 504) * 0.4, 1)), x = lerp(ex, gx, kk), y = lerp(ey, gy, kk);
    squatLobster(x, y, (o.sz ?? 1) * (0.8 + R2(i + 505) * 0.5), { t, rot: Math.atan2(gy - ey, gx - ex) * (kk < 1 ? 1 : 0.0) + (kk >= 1 ? (R2(i + 506) - 0.5) * 1.2 : 0), walk: kk < 1 ? 1 : 0.3, ph: i, col: o.col });
  }
}
/** vertical depth scale from (x, y0) down to (x, y1); k 0..1 how much is drawn */
function depthScale(x, y0, y1, k) {
  const yy = lerp(y0, y1, k); piece(RR(x - 18, y0, 36, yy - y0, 6), '#F2E9D0', 0.8);
  for (let i = 0; i <= 16; i++) { const ty = lerp(y0, y1, i / 16); if (ty > yy) break; stroke([[x - 18, ty], [x - (i % 4 ? 2 : 4) - (i % 4 ? 0 : 14) + 6, ty]], '#3A2A1E', i % 4 ? 3 : 5); }
}
/** paper calendar page: red header with the month word, big year. kh/ky 0..1 reveal the month word and the year */
function calPage(x, y, s, month, year, kh, ky) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); piece(RR(-380, -280, 760, 560, 18), '#F2E9D0', 1); piece(RR(-380, -280, 760, 130, 18), '#C8322B', 0.4, false);
  for (const sx of [-220, 0, 220]) piece(CIR(sx, -280, 22), '#4A4E56', 0.5);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) piece(RR(-320 + c * 105, -110 + r * 80, 78, 54, 6), 'rgba(80,60,40,0.12)', 0, false);
  ctx.font = `700 90px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (kh > 0) { ctx.save(); ctx.translate(0, -215); ctx.scale(kh, kh); ctx.fillStyle = '#FBF6E8'; ctx.fillText(month, 0, 4); ctx.restore(); }
  if (ky > 0) { ctx.save(); ctx.translate(0, 60); ctx.scale(ky, ky); ctx.rotate(-0.04 * (1 - ky)); ctx.font = `700 210px ${SERIF}`; ctx.fillStyle = '#3A2A1E'; ctx.fillText(year, 0, 0); ctx.restore(); }
  ctx.restore();
}
/** own copy of the kit gauge: same drawing, title in the paper serif so it fits the card */
function o2G(x, y, s, k, title = 'OXYGEN', o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  piece(RR(-90, -250, 180, 500, 26), '#F4EFE2', 0.9);
  piece(RR(-24, -170, 48, 360, 24), '#2A3340', 0.4, false);
  const h = 352 * clamp(k, 0, 1), col = k < 0.25 ? '#C8322B' : k < 0.6 ? '#E9A13A' : '#4FA3D9';
  if (h > 2) { ctx.save(); ctx.clip(RR(-20, -166, 40, 352, 20)); ctx.fillStyle = col; ctx.fillRect(-24, 186 - h, 48, h + 4); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-14, 186 - h, 8, h); ctx.restore(); }
  for (let i = 0; i <= 4; i++) stroke([[30, -166 + i * 88], [54, -166 + i * 88]], '#3A2A1E', 4);
  ctx.font = `700 32px ${SERIF}`; ctx.fillStyle = '#3A2A1E'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(title, 0, -206);
  ctx.restore();
}
// ═══════════════ PIGS ON THE SEAFLOOR chapter 2: CABLE, CAMERA, SENSORS ═══════════════
export function buildShots() {
  const S = [], CUES = [], cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const wd = (w, i, f = 0.5) => { try { return Wd(w, i) - 0.08; } catch (e) { return L(i) + f; } };
  const tg = (lt, a, d = 0.25) => (a <= 0.02 ? 1 : lt > a ? eob(seg(lt, a, a + d)) : 0);
  const RED = '#C8322B', CREAM = '#FBF6E8', NAVY = '#2F4A6A', DARK = '#2A2E36', GREEN = '#3E6B4A';
  // shot(id, start, zoom, note, draw(lt, d, t, a)) where a(absTime) = time since the shot started
  const shot = (id, T0, zoom, note, fn) => S.push({ id, at: T0, cam: [960, 540], zoom, note, draw: (lt, d, t) => fn(lt, d, t, (abs) => abs - T0) });
  const sea = (t, o = {}) => deepSea(t, { floor: o.floor ?? 600, light: o.light ?? 1, lx: o.lx ?? 960 });
  const pig = (x, y, s, t, o = {}) => pigCarcass(x, y, s, { t, flesh: 1, dim: 0.1, ...o });
  const cam = (x, y, s, t) => venusCamera(x, y, s, { t, aim: -0.04 });
  const camCone = (x, y, s, tx, ty0, ty1) => { const lx = x - 92 * s, ly = y - 250 * s; ctx.save(); ctx.globalAlpha = 0.14; ctx.fillStyle = '#E8F4FF'; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(tx, ty0); ctx.lineTo(tx, ty1); ctx.closePath(); ctx.fill(); ctx.restore(); };
  const pulses = (x0, y0, cx, cy, x1, y1, t, n = 5, col = '#9BE88A') => { const p = (u) => [(1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y1]; curve(x0, y0, cx, cy, x1, y1, 'rgba(60,70,80,0.9)', 7); for (let i = 0; i < n; i++) { const [px, py] = p((t * 0.45 + i / n) % 1); piece(CIR(px, py, 8), col, 0, false); } };
  const B = {
    s01: 0, s02: 2.2, s03: wd('forgotten', 0) - 0.05,
    s04: L(1) - 0.05, s05: wd('carried', 1) - 0.05, s06: wd('set', 1) - 0.05,
    s07: L(2) - 0.05, s09: wd('logged', 2) - 0.05, s10: wd('every', 2) - 0.05,
    s11: L(3) - 0.05, s12: wd('because', 3) - 0.05,
    s13: L(4) - 0.05, s14: wd('low', 4) - 0.2, s15: wd('much', 4) - 0.1,
    s16: L(5) - 0.05, s17: wd('once', 5) - 0.05, s18: wd('fall', 5) - 0.4,
    s19: L(6) - 0.05, s20: wd('late', 6) - 0.1, s21: wd('and', 6, 3.4) - 0.05, s22: wd('much', 6) - 0.05,
    s23: L(7) - 0.05, s24: wd('august', 7) - 0.05, s25: wd('and', 7, 4.0) - 0.05, s26: wd('then', 7) - 0.2,
    s27: L(8) - 0.05, s27b: wd('bottom', 8) - 0.05, s28: wd('feast', 8) - 0.3, s29: wd('everything', 8) - 0.05, s30: wd('once', 8) - 0.3,
    s31: L(9) - 0.05, s32: wd('and', 9, 2.0) - 0.05,
  };
  // ── line 0 · The pigs did not just get dropped over the side of a boat and forgotten.
  shot('S01', B.s01, 0.03, 'frame 0: CHAPTER 2 card over the ROV lowering a pig toward the camera on the floor', (lt, d, t) => {
    const k = eio(clamp(lt / 2.3)), dy = lerp(-50, 0, k);
    sea(t, { floor: 620, light: 1, lx: 620 }); sinkSnow(t, -20, 40); cam(1500, 880, 1.5, t); camCone(1500, 880, 1.5, 960, 640, 900);
    pigOnRope(620, 560 + dy, 620, 880 + dy, 0.9, 0.0, t); rov(620, 520 + dy, 0.8, { t, light: 0.5, arm: 0.6 });
    chapterCard('CHAPTER 2', 'CABLE, CAMERA, SENSORS', 1);
  });
  shot('S02', B.s02, 0.03, 'research ship, the pig swings over the side on the crane and goes into the water', (lt, d, t) => {
    const sy = 500, k = eio(clamp(lt / d)); deepSea(t, { floor: null, light: 0 }); skyAndSurface(sy, t); sinkSnow(t, 50, 40); ship(1050, sy + 10, 1.7, t);
    const tipX = 1050 - 218 * 1.7, tipY = sy + 10 - 196 * 1.7; pigOnRope(tipX, tipY, 420, lerp(sy - 40, sy + 300, k), 0.7, 0.12 * (1 - k), t);
  });
  shot('S03', B.s03, 0.05, 'the pig on the floor, the camera watching it, a cone of view; NOT FORGOTTEN', (lt, d, t, a) => {
    ctx.save(); view(960, 700, lerp(1, 1.12, eio(clamp(lt / d)))); sea(t, { floor: 620, light: 1, lx: 760 }); pig(720, 850, 1.3, t); cam(1450, 880, 1.4, t); camCone(1450, 880, 1.4, 1040, 600, 900); sinkSnow(t, -10, 30); ctx.restore();
    label('NOT FORGOTTEN', 960, 190, tg(lt, 0), -0.03, 72, CREAM, RED);
  });
  cue(0.05, 'whoosh', { gain: 0.4 }); cue(0.7, 'bubbles', { dur: 1.5, gain: 0.3 }); cue(B.s02, 'zip', { gain: 0.35 }); cue(B.s03 + 0.05, 'pop', { gain: 0.3 });
  // ── line 1 · A remotely operated submersible carried each one down and set it in front of the camera.
  shot('S04', B.s04, 0.04, 'the ROV close with its lights, a pig slung under it; REMOTELY OPERATED', (lt, d, t) => {
    const x = lerp(700, 1000, eo(clamp(lt / d)));
    sea(t, { floor: 700, light: 0.7, lx: x }); sinkSnow(t, -25, 40); cam(1720, 900, 1.2, t);
    pigOnRope(x, 520, x, 860, 0.9, 0.0, t, { dim: 0.2 }); rov(x, 430, 1.35, { t, light: 1, arm: 0.5 });
    label('REMOTELY OPERATED', 960, 160, tg(lt, 0.0), -0.03, 64, CREAM, RED);
  });
  shot('S05', B.s05, 0.04, 'the ROV with the pig sinks through black water, snow rushing up, a depth scale at the side', (lt, d, t) => {
    deepSea(t, { floor: null, light: 0 }); sinkSnow(t, 190, 90); bigSnow(t, 18, 1.2); depthScale(260, 90, 990, 1);
    const k = eio(clamp(lt / d)); piece(CIR(260, lerp(200, 800, k), 20), '#C8322B', 0.6);
    const x = 960 + Math.sin(t * 0.8) * 20; pigOnRope(x, 520, x, 830, 0.8, 0.05 * Math.sin(t), t, { dim: 0.3 }); rov(x, 400, 0.95, { t, light: 1, arm: 0.5 });
  });
  shot('S06', B.s06, 0.04, 'the ROV sets the pig down on the floor in front of the camera, a puff of mud; THE CAMERA', (lt, d, t, a) => {
    const k = eio(clamp(lt / 1.0));
    sea(t, { floor: 620, light: 1, lx: 700 }); sinkSnow(t, -15, 30); cam(1580, 880, 1.5, t); camCone(1580, 880, 1.5, 1000, 640, 900);
    const py = lerp(760, 880, k); pigOnRope(900, 470, 640, py, 1.2, 0.04 * (1 - k), t); rov(900, 380, 1.0, { t, light: 0.8, arm: 0.2 + 0.8 * k });
    if (lt > 0.7) for (let i = 0; i < 5; i++) { const u = seg(lt, 0.7, 2.0); ctx.save(); ctx.globalAlpha = 0.5 * (1 - u); piece(ELL(440 + i * 170, 940 - u * 30, 70 + u * 60, 18 + u * 10), '#6E6A62', 0, false); ctx.restore(); }
    const tk = tg(lt, a(wd('front', 1))); label('THE CAMERA', 1420, 250, tk, 0.03, 66, CREAM, NAVY); if (tk > 0) arrow(1440, 300, 1470, 410, CREAM, 12);
  });
  cue(B.s04, 'whoosh', { gain: 0.4 }); cue(B.s05, 'zip', { gain: 0.35 }); cue(B.s06, 'zip', { gain: 0.35 }); cue(B.s06 + 0.9, 'thud', { gain: 0.45 }); cue(wd('front', 1) + 0.1, 'pop', { gain: 0.3 });
  // ── line 2 · Next to it, sensors were measuring the water, and they logged oxygen, temperature, pressure and salinity every single minute.
  shot('S07', B.s07, 0.02, 'a yellow sensor post next to the pig, push in on its probes; water flows past; SENSORS', (lt, d, t, a) => {
    const z = lerp(1, 1.4, eio(clamp(lt / d))); ctx.save(); view(lerp(960, 1080, eio(clamp(lt / d))), 700, z); sea(t, { floor: 600, light: 1, lx: 900 });
    pig(500, 860, 1.1, t); sensorPost(1080, 880, 1.7, t); cam(1700, 900, 1.2, t);
    const fl = seg(lt, a(wd('water', 2)) - 0.1, a(wd('water', 2)) + 0.5); if (fl > 0) for (let i = 0; i < 6; i++) { const yy = 700 + i * 36, xx = ((t * 160 + i * 190) % 900) + 720; ctx.globalAlpha = fl * 0.8; stroke([[xx, yy], [xx + 60, yy - 6], [xx + 120, yy]], 'rgba(190,230,255,0.8)', 5); ctx.globalAlpha = 1; }
    ctx.restore(); label('SENSORS', 640, 150, tg(lt, a(wd('sensors', 2))), -0.03, 80, CREAM, RED);
  });
  shot('S09', B.s09, 0.02, 'four readouts pop up one by one: OXYGEN, TEMPERATURE, PRESSURE, SALINITY, data pulses run from the sensor', (lt, d, t, a) => {
    sea(t, { floor: 640, light: 0.6, lx: 400 }); sensorPost(300, 910, 1.5, t); pulses(300, 430, 500, 330, 700, 480, t, 4);
    const pop = (w) => eob(clamp(seg(lt, a(wd(w, 2)), a(wd(w, 2)) + 0.3)));
    readout(900, 340, 1.15, 'oxygen', 'OXYGEN', pop('oxygen'), t, 0); readout(1340, 340, 1.15, 'temperature', 'TEMPERATURE', pop('temperature'), t, 1);
    readout(900, 670, 1.15, 'pressure', 'PRESSURE', pop('pressure'), t, 2); readout(1340, 670, 1.15, 'salinity', 'SALINITY', pop('salinity'), t, 3);
  });
  shot('S10', B.s10, 0.02, 'a big clock sweeps, four small readouts blink around it; EVERY MINUTE', (lt, d, t) => {
    sea(t, { floor: 640, light: 0.5, lx: 960 }); minuteClock(960, 560, 270, t);
    [['oxygen', 'OXYGEN', 330, 360], ['temperature', 'TEMPERATURE', 1590, 360], ['pressure', 'PRESSURE', 330, 760], ['salinity', 'SALINITY', 1590, 760]].forEach(([k, n, x, y], i) => { const bl = 1 + 0.06 * Math.max(0, Math.sin(t * 2.86 - i * 0.2)); readout(x, y, 0.62 * bl, k, n, 1, t, i); });
    label('EVERY MINUTE', 960, 150, tg(lt, 0.0), -0.03, 74, CREAM, RED);
  });
  cue(B.s07, 'whoosh', { gain: 0.4 }); cue(wd('sensors', 2) + 0.1, 'pop', { gain: 0.3 }); cue(B.s09, 'zip', { gain: 0.35 });
  cue(wd('oxygen', 2) + 0.05, 'pop', { gain: 0.3 }); cue(wd('temperature', 2) + 0.05, 'tock', { gain: 0.35 }); cue(wd('pressure', 2) + 0.05, 'pop', { gain: 0.3 }); cue(wd('salinity', 2) + 0.05, 'sparkle', { dur: 0.8, gain: 0.3 });
  // ── line 3 · Hold on to that oxygen number, because it comes back.
  const gaugeScene = (lt, d, t, k, murkA, clearA) => {
    sea(t, { floor: 640, light: 0.8, lx: 1300 }); sensorPost(1300, 900, 1.4, t); cam(1700, 910, 1.2, t);
    pulses(1300, 470, 1100, 330, 760, 420, t, 5, '#8EC8F0'); o2G(520, 540, 1.45 * (1 + 0.012 * Math.sin(t * 3)), k, 'OXYGEN');
    murk(t, murkA); clearWash(t, clearA); darkVeil(520, 540, 380, 1300, 0.5);
  };
  shot('S11', B.s11, 0.03, 'the big OXYGEN gauge in a spotlight, linked to the sensor; OXYGEN', (lt, d, t, a) => {
    gaugeScene(lt, d, t, 0.5 + 0.07 * Math.sin(t * 2), 0.0, 0.0);
    label('OXYGEN', 1300, 190, tg(lt, a(wd('oxygen', 3))), 0.03, 84, CREAM, RED); if (lt > a(wd('oxygen', 3))) arrow(1130, 215, 820, 300, CREAM, 12);
  });
  shot('S12', B.s12, 0.03, 'the level drops, then a curved arrow loops back and the gauge rises; IT COMES BACK', (lt, d, t, a) => {
    const kk = 0.5 - 0.38 * eio(seg(lt, 0, 0.5)) + 0.75 * eio(seg(lt, 0.9, 1.9));
    gaugeScene(lt, d, t, kk, 0.4 * (1 - seg(lt, 1.0, 2.0)) * seg(lt, 0, 0.5), 0.4 * seg(lt, 1.0, 2.0));
    const p = eio(seg(lt, 0.3, 1.5)), ea = Math.PI * 0.5 - p * Math.PI; if (p > 0) { ctx.beginPath(); ctx.arc(520, 520, 360, Math.PI * 0.5, ea, true); ctx.strokeStyle = 'rgba(40,25,15,0.55)'; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.stroke(); ctx.strokeStyle = CREAM; ctx.lineWidth = 16; ctx.stroke(); const ax = 520 + Math.cos(ea) * 360, ay = 520 + Math.sin(ea) * 360; ctx.save(); ctx.translate(ax, ay); ctx.rotate(ea - Math.PI / 2); piece(POLY([[-4, 0], [-34, -26], [-34, 26]]), CREAM, 0.4); ctx.restore(); }
    label('IT COMES BACK', 1300, 190, tg(lt, a(wd('comes', 3))), 0.03, 76, CREAM, NAVY);
  });
  cue(B.s11, 'whoosh', { gain: 0.4 }); cue(wd('oxygen', 3) + 0.05, 'pop', { gain: 0.3 }); cue(B.s12, 'zip', { gain: 0.35 }); cue(wd('comes', 3) + 0.2, 'boing', { gain: 0.35 });
  // ── line 4 · Saanich Inlet is low in oxygen for much of the year.
  shot('S13', B.s13, 0.03, 'paper map of Vancouver Island and the mainland, the pin drops into the inlet; SAANICH INLET', (lt, d, t, a) => {
    deepSea(t, { floor: null, light: 0 }); bcMap(1000, 590, 1.1, t, seg(lt, 0.1, 0.9)); label('SAANICH INLET', 960, 120, tg(lt, 0), -0.03, 70, CREAM, NAVY);
  });
  shot('S14', B.s14, 0.04, 'murky green-grey water, the pig on the floor, the OXYGEN gauge nearly empty and red; LOW OXYGEN', (lt, d, t, a) => {
    sea(t, { floor: 620, light: 0.8, lx: 1000 }); pig(1050, 850, 1.3, t, { dim: 0.35 }); o2G(330, 560, 1.15, 0.07 + 0.02 * Math.sin(t * 2), 'OXYGEN'); murk(t, 0.5); darkVeil(960, 600, 500, 1300, 0.45);
    label('LOW OXYGEN', 1000, 170, tg(lt, a(wd('oxygen', 4))), -0.03, 78, CREAM, RED);
  });
  const yearScene = (lt, d, t, low, fresh, murkA, leafOn) => {
    sea(t, { floor: 640, light: 0.7, lx: 1000 }); pig(960, 900, 1.4, t, { dim: 0.3 }); murk(t, murkA); clearWash(t, 0.5 * fresh);
    ctx.save(); ctx.translate(960, 330); ctx.scale(1.35, 1.35); yearStrip(0, 0, 1180, { low, fresh, leaf: leafOn, t }); ctx.restore();
  };
  shot('S15', B.s15, 0.03, 'a year as twelve cells turning murky green-grey, one after another, over the murky pig; MUCH OF THE YEAR', (lt, d, t, a) => {
    yearScene(lt, d, t, seg(lt, 0.0, d * 0.85), 0, 0.42, false); label('MUCH OF THE YEAR', 960, 130, tg(lt, 0.0), -0.03, 70, CREAM, GREEN);
  });
  cue(B.s13, 'whoosh', { gain: 0.4 }); cue(B.s13 + 0.65, 'pop', { gain: 0.3 }); cue(B.s14, 'zip', { gain: 0.35 }); cue(wd('oxygen', 4) + 0.1, 'gulp', { gain: 0.3 }); cue(B.s15 + 0.1, 'zip', { gain: 0.35 });
  // ── line 5 · It only gets a fresh supply once a year, in the fall.
  shot('S16', B.s16, 0.04, 'blue clear water floods in over the floor, the gauge rises; FRESH SUPPLY', (lt, d, t, a) => {
    const k = eio(seg(lt, 0.2, d)); sea(t, { floor: 620, light: 0.9, lx: 1050 }); pig(1080, 850, 1.3, t); clearWash(t, 0.6 * k + 0.1);
    for (let i = 0; i < 5; i++) { const xx = lerp(-200, 560 + i * 60, eo(clamp(k * 1.2 - i * 0.05))), yy = 300 + i * 120; arrow(xx - 220, yy, xx, yy, '#7FC4F0', 18); }
    o2G(330, 580, 1.15, 0.08 + 0.75 * k, 'OXYGEN'); label('FRESH SUPPLY', 1100, 170, tg(lt, a(wd('fresh', 5))), -0.03, 78, CREAM, NAVY);
  });
  shot('S17', B.s17, 0.03, 'the year strip: all low except ONE blue cell; the water below clears; ONCE A YEAR', (lt, d, t, a) => {
    const fr = eo(seg(lt, 0.3, 0.9)); yearScene(lt, d, t, 1, fr, 0.42 * (1 - fr), false); label('ONCE A YEAR', 960, 130, tg(lt, a(wd('once', 5))), -0.03, 74, CREAM, RED);
  });
  shot('S18', B.s18, 0.03, 'leaves fall across the picture, a leaf sits over the blue cell; IN THE FALL', (lt, d, t, a) => {
    yearScene(lt, d, t, 1, 1, 0, true); fallLeaves(t + lt, 14); label('IN THE FALL', 960, 130, tg(lt, 0.3), -0.03, 80, CREAM, '#B5611F');
  });
  cue(B.s16, 'whoosh', { gain: 0.4 }); cue(wd('fresh', 5) + 0.1, 'sparkle', { dur: 0.8, gain: 0.3 }); cue(B.s17, 'zip', { gain: 0.35 }); cue(B.s18, 'zip', { gain: 0.35 }); cue(wd('fall', 5) + 0.05, 'pop', { gain: 0.3 });
  // ── line 6 · Each pig went down in late summer or early fall, and the inlet is low in oxygen for much of the year.
  shot('S19', B.s19, 0.03, 'three pigs sink one behind the other through the water; EACH PIG', (lt, d, t, a) => {
    deepSea(t, { floor: 760, light: 0.3 }); sinkSnow(t, 90, 50);
    [[420, 0.8], [960, 0.8], [1500, 0.8]].forEach(([x, s], i) => { const k = eio(clamp(lt / d)), y = lerp(380 + i * 30, 650 + (i === 1 ? 100 : 0), k) + Math.sin(t * 1.2 + i) * 8; pig(x, y, s, t, { dim: 0.3, }); });
    label('EACH PIG', 960, 150, tg(lt, 0.0), -0.03, 78, CREAM, RED);
  });
  shot('S20', B.s20, 0.02, 'a year ring with a marker sweeping from late summer to early fall, a sun and a leaf; LATE SUMMER, EARLY FALL', (lt, d, t, a) => {
    deepSea(t, { floor: null, light: 0 }); yearDial(640, 540, 330, { low: 1, fresh: 1, ptr: eio(seg(lt, 0.1, d - 0.2)), t });
    sunIcon(1400, 360, 80, t); leaf(1400, 700, 1.3, Math.sin(t * 2) * 0.25);
    label('LATE SUMMER', 1400, 520, tg(lt, a(wd('late', 6))), 0.03, 62, CREAM, '#B5851F'); label('EARLY FALL', 1400, 850, tg(lt, a(wd('early', 6))), -0.03, 62, CREAM, '#B5611F');
  });
  shot('S21', B.s21, 0.05, 'wide murky water over the pig, the gauge nearly empty; LOW OXYGEN', (lt, d, t, a) => {
    ctx.save(); view(lerp(1100, 960, eio(clamp(lt / d))), 700, lerp(1.15, 1, eio(clamp(lt / d)))); sea(t, { floor: 600, light: 0.8, lx: 900 }); pig(900, 850, 1.6, t, { dim: 0.35 }); murk(t, 0.5); ctx.restore();
    o2G(1700, 560, 1.0, 0.06 + 0.02 * Math.sin(t * 2), 'OXYGEN'); darkVeil(960, 600, 600, 1400, 0.4); label('LOW OXYGEN', 760, 150, tg(lt, a(wd('oxygen', 6))), -0.03, 78, CREAM, RED);
  });
  shot('S22', B.s22, 0.04, 'the year ring is green-grey nearly all round, one blue wedge; MUCH OF THE YEAR', (lt, d, t, a) => {
    deepSea(t, { floor: null, light: 0 }); const z = lerp(1, 1.08, eio(clamp(lt / d))); ctx.save(); view(960, 540, z); yearDial(960, 560, 360, { low: 1, fresh: 1, t }); ctx.restore();
    label('MUCH OF THE YEAR', 960, 130, tg(lt, 0.0), -0.03, 70, CREAM, GREEN);
  });
  cue(B.s19, 'whoosh', { gain: 0.4 }); cue(B.s20, 'zip', { gain: 0.35 }); cue(wd('early', 6) + 0.05, 'pop', { gain: 0.3 }); cue(B.s21, 'slide', { dur: 0.8, gain: 0.3 }); cue(wd('oxygen', 6) + 0.1, 'gulp', { gain: 0.3 });
  // ── line 7 · The first pig was being watched in August of 2006, and the other two came a year and then two years later.
  shot('S23', B.s23, 0.05, 'pig number one on the floor, the camera watching with its red light and a cone of view; FIRST PIG', (lt, d, t, a) => {
    sea(t, { floor: 620, light: 1, lx: 700 }); pig(700, 850, 1.5, t); cam(1550, 890, 1.4, t); camCone(1550, 890, 1.4, 1150, 560, 900); sinkSnow(t, -10, 30);
    label('THE FIRST PIG', 700, 150, tg(lt, 0.1), -0.03, 70, CREAM, RED);
  });
  shot('S24', B.s24, 0.03, 'a paper calendar page: AUGUST and big 2006, the pig and camera at the sides', (lt, d, t, a) => {
    sea(t, { floor: 620, light: 0.8, lx: 500 }); pig(470, 880, 0.9, t); cam(1790, 900, 0.9, t);
    calPage(1230, 520, 0.95, 'AUGUST', '2006', eob(clamp(seg(lt, 0.0, 0.3))), eob(clamp(seg(lt, a(wd('2006', 7)) - 0.1, a(wd('2006', 7)) + 0.3))));
  });
  const timeline = (lt, t, n2, n3, z) => {
    ctx.save(); view(960, 600, z); sea(t, { floor: 600, light: 0.8, lx: 960 });
    stroke([[120, 410], [1780, 410]], 'rgba(40,25,15,0.55)', 20); stroke([[120, 410], [1780, 410]], CREAM, 12); piece(POLY([[1840, 410], [1770, 376], [1770, 444]]), CREAM, 0.4);
    [[330, 1], [960, n2], [1590, n3]].forEach(([x, k], i) => { if (k <= 0) return; const dy = (1 - k) * -520; ctx.save(); ctx.globalAlpha = Math.min(1, k * 2); stroke([[x, 410], [x, 640 + dy * 0.2]], 'rgba(251,246,232,0.6)', 5); piece(CIR(x, 410, 18), RED, 0.6); pig(x, 870 + dy, 0.8, t, { dim: 0.15 }); ctx.restore(); });
    ctx.restore();
  };
  shot('S25', B.s25, 0.02, 'a timeline arrow with pig one under AUGUST 2006, pig two arrives; A YEAR LATER', (lt, d, t, a) => {
    timeline(lt, t, eo(seg(lt, 0.2, 0.9)), 0, 1);
    label('AUGUST 2006', 330, 300, 1, -0.03, 56, CREAM, DARK); label('A YEAR LATER', 960, 300, tg(lt, a(wd('year', 7))), 0.03, 56, CREAM, RED);
  });
  shot('S26', B.s26, 0.02, 'zoom out: pig three arrives on the timeline; 2 YEARS LATER', (lt, d, t, a) => {
    timeline(lt, t, 1, eo(seg(lt, 0.15, 0.85)), 1);
    label('AUGUST 2006', 330, 300, 1, -0.03, 56, CREAM, DARK); label('A YEAR LATER', 960, 300, 1, 0.03, 56, CREAM, RED); label('2 YEARS LATER', 1590, 300, tg(lt, Math.max(0.2, a(wd('years', 7)) - 0.4)), -0.03, 56, CREAM, RED);
  });
  cue(B.s23, 'whoosh', { gain: 0.4 }); cue(B.s23 + 0.4, 'pop', { gain: 0.3 }); cue(B.s24, 'zip', { gain: 0.35 }); cue(wd('2006', 7) + 0.0, 'thud', { gain: 0.4 }); cue(wd('year', 7) + 0.05, 'pop', { gain: 0.3 }); cue(B.s26, 'zip', { gain: 0.35 });
  // ── line 8 · And you would think a dead pig at the bottom of the sea would be a feast that everything shows up for at once.
  shot('S27', B.s27, 0.05, 'a big pig alone in the lamp light, slow push in', (lt, d, t) => {
    ctx.save(); view(960, 700, lerp(1, 1.18, eio(clamp(lt / d)))); sea(t, { floor: 600, light: 1, lx: 960 }); pig(960, 830, 1.5, t); ctx.restore(); risingBubbles(300, 800, 6, t, 100, 300);
  });
  shot('S27b', B.s27b, 0.03, 'the ship at the top, the depth scale, the small lit pig way down on the bottom', (lt, d, t) => {
    const sy = 170; deepSea(t, { floor: 940, light: 0.5, lx: 1000 }); skyAndSurface(sy, t); sinkSnow(t, 60, 40); depthScale(1500, sy + 10, 1000, eio(clamp(lt / 0.8)));
    ship(420, sy + 10, 1.0, t); curve(300, sy - 100, 330, 500, 740, 860, 'rgba(201,193,168,0.5)', 5); pig(1000, 960, 0.75, t, { dim: 0.2 });
  });
  shot('S28', B.s28, 0.04, 'the pig with a scent drifting up off it; FEAST', (lt, d, t, a) => {
    sea(t, { floor: 600, light: 1, lx: 960 }); pig(960, 850, 1.5, t); scentPlume(960, 640, eo(clamp(lt / 1.2)), t, 1.0); label('FEAST', 960, 160, tg(lt, a(wd('feast', 8))), -0.03, 96, CREAM, RED);
  });
  const crowd = (lt, t, k, side) => { // dim silhouettes of every kind of animal rushing in from the dark
    ctx.save(); ctx.globalAlpha = 0.55;
    const sx = (x0, x1) => lerp(x0, x1, eo(clamp(k))); 
    sleeperShark(sx(-700, 330), 330, 0.55, { t }); crabFront(sx(2400, 1540), 760, 0.8, { t, walk: 1 }); predatorFish(sx(2300, 1500), 400, 0.55, { t, flip: true });
    hagfish(hagPts(sx(-300, 400), 900, 240, 0, t, 0, 0.09), { w: 11, t }); crabFront(sx(-500, 360), 760, 0.65, { t, walk: 1 });
    if (side) { predatorFish(sx(-500, 560), 560, 0.45, { t }); hagfish(hagPts(sx(2300, 1500), 940, 240, Math.PI, t, 0, 0.09), { w: 11, t }); }
    ctx.restore();
  };
  shot('S29', B.s29, 0.04, 'dim shapes of a shark, crabs, a big fish and a hagfish rush in from the dark; EVERYTHING', (lt, d, t, a) => {
    sea(t, { floor: 600, light: 1, lx: 960 }); pig(960, 850, 1.3, t); crowd(lt, t, lt / d, false); darkVeil(960, 640, 380, 1250, 0.7); label('EVERYTHING', 960, 150, tg(lt, 0.0), -0.03, 84, CREAM, RED);
  });
  shot('S30', B.s30, 0.05, 'more shapes crowd in from both sides, push in; AT ONCE', (lt, d, t, a) => {
    ctx.save(); view(960, 640, lerp(1, 1.15, eio(clamp(lt / d)))); sea(t, { floor: 600, light: 1, lx: 960 }); pig(960, 850, 1.3, t); crowd(lt, t, 1, true); ctx.restore(); darkVeil(960, 640, 400, 1250, 0.7);
    label('AT ONCE', 960, 150, tg(lt, a(wd('once', 8))), -0.03, 84, CREAM, RED);
  });
  cue(B.s27, 'whoosh', { gain: 0.4 }); cue(B.s27b, 'zip', { gain: 0.35 }); cue(B.s28, 'slide', { dur: 0.8, gain: 0.3 }); cue(wd('feast', 8) + 0.05, 'pop', { gain: 0.3 }); cue(B.s30, 'zip', { gain: 0.35 });
  // ── line 9 · Well, something does show up first, and it is not a shark.
  shot('S31', B.s31, 0.05, 'small orange squat lobsters creep in across the floor toward the pig; SHOWS UP FIRST', (lt, d, t, a) => {
    sea(t, { floor: 600, light: 1, lx: 960 }); pig(960, 830, 1.5, t); lobsterCrowd(960, 760, 14, eo(seg(lt, 0, d + 0.4)), t, { far: 1300, sx: 1000, sy: 160, dy: 40, sz: 1.0 }); darkVeil(960, 700, 560, 1300, 0.55);
    label('SHOWS UP FIRST', 960, 150, tg(lt, a(wd('show', 9))), -0.03, 72, CREAM, RED);
  });
  shot('S32', B.s32, 0.04, 'a dim shark shape crossed out with a red X; squat lobsters now crowd the pig; NOT A SHARK', (lt, d, t, a) => {
    sea(t, { floor: 600, light: 1, lx: 960 }); ctx.save(); ctx.globalAlpha = 0.4; sleeperShark(520, 300, 0.6, { t }); ctx.restore(); darkVeil(960, 700, 560, 1300, 0.5);
    pig(1010, 840, 1.45, t); lobsterCrowd(1010, 760, 26, 1, t, { sx: 860, sy: 150, dy: 30, sz: 1.0 });
    const rk = eob(clamp(seg(lt, a(wd('not', 9)), a(wd('not', 9)) + 0.25))); redX(520, 300, 2.8 * rk); label('NOT A SHARK', 960, 150, tg(lt, a(wd('not', 9))), -0.03, 84, CREAM, RED);
  });
  cue(B.s31, 'whoosh', { gain: 0.4 }); cue(wd('show', 9) + 0.1, 'pop', { gain: 0.3 }); cue(B.s32, 'zip', { gain: 0.35 }); cue(wd('not', 9) + 0.05, 'slam', { gain: 0.45 });
  S.sort((p, q) => p.at - q.at);
  return { shots: S, cues: CUES };
}
