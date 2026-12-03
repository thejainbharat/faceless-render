# Joins the paragraph takes in script order with short gaps into one WAV, plus word times and a report.
#   python3 nora/join.py <dir with <id>.wav + <id>.json> <out dir>
# Plain Python (no libraries). Writes nora.wav, words.json, report.json, report.txt.
# Gap after a paragraph: its own "gap" in paras.json, else job "gap" (0.35 s). Lead 0.2 s, tail 0.5 s.
import hashlib, json, os, sys, wave

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
job = json.load(open('nora/job.json', encoding='utf-8'))
paras = json.load(open('nora/paras.json', encoding='utf-8'))
GAP, LEAD, TAIL = float(job.get('gap', 0.35)), 0.2, 0.5

frames, words, rows, bad, sr, t = [], [], [], [], None, LEAD
for k, p in enumerate(paras):
    pid, jf, wf = p['id'], os.path.join(src, p['id'] + '.json'), os.path.join(src, p['id'] + '.wav')
    if not (os.path.exists(jf) and os.path.exists(wf)):
        bad.append(f'{pid}: no result came back (its job crashed or timed out)')
        rows.append({'id': pid, 'ok': False, 'error': 'no result'}); continue
    rec = json.load(open(jf, encoding='utf-8'))
    with wave.open(wf, 'rb') as w:
        if sr is None:
            sr = w.getframerate()
            frames.append(b'\0\0' * int(LEAD * sr))
        if (w.getframerate(), w.getnchannels(), w.getsampwidth()) != (sr, 1, 2):
            sys.exit(f'JOIN ERROR: {pid}.wav is not {sr} Hz mono 16-bit')
        n = w.getnframes(); frames.append(w.readframes(n))
    dur = n / sr
    for wd, a, b in rec.get('words', []):
        words.append({'word': wd, 'start': round(t + a, 3), 'end': round(t + b, 3), 'para': pid})
    rows.append({'id': pid, 'ok': rec['ok'], 'start': round(t, 3), 'end': round(t + dur, 3), 'seed': rec.get('seed'),
                 'match': rec.get('match'), 'missing': rec.get('missing', []), 'tries': rec.get('tries', [])})
    if not rec['ok']:
        bad.append(f'{pid}: still failing after {len(rec.get("tries", []))} tries, best match {rec.get("match")}, '
                   f'missing {rec.get("missing")}, text: {p["text"][:120]}')
    gap = TAIL if k == len(paras) - 1 else float(p.get('gap', GAP))
    frames.append(b'\0\0' * int(gap * sr)); t += dur + gap

report = {'ok': not bad, 'problems': bad, 'paragraphs': rows}
if sr:
    with wave.open(os.path.join(out, 'nora.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(b''.join(frames))
    report.update(sr=sr, duration=round(t, 3),
                  sha256=hashlib.sha256(open(os.path.join(out, 'nora.wav'), 'rb').read()).hexdigest())
    json.dump({'sr': sr, 'duration': round(t, 3), 'words': words,
               'paragraphs': [{k: r[k] for k in ('id', 'start', 'end')} for r in rows if 'start' in r]},
              open(os.path.join(out, 'words.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(report, open(os.path.join(out, 'report.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
lines = [f'RESULT {"OK" if not bad else "FAILED"}: {len(paras)} paragraphs, {report.get("duration", 0):.1f} s of voice']
for r in rows:
    if 'start' in r:
        lines.append(f'  {r["id"]}: {r["end"] - r["start"]:.1f} s, seed {r["seed"]}, match {r["match"]}, '
                     f'{len(r["tries"])} {"try" if len(r["tries"]) == 1 else "tries"}{"" if r["ok"] else "  FAILED"}')
lines += ['PROBLEM ' + b for b in bad]
if sr: lines.append(f'SHA256 {report["sha256"]}')
open(os.path.join(out, 'report.txt'), 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
print('\n'.join(lines))
