export const sellerRewardAdds = 3;

export function mountSellerFavorites({ live, dealRow, compareDeals, empty, requestReward, onChange }) {
  const byId = (id) => document.getElementById(id);
  const detailButton = byId('detail-seller-favorite');
  const storageKey = live ? 'gonggumoah-favorite-sellers' : 'gonggumoah-preview-favorite-sellers';
  let activeSellerId;
  let detailSellerId;
  let listScroll = 0;
  let deals = [];
  let catalog = new Map();
  let favorites = new Map();
  let remaining = 3;
  let canPersist = true;
  let unsaved = false;

  function restore() {
    if (unsaved) return;
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      const sellers = Array.isArray(saved?.sellers) ? saved.sellers : [];
      favorites = new Map(sellers.filter((item) => typeof item?.id === 'string' && typeof item.name === 'string')
        .map(({ id, name, account }) => [id, { id, name, account: typeof account === 'string' ? account : '' }]));
      remaining = Number.isSafeInteger(saved?.remaining) && saved.remaining >= 0 ? saved.remaining : 3;
      canPersist = true;
    } catch {
      canPersist = false;
    }
  }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ sellers: [...favorites.values()], remaining }));
      unsaved = false;
      canPersist = true;
    } catch {
      unsaved = true;
      canPersist = false;
    }
  }

  function change(update) {
    const apply = () => {
      restore();
      return update();
    };
    return navigator.locks?.request(storageKey, apply) ?? apply();
  }

  function updateDetail() {
    const seller = catalog.get(detailSellerId);
    detailButton.hidden = !seller;
    if (!seller) return;
    const saved = favorites.has(seller.id);
    detailButton.textContent = saved ? '셀러 찜 해제' : '셀러 찜';
    detailButton.setAttribute('aria-label', `${seller.name} ${detailButton.textContent}`);
    detailButton.setAttribute('aria-pressed', String(saved));
  }

  function toggle(id, trigger) {
    return change(() => {
      const saved = favorites.has(id);
      const seller = catalog.get(id);
      if (!saved && !seller) return;
      if (!saved && remaining === 0) {
        requestReward(id, trigger);
        return;
      }
      if (saved) favorites.delete(id);
      else {
        favorites.set(id, seller);
        remaining -= 1;
      }
      save();
      const nextProfile = trigger.closest('article')?.nextElementSibling?.querySelector('[data-seller-id]')?.id;
      render();
      if (!trigger.isConnected) (byId(nextProfile) ?? byId('seller-view-button')).focus({ preventScroll: true });
    });
  }

  function sellerRow(seller) {
    const item = document.createElement('article');
    item.className = 'row seller-row';

    const profile = document.createElement('button');
    profile.className = 'details';
    profile.id = `saved-seller-${seller.id}`;
    profile.dataset.sellerId = seller.id;
    profile.type = 'button';
    const name = document.createElement('b');
    name.textContent = seller.name;
    const meta = document.createElement('span');
    meta.className = 'meta';
    meta.textContent = seller.account ? `@${seller.account} · 공구 보기` : '공구 보기';
    profile.append(name, meta);
    profile.addEventListener('click', () => {
      listScroll = window.scrollY;
      activeSellerId = seller.id;
      render();
      window.scrollTo(0, 0);
      byId('saved-seller-heading').focus({ preventScroll: true });
    });

    const remove = document.createElement('button');
    remove.className = 'secondary seller-favorite-button';
    remove.type = 'button';
    remove.textContent = '찜 해제';
    remove.setAttribute('aria-label', `${seller.name} 셀러 찜 해제`);
    remove.addEventListener('click', () => toggle(seller.id, remove));
    item.append(profile, remove);
    return item;
  }

  function render() {
    byId('favorite-seller-count').textContent = `찜한 셀러 ${favorites.size}명 · 남은 셀러 찜 추가 ${remaining}회${canPersist ? '' : ' · 이 브라우저에 저장할 수 없어요'}`;
    const savedSeller = favorites.get(activeSellerId);
    byId('saved-sellers').hidden = Boolean(savedSeller);
    byId('saved-seller-deals').hidden = !savedSeller;
    if (savedSeller) {
      const seller = catalog.get(savedSeller.id) ?? savedSeller;
      byId('saved-seller-heading').textContent = `${seller.name} 공구`;
      const rows = deals.filter(({ sellerId }) => sellerId === seller.id)
        .sort(compareDeals).map((deal) => dealRow(deal, 'seller'));
      byId('saved-seller-deal-list').replaceChildren(...(rows.length ? rows : [empty('이 셀러의 공구가 아직 없어요.')]));
    } else {
      activeSellerId = undefined;
      const rows = [...favorites.values()].map((seller) => sellerRow(catalog.get(seller.id) ?? seller));
      byId('saved-sellers').replaceChildren(...(rows.length ? rows : [empty('찜한 셀러가 없어요. 공구 상세에서 셀러를 찜할 수 있어요.')]));
    }
    updateDetail();
    onChange?.();
  }

  function closeDeals() {
    if (byId('favorites').hidden || byId('seller-view').hidden || !activeSellerId) return false;
    const sellerId = activeSellerId;
    activeSellerId = undefined;
    render();
    window.scrollTo(0, listScroll);
    (byId(`saved-seller-${sellerId}`) ?? byId('seller-view-button')).focus({ preventScroll: true });
    return true;
  }

  function setCatalog(nextDeals, sellers) {
    deals = nextDeals;
    const nextSellers = sellers ?? nextDeals.filter(({ sellerId }) => sellerId)
      .map(({ sellerId, seller, account }) => ({ id: sellerId, name: seller, account }));
    catalog = new Map(nextSellers.map((seller) => [seller.id, seller]));

    const changed = [...favorites.values()].some((previous) => {
      const latest = catalog.get(previous.id);
      return latest && (previous.name !== latest.name || previous.account !== latest.account);
    });
    if (changed) void change(() => {
      for (const id of favorites.keys()) {
        const latest = catalog.get(id);
        if (latest) favorites.set(id, latest);
      }
      save();
    });
  }

  function awardSlots(id) {
    return change(() => {
      remaining += sellerRewardAdds;
      const seller = catalog.get(id);
      const added = seller && !favorites.has(id);
      if (added) {
        favorites.set(id, seller);
        remaining -= 1;
      }
      save();
      render();
      return `${added ? '셀러를 찜했어요. ' : ''}남은 셀러 찜 추가 ${remaining}회${canPersist ? '.' : '. 이 화면에서만 유지돼요.'}`;
    });
  }

  restore();
  detailButton.addEventListener('click', () => toggle(detailSellerId, detailButton));
  byId('saved-sellers-back').addEventListener('click', closeDeals);
  window.addEventListener('storage', (event) => {
    if (event.key !== storageKey && event.key !== null) return;
    const focused = document.activeElement;
    restore();
    render();
    if (focused?.id && !focused.isConnected) byId(focused.id)?.focus({ preventScroll: true });
  });

  return { setCatalog, render, closeDeals, canPersist: () => canPersist, awardSlots, toggle,
    sellers: () => [...catalog.values()],
    seller: (id) => catalog.get(id),
    isSaved: (id) => favorites.has(id),
    setDetail(deal) {
    detailSellerId = deal?.sellerId;
    updateDetail();
  } };
}
