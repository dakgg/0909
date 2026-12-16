import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Image, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Calendar } from './calendar.jsx';
import {
  calendarEvents, cardSchedule, categoryChoices, compareDealOrder, compareSearchSellerDeals,
  formatSchedule, getSchedule, homeSectionsFor, matchesSchedule, scheduleFilters, sellerLabel,
} from './deal-model.mjs';
import { Button, Heading, Heart, Icon, Muted, Status, colors, useContentInset } from './ui.jsx';

const brandIcon = require('../docs/design/app-icon/icon-192.png');
const tabs = [
  { key: 'home', label: '홈', icon: 'home' },
  { key: 'search', label: '검색', icon: 'search' },
  { key: 'favorites', label: '찜', icon: 'heart' },
];
const favoriteViews = { list: '목록', calendar: '캘린더', seller: '셀러' };
const homePreview = 5;
const storageLocation = Platform.OS === 'web' ? '이 브라우저에' : '이 앱에';

export function Header({ showMenu, onMenu, menuRef }) {
  const inset = useContentInset();
  return (
    <View style={[styles.header, !showMenu && styles.calendarHeader, { paddingHorizontal: inset }]}>
      <View style={styles.brand}>
        <Image source={brandIcon} style={[styles.logo, !showMenu && styles.compactLogo]} accessible={false} />
        <Text style={[styles.brandName, !showMenu && styles.compactBrandName]}>공구모아</Text>
      </View>
      {showMenu && (
        <Pressable ref={menuRef} accessibilityRole="button" accessibilityLabel="메뉴" aria-haspopup="dialog"
          onPress={onMenu} style={styles.menuButton}>
          <Icon name="menu" />
        </Pressable>
      )}
    </View>
  );
}

export function TabBar({ tab, setTab }) {
  return (
    <View style={styles.tabBar} role="navigation" accessibilityLabel="하단 탐색">
      {tabs.map(({ key, label, icon }) => {
        const selected = key === tab;
        const color = selected ? colors.green : '#5f7068';
        return (
          <Pressable key={key} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected }}
            aria-current={selected ? 'page' : undefined} onPress={() => setTab(key)} style={styles.tab}>
            <View style={[styles.tabIcon, selected && styles.tabIconSelected]}>
              <Icon name={icon} color={color} filled={selected && key !== 'search'} strokeWidth={selected ? 2.2 : 1.8} />
            </View>
            <Text style={[styles.tabLabel, { color }, selected && styles.selectedTabLabel]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function WebAdPreview() {
  const inset = useContentInset();
  return (
    <View accessibilityLabel="광고" style={[styles.banner, { marginHorizontal: inset }]}>
      <View style={styles.bannerCopy}>
        <Text style={styles.bannerHint}>광고</Text>
        <Text style={styles.bannerTitle}>배너 광고 영역</Text>
      </View>
      <Text style={styles.bannerHint}>미리보기</Text>
    </View>
  );
}

function Empty({ children, action, onPress }) {
  return (
    <View style={styles.empty}>
      <Muted>{children}</Muted>
      {action && <Button label={action} onPress={onPress} style={styles.emptyAction} />}
    </View>
  );
}

function DealList({ deals, date, now, favoriteIds, ready, onDeal, onToggleDeal }) {
  return (
    <View style={[styles.dealList, date && styles.eventList]}>
      {deals.map((deal, index) => (
        <View key={deal.id} style={date ? styles.eventRow : [styles.productRow, index === 0 && styles.firstProductRow]}>
          <Pressable style={[styles.dealDetails, date && styles.eventDetails]} accessibilityRole="button"
            aria-haspopup="dialog" onPress={(event) => onDeal(deal, event)}>
            <Text style={styles.dealName}>{deal.name}</Text>
            {date ? <Muted style={styles.eventMeta}>{`${deal.seller} · ${calendarEvents(deal, date).join(' · ')}`}</Muted> : (
              <>
                <View style={styles.dealMetaRow}>
                  <Muted style={styles.dealMeta}>{sellerLabel(deal)}</Muted>
                  <Status schedule={getSchedule(deal, now)} compact />
                </View>
                <Muted style={styles.dealMeta}>{cardSchedule(deal)}</Muted>
              </>
            )}
          </Pressable>
          <Heart deal={deal} saved={favoriteIds.has(deal.id)} disabled={!ready}
            style={date ? styles.eventHeart : undefined} onPress={(event) => onToggleDeal(deal, event)} />
        </View>
      ))}
    </View>
  );
}

function CategoryChips({ choices, selected, onSelect, inset, style }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled"
      accessibilityLabel="카테고리" style={[{ marginHorizontal: -inset }, style]}
      contentContainerStyle={[styles.chips, { paddingHorizontal: inset }]}>
      {choices.map((category) => (
        <Button key={category} label={category || '전체'} variant="outline" selected={selected === category}
          onPress={() => onSelect(category)} style={[styles.chip, selected === category && styles.selectedChip]}
          textStyle={selected !== category && styles.inactiveText} />
      ))}
    </ScrollView>
  );
}

function SellerToggle({ seller, saved, short, ready, onToggleSeller }) {
  const label = saved ? (short ? '찜 해제' : '셀러 찜 해제') : '셀러 찜';
  return (
    <Button label={label} accessibilityLabel={`${seller.name} 셀러 ${saved ? '찜 해제' : '찜하기'}`}
      selected={short ? undefined : saved} disabled={!ready} onPress={(event) => onToggleSeller(seller, event)}
      textStyle={styles.sellerToggleText} />
  );
}

function SellerRow({ seller, subtitle, profileRef, onOpen, ...toggle }) {
  return (
    <View style={styles.sellerRow}>
      <Pressable ref={profileRef} accessibilityRole="button" style={styles.sellerProfile} onPress={onOpen}>
        <Text style={styles.dealName}>{seller.name}</Text>
        <Muted style={styles.eventMeta}>{subtitle}</Muted>
      </Pressable>
      <SellerToggle seller={seller} {...toggle} />
    </View>
  );
}

export function Screens({
  tab, setTab, favoriteView, setFavoriteView, searchSellerId, setSearchSellerId, savedSellerId, setSavedSellerId,
  catalog, now, favorites, calendarCollapsed, setCalendarCollapsed, onDeal, onToggleDeal, onToggleSeller,
  scrollRef, onSearchFocusChange,
}) {
  const inset = useContentInset();
  const today = now.slice(0, 10);
  const [homeCategory, setHomeCategory] = useState('');
  const [expandedGroups, setExpandedGroups] = useState(new Set());
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [searchCategory, setSearchCategory] = useState('');
  const [selectedDate, setSelectedDate] = useState(today);
  const previousToday = useRef(today);
  const pageHeading = useRef(null);
  const sellerHeading = useRef(null);
  const searchInput = useRef(null);
  const sellerSwitcher = useRef(null);
  const profileRefs = useRef(new Map());
  const scrollY = useRef(0);
  const returnScroll = useRef({ search: 0, favorites: 0 });

  const { deals, sellers } = catalog;
  const favoriteIds = new Set(favorites.ids);
  const favoriteSellerIds = new Set(favorites.sellers.map(({ id }) => id));
  const savedDeals = deals.filter(({ id }) => favoriteIds.has(id)).sort(compareDealOrder);
  const sellersById = new Map(sellers.map((seller) => [seller.id, seller]));
  const searchSeller = sellersById.get(searchSellerId);
  const oldSavedSeller = favorites.sellers.find(({ id }) => id === savedSellerId);
  const savedSeller = oldSavedSeller && (sellersById.get(savedSellerId) ?? oldSavedSeller);
  const calendarVisible = tab === 'favorites' && favoriteView === 'calendar';
  const showingSeller = tab === 'favorites' && favoriteView === 'seller' ? savedSeller?.id : undefined;
  const showingSearchSeller = tab === 'search' ? searchSeller?.id : undefined;
  const previousRoute = useRef({ tab, favoriteView, showingSeller, showingSearchSeller });

  useEffect(() => {
    const previous = previousToday.current;
    previousToday.current = today;
    setSelectedDate((current) => current === previous ? today : current);
  }, [today]);

  useEffect(() => {
    const before = previousRoute.current;
    previousRoute.current = { tab, favoriteView, showingSeller, showingSearchSeller };
    const returning = tab === before.tab && (
      (tab === 'search' && !showingSearchSeller && before.showingSearchSeller) ||
      (tab === 'favorites' && favoriteView === before.favoriteView && !showingSeller && before.showingSeller)
    );
    if (!returning && tab === before.tab && showingSeller === before.showingSeller && showingSearchSeller === before.showingSearchSeller) return;
    const focusTarget = returning
      ? profileRefs.current.get(`${tab}-${returning}`) ?? (tab === 'search' ? searchInput.current : sellerSwitcher.current)
      : (showingSeller || showingSearchSeller ? sellerHeading.current : pageHeading.current);
    const frame = requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ y: returning ? returnScroll.current[tab] : 0, animated: false });
      if (Platform.OS === 'web') focusTarget?.focus?.({ preventScroll: true });
      else if (focusTarget) AccessibilityInfo.sendAccessibilityEvent(focusTarget, 'focus');
    });
    return () => cancelAnimationFrame(frame);
  }, [tab, favoriteView, showingSearchSeller, showingSeller, scrollRef]);

  const homeDeals = deals.filter((deal) => !getSchedule(deal, now).ended);
  const homeCategories = categoryChoices(homeDeals);
  const searchCategories = categoryChoices(deals);
  const currentHomeCategory = homeCategories.includes(homeCategory) ? homeCategory : '';
  const currentSearchCategory = searchCategories.includes(searchCategory) ? searchCategory : '';
  const renderDeals = (list, date) => (
    <DealList deals={list} date={date} now={now} favoriteIds={favoriteIds} ready={favorites.ready}
      onDeal={onDeal} onToggleDeal={onToggleDeal} />
  );

  function selectHomeCategory(category) {
    setHomeCategory(category);
    setExpandedGroups(new Set());
  }

  function toggleGroup(key) {
    setExpandedGroups((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function openSeller(id, section) {
    returnScroll.current[section] = scrollY.current;
    if (section === 'search') setSearchSellerId(id);
    else setSavedSellerId(id);
  }

  function sellerRow(seller, subtitle, section) {
    const key = `${section}-${seller.id}`;
    return (
      <SellerRow key={seller.id} seller={seller} subtitle={subtitle} short={section === 'favorites'}
        saved={favoriteSellerIds.has(seller.id)} ready={favorites.ready} onToggleSeller={onToggleSeller}
        onOpen={() => openSeller(seller.id, section)} profileRef={(element) => {
          if (element) profileRefs.current.set(key, element);
          else profileRefs.current.delete(key);
        }} />
    );
  }

  function renderHome() {
    return (
      <>
        <Heading ref={pageHeading} level={1}>오늘의 공구</Heading>
        <Muted>{formatSchedule(today, '', true)}</Muted>
        <CategoryChips choices={homeCategories} selected={currentHomeCategory} onSelect={selectHomeCategory}
          inset={inset} style={styles.homeChips} />
        {homeSectionsFor(homeDeals, now, currentHomeCategory).map(({ key, title, deals: group }) => {
          const expanded = expandedGroups.has(key);
          return (
            <View key={key} style={styles.homeGroup}>
              <View style={styles.groupHeading}>
                <Heading style={[styles.groupTitle, key === 'today-close' && styles.closingTitle]}>{title}</Heading>
                <Muted style={styles.groupCount}>{group.length}건</Muted>
              </View>
              {group.length ? renderDeals(expanded ? group : group.slice(0, homePreview)) : (
                <Empty>{`${currentHomeCategory ? `${currentHomeCategory} 중 ` : ''}${title} 공구가 없어요.`}</Empty>
              )}
              {group.length > homePreview && (
                <Button label={expanded ? '접기' : `${title} ${group.length}건 모두 보기`} aria-expanded={expanded}
                  onPress={() => toggleGroup(key)} style={styles.more} />
              )}
            </View>
          );
        })}
      </>
    );
  }

  function renderSearch() {
    if (searchSeller) {
      const own = deals.filter(({ sellerId }) => sellerId === searchSeller.id)
        .sort((a, b) => compareSearchSellerDeals(a, b, now));
      return (
        <>
          <Heading ref={pageHeading} level={1}>공구 검색</Heading>
          <Button label="‹ 검색 결과" variant="text" onPress={() => setSearchSellerId(undefined)} style={styles.searchBack} />
          <View style={styles.sellerHeading}>
            <View style={styles.sellerHeadingCopy}>
              <Heading ref={sellerHeading} style={styles.sellerTitle}>{searchSeller.name}</Heading>
              {Boolean(searchSeller.account) && <Muted style={styles.account}>@{searchSeller.account}</Muted>}
            </View>
            <SellerToggle seller={searchSeller} saved={favoriteSellerIds.has(searchSeller.id)}
              ready={favorites.ready} onToggleSeller={onToggleSeller} />
          </View>
          {own.length ? renderDeals(own) : <Empty>이 셀러의 공구가 아직 없어요.</Empty>}
        </>
      );
    }

    const normalized = query.trim().toLocaleLowerCase('ko');
    const matching = deals.filter((deal) => matchesSchedule(deal, now, filter)
      && (!currentSearchCategory || deal.category === currentSearchCategory)
      && `${deal.name} ${deal.brand ?? ''} ${deal.category ?? ''} ${deal.seller} ${deal.account ?? ''} @${deal.account ?? ''}`
        .toLocaleLowerCase('ko').includes(normalized)).sort(compareDealOrder);
    const matchingSellers = normalized
      ? sellers.filter(({ name, account }) => `${name} ${account ?? ''} @${account ?? ''}`.toLocaleLowerCase('ko').includes(normalized)).slice(0, 10)
      : [];
    const filtered = normalized || currentSearchCategory || filter !== 'all';
    return (
      <>
        <Heading ref={pageHeading} level={1}>공구 검색</Heading>
        <View style={styles.searchBox}>
          <Icon name="search" size={20} color={colors.muted} />
          <TextInput ref={searchInput} autoCorrect={false} autoCapitalize="none" returnKeyType="search"
            accessibilityLabel="상품, 브랜드, 셀러 검색" placeholder="상품, 브랜드, 셀러 검색"
            placeholderTextColor={colors.muted} value={query} onChangeText={setQuery}
            onFocus={() => onSearchFocusChange?.(true)} onBlur={() => onSearchFocusChange?.(false)} style={styles.query} />
        </View>
        <View style={styles.filters} accessibilityLabel="일정 필터">
          {Object.entries(scheduleFilters).map(([key, label]) => (
            <Button key={key} label={label} selected={filter === key} onPress={() => setFilter(key)}
              style={[styles.filter, filter === key && styles.selectedFilter]} textStyle={styles.filterText} />
          ))}
        </View>
        <CategoryChips choices={searchCategories} selected={currentSearchCategory} onSelect={setSearchCategory}
          inset={inset} style={styles.searchChips} />
        {matchingSellers.length > 0 && (
          <View style={styles.sellerResults}>
            <Heading style={styles.searchSectionHeading}>셀러</Heading>
            <View style={styles.sellerList}>
              {matchingSellers.map((seller) => {
                const open = homeDeals.filter(({ sellerId }) => sellerId === seller.id).length;
                const subtitle = [seller.account && `@${seller.account}`, open ? `진행·예정 공구 ${open}건` : '진행 중인 공구 없음']
                  .filter(Boolean).join(' · ');
                return sellerRow(seller, subtitle, 'search');
              })}
            </View>
          </View>
        )}
        <Heading style={styles.searchSectionHeading}>{filtered ? `공구 ${matching.length}건` : '전체 공구'}</Heading>
        {matching.length ? renderDeals(matching) : filtered ? (
          <Empty action="필터 초기화" onPress={() => { setQuery(''); setSearchCategory(''); setFilter('all'); }}>
            조건에 맞는 공구가 없어요.
          </Empty>
        ) : <Empty>표시할 공구가 없어요.</Empty>}
      </>
    );
  }

  function renderFavorites() {
    const showSellers = favoriteView === 'seller';
    const heading = showSellers ? '찜한 셀러' : '찜한 공구';
    const added = showSellers ? `${favorites.sellers.length}명` : `${savedDeals.length}개`;
    const remaining = showSellers ? `남은 셀러 찜 추가 ${favorites.sellerRemaining}회` : `남은 찜 추가 ${favorites.dealRemaining}회`;
    const canPersist = showSellers ? favorites.canPersistSellers : favorites.canPersistDeals;
    return (
      <>
        <Heading ref={pageHeading} level={1}>{heading}</Heading>
        <Muted accessibilityLiveRegion="polite">
          {`${heading} ${added} · ${remaining}${canPersist ? '' : ` · ${storageLocation} 저장할 수 없어요`}`}
        </Muted>
        <View style={styles.switch} accessibilityLabel="찜 보기 방식">
          {Object.entries(favoriteViews).map(([key, label]) => (
            <Pressable key={key} ref={key === 'seller' ? sellerSwitcher : null} accessibilityRole="button"
              accessibilityState={{ selected: favoriteView === key }} aria-pressed={favoriteView === key}
              onPress={() => setFavoriteView(key)} style={[styles.switchButton, favoriteView === key && styles.switchSelected]}>
              <Text style={[styles.switchLabel, favoriteView === key && styles.switchLabelSelected]}>{label}</Text>
            </Pressable>
          ))}
        </View>
        {favoriteView === 'list' && (savedDeals.length ? renderDeals(savedDeals) : (
          <Empty action="공구 둘러보기" onPress={() => setTab('home')}>찜한 공구가 없어요.</Empty>
        ))}
        {calendarVisible && (
          <Calendar saved={savedDeals} today={today} selected={selectedDate} setSelected={setSelectedDate}
            collapsed={calendarCollapsed} setCollapsed={setCalendarCollapsed} disabled={!favorites.ready}
            renderDeals={(list, date) => list.length ? renderDeals(list, date) : (
              <Empty>이날 열리거나 마감되는 찜 공구가 없어요.</Empty>
            )} />
        )}
        {showSellers && (savedSeller ? renderSavedSeller() : renderSavedSellers())}
      </>
    );
  }

  function renderSavedSellers() {
    if (!favorites.sellers.length) return <Empty>찜한 셀러가 없어요. 공구 상세에서 셀러를 찜할 수 있어요.</Empty>;
    return (
      <View style={styles.sellerList}>
        {favorites.sellers.map((previous) => {
          const seller = sellersById.get(previous.id) ?? previous;
          return sellerRow(seller, seller.account ? `@${seller.account} · 공구 보기` : '공구 보기', 'favorites');
        })}
      </View>
    );
  }

  function renderSavedSeller() {
    const own = deals.filter(({ sellerId }) => sellerId === savedSeller.id).sort(compareDealOrder);
    return (
      <>
        <Button label="셀러 목록" onPress={() => setSavedSellerId(undefined)} style={styles.savedBack} />
        <Heading ref={sellerHeading} style={styles.savedHeading}>{savedSeller.name} 공구</Heading>
        {own.length ? renderDeals(own) : <Empty>이 셀러의 공구가 아직 없어요.</Empty>}
      </>
    );
  }

  return (
    <ScrollView ref={scrollRef} style={styles.scroll} keyboardShouldPersistTaps="handled"
      onScroll={(event) => { scrollY.current = event.nativeEvent.contentOffset.y; }} scrollEventThrottle={16}
      contentContainerStyle={[styles.screen, calendarVisible && styles.calendarScreen, { paddingHorizontal: inset }]}>
      {tab === 'home' && renderHome()}
      {tab === 'search' && renderSearch()}
      {tab === 'favorites' && renderFavorites()}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: { minHeight: 62, paddingTop: 10, paddingBottom: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  calendarHeader: { minHeight: 63, paddingVertical: 17, borderBottomWidth: 1, borderBottomColor: '#e3e9e3' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logo: { width: 30, height: 30, borderRadius: 7 },
  compactLogo: { width: 28, height: 28 },
  brandName: { color: colors.ink, fontSize: 22, fontWeight: '700' },
  compactBrandName: { fontSize: 18 },
  menuButton: {
    width: 44, minHeight: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: colors.line, backgroundColor: colors.soft,
  },
  tabBar: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#e3e9e3', backgroundColor: colors.surface },
  tab: { flex: 1, minHeight: 58, alignItems: 'center', justifyContent: 'center', gap: 2 },
  tabIcon: { alignItems: 'center', justifyContent: 'center', minWidth: 58, minHeight: 30, borderRadius: 999 },
  tabIconSelected: { backgroundColor: colors.accent },
  tabLabel: { fontSize: 12 },
  selectedTabLabel: { fontWeight: '800' },
  banner: {
    minHeight: 70, marginVertical: 8, paddingVertical: 8, paddingHorizontal: 14, borderWidth: 1, borderColor: '#ded4ba',
    borderRadius: 12, backgroundColor: '#f5f1e7', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12,
  },
  bannerCopy: { gap: 4, flexShrink: 1 },
  bannerHint: { color: '#594726', fontSize: 12 },
  bannerTitle: { color: '#594726', fontSize: 16, fontWeight: '700' },
  scroll: { flex: 1 },
  screen: { paddingTop: 12, paddingBottom: 24 },
  calendarScreen: { paddingTop: 21, paddingBottom: 40 },
  empty: { paddingTop: 13, paddingBottom: 3 },
  emptyAction: { alignSelf: 'flex-start', marginTop: 10, paddingHorizontal: 12 },
  dealList: { marginTop: 10 },
  eventList: { gap: 10 },
  productRow: {
    flexDirection: 'row', alignItems: 'center', minWidth: 0, gap: 2,
    paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: colors.line,
  },
  firstProductRow: { borderTopWidth: 1, borderTopColor: colors.line },
  eventRow: {
    flexDirection: 'row', alignItems: 'center', minWidth: 0, gap: 6, paddingVertical: 8,
    paddingLeft: 12, paddingRight: 8, borderWidth: 1, borderColor: colors.line, borderRadius: 13,
  },
  dealDetails: { justifyContent: 'center', alignItems: 'flex-start', flex: 1, minWidth: 0, minHeight: 44, gap: 2 },
  eventDetails: { paddingVertical: 3, gap: 4 },
  dealName: { alignSelf: 'stretch', color: colors.ink, fontSize: 15, fontWeight: '700', lineHeight: 19 },
  dealMetaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 3, columnGap: 7 },
  dealMeta: { fontSize: 12, flexShrink: 1 },
  eventMeta: { fontSize: 13 },
  eventHeart: { backgroundColor: '#edf3ed' },
  chips: { alignItems: 'center', gap: 6, paddingVertical: 2 },
  homeChips: { marginTop: 14 },
  searchChips: { marginBottom: 14 },
  chip: { minHeight: 36, borderRadius: 999, paddingHorizontal: 14, flexShrink: 0 },
  selectedChip: { backgroundColor: colors.green, borderColor: colors.green },
  inactiveText: { color: colors.muted },
  homeGroup: { marginTop: 26 },
  groupHeading: { flexDirection: 'row', alignItems: 'baseline', gap: 7, marginBottom: 2 },
  groupTitle: { fontSize: 18 },
  closingTitle: { color: colors.clay },
  groupCount: { fontSize: 13, fontWeight: '600' },
  more: { marginTop: 10 },
  searchBox: {
    minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16, marginBottom: 12,
    paddingHorizontal: 12, backgroundColor: colors.soft, borderWidth: 1, borderColor: colors.line, borderRadius: 13,
  },
  query: { minWidth: 0, flex: 1, minHeight: 48, color: colors.ink, fontSize: 16 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  filter: { minHeight: 28, borderRadius: 999, backgroundColor: '#e6efe8', borderColor: '#e6efe8' },
  selectedFilter: { backgroundColor: colors.green, borderColor: colors.green },
  filterText: { fontSize: 12 },
  searchSectionHeading: { fontSize: 17, marginBottom: 2 },
  sellerResults: { marginBottom: 22 },
  sellerList: { gap: 10, marginTop: 10 },
  sellerRow: {
    flexDirection: 'row', alignItems: 'center', minWidth: 0, gap: 6, paddingVertical: 8, paddingLeft: 12, paddingRight: 8,
    borderWidth: 1, borderColor: colors.line, borderRadius: 13,
  },
  sellerProfile: { flex: 1, minWidth: 0, minHeight: 44, gap: 4, justifyContent: 'center' },
  sellerToggleText: { fontSize: 13 },
  searchBack: { alignSelf: 'flex-start', marginTop: 4, marginBottom: 8, marginLeft: -8 },
  sellerHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 10 },
  sellerHeadingCopy: { flex: 1, minWidth: 0 },
  sellerTitle: { fontSize: 22 },
  account: { marginTop: 2 },
  switch: { flexDirection: 'row', marginVertical: 17, padding: 3, gap: 4, borderRadius: 11, backgroundColor: '#edf2ed' },
  switchButton: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 44, borderRadius: 9 },
  switchSelected: { backgroundColor: colors.surface, boxShadow: '0 1px 3px #172d251a' },
  switchLabel: { color: colors.muted, fontSize: 16 },
  switchLabelSelected: { color: colors.green, fontWeight: '700' },
  savedBack: { alignSelf: 'flex-start' },
  savedHeading: { marginTop: 12 },
});
