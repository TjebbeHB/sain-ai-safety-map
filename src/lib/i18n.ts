import React, { createContext, useContext, useState } from "react";
import type { ActorGroup } from "./actorGroups";
import {
  getLocalizedActorGroupLabel,
  getLocalizedPillarLabel,
  getLocalizedRelationshipLabel,
} from "./ecosystemConfig";
import { nl } from "./locales/nl";
import { en } from "./locales/en";

export type Language = "en" | "nl";

export interface I18nContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
}

const VALID_LANGS: readonly Language[] = ["en", "nl"];

function getCurrentLang(): Language {
  try {
    const saved = localStorage.getItem("sain-map-language") as Language;
    if (saved && VALID_LANGS.includes(saved)) {
      return saved;
    }
    return "en";
  } catch {
    return "en";
  }
}

export function translateActorGroup(group: ActorGroup, t?: (k: string) => string): string {
  if (t) {
    const key = `actor_${group}`;
    const translated = t(key);
    if (translated && translated !== key) return translated;
  }
  return getLocalizedActorGroupLabel(group, getCurrentLang());
}

export function translatePillar(pillar: string, t?: (k: string) => string): string {
  if (t) {
    const translated = t(`pillar_${pillar}`);
    if (translated && !translated.startsWith("pillar_")) return translated;
  }
  return getLocalizedPillarLabel(pillar, getCurrentLang());
}

export function translateRelationshipType(type: string, t?: (k: string) => string): string {
  if (t) {
    const key = `rel_${type}`;
    const translated = t(key);
    if (translated && translated !== key) return translated;
  }
  return getLocalizedRelationshipLabel(type, getCurrentLang());
}

const translations: Record<Language, Record<string, string>> = {
  en,
  nl,
};

const I18nContext = createContext<I18nContextType>({
  language: "en",
  setLanguage: () => {},
  t: (k) => k,
});

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    return getCurrentLang();
  });

  const setLanguage = React.useCallback((lang: Language) => {
    try {
      localStorage.setItem("sain-map-language", lang);
    } catch {
      // ignore
    }
    setLanguageState(lang);
  }, []);

  const t = React.useCallback(
    (key: string, params?: Record<string, string | number>): string => {
      let text = translations[language]?.[key] ?? translations.en?.[key] ?? key;
      if (params) {
        for (const [pKey, pVal] of Object.entries(params)) {
          text = text.replace(new RegExp(`\\{${pKey}\\}`, "g"), String(pVal));
        }
        if (params.count !== undefined) {
          text = text.replace(/\{\}/g, String(params.count));
        }
      }
      return text;
    },
    [language]
  );

  const contextValue = React.useMemo(
    () => ({ language, setLanguage, t }),
    [language, setLanguage, t]
  );

  return React.createElement(
    I18nContext.Provider,
    { value: contextValue },
    children,
  );
};

export function useTranslation() {
  return useContext(I18nContext);
}
