import { mountSellerFavorites, sellerRewardAdds } from './favorite-sellers.mjs';

// Keep saved favorites from the catalog before the sheet switched to integer IDs.
const legacyDealIds = new Map([
  ['d-20261208-wingpla-7942qwer', '1'],
  ['d-20261210-ninja-crispi-bodere81', '2'],
  ['d-20261208-obogi-cover-labubear', '3'],
  ['d-20261208-stayfree-monitor-labubear', '4'],
  ['d-20261208-learning-resources-labubear', '5'],
  ['d-20261208-bebenouvo-liner-sancong', '6'],
  ['d-20261207-lebere-spin360-sancong', '7'],
  ['d-20261209-obokran-oni', '8'],
  ['d-20261208-pureung-fishcake-oni', '9'],
  ['d-20261211-lamaze-labubear', '10'],
  ['d-20261214-wingpla-wconcept-hayan', '11'],
]);

const currentDealId = (id) => legacyDealIds.get(id) ?? id;
const baseFavoriteAdds = 10;
const rewardFavoriteAdds = 5;

export function mountFavoritesCalendar({ live = false, home = false, showFavoriteReward, rewardPreview = false } = {}) {
  const byId = (id) => document.getElementById(id);
  const app = document.querySelector('.app');
  const detailDialog = byId('detail');
  const favoriteLimitDialog = byId('favorite-limit');
  const favoriteRewardButton = byId('favorite-watch-ad');
  const favoriteLimitClose = byId('favorite-limit-close');
  const rewardDemo = !live && rewardPreview;
  const watchFavoriteReward = rewardDemo ? async () => true : showFavoriteReward;
  const tabs = document.querySelectorAll('.tab-bar button');
  const analytics = window.gonggumoahAnalytics;
  const koreaClock = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  });
  const labelDate = new Intl.DateTimeFormat('ko-KR', { timeZone: 'UTC', month: 'long', day: 'numeric', weekday: 'long' });
  function koreaMinute() {
    const { year, month, day, hour, minute } = Object.fromEntries(
      koreaClock.formatToParts(new Date()).map(({ type, value }) => [type, value]),
    );
    return `${year}-${month}-${day}T${hour}:${minute}`;
  }
  let now = koreaMinute();
  let today = now.slice(0, 10);
  const dateFromKey = (key) => new Date(`${key}T00:00:00Z`);
  const dateKey = (date) => date.toISOString().slice(0, 10);
  function offsetDate(key, days) {
    const date = dateFromKey(key);
    date.setUTCDate(date.getUTCDate() + days);
    return dateKey(date);
  }

  // Preview records shift with today's date so the interaction stays explorable.
  let deals = live ? [] : [
    ['sample-01', '내열 유리 밀폐용기 세트', '샘플 키친', 'sosohan.table', '주방', 0, 2],
    ['sample-02', '스트라이프 키즈 잠옷', '샘플 키즈', 'daily.kids', '육아', -2, 0],
    ['sample-03', '미니 무쇠 냄비', '샘플 리빙', 'warm.kitchen', '주방', 2, 5],
    ['sample-04', '제주 노지 감귤 3kg', '샘플 마켓', 'jeju.harvest', '식품', 0, 0],
    ['sample-05', '어린이 그림책 5권 세트', '샘플 북스', 'sample.books', '육아', null, 4],
  ].map(([id, name, seller, account, category, from, to]) => ({
    id, name, sellerId: account, seller, account, category,
    startsTime: '10:00',
    endsTime: '23:59',
    starts: from === null ? null : offsetDate(today, from),
    ends: offsetDate(today, to),
  }));
  const startsLater = (deal, minute = now) => Boolean(deal.starts && `${deal.starts}T${deal.startsTime || '00:00'}` > minute);
  const hasEnded = (deal, minute = now) => Boolean(deal.ends && `${deal.ends}T${deal.endsTime || '23:59'}` < minute);
  const matchesSchedule = {
    all: () => true,
    'today-open': (deal) => deal.starts === today,
    'today-close': (deal) => deal.ends === today,
    active: (deal) => deal.starts && deal.ends && !startsLater(deal) && !hasEnded(deal),
    upcoming: startsLater,
  };
  const statusLabels = { 'today-open': '오늘 오픈', 'today-close': '오늘 마감', upcoming: '오픈 예정', active: '진행 중', ended: '마감', unknown: '일정 미정' };
  const storageKey = live ? 'gonggumoah-favorites'
    : rewardDemo ? 'gonggumoah-calendar-preview-reward-favorites' : 'gonggumoah-calendar-preview-favorites';
  const defaultFavorites = live || rewardDemo ? [] : deals.slice(0, 3).map(({ id }) => id);
  const defaultRemaining = rewardDemo ? 0 : baseFavoriteAdds - defaultFavorites.length;
  let favorites = new Set(defaultFavorites);
  let favoriteAddsRemaining = defaultRemaining;
  let canPersist = true;
  let favoritesUnsaved = false;
  let pendingReward;
  let rewardPending = false;
  let rewardFeedbackTimer;

  function restoreFavorites() {
    if (favoritesUnsaved) return;
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey)) ?? { ids: defaultFavorites, remaining: defaultRemaining };
      const ids = Array.isArray(saved) ? saved : saved.ids;
      favorites = new Set((Array.isArray(ids) ? ids : []).filter((id) => typeof id === 'string').map(currentDealId));
      favoriteAddsRemaining = Number.isSafeInteger(saved.remaining) && saved.remaining >= 0
        ? saved.remaining : Math.max(0, baseFavoriteAdds - favorites.size);
      canPersist = true;
    } catch {
      canPersist = false;
    }
  }

  function saveFavorites() {
    // Store the remaining uses and favorite changes together.
    try {
      localStorage.setItem(storageKey, JSON.stringify({ ids: [...favorites], remaining: favoriteAddsRemaining }));
      favoritesUnsaved = false;
      canPersist = true;
    } catch {
      favoritesUnsaved = true;
      canPersist = false;
    }
  }

  function changeFavorites(update) {
    const apply = () => {
      restoreFavorites();
      return update();
    };
    return navigator.locks?.request(storageKey, apply) ?? apply();
  }

  let selected = today;
  let month = today.slice(0, 7);
  const calendarCollapsedKey = 'gonggumoah-calendar-collapsed';
  let calendarCollapsed = false;
  try {
    calendarCollapsed = localStorage.getItem(calendarCollapsedKey) === '1';
  } catch {
    // Without storage the calendar simply opens expanded.
  }
  let filter = 'all';
  let searchCategory = '';
  let homeCategory = '';
  let searchSellerId;
  let searchScroll = 0;
  const expandedGroups = new Set();
  let dataMeta = live ? undefined : { source: 'sample' };
  let dataStatus = live ? undefined : { state: 'sample' };
  const kstTime = new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  });
  const kstClock = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const homePreviewCount = 5;
  let currentDetail;
  const infoHistory = [];
  const favoriteDeals = () => deals.filter(({ id }) => favorites.has(id));
  const sellerFavorites = mountSellerFavorites({
    live, dealRow: row, empty,
    requestReward: (id, trigger) => showFavoriteLimit(id, trigger, 'seller'),
    onChange: () => renderSearch(),
  });
  sellerFavorites.setCatalog(deals);
  restoreFavorites();

  function eventLabels(deal, date) {
    return [deal.starts === date && '오픈', deal.ends === date && '마감'].filter(Boolean);
  }

  function renderFavoriteChange() {
    render();
    if (currentDetail) updateHeart(byId('detail-heart'), currentDetail);
  }

  function toggleFavorite(deal, focusTarget, fallback) {
    if (!deal) return;
    return changeFavorites(() => {
      if (favorites.has(deal.id)) favorites.delete(deal.id);
      else if (favoriteAddsRemaining === 0) {
        showFavoriteLimit(deal.id, byId(focusTarget));
        return;
      } else {
        favorites.add(deal.id);
        favoriteAddsRemaining--;
        analytics?.track('favorite_add');
      }
      saveFavorites();
      renderFavoriteChange();
      (byId(focusTarget) ?? byId(fallback))?.focus({ preventScroll: true });
    });
  }

  function openDialog(dialog, trigger, focusOptions) {
    dialog.scrollTop = 0;
    dialog.addEventListener('close', () => {
      const target = trigger?.id ? byId(trigger.id) ?? trigger : trigger;
      if (target?.isConnected && target.getClientRects().length) target.focus(focusOptions);
      else document.querySelector('.tab-bar [aria-current="page"]').focus(focusOptions);
    }, { once: true });
    dialog.showModal();
  }

  function keepListHeight() {
    if (!detailDialog.open && !favoriteLimitDialog.open) {
      app.style.setProperty('--detail-background-padding', getComputedStyle(app).paddingBlockEnd);
    }
  }

  function releaseListHeight() {
    if (!detailDialog.open && !favoriteLimitDialog.open) app.style.removeProperty('--detail-background-padding');
  }

  function showFavoriteLimit(id, trigger, type = 'deal') {
    if (favoriteLimitDialog.open) return;
    pendingReward = { id, type };
    const seller = type === 'seller';
    const rewardAvailable = watchFavoriteReward && (seller ? sellerFavorites.canPersist() : canPersist);
    const rewardLabel = seller ? '셀러 찜 추가' : '찜 추가';
    const rewardAdds = seller ? sellerRewardAdds : rewardFavoriteAdds;
    byId('favorite-limit-title').textContent = rewardAvailable ? '광고를 보시겠어요?' : `${rewardLabel} 횟수를 모두 썼어요`;
    byId('favorite-limit-description').textContent = rewardAvailable
      ? `광고를 끝까지 보면 ${rewardLabel} ${rewardAdds}회가 충전돼요.`
      : '현재 광고를 볼 수 없어요.';
    byId('favorite-limit-status').textContent = '';
    favoriteRewardButton.hidden = !rewardAvailable;
    favoriteLimitClose.textContent = rewardAvailable ? '나중에' : '확인';
    keepListHeight();
    openDialog(favoriteLimitDialog, trigger, { preventScroll: true });
  }

  async function watchAdForFavorites() {
    if (rewardPending || !favoriteLimitDialog.open || !pendingReward || !watchFavoriteReward || favoriteRewardButton.hidden) return;
    rewardPending = true;
    const { id, type } = pendingReward;
    const status = byId('favorite-limit-status');
    status.textContent = '광고 불러오는 중…';
    favoriteRewardButton.disabled = true;
    favoriteLimitClose.disabled = true;
    try {
      if (await watchFavoriteReward() !== true) {
        status.textContent = '광고를 끝까지 보면 찜 횟수가 충전돼요.';
        return;
      }
      const message = await (type === 'seller' ? sellerFavorites.awardSlots(id) : applyDealReward(id));
      favoriteLimitDialog.close();
      announceFavoriteReward(message);
    } catch {
      status.textContent = '광고를 불러오지 못했어요. 다시 시도해 주세요.';
    } finally {
      rewardPending = false;
      favoriteRewardButton.disabled = false;
      favoriteLimitClose.disabled = false;
      if (favoriteLimitDialog.open) favoriteRewardButton.focus();
    }
  }

  function applyDealReward(dealId) {
    return changeFavorites(() => {
      favoriteAddsRemaining += rewardFavoriteAdds;
      const added = deals.some(({ id }) => id === dealId) && !favorites.has(dealId);
      if (added) {
        favorites.add(dealId);
        favoriteAddsRemaining--;
        analytics?.track('favorite_add');
      }
      saveFavorites();
      renderFavoriteChange();
      return `${added ? '찜했어요. ' : ''}남은 찜 추가 ${favoriteAddsRemaining}회.${canPersist ? '' : ' 이 화면에서만 유지돼요.'}`;
    });
  }

  function announceFavoriteReward(message) {
    clearTimeout(rewardFeedbackTimer);
    const feedback = byId('favorite-reward-feedback');
    const detailFeedback = byId('detail-favorite-reward-feedback');
    feedback.textContent = '';
    detailFeedback.textContent = '';
    const target = detailDialog.open ? detailFeedback : feedback;
    target.textContent = message;
    rewardFeedbackTimer = setTimeout(() => { target.textContent = ''; }, 5000);
  }

  function setStatus(badge, deal) {
    const state = hasEnded(deal) ? 'ended'
      : ['upcoming', 'today-open', 'today-close', 'active'].find((name) => matchesSchedule[name](deal)) ?? 'unknown';
    badge.className = 'pill';
    badge.dataset.state = state;
    badge.textContent = statusLabels[state];
  }

  function formatSchedule(date, time, full = false) {
    if (!date) return '';
    const label = full ? labelDate.format(dateFromKey(date)) : date.slice(5).replace('-', '.');
    return [label, time].filter(Boolean).join(' ');
  }

  function sellerLabel(deal) {
    return deal.account ? `@${deal.account}` : deal.seller;
  }

  // Live deals fall back to the seller profile when the sheet has no post link.
  const instagramLink = (deal) => deal.instagramUrl || (live ? deal.sellerInstagramUrl : '') || '';

  function renderDetailScheduleState(deal) {
    const purchase = byId('purchase');
    const hasLink = !live || Boolean(deal.purchaseUrl);
    const active = matchesSchedule.active(deal);
    purchase.hidden = !hasLink;
    purchase.className = `action ${active ? 'primary' : 'secondary outline'}`;
    purchase.textContent = active ? '구매하러 가기 ↗' : startsLater(deal) ? '상품 미리 보기 ↗' : '상품 페이지 보기 ↗';
    byId('purchase-note').hidden = hasLink;
    setStatus(byId('detail-status'), deal);
  }

  function renderDetail(deal) {
    currentDetail = deal;
    byId('detail-heading').textContent = deal.name;
    byId('detail-info').textContent = sellerLabel(deal);
    sellerFavorites.setDetail(deal);
    byId('detail-start').textContent = formatSchedule(deal.starts, deal.startsTime, true) || '일정 미정';
    byId('detail-end').textContent = formatSchedule(deal.ends, deal.endsTime, true) || '일정 미정';
    renderDetailScheduleState(deal);
    const instagram = byId('instagram');
    instagram.hidden = live && !instagramLink(deal);
    instagram.textContent = deal.instagramUrl || !live ? '인스타그램 공구 게시물 보기 ↗'
      : `${deal.account ? `@${deal.account}` : '셀러'} 인스타그램 보기 ↗`;
    byId('detail-message').hidden = true;
    updateHeart(byId('detail-heart'), deal);
  }

  function showDetail(deal, trigger) {
    renderDetail(deal);
    // Keep the list height when opening the detail hides the banner.
    keepListHeight();
    openDialog(detailDialog, trigger, { preventScroll: true });
    detailDialog.scrollTop = 0;
  }

  function isDetailBackdrop(event) {
    if (event.target !== detailDialog) return false;
    const { left, right, top, bottom } = detailDialog.getBoundingClientRect();
    return event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom;
  }

  function updateHeart(heart, deal) {
    const saved = favorites.has(deal.id);
    heart.setAttribute('aria-label', `${deal.name} 찜${saved ? ' 해제' : '하기'}`);
    heart.setAttribute('aria-pressed', String(saved));
  }

  function cardSchedule(deal) {
    const start = formatSchedule(deal.starts, deal.startsTime);
    const end = formatSchedule(deal.ends, deal.endsTime);
    if (start && end) return `${start} ~ ${end}`;
    if (end) return `${end} 마감`;
    return start ? `${start} 오픈` : '일정 미정';
  }

  function row(deal, section, events = []) {
    const card = document.createElement('article');
    const calendar = section === 'date';
    card.className = calendar ? 'row' : 'row product-row';
    const button = document.createElement('button');
    button.className = 'details';
    button.id = `${section}-details-${deal.id}`;
    const name = document.createElement('b');
    name.textContent = deal.name;
    const meta = document.createElement('span');
    meta.className = 'meta';
    if (calendar) {
      meta.textContent = `${deal.seller} · ${events.join(' · ')}`;
      button.append(name, meta);
    } else {
      const badge = document.createElement('span');
      setStatus(badge, deal);
      const dates = document.createElement('span');
      dates.className = 'meta dates';
      dates.textContent = cardSchedule(deal);
      meta.textContent = sellerLabel(deal);
      button.append(name, meta, badge, dates);
    }
    button.addEventListener('click', () => showDetail(deal, button));

    const heart = document.createElement('button');
    heart.className = 'heart';
    heart.id = `${section}-${deal.id}`;
    heart.type = 'button';
    heart.append(byId('favorites-tab').querySelector('svg').cloneNode(true));
    updateHeart(heart, deal);
    const fallback = calendar ? 'calendar-button' : 'list-button';
    heart.addEventListener('click', () => toggleFavorite(deal, heart.id, fallback));
    card.append(button, heart);
    return card;
  }

  function empty(text) {
    const message = document.createElement('p');
    message.className = 'empty muted';
    message.textContent = text;
    return message;
  }

  // Collapsed shows only the week holding the selected date; arrows then move by week.
  function calendarKeys() {
    if (calendarCollapsed) {
      const sunday = offsetDate(selected, -dateFromKey(selected).getUTCDay());
      return Array.from({ length: 7 }, (_, i) => offsetDate(sunday, i));
    }
    const first = dateFromKey(`${month}-01`);
    const last = new Date(first);
    last.setUTCMonth(last.getUTCMonth() + 1, 0);
    return [
      ...Array(first.getUTCDay()).fill(null),
      ...Array.from({ length: last.getUTCDate() }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`),
    ];
  }

  function renderMonth(saved) {
    const first = dateFromKey(`${month}-01`);
    byId('month-label').textContent = `${first.getUTCFullYear()}년 ${first.getUTCMonth() + 1}월`;
    const toggle = byId('calendar-toggle');
    toggle.setAttribute('aria-expanded', String(!calendarCollapsed));
    toggle.querySelector('span').textContent = calendarCollapsed ? '한 달 펼쳐 보기' : '한 주로 접기';
    byId('previous').setAttribute('aria-label', calendarCollapsed ? '이전 주' : '이전 달');
    byId('next').setAttribute('aria-label', calendarCollapsed ? '다음 주' : '다음 달');
    const days = document.createDocumentFragment();
    for (const key of calendarKeys()) {
      if (!key) {
        days.append(document.createElement('span'));
        continue;
      }
      const events = saved.flatMap((deal) => eventLabels(deal, key));
      const open = events.filter((event) => event === '오픈').length;
      const close = events.length - open;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = key.startsWith(month) ? 'day' : 'day other-month';
      button.id = `day-${key}`;
      button.setAttribute('aria-label', `${labelDate.format(dateFromKey(key))}, 오픈 ${open}건, 마감 ${close}건`);
      button.setAttribute('aria-pressed', String(key === selected));
      if (key === today) button.setAttribute('aria-current', 'date');
      const marks = document.createElement('span');
      marks.className = 'marks';
      for (const [count, style] of [[open, 'mark'], [close, 'mark close']]) {
        if (!count) continue;
        const mark = document.createElement('i');
        mark.className = style;
        mark.setAttribute('aria-hidden', 'true');
        marks.append(mark);
      }
      button.append(String(Number(key.slice(8))), marks);
      button.addEventListener('click', () => {
        selected = key;
        month = key.slice(0, 7);
        renderCalendar(favoriteDeals());
        byId(`day-${key}`).focus();
      });
      days.append(button);
    }
    byId('month-grid').replaceChildren(days);
  }

  function renderCalendar(saved) {
    renderMonth(saved);
    byId('selected-date').textContent = labelDate.format(dateFromKey(selected));
    const matching = saved.filter((deal) => eventLabels(deal, selected).length);
    const rows = matching.map((deal) => row(deal, 'date', eventLabels(deal, selected)));
    byId('day-deals').replaceChildren(...(rows.length ? rows : [empty('이날 열리거나 마감되는 찜 공구가 없어요.')]));
  }

  function resetFilters() {
    byId('search').value = '';
    searchCategory = '';
    selectFilter('all');
    byId('filters').querySelector('[data-filter="all"]').focus();
  }

  // Most common categories first so the chips people need fit without scrolling.
  function categoryChoices(list) {
    const counts = new Map();
    for (const { category } of list) if (category) counts.set(category, (counts.get(category) ?? 0) + 1);
    return [...counts].sort(([a, x], [b, y]) => (a === '기타') - (b === '기타') || y - x || a.localeCompare(b, 'ko'))
      .map(([category]) => category);
  }

  function renderChips(container, choices, current, onSelect) {
    const focusedId = container.contains(document.activeElement) ? document.activeElement.id : undefined;
    const chips = ['', ...choices].map((choice) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'pill';
      chip.id = `${container.id}-${choice || 'all'}`;
      chip.textContent = choice || '전체';
      chip.setAttribute('aria-pressed', String(choice === current));
      chip.addEventListener('click', () => {
        onSelect(choice);
        byId(chip.id)?.focus({ preventScroll: true });
      });
      return chip;
    });
    container.replaceChildren(...chips);
    if (focusedId) byId(focusedId)?.focus({ preventScroll: true });
  }

  const endKey = (deal) => `${deal.ends ?? '9999-12-31'}T${deal.endsTime || '23:59'}`;
  const startKey = (deal) => `${deal.starts ?? '9999-12-31'}T${deal.startsTime || '00:00'}`;
  const byEnd = (a, b) => endKey(a).localeCompare(endKey(b));
  const homeGroups = [
    // A deal opening later today belongs to 오픈 예정 until it opens, even if it also closes today.
    { key: 'today-close', title: '오늘 마감', match: (deal) => matchesSchedule['today-close'](deal) && !startsLater(deal), sort: byEnd },
    { key: 'active', title: '진행 중', match: matchesSchedule.active, sort: byEnd },
    { key: 'upcoming', title: '오픈 예정', match: matchesSchedule.upcoming, sort: (a, b) => startKey(a).localeCompare(startKey(b)) },
    { key: 'unknown', title: '일정 미정', match: () => true, sort: (a, b) => a.name.localeCompare(b.name, 'ko') },
  ];

  function renderHome() {
    const current = deals.filter((deal) => !hasEnded(deal));
    const choices = categoryChoices(current);
    if (!choices.includes(homeCategory)) homeCategory = '';
    renderChips(byId('home-categories'), choices, homeCategory, (choice) => {
      homeCategory = choice;
      expandedGroups.clear();
      renderHome();
    });

    const buckets = new Map(homeGroups.map(({ key }) => [key, []]));
    for (const deal of current) {
      if (homeCategory && deal.category !== homeCategory) continue;
      buckets.get(homeGroups.find(({ match }) => match(deal)).key).push(deal);
    }
    const sections = homeGroups.filter(({ key }) => buckets.get(key).length).map(({ key, title, sort }) => {
      const items = buckets.get(key).sort(sort);
      const expanded = expandedGroups.has(key);
      const section = document.createElement('section');
      section.className = 'home-group';
      section.dataset.group = key;
      section.setAttribute('aria-labelledby', `home-group-${key}`);
      const heading = document.createElement('h2');
      heading.id = `home-group-${key}`;
      const count = document.createElement('span');
      count.className = 'count';
      count.textContent = `${items.length}건`;
      heading.append(title, count);
      const list = document.createElement('div');
      list.className = 'cards product-list';
      list.append(...(expanded ? items : items.slice(0, homePreviewCount)).map((deal) => row(deal, 'all')));
      section.append(heading, list);
      if (items.length > homePreviewCount) {
        const more = document.createElement('button');
        more.type = 'button';
        more.className = 'secondary more-button';
        more.id = `home-more-${key}`;
        more.setAttribute('aria-expanded', String(expanded));
        more.textContent = expanded ? '접기' : `${title} ${items.length}건 모두 보기`;
        more.addEventListener('click', () => {
          if (expanded) expandedGroups.delete(key);
          else expandedGroups.add(key);
          renderHome();
          const next = byId(more.id);
          next?.focus({ preventScroll: !expanded });
          if (expanded) byId(heading.id)?.scrollIntoView({ block: 'nearest' });
        });
        section.append(more);
      }
      return section;
    });
    byId('home-groups').replaceChildren(...(sections.length ? sections
      : [homeCategory
        ? emptyWithAction(`${homeCategory} 공구가 지금은 없어요.`, '전체 카테고리 보기', () => {
          homeCategory = '';
          renderHome();
          byId('home-categories-all')?.focus();
        })
        : empty('진행 중이거나 예정된 공구가 없어요.')]));
  }

  const normalizeQuery = (value) => value.trim().toLocaleLowerCase('ko');
  const sellerText = (seller) => `${seller.name} ${seller.account ?? ''} @${seller.account ?? ''}`.toLocaleLowerCase('ko');

  function sellerFavoriteButton(seller, id) {
    const button = document.createElement('button');
    button.type = 'button';
    button.id = id;
    button.className = 'secondary seller-favorite-button';
    updateSellerFavoriteButton(button, seller);
    button.addEventListener('click', async () => {
      await sellerFavorites.toggle(seller.id, button);
      byId(id)?.focus({ preventScroll: true });
    });
    return button;
  }

  function updateSellerFavoriteButton(button, seller) {
    const saved = sellerFavorites.isSaved(seller.id);
    button.textContent = saved ? '찜 해제' : '셀러 찜';
    button.setAttribute('aria-label', `${seller.name} 셀러 ${saved ? '찜 해제' : '찜하기'}`);
    button.setAttribute('aria-pressed', String(saved));
  }

  function sellerResult(seller) {
    const item = document.createElement('article');
    item.className = 'row seller-row';
    const profile = document.createElement('button');
    profile.type = 'button';
    profile.className = 'details';
    profile.id = `search-seller-${seller.id}`;
    const name = document.createElement('b');
    name.textContent = seller.name;
    const meta = document.createElement('span');
    meta.className = 'meta';
    const open = deals.filter((deal) => deal.sellerId === seller.id && !hasEnded(deal)).length;
    meta.textContent = [seller.account && `@${seller.account}`, open ? `진행·예정 공구 ${open}건` : '진행 중인 공구 없음']
      .filter(Boolean).join(' · ');
    profile.append(name, meta);
    profile.addEventListener('click', () => showSearchSeller(seller.id));
    item.append(profile, sellerFavoriteButton(seller, `search-seller-favorite-${seller.id}`));
    return item;
  }

  function showSearchSeller(id) {
    searchScroll = window.scrollY;
    searchSellerId = id;
    renderSearch();
    window.scrollTo(0, 0);
    byId('search-seller-heading').focus({ preventScroll: true });
  }

  function closeSearchSeller() {
    if (byId('search-view').hidden || !searchSellerId) return false;
    const id = searchSellerId;
    searchSellerId = undefined;
    renderSearch();
    window.scrollTo(0, searchScroll);
    (byId(`search-seller-${id}`) ?? byId('search')).focus({ preventScroll: true });
    return true;
  }

  function renderSearchSeller(seller) {
    byId('search-seller-heading').textContent = seller.name;
    byId('search-seller-account').textContent = seller.account ? `@${seller.account}` : '';
    updateSellerFavoriteButton(byId('search-seller-favorite'), seller);
    const own = deals.filter((deal) => deal.sellerId === seller.id)
      .sort((a, b) => hasEnded(a) - hasEnded(b) || byEnd(a, b));
    byId('search-seller-deals').replaceChildren(...(own.length
      ? own.map((deal) => row(deal, 'seller-page'))
      : [empty('이 셀러의 공구가 아직 없어요.')]));
  }

  function selectFilter(next) {
    filter = next;
    for (const button of byId('filters').children) {
      button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
    }
    renderSearch();
  }

  function emptyWithAction(text, label, action) {
    const message = empty(text);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'secondary';
    button.textContent = label;
    button.addEventListener('click', action);
    message.append(button);
    return message;
  }

  function renderSearch() {
    const seller = searchSellerId && sellerFavorites.seller(searchSellerId);
    if (!seller) searchSellerId = undefined;
    byId('search-main').hidden = Boolean(seller);
    byId('search-seller').hidden = !seller;
    if (seller) renderSearchSeller(seller);

    const choices = categoryChoices(deals);
    if (!choices.includes(searchCategory)) searchCategory = '';
    renderChips(byId('search-categories'), choices, searchCategory, (choice) => {
      searchCategory = choice;
      renderSearch();
    });

    const query = normalizeQuery(byId('search').value);
    const sellers = query ? sellerFavorites.sellers().filter((item) => sellerText(item).includes(query)).slice(0, 10) : [];
    byId('seller-results').hidden = !sellers.length;
    byId('seller-result-list').replaceChildren(...sellers.map(sellerResult));

    const category = searchCategory;
    const matching = deals.filter((deal) => matchesSchedule[filter](deal)
      && (!category || deal.category === category)
      && `${deal.name} ${deal.brand ?? ''} ${deal.category ?? ''} ${deal.seller} ${deal.account ?? ''} @${deal.account ?? ''}`.toLocaleLowerCase('ko').includes(query));
    const filtered = query || category || filter !== 'all';
    byId('search-results').textContent = filtered ? `공구 ${matching.length}건` : '전체 공구';
    const rows = matching.map((deal) => row(deal, 'search'));
    if (!rows.length) rows.push(filtered
      ? emptyWithAction('조건에 맞는 공구가 없어요.', '필터 초기화', resetFilters)
      : empty('표시할 공구가 없어요.'));
    byId('search-deals').replaceChildren(...rows);
  }

  function renderDataInfo() {
    const set = (id, text, state) => {
      const field = byId(id);
      field.textContent = text;
      if (state) field.dataset.state = state;
      else delete field.dataset.state;
    };
    const date = dataMeta?.date ? new Date(dataMeta.date) : undefined;
    set('data-date', dataMeta?.source === 'sample' ? '예시 데이터' : date && Number.isFinite(date.getTime()) ? kstTime.format(date) : '-');
    const open = deals.filter((deal) => !hasEnded(deal)).length;
    set('data-deals', `${deals.length}건 (진행·예정 ${open}건)`);
    set('data-sellers', `${sellerFavorites.sellers().length}곳`);
    set('data-source', {
      bundled: '앱에 포함된 데이터', cached: '이 기기에 저장된 최신 데이터', cdn: '서버에서 받은 최신 데이터', sample: '프로토타입 샘플',
    }[dataMeta?.source] ?? '불러오는 중');
    const at = dataStatus?.at ? kstClock.format(dataStatus.at) : '';
    set('data-check', {
      off: '서버 갱신 미사용', checking: '확인 중…', latest: `최신 상태 (${at} 확인)`, updated: `${at} 새 데이터로 갱신`,
      failed: `확인 실패 · 기존 데이터 사용 (${at})`, sample: '-',
    }[dataStatus?.state] ?? '확인 전', dataStatus?.state);
    set('data-version', dataMeta?.hash ? dataMeta.hash.slice(0, 8) : '-');
  }

  function render() {
    renderDataInfo();
    const saved = favoriteDeals();
    byId('favorite-count').textContent = `찜한 공구 ${saved.length}개 · 남은 찜 추가 ${favoriteAddsRemaining}회${canPersist ? '' : ' · 이 브라우저에 저장할 수 없어요'}`;
    renderHome();
    renderSearch();
    const rows = saved.length ? saved.map((deal) => row(deal, 'list')) : [emptyWithAction('찜한 공구가 없어요.', '공구 둘러보기', () => showSection('home'))];
    byId('list').replaceChildren(...rows);
    renderCalendar(saved);
    sellerFavorites.render();
  }

  function refreshClock() {
    const next = koreaMinute();
    if (next === now) return;
    const nextDay = next.slice(0, 10);
    const dayChanged = nextDay !== today;
    const crossedBoundary = dayChanged || deals.some((deal) => startsLater(deal) !== startsLater(deal, next)
      || hasEnded(deal) !== hasEnded(deal, next));
    if (dayChanged && selected === today) {
      selected = nextDay;
      month = nextDay.slice(0, 7);
    }
    now = next;
    today = nextDay;
    if (!crossedBoundary) return;

    const focused = document.activeElement;
    byId('today-label').textContent = labelDate.format(dateFromKey(today));
    render();
    if (currentDetail && byId('detail').open) renderDetailScheduleState(currentDetail);
    if (focused?.id && !focused.isConnected) byId(focused.id)?.focus({ preventScroll: true });
  }

  function refreshOnMinute() {
    setTimeout(() => {
      refreshClock();
      refreshOnMinute();
    }, 60_000 - Date.now() % 60_000);
  }

  const calendarVisible = () => !byId('favorites').hidden && !byId('calendar-view').hidden;

  function syncHeader() {
    app.classList.toggle('calendar-screen', calendarVisible());
    byId('menu-button').hidden = calendarVisible();
  }

  function showSection(section, moveFocus = true) {
    const wasVisible = calendarVisible();
    const panel = byId(section);
    const changed = panel.hidden;
    for (const tab of tabs) {
      const id = tab.getAttribute('aria-controls');
      const active = id === section;
      byId(id).hidden = !active;
      if (active) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    }
    syncHeader();
    if (changed) {
      scrollTo(0, 0);
      if (moveFocus) panel.querySelector('h1').focus({ preventScroll: true });
    }
    if (!wasVisible && calendarVisible()) analytics?.track('favorites_calendar_view');
  }

  function showView(view) {
    const wasVisible = calendarVisible();
    const calendar = view === 'calendar';
    const sellers = view === 'seller';
    byId('calendar-view').hidden = !calendar;
    byId('list').hidden = view !== 'list';
    byId('seller-view').hidden = !sellers;
    byId('favorites-heading').textContent = sellers ? '찜한 셀러' : '찜한 공구';
    byId('favorite-count').hidden = sellers;
    byId('favorite-seller-count').hidden = !sellers;
    byId('calendar-button').setAttribute('aria-pressed', String(calendar));
    byId('list-button').setAttribute('aria-pressed', String(view === 'list'));
    byId('seller-view-button').setAttribute('aria-pressed', String(sellers));
    syncHeader();
    if (!wasVisible && calendarVisible()) analytics?.track('favorites_calendar_view');
  }

  function moveMonth(amount) {
    if (calendarCollapsed) {
      selected = offsetDate(selected, amount * 7);
      month = selected.slice(0, 7);
      renderCalendar(favoriteDeals());
      return;
    }
    const date = dateFromKey(`${month}-01`);
    date.setUTCMonth(date.getUTCMonth() + amount);
    selected = dateKey(date);
    month = selected.slice(0, 7);
    renderCalendar(favoriteDeals());
  }

  function showInfo(page) {
    byId('privacy').hidden = page !== 'privacy';
    byId('support').hidden = page !== 'support';
    byId('info').setAttribute('aria-labelledby', `${page}-heading`);
    byId('info').scrollTop = 0;
    byId('info-back').focus();
  }

  function backFromInfo() {
    const previous = infoHistory.pop();
    if (previous) showInfo(previous);
    else byId('info').close();
  }

  function showMenuPanel(serviceInfo) {
    byId('menu-panel').hidden = serviceInfo;
    byId('service-panel').hidden = !serviceInfo;
    byId('service-menu').setAttribute('aria-labelledby', serviceInfo ? 'service-title' : 'menu-title');
  }

  function backFromMenu() {
    if (byId('service-panel').hidden) {
      byId('service-menu').close();
    } else {
      showMenuPanel(false);
      byId('menu-service').focus();
    }
  }

  byId('today-label').textContent = labelDate.format(dateFromKey(today));
  for (const tab of tabs) {
    tab.addEventListener('click', () => showSection(tab.getAttribute('aria-controls')));
  }
  byId('list-button').addEventListener('click', () => showView('list'));
  byId('calendar-button').addEventListener('click', () => showView('calendar'));
  byId('seller-view-button').addEventListener('click', () => showView('seller'));
  byId('calendar-toggle').addEventListener('click', () => {
    calendarCollapsed = !calendarCollapsed;
    try {
      localStorage.setItem(calendarCollapsedKey, calendarCollapsed ? '1' : '0');
    } catch {
      // The choice still applies to this screen.
    }
    renderCalendar(favoriteDeals());
  });
  byId('previous').addEventListener('click', () => moveMonth(-1));
  byId('next').addEventListener('click', () => moveMonth(1));
  byId('today').addEventListener('click', () => {
    selected = today;
    month = today.slice(0, 7);
    renderCalendar(favoriteDeals());
  });
  byId('search').addEventListener('input', renderSearch);
  byId('search-seller-back').addEventListener('click', closeSearchSeller);
  byId('search-seller-favorite').addEventListener('click', async () => {
    if (!searchSellerId) return;
    await sellerFavorites.toggle(searchSellerId, byId('search-seller-favorite'));
    byId('search-seller-favorite').focus({ preventScroll: true });
  });
  for (const button of byId('filters').children) {
    button.addEventListener('click', () => selectFilter(button.dataset.filter));
  }
  byId('detail-heart').append(byId('favorites-tab').querySelector('svg').cloneNode(true));
  byId('detail-heart').addEventListener('click', () => toggleFavorite(currentDetail, 'detail-heart'));
  favoriteRewardButton.addEventListener('click', watchAdForFavorites);
  favoriteLimitClose.addEventListener('click', () => {
    if (!rewardPending) favoriteLimitDialog.close();
  });
  favoriteLimitDialog.addEventListener('cancel', (event) => {
    if (rewardPending) event.preventDefault();
  });
  favoriteLimitDialog.addEventListener('close', () => {
    if (!favoriteLimitDialog.open) pendingReward = undefined;
    releaseListHeight();
  });
  let backdropPress;
  detailDialog.addEventListener('pointerdown', (event) => {
    backdropPress = event.button === 0 && event.isPrimary && isDetailBackdrop(event)
      ? { x: event.clientX, y: event.clientY }
      : undefined;
  });
  detailDialog.addEventListener('pointercancel', () => { backdropPress = undefined; });
  detailDialog.addEventListener('click', (event) => {
    const start = backdropPress;
    backdropPress = undefined;
    if (start && isDetailBackdrop(event) && Math.hypot(event.clientX - start.x, event.clientY - start.y) <= 8) {
      detailDialog.close();
    }
  });
  detailDialog.addEventListener('close', () => {
    currentDetail = undefined;
    sellerFavorites.setDetail();
    backdropPress = undefined;
    byId('detail-favorite-reward-feedback').textContent = '';
    releaseListHeight();
  });
  for (const [id, link] of [['purchase', (deal) => deal.purchaseUrl], ['instagram', instagramLink]]) {
    byId(id).addEventListener('click', () => {
      if (id === 'purchase') {
        refreshClock();
        if (byId(id).hidden) return;
      }
      const url = currentDetail && link(currentDetail);
      if (url) window.open(url, '_blank', 'noopener');
      else byId('detail-message').hidden = false;
    });
  }
  for (const button of document.querySelectorAll('[data-close]')) {
    button.addEventListener('click', () => button.closest('dialog').close());
  }
  byId('menu-button').addEventListener('click', (event) => {
    showMenuPanel(false);
    openDialog(byId('service-menu'), event.currentTarget);
  });
  byId('menu-service').addEventListener('click', () => {
    showMenuPanel(true);
    byId('service-back').focus();
  });
  byId('service-back').addEventListener('click', backFromMenu);
  byId('service-menu').addEventListener('cancel', (event) => {
    event.preventDefault();
    backFromMenu();
  });
  for (const button of document.querySelectorAll('[data-info]')) {
    button.addEventListener('click', () => {
      infoHistory.length = 0;
      openDialog(byId('info'), button);
      showInfo(button.dataset.info);
    });
  }
  byId('privacy-support').addEventListener('click', () => {
    infoHistory.push('privacy');
    showInfo('support');
  });
  byId('info-back').addEventListener('click', backFromInfo);
  byId('info').addEventListener('cancel', (event) => {
    event.preventDefault();
    backFromInfo();
  });
  document.addEventListener('gonggumoah:android-back', (event) => {
    if (favoriteLimitDialog.open) {
      event.preventDefault();
      if (!rewardPending) favoriteLimitDialog.close();
      return;
    }
    const dialog = document.querySelector('#info[open], #detail[open], #service-menu[open]');
    if (!dialog) {
      if (sellerFavorites.closeDeals() || closeSearchSeller()) event.preventDefault();
      return;
    }
    event.preventDefault();
    if (byId('info').open) backFromInfo();
    else if (byId('service-menu').open) backFromMenu();
    else dialog.close();
  });
  // The site consent UI supplies an updated true/false choice through this event.
  window.addEventListener('gonggumoah:analytics-consent', ({ detail }) => {
    if (analytics?.setConsent(detail) && calendarVisible()) analytics.track('favorites_calendar_view');
  });
  window.addEventListener('storage', (event) => {
    if (event.key !== storageKey && event.key !== null) return;
    const focused = document.activeElement;
    restoreFavorites();
    renderFavoriteChange();
    if (focused?.id && !focused.isConnected) byId(focused.id)?.focus({ preventScroll: true });
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refreshClock();
  });
  render();
  refreshOnMinute();
  const initialView = home ? 'home' : new URLSearchParams(location.search).get('view');
  if (initialView === 'home' || initialView === 'search') {
    showSection(initialView === 'home' ? 'home' : 'search-view', false);
    showView('list');
  }
  const showCatalog = (loaded, sellers, meta) => {
    if (meta) dataMeta = meta;
    deals = loaded.map((deal) => ({ ...deal, id: currentDealId(deal.id) }));
    sellerFavorites.setCatalog(deals, sellers);
    restoreFavorites();
    render();
    if (currentDetail) {
      const updated = deals.find((deal) => deal.id === currentDetail.id);
      if (updated) renderDetail(updated);
      else byId('detail').close();
    }
  };
  showCatalog.setDataStatus = (status) => {
    dataStatus = status;
    renderDataInfo();
  };
  return showCatalog;
}
