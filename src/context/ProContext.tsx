import React, { createContext, useContext, useEffect, useState } from 'react';
import { useSettings } from './SettingsContext';
import {
  getAdBannerHeight,
  isNativeAndroidApp,
  loadCachedEntitlement,
  ProEntitlement,
  purchasePlayProAdFree,
  restorePlayPurchases,
  subscribeAdBannerHeight,
  syncPlayBillingEntitlement,
} from '../services/monetization';

interface ProContextValue {
  entitlement: ProEntitlement;
  isPro: boolean;
  isNativeAndroid: boolean;
  adBannerHeight: number;
  isBusy: boolean;
  proModalOpen: boolean;
  feedback: { type: 'success' | 'info' | 'error'; text: string } | null;
  openProModal: () => void;
  closeProModal: () => void;
  clearFeedback: () => void;
  handlePurchasePro: () => Promise<void>;
  handleRestorePurchases: () => Promise<void>;
}

const ProContext = createContext<ProContextValue | null>(null);

export const ProProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { t } = useSettings();
  const [entitlement, setEntitlement] = useState<ProEntitlement>(() =>
    loadCachedEntitlement()
  );
  const [adBannerHeight, setAdBannerHeight] = useState<number>(() =>
    getAdBannerHeight()
  );
  const [isBusy, setIsBusy] = useState(false);
  const [proModalOpen, setProModalOpen] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'info' | 'error';
    text: string;
  } | null>(null);

  const isNativeAndroid = isNativeAndroidApp();

  useEffect(() => {
    const unsubscribe = subscribeAdBannerHeight(setAdBannerHeight);
    let mounted = true;
    syncPlayBillingEntitlement().then((synced) => {
      if (mounted) {
        setEntitlement(synced);
      }
    });
    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const openProModal = () => {
    setFeedback(null);
    setProModalOpen(true);
  };

  const closeProModal = () => {
    if (!isBusy) {
      setProModalOpen(false);
    }
  };

  const clearFeedback = () => setFeedback(null);

  const handlePurchasePro = async () => {
    setIsBusy(true);
    setFeedback(null);
    try {
      const result = await purchasePlayProAdFree();
      if (result.ok && result.isPro) {
        setEntitlement(loadCachedEntitlement());
        setFeedback({ type: 'success', text: t.pro.msgPurchased });
      } else if (result.code === 'cancelled') {
        setFeedback({ type: 'info', text: t.pro.msgCancelled });
      } else if (result.code === 'web_store_required') {
        setFeedback({ type: 'info', text: t.pro.msgWebStoreOnly });
      } else {
        setFeedback({
          type: 'error',
          text: result.message || t.pro.msgError,
        });
      }
    } finally {
      setIsBusy(false);
    }
  };

  const handleRestorePurchases = async () => {
    setIsBusy(true);
    setFeedback(null);
    try {
      const result = await restorePlayPurchases();
      if (result.ok && result.isPro) {
        setEntitlement(loadCachedEntitlement());
        setFeedback({ type: 'success', text: t.pro.msgRestored });
      } else if (result.code === 'not_found') {
        setFeedback({ type: 'info', text: t.pro.msgNotFound });
      } else if (result.code === 'web_store_required') {
        setFeedback({ type: 'info', text: t.pro.msgWebStoreOnly });
      } else {
        setFeedback({
          type: 'error',
          text: result.message || t.pro.msgError,
        });
      }
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <ProContext.Provider
      value={{
        entitlement,
        isPro: entitlement.isPro,
        isNativeAndroid,
        adBannerHeight,
        isBusy,
        proModalOpen,
        feedback,
        openProModal,
        closeProModal,
        clearFeedback,
        handlePurchasePro,
        handleRestorePurchases,
      }}
    >
      {children}
    </ProContext.Provider>
  );
};

export function usePro(): ProContextValue {
  const ctx = useContext(ProContext);
  if (!ctx) {
    throw new Error('usePro must be used inside ProProvider');
  }
  return ctx;
}
