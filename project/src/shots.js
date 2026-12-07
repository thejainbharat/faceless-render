// #1 SPLIT IN TWO: the Ngogo chimpanzee community that split in two. Paper cut-out, dark jungle, western = red band, central = blue band.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { piece, RR, CIR, ELL, POLY, pin, label, stroke, plain, D, SERIF } from './paper.js';
import { jungle, chimpHead, chimpFig, crowd, torn, mapCard, WEST, CENT, FUR, SKINF } from './chimp.js';

// ── small helpers ───────────────────────────────────────────────────────────────────────────────────
const RED = '#C8322B', GOLD = '#C8952F', CREAM = '#FBF6E8', INK = '#3A2A1E';
function ribbon(text, x, y, sc = 1, rot = -0.03) {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.font = `700 74px ${SERIF}`;
  const w = ctx.measureText(text).width + 90, h = 60;
  piece(POLY([[-w / 2 - 36, -h + 12], [-w / 2 + 20, -h], [w / 2 - 20, -h], [w / 2 + 36, -h + 12], [w / 2 + 6, 0], [w / 2 + 36, h - 12], [w / 2 - 20, h], [-w / 2 + 20, h], [-w / 2 - 36, h - 12], [-w / 2 - 6, 0]]), '#E2B24A', 0.9);
  piece(POLY([[-w / 2 + 20, -h], [w / 2 - 20, -h], [w / 2 - 20, h], [-w / 2 + 20, h]]), '#EDC25E', 0, false);
  ctx.fillStyle = '#5B3A12'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore();
}
const view = (cx, cy, z, ox = 540, oy = 900) => { ctx.translate(ox, oy); ctx.scale(z, z); ctx.translate(-cx, -cy); };
const tag = (lt, a, d = 0.3) => (lt > a ? eob(seg(lt, a, a + d)) : 0);
const dark = (a) => { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#0A0605'; ctx.fillRect(-500, -500, W + 1000, H + 1000); ctx.restore(); };
function vignette(c = '0,0,0', a = 0.55) { const g = ctx.createRadialGradient(540, 900, 380, 540, 900, 1250); g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(1, `rgba(${c},${a})`); ctx.fillStyle = g; ctx.fillRect(-100, -100, W + 200, H + 200); }
function arrow(x0, y0, x1, y1, col, w = 26, k = 1) {
  if (k <= 0) return; const ex = lerp(x0, x1, k), ey = lerp(y0, y1, k), a = Math.atan2(y1 - y0, x1 - x0);
  stroke([[x0, y0], [ex, ey]], 'rgba(40,20,10,0.35)', w + 8); stroke([[x0, y0], [ex, ey]], col, w);
  piece(POLY([[ex + Math.cos(a) * 46, ey + Math.sin(a) * 46], [ex + Math.cos(a + 2.5) * 50, ey + Math.sin(a + 2.5) * 50], [ex + Math.cos(a - 2.5) * 50, ey + Math.sin(a - 2.5) * 50]]), col, 0.5, false);
}
// a paper researcher with binoculars (standing, facing right)
function researcher(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  piece(RR(-44, -300, 88, 220, 36), '#7A8F5A', 0.9);                                       // jacket
  piece(RR(-38, -100, 30, 100, 12), '#3F4B5E', 0.6); piece(RR(8, -100, 30, 100, 12), '#3F4B5E', 0.6); // legs
  piece(CIR(0, -350, 44), '#E3B28C', 0.8); piece(POLY([[-48, -360], [-30, -410], [40, -410], [52, -356], [0, -380]]), '#8A6A3A', 0.5, false); // hat
  const bob = Math.sin(t * 2) * 4; piece(RR(-8, -352 + bob, 58, 24, 8), '#2A2A2E', 0.4, false); piece(CIR(50, -340 + bob, 14), '#1B1B20', 0, false);   // binoculars
  stroke([[10, -270], [42, -330 + bob]], '#7A8F5A', 26); piece(CIR(44, -332 + bob, 16), '#E3B28C', 0, false);
  ctx.restore();
}
// head-dots cluster: n small chimp heads packed around (cx, cy)
function cluster(cx, cy, r, n, t, band, sc = 0.2, seed = 0) {
  for (let i = 0; i < n; i++) { const a = rnd(i + seed) * TAU, rr = Math.sqrt(rnd(i + seed + 40)) * r; chimpHead(cx + Math.cos(a + t * 0.2) * rr, cy + Math.sin(a + t * 0.2) * rr * 0.8, sc, { band: i % 3 === 0 ? band : null, brow: 0.2 }); }
}
// grey silhouette chimp (a victim marker, no gore)
function ghost(x, y, s, a = 1) { ctx.save(); ctx.globalAlpha = a; chimpFig(x, y, s, { walk: 0, col: '#7C7873', colL: '#8C8882', dir: 1 }); ctx.restore(); }
function cross(x, y, s, k = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k); ctx.rotate(0.1); piece(POLY([[-50, -36], [-36, -50], [0, -14], [36, -50], [50, -36], [14, 0], [50, 36], [36, 50], [0, 14], [-36, 50], [-50, 36], [-14, 0]]), RED, 0.8); ctx.restore(); }

// ── scenes shared by several shots ──────────────────────────────────────────────────────────────────
const HERD = [[160, 1250, 1.0, 1], [440, 1330, 1.1, 1], [740, 1260, 1.0, 1], [980, 1350, 1.1, 1], [300, 1030, 0.8, 1], [600, 1060, 0.85, 1], [880, 1040, 0.8, 1], [100, 960, 0.7, 1], [470, 880, 0.65, 1], [760, 870, 0.65, 1], [960, 890, 0.6, 1], [250, 800, 0.55, 1], [620, 770, 0.55, 1], [840, 760, 0.5, 1]];
const herdScene = (t, o = {}) => { jungle(t); crowd(HERD.map(([x, y, s, d]) => [((x + 150 + t * 40 * (o.go ?? 1)) % 1300 + 1300) % 1300 - 150, y, s, d]), t, { speed: 4 }); };
const faceScene = (t, bare = 1, tone = 0) => { jungle(t, { dark: 1 }); chimpHead(540, 930, 2.55 + 0.08 * Math.sin(t * 2), { t, bare, brow: 1, shake: 1, look: 0 }); vignette('90,10,10', 0.5); };

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const sub = (w, i) => Wd(w, i) - 0.08;          // a cut that lands just before a spoken word
  const at = (w, i, st) => Wd(w, i) - st;         // a word's time inside the shot that starts at st
  const SH = (id, st, note, zoom, cam, draw) => add({ id, at: st, cam, zoom, note, draw });

  // ══ LINE 0: About two hundred chimpanzees lived as one community... split in two and started killing each other ══
  { const a = 0, b = sub('lived', 0), c = sub('twenty', 0), d2 = sub('split', 0), e = sub('killing', 0);
    SH('S01', a, 'FRAME 0: full-screen paper chimp face, teeth bared, jagged tear down the middle, halves slide apart', 0.04, [540, 920], (lt, d, t) => {
      const gap = 14 + 150 * eio(clamp(lt / 2.9)); torn((side) => faceScene(t), gap, 3, { parallax: 0.0 });
      const k = 1 - eo(seg(lt, 2.2, 2.7)); label('ONE GROUP BECAME TWO', 540, 250, k, -0.03, 54, CREAM, INK); });
    cue(0, 'zip', { gain: 0.55 }); cue(0.4, 'thud', { gain: 0.5 }); 
    SH('S02', b, 'a big paper crowd of about two hundred chimps walking through the jungle together', 0.05, [540, 1000], (lt, d, t) => {
      ctx.save(); view(540, 1050, 1.08 + 0.05 * lt); herdScene(t); ctx.restore(); vignette('0,0,0', 0.35);
      label('ABOUT 200 CHIMPS', 540, 250, tag(lt, 0.15), -0.03, 56, CREAM, INK); });
    cue(b, 'whoosh', { gain: 0.35 });
    SH('S03', c, 'same crowd, a gold date ribbon: about twenty years, the days slide by', 0.05, [540, 1000], (lt, d, t) => {
      ctx.save(); view(540, 1050, 1.2 - 0.04 * lt); herdScene(t + 3); ctx.restore(); vignette('0,0,0', 0.35);
      const sun = lt * 0.6; ctx.save(); ctx.globalAlpha = 0.9; ctx.translate(540, 520); piece(CIR(Math.cos(sun * 2 + 3.3) * 380, Math.sin(sun * 2 + 3.3) * 120 - 40, 46), '#F2D56B', 0.2, false); ctx.restore();
      ribbon('ABOUT 20 YEARS', 540, 270, tag(lt, 0.15)); });
    cue(c, 'pop', { gain: 0.4 });
    SH('S04', d2, 'the whole crowd tears down the middle: two halves slide apart, red glow in the gap', 0.04, [540, 1000], (lt, d, t) => {
      const gap = 6 + 190 * eio(clamp(lt / 1.0)); torn((side) => { ctx.save(); view(540, 1050, 1.1); herdScene(t); ctx.restore(); vignette('0,0,0', 0.35); }, gap, 7, { parallax: 0 });
      label('SPLIT IN TWO', 540, 250, tag(lt, 0.1), 0.03, 66, CREAM, RED); });
    cue(d2, 'zip', { gain: 0.6 }); cue(d2 + 0.4, 'thud', { gain: 0.5 });
    SH('S05', e, 'two angry chimp heads face to face, bared teeth, red light, one band red and one blue', 0.05, [540, 900], (lt, d, t) => {
      jungle(t, { dark: 1, tint: { c: '#6A0F0F', a: 0.28 } });
      const k = eio(clamp(lt / 0.6)); chimpHead(lerp(-60, 250, k), 900, 1.75, { t, bare: 1, brow: 1, shake: 1, tilt: 8, band: CENT, look: 0.6 });
      ctx.save(); ctx.translate(1080, 0); ctx.scale(-1, 1); chimpHead(lerp(-60, 250, k), 900, 1.75, { t: t + 1, bare: 1, brow: 1, shake: 1, tilt: 8, band: WEST, look: 0.6 }); ctx.restore();
      vignette('80,0,0', 0.55); label('AND STARTED KILLING', 540, 250, tag(lt, 0.2), -0.03, 52, CREAM, RED); });
    cue(e, 'boing', { gain: 0.35 }); }

  // ══ LINE 1: It happened at Ngogo in Uganda, where researchers had watched them share one territory for decades ══
  { const a = cut(1), b = sub('researchers', 1), c = sub('territory', 1);
    SH('S06', a, 'paper map card, a red pin drops onto Ngogo in Uganda', 0.06, [540, 900], (lt, d, t) => {
      plain('#2A3A2C'); ctx.save(); view(540, 900, 1 + 0.5 * eio(clamp(lt / d))); mapCard(540, 880, 1.3, seg(lt, 0.15, 0.8)); ctx.restore();
      label('NGOGO, UGANDA', 540, 330, tag(lt, at('Ngogo', 1, a)), -0.03, 58, CREAM, INK);
      if (lt > at('Uganda', 1, a)) label('KIBALE NATIONAL PARK', 540, 1480, tag(lt, at('Uganda', 1, a) + 0.1), 0.02, 42, CREAM, INK); });
    cue(a, 'whoosh', { gain: 0.35 }); cue(a + 0.5, 'thud', { gain: 0.5 });
    SH('S07', b, 'a researcher with binoculars watches the calm chimp community from the side', 0.05, [540, 1000], (lt, d, t) => {
      jungle(t); crowd(HERD.slice(0, 10).map(([x, y, s, dd], i) => [x * 0.9 + 140, y - 60, s * 0.9, dd]), t, { walk: 0.35, speed: 2 });
      researcher(190 + lt * 6, 1500, 1.5, t); label('RESEARCHERS WATCHED', 600, 250, tag(lt, 0.15), -0.03, 50, CREAM, INK); });
    cue(b, 'slide', { gain: 0.35, dur: 0.6 });
    SH('S08', c, 'a dashed paper outline wraps all the chimps: one territory, drawn from above', 0.05, [540, 900], (lt, d, t) => {
      plain('#3E6A44'); ctx.save(); view(540, 900, 1 + 0.12 * lt);
      const o = new Path2D(); o.moveTo(150, 520); o.bezierCurveTo(300, 380, 700, 400, 900, 560); o.bezierCurveTo(1040, 780, 980, 1100, 840, 1300); o.bezierCurveTo(640, 1460, 340, 1420, 190, 1240); o.bezierCurveTo(60, 1040, 40, 700, 150, 520); o.closePath();
      piece(o, '#587F52', 1); ctx.save(); ctx.setLineDash([26, 20]); ctx.lineDashOffset = -lt * 40; ctx.strokeStyle = '#F4ECD8'; ctx.lineWidth = 12; ctx.stroke(o); ctx.restore();
      for (let i = 0; i < 40; i++) { const a2 = rnd(i) * TAU, r = Math.sqrt(rnd(i + 9)) * 330; chimpHead(540 + Math.cos(a2 + t * 0.15) * r * 1.2, 930 + Math.sin(a2 + t * 0.15) * r * 1.0, 0.26, { brow: 0.1, look: Math.sin(t + i) }); }
      ctx.restore(); label('ONE TERRITORY', 540, 250, tag(lt, 0.15), 0.03, 62, CREAM, INK);
      if (lt > 2.0) label('FOR DECADES', 540, 1480, tag(lt, at('decades', 1, c)), -0.02, 52, CREAM, INK); });
    cue(c, 'pop', { gain: 0.4 }); }

  // ══ LINE 2: Then in 2015 two clusters ... started avoiding each other, and by 2018 the split was complete ══
  { const a = cut(2), b = sub('avoiding', 2), c = sub('2018', 2), e = sub('territories', 2);
    SH('S09', a, 'ribbon 2015, a ring of small chimp heads slowly pulls into two clusters', 0.05, [540, 900], (lt, d, t) => {
      jungle(t, { dark: 0.5 }); const k = eio(clamp(lt / 3.2)), off = 40 + 190 * k;
      cluster(540 - off, 930, 190, 26, t, WEST, 0.22, 0); cluster(540 + off, 930, 190, 26, t, CENT, 0.22, 99);
      ribbon('2015', 540, 270, tag(lt, 0.1)); if (lt > at('clusters', 2, a)) label('TWO CLUSTERS', 540, 1480, tag(lt, at('clusters', 2, a)), -0.03, 56, CREAM, INK); });
    cue(a, 'whoosh', { gain: 0.35 }); cue(a + at('clusters', 2, a), 'pop', { gain: 0.4 });
    SH('S10', b, 'two chimps turn their backs and walk away from each other, arrows pointing apart', 0.05, [540, 1000], (lt, d, t) => {
      jungle(t); const k = eio(clamp(lt / 2.0)); chimpFig(lerp(420, 120, k), 1300, 1.7, { dir: -1, band: WEST, ph: t * 4 }); chimpFig(lerp(660, 960, k), 1300, 1.7, { dir: 1, band: CENT, ph: t * 4 + 1 });
      arrow(480, 800, 140, 800, WEST, 24, tag(lt, 0.3)); arrow(600, 800, 940, 800, CENT, 24, tag(lt, 0.3)); label('AVOIDING EACH OTHER', 540, 250, tag(lt, 0.1), -0.03, 52, CREAM, INK); });
    cue(b, 'slide', { gain: 0.35, dur: 0.6 }); cue(b + 2.3, 'tock', { gain: 0.3 }); cue(b + 4.1, 'pop', { gain: 0.35 });
    SH('S11', c, 'ribbon 2018: a paper map with two territories, red west and blue central, a bold border between them', 0.05, [540, 900], (lt, d, t) => {
      plain('#2A3A2C'); const k = eio(clamp(lt / 1.4));
      piece(POLY([[60, 560], [480, 520], [510, 760], [470, 1040], [520, 1340], [100, 1380], [40, 1000]]), '#B9534B', 1);
      piece(POLY([[560, 520], [1020, 580], [1040, 980], [980, 1340], [560, 1340], [520, 1040], [550, 760]]), '#4F79B8', 1);
      for (let i = 0; i < 16; i++) { chimpHead(160 + rnd(i) * 270, 640 + rnd(i + 7) * 640, 0.2, { band: WEST }); chimpHead(640 + rnd(i + 3) * 320, 660 + rnd(i + 5) * 620, 0.2, { band: CENT }); }
      ctx.save(); ctx.setLineDash([22, 14]); ctx.strokeStyle = '#FBF6E8'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(522, 500); ctx.lineTo(540, 780); ctx.lineTo(500, 1060); ctx.lineTo(540, 1360); ctx.stroke(); ctx.restore();
      ribbon('2018', 540, 270, tag(lt, 0.1)); label('SPLIT COMPLETE', 540, 1480, tag(lt, at('complete', 2, c)), 0.03, 56, CREAM, RED); });
    cue(c, 'thud', { gain: 0.5 });
    SH('S12', e, 'close on the two territories: WEST in red, CENTRAL in blue, each its own', 0.08, [540, 900], (lt, d, t) => {
      plain('#2A3A2C'); ctx.save(); view(540, 900, 1.15 + 0.1 * lt);
      piece(POLY([[60, 560], [480, 520], [510, 760], [470, 1040], [520, 1340], [100, 1380], [40, 1000]]), '#B9534B', 1);
      piece(POLY([[560, 520], [1020, 580], [1040, 980], [980, 1340], [560, 1340], [520, 1040], [550, 760]]), '#4F79B8', 1);
      for (let i = 0; i < 16; i++) { chimpHead(160 + rnd(i) * 270, 640 + rnd(i + 7) * 640, 0.2, { band: WEST }); chimpHead(640 + rnd(i + 3) * 320, 660 + rnd(i + 5) * 620, 0.2, { band: CENT }); }
      ctx.restore(); label('TWO GROUPS', 300, 330, tag(lt, 0.1), -0.04, 50, CREAM, WEST); label('TWO TERRITORIES', 760, 1480, tag(lt, 0.5), 0.03, 50, CREAM, CENT); });
    cue(e, 'pop', { gain: 0.4 }); }

  // ══ LINE 3: It came one year after several adult males died, scientists think they may have been bridges ══
  { const a = cut(3), b = sub('scientists', 3), c = sub('between', 3);
    SH('S13', a, 'several big adult male silhouettes go grey and slump away from the two clusters, one year earlier', 0.05, [540, 1000], (lt, d, t) => {
      jungle(t, { dark: 0.6 }); const k = eio(clamp(lt / 1.8));
      for (let i = 0; i < 4; i++) { const x = 190 + i * 230, y = 1300 + (i % 2) * 60; chimpFig(x, y, 1.15, { walk: 0, ph: 0, col: k < 0.5 ? FUR : '#7C7873', colL: k < 0.5 ? '#4A3328' : '#8C8882', dir: 1 }); cross(x + 40, y - 330, 0.9, tag(lt, 0.5 + i * 0.2)); }
      dark(0.35 * k); label('SEVERAL ADULT MALES DIED', 540, 250, tag(lt, 0.1), -0.03, 48, CREAM, INK); ribbon('ONE YEAR EARLIER', 540, 520, tag(lt, at('year', 3, a))); });
    cue(a, 'whoosh', { gain: 0.3 }); cue(a + 0.6, 'thud', { gain: 0.4 });
    SH('S14', b, 'two paper cliffs, a plank bridge between them with a chimp crossing, label: they may have been bridges', 0.05, [540, 1000], (lt, d, t) => {
      jungle(t, { dark: 0.4 }); piece(POLY([[-40, 1000], [330, 1000], [300, 1700], [-40, 1700]]), '#5B4A3A', 1); piece(POLY([[750, 1000], [1120, 1000], [1120, 1700], [780, 1700]]), '#5B4A3A', 1);
      const pl = new Path2D(); for (let i = 0; i < 9; i++) piece(RR(330 + i * 47, 1000 + Math.sin(i / 8 * Math.PI) * 18, 42, 22, 5), '#B58A55', 0.6);
      stroke([[300, 960], [540, 1030], [780, 960]], '#8A6A3A', 8); chimpFig(lerp(120, 920, (lt * 0.28) % 1) , 995, 0.8, { ph: t * 4.5, dir: 1 });
      cluster(120, 800, 90, 6, t, WEST, 0.17, 3); cluster(960, 800, 90, 6, t, CENT, 0.17, 33);
      label('SCIENTISTS THINK', 540, 250, tag(lt, 0.1), -0.03, 52, CREAM, INK); label('THEY MAY HAVE BEEN BRIDGES', 540, 1480, tag(lt, at('bridges', 3, b)), 0.02, 46, CREAM, INK); });
    cue(b, 'slide', { gain: 0.35, dur: 0.6 });
    SH('S15', c, 'the plank bridge falls apart and drops away, the two clusters now stand alone on separate cliffs', 0.05, [540, 1000], (lt, d, t) => {
      jungle(t, { dark: 0.6 }); piece(POLY([[-40, 1000], [330, 1000], [300, 1700], [-40, 1700]]), '#5B4A3A', 1); piece(POLY([[750, 1000], [1120, 1000], [1120, 1700], [780, 1700]]), '#5B4A3A', 1);
      for (let i = 0; i < 9; i++) { const f = clamp((lt - 0.2 - i * 0.07) * 1.6), fall = f * f * 900; ctx.save(); ctx.translate(330 + i * 47 + 20, 1010 + fall); ctx.rotate(f * (i % 2 ? 1.2 : -1.0)); ctx.globalAlpha = 1 - f * 0.7; piece(RR(-21, -11, 42, 22, 5), '#B58A55', 0.4); ctx.restore(); }
      cluster(150, 780, 100, 8, t, WEST, 0.19, 3); cluster(930, 780, 100, 8, t, CENT, 0.19, 33);
      label('BETWEEN THE CLUSTERS', 540, 250, tag(lt, 0.1), -0.03, 52, CREAM, INK); });
    cue(c + 0.2, 'slam', { gain: 0.4 }); }

  // ══ LINE 4: After that the western group started attacking the central group ══
  { const a = cut(4), b = sub('started', 4);
    SH('S16', a, 'two groups face each other across the jungle, red band WESTERN on the left, blue CENTRAL on the right', 0.05, [540, 1000], (lt, d, t) => {
      jungle(t, { dark: 0.6 }); crowd([[170, 1350, 1.05, 1, WEST], [380, 1260, 0.9, 1, WEST], [200, 1130, 0.75, 1, WEST], [420, 1040, 0.65, 1, WEST]], t, { walk: 0.3, speed: 2 });
      crowd([[900, 1350, 1.05, -1, CENT], [690, 1260, 0.9, -1, CENT], [880, 1130, 0.75, -1, CENT], [650, 1040, 0.65, -1, CENT]], t + 2, { walk: 0.3, speed: 2 });
      label('WESTERN GROUP', 280, 280, tag(lt, 0.1), -0.04, 46, CREAM, WEST); label('CENTRAL GROUP', 800, 420, tag(lt, 0.9, 0.2), 0.04, 46, CREAM, CENT); });
    cue(a, 'whoosh', { gain: 0.35 });
    SH('S17', b, 'the red group charges across, bared teeth, the blue group scatters away, big red arrow', 0.06, [540, 1000], (lt, d, t) => {
      jungle(t, { dark: 0.8, tint: { c: '#5A0D0D', a: 0.22 } }); const k = eio(clamp(lt / 1.6));
      crowd([[lerp(150, 560, k), 1350, 1.15, 1, WEST], [lerp(330, 760, k), 1250, 0.95, 1, WEST], [lerp(160, 600, k), 1130, 0.8, 1, WEST], [lerp(380, 800, k), 1040, 0.7, 1, WEST]], t, { speed: 7, bare: 1 });
      crowd([[lerp(880, 1100, k), 1350, 1.0, 1, CENT], [lerp(700, 1000, k), 1250, 0.85, 1, CENT], [lerp(900, 1180, k), 1130, 0.7, 1, CENT]], t + 2, { speed: 7 });
      arrow(120, 780, 760, 780, RED, 34, tag(lt, 0.1, 0.6)); vignette('70,0,0', 0.45); label('ATTACKING', 540, 250, tag(lt, 0.15), -0.03, 70, CREAM, RED); });
    cue(b, 'thud', { gain: 0.5 }); cue(b + 0.5, 'whoosh', { gain: 0.35 }); }

  // ══ LINE 5: Between 2018 and 2024 researchers recorded seven adult males and seventeen infants killed ══
  { const a = cut(5), b = sub('seven', 5), c = sub('seventeen', 5);
    SH('S18', a, 'a paper timeline strip from 2018 to 2024, a marker slides along it', 0.05, [540, 900], (lt, d, t) => {
      jungle(t, { dark: 1 }); chimpHead(540, 1290, 1.0, { t, brow: 0.5, look: Math.sin(t) }); dark(0.25); const k = eio(clamp(lt / 2.2));
      piece(RR(80, 860, 920, 70, 20), '#E9DCBC', 0.9); for (let i = 0; i <= 6; i++) { ctx.fillStyle = '#6A5640'; ctx.fillRect(110 + i * 143, 878, 6, 34); ctx.font = `700 40px ${SERIF}`; ctx.textAlign = 'center'; ctx.fillStyle = '#3A2A1E'; ctx.fillText(String(2018 + i), 113 + i * 143, 972); }
      const mx = lerp(113, 971, k); piece(POLY([[mx - 36, 820], [mx + 36, 820], [mx, 868]]), RED, 0.8); piece(RR(110, 884, Math.max(2, mx - 110), 40, 12), '#C8322B', 0, false);
      ribbon('2018 TO 2024', 540, 420, tag(lt, 0.1)); label('RESEARCHERS RECORDED', 540, 1300, tag(lt, at('recorded', 5, a)), -0.03, 50, CREAM, INK); });
    cue(a, 'slide', { gain: 0.35, dur: 1.2 }); cue(a + 1.4, 'tock', { gain: 0.35 }); cue(a + 2.6, 'tock', { gain: 0.35 }); cue(a + 3.8, 'pop', { gain: 0.35 });
    SH('S19', b, 'seven grey adult chimp silhouettes appear one by one on a dark card, a big 7', 0.05, [540, 900], (lt, d, t) => {
      plain('#2B1F1C'); const n = Math.min(7, Math.floor(lt / 0.34));
      for (let i = 0; i < 7; i++) if (i < n) { const x = 150 + (i % 3) * 340, y = 640 + Math.floor(i / 3) * 330; ctx.save(); ctx.translate(x, y); ctx.scale(eob(clamp((lt - i * 0.34) / 0.25)), 1); ctx.translate(-x, -y); ghost(x - 20, y + 120, 0.95); ctx.restore(); }
      label('7', 540, 330, tag(lt, 0.05), -0.04, 150, CREAM, RED); label('ADULT MALES', 540, 1480, tag(lt, 0.2), 0.02, 56, CREAM, INK); });
    cue(b, 'pop', { gain: 0.35 }); for (let i = 0; i < 2; i++) cue(b + 0.34 * (i * 2 + 1), 'tock', { gain: 0.35 });
    SH('S20', c, 'seventeen small infant silhouettes fill a grid one by one, a big 17', 0.05, [540, 900], (lt, d, t) => {
      plain('#2B1F1C'); const n = Math.min(17, Math.floor(lt / 0.16));
      for (let i = 0; i < 17; i++) if (i < n) { const x = 120 + (i % 4) * 230, y = 640 + Math.floor(i / 4) * 230; ctx.save(); ctx.translate(x, y); ctx.scale(eob(clamp((lt - i * 0.16) / 0.2)), 1); ctx.translate(-x, -y); ghost(x - 30, y + 20, 0.62); ctx.restore(); }
      label('17', 540, 330, tag(lt, 0.05), 0.04, 150, CREAM, RED); label('INFANTS', 540, 1480, tag(lt, 0.2), -0.02, 60, CREAM, INK); });
    cue(c, 'pop', { gain: 0.35 }); cue(c + 0.9, 'tock', { gain: 0.35 }); cue(c + 2.3, 'tock', { gain: 0.3 }); cue(c + 3.7, 'slide', { gain: 0.3, dur: 0.6 }); }

  // ══ LINE 6: One of them, in 2019, was a high ranking male who used to groom with the western males ... grew up with ══
  { const a = cut(6), b = sub('groom', 6), c = sub('National', 6), e = sub('killers', 6), f = sub('grew', 6);
    SH('S21', a, 'ribbon 2019, one big male chimp alone in the jungle, a gold paper tag HIGH RANKING', 0.05, [540, 1000], (lt, d, t) => {
      jungle(t, { dark: 0.6 }); chimpFig(540, 1480, 2.0, { walk: 0.4, ph: t * 3 }); ribbon('2019', 540, 270, tag(lt, 0.1));
      label('HIGH RANKING MALE', 540, 480, tag(lt, at('high', 6, a)), 0.02, 50, '#F4D47A', INK); });
    cue(a, 'whoosh', { gain: 0.35 }); cue(a + 1.2, 'pop', { gain: 0.35 }); cue(a + 3.0, 'tock', { gain: 0.3 });
    SH('S22', b, 'two chimps sit close, one picks through the other fur (grooming); the groomer wears a red band', 0.05, [540, 1000], (lt, d, t) => {
      jungle(t, { dark: 0.3 }); chimpHead(400, 960, 1.55, { t, brow: 0.1, look: 0.4, tilt: -6 }); chimpHead(700, 1000, 1.45, { t, brow: 0.1, look: -0.4, tilt: 10, band: WEST });
      const hx = 560 + Math.sin(t * 5) * 40, hy = 700 + Math.cos(t * 6) * 18; stroke([[820, 1180], [hx + 60, hy + 160]], 'rgba(255,248,230,0.3)', 52); stroke([[820, 1180], [hx + 60, hy + 160]], FUR, 44); piece(ELL(hx, hy, 42, 28, 0.4), FUR, 0.4, false);
      label('GROOMED WITH WESTERN MALES', 540, 250, tag(lt, 0.15), -0.03, 44, CREAM, INK); });
    cue(b, 'slide', { gain: 0.3, dur: 0.6 });
    SH('S23', c, 'a paper magazine card: NATIONAL GEOGRAPHIC reports, slides up with a thin yellow frame', 0.05, [540, 900], (lt, d, t) => {
      plain('#2B1F1C'); const k = eob(clamp(lt / 0.5)); ctx.save(); ctx.translate(540, 920 + (1 - k) * 700); ctx.rotate(-0.04);
      piece(RR(-330, -420, 660, 840, 14), '#F2E6C4', 1); piece(RR(-300, -390, 600, 780, 8), '#F7EFD8', 0, false); ctx.strokeStyle = '#E8B820'; ctx.lineWidth = 22; ctx.strokeRect(-318, -408, 636, 816);
      piece(RR(-250, -330, 500, 330, 10), '#3E6A44', 0, false); for (let i = 0; i < 3; i++) chimpHead(-150 + i * 150, -170, 0.38, { brow: 0.2 });
      ctx.fillStyle = INK; ctx.font = `700 54px ${SERIF}`; ctx.textAlign = 'center'; ctx.fillText('NATIONAL', 0, 90); ctx.fillText('GEOGRAPHIC', 0, 160); ctx.font = `400 34px ${SERIF}`; ctx.fillText('reports', 0, 230); ctx.restore();
      label('NATIONAL GEOGRAPHIC REPORTS', 540, 250, tag(lt, 0.2), -0.03, 44, CREAM, INK); });
    cue(c, 'slide', { gain: 0.4, dur: 0.6 });
    SH('S24', e, 'the lone male in the middle, red-band chimps close in around him, his killers', 0.06, [540, 1000], (lt, d, t) => {
      jungle(t, { dark: 0.9, tint: { c: '#5A0D0D', a: 0.2 } }); const k = eio(clamp(lt / 1.2));
      chimpFig(540, 1450, 1.9, { walk: 0, dir: 1 });
      crowd([[lerp(-120, 80, k), 1450, 1.3, 1, WEST], [lerp(-300, -40, k), 1330, 1.0, 1, WEST], [lerp(1200, 960, k), 1450, 1.3, -1, WEST], [lerp(1380, 1100, k), 1330, 1.0, -1, WEST]], t, { speed: 5, bare: 1 });
      vignette('60,0,0', 0.5); label('HIS KILLERS', 540, 250, tag(lt, 0.1), -0.03, 64, CREAM, RED); });
    cue(e, 'thud', { gain: 0.45 });
    SH('S25', f, 'a faded warm flashback: two young chimps play and walk together side by side, he grew up with them', 0.05, [540, 1000], (lt, d, t) => {
      jungle(t); const sway = Math.sin(t * 3) * 14; chimpFig(400, 1400 + sway * 0.3, 1.2, { ph: t * 5, walk: 0.9 }); chimpFig(720, 1400, 1.2, { ph: t * 5 + 1, walk: 0.9, band: WEST });
      ctx.save(); ctx.globalAlpha = 0.28; ctx.fillStyle = '#C9A06A'; ctx.fillRect(-100, -100, W + 200, H + 200); ctx.restore(); vignette('60,35,10', 0.5);
      label('HE GREW UP WITH THEM', 540, 250, tag(lt, 0.15), 0.03, 52, CREAM, INK); });
    }

  // ══ LINE 7: Scientists estimate that a split like this happens in chimpanzees only about once every five hundred years ══
  { const a = cut(7), b = sub('only', 7);
    SH('S26', a, 'a long paper ruler of years scrolls past, thousands of tiny ticks, nothing happens', 0.05, [540, 900], (lt, d, t) => {
      jungle(t, { dark: 0.7 }); chimpHead(540, 1250, 0.9, { t, brow: 0.2, look: -0.8 }); const off = (lt * 520) % 120; piece(RR(-200, 800, 1500, 140, 8), '#E9DCBC', 0.9);
      for (let i = -2; i < 14; i++) { ctx.fillStyle = '#6A5640'; ctx.fillRect(i * 120 - off, 820, 6, i % 5 === 0 ? 100 : 56); }
      ribbon('SCIENTISTS ESTIMATE', 540, 420, tag(lt, 0.1, 0.4), -0.03); label('A SPLIT LIKE THIS', 540, 1500, tag(lt, at('split', 7, a)), 0.02, 54, CREAM, INK); });
    cue(a, 'whoosh', { gain: 0.35 }); cue(a + 1.4, 'tock', { gain: 0.3 }); cue(a + 2.6, 'tock', { gain: 0.3 }); cue(a + 3.6, 'pop', { gain: 0.35 });
    SH('S27', b, 'zoom on the ruler: one red mark, a big about 500 years between marks', 0.06, [540, 900], (lt, d, t) => {
      jungle(t, { dark: 0.7 }); chimpHead(540, 1250, 0.9, { t, brow: 0.2, look: 0.8 }); piece(RR(-200, 800, 1500, 140, 8), '#E9DCBC', 0.9); const k = eio(clamp(lt / 1.2));
      piece(RR(110, 780, 20, 180, 6), RED, 0.8, false); piece(RR(930, 780, 20, 180, 6), RED, 0.8, false);
      arrow(150, 720, 150 + 760 * k, 720, GOLD, 22, 1); arrow(910, 720, 910 - 760 * k, 720, GOLD, 22, 1);
      ribbon('ONCE EVERY 500 YEARS', 540, 450, tag(lt, 0.15), -0.03);  });
    cue(b, 'pop', { gain: 0.4 }); cue(b + 1.4, 'thud', { gain: 0.4 }); }

  // ══ LINE 8: Some scientists call it a civil war, so was it that, or just a gang fight? ══
  { const a = cut(8), b = sub('gang', 8);
    SH('S28', a, 'two chimp heads, red band and blue band, face off in the torn paper gap, label: CIVIL WAR?', 0.05, [540, 900], (lt, d, t) => {
      jungle(t, { dark: 1, tint: { c: '#5A0D0D', a: 0.2 } }); chimpHead(250, 960, 1.55, { t, bare: 0.8, brow: 1, shake: 0.5, tilt: 8, band: WEST, look: 0.6 });
      ctx.save(); ctx.translate(1080, 0); ctx.scale(-1, 1); chimpHead(250, 960, 1.55, { t: t + 1, bare: 0.8, brow: 1, shake: 0.5, tilt: 8, band: CENT, look: 0.6 }); ctx.restore();
      vignette('60,0,0', 0.5); label('CIVIL WAR?', 540, 250, tag(lt, at('civil', 8, a)), -0.03, 80, CREAM, RED); });
    cue(a, 'whoosh', { gain: 0.3 }); cue(a + Wd('civil', 8) - a - 0.08 + 0.1, 'pop', { gain: 0.35 }); cue(a + 3.0, 'slide', { gain: 0.3, dur: 0.6 });
    SH('S29', b, 'loops back to frame 0: the snarling face tearing in two again, label: GANG FIGHT?', 0.04, [540, 920], (lt, d, t) => {
      const gap = 14 + 90 * (0.5 + 0.5 * Math.sin(lt * 2.4)); torn((side) => faceScene(t + 2), gap, 3, { parallax: 0 });
      label('OR A GANG FIGHT?', 540, 250, tag(lt, 0.1), 0.03, 64, CREAM, INK); });
    cue(b, 'zip', { gain: 0.45 }); }

  return { shots: S, cues: CUES };
}
