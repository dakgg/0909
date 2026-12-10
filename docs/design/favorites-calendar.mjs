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

export function mountFavoritesCalendar({ live = false, home = false } = {}) {
  const byId = (id) => document.getElementById(id);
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
    ['sample-01', '내열 유리 밀폐용기 세트', '샘플 키친', 'sosohan.table', '주방', 29900, 0, 2],
    ['sample-02', '스트라이프 키즈 잠옷', '샘플 키즈', 'daily.kids', '육아', 18900, -2, 0],
    ['sample-03', '미니 무쇠 냄비', '샘플 리빙', 'warm.kitchen', '주방', 39900, 2, 5],
    ['sample-04', '제주 노지 감귤 3kg', '샘플 마켓', 'jeju.harvest', '식품', 15900, 0, 0],
    ['sample-05', '어린이 그림책 5권 세트', '샘플 북스', 'sample.books', '육아', 24900, null, 4],
  ].map(([id, name, seller, account, category, price, from, to], index) => ({
    id, name, seller, account, category, price,
    photo: index < 4 ? id : null,
    startsTime: '10:00',
    endsTime: '23:59',
    verified: today,
    verifiedTime: '11:20',
    starts: from === null ? null : offsetDate(today, from),
    ends: offsetDate(today, to),
  }));
  const startsLater = (deal, minute = now) => Boolean(deal.starts && `${deal.starts}T${deal.startsTime || '00:00'}` > minute);
  const hasEnded = (deal, minute = now) => Boolean(deal.ends && `${deal.ends}T${deal.endsTime || '23:59'}` < minute);
  const matchesSchedule = {
    all: () => true,
    'today-open': (deal) => deal.starts === today,
    'today-close': (deal) => deal.ends === today,
    active: (deal) => !deal.soldOut && deal.starts && deal.ends && !startsLater(deal) && !hasEnded(deal),
    upcoming: startsLater,
  };
  const statusLabels = { 'today-open': '오늘 오픈', 'today-close': '오늘 마감', upcoming: '오픈 예정', active: '진행 중', ended: '마감', unknown: '일정 미정', soldOut: '품절' };
  const number = new Intl.NumberFormat('ko-KR');

  const storageKey = live ? 'gonggumoah-favorites' : 'gonggumoah-calendar-preview-favorites';
  let canPersist = true;
  function initialFavorites() {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved === null) return new Set(live ? [] : ['sample-01', 'sample-02', 'sample-03']);
      const ids = JSON.parse(saved);
      if (Array.isArray(ids)) return new Set(ids.filter((id) => typeof id === 'string').map(currentDealId));
    } catch {
      canPersist = false;
    }
    return new Set();
  }

  const favorites = initialFavorites();
  let selected = today;
  let month = today.slice(0, 7);
  let filter = 'all';
  let currentDetail;
  const infoHistory = [];
  const favoriteDeals = () => deals.filter(({ id }) => favorites.has(id));

  function eventLabels(deal, date) {
    return [deal.starts === date && '오픈', deal.ends === date && '마감'].filter(Boolean);
  }

  function toggleFavorite(deal, focusTarget, fallback) {
    if (favorites.has(deal.id)) favorites.delete(deal.id);
    else {
      favorites.add(deal.id);
      analytics?.track('favorite_add');
    }
    try { localStorage.setItem(storageKey, JSON.stringify([...favorites])); canPersist = true; }
    catch { canPersist = false; }
    render();
    if (currentDetail) updateHeart(byId('detail-heart'), currentDetail);
    (byId(focusTarget) ?? byId(fallback)).focus();
  }

  function openDialog(dialog, trigger) {
    dialog.scrollTop = 0;
    dialog.addEventListener('close', () => {
      const target = trigger.id ? byId(trigger.id) ?? trigger : trigger;
      if (target.isConnected) target.focus();
      else (byId('home').hidden ? byId('favorites-tab') : byId('home-tab')).focus();
    }, { once: true });
    dialog.showModal();
  }

  function setStatus(badge, deal) {
    const state = deal.soldOut ? 'soldOut'
      : hasEnded(deal) ? 'ended'
      : ['upcoming', 'today-open', 'today-close', 'active'].find((name) => matchesSchedule[name](deal)) ?? 'unknown';
    badge.className = 'pill';
    badge.dataset.state = state;
    badge.textContent = statusLabels[state];
  }

  function setArt(art, deal, large = false) {
    art.className = large ? 'product-art detail-art' : 'product-art';
    art.setAttribute('aria-hidden', 'true');
    art.replaceChildren();
    delete art.dataset.photo;
    if (deal.photo) art.dataset.photo = deal.photo;
    else {
      const icon = byId('home-tab').querySelector('svg').cloneNode(true);
      art.append(icon);
    }
  }

  function formatSchedule(date, time, full = false) {
    if (!date) return '';
    const label = full ? labelDate.format(dateFromKey(date)) : date.slice(5).replace('-', '.');
    return [label, time].filter(Boolean).join(' ');
  }

  function sellerLabel(deal) {
    return deal.account ? `@${deal.account}` : deal.seller;
  }

  function renderDetailScheduleState(deal) {
    byId('purchase').hidden = !matchesSchedule.active(deal) || (live && !deal.purchaseUrl);
    setStatus(byId('detail-status'), deal);
  }

  function renderDetail(deal) {
    currentDetail = deal;
    byId('detail-heading').textContent = deal.name;
    byId('detail-info').textContent = sellerLabel(deal);
    byId('detail-price').hidden = deal.price == null;
    byId('detail-price').textContent = deal.price == null ? '' : `${number.format(deal.price)}원`;
    byId('detail-start').textContent = formatSchedule(deal.starts, deal.startsTime, true) || '일정 미정';
    byId('detail-end').textContent = formatSchedule(deal.ends, deal.endsTime, true) || '일정 미정';
    byId('detail-checked').hidden = !deal.verified;
    byId('detail-checked').textContent = `마지막 확인 ${formatSchedule(deal.verified, deal.verifiedTime, true)}`;
    renderDetailScheduleState(deal);
    byId('instagram').hidden = live && !deal.instagramUrl;
    byId('detail-message').hidden = true;
    updateHeart(byId('detail-heart'), deal);
    setArt(byId('detail-art'), deal, true);
  }

  function showDetail(deal, trigger) {
    renderDetail(deal);
    openDialog(byId('detail'), trigger);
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
      const art = document.createElement('span');
      setArt(art, deal);
      const copy = document.createElement('span');
      copy.className = 'product-copy';
      const badge = document.createElement('span');
      setStatus(badge, deal);
      const dates = document.createElement('span');
      dates.className = 'meta';
      dates.textContent = cardSchedule(deal);
      meta.textContent = sellerLabel(deal);
      copy.append(badge, name, meta, dates);
      button.append(art, copy);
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

  function renderMonth(saved) {
    const first = dateFromKey(`${month}-01`);
    const nextMonth = new Date(first);
    nextMonth.setUTCMonth(nextMonth.getUTCMonth() + 1, 0);
    byId('month-label').textContent = `${first.getUTCFullYear()}년 ${first.getUTCMonth() + 1}월`;
    const days = document.createDocumentFragment();
    for (let i = 0; i < first.getUTCDay(); i++) days.append(document.createElement('span'));
    for (let i = 1; i <= nextMonth.getUTCDate(); i++) {
      const key = `${month}-${String(i).padStart(2, '0')}`;
      const events = saved.flatMap((deal) => eventLabels(deal, key));
      const open = events.filter((event) => event === '오픈').length;
      const close = events.length - open;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'day';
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
      button.append(String(i), marks);
      button.addEventListener('click', () => {
        selected = key;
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
    updateBanner();
  }

  function updateBanner() {
    const visibleResults = byId('list').hidden ? byId('day-deals') : byId('list');
    const banner = byId('favorites-banner');
    banner.hidden = !visibleResults.querySelector('article');
    if (byId('list').hidden) byId('favorites').append(banner);
    else byId('list').append(banner);
  }

  function resetFilters() {
    byId('search').value = '';
    byId('category').value = '';
    selectFilter('all');
  }

  function selectFilter(next) {
    filter = next;
    for (const button of byId('filters').children) {
      button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
    }
    renderHome();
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

  function renderHome() {
    const query = byId('search').value.trim().toLocaleLowerCase('ko');
    const category = byId('category').value;
    const matching = deals.filter((deal) => matchesSchedule[filter](deal)
      && (!category || deal.category === category)
      && `${deal.name} ${deal.brand ?? ''} ${deal.seller} ${deal.account}`.toLocaleLowerCase('ko').includes(query));
    byId('home-results').textContent = query || category || filter !== 'all' ? '검색 결과' : '전체 공구';
    const rows = matching.map((deal) => row(deal, 'all'));
    if (rows.length >= 2) {
      const banner = byId('favorites-banner').cloneNode(true);
      banner.removeAttribute('id');
      banner.hidden = false;
      rows.splice(2, 0, banner);
    }
    byId('all-deals').replaceChildren(...(rows.length ? rows : [emptyWithAction('조건에 맞는 공구가 없어요.', '필터 초기화', resetFilters)]));
  }

  function render() {
    const saved = favoriteDeals();
    byId('favorite-count').textContent = canPersist ? `이 브라우저에서 찜한 공구 ${saved.length}개` : `찜한 공구 ${saved.length}개 · 이 브라우저에 저장할 수 없어요`;
    renderHome();
    const banner = byId('favorites-banner');
    const rows = saved.length ? saved.map((deal) => row(deal, 'list')) : [emptyWithAction('찜한 공구가 없어요.', '공구 둘러보기', () => showSection('home'))];
    byId('list').replaceChildren(...rows, banner);
    renderCalendar(saved);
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
    document.querySelector('.app').classList.toggle('calendar-screen', calendarVisible());
    byId('service-button').hidden = calendarVisible();
  }

  function showSection(section) {
    const wasVisible = calendarVisible();
    const changed = byId(section).hidden;
    for (const id of ['home', 'favorites']) {
      const active = id === section;
      byId(id).hidden = !active;
      if (active) byId(`${id}-tab`).setAttribute('aria-current', 'page');
      else byId(`${id}-tab`).removeAttribute('aria-current');
    }
    syncHeader();
    if (changed) scrollTo(0, 0);
    if (!wasVisible && calendarVisible()) analytics?.track('favorites_calendar_view');
  }

  function showView(view) {
    const wasVisible = calendarVisible();
    const calendar = view === 'calendar';
    byId('calendar-view').hidden = !calendar;
    byId('list').hidden = calendar;
    byId('calendar-button').setAttribute('aria-pressed', String(calendar));
    byId('list-button').setAttribute('aria-pressed', String(!calendar));
    syncHeader();
    updateBanner();
    if (!wasVisible && calendarVisible()) analytics?.track('favorites_calendar_view');
  }

  function moveMonth(amount) {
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

  byId('today-label').textContent = labelDate.format(dateFromKey(today));
  byId('home-tab').addEventListener('click', () => showSection('home'));
  byId('favorites-tab').addEventListener('click', () => showSection('favorites'));
  byId('list-button').addEventListener('click', () => showView('list'));
  byId('calendar-button').addEventListener('click', () => showView('calendar'));
  byId('previous').addEventListener('click', () => moveMonth(-1));
  byId('next').addEventListener('click', () => moveMonth(1));
  byId('today').addEventListener('click', () => {
    selected = today;
    month = today.slice(0, 7);
    renderCalendar(favoriteDeals());
  });
  byId('search').addEventListener('input', renderHome);
  byId('category').addEventListener('change', renderHome);
  for (const button of byId('filters').children) {
    button.addEventListener('click', () => selectFilter(button.dataset.filter));
  }
  byId('detail-heart').append(byId('favorites-tab').querySelector('svg').cloneNode(true));
  byId('detail-heart').addEventListener('click', () => toggleFavorite(currentDetail, 'detail-heart'));
  byId('detail').addEventListener('close', () => { currentDetail = undefined; });
  for (const [id, field] of [['purchase', 'purchaseUrl'], ['instagram', 'instagramUrl']]) {
    byId(id).addEventListener('click', () => {
      if (id === 'purchase') {
        refreshClock();
        if (byId(id).hidden) return;
      }
      const url = currentDetail?.[field];
      if (url) window.open(url, '_blank', 'noopener');
      else byId('detail-message').hidden = false;
    });
  }
  for (const button of document.querySelectorAll('[data-close]')) {
    button.addEventListener('click', () => button.closest('dialog').close());
  }
  byId('service-button').addEventListener('click', (event) => openDialog(byId('service-menu'), event.currentTarget));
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
  // The site consent UI supplies an updated true/false choice through this event.
  window.addEventListener('gonggumoah:analytics-consent', ({ detail }) => {
    if (analytics?.setConsent(detail) && calendarVisible()) analytics.track('favorites_calendar_view');
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refreshClock();
  });
  render();
  refreshOnMinute();
  if (home || new URLSearchParams(location.search).get('view') === 'home') {
    showSection('home');
    showView('list');
  }
  return (loaded) => {
    deals = loaded.map((deal) => ({ ...deal, id: currentDealId(deal.id) }));
    const category = byId('category');
    const lastCategory = category.value;
    const choices = [...new Set(deals.map((deal) => deal.category).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, 'ko'));
    category.replaceChildren(new Option('카테고리', ''), ...choices.map((choice) => new Option(choice, choice)));
    if (choices.includes(lastCategory)) category.value = lastCategory;
    render();
    if (currentDetail) {
      const updated = deals.find((deal) => deal.id === currentDetail.id);
      if (updated) renderDetail(updated);
      else byId('detail').close();
    }
  };
}
