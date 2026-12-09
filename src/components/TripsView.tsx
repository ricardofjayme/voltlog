import React, { useMemo, useState } from 'react';
import {
  BatteryCharging,
  Flag,
  Play,
  Plus,
  Route,
  Trash2,
} from 'lucide-react';
import { ChargeLog, Trip, Vehicle } from '../types/ev';
import {
  computeTripMetrics,
  formatCurrency,
  formatDateTime,
  formatNumber,
  roundTo,
} from '../utils/calculations';
import { ConfirmDialog } from './ConfirmDialog';

interface TripsViewProps {
  activeVehicle: Vehicle | undefined;
  charges: ChargeLog[];
  trips: Trip[];
  onStartTrip: (trip: Trip) => void;
  onFinishTrip: (
    tripId: string,
    endOdometerKm: number,
    endBatteryPercent: number,
    endTimestamp: string
  ) => void;
  onDeleteTrip: (tripId: string) => void;
  onGoToCharges: () => void;
  onGoToVehicle: () => void;
}

function toLocalDateTimeInput(iso?: string): string {
  const d = iso ? new Date(iso) : new Date();
  const tzOffset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - tzOffset).toISOString().slice(0, 16);
}

export const TripsView: React.FC<TripsViewProps> = ({
  activeVehicle,
  charges,
  trips,
  onStartTrip,
  onFinishTrip,
  onDeleteTrip,
  onGoToCharges,
  onGoToVehicle,
}) => {
  const vehicleTrips = useMemo(
    () =>
      activeVehicle
        ? trips
            .filter((t) => t.vehicleId === activeVehicle.id)
            .sort(
              (a, b) =>
                new Date(b.startTimestamp).getTime() -
                new Date(a.startTimestamp).getTime()
            )
        : [],
    [trips, activeVehicle]
  );

  const activeTrip = useMemo(
    () => vehicleTrips.find((t) => t.status === 'active') || null,
    [vehicleTrips]
  );

  const completedTrips = useMemo(
    () => vehicleTrips.filter((t) => t.status === 'completed'),
    [vehicleTrips]
  );

  // Start Trip form state
  const [title, setTitle] = useState('');
  const [startOdometer, setStartOdometer] = useState('');
  const [startBattery, setStartBattery] = useState('');
  const [startDatetime, setStartDatetime] = useState(() =>
    toLocalDateTimeInput()
  );
  const [notes, setNotes] = useState('');
  const [startError, setStartError] = useState<string | null>(null);

  // Finish Trip form state
  const [endOdometer, setEndOdometer] = useState('');
  const [endBattery, setEndBattery] = useState('');
  const [endDatetime, setEndDatetime] = useState(() => toLocalDateTimeInput());
  const [finishError, setFinishError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Trip | null>(null);

  const activeMetrics = useMemo(
    () =>
      activeTrip && activeVehicle
        ? computeTripMetrics(activeTrip, activeVehicle, charges)
        : null,
    [activeTrip, activeVehicle, charges]
  );

  const finishPreview = useMemo(() => {
    if (!activeTrip || !activeVehicle || !activeMetrics) return null;
    const endOdo = Number(endOdometer.replace(',', '.'));
    const endPct = Number(endBattery.replace(',', '.'));
    if (
      endOdometer === '' ||
      endBattery === '' ||
      Number.isNaN(endOdo) ||
      Number.isNaN(endPct)
    ) {
      return null;
    }
    const distanceKm = endOdo - activeTrip.startOdometerKm;
    if (distanceKm < 0 || endPct < 0 || endPct > 100) return null;

    const netBatteryKwh = roundTo(
      ((activeTrip.startBatteryPercent - endPct) / 100) *
        activeVehicle.batteryCapacityKwh,
      2
    );
    const totalConsumedKwh = Math.max(
      0,
      roundTo(netBatteryKwh + activeMetrics.totalAddedKwh, 2)
    );
    const kwhPerKm =
      distanceKm > 0 ? roundTo(totalConsumedKwh / distanceKm, 3) : null;
    const kwhPer100Km =
      distanceKm > 0 ? roundTo((totalConsumedKwh / distanceKm) * 100, 2) : null;

    return {
      distanceKm: roundTo(distanceKm, 1),
      netBatteryKwh,
      totalConsumedKwh,
      kwhPerKm,
      kwhPer100Km,
    };
  }, [activeTrip, activeVehicle, activeMetrics, endOdometer, endBattery]);

  if (!activeVehicle) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <Route className="mx-auto h-8 w-8 text-slate-400" />
        <h2 className="mt-3 text-base font-semibold text-slate-900">
          Cadastre um veículo primeiro
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          O cálculo exato de consumo em viagens depende da capacidade da bateria configurada no veículo.
        </p>
        <button
          type="button"
          onClick={onGoToVehicle}
          className="mt-5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
        >
          Ir para cadastro do veículo
        </button>
      </section>
    );
  }

  const handleStartTrip = (e: React.FormEvent) => {
    e.preventDefault();
    setStartError(null);

    const odo = Number(startOdometer.replace(',', '.'));
    const pct = Number(startBattery.replace(',', '.'));

    if (!title.trim()) {
      setStartError('Informe um título para identificar a viagem.');
      return;
    }
    if (startOdometer === '' || Number.isNaN(odo) || odo < 0) {
      setStartError('Informe a quilometragem (KM) atual.');
      return;
    }
    if (startBattery === '' || Number.isNaN(pct) || pct < 0 || pct > 100) {
      setStartError('Informe a % da bateria inicial entre 0 e 100.');
      return;
    }

    const newTrip: Trip = {
      id: `trip-${Date.now()}`,
      vehicleId: activeVehicle.id,
      title: title.trim(),
      status: 'active',
      startTimestamp: startDatetime
        ? new Date(startDatetime).toISOString()
        : new Date().toISOString(),
      startOdometerKm: odo,
      startBatteryPercent: pct,
      notes: notes.trim() || undefined,
    };

    onStartTrip(newTrip);
    setTitle('');
    setStartOdometer('');
    setStartBattery('');
    setStartDatetime(toLocalDateTimeInput());
    setNotes('');
    setEndOdometer('');
    setEndBattery('');
    setEndDatetime(toLocalDateTimeInput());
  };

  const handleFinishTrip = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTrip) return;
    setFinishError(null);

    const endOdo = Number(endOdometer.replace(',', '.'));
    const endPct = Number(endBattery.replace(',', '.'));

    if (endOdometer === '' || Number.isNaN(endOdo) || endOdo < activeTrip.startOdometerKm) {
      setFinishError(
        `A KM final deve ser maior ou igual à KM inicial (${formatNumber(activeTrip.startOdometerKm, 0)} km).`
      );
      return;
    }
    if (endBattery === '' || Number.isNaN(endPct) || endPct < 0 || endPct > 100) {
      setFinishError('Informe a % da bateria final entre 0 e 100.');
      return;
    }

    onFinishTrip(
      activeTrip.id,
      endOdo,
      endPct,
      endDatetime ? new Date(endDatetime).toISOString() : new Date().toISOString()
    );
    setEndOdometer('');
    setEndBattery('');
  };

  return (
    <div className="space-y-6">
      {/* Active Trip OR Start New Trip */}
      {activeTrip && activeMetrics ? (
        <section className="rounded-xl border border-emerald-200 bg-white p-6">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-emerald-700">
                <span>Viagem em andamento</span>
                <span aria-hidden="true">·</span>
                <span>Iniciada em {formatDateTime(activeTrip.startTimestamp)}</span>
              </div>
              <h2 className="mt-1 text-lg font-semibold text-slate-900">
                {activeTrip.title}
              </h2>
              <p className="mt-1 text-xs text-slate-500 font-mono-tabular">
                Partida: {formatNumber(activeTrip.startOdometerKm, 0)} km · Bateria inicial:{' '}
                {activeTrip.startBatteryPercent}%
              </p>
            </div>

            <button
              type="button"
              onClick={onGoToCharges}
              className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-medium text-emerald-800 transition-colors hover:bg-emerald-100 whitespace-nowrap shrink-0"
            >
              <BatteryCharging className="h-4 w-4" />
              Registrar recarga nesta viagem
            </button>
          </div>

          {/* Linked charges during active trip */}
          <div className="mt-5">
            <h3 className="text-xs font-semibold text-slate-700">
              Recargas vinculadas durante o trajeto ({activeMetrics.linkedCharges.length})
            </h3>
            {activeMetrics.linkedCharges.length === 0 ? (
              <p className="mt-1.5 text-xs text-slate-500">
                Nenhuma recarga vinculada ainda. Caso precise carregar no caminho, vá em Recargas e mantenha a opção de vínculo marcada.
              </p>
            ) : (
              <div className="mt-2.5 divide-y divide-slate-100 rounded-lg border border-slate-200 bg-slate-50/50 px-4">
                {activeMetrics.linkedCharges.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                  >
                    <span className="text-slate-700">
                      {formatDateTime(c.timestamp)} ·{' '}
                      <span className="font-mono-tabular">
                        {formatNumber(c.odometerKm, 0)} km
                      </span>{' '}
                      ({c.startPercent}% → {c.endPercent}%)
                    </span>
                    <span className="font-mono-tabular font-semibold text-emerald-700">
                      +{formatNumber(c.kwhAdded, 2)} kWh
                    </span>
                  </div>
                ))}
                <div className="flex items-center justify-between py-2.5 text-xs font-semibold text-slate-900">
                  <span>Total adicionado no trajeto</span>
                  <span className="font-mono-tabular text-emerald-700">
                    +{formatNumber(activeMetrics.totalAddedKwh, 2)} kWh
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Finish Trip Form */}
          <form
            onSubmit={handleFinishTrip}
            className="mt-6 border-t border-slate-100 pt-5"
          >
            <h3 className="text-sm font-semibold text-slate-900">
              Encerrar viagem e calcular consumo
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="trip-end-odo"
                  className="block text-xs font-medium text-slate-700"
                >
                  KM final do veículo
                </label>
                <input
                  id="trip-end-odo"
                  type="number"
                  step="0.1"
                  min={activeTrip.startOdometerKm}
                  value={endOdometer}
                  onChange={(e) => setEndOdometer(e.target.value)}
                  placeholder={`Mínimo ${activeTrip.startOdometerKm}`}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono-tabular text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
                />
              </div>

              <div>
                <label
                  htmlFor="trip-end-pct"
                  className="block text-xs font-medium text-slate-700"
                >
                  Bateria final (%)
                </label>
                <input
                  id="trip-end-pct"
                  type="number"
                  step="0.5"
                  min="0"
                  max="100"
                  value={endBattery}
                  onChange={(e) => setEndBattery(e.target.value)}
                  placeholder="Ex.: 25"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono-tabular text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
                />
              </div>

              <div>
                <label
                  htmlFor="trip-end-dt"
                  className="block text-xs font-medium text-slate-700"
                >
                  Data e hora de chegada
                </label>
                <input
                  id="trip-end-dt"
                  type="datetime-local"
                  value={endDatetime}
                  onChange={(e) => setEndDatetime(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-mono-tabular text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
                />
              </div>
            </div>

            {finishPreview && (
              <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-4">
                <div>
                  <p className="text-[11px] font-medium text-slate-500">Distância</p>
                  <p className="mt-1 font-mono-tabular text-sm font-semibold text-slate-900">
                    {formatNumber(finishPreview.distanceKm, 1)} km
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-slate-500">
                    Consumo exato total
                  </p>
                  <p className="mt-1 font-mono-tabular text-sm font-semibold text-emerald-700">
                    {formatNumber(finishPreview.totalConsumedKwh, 2)} kWh
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-slate-500">
                    Média kW por KM
                  </p>
                  <p className="mt-1 font-mono-tabular text-sm font-semibold text-slate-900">
                    {finishPreview.kwhPerKm !== null
                      ? `${formatNumber(finishPreview.kwhPerKm, 3)} kWh/km`
                      : '—'}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-slate-500">
                    Média por 100 KM
                  </p>
                  <p className="mt-1 font-mono-tabular text-sm font-semibold text-slate-900">
                    {finishPreview.kwhPer100Km !== null
                      ? `${formatNumber(finishPreview.kwhPer100Km, 1)} kWh/100km`
                      : '—'}
                  </p>
                </div>
              </div>
            )}

            {finishError && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {finishError}
              </div>
            )}

            <div className="mt-5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(activeTrip)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50 whitespace-nowrap shrink-0"
              >
                Cancelar viagem
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700 whitespace-nowrap shrink-0"
              >
                <Flag className="h-4 w-4" />
                Encerrar viagem
              </button>
            </div>
          </form>
        </section>
      ) : (
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-semibold text-slate-900">
            Iniciar nova viagem
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Registre a % da bateria e o odômetro na saída. Durante a viagem, você poderá vincular recargas intermediárias para obter o consumo real completo.
          </p>

          <form onSubmit={handleStartTrip} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="sm:col-span-2 lg:col-span-1">
                <label
                  htmlFor="trip-title"
                  className="block text-xs font-medium text-slate-700"
                >
                  Nome / Destino da viagem
                </label>
                <input
                  id="trip-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex.: São Paulo → Campinas"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
                />
              </div>

              <div>
                <label
                  htmlFor="trip-start-odo"
                  className="block text-xs font-medium text-slate-700"
                >
                  KM atual
                </label>
                <input
                  id="trip-start-odo"
                  type="number"
                  step="0.1"
                  min="0"
                  value={startOdometer}
                  onChange={(e) => setStartOdometer(e.target.value)}
                  placeholder="Ex.: 16210"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono-tabular text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
                />
              </div>

              <div>
                <label
                  htmlFor="trip-start-pct"
                  className="block text-xs font-medium text-slate-700"
                >
                  Bateria na saída (%)
                </label>
                <input
                  id="trip-start-pct"
                  type="number"
                  step="0.5"
                  min="0"
                  max="100"
                  value={startBattery}
                  onChange={(e) => setStartBattery(e.target.value)}
                  placeholder="Ex.: 95"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono-tabular text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
                />
              </div>

              <div>
                <label
                  htmlFor="trip-start-dt"
                  className="block text-xs font-medium text-slate-700"
                >
                  Data e hora de saída
                </label>
                <input
                  id="trip-start-dt"
                  type="datetime-local"
                  value={startDatetime}
                  onChange={(e) => setStartDatetime(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-mono-tabular text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="trip-notes"
                className="block text-xs font-medium text-slate-700"
              >
                Observações (opcional)
              </label>
              <input
                id="trip-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex.: Velocidade de cruzeiro, clima, modo Eco..."
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
              />
            </div>

            {startError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {startError}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700 whitespace-nowrap shrink-0"
              >
                <Play className="h-4 w-4" />
                Iniciar viagem
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Completed Trips History */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Viagens concluídas ({completedTrips.length})
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Cálculo exato: variação líquida da bateria + energia das recargas vinculadas durante o percurso.
            </p>
          </div>
        </div>

        {completedTrips.length === 0 ? (
          <div className="mt-6 rounded-lg border border-dashed border-slate-200 bg-slate-50/50 py-10 text-center">
            <Plus className="mx-auto h-6 w-6 text-slate-400" />
            <p className="mt-2 text-sm font-medium text-slate-700">
              Nenhuma viagem encerrada ainda
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Inicie uma viagem acima e encerre ao chegar ao destino para ver a eficiência completa.
            </p>
          </div>
        ) : (
          <div className="mt-5 divide-y divide-slate-100">
            {completedTrips.map((trip) => {
              const m = computeTripMetrics(trip, activeVehicle, charges);
              return (
                <div key={trip.id} className="py-5 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">
                        {trip.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {formatDateTime(trip.startTimestamp)} →{' '}
                        {trip.endTimestamp
                          ? formatDateTime(trip.endTimestamp)
                          : '—'}
                        {trip.notes && (
                          <>
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            <span>{trip.notes}</span>
                          </>
                        )}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(trip)}
                      aria-label={`Excluir viagem ${trip.title}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-5">
                    <div>
                      <p className="text-[11px] text-slate-500">Distância</p>
                      <p className="mt-0.5 font-mono-tabular text-sm font-semibold text-slate-900">
                        {formatNumber(m.distanceKm, 1)} km
                      </p>
                      <p className="font-mono-tabular text-[11px] text-slate-400">
                        {formatNumber(trip.startOdometerKm, 0)} →{' '}
                        {formatNumber(trip.endOdometerKm, 0)}
                      </p>
                    </div>

                    <div>
                      <p className="text-[11px] text-slate-500">Consumo exato</p>
                      <p className="mt-0.5 font-mono-tabular text-sm font-semibold text-emerald-700">
                        {formatNumber(m.totalConsumedKwh, 2)} kWh
                      </p>
                      <p className="font-mono-tabular text-[11px] text-slate-400">
                        {trip.startBatteryPercent}% → {trip.endBatteryPercent}%
                      </p>
                    </div>

                    <div>
                      <p className="text-[11px] text-slate-500">Média kW / KM</p>
                      <p className="mt-0.5 font-mono-tabular text-sm font-semibold text-slate-900">
                        {m.kwhPerKm !== null
                          ? `${formatNumber(m.kwhPerKm, 3)} kWh/km`
                          : '—'}
                      </p>
                      <p className="font-mono-tabular text-[11px] text-slate-400">
                        {m.kmPerKwh !== null
                          ? `${formatNumber(m.kmPerKwh, 2)} km/kWh`
                          : ''}
                      </p>
                    </div>

                    <div>
                      <p className="text-[11px] text-slate-500">Média / 100 KM</p>
                      <p className="mt-0.5 font-mono-tabular text-sm font-semibold text-slate-900">
                        {m.kwhPer100Km !== null
                          ? `${formatNumber(m.kwhPer100Km, 1)} kWh/100km`
                          : '—'}
                      </p>
                    </div>

                    <div>
                      <p className="text-[11px] text-slate-500">
                        Recargas na viagem
                      </p>
                      <p className="mt-0.5 font-mono-tabular text-sm font-semibold text-slate-900">
                        {m.linkedCharges.length} (+{formatNumber(m.totalAddedKwh, 1)} kWh)
                      </p>
                      {m.totalChargeCost > 0 && (
                        <p className="font-mono-tabular text-[11px] text-slate-400">
                          {formatCurrency(m.totalChargeCost)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Excluir viagem?"
        description={
          deleteTarget
            ? `Tem certeza que deseja excluir "${deleteTarget.title}"? As recargas vinculadas continuarão salvas no seu histórico, apenas sem vínculo com esta viagem.`
            : ''
        }
        confirmLabel="Excluir viagem"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            onDeleteTrip(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
};
