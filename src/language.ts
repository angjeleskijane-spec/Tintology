import { useEffect, useState } from 'react';

export type Language = 'mk' | 'sq' | 'en' | 'sr';

const STORAGE_KEY = 'tintology_language';
const isLanguage = (value: unknown): value is Language => value === 'mk' || value === 'sq' || value === 'en' || value === 'sr';

function readStoredLanguage(): Language {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (isLanguage(stored)) return stored;
  } catch {
    // localStorage may be unavailable in privacy mode
  }
  return 'mk';
}

/** Language selection that survives navigation between pages. */
export function usePersistedLanguage() {
  const [language, setLanguage] = useState<Language>(readStoredLanguage);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // ignore: the choice still applies to the current page
    }
  }, [language]);
  return [language, setLanguage] as const;
}
