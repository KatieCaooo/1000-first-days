import { useEffect, useMemo, useState } from 'react';
import { ageInfo, clampWeek } from './lib/age';
import { Ctx, type AppCtx } from './lib/appContext';
import { DISCLAIMER_VERSION, t } from './lib/i18n';
import { clearAll, load, save, type FoodLog, type Profile, type Settings, type Stored } from './lib/storage';
import { WeekView } from './components/WeekView';
import { SearchView } from './components/SearchView';
import { AllergyView } from './components/AllergyView';
import { SettingsView } from './components/SettingsView';
import { Onboarding } from './components/Onboarding';
import { ClaimSheet } from './components/ClaimItem';
import { FoodSheet } from './components/FoodSheet';
import { EmergencySheet } from './components/Emergency';

type Tab = 'week' | 'search' | 'allergy' | 'settings';

export default function App() {
  const [store, setStore] = useState<Stored>(load);
  const [tab, setTab] = useState<Tab>('week');
  const [claimId, setClaimId] = useState<string>();
  const [foodId, setFoodId] = useState<string>();
  const [emergency, setEmergency] = useState(false);
  useEffect(() => save(store), [store]);

  const { settings, profile, logs } = store;
  const lang = settings.lang;
  const age = useMemo(
    () => (profile?.birthday ? ageInfo(profile.birthday, { premature: profile.premature, dueDate: profile.dueDate }) : undefined),
    [profile?.birthday, profile?.premature, profile?.dueDate],
  );
  const [week, setWeek] = useState<number>(() => (age ? clampWeek(age.weekOfLife) : 1));

  const theme = profile?.theme ?? 'blue';
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.dataset.dark = settings.dark;
    root.lang = lang;
  }, [theme, settings.dark, lang]);

  const ctx: AppCtx = {
    lang, profile, age,
    tr: (k, v) => t(lang, k, v),
    openClaim: (id) => setClaimId(id),
    openFood: (id) => setFoodId(id),
  };

  const setSettings = (s: Settings) => setStore({ ...store, settings: s });
  const setProfile = (p: Profile) => setStore({ ...store, profile: p });
  const setLogs = (l: FoodLog[]) => setStore({ ...store, logs: l });

  if (settings.disclaimerVersion !== DISCLAIMER_VERSION) {
    return (
      <Ctx.Provider value={ctx}>
        <Onboarding
          onLang={(l) => setSettings({ ...settings, lang: l })}
          onDone={(p) => {
            setStore({ ...store, profile: p ?? store.profile, settings: { ...settings, disclaimerVersion: DISCLAIMER_VERSION } });
            if (p?.birthday) setWeek(clampWeek(ageInfo(p.birthday, { premature: p.premature, dueDate: p.dueDate }).weekOfLife));
          }}
        />
      </Ctx.Provider>
    );
  }

  const goWeek = (w: number) => { setWeek(clampWeek(w)); setTab('week'); window.scrollTo(0, 0); };
  const tabs: { id: Tab; icon: string; label: string }[] = [
    { id: 'week', icon: '🏠', label: ctx.tr('tabWeek') },
    { id: 'search', icon: '🔍', label: ctx.tr('tabSearch') },
    { id: 'allergy', icon: '🥚', label: ctx.tr('tabAllergy') },
    { id: 'settings', icon: '⚙️', label: ctx.tr('tabSettings') },
  ];

  return (
    <Ctx.Provider value={ctx}>
      <header className="topbar">
        <div>
          <div className="title">{profile?.name ? `👶 ${profile.name}` : ctx.tr('appName')}</div>
          {age && (
            <div className="subtitle">
              {ctx.tr('weekN', { n: age.weekOfLife })} · {ctx.tr('monthsOld', { m: Math.floor(age.days / 30.44) })} · {ctx.tr('daysOld', { d: age.days })}
              {age.corrected && ` (${ctx.tr('correctedAge')})`}
            </div>
          )}
          {age?.beforeDueDate && <div className="subtitle">{ctx.tr('beforeDue')}</div>}
        </div>
        <button className="sos" onClick={() => setEmergency(true)} aria-label={ctx.tr('emergency')}>🚨 {ctx.tr('emergency')}</button>
      </header>
      <main>
        {tab === 'week' && <WeekView week={week} onPick={setWeek} />}
        {tab === 'search' && <SearchView onGoWeek={goWeek} />}
        {tab === 'allergy' && <AllergyView logs={logs} setLogs={setLogs} onEmergency={() => setEmergency(true)} />}
        {tab === 'settings' && (
          <SettingsView profile={profile} settings={settings} onProfile={setProfile} onSettings={setSettings}
            onReset={() => { clearAll(); setStore(load()); setTab('week'); }} />
        )}
      </main>
      <nav className="tabbar">
        {tabs.map((tb) => (
          <button key={tb.id} className={tab === tb.id ? 'on' : ''} onClick={() => { setTab(tb.id); window.scrollTo(0, 0); }} aria-current={tab === tb.id}>
            <span className="tab-icon">{tb.icon}</span><span>{tb.label}</span>
          </button>
        ))}
      </nav>
      {claimId && <ClaimSheet id={claimId} onClose={() => setClaimId(undefined)} />}
      {foodId && <FoodSheet id={foodId} onClose={() => setFoodId(undefined)} />}
      {emergency && <EmergencySheet onClose={() => setEmergency(false)} />}
    </Ctx.Provider>
  );
}
