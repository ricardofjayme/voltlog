import React, { useEffect } from 'react';
import {
  ArrowRight,
  Compass,
  Info,
  Plus,
  Route,
  Sparkles,
} from 'lucide-react';
import { usePro } from '../context/ProContext';
import { useSettings } from '../context/SettingsContext';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import {
  hideInsightsNativeBanner,
  showInsightsNativeBanner,
} from '../services/monetization';
import { InsightsSummary, Vehicle } from '../types/ev';
import { formatNumber } from '../utils/calculations';

interface InsightsViewProps {
  activeVehicle: Vehicle | undefined;
  insights: InsightsSummary;
  suppressAd?: boolean;
  onNavigate: (
    tab: 'dashboard' | 'charges' | 'trips' | 'insights' | 'vehicle' | 'backup'
  ) => void;
}

export const InsightsView: React.FC<InsightsViewProps> = ({
  activeVehicle,
  insights,
  suppressAd = false,
  onNavigate,
}) => {
  const { settings, t, locale } = useSettings();
  const { isPro, isNativeAndroid, proModalOpen, openProModal } = usePro();
  const isOnline = useOnlineStatus();
  const isCompact = settings.density === 'compact';
  const sectionPad = isCompact ? 'p-3.5 sm:p-4' : 'p-4 sm:p-6';

  useEffect(() => {
    if (isPro || suppressAd || proModalOpen) {
      hideInsightsNativeBanner();
      return;
    }

    if (isOnline && activeVehicle) {
      showInsightsNativeBanner(isPro);
    }

    return () => {
      hideInsightsNativeBanner();
    };
  }, [isPro, isOnline, activeVehicle, suppressAd, proModalOpen]);

  if (!activeVehicle) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
        <Compass className="mx-auto h-8 w-8 text-slate-400 dark:text-slate-500" />
        <h2 className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
          {t.insights.needVehicleTitle}
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {t.insights.needVehicleDesc}
        </p>
        <button
          type="button"
          onClick={() => onNavigate('vehicle')}
          className="mt-5 rounded-lg bg-[var(--accent-solid)] px-4 py-2 text-sm font-medium text-[var(--accent-on-solid)] hover:bg-[var(--accent-solid-hover)]"
        >
          {t.insights.goToVehicle}
        </button>
      </section>
    );
  }

  return (
    <div className={isCompact ? 'space-y-4' : 'space-y-6'}>
      <section
        className={`min-w-0 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${sectionPad}`}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.insights.title}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              <span>
                {activeVehicle.brand} {activeVehicle.model}
              </span>
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              <span>{insights.confidenceLabel}</span>
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              <span className="font-mono-tabular">
                {insights.basisChargesCount} / {insights.basisTripsCount} (
                {t.insights.analyzedBasis})
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('trips')}
            className="inline-flex items-center gap-1.5 self-start rounded-lg bg-[var(--accent-solid)] px-3.5 py-2 text-xs font-medium text-[var(--accent-on-solid)] transition-colors hover:bg-[var(--accent-solid-hover)] whitespace-nowrap shrink-0 sm:self-auto"
          >
            <Route className="h-3.5 w-3.5" />
            {t.insights.planTrip}
          </button>
        </div>

        {insights.generalRangeKm === null ? (
          <div className="mt-6 rounded-lg border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center dark:border-slate-800 dark:bg-slate-800/40">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              {t.insights.emptyTitle}
            </p>
            <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {t.insights.emptyDesc}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('charges')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-solid)] px-3.5 py-2 text-xs font-medium text-[var(--accent-on-solid)] hover:bg-[var(--accent-solid-hover)]"
              >
                <Plus className="h-3.5 w-3.5" />
                {t.insights.logCharge}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('trips')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                {t.insights.startTrip}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {/* General Autonomy & Context Summary */}
            <div className="grid grid-cols-1 gap-5 border-b border-slate-100 pb-6 dark:border-slate-800 sm:grid-cols-3">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {t.insights.generalRangeTitle}
                </p>
                <p className="mt-1.5 font-mono-tabular text-2xl font-semibold text-slate-900 dark:text-slate-100">
                  {formatNumber(insights.generalRangeKm, 0, locale)} km
                  <span className="ml-1.5 text-xs font-normal text-slate-500 dark:text-slate-400">
                    (100% → 0%)
                  </span>
                </p>
                <p className="mt-1.5 font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                  {t.insights.safeMargin}{' '}
                  {formatNumber(insights.safeGeneralRangeKm, 0, locale)} km
                  {insights.estimatedRemainingKm !== null &&
                    insights.latestBatteryPercent !== null && (
                      <>
                        {' · '}
                        {t.insights.lastLevel} ({insights.latestBatteryPercent}
                        %): ~
                        {formatNumber(insights.estimatedRemainingKm, 0, locale)}{' '}
                        km
                      </>
                    )}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {t.insights.dailyVsTrips}
                </p>
                <div className="mt-2 space-y-1.5 font-mono-tabular text-xs text-slate-700 dark:text-slate-300">
                  <p>
                    {t.insights.dailyUsage}{' '}
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {insights.dailyAvgKwhPer100Km !== null
                        ? `${formatNumber(insights.dailyAvgKwhPer100Km, 1, locale)} kWh/100km`
                        : t.common.noData}
                    </span>
                  </p>
                  <p>
                    {t.insights.inTrips}{' '}
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {insights.tripAvgKwhPer100Km !== null
                        ? `${formatNumber(insights.tripAvgKwhPer100Km, 1, locale)} kWh/100km`
                        : t.common.noData}
                    </span>
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {t.insights.tripHighlights}
                </p>
                {insights.bestTrip ? (
                  <div className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                    <p className="truncate">
                      {t.insights.mostEfficient}{' '}
                      <span className="font-medium text-[var(--accent-text)]">
                        {insights.bestTrip.title}
                      </span>{' '}
                      <span className="font-mono-tabular">
                        ({formatNumber(insights.bestTrip.kwhPer100Km, 1, locale)}{' '}
                        kWh/100km)
                      </span>
                    </p>
                    {insights.highestTrip && (
                      <p className="truncate">
                        {t.insights.highestConsumption}{' '}
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          {insights.highestTrip.title}
                        </span>{' '}
                        <span className="font-mono-tabular">
                          (
                          {formatNumber(
                            insights.highestTrip.kwhPer100Km,
                            1,
                            locale
                          )}{' '}
                          kWh/100km)
                        </span>
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    {t.insights.needMoreTrips}
                  </p>
                )}
              </div>
            </div>

            {/* Trip Distance Buckets */}
            <div>
              <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t.insights.bucketsTitle}
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {insights.tripBuckets.map((bucket) => (
                  <div
                    key={bucket.key}
                    className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/50"
                  >
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {bucket.label}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {bucket.description}
                      {bucket.tripsCount > 0 && (
                        <>
                          {' · '}
                          <span className="font-mono-tabular">
                            {bucket.tripsCount} {t.insights.tripsCountLabel}
                          </span>
                        </>
                      )}
                    </p>

                    {bucket.estimatedRangeKm !== null ? (
                      <div className="mt-3 space-y-1">
                        <p className="font-mono-tabular text-lg font-semibold text-slate-900 dark:text-slate-100">
                          ~{formatNumber(bucket.estimatedRangeKm, 0, locale)} km
                        </p>
                        <p className="font-mono-tabular text-[11px] text-slate-600 dark:text-slate-400">
                          {t.insights.safe85} ~
                          {formatNumber(bucket.safeRangeKm, 0, locale)} km
                        </p>
                        <p className="font-mono-tabular text-[11px] text-[var(--accent-text)]">
                          {formatNumber(bucket.avgKwhPer100Km, 1, locale)}{' '}
                          kWh/100km ·{' '}
                          {formatNumber(bucket.avgKmPerKwh, 2, locale)} km/kWh
                        </p>
                      </div>
                    ) : (
                      <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
                        {t.insights.noTripsInBucket}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Accuracy & Disclaimer Notice */}
            <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" />
              <p>
                <strong className="text-slate-800 dark:text-slate-200">
                  {t.insights.disclaimerStrong}
                </strong>{' '}
                {t.insights.disclaimerBody}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Single non-intrusive Insights Ad Slot + One-time Remove Ads CTA (hidden for Pro or offline) */}
      {!isPro && isOnline && (
        <section
          aria-label={t.pro.insightsAdLabel}
          className={`flex flex-col justify-between gap-3 rounded-xl border border-dashed border-slate-300 bg-white/80 dark:border-slate-700 dark:bg-slate-900/70 sm:flex-row sm:items-center ${
            isCompact ? 'p-3.5' : 'p-4'
          }`}
        >
          <div className="min-w-0">
            {!isNativeAndroid ? (
              <>
                <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  {t.pro.insightsAdLabel}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {t.pro.insightsAdDesc}
                </p>
              </>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.pro.insightsAdDesc}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={openProModal}
            className="inline-flex items-center gap-1.5 self-start rounded-lg border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] px-3 py-1.5 text-xs font-medium text-[var(--accent-text)] transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 sm:self-auto"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {t.pro.removeAdsBtn}
          </button>
        </section>
      )}
    </div>
  );
};
