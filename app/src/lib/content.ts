import data from '../generated/content.json';

export type Lang = 'vi' | 'en';
export type Country = 'WHO' | 'UK' | 'US' | 'JP' | 'VN';
export type L10n = { vi: string; en: string };

export interface Claim {
  id: string; topic: string; country: Country; from: number; to: number;
  feeding: string; type: string; en: string; vi: string; viStatus: string;
  quote: string; quoteLang: string; source: string; sourceTitle: string; url: string;
  location: string; units: string; status: string; checked: string; notes: string;
}
export interface Stage {
  id: string; from: number; to: number; title: L10n;
  /** Hero card: the key numbers (milk per day, meals, amount per meal, texture), each cited. */
  keys: KeyFact[];
  /** "Your baby's day": concrete amounts per stage, each row cited. */
  plan: PlanRow[];
}

export type PlanKey = 'milk' | 'feeds' | 'enough' | 'hunger' | 'solids' | 'ready' | 'drinks' | 'meals' | 'amount' | 'portion'
  | 'texture' | 'foods' | 'method' | 'seasoning' | 'water' | 'milestone';
export interface PlanRow { k: PlanKey; for: 'all' | 'breast' | 'formula'; text: L10n; claims: string[]; calc?: 'perKg' }

/** Rows for this baby: mixed feeding sees both breast and formula rows; no profile sees everything. */
export function planFor(stage: Stage, feeding: Feeding | undefined): PlanRow[] {
  return stage.plan.filter((r) => r.for === 'all' || !feeding || feeding === 'mixed' || r.for === feeding);
}

/** UK MLK-007: 150–200 ml per kg per day (end of week 1 to 6 months). US MLK-009: usually ≤ ~960 ml/day. */
export const FORMULA_CAP_ML = 960;
export function formulaPerDay(kg: number): { lo: number; hi: number; overCap: boolean } {
  const r10 = (x: number) => Math.round(x / 10) * 10;
  const lo = r10(150 * kg), hi = r10(200 * kg);
  return { lo, hi, overCap: hi > FORMULA_CAP_ML };
}

export type KeyKind = 'milkDay' | 'perFeed' | 'feeds' | 'enough' | 'solids' | 'meals' | 'perMeal' | 'texture';
export interface KeyFact { k: KeyKind; for: 'all' | 'breast' | 'formula'; value: L10n; claims: string[] }

/** Key facts for this baby (mixed or unknown feeding sees both breast and formula rows). */
export function keysFor(stage: Stage, feeding: Feeding | undefined): KeyFact[] {
  return stage.keys.filter((r) => r.for === 'all' || !feeding || feeding === 'mixed' || r.for === feeding);
}

/** Completed weeks → "6 months" / "12 months" / "5 years" when it lines up with a month, else null. */
export function weeksToAge(w: number): { months?: number; years?: number } | null {
  const KNOWN: Record<number, { months?: number; years?: number }> = {
    17: { months: 4 }, 22: { months: 5 }, 26: { months: 6 }, 31: { months: 7 }, 35: { months: 8 },
    39: { months: 9 }, 52: { months: 12 }, 78: { months: 18 }, 104: { years: 2 }, 156: { years: 3 }, 260: { years: 5 },
  };
  return KNOWN[w] ?? null;
}
export interface FoodRule { country: Country; kind: 'ready' | 'avoid' | 'limit' | 'caution'; from?: number; until?: number; feeding?: 'not_breastfed'; note: L10n; claims: string[] }
export interface Food {
  id: string; name: L10n; aliases: string[]; allergen: boolean; allergenClaims?: string[];
  rules: FoodRule[]; warnings?: { note: L10n; claims: string[] }[];
}

export const claims = data.claims as Claim[];
export const stages = data.stages as Stage[];
export const foods = data.foods as Food[];
export const contentDate: string = data.builtAt;
export const claimById = new Map(claims.map((c) => [c.id, c]));

/** International sources first; Vietnamese guidance as an extra (PLAN.md decisions). */
export const PRIORITY: Country[] = ['WHO', 'UK', 'US', 'JP', 'VN'];
export const rank = (c: Country) => PRIORITY.indexOf(c);
export const byPriority = <T extends { country: Country }>(a: T, b: T) => rank(a.country) - rank(b.country);

export const COUNTRY_LABEL: Record<Country, L10n & { flag: string }> = {
  WHO: { flag: '🌍', vi: 'WHO', en: 'WHO' },
  UK: { flag: '🇬🇧', vi: 'NHS (Anh)', en: 'NHS (UK)' },
  US: { flag: '🇺🇸', vi: 'AAP/CDC (Mỹ)', en: 'AAP/CDC (US)' },
  JP: { flag: '🇯🇵', vi: 'Bộ Y tế Nhật', en: 'Japan MHLW' },
  VN: { flag: '🇻🇳', vi: 'Bộ Y tế VN', en: 'Vietnam MOH' },
};

export type Feeding = 'breast' | 'formula' | 'mixed';

/** Claims that apply at `completedWeeks` for this feeding type. */
export function claimsForAge(completedWeeks: number, feeding: Feeding | undefined): Claim[] {
  return claims.filter((c) => {
    if (completedWeeks < c.from || completedWeeks > c.to) return false;
    if (!feeding || feeding === 'mixed') return true;
    if (feeding === 'breast') return c.feeding !== 'formula' && c.feeding !== 'not_breastfed';
    return c.feeding !== 'breast';
  });
}

export function stageForWeek(weekOfLife: number): Stage {
  return stages.find((s) => weekOfLife >= s.from && weekOfLife <= s.to) ?? stages[stages.length - 1];
}

export type Verdict = 'ready' | 'notYet' | 'avoid' | 'limit' | 'caution';
export function ruleVerdict(rule: FoodRule, completedWeeks: number | null): { verdict: Verdict; week?: number } {
  if (rule.kind === 'ready') {
    if (completedWeeks === null || completedWeeks >= (rule.from ?? 0)) return { verdict: completedWeeks === null ? 'notYet' : 'ready', week: rule.from };
    return { verdict: 'notYet', week: rule.from };
  }
  if (rule.kind === 'avoid') {
    if (completedWeeks !== null && completedWeeks >= (rule.until ?? 0)) return { verdict: 'ready', week: rule.until };
    return { verdict: 'avoid', week: rule.until };
  }
  return { verdict: rule.kind };
}

/** Rules that apply to this baby (a 'not_breastfed' rule is hidden for breastfed babies). */
export function applicableRules(food: Food, feeding: Feeding | undefined): FoodRule[] {
  return food.rules.filter((r) => r.feeding !== 'not_breastfed' || feeding !== 'breast').sort(byPriority);
}

const STRICTNESS: Record<Verdict, number> = { ready: 0, caution: 1, limit: 2, notYet: 3, avoid: 4 };

/**
 * Headline verdict for a food: the highest-priority source (international first).
 * SAFETY: if any other applicable source is stricter at this age, report `differs`
 * so the UI never shows a green tick while another official source says "not yet".
 */
export function headline(food: Food, completedWeeks: number | null, feeding: Feeding | undefined) {
  const rules = applicableRules(food, feeding);
  const top = rules[0];
  const topV = ruleVerdict(top, completedWeeks);
  const differs = completedWeeks !== null &&
    rules.some((r) => STRICTNESS[ruleVerdict(r, completedWeeks).verdict] > STRICTNESS[topV.verdict]);
  return { rule: top, differs };
}
