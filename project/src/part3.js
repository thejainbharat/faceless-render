
// ═══════════════ shots ═══════════════
function sliceView(cx, cy, z, o, over, bg = '#1E2736') {
  ctx.fillStyle = bg; ctx.fillRect(-700, -700, W + 1400, H + 1400);
  ctx.save(); view(cx, cy, z, 540, 900); boatSlice(o); if (over) over(); ctx.restore();
}
const FLOORY = 22;
function bubbleThought(x, y, s, text, sc = 1) { if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); piece(CIR(-120, 260, 18), '#FBF6E8', 0.5, false); piece(CIR(-80, 200, 28), '#FBF6E8', 0.5, false); const c = new Path2D(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.arc(Math.cos(a) * 190 * s, Math.sin(a) * 100 * s, 90 * s, 0, TAU); } piece(c, '#FBF6E8', 1); ctx.fillStyle = '#3A2A1E'; ctx.font = `700 ${56 * s}px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; text.split('\n').forEach((l, i, a) => ctx.fillText(l, 0, (i - (a.length - 1) / 2) * 62 * s)); ctx.restore(); }
function hullIcon() { oldWreck(0, 60, 0.34, {}); }
function toiletIcon() { toiletShape(0, 70, 1.5); }

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const tag = (lt, a, d = 0.3) => (lt > a ? eob(seg(lt, a, a + d)) : 0);
  const shot = (id, st, note, fn, zoom = 0.04, cam = [540, 900]) => add({ id, at: st, cam, zoom, note, draw(lt, d, t) { fn(lt, d, t, (w, i) => Wd(w, i) - st); } });
  const w0 = (w, i) => Wd(w, i);

  // ── line 0: How does a German submarine end up sunk by its own toilet? ──
  const s01 = 0, s02 = w0('sunk', 0) - 0.3;
  shot('S01', s01, 'HOOK frame 0: cut-open U-boat fills the screen, seawater already spraying from the tiny toilet cabin down onto the green batteries, green gas starting to curl up; SUNK BY A TOILET?', (lt, d, t) => {
    sliceView(0, 10, lerp(1.45, 1.6, eio(seg(lt, 0, d))), { t, spray: 1, flood: 0.25, drip: 0.8, gas: 0.45, valve: t * 5 });
    label('SUNK BY A TOILET?', 540, 215, tag(lt, 0, 0.15) || 1, -0.03, 76, '#FBF6E8', RED);
  }, 0.02);
  shot('S02', s02, 'closer on the toilet cabin: jets of seawater, the tiny toilet in front, water raining on the batteries; tag TOILET on the word', (lt, d, t, a) => {
    sliceView(-30, -20, lerp(2.2, 2.5, eio(seg(lt, 0, d))), { t: t + 1, spray: 1, flood: 0.5, drip: 1, gas: 0.6, valve: t * 6 });
    label('SUNK BY A TOILET?', 540, 215, seg(d, 0, 0) + 1, -0.03, 76, '#FBF6E8', RED);
    label('TOILET', 540, 1440, tag(lt, a('toilet', 0) - 0.1), 0.03, 70, '#FBF6E8', '#2F6FB5');
  }, 0.02);
  cue(0, 'slam', { gain: 0.5 }); cue(0.12, 'bubbles', { dur: 1.6, gain: 0.35 }); cue(s02, 'whoosh', { gain: 0.35 }); cue(w0('toilet', 0) - 0.08, 'pop', { gain: 0.5 });

  // ── line 1: U-1206, 14 April 1945, off the coast of Scotland ──
  const s03 = L(1) - 0.08, s04 = w0('and', 1) - 0.1, s05 = w0('it', 1) - 0.1;
  shot('S03', s03, 'the U-boat on a dusk sea, waves in front, the name slip U-1206 pinned over it', (lt, d, t, a) => {
    skyAndSea(t, 1000, { top: '#6E8FB5', bot: '#F0D3A0' }); piece(CIR(820, 840, 120), '#F7D58A', 0.5, false);
    uboat(lerp(380, 700, eio(seg(lt, 0, d))), 1085 + Math.sin(t * 2) * 8, 1.15, { rot: Math.sin(t * 1.6) * 0.02 }); wavesFront(t, 1130, 3);
    label('U-1206', 540, 330, tag(lt, a('U-1206', 1) - 0.1), -0.03, 92, '#FBF6E8', '#2F3A4A');
  }, 0.03);
  shot('S04', s04, 'a paper calendar page flips onto the dusk sea: 14 APRIL, then a gold ribbon with 1945', (lt, d, t, a) => {
    skyAndSea(t, 1100, { top: '#4A5E85', bot: '#D9A27A' }); wavesFront(t, 1250, 3);
    const k = eob(seg(lt, 0, 0.35)); calendarPage(540, 880 + (1 - k) * -500, 1.45 * k, 0, t);
    if (lt > a('1945', 1)) { const g = eob(seg(lt, a('1945', 1), a('1945', 1) + 0.3)); ctx.save(); ctx.translate(540, 1330); ctx.scale(g, g); const w = 380; piece(POLY([[-w, -60], [w, -60], [w - 50, 0], [w, 60], [-w, 60], [-w + 50, 0]]), GOLD, 1); ctx.fillStyle = '#3A2A1E'; ctx.font = `700 110px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('1945', 0, 6); ctx.restore(); }
  }, 0.03);
  shot('S05', s05, 'a paper map: the coast of Scotland on the left, the North Sea on the right, a red pin on Peterhead, a small boat marker offshore with a dashed ring', (lt, d, t, a) => {
    ctx.fillStyle = '#9DB4B0'; ctx.fillRect(-400, -400, W + 800, H + 800); if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = PAT; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.restore();
    ctx.strokeStyle = 'rgba(62,44,30,0.15)'; ctx.lineWidth = 2; for (let x = 0; x <= W; x += 120) { ctx.beginPath(); ctx.moveTo(x, -100); ctx.lineTo(x, 2000); ctx.stroke(); } for (let y = 0; y <= 2000; y += 130) { ctx.beginPath(); ctx.moveTo(-100, y); ctx.lineTo(1200, y); ctx.stroke(); }
    const land = POLY([[-300, -300], [600, -300], [640, 120], [560, 330], [660, 500], [590, 640], [520, 700], [590, 790], [500, 900], [430, 1010], [320, 1130], [210, 1300], [90, 1480], [-300, 1700]]); piece(land, '#DCC9A0', 1.4);
    ctx.save(); ctx.clip(land); ctx.fillStyle = 'rgba(126,139,90,0.45)'; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.ellipse(120 + R2(i) * 300, 150 + i * 190, 120, 70, 0.4, 0, TAU); ctx.fill(); } ctx.restore();
    const k = tag(lt, a('coast', 1) - 0.3, 0.3); label('SCOTLAND', 240, 560, tag(lt, a('Scotland', 1) - 0.2), -0.05, 92, '#F3E9D2', '#3A2A1E');
    ctx.save(); ctx.translate(780, 780); ctx.rotate(Math.sin(t * 2) * 0.03); ctx.strokeStyle = RED; ctx.lineWidth = 8; ctx.setLineDash([22, 14]); ctx.beginPath(); ctx.arc(0, 0, 130 + 10 * Math.sin(t * 3), 0, TAU); ctx.stroke(); ctx.setLineDash([]); uboat(0, 0, 0.19); ctx.restore();
    stroke([[560, 700], [680, 740]], RED, 6);
    pinTag(520, 700, 0.7 * eob(seg(lt, 0.1, 0.4))); label('PETERHEAD', 520, 520, k, -0.04, 64, '#FBF6E8', RED); label('NORTH SEA', 800, 1180, tag(lt, 0.6), 0.04, 56, '#FBF6E8', '#2F6FB5');
  }, 0.04);
  cue(s03, 'whoosh', { gain: 0.35 }); cue(w0('U-1206', 1) - 0.1, 'pop', { gain: 0.4 }); cue(s04, 'slam', { gain: 0.45 }); cue(w0('1945', 1), 'tock', { gain: 0.5 }); cue(s05, 'slide', { dur: 0.6, gain: 0.35 }); cue(w0('coast', 1) - 0.3, 'pop', { gain: 0.4 });

  // ── line 2: the captain used the toilet without asking the trained crewman ──
  const s06 = L(2) - 0.08, s07 = w0('used', 2) - 0.08, s08 = w0('asking', 2) - 0.1;
  shot('S06', s06, 'inside the boat the captain walks along the deck toward the tiny toilet cabin; tag THE STORY GOES', (lt, d, t, a) => {
    const px = lerp(-330, 40, eio(seg(lt, 0, d)));
    sliceView(lerp(-250, -40, seg(lt, 0, d)), -40, 2.3, { t, flood: 0 }, () => person({ kind: 'captain', x: px, y: FLOORY, s: 0.72, dir: 1, walk: t * 7, arm: 6 }));
    label('THE STORY GOES...', 540, 230, tag(lt, 0.1), -0.03, 70, '#FBF6E8', '#3A2A1E'); label('THE CAPTAIN', 540, 1440, tag(lt, a('captain', 2) - 0.1), 0.03, 64, '#FBF6E8', '#26324A');
  }, 0.02);
  shot('S07', s07, 'close on the captain turning the red valve wheel beside the toilet; tag USED THE TOILET', (lt, d, t, a) => {
    sliceView(20, -80, lerp(2.5, 2.9, eio(seg(lt, 0, d))), { t, valve: lt * 3 }, () => person({ kind: 'captain', x: 222, y: FLOORY, s: 0.78, dir: -1, arm: 70 + 8 * Math.sin(lt * 5) }));
    label('USED THE TOILET', 540, 230, tag(lt, a('toilet', 2) - 0.1), -0.03, 66, '#FBF6E8', '#2F6FB5');
  }, 0.02);
  shot('S08', s08, 'both men in the cabin: the trained crewman with a wrench stands aside, ignored, a red question mark above him; tags WITHOUT ASKING, THE CREWMAN, TRAINED', (lt, d, t, a) => {
    sliceView(-20, -60, 2.0, { t, valve: lt * 2 }, () => { person({ kind: 'crew', x: -250, y: FLOORY, s: 0.74, dir: 1, arm: 30, tool: wrench }); person({ kind: 'captain', x: 230, y: FLOORY, s: 0.74, dir: -1, arm: 68 }); ctx.save(); ctx.translate(-250, -330 - 30 * Math.sin(t * 3) * 0); bigQ(0, -30, 0.3 * eob(seg(lt, 0.2, 0.5)), -0.1); ctx.restore(); });
    label('WITHOUT ASKING', 540, 230, tag(lt, a('asking', 2) - 0.2), -0.03, 66, '#FBF6E8', RED); label('TRAINED CREWMAN', 540, 1440, tag(lt, a('crewman', 2) - 0.1), 0.03, 60, '#FBF6E8', '#566672');
  }, 0.02);
  cue(s06, 'whoosh', { gain: 0.3 }); cue(w0('captain', 2), 'pop', { gain: 0.4 }); cue(s07, 'tock', { gain: 0.5 }); cue(w0('toilet', 2) - 0.1, 'pop', { gain: 0.4 }); cue(s08, 'whoosh', { gain: 0.3 }); cue(w0('crewman', 2) - 0.1, 'pop', { gain: 0.4 });

  // ── line 3: something went wrong, seawater flooding in ──
  const s09 = L(3) - 0.08, s10 = w0('seawater', 3) - 0.1;
  shot('S09', s09, 'the valve wheel spins loose and jets of seawater burst across the cabin; tag SOMETHING WENT WRONG', (lt, d, t, a) => {
    sliceView(-20, -90, 2.4, { t, spray: eo(seg(lt, 0.05, 0.4)), flood: 0.2 * seg(lt, 0.3, d), valve: lt * 14 * (1 - 0.0) }, () => { });
    label('SOMETHING WENT WRONG', 540, 230, tag(lt, 0.1), -0.03, 62, '#FBF6E8', RED);
  }, 0.03);
  shot('S10', s10, 'pulled back: the cabin fills with seawater as the jets keep pouring; tag SEAWATER', (lt, d, t, a) => {
    sliceView(-40, 0, lerp(1.9, 1.55, eio(seg(lt, 0, d))), { t: t + 2, spray: 1, flood: lerp(0.35, 0.95, seg(lt, 0, d)), drip: seg(lt, 0.8, d), valve: t * 10 });
    label('SEAWATER FLOODING IN', 540, 230, tag(lt, 0.1), -0.03, 62, '#FBF6E8', '#2F6FB5');
  }, 0.02);
  cue(s09, 'slam', { gain: 0.5 }); cue(s09 + 0.1, 'bubbles', { dur: 1.8, gain: 0.35 }); cue(s10, 'whoosh', { gain: 0.3 }); cue(s10 + 0.5, 'plop', { gain: 0.4 });

  // ── line 4: batteries under the toilet, water gets in, chlorine gas ──
  const s11 = L(4) - 0.08, s12 = w0('so', 4) - 0.1, s13 = w0('chlorine', 4) - 0.1;
  shot('S11', s11, 'wide on the cut-away: the cabin above, the row of green batteries directly below it; tags BATTERIES and an arrow UNDER THE TOILET', (lt, d, t, a) => {
    sliceView(-110, 60, lerp(1.35, 1.55, eio(seg(lt, 0, d))), { t, flood: 0.55, spray: 0.3, valve: t * 4 }, () => { const k = tag(lt, a('under', 4) - 0.1); if (k > 0) { ctx.save(); ctx.globalAlpha = k; stroke([[-5, -250], [-5, 80]], '#C8322B', 10); stroke([[-35, 50], [-5, 90], [25, 50]], '#C8322B', 10); ctx.restore(); } });
    label('BATTERIES', 300, 1430, tag(lt, a('batteries', 4) - 0.1), -0.04, 64, '#FBF6E8', '#3F7F36'); label('RIGHT UNDER THE TOILET', 540, 230, tag(lt, a('under', 4) - 0.1), 0.03, 56, '#FBF6E8', '#2F6FB5');
  }, 0.02);
  shot('S12', s12, 'the water pours through the floor onto the batteries, sparks flicker; tag WATER GETS IN', (lt, d, t, a) => {
    sliceView(-30, 100, lerp(2.0, 2.3, eio(seg(lt, 0, d))), { t: t + 3, flood: 0.8, drip: 1, sparks: lt > 0.5, spray: 0.4 });
    label('WATER GETS IN', 540, 230, tag(lt, 0.05), -0.03, 70, '#FBF6E8', '#2F6FB5');
  }, 0.02);
  shot('S13', s13, 'green chlorine gas billows out of the battery room and fills the boat; hazard slip CHLORINE GAS', (lt, d, t, a) => {
    sliceView(0, 20, lerp(1.9, 1.35, eio(seg(lt, 0, d))), { t: t + 1, flood: 0.8, drip: 0.6, gas: eo(seg(lt, 0, 0.6)) * 1.4, sparks: lt < 0.8 });
    ctx.save(); ctx.fillStyle = 'rgba(111,194,74,0.18)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    label('CHLORINE GAS', 540, 230, tag(lt, 0.05), -0.03, 76, '#F1F6D8', '#3F7F36');
  }, 0.02);
  cue(s11, 'whoosh', { gain: 0.3 }); cue(w0('batteries', 4) - 0.1, 'pop', { gain: 0.4 }); cue(w0('under', 4) - 0.1, 'tock', { gain: 0.45 }); cue(s12, 'plop', { gain: 0.45 }); cue(s12 + 0.5, 'sizzle', { dur: 1.2, gain: 0.35 }); cue(s13, 'inhale', { dur: 1.2, gain: 0.45 }); cue(s13 + 0.3, 'pop', { gain: 0.4 });

  // ── line 5: had to surface; British aircraft found it and bombed it ──
  const s14 = L(5) - 0.08, s15 = w0('and', 5) - 0.1 + 0.0, s16 = w0('bombed', 5) - 0.2;
  shot('S14', s14, 'the whole boat tilts up out of the deep, bubbles streaming, light from the surface above; tag HAD TO SURFACE', (lt, d, t, a) => {
    deepSea(t, { top: '#4BA3C9', bot: '#0D2B4A' }); const k = eio(seg(lt, 0, d)); uboat(540, lerp(1500, 760, k), 1.0, { rot: lerp(-0.2, -0.5, k) - 0.25 }); bubblesUp(300, lerp(1500, 760, k), t, 12, 120); bubblesUp(780, lerp(1400, 700, k), t + 0.4, 10, 120);
    label('HAD TO SURFACE', 540, 230, tag(lt, a('surface', 5) - 0.4), -0.03, 70, '#FBF6E8', '#2F6FB5');
  }, 0.03);
  shot('S15', s15, 'surface at dusk: the boat on the waves, a paper British aircraft with roundel flies in from the left; tag BRITISH AIRCRAFT', (lt, d, t, a) => {
    skyAndSea(t, 1050, { top: '#6C86AC', bot: '#EBC79B' }); uboat(600, 1135 + Math.sin(t * 2) * 8, 1.0, { rot: 0.02 }); wavesFront(t, 1180, 3);
    plane(lerp(-300, 560, eio(seg(lt, 0, d + 0.2))), lerp(560, 520, seg(lt, 0, d)), 1.15, 0.06, t); label('BRITISH AIRCRAFT', 540, 230, tag(lt, a('British', 5) - 0.1), -0.03, 66, '#FBF6E8', '#2E5AA0');
  }, 0.03);
  shot('S16', s16, 'bombs tumble from the aircraft and big white splashes burst around the boat; tag BOMBED', (lt, d, t, a) => {
    skyAndSea(t, 1050, { top: '#6C86AC', bot: '#EBC79B' }); uboat(600, 1135 + Math.sin(t * 5) * 6, 1.0, { rot: 0.02 }); wavesFront(t, 1180, 3);
    plane(lerp(560, 1300, eio(seg(lt, 0, d + 0.6))), 500, 1.15, -0.04, t);
    for (let i = 0; i < 3; i++) { const b0 = i * 0.18, f = seg(lt, b0, b0 + 0.45); if (f > 0 && f < 1) bomb(lerp(520, 300 + i * 260, f), lerp(560, 1160, f * f), 1.2 + f * 0.6, 0.9); if (f >= 1) splash(300 + i * 260, 1170, seg(lt, b0 + 0.45, b0 + 1.1), 1.0); }
    label('BOMBED', 540, 230, tag(lt, 0.1), -0.03, 84, '#FBF6E8', RED);
  }, 0.03);
  cue(s14, 'whoosh', { gain: 0.3 }); cue(s14 + 0.3, 'bubbles', { dur: 1.6, gain: 0.35 }); cue(s15, 'whoosh', { gain: 0.35 }); cue(w0('British', 5) - 0.1, 'pop', { gain: 0.4 }); cue(s16 + 0.35, 'thud', { gain: 0.5 }); cue(s16 + 0.6, 'slam', { gain: 0.4 });

  // ── line 6: captain destroyed the secret material, the boat was scuttled ──
  const s17 = L(6) - 0.08, s18 = w0('and', 6) - 0.1 + 0.08;
  shot('S17', s17, 'a warm desk: papers stamped SECRET, ripped in half and flung apart; tags SECRET MATERIAL', (lt, d, t, a) => {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8A6A4A'); g.addColorStop(1, '#5A4230'); ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, H + 800); if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = PAT; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.restore();
    const rip = seg(lt, a('destroyed', 6) - 0.1, a('destroyed', 6) + 0.9);
    for (let i = 0; i < 5; i++) { const bx = 250 + i * 145, by = 780 + (i % 2) * 90 + Math.sin(t + i) * 4, rot = -0.3 + i * 0.15; if (rip < 0.05) sheetPaper(bx, by, rot, 1.35 - (i % 2) * 0.1, 7); else { for (const sd of [-1, 1]) { ctx.save(); ctx.translate(bx + sd * rip * (120 + i * 30), by + rip * rip * 420 + (i % 2) * 20); ctx.rotate(rot + sd * rip * 1.6); ctx.globalAlpha = 1 - rip * 0.4; ctx.beginPath(); ctx.rect(sd < 0 ? -300 : 0, -300, 300, 600); ctx.clip(); ctx.translate(-bx, -by); ctx.translate(bx, by); sheetPaper(0, 0, 0, 1.35 - (i % 2) * 0.1, 7); ctx.restore(); } } }
    stamp('SECRET', 540, 760 - 60 * (1 - eob(seg(lt, 0.1, 0.4))), eob(seg(lt, 0.1, 0.4)) * (1 - 0.0), -0.14, RED, 140);
    label('DESTROYED', 540, 230, tag(lt, a('destroyed', 6) - 0.1), -0.03, 70, '#FBF6E8', RED); label('THE SECRET MATERIAL', 540, 1440, tag(lt, a('secret', 6) - 0.1), 0.03, 58, '#FBF6E8', '#3A2A1E');
  }, 0.03);
  shot('S18', s18, 'the boat slips stern first under the waves, bubbles rising, the surface closing over it; tag SCUTTLED', (lt, d, t, a) => {
    const k = eio(seg(lt, 0, d + 0.4)); skyAndSea(t, 1000, { top: '#5C6F96', bot: '#C9A184' });
    ctx.save(); ctx.beginPath(); ctx.rect(-400, 0, W + 800, 1130 + 20 * Math.sin(t)); ctx.restore();
    uboat(560 - k * 40, lerp(1090, 1520, k), 1.0, { rot: lerp(0.02, 0.38, k) }); wavesFront(t, lerp(1150, 1110, k), 3); bubblesUp(300, 1150, t, 14, 200, k);
    label('SCUTTLED', 540, 230, tag(lt, a('scuttled', 6) - 0.3), -0.03, 84, '#FBF6E8', '#3A2A1E');
  }, 0.03);
  cue(s17, 'slam', { gain: 0.45 }); cue(w0('destroyed', 6) + 0.1, 'zip', { gain: 0.5 }); cue(w0('secret', 6) - 0.1, 'pop', { gain: 0.4 }); cue(s18, 'whoosh', { gain: 0.3 }); cue(w0('scuttled', 6) - 0.2, 'bubbles', { dur: 1.4, gain: 0.35 });

  // ── line 7: four men died, forty six survived ──
  const s19 = L(7) - 0.08;
  shot('S19', s19, 'fifty paper crew figures in rows; four turn grey with red crosses, forty six stay in colour; numbers 4 and 46', (lt, d, t, a) => {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2C3E5C'); g.addColorStop(1, '#16233A'); ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, H + 800); if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = PAT; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.restore();
    const died = tag(lt, a('died', 7) - 0.05, 0.25), surv = tag(lt, a('forty', 7) - 0.05, 0.3);
    for (let i = 0; i < 50; i++) { const col = i % 10, row = Math.floor(i / 10), x = 135 + col * 87, y = 560 + row * 170, dead = i < 4 && died > 0; const pop = eob(seg(lt, 0.02 + i * 0.006, 0.3 + i * 0.006)); personIcon(x, y + (i >= 4 ? -surv * 6 * Math.sin(t * 4 + i) * 0 : 0), 1.1 * pop, '#D9A93A', { dead }); if (dead) redX(x, y - 10, 0.5 * died); }
    label('4', 270, 330, died, -0.05, 150, '#FBF6E8', RED); label('DIED', 270, 440, died, -0.03, 50, '#FBF6E8', RED); label('46', 780, 330, surv, 0.04, 150, '#FBF6E8', '#3F7F36'); label('SURVIVED', 780, 440, surv, 0.03, 50, '#FBF6E8', '#3F7F36');
  }, 0.03);
  cue(s19, 'whoosh', { gain: 0.3 }); cue(w0('died', 7) - 0.05, 'thud', { gain: 0.5 }); cue(w0('forty', 7) - 0.05, 'pop', { gain: 0.45 });

  // ── line 8: only the version everybody tells ──
  const s20 = L(8) - 0.08;
  shot('S20', s20, 'a paper poster of the toilet story pinned on a wall; it peels away and falls, leaving a dark wall with a question mark; tag ONLY ONE VERSION', (lt, d, t, a) => {
    ctx.fillStyle = '#26303F'; ctx.fillRect(-400, -400, W + 800, H + 800); if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = PAT; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.restore();
    const f = eio(seg(lt, a('only', 8) - 0.1, a('only', 8) + 0.7)); bigQ(540, 800, 1.5 * f, 0.1 * Math.sin(t * 1.5), '#F2C14E');
    versionCard(540 + f * 120, 840 + f * f * 1200, f * 0.7, 1.55, 'THE TOILET STORY', toiletIcon);
    label('ONLY ONE VERSION', 540, 230, tag(lt, a('version', 8) - 0.3), -0.03, 66, '#FBF6E8', '#3A2A1E');
  }, 0.03);
  cue(s20, 'slam', { gain: 0.4 }); cue(w0('only', 8), 'slide', { dur: 0.8, gain: 0.4 }); cue(w0('version', 8) - 0.3, 'pop', { gain: 0.4 });

  // ── line 9: the wreck turned up; a survey suggests it ran into an older wreck ──
  const s21 = L(9) - 0.08, s22 = w0('survey', 9) - 0.12, s23 = w0('leak', 9) - 0.1, s24 = w0('ran', 9) - 0.1, s25 = w0('older', 9) - 0.1;
  shot('S21', s21, 'the seabed in dark green water: the rusty wreck of the U-boat lies on the sand, light shafts from above; tags THE WRECK, SEABED', (lt, d, t, a) => {
    deepSea(t, { top: '#2A6F8E', bot: '#0A2338' }); seabed(1230, t); uboat(520, 1180, 1.0, { rot: 0.1, rust: 1, crack: true }); for (let i = 0; i < 7; i++) piece(ELL(100 + i * 140, 1240 + (i % 2) * 20, 50, 24), '#6E7E58', 0.3, false);
    label('THE WRECK', 540, 230, tag(lt, a('wreck', 9) - 0.1), -0.03, 76, '#FBF6E8', '#6B5A44'); label('ON THE SEABED', 540, 1440, tag(lt, a('seabed', 9) - 0.1), 0.03, 56, '#FBF6E8', '#2F6FB5');
  }, 0.05);
  shot('S22', s22, 'a survey ship on the surface sends sonar beams down; the beam sweeps along the seabed and outlines two wrecks; tag A SURVEY', (lt, d, t, a) => {
    deepSea(t, { top: '#4F9CC0', bot: '#0A2338' }); seabed(1300, t); const sx = lerp(300, 780, eio(seg(lt, 0, d))); piece(RR(-400, 380, W + 800, 40, 0), 'rgba(200,235,255,0.7)', 0, false);
    uboat(330, 1250, 0.62, { rot: 0.1, rust: 1 }); oldWreck(790, 1250, 0.5, { glow: 0.5 + 0.5 * Math.sin(t * 6) });
    sonarShip(sx, 330, 1.1, t); sonarBeam(sx, 400, 220, 880, t, 1);
    label('A SURVEY OF THE SITE', 540, 190, tag(lt, a('survey', 9) - 0.1), -0.03, 60, '#FBF6E8', '#2F6FB5');
  }, 0.03);
  shot('S23', s23, 'close on the seabed: the boat glides toward an older wooden-ribbed wreck lying ahead; tags MAYBE, THE LEAK', (lt, d, t, a) => {
    deepSea(t, { top: '#2F7FA3', bot: '#0A2338' }); seabed(1260, t); oldWreck(830, 1170, 1.0, {});
    const k = eio(seg(lt, 0, d)); uboat(lerp(60, 330, k), 1090, 0.9, { rot: 0.0, rust: 0.3 }); bubblesUp(lerp(60, 330, k) - 300, 1100, t, 6, 80, 0.7);
    label('MAYBE...', 300, 230, tag(lt, a('may', 9) - 0.15), -0.04, 80, '#FBF6E8', '#6B5A44');
  }, 0.04);
  shot('S24', s24, 'the boat bumps into the older wreck: a shudder, bubbles pouring out of its bow, a thin leak; tag RAN INTO IT', (lt, d, t, a) => {
    deepSea(t, { top: '#2F7FA3', bot: '#0A2338' }); const hit = seg(lt, 0.1, 0.25), rec = seg(lt, 0.25, 0.9); const shake = Math.sin(lt * 60) * 8 * (1 - seg(lt, 0.1, 0.5)) * hit;
    ctx.save(); view(560, 1150, lerp(1.0, 1.3, eio(seg(lt, 0, d))), 540, 980); seabed(1260, t); oldWreck(830 + shake * 0.6, 1170, 1.0, {}); uboat(lerp(330, 360, hit) - rec * 40 + shake, 1090, 0.9, { rust: 0.3, crack: lt > 0.2 }); bubblesUp(640, 1090, t, 14, 120, hit); ctx.restore();
    burst(lerp(0, 1, 1) * 760, 1090, 0.8 * eob(seg(lt, 0.08, 0.3)) * (1 - seg(lt, 0.4, 0.7)), '#FBF6E8', lt * 3);
    label('RAN INTO IT', 540, 230, tag(lt, 0.05), -0.03, 80, '#FBF6E8', RED);
  }, 0.03);
  shot('S25', s25, 'the older wreck lit up gold with a dashed ring around both wrecks; tags OLDER WRECK and SAME SPOT', (lt, d, t, a) => {
    deepSea(t, { top: '#2F7FA3', bot: '#0A2338' }); seabed(1260, t); oldWreck(700, 1120, 1.05, { glow: 0.6 + 0.4 * Math.sin(t * 5) }); uboat(330, 1180, 0.55, { rot: 0.12, rust: 0.7 });
    const r = tag(lt, a('same', 9) - 0.2); if (r > 0) { ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 9; ctx.setLineDash([26, 16]); ctx.beginPath(); ctx.ellipse(560, 1150, 480 * r, 300 * r, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
    label('OLDER WRECK', 540, 230, tag(lt, a('older', 9) - 0.05), -0.03, 74, '#FBF6E8', '#6B5A44'); label('SAME SPOT', 540, 1440, r, 0.03, 66, '#FBF6E8', RED);
  }, 0.03);
  cue(s21, 'whoosh', { gain: 0.3 }); cue(w0('wreck', 9) - 0.1, 'thud', { gain: 0.4 }); cue(s22, 'sparkle', { dur: 1.2, gain: 0.35 }); cue(s23, 'whoosh', { gain: 0.3 }); cue(w0('may', 9) - 0.15, 'pop', { gain: 0.4 }); cue(s24 + 0.1, 'slam', { gain: 0.55 }); cue(s24 + 0.3, 'bubbles', { dur: 1.2, gain: 0.35 }); cue(s25, 'pop', { gain: 0.4 }); cue(w0('same', 9) - 0.2, 'tock', { gain: 0.5 });

  // ── line 10: a third version, the captain thought the war was lost and caused the leak on purpose ──
  const s26 = L(10) - 0.08, s27 = w0('where', 10) - 0.12, s28 = w0('caused', 10) - 0.12;
  shot('S26', s26, 'three paper cards fan out: THE TOILET, OLDER WRECK, then a third card flips in showing a big question mark; tag A THIRD VERSION', (lt, d, t, a) => {
    ctx.fillStyle = '#26303F'; ctx.fillRect(-400, -400, W + 800, H + 800); if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = PAT; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.restore();
    const k1 = eob(seg(lt, 0, 0.35)), k2 = eob(seg(lt, 0.2, 0.55)), k3 = eob(seg(lt, a('third', 10) - 0.1, a('third', 10) + 0.4));
    versionCard(210 - (1 - k1) * 600, 880, -0.16, 0.82 * k1, 'THE TOILET', () => { ctx.scale(0.9, 0.9); toiletShape(0, 70, 1.5); });
    versionCard(540, 960 + (1 - k2) * 700, 0.0, 0.82 * k2, 'OLDER WRECK', () => { ctx.scale(0.9, 0.9); hullIcon(); });
    ctx.save(); ctx.translate(860, 880); ctx.scale(Math.max(0.02, Math.abs(Math.cos((1 - k3) * Math.PI / 2))), 1); versionCard(0, 0, 0.16, 0.82 * (k3 > 0.01 ? 1 : 0), 'A THIRD ONE', () => bigQ(0, 0, 0.55, 0, '#C8322B'), '#FBF6E8'); ctx.restore();
    label('A THIRD VERSION', 540, 230, tag(lt, a('third', 10) - 0.1), -0.03, 70, '#FBF6E8', '#3A2A1E');
  }, 0.03);
  shot('S27', s27, 'dim control room: the captain stares ahead, a thought cloud above him reads WAR LOST; tag THOUGHT THE WAR WAS LOST', (lt, d, t, a) => {
    sliceView(-120, -80, 2.0, { t, flood: 0 }, () => { person({ kind: 'captain', x: -110, y: FLOORY, s: 0.78, dir: 1, arm: 4 }); }); ctx.save(); ctx.fillStyle = 'rgba(8,12,24,0.45)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    bubbleThought(640, 520, 1, 'THE WAR\nIS LOST', eob(seg(lt, a('thought', 10) - 0.1, a('thought', 10) + 0.4)));
    label('THE CAPTAIN THOUGHT...', 540, 230, tag(lt, a('captain', 10) - 0.1), -0.03, 58, '#FBF6E8', '#26324A');
  }, 0.02);
  shot('S28', s28, 'close on the captain turning the valve wheel himself and the water starting to jet; tag ON PURPOSE?', (lt, d, t, a) => {
    sliceView(40, -90, lerp(2.4, 2.8, eio(seg(lt, 0, d))), { t, valve: lt * 6, spray: eo(seg(lt, 0.5, 0.9)), flood: 0.1 * seg(lt, 0.8, d) }, () => person({ kind: 'captain', x: 222, y: FLOORY, s: 0.78, dir: -1, arm: 72 }));
    label('ON PURPOSE?', 540, 230, tag(lt, a('purpose', 10) - 0.35), -0.03, 84, '#FBF6E8', RED);
  }, 0.02);
  cue(s26, 'whoosh', { gain: 0.3 }); cue(s26 + 0.2, 'slide', { dur: 0.5, gain: 0.3 }); cue(w0('third', 10) - 0.1, 'boing', { gain: 0.4 }); cue(s27, 'heartbeat', { gain: 0.35 }); cue(w0('thought', 10) - 0.1, 'pop', { gain: 0.4 }); cue(s28, 'whoosh', { gain: 0.3 }); cue(s28 + 0.5, 'plop', { gain: 0.4 }); cue(w0('purpose', 10) - 0.3, 'slam', { gain: 0.45 });

  // ── line 11: did a toilet sink U-1206, or did something on the seabed get there first? ──
  const s29 = L(11) - 0.08, s30 = w0('or', 11) - 0.2 + 0.0;
  shot('S29', s29, 'split screen: above, the toilet cabin spraying; below, the old wreck on the seabed; a big question mark on the seam; tags TOILET, U-1206', (lt, d, t, a) => {
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 960); ctx.clip(); ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, 960); ctx.save(); ctx.translate(520, 560); ctx.scale(1.0, 1.0); view(-20, -60, 2.3, 0, 0); boatSlice({ t, spray: 1, flood: 0.3, drip: 0.5, valve: t * 5 }); ctx.restore(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(0, 960, W, 960); ctx.clip(); deepSea(t, { top: '#2F7FA3', bot: '#0A2338' }); seabed(1460, t); oldWreck(560, 1400, 0.95, { glow: 0.3 + 0.3 * Math.sin(t * 4) }); ctx.restore();
    ctx.fillStyle = '#FBF6E8'; ctx.fillRect(0, 950, W, 20); bigQ(540, 960, 0.8 * eob(seg(lt, 0.1, 0.5)), 0.08 * Math.sin(t * 3), '#F2C14E');
    label('THE TOILET', 300, 250, tag(lt, a('toilet', 11) - 0.1), -0.04, 56, '#FBF6E8', '#2F6FB5'); label('SOMETHING ON THE SEABED', 540, 1450, tag(lt, 0.3), 0.03, 48, '#FBF6E8', '#6B5A44');
  }, 0.02);
  shot('S30', s30, 'the camera dives down to the seabed: the lit older wreck waiting in the dark, the U-boat sinking toward it, a big question mark landing; tag GOT THERE FIRST?', (lt, d, t, a) => {
    const z = eio(seg(lt, 0, d)); deepSea(t, { top: '#1D5C7E', bot: '#06121F' }); ctx.save(); view(540, lerp(700, 1150, z), lerp(0.9, 1.25, z), 540, 900); seabed(1330, t); oldWreck(600, 1230, 1.05, { glow: 0.5 + 0.4 * Math.sin(t * 5) }); uboat(300 + z * 100, lerp(800, 1100, z), 0.7, { rot: 0.2, rust: 0.2 }); ctx.restore();
    label('GOT THERE FIRST?', 540, 230, tag(lt, a('there', 11) - 0.2), -0.03, 80, '#FBF6E8', RED); bigQ(540, 760, 1.0 * eob(seg(lt, a('first', 11) - 0.1, a('first', 11) + 0.35)), -0.05, '#F2C14E');
  }, 0.02);
  cue(s29, 'whoosh', { gain: 0.3 }); cue(w0('toilet', 11) - 0.1, 'pop', { gain: 0.4 }); cue(s29 + 0.4, 'heartbeat', { gain: 0.3 }); cue(s30, 'whoosh', { gain: 0.35 }); cue(s30 + 0.5, 'bubbles', { dur: 1.4, gain: 0.3 }); cue(w0('first', 11) - 0.1, 'boing', { gain: 0.4 });

  return { shots: S, cues: CUES };
}
