import type { ConfigGroups } from './config';

export const taskIds = ['flow-engine', 'parallel', 'retry', 'exception', 'validation', 'logger'] as const;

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
    sagaTitle: string;
    sagaIntro: string;
    sagaNote: string;
  };
  reference: Chapter & {
    intro: string;
    parameters: string;
    tasks: Record<(typeof taskIds)[number], Task>;
    context: string;
  };
  compatibility: Chapter & { intro: string; migration: string };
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
