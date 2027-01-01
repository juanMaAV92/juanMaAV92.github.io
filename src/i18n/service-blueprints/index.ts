import type { Lang } from '../site';
import type { ServiceBlueprintsDict } from './types';
import en from './en';
import es from './es';

export const serviceBlueprintsDicts: Record<Lang, ServiceBlueprintsDict> = { en, es };
