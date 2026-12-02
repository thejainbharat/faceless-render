// 5 ANIMALS THAT SEEM TO BREAK PHYSICS: paper cut-out shots. Drawings: phys.js (new), reuse.js (shrimp, bombardier beetle), kit.js (paper kit).
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './kit.js';
import * as P from './phys.js';
import * as R from './reuse.js';
const { piece, RR, CIR, ELL, POLY, label, ring, SERIF } = K;
const { tjAnt, tjSide, hopper, clickBeetle, clickMech, meadow, water, spot, page, burst, disc, ground } = P;
const { shrimp, clubBig, bubble, rings, speedLines, beetle, bpt, NOZ, jet, steamPuffs, cutaway, stroke } = R;

const CRIM = '#C8322B', GOLD = '#B98A12', BLUE = '#2E6A8A', INK = '#3A2A1E', GREEN = '#3E8A52';
const PAPER = '#FBF6E8';

/** big hook text on two paper strips */
function hookText(a, b, hi, y, k) {
  if (k <= 0) return; ctx.save(); ctx.globalAlpha = k;
  [[a, y, 0, -0.025, 92], [b, y + 150, hi, 0.02, 104]].forEach(([txt, yy, h, rot, size]) => {
    ctx.save(); ctx.translate(540, yy); ctx.rotate(rot); ctx.font = `700 ${size}px ${SERIF}`; const fit = Math.min(1, 980 / (ctx.measureText(txt).width + 80));
    ctx.scale(fit, fit); const ww = ctx.measureText(txt).width + 80; const p = new Path2D(); p.moveTo(-ww / 2, -size * 0.78); for (let i = 0; i <= 12; i++) p.lineTo(-ww / 2 + ww * i / 12, -size * 0.78 + (rnd(i + txt.length) - 0.5) * 8); p.lineTo(ww / 2, size * 0.78); for (let i = 12; i >= 0; i--) p.lineTo(-ww / 2 + ww * i / 12, size * 0.78 + (rnd(i + 40) - 0.5) * 8); p.closePath();
    piece(p, '#FBF3DC', 0.9); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (h) { const i0 = txt.indexOf(h), pre = txt.slice(0, i0), w0 = ctx.measureText(pre).width, w1 = ctx.measureText(h).width, wt = ctx.measureText(txt).width; ctx.textAlign = 'left'; ctx.fillStyle = INK; ctx.fillText(pre, -wt / 2, 5); ctx.fillStyle = CRIM; ctx.fillText(h, -wt / 2 + w0, 5); ctx.fillStyle = INK; ctx.fillText(txt.slice(i0 + h.length), -wt / 2 + w0 + w1, 5); }
    else { ctx.fillStyle = INK; ctx.fillText(txt, 0, 5); }
    ctx.restore();
  }); ctx.restore();
}
const bigText = (txt, x, y, size, col = INK, rot = 0, a = 1, stk = null) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); ctx.font = `700 ${size}px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if (stk) { ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.16; ctx.strokeStyle = stk; ctx.strokeText(txt, 0, 0); } ctx.fillStyle = col; ctx.fillText(txt, 0, 0); ctx.restore(); };
const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
/** jaw cycle: wide open, snap shut, hold, reopen. snap lands at p = 1.0 of the period */
const jawAt = (lt, off = 0.55, per = 1.4) => { const p = (lt + off) % per; if (p < 1.0) return 0.05 * Math.sin(p * 9) + 0.03; if (p < 1.06) return (p - 1.0) / 0.06; if (p < 1.2) return 1; return 1 - eo((p - 1.2) / 0.2); };
const sinceSnap = (lt, off = 0.55, per = 1.4) => { const p = (lt + off) % per; return p >= 1.0 ? p - 1.0 : p + per - 1.0; };
const shake = (amt) => { ctx.translate((rnd(Math.floor(amt * 977)) - 0.5) * amt * 40, (rnd(Math.floor(amt * 311) + 5) - 0.5) * amt * 40); };

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (w, i) => Wd(w, i) - cut(i);                 // seconds after the line's own shot starts
  const tag = (lt, a, d = 0.3) => (lt > a ? eob(seg(lt, a, a + d)) : 0);
  const rep = (st, d, off, per, f) => { for (let n = 0; ; n++) { const tt = n * per - off + 1.0; if (tt >= d - 0.2) break; if (tt > 0.05) f(st + tt, n); } };   // every snap of a jaw cycle

  // ───────── 1 · trap-jaw ant, jaws snapping (FRAME 0) ─────────
  const s1 = cut(0), s2 = Wd('fast', 0) - 0.05;
  { const hu = at('hundred', 0), mi = at('miles', 0), d1 = s2 - s1;
    add({ id: 'S01', at: s1, cam: [540, 960], zoom: 0.07, note: 'FRAME 0: huge paper trap-jaw ant head from above, mandibles wide open then snapping shut again and again, hook text on two strips, tags TRAP-JAW ANT, UP TO 145 MPH', draw(lt, d, t) {
      spot(t, 540, 900, '#6A3E22'); const sn = sinceSnap(lt); ctx.save(); if (sn < 0.12) shake(1 - sn / 0.12);
      const j = jawAt(lt); tjAnt({ x: 540, y: 1040, s: 2.5, rot: -Math.PI / 2, jaw: j, t, shake: 0.3 });
      ctx.restore();
      if (sn < 0.3) { burst(540, 330, 1.6 * eo(1 - sn / 0.3) + 0.2, '#F2C14E', lt, 14); }
      hookText('5 ANIMALS THAT SEEM', 'TO BREAK PHYSICS', 'BREAK PHYSICS', 210, 1 - seg(lt, 4.2, 4.6));
      label('TRAP-JAW ANT', 270, 640 + 560, tag(lt, 0.02, 0.25), -0.05, 58, PAPER, CRIM);
      label('UP TO 145 MPH', 790, 700, tag(lt, hu - 0.1), 0.04, 66, PAPER, CRIM);
    } });
    cue(s1 + 0.05, 'zip', { gain: 0.5 }); cue(s1 + hu, 'pop', { gain: 0.45 });
    rep(s1, d1, 0.55, 1.4, (tt, n) => cue(tt, ['slam', 'tock', 'thud', 'zip'][n % 4], { gain: 0.5 })); }
  // 2 · the ant strikes the ground and throws itself into the air
  { const th = Wd('throw', 0) - s2, ai = Wd('air', 0) - s2;
    add({ id: 'S02', at: s2, cam: [560, 900], zoom: 0.05, note: 'side view ant on the ground, jaws strike the soil, ant flies up in an arc with a motion trail; tag FLINGS ITSELF', draw(lt, d, t) {
      meadow(t, { ground: 1300 }); const gy = 1300, s = 0.95, strike = Math.max(0.35, th - 0.35), u = clamp((lt - strike - 0.08) / 1.5);
      const jaw = eo(seg(lt, strike - 0.12, strike));
      let x = 330, y = gy - 190 * s, rot = 0, legs = 0;
      if (lt > strike + 0.08) { x = 330 + 500 * u; y = gy - 190 * s - 880 * 4 * u * (1 - u); rot = -TAU * 0.45 * u; legs = clamp(u * 6); }
      // trail
      if (u > 0.02 && u < 1) for (let i = 1; i <= 6; i++) { const uu = Math.max(0, u - i * 0.04); ctx.save(); ctx.globalAlpha = 0.28 * (1 - i / 7); piece(CIR(330 + 500 * uu, gy - 190 * s - 880 * 4 * uu * (1 - uu), 40 - i * 4), '#FFF3C8', 0, false); ctx.restore(); }
      // jaw strike spot
      if (lt > strike - 0.02) { burst(330 + 118 * s, gy, 1.1 * eo(1 - seg(lt, strike, strike + 0.45)) + 0.1, '#F2C14E', 0, 12); for (let i = 0; i < 9; i++) { const a = -0.3 - i * 0.28, r = 40 + (lt - strike) * 260; ctx.save(); ctx.globalAlpha = clamp(1 - (lt - strike) * 1.6); piece(CIR(330 + 118 * s + Math.cos(a) * r, gy + Math.sin(a) * r * 0.9, 7), '#8A6238', 0, false); ctx.restore(); } }
      tjSide({ x, y, s, rot, jaw, legs, t });
      label('FLINGS ITSELF', 600, 380, tag(lt, th - 0.1), -0.04, 74, PAPER, CRIM);
      if (u > 0.5) label('INTO THE AIR', 700, 520, tag(lt, ai - 0.05), 0.04, 56, PAPER, BLUE);
    } });
    cue(s2, 'whoosh', { gain: 0.4 }); cue(s2 + Math.max(0.35, th - 0.35), 'thud', { gain: 0.55 }); cue(s2 + Math.max(0.35, th - 0.35) + 0.12, 'boing', { gain: 0.4 }); cue(s2 + th, 'pop', { gain: 0.4 }); }

  // ───────── 2 · it is the first of five ─────────
  { const st = cut(1), fi = at('first', 1), fv = at('five', 1), br = at('break', 1), ph = at('physics', 1);
    const rows = [['1', 'ant'], ['2', 'shrimp'], ['3', 'bomb'], ['4', 'hop'], ['5', 'click']];
    add({ id: 'S03', at: st, cam: [540, 800], zoom: 0.05, note: 'paper page: five numbered cards, the ant card lit, the other four dark silhouettes with question marks that fill in; tags FIRST OF FIVE, BREAK THE RULES OF PHYSICS', draw(lt, d, t) {
      page(); const t0 = [fi - 0.4, fv - 0.1, fv + 0.25, fv + 0.6, fv + 0.95];
      rows.forEach(([n, kind], i) => {
        const k = tag(lt, t0[i], 0.35); if (k <= 0 && i > 0) { return; }
        const y = 270 + i * 210; ctx.save(); ctx.translate((1 - k) * 700, 0);
        piece(RR(80, y - 92, 920, 184, 30), i === 0 ? '#FFFFFF' : '#2A1E16', 1.1);
        disc(n, 178, y, 0.82, i === 0 ? CRIM : '#7A6A58', 100);
        ctx.save(); ctx.translate(660, y + 4); if (i > 0) ctx.filter = 'brightness(0)';
        if (kind === 'ant') tjAnt({ x: 120, y: 0, s: 0.3, t });
        else if (kind === 'shrimp') shrimp(30, 6, 0.2, { t });
        else if (kind === 'bomb') beetle(0, 0, 0.3, { t });
        else if (kind === 'hop') hopper({ x: 20, y: -8, s: 0.46, gy: 100, t });
        else clickBeetle({ x: 90, y: -10, s: 0.34, t });
        ctx.restore(); ctx.filter = 'none';
        if (i > 0) bigText('?', 880, y + 8, 110, '#E8DAC0', 0.1, 0.9);
        ctx.restore();
      });
      label('THE FIRST OF FIVE', 540, 150, tag(lt, fi - 0.2), -0.03, 62, PAPER, CRIM);
      label('SEEM TO BREAK THE RULES OF PHYSICS', 540, 1370, tag(lt, br - 0.2), 0.02, 46, PAPER, BLUE);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + fi - 0.3, 'pop', { gain: 0.45 }); cue(st + fv - 0.1, 'tock', { gain: 0.4 }); cue(st + fv + 0.35, 'tock', { gain: 0.35 }); cue(st + br, 'pop', { gain: 0.4 }); }

  // ───────── 3 · mantis shrimp, 50 mph ─────────
  { const st = cut(2), ma = at('mantis', 2), cl = at('club', 2), ff = at('fifty', 2);
    add({ id: 'S04', at: st, cam: [700, 860], zoom: 0.1, note: 'big peacock mantis shrimp in water, club cocked then punching out with ghost trails and speed lines; tags NO. 2 MANTIS SHRIMP, CLUB EDGE, 50 MPH', draw(lt, d, t) {
      water(t); const per = 1.5, p = (lt + 0.2) % per, k = p < 1.0 ? 0 : p < 1.05 ? (p - 1.0) / 0.05 : p < 1.3 ? 1 : 1 - eo((p - 1.3) / 0.2), strike = p >= 1.0 && p < 1.3;
      ctx.save(); if (p >= 1.0 && p < 1.12) shake(1 - (p - 1) / 0.12);
      const A = shrimp(560, 900, 0.95, { t, k, glow: strike ? 0.8 : 0, trail: p > 1.0 && p < 1.12 ? [0.2, 0.4, 0.6, 0.8] : [] });
      ctx.restore();
      if (strike) { speedLines(1000, 780, clamp((p - 1.0) * 3), 9, 380, -1); burst(960, 800, 1.1 * eo(1 - seg(p, 1.05, 1.3)) + 0.2, '#FFF3C8', p * 3, 16); }
      label('NO. 2 MANTIS SHRIMP', 540, 260, tag(lt, ma - 0.15), -0.03, 62, PAPER, GREEN);
      label('CLUB EDGE', 800, 560, tag(lt, cl - 0.1), 0.04, 50, PAPER, CRIM);
      label('ABOUT 50 MPH', 380, 1120, tag(lt, ff - 0.1), -0.04, 70, PAPER, CRIM);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + ma, 'pop', { gain: 0.45 }); cue(st + cl, 'tock', { gain: 0.4 });
    for (let n = 0; n < 4; n++) { const tt = n * 1.5 - 0.2 + 1.0; if (tt > 0.2 && tt < 6) cue(st + tt, ['slam', 'thud', 'tock'][n % 3], { gain: 0.5 }); }
    cue(st + ff, 'pop', { gain: 0.45 }); }
  // 4 · ten thousand times gravity, the bubbles
  const s5 = cut(3), s6 = Wd('bubbles', 3) - 0.2;
  { const sp = at('speeds', 3), te = at('ten', 3), gr = at('gravity', 3);
    add({ id: 'S05', at: s5, cam: [540, 800], zoom: 0.08, note: 'giant club close-up shaking, a counter spins up to 10,000 times gravity; tag ACCELERATES', draw(lt, d, t) {
      water(t, { c0: '#1E7F9A', c1: '#08283E' }); ctx.save(); const k = eo(seg(lt, te - 0.3, te + 1.1)); shake(0.25 * (0.3 + k));
      clubBig(540, 800, 2.6, -0.25 + Math.sin(t * 40) * 0.01 * k, 0.4 + 0.5 * k); ctx.restore();
      speedLines(1050, 800, 0.8 + 0.2 * Math.sin(t * 9), 9, 460, -1);
      bigText(fmt(10000 * k), 540, 300, 190, '#FBF3DC', -0.03, tag(lt, te - 0.4), CRIM); bigText('TIMES GRAVITY', 540, 450, 88, '#FBF3DC', 0.02, tag(lt, gr - 0.5), INK);
      label('SPEEDS UP', 330, 1120, tag(lt, sp - 0.1), -0.04, 62, PAPER, GREEN);
    } });
    cue(s5, 'whoosh', { gain: 0.4 }); cue(s5 + sp, 'pop', { gain: 0.4 }); cue(s5 + te - 0.3, 'slide', { dur: 1.2, gain: 0.3 }); cue(s5 + gr, 'slam', { gain: 0.5 });
    const bu = Wd('bubbles', 3) - s6, co = Wd('collapse', 3) - s6, en = Wd('energy', 3) - s6;
    add({ id: 'S06', at: s6, cam: [540, 820], zoom: 0.07, note: 'club tip hits the water, bubbles bloom around it then collapse in flashes with rings; tags BUBBLES, COLLAPSE, A LOT OF ENERGY', draw(lt, d, t) {
      water(t, { c0: '#2A9DB8', c1: '#0B3550' }); clubBig(300, 880, 1.6, 0.15, 0.2);
      const cx = 640, cy = 800;
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + rnd(i) * 0.6, r0 = 70 + rnd(i + 5) * 230, bx = cx + Math.cos(a) * r0 * 0.9, by = cy + Math.sin(a) * r0 * 0.8, grow = eo(seg(lt, bu - 0.2 + rnd(i) * 0.3, bu + 0.7)), col = co + rnd(i + 9) * 0.4 - 0.1;
        if (lt < col) bubble(bx, by, 6 + grow * (26 + rnd(i + 2) * 34), 0.95);
        else { const k = (lt - col) / 0.35; if (k < 1) { bubble(bx, by, (1 - k) * 40, 0.9); burst(bx, by, 0.5 * Math.sin(k * Math.PI) * 1.4, i % 2 ? '#F2C14E' : '#FFF3C8', i, 10); } } }
      if (lt > co) rings(cx, cy, clamp((lt - co) / 0.9), 4, '255,243,200', 520);
      label('BUBBLES', 280, 330, tag(lt, bu - 0.1), -0.04, 66, PAPER, BLUE);
      label('COLLAPSE', 760, 560, tag(lt, co - 0.1), 0.04, 66, PAPER, CRIM);
      label('A LOT OF ENERGY', 540, 1150, tag(lt, en - 0.1), -0.02, 66, PAPER, GOLD);
    } });
    cue(s6, 'whoosh', { gain: 0.4 }); cue(s6 + bu, 'bubbles', { dur: 1.2, gain: 0.3 }); cue(s6 + co, 'pop', { gain: 0.45 }); cue(s6 + co + 0.35, 'sparkle', { dur: 0.8, gain: 0.3 }); cue(s6 + en, 'slam', { gain: 0.5 }); }

  // ───────── 5 · bombardier beetle, pulsing jet ─────────
  { const st = cut(4), bo = at('bombardier', 4), pu = at('pulsing', 4), al = at('almost', 4), bl = at('boiling', 4);
    add({ id: 'S07', at: st, cam: [620, 860], zoom: 0.08, note: 'big bombardier beetle, hot jet of steam puffs pulsing out of its tail tip; tags NO. 3 BOMBARDIER BEETLE, PULSING JET, ALMOST BOILING', draw(lt, d, t) {
      meadow(t, { ground: 1300, sky0: '#C8DCA8', sky1: '#F2E8C0' });
      const B = { x: 700, y: 1000, s: 1.15, rot: 0 }; const n = bpt(B, NOZ[0], NOZ[1]);
      jet(n[0], n[1], Math.PI + 0.12, 700, t, tag(lt, pu - 0.9, 0.5), { pulse: 16 });
      beetle(B.x, B.y, B.s, { t, walk: 0, jaw: 0 });
      steamPuffs(n[0] - 160, n[1] - 60, t, tag(lt, al - 0.3), 5, 1);
      label('NO. 3 BOMBARDIER BEETLE', 540, 250, tag(lt, bo - 0.15), -0.03, 58, PAPER, BLUE);
      label('PULSING JET', 330, 640, tag(lt, pu - 0.1), -0.05, 62, PAPER, CRIM);
      label('ALMOST BOILING', 560, 1190, tag(lt, al - 0.1), 0.03, 70, PAPER, CRIM);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + bo, 'pop', { gain: 0.45 }); cue(st + pu - 0.5, 'sizzle', { dur: 1.6, gain: 0.3 }); cue(st + pu, 'tock', { gain: 0.4 }); cue(st + al, 'alarm', { dur: 0.6, gain: 0.3 }); cue(st + bl, 'pop', { gain: 0.4 }); }
  // 6 · the heat is a chemical reaction inside
  { const st = cut(5), he = at('heat', 5), ch = at('chemical', 5), re = at('reaction', 5);
    add({ id: 'S08', at: st, cam: [520, 800], zoom: 0.07, note: 'cut-away of the beetle abdomen: stored liquid runs through the valve into the reaction chamber that glows and heats; tags HEAT, CHEMICAL REACTION', draw(lt, d, t) {
      page('#E4D4B0'); const k = eo(seg(lt, ch - 0.3, re + 0.8));
      cutaway(520, 840, 0.97, { t, valve: 1, drops: lt * 0.5, fill: 0.6, react: k, squeeze: 0.4 });
      label('THE HEAT', 300, 330, tag(lt, he - 0.1), -0.04, 64, PAPER, CRIM);
      label('CHEMICAL REACTION', 640, 1290, tag(lt, ch - 0.1), 0.03, 62, PAPER, BLUE);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + he, 'pop', { gain: 0.4 }); cue(st + ch, 'tock', { gain: 0.4 }); cue(st + re - 0.2, 'sizzle', { dur: 1.2, gain: 0.3 }); cue(st + re + 0.3, 'bubbles', { dur: 1.2, gain: 0.25 }); }

  // ───────── 7 · froghopper, 70 cm ─────────
  const s9 = cut(6);
  { const fr = at('froghopper', 6), ju = at('jumps', 6), se = at('seventy', 6);
    const jt0 = Math.max(ju + 0.1, 1.2), dur = 1.1, gy = 1300, H70 = 760, hs = 1.25;
    add({ id: 'S09', at: s9, cam: [540, 800], zoom: 0.05, note: 'meadow, big froghopper crouches then springs straight up; a ruler on the right marks 70 cm; tags NO. 4 FROGHOPPER, 70 CM', draw(lt, d, t) {
      meadow(t, { ground: gy }); const u = clamp((lt - jt0) / dur), up = 4 * u * (1 - u), k = lt < jt0 - 0.05 ? eo(seg(lt, 0, jt0 - 0.05)) * -0.0 : 1 - seg(lt, jt0 + 0.25, jt0 + 0.45) * 0.0;
      const kk = lt < jt0 ? 0 : 1, y = gy - 118 * hs - H70 * up, cr = lt < jt0 ? Math.sin(t * 5) * 3 : 0;
      // ruler
      const rx = 880, rh = H70 * eo(seg(lt, se - 0.6, se + 0.2)); if (rh > 0) { piece(RR(rx - 40, gy - rh - 20, 80, rh + 20, 10), '#F0D58A', 0.8); for (let i = 0; i <= 7; i++) { const yy = gy - (i / 7) * H70; if (yy > gy - rh) { stroke([[rx - 40, yy], [rx - 10 - (i % 2 ? 0 : 12), yy]], INK, 4); bigText(String(i * 10), rx + 90, yy, 40, INK, 0, 1); } } }
      if (lt > jt0 - 0.05) { const peak = H70 * 4 * 0.25; const my = gy - H70 * (u < 0.5 ? 4 * u * (1 - u) : 1) ; stroke([[rx - 120, my], [rx + 40, my]], CRIM, 6); }
      hopper({ x: 420, y: y + cr, s: hs, k: kk, gy: 118, t, rot: lt < jt0 ? 0 : -0.15 * Math.sin(u * Math.PI) });
      label('NO. 4 FROGHOPPER', 400, 250, tag(lt, fr - 0.1), -0.03, 62, PAPER, GOLD);
      label('UP TO 70 CM', 560, 460, tag(lt, se - 0.1), 0.04, 72, PAPER, CRIM);
    } });
    cue(s9, 'whoosh', { gain: 0.4 }); cue(s9 + fr, 'pop', { gain: 0.45 }); cue(s9 + jt0, 'boing', { gain: 0.45 }); cue(s9 + se, 'tock', { gain: 0.45 }); cue(s9 + jt0 + dur - 0.05, 'thud', { gain: 0.4 }); }
  // 8 · more than 400 times its own body weight
  { const st = cut(7), mo = at('more', 7), fo = at('four', 7), bw = at('body', 7), fc = at('force', 7);
    add({ id: 'S10', at: st, cam: [540, 780], zoom: 0.05, note: 'paper page: a 20 by 20 grid of tiny froghopper bodies fills up one by one to 400, the first one red labelled 1 BODY WEIGHT; counter 400+; tag IN FORCE', draw(lt, d, t) {
      page(); const n = Math.floor(400 * eo(seg(lt, fo - 0.2, fc + 0.2))); const cell = 46, gx = 540 - cell * 10, gy0 = 360;
      for (let i = 0; i < 400; i++) { const c = i % 20, r = Math.floor(i / 20), x = gx + c * cell + cell / 2, y = gy0 + r * cell + cell / 2; if (i >= Math.max(n, 1)) { piece(CIR(x, y, 3), 'rgba(120,90,50,0.35)', 0, false); continue; }
        ctx.save(); ctx.translate(x, y); ctx.scale(i === 0 ? 1.3 : 1, i === 0 ? 1.3 : 1); const col = i === 0 ? CRIM : (i % 2 ? '#B58E4C' : '#9A7438'); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, 18, 11, -0.2, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(14, -2); ctx.lineTo(22, 4); ctx.lineTo(12, 6); ctx.fill(); ctx.fillStyle = '#2A1A0C'; ctx.beginPath(); ctx.arc(9, -3, 2.6, 0, TAU); ctx.fill(); ctx.restore(); }
      bigText(fmt(Math.min(n, 400)) + (n >= 400 ? '+' : ''), 540, 190, 150, CRIM, -0.02, tag(lt, fo - 0.4));
      label('1 BODY WEIGHT', 250, 1330, tag(lt, bw - 0.1), -0.04, 52, PAPER, CRIM);
      label('MORE THAN 400 TIMES, IN FORCE', 590, 1290 + 80, tag(lt, mo - 0.1), 0.02, 46, PAPER, BLUE);
      if (lt > bw - 0.1) { ctx.save(); ctx.strokeStyle = CRIM; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(250, 1295 - 60); ctx.lineTo(gx + 10, gy0 + 40); ctx.stroke(); ctx.restore(); }
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + mo, 'pop', { gain: 0.4 }); cue(st + fo, 'slide', { dur: 1.4, gain: 0.3 }); cue(st + bw, 'tock', { gain: 0.4 }); cue(st + fc, 'slam', { gain: 0.5 }); }

  // ───────── 9 · but the last one jumps without legs ─────────
  { const st = cut(8), la = at('last', 8), ju = at('jumps', 8), wi = at('without', 8), le = at('legs', 8);
    add({ id: 'S11', at: st, cam: [560, 860], zoom: 0.08, note: 'dark spotlight: a big click beetle with its legs folding away, question marks drifting; tags THE LAST ONE, NO LEGS', draw(lt, d, t) {
      spot(t, 560, 820, '#6A4A2A'); const tk = eo(seg(lt, wi - 0.1, le + 0.2));
      clickBeetle({ x: 700, y: 780, s: 1.45, legs: tk, bend: 0, t });
      for (let i = 0; i < 4; i++) bigText('?', 160 + i * 260 + Math.sin(t * 1.5 + i) * 20, 380 + (i % 2) * 520 + Math.cos(t + i) * 20, 120 + (i % 2) * 40, 'rgba(255,230,190,0.3)', Math.sin(t + i) * 0.2, 1);
      label('THE LAST ONE', 400, 250, tag(lt, la - 0.1), -0.04, 70, PAPER, CRIM);
      label('NO LEGS USED', 640, 1150, tag(lt, wi - 0.1), 0.04, 70, PAPER, CRIM);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + la, 'pop', { gain: 0.45 }); cue(st + ju, 'tock', { gain: 0.4 }); cue(st + wi, 'slide', { dur: 0.7, gain: 0.3 }); cue(st + le, 'pop', { gain: 0.4 }); }

  // ───────── 10 · click beetle, 20 body lengths, latch and spring ─────────
  const s12 = cut(9), s13 = Wd('latch', 9) - 0.25;
  { const nu = at('number', 9), cb = at('click', 9), tw = at('twenty', 9), bl = at('body', 9);
    const jt0 = 1.2, gy = 1300;
    add({ id: 'S12', at: s12, cam: [540, 800], zoom: 0.05, note: 'meadow, click beetle on its back arches then flips high into the air; a column of 20 body-length blocks fills beside it; tags NO. 5 CLICK BEETLE, 20+ BODY LENGTHS', draw(lt, d, t) {
      meadow(t, { ground: gy }); const s = 0.85, u = clamp((lt - jt0) / 1.2), bend = lt < jt0 ? eo(seg(lt, 0.2, jt0)) : 1 - eo(seg(lt, jt0, jt0 + 0.15));
      const rot = lt < jt0 ? Math.PI : Math.PI + TAU * 0.0 + (Math.PI) * 2 * eio(u) - 0, yy = lt < jt0 ? gy - 56 * s : gy - 56 * s - 900 * 4 * u * (1 - u), xx = lt < jt0 ? 360 : 360 + 160 * u;
      // 20 blocks
      const kk = tag(lt, tw - 0.3, 0.4), nb = Math.floor(20 * eo(seg(lt, tw - 0.1, tw + 1.2))); for (let i = 0; i < 20; i++) { if (i >= nb) { piece(RR(840, gy - (i + 1) * 46, 120, 40, 8), 'rgba(80,50,20,0.22)', 0, false); continue; } piece(RR(840, gy - (i + 1) * 46, 120, 40, 8), i === 19 ? CRIM : '#C9A86A', 0.5); }
      if (kk > 0) bigText('20+', 900, gy - 20 * 46 - 90, 100, CRIM, 0.04, kk, '#FBF3DC');
      if (lt > jt0 - 0.05 && u < 0.5) burst(xx, gy - 20, 0.7 * eo(1 - seg(lt, jt0, jt0 + 0.35)) + 0.1, '#F2C14E', 0, 12);
      clickBeetle({ x: xx, y: yy, s, rot, bend, legs: lt < jt0 ? 0.2 : 1, t });
      label('NO. 5 CLICK BEETLE', 440, 200, tag(lt, cb - 0.15), -0.03, 62, PAPER, GOLD);
      label('BODY LENGTHS', 770, 1370, tag(lt, bl - 0.1), 0.03, 50, PAPER, CRIM);
    } });
    cue(s12, 'whoosh', { gain: 0.4 }); cue(s12 + nu, 'pop', { gain: 0.35 }); cue(s12 + cb, 'tock', { gain: 0.4 }); cue(s12 + jt0, 'slam', { gain: 0.55 }); cue(s12 + jt0 + 0.15, 'boing', { gain: 0.4 }); cue(s12 + tw, 'pop', { gain: 0.45 }); cue(s12 + jt0 + 1.15, 'thud', { gain: 0.35 });
    const la = Wd('latch', 9) - s13, sp = Wd('spring', 9) - s13;
    add({ id: 'S13', at: s13, cam: [500, 800], zoom: 0.06, note: 'cross-section of the hinge: the peg catches behind a lip while the soft cuticle spring stretches and glows, then the latch lets go and it snaps; tags LATCH, SPRING', draw(lt, d, t) {
      page('#E9DDBF'); const load = eo(seg(lt, la - 0.2, sp)), rel = lt > sp + 0.25, th = rel ? lerp(-0.35, 0.04, eo(seg(lt, sp + 0.25, sp + 0.33))) : -0.35 * load;
      clickMech({ x: 480, y: 820, s: 1.0, th, glow: rel ? Math.max(0, 1 - seg(lt, sp + 0.25, sp + 0.5)) : load, t });
      if (rel && lt < sp + 0.7) burst(450, 880, 1.0 * eo(1 - seg(lt, sp + 0.25, sp + 0.7)) + 0.1, '#FFF3C8', 0, 14);
      label('LATCH', 250, 1130, tag(lt, la - 0.1), -0.04, 70, PAPER, CRIM);
      label('SPRING', 560, 560, tag(lt, sp - 0.4), 0.03, 70, PAPER, BLUE);
      ctx.save(); ctx.strokeStyle = CRIM; ctx.lineWidth = 7; ctx.lineCap = 'round'; if (lt > la) { ctx.globalAlpha = tag(lt, la, 0.3); ctx.beginPath(); ctx.moveTo(310, 1085); ctx.lineTo(405, 965); ctx.stroke(); } ctx.restore();
    } });
    cue(s13, 'whoosh', { gain: 0.4 }); cue(s13 + la, 'tock', { gain: 0.45 }); cue(s13 + sp - 0.4, 'slide', { dur: 0.8, gain: 0.3 }); cue(s13 + sp + 0.25, 'slam', { gain: 0.55 }); }

  // ───────── 11 · which is hardest to believe? ─────────
  { const st = cut(10), ha = at('hardest', 10), an = at('ant', 10), be = at('beetle', 10), lg = at('legs', 10);
    add({ id: 'S14', at: st, cam: [540, 800], zoom: 0.04, note: 'two paper cards: top the ant snapping its jaws, bottom the click beetle with legs folded; a question mark between; tags FLINGS ITSELF, NO LEGS', draw(lt, d, t) {
      page(); const a = tag(lt, 0.0, 0.4), b = tag(lt, be - 0.5, 0.4);
      ctx.save(); ctx.translate((1 - a) * -800, 0); piece(RR(70, 150, 940, 560, 36), '#3A2A1E', 1.2); piece(RR(86, 166, 908, 528, 28), '#6A4A2A', 0, false);
      tjSide({ x: 470, y: 450, s: 0.8, jaw: jawAt(lt, 0.2, 1.6), t, legs: 0 }); ctx.restore();
      ctx.save(); ctx.translate((1 - b) * 800, 0); piece(RR(70, 760, 940, 560, 36), '#3A2A1E', 1.2); piece(RR(86, 776, 908, 528, 28), '#4A3A28', 0, false);
      clickBeetle({ x: 600, y: 1010, s: 1.0, legs: 1, t, bend: 0.25 * (0.5 + 0.5 * Math.sin(t * 3)) }); ctx.restore();
      disc('?', 540, 735, 0.9 + 0.08 * Math.sin(t * 5), CRIM, 120);
      label('HARDEST TO BELIEVE', 540, 100, tag(lt, ha - 0.1), -0.02, 58, PAPER, CRIM);
      label('FLINGS ITSELF', 300, 640, tag(lt, an - 0.1), -0.04, 52, PAPER, CRIM);
      label('NO LEGS', 780, 1250, tag(lt, be + 0.1), 0.04, 52, PAPER, BLUE);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + ha, 'pop', { gain: 0.4 }); cue(st + an, 'tock', { gain: 0.4 }); cue(st + be - 0.4, 'whoosh', { gain: 0.35 }); cue(st + be, 'pop', { gain: 0.4 }); cue(st + lg, 'sparkle', { dur: 0.8, gain: 0.3 }); }

  return { shots: S, cues: CUES };
}
