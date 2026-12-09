import React, { useMemo, useState } from 'react';
import {
  BatteryCharging,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { ChargeLog, ChargeType, Trip, Vehicle } from '../types/ev';
import {
  CHARGE_TYPE_LABELS,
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

export const ChargesView: React.FC<ChargesViewProps> = ({
  activeVehicle,
  charges,
  trips,
  onSaveCharge,
  onDeleteCharge,
  onGoToVehicle,
}) => {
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
        ? trips.filter((t) => t.vehicleId === activeVehicle.id)
        : [],
    [trips, activeVehicle]
  );

  const activeTrip = useMemo(
    () => vehicleTrips.find((t) => t.status === 'active') || null,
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
  const [formError, setFormError] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<ChargeType | 'all'>('all');
  const [deleteTarget, setDeleteTarget] = useState<ChargeLog | null>(null);

  // Sync default trip link when activeTrip changes & not editing
  React.useEffect(() => {
    if (!editingId) {
      setLinkActiveTrip(Boolean(activeTrip));
      setSelectedTripId(activeTrip ? activeTrip.id : '');
    }
  }, [activeTrip, editingId]);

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

    if (referencePreviousCharge && startPercent !== '' && !Number.isNaN(s)) {
      const diffPct = Math.max(0, referencePreviousCharge.endPercent - s);
      pctConsumed = roundTo(diffPct, 1);
      kwhConsumed = roundTo(
        (diffPct / 100) * activeVehicle.batteryCapacityKwh,
        2
      );
    }

    if (referencePreviousCharge && odometerKm !== '' && !Number.isNaN(odo)) {
      const dist = odo - referencePreviousCharge.odometerKm;
      distanceKm = dist >= 0 ? roundTo(dist, 1) : null;
    }

    return {
      kwhAdded,
      kwhConsumed,
      distanceKm,
      pctConsumed,
    };
  }, [activeVehicle, startPercent, endPercent, odometerKm, referencePreviousCharge]);

  if (!activeVehicle) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <BatteryCharging className="mx-auto h-8 w-8 text-slate-400" />
        <h2 className="mt-3 text-base font-semibold text-slate-900">
          Cadastre um veículo primeiro
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Para calcular os kWh adicionados e consumidos automaticamente, o aplicativo precisa saber a capacidade da bateria do seu carro.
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
      setFormError('Informe a % inicial da bateria entre 0 e 100.');
      return;
    }
    if (endPercent === '' || Number.isNaN(end) || end < 0 || end > 100) {
      setFormError('Informe a % final da bateria entre 0 e 100.');
      return;
    }
    if (end < s) {
      setFormError('A % final da bateria deve ser maior ou igual à % inicial.');
      return;
    }
    if (odometerKm === '' || Number.isNaN(odo) || odo < 0) {
      setFormError('Informe a quilometragem (KM) atual do veículo.');
      return;
    }
    if (referencePreviousCharge && odo < referencePreviousCharge.odometerKm) {
      setFormError(
        `A quilometragem informada (${formatNumber(odo, 0)} km) é menor que o último registro (${formatNumber(referencePreviousCharge.odometerKm, 0)} km).`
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
      setFormError('Informe um valor de custo válido.');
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
    };

    onSaveCharge(newCharge);
    setSavedBanner(
      `Recarga salva: +${formatNumber(kwhAdded, 2)} kWh adicionados${
        preview?.kwhConsumed !== null && preview?.kwhConsumed !== undefined
          ? ` · ${formatNumber(preview.kwhConsumed, 2)} kWh consumidos`
          : ''
      }${
        preview?.distanceKm !== null && preview?.distanceKm !== undefined
          ? ` · ${formatNumber(preview.distanceKm, 0)} km percorridos`
          : ''
      }.`
    );
    resetForm();
  };

  const tripNameMap = useMemo(
    () => new Map(vehicleTrips.map((t) => [t.id, t.title])),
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

  return (
    <div className="space-y-6">
      {/* Registration Form + Real-time Preview */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {editingId ? 'Editar recarga' : 'Registrar nova recarga'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {activeVehicle.brand} {activeVehicle.model} · Capacidade de{' '}
              <span className="font-mono-tabular font-medium text-slate-700">
                {formatNumber(activeVehicle.batteryCapacityKwh, 1)} kWh
              </span>
              {referencePreviousCharge && (
                <>
                  {' · '}Último registro:{' '}
                  <span className="font-mono-tabular">
                    {formatNumber(referencePreviousCharge.odometerKm, 0)} km ({referencePreviousCharge.endPercent}%)
                  </span>
                </>
              )}
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              Cancelar edição
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="charge-start-pct"
                className="block text-xs font-medium text-slate-700"
              >
                Bateria no início (%)
              </label>
              <input
                id="charge-start-pct"
                type="number"
                step="0.5"
                min="0"
                max="100"
                value={startPercent}
                onChange={(e) => setStartPercent(e.target.value)}
                placeholder="Ex.: 20"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono-tabular text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
              />
            </div>

            <div>
              <label
                htmlFor="charge-end-pct"
                className="block text-xs font-medium text-slate-700"
              >
                Bateria no final (%)
              </label>
              <input
                id="charge-end-pct"
                type="number"
                step="0.5"
                min="0"
                max="100"
                value={endPercent}
                onChange={(e) => setEndPercent(e.target.value)}
                placeholder="Ex.: 90"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono-tabular text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
              />
            </div>

            <div>
              <label
                htmlFor="charge-odometer"
                className="block text-xs font-medium text-slate-700"
              >
                KM atual do veículo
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
                    ? `Maior que ${referencePreviousCharge.odometerKm}`
                    : 'Ex.: 15420'
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono-tabular text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
              />
            </div>

            <div>
              <label
                htmlFor="charge-datetime"
                className="block text-xs font-medium text-slate-700"
              >
                Data e hora
              </label>
              <input
                id="charge-datetime"
                type="datetime-local"
                value={timestamp}
                onChange={(e) => setTimestamp(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-mono-tabular text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
              />
            </div>
          </div>

          {/* Link to Active Trip */}
          {activeTrip ? (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3.5">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={linkActiveTrip}
                  onChange={(e) => {
                    setLinkActiveTrip(e.target.checked);
                    setSelectedTripId(e.target.checked ? activeTrip.id : '');
                  }}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                />
                <div className="text-xs">
                  <span className="font-semibold text-slate-900">
                    Vincular recarga à viagem em andamento: {activeTrip.title}
                  </span>
                  <p className="mt-0.5 text-slate-600">
                    Os kWh adicionados nesta recarga serão somados automaticamente ao cálculo exato de consumo da viagem.
                  </p>
                </div>
              </label>
            </div>
          ) : (
            vehicleTrips.length > 0 && (
              <div>
                <label
                  htmlFor="charge-trip-select"
                  className="block text-xs font-medium text-slate-700"
                >
                  Vincular a uma viagem (opcional)
                </label>
                <select
                  id="charge-trip-select"
                  value={selectedTripId}
                  onChange={(e) => setSelectedTripId(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15 sm:max-w-md"
                >
                  <option value="">Sem vínculo com viagem</option>
                  {vehicleTrips.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title} ({t.status === 'active' ? 'Em andamento' : 'Encerrada'})
                    </option>
                  ))}
                </select>
              </div>
            )
          )}

          {/* Optional Metadata */}
          <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="charge-type"
                className="block text-xs font-medium text-slate-700"
              >
                Tipo de carregador
              </label>
              <select
                id="charge-type"
                value={chargeType}
                onChange={(e) => setChargeType(e.target.value as ChargeType)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
              >
                {(Object.keys(CHARGE_TYPE_LABELS) as ChargeType[]).map((key) => (
                  <option key={key} value={key}>
                    {CHARGE_TYPE_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="charge-cost"
                  className="block text-xs font-medium text-slate-700"
                >
                  Custo total (R$, opcional)
                </label>
                {activeVehicle.energyRatePerKwh !== undefined &&
                  preview?.kwhAdded !== null &&
                  chargeType !== 'free' && (
                    <button
                      type="button"
                      onClick={handleEstimateCost}
                      className="text-[11px] font-medium text-emerald-700 hover:underline"
                    >
                      Estimar pela tarifa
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
                placeholder="Ex.: 32.50"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono-tabular text-sm text-slate-900 disabled:bg-slate-50 disabled:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
              />
            </div>

            <div>
              <label
                htmlFor="charge-location"
                className="block text-xs font-medium text-slate-700"
              >
                Local (opcional)
              </label>
              <input
                id="charge-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Ex.: Garagem, Shopping..."
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
              />
            </div>

            <div>
              <label
                htmlFor="charge-notes"
                className="block text-xs font-medium text-slate-700"
              >
                Observações (opcional)
              </label>
              <input
                id="charge-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex.: Carga completa antes de viajar"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
              />
            </div>
          </div>

          {/* Live Calculation Preview Strip */}
          <div className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-3">
            <div>
              <p className="text-[11px] font-medium text-slate-500">
                Prévia: kWh adicionados
              </p>
              <p className="mt-1 font-mono-tabular text-base font-semibold text-emerald-700">
                {preview?.kwhAdded !== null && preview?.kwhAdded !== undefined
                  ? `+${formatNumber(preview.kwhAdded, 2)} kWh`
                  : '—'}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-slate-500">
                Prévia: kWh consumidos desde a última
              </p>
              <p className="mt-1 font-mono-tabular text-base font-semibold text-slate-900">
                {!referencePreviousCharge
                  ? '1º registro (base)'
                  : preview?.kwhConsumed !== null && preview?.kwhConsumed !== undefined
                  ? `${formatNumber(preview.kwhConsumed, 2)} kWh (${formatNumber(preview.pctConsumed, 1)}%)`
                  : '—'}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-slate-500">
                Prévia: distância percorrida
              </p>
              <p className="mt-1 font-mono-tabular text-base font-semibold text-slate-900">
                {!referencePreviousCharge
                  ? '—'
                  : preview?.distanceKm !== null && preview?.distanceKm !== undefined
                  ? `${formatNumber(preview.distanceKm, 1)} km`
                  : '—'}
              </p>
            </div>
          </div>

          {formError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {formError}
            </div>
          )}

          {savedBanner && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
              {savedBanner}
            </div>
          )}

          <div className="flex items-center justify-end gap-3">
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                Cancelar
              </button>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700 whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" />
              {editingId ? 'Atualizar recarga' : 'Salvar recarga'}
            </button>
          </div>
        </form>
      </section>

      {/* Charges History Table */}
      <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Histórico de recargas ({vehicleCharges.length})
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Valores calculados automaticamente a partir da capacidade da bateria ({formatNumber(activeVehicle.batteryCapacityKwh, 1)} kWh).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-48">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar local, viagem, km..."
                className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <select
              aria-label="Filtrar por tipo de carregador"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as ChargeType | 'all')}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 focus:border-emerald-600 focus:outline-none sm:w-auto"
            >
              <option value="all">Todos os carregadores</option>
              {(Object.keys(CHARGE_TYPE_LABELS) as ChargeType[]).map((k) => (
                <option key={k} value={k}>
                  {CHARGE_TYPE_LABELS[k]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="mt-6 rounded-lg border border-dashed border-slate-200 bg-slate-50/50 py-10 text-center">
            <p className="text-sm font-medium text-slate-700">
              {vehicleCharges.length === 0
                ? 'Nenhuma recarga registrada ainda'
                : 'Nenhuma recarga encontrada para este filtro'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {vehicleCharges.length === 0
                ? 'Preencha os campos acima para salvar seu primeiro registro.'
                : 'Tente limpar a busca ou selecionar outro tipo de carregador.'}
            </p>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-2.5 pr-4">Data / Local</th>
                  <th className="py-2.5 px-3 text-right">Odômetro</th>
                  <th className="py-2.5 px-3 text-right">Bateria</th>
                  <th className="py-2.5 px-3 text-right">Adicionado</th>
                  <th className="py-2.5 px-3 text-right">Consumido</th>
                  <th className="py-2.5 px-3 text-right">Distância</th>
                  <th className="py-2.5 px-3 text-right">Custo</th>
                  <th className="py-2.5 pl-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredHistory.map((c) => {
                  const linkedTripTitle = c.tripId
                    ? tripNameMap.get(c.tripId)
                    : undefined;
                  return (
                    <tr key={c.id} className="hover:bg-slate-50/70">
                      <td className="py-3 pr-4">
                        <div className="font-medium text-slate-900">
                          {formatDateTime(c.timestamp)}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          <span>
                            {c.chargeType
                              ? CHARGE_TYPE_LABELS[c.chargeType]
                              : 'Outro'}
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
                              <span className="text-emerald-700 font-medium">
                                Viagem: {linkedTripTitle}
                              </span>
                            </>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono-tabular text-slate-700">
                        {formatNumber(c.odometerKm, 0)} km
                      </td>
                      <td className="py-3 px-3 text-right font-mono-tabular text-slate-700">
                        {c.startPercent}% → {c.endPercent}%
                      </td>
                      <td className="py-3 px-3 text-right font-mono-tabular font-medium text-emerald-700">
                        +{formatNumber(c.kwhAdded, 2)} kWh
                      </td>
                      <td className="py-3 px-3 text-right font-mono-tabular text-slate-700">
                        {c.kwhConsumedSinceLast !== null
                          ? `${formatNumber(c.kwhConsumedSinceLast, 2)} kWh`
                          : 'Base'}
                      </td>
                      <td className="py-3 px-3 text-right font-mono-tabular text-slate-700">
                        {c.distanceSinceLastKm !== null
                          ? `${formatNumber(c.distanceSinceLastKm, 1)} km`
                          : '—'}
                      </td>
                      <td className="py-3 px-3 text-right font-mono-tabular text-slate-600">
                        {c.cost !== null && c.cost !== undefined
                          ? formatCurrency(c.cost)
                          : '—'}
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleEdit(c)}
                            aria-label="Editar recarga"
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(c)}
                            aria-label="Excluir recarga"
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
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
        title="Excluir registro de recarga?"
        description="Ao excluir esta recarga, o aplicativo recalculará automaticamente o consumo e a distância do registro seguinte."
        confirmLabel="Excluir recarga"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            if (editingId === deleteTarget.id) resetForm();
            onDeleteCharge(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
};
