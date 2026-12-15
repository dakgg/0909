import { AdMob } from '@capacitor-community/admob';
import { initializeAdMob } from './admob-client.mjs';
import { demoRewardedUnits } from './admob-ids.mjs';

export async function showFavoriteRewardAd(platform) {
  const adId = demoRewardedUnits[platform];
  await initializeAdMob();
  await AdMob.prepareRewardVideoAd({ adId, npa: true });
  try {
    await AdMob.showRewardVideoAd({ adId });
    return true;
  } catch (error) {
    if (error?.code === 'REWARDED_AD_CANCELLED') return false;
    throw error;
  }
}
