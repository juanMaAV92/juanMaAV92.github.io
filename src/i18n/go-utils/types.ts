import type { DocsCopy, DocsFigure, DocsHero, DocsNav } from '../../components/library-docs/types';

export const flowIds = ['receive', 'call-services', 'save', 'create-tables', 'place-order', 'later', 'start-stop', 'full-program'] as const;

/** Paquetes con ejemplo propio. El id es también su ancla. */
export const packageIds = [
  'web', 'errors', 'identity', 'httpclient', 'retry', 'saga', 'postgres', 'redis', 'sqs', 'env', 'logger', 'jwt', 'pgtest',
] as const;

/** Todos los paquetes, en el orden de la tabla. La ruta es la del repositorio. */
export const packagePaths = [
  'web', 'errors', 'validator', 'pagination', 'identity', 'jwt', 'sessions', 'httpclient', 'soap', 'retry', 'saga',
  'postgres', 'redis', 'redis/ratelimit', 's3', 'sqs', 'sns', 'scheduler', 'env', 'logger', 'redact', 'telemetry',
  'timeutil', 'pointers', 'postgres/pgtest', 'redis/redistest', 'testutil', 'web/echoadapter',
] as const;

export type FlowId = (typeof flowIds)[number];
export type PackageId = (typeof packageIds)[number];
type Chapter = { title: string; label: string };
type Section = { title: string; body: string[] };
type Rows = [string, string][];

export type GoUtilsDict = {
  meta: { title: string; description: string };
  nav: DocsNav;
  hero: DocsHero;
  install: Chapter & {
    requirements: string;
    runtime: string;
    module: string;
    setup: string;
    intro: string;
    imports: string;
    note: string;
  };
  concepts: Chapter & {
    intro: string;
    saga: Section;
    figure: DocsFigure;
    step: { title: string; intro: string; terms: Rows; key: string };
    transaction: Section;
    events: Section & { columns: [string, string, string]; rows: [string, string, string][]; note: string };
    choose: { title: string; columns: [string, string]; rows: Rows };
  };
  flow: Chapter & {
    intro: string;
    output: string;
    steps: Record<FlowId, { title: string; body: string; note?: string }>;
  };
  packages: Chapter & {
    intro: string;
    findTitle: string;
    columns: [string, string];
    needs: Record<(typeof packagePaths)[number], string>;
    parameters: string;
    tasks: Record<PackageId, { title: string; intro: string; parameters: Rows }>;
  };
  blueprint: Chapter & {
    intro: string;
    run: { title: string; body: string; create: string };
    request: { title: string; steps: string[]; note: string };
    config: { title: string; body: string; summary: string; rows: Rows; shutdown: string };
    limits: { title: string; items: string[] };
  };
  migration: Chapter & {
    intro: string;
    columns: [string, string];
    silent: { title: string; body: string; rows: Rows };
    visible: { title: string; body: string; rows: Rows };
  };
  versions: Chapter & { intro: string; changelog: string; releases: string; source: string; reference: string };
  copy: DocsCopy;
};
