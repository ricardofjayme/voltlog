import {
  ChargeLog,
  ChargeType,
  DashboardStats,
  MonthlyStat,
  Trip,
  TripComputedMetrics,
  Vehicle,
} from '../types/ev';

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

export function formatNumber(value: number | null | undefined, decimals = 2): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '—';
  }
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatCurrency(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '—';
  }
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('pt-BR', {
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

    if (index === 0) {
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
  allTrips: Trip[]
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

  // Build last 6 months window
  const now = new Date();
  const monthsMap = new Map<string, MonthlyStat>();
  const last6Months: MonthlyStat[] = [];

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const shortMonth = new Intl.DateTimeFormat('pt-BR', { month: 'short' })
      .format(d)
      .replace('.', '');
    const fullLabel = new Intl.DateTimeFormat('pt-BR', {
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
    last6Months.push(stat);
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
    avgMonthlyConsumedKwh,
    totalConsumedKwh,
    totalAddedKwh,
    totalDistanceKm,
    totalChargesCount: charges.length,
    completedTripsCount: completedTrips.length,
    totalCost,
    avgCostPer100Km,
    last6Months,
    chargeTypeBreakdown,
  };
}
