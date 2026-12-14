import React, { useEffect, useMemo, useState } from 'react';
import {
  BatteryCharging,
  Car,
  Compass,
  HardDriveDownload,
  LayoutDashboard,
  Plus,
  Route,
  Settings,
  WifiOff,
  Zap,
} from 'lucide-react';
import { BackupView } from './components/BackupView';
import { ChargesView } from './components/ChargesView';
import { DashboardView } from './components/DashboardView';
import { InsightsView } from './components/InsightsView';
import { ProModal } from './components/ProModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SettingsModal } from './components/SettingsModal';
import { TripsView } from './components/TripsView';
import { VehicleView } from './components/VehicleView';
import { usePro } from './context/ProContext';
import { useSettings } from './context/SettingsContext';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import {
  ActiveChargeSession,
  AppData,
  ChargeLog,
  Trip,
  Vehicle,
} from './types/ev';
import { syncAndroidWidgetSummary } from './services/widgetSync';
import {
  computeDashboardStats,
  computeInsightsSummary,
  formatDateTime,
  formatNumber,
  getChargeAvgKwhPer100Km,
  recalculateVehicleCharges,
  sortChargesChronologically,
} from './utils/calculations';
import {
  createEmptyAppData,
  createSampleDemoData,
  loadAppData,
  saveAppData,
} from './utils/storage';

type TabKey = 'dashboard' | 'charges' | 'trips' | 'insights' | 'vehicle' | 'backup';

export default function App() {
  const { settings, t, locale } = useSettings();
  const { adBannerHeight } = usePro();
  const [appData, setAppData] = useState<AppData>(() => loadAppData());
  const [activeTab, setActiveTab] = useState<TabKey>('dashboard');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [openFinishChargeRequest, setOpenFinishChargeRequest] = useState(false);
  const isOnline = useOnlineStatus();

  const isCompact = settings.density === 'compact';

  const navItems: Array<{
    key: TabKey;
    label: string;
    shortLabel: string;
    icon: React.FC<{ className?: string }>;
  }> = [
    { key: 'dashboard', label: t.nav.dashboard, shortLabel: t.nav.dashboardShort, icon: LayoutDashboard },
    { key: 'charges', label: t.nav.charges, shortLabel: t.nav.charges, icon: BatteryCharging },
    { key: 'trips', label: t.nav.trips, shortLabel: t.nav.trips, icon: Route },
    { key: 'insights', label: t.nav.insights, shortLabel: t.nav.insights, icon: Compass },
    { key: 'vehicle', label: t.nav.vehicle, shortLabel: t.nav.vehicleShort, icon: Car },
    { key: 'backup', label: t.nav.backup, shortLabel: t.nav.backupShort, icon: HardDriveDownload },
  ];

  const tabTitles: Record<TabKey, string> = {
    dashboard: t.titles.dashboard,
    charges: t.titles.charges,
    trips: t.titles.trips,
    insights: t.titles.insights,
    vehicle: t.titles.vehicle,
    backup: t.titles.backup,
  };

  useEffect(() => {
    saveAppData(appData);
  }, [appData]);

  const activeVehicle = useMemo(
    () =>
      appData.vehicles.find((v) => v.id === appData.activeVehicleId) ||
      appData.vehicles[0],
    [appData.vehicles, appData.activeVehicleId]
  );

  const activeChargeSession = useMemo(
    () =>
      activeVehicle
        ? (appData.activeCharges || []).find(
            (ac) => ac.vehicleId === activeVehicle.id
          ) || null
        : null,
    [appData.activeCharges, activeVehicle]
  );

  const dashboardStats = useMemo(
    () =>
      computeDashboardStats(activeVehicle, appData.charges, appData.trips, locale),
    [activeVehicle, appData.charges, appData.trips, locale]
  );

  const insights = useMemo(
    () =>
      computeInsightsSummary(
        activeVehicle,
        appData.charges,
        appData.trips,
        settings.language
      ),
    [activeVehicle, appData.charges, appData.trips, settings.language]
  );

  useEffect(() => {
    if (!activeVehicle) {
      void syncAndroidWidgetSummary({
        vehicleName: t.widget.noVehicle,
        overallLabel: t.widget.overallLabel,
        overallValue: '—',
        lastChargeLabel: t.widget.lastChargeLabel,
        lastChargeDate: t.widget.noCharges,
        lastChargePartial: '—',
        statusBadge: t.widget.idleBadge,
        statusDetail: t.widget.idleDetail,
        isCharging: false,
      });
      return;
    }

    const vehicleCharges = sortChargesChronologically(
      appData.charges.filter((c) => c.vehicleId === activeVehicle.id)
    );
    const lastCharge =
      vehicleCharges.length > 0
        ? vehicleCharges[vehicleCharges.length - 1]
        : null;
    const lastPartialAvg = lastCharge
      ? getChargeAvgKwhPer100Km(lastCharge)
      : null;

    const overallValue =
      dashboardStats.avgKwhPer100Km !== null
        ? `${formatNumber(dashboardStats.avgKwhPer100Km, 1, locale)} kWh/100km`
        : '—';

    const lastChargeDate = lastCharge
      ? formatDateTime(lastCharge.timestamp, locale)
      : t.widget.noCharges;

    const lastChargePartial = !lastCharge
      ? '—'
      : lastPartialAvg !== null
      ? `${t.widget.partialPrefix} ${formatNumber(lastPartialAvg, 1, locale)} kWh/100km`
      : `${t.widget.partialPrefix} ${t.widget.baseLabel}`;

    const isCharging = Boolean(activeChargeSession);
    const statusBadge = isCharging
      ? t.widget.chargingBadge
      : t.widget.idleBadge;
    const statusDetail = activeChargeSession
      ? `${t.widget.chargingDetailPrefix} ${activeChargeSession.startPercent}% · ${formatNumber(activeChargeSession.odometerKm, 0, locale)} km`
      : t.widget.idleDetail;

    void syncAndroidWidgetSummary({
      vehicleName: `${activeVehicle.brand} ${activeVehicle.model}`,
      overallLabel: t.widget.overallLabel,
      overallValue,
      lastChargeLabel: t.widget.lastChargeLabel,
      lastChargeDate,
      lastChargePartial,
      statusBadge,
      statusDetail,
      isCharging,
    });
  }, [
    activeVehicle,
    appData.charges,
    activeChargeSession,
    dashboardStats.avgKwhPer100Km,
    locale,
    t,
  ]);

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
        activeCharges: (prev.activeCharges || []).filter(
          (ac) => ac.vehicleId !== vehicleId
        ),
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

  const handleStartChargeSession = (session: ActiveChargeSession) => {
    setAppData((prev) => {
      const existing = prev.activeCharges || [];
      if (existing.some((ac) => ac.vehicleId === session.vehicleId)) {
        return prev;
      }
      return {
        ...prev,
        activeCharges: [...existing, session],
      };
    });
  };

  const handleFinishChargeSession = (
    sessionId: string,
    finalCharge: ChargeLog
  ) => {
    setAppData((prev) => {
      const vehicle = prev.vehicles.find((v) => v.id === finalCharge.vehicleId);
      const rawCharges = [...prev.charges, finalCharge];
      const nextCharges = vehicle
        ? recalculateVehicleCharges(rawCharges, vehicle)
        : rawCharges;
      return {
        ...prev,
        charges: nextCharges,
        activeCharges: (prev.activeCharges || []).filter(
          (ac) => ac.id !== sessionId
        ),
      };
    });
  };

  const handleCancelChargeSession = (sessionId: string) => {
    setAppData((prev) => ({
      ...prev,
      activeCharges: (prev.activeCharges || []).filter(
        (ac) => ac.id !== sessionId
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
      activeCharges: (prev.activeCharges || []).map((ac) =>
        ac.tripId === tripId ? { ...ac, tripId: null } : ac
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
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="flex min-h-screen w-full">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:flex">
          <div className="flex h-16 items-center gap-2.5 border-b border-slate-100 px-6 dark:border-slate-800">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-solid)] text-[var(--accent-on-solid)]">
              <Zap className="h-4 w-4 fill-current" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0">
              VoltLog
            </span>
          </div>

          <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Main navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveTab(item.key)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive
                        ? 'text-[var(--accent-on-solid)]'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="space-y-3 border-t border-slate-100 p-4 dark:border-slate-800">
            {activeVehicle && (
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/50">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {t.header.activeVehicleLabel}
                </p>
                <p className="mt-0.5 truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {activeVehicle.brand} {activeVehicle.model}
                </p>
                <p className="mt-0.5 font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
                  {t.header.batteryLabel}: {formatNumber(activeVehicle.batteryCapacityKwh, 1, locale)} kWh
                </p>
              </div>
            )}

            <PWAInstallButton />

            {!isOnline && (
              <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-300">
                <WifiOff className="h-3.5 w-3.5 shrink-0" />
                <span>{t.header.offlineModeActive}</span>
              </div>
            )}
          </div>
        </aside>

        {/* Main Content Viewport */}
        <div
          className="flex min-w-0 flex-1 flex-col pb-20 lg:pb-0"
          style={
            adBannerHeight > 0
              ? { paddingBottom: `calc(5rem + ${adBannerHeight}px)` }
              : undefined
          }
        >
          {/* Top Bar */}
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs dark:border-slate-800 dark:bg-slate-900/95 sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-solid)] text-[var(--accent-on-solid)] lg:hidden">
                <Zap className="h-4 w-4 fill-current" />
              </div>
              <div className="min-w-0">
                <h1 className="truncate font-display text-base font-semibold text-slate-900 dark:text-slate-100 sm:text-lg">
                  {tabTitles[activeTab]}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {appData.vehicles.length > 1 && (
                <select
                  aria-label={t.header.selectVehicle}
                  value={activeVehicle?.id || ''}
                  onChange={(e) =>
                    setAppData((prev) => ({
                      ...prev,
                      activeVehicleId: e.target.value,
                    }))
                  }
                  className="hidden max-w-[200px] rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-[var(--accent-solid)] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:block"
                >
                  {appData.vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.brand} {v.model}
                    </option>
                  ))}
                </select>
              )}

              {!isOnline && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400 lg:hidden">
                  <WifiOff className="h-3.5 w-3.5" />
                  {t.header.offline}
                </span>
              )}

              <button
                type="button"
                onClick={() =>
                  setActiveTab(activeVehicle ? 'charges' : 'vehicle')
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-solid)] px-3 py-2 text-xs font-medium text-[var(--accent-on-solid)] transition-colors hover:bg-[var(--accent-solid-hover)] whitespace-nowrap shrink-0 sm:px-4"
              >
                {activeVehicle && activeChargeSession ? (
                  <>
                    <BatteryCharging className="h-3.5 w-3.5" />
                    {t.header.activeChargeBtn}
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" />
                    {activeVehicle ? t.header.newCharge : t.header.registerVehicle}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                aria-label={t.header.openSettings}
                title={t.header.openSettings}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-slate-100 shrink-0"
              >
                <Settings className="h-4 w-4" />
              </button>
            </div>
          </header>

          {/* Page Content */}
          <main
            className={`mx-auto w-full max-w-6xl flex-1 px-4 sm:px-8 ${
              isCompact ? 'py-4 sm:py-5' : 'py-6 sm:py-8'
            }`}
          >
            {activeTab === 'dashboard' && (
              <DashboardView
                vehicles={appData.vehicles}
                activeVehicle={activeVehicle}
                charges={appData.charges}
                trips={appData.trips}
                activeChargeSession={activeChargeSession}
                stats={dashboardStats}
                onNavigate={setActiveTab}
                onFinishActiveCharge={() => {
                  setOpenFinishChargeRequest(true);
                  setActiveTab('charges');
                }}
                onLoadDemo={handleLoadDemo}
              />
            )}

            {activeTab === 'charges' && (
              <ChargesView
                activeVehicle={activeVehicle}
                charges={appData.charges}
                trips={appData.trips}
                activeChargeSession={activeChargeSession}
                openFinishModalRequest={openFinishChargeRequest}
                onConsumeOpenFinishRequest={() =>
                  setOpenFinishChargeRequest(false)
                }
                onStartChargeSession={handleStartChargeSession}
                onFinishChargeSession={handleFinishChargeSession}
                onCancelChargeSession={handleCancelChargeSession}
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

            {activeTab === 'insights' && (
              <InsightsView
                activeVehicle={activeVehicle}
                insights={insights}
                suppressAd={settingsOpen}
                onNavigate={setActiveTab}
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

      {/* Solid Backdrop Dock for Native AdMob Banner (prevents content from scrolling visibly behind the ad) */}
      {adBannerHeight > 0 && (
        <div
          aria-hidden="true"
          className="fixed right-0 bottom-0 left-0 z-20 border-t border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-950 lg:hidden"
          style={{ height: `${adBannerHeight}px` }}
        />
      )}

      {/* Mobile Bottom Navigation */}
      <nav
        className="fixed right-0 bottom-0 left-0 z-30 flex h-14 items-center justify-around border-t border-slate-200 bg-white px-1 transition-[bottom] duration-150 dark:border-slate-800 dark:bg-slate-900 lg:hidden"
        style={adBannerHeight > 0 ? { bottom: `${adBannerHeight}px` } : undefined}
        aria-label="Mobile navigation"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setActiveTab(item.key)}
              className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-0.5 py-1 text-[10px] font-medium transition-colors whitespace-nowrap sm:text-[11px] ${
                isActive
                  ? 'text-[var(--accent-text)]'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="max-w-full truncate">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <ProModal />
    </div>
  );
}
