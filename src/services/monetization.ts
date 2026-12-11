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

export const PLAY_PRO_PRODUCT_ID =
  import.meta.env.VITE_PLAY_PRO_PRODUCT_ID || 'voltlog_pro_adfree';

const HAS_PROD_BANNER = Boolean(import.meta.env.VITE_ADMOB_BANNER_ID);

export const ADMOB_INSIGHTS_BANNER_ID =
  import.meta.env.VITE_ADMOB_BANNER_ID ||
  'ca-app-pub-3940256099942544/6300978111'; // Google official AdMob test banner ID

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
      await hideInsightsNativeBanner(true);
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
      await hideInsightsNativeBanner(true);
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
let hasCreatedBanner = false;
let isBannerHidden = false;
let bannerLoadedSuccessfully = false;
let currentBannerHeight = 0;
let bannerOpQueue: Promise<void> = Promise.resolve();
const bannerHeightListeners = new Set<(height: number) => void>();

function enqueueBannerOp(task: () => Promise<void>): Promise<void> {
  const next = bannerOpQueue.then(task, task);
  bannerOpQueue = next.catch(() => {
    // Keep queue alive after individual operation failures
  });
  return next;
}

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

const DEFAULT_BANNER_CLEARANCE_PX = 72;

function computeClearanceFromBannerHeight(reportedHeight?: number): number {
  if (!reportedHeight || reportedHeight <= 0) {
    return DEFAULT_BANNER_CLEARANCE_PX;
  }
  return Math.max(reportedHeight + 16, DEFAULT_BANNER_CLEARANCE_PX);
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
        const reported = info?.height ?? 0;
        setNativeBannerHeight(
          reported > 0 ? computeClearanceFromBannerHeight(reported) : 0
        );
      });
      await AdMob.addListener(BannerAdPluginEvents.Loaded, () => {
        bannerLoadedSuccessfully = true;
        if (!wantsBannerVisible) {
          setNativeBannerHeight(0);
          return;
        }
        if (currentBannerHeight < DEFAULT_BANNER_CLEARANCE_PX) {
          setNativeBannerHeight(DEFAULT_BANNER_CLEARANCE_PX);
        }
      });
      await AdMob.addListener(BannerAdPluginEvents.FailedToLoad, () => {
        bannerLoadedSuccessfully = false;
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

async function showFreshInsightsBanner(): Promise<void> {
  if (hasCreatedBanner) {
    try {
      await AdMob.removeBanner();
    } catch {
      // Ignore remove errors when recreating banner
    }
    hasCreatedBanner = false;
    isBannerHidden = false;
    bannerLoadedSuccessfully = false;
  }

  await AdMob.showBanner({
    adId: ADMOB_INSIGHTS_BANNER_ID,
    adSize: BannerAdSize.BANNER,
    position: BannerAdPosition.BOTTOM_CENTER,
    margin: 0,
    isTesting: !HAS_PROD_BANNER,
  });
  hasCreatedBanner = true;
  isBannerHidden = false;
}

export async function showInsightsNativeBanner(isPro: boolean): Promise<void> {
  if (isPro || !navigator.onLine || !isNativeAndroidApp()) return;

  wantsBannerVisible = true;
  setNativeBannerHeight(DEFAULT_BANNER_CLEARANCE_PX);

  await enqueueBannerOp(async () => {
    if (!wantsBannerVisible) {
      setNativeBannerHeight(0);
      return;
    }

    try {
      await ensureAdMobInitialized();
      if (!wantsBannerVisible) {
        setNativeBannerHeight(0);
        return;
      }

      if (hasCreatedBanner && bannerLoadedSuccessfully) {
        if (isBannerHidden) {
          try {
            await AdMob.resumeBanner();
            isBannerHidden = false;
          } catch {
            // Native banner was reclaimed; recreate cleanly below
            hasCreatedBanner = false;
            isBannerHidden = false;
            bannerLoadedSuccessfully = false;
          }
        }

        if (hasCreatedBanner) {
          const size = await AdMob.getBannerSize().catch(() => null);
          if (size && size.height > 0) {
            if (wantsBannerVisible) {
              setNativeBannerHeight(computeClearanceFromBannerHeight(size.height));
            }
          } else {
            await showFreshInsightsBanner();
          }
        } else {
          await showFreshInsightsBanner();
        }
      } else {
        await showFreshInsightsBanner();
      }

      if (!wantsBannerVisible && hasCreatedBanner && !isBannerHidden) {
        await AdMob.hideBanner().catch(() => {});
        isBannerHidden = true;
        setNativeBannerHeight(0);
      }
    } catch {
      hasCreatedBanner = false;
      isBannerHidden = false;
      bannerLoadedSuccessfully = false;
      setNativeBannerHeight(0);
    }
  });
}

export async function hideInsightsNativeBanner(destroy = false): Promise<void> {
  wantsBannerVisible = false;
  setNativeBannerHeight(0);
  if (!isNativeAndroidApp()) return;

  await enqueueBannerOp(async () => {
    if (wantsBannerVisible && !destroy) {
      return;
    }

    try {
      if (destroy) {
        if (hasCreatedBanner) {
          await AdMob.removeBanner();
        }
        hasCreatedBanner = false;
        isBannerHidden = false;
        bannerLoadedSuccessfully = false;
      } else if (hasCreatedBanner && !isBannerHidden) {
        await AdMob.hideBanner();
        isBannerHidden = true;
      }
    } catch {
      hasCreatedBanner = false;
      isBannerHidden = false;
      bannerLoadedSuccessfully = false;
    }
  });
}

export async function maybeShowInsightsInterstitial(): Promise<void> {
  // Disabled intentionally: fullscreen interstitials clip the close button under Android 15/16 edge-to-edge bars.
}
