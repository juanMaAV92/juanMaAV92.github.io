import type { Lang } from '../site';
import type { GoUtilsDict } from './types';
import en from './en';
import es from './es';

export const goUtilsDicts: Record<Lang, GoUtilsDict> = { en, es };
