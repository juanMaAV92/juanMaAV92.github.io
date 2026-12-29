import type { ConfigGroups } from './config';

export const taskIds = ['saga', 'parallel', 'retry', 'exception', 'validation', 'logger'] as const;
export const flowIds = ['write-steps', 'order-steps', 'parallel-steps', 'async-work', 'inline-step', 'first-saga'] as const;

type Chapter = { title: string; label: string };
type Task = {
  title: string;
  intro: string;
  integration: string;
  parameters: [signature: string, description: string][];
};

export type KotlinUtilsDict = {
  meta: { title: string; description: string };
  nav: { topSection: string; index: string; menu: string; skip: string; top: string; code: string };
  hero: {
    label: string;
    lede: string;
    start: string;
    blueprint: string;
    sagaLabel: string;
    statuses: [completed: string, failed: string, compensated: string];
    outcome: string;
  };
  install: Chapter & {
    requirements: string;
    runtime: string;
    dependency: string;
    setup: string;
    credentials: string;
    logging: string;
  };
  concepts: Chapter & {
    intro: string;
    saga: { title: string; body: string[] };
    figure: { caption: string; forward: string; back: string; failed: string; description: string };
    step: { title: string; intro: string; terms: [term: string, definition: string][]; key: string };
    bus: { title: string; body: string; columns: [string, string, string]; rows: [string, string, string][] };
    outbox: { title: string; body: string[] };
    choose: { title: string; columns: [string, string]; rows: [string, string][] };
  };
  flow: Chapter & {
    intro: string;
    steps: Record<(typeof flowIds)[number], { title: string; body: string; note?: string }>;
  };
  reference: Chapter & {
    intro: string;
    parameters: string;
    tasks: Record<(typeof taskIds)[number], Task>;
    context: string;
  };
  compatibility: Chapter & {
    intro: string;
    migrationTitle: string;
    migration: string;
    columns: [string, string];
    rows: [string, string][];
  };
  blueprint: Chapter & { intro: string };
  diagram: {
    title: string;
    entry: [request: string, filters: string, controller: string, useCase: string];
    filterHint: string;
    transaction: string;
    duringWrite: string;
    database: string;
    readEnds: string;
    afterCommit: string;
    relay: string;
    notify: string;
    notifyNote: string;
    http: string;
    account: string;
    preferences: string;
    logs: string;
    traces: string;
    telemetry: string;
    description: string[];
    routes: [creation: string, profile: string, linking: string];
  };
  config: {
    nav: string;

    title: string;
    label: string;
    intro: string;
    budgets: { title: string; label: string; value: string }[];
    groups: ConfigGroups;
    extra: string;
    noAlias: string;
    required: string;
    hostFallback: string;
    grace: string;
    addClient: string;
    addIntro: string;
    debug: string;
    recipe: string[];
  };
  versions: Chapter & { intro: string; changelog: string; releases: string; source: string };
  copy: { label: string; copied: string; success: string; selected: string; useSystem: string };
};
