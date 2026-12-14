import React, { useMemo, useState } from 'react';
import {
  BatteryCharging,
  Compass,
  Flag,
  Info,
  Play,
  Plus,
  Route,
  Trash2,
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { ChargeLog, Trip, Vehicle } from '../types/ev';
import {
  computeTripMetrics,
  computeTripPlanPrediction,
  formatCurrency,
  formatDateTime,
  formatNumber,
  roundTo,
  sanitizeDecimalInput,
  sanitizeIntegerInput,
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
  const { settings, t, locale, currency } = useSettings();
  const isCompact = settings.density === 'compact';
  const sectionPad = isCompact ? 'p-4 sm:p-5' : 'p-4 sm:p-6';

  const vehicleTrips = useMemo(
    () =>
      activeVehicle
        ? trips
            .filter((tr) => tr.vehicleId === activeVehicle.id)
            .sort(
              (a, b) =>
                new Date(b.startTimestamp).getTime() -
                new Date(a.startTimestamp).getTime()
            )
        : [],
    [trips, activeVehicle]
  );

  const activeTrip = useMemo(
    () => vehicleTrips.find((tr) => tr.status === 'active') || null,
    [vehicleTrips]
  );

  const completedTrips = useMemo(
    () => vehicleTrips.filter((tr) => tr.status === 'completed'),
    [vehicleTrips]
  );

  const [title, setTitle] = useState('');
  const [startOdometer, setStartOdometer] = useState('');
  const [startBattery, setStartBattery] = useState('');
  const [startDatetime, setStartDatetime] = useState(() =>
    toLocalDateTimeInput()
  );
  const [notes, setNotes] = useState('');
  const [plannedDistance, setPlannedDistance] = useState('');
  const [safetyReserve, setSafetyReserve] = useState('15');
  const [startError, setStartError] = useState<string | null>(null);

  const [endOdometer, setEndOdometer] = useState('');
  const [endBattery, setEndBattery] = useState('');
  const [endDatetime, setEndDatetime] = useState(() => toLocalDateTimeInput());
  const [finishError, setFinishError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Trip | null>(null);

  const tripPrediction = useMemo(() => {
    const dist = Number(plannedDistance.replace(',', '.'));
    const startPct = Number(startBattery.replace(',', '.'));
    const reservePct = Number(safetyReserve.replace(',', '.'));
    if (
      !activeVehicle ||
      plannedDistance === '' ||
      startBattery === '' ||
      Number.isNaN(dist) ||
      Number.isNaN(startPct) ||
      dist <= 0 ||
      startPct < 0 ||
      startPct > 100
    ) {
      return null;
    }
    const safeRes =
      !Number.isNaN(reservePct) && reservePct >= 0 && reservePct <= 50
        ? reservePct
        : 15;
    return computeTripPlanPrediction(
      dist,
      startPct,
      safeRes,
      activeVehicle,
      charges,
      trips,
      settings.language
    );
  }, [
    plannedDistance,
    startBattery,
    safetyReserve,
    activeVehicle,
    charges,
    trips,
    settings.language,
  ]);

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
      <section className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
        <Route className="mx-auto h-8 w-8 text-slate-400 dark:text-slate-500" />
        <h2 className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
          {t.trips.needVehicleTitle}
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {t.trips.needVehicleDesc}
        </p>
        <button
          type="button"
          onClick={onGoToVehicle}
          className="mt-5 rounded-lg bg-[var(--accent-solid)] px-4 py-2 text-sm font-medium text-[var(--accent-on-solid)] hover:bg-[var(--accent-solid-hover)]"
        >
          {t.trips.goToVehicle}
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
      setStartError(t.trips.errTitle);
      return;
    }
    if (startOdometer === '' || Number.isNaN(odo) || odo < 0) {
      setStartError(t.trips.errStartOdo);
      return;
    }
    if (startBattery === '' || Number.isNaN(pct) || pct < 0 || pct > 100) {
      setStartError(t.trips.errStartPct);
      return;
    }

    const parsedPlannedDist = plannedDistance.trim()
      ? Number(plannedDistance.replace(',', '.'))
      : undefined;
    if (
      parsedPlannedDist !== undefined &&
      (Number.isNaN(parsedPlannedDist) || parsedPlannedDist <= 0)
    ) {
      setStartError(t.trips.errPlannedDist);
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
      plannedDistanceKm: parsedPlannedDist,
      notes: notes.trim() || undefined,
    };

    onStartTrip(newTrip);
    setTitle('');
    setStartOdometer('');
    setStartBattery('');
    setStartDatetime(toLocalDateTimeInput());
    setPlannedDistance('');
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
        `${t.trips.errEndOdo} (${formatNumber(activeTrip.startOdometerKm, 0, locale)} km)`
      );
      return;
    }
    if (endBattery === '' || Number.isNaN(endPct) || endPct < 0 || endPct > 100) {
      setFinishError(t.trips.errEndPct);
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

  const inputClass =
    'mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--accent-solid)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-solid)]/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500';

  return (
    <div className={isCompact ? 'space-y-4' : 'space-y-6'}>
      {/* Active Trip OR Start New Trip */}
      {activeTrip && activeMetrics ? (
        <section
          className={`rounded-xl border border-[var(--accent-soft-border)] bg-white dark:bg-slate-900 ${sectionPad}`}
        >
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 dark:border-slate-800 sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--accent-text)]">
                <span>{t.trips.activeLabel}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {t.trips.startedAt} {formatDateTime(activeTrip.startTimestamp, locale)}
                </span>
              </div>
              <h2 className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-100">
                {activeTrip.title}
              </h2>
              <p className="mt-1 font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                {t.trips.departure} {formatNumber(activeTrip.startOdometerKm, 0, locale)} km ·{' '}
                {t.trips.initialBattery} {activeTrip.startBatteryPercent}%
                {activeTrip.plannedDistanceKm !== undefined && (
                  <>
                    {' · '}
                    {t.trips.plannedDistanceTag}{' '}
                    {formatNumber(activeTrip.plannedDistanceKm, 0, locale)} km
                  </>
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={onGoToCharges}
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] px-4 py-2 text-xs font-medium text-[var(--accent-text)] transition-colors hover:opacity-90 whitespace-nowrap shrink-0"
            >
              <BatteryCharging className="h-4 w-4" />
              {t.trips.logChargeInTrip}
            </button>
          </div>

          {/* Linked charges during active trip */}
          <div className="mt-5">
            <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t.trips.linkedChargesTitle} ({activeMetrics.linkedCharges.length})
            </h3>
            {activeMetrics.linkedCharges.length === 0 ? (
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                {t.trips.noLinkedCharges}
              </p>
            ) : (
              <div className="mt-2.5 divide-y divide-slate-100 rounded-lg border border-slate-200 bg-slate-50/50 px-4 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-800/50">
                {activeMetrics.linkedCharges.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                  >
                    <span className="text-slate-700 dark:text-slate-300">
                      {formatDateTime(c.timestamp, locale)} ·{' '}
                      <span className="font-mono-tabular">
                        {formatNumber(c.odometerKm, 0, locale)} km
                      </span>{' '}
                      ({c.startPercent}% → {c.endPercent}%)
                    </span>
                    <span className="font-mono-tabular font-semibold text-[var(--accent-text)]">
                      +{formatNumber(c.kwhAdded, 2, locale)} kWh
                    </span>
                  </div>
                ))}
                <div className="flex items-center justify-between py-2.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
                  <span>{t.trips.totalAddedOnTrip}</span>
                  <span className="font-mono-tabular text-[var(--accent-text)]">
                    +{formatNumber(activeMetrics.totalAddedKwh, 2, locale)} kWh
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Finish Trip Form */}
          <form
            onSubmit={handleFinishTrip}
            className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800"
          >
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.trips.finishTitle}
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="trip-end-odo"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  {t.trips.endOdometerLabel}
                </label>
                <input
                  id="trip-end-odo"
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  value={endOdometer}
                  onChange={(e) => setEndOdometer(sanitizeDecimalInput(e.target.value))}
                  placeholder={`${t.trips.minPlaceholder} ${activeTrip.startOdometerKm}`}
                  className={`${inputClass} font-mono-tabular`}
                />
              </div>

              <div>
                <label
                  htmlFor="trip-end-pct"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  {t.trips.endPctLabel}
                </label>
                <input
                  id="trip-end-pct"
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  value={endBattery}
                  onChange={(e) => setEndBattery(sanitizeDecimalInput(e.target.value))}
                  placeholder="25"
                  className={`${inputClass} font-mono-tabular`}
                />
              </div>

              <div>
                <label
                  htmlFor="trip-end-dt"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  {t.trips.endDatetimeLabel}
                </label>
                <input
                  id="trip-end-dt"
                  type="datetime-local"
                  value={endDatetime}
                  onChange={(e) => setEndDatetime(e.target.value)}
                  className={`${inputClass} font-mono-tabular`}
                />
              </div>
            </div>

            {finishPreview && (
              <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50 sm:grid-cols-4">
                <div>
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {t.trips.previewDist}
                  </p>
                  <p className="mt-1 font-mono-tabular text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {formatNumber(finishPreview.distanceKm, 1, locale)} km
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {t.trips.previewExactConsumed}
                  </p>
                  <p className="mt-1 font-mono-tabular text-sm font-semibold text-[var(--accent-text)]">
                    {formatNumber(finishPreview.totalConsumedKwh, 2, locale)} kWh
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {t.trips.previewAvgKm}
                  </p>
                  <p className="mt-1 font-mono-tabular text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {finishPreview.kwhPerKm !== null
                      ? `${formatNumber(finishPreview.kwhPerKm, 3, locale)} kWh/km`
                      : '—'}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {t.trips.previewAvg100Km}
                  </p>
                  <p className="mt-1 font-mono-tabular text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {finishPreview.kwhPer100Km !== null
                      ? `${formatNumber(finishPreview.kwhPer100Km, 1, locale)} kWh/100km`
                      : '—'}
                  </p>
                </div>
              </div>
            )}

            {finishError && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
                {finishError}
              </div>
            )}

            <div className="mt-5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(activeTrip)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-slate-700 dark:bg-slate-800 dark:text-red-400 dark:hover:bg-red-950/50 whitespace-nowrap shrink-0"
              >
                {t.trips.cancelTrip}
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-solid)] px-5 py-2.5 text-sm font-medium text-[var(--accent-on-solid)] transition-colors hover:bg-[var(--accent-solid-hover)] whitespace-nowrap shrink-0"
              >
                <Flag className="h-4 w-4" />
                {t.trips.finishBtn}
              </button>
            </div>
          </form>
        </section>
      ) : (
        <section
          className={`rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${sectionPad}`}
        >
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {t.trips.startTitle}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {t.trips.startSubtitle}
          </p>

          <form onSubmit={handleStartTrip} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="sm:col-span-2 lg:col-span-1">
                <label
                  htmlFor="trip-title"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  {t.trips.tripNameLabel}
                </label>
                <input
                  id="trip-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t.trips.tripNamePlaceholder}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="trip-start-odo"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  {t.trips.currentKmLabel}
                </label>
                <input
                  id="trip-start-odo"
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  value={startOdometer}
                  onChange={(e) => setStartOdometer(sanitizeDecimalInput(e.target.value))}
                  placeholder="16210"
                  className={`${inputClass} font-mono-tabular`}
                />
              </div>

              <div>
                <label
                  htmlFor="trip-start-pct"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  {t.trips.startPctLabel}
                </label>
                <input
                  id="trip-start-pct"
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  value={startBattery}
                  onChange={(e) => setStartBattery(sanitizeDecimalInput(e.target.value))}
                  placeholder="95"
                  className={`${inputClass} font-mono-tabular`}
                />
              </div>

              <div>
                <label
                  htmlFor="trip-start-dt"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  {t.trips.startDatetimeLabel}
                </label>
                <input
                  id="trip-start-dt"
                  type="datetime-local"
                  value={startDatetime}
                  onChange={(e) => setStartDatetime(e.target.value)}
                  className={`${inputClass} font-mono-tabular`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 dark:border-slate-800 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="trip-planned-km"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  {t.trips.plannedDistLabel}
                </label>
                <input
                  id="trip-planned-km"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="off"
                  value={plannedDistance}
                  onChange={(e) => setPlannedDistance(sanitizeIntegerInput(e.target.value))}
                  placeholder="260"
                  className={`${inputClass} font-mono-tabular`}
                />
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {t.trips.plannedDistHint}
                </p>
              </div>

              <div>
                <label
                  htmlFor="trip-safety-reserve"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  {t.trips.reserveLabel}
                </label>
                <input
                  id="trip-safety-reserve"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="off"
                  value={safetyReserve}
                  onChange={(e) => setSafetyReserve(sanitizeIntegerInput(e.target.value))}
                  className={`${inputClass} font-mono-tabular`}
                />
              </div>

              <div>
                <label
                  htmlFor="trip-notes"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  {t.trips.notesLabel}
                </label>
                <input
                  id="trip-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t.trips.notesPlaceholder}
                  className={inputClass}
                />
              </div>
            </div>

            {tripPrediction && (
              <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                    <Compass className="h-4 w-4 shrink-0 text-[var(--accent-text)]" />
                    <span>{t.trips.predictionTitle}</span>
                  </div>
                  {tripPrediction.hasEnoughData && tripPrediction.referenceKwhPer100Km !== null && (
                    <span className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                      {t.trips.referenceUsed} {formatNumber(tripPrediction.referenceKwhPer100Km, 1, locale)} kWh/100km
                    </span>
                  )}
                </div>

                {!tripPrediction.hasEnoughData ? (
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {tripPrediction.basisDescription}
                  </p>
                ) : (
                  <>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {t.trips.estConsumed}
                        </p>
                        <p className="mt-0.5 font-mono-tabular text-sm font-semibold text-slate-900 dark:text-slate-100">
                          ~{formatNumber(tripPrediction.predictedConsumedKwh, 1, locale)} kWh
                        </p>
                      </div>

                      <div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {t.trips.estArrivalPct}
                        </p>
                        <p
                          className={`mt-0.5 font-mono-tabular text-sm font-semibold ${
                            tripPrediction.needsStop
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-[var(--accent-text)]'
                          }`}
                        >
                          {tripPrediction.predictedArrivalPercent !== null &&
                          tripPrediction.predictedArrivalPercent > 0
                            ? `~${tripPrediction.predictedArrivalPercent}%`
                            : t.trips.insufficientNoCharge}
                        </p>
                      </div>

                      <div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {t.trips.suggestedStops}
                        </p>
                        {!tripPrediction.needsStop ? (
                          <p className="mt-0.5 text-sm font-semibold text-[var(--accent-text)]">
                            {t.trips.noStopsNeeded}
                          </p>
                        ) : (
                          <p className="mt-0.5 font-mono-tabular text-sm font-semibold text-amber-700 dark:text-amber-400">
                            {tripPrediction.recommendedStops} {t.trips.stopsFormat} · +{formatNumber(tripPrediction.totalRechargeNeededKwh, 1, locale)} kWh
                          </p>
                        )}
                      </div>
                    </div>

                    {tripPrediction.needsStop && (
                      <p className="text-xs text-slate-700 dark:text-slate-300">
                        {t.trips.stopsDetailPrefix}{' '}
                        <span className="font-mono-tabular font-semibold">
                          {safetyReserve || 15}%
                        </span>{' '}
                        {t.trips.stopsDetailMid}{' '}
                        <span className="font-semibold">
                          {tripPrediction.recommendedStops} {t.trips.stopsFormat}
                        </span>{' '}
                        <span className="font-mono-tabular font-semibold">
                          (+{formatNumber(tripPrediction.kwhPerStop, 1, locale)} kWh / +{tripPrediction.percentPerStop}%)
                        </span>{' '}
                        {t.trips.stopsDetailSuffix}
                      </p>
                    )}

                    <div className="flex items-start gap-2 border-t border-slate-200/80 pt-2.5 text-[11px] leading-relaxed text-slate-500 dark:border-slate-700 dark:text-slate-400">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-500" />
                      <p>
                        {tripPrediction.basisDescription} {t.trips.predictionDisclaimer}
                      </p>
                    </div>
                  </>
                )}
              </div>
            )}

            {startError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
                {startError}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-solid)] px-5 py-2.5 text-sm font-medium text-[var(--accent-on-solid)] transition-colors hover:bg-[var(--accent-solid-hover)] whitespace-nowrap shrink-0"
              >
                <Play className="h-4 w-4" />
                {t.trips.startBtn}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Completed Trips History */}
      <section
        className={`rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${sectionPad}`}
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.trips.completedTitle} ({completedTrips.length})
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {t.trips.completedSubtitle}
            </p>
          </div>
        </div>

        {completedTrips.length === 0 ? (
          <div className="mt-6 rounded-lg border border-dashed border-slate-200 bg-slate-50/50 py-10 text-center dark:border-slate-800 dark:bg-slate-800/40">
            <Plus className="mx-auto h-6 w-6 text-slate-400 dark:text-slate-500" />
            <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              {t.trips.emptyCompleted}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {t.trips.emptyCompletedDesc}
            </p>
          </div>
        ) : (
          <div className="mt-5 divide-y divide-slate-100 dark:divide-slate-800">
            {completedTrips.map((trip) => {
              const m = computeTripMetrics(trip, activeVehicle, charges);
              return (
                <div key={trip.id} className="py-5 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {trip.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {formatDateTime(trip.startTimestamp, locale)} →{' '}
                        {trip.endTimestamp
                          ? formatDateTime(trip.endTimestamp, locale)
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
                      aria-label={`${t.common.delete} ${trip.title}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:text-slate-500 dark:hover:bg-red-950/60 dark:hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-5">
                    <div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {t.trips.colDist}
                      </p>
                      <p className="mt-0.5 font-mono-tabular text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {formatNumber(m.distanceKm, 1, locale)} km
                      </p>
                      <p className="font-mono-tabular text-[11px] text-slate-400 dark:text-slate-500">
                        {formatNumber(trip.startOdometerKm, 0, locale)} →{' '}
                        {formatNumber(trip.endOdometerKm, 0, locale)}
                      </p>
                    </div>

                    <div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {t.trips.colExact}
                      </p>
                      <p className="mt-0.5 font-mono-tabular text-sm font-semibold text-[var(--accent-text)]">
                        {formatNumber(m.totalConsumedKwh, 2, locale)} kWh
                      </p>
                      <p className="font-mono-tabular text-[11px] text-slate-400 dark:text-slate-500">
                        {trip.startBatteryPercent}% → {trip.endBatteryPercent}%
                      </p>
                    </div>

                    <div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {t.trips.colAvgKm}
                      </p>
                      <p className="mt-0.5 font-mono-tabular text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {m.kwhPerKm !== null
                          ? `${formatNumber(m.kwhPerKm, 3, locale)} kWh/km`
                          : '—'}
                      </p>
                      <p className="font-mono-tabular text-[11px] text-slate-400 dark:text-slate-500">
                        {m.kmPerKwh !== null
                          ? `${formatNumber(m.kmPerKwh, 2, locale)} km/kWh`
                          : ''}
                      </p>
                    </div>

                    <div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {t.trips.colAvg100Km}
                      </p>
                      <p className="mt-0.5 font-mono-tabular text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {m.kwhPer100Km !== null
                          ? `${formatNumber(m.kwhPer100Km, 1, locale)} kWh/100km`
                          : '—'}
                      </p>
                    </div>

                    <div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {t.trips.colCharges}
                      </p>
                      <p className="mt-0.5 font-mono-tabular text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {m.linkedCharges.length} (+{formatNumber(m.totalAddedKwh, 1, locale)} kWh)
                      </p>
                      {m.totalChargeCost > 0 && (
                        <p className="font-mono-tabular text-[11px] text-slate-400 dark:text-slate-500">
                          {formatCurrency(m.totalChargeCost, locale, currency)}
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
        title={t.trips.deleteTitle}
        description={
          deleteTarget
            ? `"${deleteTarget.title}" — ${t.trips.deleteDesc}`
            : ''
        }
        confirmLabel={t.trips.deleteConfirm}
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
