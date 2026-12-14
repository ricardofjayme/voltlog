import { Capacitor, registerPlugin } from '@capacitor/core';

export interface WidgetSummaryPayload {
  vehicleName: string;
  overallLabel: string;
  overallValue: string;
  lastChargeLabel: string;
  lastChargeDate: string;
  lastChargePartial: string;
  statusBadge: string;
  statusDetail: string;
  isCharging: boolean;
}

interface VoltLogWidgetNativePlugin {
  updateSummary(payload: WidgetSummaryPayload): Promise<void>;
}

const VoltLogWidget = registerPlugin<VoltLogWidgetNativePlugin>('VoltLogWidget');

export async function syncAndroidWidgetSummary(
  payload: WidgetSummaryPayload
): Promise<void> {
  if (
    typeof window === 'undefined' ||
    !Capacitor.isNativePlatform() ||
    Capacitor.getPlatform() !== 'android'
  ) {
    return;
  }

  try {
    await VoltLogWidget.updateSummary(payload);
  } catch {
    // Safe no-op if native widget plugin is unavailable in an older shell build
  }
}
