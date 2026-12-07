// CHIMP KIT (paper cut-out): front face, walking side figure, group scenes, jungle, torn-paper split.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { piece, RR, CIR, ELL, POLY, stroke, D } from './paper.js';

export const FUR = '#2B1D17', FUR_L = '#4A3328', FUR_D = '#1A110D', SKINF = '#C99A78', SKINF_L = '#E0B692', EARC = '#D9A98B';
export const WEST = '#C8322B', CENT = '#3D6FB5';   // group colours: western = red, central = blue (paper bands)

// ── jungle: layered paper trunks, canopy, light shafts, drifting pollen ───────────────────────────
export function jungle(t, o = {}) {
  const dark = o.dark ?? 0, tint = o.tint || null;
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, dark ? '#0B1A12' : '#1F4A32'); g.addColorStop(0.55, dark ? '#10281B' : '#2D6844'); g.addColorStop(1, dark ? '#0A140E' : '#183823');
  ctx.fillStyle = g; ctx.fillRect(-500, -500, W + 1000, H + 1000);
  // far trunks
  for (let i = 0; i < 9; i++) { const x = i * 150 - 40 + Math.sin(t * 0.5 + i) * 6; piece(RR(x, -100, 60 + (i % 3) * 14, 1700, 24), dark ? '#12261A' : '#235239', 0.4); }
  // light shafts
  ctx.save(); for (let i = 0; i < 4; i++) { const x = 140 + i * 260 + Math.sin(t * 0.4 + i * 2) * 40; ctx.globalAlpha = (dark ? 0.06 : 0.12) + 0.04 * Math.sin(t + i); ctx.fillStyle = '#F4F0C0'; ctx.beginPath(); ctx.moveTo(x, -50); ctx.lineTo(x + 90, -50); ctx.lineTo(x + 330, 1500); ctx.lineTo(x + 120, 1500); ctx.closePath(); ctx.fill(); } ctx.restore();
  // mid trunks
  for (let i = 0; i < 6; i++) { const x = 60 + i * 200 + (i % 2) * 40 + Math.sin(t * 0.7 + i * 1.7) * 8; piece(RR(x, -100, 90 + (i % 2) * 24, 1800, 30), dark ? '#1B3324' : '#3A6A46', 0.7); for (let k = 0; k < 5; k++) piece(ELL(x + 45, 100 + k * 330 + (i * 37) % 120, 14, 40, 0.3), dark ? '#142A1D' : '#2E573A', 0, false); }
  // canopy leaves hanging from the top (layered ellipses that sway)
  for (let L = 0; L < 3; L++) for (let i = 0; i < 9; i++) { const x = i * 140 - 60 + (L * 47) % 100, sw = Math.sin(t * 0.8 + i + L) * 10; piece(ELL(x + sw, 30 + L * 60, 120, 70 + L * 14, 0.2 * Math.sin(i + L)), ['#1D5233', '#2A6B40', '#3C8650'][L].replace(/^#/, dark ? '#' : '#'), 0.9); }
  // ground leaves
  for (let i = 0; i < 8; i++) piece(ELL(i * 150 + (i % 2) * 40, 1600 + (i % 3) * 30, 130, 60, 0.1 * Math.sin(i)), dark ? '#10241A' : '#21492F', 0.8);
  // pollen / dust
  ctx.save(); for (let i = 0; i < 26; i++) { const x = (rnd(i) * 1200 + t * (10 + rnd(i + 3) * 18)) % 1200 - 60, y = (rnd(i + 9) * 1900 - t * (6 + rnd(i + 4) * 14) + 1900 * 3) % 1900; ctx.globalAlpha = 0.25 + 0.25 * Math.sin(t * 2 + i); ctx.fillStyle = '#F7F1B8'; ctx.beginPath(); ctx.arc(x, y, 3 + rnd(i + 5) * 4, 0, TAU); ctx.fill(); } ctx.restore();
  if (tint) { ctx.save(); ctx.globalAlpha = tint.a; ctx.fillStyle = tint.c; ctx.fillRect(-500, -500, W + 1000, H + 1000); ctx.restore(); }
}

// ── chimp head, front view. Origin = middle of the head; about 400 wide, 460 tall at s = 1 ─────────
// o: bare 0..1 (teeth), brow 0..1 (frown), look -1..1 (eyes sideways), tilt deg, band colour, hurt 0..1
export function chimpHead(x, y, s, o = {}) {
  const bare = o.bare || 0, brow = o.brow ?? 0.4, look = o.look || 0, shake = o.shake || 0;
  ctx.save(); ctx.translate(x + Math.sin((o.t || 0) * 38) * 3 * shake, y + Math.cos((o.t || 0) * 31) * 3 * shake); ctx.scale(s, s); ctx.rotate(D(o.tilt || 0));
  // ears
  for (const sd of [-1, 1]) { piece(ELL(sd * 205, 10, 62, 72), FUR, 0.5); piece(ELL(sd * 205, 14, 40, 52), EARC, 0, false); piece(ELL(sd * 202, 18, 22, 32), '#B98068', 0, false); }
  // fur skull with tufted crown
  const sk = new Path2D(); sk.moveTo(-185, -10); sk.bezierCurveTo(-210, -150, -120, -240, 0, -250); sk.bezierCurveTo(120, -240, 210, -150, 185, -10); sk.bezierCurveTo(190, 120, 120, 230, 0, 240); sk.bezierCurveTo(-120, 230, -190, 120, -185, -10); sk.closePath();
  piece(sk, FUR, 1);
  for (let i = 0; i < 13; i++) { const a = -2.6 + i * 0.17, r = 252, bx = Math.cos(a) * r, by = Math.sin(a) * r * 0.98 - 5; piece(POLY([[bx - 18, by + 20], [bx + 4 + (i % 3) * 3, by - 36 - (i % 4) * 8], [bx + 22, by + 20]]), i % 3 ? FUR : FUR_L, 0.3, false); }
  for (let i = 0; i < 7; i++) piece(POLY([[-160 + i * 52, -170], [-146 + i * 52, -222 - (i % 3) * 12], [-124 + i * 52, -170]]), FUR_L, 0, false);
  // face mask
  const fm = new Path2D(); fm.moveTo(-135, -45); fm.bezierCurveTo(-150, -125, -60, -150, 0, -118); fm.bezierCurveTo(60, -150, 150, -125, 135, -45); fm.bezierCurveTo(165, 70, 130, 190, 0, 215); fm.bezierCurveTo(-130, 190, -165, 70, -135, -45); fm.closePath();
  piece(fm, SKINF, 0.4);
  piece(ELL(0, 118, 112, 92), SKINF_L, 0.2, false);                                                  // muzzle
  piece(ELL(0, 30, 70, 46), 'rgba(180,130,100,0.35)', 0, false);                                     // bridge of nose
  // brow ridge (heavy) that frowns
  const bz = 8 + brow * 16; for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 68, -52); ctx.rotate(sd * D(-6 - brow * 16)); piece(RR(-66, -17 - bz * 0.2, 132, 36 + bz * 0.3, 18), FUR_D, 0.5, false); ctx.restore(); }
  // eyes deep set
  for (const sd of [-1, 1]) { const ex = sd * 62, ey = -16; piece(ELL(ex, ey, 34, 24), '#7A5342', 0, false); piece(ELL(ex, ey, 24, 17), '#F2E3C4', 0, false); ctx.fillStyle = '#2A1710'; ctx.beginPath(); ctx.arc(ex + look * 8, ey, 11, 0, TAU); ctx.fill(); ctx.fillStyle = '#FFF'; ctx.beginPath(); ctx.arc(ex + look * 8 + 3, ey - 4, 3.5, 0, TAU); ctx.fill(); }
  // nostrils
  for (const sd of [-1, 1]) piece(ELL(sd * 22, 78, 13, 9, sd * 0.5), '#5C3A2C', 0, false);
  // mouth: closed line, or open with bared teeth
  if (bare < 0.05) { ctx.strokeStyle = '#4C2A22'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-70, 146); ctx.quadraticCurveTo(0, 168, 70, 146); ctx.stroke(); }
  else {
    const op = 20 + 70 * bare, mw = 62 + 30 * bare;
    const m = new Path2D(); m.moveTo(-mw, 138); m.quadraticCurveTo(0, 118, mw, 138); m.bezierCurveTo(mw * 0.9, 138 + op * 1.1, -mw * 0.9, 138 + op * 1.1, -mw, 138); m.closePath();
    piece(m, '#5A1F22', 0.3, false);
    ctx.save(); ctx.clip(m); piece(ELL(0, 138 + op * 0.85, 46, 22 + op * 0.12), '#C4636B', 0, false);           // tongue
    const tw = (mw * 2 - 8) / 6; for (let i = 0; i < 6; i++) { const cx = -mw + 4 + tw * i, big = i === 0 || i === 5; piece(RR(cx, 126, tw - 3, 22 + (big ? 14 : 0) + bare * 8, 6), '#F7F0DC', 0, false); }
    for (let i = 0; i < 5; i++) { const cx = -mw + 10 + ((mw * 2 - 20) / 5) * i; piece(RR(cx, 138 + op - 16 - (i === 1 || i === 3 ? 6 : 0), (mw * 2 - 20) / 5 - 4, 18, 5), '#EDE5CC', 0, false); }
    ctx.restore();
    ctx.strokeStyle = '#3A1F19'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-mw, 138); ctx.quadraticCurveTo(0, 118, mw, 138); ctx.stroke();
    // wrinkles of a snarl
    ctx.strokeStyle = 'rgba(70,40,30,0.5)'; ctx.lineWidth = 5; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 36, 96); ctx.quadraticCurveTo(sd * 66, 112, sd * (mw + 10), 132); ctx.stroke(); }
  }
  if (o.band) { piece(RR(-150, -150, 300, 26, 10), o.band, 0.4); }
  ctx.restore();
}

// ── walking chimp, side view, origin = ground under the hip, facing right at dir = 1 (about 330 px long) ──
// o: dir, ph (walk phase), col (fur), band (group colour paper band), bare, rear (stand and show teeth), walk 0..1
function limb(a, b, w, col) { stroke([a, b], 'rgba(40,25,10,0.28)', w + 8); stroke([a, b], 'rgba(255,248,230,0.35)', w + 4); stroke([a, b], col, w); }
export function chimpFig(x, y, s, o = {}) {
  const dir = o.dir || 1, ph = o.ph || 0, walk = o.walk ?? 1, col = o.col || FUR, colL = o.colL || FUR_L, bare = o.bare || 0, sw = Math.sin(ph) * walk;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  const bob = Math.abs(Math.sin(ph)) * 8 * walk;
  ctx.translate(0, -bob);
  const hip = [-70, -130], sh = [85, -225];
  // far limbs (darker)
  limb([sh[0] - 8, sh[1]], [sh[0] + 20 - sw * 50, -100], 36, FUR_D); limb([sh[0] + 20 - sw * 50, -100], [sh[0] + 50 - sw * 70, -14], 30, FUR_D);
  limb([hip[0], hip[1]], [hip[0] + 8 + sw * 26, -75], 40, FUR_D); limb([hip[0] + 8 + sw * 26, -75], [hip[0] - 22 + sw * 40, -10], 30, FUR_D);
  // torso hump (leans forward, back slopes up behind shoulders)
  const tr = new Path2D(); tr.moveTo(-135, -150); tr.bezierCurveTo(-135, -235, -20, -270, 60, -262); tr.bezierCurveTo(130, -254, 150, -190, 120, -140); tr.bezierCurveTo(80, -90, -60, -80, -135, -150); tr.closePath();
  ctx.save(); ctx.translate(0, -165); ctx.rotate(-0.2); ctx.translate(0, 165);
  piece(tr, col, 0.9);
  piece(ELL(70, -215, 85, 55, -0.3), colL, 0, false); piece(ELL(-20, -200, 80, 40, -0.1), colL, 0, false);   // shoulder fur, lighter
  piece(ELL(-100, -150, 55, 60), FUR_D, 0, false);                                                           // rump shade
  ctx.restore();
  // head: skull, face, brow, ear, eye
  ctx.save(); ctx.translate(165, -262);
  piece(CIR(0, 0, 64), col, 0.7);
  piece(ELL(38, 14, 44, 38, 0.1), SKINF, 0.2, false);                                               // muzzle
  piece(ELL(-26, 6, 22, 28), EARC, 0.2, false);                                                      // ear
  piece(RR(12, -26, 56, 16, 8), FUR_D, 0, false);                                                    // brow
  ctx.fillStyle = '#F2E3C4'; ctx.beginPath(); ctx.arc(34, -10, 8, 0, TAU); ctx.fill(); ctx.fillStyle = '#20120C'; ctx.beginPath(); ctx.arc(36, -10, 5, 0, TAU); ctx.fill();
  if (bare > 0.1) { piece(POLY([[48, 22], [82, 26], [76, 22 + 22 * bare], [50, 26 + 24 * bare]]), '#5A1F22', 0, false); for (let i = 0; i < 4; i++) piece(RR(52 + i * 7, 22, 5, 10, 2), '#F7F0DC', 0, false); }
  else { ctx.strokeStyle = '#4C2A22'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(52, 32); ctx.lineTo(80, 30); ctx.stroke(); }
  ctx.restore();
  // near limbs
  limb([hip[0], hip[1]], [hip[0] + 8 - sw * 26, -75], 44, col); limb([hip[0] + 8 - sw * 26, -75], [hip[0] - 22 - sw * 40, -10], 32, col);
  piece(ELL(hip[0] - 14 - sw * 40, -8, 30, 12), FUR_D, 0, false);
  limb([sh[0], sh[1]], [sh[0] + 20 + sw * 50, -100], 40, col); limb([sh[0] + 20 + sw * 50, -100], [sh[0] + 50 + sw * 70, -14], 32, col);
  piece(ELL(sh[0] + 54 + sw * 70, -10, 22, 14), FUR_D, 0, false);
  if (o.band) piece(RR(104, -218 + 0, 30, 70, 10), o.band, 0.3, false);   // paper armband on the shoulder
  ctx.restore();
}

// a crowd of walking chimps. cols = list of [x, y, scale, dir, band]
export function crowd(list, t, o = {}) {
  list.slice().sort((a, b) => a[1] - b[1]).forEach(([x, y, s, dir, band], i) => chimpFig(x, y, s, { dir, band, ph: t * (o.speed ?? 4.5) + i * 1.7, walk: o.walk ?? 1, bare: o.bare || 0 }));
}

// ── torn paper: draw a scene twice, clipped to the left and right of a jagged tear, and slide them apart ──
export function tearEdge(k = 0) { const pts = []; for (let y = -80, i = 0; y <= H + 80; y += 70, i++) pts.push([540 + (rnd(i + k) - 0.5) * 120 + Math.sin(y / 260) * 26, y]); return pts; }
export function torn(drawScene, gap, k = 0, o = {}) {
  const e = tearEdge(k);
  const clipSide = (side) => { ctx.beginPath(); if (side < 0) { ctx.moveTo(-600, -200); e.forEach(([a, b]) => ctx.lineTo(a, b)); ctx.lineTo(-600, H + 200); } else { ctx.moveTo(W + 600, -200); e.forEach(([a, b]) => ctx.lineTo(a, b)); ctx.lineTo(W + 600, H + 200); } ctx.closePath(); };
  // dark gap with a red glow
  ctx.fillStyle = o.gapCol || '#120A08'; ctx.fillRect(-100, -100, W + 200, H + 200);
  if (gap > 2) { const g = ctx.createLinearGradient(540 - gap - 60, 0, 540 + gap + 60, 0); g.addColorStop(0, 'rgba(200,50,40,0)'); g.addColorStop(0.5, `rgba(220,60,40,${0.35 * clamp(gap / 80)})`); g.addColorStop(1, 'rgba(200,50,40,0)'); ctx.fillStyle = g; ctx.fillRect(540 - gap - 60, 0, 2 * gap + 120, H); }
  for (const side of [-1, 1]) {
    ctx.save(); ctx.translate(side * gap, 0);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 30; ctx.shadowOffsetX = side * 12; clipSide(side); ctx.fillStyle = '#000'; ctx.fill(); ctx.restore();
    ctx.save(); clipSide(side); ctx.clip(); ctx.translate(-side * gap * (o.parallax ?? 0), 0); drawScene(side); ctx.restore();
    // pale torn paper edge
    ctx.save(); ctx.beginPath(); e.forEach(([a, b], i) => (i ? ctx.lineTo(a + side * 6, b) : ctx.moveTo(a + side * 6, b))); ctx.strokeStyle = '#F4ECD8'; ctx.lineWidth = 12; ctx.lineJoin = 'miter'; ctx.stroke(); ctx.restore();
    ctx.restore();
  }
}

// ── paper map card with a pin ──────────────────────────────────────────────────────────────────
export function mapCard(cx, cy, s, k = 1, o = {}) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.rotate(D(-2));
  piece(RR(-380, -330, 760, 660, 20), '#E9DCBC', 1);
  // land patches and a lake
  piece(POLY([[-330, -260], [-120, -300], [60, -250], [200, -280], [330, -200], [350, -20], [270, 120], [300, 260], [100, 290], [-60, 250], [-210, 290], [-340, 180], [-300, 0], [-350, -120]]), '#9DB27A', 0.4, false);
  piece(POLY([[-60, -60], [90, -90], [150, 10], [60, 90], [-70, 60]]), '#7BA3A0', 0.2, false);
  piece(POLY([[-250, -140], [-150, -120], [-120, -40], [-200, 0], [-270, -60]]), '#5E8A4C', 0, false);
  piece(POLY([[120, 130], [230, 150], [250, 230], [150, 250]]), '#5E8A4C', 0, false);
  ctx.save(); ctx.strokeStyle = 'rgba(80,60,40,0.45)'; ctx.setLineDash([14, 12]); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-330, 60); ctx.quadraticCurveTo(-100, 140, 160, 70); ctx.stroke(); ctx.restore();
  // pin that drops in
  const px = -170, py = -60, d = (1 - eob(clamp(k))) * -260;
  ctx.save(); ctx.translate(px, py + d); piece(CIR(0, -40, 40), '#C8322B', 0.8); piece(POLY([[-18, -20], [18, -20], [0, 44]]), '#C8322B', 0.5, false); ctx.fillStyle = '#FFF'; ctx.beginPath(); ctx.arc(0, -40, 14, 0, TAU); ctx.fill(); ctx.restore();
  ctx.restore();
}
