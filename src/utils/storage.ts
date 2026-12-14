import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { ActiveChargeSession, AppData, ChargeLog, Trip, Vehicle } from '../types/ev';
import {
  CHARGE_TYPE_LABELS,
  getChargeAvgKwhPer100Km,
  recalculateVehicleCharges,
} from './calculations';

const STORAGE_KEY = 'voltlog_app_data_v1';

export function createEmptyAppData(): AppData {
  return {
    version: 1,
    vehicles: [],
    activeVehicleId: null,
    charges: [],
    trips: [],
    activeCharges: [],
    updatedAt: new Date().toISOString(),
  };
}

export function loadAppData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyAppData();
    const parsed = JSON.parse(raw) as Partial<AppData>;
    if (!parsed || !Array.isArray(parsed.vehicles)) {
      return createEmptyAppData();
    }
    const vehicles = parsed.vehicles as Vehicle[];
    let charges = Array.isArray(parsed.charges) ? (parsed.charges as ChargeLog[]) : [];
    const trips = Array.isArray(parsed.trips) ? (parsed.trips as Trip[]) : [];
    const activeCharges = Array.isArray(parsed.activeCharges)
      ? (parsed.activeCharges as ActiveChargeSession[])
      : [];
    const activeVehicleId =
      parsed.activeVehicleId && vehicles.some((v) => v.id === parsed.activeVehicleId)
        ? parsed.activeVehicleId
        : vehicles[0]?.id ?? null;

    for (const v of vehicles) {
      charges = recalculateVehicleCharges(charges, v);
    }

    return {
      version: 1,
      vehicles,
      activeVehicleId,
      charges,
      trips,
      activeCharges,
      updatedAt: parsed.updatedAt || new Date().toISOString(),
    };
  } catch {
    return createEmptyAppData();
  }
}

export function saveAppData(data: AppData): void {
  const payload: AppData = {
    ...data,
    version: 1,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export function parseAndValidateBackup(rawText: string): AppData {
  const parsed = JSON.parse(rawText) as Partial<AppData>;
  if (
    !parsed ||
    typeof parsed !== 'object' ||
    !Array.isArray(parsed.vehicles) ||
    !Array.isArray(parsed.charges) ||
    !Array.isArray(parsed.trips)
  ) {
    throw new Error(
      'Arquivo de backup inválido. Verifique se o JSON foi exportado pelo VoltLog.'
    );
  }

  for (const v of parsed.vehicles) {
    if (!v.id || !v.brand || !v.model || typeof v.batteryCapacityKwh !== 'number') {
      throw new Error('Dados de veículo inválidos no arquivo de backup.');
    }
  }

  let normalizedCharges = parsed.charges as ChargeLog[];
  for (const v of parsed.vehicles) {
    normalizedCharges = recalculateVehicleCharges(normalizedCharges, v);
  }

  const activeVehicleId =
    parsed.activeVehicleId &&
    parsed.vehicles.some((v) => v.id === parsed.activeVehicleId)
      ? parsed.activeVehicleId
      : parsed.vehicles[0]?.id ?? null;

  const activeCharges = Array.isArray(parsed.activeCharges)
    ? (parsed.activeCharges as ActiveChargeSession[]).filter(
        (ac) =>
          ac &&
          typeof ac.id === 'string' &&
          typeof ac.vehicleId === 'string' &&
          typeof ac.odometerKm === 'number' &&
          typeof ac.startPercent === 'number'
      )
    : [];

  return {
    version: 1,
    vehicles: parsed.vehicles,
    activeVehicleId,
    charges: normalizedCharges,
    trips: parsed.trips,
    activeCharges,
    updatedAt: new Date().toISOString(),
  };
}

export async function downloadFile(
  filename: string,
  content: string,
  mimeType: string
): Promise<boolean> {
  if (
    typeof window !== 'undefined' &&
    Capacitor.isNativePlatform() &&
    Capacitor.getPlatform() === 'android'
  ) {
    const written = await Filesystem.writeFile({
      path: filename,
      data: content,
      directory: Directory.Cache,
      encoding: Encoding.UTF8,
    });
    try {
      await Share.share({
        title: filename,
        url: written.uri,
        dialogTitle: filename,
      });
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message.toLowerCase() : '';
      if (msg.includes('cancel')) {
        return false;
      }
      throw err;
    }
  }

  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return true;
}

export async function exportBackupJson(data: AppData): Promise<boolean> {
  const dateStamp = new Date().toISOString().slice(0, 10);
  return downloadFile(
    `voltlog-backup-${dateStamp}.json`,
    JSON.stringify(data, null, 2),
    'application/json;charset=utf-8'
  );
}

export async function exportChargesCsv(
  charges: ChargeLog[],
  vehicles: Vehicle[],
  trips: Trip[]
): Promise<boolean> {
  const vehicleMap = new Map(vehicles.map((v) => [v.id, v]));
  const tripMap = new Map(trips.map((t) => [t.id, t]));

  const headers = [
    'Data/Hora',
    'Veículo',
    'Odômetro (km)',
    'Bateria Início (%)',
    'Bateria Fim (%)',
    'kWh Adicionados',
    'kWh Consumidos desde Última',
    'Distância desde Última (km)',
    'Consumo Médio (kWh/100km)',
    'Tipo Carregador',
    'Custo (R$)',
    'Viagem Vinculada',
    'Local',
    'Observações',
  ];

  const escapeCsv = (val: string | number | null | undefined): string => {
    const str = val === null || val === undefined ? '' : String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = charges.map((c) => {
    const v = vehicleMap.get(c.vehicleId);
    const t = c.tripId ? tripMap.get(c.tripId) : undefined;
    const avg100Km = getChargeAvgKwhPer100Km(c);
    return [
      c.timestamp,
      v ? `${v.brand} ${v.model}` : c.vehicleId,
      c.odometerKm,
      c.startPercent,
      c.endPercent,
      c.kwhAdded,
      c.kwhConsumedSinceLast ?? '',
      c.distanceSinceLastKm ?? '',
      avg100Km ?? '',
      c.chargeType ? CHARGE_TYPE_LABELS[c.chargeType] : '',
      c.cost ?? '',
      t ? t.title : '',
      c.location ?? '',
      c.notes ?? '',
    ]
      .map(escapeCsv)
      .join(',');
  });

  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
  const dateStamp = new Date().toISOString().slice(0, 10);
  return downloadFile(
    `voltlog-recargas-${dateStamp}.csv`,
    csvContent,
    'text/csv;charset=utf-8'
  );
}

export function createSampleDemoData(): AppData {
  const vehicleId = 'veh-byd-dolphin-demo';
  const vehicle: Vehicle = {
    id: vehicleId,
    brand: 'BYD',
    model: 'Dolphin GS',
    batteryCapacityKwh: 44.9,
    nickname: 'Dolphin Dia a Dia',
    energyRatePerKwh: 0.85,
    initialOdometerKm: 12000,
    createdAt: new Date(Date.now() - 160 * 86400000).toISOString(),
  };

  const now = new Date();
  const makeDate = (monthsAgo: number, day: number, hour = 19) => {
    const safeDay = monthsAgo === 0 ? Math.min(day, Math.max(1, now.getDate())) : day;
    const d = new Date(now.getFullYear(), now.getMonth() - monthsAgo, safeDay, hour, 30);
    return d.toISOString();
  };

  const tripId = 'trip-litoral-demo';
  const trips: Trip[] = [
    {
      id: tripId,
      vehicleId,
      title: 'Viagem Fim de Semana — Litoral',
      status: 'completed',
      startTimestamp: makeDate(0, 2, 8),
      startOdometerKm: 16210,
      startBatteryPercent: 95,
      endTimestamp: makeDate(0, 4, 18),
      endOdometerKm: 16640,
      endBatteryPercent: 28,
      notes: 'Subida da serra com ar-condicionado ligado.',
    },
  ];

  const rawCharges: ChargeLog[] = [
    {
      id: 'chg-1',
      vehicleId,
      timestamp: makeDate(5, 10),
      odometerKm: 12000,
      startPercent: 25,
      endPercent: 90,
      kwhAdded: 0,
      kwhConsumedSinceLast: null,
      distanceSinceLastKm: null,
      consumedPercentSinceLast: null,
      chargeType: 'wallbox',
      cost: 24.8,
      location: 'Garagem Residencial',
    },
    {
      id: 'chg-2',
      vehicleId,
      timestamp: makeDate(5, 24),
      odometerKm: 12360,
      startPercent: 18,
      endPercent: 95,
      kwhAdded: 0,
      kwhConsumedSinceLast: null,
      distanceSinceLastKm: null,
      consumedPercentSinceLast: null,
      chargeType: 'ac_home',
      cost: 29.4,
      location: 'Garagem Residencial',
    },
    {
      id: 'chg-3',
      vehicleId,
      timestamp: makeDate(4, 14),
      odometerKm: 13120,
      startPercent: 20,
      endPercent: 90,
      kwhAdded: 0,
      kwhConsumedSinceLast: null,
      distanceSinceLastKm: null,
      consumedPercentSinceLast: null,
      chargeType: 'wallbox',
      cost: 26.7,
      location: 'Garagem Residencial',
    },
    {
      id: 'chg-4',
      vehicleId,
      timestamp: makeDate(3, 18),
      odometerKm: 14080,
      startPercent: 15,
      endPercent: 100,
      kwhAdded: 0,
      kwhConsumedSinceLast: null,
      distanceSinceLastKm: null,
      consumedPercentSinceLast: null,
      chargeType: 'dc_fast',
      cost: 76.3,
      location: 'Eletroposto Rodovia',
    },
    {
      id: 'chg-5',
      vehicleId,
      timestamp: makeDate(2, 16),
      odometerKm: 15020,
      startPercent: 22,
      endPercent: 92,
      kwhAdded: 0,
      kwhConsumedSinceLast: null,
      distanceSinceLastKm: null,
      consumedPercentSinceLast: null,
      chargeType: 'wallbox',
      cost: 26.7,
      location: 'Garagem Residencial',
    },
    {
      id: 'chg-6',
      vehicleId,
      timestamp: makeDate(1, 15),
      odometerKm: 15950,
      startPercent: 19,
      endPercent: 95,
      kwhAdded: 0,
      kwhConsumedSinceLast: null,
      distanceSinceLastKm: null,
      consumedPercentSinceLast: null,
      chargeType: 'wallbox',
      cost: 29.0,
      location: 'Garagem Residencial',
    },
    {
      id: 'chg-7',
      vehicleId,
      timestamp: makeDate(0, 3, 14),
      odometerKm: 16425,
      startPercent: 22,
      endPercent: 85,
      kwhAdded: 0,
      kwhConsumedSinceLast: null,
      distanceSinceLastKm: null,
      consumedPercentSinceLast: null,
      tripId,
      chargeType: 'dc_fast',
      cost: 62.2,
      location: 'Carga Rápida Litoral',
    },
  ];

  const charges = recalculateVehicleCharges(rawCharges, vehicle);

  return {
    version: 1,
    vehicles: [vehicle],
    activeVehicleId: vehicleId,
    charges,
    trips,
    activeCharges: [],
    updatedAt: new Date().toISOString(),
  };
}
