import React, { useState } from 'react';
import { MonthlyStat } from '../types/ev';
import { formatNumber } from '../utils/calculations';

interface MonthlyConsumptionChartProps {
  months: MonthlyStat[];
}

type ChartMetric = 'consumed' | 'comparison' | 'distance';

export const MonthlyConsumptionChart: React.FC<MonthlyConsumptionChartProps> = ({
  months,
}) => {
  const [metric, setMetric] = useState<ChartMetric>('consumed');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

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
  const stepBase = maxValue <= 50 ? 10 : maxValue <= 200 ? 50 : maxValue <= 1000 ? 200 : 500;
  const yCeiling = Math.ceil((maxValue * 1.15) / stepBase) * stepBase;
  const gridTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) =>
    Math.round(yCeiling * ratio)
  );

  const activeMonth = hoveredIdx !== null ? months[hoveredIdx] : null;

  return (
    <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-slate-900">
            Consumo mensal (últimos 6 meses)
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            {activeMonth ? (
              <span className="font-mono-tabular text-slate-700">
                {activeMonth.fullLabel}: {formatNumber(activeMonth.consumedKwh, 1)} kWh consumidos
                {' · '}
                {formatNumber(activeMonth.addedKwh, 1)} kWh recarregados
                {' · '}
                {formatNumber(activeMonth.distanceKm, 0)} km
              </span>
            ) : (
              'Passe o mouse ou toque em um mês para ver o detalhamento'
            )}
          </p>
        </div>

        <div className="inline-flex max-w-full flex-wrap items-center gap-1 self-start rounded-lg bg-slate-100 p-1 sm:flex-nowrap">
          <button
            type="button"
            onClick={() => setMetric('consumed')}
            className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 sm:px-3 ${
              metric === 'consumed'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Consumo (kWh)
          </button>
          <button
            type="button"
            onClick={() => setMetric('comparison')}
            className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 sm:px-3 ${
              metric === 'comparison'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Consumo vs. Recarga
          </button>
          <button
            type="button"
            onClick={() => setMetric('distance')}
            className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 sm:px-3 ${
              metric === 'distance'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Distância (km)
          </button>
        </div>
      </div>

      {!hasAnyData ? (
        <div className="mt-8 flex h-56 flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/50 px-4 text-center">
          <p className="text-sm font-medium text-slate-700">
            Ainda não há histórico nos últimos 6 meses
          </p>
          <p className="mt-1 max-w-md text-xs text-slate-500">
            A partir da segunda recarga registrada ou ao encerrar sua primeira viagem, o gráfico exibirá a evolução mensal automaticamente.
          </p>
        </div>
      ) : (
        <div className="mt-6">
          <div className="relative h-64 w-full">
            {/* Horizontal grid lines */}
            <div className="pointer-events-none absolute inset-0 flex flex-col justify-between pb-7">
              {[...gridTicks].reverse().map((tick, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="w-11 text-right font-mono-tabular text-[11px] text-slate-400">
                    {tick}
                  </span>
                  <div className="h-px flex-1 bg-slate-100" />
                </div>
              ))}
            </div>

            {/* Bars area */}
            <div className="relative flex h-full items-end gap-2 pl-14 pb-7 sm:gap-4">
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
                    className="group relative flex h-full flex-1 flex-col items-center justify-end focus:outline-none"
                    aria-label={`${m.fullLabel}: ${formatNumber(m.consumedKwh, 1)} kWh consumidos`}
                  >
                    {/* Value above bar */}
                    <span
                      className={`mb-1.5 font-mono-tabular text-[11px] transition-opacity ${
                        isHovered || primaryVal > 0
                          ? 'text-slate-700 opacity-100'
                          : 'text-slate-400 opacity-0'
                      }`}
                    >
                      {primaryVal > 0
                        ? formatNumber(primaryVal, metric === 'distance' ? 0 : 1)
                        : '0'}
                    </span>

                    {/* Bar group */}
                    <div className="flex h-[calc(100%-24px)] w-full max-w-[68px] items-end justify-center gap-1.5">
                      <div
                        style={{ height: `${Math.max(primaryVal > 0 ? 4 : 1, primaryPct)}%` }}
                        className={`w-full rounded-t-md transition-all duration-200 ${
                          metric === 'distance'
                            ? isHovered
                              ? 'bg-slate-800'
                              : 'bg-slate-700'
                            : isHovered
                            ? 'bg-emerald-600'
                            : 'bg-emerald-500'
                        } ${primaryVal === 0 ? 'bg-slate-200' : ''}`}
                      />
                      {metric === 'comparison' && (
                        <div
                          style={{
                            height: `${Math.max(m.addedKwh > 0 ? 4 : 1, secondaryPct)}%`,
                          }}
                          className={`w-full rounded-t-md transition-all duration-200 ${
                            isHovered ? 'bg-slate-600' : 'bg-slate-400'
                          } ${m.addedKwh === 0 ? 'bg-slate-200' : ''}`}
                        />
                      )}
                    </div>

                    {/* X-axis label */}
                    <span
                      className={`absolute -bottom-6 text-xs font-medium transition-colors ${
                        isHovered ? 'text-slate-900' : 'text-slate-500'
                      }`}
                    >
                      {m.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className={`inline-block h-2.5 w-2.5 rounded-xs ${
                    metric === 'distance' ? 'bg-slate-700' : 'bg-emerald-500'
                  }`}
                />
                {metric === 'distance' ? 'Distância rodada (km)' : 'Energia consumida (kWh)'}
              </span>
              {metric === 'comparison' && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 rounded-xs bg-slate-400" />
                  Energia recarregada (kWh)
                </span>
              )}
            </div>
            <span className="font-mono-tabular">
              Unidade: {metric === 'distance' ? 'km' : 'kWh'}
            </span>
          </div>
        </div>
      )}
    </section>
  );
};
