import React from 'react';
import {
  ArrowRight,
  BatteryCharging,
  Car,
  Flag,
  Plus,
  Route,
  Sparkles,
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import {
  ActiveChargeSession,
  ChargeLog,
  DashboardStats,
  Trip,
  Vehicle,
} from '../types/ev';
import {
  computeTripMetrics,
  formatCurrency,
  formatDateTime,
  formatNumber,
  getChargeAvgKwhPer100Km,
  sortChargesChronologically,
} from '../utils/calculations';
import { MonthlyConsumptionChart } from './MonthlyConsumptionChart';

interface DashboardViewProps {
  vehicles: Vehicle[];
  activeVehicle: Vehicle | undefined;
  charges: ChargeLog[];
  trips: Trip[];
  activeChargeSession: ActiveChargeSession | null;
  stats: DashboardStats;
  onNavigate: (
    tab: 'dashboard' | 'charges' | 'trips' | 'insights' | 'vehicle' | 'backup'
  ) => void;
  onFinishActiveCharge: () => void;
  onLoadDemo: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  vehicles,
  activeVehicle,
  charges,
  trips,
  activeChargeSession,
  stats,
  onNavigate,
  onFinishActiveCharge,
  onLoadDemo,
}) => {
  const { settings, t, locale, currency } = useSettings();
  const isCompact = settings.density === 'compact';
  const cardPad = isCompact ? 'p-4' : 'p-5';
  const sectionPad = isCompact ? 'p-3.5 sm:p-4' : 'p-4 sm:p-6';

  if (vehicles.length === 0 || !activeVehicle) {
    return (
      <div className={isCompact ? 'space-y-4' : 'space-y-6'}>
        <section className="rounded-xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900 sm:p-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[var(--accent-text)]">
              {t.dashboard.offlineBadge}
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 text-balance dark:text-slate-100 sm:text-3xl">
              {t.dashboard.welcomeTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
              {t.dashboard.welcomeDesc}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('vehicle')}
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-solid)] px-4 py-2.5 text-sm font-medium text-[var(--accent-on-solid)] transition-colors hover:bg-[var(--accent-solid-hover)] whitespace-nowrap shrink-0"
              >
                <Car className="h-4 w-4" />
                {t.dashboard.ctaRegisterVehicle}
              </button>
              <button
                type="button"
                onClick={onLoadDemo}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
              >
                <Sparkles className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                {t.dashboard.ctaLoadDemo}
              </button>
            </div>
          </div>

          <div className="mt-8 grid gap-6 border-t border-slate-100 pt-8 dark:border-slate-800 sm:grid-cols-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t.dashboard.step1Title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {t.dashboard.step1Desc}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t.dashboard.step2Title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {t.dashboard.step2Desc}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t.dashboard.step3Title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {t.dashboard.step3Desc}
              </p>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const vehicleCharges = sortChargesChronologically(
    charges.filter((c) => c.vehicleId === activeVehicle.id)
  ).reverse();
  const activeTrip = trips.find(
    (tItem) => tItem.vehicleId === activeVehicle.id && tItem.status === 'active'
  );
  const activeTripMetrics = activeTrip
    ? computeTripMetrics(activeTrip, activeVehicle, charges)
    : null;

  const recentCharges = vehicleCharges.slice(0, 5);
  const recentCompletedTrips = trips
    .filter((tItem) => tItem.vehicleId === activeVehicle.id && tItem.status === 'completed')
    .sort(
      (a, b) =>
        new Date(b.endTimestamp || b.startTimestamp).getTime() -
        new Date(a.endTimestamp || a.startTimestamp).getTime()
    )
    .slice(0, 3);

  return (
    <div className={isCompact ? 'space-y-4' : 'space-y-6'}>
      {/* Active Charge Session Banner */}
      {activeChargeSession && (
        <section className="flex flex-col justify-between gap-4 rounded-xl border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] p-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--accent-text)]">
              <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-[var(--accent-solid)]" />
              <span>{t.dashboard.activeChargeLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {formatDateTime(activeChargeSession.startedAt, locale)}
              </span>
            </div>
            <p className="mt-1 font-mono-tabular text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.dashboard.activeChargeInitial} {activeChargeSession.startPercent}% ·{' '}
              {formatNumber(activeChargeSession.odometerKm, 0, locale)} km
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('charges')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--accent-soft-border)] bg-white px-3.5 py-2 text-xs font-medium text-[var(--accent-text)] transition-colors hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <BatteryCharging className="h-3.5 w-3.5" />
              {t.dashboard.openChargeBtn}
            </button>
            <button
              type="button"
              onClick={onFinishActiveCharge}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-solid)] px-3.5 py-2 text-xs font-medium text-[var(--accent-on-solid)] transition-colors hover:bg-[var(--accent-solid-hover)] whitespace-nowrap shrink-0"
            >
              <Flag className="h-3.5 w-3.5" />
              {t.dashboard.finishChargeBtn}
            </button>
          </div>
        </section>
      )}

      {/* Active Trip Banner */}
      {activeTrip && activeTripMetrics && (
        <section className="flex flex-col justify-between gap-4 rounded-xl border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] p-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--accent-text)]">
              <span>{t.dashboard.activeTripLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {t.dashboard.startAt} {formatNumber(activeTrip.startOdometerKm, 0, locale)} km ({activeTrip.startBatteryPercent}%)
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {activeTripMetrics.linkedCharges.length} {t.dashboard.linkedChargesCount} ({formatNumber(activeTripMetrics.totalAddedKwh, 1, locale)} kWh)
              </span>
            </div>
            <h2 className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
              {activeTrip.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('charges')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--accent-soft-border)] bg-white px-3.5 py-2 text-xs font-medium text-[var(--accent-text)] transition-colors hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              {t.dashboard.logChargeInTrip}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('trips')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-solid)] px-3.5 py-2 text-xs font-medium text-[var(--accent-on-solid)] transition-colors hover:bg-[var(--accent-solid-hover)] whitespace-nowrap shrink-0"
            >
              <Route className="h-3.5 w-3.5" />
              {t.dashboard.finishTrip}
            </button>
          </div>
        </section>
      )}

      {/* Primary KPI Grid */}
      <section aria-label="Main stats" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className={`rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${cardPad}`}>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.dashboard.avgKmPerKwh}
          </p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {stats.avgKmPerKwh !== null ? `${formatNumber(stats.avgKmPerKwh, 2, locale)}` : '—'}
            <span className="ml-1.5 text-sm font-normal text-slate-500 dark:text-slate-400">
              km/kWh
            </span>
          </p>
          {stats.kmPerPercent !== null && stats.estimatedRangeKm !== null ? (
            <div className="mt-2 space-y-0.5 font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
              <p>
                {formatNumber(stats.kmPerPercent, 2, locale)} {t.dashboard.kmPerPercent}
              </p>
              <p>
                {t.dashboard.estRange100}{' '}
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {formatNumber(stats.estimatedRangeKm, 0, locale)} km
                </span>
              </p>
            </div>
          ) : (
            <p className="mt-2 font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
              {t.dashboard.awaitingData}
            </p>
          )}
        </div>

        <div className={`rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${cardPad}`}>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.dashboard.kwhPer100Km}
          </p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {stats.avgKwhPer100Km !== null ? `${formatNumber(stats.avgKwhPer100Km, 1, locale)}` : '—'}
            <span className="ml-1.5 text-sm font-normal text-slate-500 dark:text-slate-400">
              kWh/100km
            </span>
          </p>
          <p className="mt-2 font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
            {stats.avgCostPer100Km !== null
              ? `${t.dashboard.avgCostPer100Km} ${formatCurrency(stats.avgCostPer100Km, locale, currency)} / 100 km`
              : `${formatNumber(stats.totalDistanceKm, 0, locale)} ${t.dashboard.kmAnalyzed}`}
          </p>
        </div>

        <div className={`rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${cardPad}`}>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.dashboard.avgMonthlyConsumption}
          </p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {stats.avgMonthlyConsumedKwh > 0
              ? formatNumber(stats.avgMonthlyConsumedKwh, 1, locale)
              : '—'}
            <span className="ml-1.5 text-sm font-normal text-slate-500 dark:text-slate-400">
              kWh/mês
            </span>
          </p>
          <p className="mt-2 font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
            {t.dashboard.totalConsumed} {formatNumber(stats.totalConsumedKwh, 1, locale)} kWh
          </p>
        </div>

        <div className={`rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${cardPad}`}>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.dashboard.energyCharged}
          </p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {formatNumber(stats.totalAddedKwh, 1, locale)}
            <span className="ml-1.5 text-sm font-normal text-slate-500 dark:text-slate-400">
              kWh
            </span>
          </p>
          <p className="mt-2 font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
            {stats.totalChargesCount} · {stats.completedTripsCount} ({t.dashboard.chargesAndTrips})
          </p>
        </div>
      </section>

      {/* Monthly Consumption Chart */}
      <MonthlyConsumptionChart
        months6={stats.last6Months}
        months12={stats.last12Months}
      />

      {/* Recent Charges + Charge Breakdown / Trips */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section
          className={`min-w-0 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:col-span-2 ${sectionPad}`}
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {t.dashboard.recentCharges}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {activeVehicle.brand} {activeVehicle.model} · {t.dashboard.batteryOf}{' '}
                <span className="font-mono-tabular">
                  {formatNumber(activeVehicle.batteryCapacityKwh, 1, locale)} kWh
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('charges')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-text)] hover:underline whitespace-nowrap shrink-0"
            >
              {t.dashboard.seeAll}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {recentCharges.length === 0 ? (
            <div className="mt-6 flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/50 py-10 text-center dark:border-slate-800 dark:bg-slate-800/40">
              <BatteryCharging className="h-6 w-6 text-slate-400 dark:text-slate-500" />
              <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                {t.dashboard.noChargesForVehicle}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('charges')}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-solid)] px-3.5 py-2 text-xs font-medium text-[var(--accent-on-solid)] hover:bg-[var(--accent-solid-hover)]"
              >
                <Plus className="h-3.5 w-3.5" />
                {t.dashboard.logFirstCharge}
              </button>
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="py-2.5 pr-4 whitespace-nowrap">{t.dashboard.colDate}</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">{t.dashboard.colBattery}</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">{t.dashboard.colAdded}</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">{t.dashboard.colConsumed}</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">{t.dashboard.colDistance}</th>
                    <th className="py-2.5 pl-3 text-right whitespace-nowrap">{t.dashboard.colAvg100Km}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {recentCharges.map((c) => {
                    const avg100Km = getChargeAvgKwhPer100Km(c);
                    return (
                      <tr key={c.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50">
                        <td className="py-3 pr-4">
                          <div className="font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap">
                            {formatDateTime(c.timestamp, locale)}
                          </div>
                          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            <span className="font-mono-tabular">
                              {formatNumber(c.odometerKm, 0, locale)} km
                            </span>
                            {c.chargeType && (
                              <>
                                <span className="mx-1.5" aria-hidden="true">·</span>
                                <span>{t.chargeTypes[c.chargeType]}</span>
                              </>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right font-mono-tabular whitespace-nowrap text-slate-700 dark:text-slate-300">
                          {c.startPercent}% → {c.endPercent}%
                        </td>
                        <td className="py-3 px-3 text-right font-mono-tabular font-medium whitespace-nowrap text-[var(--accent-text)]">
                          +{formatNumber(c.kwhAdded, 1, locale)} kWh
                        </td>
                        <td className="py-3 px-3 text-right font-mono-tabular whitespace-nowrap text-slate-700 dark:text-slate-300">
                          {c.kwhConsumedSinceLast !== null
                            ? `${formatNumber(c.kwhConsumedSinceLast, 1, locale)} kWh`
                            : t.common.base}
                        </td>
                        <td className="py-3 px-3 text-right font-mono-tabular whitespace-nowrap text-slate-700 dark:text-slate-300">
                          {c.distanceSinceLastKm !== null
                            ? `${formatNumber(c.distanceSinceLastKm, 0, locale)} km`
                            : '—'}
                        </td>
                        <td className="py-3 pl-3 text-right font-mono-tabular font-medium whitespace-nowrap text-slate-900 dark:text-slate-100">
                          {avg100Km !== null
                            ? `${formatNumber(avg100Km, 1, locale)} kWh/100km`
                            : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section
          className={`min-w-0 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${sectionPad}`}
        >
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {t.dashboard.sourcesAndTrips}
          </h2>

          <div className="mt-4 space-y-4">
            {stats.chargeTypeBreakdown.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.dashboard.sourcesEmpty}
              </p>
            ) : (
              <div className="space-y-3">
                {stats.chargeTypeBreakdown.map((item) => {
                  const pct =
                    stats.totalAddedKwh > 0
                      ? Math.round((item.kwhAdded / stats.totalAddedKwh) * 100)
                      : 0;
                  return (
                    <div key={item.type}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {t.chargeTypes[item.type]}
                        </span>
                        <span className="font-mono-tabular text-slate-600 dark:text-slate-400">
                          {formatNumber(item.kwhAdded, 1, locale)} kWh ({pct}%)
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-[var(--accent-bar)]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t.dashboard.recentCompletedTrips}
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigate('trips')}
                  className="text-xs font-medium text-[var(--accent-text)] hover:underline"
                >
                  {t.dashboard.openTrips}
                </button>
              </div>

              {recentCompletedTrips.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  {t.dashboard.noCompletedTrips}
                </p>
              ) : (
                <div className="mt-3 space-y-3">
                  {recentCompletedTrips.map((trip) => {
                    const m = computeTripMetrics(trip, activeVehicle, charges);
                    return (
                      <div
                        key={trip.id}
                        className="border-b border-slate-100 pb-2.5 last:border-b-0 last:pb-0 dark:border-slate-800"
                      >
                        <div className="text-xs font-medium text-slate-800 dark:text-slate-200">
                          {trip.title}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                          <span>{formatNumber(m.distanceKm, 0, locale)} km</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatNumber(m.totalConsumedKwh, 1, locale)} kWh</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-[var(--accent-text)]">
                            {formatNumber(m.kwhPer100Km, 1, locale)} kWh/100km
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
