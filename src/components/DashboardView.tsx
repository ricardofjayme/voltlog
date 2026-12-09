import React from 'react';
import {
  ArrowRight,
  BatteryCharging,
  Car,
  Plus,
  Route,
  Sparkles,
} from 'lucide-react';
import { ChargeLog, DashboardStats, Trip, Vehicle } from '../types/ev';
import {
  CHARGE_TYPE_LABELS,
  computeTripMetrics,
  formatCurrency,
  formatDateTime,
  formatNumber,
  sortChargesChronologically,
} from '../utils/calculations';
import { MonthlyConsumptionChart } from './MonthlyConsumptionChart';

interface DashboardViewProps {
  vehicles: Vehicle[];
  activeVehicle: Vehicle | undefined;
  charges: ChargeLog[];
  trips: Trip[];
  stats: DashboardStats;
  onNavigate: (tab: 'dashboard' | 'charges' | 'trips' | 'vehicle' | 'backup') => void;
  onLoadDemo: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  vehicles,
  activeVehicle,
  charges,
  trips,
  stats,
  onNavigate,
  onLoadDemo,
}) => {
  if (vehicles.length === 0 || !activeVehicle) {
    return (
      <div className="space-y-6">
        <section className="rounded-xl border border-slate-200 bg-white p-8 sm:p-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-emerald-700">
              Armazenamento 100% offline no navegador
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 text-balance sm:text-3xl">
              Acompanhe o consumo real e as recargas do seu carro elétrico
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Cadastre a capacidade da bateria do seu veículo, registre suas recargas por porcentagem e odômetro, e acompanhe viagens completas com cálculo exato de energia consumida por quilômetro.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('vehicle')}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700 whitespace-nowrap shrink-0"
              >
                <Car className="h-4 w-4" />
                Cadastrar meu veículo
              </button>
              <button
                type="button"
                onClick={onLoadDemo}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <Sparkles className="h-4 w-4 text-slate-500" />
                Carregar exemplo para explorar
              </button>
            </div>
          </div>

          <div className="mt-8 grid gap-6 border-t border-slate-100 pt-8 sm:grid-cols-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                1. Cadastro flexível
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Escolha marca e modelo da lista com bateria pré-preenchida ou edite qualquer campo manualmente.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                2. Recargas inteligentes
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Informe % inicial, % final e KM atual. O app calcula kWh adicionados, kWh consumidos e distância percorrida.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                3. Viagens e backup
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Vincule recargas feitas no trajeto a uma viagem ativa e faça backup em JSON, CSV ou Google Drive.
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
    (t) => t.vehicleId === activeVehicle.id && t.status === 'active'
  );
  const activeTripMetrics = activeTrip
    ? computeTripMetrics(activeTrip, activeVehicle, charges)
    : null;

  const recentCharges = vehicleCharges.slice(0, 5);
  const recentCompletedTrips = trips
    .filter((t) => t.vehicleId === activeVehicle.id && t.status === 'completed')
    .sort(
      (a, b) =>
        new Date(b.endTimestamp || b.startTimestamp).getTime() -
        new Date(a.endTimestamp || a.startTimestamp).getTime()
    )
    .slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Active Trip Banner */}
      {activeTrip && activeTripMetrics && (
        <section className="flex flex-col justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-emerald-800">
              <span>Viagem em andamento</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                Início em {formatNumber(activeTrip.startOdometerKm, 0)} km ({activeTrip.startBatteryPercent}%)
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {activeTripMetrics.linkedCharges.length} recarga(s) vinculada(s) ({formatNumber(activeTripMetrics.totalAddedKwh, 1)} kWh)
              </span>
            </div>
            <h2 className="mt-1 text-base font-semibold text-slate-900">
              {activeTrip.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('charges')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3.5 py-2 text-xs font-medium text-emerald-800 transition-colors hover:bg-emerald-50 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              Registrar recarga na viagem
            </button>
            <button
              type="button"
              onClick={() => onNavigate('trips')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-emerald-700 whitespace-nowrap shrink-0"
            >
              <Route className="h-3.5 w-3.5" />
              Encerrar viagem
            </button>
          </div>
        </section>
      )}

      {/* Primary KPI Grid */}
      <section aria-label="Estatísticas principais" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Média de kW por KM</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold tracking-tight text-slate-900">
            {stats.avgKwhPerKm !== null ? `${formatNumber(stats.avgKwhPerKm, 3)}` : '—'}
            <span className="ml-1.5 text-sm font-normal text-slate-500">kWh/km</span>
          </p>
          <p className="mt-2 text-xs text-slate-500 font-mono-tabular">
            {stats.avgKmPerKwh !== null
              ? `Equivale a ${formatNumber(stats.avgKmPerKwh, 2)} km/kWh`
              : 'Aguardando 2ª recarga ou viagem'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">kW a cada 100 KM</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold tracking-tight text-slate-900">
            {stats.avgKwhPer100Km !== null ? `${formatNumber(stats.avgKwhPer100Km, 1)}` : '—'}
            <span className="ml-1.5 text-sm font-normal text-slate-500">kWh/100km</span>
          </p>
          <p className="mt-2 text-xs text-slate-500 font-mono-tabular">
            {stats.avgCostPer100Km !== null
              ? `Custo médio: ${formatCurrency(stats.avgCostPer100Km)} / 100 km`
              : `${formatNumber(stats.totalDistanceKm, 0)} km analisados`}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Média de consumo mensal</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold tracking-tight text-slate-900">
            {stats.avgMonthlyConsumedKwh > 0
              ? formatNumber(stats.avgMonthlyConsumedKwh, 1)
              : '—'}
            <span className="ml-1.5 text-sm font-normal text-slate-500">kWh/mês</span>
          </p>
          <p className="mt-2 text-xs text-slate-500 font-mono-tabular">
            Total consumido: {formatNumber(stats.totalConsumedKwh, 1)} kWh
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Energia recarregada</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold tracking-tight text-slate-900">
            {formatNumber(stats.totalAddedKwh, 1)}
            <span className="ml-1.5 text-sm font-normal text-slate-500">kWh</span>
          </p>
          <p className="mt-2 text-xs text-slate-500 font-mono-tabular">
            {stats.totalChargesCount} recarga(s) · {stats.completedTripsCount} viagem(ns)
          </p>
        </div>
      </section>

      {/* 6-Month Consumption Chart */}
      <MonthlyConsumptionChart months={stats.last6Months} />

      {/* Recent Charges + Charge Breakdown / Trips */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-6 lg:col-span-2">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Recargas recentes
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {activeVehicle.brand} {activeVehicle.model} · Bateria de{' '}
                <span className="font-mono-tabular">
                  {formatNumber(activeVehicle.batteryCapacityKwh, 1)} kWh
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('charges')}
              className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-800 whitespace-nowrap shrink-0"
            >
              Ver todas
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {recentCharges.length === 0 ? (
            <div className="mt-6 flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/50 py-10 text-center">
              <BatteryCharging className="h-6 w-6 text-slate-400" />
              <p className="mt-2 text-sm font-medium text-slate-700">
                Nenhuma recarga registrada para este veículo
              </p>
              <button
                type="button"
                onClick={() => onNavigate('charges')}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-700"
              >
                <Plus className="h-3.5 w-3.5" />
                Registrar primeira recarga
              </button>
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                    <th className="py-2.5 pr-4">Data</th>
                    <th className="py-2.5 px-3 text-right">Bateria</th>
                    <th className="py-2.5 px-3 text-right">Adicionado</th>
                    <th className="py-2.5 px-3 text-right">Consumido</th>
                    <th className="py-2.5 pl-3 text-right">Distância</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentCharges.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/70">
                      <td className="py-3 pr-4">
                        <div className="font-medium text-slate-800">
                          {formatDateTime(c.timestamp)}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          <span className="font-mono-tabular">
                            {formatNumber(c.odometerKm, 0)} km
                          </span>
                          {c.chargeType && (
                            <>
                              <span className="mx-1.5" aria-hidden="true">·</span>
                              <span>{CHARGE_TYPE_LABELS[c.chargeType]}</span>
                            </>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono-tabular text-slate-700">
                        {c.startPercent}% → {c.endPercent}%
                      </td>
                      <td className="py-3 px-3 text-right font-mono-tabular font-medium text-emerald-700">
                        +{formatNumber(c.kwhAdded, 1)} kWh
                      </td>
                      <td className="py-3 px-3 text-right font-mono-tabular text-slate-700">
                        {c.kwhConsumedSinceLast !== null
                          ? `${formatNumber(c.kwhConsumedSinceLast, 1)} kWh`
                          : 'Base'}
                      </td>
                      <td className="py-3 pl-3 text-right font-mono-tabular text-slate-700">
                        {c.distanceSinceLastKm !== null
                          ? `${formatNumber(c.distanceSinceLastKm, 0)} km`
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
          <h2 className="text-base font-semibold text-slate-900">
            Fontes de recarga & viagens
          </h2>

          <div className="mt-4 space-y-4">
            {stats.chargeTypeBreakdown.length === 0 ? (
              <p className="text-xs text-slate-500">
                Quando você registrar recargas, verá aqui a proporção entre carregador residencial, wallbox e eletroposto rápido.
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
                        <span className="font-medium text-slate-700">
                          {item.label}
                        </span>
                        <span className="font-mono-tabular text-slate-600">
                          {formatNumber(item.kwhAdded, 1)} kWh ({pct}%)
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-700">
                  Últimas viagens encerradas
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigate('trips')}
                  className="text-xs font-medium text-emerald-700 hover:text-emerald-800"
                >
                  Abrir viagens
                </button>
              </div>

              {recentCompletedTrips.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500">
                  Nenhuma viagem concluída ainda.
                </p>
              ) : (
                <div className="mt-3 space-y-3">
                  {recentCompletedTrips.map((trip) => {
                    const m = computeTripMetrics(trip, activeVehicle, charges);
                    return (
                      <div
                        key={trip.id}
                        className="border-b border-slate-100 pb-2.5 last:border-b-0 last:pb-0"
                      >
                        <div className="text-xs font-medium text-slate-800">
                          {trip.title}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 font-mono-tabular text-xs text-slate-500">
                          <span>{formatNumber(m.distanceKm, 0)} km</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatNumber(m.totalConsumedKwh, 1)} kWh</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-emerald-700">
                            {formatNumber(m.kwhPer100Km, 1)} kWh/100km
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
