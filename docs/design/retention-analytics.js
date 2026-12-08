(() => {
  const measurementId = document.querySelector('meta[name="gonggumoah-ga4-id"]')?.content.trim() ?? '';
  const configured = /^G-[A-Z0-9]+$/.test(measurementId) && /^https?:$/.test(location.protocol);
  const eventNames = new Set(['favorite_add', 'favorites_calendar_view']);
  const disabledKey = `ga-disable-${measurementId}`;
  let started = false;
  let granted = false;
  let pageViewQueued = false;

  if (configured) window[disabledKey] = true;

  function updateConsent(isGranted) {
    window.gtag('consent', 'update', {
      analytics_storage: isGranted ? 'granted' : 'denied',
    });
  }

  function startTag() {
    window.dataLayer ??= [];
    window.gtag ??= function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { analytics_storage: 'denied' });
    updateConsent(true);
    window.gtag('js', new Date());
    window.gtag('config', measurementId, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname,
      page_referrer: document.referrer ? new URL(document.referrer).origin : '',
    });
    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    document.head.append(script);
    started = true;
  }

  function setConsent(isGranted) {
    if (!configured || typeof isGranted !== 'boolean' || granted === isGranted) return false;
    granted = isGranted;
    window[disabledKey] = !granted;
    if (started) updateConsent(granted);
    else if (granted) startTag();

    if (granted && !pageViewQueued) {
      window.gtag('event', 'page_view', { send_to: measurementId });
      pageViewQueued = true;
    }
    return granted;
  }

  function track(name) {
    if (granted && eventNames.has(name)) window.gtag('event', name, { send_to: measurementId });
  }

  window.gonggumoahAnalytics = Object.freeze({ setConsent, track });
})();
