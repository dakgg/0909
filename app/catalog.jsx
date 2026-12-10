'use client';

import { useEffect, useRef } from 'react';
import { Capacitor } from '@capacitor/core';
import { mountFavoritesCalendar } from '../docs/design/favorites-calendar.mjs';
import { loadCatalog } from '../web/catalog-client.mjs';

export default function Catalog({ markup, config }) {
  const mounted = useRef(false);

  useEffect(() => {
    if (mounted.current) return;
    mounted.current = true;
    void import('../docs/design/retention-analytics.js').then(() => {
      const display = mountFavoritesCalendar({ live: true, home: true });
      if (Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('AdMob')) {
        void import('../web/admob-banner.mjs')
          .then(({ mountAdMobBanner }) => mountAdMobBanner(Capacitor.getPlatform()))
          .catch((error) => console.warn('AdMob 테스트 배너를 시작하지 못했어요.', error));
      }
      return loadCatalog(config, display);
    }).catch((error) => {
      console.warn('공구 데이터를 표시하지 못했어요.', error);
    });
  }, [config]);

  return <div dangerouslySetInnerHTML={{ __html: markup }} />;
}
