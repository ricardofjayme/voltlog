import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BatteryCharging,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { ChargeLog, ChargeType, Trip, Vehicle } from '../types/ev';
import {
  ChargeIntervalAnomaly,
  detectAnomalousChargeInterval,
  formatCurrency,
  formatDateTime,
  formatNumber,
  roundTo,
  sortChargesChronologically,
} from '../utils/calculations';
import { ConfirmDialog } from './ConfirmDialog';

interface ChargesViewProps {
  activeVehicle: Vehicle | undefined;
  charges: ChargeLog[];
  trips: Trip[];
  onSaveCharge: (charge: ChargeLog) => void;
  onDeleteCharge: (chargeId: string) => void;
  onGoToVehicle: () => void;
}

function toLocalDateTimeInput(iso?: string): string {
  const d = iso ? new Date(iso) : new Date();
  const tzOffset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - tzOffset).toISOString().slice(0, 16);
}

const CHARGE_TYPE_KEYS: ChargeType[] = ['ac_home', 'wallbox', 'dc_fast', 'free', 'other'];

export const ChargesView: React.FC<ChargesViewProps> = ({
  activeVehicle,
  charges,
  trips,
  onSaveCharge,
  onDeleteCharge,
  onGoToVehicle,
}) => {
  const { settings, t, locale, currency } = useSettings();
  const isCompact = settings.density === 'compact';
  const sectionPad = isCompact ? 'p-4 sm:p-5' : 'p-4 sm:p-6';

  const vehicleCharges = useMemo(
    () =>
      activeVehicle
        ? sortChargesChronologically(
            charges.filter((c) => c.vehicleId === activeVehicle.id)
          )
        : [],
    [charges, activeVehicle]
  );

  const vehicleTrips = useMemo(
    () =>
      activeVehicle
        ? trips.filter((tr) => tr.vehicleId === activeVehicle.id)
        : [],
    [trips, activeVehicle]
  );

  const activeTrip = useMemo(
    () => vehicleTrips.find((tr) => tr.status === 'active') || null,
    [vehicleTrips]
  );

  const latestCharge =
    vehicleCharges.length > 0
      ? vehicleCharges[vehicleCharges.length - 1]
      : null;

  const [editingId, setEditingId] = useState<string | null>(null);
  const [startPercent, setStartPercent] = useState('');
  const [endPercent, setEndPercent] = useState('');
  const [odometerKm, setOdometerKm] = useState('');
  const [timestamp, setTimestamp] = useState(() => toLocalDateTimeInput());
  const [linkActiveTrip, setLinkActiveTrip] = useState(Boolean(activeTrip));
  const [selectedTripId, setSelectedTripId] = useState<string>('');
  const [chargeType, setChargeType] = useState<ChargeType>('wallbox');
  const [cost, setCost] = useState('');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [skipPreviousInterval, setSkipPreviousInterval] = useState(false);
  const [pendingAnomaly, setPendingAnomaly] = useState<{
    charge: ChargeLog;
    anomaly: ChargeIntervalAnomaly;
    previousOdometerKm: number;
    previousEndPercent: number;
  } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<ChargeType | 'all'>('all');
  const [deleteTarget, setDeleteTarget] = useState<ChargeLog | null>(null);

  React.useEffect(() => {
    if (!editingId) {
      setLinkActiveTrip(Boolean(activeTrip));
      setSelectedTripId(activeTrip ? activeTrip.id : '');
    }
  }, [activeTrip, editingId]);

  useEffect(() => {
    if (!pendingAnomaly) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPendingAnomaly(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [pendingAnomaly]);

  const referencePreviousCharge = useMemo(() => {
    if (!activeVehicle) return null;
    if (!editingId) {
      return latestCharge;
    }
    const idx = vehicleCharges.findIndex((c) => c.id === editingId);
    return idx > 0 ? vehicleCharges[idx - 1] : null;
  }, [activeVehicle, editingId, latestCharge, vehicleCharges]);

  const preview = useMemo(() => {
    if (!activeVehicle) return null;
    const s = Number(startPercent.replace(',', '.'));
    const e = Number(endPercent.replace(',', '.'));
    const odo = Number(odometerKm.replace(',', '.'));

    const validPercents =
      startPercent !== '' &&
      endPercent !== '' &&
      !Number.isNaN(s) &&
      !Number.isNaN(e) &&
      e >= s &&
      s >= 0 &&
      e <= 100;

    const kwhAdded = validPercents
      ? roundTo(((e - s) / 100) * activeVehicle.batteryCapacityKwh, 2)
      : null;

    let kwhConsumed: number | null = null;
    let distanceKm: number | null = null;
    let pctConsumed: number | null = null;

    if (
      referencePreviousCharge &&
      !skipPreviousInterval &&
      startPercent !== '' &&
      !Number.isNaN(s)
    ) {
      const diffPct = Math.max(0, referencePreviousCharge.endPercent - s);
      pctConsumed = roundTo(diffPct, 1);
      kwhConsumed = roundTo(
        (diffPct / 100) * activeVehicle.batteryCapacityKwh,
        2
      );
    }

    if (
      referencePreviousCharge &&
      !skipPreviousInterval &&
      odometerKm !== '' &&
      !Number.isNaN(odo)
    ) {
      const dist = odo - referencePreviousCharge.odometerKm;
      distanceKm = dist >= 0 ? roundTo(dist, 1) : null;
    }

    return {
      kwhAdded,
      kwhConsumed,
      distanceKm,
      pctConsumed,
    };
  }, [
    activeVehicle,
    startPercent,
    endPercent,
    odometerKm,
    referencePreviousCharge,
    skipPreviousInterval,
  ]);

  if (!activeVehicle) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
        <BatteryCharging className="mx-auto h-8 w-8 text-slate-400 dark:text-slate-500" />
        <h2 className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
          {t.charges.needVehicleTitle}
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {t.charges.needVehicleDesc}
        </p>
        <button
          type="button"
          onClick={onGoToVehicle}
          className="mt-5 rounded-lg bg-[var(--accent-solid)] px-4 py-2 text-sm font-medium text-[var(--accent-on-solid)] hover:bg-[var(--accent-solid-hover)]"
        >
          {t.charges.goToVehicle}
        </button>
      </section>
    );
  }

  const resetForm = () => {
    setEditingId(null);
    setStartPercent('');
    setEndPercent('');
    setOdometerKm('');
    setTimestamp(toLocalDateTimeInput());
    setLinkActiveTrip(Boolean(activeTrip));
    setSelectedTripId(activeTrip ? activeTrip.id : '');
    setChargeType('wallbox');
    setCost('');
    setLocation('');
    setNotes('');
    setSkipPreviousInterval(false);
    setPendingAnomaly(null);
    setFormError(null);
  };

  const handleEdit = (c: ChargeLog) => {
    setEditingId(c.id);
    setStartPercent(String(c.startPercent));
    setEndPercent(String(c.endPercent));
    setOdometerKm(String(c.odometerKm));
    setTimestamp(toLocalDateTimeInput(c.timestamp));
    setSelectedTripId(c.tripId || '');
    setLinkActiveTrip(Boolean(c.tripId));
    setChargeType(c.chargeType || 'wallbox');
    setCost(c.cost !== null && c.cost !== undefined ? String(c.cost) : '');
    setLocation(c.location || '');
    setNotes(c.notes || '');
    setSkipPreviousInterval(Boolean(c.skipPreviousInterval));
    setPendingAnomaly(null);
    setFormError(null);
    setSavedBanner(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEstimateCost = () => {
    if (
      preview?.kwhAdded !== null &&
      preview?.kwhAdded !== undefined &&
      activeVehicle.energyRatePerKwh !== undefined
    ) {
      setCost(
        String(roundTo(preview.kwhAdded * activeVehicle.energyRatePerKwh, 2))
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSavedBanner(null);

    const s = Number(startPercent.replace(',', '.'));
    const end = Number(endPercent.replace(',', '.'));
    const odo = Number(odometerKm.replace(',', '.'));

    if (startPercent === '' || Number.isNaN(s) || s < 0 || s > 100) {
      setFormError(t.charges.errStartPct);
      return;
    }
    if (endPercent === '' || Number.isNaN(end) || end < 0 || end > 100) {
      setFormError(t.charges.errEndPct);
      return;
    }
    if (end < s) {
      setFormError(t.charges.errEndLessStart);
      return;
    }
    if (odometerKm === '' || Number.isNaN(odo) || odo < 0) {
      setFormError(t.charges.errOdometer);
      return;
    }
    if (referencePreviousCharge && odo < referencePreviousCharge.odometerKm) {
      setFormError(
        `${t.charges.errOdometerLower} (${formatNumber(referencePreviousCharge.odometerKm, 0, locale)} km)`
      );
      return;
    }

    const parsedCost =
      chargeType === 'free'
        ? 0
        : cost.trim()
        ? Number(cost.replace(',', '.'))
        : null;
    if (parsedCost !== null && (Number.isNaN(parsedCost) || parsedCost < 0)) {
      setFormError(t.charges.errCost);
      return;
    }

    const effectiveTripId = activeTrip
      ? linkActiveTrip
        ? activeTrip.id
        : selectedTripId && selectedTripId !== activeTrip.id
        ? selectedTripId
        : null
      : selectedTripId || null;

    const kwhAdded = roundTo(
      ((end - s) / 100) * activeVehicle.batteryCapacityKwh,
      2
    );

    const newCharge: ChargeLog = {
      id: editingId || `chg-${Date.now()}`,
      vehicleId: activeVehicle.id,
      timestamp: timestamp
        ? new Date(timestamp).toISOString()
        : new Date().toISOString(),
      odometerKm: odo,
      startPercent: s,
      endPercent: end,
      kwhAdded,
      kwhConsumedSinceLast: null,
      distanceSinceLastKm: null,
      consumedPercentSinceLast: null,
      tripId: effectiveTripId,
      chargeType,
      cost: parsedCost,
      location: location.trim() || undefined,
      notes: notes.trim() || undefined,
      skipPreviousInterval: referencePreviousCharge ? skipPreviousInterval : false,
    };

    if (referencePreviousCharge && !skipPreviousInterval) {
      const anomaly = detectAnomalousChargeInterval({
        previousCharge: referencePreviousCharge,
        newOdometerKm: odo,
        newStartPercent: s,
        vehicle: activeVehicle,
        existingCharges: vehicleCharges,
        completedTrips: vehicleTrips.filter((tr) => tr.status === 'completed'),
        excludeChargeId: editingId,
      });

      if (anomaly) {
        setPendingAnomaly({
          charge: newCharge,
          anomaly,
          previousOdometerKm: referencePreviousCharge.odometerKm,
          previousEndPercent: referencePreviousCharge.endPercent,
        });
        return;
      }
    }

    commitSaveCharge(newCharge);
  };

  const commitSaveCharge = (chargeToSave: ChargeLog) => {
    onSaveCharge(chargeToSave);

    let summarySuffix = '';
    if (chargeToSave.skipPreviousInterval) {
      summarySuffix = ` · ${t.charges.tableBaseReset}`;
    } else if (referencePreviousCharge) {
      const dist = roundTo(
        Math.max(0, chargeToSave.odometerKm - referencePreviousCharge.odometerKm),
        1
      );
      const consumedPct = Math.max(
        0,
        referencePreviousCharge.endPercent - chargeToSave.startPercent
      );
      const consumedKwh = roundTo(
        (consumedPct / 100) * activeVehicle.batteryCapacityKwh,
        2
      );
      summarySuffix = ` · ${formatNumber(consumedKwh, 2, locale)} ${t.charges.savedSummaryConsumed} · ${formatNumber(dist, 0, locale)} ${t.charges.savedSummaryDist}`;
    }

    setSavedBanner(
      `+${formatNumber(chargeToSave.kwhAdded, 2, locale)} ${t.charges.savedSummaryAdded}${summarySuffix}`
    );
    resetForm();
  };

  const tripNameMap = useMemo(
    () => new Map(vehicleTrips.map((tr) => [tr.id, tr.title])),
    [vehicleTrips]
  );

  const filteredHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...vehicleCharges]
      .reverse()
      .filter((c) => {
        if (typeFilter !== 'all' && (c.chargeType || 'other') !== typeFilter) {
          return false;
        }
        if (!q) return true;
        const tripTitle = c.tripId ? tripNameMap.get(c.tripId) || '' : '';
        return (
          (c.location || '').toLowerCase().includes(q) ||
          (c.notes || '').toLowerCase().includes(q) ||
          tripTitle.toLowerCase().includes(q) ||
          String(c.odometerKm).includes(q)
        );
      });
  }, [vehicleCharges, typeFilter, searchQuery, tripNameMap]);

  const inputClass =
    'mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--accent-solid)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-solid)]/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500';

  return (
    <div className={isCompact ? 'space-y-4' : 'space-y-6'}>
      {/* Registration Form + Real-time Preview */}
      <section
        className={`rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${sectionPad}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {editingId ? t.charges.editTitle : t.charges.newTitle}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {activeVehicle.brand} {activeVehicle.model} · {t.charges.capacityLabel}{' '}
              <span className="font-mono-tabular font-medium text-slate-700 dark:text-slate-200">
                {formatNumber(activeVehicle.batteryCapacityKwh, 1, locale)} kWh
              </span>
              {referencePreviousCharge && (
                <>
                  {' · '}
                  {t.charges.lastRecord}{' '}
                  <span className="font-mono-tabular">
                    {formatNumber(referencePreviousCharge.odometerKm, 0, locale)} km ({referencePreviousCharge.endPercent}%)
                  </span>
                </>
              )}
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
            >
              {t.vehicle.cancelEdit}
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="charge-start-pct"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                {t.charges.startPctLabel}
              </label>
              <input
                id="charge-start-pct"
                type="number"
                step="0.5"
                min="0"
                max="100"
                value={startPercent}
                onChange={(e) => setStartPercent(e.target.value)}
                placeholder="20"
                className={`${inputClass} font-mono-tabular`}
              />
            </div>

            <div>
              <label
                htmlFor="charge-end-pct"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                {t.charges.endPctLabel}
              </label>
              <input
                id="charge-end-pct"
                type="number"
                step="0.5"
                min="0"
                max="100"
                value={endPercent}
                onChange={(e) => setEndPercent(e.target.value)}
                placeholder="90"
                className={`${inputClass} font-mono-tabular`}
              />
            </div>

            <div>
              <label
                htmlFor="charge-odometer"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                {t.charges.odometerLabel}
              </label>
              <input
                id="charge-odometer"
                type="number"
                step="0.1"
                min="0"
                value={odometerKm}
                onChange={(e) => setOdometerKm(e.target.value)}
                placeholder={
                  referencePreviousCharge
                    ? `> ${referencePreviousCharge.odometerKm}`
                    : '15420'
                }
                className={`${inputClass} font-mono-tabular`}
              />
            </div>

            <div>
              <label
                htmlFor="charge-datetime"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                {t.charges.datetimeLabel}
              </label>
              <input
                id="charge-datetime"
                type="datetime-local"
                value={timestamp}
                onChange={(e) => setTimestamp(e.target.value)}
                className={`${inputClass} font-mono-tabular`}
              />
            </div>
          </div>

          {/* Link to Active Trip */}
          {activeTrip ? (
            <div className="rounded-lg border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] p-3.5">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={linkActiveTrip}
                  onChange={(e) => {
                    setLinkActiveTrip(e.target.checked);
                    setSelectedTripId(e.target.checked ? activeTrip.id : '');
                  }}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[var(--accent-solid)]"
                />
                <div className="text-xs">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {t.charges.linkActiveTripTitle} {activeTrip.title}
                  </span>
                  <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                    {t.charges.linkActiveTripDesc}
                  </p>
                </div>
              </label>
            </div>
          ) : (
            vehicleTrips.length > 0 && (
              <div>
                <label
                  htmlFor="charge-trip-select"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  {t.charges.linkTripLabel}
                </label>
                <select
                  id="charge-trip-select"
                  value={selectedTripId}
                  onChange={(e) => setSelectedTripId(e.target.value)}
                  className={`${inputClass} sm:max-w-md`}
                >
                  <option value="">{t.charges.noTripLink}</option>
                  {vehicleTrips.map((tr) => (
                    <option key={tr.id} value={tr.id}>
                      {tr.title} ({tr.status === 'active' ? t.charges.tripActiveTag : t.charges.tripCompletedTag})
                    </option>
                  ))}
                </select>
              </div>
            )
          )}

          {/* Optional Metadata */}
          <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 dark:border-slate-800 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="charge-type"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                {t.charges.chargerTypeLabel}
              </label>
              <select
                id="charge-type"
                value={chargeType}
                onChange={(e) => setChargeType(e.target.value as ChargeType)}
                className={inputClass}
              >
                {CHARGE_TYPE_KEYS.map((key) => (
                  <option key={key} value={key}>
                    {t.chargeTypes[key]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="charge-cost"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  {t.charges.costLabel} ({currency})
                </label>
                {activeVehicle.energyRatePerKwh !== undefined &&
                  preview?.kwhAdded !== null &&
                  chargeType !== 'free' && (
                    <button
                      type="button"
                      onClick={handleEstimateCost}
                      className="text-[11px] font-medium text-[var(--accent-text)] hover:underline shrink-0"
                    >
                      {t.charges.estimateByRate}
                    </button>
                  )}
              </div>
              <input
                id="charge-cost"
                type="number"
                step="0.01"
                min="0"
                disabled={chargeType === 'free'}
                value={chargeType === 'free' ? '0' : cost}
                onChange={(e) => setCost(e.target.value)}
                placeholder="32.50"
                className={`${inputClass} font-mono-tabular disabled:bg-slate-50 disabled:text-slate-400 dark:disabled:bg-slate-800/50 dark:disabled:text-slate-500`}
              />
            </div>

            <div>
              <label
                htmlFor="charge-location"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                {t.charges.locationLabel}
              </label>
              <input
                id="charge-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder={t.charges.locationPlaceholder}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="charge-notes"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                {t.charges.notesLabel}
              </label>
              <input
                id="charge-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t.charges.notesPlaceholder}
                className={inputClass}
              />
            </div>
          </div>

          {/* Skip Previous Interval (Reset Baseline) */}
          {referencePreviousCharge && (
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={skipPreviousInterval}
                  onChange={(e) => setSkipPreviousInterval(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[var(--accent-solid)]"
                />
                <div className="text-xs">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {t.charges.skipIntervalLabel}
                  </span>
                  <p className="mt-0.5 text-slate-600 dark:text-slate-400">
                    {t.charges.skipIntervalHint}
                  </p>
                </div>
              </label>
            </div>
          )}

          {/* Live Calculation Preview Strip */}
          <div className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50 sm:grid-cols-3">
            <div>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {t.charges.previewAdded}
              </p>
              <p className="mt-1 font-mono-tabular text-base font-semibold text-[var(--accent-text)]">
                {preview?.kwhAdded !== null && preview?.kwhAdded !== undefined
                  ? `+${formatNumber(preview.kwhAdded, 2, locale)} kWh`
                  : '—'}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {t.charges.previewConsumed}
              </p>
              <p className="mt-1 font-mono-tabular text-base font-semibold text-slate-900 dark:text-slate-100">
                {!referencePreviousCharge
                  ? t.charges.firstRecordBase
                  : skipPreviousInterval
                  ? t.charges.previewSkippedBase
                  : preview?.kwhConsumed !== null && preview?.kwhConsumed !== undefined
                  ? `${formatNumber(preview.kwhConsumed, 2, locale)} kWh (${formatNumber(preview.pctConsumed, 1, locale)}%)`
                  : '—'}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {t.charges.previewDistance}
              </p>
              <p className="mt-1 font-mono-tabular text-base font-semibold text-slate-900 dark:text-slate-100">
                {!referencePreviousCharge || skipPreviousInterval
                  ? '—'
                  : preview?.distanceKm !== null && preview?.distanceKm !== undefined
                  ? `${formatNumber(preview.distanceKm, 1, locale)} km`
                  : '—'}
              </p>
            </div>
          </div>

          {formError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
              {formError}
            </div>
          )}

          {savedBanner && (
            <div className="rounded-lg border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--accent-text)]">
              {savedBanner}
            </div>
          )}

          <div className="flex items-center justify-end gap-3">
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
              >
                {t.common.cancel}
              </button>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-solid)] px-5 py-2.5 text-sm font-medium text-[var(--accent-on-solid)] transition-colors hover:bg-[var(--accent-solid-hover)] whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" />
              {editingId ? t.charges.updateBtn : t.charges.saveBtn}
            </button>
          </div>
        </form>
      </section>

      {/* Charges History Table */}
      <section
        className={`min-w-0 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${sectionPad}`}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.charges.historyTitle} ({vehicleCharges.length})
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {t.charges.historySubtitle} ({formatNumber(activeVehicle.batteryCapacityKwh, 1, locale)} kWh).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-48">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.charges.searchPlaceholder}
                className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[var(--accent-solid)] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>

            <select
              aria-label={t.charges.allChargers}
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as ChargeType | 'all')}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 focus:border-[var(--accent-solid)] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:w-auto"
            >
              <option value="all">{t.charges.allChargers}</option>
              {CHARGE_TYPE_KEYS.map((k) => (
                <option key={k} value={k}>
                  {t.chargeTypes[k]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="mt-6 rounded-lg border border-dashed border-slate-200 bg-slate-50/50 py-10 text-center dark:border-slate-800 dark:bg-slate-800/40">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              {vehicleCharges.length === 0
                ? t.charges.emptyHistory
                : t.charges.emptyFilter}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {vehicleCharges.length === 0
                ? t.charges.emptyHistoryDesc
                : t.charges.emptyFilterDesc}
            </p>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-2.5 pr-4">{t.charges.colDateLocal}</th>
                  <th className="py-2.5 px-3 text-right">{t.charges.colOdometer}</th>
                  <th className="py-2.5 px-3 text-right">{t.charges.colBattery}</th>
                  <th className="py-2.5 px-3 text-right">{t.charges.colAdded}</th>
                  <th className="py-2.5 px-3 text-right">{t.charges.colConsumed}</th>
                  <th className="py-2.5 px-3 text-right">{t.charges.colDistance}</th>
                  <th className="py-2.5 px-3 text-right">{t.charges.colCost}</th>
                  <th className="py-2.5 pl-3 text-right">{t.charges.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredHistory.map((c) => {
                  const linkedTripTitle = c.tripId
                    ? tripNameMap.get(c.tripId)
                    : undefined;
                  return (
                    <tr key={c.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50">
                      <td className="py-3 pr-4">
                        <div className="font-medium text-slate-900 dark:text-slate-100">
                          {formatDateTime(c.timestamp, locale)}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          <span>
                            {c.chargeType
                              ? t.chargeTypes[c.chargeType]
                              : t.chargeTypes.other}
                          </span>
                          {c.location && (
                            <>
                              <span className="mx-1.5" aria-hidden="true">·</span>
                              <span>{c.location}</span>
                            </>
                          )}
                          {linkedTripTitle && (
                            <>
                              <span className="mx-1.5" aria-hidden="true">·</span>
                              <span className="font-medium text-[var(--accent-text)]">
                                {t.charges.tripPrefix} {linkedTripTitle}
                              </span>
                            </>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono-tabular text-slate-700 dark:text-slate-300">
                        {formatNumber(c.odometerKm, 0, locale)} km
                      </td>
                      <td className="py-3 px-3 text-right font-mono-tabular text-slate-700 dark:text-slate-300">
                        {c.startPercent}% → {c.endPercent}%
                      </td>
                      <td className="py-3 px-3 text-right font-mono-tabular font-medium text-[var(--accent-text)]">
                        +{formatNumber(c.kwhAdded, 2, locale)} kWh
                      </td>
                      <td className="py-3 px-3 text-right font-mono-tabular text-slate-700 dark:text-slate-300">
                        {c.kwhConsumedSinceLast !== null
                          ? `${formatNumber(c.kwhConsumedSinceLast, 2, locale)} kWh`
                          : c.skipPreviousInterval
                          ? t.charges.tableBaseReset
                          : t.common.base}
                      </td>
                      <td className="py-3 px-3 text-right font-mono-tabular text-slate-700 dark:text-slate-300">
                        {c.distanceSinceLastKm !== null
                          ? `${formatNumber(c.distanceSinceLastKm, 1, locale)} km`
                          : '—'}
                      </td>
                      <td className="py-3 px-3 text-right font-mono-tabular text-slate-600 dark:text-slate-400">
                        {c.cost !== null && c.cost !== undefined
                          ? formatCurrency(c.cost, locale, currency)
                          : '—'}
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleEdit(c)}
                            aria-label={t.common.edit}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(c)}
                            aria-label={t.common.delete}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:text-slate-500 dark:hover:bg-red-950/60 dark:hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t.charges.deleteTitle}
        description={t.charges.deleteDesc}
        confirmLabel={t.charges.deleteConfirm}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            if (editingId === deleteTarget.id) resetForm();
            onDeleteCharge(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />

      {pendingAnomaly && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="anomaly-dialog-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h3
                    id="anomaly-dialog-title"
                    className="text-base font-semibold text-slate-900 dark:text-slate-100"
                  >
                    {t.charges.anomalyTitle}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {pendingAnomaly.anomaly.reason === 'battery_not_lower'
                      ? `${t.charges.anomalyReasonBattery} ${formatNumber(pendingAnomaly.anomaly.distanceKm, 0, locale)} km (${pendingAnomaly.previousEndPercent}% → ${pendingAnomaly.charge.startPercent}%).`
                      : `${t.charges.anomalyReasonLow} (${formatNumber(pendingAnomaly.anomaly.consumedKwh, 1, locale)} kWh / ${formatNumber(pendingAnomaly.anomaly.distanceKm, 0, locale)} km${
                          pendingAnomaly.anomaly.impliedKwhPer100Km !== null
                            ? ` ≈ ${formatNumber(pendingAnomaly.anomaly.impliedKwhPer100Km, 1, locale)} kWh/100km`
                            : ''
                        }).`}
                  </p>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    {formatNumber(pendingAnomaly.previousOdometerKm, 0, locale)} km (
                    {pendingAnomaly.previousEndPercent}%) →{' '}
                    {formatNumber(pendingAnomaly.charge.odometerKm, 0, locale)} km (
                    {pendingAnomaly.charge.startPercent}%)
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {t.charges.anomalyQuestion}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPendingAnomaly(null)}
                aria-label={t.common.close}
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() =>
                  commitSaveCharge({
                    ...pendingAnomaly.charge,
                    skipPreviousInterval: false,
                  })
                }
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
              >
                {t.charges.anomalyKeepBtn}
              </button>
              <button
                type="button"
                onClick={() =>
                  commitSaveCharge({
                    ...pendingAnomaly.charge,
                    skipPreviousInterval: true,
                  })
                }
                className="rounded-lg bg-[var(--accent-solid)] px-4 py-2 text-sm font-medium text-[var(--accent-on-solid)] transition-colors hover:bg-[var(--accent-solid-hover)] whitespace-nowrap shrink-0"
              >
                {t.charges.anomalyIgnoreBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
