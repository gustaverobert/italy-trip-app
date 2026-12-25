/* Via — itinéraire du jour via relais privé, distance minimale et trafic Google Routes. */
(() => {
  'use strict';
  const V = window.Via;
  const { esc, icon } = V;
  const CACHE_KEY = 'via.routes.v4';
  const CACHE_DURATION = 10 * 60 * 1000;
  const cache = V.readStore(CACHE_KEY, {});
  const errors = {};
  const pending = new Set();

  function formatDistance(meters) {
    const km = Number(meters) / 1000;
    return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: km < 10 ? 1 : 0 }).format(km)} km`;
  }
  function formatDuration(milliseconds) {
    const minutes = Math.max(1, Math.round(Number(milliseconds) / 60000));
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return hours ? `${hours} h ${String(rest).padStart(2, '0')}` : `${rest} min`;
  }
  function friendlyError(error) {
    const message = String(error?.message || error || 'Service indisponible');
    if (/relais privé|HTTPS/i.test(message)) return message;
    if (/refusé|PERMISSION|REQUEST_DENIED|403|clé privée/i.test(message)) {
      return 'Google refuse la requête sur le relais privé. Vérifiez côté serveur le projet, la facturation, Routes API et les restrictions de la clé, puis réessayez.';
    }
    if (!navigator.onLine) return 'Connexion requise pour calculer le trafic. Le bouton Waze reste utilisable.';
    return `Itinéraire avec trafic indisponible : ${message}`;
  }
  function errorMarkup(message) {
    return `<div class="traffic-error"><strong>Trafic en temps réel indisponible</strong><p>${esc(message)}</p><button class="text-button" type="button" data-action="refresh-route">Réessayer →</button></div>`;
  }
  function recordMarkup(record) {
    const delta = Number.isFinite(record.staticDurationMillis) ? Math.round((record.durationMillis - record.staticDurationMillis) / 60000) : null;
    let deltaLabel = 'Pas de retard estimé';
    if (delta === null) deltaLabel = '';
    else if (delta > 0) deltaLabel = `+${delta} min par rapport au trajet sans trafic`;
    else if (delta < 0) deltaLabel = `${Math.abs(delta)} min de moins que sans trafic`;
    const offline = navigator.onLine ? '' : ' · hors ligne, dernière estimation';
    const distance = esc(formatDistance(record.distanceMeters));
    const duration = esc(formatDuration(record.durationMillis));
    const durationLabel = record.traffic ? 'avec le trafic' : 'durée estimée';
    const routeLabel = record.shortest ? 'Trajet le plus court' : 'Meilleure distance retournée';
    const trafficLabel = record.traffic ? 'trafic en temps réel' : 'trafic non confirmé';
    const updated = esc(V.formatDateTime(record.savedAt));
    return `<div class="traffic-numbers"><div><strong>${distance}</strong><small>distance totale</small></div><div><strong>${duration}</strong><small>${durationLabel}</small></div></div>
      <p class="traffic-meta"><strong>${routeLabel}</strong> · ${trafficLabel}${offline}<br>${esc(deltaLabel)} · actualisé ${updated}</p>
      <button class="text-button traffic-refresh" type="button" data-action="refresh-route">Actualiser le trafic →</button>`;
  }
  function markup(dayDate) {
    const record = cache[dayDate];
    const base = record ? recordMarkup(record) : '';
    if (errors[dayDate]) return base + errorMarkup(errors[dayDate]);
    return base || '<div class="traffic-loading">Calcul de la route la plus courte avec le trafic en temps réel…</div>';
  }
  function render(dayDate) {
    const container = V.$('#dayTraffic');
    if (container?.dataset.day === dayDate) container.innerHTML = markup(dayDate);
  }

  async function computeRoute(day) {
    const places = V.getRoutePlaces(day);
    if (places.length < 2) throw new Error('Au moins deux étapes sont nécessaires.');
    if (!V.googleProxy) throw new Error('Le relais privé Google n’est pas disponible.');
    const result = await V.googleProxy.request('routes', {
      places: places.map(place => ({
        address: place.routeAddress || '',
        lat: Number(place.lat), lng: Number(place.lng)
      }))
    });
    if (!Number.isFinite(Number(result.distanceMeters)) || !Number.isFinite(Number(result.durationMillis))) {
      throw new Error('La distance ou la durée avec trafic est absente de la réponse du relais.');
    }
    return {
      distanceMeters: Number(result.distanceMeters),
      durationMillis: Number(result.durationMillis),
      staticDurationMillis: result.staticDurationMillis !== null && result.staticDurationMillis !== undefined && Number.isFinite(Number(result.staticDurationMillis)) ? Number(result.staticDurationMillis) : null,
      shortest: Boolean(result.shortest),
      traffic: Boolean(result.traffic),
      savedAt: Date.now()
    };
  }

  async function mount(force = false) {
    const container = V.$('#dayTraffic');
    if (!container) return;
    const day = V.currentDay();
    const dayDate = day.date;
    const record = cache[dayDate];
    const fresh = record && Date.now() - Number(record.savedAt || 0) < CACHE_DURATION;
    if (fresh && !force) { render(dayDate); return; }
    if (!navigator.onLine) {
      if (!record) { errors[dayDate] = friendlyError(new Error('Hors ligne')); render(dayDate); }
      return;
    }
    if (pending.has(dayDate)) return;
    pending.add(dayDate);
    delete errors[dayDate];
    if (!record) render(dayDate);
    try {
      const result = await computeRoute(day);
      cache[dayDate] = result;
      V.save(CACHE_KEY, cache);
      delete errors[dayDate];
      render(dayDate);
    } catch (error) {
      errors[dayDate] = friendlyError(error);
      render(dayDate);
    } finally {
      pending.delete(dayDate);
    }
  }

  V.actions['refresh-route'] = () => mount(true);
  V.routing = { mount, markup, computeRoute, formatDistance, formatDuration };
})();
