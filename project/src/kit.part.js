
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
