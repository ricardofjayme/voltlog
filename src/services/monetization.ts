export interface ProEntitlement {
  isPro: boolean;
  productId: string | null;
  verifiedAt: string | null;
  source: 'google_play' | 'none';
}

export interface PurchaseActionResult {
  ok: boolean;
  isPro: boolean;
  code:
    | 'purchased'
    | 'restored'
    | 'not_found'
    | 'cancelled'
    | 'web_store_required'
    | 'error';
  message?: string;
}

interface NativeBillingBridge {
  queryPurchases?: () => Promise<{ productIds?: string[] }>;
  purchaseProduct?: (options: {
    productId: string;
  }) => Promise<{ purchased?: boolean; cancelled?: boolean; productId?: string }>;
}

interface NativeAdMobBridge {
  initialize?: () => Promise<void>;
  showBanner?: (options: {
    adId: string;
    position: 'BOTTOM_CENTER' | 'TOP_CENTER';
  }) => Promise<void>;
  hideBanner?: () => Promise<void>;
  prepareInterstitial?: (options: { adId: string }) => Promise<void>;
  showInterstitial?: () => Promise<void>;
}

interface CapacitorWindow extends Window {
  Capacitor?: {
    isNativePlatform?: () => boolean;
    getPlatform?: () => string;
    Plugins?: {
      AdMob?: NativeAdMobBridge;
      PlayBilling?: NativeBillingBridge;
    };
  };
  VoltLogNativeAdMob?: NativeAdMobBridge;
  VoltLogNativeBilling?: NativeBillingBridge;
}

const PRO_STORAGE_KEY = 'voltlog_pro_entitlement_v1';
const INSIGHTS_INTERSTITIAL_SESSION_KEY = 'voltlog_insights_ad_shown_session';

export const PLAY_PRO_PRODUCT_ID =
  import.meta.env.VITE_PLAY_PRO_PRODUCT_ID || 'voltlog_pro_adfree';

export const ADMOB_INSIGHTS_BANNER_ID =
  import.meta.env.VITE_ADMOB_BANNER_ID ||
  'ca-app-pub-3940256099942544/6300978111'; // Google official AdMob test banner ID

export const ADMOB_INSIGHTS_INTERSTITIAL_ID =
  import.meta.env.VITE_ADMOB_INTERSTITIAL_ID ||
  'ca-app-pub-3940256099942544/1033173712'; // Google official AdMob test interstitial ID

export function isNativeAndroidApp(): boolean {
  if (typeof window === 'undefined') return false;
  const win = window as CapacitorWindow;
  return Boolean(
    win.Capacitor?.isNativePlatform?.() &&
      win.Capacitor?.getPlatform?.() === 'android'
  );
}

function getBillingBridge(): NativeBillingBridge | null {
  if (typeof window === 'undefined') return null;
  const win = window as CapacitorWindow;
  return win.VoltLogNativeBilling || win.Capacitor?.Plugins?.PlayBilling || null;
}

function getAdMobBridge(): NativeAdMobBridge | null {
  if (typeof window === 'undefined') return null;
  const win = window as CapacitorWindow;
  return win.VoltLogNativeAdMob || win.Capacitor?.Plugins?.AdMob || null;
}

export function loadCachedEntitlement(): ProEntitlement {
  try {
    const raw = localStorage.getItem(PRO_STORAGE_KEY);
    if (!raw) {
      return { isPro: false, productId: null, verifiedAt: null, source: 'none' };
    }
    const parsed = JSON.parse(raw) as Partial<ProEntitlement>;
    if (parsed.isPro && parsed.source === 'google_play') {
      return {
        isPro: true,
        productId: parsed.productId || PLAY_PRO_PRODUCT_ID,
        verifiedAt: parsed.verifiedAt || null,
        source: 'google_play',
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return { isPro: false, productId: null, verifiedAt: null, source: 'none' };
}

function saveEntitlement(entitlement: ProEntitlement): void {
  try {
    localStorage.setItem(PRO_STORAGE_KEY, JSON.stringify(entitlement));
  } catch {
    // Ignore storage write errors
  }
}

export async function syncPlayBillingEntitlement(): Promise<ProEntitlement> {
  const cached = loadCachedEntitlement();
  const billing = getBillingBridge();
  if (!billing?.queryPurchases) {
    return cached;
  }

  try {
    const result = await billing.queryPurchases();
    const owned = Array.isArray(result?.productIds)
      ? result.productIds.includes(PLAY_PRO_PRODUCT_ID)
      : false;

    const next: ProEntitlement = owned
      ? {
          isPro: true,
          productId: PLAY_PRO_PRODUCT_ID,
          verifiedAt: new Date().toISOString(),
          source: 'google_play',
        }
      : {
          isPro: false,
          productId: null,
          verifiedAt: new Date().toISOString(),
          source: 'none',
        };
    saveEntitlement(next);
    return next;
  } catch {
    return cached;
  }
}

export async function purchasePlayProAdFree(): Promise<PurchaseActionResult> {
  const billing = getBillingBridge();
  if (!billing?.purchaseProduct) {
    return {
      ok: false,
      isPro: loadCachedEntitlement().isPro,
      code: 'web_store_required',
    };
  }

  try {
    const res = await billing.purchaseProduct({
      productId: PLAY_PRO_PRODUCT_ID,
    });
    if (res?.cancelled) {
      return {
        ok: false,
        isPro: false,
        code: 'cancelled',
      };
    }
    if (res?.purchased) {
      const next: ProEntitlement = {
        isPro: true,
        productId: res.productId || PLAY_PRO_PRODUCT_ID,
        verifiedAt: new Date().toISOString(),
        source: 'google_play',
      };
      saveEntitlement(next);
      await hideInsightsNativeBanner();
      return {
        ok: true,
        isPro: true,
        code: 'purchased',
      };
    }
    return {
      ok: false,
      isPro: false,
      code: 'error',
    };
  } catch (err) {
    return {
      ok: false,
      isPro: false,
      code: 'error',
      message: err instanceof Error ? err.message : undefined,
    };
  }
}

export async function restorePlayPurchases(): Promise<PurchaseActionResult> {
  const billing = getBillingBridge();
  if (!billing?.queryPurchases) {
    return {
      ok: false,
      isPro: loadCachedEntitlement().isPro,
      code: 'web_store_required',
    };
  }

  try {
    const entitlement = await syncPlayBillingEntitlement();
    if (entitlement.isPro) {
      await hideInsightsNativeBanner();
      return { ok: true, isPro: true, code: 'restored' };
    }
    return { ok: false, isPro: false, code: 'not_found' };
  } catch (err) {
    return {
      ok: false,
      isPro: false,
      code: 'error',
      message: err instanceof Error ? err.message : undefined,
    };
  }
}

let adMobInitialized = false;

export async function showInsightsNativeBanner(isPro: boolean): Promise<void> {
  if (isPro || !navigator.onLine) return;
  const admob = getAdMobBridge();
  if (!admob?.showBanner) return;

  try {
    if (!adMobInitialized && admob.initialize) {
      await admob.initialize();
      adMobInitialized = true;
    }
    await admob.showBanner({
      adId: ADMOB_INSIGHTS_BANNER_ID,
      position: 'BOTTOM_CENTER',
    });
  } catch {
    // Graceful no-op when offline or ad fails to fill
  }
}

export async function hideInsightsNativeBanner(): Promise<void> {
  const admob = getAdMobBridge();
  if (!admob?.hideBanner) return;
  try {
    await admob.hideBanner();
  } catch {
    // Ignore hide errors
  }
}

/**
 * Frequency-capped interstitial (max once per app session when online and not Pro).
 */
export async function maybeShowInsightsInterstitial(
  isPro: boolean
): Promise<void> {
  if (isPro || !navigator.onLine) return;
  const admob = getAdMobBridge();
  if (!admob?.prepareInterstitial || !admob?.showInterstitial) return;

  try {
    if (sessionStorage.getItem(INSIGHTS_INTERSTITIAL_SESSION_KEY) === '1') {
      return;
    }
    if (!adMobInitialized && admob.initialize) {
      await admob.initialize();
      adMobInitialized = true;
    }
    await admob.prepareInterstitial({ adId: ADMOB_INSIGHTS_INTERSTITIAL_ID });
    await admob.showInterstitial();
    sessionStorage.setItem(INSIGHTS_INTERSTITIAL_SESSION_KEY, '1');
  } catch {
    // Graceful no-op if offline or no fill
  }
}
