import { useMemo, useState } from 'react';
import { foods } from '../lib/content';
import { search } from '../lib/search';
import { useApp } from '../lib/appContext';
import { ClaimItem } from './ClaimItem';
import { FoodBadge } from './FoodSheet';

const SUGGEST = { vi: ['mật ong', 'trứng', 'cháo bí đỏ', 'nước mắm', 'dị ứng', 'sữa công thức'], en: ['honey', 'egg', 'peanut', 'salt', 'allergy', 'formula'] };

export function SearchView({ onGoWeek }: { onGoWeek: (w: number) => void }) {
  const { lang, tr, openFood } = useApp();
  const [q, setQ] = useState('');
  const res = useMemo(() => search(q), [q]);
  const empty = q.trim() && !res.foods.length && !res.stages.length && !res.claims.length;
  const list = q.trim() ? res.foods : foods;
  return (
    <div className="page">
      <input className="search" type="search" value={q} onChange={(e) => setQ(e.target.value)}
        placeholder={tr('searchPlaceholder')} aria-label={tr('tabSearch')} autoFocus />
      <p className="muted small">{tr('searchHint')}</p>
      {!q.trim() && (
        <div className="suggest">{SUGGEST[lang].map((s) => <button key={s} className="chip" onClick={() => setQ(s)}>{s}</button>)}</div>
      )}
      {empty && <p className="banner">{tr('noResults')}</p>}
      {list.length > 0 && (
        <section className="card">
          <h3>🍽 {tr('foods')}</h3>
          <ul className="food-list">
            {list.map((f) => (
              <li key={f.id}>
                <button className="food-row" onClick={() => openFood(f.id)}>
                  <span className="food-name">{f.name[lang]}{f.allergen && <span className="tag tag-allergen">⚠️ {tr('allergen')}</span>}</span>
                  <FoodBadge food={f} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {res.stages.length > 0 && (
        <section className="card">
          <h3>📅 {tr('weeks')}</h3>
          <ul className="plain">
            {res.stages.map((s) => (
              <li key={s.id}><button className="link-btn big" onClick={() => onGoWeek(s.from)}>{tr('weekN', { n: `${s.from}–${s.to}` })}: {s.title[lang]}</button></li>
            ))}
          </ul>
        </section>
      )}
      {res.claims.length > 0 && (
        <section className="card">
          <h3>📚 {tr('facts')}</h3>
          <ul className="claims">{res.claims.map((c) => <ClaimItem key={c.id} claim={c} />)}</ul>
        </section>
      )}
    </div>
  );
}
