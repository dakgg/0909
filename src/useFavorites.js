import { useCallback, useEffect, useRef, useState } from 'react';
import { favoriteKeys, readFavoriteGroup, rewardAdds, serializeFavoriteGroup } from './favorite-data.mjs';
import { runWithStorageLock, storage, watchStorage } from './platform';

const types = Object.keys(favoriteKeys);
const calendarKey = 'gonggumoah-calendar-collapsed';

async function save(type, items, remaining) {
  const group = { items, remaining, canPersist: true, unsaved: false };
  try {
    await storage.setItem(favoriteKeys[type], serializeFavoriteGroup(type, group));
  } catch {
    group.canPersist = false;
    group.unsaved = true;
  }
  return group;
}

export function useFavorites() {
  const [groups, setGroups] = useState(() => ({
    deal: readFavoriteGroup('deal'),
    seller: readFavoriteGroup('seller'),
  }));
  const [ready, setReady] = useState(false);
  const [calendarCollapsed, setCollapsed] = useState(false);
  const queue = useRef(Promise.resolve());
  const latest = useRef(groups);
  const calendarEdited = useRef(false);

  const enqueue = useCallback((operation) => {
    const result = queue.current.then(operation);
    queue.current = result.catch(() => {});
    return result;
  }, []);

  const read = useCallback(async (type) => {
    const before = latest.current[type];
    if (before.unsaved) return before;
    try {
      return readFavoriteGroup(type, await storage.getItem(favoriteKeys[type]));
    } catch {
      return { ...before, canPersist: false };
    }
  }, []);

  const publish = useCallback((type, group) => {
    const updated = { ...latest.current, [type]: group };
    latest.current = updated;
    setGroups(updated);
  }, []);

  useEffect(() => {
    const refresh = (key) => enqueue(async () => {
      for (const type of types) {
        if (key === null || key === favoriteKeys[type]) publish(type, await read(type));
      }
      if (key === null || key === calendarKey) {
        try {
          const saved = await storage.getItem(calendarKey);
          if (!calendarEdited.current) setCollapsed(saved === '1');
        } catch {
          // The current calendar selection remains available.
        }
      }
    });
    void refresh(null).then(() => setReady(true));
    return watchStorage((key) => { void refresh(key); });
  }, [enqueue, publish, read]);

  const setCalendarCollapsed = useCallback((value) => {
    calendarEdited.current = true;
    setCollapsed(value);
    void enqueue(async () => {
      try {
        await storage.setItem(calendarKey, value ? '1' : '0');
      } finally {
        calendarEdited.current = false;
      }
    }).catch(() => {});
  }, [enqueue]);

  const change = useCallback((type, id, item, reward = false) => enqueue(() => runWithStorageLock(
    favoriteKeys[type], async () => {
      const group = await read(type);
      const items = new Map(group.items);
      let remaining = group.remaining;
      const saved = items.has(id);
      if (!reward && !saved && remaining === 0) {
        publish(type, group);
        return { limited: true, canPersist: group.canPersist };
      }
      if (reward) remaining += rewardAdds[type];
      const added = !saved && item !== undefined;
      if (added) {
        items.set(id, item);
        remaining--;
      } else if (saved && !reward) {
        items.delete(id);
      }
      const next = await save(type, items, remaining);
      publish(type, next);
      return { added, remaining, canPersist: next.canPersist };
    },
  )), [enqueue, publish, read]);

  const syncSellerMetadata = useCallback((sellers) => enqueue(() => runWithStorageLock(
    favoriteKeys.seller, async () => {
      const group = await read('seller');
      const current = new Map(sellers.map((seller) => [seller.id, seller]));
      const items = new Map(group.items);
      let changed = false;
      for (const [id, saved] of items) {
        const latest = current.get(id);
        if (!latest || (saved.name === latest.name && saved.account === latest.account)) continue;
        items.set(id, { id, name: latest.name, account: latest.account });
        changed = true;
      }
      if (changed) publish('seller', await save('seller', items, group.remaining));
    },
  )), [enqueue, publish, read]);

  return {
    favorites: {
      ids: [...groups.deal.items.keys()],
      sellers: [...groups.seller.items.values()],
      dealRemaining: groups.deal.remaining,
      sellerRemaining: groups.seller.remaining,
      canPersistDeals: groups.deal.canPersist,
      canPersistSellers: groups.seller.canPersist,
      ready,
    },
    change,
    syncSellerMetadata,
    calendarCollapsed,
    setCalendarCollapsed,
  };
}
