// Google Tag Manager, loaded from an external bundle so the CSP needs no inline script.
// Equivalent to Google's standard GTM snippet: queue the gtm.js start event, then load the container.
// Container IDs come from site.analytics.gtmIds via <html data-gtm-id>, space-separated; none means no tracking.
// The containers share one dataLayer, so the start event is pushed once and every container sees it.
const ids = (document.documentElement.dataset.gtmId || '').split(/\s+/).filter(Boolean);

if (ids.length) {
  const dataLayer = (window.dataLayer = window.dataLayer || []);
  dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });

  for (const id of ids) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(script);
  }

  // Every installer link is a Button with cta="download" (hero, download section, agent team).
  // In GTM: Trigger = Custom Event "download_click"; read the fields below with Data Layer Variables.
  document.addEventListener('click', (event) => {
    const link = event.target instanceof Element ? event.target.closest('a[data-cta="download"]') : null;
    if (!link) return;
    const url = new URL(link.href, location.href);
    dataLayer.push({
      event: 'download_click',
      file_name: url.pathname.split('/').pop(),
      link_url: url.href,
      link_text: link.textContent.trim(),
      cta_location: link.closest('[id]')?.id ?? '',
    });
  });
}
