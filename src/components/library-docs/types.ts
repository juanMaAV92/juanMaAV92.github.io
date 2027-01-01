/** Textos que comparten las páginas de documentación de las librerías. */
export type DocsCopy = { label: string; copied: string; success: string; selected: string; useSystem: string };
export type DocsNav = { topSection: string; index: string; menu: string; skip: string; top: string; code: string };
export type DocsHero = {
  label: string;
  lede: string;
  start: string;
  blueprint: string;
  sagaLabel: string;
  statuses: [completed: string, failed: string, compensated: string];
  outcome: string;
};
export type DocsFigure = { caption: string; forward: string; back: string; failed: string; description: string };
export type TocEntry = { id: string; label: string; minor?: boolean };
