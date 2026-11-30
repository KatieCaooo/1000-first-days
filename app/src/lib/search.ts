import { claims, foods, stages, type Claim, type Food, type Stage } from './content';

/** Lowercase, strip Vietnamese diacritics (đ → d), keep letters/digits. "Cháo bí đỏ" → "chao bi do". */
export function norm(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}

const SYNONYMS: Record<string, string[]> = {
  'an dam': ['an bo sung', 'solids', 'weaning'],
  'an bo sung': ['an dam', 'solids'],
  'blw': ['an dam tu chi huy', 'baby led', 'finger'],
  'tu chi huy': ['blw', 'baby led'],
  'sua cong thuc': ['formula'],
  'formula': ['sua cong thuc'],
  'di ung': ['allergy', 'allergen', 'allergic'],
  'allergy': ['di ung'],
  'hoc': ['choking', 'nghen'],
  'nghen': ['choking', 'hoc'],
  'choking': ['hoc', 'nghen'],
  'trung': ['egg'],
  'egg': ['trung'],
  'sua me': ['breast', 'breastfeed'],
  'bu me': ['breast', 'breastfeed'],
  'breastfeed': ['bu me', 'sua me'],
  'nuoc mam': ['fish sauce', 'salt', 'muoi'],
  'gia vi': ['seasoning', 'salt', 'muoi', 'nem'],
  'salt': ['muoi', 'gia vi'],
  'muoi': ['salt'],
  'duong': ['sugar'],
  'sugar': ['duong'],
  'nuoc': ['water'],
  'phan ve': ['anaphylaxis'],
  'soc phan ve': ['anaphylaxis'],
  'anaphylaxis': ['soc phan ve'],
};

function expand(q: string): string[] {
  const n = norm(q);
  if (!n) return [];
  const terms = new Set([n]);
  for (const [k, vs] of Object.entries(SYNONYMS)) if (n.includes(k)) vs.forEach((v) => terms.add(v));
  return [...terms];
}

/** Match only at the start of a word, so "ong" (from "mật ong") doesn't match "lòng". */
function score(text: string, terms: string[], words: string[]): number {
  const padded = ` ${text}`;
  let s = 0;
  for (const t of terms) if (padded.includes(` ${t}`)) s += 10;
  for (const w of words) if (w.length > 1 && padded.includes(` ${w}`)) s += 1;
  return s;
}

export interface SearchResults { foods: Food[]; stages: Stage[]; claims: Claim[] }

const foodIndex = foods.map((f) => ({ f, text: norm([f.name.vi, f.name.en, ...f.aliases].join(' ')) }));
const stageIndex = stages.map((s) => ({ s, text: norm([s.title.vi, s.title.en, ...s.keys.flatMap((k) => [k.value.vi, k.value.en])].join(' ')) }));
const claimIndex = claims.map((c) => ({ c, text: norm([c.vi, c.en, c.topic].join(' ')) }));

/**
 * Accent-insensitive search. Foods match on any word (names are short);
 * stages and claims need the whole phrase (or a synonym), or most of the words.
 */
export function search(q: string): SearchResults {
  const terms = expand(q);
  if (!terms.length) return { foods: [], stages: [], claims: [] };
  const words = norm(q).split(' ').filter((w) => w.length > 1);
  const most = Math.max(1, Math.ceil(words.length * 0.75));
  const pick = <T>(xs: { text: string; item: T }[], min: number, max: number) =>
    xs.map((x) => ({ item: x.item, s: score(x.text, terms, words) }))
      .filter((r) => r.s >= min).sort((a, b) => b.s - a.s).slice(0, max).map((r) => r.item);
  const phraseOrMost = words.length > 1 ? Math.min(10, most) : 10;
  return {
    foods: pick(foodIndex.map(({ f, text }) => ({ text, item: f })), words.length > 1 ? Math.min(10, most) : 1, 8),
    stages: pick(stageIndex.map(({ s, text }) => ({ text, item: s })), phraseOrMost, 4),
    claims: pick(claimIndex.map(({ c, text }) => ({ text, item: c })), phraseOrMost, 25),
  };
}
