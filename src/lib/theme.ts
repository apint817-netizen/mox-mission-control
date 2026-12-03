import { useCallback, useEffect, useState } from 'react';

export type StudioTheme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'mox_theme_v1';

export function getInitialTheme(): StudioTheme {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Safe fallback if storage is blocked
  }
  return 'light';
}

export function applyThemeToDom(theme: StudioTheme): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = theme;
}

export function useStudioTheme() {
  const [theme, setTheme] = useState<StudioTheme>(() => getInitialTheme());

  useEffect(() => {
    applyThemeToDom(theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage failures
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  return { theme, toggleTheme };
}
