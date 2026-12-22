/* Langue de l'interface : français (défaut, public francophone) ou arabe. */
import { createContext, useContext } from 'react';

export type Lang = 'fr' | 'ar';
export interface LangApi {
  lang: Lang;
  isFr: boolean;
  /** Choisit le texte selon la langue : L(arabe, français). */
  L: (ar: string, fr: string) => string;
  /** Nombres : chiffres arabes orientaux en mode arabe. */
  num: (n: number) => string;
}
export function makeLang(lang: Lang): LangApi {
  const isFr = lang === 'fr';
  return {
    lang, isFr,
    L: (ar, fr) => (isFr ? fr : ar),
    num: n => (isFr ? String(n) : String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[+d]))
  };
}
export const LangContext = createContext<LangApi>(makeLang('fr'));
export const useLang = () => useContext(LangContext);

/** Texte arabe isolé dans une phrase française (direction et police correctes). */
export function Ar({ children }: { children: string }) { return <span className="arx" lang="ar">{children}</span>; }
