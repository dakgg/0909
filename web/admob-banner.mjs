import { AdMob, BannerAdPluginEvents, BannerAdPosition, BannerAdSize } from '@capacitor-community/admob';

const demoBannerUnits = {
  android: 'ca-app-pub-3940256099942544/9214589741',
  ios: 'ca-app-pub-3940256099942544/2435281174',
};

export async function mountAdMobBanner(platform) {
  const adId = demoBannerUnits[platform];
  if (!adId) return;

  const app = document.querySelector('.app');
  const search = document.getElementById('search');
  const viewport = window.visualViewport;
  const options = { adId, adSize: BannerAdSize.ADAPTIVE_BANNER, position: BannerAdPosition.BOTTOM_CENTER, npa: true };
  const listeners = [];
  let baselineHeight = viewport?.height ?? window.innerHeight;
  let baselineWidth = window.innerWidth;
  let searchFocused = document.activeElement === search;
  let keyboardOpened = false;
  let bannerState = 'preparing';
  let knownHeight = 0;
  let updating = false;

  const canShow = () => !document.hidden && !searchFocused && !keyboardOpened && !document.querySelector('dialog[open]');
  const reserveSpace = (height) => app.style.setProperty(
    '--banner-space', height > 0 ? `calc(${height}px + var(--banner-gap))` : '0px',
  );

  async function syncVisibility() {
    if (updating || bannerState === 'preparing' || bannerState === 'failed') return;
    updating = true;
    try {
      while (bannerState !== 'failed' && (bannerState === 'visible') !== canShow()) {
        if (!canShow()) {
          bannerState = 'hidden';
          await AdMob.hideBanner();
          reserveSpace(0);
          continue;
        }
        const wasPrepared = bannerState === 'prepared';
        bannerState = 'visible';
        reserveSpace(knownHeight);
        if (wasPrepared) await AdMob.showBanner(options);
        else await AdMob.resumeBanner();
        if (bannerState === 'visible') {
          const { height } = await AdMob.getBannerSize();
          if (height > 0 && canShow()) reserveSpace(height);
        }
      }
    } catch (error) {
      fail(error);
    } finally {
      updating = false;
    }
  }

  function updateViewport() {
    const height = viewport?.height ?? window.innerHeight;
    if (baselineWidth !== window.innerWidth) {
      baselineWidth = window.innerWidth;
      baselineHeight = height;
    }
    if (!searchFocused && !keyboardOpened) baselineHeight = Math.max(baselineHeight, height);
    if (document.activeElement === search && baselineHeight - height > 80) keyboardOpened = true;
    if (keyboardOpened && baselineHeight - height <= 80) {
      keyboardOpened = false;
      // Android can dismiss the keyboard while leaving the search field focused.
      searchFocused = false;
    }
    void syncVisibility();
  }

  const onFocus = () => { searchFocused = true; updateViewport(); };
  const onBlur = () => { searchFocused = false; updateViewport(); };
  const dialogObserver = new MutationObserver(syncVisibility);

  function fail(error) {
    if (bannerState === 'failed') return;
    bannerState = 'failed';
    reserveSpace(0);
    dialogObserver.disconnect();
    document.removeEventListener('visibilitychange', syncVisibility);
    search.removeEventListener('focus', onFocus);
    search.removeEventListener('pointerdown', onFocus);
    search.removeEventListener('blur', onBlur);
    viewport?.removeEventListener('resize', updateViewport);
    window.removeEventListener('resize', updateViewport);
    for (const listener of listeners) void listener.remove().catch(() => {});
    void AdMob.removeBanner().catch(() => {});
    console.warn('AdMob 테스트 배너를 표시하지 못했어요.', error);
  }

  app.classList.add('native-banner-layout');
  for (const dialog of document.querySelectorAll('dialog')) {
    dialogObserver.observe(dialog, { attributeFilter: ['open'] });
  }
  document.addEventListener('visibilitychange', syncVisibility);
  search.addEventListener('focus', onFocus);
  search.addEventListener('pointerdown', onFocus);
  search.addEventListener('blur', onBlur);
  viewport?.addEventListener('resize', updateViewport);
  window.addEventListener('resize', updateViewport);

  try {
    await AdMob.initialize();
    listeners.push(await AdMob.addListener(BannerAdPluginEvents.SizeChanged, ({ height }) => {
      if (height <= 0) return;
      knownHeight = height;
      if (bannerState === 'visible' && canShow()) reserveSpace(height);
    }));
    listeners.push(await AdMob.addListener(BannerAdPluginEvents.FailedToLoad, fail));
    // Load offscreen so a delayed response cannot cover a dialog or the keyboard.
    await AdMob.prepareBanner(options);
    if (bannerState === 'failed') return;
    knownHeight = (await AdMob.getAdaptiveBannerSize()).height;
    if (bannerState === 'failed') return;
    bannerState = 'prepared';
    await syncVisibility();
  } catch (error) {
    fail(error);
  }
}
