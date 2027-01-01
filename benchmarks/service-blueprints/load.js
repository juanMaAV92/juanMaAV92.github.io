// Una corrida: calentamiento (WARM s) y medición (MEASURE s). MODE: read | write | slow | cold | ladder
// ladder: STEPS=1000,2000,... usuarios que piden una vez por segundo, STEP s cada escalón; los primeros 5 s de cada uno no cuentan.
import http from 'k6/http';
import exec from 'k6/execution';
import { Counter, Trend } from 'k6/metrics';
const E = __ENV, MODE = E.MODE, RATE = +(E.RATE || 0), VUS = +(E.VUS || 200), WARM = +(E.WARM || 0), MEASURE = +(E.MEASURE || 1);
const USERS = 100000, RUN = E.RUN || 'x';
const ms = new Trend('m_ms', true), busyMs = new Trend('m_busy_ms', true);
const ok = new Counter('m_ok'), busy = new Counter('m_busy'), other = new Counter('m_other'), warmBad = new Counter('warm_other');
const perSecond = MODE === 'cold' ? Array.from({ length: MEASURE }, (_, i) => [new Trend(`s${i}_ms`, true), new Counter(`s${i}_bad`)]) : [];
// Tasa fija: sin medir solo lo que el servicio alcanza a pedir. VUS fijos: capacidad.
const phase = (duration, startTime) => RATE
  ? { executor: 'constant-arrival-rate', rate: RATE, timeUnit: '1s', duration: `${duration}s`, startTime: `${startTime}s`, preAllocatedVUs: +(E.PRE || 300), maxVUs: +(E.MAXVUS || 2000), gracefulStop: '10s' }
  : { executor: 'constant-vus', vus: VUS, duration: `${duration}s`, startTime: `${startTime}s`, gracefulStop: '10s' };
const STEPS = E.STEPS ? E.STEPS.split(',').map(Number) : [], STEP = +(E.STEP || 20);
const steps = STEPS.map((_, i) => [new Trend(`u${i}_ms`, true), new Counter(`u${i}_ok`), new Counter(`u${i}_bad`)]);
const scenarios = MODE === 'ladder' ? {} : { measure: phase(MEASURE, WARM) };
STEPS.forEach((rate, i) => { scenarios[`u${i}`] = { executor: 'constant-arrival-rate', rate, timeUnit: '1s', duration: `${STEP}s`, startTime: `${WARM + i * STEP}s`, preAllocatedVUs: 200, maxVUs: 1500, gracefulStop: '2s' }; });
if (WARM) scenarios.warm = phase(WARM, 0);
// La misma tasa, pero con pocas peticiones a la vez: si no, la JVM fría junta una cola que ensucia la medición.
if (WARM && RATE && MODE !== 'slow') { scenarios.warm.preAllocatedVUs = 200; scenarios.warm.maxVUs = 200; }
// Un umbral que siempre se cumple, para contar por fase lo que k6 no alcanzó a enviar.
const thresholds = {};
Object.keys(scenarios).forEach((n) => { thresholds[`dropped_iterations{scenario:${n}}`] = ['count>=0']; });
export const options = { scenarios, thresholds, summaryTrendStats: ['avg', 'p(50)', 'p(95)', 'p(99)', 'max'] };
const uuid = (i) => `00000000-0000-4000-8000-${i.toString(16).padStart(12, '0')}`;
const json = { headers: { 'Content-Type': 'application/json' }, timeout: '10s' };
export default function () {
  const t0 = Date.now();
  let r, want = 200;
  if (MODE === 'write') {
    want = 201;
    r = http.post(`${E.URL}/users`, JSON.stringify({ name: 'Load Test', email: `${RUN}-${exec.scenario.name}-${exec.scenario.iterationInTest}@test.com`, age: 30 }), json);
  } else if (MODE === 'slow') r = http.get(`${E.URL}/load/slow`, { timeout: '10s' });
  else r = http.get(`${E.URL}/users/${uuid(1 + Math.floor(Math.random() * USERS))}`, { tags: { name: 'user' }, timeout: '10s' });
  const took = Date.now() - t0;
  const good = r.status === want, full = r.status === 503 && r.body && r.body.includes('"DATABASE_BUSY"');
  if (exec.scenario.name === 'warm') { if (!good && !full) warmBad.add(1); return; }
  if (MODE === 'ladder') {
    if (t0 - exec.scenario.startTime < 5000) return;
    const s = steps[+exec.scenario.name.slice(1)];
    if (good) { s[1].add(1); s[0].add(took); } else s[2].add(1);
    return;
  }
  if (good) { ok.add(1); ms.add(r.timings.duration); } else if (full) { busy.add(1); busyMs.add(took); } else other.add(1);
  if (MODE === 'cold') {
    const s = perSecond[Math.min(MEASURE - 1, Math.floor((t0 - exec.scenario.startTime) / 1000))];
    s[0].add(took); if (!good) s[1].add(1);
  }
}
export function handleSummary(d) {
  const v = (m) => (d.metrics[m] ? d.metrics[m].values : null), c = (m) => (v(m) ? v(m).count : 0);
  const out = { ok: c('m_ok'), busy: c('m_busy'), other: c('m_other'), warm_other: c('warm_other'), dropped: c('dropped_iterations{scenario:measure}'), warm_dropped: c('dropped_iterations{scenario:warm}'), ok_per_s: c('m_ok') / MEASURE, ms: v('m_ms'), busy_ms: v('m_busy_ms') };
  if (MODE === 'cold') out.seconds = perSecond.map((_, i) => ({ p50: v(`s${i}_ms`) && v(`s${i}_ms`)['p(50)'], p99: v(`s${i}_ms`) && v(`s${i}_ms`)['p(99)'], bad: c(`s${i}_bad`) }));
  if (MODE === 'ladder') out.steps = STEPS.map((users, i) => ({ users, ok_per_s: c(`u${i}_ok`) / (STEP - 5), bad: c(`u${i}_bad`), dropped: c(`dropped_iterations{scenario:u${i}}`), p50: v(`u${i}_ms`) && v(`u${i}_ms`)['p(50)'], p99: v(`u${i}_ms`) && v(`u${i}_ms`)['p(99)'] }));
  return { stdout: `\nRESULT ${JSON.stringify(out)}\n` };
}
