import React, { useEffect } from 'react';
import {
  Check,
  ExternalLink,
  Globe,
  Monitor,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { usePro } from '../context/ProContext';
import { useSettings } from '../context/SettingsContext';
import {
  AccentColor,
  AppLanguage,
  CurrencyCode,
  FontPreset,
  LayoutDensity,
  ThemeMode,
} from '../utils/settings';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

const LANGUAGE_OPTIONS: Array<{ value: AppLanguage; label: string; code: string }> = [
  { value: 'pt-BR', label: 'Português (BR)', code: 'PT' },
  { value: 'en', label: 'English', code: 'EN' },
  { value: 'es', label: 'Español', code: 'ES' },
];

const CURRENCY_OPTIONS: Array<{ value: CurrencyCode; label: string }> = [
  { value: 'BRL', label: 'BRL (R$)' },
  { value: 'USD', label: 'USD ($)' },
  { value: 'EUR', label: 'EUR (€)' },
];

const ACCENT_OPTIONS: Array<{
  value: AccentColor;
  swatchClass: string;
}> = [
  { value: 'emerald', swatchClass: 'bg-emerald-500' },
  { value: 'cobalt', swatchClass: 'bg-blue-600' },
  { value: 'amber', swatchClass: 'bg-amber-500' },
  { value: 'graphite', swatchClass: 'bg-slate-800 dark:bg-slate-200' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({ open, onClose }) => {
  const { settings, updateSettings, resetSettings, t } = useSettings();
  const { isPro, openProModal } = usePro();

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const accentLabels: Record<AccentColor, string> = {
    emerald: t.settings.accentEmerald,
    cobalt: t.settings.accentCobalt,
    amber: t.settings.accentAmber,
    graphite: t.settings.accentGraphite,
  };

  const fontOptions: Array<{ value: FontPreset; title: string; desc: string }> = [
    {
      value: 'geometric',
      title: t.settings.fontGeometric,
      desc: t.settings.fontGeometricDesc,
    },
    {
      value: 'technical',
      title: t.settings.fontTechnical,
      desc: t.settings.fontTechnicalDesc,
    },
    {
      value: 'compact',
      title: t.settings.fontCompact,
      desc: t.settings.fontCompactDesc,
    },
  ];

  const themeOptions: Array<{
    value: ThemeMode;
    label: string;
    icon: React.FC<{ className?: string }>;
  }> = [
    { value: 'light', label: t.settings.themeLight, icon: Sun },
    { value: 'dark', label: t.settings.themeDark, icon: Moon },
    { value: 'system', label: t.settings.themeSystem, icon: Monitor },
  ];

  const densityOptions: Array<{ value: LayoutDensity; label: string }> = [
    { value: 'comfortable', label: t.settings.densityComfortable },
    { value: 'compact', label: t.settings.densityCompact },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2
              id="settings-modal-title"
              className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 sm:text-lg"
            >
              {t.settings.title}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {t.settings.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {/* Language & Currency */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <Globe className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                {t.settings.languageLabel}
              </label>
              <div className="mt-2 grid grid-cols-1 gap-1.5">
                {LANGUAGE_OPTIONS.map((opt) => {
                  const active = settings.language === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => updateSettings({ language: opt.value })}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                        active
                          ? 'border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] text-[var(--accent-text)]'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span>{opt.label}</span>
                      <span className="font-mono-tabular text-[11px] opacity-75">
                        {opt.code}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="settings-currency"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                {t.settings.currencyLabel}
              </label>
              <select
                id="settings-currency"
                value={settings.currency}
                onChange={(e) =>
                  updateSettings({ currency: e.target.value as CurrencyCode })
                }
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-[var(--accent-solid)] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {CURRENCY_OPTIONS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>

              <p className="mt-3 text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t.settings.densityLabel}
              </p>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                {densityOptions.map((opt) => {
                  const active = settings.density === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => updateSettings({ density: opt.value })}
                      className={`rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors ${
                        active
                          ? 'border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] text-[var(--accent-text)]'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Theme Mode */}
          <div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t.settings.themeLabel}
            </p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {themeOptions.map((opt) => {
                const Icon = opt.icon;
                const active = settings.theme === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateSettings({ theme: opt.value })}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                      active
                        ? 'border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] text-[var(--accent-text)]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Accent Color */}
          <div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t.settings.accentLabel}
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {ACCENT_OPTIONS.map((opt) => {
                const active = settings.accent === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateSettings({ accent: opt.value })}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                      active
                        ? 'border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] text-[var(--accent-text)]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 shrink-0 rounded-full ${opt.swatchClass}`}
                    />
                    <span className="truncate">{accentLabels[opt.value]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Font Preset */}
          <div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t.settings.fontLabel}
            </p>
            <div className="mt-2 grid grid-cols-1 gap-2">
              {fontOptions.map((opt) => {
                const active = settings.fontPreset === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateSettings({ fontPreset: opt.value })}
                    className={`flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                      active
                        ? 'border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)]'
                        : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="min-w-0">
                      <p
                        className={`text-xs font-semibold ${
                          active
                            ? 'text-[var(--accent-text)]'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {opt.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {opt.desc}
                      </p>
                    </div>
                    {active && (
                      <Check className="h-4 w-4 shrink-0 text-[var(--accent-text)]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
          {/* Ad-Free Pro & Privacy Policy */}
          <div className="space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-3 dark:border-slate-800 dark:bg-slate-800/50">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {t.settings.proSectionTitle}
                </p>
                {isPro && (
                  <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-text)]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {t.settings.proActiveBadge}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  openProModal();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] px-3 py-1.5 text-xs font-medium text-[var(--accent-text)] transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {isPro ? t.pro.restoreBtn : t.settings.proManageBtn}
              </button>
            </div>

            <div className="flex items-center justify-between text-xs">
              <a
                href="/privacy.html"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-slate-500 transition-colors hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              >
                <span>{t.settings.privacyPolicy}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <button
            type="button"
            onClick={resetSettings}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t.settings.resetDefaults}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[var(--accent-solid)] px-4 py-2 text-xs font-medium text-[var(--accent-on-solid)] transition-colors hover:bg-[var(--accent-solid-hover)]"
          >
            {t.common.close}
          </button>
        </div>
      </div>
    </div>
  );
};
