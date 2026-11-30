import { claimById } from '../lib/content';
import { useApp } from '../lib/appContext';

/** Always available, works offline, never themed (PLAN.md §17.1, §18.5). */
export function EmergencySheet({ onClose }: { onClose: () => void }) {
  const { lang, tr, openClaim } = useApp();
  const ids = ['ALG-020', 'ALG-011', 'ALG-025'];
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet emergency" role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <strong>🚨 {tr('emergencyTitle')}</strong>
          <button className="icon-btn" onClick={onClose} aria-label={tr('close')}>✕</button>
        </div>
        <a className="call-btn" href="tel:115">📞 {tr('emergencyCall')}</a>
        <p className="small">{tr('emergencyNote')}</p>
        <h3>{tr('emergencySigns')}</h3>
        <ul className="plain">
          {ids.map((id) => {
            const c = claimById.get(id)!;
            return (
              <li key={id}>
                {c[lang]} <button className="link-btn" onClick={() => openClaim(id)}>📚 {id}</button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
