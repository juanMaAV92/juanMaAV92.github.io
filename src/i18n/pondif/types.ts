import type pictures from '../../data/pondif-pictures.json';

export type ToolId = keyof typeof pictures;
export type ShotId = 'split' | 'watermark' | 'images2pdf';

export type PondifDict = {
  meta: { title: string; description: string };
  nav: { portfolio: string; download: string };
  hero: { title: string; promise: string; lede: string; mac: string; windows: string; facts: string; beta: string; how: string; alt: string };
  zoom: { label: string; hint: string; dialog: string; close: string; prev: string; next: string };
  tools: { title: string; items: { id: ToolId; name: string; desc: string }[] };
  shots: { id: ShotId; title: string; text: string; alt: string }[];
  privacy: { title: string; text: string };
  /** Los pasos admiten HTML. */
  install: { title: string; sub: string; mac: string[]; windows: string[] };
  faq: { title: string; items: { q: string; a: string }[] };
  contact: { title: string; cta: string };
  footer: { by: string };
};
