export type ChargeType = 'ac_home' | 'wallbox' | 'dc_fast' | 'free' | 'other';

export interface Vehicle {
  id: string;
  brand: string;
  model: string;
  batteryCapacityKwh: number;
  nickname?: string;
  energyRatePerKwh?: number;
  initialOdometerKm?: number;
  createdAt: string;
}

export interface ChargeLog {
  id: string;
  vehicleId: string;
  timestamp: string;
  odometerKm: number;
  startPercent: number;
  endPercent: number;
  kwhAdded: number;
  kwhConsumedSinceLast: number | null;
  distanceSinceLastKm: number | null;
  consumedPercentSinceLast: number | null;
  tripId?: string | null;
  chargeType?: ChargeType;
  cost?: number | null;
  location?: string;
  notes?: string;
}

export type TripStatus = 'active' | 'completed';

export interface Trip {
  id: string;
  vehicleId: string;
  title: string;
  status: TripStatus;
  startTimestamp: string;
  startOdometerKm: number;
  startBatteryPercent: number;
  endTimestamp?: string;
  endOdometerKm?: number;
  endBatteryPercent?: number;
  notes?: string;
}

export interface AppData {
  version: number;
  vehicles: Vehicle[];
  activeVehicleId: string | null;
  charges: ChargeLog[];
  trips: Trip[];
  updatedAt: string;
}

export interface TripComputedMetrics {
  linkedCharges: ChargeLog[];
  totalAddedKwh: number;
  totalChargeCost: number;
  distanceKm: number | null;
  netBatteryKwh: number | null;
  totalConsumedKwh: number | null;
  kwhPerKm: number | null;
  kwhPer100Km: number | null;
  kmPerKwh: number | null;
}

export interface MonthlyStat {
  monthKey: string;
  label: string;
  fullLabel: string;
  consumedKwh: number;
  addedKwh: number;
  distanceKm: number;
  sessionsCount: number;
  totalCost: number;
}

export interface DashboardStats {
  avgKwhPerKm: number | null;
  avgKwhPer100Km: number | null;
  avgKmPerKwh: number | null;
  avgMonthlyConsumedKwh: number;
  totalConsumedKwh: number;
  totalAddedKwh: number;
  totalDistanceKm: number;
  totalChargesCount: number;
  completedTripsCount: number;
  totalCost: number;
  avgCostPer100Km: number | null;
  last6Months: MonthlyStat[];
  chargeTypeBreakdown: Array<{
    type: ChargeType;
    label: string;
    kwhAdded: number;
    count: number;
  }>;
}
