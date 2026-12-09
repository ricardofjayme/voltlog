export type AppLanguage = 'pt-BR' | 'en' | 'es';
export type ThemeMode = 'light' | 'dark' | 'system';
export type AccentColor = 'emerald' | 'cobalt' | 'amber' | 'graphite';
export type FontPreset = 'geometric' | 'technical' | 'compact';
export type LayoutDensity = 'comfortable' | 'compact';
export type CurrencyCode = 'BRL' | 'USD' | 'EUR';

export interface UserSettings {
  language: AppLanguage;
  theme: ThemeMode;
  accent: AccentColor;
  fontPreset: FontPreset;
  density: LayoutDensity;
  currency: CurrencyCode;
}

const SETTINGS_STORAGE_KEY = 'voltlog_settings_v1';

export const DEFAULT_SETTINGS: UserSettings = {
  language: 'pt-BR',
  theme: 'light',
  accent: 'emerald',
  fontPreset: 'geometric',
  density: 'comfortable',
  currency: 'BRL',
};

export function loadSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<UserSettings>;
    return {
      language:
        parsed.language === 'pt-BR' ||
        parsed.language === 'en' ||
        parsed.language === 'es'
          ? parsed.language
          : DEFAULT_SETTINGS.language,
      theme:
        parsed.theme === 'light' ||
        parsed.theme === 'dark' ||
        parsed.theme === 'system'
          ? parsed.theme
          : DEFAULT_SETTINGS.theme,
      accent:
        parsed.accent === 'emerald' ||
        parsed.accent === 'cobalt' ||
        parsed.accent === 'amber' ||
        parsed.accent === 'graphite'
          ? parsed.accent
          : DEFAULT_SETTINGS.accent,
      fontPreset:
        parsed.fontPreset === 'geometric' ||
        parsed.fontPreset === 'technical' ||
        parsed.fontPreset === 'compact'
          ? parsed.fontPreset
          : DEFAULT_SETTINGS.fontPreset,
      density:
        parsed.density === 'comfortable' || parsed.density === 'compact'
          ? parsed.density
          : DEFAULT_SETTINGS.density,
      currency:
        parsed.currency === 'BRL' ||
        parsed.currency === 'USD' ||
        parsed.currency === 'EUR'
          ? parsed.currency
          : DEFAULT_SETTINGS.currency,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: UserSettings): void {
  localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
}

export function getLocaleForLanguage(language: AppLanguage): string {
  switch (language) {
    case 'en':
      return 'en-US';
    case 'es':
      return 'es-ES';
    default:
      return 'pt-BR';
  }
}

export function applySettingsToDom(settings: UserSettings): void {
  const root = document.documentElement;
  root.lang = settings.language;
  root.setAttribute('data-accent', settings.accent);
  root.setAttribute('data-font', settings.fontPreset);
  root.setAttribute('data-density', settings.density);

  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark =
    settings.theme === 'dark' ||
    (settings.theme === 'system' && prefersDark);

  if (isDark) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}
