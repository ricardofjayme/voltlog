import React, { useState } from 'react';
import { useSettings } from '../context/SettingsContext';
import { MonthlyStat } from '../types/ev';
import { formatNumber } from '../utils/calculations';

interface MonthlyConsumptionChartProps {
  months6: MonthlyStat[];
  months12: MonthlyStat[];
}

type ChartMetric = 'consumed' | 'comparison' | 'distance';
type ChartPeriod = 6 | 12;

export const MonthlyConsumptionChart: React.FC<MonthlyConsumptionChartProps> = ({
  months6,
  months12,
}) => {
  const { settings, t, locale } = useSettings();
  const [metric, setMetric] = useState<ChartMetric>('consumed');
  const [periodMonths, setPeriodMonths] = useState<ChartPeriod>(6);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const isCompact = settings.density === 'compact';

  const months = periodMonths === 12 ? months12 : months6;
  const hasAnyData = months.some(
    (m) => m.consumedKwh > 0 || m.addedKwh > 0 || m.distanceKm > 0
  );

  const maxValue = Math.max(
    1,
    ...months.map((m) => {
      if (metric === 'distance') return m.distanceKm;
      if (metric === 'comparison') return Math.max(m.consumedKwh, m.addedKwh);
      return m.consumedKwh;
    })
  );

  // Nice rounded ceiling for y-axis gridlines
  const stepBase =
    maxValue <= 50 ? 10 : maxValue <= 200 ? 50 : maxValue <= 1000 ? 200 : 500;
  const yCeiling = Math.ceil((maxValue * 1.15) / stepBase) * stepBase;
  const gridTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) =>
    Math.round(yCeiling * ratio)
  );

  const activeMonth = hoveredIdx !== null ? months[hoveredIdx] : null;

  return (
    <section
      className={`min-w-0 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${
        isCompact ? 'p-3.5 sm:p-4' : 'p-4 sm:p-6'
      }`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {t.chart.title}
          </h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            {activeMonth ? (
              <span className="font-mono-tabular text-slate-700 dark:text-slate-200">
                {activeMonth.fullLabel}: {formatNumber(activeMonth.consumedKwh, 1, locale)}{' '}
                {t.chart.consumedUnit}
                {' · '}
                {formatNumber(activeMonth.addedKwh, 1, locale)} {t.chart.chargedUnit}
                {' · '}
                {formatNumber(activeMonth.distanceKm, 0, locale)} km
              </span>
            ) : (
              t.chart.hoverHint
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:justify-end">
          <div
            role="group"
            aria-label={t.chart.title}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800"
          >
            <button
              type="button"
              onClick={() => {
                setPeriodMonths(6);
                setHoveredIdx(null);
              }}
              aria-pressed={periodMonths === 6}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 sm:px-3 ${
                periodMonths === 6
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {t.chart.period6Months}
            </button>
            <button
              type="button"
              onClick={() => {
                setPeriodMonths(12);
                setHoveredIdx(null);
              }}
              aria-pressed={periodMonths === 12}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 sm:px-3 ${
                periodMonths === 12
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {t.chart.period12Months}
            </button>
          </div>

          <div className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800 sm:flex-nowrap">
            <button
              type="button"
              onClick={() => setMetric('consumed')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 sm:px-3 ${
                metric === 'consumed'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {t.chart.tabConsumed}
            </button>
            <button
              type="button"
              onClick={() => setMetric('comparison')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 sm:px-3 ${
                metric === 'comparison'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {t.chart.tabComparison}
            </button>
            <button
              type="button"
              onClick={() => setMetric('distance')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 sm:px-3 ${
                metric === 'distance'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {t.chart.tabDistance}
            </button>
          </div>
        </div>
      </div>

      {!hasAnyData ? (
        <div className="mt-8 flex h-56 flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/50 px-4 text-center dark:border-slate-800 dark:bg-slate-800/40">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {t.chart.emptyTitle}
          </p>
          <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
            {t.chart.emptyDesc}
          </p>
        </div>
      ) : (
        <div className="mt-6">
          <div className="relative h-64 w-full">
            {/* Horizontal grid lines */}
            <div className="pointer-events-none absolute inset-0 flex flex-col justify-between pb-7">
              {[...gridTicks].reverse().map((tick, i) => (
                <div key={i} className="flex items-center gap-2 sm:gap-3">
                  <span className="w-9 text-right font-mono-tabular text-[11px] text-slate-400 dark:text-slate-500 sm:w-11">
                    {tick}
                  </span>
                  <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800" />
                </div>
              ))}
            </div>

            {/* Bars area */}
            <div
              className={`relative flex h-full items-end pl-11 pb-7 sm:pl-14 ${
                periodMonths === 12 ? 'gap-1 sm:gap-2.5' : 'gap-2 sm:gap-4'
              }`}
            >
              {months.map((m, idx) => {
                const primaryVal =
                  metric === 'distance' ? m.distanceKm : m.consumedKwh;
                const primaryPct = Math.min(100, (primaryVal / yCeiling) * 100);
                const secondaryPct = Math.min(100, (m.addedKwh / yCeiling) * 100);
                const isHovered = hoveredIdx === idx;

                return (
                  <button
                    key={m.monthKey}
                    type="button"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    onFocus={() => setHoveredIdx(idx)}
                    onBlur={() => setHoveredIdx(null)}
                    onClick={() =>
                      setHoveredIdx(hoveredIdx === idx ? null : idx)
                    }
                    className="group relative flex h-full min-w-0 flex-1 flex-col items-center justify-end focus:outline-none"
                    aria-label={`${m.fullLabel}: ${formatNumber(m.consumedKwh, 1, locale)} ${t.chart.consumedUnit}`}
                  >
                    {/* Value above bar */}
                    <span
                      className={`mb-1.5 font-mono-tabular transition-opacity ${
                        periodMonths === 12
                          ? 'text-[9px] leading-none sm:text-[11px]'
                          : 'text-[11px]'
                      } ${
                        isHovered || primaryVal > 0
                          ? 'text-slate-700 opacity-100 dark:text-slate-200'
                          : 'text-slate-400 opacity-0 dark:text-slate-500'
                      }`}
                    >
                      {primaryVal > 0
                        ? formatNumber(
                            primaryVal,
                            metric === 'distance' || periodMonths === 12 ? 0 : 1,
                            locale
                          )
                        : '0'}
                    </span>

                    {/* Bar group */}
                    <div
                      className={`flex h-[calc(100%-24px)] w-full max-w-[68px] items-end justify-center ${
                        periodMonths === 12 ? 'gap-0.5 sm:gap-1' : 'gap-1.5'
                      }`}
                    >
                      <div
                        style={{
                          height: `${Math.max(primaryVal > 0 ? 4 : 1, primaryPct)}%`,
                        }}
                        className={`w-full rounded-t-md transition-all duration-200 ${
                          primaryVal === 0
                            ? 'bg-slate-200 dark:bg-slate-800'
                            : metric === 'distance'
                            ? isHovered
                              ? 'bg-slate-800 dark:bg-slate-200'
                              : 'bg-slate-700 dark:bg-slate-400'
                            : isHovered
                            ? 'bg-[var(--accent-bar-hover)]'
                            : 'bg-[var(--accent-bar)]'
                        }`}
                      />
                      {metric === 'comparison' && (
                        <div
                          style={{
                            height: `${Math.max(m.addedKwh > 0 ? 4 : 1, secondaryPct)}%`,
                          }}
                          className={`w-full rounded-t-md transition-all duration-200 ${
                            m.addedKwh === 0
                              ? 'bg-slate-200 dark:bg-slate-800'
                              : isHovered
                              ? 'bg-slate-600 dark:bg-slate-300'
                              : 'bg-slate-400 dark:bg-slate-500'
                          }`}
                        />
                      )}
                    </div>

                    {/* X-axis label */}
                    <span
                      className={`absolute -bottom-6 font-medium transition-colors ${
                        periodMonths === 12
                          ? 'text-[10px] sm:text-xs'
                          : 'text-xs'
                      } ${
                        isHovered
                          ? 'text-slate-900 dark:text-slate-100'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {m.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className={`inline-block h-2.5 w-2.5 rounded-xs ${
                    metric === 'distance'
                      ? 'bg-slate-700 dark:bg-slate-400'
                      : 'bg-[var(--accent-bar)]'
                  }`}
                />
                {metric === 'distance'
                  ? t.chart.legendDistance
                  : t.chart.legendConsumed}
              </span>
              {metric === 'comparison' && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 rounded-xs bg-slate-400 dark:bg-slate-500" />
                  {t.chart.legendCharged}
                </span>
              )}
            </div>
            <span className="font-mono-tabular">
              {t.chart.unitLabel} {metric === 'distance' ? 'km' : 'kWh'}
            </span>
          </div>
        </div>
      )}
    </section>
  );
};
