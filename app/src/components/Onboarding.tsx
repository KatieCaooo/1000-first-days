import { useState } from 'react';
import { useApp } from '../lib/appContext';
import { DISCLAIMER } from '../lib/i18n';
import type { Lang } from '../lib/content';
import type { Profile } from '../lib/storage';
import { ProfileForm } from './ProfileForm';

export function Onboarding({ onLang, onDone }: { onLang: (l: Lang) => void; onDone: (p: Profile | undefined) => void }) {
  const { lang, tr } = useApp();
  const [step, setStep] = useState(0);
  const [p, setP] = useState<Profile>({ name: '', birthday: '', premature: false, feeding: 'breast', eczema: false, theme: 'blue' });
  const [skip, setSkip] = useState(false);
  const [agree, setAgree] = useState(false);
  const birthdayOk = p.birthday && (!p.premature || p.dueDate);
  return (
    <div className="onboard">
      <div className="mascot" aria-hidden>🍼</div>
      <h1>{tr('appName')}</h1>
      {step === 0 && (
        <>
          <p>{tr('welcome')}</p>
          <div className="seg big">
            <button className={`btn ${lang === 'vi' ? '' : 'btn-ghost'}`} onClick={() => onLang('vi')}>🇻🇳 Tiếng Việt</button>
            <button className={`btn ${lang === 'en' ? '' : 'btn-ghost'}`} onClick={() => onLang('en')}>🇬🇧 English</button>
          </div>
          <button className="btn" onClick={() => setStep(1)}>{tr('next')}</button>
        </>
      )}
      {step === 1 && (
        <>
          <ProfileForm p={p} onChange={setP} />
          <button className="btn" disabled={!birthdayOk} onClick={() => { setSkip(false); setStep(2); }}>{tr('next')}</button>
          <button className="btn btn-ghost" onClick={() => { setSkip(true); setStep(2); }}>{tr('skipBirthday')}</button>
          <button className="link-btn" onClick={() => setStep(0)}>{tr('back')}</button>
        </>
      )}
      {step === 2 && (
        <>
          <h2>⚖️ {tr('disclaimerTitle')}</h2>
          <div className="disclaimer">{DISCLAIMER[lang].map((x, i) => <p key={i}>{x}</p>)}</div>
          <label className="check"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /> {tr('agree')}</label>
          <button className="btn" disabled={!agree} onClick={() => onDone(skip ? undefined : p)}>{tr('start')}</button>
          <button className="link-btn" onClick={() => setStep(1)}>{tr('back')}</button>
        </>
      )}
    </div>
  );
}
