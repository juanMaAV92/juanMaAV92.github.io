#!/usr/bin/env python3
"""Corre en la máquina de carga. Alterna Go y Kotlin contra la máquina del servicio y la de PostgreSQL.
   run.py <trabajo.json>   {"name","reps","tests":[...],"rates":{...},"warm","measure","shutdown"}"""
import http.client, json, os, subprocess as sp, sys, threading, time
C = json.load(open('/bench/env.json')); SVC, DB, BUCKET = C['svc'], C['db'], C['bucket']
JOB = json.load(open(sys.argv[1])); OUT = f"/bench/out/{JOB['name']}.jsonl"; os.makedirs('/bench/out', exist_ok=True)
PG, K6 = C['pg'], C['k6']
W, M = JOB.get('warm', 120), JOB.get('measure', 120)

def sh(*a, check=True, timeout=900):
    r = sp.run(a, capture_output=True, text=True, timeout=timeout)
    if check and r.returncode: raise RuntimeError(f"{a[:6]}: {r.stderr[-800:]}")
    return r.stdout
def svc(*a, **k): return sh('docker', '-H', f'tcp://{SVC}:2375', *a, **k)
def db(*a, **k): return sh('docker', '-H', f'tcp://{DB}:2375', *a, **k)
def log(*a): print(time.strftime('%H:%M:%S'), *a, flush=True)

def api_stats(host, name):
    c = http.client.HTTPConnection(host, 2375, timeout=10) if host else None
    if c is None:
        import socket
        c = http.client.HTTPConnection('localhost', timeout=10); c.sock = socket.socket(socket.AF_UNIX); c.sock.connect('/var/run/docker.sock')
    c.request('GET', f'/containers/{name}/stats?stream=false&one-shot=true'); d = json.loads(c.getresponse().read()); c.close()
    m = d.get('memory_stats', {})
    return {'t': time.time(), 'cpu': d['cpu_stats']['cpu_usage']['total_usage'] / 1e9,
            'mem': (m.get('usage', 0) - m.get('stats', {}).get('inactive_file', 0)) / 1048576}

class Sampler(threading.Thread):
    def __init__(s): super().__init__(daemon=True); s.rows = {'svc': [], 'db': [], 'k6': []}; s.on = True
    def run(s):
        while s.on:
            for key, host, name in (('svc', SVC, 'app'), ('db', DB, 'pg'), ('k6', None, 'k6')):
                try: s.rows[key].append(api_stats(host, name))
                except Exception: pass
            time.sleep(2)
    def summary(s, start, end):
        s.on = False; s.join(15); return usage(s.rows, start, end)

def usage(all_rows, start, end):
        r = {}
        for key, rows in all_rows.items():
            w = [x for x in rows if start <= x['t'] <= end]
            if len(w) > 1: r[key] = {'cores': round((w[-1]['cpu'] - w[0]['cpu']) / (w[-1]['t'] - w[0]['t']), 3), 'mem_mb': round(max(x['mem'] for x in w), 1)}
        return r

def fresh_db(image):
    db('rm', '-f', '-v', 'pg', check=False); svc('rm', '-f', '-v', 'app', check=False)
    db('run', '-d', '--name', 'pg', '--network', 'host', '--shm-size', '256m', '-e', 'POSTGRES_PASSWORD=postgres', PG, '-c', 'shared_buffers=1GB')
    for _ in range(120):
        if sp.run(['docker', '-H', f'tcp://{DB}:2375', 'exec', 'pg', 'pg_isready', '-q', '-h', '127.0.0.1', '-U', 'postgres']).returncode == 0: break
        time.sleep(.5)
    # Las migraciones, cada uno a su manera, antes de medir nada
    if 'go' in image and 'slow' not in image: svc('run', '--rm', '--network', 'host', *ENV(image), image, 'migrate')
    else: create(image); start(); svc('rm', '-f', 'app')
    db('exec', 'pg', 'psql', '-qU', 'postgres', '-v', 'ON_ERROR_STOP=1', '-c',
       "INSERT INTO users(id,name,email,age) SELECT ('00000000-0000-4000-8000-'||lpad(to_hex(i),12,'0'))::uuid,'Load '||i,'seed'||i||'@test.com',30 FROM generate_series(1,100000) i",
       '-c', 'VACUUM ANALYZE users', '-c', 'CHECKPOINT')

def ENV(image):
    e = {'DB_HOST': DB, 'DB_NAME': 'postgres', 'DB_USER': 'postgres', 'DB_PASSWORD': 'postgres', 'JOBS_ENABLED': 'false', 'OUTBOX_RELAY_ENABLED': 'true', 'ENVIRONMENT': 'load'}
    # 20 consultas a la vez en los dos: Kotlin reserva una conexión de su pool para la salud.
    if 'go' in image: e.update(DB_SSLMODE='disable', DB_MAX_POOL_SIZE='20', DB_MIGRATE_AT_START='true')
    else: e.update(DB_POOL_MAX_SIZE='21', QUARKUS_OTEL_SDK_DISABLED='true')
    return [x for k, v in e.items() for x in ('-e', f'{k}={v}')]
def create(image):
    svc('create', '--name', 'app', '--network', 'host', '--cpus', '1', '--memory', '1g', '--memory-swap', '1g', '--ulimit', 'nofile=65536:65536',
        '--log-driver', 'local', '--log-opt', 'max-size=100m', '--log-opt', 'max-file=3', *ENV(image), image)
def start():
    t0 = time.time(); svc('start', 'app')
    while time.time() - t0 < 120:
        try:
            c = http.client.HTTPConnection(SVC, 8080, timeout=2); c.request('GET', '/health/ready'); s = c.getresponse().status; c.close()
            if s == 200: return time.time() - t0
        except OSError: pass
        time.sleep(.005)
    raise RuntimeError('no arrancó: ' + svc('logs', '--tail', '20', 'app', check=False))

def k6(script, **env):
    sh('docker', 'rm', '-f', 'k6', check=False)
    a = ['docker', 'run', '--name', 'k6', '--network', 'host', '--ulimit', 'nofile=65536:65536', '-v', '/bench:/bench:ro']
    for k, v in env.items(): a += ['-e', f'{k}={v}']
    r = sp.run(a + [K6, 'run', '-q', '--no-usage-report', f'/bench/{script}'], capture_output=True, text=True, timeout=1200)
    return r.stdout, r.stderr[-600:], r.returncode

def measured(mode, run, warm=W, measure=M, **env):
    s = Sampler(); t = time.time(); s.start()
    out, err, _ = k6('load.js', MODE=mode, URL=f'http://{SVC}:8080', RUN=run, WARM=warm, MEASURE=measure, **env)
    use = s.summary(t + 1 + warm + 2, t + 1 + warm + measure - 2)
    line = [l for l in out.splitlines() if l.startswith('RESULT ')]
    if not line: raise RuntimeError('k6 sin resultado: ' + err)
    return {**json.loads(line[0][7:]), 'use': use}

def ladder(run):
    steps, step = JOB['steps'], 20; s = Sampler(); t = time.time(); s.start()
    out, err, _ = k6('load.js', MODE='ladder', URL=f'http://{SVC}:8080', RUN=run, WARM=W, VUS=100, STEPS=','.join(map(str, steps)), STEP=step)
    s.on = False; s.join(15); line = [l for l in out.splitlines() if l.startswith('RESULT ')]
    if not line: raise RuntimeError('k6 sin resultado: ' + err)
    r = json.loads(line[0][7:])
    for i, x in enumerate(r['steps']): x['use'] = usage(s.rows, t + 1 + W + i * step + 5, t + 1 + W + (i + 1) * step - 1)
    return r

def one(test, lang, run):
    R = JOB.get('rates', {}); image = f'bench-{lang}' + ('-slow' if test in ('slow', 'peak') else '')
    fresh_db(image); create(image); ready = start(); r = {'ready_s': round(ready, 3)}
    if test == 'idle': time.sleep(30); r['idle_mb'] = round(api_stats(SVC, 'app')['mem'], 1)
    elif test == 'cold': r.update(measured('cold', run, 0, 60, RATE=R['cold'], PRE=500))
    elif test == 'users': r.update(ladder(run))
    elif test == 'capacity': r.update(measured('read', run, VUS=200))
    elif test == 'read': r.update(measured('read', run, RATE=R['read']))
    elif test == 'write_capacity': r.update(measured('write', run, VUS=200))
    elif test == 'write':
        r.update(measured('write', run, RATE=R['write']))
        r['outbox_pending'] = int(db('exec', 'pg', 'psql', '-qtAU', 'postgres', '-c', "SELECT count(*) FROM outbox WHERE status='PENDING'"))
    elif test == 'slow': r.update(measured('slow', run, min(W, 60), M, RATE=R['slow'], PRE=1600, MAXVUS=3000))
    elif test == 'peak':
        measured('read', run, W, 10, VUS=200)
        out, err, code = k6('peak.js', URL=f'http://{SVC}:8080/load/slow'); r.update(text=out, exit=code)
        if 'before' not in out: raise RuntimeError(err)
    st = json.loads(svc('inspect', '-f', '{{json .State}}', 'app')); r['alive'] = st['Running']; r['oom'] = st['OOMKilled']
    return r

def push(): sh('aws', 's3', 'cp', '--quiet', OUT, f's3://{BUCKET}/out/', check=False); sh('aws', 's3', 'cp', '--quiet', '/bench/run.log', f's3://{BUCKET}/out/{JOB["name"]}.log', check=False)
def main():
    for rep in range(JOB['reps']):
        for test in JOB['tests']:
            for lang in (('go', 'kt') if rep % 2 == 0 else ('kt', 'go')):
                run = f"{JOB['name']}-{test}-{lang}-{rep}"; t = time.time()
                for attempt in (1, 2):
                    try: r = one(test, lang, f'{run}-{attempt}'); break
                    except Exception as e: r = {'error': str(e)[-900:]}; log(run, 'ERROR', r['error'])
                row = {'job': JOB['name'], 'test': test, 'lang': lang, 'rep': rep, 'attempt': attempt, 'at': t, 'took': round(time.time() - t), **r}
                with open(OUT, 'a') as f: f.write(json.dumps(row) + '\n')
                log(run, {k: row.get(k) for k in ('took', 'ready_s', 'idle_mb', 'ok_per_s', 'other', 'busy', 'dropped', 'use', 'error') if row.get(k) is not None}); push()
    open('/bench/out/DONE-' + JOB['name'], 'w').write('ok'); sh('aws', 's3', 'cp', '--quiet', '/bench/out/DONE-' + JOB['name'], f's3://{BUCKET}/out/')
try: main()
finally:
    push()
    if JOB.get('shutdown'):
        for h in (svc, db):
            try: h('run', '--rm', '--privileged', '--pid', 'host', '--entrypoint', 'nsenter', PG, '-t', '1', '-m', '-u', '-i', '-n', '--', 'shutdown', '-h', 'now', check=False, timeout=60)
            except Exception as e: log('apagado', e)
        sp.run(['shutdown', '-h', 'now'])
