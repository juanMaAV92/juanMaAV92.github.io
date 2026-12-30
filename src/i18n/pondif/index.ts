import type { Lang } from '../site';
import type { PondifDict } from './types';
import en from './en';
import es from './es';

export const pondif: Record<Lang, PondifDict> = { en, es };
