/* Relais Cloudflare Worker : la clé Google reste dans un secret serveur, jamais dans la réponse. */
const MAX_BODY_BYTES = 24 * 1024;
const PRICE_RANK = { INEXPENSIVE: 0, MODERATE: 1 };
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
const RATE_MINUTE_LIMIT = 12;
const RATE_HOUR_LIMIT = 72;

export class RateLimiter {
  constructor(context) { this.storage = context.storage; }
  async fetch() {
    const now = Date.now();
    const minute = Math.floor(now / 60000);
    const hour = Math.floor(now / 3600000);
    const record = await this.storage.get('counters') || { minute: 0, hour: 0, minuteCount: 0, hourCount: 0 };
    if (record.minute !== minute) { record.minute = minute; record.minuteCount = 0; }
    if (record.hour !== hour) { record.hour = hour; record.hourCount = 0; }
    record.minuteCount += 1;
    record.hourCount += 1;
    await this.storage.put('counters', record);
    return Response.json({
      success: record.minuteCount <= RATE_MINUTE_LIMIT && record.hourCount <= RATE_HOUR_LIMIT,
      minuteCount: record.minuteCount,
      hourCount: record.hourCount
    });
  }
}

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
async function checkRateLimit(request, env) {
  if (!env.RATE_LIMITER) {
    if (env.RATE_LIMIT_REQUIRED === 'true') throw new HttpError(503, 'La limitation de débit n’est pas configurée sur le relais.');
    return;
  }
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`via-v4:${ip}`));
  const key = Array.from(new Uint8Array(digest)).map(byte => byte.toString(16).padStart(2, '0')).join('');
  let response;
  try {
    const stub = env.RATE_LIMITER.get(env.RATE_LIMITER.idFromName(key));
    response = await stub.fetch('https://rate.limit/internal', { method: 'POST' });
  } catch { throw new HttpError(503, 'La limitation de débit est momentanément indisponible.'); }
  if (!response.ok) throw new HttpError(503, 'La limitation de débit est momentanément indisponible.');
  const result = await response.json();
  if (!result.success) throw new HttpError(429, 'Trop de requêtes. Réessayez dans une minute.');
}
function allowedOrigin(request, env) {
  const origin = request.headers.get('Origin') || '';
  const allowed = String(env.ALLOWED_ORIGIN || 'https://gustaverobert.github.io').split(',').map(value => value.trim()).filter(Boolean);
  return allowed.includes(origin) ? origin : '';
}
function headers(origin) {
  return {
    ...(origin ? { 'Access-Control-Allow-Origin': origin } : {}),
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept',
    'Access-Control-Max-Age': '600',
    'Cache-Control': 'no-store',
    'Content-Type': 'application/json; charset=utf-8',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
    Vary: 'Origin'
  };
}
function json(data, status, origin) { return new Response(JSON.stringify(data), { status, headers: headers(origin) }); }
async function readPayload(request) {
  const length = Number(request.headers.get('Content-Length') || 0);
  if (length > MAX_BODY_BYTES) throw new HttpError(413, 'Requête trop volumineuse.');
  if (!String(request.headers.get('Content-Type') || '').includes('application/json')) throw new HttpError(415, 'Content-Type JSON requis.');
  let payload;
  try { payload = await request.json(); } catch { throw new HttpError(400, 'JSON illisible.'); }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new HttpError(400, 'Charge JSON invalide.');
  if (JSON.stringify(payload).length > MAX_BODY_BYTES) throw new HttpError(413, 'Requête trop volumineuse.');
  return payload;
}
function coordinate(value, minimum, maximum) {
  const number = Number(value);
  return Number.isFinite(number) && number >= minimum && number <= maximum ? number : null;
}
function routeWaypoint(place) {
  const address = String(place.address || '').trim();
  if (address) {
    if (address.length > 300) throw new HttpError(400, 'Adresse trop longue.');
    return { address };
  }
  const latitude = coordinate(place.lat, -90, 90);
  const longitude = coordinate(place.lng, -180, 180);
  if (latitude === null || longitude === null) throw new HttpError(400, 'Chaque étape nécessite une adresse ou des coordonnées valides.');
  return { location: { latLng: { latitude, longitude } } };
}
function durationMillis(value) {
  if (typeof value === 'string' && value.endsWith('s')) {
    const seconds = Number(value.slice(0, -1));
    return Number.isFinite(seconds) ? seconds * 1000 : null;
  }
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}
async function googleJson(url, env, options) {
  if (!env.GOOGLE_MAPS_API_KEY) throw new HttpError(503, 'La clé privée n’est pas configurée sur le relais.');
  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers: { ...options.headers, 'X-Goog-Api-Key': env.GOOGLE_MAPS_API_KEY }
    });
  } catch { throw new HttpError(502, 'Le service Google est injoignable depuis le relais.'); }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = JSON.stringify(data?.error || data).replaceAll(env.GOOGLE_MAPS_API_KEY, '[masqué]').slice(0, 1200);
    console.error(`Google API HTTP ${response.status} sur ${new URL(url).hostname} · ${detail}`);
    if ([401, 403].includes(response.status)) throw new HttpError(502, 'Google a refusé la requête côté serveur. Vérifiez les API, la facturation et les restrictions de la clé privée.');
    throw new HttpError(502, 'Le service Google est temporairement indisponible.');
  }
  return data;
}
async function routes(payload, env) {
  if (!Array.isArray(payload.places) || payload.places.length < 2 || payload.places.length > 27) throw new HttpError(400, 'Entre 2 et 27 étapes sont requises.');
  const waypoints = payload.places.map(place => {
    if (!place || typeof place !== 'object') throw new HttpError(400, 'Étape invalide.');
    return routeWaypoint(place);
  });
  const data = await googleJson('https://routes.googleapis.com/directions/v2:computeRoutes', env, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-FieldMask': 'routes.distanceMeters,routes.duration,routes.staticDuration,routes.routeLabels,fallbackInfo.routingMode'
    },
    body: JSON.stringify({
      origin: waypoints[0],
      destination: waypoints.at(-1),
      intermediates: waypoints.slice(1, -1).map(waypoint => ({ ...waypoint, via: false })),
      travelMode: 'DRIVE',
      routingPreference: 'TRAFFIC_AWARE_OPTIMAL',
      requestedReferenceRoutes: ['SHORTER_DISTANCE'],
      optimizeWaypointOrder: false,
      languageCode: 'fr'
    })
  });
  const routes = Array.isArray(data.routes) ? data.routes : [];
  if (!routes.length) throw new HttpError(502, 'Google n’a retourné aucun itinéraire pour ces étapes.');
  const shorter = routes.find(route => Array.isArray(route.routeLabels) && route.routeLabels.includes('SHORTER_DISTANCE'));
  const selected = shorter || routes.reduce((best, route) => Number(route.distanceMeters) < Number(best.distanceMeters) ? route : best, routes[0]);
  const distanceMeters = Number(selected.distanceMeters);
  const duration = durationMillis(selected.duration);
  const staticDuration = durationMillis(selected.staticDuration);
  if (!Number.isFinite(distanceMeters) || duration === null) throw new HttpError(502, 'Distance ou durée absente de la réponse Google.');
  return {
    distanceMeters,
    durationMillis: duration,
    staticDurationMillis: staticDuration,
    shortest: Boolean(shorter),
    traffic: data.fallbackInfo?.routingMode !== 'TRAFFIC_UNAWARE'
  };
}
function placeName(value) { return typeof value === 'object' && value ? String(value.text || '') : String(value || ''); }
function priceLevel(value) { return String(value || '').replace(/^PRICE_LEVEL_/, ''); }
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
function isLocalItalianRestaurant(place) {
  const text = cuisineText(place);
  return !hasTerm(text, EXCLUDED_TERMS) && hasTerm(text, LOCAL_TERMS);
}
async function places(payload, env) {
  const city = String(payload.city || '').trim();
  const latitude = coordinate(payload.lat, -90, 90);
  const longitude = coordinate(payload.lng, -180, 180);
  const region = String(payload.region || 'IT').toUpperCase();
  if (city.length < 2 || city.length > 80) throw new HttpError(400, 'Ville invalide.');
  if (latitude === null || longitude === null) throw new HttpError(400, 'Centre cartographique invalide.');
  if (!['FR', 'IT'].includes(region)) throw new HttpError(400, 'Région invalide.');
  const data = await googleJson('https://places.googleapis.com/v1/places:searchText', env, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-FieldMask': 'places.displayName,places.formattedAddress,places.rating,places.userRatingCount,places.priceLevel,places.googleMapsUri,places.businessStatus,places.primaryTypeDisplayName,places.types'
    },
    body: JSON.stringify({
      textQuery: `restaurants italiens, traditionnels, typiques et locaux à ${city}`,
      includedType: 'restaurant',
      strictTypeFiltering: true,
      minRating: 4.5,
      priceLevels: ['PRICE_LEVEL_INEXPENSIVE', 'PRICE_LEVEL_MODERATE'],
      maxResultCount: 20,
      locationBias: { circle: { center: { latitude, longitude }, radius: 7000 } },
      languageCode: 'fr',
      regionCode: region
    })
  });
  const results = (Array.isArray(data.places) ? data.places : []).filter(place =>
    place && Number(place.rating) >= 4.5 && ['INEXPENSIVE', 'MODERATE'].includes(priceLevel(place.priceLevel)) && place.businessStatus !== 'CLOSED_PERMANENTLY'
  ).map(place => ({
    name: placeName(place.displayName),
    rating: Number(place.rating),
    type: placeName(place.primaryTypeDisplayName) || 'Restaurant',
    types: Array.isArray(place.types) ? place.types.map(String) : [],
    address: String(place.formattedAddress || city),
    priceLevel: priceLevel(place.priceLevel),
    reviews: Number(place.userRatingCount) || 0,
    mapsUrl: String(place.googleMapsUri || place.googleMapsURI || ''),
    live: true
  })).filter(place => place.name && isLocalItalianRestaurant(place)).sort((a, b) => b.rating - a.rating || PRICE_RANK[a.priceLevel] - PRICE_RANK[b.priceLevel] || b.reviews - a.reviews).slice(0, 3);
  return { places: results };
}

export default {
  async fetch(request, env) {
    const origin = allowedOrigin(request, env);
    if (request.method === 'OPTIONS') {
      if (!origin) return json({ error: 'Origine non autorisée.' }, 403, '');
      return new Response(null, { status: 204, headers: headers(origin) });
    }
    if (!origin) return json({ error: 'Origine non autorisée.' }, 403, '');
    if (request.method !== 'POST') return json({ error: 'Méthode non autorisée.' }, 405, origin);
    const path = new URL(request.url).pathname.replace(/\/+$/, '');
    if (!['/api/routes', '/api/places'].includes(path)) return json({ error: 'Route inconnue.' }, 404, origin);
    try {
      await checkRateLimit(request, env);
      const payload = await readPayload(request);
      const result = path === '/api/routes' ? await routes(payload, env) : await places(payload, env);
      return json(result, 200, origin);
    } catch (error) {
      if (error instanceof HttpError) return json({ error: error.message }, error.status, origin);
      console.error('Erreur interne du relais Via');
      return json({ error: 'Erreur interne du relais.' }, 500, origin);
    }
  }
};
