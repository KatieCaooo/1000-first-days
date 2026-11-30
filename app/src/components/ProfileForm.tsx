import { useApp } from '../lib/appContext';
import type { Profile, Theme } from '../lib/storage';

export const THEMES: { id: Theme; key: 'themeBlue' | 'themePink' | 'themeMint'; emoji: string }[] = [
  { id: 'blue', key: 'themeBlue', emoji: '💙' }, { id: 'pink', key: 'themePink', emoji: '🩷' }, { id: 'mint', key: 'themeMint', emoji: '💚' },
];

export function ThemePicker({ value, onChange }: { value: Theme; onChange: (t: Theme) => void }) {
  const { tr } = useApp();
  return (
    <fieldset className="seg">
      <legend>{tr('theme')}</legend>
      {THEMES.map((th) => (
        <label key={th.id} className={value === th.id ? 'on' : ''}>
          <input type="radio" name="theme" checked={value === th.id} onChange={() => onChange(th.id)} />{th.emoji} {tr(th.key)}
        </label>
      ))}
    </fieldset>
  );
}

export function ProfileForm({ p, onChange }: { p: Profile; onChange: (p: Profile) => void }) {
  const { tr } = useApp();
  const set = (patch: Partial<Profile>) => onChange({ ...p, ...patch });
  return (
    <div className="form">
      <label>{tr('babyName')}<input value={p.name} onChange={(e) => set({ name: e.target.value })} /></label>
      <label>{tr('birthday')}<input type="date" value={p.birthday} max={new Date().toISOString().slice(0, 10)} onChange={(e) => set({ birthday: e.target.value })} /></label>
      <label className="check"><input type="checkbox" checked={p.premature} onChange={(e) => set({ premature: e.target.checked })} /> {tr('premature')}</label>
      {p.premature && <label>{tr('dueDate')}<input type="date" value={p.dueDate ?? ''} onChange={(e) => set({ dueDate: e.target.value })} /></label>}
      <fieldset className="seg">
        <legend>{tr('feeding')}</legend>
        {(['breast', 'formula', 'mixed'] as const).map((f) => (
          <label key={f} className={p.feeding === f ? 'on' : ''}>
            <input type="radio" name="feeding" checked={p.feeding === f} onChange={() => set({ feeding: f })} />
            {tr(f === 'breast' ? 'feedBreast' : f === 'formula' ? 'feedFormula' : 'feedMixed')}
          </label>
        ))}
      </fieldset>
      <label>{tr('weight')}
        <input type="number" inputMode="decimal" min={1} max={25} step={0.1} value={p.weightKg ?? ''}
          onChange={(e) => { const v = parseFloat(e.target.value.replace(',', '.')); set(v > 0 && v < 30 ? { weightKg: v, weightDate: new Date().toISOString().slice(0, 10) } : { weightKg: undefined, weightDate: undefined }); }} />
        <span className="muted small">{tr('weightHint')}</span>
      </label>
      <label className="check"><input type="checkbox" checked={p.eczema} onChange={(e) => set({ eczema: e.target.checked })} /> {tr('eczema')}</label>
      <ThemePicker value={p.theme} onChange={(theme) => set({ theme })} />
    </div>
  );
}
