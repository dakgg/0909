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

export const currentDealId = (id) => legacyDealIds.get(id) ?? id;
export const favoriteKeys = { deal: 'gonggumoah-favorites', seller: 'gonggumoah-favorite-sellers' };
export const rewardAdds = { deal: 5, seller: 3 };
const baseAdds = { deal: 10, seller: 3 };

export function readFavoriteGroup(type, value) {
  const saved = JSON.parse(value ?? 'null');
  const raw = type === 'deal' ? (Array.isArray(saved) ? saved : saved?.ids) : saved?.sellers;
  const items = new Map();
  for (const item of Array.isArray(raw) ? raw : []) {
    if (type === 'deal' && typeof item === 'string') {
      const id = currentDealId(item);
      items.set(id, id);
    } else if (type === 'seller' && typeof item?.id === 'string' && typeof item.name === 'string') {
      items.set(item.id, { id: item.id, name: item.name, account: typeof item.account === 'string' ? item.account : '' });
    }
  }
  const remaining = Number.isSafeInteger(saved?.remaining) && saved.remaining >= 0 ? saved.remaining
    : Math.max(0, baseAdds[type] - (type === 'deal' ? items.size : 0));
  return { items, remaining, canPersist: true, unsaved: false };
}

export function serializeFavoriteGroup(type, { items, remaining }) {
  return JSON.stringify({ [type === 'deal' ? 'ids' : 'sellers']: [...items.values()], remaining });
}
