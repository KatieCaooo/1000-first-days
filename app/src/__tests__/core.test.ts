import { describe, expect, it } from 'vitest';
import { ageInfo, addDays } from '../lib/age';
import { norm, search } from '../lib/search';
import { claimById, claimsForAge, formulaPerDay, foods, planFor, ruleVerdict, stageForWeek, keysFor, stages, weeksToAge, PRIORITY } from '../lib/content';

describe('age', () => {
  const now = new Date(2026, 10, 30); // 30 Nov 2026
  it('newborn is week 1', () => {
    expect(ageInfo('2026-11-30', {}, now)).toMatchObject({ days: 0, completedWeeks: 0, weekOfLife: 1 });
  });
  it('180 days old = 25 completed weeks, week 26', () => {
    const bday = addDays('2026-11-30', -180);
    expect(ageInfo(bday, {}, now)).toMatchObject({ days: 180, completedWeeks: 25, weekOfLife: 26 });
  });
  it('uses due date for premature babies (corrected age)', () => {
    const a = ageInfo('2026-09-01', { premature: true, dueDate: '2026-10-27' }, now);
    expect(a.corrected).toBe(true);
    expect(a.days).toBe(34);
  });
  it('before due date: clamps to 0 and flags it', () => {
    const a = ageInfo('2026-11-20', { premature: true, dueDate: '2026-12-20' }, now);
    expect(a).toMatchObject({ days: 0, beforeDueDate: true });
  });
});

describe('search', () => {
  it('strips Vietnamese accents', () => {
    expect(norm('Cháo bí đỏ')).toBe('chao bi do');
    expect(norm('Mật ong')).toBe('mat ong');
  });
  it('finds honey without accents', () => {
    expect(search('mat ong').foods.map((f) => f.id)).toContain('honey');
  });
  it('finds pumpkin from a dish name', () => {
    expect(search('chao bi do').foods.map((f) => f.id)).toContain('pumpkin-banana');
  });
  it('synonym: ăn dặm finds solids claims', () => {
    expect(search('ăn dặm').claims.length).toBeGreaterThan(0);
  });
});

describe('content integrity', () => {
  it('international sources come first', () => {
    expect(PRIORITY).toEqual(['WHO', 'UK', 'US', 'JP', 'VN']);
  });
  it('every claim has a source URL and precise location', () => {
    for (const c of claimById.values()) {
      expect(c.url, c.id).toMatch(/^https:\/\//);
      expect(c.location, c.id).not.toBe('');
    }
  });
  it('stages cover weeks 1–78 without gaps', () => {
    for (let w = 1; w <= 78; w++) expect(stageForWeek(w).from <= w && stageForWeek(w).to >= w, `week ${w}`).toBe(true);
    expect(stages[0].from).toBe(1);
  });
  it('honey: avoid before 12 months, OK after', () => {
    const rule = foods.find((f) => f.id === 'honey')!.rules[0];
    expect(ruleVerdict(rule, 30).verdict).toBe('avoid');
    expect(ruleVerdict(rule, 52).verdict).toBe('ready');
  });
  it('breastfed babies never get formula-only claims', () => {
    expect(claimsForAge(4, 'breast').some((c) => c.feeding === 'formula')).toBe(false);
  });
  it('a 6-month-old sees solids-start claims', () => {
    expect(claimsForAge(26, 'breast').some((c) => c.id === 'SOL-003')).toBe(true);
  });
});

describe('safety + search fixes', () => {
  const food = (id: string) => foods.find((f) => f.id === id)!;
  it('cow\'s milk never shows OK at 7 months for a breastfed baby', async () => {
    const { headline, ruleVerdict } = await import('../lib/content');
    const h = headline(food('cows-milk'), 30, 'breast');
    expect(h.rule.country).not.toBe('WHO');
    expect(h.differs || ruleVerdict(h.rule, 30).verdict !== 'ready').toBe(true);
  });
  it('formula-fed 7-month-old: WHO allows milk but others are stricter → sources differ', async () => {
    const { headline } = await import('../lib/content');
    expect(headline(food('cows-milk'), 30, 'formula').differs).toBe(true);
  });
  it('whole egg at 7 months: UK OK, VN not before 12m → sources differ', async () => {
    const { headline } = await import('../lib/content');
    expect(headline(food('whole-egg'), 30, 'breast').differs).toBe(true);
  });
  it('"mat ong" finds only honey, not egg yolk ("long")', () => {
    expect(search('mat ong').foods.map((f) => f.id)).toEqual(['honey']);
  });
  it('7 months (213 days) is the 7–8 month stage', () => {
    expect(stageForWeek(ageInfo(addDays('2026-11-30', -213), {}, new Date(2026, 10, 30)).weekOfLife).id).toBe('m7-8');
  });
});

describe('breastfed summaries and month wording', () => {
  it('hero key facts: breastfed babies see no formula rows; every stage from 6 months has milk/day, meals, per meal, texture', () => {
    for (const s of stages) {
      expect(keysFor(s, 'breast').some((k) => k.for === 'formula'), s.id).toBe(false);
      for (const k of keysFor(s, 'breast')) expect(`${k.value.vi} ${k.value.en}`, s.id).not.toMatch(/formula|công thức/i);
      if (s.from >= 27) for (const kind of ['milkDay', 'meals', 'perMeal', 'texture'])
        expect(s.keys.some((k) => k.k === kind), `${s.id} ${kind}`).toBe(true);
      for (const k of s.keys) for (const id of k.claims) expect(claimById.has(id), id).toBe(true);
    }
  });
  it('from 6 months, milk/day and per-meal values contain ml', () => {
    for (const s of stages.filter((x) => x.from >= 27))
      for (const k of s.keys.filter((x) => x.k === 'milkDay' || x.k === 'perMeal')) expect(k.value.vi, s.id).toMatch(/\d+\s*ml/);
  });
  it('every rule week used by foods converts to months/years', () => {
    for (const f of foods) for (const r of f.rules)
      for (const w of [r.from, r.until]) if (w !== undefined) expect(weeksToAge(w), `${f.id} ${w}`).not.toBeNull();
  });
  it('honey: avoid until 12 months', () => {
    expect(weeksToAge(52)).toEqual({ months: 12 });
  });
});

describe("your baby's day", () => {
  it('every stage has a plan with milk guidance, every row cited with real claims', () => {
    for (const s of stages) {
      expect(s.plan.some((r) => r.k === 'milk'), s.id).toBe(true);
      for (const r of s.plan) {
        expect(r.claims.length, `${s.id} ${r.k}`).toBeGreaterThan(0);
        for (const id of r.claims) expect(claimById.has(id), id).toBe(true);
      }
    }
  });
  it('breastfed babies see no formula rows; mixed see both', () => {
    const s = stages.find((x) => x.id === 'm7-8')!;
    expect(planFor(s, 'breast').some((r) => r.for === 'formula')).toBe(false);
    expect(planFor(s, 'mixed').filter((r) => r.k === 'milk').length).toBe(2);
  });
  it('every stage from week 19 states amounts in ml or g', () => {
    for (const s of stages.filter((x) => x.from >= 19))
      expect(s.plan.map((r) => r.text.vi).join(' '), s.id).toMatch(/\d+\s*(ml|g)\b/);
  });
  it('formula per kg: 5 kg → 750–1000 ml/day, flags the ~960 ml cap', () => {
    expect(formulaPerDay(5)).toEqual({ lo: 750, hi: 1000, overCap: true });
    expect(formulaPerDay(4)).toEqual({ lo: 600, hi: 800, overCap: false });
  });
});
