const dateLabel = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'UTC', month: 'long', day: 'numeric', weekday: 'long',
});

export const scheduleFilters = {
  all: '전체',
  'today-open': '오늘 오픈',
  'today-close': '오늘 마감',
  active: '진행 중',
  upcoming: '오픈 예정',
};

const statusLabels = { ...scheduleFilters, ended: '마감', unknown: '일정 미정' };

export function getSchedule(deal, now) {
  const today = now.slice(0, 10);
  const upcoming = Boolean(deal.starts && `${deal.starts}T${deal.startsTime || '00:00'}` > now);
  const ended = Boolean(deal.ends && `${deal.ends}T${deal.endsTime || '23:59'}` < now);
  const active = Boolean(deal.starts) && !upcoming && !ended;
  const todayOpen = deal.starts === today;
  const todayClose = deal.ends === today;
  const states = { ended, upcoming, 'today-open': todayOpen, 'today-close': todayClose, active };
  const state = Object.keys(states).find((key) => states[key]) ?? 'unknown';
  return { state, label: statusLabels[state], active, upcoming, ended, todayOpen, todayClose };
}

export function matchesSchedule(deal, now, filter) {
  if (filter === 'all') return true;
  const { active, upcoming, todayOpen, todayClose } = getSchedule(deal, now);
  return { active, upcoming, 'today-open': todayOpen, 'today-close': todayClose }[filter];
}

export function compareDealOrder(a, b) {
  return (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER);
}

function endKey(deal) {
  return `${deal.ends ?? '9999-12-31'}T${deal.endsTime || '23:59'}`;
}

function startKey(deal) {
  return `${deal.starts ?? '9999-12-31'}T${deal.startsTime || '00:00'}`;
}

function byEnd(a, b) {
  return endKey(a).localeCompare(endKey(b));
}

const homeSections = [
  { key: 'active', sort: byEnd },
  { key: 'today-close', sort: byEnd, always: true },
  { key: 'upcoming', sort: (a, b) => startKey(a).localeCompare(startKey(b)) },
  { key: 'unknown', sort: (a, b) => a.name.localeCompare(b.name, 'ko') },
];

export function homeSectionsFor(deals, now, category) {
  const buckets = Object.fromEntries(homeSections.map(({ key }) => [key, []]));
  for (const deal of deals) {
    if (category && deal.category !== category) continue;
    const { ended, upcoming, todayClose, active } = getSchedule(deal, now);
    if (ended) continue;
    const key = upcoming ? 'upcoming' : todayClose ? 'today-close' : active ? 'active' : 'unknown';
    buckets[key].push(deal);
  }
  return homeSections.filter(({ key, always }) => always || buckets[key].length).map(({ key, sort }) => ({
    key,
    title: statusLabels[key],
    deals: buckets[key].sort((a, b) => compareDealOrder(a, b) || sort(a, b)),
  }));
}

export function compareSearchSellerDeals(a, b, now) {
  return getSchedule(a, now).ended - getSchedule(b, now).ended || compareDealOrder(a, b) || byEnd(a, b);
}

export function categoryChoices(deals) {
  const counts = new Map();
  for (const { category } of deals) if (category) counts.set(category, (counts.get(category) ?? 0) + 1);
  return ['', ...[...counts]
    .sort(([a, x], [b, y]) => (a === '기타') - (b === '기타') || y - x || a.localeCompare(b, 'ko'))
    .map(([category]) => category)];
}

export function sellerLabel(deal) {
  return deal.account ? `@${deal.account}` : deal.seller;
}

function dateFromKey(key) {
  return new Date(`${key}T00:00:00Z`);
}

export function formatSchedule(date, time, full = false) {
  if (!date) return '';
  const label = full ? dateLabel.format(dateFromKey(date)) : date.slice(5).replace('-', '.');
  return time ? `${label} ${time}` : label;
}

export function cardSchedule(deal) {
  const start = formatSchedule(deal.starts, deal.startsTime);
  const end = formatSchedule(deal.ends, deal.endsTime);
  if (start && end) return `${start} ~ ${end}`;
  if (end) return `${end} 마감`;
  return start ? `${start} 오픈` : '일정 미정';
}

export function offsetDate(key, days) {
  const date = dateFromKey(key);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function moveCalendarDate(selected, collapsed, amount) {
  if (collapsed) return offsetDate(selected, amount * 7);
  const date = dateFromKey(`${selected.slice(0, 7)}-01`);
  date.setUTCMonth(date.getUTCMonth() + amount);
  return date.toISOString().slice(0, 10);
}

export function calendarDays(selected, collapsed) {
  if (collapsed) {
    const sunday = offsetDate(selected, -dateFromKey(selected).getUTCDay());
    return [Array.from({ length: 7 }, (_, index) => offsetDate(sunday, index))];
  }
  const month = selected.slice(0, 7);
  const first = dateFromKey(`${month}-01`);
  const last = new Date(first);
  last.setUTCMonth(last.getUTCMonth() + 1, 0);
  const days = [
    ...Array(first.getUTCDay()).fill(null),
    ...Array.from({ length: last.getUTCDate() }, (_, index) => `${month}-${String(index + 1).padStart(2, '0')}`),
  ];
  const weeks = [];
  for (let index = 0; index < days.length; index += 7) {
    const week = days.slice(index, index + 7);
    weeks.push([...week, ...Array(7 - week.length).fill(null)]);
  }
  return weeks;
}

export function calendarEvents(deal, date) {
  return [deal.starts === date && '오픈', deal.ends === date && '마감'].filter(Boolean);
}
