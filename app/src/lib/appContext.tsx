import { createContext, useContext } from 'react';
import type { Lang } from './content';
import type { AgeInfo } from './age';
import type { Profile } from './storage';
import { t, type Key } from './i18n';

export interface AppCtx {
  lang: Lang;
  profile?: Profile;
  age?: AgeInfo;
  tr: (key: Key, vars?: Record<string, string | number>) => string;
  openClaim: (id: string) => void;
  openFood: (id: string) => void;
}
export const Ctx = createContext<AppCtx>({
  lang: 'vi', tr: (k, v) => t('vi', k, v), openClaim: () => {}, openFood: () => {},
});
export const useApp = () => useContext(Ctx);
