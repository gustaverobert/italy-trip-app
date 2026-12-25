/* Accès aux API Google uniquement via un relais privé HTTPS — aucune clé dans le navigateur. */
(() => {
  'use strict';
  const V = window.Via;

  function baseUrl() {
    const value = String(V.CONFIG.googleProxyUrl || '').trim().replace(/\/+$/, '');
    if (!value) throw new Error('Le relais privé Google n’est pas configuré. La clé reste hors de GitHub Pages ; voir proxy/README.md.');
    let url;
    try { url = new URL(value); } catch { throw new Error('L’URL du relais privé Google est invalide.'); }
    const local = ['localhost', '127.0.0.1'].includes(url.hostname);
    if (url.protocol !== 'https:' && !local) throw new Error('Le relais privé Google doit utiliser HTTPS.');
    return value;
  }
  async function request(service, payload) {
    if (!['routes', 'places'].includes(service)) throw new Error('Service Google inconnu.');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);
    try {
      const response = await fetch(`${baseUrl()}/api/${service}`, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        cache: 'no-store',
        referrerPolicy: 'no-referrer',
        signal: controller.signal
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || `Le relais privé a répondu HTTP ${response.status}.`);
      return data;
    } catch (error) {
      if (error.name === 'AbortError') throw new Error('Le relais privé Google a dépassé le délai de 25 secondes.');
      throw error;
    } finally { clearTimeout(timer); }
  }
  V.googleProxy = { request, configured: () => Boolean(String(V.CONFIG.googleProxyUrl || '').trim()) };
})();
