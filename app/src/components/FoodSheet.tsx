import { applicableRules, foods, headline, ruleVerdict, weeksToAge, type Food, type FoodRule } from '../lib/content';
import { useApp } from '../lib/appContext';
import { CountryTag } from './ClaimItem';

export function VerdictBadge({ rule }: { rule: FoodRule }) {
  const { tr, age } = useApp();
  const { verdict, week } = ruleVerdict(rule, age ? age.completedWeeks : null);
  // Parents think in months: "12 months" beats "week 53". Fall back to week of life otherwise.
  const a = week !== undefined ? weeksToAge(week) : null;
  const when = a?.years ? tr('ageYears', { n: a.years }) : a?.months ? tr('ageMonths', { n: a.months }) : tr('weekN', { n: (week ?? 0) + 1 });
  const text =
    verdict === 'ready' ? (age ? tr('ready') : tr('readyFrom', { w: when })) :
    verdict === 'notYet' ? (age ? tr('notYet', { w: when }) : tr('readyFrom', { w: when })) :
    verdict === 'avoid' ? tr('avoidUntil', { w: when }) :
    verdict === 'limit' ? tr('limit') : tr('caution');
  const cls = verdict === 'ready' && age ? 'v-ok' : verdict === 'notYet' && !age ? 'v-info' : `v-${verdict}`;
  const icon = verdict === 'ready' && age ? '✅' : verdict === 'notYet' || (verdict === 'ready' && !age) ? '⏳' : verdict === 'avoid' ? '❌' : '⚠️';
  return <span className={`verdict ${cls}`}>{icon} {text}</span>;
}

/** Headline badge for a food row: top-priority source, or "sources differ" if another is stricter. */
export function FoodBadge({ food }: { food: Food }) {
  const { tr, age, profile } = useApp();
  const h = headline(food, age ? age.completedWeeks : null, profile?.feeding);
  if (h.differs) return <span className="verdict v-caution">⚠️ {tr('sourcesDiffer')}</span>;
  return <VerdictBadge rule={h.rule} />;
}

export function FoodSheet({ id, onClose }: { id: string; onClose: () => void }) {
  const { lang, tr, openClaim, age, profile } = useApp();
  const food = foods.find((f) => f.id === id);
  if (!food) return null;
  const rules = applicableRules(food, profile?.feeding);
  const differs = headline(food, age ? age.completedWeeks : null, profile?.feeding).differs;
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <strong>{food.name[lang]}</strong>
          <button className="icon-btn" onClick={onClose} aria-label={tr('close')}>✕</button>
        </div>
        <p className="muted small">{tr('canEat')}</p>
        {differs && <div className="alert alert-warn">⚠️ {tr('sourcesDifferLong')}</div>}
        {food.allergen && (
          <div className="alert alert-warn">
            {tr('allergenBadge')}{' '}
            {food.allergenClaims?.map((c) => <button key={c} className="link-btn" onClick={() => openClaim(c)}>📚 {c}</button>)}
          </div>
        )}
        {food.warnings?.map((w, i) => (
          <div key={i} className="alert alert-warn">
            ⚠️ {w.note[lang]} {w.claims.map((c) => <button key={c} className="link-btn" onClick={() => openClaim(c)}>📚 {c}</button>)}
          </div>
        ))}
        <ul className="rules">
          {rules.map((r, i) => (
            <li key={i} className="rule">
              <div className="claim-head">
                <CountryTag country={r.country} /><VerdictBadge rule={r} />
                {r.feeding === 'not_breastfed' && <span className="tag">{tr('notBreastfedOnly')}</span>}
              </div>
              <p>{r.note[lang]}</p>
              {r.claims.map((c) => <button key={c} className="link-btn" onClick={() => openClaim(c)}>📚 {c}</button>)}
            </li>
          ))}
        </ul>
        <p className="verify">{tr('verifyLine')}</p>
      </div>
    </div>
  );
}
