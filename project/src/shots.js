// The film: approved cold open, then one file per story. Everything sits on the voice clock.
import { ctx } from './core/lib.js';
import { T, L, Le } from './core/timing.js';
import * as D from './dutch.js';
import s0a from './s0a.js';
import s0b from './s0b.js';
import s7 from './s7.js';
import s6 from './s6.js';
import s5 from './s5.js';
import s4 from './s4.js';
import s3 from './s3.js';
import s2 from './s2.js';
import s1 from './s1.js';
import end from './end.js';
const PARTS = [['s0b', 8, s0b], ['s7', 16, s7], ['s6', 37, s6], ['s5', 55, s5], ['s4', 72, s4], ['s3', 93, s3], ['s2', 121, s2], ['s1', 150, s1], ['end', 171, end]];
export function buildShots() {
  const a = s0a(), only = new URLSearchParams(location.search).get('only'), shots = a.shots, cues = a.cues, miss = [];
  const Q = (type, t, o = {}) => cues.push({ type, t: +Math.max(0, t).toFixed(3), ...o });
  for (const [name, base, f] of PARTS) {
    if (only && only !== name) { shots.push({ id: name + '_skip', at: L(base) - 0.06, draw: () => {} }); continue; }
    const c = (q) => String(q).toLowerCase().replace(/[^a-z0-9']+/g, ''); let n = 0;
    const b = (i) => L(base + i) - 0.06, e = (i) => Le(base + i);
    const w = (x, i, k = 1) => { const ln = T.words.filter((q) => q.line === base + i), ex = ln.filter((q) => c(q.w) === c(x)), h = ex.length ? ex : ln.filter((q) => c(q.w).startsWith(c(x))); if (!h[k - 1]) { miss.push(`${name}: "${x}" #${k} in line ${i}`); return b(i); } return h[k - 1].s - 0.05; };
    const sh = (at0, draw, o = {}) => { shots.push({ id: `${name}_${String(++n).padStart(2, '0')}`, at: at0, tr: o.tr, note: o.note || '', draw: (l, d, t) => { draw(l, d, t, l / d); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; D.vig(o.vig ?? 0.42); if (o.post) o.post(l, d, t); } }); if (o.tr) Q('whoosh', at0, {}); return at0; };
    f({ sh, Q, b, e, w });
  }
  if (miss.length) throw new Error('words not found: ' + miss.join(' | '));
  return { shots, cues };
}
