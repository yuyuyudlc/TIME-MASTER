import type { AppThemeMode } from '../types';

export type ResolvedTheme = 'light' | 'dark';

export function resolveTheme(mode: AppThemeMode): ResolvedTheme {
  if (mode === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  return mode;
}

export function applyTheme(mode: AppThemeMode) {
  const resolvedTheme = resolveTheme(mode);
  const root = document.documentElement;

  root.dataset.themeMode = mode;
  root.dataset.theme = resolvedTheme;
}
