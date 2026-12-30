import {
  ChargeEventSummary,
  ChargeLog,
  ChargeType,
  ConfidenceLevel,
  DashboardStats,
  InsightsSummary,
  MonthlyStat,
  RangeBucketKey,
  RangeBucketStat,
  Trip,
  TripComputedMetrics,
  TripPlanPrediction,
  Vehicle,
} from '../types/ev';
import { AppLanguage, CurrencyCode } from './settings';

export const CHARGE_TYPE_LABELS: Record<ChargeType, string> = {
  ac_home: 'Residencial (AC)',
  wallbox: 'Wallbox (AC)',
  dc_fast: 'Eletroposto (DC)',
  free: 'Gratuito',
  other: 'Outro',
};

export function roundTo(value: number, decimals = 2): number {
  const factor = Math.pow(10, decimals);
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function sanitizeDecimalInput(raw: string): string {
  const cleaned = raw.replace(/[^\d.,]/g, '');
  let hasSeparator = false;
  let result = '';
  for (const ch of cleaned) {
    if (ch === '.' || ch === ',') {
      if (!hasSeparator) {
        result += ch;
        hasSeparator = true;
      }
    } else {
      result += ch;
    }
  }
  return result;
}

export function sanitizeIntegerInput(raw: string): string {
  return raw.replace(/\D/g, '');
}

export function formatNumber(
  value: number | null | undefined,
  decimals = 2,
  locale = 'pt-BR'
): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '—';
  }
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatCurrency(
  value: number | null | undefined,
  locale = 'pt-BR',
  currency: CurrencyCode = 'BRL'
): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '—';
  }
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(value);
}

export function formatDateTime(iso: string, locale = 'pt-BR'): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatShortDate(iso: string, locale = 'pt-BR'): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function sortChargesChronologically(charges: ChargeLog[]): ChargeLog[] {
  return [...charges].sort((a, b) => {
    const timeDiff = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
    if (timeDiff !== 0) return timeDiff;
    return a.odometerKm - b.odometerKm;
  });
}

/**
 * Recalculates derived metrics (kwhAdded, kwhConsumedSinceLast, distanceSinceLastKm)
 * for all charges of a specific vehicle, sorted chronologically.
 */
export function recalculateVehicleCharges(
  allCharges: ChargeLog[],
  vehicle: Vehicle
): ChargeLog[] {
  const vehicleCharges = sortChargesChronologically(
    allCharges.filter((c) => c.vehicleId === vehicle.id)
  );
  const otherCharges = allCharges.filter((c) => c.vehicleId !== vehicle.id);

  const updatedVehicleCharges: ChargeLog[] = vehicleCharges.map((charge, index) => {
    const addedPercent = Math.max(0, charge.endPercent - charge.startPercent);
    const kwhAdded = roundTo((addedPercent / 100) * vehicle.batteryCapacityKwh, 2);

    if (index === 0 || charge.skipPreviousInterval) {
      return {
        ...charge,
        kwhAdded,
        kwhConsumedSinceLast: null,
        distanceSinceLastKm: null,
        consumedPercentSinceLast: null,
      };
    }

    const prev = vehicleCharges[index - 1];
    const distanceDiff = charge.odometerKm - prev.odometerKm;
    const distanceSinceLastKm = distanceDiff >= 0 ? roundTo(distanceDiff, 1) : null;

    const consumedPercentRaw = prev.endPercent - charge.startPercent;
    const consumedPercentSinceLast =
      consumedPercentRaw >= 0 ? roundTo(consumedPercentRaw, 1) : 0;
    const kwhConsumedSinceLast = roundTo(
      (consumedPercentSinceLast / 100) * vehicle.batteryCapacityKwh,
      2
    );

    return {
      ...charge,
      kwhAdded,
      kwhConsumedSinceLast,
      distanceSinceLastKm,
      consumedPercentSinceLast,
    };
  });

  return [...otherCharges, ...updatedVehicleCharges];
}

export function getChargeAvgKwhPer100Km(charge: {
  skipPreviousInterval?: boolean;
  kwhConsumedSinceLast: number | null;
  distanceSinceLastKm: number | null;
}): number | null {
  if (
    charge.skipPreviousInterval ||
    charge.kwhConsumedSinceLast === null ||
    charge.distanceSinceLastKm === null ||
    charge.distanceSinceLastKm <= 0
  ) {
    return null;
  }
  return roundTo(
    (charge.kwhConsumedSinceLast / charge.distanceSinceLastKm) * 100,
    1
  );
}

export interface ChargeIntervalAnomaly {
  reason: 'battery_not_lower' | 'low_consumption';
  distanceKm: number;
  consumedKwh: number;
  impliedKwhPer100Km: number | null;
}

export function detectAnomalousChargeInterval(params: {
  previousCharge: ChargeLog | null;
  newOdometerKm: number;
  newStartPercent: number;
  vehicle: Vehicle;
  existingCharges: ChargeLog[];
  completedTrips: Trip[];
  excludeChargeId?: string | null;
}): ChargeIntervalAnomaly | null {
  const {
    previousCharge,
    newOdometerKm,
    newStartPercent,
    vehicle,
    existingCharges,
    completedTrips,
    excludeChargeId,
  } = params;

  if (!previousCharge || vehicle.batteryCapacityKwh <= 0) {
    return null;
  }

  const distanceKm = roundTo(newOdometerKm - previousCharge.odometerKm, 1);
  if (distanceKm < 10) {
    return null;
  }

  const consumedPct = previousCharge.endPercent - newStartPercent;
  const consumedKwh = roundTo(
    (Math.max(0, consumedPct) / 100) * vehicle.batteryCapacityKwh,
    2
  );

  // Case 1: Battery stayed the same or went up after driving >= 10 km
  if (newStartPercent >= previousCharge.endPercent) {
    return {
      reason: 'battery_not_lower',
      distanceKm,
      consumedKwh: 0,
      impliedKwhPer100Km: 0,
    };
  }

  const impliedKwhPer100Km = roundTo((consumedKwh / distanceKm) * 100, 1);

  // Compute historical baseline (kWh/km) excluding the edited charge and skipped intervals
  let histConsumed = 0;
  let histDistance = 0;
  for (const c of existingCharges) {
    if (excludeChargeId && c.id === excludeChargeId) continue;
    if (
      !c.skipPreviousInterval &&
      c.distanceSinceLastKm !== null &&
      c.distanceSinceLastKm > 0 &&
      c.kwhConsumedSinceLast !== null &&
      c.kwhConsumedSinceLast > 0
    ) {
      histConsumed += c.kwhConsumedSinceLast;
      histDistance += c.distanceSinceLastKm;
    }
  }

  if (histDistance <= 0) {
    for (const t of completedTrips) {
      if (t.status !== 'completed') continue;
      const m = computeTripMetrics(t, vehicle, existingCharges);
      if (
        m.distanceKm !== null &&
        m.distanceKm > 0 &&
        m.totalConsumedKwh !== null &&
        m.totalConsumedKwh > 0
      ) {
        histConsumed += m.totalConsumedKwh;
        histDistance += m.distanceKm;
      }
    }
  }

  // Case 2a: Physically implausible ultra-low consumption over >= 30 km (< 7.5 kWh/100km ≈ > 13.3 km/kWh)
  if (distanceKm >= 30 && impliedKwhPer100Km < 7.5) {
    return {
      reason: 'low_consumption',
      distanceKm,
      consumedKwh,
      impliedKwhPer100Km,
    };
  }

  // Case 2b: Much lower consumption than vehicle's own historical average (< 48% of expected over >= 60 km)
  if (histDistance >= 40 && histConsumed > 0 && distanceKm >= 60) {
    const baselineKwhPerKm = histConsumed / histDistance;
    const expectedKwh = distanceKm * baselineKwhPerKm;
    if (consumedKwh < expectedKwh * 0.48) {
      return {
        reason: 'low_consumption',
        distanceKm,
        consumedKwh,
        impliedKwhPer100Km,
      };
    }
  }

  return null;
}

export function computeTripMetrics(
  trip: Trip,
  vehicle: Vehicle | undefined,
  charges: ChargeLog[]
): TripComputedMetrics {
  const linkedCharges = sortChargesChronologically(
    charges.filter((c) => c.tripId === trip.id)
  );
  const totalAddedKwh = roundTo(
    linkedCharges.reduce((sum, c) => sum + c.kwhAdded, 0),
    2
  );
  const totalChargeCost = roundTo(
    linkedCharges.reduce((sum, c) => sum + (c.cost ?? 0), 0),
    2
  );

  if (
    trip.status !== 'completed' ||
    trip.endOdometerKm === undefined ||
    trip.endBatteryPercent === undefined ||
    !vehicle
  ) {
    return {
      linkedCharges,
      totalAddedKwh,
      totalChargeCost,
      distanceKm: null,
      netBatteryKwh: null,
      totalConsumedKwh: null,
      kwhPerKm: null,
      kwhPer100Km: null,
      kmPerKwh: null,
    };
  }

  const distanceKm = Math.max(0, roundTo(trip.endOdometerKm - trip.startOdometerKm, 1));
  const netBatteryPercent = trip.startBatteryPercent - trip.endBatteryPercent;
  const netBatteryKwh = roundTo(
    (netBatteryPercent / 100) * vehicle.batteryCapacityKwh,
    2
  );
  const totalConsumedKwh = Math.max(0, roundTo(netBatteryKwh + totalAddedKwh, 2));

  const kwhPerKm = distanceKm > 0 ? roundTo(totalConsumedKwh / distanceKm, 3) : null;
  const kwhPer100Km =
    distanceKm > 0 ? roundTo((totalConsumedKwh / distanceKm) * 100, 2) : null;
  const kmPerKwh = totalConsumedKwh > 0 ? roundTo(distanceKm / totalConsumedKwh, 2) : null;

  return {
    linkedCharges,
    totalAddedKwh,
    totalChargeCost,
    distanceKm,
    netBatteryKwh,
    totalConsumedKwh,
    kwhPerKm,
    kwhPer100Km,
    kmPerKwh,
  };
}

export function computeDashboardStats(
  vehicle: Vehicle | undefined,
  allCharges: ChargeLog[],
  allTrips: Trip[],
  locale = 'pt-BR'
): DashboardStats {
  const charges = vehicle
    ? sortChargesChronologically(allCharges.filter((c) => c.vehicleId === vehicle.id))
    : [];
  const trips = vehicle
    ? allTrips.filter((t) => t.vehicleId === vehicle.id)
    : [];

  let intervalConsumedKwh = 0;
  let intervalDistanceKm = 0;

  for (const c of charges) {
    if (
      c.distanceSinceLastKm !== null &&
      c.distanceSinceLastKm > 0 &&
      c.kwhConsumedSinceLast !== null &&
      c.kwhConsumedSinceLast >= 0
    ) {
      intervalConsumedKwh += c.kwhConsumedSinceLast;
      intervalDistanceKm += c.distanceSinceLastKm;
    }
  }

  // Fallback to completed trips if no charge intervals exist yet
  let tripConsumedKwh = 0;
  let tripDistanceKm = 0;
  const completedTrips = trips.filter((t) => t.status === 'completed');
  for (const t of completedTrips) {
    const m = computeTripMetrics(t, vehicle, charges);
    if (m.distanceKm && m.distanceKm > 0 && m.totalConsumedKwh !== null) {
      tripConsumedKwh += m.totalConsumedKwh;
      tripDistanceKm += m.distanceKm;
    }
  }

  const effectiveConsumedForAvg =
    intervalDistanceKm > 0 ? intervalConsumedKwh : tripConsumedKwh;
  const effectiveDistanceForAvg =
    intervalDistanceKm > 0 ? intervalDistanceKm : tripDistanceKm;

  const avgKwhPerKm =
    effectiveDistanceForAvg > 0
      ? roundTo(effectiveConsumedForAvg / effectiveDistanceForAvg, 3)
      : null;
  const avgKwhPer100Km =
    effectiveDistanceForAvg > 0
      ? roundTo((effectiveConsumedForAvg / effectiveDistanceForAvg) * 100, 1)
      : null;
  const avgKmPerKwh =
    effectiveConsumedForAvg > 0
      ? roundTo(effectiveDistanceForAvg / effectiveConsumedForAvg, 2)
      : null;
  const hasBatteryAndEfficiency =
    Boolean(vehicle && vehicle.batteryCapacityKwh > 0) &&
    effectiveConsumedForAvg > 0 &&
    effectiveDistanceForAvg > 0;
  const kmPerPercent = hasBatteryAndEfficiency && vehicle
    ? roundTo(
        (vehicle.batteryCapacityKwh / 100) *
          (effectiveDistanceForAvg / effectiveConsumedForAvg),
        2
      )
    : null;
  const estimatedRangeKm = hasBatteryAndEfficiency && vehicle
    ? roundTo(
        vehicle.batteryCapacityKwh *
          (effectiveDistanceForAvg / effectiveConsumedForAvg),
        0
      )
    : null;

  const totalAddedKwh = roundTo(
    charges.reduce((sum, c) => sum + c.kwhAdded, 0),
    2
  );
  const totalConsumedKwh = roundTo(
    intervalConsumedKwh > 0 ? intervalConsumedKwh : tripConsumedKwh,
    2
  );
  const totalDistanceKm = roundTo(
    intervalDistanceKm > 0 ? intervalDistanceKm : tripDistanceKm,
    1
  );
  const totalCost = roundTo(
    charges.reduce((sum, c) => sum + (c.cost ?? 0), 0),
    2
  );
  const avgCostPer100Km =
    totalDistanceKm > 0 && totalCost > 0
      ? roundTo((totalCost / totalDistanceKm) * 100, 2)
      : null;

  // Build last 12 months window (last 6 months is the trailing slice)
  const now = new Date();
  const monthsMap = new Map<string, MonthlyStat>();
  const last12Months: MonthlyStat[] = [];

  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const shortMonth = new Intl.DateTimeFormat(locale, { month: 'short' })
      .format(d)
      .replace('.', '');
    const fullLabel = new Intl.DateTimeFormat(locale, {
      month: 'long',
      year: 'numeric',
    }).format(d);

    const stat: MonthlyStat = {
      monthKey,
      label: shortMonth.charAt(0).toUpperCase() + shortMonth.slice(1),
      fullLabel: fullLabel.charAt(0).toUpperCase() + fullLabel.slice(1),
      consumedKwh: 0,
      addedKwh: 0,
      distanceKm: 0,
      sessionsCount: 0,
      totalCost: 0,
    };
    monthsMap.set(monthKey, stat);
    last12Months.push(stat);
  }

  for (const c of charges) {
    const d = new Date(c.timestamp);
    if (Number.isNaN(d.getTime())) continue;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const entry = monthsMap.get(key);
    if (entry) {
      entry.addedKwh = roundTo(entry.addedKwh + c.kwhAdded, 2);
      entry.consumedKwh = roundTo(
        entry.consumedKwh + (c.kwhConsumedSinceLast ?? 0),
        2
      );
      entry.distanceKm = roundTo(
        entry.distanceKm + (c.distanceSinceLastKm ?? 0),
        1
      );
      entry.sessionsCount += 1;
      entry.totalCost = roundTo(entry.totalCost + (c.cost ?? 0), 2);
    }
  }

  // If no charge consumption in a month, check completed trips in that month
  if (intervalConsumedKwh === 0 && completedTrips.length > 0) {
    for (const t of completedTrips) {
      const d = new Date(t.endTimestamp || t.startTimestamp);
      if (Number.isNaN(d.getTime())) continue;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const entry = monthsMap.get(key);
      if (entry) {
        const m = computeTripMetrics(t, vehicle, charges);
        entry.consumedKwh = roundTo(entry.consumedKwh + (m.totalConsumedKwh ?? 0), 2);
        entry.distanceKm = roundTo(entry.distanceKm + (m.distanceKm ?? 0), 1);
      }
    }
  }

  const last6Months = last12Months.slice(-6);

  const activeMonths = last6Months.filter(
    (m) => m.consumedKwh > 0 || m.addedKwh > 0
  );
  const avgMonthlyConsumedKwh =
    activeMonths.length > 0
      ? roundTo(
          activeMonths.reduce((s, m) => s + m.consumedKwh, 0) / activeMonths.length,
          1
        )
      : 0;

  // Charge type breakdown
  const breakdownMap = new Map<ChargeType, { kwhAdded: number; count: number }>();
  for (const c of charges) {
    const type: ChargeType = c.chargeType || 'other';
    const current = breakdownMap.get(type) || { kwhAdded: 0, count: 0 };
    current.kwhAdded = roundTo(current.kwhAdded + c.kwhAdded, 2);
    current.count += 1;
    breakdownMap.set(type, current);
  }
  const chargeTypeBreakdown = Array.from(breakdownMap.entries())
    .map(([type, data]) => ({
      type,
      label: CHARGE_TYPE_LABELS[type],
      kwhAdded: data.kwhAdded,
      count: data.count,
    }))
    .sort((a, b) => b.kwhAdded - a.kwhAdded);

  return {
    avgKwhPerKm,
    avgKwhPer100Km,
    avgKmPerKwh,
    kmPerPercent,
    estimatedRangeKm,
    avgMonthlyConsumedKwh,
    totalConsumedKwh,
    totalAddedKwh,
    totalDistanceKm,
    totalChargesCount: charges.length,
    completedTripsCount: completedTrips.length,
    totalCost,
    avgCostPer100Km,
    last6Months,
    last12Months,
    chargeTypeBreakdown,
  };
}

function getBucketKeyForDistance(distanceKm: number): RangeBucketKey {
  if (distanceKm <= 100) return 'up_to_100';
  if (distanceKm <= 200) return '100_to_200';
  return 'over_200';
}

function getConfidence(
  totalSamples: number,
  language: AppLanguage
): {
  level: ConfidenceLevel;
  label: string;
} {
  const labels: Record<AppLanguage, Record<ConfidenceLevel, string>> = {
    'pt-BR': {
      insufficient: 'Sem base histórica ainda',
      low: 'Precisão inicial (poucos registros)',
      medium: 'Precisão moderada',
      high: 'Base histórica consistente',
    },
    en: {
      insufficient: 'No historical baseline yet',
      low: 'Initial accuracy (few records)',
      medium: 'Moderate accuracy',
      high: 'Consistent historical baseline',
    },
    es: {
      insufficient: 'Sin base histórica aún',
      low: 'Precisión inicial (pocos registros)',
      medium: 'Precisión moderada',
      high: 'Base histórica sólida',
    },
  };

  if (totalSamples === 0) {
    return { level: 'insufficient', label: labels[language].insufficient };
  }
  if (totalSamples <= 3) {
    return { level: 'low', label: labels[language].low };
  }
  if (totalSamples <= 9) {
    return { level: 'medium', label: labels[language].medium };
  }
  return { level: 'high', label: labels[language].high };
}

function getBucketDefinitions(language: AppLanguage): Array<{
  key: RangeBucketKey;
  label: string;
  description: string;
}> {
  if (language === 'en') {
    return [
      {
        key: 'up_to_100',
        label: 'Trips up to 100 km',
        description: 'Short & regional drives',
      },
      {
        key: '100_to_200',
        label: 'Trips from 100 to 200 km',
        description: 'Medium distance / highway',
      },
      {
        key: 'over_200',
        label: 'Trips over 200 km',
        description: 'Long continuous highway',
      },
    ];
  }
  if (language === 'es') {
    return [
      {
        key: 'up_to_100',
        label: 'Viajes hasta 100 km',
        description: 'Trayectos cortos y regionales',
      },
      {
        key: '100_to_200',
        label: 'Viajes de 100 a 200 km',
        description: 'Media distancia / carretera',
      },
      {
        key: 'over_200',
        label: 'Viajes de más de 200 km',
        description: 'Larga distancia continua',
      },
    ];
  }
  return [
    {
      key: 'up_to_100',
      label: 'Viagens até 100 km',
      description: 'Trajetos curtos e regionais',
    },
    {
      key: '100_to_200',
      label: 'Viagens de 100 a 200 km',
      description: 'Média distância / rodovia',
    },
    {
      key: 'over_200',
      label: 'Viagens acima de 200 km',
      description: 'Longa distância contínua',
    },
  ];
}

function calcDaysAgo(iso: string): number {
  const then = new Date(iso);
  if (Number.isNaN(then.getTime())) return 0;
  const now = new Date();
  const thenDay = new Date(
    then.getFullYear(),
    then.getMonth(),
    then.getDate()
  ).getTime();
  const nowDay = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).getTime();
  return Math.max(0, Math.round((nowDay - thenDay) / 86400000));
}

export function computeInsightsSummary(
  vehicle: Vehicle | undefined,
  allCharges: ChargeLog[],
  allTrips: Trip[],
  language: AppLanguage = 'pt-BR'
): InsightsSummary {
  if (!vehicle) {
    return {
      generalRangeKm: null,
      safeGeneralRangeKm: null,
      latestBatteryPercent: null,
      estimatedRemainingKm: null,
      basisChargesCount: 0,
      basisTripsCount: 0,
      confidenceLevel: 'insufficient',
      confidenceLabel: getConfidence(0, language).label,
      tripBuckets: [],
      dailyAvgKwhPer100Km: null,
      tripAvgKwhPer100Km: null,
      bestTrip: null,
      highestTrip: null,
      totalChargesCount: 0,
      monthsTrackedCount: 0,
      avgChargesPerMonth: null,
      avgChargePercentAdded: null,
      avgChargeStartPercent: null,
      avgChargeEndPercent: null,
      lastBmsCalibrationCharge: null,
      lastFullCharge100: null,
    };
  }

  const charges = sortChargesChronologically(
    allCharges.filter((c) => c.vehicleId === vehicle.id)
  );
  const completedTrips = allTrips.filter(
    (t) => t.vehicleId === vehicle.id && t.status === 'completed'
  );

  // Overall interval stats
  let validChargesCount = 0;
  let allIntervalConsumed = 0;
  let allIntervalDist = 0;
  let dailyConsumed = 0;
  let dailyDist = 0;

  for (const c of charges) {
    if (
      c.distanceSinceLastKm !== null &&
      c.distanceSinceLastKm > 0 &&
      c.kwhConsumedSinceLast !== null &&
      c.kwhConsumedSinceLast > 0
    ) {
      validChargesCount += 1;
      allIntervalConsumed += c.kwhConsumedSinceLast;
      allIntervalDist += c.distanceSinceLastKm;
      if (!c.tripId) {
        dailyConsumed += c.kwhConsumedSinceLast;
        dailyDist += c.distanceSinceLastKm;
      }
    }
  }

  // Trip buckets & overall trip stats
  const bucketDefs = getBucketDefinitions(language);

  const bucketAcc = new Map<
    RangeBucketKey,
    { count: number; consumed: number; distance: number }
  >(
    bucketDefs.map((b) => [b.key, { count: 0, consumed: 0, distance: 0 }])
  );

  let totalTripsConsumed = 0;
  let totalTripsDistance = 0;
  let validTripsCount = 0;
  let bestTrip: { title: string; kwhPer100Km: number; distanceKm: number } | null =
    null;
  let highestTrip: {
    title: string;
    kwhPer100Km: number;
    distanceKm: number;
  } | null = null;

  for (const t of completedTrips) {
    const m = computeTripMetrics(t, vehicle, charges);
    if (
      m.distanceKm !== null &&
      m.distanceKm > 0 &&
      m.totalConsumedKwh !== null &&
      m.totalConsumedKwh > 0 &&
      m.kwhPer100Km !== null
    ) {
      validTripsCount += 1;
      totalTripsConsumed += m.totalConsumedKwh;
      totalTripsDistance += m.distanceKm;

      const key = getBucketKeyForDistance(m.distanceKm);
      const entry = bucketAcc.get(key)!;
      entry.count += 1;
      entry.consumed += m.totalConsumedKwh;
      entry.distance += m.distanceKm;

      if (!bestTrip || m.kwhPer100Km < bestTrip.kwhPer100Km) {
        bestTrip = {
          title: t.title,
          kwhPer100Km: m.kwhPer100Km,
          distanceKm: m.distanceKm,
        };
      }
      if (!highestTrip || m.kwhPer100Km > highestTrip.kwhPer100Km) {
        highestTrip = {
          title: t.title,
          kwhPer100Km: m.kwhPer100Km,
          distanceKm: m.distanceKm,
        };
      }
    }
  }

  const tripBuckets: RangeBucketStat[] = bucketDefs.map((b) => {
    const acc = bucketAcc.get(b.key)!;
    if (acc.count === 0 || acc.consumed <= 0 || acc.distance <= 0) {
      return {
        key: b.key,
        label: b.label,
        description: b.description,
        tripsCount: 0,
        avgKwhPerKm: null,
        avgKwhPer100Km: null,
        avgKmPerKwh: null,
        estimatedRangeKm: null,
        safeRangeKm: null,
      };
    }
    const avgKwhPerKm = acc.consumed / acc.distance;
    const avgKwhPer100Km = roundTo(avgKwhPerKm * 100, 1);
    const avgKmPerKwh = roundTo(acc.distance / acc.consumed, 2);
    const estimatedRangeKm = roundTo(
      vehicle.batteryCapacityKwh / avgKwhPerKm,
      0
    );
    const safeRangeKm = roundTo(
      (vehicle.batteryCapacityKwh * 0.85) / avgKwhPerKm,
      0
    );

    return {
      key: b.key,
      label: b.label,
      description: b.description,
      tripsCount: acc.count,
      avgKwhPerKm: roundTo(avgKwhPerKm, 3),
      avgKwhPer100Km,
      avgKmPerKwh,
      estimatedRangeKm,
      safeRangeKm,
    };
  });

  const generalAvgKwhPerKm =
    allIntervalDist > 0 && allIntervalConsumed > 0
      ? allIntervalConsumed / allIntervalDist
      : totalTripsDistance > 0 && totalTripsConsumed > 0
      ? totalTripsConsumed / totalTripsDistance
      : null;

  const generalRangeKm =
    generalAvgKwhPerKm && generalAvgKwhPerKm > 0
      ? roundTo(vehicle.batteryCapacityKwh / generalAvgKwhPerKm, 0)
      : null;
  const safeGeneralRangeKm =
    generalAvgKwhPerKm && generalAvgKwhPerKm > 0
      ? roundTo((vehicle.batteryCapacityKwh * 0.85) / generalAvgKwhPerKm, 0)
      : null;

  // Determine latest recorded battery percentage by timestamp
  let latestBatteryPercent: number | null = null;
  let latestTimestamp = 0;

  if (charges.length > 0) {
    const lastCharge = charges[charges.length - 1];
    latestBatteryPercent = lastCharge.endPercent;
    latestTimestamp = new Date(lastCharge.timestamp).getTime();
  }
  for (const t of completedTrips) {
    const ts = new Date(t.endTimestamp || t.startTimestamp).getTime();
    if (ts >= latestTimestamp && t.endBatteryPercent !== undefined) {
      latestTimestamp = ts;
      latestBatteryPercent = t.endBatteryPercent;
    }
  }

  const estimatedRemainingKm =
    latestBatteryPercent !== null &&
    generalAvgKwhPerKm &&
    generalAvgKwhPerKm > 0
      ? roundTo(
          ((latestBatteryPercent / 100) * vehicle.batteryCapacityKwh) /
            generalAvgKwhPerKm,
          0
        )
      : null;

  const dailyAvgKwhPer100Km =
    dailyDist > 0 && dailyConsumed > 0
      ? roundTo((dailyConsumed / dailyDist) * 100, 1)
      : null;
  const tripAvgKwhPer100Km =
    totalTripsDistance > 0 && totalTripsConsumed > 0
      ? roundTo((totalTripsConsumed / totalTripsDistance) * 100, 1)
      : null;

  let monthsTrackedCount = 0;
  let avgChargesPerMonth: number | null = null;
  let avgChargePercentAdded: number | null = null;
  let avgChargeStartPercent: number | null = null;
  let avgChargeEndPercent: number | null = null;
  let lastBmsCalibrationCharge: ChargeEventSummary | null = null;
  let lastFullCharge100: ChargeEventSummary | null = null;

  if (charges.length > 0) {
    const firstDate = new Date(charges[0].timestamp);
    const lastDate = new Date(charges[charges.length - 1].timestamp);
    const now = new Date();
    const endDate = now.getTime() > lastDate.getTime() ? now : lastDate;

    if (!Number.isNaN(firstDate.getTime()) && !Number.isNaN(endDate.getTime())) {
      const monthDiff =
        (endDate.getFullYear() - firstDate.getFullYear()) * 12 +
        (endDate.getMonth() - firstDate.getMonth()) +
        1;
      monthsTrackedCount = Math.max(1, monthDiff);
    } else {
      monthsTrackedCount = 1;
    }
    avgChargesPerMonth = roundTo(charges.length / monthsTrackedCount, 1);

    const positiveCharges = charges.filter((c) => c.endPercent > c.startPercent);
    if (positiveCharges.length > 0) {
      const sumAdded = positiveCharges.reduce(
        (sum, c) => sum + (c.endPercent - c.startPercent),
        0
      );
      const sumStart = positiveCharges.reduce((sum, c) => sum + c.startPercent, 0);
      const sumEnd = positiveCharges.reduce((sum, c) => sum + c.endPercent, 0);
      avgChargePercentAdded = roundTo(sumAdded / positiveCharges.length, 1);
      avgChargeStartPercent = roundTo(sumStart / positiveCharges.length, 0);
      avgChargeEndPercent = roundTo(sumEnd / positiveCharges.length, 0);
    }

    for (let i = charges.length - 1; i >= 0; i--) {
      const c = charges[i];
      if (!lastFullCharge100 && c.endPercent >= 100) {
        lastFullCharge100 = {
          timestamp: c.timestamp,
          startPercent: c.startPercent,
          endPercent: c.endPercent,
          chargeType: c.chargeType,
          daysAgo: calcDaysAgo(c.timestamp),
        };
      }
      if (!lastBmsCalibrationCharge && c.startPercent < 10 && c.endPercent >= 100) {
        lastBmsCalibrationCharge = {
          timestamp: c.timestamp,
          startPercent: c.startPercent,
          endPercent: c.endPercent,
          chargeType: c.chargeType,
          daysAgo: calcDaysAgo(c.timestamp),
        };
      }
      if (lastFullCharge100 && lastBmsCalibrationCharge) break;
    }
  }

  const totalBasis = validChargesCount + validTripsCount;
  const { level, label } = getConfidence(totalBasis, language);

  return {
    generalRangeKm,
    safeGeneralRangeKm,
    latestBatteryPercent,
    estimatedRemainingKm,
    basisChargesCount: validChargesCount,
    basisTripsCount: validTripsCount,
    confidenceLevel: level,
    confidenceLabel: label,
    tripBuckets,
    dailyAvgKwhPer100Km,
    tripAvgKwhPer100Km,
    bestTrip,
    highestTrip:
      bestTrip && highestTrip && bestTrip.title !== highestTrip.title
        ? highestTrip
        : null,
    totalChargesCount: charges.length,
    monthsTrackedCount,
    avgChargesPerMonth,
    avgChargePercentAdded,
    avgChargeStartPercent,
    avgChargeEndPercent,
    lastBmsCalibrationCharge,
    lastFullCharge100,
  };
}

export function computeTripPlanPrediction(
  plannedDistanceKm: number,
  startBatteryPercent: number,
  safetyReservePercent: number,
  vehicle: Vehicle | undefined,
  allCharges: ChargeLog[],
  allTrips: Trip[],
  language: AppLanguage = 'pt-BR'
): TripPlanPrediction {
  const noDataDesc =
    language === 'en'
      ? 'Log at least 1 completed trip or 2 charging sessions to compute predictions from your real-world consumption.'
      : language === 'es'
      ? 'Registra al menos 1 viaje finalizado o 2 cargas para calcular previsiones basadas en tu consumo real.'
      : 'Registre ao menos 1 viagem concluída ou 2 recargas para calcular previsões com base no seu consumo real.';

  const empty: TripPlanPrediction = {
    hasEnoughData: false,
    basisDescription: noDataDesc,
    confidenceLevel: 'insufficient',
    referenceKwhPerKm: null,
    referenceKwhPer100Km: null,
    predictedConsumedKwh: null,
    predictedArrivalPercent: null,
    needsStop: false,
    recommendedStops: 0,
    totalRechargeNeededKwh: 0,
    kwhPerStop: 0,
    percentPerStop: 0,
  };

  if (
    !vehicle ||
    plannedDistanceKm <= 0 ||
    startBatteryPercent < 0 ||
    startBatteryPercent > 100
  ) {
    return empty;
  }

  const insights = computeInsightsSummary(vehicle, allCharges, allTrips, language);
  const bucketKey = getBucketKeyForDistance(plannedDistanceKm);
  const matchingBucket = insights.tripBuckets.find((b) => b.key === bucketKey);

  let refKwhPerKm: number | null = null;
  let basisDescription = '';

  if (matchingBucket && matchingBucket.avgKwhPerKm !== null) {
    refKwhPerKm = matchingBucket.avgKwhPerKm;
    basisDescription =
      language === 'en'
        ? `Based on ${matchingBucket.tripsCount} previous trip(s) in "${matchingBucket.label}".`
        : language === 'es'
        ? `Basado en ${matchingBucket.tripsCount} viaje(s) anterior(es) en "${matchingBucket.label}".`
        : `Baseado em ${matchingBucket.tripsCount} viagem(ns) anterior(es) na faixa "${matchingBucket.label.replace('Viagens ', '')}".`;
  } else if (insights.tripAvgKwhPer100Km !== null) {
    refKwhPerKm = insights.tripAvgKwhPer100Km / 100;
    basisDescription =
      language === 'en'
        ? `Based on the average of your ${insights.basisTripsCount} completed trip(s) (no specific history in this distance bracket yet).`
        : language === 'es'
        ? `Basado en el promedio de tus ${insights.basisTripsCount} viaje(s) finalizado(s) (sin historial específico en este rango).`
        : `Baseado na média das suas ${insights.basisTripsCount} viagem(ns) concluída(s) (sem histórico específico nesta faixa de distância).`;
  } else if (insights.generalRangeKm !== null && insights.generalRangeKm > 0) {
    refKwhPerKm = vehicle.batteryCapacityKwh / insights.generalRangeKm;
    basisDescription =
      language === 'en'
        ? `Based on your overall history of ${insights.basisChargesCount} charging interval(s) (log trips to refine highway predictions).`
        : language === 'es'
        ? `Basado en el historial general de ${insights.basisChargesCount} tramo(s) entre cargas (registra viajes para afinar la previsión).`
        : `Baseado no histórico geral de ${insights.basisChargesCount} trecho(s) entre recargas (registre viagens para refinar a previsão rodoviária).`;
  } else {
    return empty;
  }

  const predictedConsumedKwh = roundTo(plannedDistanceKm * refKwhPerKm, 1);
  const startKwh = (startBatteryPercent / 100) * vehicle.batteryCapacityKwh;
  const rawArrivalKwh = startKwh - predictedConsumedKwh;
  const rawArrivalPercent = (rawArrivalKwh / vehicle.batteryCapacityKwh) * 100;
  const predictedArrivalPercent = roundTo(rawArrivalPercent, 0);

  const needsStop = rawArrivalPercent < safetyReservePercent;
  let recommendedStops = 0;
  let totalRechargeNeededKwh = 0;
  let kwhPerStop = 0;
  let percentPerStop = 0;

  if (needsStop) {
    const deficitKwh =
      ((safetyReservePercent - rawArrivalPercent) / 100) *
      vehicle.batteryCapacityKwh;
    totalRechargeNeededKwh = roundTo(Math.max(1, deficitKwh), 1);
    // Practical DC fast-charging stop adds ~65% of battery (e.g. 15% -> 80%)
    const usablePerStopKwh = Math.max(5, vehicle.batteryCapacityKwh * 0.65);
    recommendedStops = Math.max(
      1,
      Math.ceil(totalRechargeNeededKwh / usablePerStopKwh)
    );
    kwhPerStop = roundTo(totalRechargeNeededKwh / recommendedStops, 1);
    percentPerStop = roundTo(
      (kwhPerStop / vehicle.batteryCapacityKwh) * 100,
      0
    );
  }

  return {
    hasEnoughData: true,
    basisDescription,
    confidenceLevel: insights.confidenceLevel,
    referenceKwhPerKm: roundTo(refKwhPerKm, 3),
    referenceKwhPer100Km: roundTo(refKwhPerKm * 100, 1),
    predictedConsumedKwh,
    predictedArrivalPercent,
    needsStop,
    recommendedStops,
    totalRechargeNeededKwh,
    kwhPerStop,
    percentPerStop,
  };
}
