/* Via — trois restaurants italiens ou locaux notés au moins 4,5/5, avec secours documenté. */
(() => {
  'use strict';
  const V = window.Via;
  const { esc, icon } = V;
  const CACHE_KEY = 'via.restaurants.v5';
  const CACHE_DURATION = 6 * 60 * 60 * 1000;
  const cache = V.readStore(CACHE_KEY, {});
  const errors = {};
  const pending = new Set();
  const PRICE_LABELS = { FREE: 'Gratuit', INEXPENSIVE: '€', MODERATE: '€€' };
  const LOCAL_TERMS = [
    'italian', 'italien', 'italienne', 'italiens', 'italiennes', 'italian restaurant', 'restaurant italien',
    'pizza', 'pizzeria', 'pizza restaurant', 'trattoria', 'osteria', 'ristorante', 'locanda', 'taverna',
    'enoteca', 'vineria', 'cucina', 'cucina italiana', 'cucina tradizionale', 'cuisine italienne',
    'cuisine traditionnelle', 'cuisine locale', 'cuisine regionale', 'traditionnel', 'traditionnelle',
    'traditional', 'typique', 'local', 'locale', 'locaux', 'regional', 'regionale', 'auberge',
    'focacceria', 'fraschetta', 'piadineria', 'forno', 'pasta', 'sfoglia', 'toscane', 'toscan',
    'piemont', 'piemontais', 'ligurie', 'ligure', 'emilie romagne', 'romaine', 'napolitaine',
    'sicilienne', 'sarde', 'venitienne', 'venezia'
  ];
  const EXCLUDED_TERMS = [
    'fast food', 'fastfood', 'burger', 'hamburger', 'mcdonald', 'burger king', 'kfc', 'subway',
    'five guys', 'wagamama', 'fish and chips', 'sushi', 'japanese', 'japonais', 'japonaise',
    'chinese', 'chinois', 'chinoise', 'asian', 'asiatique', 'lebanese', 'libanais', 'libanaise',
    'greek', 'grec', 'grecque', 'indian', 'indien', 'indienne', 'mexican', 'mexicain', 'mexicaine',
    'thai', 'thailandaise', 'vietnamese', 'vietnamien', 'vietnamienne', 'korean', 'coreen', 'coreenne',
    'turkish', 'turc', 'turque', 'kebab', 'french', 'francais', 'francaise', 'spanish', 'espagnol',
    'espagnole', 'american', 'americain', 'americaine', 'brazilian', 'bresilien', 'bresilienne',
    'middle eastern', 'moyen orient', 'oriental', 'orientale', 'poke', 'ramen', 'noodle', 'curry',
    'tacos', 'burrito'
  ];

  function filterText(value) {
    return String(value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function hasTerm(text, terms) {
    const padded = ` ${text} `;
    return terms.some(term => padded.includes(` ${term} `));
  }
  function cuisineText(place) {
    const types = Array.isArray(place.types) ? place.types : [];
    return filterText([place.name, place.type, place.primaryTypeDisplayName, ...types].join(' '));
  }
  function hasExcludedCuisine(place) { return hasTerm(cuisineText(place), EXCLUDED_TERMS); }
  function hasLocalItalianEvidence(place) { return hasTerm(cuisineText(place), LOCAL_TERMS); }
  function isLocalItalianRestaurant(place) { return !hasExcludedCuisine(place) && hasLocalItalianEvidence(place); }
  function isSelectableRestaurant(place) {
    return !hasExcludedCuisine(place) && (place.curated === true || hasLocalItalianEvidence(place));
  }

  function mapsUrl(name, address, city) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${address} ${city}`)}`;
  }
  function fallbackPlaces(city) {
    return (V.DATA.restaurantFallback[city] || []).slice(0, 3).map(place => ({
      ...place, priceLevel: '', mapsUrl: mapsUrl(place.name, place.address, city), live: false, curated: true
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
    if (record.mode === 'live') text = `Google Places via relais privé · cuisine italienne ou locale uniquement · note ≥ 4,5 et tarif €/€€ · actualisé ${V.formatDateTime(record.savedAt)}`;
    else if (record.mode === 'partial') text = `Résultats Google Places italiens ou locaux via relais privé, complétés par la sélection de secours · actualisé ${V.formatDateTime(record.savedAt)}`;
    else text = `Secours local : recherche Google Maps « restaurants pas chers », notes relevées le ${V.DATA.restaurantFallbackVerifiedAt} · à revérifier`;
    const ranking = record.mode === 'fallback' ? 'Sélection éditoriale locale parmi les résultats petit budget · fast-food et cuisines étrangères exclus' : 'Classement par note, tarif et nombre d’avis · fast-food, cuisines étrangères et libellés génériques sans indice italien ou local exclus';
    const attributions = (record.attributions || []).map(item => `<a href="${esc(item.providerURI)}" target="_blank" rel="noopener">${esc(item.provider)}</a>`).join(' · ');
    return `<p class="restaurant-source-note">${esc(text)}. ${esc(ranking)}. ${attributions ? `Sources : ${attributions}.` : ''}</p><button class="text-button" type="button" data-action="refresh-restaurants" data-city="${esc(city)}">Actualiser la sélection →</button>`;
  }
  function markup(city) {
    const cached = cache[city];
    const filteredPlaces = cached && Array.isArray(cached.places) ? cached.places.filter(isSelectableRestaurant).slice(0, 3) : [];
    const record = cached && filteredPlaces.length ? { ...cached, places: filteredPlaces } : fallbackRecord(city);
    const error = errors[city];
    const notice = error ? `<div class="notice restaurant-notice"><strong>Actualisation sécurisée indisponible.</strong> ${esc(error.message)} La sélection de secours reste affichée.</div>` : '';
    return notice + cardsMarkup(record.places) + sourceMarkup(record, city);
  }
  function render(city) {
    const container = V.$('#restaurantResults');
    if (container?.dataset.city === city) container.innerHTML = markup(city);
  }
  function friendlyError(error) {
    const message = String(error?.message || error || 'Service indisponible');
    if (!navigator.onLine) return 'Connexion requise pour actualiser les notes.';
    if (/relais privé|HTTPS/i.test(message)) return message;
    if (/refusé|PERMISSION|REQUEST_DENIED|403|clé privée/i.test(message)) return 'Google refuse la requête sur le relais privé. Vérifiez côté serveur le projet, la facturation, Places API (New) et les restrictions de la clé, puis actualisez.';
    return message;
  }
  function nameKey(value) {
    return String(value || '').toLocaleLowerCase('fr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
  }

  async function fetchPlaces(city) {
    const center = V.getCityPlace(city);
    if (!center) throw new Error('Coordonnées de la ville indisponibles.');
    if (!V.googleProxy) throw new Error('Le relais privé Google n’est pas disponible.');
    const region = /France/i.test(center.address || '') ? 'FR' : 'IT';
    const response = await V.googleProxy.request('places', {
      city, lat: Number(center.lat), lng: Number(center.lng), region
    });
    const allowedPrices = ['INEXPENSIVE', 'MODERATE'];
    const priceRank = { INEXPENSIVE: 0, MODERATE: 1 };
    const live = (response.places || []).filter(place =>
      place && Number(place.rating) >= 4.5 && allowedPrices.includes(place.priceLevel)
    ).map(place => ({
      name: place.name,
      rating: Number(place.rating),
      type: place.type || place.primaryTypeDisplayName || 'Restaurant',
      types: Array.isArray(place.types) ? place.types.map(String) : [],
      address: place.address || city,
      priceLevel: place.priceLevel,
      reviews: Number(place.reviews) || 0,
      mapsUrl: place.mapsUrl || mapsUrl(place.name, place.address || '', city),
      live: true
    })).filter(place => place.name && isLocalItalianRestaurant(place)).sort((a, b) => b.rating - a.rating || priceRank[a.priceLevel] - priceRank[b.priceLevel] || b.reviews - a.reviews).slice(0, 3);

    const places = [...live];
    const names = new Set(places.map(place => nameKey(place.name)));
    fallbackPlaces(city).forEach(place => {
      if (places.length < 3 && !names.has(nameKey(place.name))) { places.push(place); names.add(nameKey(place.name)); }
    });
    return {
      places: places.slice(0, 3),
      mode: live.length === 3 ? 'live' : live.length ? 'partial' : 'fallback',
      savedAt: Date.now(),
      attributions: Array.isArray(response.attributions) ? response.attributions : []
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
  V.restaurants = { mount, markup, fetchPlaces, fallbackPlaces, isLocalItalianRestaurant, isSelectableRestaurant };
})();
