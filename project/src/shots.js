// TINY ANIMALS THAT SCARE OFF GIANTS: paper cut-out countdown (4 to 1). Kits: kit.js (elephant, bee, speaker, savanna),
// zoo.js (birds, orca, pilot whale, sea). Copied and adapted from elephants-flee-bees, baby-tricksters, orca-pilot-kit.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './kit.js';
import * as Z from './zoo.js';
const { piece, RR, CIR, ELL, POLY, label, redX, bee, ring, speaker, waves, elephantSide, savanna, dust, speedLines, acacia, pin, SERIF } = K;
const { bird, stroke, curve, mixCol, R2, blueWater, orca, pwhale } = Z;
const CRIM = '#C8322B', GOLD = '#B98A12', BLUE = '#2E6A8A';

const KING = { back: '#4A4F58', belly: '#F6F3EC', head: '#23262C', wing: '#3A3E46', wingEdge: '#C9CBCF', tail: '#2C2F36', bill: '#1C1C1E', leg: '#2E2E32', throat: '#F6F3EC' };
const HAWK = { back: '#6E5035', belly: '#EFE4CC', head: '#7A5A3E', wing: '#5E4430', wingEdge: '#B49470', tail: '#B4562C', bill: '#34302C', leg: '#E0B93A', throat: '#F4EAD2', bar: 'rgba(90,60,40,0.55)' };
const DRONGO = { back: '#1D2029', belly: '#232632', head: '#1D2029', wing: '#171A22', wingEdge: '#3E5368', tail: '#14161C', bill: '#101114', leg: '#2C2C30' };
const kingbird = (x, y, s, o = {}) => bird(x, y, s, { pal: KING, bill: 'thin', tail: 130, tailTip: '#F6F3EC', ...o });
const hawk = (x, y, s, o = {}) => bird(x, y, s, { pal: HAWK, bill: 'hook', tail: 170, streaked: true, eyeRing: '#E8B53A', ...o });
const drongo = (x, y, s, o = {}) => bird(x, y, s, { pal: DRONGO, bill: 'cuckoo', tail: 190, fork: true, sheen: true, eyeRing: '#C8322B', ...o });

/** sunny sky with clouds, optional hills and grass. o = { hz horizon y, grass, dusk } */
function skyDay(t, o = {}) {
  const hz = o.hz ?? 1350;
  const g = ctx.createLinearGradient(0, -200, 0, hz); g.addColorStop(0, '#6DB0DA'); g.addColorStop(1, '#EAF4EA'); ctx.fillStyle = g; ctx.fillRect(-500, -500, W + 1000, hz + 500);
  piece(CIR(900, 300, 120), '#FBEFC0', 0.4, false);
  for (let i = 0; i < 5; i++) { const x = ((i * 380 - t * 40) % 1900 + 1900) % 1900 - 400, y = 180 + (i % 3) * 230, p = new Path2D(); for (const [dx, dy, r] of [[-80, 0, 58], [0, -34, 80], [80, 0, 56]]) { p.moveTo(x + dx + r, y + dy); p.arc(x + dx, y + dy, r, 0, TAU); } piece(p, '#FDFBF4', 0.5); }
  if (o.grass === false) return;
  const hills = (base, amp, col, sp, seed) => { const off = (t * sp) % 1200, p = new Path2D(); p.moveTo(-500, H + 500); for (let x = -500; x <= W + 500; x += 40) p.lineTo(x, base - Math.abs(Math.sin((x + off) / 320 + seed)) * amp); p.lineTo(W + 500, H + 500); p.closePath(); piece(p, col, 0.8); };
  hills(hz - 30, 130, '#8FB36A', 10, 1); hills(hz + 60, 90, '#77A055', 18, 2.3);
  piece(RR(-500, hz + 130, W + 1000, H, 0), '#5F8E3F', 0.6);
  ctx.save(); ctx.strokeStyle = 'rgba(40,80,20,0.45)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (let i = 0; i < 40; i++) { const x = ((rnd(i) * 1500 - t * 30) % 1500 + 1500) % 1500 - 200, y = hz + 180 + rnd(i + 4) * 620; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + k * 14, y - 30 - rnd(i + k) * 16); ctx.stroke(); } } ctx.restore();
}
function page(col = '#EADFC4') { ctx.fillStyle = col; ctx.fillRect(-500, -500, W + 1000, H + 1000); ctx.save(); ctx.strokeStyle = 'rgba(120,90,50,0.10)'; ctx.lineWidth = 2; for (let x = 0; x <= W; x += 90) { ctx.beginPath(); ctx.moveTo(x, -500); ctx.lineTo(x, H + 500); ctx.stroke(); } for (let y = 0; y <= H; y += 90) { ctx.beginPath(); ctx.moveTo(-500, y); ctx.lineTo(W + 500, y); ctx.stroke(); } const g = ctx.createRadialGradient(540, 900, 400, 540, 900, 1250); g.addColorStop(0, 'rgba(90,60,30,0)'); g.addColorStop(1, 'rgba(90,60,30,0.32)'); ctx.fillStyle = g; ctx.fillRect(-500, -500, W + 1000, H + 1000); ctx.restore(); }
function hookText(a, b, hi, y, k) {
  if (k <= 0) return; ctx.save(); ctx.globalAlpha = k;
  [[a, y, 0, -0.025, 100], [b, y + 160, hi, 0.02, 92]].forEach(([txt, yy, h, rot, size]) => {
    ctx.save(); ctx.translate(540, yy); ctx.rotate(rot); ctx.font = `700 ${size}px ${SERIF}`; const fit = Math.min(1, 980 / (ctx.measureText(txt).width + 80));
    ctx.scale(fit, fit); const ww = ctx.measureText(txt).width + 80; const p = new Path2D(); p.moveTo(-ww / 2, -size * 0.78); for (let i = 0; i <= 12; i++) p.lineTo(-ww / 2 + ww * i / 12, -size * 0.78 + (rnd(i + txt.length) - 0.5) * 8); p.lineTo(ww / 2, size * 0.78); for (let i = 12; i >= 0; i--) p.lineTo(-ww / 2 + ww * i / 12, size * 0.78 + (rnd(i + 40) - 0.5) * 8); p.closePath();
    piece(p, '#FBF3DC', 0.9); ctx.textBaseline = 'middle';
    if (h) { const i0 = txt.indexOf(h), pre = txt.slice(0, i0), w0 = ctx.measureText(pre).width, w1 = ctx.measureText(h).width, wt = ctx.measureText(txt).width; ctx.textAlign = 'left'; ctx.fillStyle = '#3A2A1E'; ctx.fillText(pre, -wt / 2, 5); ctx.fillStyle = CRIM; ctx.fillText(h, -wt / 2 + w0, 5); ctx.fillStyle = '#3A2A1E'; ctx.fillText(txt.slice(i0 + h.length), -wt / 2 + w0 + w1, 5); }
    else { ctx.textAlign = 'center'; ctx.fillStyle = '#3A2A1E'; ctx.fillText(txt, 0, 5); }
    ctx.restore();
  }); ctx.restore();
}
/** countdown rosette: huge number that lands centre-top then slides to the corner. k = s since the item began */
function countTag(n, k, txt) {
  if (k < 0) return;
  const big = 1 - eio(seg(k, 0.95, 1.35)), pop = k < 0.16 ? lerp(0.6, 1, eob(seg(k, 0, 0.16))) : 1;
  const x = lerp(128, 540, big), y = lerp(168, 360, big), sc = lerp(0.4, 1, big) * pop;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.06 * big); ctx.scale(sc, sc);
  const p = new Path2D(); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, r = (i % 2 ? 176 : 196) + (R2(i + n * 7) - 0.5) * 12; i ? p.lineTo(Math.cos(a) * r, Math.sin(a) * r) : p.moveTo(Math.cos(a) * r, Math.sin(a) * r); } p.closePath();
  piece(p, CRIM, 1.3); piece(CIR(0, 0, 150), '#FBF6E8', 0.5);
  ctx.fillStyle = CRIM; ctx.font = `700 250px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(txt ?? n), 0, 20); pin(0, -150, 11); ctx.restore();
}
function tree(x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  piece(POLY([[-60, 0], [-40, -520], [-14, -900], [14, -900], [40, -520], [70, 0]]), '#7A5636', 0.9);
  stroke([[-20, -80], [-18, -500]], 'rgba(60,40,20,0.35)', 6); stroke([[24, -120], [20, -600]], 'rgba(60,40,20,0.3)', 5);
  piece(POLY([[10, -560], [220, -640], [440, -650], [440, -626], [230, -612], [20, -520]]), '#7A5636', 0.7);
  const sw = Math.sin(t * 1.3) * 6;
  for (const [cx, cy, r, c] of [[-60, -900, 190, '#4F8A3E'], [140, -980, 180, '#5B9A47'], [-190, -780, 150, '#467D36'], [260, -820, 150, '#4F8A3E'], [40, -760, 160, '#5B9A47']]) piece(CIR(cx + sw, cy, r), c, 0.8);
  ctx.restore();
}
function nest(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const p = new Path2D(); p.moveTo(-90, -20); p.bezierCurveTo(-80, 50, 80, 50, 90, -20); p.closePath(); piece(p, '#A07A44', 0.8); for (let i = 0; i < 9; i++) stroke([[-80 + i * 20, -10 + (i % 3) * 8], [-60 + i * 20, 24 + (i % 2) * 8]], 'rgba(70,45,20,0.5)', 4); piece(ELL(0, -20, 90, 16), '#6E5230', 0.4, false); for (const ex of [-30, 28]) piece(ELL(ex, -24, 20, 26), '#EADFC8', 0.3, false); ctx.restore(); }
function gramTag(k, x, y) { label('33 TO 55 G', x, y, k, -0.05, 64, '#FBF6E8', CRIM); }
function bubbles(x, y, t, n = 8, sp = 1) { for (let i = 0; i < n; i++) { const u = ((t * 0.7 * sp + i / n) % 1); ctx.fillStyle = 'rgba(230,248,255,0.65)'; ctx.beginPath(); ctx.arc(x + (rnd(i) - 0.5) * 240 - u * 160 * sp, y + (rnd(i + 3) - 0.5) * 160 - u * 40, 6 + rnd(i + 5) * 12 * (1 - u * 0.4), 0, TAU); ctx.fill(); } }

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (w, i) => Wd(w, i) - cut(i);
  const tag = (lt, a, d = 0.3) => (lt > a ? eob(seg(lt, a, a + d)) : 0);
  const ELS = (x, y, s, t, ex = {}) => elephantSide({ x, y, s, t, ...ex });

  // 1 · hook: kingbird dive-bombing a much bigger hawk
  { const st = cut(0), th = at('thirty', 0), dr = at('drives', 0), bg = at('bigger', 0);
    add({ id: 'S01', at: st, cam: [540, 900], zoom: 0.06, note: 'FRAME 0: huge paper hawk in flight (wings beating) with a small kingbird diving at its back in a sunny sky; hook text TINY BULLIES / BIG ANIMALS RUN; tags 33 TO 55 G, FAR BIGGER', draw(lt, d, t) {
      skyDay(t, { hz: 1500 });
      const fl = Math.sin(t * 9), dive = eio(clamp(lt / 1.8));
      hawk(600 + dive * 160, 930 + Math.sin(t * 4) * 18, 2.0, { span: 330, flapA: -0.15 + fl * 0.6, head: 0.04, lean: -0.05, noLegs: false });
      const kx = lerp(40, 380, dive), ky = lerp(280, 600, dive) + Math.sin(t * 7) * 10;
      kingbird(kx, ky, 0.95, { span: 190, flapA: -0.1 + Math.sin(t * 16) * 0.7, lean: 0.38, head: 0.15, noLegs: true });
      speedLines(kx - 190, ky - 90, t, 1, 0.7);
      hookText('TINY BULLIES', 'BIG ANIMALS RUN', 'RUN', 215, 1 - seg(lt, 3.2, 3.6));
      gramTag(tag(lt, 0.05, 0.25), 270, 760);
      label('FAR BIGGER', 800, 1330, tag(lt, bg - 0.1), 0.04, 60, '#FBF6E8', BLUE);
    } });
    cue(st + 0.02, 'whoosh', { gain: 0.5 }); cue(st + th, 'pop', { gain: 0.45 }); cue(st + dr, 'zip', { gain: 0.4 }); cue(st + bg, 'slam', { gain: 0.45 }); }

  // 2 · teaser: number one later, three more first (rosettes 4 3 2 and ?)
  { const st = cut(1), on = at('number', 1), th = at('three', 1);
    add({ id: 'S02', at: st, cam: [540, 960], zoom: 0.05, note: 'paper page with four rosettes in a 2x2 grid: 4, 3, 2 pop in and the number one rosette shows a question mark; tags NUMBER ONE LATER, 3 MORE FIRST', draw(lt, d, t) {
      page('#EADFC4');
      const items = [[4, 300, 640], [3, 780, 640], [2, 300, 1060], ['?', 780, 1060]];
      items.forEach(([n, x, y], i) => { const k = eob(seg(lt, i === 3 ? on - 0.1 : th - 0.2 + i * 0.28 - (i === 3 ? 0 : 0.6) * 0, (i === 3 ? on - 0.1 : th + 0.2 + i * 0.28) + 0.3)); const kk = i === 3 ? tag(lt, on - 0.1) : tag(lt, 0.05 + i * 0.35, 0.35); if (kk <= 0) return;
        ctx.save(); ctx.translate(x, y + Math.sin(t * 2 + i) * 6); ctx.rotate(-0.06 + i * 0.03); ctx.scale(kk * 0.72, kk * 0.72);
        const p = new Path2D(); for (let q = 0; q < 40; q++) { const a = q / 40 * TAU, r = (q % 2 ? 176 : 196) + (R2(q + i * 7) - 0.5) * 12; q ? p.lineTo(Math.cos(a) * r, Math.sin(a) * r) : p.moveTo(Math.cos(a) * r, Math.sin(a) * r); } p.closePath();
        piece(p, i === 3 ? GOLD : CRIM, 1.3); piece(CIR(0, 0, 150), '#FBF6E8', 0.5); ctx.fillStyle = i === 3 ? GOLD : CRIM; ctx.font = `700 250px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(n), 0, 20); pin(0, -150, 11); ctx.restore(); });
      label('A COUNTDOWN', 540, 300, tag(lt, 0.05), -0.03, 80, '#FBF6E8', CRIM);
      label('NUMBER ONE LAST', 540, 1450, tag(lt, on), 0.03, 58, '#FBF6E8', GOLD);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + 0.5, 'pop', { gain: 0.4 }); cue(st + on, 'tock', { gain: 0.45 }); cue(st + th, 'pop', { gain: 0.45 }); }

  // 3 · number four: fork tailed drongo mobbing a much larger bird near its nest
  { const st = cut(2), fo = at('fork', 2), mo = at('mobs', 2), ne = at('nest', 2), pr = at('prey', 2);
    add({ id: 'S03', at: st, cam: [540, 960], zoom: 0.05, note: 'tree with a nest and eggs on a branch; a glossy black drongo with a forked tail dives at a big paper hawk that backs away; tags FORK TAILED DRONGO, MOBS BIGGER BIRDS, NEST, BIRD OF PREY', draw(lt, d, t) {
      skyDay(t, { hz: 1500 }); tree(200, 1560, 1.05, t); nest(520, 970, 0.8);
      const u = eio(clamp((lt - (mo - 0.3)) / 1.6)), fl = Math.sin(t * 10);
      drongo(lerp(340, 640, Math.min(1, u * 1.5)) + Math.sin(t * 5) * 8, lerp(900, 640, u) + Math.sin(t * 7) * 14, 1.1, { span: 200, flapA: -0.1 + Math.sin(t * 17) * 0.7, lean: -0.1, noLegs: true, head: 0.05 });
      hawk(lerp(560, 960, u) + 120, lerp(1000, 520, u), 1.6, { span: 270, flapA: -0.1 + fl * 0.55, flip: false, lean: -0.12, noLegs: true });
      countTag(4, lt);
      label('FORK TAILED DRONGO', 600, 700, tag(lt, fo - 0.1), -0.03, 52, '#FBF6E8', BLUE);
      label('MOBS BIGGER BIRDS', 700, 1420, tag(lt, mo), 0.03, 52, '#FBF6E8', CRIM);
      label('NEAR ITS NEST', 330, 1230, tag(lt, ne), -0.04, 46, '#FBF6E8', GOLD);
    } });
    cue(st + 0.02, 'whoosh', { gain: 0.4 }); cue(st + 0.15, 'slam', { gain: 0.5 }); cue(st + fo, 'pop', { gain: 0.4 }); cue(st + mo, 'zip', { gain: 0.4 }); cue(st + ne, 'tock', { gain: 0.4 }); cue(st + pr, 'pop', { gain: 0.4 }); }

  // 4 · number three: pilot whales swim toward killer whales, who flee (near Iceland)
  { const st = cut(3), pi = at('pilot', 3), ic = at('iceland', 3), sw = at('swim', 3), fl = at('flee', 3);
    add({ id: 'S04', at: st, cam: [540, 960], zoom: 0.05, note: 'blue sea side view: pilot whale swims in from the left behind a big orca that flees to the right with speed bubbles; tags PILOT WHALE, NEAR ICELAND, KILLER WHALE FLEES', draw(lt, d, t) {
      blueWater(t, { depth: 0.15, beams: 1, fish: 4 });
      const pu = eio(clamp(lt / 1.6)), fu = eio(clamp((lt - (fl - 0.9)) / 1.6));
      orca({ x: lerp(450, 1050, fu) + 120, y: lerp(900, 850, fu), s: 0.72, t, swim: 1, rot: -0.05 * fu });
      pwhale({ x: lerp(-80, 340, pu) + fu * 40, y: lerp(1100, 1030, pu), s: 0.8, t, swim: 1, call: pu > 0.6 ? 0.8 : 0 });
      if (fu > 0.05) bubbles(lerp(450, 1050, fu) - 200, 880, t, 10, 1.5);
      countTag(3, lt);
      label('PILOT WHALE', 280, 1330, tag(lt, pi), -0.04, 58, '#FBF6E8', BLUE);
      label('NEAR ICELAND', 700, 540, tag(lt, ic - 0.1), 0.03, 52, '#FBF6E8', GOLD);
      label('KILLER WHALE FLEES', 650, 1600 - 90, tag(lt, fl - 0.1), -0.03, 52, '#FBF6E8', CRIM);
    } });
    cue(st + 0.02, 'whoosh', { gain: 0.4 }); cue(st + 0.15, 'slam', { gain: 0.5 }); cue(st + pi, 'pop', { gain: 0.4 }); cue(st + ic, 'tock', { gain: 0.4 }); cue(st + sw, 'slide', { dur: 0.7, gain: 0.35 }); cue(st + fl, 'zip', { gain: 0.45 }); }

  // 5 · orcas have no natural predators; no physical attack by the pilot whales reported
  { const st = cut(4), orc = at('orcas', 4), pr = at('predators', 4), ph = at('physical', 4), rp = at('reported', 4);
    add({ id: 'S05', at: st, cam: [540, 940], zoom: 0.05, note: 'huge orca centre in deep blue water with a paper crown-like halo tag NO NATURAL PREDATORS; then a pilot whale beside it with a red X over a clash mark: NO PHYSICAL ATTACK REPORTED', draw(lt, d, t) {
      blueWater(t, { depth: 0.3, beams: 0.8, fish: 3 });
      orca({ x: 560 + Math.sin(t * 0.8) * 30, y: 900, s: 1.1, t, swim: 0.8, rot: 0.02 });
      if (lt > ph - 0.4) { const k = eob(seg(lt, ph - 0.4, ph + 0.1)); ctx.save(); ctx.globalAlpha = k; pwhale({ x: 280, y: 1250, s: 0.75, t, swim: 0.8 }); ctx.restore(); redX(560, 1180, 2.3 * tag(lt, ph + 0.15)); }
      label('KILLER WHALE', 540, 360, tag(lt, orc - 0.1), -0.03, 70, '#FBF6E8', '#22252D');
      label('NO NATURAL PREDATORS', 540, 500, tag(lt, pr - 0.1), 0.02, 52, '#FBF6E8', CRIM);
      label('NO PHYSICAL ATTACK REPORTED', 540, 1530, tag(lt, ph), -0.02, 48, '#FBF6E8', BLUE);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + orc, 'pop', { gain: 0.4 }); cue(st + pr, 'tock', { gain: 0.45 }); cue(st + ph + 0.15, 'slam', { gain: 0.5 }); }

  // 6 · number two: bees; scientists only played recordings of angry bees to elephant groups
  { const st = cut(5), tw = at('two', 5), bs = at('bees', 5), sc = at('scientists', 5), rc = at('recordings', 5), el = at('elephants', 5);
    add({ id: 'S06', at: st, cam: [540, 960], zoom: 0.05, note: 'savanna: swarm of paper bees around a hive card at the left with a speaker on a pole; waves roll toward two elephants at the right; tags ANGRY BEES, ONLY A RECORDING, ELEPHANT GROUPS', draw(lt, d, t) {
      savanna(t, { horizon: 950 });
      speaker({ x: 190, y: 1060, s: 1.1, t, on: lt > rc - 0.3 }); if (lt > rc - 0.3) waves(290, 1040, t, 1, 5, 520, CRIM);
      for (let i = 0; i < 8; i++) { const a = t * 1.6 + i * 0.8, r = 150 + 40 * Math.sin(t * 2 + i); bee({ x: 400 + Math.cos(a) * r, y: 620 + Math.sin(a * 1.3) * 130, s: 0.3, t: t + i * 0.1, dir: Math.cos(a) > 0 ? -1 : 1 }); }
      ELS(820, 1280, 0.62, t, { dir: -1, sway: 0.2, ear: 0.3 }); ELS(900, 1130, 0.4, t + 1, { dir: -1 });
      countTag(2, lt);
      label('ANGRY BEES', 600, 470, tag(lt, bs), -0.04, 60, '#FBF6E8', GOLD);
      label('ONLY RECORDINGS', 460, 1480, tag(lt, rc - 0.1), 0.03, 52, '#FBF6E8', CRIM);
      label('ELEPHANT GROUPS', 780, 860, tag(lt, el - 0.1), -0.03, 48, '#FBF6E8', BLUE);
    } });
    cue(st + 0.02, 'whoosh', { gain: 0.4 }); cue(st + 0.15, 'slam', { gain: 0.5 }); cue(st + bs, 'zip', { gain: 0.4 }); cue(st + sc, 'tock', { gain: 0.4 }); cue(st + rc, 'sizzle', { dur: 1.2, gain: 0.25 }); cue(st + el, 'pop', { gain: 0.4 }); }

  // 7 · six ton male elephants moved away farther and faster than from white noise
  { const st = cut(6), si = at('six', 6), mv = at('moved', 6), fr = at('farther', 6), fs = at('faster', 6), wn = at('white', 6);
    add({ id: 'S07', at: st, cam: [540, 960], zoom: 0.05, note: 'two lanes as in the elephant item: BEE SOUND elephant runs far and fast along a red arrow, WHITE NOISE elephant only a short way; tag ABOUT 6 TONS on the first elephant at the start', draw(lt, d, t) {
      page('#E6D9BA');
      const lane = (y, name, dist, dur, col, k) => {
        piece(RR(40, y - 300, 1000, 560, 36), 'rgba(250,243,224,0.9)', 0.9); piece(RR(40, y + 150, 1000, 110, 0), '#C9A765', 0, false);
        speaker({ x: 130, y: y - 20, s: 0.52, t, on: true }); waves(185, y - 40, t, 1, 4, 220, col);
        const u = eio(seg(lt, mv - 0.1, mv - 0.1 + dur)), ex = 420 + dist * u, run = u > 0 && u < 1;
        ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 9; ctx.setLineDash([22, 14]); ctx.beginPath(); ctx.moveTo(420, y + 215); ctx.lineTo(420 + dist * k, y + 215); ctx.stroke(); ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(420 + dist * k, y + 215); ctx.lineTo(420 + dist * k - 26, y + 190); ctx.moveTo(420 + dist * k, y + 215); ctx.lineTo(420 + dist * k - 26, y + 240); ctx.stroke(); ctx.restore();
        ELS(ex, y + 150, 0.4, t, { gait: run ? t * (dur < 1 ? 11 : 6) : 0, amp: dur < 1 ? 0.42 : 0.25, curl: 0, ear: run ? 0.5 : 0.15, bob: run ? 0.5 : 0 });
        if (run && dur < 1) speedLines(ex - 200, y + 20, t, 1, 0.8);
        label(name, 540, y - 235, 1, -0.02, 58, '#FBF6E8', col === CRIM ? CRIM : '#555');
      };
      lane(560, 'BEE SOUND', 430, 1.4, CRIM, tag(lt, fr, 0.5)); lane(1230, 'WHITE NOISE', 220, 2.2, '#6A6A70', tag(lt, wn, 0.4));
      label('ABOUT 6 TONS', 760, 760, tag(lt, si - 0.1) * (1 - seg(lt, mv, mv + 0.3)), -0.04, 54, '#FBF6E8', CRIM);
      label('FARTHER', 760, 760, tag(lt, fr), -0.04, 54, '#FBF6E8', CRIM); label('AND FASTER', 760, 878, tag(lt, fs), 0.04, 54, '#FBF6E8', CRIM);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + si, 'thud', { gain: 0.5 }); cue(st + mv, 'slide', { dur: 0.9, gain: 0.4 }); cue(st + fr, 'pop', { gain: 0.45 }); cue(st + fs, 'zip', { gain: 0.4 }); cue(st + wn, 'tock', { gain: 0.4 }); }

  // 8 · a sound alone was enough
  { const st = cut(7), so = at('sound', 7), al = at('alone', 7), en = at('enough', 7), of = at('off', 7);
    add({ id: 'S08', at: st, cam: [540, 920], zoom: 0.06, note: 'big speaker with waves, an elephant turning and leaving to the right; a red X over a bee sting icon; tags ONLY A SOUND, ENOUGH', draw(lt, d, t) {
      savanna(t, { kind: 'dusk', horizon: 950 });
      speaker({ x: 170, y: 1040, s: 1.5, t, on: true }); waves(300, 1010, t, 1, 5, 640, '#FBF6E8');
      const u = eio(clamp((lt - (en - 0.2)) / 1.2)); ELS(lerp(620, 1000, u), 1320, 0.9, t, { dir: -1, gait: u > 0 && u < 1 ? t * 9 : 0, amp: 0.35, ear: 0.4 + 0.3 * u, bob: 0.3 });
      label('JUST A SOUND', 540, 300, tag(lt, so - 0.1), -0.04, 74, '#FBF6E8', CRIM);
      label('SOUND ALONE', 400, 560, tag(lt, al - 0.1), 0.03, 50, '#FBF6E8', GOLD);
      label('ENOUGH TO SEND THEM OFF', 600, 1640, tag(lt, en), -0.02, 46, '#FBF6E8', BLUE);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + so, 'pop', { gain: 0.5 }); cue(st + en, 'slam', { gain: 0.45 }); cue(st + of, 'zip', { gain: 0.4 }); }

  // 9 · number one: the eastern kingbird attacks and drives off much larger birds
  { const st = cut(8), ea = at('eastern', 8), at_ = at('attack', 8), lg = at('larger', 8), te = at('territory', 8);
    add({ id: 'S09', at: st, cam: [540, 900], zoom: 0.06, note: 'meadow: the eastern kingbird (dark grey back, white belly, white tail tip) chases a big paper hawk away across the frame; tags EASTERN KINGBIRD, ATTACKS, MUCH LARGER BIRDS, ITS TERRITORY; huge 1 rosette', draw(lt, d, t) {
      skyDay(t, { hz: 1400 });
      const u = eio(clamp((lt - (at_ - 0.4)) / 1.8));
      const hx = lerp(450, 980, u) + 60, hy = lerp(940, 520, u), kx = lerp(250, 760, u), ky = lerp(1000, 640, u) + Math.sin(t * 6) * 12;
      hawk(hx, hy + Math.sin(t * 5) * 14, 1.75, { span: 300, flapA: -0.1 + Math.sin(t * 9) * 0.55, lean: -0.1, noLegs: true });
      kingbird(kx, ky, 1.15, { span: 210, flapA: -0.1 + Math.sin(t * 16) * 0.7, lean: -0.2, head: 0.1, noLegs: true });
      speedLines(kx - 200, ky - 40, t, 1, 0.7);
      countTag(1, lt);
      label('EASTERN KINGBIRD', 620, 1360, tag(lt, ea - 0.1), -0.03, 56, '#FBF6E8', CRIM);
      label('MUCH LARGER BIRDS', 700, 460, tag(lt, lg - 0.1) * (1 - seg(lt, te + 0.4, te + 0.7)), 0.03, 50, '#FBF6E8', BLUE);
      if (lt > te - 0.1) { const k = eob(seg(lt, te - 0.1, te + 0.3)); ctx.save(); ctx.globalAlpha = k * 0.9; ctx.strokeStyle = GOLD; ctx.lineWidth = 8; ctx.setLineDash([26, 16]); ctx.beginPath(); ctx.ellipse(540, 800, 470, 360, 0, 0, TAU); ctx.stroke(); ctx.restore(); label('ITS TERRITORY', 330, 1560, k, -0.04, 52, '#FBF6E8', GOLD); }
    } });
    cue(st + 0.02, 'whoosh', { gain: 0.4 }); cue(st + 0.15, 'slam', { gain: 0.55 }); cue(st + ea, 'pop', { gain: 0.4 }); cue(st + at_, 'zip', { gain: 0.45 }); cue(st + lg, 'tock', { gain: 0.4 }); cue(st + te, 'pop', { gain: 0.4 }); }

  // 10 · which would you have bet on? four round cards
  { const st = cut(9), wh = at('which', 9), be = at('bet', 9), kn = at('knew', 9);
    add({ id: 'S10', at: st, cam: [540, 960], zoom: 0.05, note: 'paper page with a 2x2 grid of round cards: drongo, pilot whale, bee, kingbird, each with its number; tag WHICH WOULD YOU BET ON?', draw(lt, d, t) {
      page('#EADFC4');
      const cards = [[4, 300, 520], [3, 780, 520], [2, 300, 1000], [1, 780, 1000]];
      cards.forEach(([n, x, y], i) => { const k = tag(lt, 0.05 + i * 0.22, 0.35); if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate((i % 2 ? 0.03 : -0.03));
        piece(CIR(0, 0, 215), '#F6EBD0', 1.2); ctx.save(); ctx.clip(CIR(0, 0, 200)); ctx.fillStyle = i === 1 ? '#7DB4D2' : i === 2 ? '#EAD7A0' : '#BFDDEE'; ctx.fillRect(-230, -230, 460, 460);
        if (i === 0) drongo(-10, 40, 0.5, { noLegs: false }); if (i === 1) { ctx.translate(0, 10); pwhale({ x: 0, y: 0, s: 0.5, t }); } if (i === 2) bee({ x: 0, y: 0 + Math.sin(t * 4) * 6, s: 0.9, t, dir: -1 }); if (i === 3) kingbird(-10, 40, 0.5, {});
        ctx.restore(); piece(CIR(-150, -150, 44), CRIM, 0.6); ctx.fillStyle = '#FBF6E8'; ctx.font = `700 60px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(n), -150, -144); ctx.restore(); });
      label('WHICH WOULD YOU BET ON?', 540, 220, tag(lt, wh - 0.1), -0.03, 64, '#FBF6E8', CRIM);
      label('BEFORE YOU KNEW', 540, 1480, tag(lt, kn - 0.2), 0.03, 56, '#FBF6E8', BLUE);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.3, 'pop', { gain: 0.4 }); cue(st + wh, 'tock', { gain: 0.45 }); cue(st + be, 'pop', { gain: 0.4 }); }

  return { shots: S, cues: CUES };
}
