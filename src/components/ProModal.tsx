import React, { useEffect } from 'react';
import { Check, RefreshCw, ShieldCheck, Sparkles, X } from 'lucide-react';
import { usePro } from '../context/ProContext';
import { useSettings } from '../context/SettingsContext';

export const ProModal: React.FC = () => {
  const { t } = useSettings();
  const {
    isPro,
    isBusy,
    proModalOpen,
    feedback,
    closeProModal,
    handlePurchasePro,
    handleRestorePurchases,
  } = usePro();

  useEffect(() => {
    if (!proModalOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isBusy) {
        closeProModal();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [proModalOpen, isBusy, closeProModal]);

  if (!proModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pro-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isBusy) {
          closeProModal();
        }
      }}
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft-bg)] text-[var(--accent-text)]">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="pro-modal-title"
                className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
              >
                {t.pro.modalTitle}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {t.pro.modalSubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeProModal}
            disabled={isBusy}
            aria-label={t.common.close}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {isPro ? (
            <div className="flex items-start gap-3 rounded-lg border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] p-4">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-text)]" />
              <div>
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {t.pro.activeStatusTitle}
                </p>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                  {t.pro.activeStatusDesc}
                </p>
              </div>
            </div>
          ) : (
            <ul className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-text)]" />
                <span>{t.pro.benefit1}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-text)]" />
                <span>{t.pro.benefit2}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-text)]" />
                <span>{t.pro.benefit3}</span>
              </li>
            </ul>
          )}

          {feedback && (
            <div
              className={`rounded-lg border px-3.5 py-2.5 text-xs leading-relaxed ${
                feedback.type === 'success'
                  ? 'border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] text-[var(--accent-text)]'
                  : feedback.type === 'error'
                  ? 'border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300'
                  : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300'
              }`}
            >
              {feedback.text}
            </div>
          )}

          <div className="space-y-2.5 pt-1">
            {!isPro && (
              <button
                type="button"
                onClick={handlePurchasePro}
                disabled={isBusy}
                className="w-full rounded-lg bg-[var(--accent-solid)] px-4 py-2.5 text-sm font-medium text-[var(--accent-on-solid)] transition-colors hover:bg-[var(--accent-solid-hover)] disabled:opacity-50"
              >
                {isBusy ? t.common.processing : t.pro.purchaseBtn}
              </button>
            )}

            <button
              type="button"
              onClick={handleRestorePurchases}
              disabled={isBusy}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isBusy ? 'animate-spin' : ''}`} />
              {t.pro.restoreBtn}
            </button>
          </div>

          <p className="text-center text-[11px] text-slate-400 dark:text-slate-500">
            {t.pro.oneTimeNote}
          </p>
        </div>
      </div>
    </div>
  );
};
