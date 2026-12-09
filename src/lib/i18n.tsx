import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { EN } from '../data/en';

export type Lang = 'ko' | 'en';

type Ctx = { lang: Lang; setLang: (l: Lang) => void };
const LangCtx = createContext<Ctx>({ lang: 'ko', setLang: () => {} });

const KEY = 'ante-lang';

function initial(): Lang {
  try {
    const s = localStorage.getItem(KEY);
    if (s === 'ko' || s === 'en') return s;
  } catch {
    /* storage unavailable */
  }
  return typeof navigator !== 'undefined' && !navigator.language.toLowerCase().startsWith('ko') ? 'en' : 'ko';
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initial);
  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(KEY, l);
    } catch {
      /* ignore */
    }
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title =
      lang === 'en'
        ? 'Ante — Poetic Primitivism · Hand-poke Tattoo'
        : 'Ante — Poetic Primitivism · Hand-poke Tattoo';
    const m = document.querySelector('meta[name="description"]');
    m?.setAttribute(
      'content',
      lang === 'en'
        ? 'Complex stories told through simple drawings. Hand-poke tattoos with primal forms and organic lines — Ante.'
        : '단순한 그림으로 복잡한 이야기를 합니다. 원초적인 형태와 유기적인 선으로 새기는 핸드포크 타투, Ante.',
    );
  }, [lang]);
  const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);
  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>;
}

export const useLang = () => useContext(LangCtx);

/**
 * t(ko)        → looks the Korean string up in the dictionary (data/en.ts)
 * t(ko, en)    → inline pair
 */
export function useT() {
  const { lang } = useLang();
  return useCallback(
    (ko: string, en?: string) => {
      if (lang === 'ko') return ko;
      return en ?? EN[ko] ?? ko;
    },
    [lang],
  );
}
