# Makes Nora's voice for some paragraphs on one machine (GitHub CPU, or Kaggle GPU via nora/kaggle_run.py).
#   python nora/gen.py p01,p04,p07
# Env NORA_DEVICE=cuda runs OmniVoice on the GPU (float16, NORA_DTYPE=float32 to change) and Whisper there too
# (NORA_ASR_DEVICE=cpu keeps Whisper on the CPU). Default cpu, float32: the GitHub route, unchanged.
# For each paragraph: OmniVoice clone (voice_female21.pt + the same design words as on Colab), Whisper checks every
# word against the text, a new seed when a phrase is missing (max 3 tries, best take kept).
# Writes out/<id>.wav (24 kHz mono 16-bit) and out/<id>.json (ok, seed, match, missing, words with times).
# Never exits non-zero because a check failed: join.py reports it. Exits non-zero only if the model cannot load.
import os, sys, json, re, time, difflib
import numpy as np, soundfile as sf, torch, librosa
from omnivoice import OmniVoice, VoiceClonePrompt
from faster_whisper import WhisperModel

ids = sys.argv[1].split(',')
job = json.load(open('nora/job.json', encoding='utf-8'))
paras = {p['id']: p for p in json.load(open('nora/paras.json', encoding='utf-8'))}
INS = job.get('instruct', 'female, young adult, moderate pitch, american accent')
SEEDS = job.get('seeds', [7, 21, 33])
GEN = job.get('gen', {})                         # extra OmniVoice options, e.g. {"num_step": 16}
DEV = os.environ.get('NORA_DEVICE', 'cpu')
GPU = DEV.startswith('cuda')
ASR_DEV = os.environ.get('NORA_ASR_DEVICE', 'cuda' if GPU else 'cpu')
DT = getattr(torch, os.environ.get('NORA_DTYPE', 'float16' if GPU else 'float32'))
os.makedirs('out', exist_ok=True)
torch.set_num_threads(os.cpu_count() or 4)

t0 = time.time()
model = OmniVoice.from_pretrained('k2-fsa/OmniVoice', device_map=DEV, dtype=DT)
SR = model.sampling_rate or 24000
prompt = VoiceClonePrompt.load(os.environ['NORA_PROMPT'])
asr = WhisperModel(job.get('whisper', 'small.en'), device=ASR_DEV, compute_type='float16' if ASR_DEV == 'cuda' else 'int8',
                   cpu_threads=os.cpu_count() or 4)
print(f'models loaded in {time.time() - t0:.0f} s ({os.cpu_count()} CPUs, voice on {DEV} {str(DT)[6:]}, '
      f'whisper on {ASR_DEV})', flush=True)

NUMW = set(('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen '
            'seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand '
            'million billion').split())

def norm(s):
    s = s.lower().replace('’', "'").replace('%', ' percent ').replace('&', ' and ')
    s = re.sub(r'(?<=[a-z])\.(?=[a-z])', '', s).replace("'", '')   # a.i. -> ai, it's -> its
    out = []
    toks = re.sub(r'[^a-z0-9]+', ' ', s).split()
    for k, t in enumerate(toks):
        # units Whisper writes as symbols ($1,566, 19%) or leaves out: never count them as missing words
        if t in ('dollar', 'dollars', 'usd', 'percent', 'cents', 'bucks'): continue
        isnum = lambda x: any(c.isdigit() for c in x) or x in NUMW
        # "fifteen hundred AND sixty six" is one number: drop the "and" inside it
        if t == 'and' and out and out[-1] == '#' and k + 1 < len(toks) and isnum(toks[k + 1]): continue
        t = '#' if isnum(t) else t   # numbers: digits or words, same token
        if not (t == '#' and out and out[-1] == '#'): out.append(t)
    res, run = [], []                                                    # p d f -> pdf (runs of single letters)
    for t in out + ['']:
        if len(t) == 1 and t.isalpha(): run.append(t); continue
        res += [''.join(run)] if len(run) >= 2 else run
        run = []
        if t: res.append(t)
    return res

def squash(tokens):
    """letters and # only, no spaces: 'five point five' and '5.5' both become '#', 'the profit flow dot com' and
    'theprofitflow.com' both become 'theprofitflowcom' (30 Nov: true takes failed on these written forms)"""
    s = ''.join(x for x in tokens if x not in ('point', 'dot'))
    return re.sub('#+', '#', s)

def check(text, heard):
    t, h = norm(text), norm(heard)
    sm = difflib.SequenceMatcher(None, t, h, autojunk=False)
    hs = squash(h)
    miss = []
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if (op == 'delete' and i2 - i1 >= 2) or (op == 'replace' and i2 - i1 >= 3 and j2 - j1 <= i2 - i1 - 2):
            chunk = t[i1:i2]
            # the same words heard in another written form (a decimal, a web address) are not missing
            if op == 'replace' and squash(chunk) and squash(chunk) in squash(h[j1:j2]):
                continue
            if op == 'delete' and squash(chunk) in ('#', '') :
                continue
            miss.append(' '.join(chunk))
    return round(sm.ratio(), 3), miss

def trim(a, th=0.008):                           # same trim as the Colab voice cell
    i = np.where(np.abs(a) > th)[0]
    return a[max(0, i[0] - 960): i[-1] + 2400] if len(i) else a

def words_of(a):
    y = librosa.resample(a, orig_sr=SR, target_sr=16000).astype(np.float32)
    segs, _ = asr.transcribe(y, language='en', beam_size=5, word_timestamps=True, condition_on_previous_text=False)
    return [[w.word.strip(), round(w.start, 3), round(w.end, 3)] for s in segs for w in (s.words or []) if w.word.strip()]

for pid in ids:
    text = paras[pid]['text']
    best, tries = None, []
    for seed in SEEDS:
        t1 = time.time()
        try:
            torch.manual_seed(seed)
            a = np.asarray(model.generate(text=text, voice_clone_prompt=prompt, instruct=INS, **GEN)[0], dtype=np.float32)
            a = trim(a)
            a = a / (np.abs(a).max() + 1e-9) * 0.9
            W = words_of(a)
            sc, miss = check(text, ' '.join(w[0] for w in W))
        except Exception as e:                   # a crash on one take counts as a failed take
            print(f'{pid} seed {seed}: ERROR {e!r}', flush=True)
            tries.append({'seed': seed, 'error': repr(e)[:300], 'secs': round(time.time() - t1)})
            continue
        ok = not miss and sc >= 0.9
        tries.append({'seed': seed, 'match': sc, 'missing': miss, 'audio': round(len(a) / SR, 2), 'secs': round(time.time() - t1)})
        print(f'{pid} seed {seed}: {len(a)/SR:.1f} s audio in {time.time()-t1:.0f} s, match {sc}'
              f'{"  MISSING " + str(miss) if miss else ""}{"  OK" if ok else ""}', flush=True)
        if best is None or (ok, -len(miss), sc) > (best['ok'], -len(best['missing']), best['match']):
            best = {'ok': ok, 'seed': seed, 'match': sc, 'missing': miss, 'audio': a, 'words': W}
        if ok: break
    rec = {'id': pid, 'ok': bool(best and best['ok']), 'tries': tries, 'sr': SR}
    if best:
        sf.write(f'out/{pid}.wav', best['audio'], SR, subtype='PCM_16')
        rec.update(seed=best['seed'], match=best['match'], missing=best['missing'], dur=round(len(best['audio']) / SR, 3), words=best['words'])
    json.dump(rec, open(f'out/{pid}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'job done in {time.time() - t0:.0f} s', flush=True)
