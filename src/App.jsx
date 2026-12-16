import React, { useEffect, useRef, useState } from 'react';
import { BackHandler, Keyboard, Platform, StatusBar, StyleSheet, Text, View } from 'react-native';
import { initialWindowMetrics, SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { loadCatalog } from '../web/catalog-client.mjs';
import { BannerAd, canShowFavoriteReward, showFavoriteReward } from './ads';
import { currentDealId } from './favorite-data.mjs';
import config from './generated/catalog.json';
import { Overlays } from './Overlays';
import { catalogBaseUrl, storage, watchForeground } from './platform';
import { Header, Screens, TabBar, WebAdPreview } from './screens';
import { colors } from './ui';
import { useFavorites } from './useFavorites';

function koreaMinute() {
  return new Date(Date.now() + 9 * 60 * 60_000).toISOString().slice(0, 16);
}

function useKoreaMinute() {
  const [minute, setMinute] = useState(koreaMinute);
  useEffect(() => {
    let timer;
    function tick() {
      clearTimeout(timer);
      setMinute(koreaMinute());
      timer = setTimeout(tick, 60_000 - Date.now() % 60_000);
    }
    tick();
    const unwatch = watchForeground(tick);
    return () => {
      clearTimeout(timer);
      unwatch();
    };
  }, []);
  return minute;
}

function useCatalog() {
  const [catalog, setCatalog] = useState({ deals: [], sellers: [] });
  useEffect(() => {
    let active = true;
    void loadCatalog(config, (deals, sellers, meta) => {
      if (active) setCatalog({
        deals: deals.map((deal) => ({ ...deal, id: currentDealId(deal.id) })),
        sellers,
        meta,
      });
    }, { storage, baseUrl: catalogBaseUrl() }).catch((error) => console.warn('공구 데이터를 표시하지 못했어요.', error));
    return () => { active = false; };
  }, []);
  return catalog;
}

function CatalogApp() {
  const [tab, setTab] = useState('home');
  const [favoriteView, setFavoriteView] = useState('list');
  const [searchSellerId, setSearchSellerId] = useState();
  const [savedSellerId, setSavedSellerId] = useState();
  const [dealId, setDealId] = useState();
  const [pages, setPages] = useState([]);
  const [reward, setReward] = useState();
  const [feedback, setFeedback] = useState('');
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const rewardRunning = useRef(false);
  const scrollRef = useRef(null);
  const catalog = useCatalog();
  const currentCatalog = useRef(catalog);
  const now = useKoreaMinute();
  const { favorites, change, syncSellerMetadata, calendarCollapsed, setCalendarCollapsed } = useFavorites();
  const deal = dealId && catalog.deals.find(({ id }) => id === dealId);
  const seller = deal && catalog.sellers.find(({ id }) => id === deal.sellerId);
  const page = pages.at(-1);
  const overlayOpen = Boolean(deal || page || reward);

  useEffect(() => {
    currentCatalog.current = catalog;
    if (favorites.ready && catalog.sellers.length) {
      void syncSellerMetadata(catalog.sellers).catch((error) => console.warn('찜한 셀러 정보를 갱신하지 못했어요.', error));
    }
  }, [catalog, favorites.ready, syncSellerMetadata]);

  useEffect(() => {
    if (dealId && !deal) setDealId(undefined);
  }, [dealId, deal]);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = setTimeout(() => setFeedback(''), 5000);
    return () => clearTimeout(timer);
  }, [feedback]);

  useEffect(() => {
    if (Platform.OS === 'web') return undefined;
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setKeyboardVisible(true));
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setKeyboardVisible(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'android') return undefined;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (tab === 'search' && searchSellerId) {
        setSearchSellerId(undefined);
        return true;
      }
      if (tab === 'favorites' && favoriteView === 'seller' && savedSellerId) {
        setSavedSellerId(undefined);
        return true;
      }
      return false;
    });
    return () => back.remove();
  }, [tab, searchSellerId, favoriteView, savedSellerId]);

  function closeOverlay() {
    if (reward) {
      if (!rewardRunning.current) setReward(undefined);
    } else if (page) {
      setPages((stack) => stack.slice(0, -1));
    } else {
      setDealId(undefined);
      setFeedback('');
    }
  }

  function changeFavorite(type, item) {
    if (!favorites.ready) return;
    const value = type === 'deal' ? item.id : { id: item.id, name: item.name, account: item.account };
    void change(type, item.id, value).then((result) => {
      if (result.limited) setReward((current) => current ?? {
        type, item, available: canShowFavoriteReward && result.canPersist, busy: false, status: '',
      });
    }).catch((error) => console.warn('찜을 변경하지 못했어요.', error));
  }

  async function watchReward() {
    if (!reward?.available || rewardRunning.current) return;
    const { type, item } = reward;
    rewardRunning.current = true;
    setReward({ ...reward, busy: true, status: '광고 불러오는 중…' });
    try {
      if (await showFavoriteReward() !== true) {
        setReward({ ...reward, status: '광고를 끝까지 보면 찜 횟수가 충전돼요.' });
        return;
      }
      const collection = type === 'deal' ? currentCatalog.current.deals : currentCatalog.current.sellers;
      const current = collection.find(({ id }) => id === item.id);
      const value = current && (type === 'deal' ? current.id : { id: current.id, name: current.name, account: current.account });
      const result = await change(type, item.id, value, true);
      const sellerReward = type === 'seller';
      const added = result.added ? (sellerReward ? '셀러를 찜했어요. ' : '찜했어요. ') : '';
      setFeedback(`${added}남은 ${sellerReward ? '셀러 ' : ''}찜 추가 ${result.remaining}회.${result.canPersist ? '' : ' 이 화면에서만 유지돼요.'}`);
      setReward(undefined);
    } catch {
      setReward({ ...reward, status: '광고를 불러오지 못했어요. 다시 시도해 주세요.' });
    } finally {
      rewardRunning.current = false;
    }
  }

  const calendarVisible = tab === 'favorites' && favoriteView === 'calendar';
  const toggleDeal = (item) => changeFavorite('deal', item);
  const toggleSeller = (item) => changeFavorite('seller', item);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.app} aria-hidden={overlayOpen} importantForAccessibility={overlayOpen ? 'no-hide-descendants' : 'auto'}>
        <Header showMenu={!calendarVisible} onMenu={() => setPages(['menu'])} />
        <Screens
          tab={tab} setTab={setTab}
          favoriteView={favoriteView} setFavoriteView={setFavoriteView}
          searchSellerId={searchSellerId} setSearchSellerId={setSearchSellerId}
          savedSellerId={savedSellerId} setSavedSellerId={setSavedSellerId}
          catalog={catalog} now={now} favorites={favorites}
          calendarCollapsed={calendarCollapsed} setCalendarCollapsed={setCalendarCollapsed}
          onDeal={(item) => { if (Platform.OS !== 'web') Keyboard.dismiss(); setDealId(item.id); }}
          onToggleDeal={toggleDeal} onToggleSeller={toggleSeller} scrollRef={scrollRef}
        />
        <View style={styles.footer}>
          {!overlayOpen && !!feedback && <Text accessibilityLiveRegion="polite" style={styles.toast}>{feedback}</Text>}
          <TabBar tab={tab} setTab={setTab} />
          {Platform.OS === 'web' ? <WebAdPreview />
            : !keyboardVisible && !overlayOpen && <BannerAd />}
        </View>
      </View>
      <Overlays
        deal={deal} seller={seller} page={page} reward={reward} onClose={closeOverlay}
        onPage={(next) => setPages((stack) => [...stack, next])} onReward={watchReward}
        favorites={favorites} now={now} meta={catalog.meta} feedback={feedback}
        onToggleDeal={toggleDeal} onToggleSeller={toggleSeller}
      />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider initialMetrics={Platform.OS === 'web' ? undefined : initialWindowMetrics}>
      <CatalogApp />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.paper, alignItems: 'center' },
  app: { flex: 1, alignSelf: 'center', width: '100%', maxWidth: 430, backgroundColor: colors.surface },
  footer: { position: 'relative', backgroundColor: colors.surface },
  toast: {
    position: 'absolute', bottom: '100%', alignSelf: 'center', marginBottom: 12, zIndex: 2,
    maxWidth: '92%', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10,
    fontSize: 14, color: colors.surface, backgroundColor: colors.green,
  },
});
