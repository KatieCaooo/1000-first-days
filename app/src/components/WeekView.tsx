import { useEffect, useMemo, useRef, useState } from 'react';
import { byPriority, claimById, claimsForAge, formulaPerDay, planFor, stageForWeek, keysFor, stages, type Claim, type PlanRow, type Stage } from '../lib/content';
import { MAX_WEEK } from '../lib/age';
import { useApp } from '../lib/appContext';
import { KEY_LABEL, TOPIC_LABEL, TOPIC_ORDER } from '../lib/i18n';
import { CountryTag } from './ClaimItem';

const SERIOUS = new Set(['warning', 'emergency', 'safety', 'limit']);

/**
 * One topic = one readable paragraph per source (international first), small [n] markers,
 * and a numbered source list underneath. Warnings stay in a highlighted box.
 */
function TopicSection({ topic, items }: { topic: string; items: Claim[] }) {
  const { lang, tr, openClaim } = useApp();
  const [open, setOpen] = useState(false);
  const sorted = [...items].sort(byPriority);
  const countries = [...new Set(sorted.map((c) => c.country))];
  const shownCountries = open ? countries : countries.slice(0, 1);
  const shown = sorted.filter((c) => shownCountries.includes(c.country));
  const num = new Map(shown.map((c, i) => [c.id, i + 1]));
  const label = TOPIC_LABEL[topic];
  const Ref = ({ c }: { c: Claim }) => (
    <sup><button className="ref" onClick={() => openClaim(c.id)} aria-label={`${tr('source')} ${num.get(c.id)}`}>[{num.get(c.id)}]</button></sup>
  );
  const sentence = (c: Claim) => (
    <span key={c.id}>
      {c.feeding === 'eczema' && <em>({tr('ifEczema')}) </em>}{c[lang]}<Ref c={c} />{' '}
    </span>
  );
  return (
    <section className="card topic">
      <h3>{label?.icon} {label?.[lang] ?? topic}</h3>
      {shownCountries.map((country) => {
        const mine = shown.filter((c) => c.country === country);
        const normal = mine.filter((c) => !SERIOUS.has(c.type));
        const serious = mine.filter((c) => SERIOUS.has(c.type));
        return (
          <div key={country} className="topic-block">
            {countries.length > 1 && <CountryTag country={country} />}
            {normal.length > 0 && <p className="topic-para">{normal.map(sentence)}</p>}
            {serious.map((c) => (
              <div key={c.id} className={`alert ${c.type === 'emergency' ? 'alert-danger' : 'alert-warn'}`}>⚠️ {sentence(c)}</div>
            ))}
          </div>
        );
      })}
      {countries.length > 1 && (
        <button className="more-btn" onClick={() => setOpen(!open)} aria-expanded={open}>
          {open ? tr('hideOthers') : tr('otherGuidelines', { n: sorted.length - shown.length })}
          {!open && <span className="mini-tags">{countries.slice(1).map((c) => <CountryTag key={c} country={c} />)}</span>}
        </button>
      )}
      <ol className="refs">
        {shown.map((c) => (
          <li key={c.id}>
            <button className="ref-line" onClick={() => openClaim(c.id)}>
              <span className="ref-n">[{num.get(c.id)}]</span> <CountryTag country={c.country} /> <span className="ref-title">{c.sourceTitle}</span>
              <span className="ref-loc">{c.location}</span>
            </button>
          </li>
        ))}
      </ol>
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
        <KeyFacts stage={stage} />
        {stage.to > stage.from && (
          <p className="muted small">{tr('stageProgress', { i: week - stage.from + 1, n: stage.to - stage.from + 1 })} · {tr('sameAllStage')}</p>
        )}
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

const PLAN_GROUPS: { id: 'milk' | 'food' | 'drink'; keys: string[] }[] = [
  { id: 'milk', keys: ['milk', 'feeds', 'enough', 'hunger'] },
  { id: 'food', keys: ['solids', 'ready', 'meals', 'amount', 'portion', 'texture', 'foods', 'method', 'milestone'] },
  { id: 'drink', keys: ['seasoning', 'water', 'drinks'] },
];

/** "Your baby's day" as a few flowing paragraphs, with [n] markers and one source list at the bottom. */
function PlanCard({ stage }: { stage: Stage }) {
  const { lang, tr, profile, openClaim } = useApp();
  const rows = planFor(stage, profile?.feeding);
  const showFor = !profile || profile.feeding === 'mixed';
  const num = new Map(rows.map((r, i) => [r, i + 1]));
  const groups = PLAN_GROUPS.map((g) => ({ ...g, rows: rows.filter((r) => g.keys.includes(r.k)) })).filter((g) => g.rows.length);
  const countriesOf = (r: PlanRow) => [...new Set(r.claims.map((id) => claimById.get(id)!.country))];
  return (
    <section className="card plan">
      <h3>📋 {tr('planTitle')}</h3>
      {groups.map((g) => (
        <div key={g.id} className="plan-group">
          <h4>{tr(g.id === 'milk' ? 'groupMilk' : g.id === 'food' ? 'groupFood' : 'groupDrink')}</h4>
          <p className="topic-para">
            {g.rows.map((r) => (
              <span key={num.get(r)}>
                {showFor && r.for !== 'all' && <em>{tr(r.for === 'breast' ? 'ifBreast' : 'ifFormula')} </em>}
                {r.text[lang]}
                <sup><button className="ref" onClick={() => openClaim(r.claims.join(','))}>[{num.get(r)}]</button></sup>{' '}
              </span>
            ))}
          </p>
          {g.rows.some((r) => r.calc === 'perKg') && <FormulaCalc />}
        </div>
      ))}
      <ol className="refs">
        {rows.map((r) => (
          <li key={num.get(r)}>
            <button className="ref-line" onClick={() => openClaim(r.claims.join(','))}>
              <span className="ref-n">[{num.get(r)}]</span> {countriesOf(r).map((c) => <CountryTag key={c} country={c} />)}
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}

function ComingUp({ stage, weeksAway }: { stage: Stage; weeksAway: number }) {
  const { lang, tr, profile } = useApp();
  return (
    <section className="card coming">
      <div className="muted small">⏭️ {tr('comingUp', { w: stage.from })}{weeksAway > 0 && ` · ${tr('inWeeks', { n: weeksAway })}`}</div>
      <strong>{stage.title[lang]}</strong>
      <KeyFacts stage={stage} compact />
    </section>
  );
}

function KeyFacts({ stage, compact }: { stage: Stage; compact?: boolean }) {
  const { lang, tr, profile } = useApp();
  const rows = keysFor(stage, profile?.feeding);
  const showFor = !profile || profile.feeding === 'mixed';
  return (
    <dl className={`keys ${compact ? 'keys-compact' : ''}`}>
      {rows.map((r, i) => (
        <div key={i} className="key">
          <dt>
            {KEY_LABEL[r.k].icon} {KEY_LABEL[r.k][lang]}
            {showFor && r.for !== 'all' && <span className="tag">{tr(r.for === 'breast' ? 'planBreast' : 'planFormula')}</span>}
          </dt>
          <dd>{r.value[lang]} {!compact && <Cites ids={r.claims} />}</dd>
        </div>
      ))}
    </dl>
  );
}
