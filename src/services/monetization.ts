import { Capacitor } from '@capacitor/core';
import {
  AdMob,
  BannerAdPluginEvents,
  BannerAdPosition,
  BannerAdSize,
} from '@capacitor-community/admob';
import { NativePurchases, PURCHASE_TYPE } from '@capgo/native-purchases';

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

const PRO_STORAGE_KEY = 'voltlog_pro_entitlement_v1';
const INSIGHTS_INTERSTITIAL_SESSION_KEY = 'voltlog_insights_ad_shown_session';

export const PLAY_PRO_PRODUCT_ID =
  import.meta.env.VITE_PLAY_PRO_PRODUCT_ID || 'voltlog_pro_adfree';

const HAS_PROD_BANNER = Boolean(import.meta.env.VITE_ADMOB_BANNER_ID);
const HAS_PROD_INTERSTITIAL = Boolean(import.meta.env.VITE_ADMOB_INTERSTITIAL_ID);

export const ADMOB_INSIGHTS_BANNER_ID =
  import.meta.env.VITE_ADMOB_BANNER_ID ||
  'ca-app-pub-3940256099942544/6300978111'; // Google official AdMob test banner ID

export const ADMOB_INSIGHTS_INTERSTITIAL_ID =
  import.meta.env.VITE_ADMOB_INTERSTITIAL_ID ||
  'ca-app-pub-3940256099942544/1033173712'; // Google official AdMob test interstitial ID

export function isNativeAndroidApp(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android'
  );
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

function isPurchaseOwned(purchaseState?: string | number): boolean {
  if (purchaseState === undefined || purchaseState === null) return true;
  const normalized = String(purchaseState).toUpperCase();
  return normalized === 'PURCHASED' || normalized === '1';
}

function isUserCancelledError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const record = err as { code?: string | number; message?: string };
  const msg = String(record.message || '').toLowerCase();
  const code = String(record.code || '').toUpperCase();
  return (
    code === 'USER_CANCELED' ||
    code === 'E_USER_CANCELLED' ||
    msg.includes('cancel')
  );
}

export async function syncPlayBillingEntitlement(): Promise<ProEntitlement> {
  const cached = loadCachedEntitlement();
  if (!isNativeAndroidApp()) {
    return cached;
  }

  try {
    const { purchases } = await NativePurchases.getPurchases({
      productType: PURCHASE_TYPE.INAPP,
    });

    const ownedPurchase = Array.isArray(purchases)
      ? purchases.find(
          (item) =>
            item.productIdentifier === PLAY_PRO_PRODUCT_ID &&
            isPurchaseOwned(item.purchaseState)
        )
      : undefined;

    if (ownedPurchase?.purchaseToken && ownedPurchase.isAcknowledged === false) {
      try {
        await NativePurchases.acknowledgePurchase({
          purchaseToken: ownedPurchase.purchaseToken,
        });
      } catch {
        // Ignore acknowledgment retry errors; next sync will retry
      }
    }

    const next: ProEntitlement = ownedPurchase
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
  if (!isNativeAndroidApp()) {
    return {
      ok: false,
      isPro: loadCachedEntitlement().isPro,
      code: 'web_store_required',
    };
  }

  try {
    const transaction = await NativePurchases.purchaseProduct({
      productIdentifier: PLAY_PRO_PRODUCT_ID,
      productType: PURCHASE_TYPE.INAPP,
      quantity: 1,
    });

    if (transaction?.purchaseToken && transaction.isAcknowledged !== true) {
      try {
        await NativePurchases.acknowledgePurchase({
          purchaseToken: transaction.purchaseToken,
        });
      } catch {
        // Best-effort acknowledgment; sync will retry if needed
      }
    }

    if (transaction?.transactionId || transaction?.purchaseToken) {
      const next: ProEntitlement = {
        isPro: true,
        productId: transaction.productIdentifier || PLAY_PRO_PRODUCT_ID,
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
    if (isUserCancelledError(err)) {
      return {
        ok: false,
        isPro: false,
        code: 'cancelled',
      };
    }
    return {
      ok: false,
      isPro: false,
      code: 'error',
      message: err instanceof Error ? err.message : undefined,
    };
  }
}

export async function restorePlayPurchases(): Promise<PurchaseActionResult> {
  if (!isNativeAndroidApp()) {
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
let adBannerListenersRegistered = false;
let wantsBannerVisible = false;
let currentBannerHeight = 0;
const bannerHeightListeners = new Set<(height: number) => void>();

function setNativeBannerHeight(height: number): void {
  const normalized = Math.max(0, Math.round(height));
  currentBannerHeight = normalized;
  if (typeof document !== 'undefined') {
    document.documentElement.style.setProperty(
      '--admob-banner-offset',
      `${normalized}px`
    );
  }
  for (const listener of bannerHeightListeners) {
    listener(normalized);
  }
}

export function getAdBannerHeight(): number {
  return currentBannerHeight;
}

export function subscribeAdBannerHeight(
  listener: (height: number) => void
): () => void {
  bannerHeightListeners.add(listener);
  listener(currentBannerHeight);
  return () => {
    bannerHeightListeners.delete(listener);
  };
}

async function ensureAdMobInitialized(): Promise<void> {
  if (!adBannerListenersRegistered) {
    adBannerListenersRegistered = true;
    try {
      await AdMob.addListener(BannerAdPluginEvents.SizeChanged, (info) => {
        if (!wantsBannerVisible) {
          setNativeBannerHeight(0);
          return;
        }
        setNativeBannerHeight(info?.height ?? 0);
      });
      await AdMob.addListener(BannerAdPluginEvents.Loaded, () => {
        if (!wantsBannerVisible) {
          setNativeBannerHeight(0);
          return;
        }
        if (currentBannerHeight === 0) {
          setNativeBannerHeight(60);
        }
      });
      await AdMob.addListener(BannerAdPluginEvents.FailedToLoad, () => {
        setNativeBannerHeight(0);
      });
    } catch {
      // Ignore listener registration errors outside native runtime
    }
  }

  if (adMobInitialized) return;
  await AdMob.initialize({});
  adMobInitialized = true;
}

export async function showInsightsNativeBanner(isPro: boolean): Promise<void> {
  if (isPro || !navigator.onLine || !isNativeAndroidApp()) return;

  wantsBannerVisible = true;
  try {
    await ensureAdMobInitialized();
    if (!wantsBannerVisible) return;

    await AdMob.showBanner({
      adId: ADMOB_INSIGHTS_BANNER_ID,
      adSize: BannerAdSize.ADAPTIVE_BANNER,
      position: BannerAdPosition.BOTTOM_CENTER,
      margin: 0,
      isTesting: !HAS_PROD_BANNER,
    });

    if (!wantsBannerVisible) {
      await AdMob.hideBanner();
      setNativeBannerHeight(0);
    }
  } catch {
    setNativeBannerHeight(0);
  }
}

export async function hideInsightsNativeBanner(): Promise<void> {
  wantsBannerVisible = false;
  setNativeBannerHeight(0);
  if (!isNativeAndroidApp()) return;
  try {
    await AdMob.hideBanner();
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
  if (isPro || !navigator.onLine || !isNativeAndroidApp()) return;

  try {
    if (sessionStorage.getItem(INSIGHTS_INTERSTITIAL_SESSION_KEY) === '1') {
      return;
    }
    await ensureAdMobInitialized();
    await AdMob.prepareInterstitial({
      adId: ADMOB_INSIGHTS_INTERSTITIAL_ID,
      isTesting: !HAS_PROD_INTERSTITIAL,
    });
    await AdMob.showInterstitial();
    sessionStorage.setItem(INSIGHTS_INTERSTITIAL_SESSION_KEY, '1');
  } catch {
    // Graceful no-op if offline or no fill
  }
}
