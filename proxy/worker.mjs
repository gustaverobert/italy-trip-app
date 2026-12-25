/* Relais Cloudflare Worker : la clé Google reste dans un secret serveur, jamais dans la réponse. */
const MAX_BODY_BYTES = 24 * 1024;
const PRICE_RANK = { INEXPENSIVE: 0, MODERATE: 1 };

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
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
    console.error(`Google API HTTP ${response.status} sur ${new URL(url).hostname}`);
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
      departureTime: new Date().toISOString(),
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
      'X-Goog-FieldMask': 'places.displayName,places.formattedAddress,places.rating,places.userRatingCount,places.priceLevel,places.googleMapsURI,places.businessStatus,places.primaryTypeDisplayName'
    },
    body: JSON.stringify({
      textQuery: `restaurants à ${city}`,
      includedType: 'restaurant',
      strictTypeFiltering: true,
      minRating: 4.5,
      priceLevels: ['INEXPENSIVE', 'MODERATE'],
      maxResultCount: 20,
      locationBias: { circle: { center: { latitude, longitude }, radius: 7000 } },
      languageCode: 'fr',
      regionCode: region
    })
  });
  const results = (Array.isArray(data.places) ? data.places : []).filter(place =>
    Number(place.rating) >= 4.5 && ['INEXPENSIVE', 'MODERATE'].includes(place.priceLevel) && place.businessStatus !== 'CLOSED_PERMANENTLY'
  ).map(place => ({
    name: placeName(place.displayName),
    rating: Number(place.rating),
    type: placeName(place.primaryTypeDisplayName) || 'Restaurant',
    address: String(place.formattedAddress || city),
    priceLevel: place.priceLevel,
    reviews: Number(place.userRatingCount) || 0,
    mapsUrl: String(place.googleMapsURI || ''),
    live: true
  })).filter(place => place.name).sort((a, b) => b.rating - a.rating || PRICE_RANK[a.priceLevel] - PRICE_RANK[b.priceLevel] || b.reviews - a.reviews).slice(0, 3);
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
