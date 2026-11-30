import { useEffect, useMemo, useRef, useState } from 'react';
import { byPriority, claimById, claimsForAge, stageForWeek, stageSummary, type Claim } from '../lib/content';
import { MAX_WEEK } from '../lib/age';
import { useApp } from '../lib/appContext';
import { TOPIC_LABEL, TOPIC_ORDER } from '../lib/i18n';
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
  const grouped = useMemo(() => {
    const items = claimsForAge(week - 1, profile?.feeding);
    const m = new Map<string, Claim[]>();
    for (const c of items) m.set(c.topic, [...(m.get(c.topic) ?? []), c]);
    return TOPIC_ORDER.filter((tp) => m.has(tp)).map((tp) => [tp, m.get(tp)!] as const);
  }, [week, profile?.feeding]);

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
        <div className="hero-cites">
          {summary.claims.map((id) => (
            <button key={id} className="link-btn" onClick={() => openClaim(id)}>📚 {id} <CountryTag country={claimById.get(id)!.country} /></button>
          ))}
        </div>
      </section>
      {grouped.map(([topic, items]) => <TopicSection key={topic} topic={topic} items={items} />)}
      <p className="verify">{tr('verifyLine')}</p>
    </div>
  );
}
