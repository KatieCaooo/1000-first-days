import { useState } from 'react';
import { byPriority, claimById, foods } from '../lib/content';
import { addDays, todayIso } from '../lib/age';
import { useApp } from '../lib/appContext';
import type { FoodLog } from '../lib/storage';
import { ClaimItem } from './ClaimItem';

const STEPS: { title: { vi: string; en: string }; claims: string[] }[] = [
  { title: { vi: '1. Trước khi bắt đầu: bé có bị chàm hoặc đã được chẩn đoán dị ứng?', en: '1. Before you start: does your baby have eczema or a diagnosed allergy?' }, claims: ['ALG-015', 'ALG-002', 'ALG-003', 'ALG-023'] },
  { title: { vi: '2. Mỗi lần chỉ một món mới', en: '2. One new food at a time' }, claims: ['ALG-008', 'ALG-006', 'ALG-014'] },
  { title: { vi: '3. Theo dõi: phản ứng xuất hiện khi nào?', en: '3. Watch: when do reactions appear?' }, claims: ['ALG-018', 'ALG-012'] },
  { title: { vi: '4. Ghi nhật ký món ăn', en: '4. Keep a food diary' }, claims: ['ALG-013'] },
  { title: { vi: '5. Bé ăn được: tiếp tục cho ăn thường xuyên, đừng trì hoãn', en: "5. If tolerated: keep offering it, don't delay" }, claims: ['ALG-017', 'ALG-001', 'ALG-009'] },
  { title: { vi: '6. Nếu bé có phản ứng', en: '6. If your baby reacts' }, claims: ['ALG-021', 'ALG-004'] },
];

function Step({ title, ids }: { title: string; ids: string[] }) {
  const items = ids.map((id) => claimById.get(id)!).sort(byPriority);
  return (
    <section className="card">
      <h3>{title}</h3>
      <ul className="claims">{items.map((c) => <ClaimItem key={c.id} claim={c} />)}</ul>
    </section>
  );
}

export function Tracker({ logs, setLogs }: { logs: FoodLog[]; setLogs: (l: FoodLog[]) => void }) {
  const { tr } = useApp();
  const empty = (): FoodLog => ({ id: '', date: todayIso(), food: '', amount: '', reaction: 'none', note: '', isNew: true });
  const [draft, setDraft] = useState<FoodLog>(empty);
  const sorted = [...logs].sort((a, b) => b.date.localeCompare(a.date));
  const lastNew = sorted.find((l) => l.isNew);
  const add = () => {
    if (!draft.food.trim()) return;
    setLogs([...logs, { ...draft, id: `${Date.now()}` }]);
    setDraft(empty());
  };
  return (
    <section className="card">
      <h3>📝 {tr('tracker')}</h3>
      {lastNew && <p className="banner">{tr('nextNewFood', { a: addDays(lastNew.date, 3) })}</p>}
      <div className="form">
        <label>{tr('food')}<input list="food-names" value={draft.food} onChange={(e) => setDraft({ ...draft, food: e.target.value })} /></label>
        <datalist id="food-names">{foods.map((f) => <option key={f.id} value={f.name.vi} />)}</datalist>
        <div className="row">
          <label>{tr('date')}<input type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} /></label>
          <label>{tr('amount')}<input value={draft.amount} onChange={(e) => setDraft({ ...draft, amount: e.target.value })} placeholder="1 thìa / 1 spoon" /></label>
        </div>
        <fieldset className="seg">
          <legend>{tr('reaction')}</legend>
          {(['none', 'mild', 'doctor'] as const).map((r) => (
            <label key={r} className={draft.reaction === r ? 'on' : ''}>
              <input type="radio" name="reaction" checked={draft.reaction === r} onChange={() => setDraft({ ...draft, reaction: r })} />
              {tr(r === 'none' ? 'reactNone' : r === 'mild' ? 'reactMild' : 'reactDoctor')}
            </label>
          ))}
        </fieldset>
        <label className="check"><input type="checkbox" checked={draft.isNew} onChange={(e) => setDraft({ ...draft, isNew: e.target.checked })} /> {tr('isNewFood')}</label>
        <label>{tr('note')}<input value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} /></label>
        {draft.reaction !== 'none' && <p className="alert alert-warn">{tr('reactionWarn')}</p>}
        <button className="btn" onClick={add} disabled={!draft.food.trim()}>{tr('save')}</button>
      </div>
      {sorted.length === 0 ? <p className="muted">{tr('noLogs')}</p> : (
        <ul className="log-list">
          {sorted.map((l) => (
            <li key={l.id} className={l.reaction !== 'none' ? 'log-react' : ''}>
              <div><strong>{l.food}</strong>{l.isNew && ' 🆕'} <span className="muted small">{l.date}{l.amount && ` · ${l.amount}`}</span></div>
              <div className="small">{tr('reaction')}: {tr(l.reaction === 'none' ? 'reactNone' : l.reaction === 'mild' ? 'reactMild' : 'reactDoctor')}{l.note && ` · ${l.note}`}</div>
              <button className="link-btn" onClick={() => setLogs(logs.filter((x) => x.id !== l.id))}>{tr('delete')}</button>
            </li>
          ))}
        </ul>
      )}
      <p className="muted small">🔒 {tr('storedOnDevice')}</p>
    </section>
  );
}

export function AllergyView({ logs, setLogs, onEmergency }: { logs: FoodLog[]; setLogs: (l: FoodLog[]) => void; onEmergency: () => void }) {
  const { lang, tr } = useApp();
  return (
    <div className="page">
      <button className="call-btn" onClick={onEmergency}>🚨 {tr('emergency')}: {tr('emergencyTitle')}</button>
      <p className="alert alert-info">{tr('allergyIntro')}</p>
      <h2>{tr('steps')}</h2>
      {STEPS.map((s) => <Step key={s.title.en} title={s.title[lang]} ids={s.claims} />)}
      <Step title={`👀 ${tr('symptoms')}`} ids={['ALG-019', 'ALG-010']} />
      <Step title={`🥚 ${tr('allergen')}`} ids={['ALG-016', 'ALG-007', 'ALG-024', 'ALG-022']} />
      <Tracker logs={logs} setLogs={setLogs} />
      <p className="verify">{tr('verifyLine')}</p>
    </div>
  );
}
