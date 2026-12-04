import React from 'react';

import { Dimensions, View } from 'react-native';

import NetInfo from '@react-native-community/netinfo';
import Constants from 'expo-constants';

import { YANDEX_BANNER_AD_UNIT_ID } from '~constants/ads';

type BannerViewProps = {
  size: unknown;
  adRequest: { adUnitId: string };
  onAdLoaded?: () => void;
  onAdFailedToLoad?: (event: { nativeEvent?: unknown }) => void;
};

const BannerAd: React.FC = () => {
  const [adSize, setAdSize] = React.useState<unknown>(null);
  const [BannerViewComponent, setBannerViewComponent] = React.useState<React.ComponentType<BannerViewProps> | null>(null);
  const [ready, setReady] = React.useState(false);
  const [isConnected, setIsConnected] = React.useState<boolean | null>(null);

  const isExpoGo = Constants.appOwnership === 'expo';

  React.useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsConnected(state.isConnected);
    });
    NetInfo.fetch().then((state) => setIsConnected(state.isConnected));
    return () => unsubscribe();
  }, []);

  React.useEffect(() => {
    if (isExpoGo || !isConnected) return;
    let cancelled = false;

    (async () => {
      try {
        const { BannerAdSize, BannerView, MobileAds } = require('yandex-mobile-ads');
        await Promise.resolve(MobileAds.initialize());
        const size = await BannerAdSize.stickySize(Dimensions.get('window').width);
        if (cancelled) return;
        setAdSize(size);
        setBannerViewComponent(() => BannerView);
        setReady(true);
      } catch (error) {
        console.warn('[YandexAds] banner setup failed', error);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isExpoGo, isConnected]);

  if (isExpoGo || !isConnected) return null;
  if (!ready || !adSize || !BannerViewComponent) {
    return <View />;
  }

  const BannerViewComp = BannerViewComponent;
  return <BannerViewComp size={adSize} adRequest={{ adUnitId: YANDEX_BANNER_AD_UNIT_ID }} onAdLoaded={() => {}} onAdFailedToLoad={() => {}} />;
};

export default BannerAd;
