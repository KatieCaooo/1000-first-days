// Everything stays on this device (PLAN.md §16.3). Every access is wrapped: storage can be blocked.
import type { Feeding, Lang } from './content';

export type Theme = 'blue' | 'pink' | 'mint';
export interface Profile {
  name: string; birthday: string; premature: boolean; dueDate?: string;
  feeding: Feeding; eczema: boolean; theme: Theme;
  /** Optional latest weight, used only for the formula ml/kg calculation. */
  weightKg?: number; weightDate?: string;
}
export interface Settings { lang: Lang; dark: 'auto' | 'light' | 'dark'; disclaimerVersion?: string }
export interface FoodLog { id: string; date: string; food: string; amount: string; reaction: 'none' | 'mild' | 'doctor'; note: string; isNew: boolean }

const KEY = 'tfd.v1';
interface Stored { settings: Settings; profile?: Profile; logs: FoodLog[] }
const DEFAULT: Stored = { settings: { lang: 'vi', dark: 'auto' }, logs: [] };

export function load(): Stored {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(DEFAULT);
    const parsed = JSON.parse(raw) as Partial<Stored>;
    return { ...structuredClone(DEFAULT), ...parsed, settings: { ...DEFAULT.settings, ...parsed.settings }, logs: parsed.logs ?? [] };
  } catch {
    return structuredClone(DEFAULT);
  }
}
export function save(s: Stored): void {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage blocked: app still works this session */ }
}
export function clearAll(): void {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
}
export type { Stored };
