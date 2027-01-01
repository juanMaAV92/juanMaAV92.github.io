import type { DocsNav } from '../../components/library-docs/types';

export const scenarioIds = ['capacity', 'read', 'write', 'slow'] as const;
export type ScenarioId = (typeof scenarioIds)[number];
type Chapter = { title: string; label: string };
type Scenario = { title: string; load: string; what: string };
export type ReadFacts = { cpu: string; mem: string; p99: string; unsentMin: string; unsentMax: string; unsentShare: string };
type Chart = { title: string; sub: string; limit: string };

export type ServiceBlueprintsDict = {
  meta: { title: string; description: string };
  nav: DocsNav;
  name: string;
  hero: {
    label: string;
    title: string;
    lede: string;
    verdict: (f: { go: string; kt: string; reads: string; mem: string }) => string;
    results: string;
    choose: string;
    diagram: { description: string; client: string; orders: string; accounts: string; api: string; trace: string };
  };
  shared: Chapter & { intro: string; items: string[] };
  choose: Chapter & { go: { title: string; items: string[] }; kt: { title: string; items: string[] } };
  results: Chapter & {
    intro: (runs: number) => string;
    columns: [metric: string, ratio: string];
    tie: string;
    rows: Record<'supported' | 'capacity' | 'cpu' | 'cpuPerReq' | 'loadedMem' | 'idleMem' | 'p99' | 'ready' | 'image', string>;
    cores: string;
    note: string;
  };
  users: Chapter & {
    intro: string;
    axis: string;
    charts: { p99: Chart; cpu: Chart; mem: Chart };
    table: string;
    columns: [users: string, served: string, p99: string, cpu: string, mem: string];
  };
  cold: Chapter & { intro: string; chart: { title: string; sub: string; caption: string; description: string }; second: string };
  scenarios: Chapter & {
    intro: string;
    columns: Record<'rps' | 'p50' | 'p95' | 'p99' | 'errors' | 'cpu' | 'mem' | 'cpuPerReq' | 'db', string>;
    pending: string;
    /** Aviso de la prueba de escritura: se quita cuando se repita. */
    writeError: string;
    items: Record<Exclude<ScenarioId, 'read'>, Scenario & { reading: string }> & { read: Scenario & { reading: (f: ReadFacts) => string } };
  };
  peak: Chapter & {
    intro: string;
    columns: Record<'ok' | 'busy' | 'p99' | 'busyP99' | 'lateErrors' | 'unanswered', string>;
    reading: string;
  };
  setup: Chapter & {
    environment: string;
    columns: [string, string];
    rows: [string, string][];
    tests: string;
    testColumns: [string, string, string, string];
    testRows: [string, string, string, string][];
    method: string;
    items: (hosts: { k6: string; db: string }) => string[];
  };
  beyond: Chapter & { columns: [string, string, string]; rows: [string, string, string][] };
  repeat: Chapter & { body: string; scripts: string };
};
