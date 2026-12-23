# Makes OmniVoice samples on GitHub's CPU machine. Reads samples.json, writes out/*.wav + out/timing.txt
# Each sample: id, text (or job text), instruct (voice design), ref (voice clone: a wav in refs/ + its ref_text), seed, params (any generate() option).
import json, time, os, torch, soundfile as sf
from omnivoice import OmniVoice
job = json.load(open('samples.json'))
os.makedirs('out', exist_ok=True)
t0 = time.time()
model = OmniVoice.from_pretrained('k2-fsa/OmniVoice', device_map='cpu', dtype=torch.float32)
log = [f'model load {time.time()-t0:.0f} s']
for s in job['samples']:
    torch.manual_seed(s.get('seed', 0))
    kw = dict(text=s.get('text', job.get('text')))
    if s.get('instruct'): kw['instruct'] = s['instruct']
    if s.get('ref'): kw['ref_audio'] = 'refs/' + s['ref']['audio']; kw['ref_text'] = s['ref']['text']
    kw.update(s.get('params', {}))
    t1 = time.time()
    audio = model.generate(**kw)
    sf.write(f"out/{s['id']}.wav", audio[0], 24000)
    log.append(f"{s['id']}: {len(audio[0])/24000:.1f} s of audio in {time.time()-t1:.0f} s  params={s.get('params', {})}")
    print(log[-1], flush=True)
open('out/timing.txt', 'w').write('\n'.join(log) + '\n')
