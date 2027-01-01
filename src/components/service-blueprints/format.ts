import type { Lang } from '../../i18n/site';

export type Stat = { mid: number; min: number; max: number };
export type Service = 'go' | 'kt';
export const services = ['go', 'kt'] as const;
export const names: Record<Service, string> = { go: 'Go', kt: 'Kotlin' };
/** Validados sobre el fondo de la página, también para daltonismo; la forma y el trazo los repiten. */
export const colors: Record<Service, string> = { go: '#2f9fc9', kt: '#a86ff0' };

export function formatter(lang: Lang) {
  const locale = lang === 'es' ? 'es-CO' : 'en-US';
  return (value: number, digits = 0) =>
    value.toLocaleString(locale, { maximumFractionDigits: digits, minimumFractionDigits: digits, useGrouping: 'always' } as Intl.NumberFormatOptions);
}

/** Tres cifras para los números pequeños, ninguna decimal para los grandes. */
export const digitsFor = (value: number) => (value >= 100 || value === 0 ? 0 : value >= 10 ? 1 : 2);
