# Checks nora/paras.json and splits the paragraphs across voice jobs (one GitHub machine each).
# Prints GitHub step outputs: matrix=[{"i":1,"ids":"p01,p04"},...] and tag=...
# Balances by word count (longest paragraphs first, each to the least loaded job). Order is restored in join.py.
import json, re, sys

job = json.load(open('nora/job.json', encoding='utf-8'))
try:
    paras = json.load(open('nora/paras.json', encoding='utf-8'))
except Exception as e:
    sys.exit(f'PARAS ERROR: paras.json is not valid JSON: {e}')
if not isinstance(paras, list) or not paras:
    sys.exit('PARAS ERROR: paras.json must be a non-empty list of {"id": "...", "text": "..."}')
seen = set()
for n, p in enumerate(paras, 1):
    if not isinstance(p, dict) or not isinstance(p.get('id'), str) or not isinstance(p.get('text'), str):
        sys.exit(f'PARAS ERROR: item {n} needs a string "id" and a string "text"')
    if not re.fullmatch(r'[A-Za-z0-9_-]{1,40}', p['id']):
        sys.exit(f'PARAS ERROR: id "{p["id"]}" may only use letters, digits, - and _ (max 40)')
    if p['id'].startswith('nora-final'):
        sys.exit(f'PARAS ERROR: id "{p["id"]}" is reserved, pick another')
    if p['id'] in seen:
        sys.exit(f'PARAS ERROR: id "{p["id"]}" is used twice')
    if not re.search(r'[A-Za-z0-9]', p['text']):
        sys.exit(f'PARAS ERROR: paragraph "{p["id"]}" has no text')
    if 'gap' in p and not isinstance(p['gap'], (int, float)):
        sys.exit(f'PARAS ERROR: paragraph "{p["id"]}" gap must be a number of seconds')
    seen.add(p['id'])

n_jobs = max(1, min(int(job.get('max_jobs', 16)), len(paras)))
load = [[0, i, []] for i in range(n_jobs)]
for p in sorted(paras, key=lambda p: -len(p['text'].split())):
    j = min(load, key=lambda x: (x[0], x[1]))
    j[0] += len(p['text'].split()) + 8          # +8: each paragraph also pays a fixed Whisper check
    j[2].append(p['id'])
order = {p['id']: k for k, p in enumerate(paras)}
matrix = [{'i': j[1] + 1, 'ids': ','.join(sorted(j[2], key=order.get)), 'words': j[0]} for j in load if j[2]]
words = sum(len(p['text'].split()) for p in paras)
print(f'{len(paras)} paragraphs, {words} words, {len(matrix)} jobs', file=sys.stderr)
print('matrix=' + json.dumps(matrix))
print('tag=' + job['tag'])
