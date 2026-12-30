// Casos de cliente: una sola plantilla (ClientCasePage.astro) con la marca del portafolio.
// Los rótulos comunes van aquí; los textos de cada caso, en src/i18n/<caso>/{en,es}.ts.
import type { Lang } from './site';

export type ClientCaseDict = {
  meta: { title: string; description: string };
  /** nombre de carpeta que se muestra en la línea de comando */
  slug: string;
  title: string;
  lede: string;
  facts: { term: string; value: string }[];
  need: string;
  solution: { title: string; body: string }[];
  /** pies y textos alternativos, en el mismo orden que las imágenes */
  hero: { caption: string; alt: string };
  shots: { caption: string; alt: string }[];
  phones: { caption: string; alt: string }[];
  inside: { title: string; items: string[] };
  /** aviso sobre los datos de las capturas y la marca del cliente */
  note: string;
};

export type ClientCaseImage = { src: string; width: number; height: number };

export const caseLabels = {
  en: {
    navLabel: 'Main', back: 'portfolio', talk: 'Let’s talk', kicker: 'Client work',
    need: 'The need', solution: 'What I built', screens: 'On screen', inside: 'Under the hood',
    ctaTitle: 'Need something similar?', ctaBody: 'Tell me what your organization needs and we’ll figure out where to start.', ctaButton: 'Tell me about your project',
    zoom: { label: 'Enlarge screenshot', hint: 'Enlarge ⤢', dialog: 'Enlarged screenshot', close: 'Close', prev: 'Previous screenshot', next: 'Next screenshot' },
  },
  es: {
    navLabel: 'Principal', back: 'portafolio', talk: 'Hablemos', kicker: 'Trabajo para cliente',
    need: 'La necesidad', solution: 'Lo que construí', screens: 'En pantalla', inside: 'Por dentro',
    ctaTitle: '¿Necesitas algo parecido?', ctaBody: 'Cuéntame qué necesita tu organización y vemos por dónde empezar.', ctaButton: 'Cuéntame tu proyecto',
    zoom: { label: 'Ampliar captura', hint: 'Ampliar ⤢', dialog: 'Captura ampliada', close: 'Cerrar', prev: 'Captura anterior', next: 'Captura siguiente' },
  },
} satisfies Record<Lang, unknown>;
