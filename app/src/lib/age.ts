const DAY = 86_400_000;

function utcDay(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}
function todayUtc(now: Date): number {
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
}

export interface AgeInfo {
  days: number;           // days since birth (or since due date if corrected)
  completedWeeks: number; // matches claims.csv age_from_wk / age_to_wk
  weekOfLife: number;     // what the app shows: week 1 = days 0–6
  corrected: boolean;
  beforeDueDate: boolean; // premature baby not yet at due date
}

/** Age from birthday, or corrected age from due date for premature babies. */
export function ageInfo(birthday: string, opts: { premature?: boolean; dueDate?: string } = {}, now = new Date()): AgeInfo {
  const corrected = Boolean(opts.premature && opts.dueDate);
  const ref = corrected ? utcDay(opts.dueDate!) : utcDay(birthday);
  const raw = Math.floor((todayUtc(now) - ref) / DAY);
  const days = Math.max(0, raw);
  const completedWeeks = Math.floor(days / 7);
  return { days, completedWeeks, weekOfLife: completedWeeks + 1, corrected, beforeDueDate: corrected && raw < 0 };
}

export const MAX_WEEK = 78;
export const clampWeek = (w: number) => Math.min(MAX_WEEK, Math.max(1, w));

/** Add days to an ISO date (YYYY-MM-DD). */
export function addDays(iso: string, n: number): string {
  return new Date(utcDay(iso) + n * DAY).toISOString().slice(0, 10);
}
export const todayIso = (now = new Date()) => new Date(todayUtc(now)).toISOString().slice(0, 10);
