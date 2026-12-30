// draw(t) renders film time t (pure function of t). Shots own their camera; a shot can whip in from the last one.
import { W, H, setCtx, ctx, clamp, eo } from './core/lib.js';
import { T, loadTiming } from './core/timing.js';
import { buildShots } from './shots.js';
import { thumb } from './thumb.js';
import { tests } from './kittest.js';
const cv = document.getElementById('cv'); setCtx(cv.getContext('2d')); const OP = (window.OP = { ready: false });
function one(i, t) { const S = OP._shots, sh = S[i], end = i < S.length - 1 ? S[i + 1].at : T.dur; ctx.save(); sh.draw(t - sh.at, end - sh.at, t); ctx.restore(); ctx.globalAlpha = 1; }
function draw(t) {
  t = clamp(t, 0, T.dur - 1e-4); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const S = OP._shots; let i = S.length - 1; while (i > 0 && S[i].at > t) i--; const lt = t - S[i].at, tr = S[i].tr;
  if (tr && i > 0 && lt < 0.22) { const e = eo(lt / 0.22), [dx, dy] = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[tr]; ctx.save(); ctx.translate(dx * W * e, dy * H * e); one(i - 1, S[i].at - 0.001); ctx.restore(); ctx.save(); ctx.beginPath(); ctx.translate(-dx * W * (1 - e), -dy * H * (1 - e)); ctx.rect(0, 0, W, H); ctx.clip(); one(i, t); ctx.restore(); }
  else one(i, t);
}
(async () => { try {
  await document.fonts.load('900 100px Inter'); const script = await (await fetch('script.json', { cache: 'no-store' })).json(); await loadTiming();
  const { shots, cues } = buildShots(); shots.sort((a, b) => a.at - b.at); OP._shots = shots; OP.script = script; OP.duration = () => T.dur; OP.draw = draw;
  const TH = new URLSearchParams(location.search).get('thumb'), TS = new URLSearchParams(location.search).get('test');
  OP.frame = (t, q = 0.92) => { if (TH) thumb(TH); else if (TS) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); tests[Math.floor(t)](t); } else draw(t); return cv.toDataURL('image/jpeg', q); };
  OP.shots = () => shots.map((s, i) => ({ id: s.id, at: +s.at.toFixed(3), end: +(i < shots.length - 1 ? shots[i + 1].at : T.dur).toFixed(3), note: s.note || '' }));
  OP.captions = () => []; OP.cues = () => cues.slice().sort((a, b) => a.t - b.t); OP.ready = true;
  const q = new URLSearchParams(location.search); if (!q.has('capture')) draw(+(q.get('t') || 0));
} catch (e) { OP.bootError = String(e && e.stack || e); console.error(e); } })();
