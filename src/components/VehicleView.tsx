import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Car, Check, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import {
  EvBrandCatalog,
  getCachedEvCatalog,
  hasSyncedRemoteCatalogInSession,
  syncRemoteEvCatalog,
} from '../data/evCatalog';
import { Vehicle } from '../types/ev';
import {
  formatCurrency,
  formatNumber,
  sanitizeDecimalInput,
  sanitizeIntegerInput,
} from '../utils/calculations';
import { ConfirmDialog } from './ConfirmDialog';

interface VehicleViewProps {
  vehicles: Vehicle[];
  activeVehicleId: string | null;
  onSelectVehicle: (id: string) => void;
  onSaveVehicle: (vehicle: Vehicle, isEdit: boolean) => void;
  onDeleteVehicle: (id: string) => void;
}

export const VehicleView: React.FC<VehicleViewProps> = ({
  vehicles,
  activeVehicleId,
  onSelectVehicle,
  onSaveVehicle,
  onDeleteVehicle,
}) => {
  const { settings, t, locale, currency } = useSettings();
  const isCompact = settings.density === 'compact';
  const sectionPad = isCompact ? 'p-4 sm:p-5' : 'p-4 sm:p-6';

  const [editingId, setEditingId] = useState<string | null>(null);
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [batteryCapacity, setBatteryCapacity] = useState('');
  const [nickname, setNickname] = useState('');
  const [energyRate, setEnergyRate] = useState('');
  const [initialOdometer, setInitialOdometer] = useState('');
  const [showBrandSuggestions, setShowBrandSuggestions] = useState(false);
  const [showModelSuggestions, setShowModelSuggestions] = useState(false);
  const [catalog, setCatalog] = useState<EvBrandCatalog[]>(() =>
    getCachedEvCatalog()
  );
  const [catalogSyncing, setCatalogSyncing] = useState(false);
  const [catalogNotice, setCatalogNotice] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Vehicle | null>(null);

  const handleCatalogSync = useCallback(
    async (manual = false) => {
      if (manual) {
        setCatalogSyncing(true);
        setCatalogNotice(null);
      }
      try {
        const result = await syncRemoteEvCatalog(manual);
        setCatalog(result.brands);
        if (manual) {
          setCatalogNotice(
            result.source === 'github'
              ? t.vehicle.catalogUpdated
              : t.vehicle.catalogOffline
          );
        }
      } finally {
        if (manual) {
          setCatalogSyncing(false);
        }
      }
    },
    [t.vehicle.catalogOffline, t.vehicle.catalogUpdated]
  );

  useEffect(() => {
    let active = true;
    syncRemoteEvCatalog(false).then((result) => {
      if (active) {
        setCatalog(result.brands);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const ensureFreshCatalogOnRegister = () => {
    if (!editingId && !hasSyncedRemoteCatalogInSession()) {
      void handleCatalogSync(false);
    }
  };

  const matchingBrandEntry = useMemo(() => {
    const normalized = brand.trim().toLowerCase();
    return catalog.find((b) => b.brand.toLowerCase() === normalized) || null;
  }, [brand, catalog]);

  const filteredBrands = useMemo(() => {
    const q = brand.trim().toLowerCase();
    if (!q) return catalog;
    return catalog.filter((b) => b.brand.toLowerCase().includes(q));
  }, [brand, catalog]);

  const filteredModels = useMemo(() => {
    const q = model.trim().toLowerCase();
    const list = matchingBrandEntry
      ? matchingBrandEntry.models
      : catalog.flatMap((b) =>
          b.models.map((m) => ({
            ...m,
            brandName: b.brand,
          }))
        );
    if (!q) return list;
    return list.filter((m) => m.model.toLowerCase().includes(q));
  }, [catalog, matchingBrandEntry, model]);

  const resetForm = () => {
    setEditingId(null);
    setBrand('');
    setModel('');
    setBatteryCapacity('');
    setNickname('');
    setEnergyRate('');
    setInitialOdometer('');
    setFormError(null);
    setCatalogNotice(null);
  };

  const startEdit = (v: Vehicle) => {
    setEditingId(v.id);
    setBrand(v.brand);
    setModel(v.model);
    setBatteryCapacity(String(v.batteryCapacityKwh));
    setNickname(v.nickname || '');
    setEnergyRate(v.energyRatePerKwh !== undefined ? String(v.energyRatePerKwh) : '');
    setInitialOdometer(
      v.initialOdometerKm !== undefined ? String(v.initialOdometerKm) : ''
    );
    setFormError(null);
    setSavedNotice(null);
    setCatalogNotice(null);
  };

  const handleSelectBrand = (selectedBrand: string) => {
    setBrand(selectedBrand);
    setShowBrandSuggestions(false);
    const entry = catalog.find((b) => b.brand === selectedBrand);
    if (entry && !entry.models.some((m) => m.model === model)) {
      setModel('');
    }
  };

  const handleSelectModel = (
    selectedModel: string,
    capacity: number,
    inferredBrand?: string
  ) => {
    if (inferredBrand && !brand.trim()) {
      setBrand(inferredBrand);
    }
    setModel(selectedModel);
    setBatteryCapacity(String(capacity));
    setShowModelSuggestions(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSavedNotice(null);

    const trimmedBrand = brand.trim();
    const trimmedModel = model.trim();
    const parsedCapacity = Number(batteryCapacity.replace(',', '.'));

    if (!trimmedBrand) {
      setFormError(t.vehicle.errBrand);
      return;
    }
    if (!trimmedModel) {
      setFormError(t.vehicle.errModel);
      return;
    }
    if (Number.isNaN(parsedCapacity) || parsedCapacity <= 0 || parsedCapacity > 500) {
      setFormError(t.vehicle.errCapacity);
      return;
    }

    const parsedRate = energyRate.trim()
      ? Number(energyRate.replace(',', '.'))
      : undefined;
    if (parsedRate !== undefined && (Number.isNaN(parsedRate) || parsedRate < 0)) {
      setFormError(t.vehicle.errRate);
      return;
    }

    const parsedOdo = initialOdometer.trim()
      ? Number(initialOdometer.replace(',', '.'))
      : undefined;
    if (parsedOdo !== undefined && (Number.isNaN(parsedOdo) || parsedOdo < 0)) {
      setFormError(t.vehicle.errOdometer);
      return;
    }

    const existing = editingId
      ? vehicles.find((v) => v.id === editingId)
      : undefined;

    const vehicle: Vehicle = {
      id: existing ? existing.id : `veh-${Date.now()}`,
      brand: trimmedBrand,
      model: trimmedModel,
      batteryCapacityKwh: parsedCapacity,
      nickname: nickname.trim() || undefined,
      energyRatePerKwh: parsedRate,
      initialOdometerKm: parsedOdo,
      createdAt: existing ? existing.createdAt : new Date().toISOString(),
    };

    onSaveVehicle(vehicle, Boolean(existing));
    setSavedNotice(existing ? t.vehicle.savedEdit : t.vehicle.savedNew);
    resetForm();
  };

  const inputClass =
    'mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--accent-solid)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-solid)]/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Form Column */}
      <section
        className={`min-w-0 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:col-span-7 ${sectionPad}`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {editingId ? t.vehicle.editTitle : t.vehicle.registerTitle}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {t.vehicle.subtitle}
            </p>
          </div>
          {editingId ? (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 whitespace-nowrap shrink-0"
            >
              {t.vehicle.cancelEdit}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void handleCatalogSync(true)}
              disabled={catalogSyncing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${catalogSyncing ? 'animate-spin' : ''}`}
              />
              {catalogSyncing
                ? t.vehicle.refreshingCatalog
                : t.vehicle.refreshCatalog}
            </button>
          )}
        </div>

        {catalogNotice && (
          <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
            {catalogNotice}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Brand Combobox */}
          <div className="relative">
            <label
              htmlFor="vehicle-brand"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              {t.vehicle.brandLabel}
            </label>
            <input
              id="vehicle-brand"
              type="text"
              value={brand}
              onChange={(e) => {
                setBrand(e.target.value);
                setShowBrandSuggestions(true);
              }}
              onFocus={() => {
                setShowBrandSuggestions(true);
                ensureFreshCatalogOnRegister();
              }}
              onBlur={() => setTimeout(() => setShowBrandSuggestions(false), 160)}
              placeholder={t.vehicle.brandPlaceholder}
              autoComplete="off"
              className={inputClass}
            />
            {showBrandSuggestions && filteredBrands.length > 0 && (
              <div className="absolute z-20 mt-1 max-h-52 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg dark:border-slate-700 dark:bg-slate-800">
                {filteredBrands.map((b) => (
                  <button
                    key={b.brand}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelectBrand(b.brand);
                    }}
                    className="flex w-full items-center justify-between px-3.5 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {b.brand}
                    </span>
                    <span className="text-xs text-slate-400 dark:text-slate-400">
                      {b.models.length} {t.vehicle.modelsCount}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Model Combobox */}
          <div className="relative">
            <label
              htmlFor="vehicle-model"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              {t.vehicle.modelLabel}
            </label>
            <input
              id="vehicle-model"
              type="text"
              value={model}
              onChange={(e) => {
                setModel(e.target.value);
                setShowModelSuggestions(true);
              }}
              onFocus={() => {
                setShowModelSuggestions(true);
                ensureFreshCatalogOnRegister();
              }}
              onBlur={() => setTimeout(() => setShowModelSuggestions(false), 160)}
              placeholder={t.vehicle.modelPlaceholder}
              autoComplete="off"
              className={inputClass}
            />
            {showModelSuggestions && filteredModels.length > 0 && (
              <div className="absolute z-20 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg dark:border-slate-700 dark:bg-slate-800">
                {filteredModels.map((m, idx) => {
                  const brandName = 'brandName' in m ? (m as { brandName: string }).brandName : undefined;
                  return (
                    <button
                      key={`${m.model}-${idx}`}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelectModel(
                          m.model,
                          m.batteryCapacityKwh,
                          brandName
                        );
                      }}
                      className="flex w-full items-center justify-between gap-3 px-3.5 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      <span className="truncate font-medium text-slate-900 dark:text-slate-100">
                        {brandName ? `${brandName} ${m.model}` : m.model}
                      </span>
                      <span className="font-mono-tabular text-xs text-[var(--accent-text)] shrink-0">
                        {formatNumber(m.batteryCapacityKwh, 1, locale)} kWh
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Battery Capacity & Optional Fields */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="vehicle-capacity"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                {t.vehicle.capacityLabel}
              </label>
              <input
                id="vehicle-capacity"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={batteryCapacity}
                onChange={(e) => setBatteryCapacity(sanitizeDecimalInput(e.target.value))}
                placeholder="44.9"
                className={`${inputClass} font-mono-tabular`}
              />
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                {t.vehicle.capacityHint}
              </p>
            </div>

            <div>
              <label
                htmlFor="vehicle-nickname"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                {t.vehicle.nicknameLabel}
              </label>
              <input
                id="vehicle-nickname"
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder={t.vehicle.nicknamePlaceholder}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 dark:border-slate-800 sm:grid-cols-2">
            <div>
              <label
                htmlFor="vehicle-rate"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                {t.vehicle.rateLabel} ({currency}/kWh)
              </label>
              <input
                id="vehicle-rate"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={energyRate}
                onChange={(e) => setEnergyRate(sanitizeDecimalInput(e.target.value))}
                placeholder="0.85"
                className={`${inputClass} font-mono-tabular`}
              />
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                {t.vehicle.rateHint}
              </p>
            </div>

            <div>
              <label
                htmlFor="vehicle-odometer"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                {t.vehicle.odometerLabel}
              </label>
              <input
                id="vehicle-odometer"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="off"
                value={initialOdometer}
                onChange={(e) => setInitialOdometer(sanitizeIntegerInput(e.target.value))}
                placeholder="12500"
                className={`${inputClass} font-mono-tabular`}
              />
            </div>
          </div>

          {formError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
              {formError}
            </div>
          )}

          {savedNotice && (
            <div className="rounded-lg border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--accent-text)]">
              {savedNotice}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-1">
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
              {editingId ? t.vehicle.saveChanges : t.vehicle.saveVehicle}
            </button>
          </div>
        </form>
      </section>

      {/* Registered Vehicles List */}
      <section
        className={`min-w-0 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:col-span-5 ${sectionPad}`}
      >
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          {t.vehicle.registeredList} ({vehicles.length})
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {t.vehicle.registeredSubtitle}
        </p>

        {vehicles.length === 0 ? (
          <div className="mt-6 flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/50 px-4 py-12 text-center dark:border-slate-800 dark:bg-slate-800/40">
            <Car className="h-7 w-7 text-slate-400 dark:text-slate-500" />
            <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              {t.vehicle.emptyTitle}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {t.vehicle.emptyDesc}
            </p>
          </div>
        ) : (
          <div className="mt-5 divide-y divide-slate-100 dark:divide-slate-800">
            {vehicles.map((v) => {
              const isActive = v.id === activeVehicleId;
              return (
                <div key={v.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {v.brand} {v.model}
                        </h3>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono-tabular font-medium text-slate-700 dark:text-slate-200">
                          {formatNumber(v.batteryCapacityKwh, 1, locale)} kWh
                        </span>
                        {v.nickname && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{v.nickname}</span>
                          </>
                        )}
                        {v.energyRatePerKwh !== undefined && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular">
                              {formatCurrency(v.energyRatePerKwh, locale, currency)}/kWh
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(v)}
                        aria-label={`${t.common.edit} ${v.brand} ${v.model}`}
                        className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(v)}
                        aria-label={`${t.common.delete} ${v.brand} ${v.model}`}
                        className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-slate-500 dark:hover:bg-red-950/60 dark:hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() => onSelectVehicle(v.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] text-[var(--accent-text)]'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {isActive && <Check className="h-3.5 w-3.5 text-[var(--accent-text)]" />}
                      {isActive ? t.vehicle.activeBadge : t.vehicle.selectVehicle}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t.vehicle.deleteTitle}
        description={
          deleteTarget
            ? `"${deleteTarget.brand} ${deleteTarget.model}" — ${t.vehicle.deleteDesc}`
            : ''
        }
        confirmLabel={t.vehicle.deleteConfirm}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            if (editingId === deleteTarget.id) resetForm();
            onDeleteVehicle(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
};
