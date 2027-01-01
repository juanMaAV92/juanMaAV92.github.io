"""Resume results.jsonl en el JSON que lee la página: mediana, mínimo y máximo de las corridas, y el veredicto por pareja."""
import json, re, statistics as st, sys
src, out = sys.argv[1:3]
R = [json.loads(l) for l in open(src)]
assert not [r for r in R if r.get('error') or r.get('oom')], 'hay corridas con error'
by = lambda test, lang: sorted((r for r in R if r['test'] == test and r['lang'] == lang), key=lambda r: r['rep'])
def s3(v): return {'mid': round(st.median(v), 4), 'min': round(min(v), 4), 'max': round(max(v), 4)}
pairs = {}
def both(name, test, f):
    v = {l: [f(r) for r in by(test, l)] for l in ('go', 'kt')}
    n = min(map(len, v.values())); ratio = st.median(v['kt']) / st.median(v['go']) if st.median(v['go']) else None
    same = all(k > g for g, k in zip(v['go'], v['kt'])) or all(k < g for g, k in zip(v['go'], v['kt']))
    pairs[name] = {'ratio': round(ratio, 3) if ratio else None, 'differs': bool(n and same and ratio and (ratio > 1.1 or ratio < 1 / 1.1))}
    return {l: s3(v[l]) for l in v}
def supported(r):
    last = 0
    for s in r['steps']:
        if s['bad'] or s['ok_per_s'] < .99 * s['users'] or s['p99'] >= 200: break
        last = s['users']
    return last
D = {'runs': min(len(by(t, l)) for t in {r['test'] for r in R} for l in ('go', 'kt'))}
D['idle'] = {'ready': both('ready', 'idle', lambda r: r['ready_s']), 'mem': both('idle_mem', 'idle', lambda r: r['idle_mb'])}
D['cold'] = {'p99': both('cold_p99', 'cold', lambda r: r['ms']['p(99)']), 'seconds': {l: [round(st.median(r['seconds'][i]['p99'] for r in by('cold', l)), 1) for i in range(60)] for l in ('go', 'kt')}}
D['supported'] = both('supported', 'users', supported)
def step(l, i):
    S = [r['steps'][i] for r in by('users', l)]; m = lambda f: round(st.median(map(f, S)), 3)
    return {'users': S[0]['users'], 'served': m(lambda s: s['ok_per_s']), 'p99': m(lambda s: s['p99']), 'cpu': m(lambda s: s['use']['svc']['cores']), 'mem': m(lambda s: s['use']['svc']['mem_mb'])}
D['steps'] = {l: [step(l, i) for i in range(len(by('users', l)[0]['steps']))] for l in ('go', 'kt')}
D['scenarios'] = {}
for t in ('capacity', 'read', 'write', 'slow'):
    f = {'rps': lambda r: r['ok_per_s'], 'p50': lambda r: r['ms']['p(50)'], 'p95': lambda r: r['ms']['p(95)'], 'p99': lambda r: r['ms']['p(99)'],
         'errors': lambda r: r['other'], 'busy': lambda r: r['busy'] / (r['busy'] + r['ok']), 'unsent': lambda r: r['dropped'],
         'cpu': lambda r: r['use']['svc']['cores'], 'mem': lambda r: r['use']['svc']['mem_mb'], 'db': lambda r: r['use']['db']['cores'],
         'cpuPerReq': lambda r: r['use']['svc']['cores'] / r['ok_per_s'] * 1e6}
    if t == 'write': f['pending'] = lambda r: r['outbox_pending']
    m = {k: both(f'{t}_{k}', t, g) for k, g in f.items()}
    D['scenarios'][t] = {l: {k: m[k][l] for k in m} for l in ('go', 'kt')}
num = lambda p: lambda r: float(re.search(p, r['text'], re.S)[1])
P = {'ok': num(r'peak +requests=\d+ ok=(\d+)'), 'busy': num(r'peak .*?errors=([\d.]+)%'), 'p99': num(r'peak .*?ok_p99=(\d+)'), 'busyP99': num(r'busy_503 p50=\d+ ms p99=(\d+)'),
     'lateErrors': num(r'from 3 s on: requests=\d+ errors=(\d+)'), 'unanswered': num(r'unanswered: (\d+)'), 'http500': num(r'peak .*?http_500=(\d+)')}
m = {k: both(f'peak_{k}', 'peak', g) for k, g in P.items()}
D['peak'] = {l: {k: m[k][l] for k in m} for l in ('go', 'kt')}
D['pairs'] = pairs
k6 = max(s['use']['k6']['cores'] for r in R for s in r.get('steps', []) + ([r] if r.get('use') else [])); dbc = max(s['use']['db']['cores'] for r in R for s in r.get('steps', []) + ([r] if r.get('use') else []))
D['hosts'] = {'k6': k6, 'db': dbc}
json.dump(D, open(out, 'w'), indent=1); print(json.dumps({'runs': D['runs'], 'supported': D['supported'], 'hosts': D['hosts'], 'pairs': pairs}, indent=0)[:6000])
