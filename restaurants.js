/* Via — trois restaurants notés au moins 4,5/5, avec sélection Google Places et secours documenté. */
(() => {
  'use strict';
  const V = window.Via;
  const { esc, icon } = V;
  const CACHE_KEY = 'via.restaurants.v3';
  const CACHE_DURATION = 6 * 60 * 60 * 1000;
  const cache = V.readStore(CACHE_KEY, {});
  const errors = {};
  const pending = new Set();
  const PRICE_LABELS = { FREE: 'Gratuit', INEXPENSIVE: '€', MODERATE: '€€' };

  function mapsUrl(name, address, city) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${address} ${city}`)}`;
  }
  function fallbackPlaces(city) {
    return (V.DATA.restaurantFallback[city] || []).slice(0, 3).map(place => ({
      ...place, priceLevel: '', mapsUrl: mapsUrl(place.name, place.address, city), live: false
    }));
  }
  function fallbackRecord(city) {
    return { places: fallbackPlaces(city), savedAt: null, mode: 'fallback', attributions: [] };
  }
  function rating(value) { return Number(value).toFixed(1).replace('.', ','); }
  function cardsMarkup(places) {
    return `<div class="restaurant-list">${places.slice(0, 3).map((place, index) => `<article class="card restaurant-card"><span class="restaurant-rank">${index + 1}</span><div class="restaurant-copy"><div class="restaurant-title"><h3><a href="${esc(place.mapsUrl)}" target="_blank" rel="noopener">${esc(place.name)}</a></h3><span class="restaurant-rating" aria-label="Note Google Maps ${rating(place.rating)} sur 5">★ ${rating(place.rating)}</span></div><p class="restaurant-type">${esc(place.type || 'Restaurant')}${place.priceLevel ? ` · ${esc(PRICE_LABELS[place.priceLevel] || 'Tarif modéré')}` : ' · bon plan'}</p><p class="restaurant-address">${icon('pin')} ${esc(place.address)}</p><a class="restaurant-source" href="${esc(place.mapsUrl)}" target="_blank" rel="noopener">Vérifier sur Google Maps ↗</a></div></article>`).join('')}</div>`;
  }
  function sourceMarkup(record, city) {
    let text;
    if (record.mode === 'live') text = `Google Places · note ≥ 4,5 et tarif €/€€ · actualisé ${V.formatDateTime(record.savedAt)}`;
    else if (record.mode === 'partial') text = `Résultats Google Places complétés par la sélection de secours · actualisé ${V.formatDateTime(record.savedAt)}`;
    else text = `Secours : recherche Google Maps « restaurants pas chers », notes relevées le ${V.DATA.restaurantFallbackVerifiedAt} · à revérifier`;
    const ranking = record.mode === 'fallback' ? 'Sélection éditoriale parmi les résultats petit budget' : 'Classement par note, tarif et nombre d’avis';
    const attributions = (record.attributions || []).map(item => `<a href="${esc(item.providerURI)}" target="_blank" rel="noopener">${esc(item.provider)}</a>`).join(' · ');
    return `<p class="restaurant-source-note">${esc(text)}. ${esc(ranking)}. ${attributions ? `Sources : ${attributions}.` : ''}</p><button class="text-button" type="button" data-action="refresh-restaurants" data-city="${esc(city)}">Actualiser la sélection →</button>`;
  }
  function markup(city) {
    const record = cache[city] || fallbackRecord(city);
    const error = errors[city];
    const notice = error ? `<div class="notice restaurant-notice"><strong>Mode direct indisponible.</strong> ${esc(error.message)} La sélection de secours reste affichée.</div>` : '';
    return notice + cardsMarkup(record.places) + sourceMarkup(record, city);
  }
  function render(city) {
    const container = V.$('#restaurantResults');
    if (container?.dataset.city === city) container.innerHTML = markup(city);
  }
  function friendlyError(error) {
    const message = String(error?.message || error || 'Service indisponible');
    if (!navigator.onLine) return 'Connexion requise pour actualiser les notes.';
    if (/PERMISSION|REQUEST_DENIED|403|API key/i.test(message)) return 'Places API (New) refuse cette clé (ACCESS_DENIED). Vérifiez le même projet Google Cloud, la facturation et les restrictions d’API de la clé, puis actualisez.';
    return message;
  }
  function nameKey(value) {
    return String(value || '').toLocaleLowerCase('fr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
  }

  async function fetchPlaces(city) {
    const center = V.getCityPlace(city);
    if (!center) throw new Error('Coordonnées de la ville indisponibles.');
    if (!V.maps?.hasApiKey()) throw new Error('Aucune clé Google Maps configurée.');
    await V.maps.loadGoogle();
    const { Place } = await window.google.maps.importLibrary('places');
    const response = await Place.searchByText({
      textQuery: `restaurants à ${city}`,
      includedType: 'restaurant',
      useStrictTypeFiltering: true,
      minRating: 4.5,
      priceLevels: ['INEXPENSIVE', 'MODERATE'],
      maxResultCount: 20,
      locationBias: { center: { lat: Number(center.lat), lng: Number(center.lng) }, radius: 7000 },
      language: 'fr',
      region: city === 'Meylan' ? 'FR' : 'IT',
      fields: ['displayName', 'formattedAddress', 'location', 'rating', 'userRatingCount', 'priceLevel', 'googleMapsURI', 'businessStatus', 'primaryTypeDisplayName', 'attributions']
    });
    const allowedPrices = ['FREE', 'INEXPENSIVE', 'MODERATE'];
    const priceRank = { FREE: 0, INEXPENSIVE: 0, MODERATE: 1 };
    const live = (response.places || []).filter(place =>
      Number(place.rating) >= 4.5 && allowedPrices.includes(place.priceLevel) && place.businessStatus !== 'CLOSED_PERMANENTLY'
    ).map(place => ({
      name: place.displayName,
      rating: Number(place.rating),
      type: place.primaryTypeDisplayName || 'Restaurant',
      address: place.formattedAddress || city,
      priceLevel: place.priceLevel,
      reviews: Number(place.userRatingCount) || 0,
      mapsUrl: place.googleMapsURI || mapsUrl(place.displayName, place.formattedAddress || '', city),
      live: true
    })).sort((a, b) => b.rating - a.rating || priceRank[a.priceLevel] - priceRank[b.priceLevel] || b.reviews - a.reviews).slice(0, 3);

    const places = [...live];
    const names = new Set(places.map(place => nameKey(place.name)));
    fallbackPlaces(city).forEach(place => {
      if (places.length < 3 && !names.has(nameKey(place.name))) { places.push(place); names.add(nameKey(place.name)); }
    });
    const attributionMap = new Map();
    (response.places || []).forEach(place => (place.attributions || []).forEach(item => attributionMap.set(item.provider, item)));
    return {
      places: places.slice(0, 3),
      mode: live.length === 3 ? 'live' : live.length ? 'partial' : 'fallback',
      savedAt: Date.now(),
      attributions: [...attributionMap.values()].map(item => ({ provider: item.provider, providerURI: item.providerURI }))
    };
  }

  async function mount(city, force = false) {
    if (!city || !V.$('#restaurantResults')) return;
    const record = cache[city];
    const fresh = record && Date.now() - Number(record.savedAt || 0) < CACHE_DURATION;
    const recentError = errors[city] && Date.now() - errors[city].time < 60000;
    if ((fresh || recentError) && !force) { render(city); return; }
    if (pending.has(city)) return;
    if (!navigator.onLine) {
      if (!record) errors[city] = { message: friendlyError(new Error('Hors ligne')), time: Date.now() };
      render(city); return;
    }
    pending.add(city);
    delete errors[city];
    try {
      const result = await fetchPlaces(city);
      cache[city] = result;
      V.save(CACHE_KEY, cache);
      delete errors[city];
      render(city);
    } catch (error) {
      errors[city] = { message: friendlyError(error), time: Date.now() };
      render(city);
    } finally {
      pending.delete(city);
    }
  }

  V.actions['refresh-restaurants'] = button => mount(button.dataset.city || V.getExploreCity(), true);
  V.restaurants = { mount, markup, fetchPlaces, fallbackPlaces };
})();
