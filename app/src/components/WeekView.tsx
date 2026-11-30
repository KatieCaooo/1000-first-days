import { useEffect, useMemo, useRef, useState } from 'react';
import { byPriority, claimById, claimsForAge, formulaPerDay, planFor, stageForWeek, stageSummary, stages, type Claim, type PlanRow, type Stage } from '../lib/content';
import { MAX_WEEK } from '../lib/age';
import { useApp } from '../lib/appContext';
import { PLAN_LABEL, TOPIC_LABEL, TOPIC_ORDER } from '../lib/i18n';
import { ClaimItem, CountryTag } from './ClaimItem';

function TopicSection({ topic, items }: { topic: string; items: Claim[] }) {
  const { lang, tr } = useApp();
  const [open, setOpen] = useState(false);
  const sorted = [...items].sort(byPriority);
  const top = sorted[0].country;
  const main = sorted.filter((c) => c.country === top);
  const others = sorted.filter((c) => c.country !== top);
  const label = TOPIC_LABEL[topic];
  return (
    <section className="card topic">
      <h3>{label?.icon} {label?.[lang] ?? topic}</h3>
      <ul className="claims">{main.map((c) => <ClaimItem key={c.id} claim={c} />)}</ul>
      {others.length > 0 && (
        <>
          <button className="more-btn" onClick={() => setOpen(!open)} aria-expanded={open}>
            {open ? tr('hideOthers') : tr('otherGuidelines', { n: others.length })}
            {!open && <span className="mini-tags">{[...new Set(others.map((o) => o.country))].map((c) => <CountryTag key={c} country={c} />)}</span>}
          </button>
          {open && <ul className="claims">{others.map((c) => <ClaimItem key={c.id} claim={c} />)}</ul>}
        </>
      )}
    </section>
  );
}

export function WeekPicker({ week, current, onPick }: { week: number; current?: number; onPick: (w: number) => void }) {
  const { tr } = useApp();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current?.querySelector<HTMLElement>(`[data-week="${week}"]`);
    el?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [week]);
  return (
    <div className="week-picker" ref={ref} role="tablist" aria-label={tr('week')}>
      {Array.from({ length: MAX_WEEK }, (_, i) => i + 1).map((w) => (
        <button key={w} data-week={w} role="tab" aria-selected={w === week}
          className={`chip ${w === week ? 'chip-on' : ''} ${w === current ? 'chip-current' : ''}`} onClick={() => onPick(w)}>
          {w}
        </button>
      ))}
    </div>
  );
}

export function WeekView({ week, onPick }: { week: number; onPick: (w: number) => void }) {
  const { lang, tr, age, profile, openClaim } = useApp();
  const current = age ? Math.min(age.weekOfLife, MAX_WEEK) : undefined;
  const stage = stageForWeek(week);
  const summary = stageSummary(stage, profile?.feeding);
  const { fresh, ongoing } = useMemo(() => {
    const now = claimsForAge(week - 1, profile?.feeding);
    // "New" = guidance that starts anywhere within this stage (guidelines are monthly, weeks aren't).
    const inStage = new Map<string, Claim>();
    for (let w = stage.from - 1; w <= stage.to - 1; w++) for (const c of claimsForAge(w, profile?.feeding)) inStage.set(c.id, c);
    const group = (xs: Claim[]) => {
      const m = new Map<string, Claim[]>();
      for (const c of xs) m.set(c.topic, [...(m.get(c.topic) ?? []), c]);
      return TOPIC_ORDER.filter((tp) => m.has(tp)).map((tp) => [tp, m.get(tp)!] as const);
    };
    // "New" = the guidance starts within this stage; everything older is collapsed.
    const isNew = (c: Claim) => c.from >= stage.from - 1;
    return { fresh: group([...inStage.values()].filter(isNew)), ongoing: group(now.filter((c) => !isNew(c))) };
  }, [week, profile?.feeding, stage.from, stage.to]);
  const [showOld, setShowOld] = useState(false);
  const next = stages[stages.indexOf(stage) + 1];
  const oldCount = ongoing.reduce((n, [, xs]) => n + xs.length, 0);

  return (
    <div className="page">
      <WeekPicker week={week} current={current} onPick={onPick} />
      {!age && <p className="banner">{tr('browseOnly')}</p>}
      {current && week !== current && (
        <div className="banner banner-strong" role="status">
          <span>{tr('viewingOther', { x: week, y: current })}</span>
          <button className="btn btn-small" onClick={() => onPick(current)}>{tr('backToThisWeek')}</button>
        </div>
      )}
      <section className="card hero">
        <div className="hero-week">{tr('weekN', { n: week })}</div>
        <h2>{stage.title[lang]}</h2>
        <p className="headline">{summary.headline[lang]}</p>
        {stage.to > stage.from && (
          <p className="muted small">{tr('stageProgress', { i: week - stage.from + 1, n: stage.to - stage.from + 1 })} · {tr('sameAllStage')}</p>
        )}
        <div className="hero-cites">
          <Cites ids={summary.claims} />
        </div>
      </section>
      <PlanCard stage={stage} />
      {next && <ComingUp stage={next} weeksAway={next.from - week} />}
      <h3 className="section-title">📚 {tr('allDetails')}</h3>
      {fresh.length > 0 && <p className="muted small">🆕 {tr('newThisStage')}</p>}
      {fresh.map(([topic, items]) => <TopicSection key={topic} topic={topic} items={items} />)}
      {oldCount > 0 && (
        <button className="more-btn" onClick={() => setShowOld(!showOld)} aria-expanded={showOld}>
          {showOld ? tr('hideOthers') : tr('stillApplies', { n: oldCount })}
        </button>
      )}
      {showOld && ongoing.map(([topic, items]) => <TopicSection key={topic} topic={topic} items={items} />)}
      <p className="verify">{tr('verifyLine')}</p>
    </div>
  );
}

function Cites({ ids }: { ids: string[] }) {
  const { openClaim } = useApp();
  // One chip per country; tapping it shows every fact from that country behind this line.
  const byCountry = new Map<string, string[]>();
  for (const id of ids) { const c = claimById.get(id)!.country; byCountry.set(c, [...(byCountry.get(c) ?? []), id]); }
  return (
    <span className="plan-cites">
      {[...byCountry].map(([country, group]) => (
        <button key={country} className="link-btn" onClick={() => openClaim(group.join(','))} aria-label={group.join(', ')}>
          <CountryTag country={country as never} />
        </button>
      ))}
    </span>
  );
}

function FormulaCalc() {
  const { tr, profile, lang } = useApp();
  if (!profile?.weightKg) return <p className="calc muted">⚖️ {tr('calcAddWeight')}</p>;
  const { lo, hi, overCap } = formulaPerDay(profile.weightKg);
  const old = profile.weightDate && (Date.now() - new Date(profile.weightDate).getTime()) / 86400000 > 14;
  return (
    <div className="calc">
      <strong>🧮 {tr('calcFor', { kg: profile.weightKg.toLocaleString(lang), lo, hi })}</strong>
      {overCap && <p className="small">⚠️ {tr('calcCap')}</p>}
      {old && <p className="small muted">{tr('calcOld', { d: profile.weightDate! })}</p>}
    </div>
  );
}

function PlanItem({ row }: { row: PlanRow }) {
  const { lang, tr, profile } = useApp();
  const label = PLAN_LABEL[row.k];
  const showFor = row.for !== 'all' && (!profile || profile.feeding === 'mixed');
  return (
    <li className="plan-row">
      <span className="plan-icon" aria-hidden>{label.icon}</span>
      <div>
        <div className="plan-label">
          {label[lang]}
          {showFor && <span className="tag">{tr(row.for === 'breast' ? 'planBreast' : 'planFormula')}</span>}
        </div>
        <p>{row.text[lang]} <Cites ids={row.claims} /></p>
        {row.calc === 'perKg' && <FormulaCalc />}
      </div>
    </li>
  );
}

function PlanCard({ stage }: { stage: Stage }) {
  const { tr, profile } = useApp();
  const rows = planFor(stage, profile?.feeding);
  return (
    <section className="card plan">
      <h3>📋 {tr('planTitle')}</h3>
      <ul className="plan-list">{rows.map((r, i) => <PlanItem key={i} row={r} />)}</ul>
    </section>
  );
}

function ComingUp({ stage, weeksAway }: { stage: Stage; weeksAway: number }) {
  const { lang, tr, profile } = useApp();
  return (
    <section className="card coming">
      <div className="muted small">⏭️ {tr('comingUp', { w: stage.from })}{weeksAway > 0 && ` · ${tr('inWeeks', { n: weeksAway })}`}</div>
      <strong>{stage.title[lang]}</strong>
      <p>{stageSummary(stage, profile?.feeding).headline[lang]}</p>
    </section>
  );
}
