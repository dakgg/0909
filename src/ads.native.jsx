import React, { useEffect, useState } from 'react';
import Constants from 'expo-constants';
import { isRunningInExpoGo } from 'expo';
import { Platform, StyleSheet, TurboModuleRegistry, View } from 'react-native';
import { demoBannerUnits, demoRewardedUnits } from '../web/admob-ids.mjs';

const testAds = Constants.expoConfig?.extra?.adMobTest === true && !isRunningInExpoGo();
const requestOptions = { requestNonPersonalizedAdsOnly: true };
const bannerUnit = demoBannerUnits[Platform.OS];
const rewardUnit = demoRewardedUnits[Platform.OS];

let ads;
if (testAds && TurboModuleRegistry.get('RNGoogleMobileAdsModule')) {
  try {
    ads = require('react-native-google-mobile-ads');
  } catch (error) {
    console.warn('AdMob 테스트 모듈을 시작하지 못했어요.', error);
  }
}

export const canShowFavoriteReward = Boolean(ads && rewardUnit);
let initialization;

function initializeAds() {
  initialization ??= Promise.resolve().then(() => ads.default().initialize()).catch((error) => {
    initialization = undefined;
    throw error;
  });
  return initialization;
}

function TestBanner({ width }) {
  const [adHeight, setAdHeight] = useState(0);
  const [failed, setFailed] = useState(false);
  const NativeBanner = ads.BannerAd;

  return failed ? null : (
    <View
      accessibilityElementsHidden={adHeight === 0}
      importantForAccessibility={adHeight ? 'auto' : 'no-hide-descendants'}
      style={[styles.bannerSlot, { height: adHeight }, adHeight > 0 && styles.bannerSpacing]}
    >
      <NativeBanner
        unitId={bannerUnit}
        size={ads.BannerAdSize.LARGE_ANCHORED_ADAPTIVE_BANNER}
        width={width}
        requestOptions={requestOptions}
        onAdLoaded={({ height }) => setAdHeight(Math.max(0, Math.ceil(height)))}
        onSizeChange={({ height }) => setAdHeight((current) => current > 0 ? Math.ceil(height) : 0)}
        onAdFailedToLoad={(error) => {
          setFailed(true);
          console.warn('AdMob 테스트 배너를 표시하지 못했어요.', error);
        }}
      />
    </View>
  );
}

export function BannerAd() {
  const [ready, setReady] = useState(false);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    if (!ads || !bannerUnit) return undefined;
    let active = true;
    initializeAds().then(() => {
      if (active) setReady(true);
    }).catch((error) => console.warn('AdMob 테스트 배너를 시작하지 못했어요.', error));
    return () => { active = false; };
  }, []);

  if (!ready) return null;
  return (
    <View onLayout={({ nativeEvent }) => setWidth(Math.floor(nativeEvent.layout.width))}>
      {width > 0 && <TestBanner key={width} width={width} />}
    </View>
  );
}

export async function showFavoriteReward() {
  if (!canShowFavoriteReward) return false;
  await initializeAds();

  const { RewardedAd, AdEventType, RewardedAdEventType } = ads;
  const ad = RewardedAd.createForAdRequest(rewardUnit, requestOptions);
  let loadTimeout;
  try {
    return await new Promise((resolve, reject) => {
      let earned = false;
      loadTimeout = setTimeout(() => reject(new Error('AdMob rewarded ad timed out.')), 30_000);
      ad.addAdEventsListener(({ type, payload }) => {
        switch (type) {
          case RewardedAdEventType.LOADED:
            clearTimeout(loadTimeout);
            Promise.resolve().then(() => ad.show()).catch(reject);
            break;
          case RewardedAdEventType.EARNED_REWARD:
            earned = true;
            break;
          case AdEventType.CLOSED:
            resolve(earned);
            break;
          case AdEventType.ERROR:
            reject(payload);
            break;
        }
      });
      ad.load();
    });
  } finally {
    clearTimeout(loadTimeout);
    ad.destroy();
  }
}

const styles = StyleSheet.create({
  bannerSlot: { alignItems: 'center', overflow: 'hidden' },
  bannerSpacing: { marginTop: 8 },
});
