declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let initializedId = '';

export function initGoogleAnalytics(measurementId: string): void {
  const id = measurementId.trim();
  if (!id || initializedId === id || typeof document === 'undefined') return;
  if (!/^G-[A-Z0-9]+$/i.test(id)) return;

  initializedId = id;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', id, { anonymize_ip: true });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(script);
}

export function trackPageView(sectionName: string): void {
  if (!initializedId || typeof window.gtag !== 'function') return;
  window.gtag('event', 'page_view', {
    page_title: `CDGH — ${sectionName}`,
    page_path: `/${sectionName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
  });
}
