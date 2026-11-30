import { claims, contentDate } from '../lib/content';
import { useApp } from '../lib/appContext';
import { DISCLAIMER } from '../lib/i18n';
import type { Profile, Settings } from '../lib/storage';
import { ProfileForm } from './ProfileForm';

export function SettingsView({ profile, settings, onProfile, onSettings, onReset }: {
  profile?: Profile; settings: Settings; onProfile: (p: Profile) => void; onSettings: (s: Settings) => void; onReset: () => void;
}) {
  const { lang, tr } = useApp();
  const sources = [...new Map(claims.map((c) => [c.source, c])).values()];
  const blank: Profile = { name: '', birthday: '', premature: false, feeding: 'breast', eczema: false, theme: 'blue' };
  return (
    <div className="page">
      <section className="card">
        <h3>👶 {tr('babyName')}</h3>
        <ProfileForm p={profile ?? blank} onChange={onProfile} />
      </section>
      <section className="card">
        <fieldset className="seg">
          <legend>{tr('language')}</legend>
          {(['vi', 'en'] as const).map((l) => (
            <label key={l} className={settings.lang === l ? 'on' : ''}>
              <input type="radio" name="lang" checked={settings.lang === l} onChange={() => onSettings({ ...settings, lang: l })} />{l === 'vi' ? 'Tiếng Việt' : 'English'}
            </label>
          ))}
        </fieldset>
        <fieldset className="seg">
          <legend>{tr('darkMode')}</legend>
          {(['auto', 'light', 'dark'] as const).map((d) => (
            <label key={d} className={settings.dark === d ? 'on' : ''}>
              <input type="radio" name="dark" checked={settings.dark === d} onChange={() => onSettings({ ...settings, dark: d })} />
              {tr(d === 'auto' ? 'darkAuto' : d === 'light' ? 'darkLight' : 'darkDark')}
            </label>
          ))}
        </fieldset>
      </section>
      <section className="card">
        <h3>📚 {tr('sourcesTitle')}</h3>
        <p className="small">{tr('sourceOrder')}</p>
        <ul className="plain small">
          {sources.map((s) => <li key={s.source}><strong>{s.source}</strong> · <a href={s.url} target="_blank" rel="noreferrer">{s.sourceTitle}</a></li>)}
        </ul>
        <p className="muted small">{tr('contentUpdated', { d: contentDate })}</p>
      </section>
      <section className="card">
        <h3>⚖️ {tr('disclaimerTitle')}</h3>
        {DISCLAIMER[lang].map((p, i) => <p key={i} className="small">{p}</p>)}
      </section>
      <button className="btn btn-danger" onClick={() => { if (window.confirm(tr('resetConfirm'))) onReset(); }}>{tr('resetAll')}</button>
    </div>
  );
}
