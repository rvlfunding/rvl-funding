(() => {
  'use strict';
  if (window.rvlConsultLoaded || window !== top) return;
  window.rvlConsultLoaded = true;
  const site = 'https://www.rvlfunding.com';
  const calLink = 'rvl-info-buojoz/15min';
  const calURL = 'https://cal.com/' + calLink;
  const cn = document.documentElement.lang.startsWith('zh');
  const label = (zh, en) => cn ? zh : en;
  const make = (tag, text) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    return el;
  };
  const style = make('link');
  style.rel = 'stylesheet';
  style.href = '/rvl-2027/assets/consult.css';
  document.head.append(style);

  const key = 'rvl.metrics.v1';
  let allowed = false, frame, ready = false, queue = [], stream, paths, previous;
  let referrer = '';
  try {
    const host = new URL(document.referrer).hostname;
    if (/^(www\.)?(google\.(com|ca|co\.uk|com\.hk|com\.tw|com\.au|co\.jp|de|fr|sg)|bing\.com|duckduckgo\.com|baidu\.com|search\.yahoo\.com|chatgpt\.com|perplexity\.ai)$/.test(host))
      referrer = 'https://' + host + '/';
  } catch {}
  function send(name) {
    if (!allowed || !frame || !paths.has(location.pathname)) return;
    const payload = {stream, name, path:location.pathname, referrer};
    if (ready) frame.contentWindow.postMessage(payload, site);
    else queue.push(payload);
  }
  function view() {
    if (!allowed || previous === location.pathname) return;
    previous = location.pathname;
    send('page_view');
  }
  function enable() {
    if (allowed || !stream) return;
    allowed = true;
    const node = frame = make('iframe');
    node.title = 'RVL Analytics';
    node.hidden = true;
    node.style.display = 'none';
    node.referrerPolicy = 'no-referrer';
    node.src = '/rvl-2027/assets/measure.html';
    node.onload = () => {
      if (!allowed || node !== frame) return;
      ready = true;
      for (const msg of queue) node.contentWindow.postMessage(msg,site);
      queue = [];
    };
    document.body.append(node);
    view();
  }
  function disable() {
    allowed = false;
    queue = [];
    ready = false;
    previous = null;
    if (frame) {
      frame.contentWindow.postMessage({name:'stop'},site);
      frame.remove();
      frame = null;
    }
    for (const k of ['_ga','_ga_' + stream.slice(2)]) {
      for (const d of ['','; Domain=rvlfunding.com']) document.cookie = k+'=; Path=/; Max-Age=0; Secure; SameSite=Lax'+d;
    }
  }
  function preference() {
    try {
      const val = JSON.parse(localStorage.getItem(key));
      if (val && val.until > Date.now() && typeof val.yes === 'boolean') return val.yes;
    } catch {}
    return null;
  }
  function setup({id,paths:urls}) {
    if (!/^G-[A-Z0-9]{6,16}$/.test(id) || !Array.isArray(urls)) return;
    stream = id;
    paths = new Set(urls);
    if (!paths.has(location.pathname)) return;
    const settings = make('button',label('统计偏好','Analytics settings'));
    settings.type = 'button';
    settings.className = 'rvl-settings';
    const slot = document.querySelector('footer .meta,footer') || document.body;
    slot.append(settings);
    const panel = make('aside');
    panel.id = 'rvl-choice';
    panel.setAttribute('aria-label',settings.textContent);
    const copy = make('p',label('允许使用 Google Analytics 统计页面访问及预约进度吗？拒绝不影响预约。','Allow Google Analytics cookies to measure visits and bookings? You can book either way.'));
    const details = make('a',label('隐私说明','Privacy'));
    details.href = cn ? '/zh/website-privacy' : '/website-privacy';
    copy.append(' ',details);
    const no = make('button',label('拒绝','Decline'));
    const yes = make('button',label('允许','Allow'));
    no.type = yes.type = 'button';
    panel.append(copy,no,yes);
    document.body.append(panel);
    const choose = value => {
      try {localStorage.setItem(key,JSON.stringify({yes:value,until:Date.now()+15552000000}));}catch{}
      panel.hidden = true;
      if (value) enable(); else disable();
    };
    yes.onclick = () => choose(true);
    no.onclick = () => choose(false);
    settings.onclick = () => {panel.hidden=false;no.focus();};
    const sync = () => {
      const pref = preference();
      panel.hidden = pref !== null;
      if (pref === true) enable(); else if (allowed) disable();
    };
    sync();
    addEventListener('storage',e=>{if (e.key===key || !e.key) sync();});
    addEventListener('pageshow',sync);
    addEventListener('rvl-route',()=>{
      if (!settings.isConnected) (document.querySelector('footer .meta,footer') || document.body).append(settings);
      view();
    });
  }
  if (location.origin === site) fetch('/api/measurement',{credentials:'omit',referrerPolicy:'no-referrer'})
    .then(r => r.ok ? r.json() : {}).then(setup).catch(()=>{});

  // Cal.com is loaded only after a visitor chooses to open the calendar.
  // Hold identifiers in this document only, never send them to Google or local storage.
  const submitted = new Set(), confirmed = new Set();
  let dialog, body, waiting, launchedWithConsent = false;
  function booked(event) {
    if (!dialog?.open || !launchedWithConsent || !allowed || event.detail?.type !== 'bookingSuccessfulV2') return;
    const {uid,status,paymentRequired} = event.detail.data || {};
    if (!uid || typeof uid !== 'string') return;
    if (!submitted.has(uid)) { submitted.add(uid); send('booking_submitted'); }
    if (String(status).toUpperCase() === 'ACCEPTED' && !paymentRequired && !confirmed.has(uid)) {
      confirmed.add(uid);
      send('booking_confirmed');
    }
  }
  function openCalendar() {
    launchedWithConsent = allowed;
    if (dialog) { dialog.showModal(); return; }
    dialog = make('dialog');
    dialog.id = 'rvl-calendar';
    dialog.setAttribute('aria-label',label('预约初谈','Schedule a call'));
    const bar = make('div');
    const direct = make('a',label('在 Cal.com 单独打开 ↗','Open on Cal.com ↗'));
    direct.href = calURL;
    direct.rel = 'noopener noreferrer';
    direct.target = '_blank';
    direct.dataset.direct = 'true';
    const close = make('button',label('关闭','Close'));
    close.type='button';
    close.onclick=()=>dialog.close();
    bar.append(direct,close);
    waiting=make('p',label('正在加载日历…','Loading calendar…'));
    body=make('div');
    body.id='rvl-inline';
    dialog.append(bar,waiting,body);
    document.body.append(dialog);
    dialog.showModal();
    function offline(){
      waiting.hidden=false;
      waiting.textContent=label('如果日历无法加载，请使用上方链接。','If the calendar does not load, use the link above.');
    }
    const timer=setTimeout(offline,8500);
    const cal = window.Cal = function(){cal.q.push(arguments);};
    cal.ns={}; cal.q=[]; cal.loaded=true; cal.config={forwardQueryParams:false};
    cal('init',{origin:'https://cal.com'});
    cal('on',{action:'bookingSuccessfulV2',callback:booked});
    cal('on',{action:'linkReady',callback:()=>{clearTimeout(timer);waiting.hidden=true;}});
    cal('on',{action:'linkFailed',callback:offline});
    cal('inline',{elementOrSelector:'#rvl-inline',calLink,config:{layout:'month_view'}});
    const script=make('script');
    script.async=true;
    script.referrerPolicy='no-referrer';
    script.onerror=offline;
    script.src='https://app.cal.com/embed/embed.js';
    document.head.append(script);
  }
  document.addEventListener('click',e=>{
    const link = e.target.closest?.('a[href]');
    if (!link || e.defaultPrevented || e.button!==0) return;
    const dest=new URL(link.href,location.href);
    if (dest.origin===location.origin && /^\/(zh\/)?book\/?$/.test(dest.pathname)) {
      send('booking_click');
      return;
    }
    if (link.href!==calURL || link.dataset.direct) return;
    send('booking_open');
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || typeof window.HTMLDialogElement?.prototype.showModal!=='function') return;
    e.preventDefault();
    try {openCalendar();} catch {location.assign(calURL);}
  },true);
})();
