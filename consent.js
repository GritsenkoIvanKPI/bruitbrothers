/* Cookie consent: banner, settings window, Google Consent Mode v2 and the Calendly booking window.
   The default (everything denied) and the restore of a saved choice sit inline in <head>, above Google Tag Manager.
   Categories: analytics -> analytics_storage; marketing -> ad_storage, ad_user_data, ad_personalization;
   booking -> Calendly (booking.js asks window.bbCalendlyConsent on every click). */
(() => {
  const KEY = 'bb-consent', VERSION = 1, MAX_AGE = 182 * 864e5; // asked again after six months, or when VERSION changes (new category or purpose)
  const CATS = ['analytics', 'marketing', 'booking'];
  let memory = null; // used when the browser blocks storage
  const read = () => {
    try { const c = JSON.parse(localStorage.getItem(KEY)); if (c && c.v === VERSION && Date.now() - c.t < MAX_AGE) return c; } catch {}
    return memory;
  };
  let choice = read();
  window.bbCalendlyConsent = () => !!(choice && choice.booking);

  const signal = c => {
    const g = on => on ? 'granted' : 'denied';
    window.gtag?.('consent', 'update', { analytics_storage: g(c.analytics), ad_storage: g(c.marketing), ad_user_data: g(c.marketing), ad_personalization: g(c.marketing) });
  };
  const dropCookies = test => document.cookie.split('; ').map(c => c.split('=')[0]).filter(test).forEach(n => {
    const parts = location.hostname.split('.');
    document.cookie = `${n}=; Max-Age=0; path=/`;
    parts.forEach((_, i) => { document.cookie = `${n}=; Max-Age=0; path=/; domain=.${parts.slice(i).join('.')}`; });
  });
  const save = c => {
    choice = { v: VERSION, t: Date.now(), analytics: !!c.analytics, marketing: !!c.marketing, booking: !!c.booking };
    memory = choice;
    try { localStorage.setItem(KEY, JSON.stringify(choice)); } catch {}
    signal(choice);
    if (!choice.analytics) dropCookies(n => /^_ga(_|$)/.test(n));
    if (!choice.marketing) dropCookies(n => /^_gcl_/.test(n));
    dispatchEvent(new Event('bb:consent-change'));
    hide(); if (dialog?.open) dialog.close();
  };
  const all = on => Object.fromEntries(CATS.map(k => [k, on]));
  const btn = (act, label) => `<button class="btn cookie__btn" type="button" data-cookie="${act}"><span class="btn__label">${label}</span></button>`;

  /* ---------- banner ---------- */
  let banner = null;
  const fit = () => document.documentElement.style.setProperty('--cookie-h', banner ? banner.offsetHeight + 'px' : '0px');
  const show = () => {
    if (banner) return;
    banner = document.createElement('section');
    banner.className = 'cookie'; banner.setAttribute('aria-label', 'Cookie consent');
    banner.innerHTML = `<p class="cookie__text">We use cookies for analytics, marketing, and Calendly booking. No optional cookies are set until you choose. <a href="/privacy">Privacy Policy</a></p><div class="cookie__actions">${btn('all', 'Accept')}${btn('none', 'Reject')}<button class="cookie__link" type="button" data-cookie="settings">Settings</button></div>`;
    document.body.append(banner);
    document.documentElement.classList.add('has-cookie'); fit(); addEventListener('resize', fit);
    requestAnimationFrame(() => requestAnimationFrame(() => banner?.classList.add('is-in')));
  };
  const hide = () => { banner?.remove(); banner = null; document.documentElement.classList.remove('has-cookie'); removeEventListener('resize', fit); };

  /* ---------- settings ---------- */
  let dialog = null;
  const ROWS = [
    ['necessary', 'Strictly necessary', 'Remembers your cookie choice on this device. Always on.'],
    ['analytics', 'Analytics', 'Google Analytics, loaded through Google Tag Manager, shows us how visitors use the site.'],
    ['marketing', 'Marketing', 'Advertising tags loaded through Google Tag Manager. We don’t use any at the moment.'],
    ['booking', 'Booking', 'Calendly’s calendar opens right on our site. Without it, booking opens on calendly.com in a new tab.'],
  ];
  const settings = () => {
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.className = 'cookie-set'; dialog.setAttribute('aria-labelledby', 'cookie-set-title'); dialog.setAttribute('data-lenis-prevent', '');
      dialog.innerHTML = `<div class="cookie-set__in"><div class="cookie-set__top"><h2 id="cookie-set-title">Cookie settings</h2><button class="cookie-set__close" type="button" data-cookie="close" aria-label="Close"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="1.6" d="M5 5l14 14M19 5L5 19"/></svg></button></div><ul>${ROWS.map(([k, t, d]) => `<li><label><input type="checkbox" name="${k}"${k === 'necessary' ? ' checked disabled' : ''}><span class="cookie-set__box" aria-hidden="true"></span><span><b>${t}</b><span class="cookie-set__text">${d}</span></span></label></li>`).join('')}</ul><p class="cookie-set__more">More in our <a href="/privacy">Privacy Policy</a>.</p><div class="cookie-set__actions">${btn('save', 'Save choice')}${btn('all', 'Accept all')}${btn('none', 'Reject all')}</div></div>`;
      document.body.append(dialog);
      dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
      dialog.addEventListener('close', () => { document.documentElement.classList.remove('cookie-open'); window.lenis?.start(); });
    }
    CATS.forEach(k => { dialog.querySelector(`[name="${k}"]`).checked = !!choice?.[k]; }); // off until chosen
    document.documentElement.classList.add('cookie-open'); window.lenis?.stop();
    dialog.showModal();
  };

  document.addEventListener('click', e => {
    const b = e.target.closest?.('[data-cookie]'); if (!b) return;
    const act = b.dataset.cookie;
    if (act === 'all') save(all(true));
    else if (act === 'none') save(all(false));
    else if (act === 'save') save(Object.fromEntries(CATS.map(k => [k, dialog.querySelector(`[name="${k}"]`).checked])));
    else if (act === 'settings') settings();
    else if (act === 'close') dialog.close();
  });
  addEventListener('storage', e => { if (e.key !== KEY) return; choice = memory = read(); if (choice) { signal(choice); hide(); } dispatchEvent(new Event('bb:consent-change')); }); // choice made in another tab

  if (!choice) { // after the homepage preloader
    const root = document.documentElement;
    if (!root.classList.contains('is-loading')) show();
    else new MutationObserver((_, o) => { if (!root.classList.contains('is-loading')) { o.disconnect(); if (!choice) show(); } }).observe(root, { attributes: true, attributeFilter: ['class'] });
  }
})();
