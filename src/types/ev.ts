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
  skipPreviousInterval?: boolean;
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
  plannedDistanceKm?: number;
  notes?: string;
}

export interface ActiveChargeSession {
  id: string;
  vehicleId: string;
  startedAt: string;
  customTimestamp?: string;
  odometerKm: number;
  startPercent: number;
  tripId?: string | null;
  chargeType?: ChargeType;
  cost?: number | null;
  location?: string;
  notes?: string;
  skipPreviousInterval?: boolean;
}

export interface AppData {
  version: number;
  vehicles: Vehicle[];
  activeVehicleId: string | null;
  charges: ChargeLog[];
  trips: Trip[];
  activeCharges?: ActiveChargeSession[];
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
  kmPerPercent: number | null;
  estimatedRangeKm: number | null;
  avgMonthlyConsumedKwh: number;
  totalConsumedKwh: number;
  totalAddedKwh: number;
  totalDistanceKm: number;
  totalChargesCount: number;
  completedTripsCount: number;
  totalCost: number;
  avgCostPer100Km: number | null;
  last6Months: MonthlyStat[];
  last12Months: MonthlyStat[];
  chargeTypeBreakdown: Array<{
    type: ChargeType;
    label: string;
    kwhAdded: number;
    count: number;
  }>;
}

export type RangeBucketKey = 'up_to_100' | '100_to_200' | 'over_200';

export interface RangeBucketStat {
  key: RangeBucketKey;
  label: string;
  description: string;
  tripsCount: number;
  avgKwhPerKm: number | null;
  avgKwhPer100Km: number | null;
  avgKmPerKwh: number | null;
  estimatedRangeKm: number | null;
  safeRangeKm: number | null;
}

export type ConfidenceLevel = 'insufficient' | 'low' | 'medium' | 'high';

export interface ChargeEventSummary {
  timestamp: string;
  startPercent: number;
  endPercent: number;
  chargeType?: ChargeType;
  daysAgo: number;
}

export interface InsightsSummary {
  generalRangeKm: number | null;
  safeGeneralRangeKm: number | null;
  latestBatteryPercent: number | null;
  estimatedRemainingKm: number | null;
  basisChargesCount: number;
  basisTripsCount: number;
  confidenceLevel: ConfidenceLevel;
  confidenceLabel: string;
  tripBuckets: RangeBucketStat[];
  dailyAvgKwhPer100Km: number | null;
  tripAvgKwhPer100Km: number | null;
  bestTrip: { title: string; kwhPer100Km: number; distanceKm: number } | null;
  highestTrip: { title: string; kwhPer100Km: number; distanceKm: number } | null;
  totalChargesCount: number;
  monthsTrackedCount: number;
  avgChargesPerMonth: number | null;
  avgChargePercentAdded: number | null;
  avgChargeStartPercent: number | null;
  avgChargeEndPercent: number | null;
  lastBmsCalibrationCharge: ChargeEventSummary | null;
  lastFullCharge100: ChargeEventSummary | null;
}

export interface TripPlanPrediction {
  hasEnoughData: boolean;
  basisDescription: string;
  confidenceLevel: ConfidenceLevel;
  referenceKwhPerKm: number | null;
  referenceKwhPer100Km: number | null;
  predictedConsumedKwh: number | null;
  predictedArrivalPercent: number | null;
  needsStop: boolean;
  recommendedStops: number;
  totalRechargeNeededKwh: number;
  kwhPerStop: number;
  percentPerStop: number;
}
