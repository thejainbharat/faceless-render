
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
  for (let i = 0; i < 16; i++) { const ph = (t * 0.32 + R2(i * 7)) % 1, cx = lerp(x0, x1, R2(i)) + Math.sin(t * 1.6 + i * 2) * 26, cy = y - ph * h, r = (60 + R2(i + 1) * 60) * (0.5 + ph); ctx.save(); ctx.globalAlpha = Math.min(1, k) * 0.5 * Math.sin(Math.min(1, ph * 1.2) * Math.PI); ctx.fillStyle = i % 3 ? '#9BE05A' : '#C6EE86'; ctx.beginPath(); for (let j = 0; j < 12; j++) { const a = j / 12 * TAU, rr = r * (0.8 + 0.3 * Math.sin(j * 3 + i + t * 2)); j ? ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : ctx.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.restore(); }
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
function versionCard(x, y, rot, sc, title, icon, col = '#FBF6E8', border = '#3A2A1E') { if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); piece(RR(-210, -300, 420, 600, 18), col, 1.2); ctx.strokeStyle = border; ctx.lineWidth = 6; ctx.strokeRect(-190, -280, 380, 560); ctx.font = `700 48px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = border; ctx.fillText(title, 0, -230); stroke([[-150, -190], [150, -190]], border, 4); ctx.save(); ctx.translate(0, 30); icon(); ctx.restore(); ctx.restore(); }
