/* Booking window (Calendly), one for the whole site. All [data-track="cta-book-audit"] buttons use it.
   Rule, checked on every click: cookie consent given -> window with the widget; otherwise the plain Calendly link
   opens in a new tab (it is the button's own href, so it also works without JavaScript). Nothing is loaded from
   Calendly before consent. */
(() => {
  /* CONSENT BANNER HOOK. The cookie banner (added by the developer) connects here:
       window.bbCalendlyConsent = () => true | false   // current choice for the category Calendly belongs to, synchronous
       dispatchEvent(new Event('bb:consent-change'))   // after every change of choice, so a withdrawal removes the widget
     Until the banner defines it, consent counts as not given. */
  const hasConsent = () => {
    try { return typeof window.bbCalendlyConsent === 'function' && window.bbCalendlyConsent() === true; } catch { return false; }
  };
  const WIDGET = '<!-- Calendly inline widget begin -->\n<div class="calendly-inline-widget" data-url="https://calendly.com/hello-bruitbrothers/30min?hide_gdpr_banner=1&text_color=15209f&primary_color=15209f" style="min-width:320px;height:700px;"></div>';
  const SCRIPT = 'https://assets.calendly.com/assets/external/widget.js';
  let dialog = null;

  const build = () => {
    dialog = document.createElement('dialog');
    dialog.className = 'booking'; dialog.setAttribute('aria-label', 'Book a free brand audit'); dialog.setAttribute('data-lenis-prevent', '');
    dialog.innerHTML = '<div class="booking__frame"><button class="booking__close" type="button" aria-label="Close"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="1.6" d="M5 5l14 14M19 5L5 19"/></svg></button><div class="booking__body"></div></div>';
    document.body.append(dialog);
    dialog.querySelector('.booking__close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); }); // outside the frame
    dialog.addEventListener('close', () => { document.documentElement.classList.remove('booking-open'); window.lenis?.start(); });
  };
  const loadWidget = () => {
    const body = dialog.querySelector('.booking__body');
    if (body.firstChild) return;
    body.innerHTML = WIDGET; // the block first, then the script
    const s = document.createElement('script');
    s.type = 'text/javascript'; s.src = SCRIPT; s.async = true;
    body.append(s);
  };
  const open = () => {
    if (!dialog) build();
    document.documentElement.classList.add('booking-open'); window.lenis?.stop();
    dialog.showModal();
    loadWidget();
  };

  document.addEventListener('click', e => {
    const btn = e.target.closest?.('[data-track="cta-book-audit"]');
    if (!btn) return;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'book_audit_click', place: btn.dataset.place });
    if (!hasConsent() || typeof HTMLDialogElement !== 'function') return; // the link opens in a new tab
    e.preventDefault();
    open();
  });

  addEventListener('bb:consent-change', () => {
    if (hasConsent() || !dialog) return;
    if (dialog.open) dialog.close();
    dialog.querySelector('.booking__body').replaceChildren();
  });
})();

window.addEventListener('message', function (e) {
  if (e.origin === 'https://calendly.com' && e.data && e.data.event === 'calendly.event_scheduled') {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'book_audit_scheduled' });
  }
});
