
// ═══════════════ SCENES SHARED BY SEVERAL SHOTS ═══════════════
const SP = { x: 660, y: 1275, s: 0.95 };                       // the paralysed spider lying in the chamber
const onTunnel = (p) => { const n = TUN.length - 1, f = clamp(p) * n, i = Math.min(n - 1, Math.floor(f)), u = f - i, a = TUN[i], b = TUN[i + 1]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(b[1] - a[1], b[0] - a[0])]; };
/** the cut-away with the spider lying in the chamber. o = { t, egg 0..1, larvae: [[x,y,s,chew]], bites, wasp: {...}, seal } */
function chamber(t, o = {}) {
  section(t, { seal: o.seal ?? 1 });
  tarantula(SP.x, SP.y, SP.s, { t, curl: 1, gray: o.gray ?? 0.3, bites: o.bites });
  if (o.egg > 0) egg(530, 1062, 0.9 * o.egg, -0.5, 0.6);
  (o.larvae || []).forEach(([x, y, s, ch, rot]) => larva(x, y, s, { t, chew: ch, rot }));
  if (o.wasp) wasp(o.wasp.x, o.wasp.y, o.wasp.s, { t, ...o.wasp });
}
/** wasp behind a tarantula, tail curled under its belly (frame 0 and the sting shot) */
function stingScene(t, o) {
  desertSky(t, { G: 1250 }); ground(1250, t);
  const sx = o.sx ?? 500, sy = o.sy ?? 1330, ss = o.ss ?? 1.8;
  wasp(sx - 60, sy - 430 * ss * 0.5, 1.15 * ss / 1.8, { t, flap: o.flap ?? 1, sting: o.sting ?? 1.7, dir: 1 });
  tarantula(sx, sy, ss, { t, walk: o.walk ?? 0.8, curl: o.curl || 0, gray: o.gray || 0 });
}
function paperBG(col = '#D5B684', a = 0.5) { ctx.fillStyle = col; ctx.fillRect(-900, -900, W + 1800, H + 1800); if (!PAT) PAT = paperPattern(); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = PAT; ctx.fillRect(-900, -900, W + 1800, H + 1800); ctx.restore(); const g = ctx.createRadialGradient(540, 900, 400, 540, 900, 1300); g.addColorStop(0, 'rgba(60,35,15,0)'); g.addColorStop(1, 'rgba(60,35,15,0.35)'); ctx.fillStyle = g; ctx.fillRect(-900, -900, W + 1800, H + 1800); }
function disc(x, y, r, txt, fill = '#C8322B', size = 70) { piece(CIR(x, y, r), fill, 0.8); ctx.fillStyle = '#FBF6E8'; ctx.font = `700 ${size}px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, x, y + 4); }
function heartIcon(x, y, s, beat, col = '#D8332E') { ctx.save(); ctx.translate(x, y); const k = s * (1 + (beat ? 0.12 * Math.max(0, Math.sin(beat)) : 0)); ctx.scale(k, k); const p = new Path2D(); p.moveTo(0, 60); p.bezierCurveTo(-120, -20, -70, -90, 0, -35); p.bezierCurveTo(70, -90, 120, -20, 0, 60); p.closePath(); piece(p, col, 0.8); piece(ELL(-34, -34, 22, 12, -0.5), 'rgba(255,230,220,0.6)', 0, false); ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cutT = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const R = (st) => (w, i) => Wd(w, i) - st;          // word time relative to a shot that starts at st

  // 1 · frame 0: huge tarantula, wasp stinger pulling out from under it, dirt falling
  { const st = 0, en = Wd('three', 0) - 0.1;
    add({ id: 'S01', at: st, cam: [540, 900], zoom: 0.07, note: 'huge paper tarantula mid-step, wasp behind it with the stinger pulling out from between its legs, dirt falling; STILL ALIVE?', draw(lt, d, t) {
      stingScene(t, { sting: lerp(1.95, 1.2, eio(clamp(lt / 2))), flap: 1, walk: 0.9 });
      crumbs(t, 22, 80, 1000, 150, 1250, 3, '#B48C52', 0.9);
      label('STILL ALIVE?', 540, 215, tag(lt, 0.04), -0.03, 92, '#FBF6E8', '#C8322B');
    } });
    cue(0.05, 'thud', { gain: 0.5 }); cue(0.9, 'tock', { gain: 0.4 }); void en; }

  // 2 · three weeks, still alive: the larva on the lying spider, a heartbeat card
  { const st = Wd('three', 0) - 0.1, a = R(st)('three', 0), al = R(st)('alive', 0);
    add({ id: 'S02', at: st, cam: [540, 900], zoom: 0.06, note: 'cut-away chamber close: a larva chews on the lying spider, heart card pulses; ABOUT 3 WEEKS, ALIVE', draw(lt, d, t) {
      ctx.save(); view(640, 1130, 1.5); chamber(t, { larvae: [[560, 985, 0.62, 0.9, 0.0]], bites: [[-50, -170, 24]] }); ctx.restore();
      label('ABOUT 3 WEEKS', 540, 250, tag(lt, a), -0.03, 70);
      ecg(540, 520, 0.85, t, 'beat', tag(lt, al - 0.2)); label('ALIVE', 800, 640, tag(lt, al), 0.04, 66, '#FBF6E8', '#3F7A2E');
    } });
    cue(st, 'whoosh', { gain: 0.45 }); cue(st + a, 'pop', { gain: 0.5 }); cue(st + al - 0.2, 'heartbeat', { gain: 0.5 }); }

  // 3 · a tarantula hawk is a wasp
  { const st = cutT(1), hk = R(st)('hawk', 1), wa = R(st)('wasp', 1), en = Wd('stings', 1) - 0.5;
    add({ id: 'S03', at: st, cam: [540, 900], zoom: 0.05, note: 'desert, a big wasp flies across the sky, wings beating; TARANTULA HAWK, A WASP; a small tarantula walks below', draw(lt, d, t) {
      desertSky(t, { G: 1250 }); ground(1250, t);
      tarantula(250, 1370, 0.85, { t, walk: 1 });
      const k = eio(clamp(lt / 2.0)); wasp(lerp(-250, 560, k), 760 + Math.sin(t * 3) * 26 + (1 - k) * 80, 1.25, { t, flap: 1, sting: 0.15, rot: -0.1 });
      crumbs(t, 8, 100, 1000, 300, 1300, 7, '#EBD3A0', 0.3);
      label('TARANTULA HAWK', 540, 250, tag(lt, hk - 0.4), -0.03, 74); label('A WASP', 800, 1380, tag(lt, wa), 0.04, 66, '#FBF6E8', '#C8322B');
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + hk - 0.4, 'pop', { gain: 0.5 }); cue(st + wa, 'pop', { gain: 0.5 }); void en; }

  // 4 · she stings the tarantula between the legs
  { const st = Wd('stings', 1) - 0.5, sn = R(st)('stings', 1), bt = R(st)('between', 1), en = L(2) - 0.08;
    add({ id: 'S04', at: st, cam: [540, 900], zoom: 0.06, note: 'wasp lands behind the walking tarantula and curls her tail under its belly; red burst at the sting; BETWEEN THE LEGS with an arrow', draw(lt, d, t) {
      const k = eio(seg(lt, sn - 0.5, sn + 0.2));
      stingScene(t, { sting: lerp(0.4, 1.8, k), flap: lerp(1, 0.4, k), walk: lerp(0.9, 0.2, seg(lt, sn, sn + 0.8)), ss: 1.6, sx: 480, sy: 1340 });
      if (lt > sn - 0.05) burst(470, 1110, 1.1 * eob(seg(lt, sn - 0.05, sn + 0.35)) * (1 - seg(lt, sn + 0.9, sn + 1.4) * 0.6), '#E8443A', lt * 2);
      label('STINGS IT', 540, 235, tag(lt, sn), -0.03, 80, '#FBF6E8', '#C8322B');
      if (lt > bt - 0.1) { label('BETWEEN THE LEGS', 330, 1560 - 120, tag(lt, bt), 0.03, 52); const q = tag(lt, bt); if (q > 0) arrow(330, 1440, 450, 1190, '#FBF6E8', 12); }
    } });
    cue(st, 'whoosh', { gain: 0.45 }); cue(st + sn, 'thud', { gain: 0.55 }); cue(st + sn + 0.1, 'zip', { gain: 0.4 }); cue(st + bt, 'pop', { gain: 0.5 }); void en; }

  // 5 · the venom paralyses it but doesn't kill it
  { const st = cutT(2), pa = R(st)('paralyses', 2), kl = R(st)('kill', 2), en = Wd('because', 2) - 0.15;
    add({ id: 'S05', at: st, cam: [540, 900], zoom: 0.06, note: 'the spider sags and curls up grey as the venom works; PARALYSED; then a heart card keeps beating: NOT DEAD', draw(lt, d, t) {
      const c = eio(seg(lt, pa - 0.1, pa + 1.3));
      desertSky(t, { G: 1250 }); ground(1250, t);
      const wy = lerp(560, -300, eio(seg(lt, 0.2, 1.8))); wasp(lerp(420, 1100, eio(seg(lt, 0.2, 1.8))), wy, 1.0, { t, flap: 1, sting: 0.3, rot: -0.15 });
      tarantula(500, 1340, 1.6, { t, walk: lerp(0.5, 0, c), curl: c, gray: c * 0.45 });
      if (lt < pa + 1) crumbs(t, 6, 380, 560, 1000, 1300, 5, '#E4782C', 0.6);
      label('PARALYSED', 540, 235, tag(lt, pa), -0.03, 84, '#FBF6E8', '#C8322B');
      label('NOT DEAD', 540, 400, tag(lt, kl), 0.03, 70, '#FBF6E8', '#3F7A2E');
      ecg(540, 620, 0.8, t, 'beat', tag(lt, kl + 0.1));
    } });
    cue(st, 'slide', { dur: 0.8, gain: 0.35 }); cue(st + pa, 'plop', { gain: 0.55 }); cue(st + kl, 'pop', { gain: 0.5 }); cue(st + kl + 0.5, 'heartbeat', { gain: 0.45 }); void en; }

  // 6 · the larva needs it alive to feed on
  { const st = Wd('because', 2) - 0.15, la = R(st)('larva', 2), al = R(st)('alive', 2), fd = R(st)('feed', 2), en = L(3) - 0.08;
    add({ id: 'S06', at: st, cam: [540, 900], zoom: 0.05, note: 'a hungry larva on top, an arrow down to the paralysed spider with a heart card: NEEDS IT ALIVE, TO FEED ON', draw(lt, d, t) {
      paperBG(); const k = eob(seg(lt, 0.0, 0.45));
      larva(520, 590, 1.35 * k, { t, chew: 1 });
      if (lt > la) arrow(540, 740, 540, 900, '#FBF6E8', 18);
      tarantula(520, 1350, 1.0, { t, curl: 1, gray: 0.35 });
      ecg(790, 1050, 0.62, t, 'beat', tag(lt, al - 0.1));
      label('THE LARVA', 300, 300, tag(lt, la - 0.2), -0.03, 64); label('NEEDS IT ALIVE', 540, 1480, tag(lt, al), 0.02, 62, '#FBF6E8', '#3F7A2E'); label('TO FEED ON', 800, 330, tag(lt, fd), 0.04, 54);
    } });
    cue(st, 'whoosh', { gain: 0.45 }); cue(st + la, 'pop', { gain: 0.5 }); cue(st + al, 'heartbeat', { gain: 0.5 }); cue(st + fd, 'tock', { gain: 0.4 }); void en; }

  // 7 · she drags it across the sand to the burrow
  { const st = cutT(3), dr = R(st)('drags', 3), en = Wd('burrow', 3) - 0.25;
    add({ id: 'S07', at: st, cam: [540, 900], zoom: 0.05, note: 'desert: the wasp walks backwards pulling the grey curled spider by a leg across the sand toward a dark hole; dust puffs; DRAGS IT', draw(lt, d, t) {
      const G = 1250; desertSky(t, { G }); ground(G, t);
      piece(ELL(1010, G + 24, 120, 30), '#2B190E', 0.4, false); piece(ELL(1010, G + 30, 100, 20), '#120A05', 0, false);
      const u = lt / Math.max(d, 0.1), wx = lerp(430, 760, u), ws = 0.95, wy = G - 150 * ws;
      const spx = wx - 600 * ws, sps = 1.0;
      tarantula(spx, G + 90, sps, { t, curl: 1, gray: 0.4 });
      wasp(wx, wy, ws, { t, dir: -1, flap: 0, sting: 0.1, footY: 160 + 60, walk: 1, mouthOpen: 0.2 });
      const mx = wx - 150 * ws, my = wy + 22 * ws, hx = spx + 160 * sps, hy = G + 90 - 215 * sps + 110 * sps; const mid = [(mx + hx) / 2, Math.min(my, hy) - 40];
      stroke([[hx, hy], mid, [mx, my]], TD, 30); stroke([[hx, hy], mid, [mx, my]], TB, 20); piece(CIR(mid[0], mid[1], 15), TK, 0, false);
      for (let i = 0; i < 4; i++) puff(wx + 20 - i * 30, G + 6, ((t * 1.8 + i * 0.25) % 1), 0.8);
      label('DRAGS IT', 540, 250, tag(lt, dr), -0.03, 84);
    } });
    cue(st, 'slide', { dur: 1.0, gain: 0.35 }); cue(st + dr, 'pop', { gain: 0.5 }); cue(st + dr + 0.9, 'tock', { gain: 0.35 }); void en; }

  // 8 · down into the burrow she prepared
  { const st = Wd('burrow', 3) - 0.25, bu = R(st)('burrow', 3), pr = R(st)('prepared', 3), en = Wd('lays', 3) - 0.3;
    add({ id: 'S08', at: st, cam: [540, 900], zoom: 0.03, note: 'cut-away: the wasp backs down the tunnel pulling the spider; A BURROW SHE PREPARED', draw(lt, d, t) {
      const p = lerp(0.12, 0.8, eio(lt / Math.max(d, 0.1)));
      ctx.save(); view(lerp(420, 560, p), lerp(600, 900, p), lerp(1.0, 1.35, p)); section(t, { seal: 0 });
      const [wx, wy, a] = onTunnel(p), [sx, sy, sa] = onTunnel(p - 0.3);
      tarantula(sx, sy + 40, 0.5, { t, curl: 1, gray: 0.4, rot: sa, dir: 1 });
      wasp(wx, wy, 0.6, { t, dir: -1, flap: 0, sting: 0.1, rot: -a, footY: 150, walk: 0.5 });
      ctx.restore();
      label('HER BURROW', 540, 260, tag(lt, bu), -0.03, 74); label('SHE PREPARED IT', 540, 400, tag(lt, pr), 0.03, 60);
    } });
    cue(st, 'whoosh', { gain: 0.45 }); cue(st + bu, 'pop', { gain: 0.5 }); cue(st + pr, 'tock', { gain: 0.4 }); void en; }

  // 9 · she lays a single egg on it
  { const st = Wd('lays', 3) - 0.3, ly = R(st)('lays', 3), sg = R(st)('single', 3), eg = R(st)('egg', 3), en = L(4) - 0.08;
    add({ id: 'S09', at: st, cam: [540, 900], zoom: 0.06, note: 'chamber close: the wasp curls her tail to the spider abdomen and a glowing egg appears; ONE EGG', draw(lt, d, t) {
      ctx.save(); view(640, 1080, 1.55);
      chamber(t, { egg: eob(seg(lt, eg - 0.1, eg + 0.3)), wasp: { x: 710, y: 900, s: 0.55, dir: 1, flap: 0, sting: 0.78, footY: 65, walk: 0 } });
      ctx.restore();
      label('LAYS AN EGG', 540, 250, tag(lt, ly), -0.03, 74); label('JUST ONE', 800, 1480, tag(lt, sg), 0.04, 66, '#FBF6E8', '#C8322B');
    } });
    cue(st, 'slide', { dur: 0.7, gain: 0.35 }); cue(st + ly, 'pop', { gain: 0.5 }); cue(st + eg, 'sparkle', { dur: 0.8, gain: 0.4 }); void en; }

  // 10 · she seals the burrow and flies off, the spider is left paralysed
  { const st = cutT(4), se = R(st)('seals', 4), fl = R(st)('flies', 4), pa = R(st)('paralysed', 4), en = L(5) - 0.08;
    add({ id: 'S10', at: st, cam: [540, 900], zoom: 0.02, note: 'cut-away wide: the wasp climbs out, pushes soil into the hole (SEALED), flies off over the desert; camera sinks to the spider and egg in the dark chamber; LEFT PARALYSED', draw(lt, d, t) {
      const z = lerp(1.0, 1.65, eio(seg(lt, fl + 0.8, d))), cy = lerp(700, 1130, eio(seg(lt, fl + 0.8, d)));
      ctx.save(); view(lerp(540, 640, eio(seg(lt, fl + 0.8, d))), cy, z);
      const sealK = eio(seg(lt, se, se + 1.1));
      chamber(t, { egg: 1, seal: sealK });
      const out = lt < fl;
      if (lt < se - 0.3) { const [wx, wy, a] = onTunnel(lerp(0.4, 0.0, eio(seg(lt, 0, se - 0.3)))); wasp(wx, wy - 4, 0.6, { t, dir: -1, flap: 0, sting: 0.1, rot: -a, footY: 150, walk: 1 }); }
      else if (out) { const bob = Math.sin(t * 9) * 6; wasp(lerp(420, 380, sealK), SY - 100 + bob, 0.7, { t, dir: -1, flap: 0, sting: 0.05, footY: 160, walk: 0.3 }); }
      else { const u = eio(seg(lt, fl, fl + 1.2)); wasp(lerp(380, 1500, u), lerp(SY - 100, -250, u), 0.7, { t, dir: 1, flap: 1, sting: 0.1, rot: -0.35 * u }); }
      ctx.restore();
      label('SEALS IT', 540, 220, tag(lt, se) * (lt < fl - 0.2 ? 1 : 0), -0.03, 80, '#FBF6E8', '#C8322B'); label('FLIES OFF', 700, 330, tag(lt, fl) * (lt < pa - 0.5 ? 1 : 0), 0.04, 70);
      label('LEFT PARALYSED', 540, 300, tag(lt, pa - 0.2), -0.03, 74, '#FBF6E8', '#C8322B');
    } });
    cue(st + 0.1, 'slide', { dur: 0.8, gain: 0.3 }); cue(st + se, 'thud', { gain: 0.5 }); cue(st + se + 0.5, 'tock', { gain: 0.35 }); cue(st + fl, 'whoosh', { gain: 0.5 }); cue(st + pa - 0.2, 'plop', { gain: 0.5 }); cue(st + pa + 1.0, 'heartbeat', { gain: 0.4 }); void en; }

  // 11 · the egg hatches
  { const st = cutT(5), hc = R(st)('hatches', 5), en = Wd('chews', 5) - 0.3;
    add({ id: 'S11', at: st, cam: [540, 900], zoom: 0.07, note: 'extreme close on the egg stuck to the spider: it wobbles, cracks in two and a tiny larva wriggles out; THE EGG HATCHES', draw(lt, d, t) {
      ctx.save(); view(520, 1050, 2.4);
      section(t, { seal: 1 }); tarantula(SP.x, SP.y, SP.s, { t, curl: 1, gray: 0.3 });
      const k = seg(lt, hc, hc + 0.5), wob = lt < hc ? Math.sin(t * 22) * 0.06 * seg(lt, 0, hc) : 0;
      if (k <= 0) egg(530, 1062, 0.9, -0.5 + wob, 0.5);
      else { for (const sd of [-1, 1]) { ctx.save(); ctx.translate(530 + sd * 40 * k, 1062 + 8 * k); ctx.rotate(-0.5 + sd * 0.5 * k); ctx.scale(0.9, 0.9); ctx.beginPath(); ctx.rect(sd < 0 ? -80 : 0, -50, 80, 100); ctx.clip(); egg(sd * -26 * 0, 0, 1, 0, 0); ctx.restore(); }
        larva(530, 1062 - 14 * k, 0.22 + 0.2 * eo(k), { t, chew: 0.4, rot: -0.3 }); }
      ctx.restore();
      label('THE EGG HATCHES', 540, 250, tag(lt, hc - 0.1), -0.03, 70);
    } });
    cue(st, 'zip', { gain: 0.4 }); cue(st + hc, 'pop', { gain: 0.6 }); cue(st + hc + 0.2, 'plop', { gain: 0.45 }); void en; }

  // 12 · the larva chews on the spider's body to grow
  { const st = Wd('chews', 5) - 0.3, ch = R(st)('chews', 5), gr = R(st)('grow', 5), en = Wd('avoids', 5) - 0.3;
    add({ id: 'S12', at: st, cam: [540, 900], zoom: 0.05, note: 'chamber close: the larva chews the spider body, crumbs fly, bite marks appear and the larva swells; CHEWS ITS BODY, TO GROW', draw(lt, d, t) {
      const gk = eio(seg(lt, 0, d)), n = Math.floor(lerp(1, 4, gk));
      ctx.save(); view(600, 1100, 1.7);
      chamber(t, { larvae: [[580, 985, lerp(0.45, 0.9, gk), 1, 0.0]], bites: [[-30, -178, 22], [-110, -150, 20], [20, -190, 18], [-170, -110, 22]].slice(0, n) });
      ctx.restore();
      label('CHEWS ITS BODY', 540, 250, tag(lt, ch), -0.03, 70); label('TO GROW', 540, 1450, tag(lt, gr), 0.03, 70, '#FBF6E8', '#C8322B');
    } });
    cue(st, 'slide', { dur: 0.8, gain: 0.3 }); cue(st + ch, 'tock', { gain: 0.45 }); cue(st + ch + 0.7, 'tock', { gain: 0.4 }); cue(st + gr, 'pop', { gain: 0.5 }); void en; }

  // 13 · but it avoids the vital organs until almost fully grown
  { const st = Wd('avoids', 5) - 0.3, av = R(st)('avoids', 5), vi = R(st)('vital', 5), fu = R(st)('fully', 5), en = Wd('which', 5) - 0.2;
    add({ id: 'S13', at: st, cam: [540, 900], zoom: 0.04, note: 'cross-section of the spider abdomen: heart, lungs, gut; the larva nibbles around the edge and curls past the glowing vital organs; AVOIDS, VITAL ORGANS, ALMOST FULLY GROWN', draw(lt, d, t) {
      paperBG('#5E4630', 0.5);
      const g = eio(seg(lt, vi - 0.3, vi + 0.5));
      abdomenX(560, 900, 1.0, { t, glow: g, bite: eio(seg(lt, 0, d)) });
      const gk = eio(seg(lt, 0, d)); larva(190, 1190 - gk * 40, lerp(0.7, 1.15, gk), { t, chew: 1, rot: -0.5 });
      if (lt > av) { const k = eio(seg(lt, av, av + 0.7)); ctx.save(); ctx.setLineDash([24, 18]); ctx.strokeStyle = '#FBF6E8'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(250, 1000); ctx.quadraticCurveTo(300, 1380, 640, 1360); ctx.quadraticCurveTo(960, 1330, 1000, 1160); ctx.stroke(); ctx.restore(); void k; }
      label('AVOIDS', 300, 300, tag(lt, av), -0.04, 84, '#FBF6E8', '#C8322B'); label('THE VITAL ORGANS', 640, 410, tag(lt, vi), 0.03, 62); label('UNTIL ALMOST FULLY GROWN', 540, 1480, tag(lt, fu - 0.2), -0.02, 46);
    } });
    cue(st, 'zip', { gain: 0.4 }); cue(st + av, 'plop', { gain: 0.5 }); cue(st + vi, 'sparkle', { dur: 0.8, gain: 0.4 }); cue(st + vi + 0.3, 'heartbeat', { gain: 0.5 }); cue(st + fu, 'pop', { gain: 0.5 }); void en; }

  // 14 · which keeps the spider alive and fresh
  { const st = Wd('which', 5) - 0.2, ke = R(st)('keeps', 5), al = R(st)('alive', 5), fr = R(st)('fresh', 5), en = L(6) - 0.08;
    add({ id: 'S14', at: st, cam: [540, 900], zoom: 0.05, note: 'chamber: big larva on the spider, heart card beating; KEEPS IT ALIVE, ALIVE AND FRESH', draw(lt, d, t) {
      ctx.save(); view(620, 1120, 1.45); chamber(t, { larvae: [[570, 975, 0.95, 1, 0]], bites: [[-30, -178, 22], [-110, -150, 20], [20, -190, 18], [-170, -110, 22]] }); ctx.restore();
      ecg(540, 450, 0.9, t, 'beat', tag(lt, ke));
      label('KEEPS IT ALIVE', 540, 250, tag(lt, ke), -0.03, 70); label('ALIVE AND FRESH', 540, 1480, tag(lt, al), 0.03, 66, '#FBF6E8', '#3F7A2E');
    } });
    cue(st, 'whoosh', { gain: 0.45 }); cue(st + ke, 'heartbeat', { gain: 0.5 }); cue(st + al, 'pop', { gain: 0.5 }); void en; }

  // 15a · five growth stages over about three weeks
  { const st = cutT(6), fv = R(st)('five', 6), th = R(st)('three', 6), en = Wd('eating', 6) - 0.3;
    add({ id: 'S15', at: st, cam: [540, 900], zoom: 0.04, note: 'a staircase of five larvae, each bigger, with number discs 1 to 5; then a three week bar; FIVE GROWTH STAGES, ABOUT 3 WEEKS', draw(lt, d, t) {
      paperBG('#D9BC88', 0.5);
      const sc = [0.42, 0.62, 0.85, 1.1, 1.4];
      for (let i = 0; i < 5; i++) { const a = fv - 0.1 + i * 0.36, k = eob(seg(lt, a, a + 0.3)); if (k <= 0) continue; const y = 470 + i * 215;
        ctx.save(); ctx.translate(540, y); ctx.scale(k, k); ctx.translate(-540, -y); piece(RR(130, y - 92, 820, 184, 20), '#F1E4C6', 0.7); disc(215, y, 60, String(i + 1), i === 4 ? '#C8322B' : '#8A6A3A', 66); larva(640 + (i - 2) * 12, y + 20, sc[i] * 0.95, { t, chew: 0.5 }); ctx.restore(); }
      label('FIVE GROWTH STAGES', 540, 250, tag(lt, fv), -0.03, 66);
      if (lt > th - 0.1) { const k = tag(lt, th - 0.1); ctx.save(); ctx.translate(540, 1500); ctx.scale(k, k); piece(RR(-390, -42, 780, 84, 18), '#FBF6E8', 0.7); piece(RR(-370, -22, 740 * eio(seg(lt, th, d)), 44, 12), '#C8322B', 0, false); ctx.restore(); label('ABOUT 3 WEEKS', 540, 1420, k, 0.0, 50); }
    } });
    cue(st, 'whoosh', { gain: 0.45 }); for (let i = 0; i < 5; i += 2) cue(st + fv - 0.1 + i * 0.36, 'pop', { gain: 0.45 }); cue(st + th - 0.1, 'tock', { gain: 0.45 }); void en; }

  // 15b · eating its host bit by bit
  { const st = Wd('eating', 6) - 0.3, ea = R(st)('eating', 6), bi = R(st)('bit', 6), en = L(7) - 0.08;
    add({ id: 'S15b', at: st, cam: [540, 900], zoom: 0.05, note: 'chamber close: the big larva takes bite after bite; EATING ITS HOST, BIT BY BIT', draw(lt, d, t) {
      const n = (lt > bi ? 1 : 0) + (lt > bi + 0.35 ? 1 : 0) + (lt > bi + 0.7 ? 1 : 0);
      ctx.save(); view(600, 1100, 1.55); chamber(t, { larvae: [[570, 975, 1.0, 1, 0]], bites: [[-30, -178, 22], [-110, -150, 20], [20, -190, 18], [-170, -110, 22], [-60, -110, 24], [-140, -190, 20], [60, -140, 20]].slice(0, 4 + n) }); ctx.restore();
      label('EATING ITS HOST', 540, 250, tag(lt, ea), -0.03, 66); label('BIT BY BIT', 540, 1450, tag(lt, bi), 0.03, 80, '#FBF6E8', '#C8322B');
    } });
    cue(st, 'slide', { dur: 0.7, gain: 0.3 }); cue(st + bi, 'tock', { gain: 0.45 }); cue(st + bi + 0.4, 'tock', { gain: 0.4 }); void en; }

  // 16a · the spider only dies once the larva reaches the vital organs
  { const st = cutT(7), di = R(st)('dies', 7), rc = R(st)('reaches', 7), vi = R(st)('vital', 7), en = Wd('which', 7) - 0.2;
    add({ id: 'S16', at: st, cam: [540, 900], zoom: 0.04, note: 'abdomen cross-section: the larva creeps across to the heart; the heart card goes flat when it reaches it; ONLY THEN, VITAL ORGANS', draw(lt, d, t) {
      paperBG('#5E4630', 0.5); const k = eio(seg(lt, di, rc + 0.3)), dead = lt > rc + 0.3;
      abdomenX(560, 880, 1.0, { t, glow: 0.9, beat: dead ? 0 : 1, alive: dead ? 0 : 1, bite: 1 });
      larva(lerp(190, 440, k), lerp(1160, 640, k), 1.1, { t, chew: 1, rot: lerp(-0.5, -0.2, k) });
      ecg(540, 1400, 0.82, t, dead ? 'flat' : 'beat', tag(lt, 0.2), dead ? 'FLAT' : 'HEART');
      label('ONLY THEN DIES', 540, 250, tag(lt, di), -0.03, 70, '#FBF6E8', '#C8322B'); label('THE VITAL ORGANS', 640, 1130, tag(lt, vi), 0.03, 58);
    } });
    cue(st, 'whoosh', { gain: 0.45 }); cue(st + di, 'pop', { gain: 0.5 }); cue(st + rc, 'thud', { gain: 0.55 }); cue(st + vi, 'tock', { gain: 0.4 }); void en; }

  // 16b · which it leaves until last
  { const st = Wd('which', 7) - 0.2, ls = R(st)('last', 7), le = R(st)('leaves', 7), en = L(8) - 0.08;
    add({ id: 'S16b', at: st, cam: [540, 900], zoom: 0.04, note: 'a bar with five stage ticks: the larva travels along it to the heart at the far end; LAST', draw(lt, d, t) {
      paperBG('#D9BC88', 0.5);
      piece(RR(70, 800, 940, 110, 40), '#FBF6E8', 0.8); for (let i = 0; i < 5; i++) { piece(RR(120 + i * 150, 800, 8, 110, 4), '#8A6A3A', 0, false); ctx.fillStyle = '#3A2A1E'; ctx.font = `700 36px ${SERIF}`; ctx.textAlign = 'center'; ctx.fillText(String(i + 1), 160 + i * 150, 960); }
      const u = eio(seg(lt, 0, ls)); larva(lerp(190, 800, u), 770, 0.7, { t, chew: 0.6 });
      heartIcon(930, 600, 1.1, lt < ls ? t * 7.5 : 0, lt < ls ? '#D8332E' : '#9A7B74');
      label('THE VITAL ORGANS', 540, 300, tag(lt, 0.1), -0.03, 70); label('LAST', 540, 1250, tag(lt, ls - 0.1), 0.03, 130, '#FBF6E8', '#C8322B');
    } });
    cue(st, 'slide', { dur: 0.8, gain: 0.3 }); cue(st + le, 'tock', { gain: 0.4 }); cue(st + ls - 0.1, 'slam', { gain: 0.5 }); void en; }

  // 17 · so would you have guessed
  { const st = cutT(8), gu = R(st)('guessed', 8), al = R(st)('alive', 8), ea = R(st)('eaten', 8);
    add({ id: 'S17', at: st, cam: [540, 900], zoom: 0.07, note: 'back to the huge tarantula walking, calm now; WOULD YOU GUESS?, STILL ALIVE?', draw(lt, d, t) {
      desertSky(t, { G: 1250 }); ground(1250, t); tarantula(500, 1330, 1.8, { t, walk: 0.8 }); crumbs(t, 10, 80, 1000, 150, 1250, 9, '#EBD3A0', 0.4);
      label('WOULD YOU HAVE GUESSED?', 540, 215, tag(lt, gu - 0.2), -0.03, 62); label('STILL ALIVE?', 540, 330, tag(lt, al), 0.03, 92, '#FBF6E8', '#C8322B');
    } });
    cue(st, 'whoosh', { gain: 0.45 }); cue(st + gu - 0.2, 'pop', { gain: 0.5 }); cue(st + al, 'heartbeat', { gain: 0.5 }); cue(st + ea + 0.4, 'boing', { gain: 0.35 }); }

  return { shots: S, cues: CUES };
}
