import React, { useEffect, useMemo, useState } from 'react';
import {
  BatteryCharging,
  Car,
  HardDriveDownload,
  LayoutDashboard,
  Plus,
  Route,
  WifiOff,
  Zap,
} from 'lucide-react';
import { BackupView } from './components/BackupView';
import { ChargesView } from './components/ChargesView';
import { DashboardView } from './components/DashboardView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { TripsView } from './components/TripsView';
import { VehicleView } from './components/VehicleView';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { AppData, ChargeLog, Trip, Vehicle } from './types/ev';
import {
  computeDashboardStats,
  formatNumber,
  recalculateVehicleCharges,
} from './utils/calculations';
import {
  createEmptyAppData,
  createSampleDemoData,
  loadAppData,
  saveAppData,
} from './utils/storage';

type TabKey = 'dashboard' | 'charges' | 'trips' | 'vehicle' | 'backup';

const NAV_ITEMS: Array<{
  key: TabKey;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { key: 'dashboard', label: 'Visão Geral', shortLabel: 'Início', icon: LayoutDashboard },
  { key: 'charges', label: 'Recargas', shortLabel: 'Recargas', icon: BatteryCharging },
  { key: 'trips', label: 'Viagens', shortLabel: 'Viagens', icon: Route },
  { key: 'vehicle', label: 'Meu Veículo', shortLabel: 'Veículo', icon: Car },
  { key: 'backup', label: 'Backup & Dados', shortLabel: 'Backup', icon: HardDriveDownload },
];

const TAB_TITLES: Record<TabKey, string> = {
  dashboard: 'Visão Geral',
  charges: 'Registro de Recargas',
  trips: 'Registro de Viagens',
  vehicle: 'Cadastro do Veículo',
  backup: 'Exportação e Backup',
};

export default function App() {
  const [appData, setAppData] = useState<AppData>(() => loadAppData());
  const [activeTab, setActiveTab] = useState<TabKey>('dashboard');
  const isOnline = useOnlineStatus();

  useEffect(() => {
    saveAppData(appData);
  }, [appData]);

  const activeVehicle = useMemo(
    () =>
      appData.vehicles.find((v) => v.id === appData.activeVehicleId) ||
      appData.vehicles[0],
    [appData.vehicles, appData.activeVehicleId]
  );

  const dashboardStats = useMemo(
    () =>
      computeDashboardStats(activeVehicle, appData.charges, appData.trips),
    [activeVehicle, appData.charges, appData.trips]
  );

  const handleSaveVehicle = (vehicle: Vehicle, isEdit: boolean) => {
    setAppData((prev) => {
      const nextVehicles = isEdit
        ? prev.vehicles.map((v) => (v.id === vehicle.id ? vehicle : v))
        : [...prev.vehicles, vehicle];
      const nextCharges = recalculateVehicleCharges(prev.charges, vehicle);
      return {
        ...prev,
        vehicles: nextVehicles,
        activeVehicleId: isEdit ? prev.activeVehicleId || vehicle.id : vehicle.id,
        charges: nextCharges,
      };
    });
  };

  const handleDeleteVehicle = (vehicleId: string) => {
    setAppData((prev) => {
      const nextVehicles = prev.vehicles.filter((v) => v.id !== vehicleId);
      const nextActiveId =
        prev.activeVehicleId === vehicleId
          ? nextVehicles[0]?.id ?? null
          : prev.activeVehicleId;
      return {
        ...prev,
        vehicles: nextVehicles,
        activeVehicleId: nextActiveId,
        charges: prev.charges.filter((c) => c.vehicleId !== vehicleId),
        trips: prev.trips.filter((t) => t.vehicleId !== vehicleId),
      };
    });
  };

  const handleSaveCharge = (charge: ChargeLog) => {
    setAppData((prev) => {
      const vehicle = prev.vehicles.find((v) => v.id === charge.vehicleId);
      const exists = prev.charges.some((c) => c.id === charge.id);
      const rawCharges = exists
        ? prev.charges.map((c) => (c.id === charge.id ? charge : c))
        : [...prev.charges, charge];
      const nextCharges = vehicle
        ? recalculateVehicleCharges(rawCharges, vehicle)
        : rawCharges;
      return {
        ...prev,
        charges: nextCharges,
      };
    });
  };

  const handleDeleteCharge = (chargeId: string) => {
    setAppData((prev) => {
      const target = prev.charges.find((c) => c.id === chargeId);
      const filtered = prev.charges.filter((c) => c.id !== chargeId);
      const vehicle = target
        ? prev.vehicles.find((v) => v.id === target.vehicleId)
        : undefined;
      const nextCharges = vehicle
        ? recalculateVehicleCharges(filtered, vehicle)
        : filtered;
      return {
        ...prev,
        charges: nextCharges,
      };
    });
  };

  const handleStartTrip = (trip: Trip) => {
    setAppData((prev) => ({
      ...prev,
      trips: [...prev.trips, trip],
    }));
  };

  const handleFinishTrip = (
    tripId: string,
    endOdometerKm: number,
    endBatteryPercent: number,
    endTimestamp: string
  ) => {
    setAppData((prev) => ({
      ...prev,
      trips: prev.trips.map((t) =>
        t.id === tripId
          ? {
              ...t,
              status: 'completed',
              endOdometerKm,
              endBatteryPercent,
              endTimestamp,
            }
          : t
      ),
    }));
  };

  const handleDeleteTrip = (tripId: string) => {
    setAppData((prev) => ({
      ...prev,
      trips: prev.trips.filter((t) => t.id !== tripId),
      charges: prev.charges.map((c) =>
        c.tripId === tripId ? { ...c, tripId: null } : c
      ),
    }));
  };

  const handleLoadDemo = () => {
    setAppData(createSampleDemoData());
  };

  const handleResetAllData = () => {
    setAppData(createEmptyAppData());
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-50 text-slate-900">
      <div className="flex min-h-screen w-full">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
          <div className="flex h-16 items-center gap-2.5 border-b border-slate-100 px-6">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-emerald-400">
              <Zap className="h-4 w-4 fill-current" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
              VoltLog
            </span>
          </div>

          <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Navegação principal">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveTab(item.key)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-emerald-400' : 'text-slate-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="space-y-3 border-t border-slate-100 p-4">
            {activeVehicle && (
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] font-medium text-slate-500">
                  Veículo ativo
                </p>
                <p className="mt-0.5 truncate text-xs font-semibold text-slate-900">
                  {activeVehicle.brand} {activeVehicle.model}
                </p>
                <p className="mt-0.5 font-mono-tabular text-[11px] text-slate-500">
                  Bateria: {formatNumber(activeVehicle.batteryCapacityKwh, 1)} kWh
                </p>
              </div>
            )}

            <PWAInstallButton />

            {!isOnline && (
              <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
                <WifiOff className="h-3.5 w-3.5 shrink-0" />
                <span>Modo offline ativo</span>
              </div>
            )}
          </div>
        </aside>

        {/* Main Content Viewport */}
        <div className="flex min-w-0 flex-1 flex-col pb-20 lg:pb-0">
          {/* Top Bar */}
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-emerald-400 lg:hidden">
                <Zap className="h-4 w-4 fill-current" />
              </div>
              <div className="min-w-0">
                <h1 className="truncate font-display text-base font-semibold text-slate-900 sm:text-lg">
                  {TAB_TITLES[activeTab]}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {appData.vehicles.length > 1 && (
                <select
                  aria-label="Selecionar veículo ativo"
                  value={activeVehicle?.id || ''}
                  onChange={(e) =>
                    setAppData((prev) => ({
                      ...prev,
                      activeVehicleId: e.target.value,
                    }))
                  }
                  className="hidden max-w-[200px] rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-emerald-600 focus:outline-none sm:block"
                >
                  {appData.vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.brand} {v.model}
                    </option>
                  ))}
                </select>
              )}

              {!isOnline && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 lg:hidden">
                  <WifiOff className="h-3.5 w-3.5" />
                  Offline
                </span>
              )}

              <button
                type="button"
                onClick={() =>
                  setActiveTab(activeVehicle ? 'charges' : 'vehicle')
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-emerald-700 whitespace-nowrap shrink-0 sm:px-4"
              >
                <Plus className="h-3.5 w-3.5" />
                {activeVehicle ? 'Nova Recarga' : 'Cadastrar Veículo'}
              </button>
            </div>
          </header>

          {/* Page Content */}
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
            {activeTab === 'dashboard' && (
              <DashboardView
                vehicles={appData.vehicles}
                activeVehicle={activeVehicle}
                charges={appData.charges}
                trips={appData.trips}
                stats={dashboardStats}
                onNavigate={setActiveTab}
                onLoadDemo={handleLoadDemo}
              />
            )}

            {activeTab === 'charges' && (
              <ChargesView
                activeVehicle={activeVehicle}
                charges={appData.charges}
                trips={appData.trips}
                onSaveCharge={handleSaveCharge}
                onDeleteCharge={handleDeleteCharge}
                onGoToVehicle={() => setActiveTab('vehicle')}
              />
            )}

            {activeTab === 'trips' && (
              <TripsView
                activeVehicle={activeVehicle}
                charges={appData.charges}
                trips={appData.trips}
                onStartTrip={handleStartTrip}
                onFinishTrip={handleFinishTrip}
                onDeleteTrip={handleDeleteTrip}
                onGoToCharges={() => setActiveTab('charges')}
                onGoToVehicle={() => setActiveTab('vehicle')}
              />
            )}

            {activeTab === 'vehicle' && (
              <VehicleView
                vehicles={appData.vehicles}
                activeVehicleId={activeVehicle?.id ?? null}
                onSelectVehicle={(id) =>
                  setAppData((prev) => ({ ...prev, activeVehicleId: id }))
                }
                onSaveVehicle={handleSaveVehicle}
                onDeleteVehicle={handleDeleteVehicle}
              />
            )}

            {activeTab === 'backup' && (
              <BackupView
                appData={appData}
                onReplaceAppData={(nextData) => setAppData(nextData)}
                onResetAllData={handleResetAllData}
              />
            )}
          </main>
        </div>
      </div>

      {/* Mobile Bottom Navigation (compact <= 60px to stay well under 15% viewport cap) */}
      <nav
        className="fixed right-0 bottom-0 left-0 z-30 flex h-14 items-center justify-around border-t border-slate-200 bg-white px-1 lg:hidden"
        aria-label="Navegação móvel"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setActiveTab(item.key)}
              className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-1 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                isActive ? 'text-emerald-700' : 'text-slate-500'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="max-w-full truncate">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
