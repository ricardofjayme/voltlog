import React, { createContext, useContext, useEffect, useState } from 'react';
import { TRANSLATIONS, Translations } from '../i18n/translations';
import {
  applySettingsToDom,
  CurrencyCode,
  DEFAULT_SETTINGS,
  getLocaleForLanguage,
  loadSettings,
  saveSettings,
  UserSettings,
} from '../utils/settings';

interface SettingsContextValue {
  settings: UserSettings;
  updateSettings: (patch: Partial<UserSettings>) => void;
  resetSettings: () => void;
  t: Translations;
  locale: string;
  currency: CurrencyCode;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [settings, setSettings] = useState<UserSettings>(() => {
    const initial = loadSettings();
    applySettingsToDom(initial);
    return initial;
  });

  useEffect(() => {
    applySettingsToDom(settings);
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    if (settings.theme !== 'system' || !window.matchMedia) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => applySettingsToDom(settings);
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, [settings]);

  const updateSettings = (patch: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
  };

  const locale = getLocaleForLanguage(settings.language);
  const t = TRANSLATIONS[settings.language];

  return (
    <SettingsContext.Provider
      value={{
        settings,
        updateSettings,
        resetSettings,
        t,
        locale,
        currency: settings.currency,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useSettings must be used inside SettingsProvider');
  }
  return ctx;
}
