// This separate document has no forms, links, user-entered text or URL parameters.
(() => {
  'use strict';
  if (parent === window || location.search || location.hash) return;
  const site = 'https://www.rvlfunding.com';
  if (location.origin !== site) return;
  const events = new Set(['page_view', 'booking_click', 'booking_open', 'booking_submitted', 'booking_confirmed']);
  let id;
  function tag() { window.dataLayer.push(arguments); }
  addEventListener('message', e => {
    if (e.origin !== site || e.source !== parent || !e.data) return;
    const { stream, name, path, referrer } = e.data;
    if (name === 'stop' && id) {
      window['ga-disable-' + id] = true;
      return;
    }
    if (!events.has(name) || !/^G-[A-Z0-9]{6,16}$/.test(stream) ||
        !/^\/[a-z0-9./-]*$/.test(path) || path.includes('..') ||
        !/^(?:https?:\/\/[a-z0-9.-]+\/)?$/.test(referrer)) return;
    const fields = {
      page_location: site + path, page_referrer: referrer,
      page_title: 'RVL Funding ' + path, site_language: /^\/zh(?:\/|$)/.test(path) ? 'zh' : 'en'
    };
    if (!id) {
      id = stream;
      window.dataLayer = [];
      window.gtag = tag;
      tag('consent', 'default', { analytics_storage:'granted', ad_storage:'denied',
        ad_personalization:'denied', ad_user_data:'denied' });
      tag('js', new Date());
      tag('config', id, { ...fields, send_page_view:false, allow_google_signals:false,
        allow_ad_personalization_signals:false, cookie_domain:'rvlfunding.com', cookie_expires: 15552000 });
      const script = document.createElement('script');
      script.async = true;
      script.referrerPolicy = 'no-referrer';
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
      document.head.append(script);
    }
    if (stream === id && !window['ga-disable-' + id]) tag('event', name, { ...fields, send_to:id });
  });
})();
