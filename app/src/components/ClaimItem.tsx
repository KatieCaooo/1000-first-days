import { claimById, COUNTRY_LABEL, type Claim, type Country } from '../lib/content';
import { useApp } from '../lib/appContext';
import { TOPIC_LABEL } from '../lib/i18n';

export function CountryTag({ country }: { country: Country }) {
  const { lang } = useApp();
  const c = COUNTRY_LABEL[country];
  return <span className={`tag tag-${country}`}>{c.flag} {c[lang]}</span>;
}

const SERIOUS = new Set(['warning', 'emergency', 'safety', 'limit']);

export function ClaimItem({ claim }: { claim: Claim }) {
  const { lang, openClaim, tr } = useApp();
  const serious = claim.type === 'emergency' ? 'claim-emergency' : SERIOUS.has(claim.type) ? 'claim-warning' : '';
  return (
    <li className={`claim ${serious}`}>
      <div className="claim-head">
        <CountryTag country={claim.country} />
        {claim.feeding === 'eczema' && <span className="tag tag-eczema">{tr('ifEczema')}</span>}
        {claim.units && <span className="units">{claim.units}</span>}
      </div>
      <p className="claim-text">{claim[lang]}</p>
      <button className="link-btn" onClick={() => openClaim(claim.id)} aria-label={`${tr('source')}: ${claim.sourceTitle}`}>
        📚 {tr('source')} · {claim.id}
      </button>
    </li>
  );
}

/** `id` may be several claim IDs joined by commas (one source chip can stand for several facts). */
export function ClaimSheet({ id, onClose }: { id: string; onClose: () => void }) {
  const { lang, tr } = useApp();
  const list = id.split(',').map((x) => claimById.get(x)).filter((c): c is NonNullable<typeof c> => !!c);
  if (!list.length) return null;
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <CountryTag country={list[0].country} />
          <button className="icon-btn" onClick={onClose} aria-label={tr('close')}>✕</button>
        </div>
        {list.map((c) => {
          const topic = TOPIC_LABEL[c.topic];
          return (
            <div key={c.id} className="sheet-claim">
              <div className="muted small">{topic?.icon} {topic?.[lang]} · {c.id}</div>
              <p className="sheet-statement">{c[lang]}</p>
              {lang === 'vi' && c.viStatus === 'needs_review' && <p className="muted small">ⓘ {tr('viNeedsReview')}</p>}
              <dl className="cite">
                <dt>{tr('source')}</dt><dd>{c.sourceTitle}</dd>
                <dt>{tr('location')}</dt><dd>{c.location}</dd>
                {c.quote && (<><dt>{tr('quote')}</dt><dd><blockquote lang={c.quoteLang}>{c.quote}</blockquote></dd></>)}
                {c.units && (<><dt>{tr('units')}</dt><dd>{c.units}</dd></>)}
                <dt>{tr('checked')}</dt><dd>{c.checked}</dd>
              </dl>
              <a className="btn btn-ghost" href={c.url} target="_blank" rel="noreferrer">🔗 {tr('openSource')}</a>
            </div>
          );
        })}
        <p className="verify">{tr('verifyLine')}</p>
      </div>
    </div>
  );
}
