import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { RateLimiter } from './worker.mjs';

const env = { ALLOWED_ORIGIN: 'https://gustaverobert.github.io', ['GOOGLE_MAPS_API_KEY']: 'unit-test-secret' };
const origin = env.ALLOWED_ORIGIN;
function call(path, payload, requestOrigin = origin, method = 'POST') {
  return new Request(`https://proxy.test${path}`, {
    method,
    headers: { Origin: requestOrigin, Accept: 'application/json', 'Content-Type': 'application/json' },
    body: method === 'POST' ? JSON.stringify(payload) : undefined
  });
}
function mockGoogle(t, handler) {
  const original = globalThis.fetch;
  globalThis.fetch = handler;
  t.after(() => { globalThis.fetch = original; });
}
const routePayload = {
  places: [
    { address: '', lat: 44.957576, lng: 8.258213 },
    { address: '', lat: 44.408505, lng: 8.9239288 },
    { address: '2 Rue Saint-Vincent Porte la Tine, 38240 Meylan, France', lat: 45.2132728, lng: 5.7870235 }
  ]
};

test('Routes conserve les étapes et choisit la distance minimale sans exposer le secret', async t => {
  let upstream;
  mockGoogle(t, async (url, options) => {
    upstream = { url, options, body: JSON.parse(options.body) };
    return Response.json({
      fallbackInfo: { routingMode: 'TRAFFIC_AWARE_OPTIMAL' },
      routes: [
        { distanceMeters: 200000, duration: '7200s', staticDuration: '6000s', routeLabels: ['DEFAULT_ROUTE'] },
        { distanceMeters: 180000, duration: '6600s', staticDuration: '6000s', routeLabels: ['SHORTER_DISTANCE'] }
      ]
    });
  });
  const response = await worker.fetch(call('/api/routes', routePayload), env);
  assert.equal(response.status, 200);
  assert.equal(upstream.url, 'https://routes.googleapis.com/directions/v2:computeRoutes');
  assert.equal(upstream.options.headers['X-Goog-Api-Key'], 'unit-test-secret');
  assert.equal(upstream.body.origin.location.latLng.latitude, 44.957576);
  assert.equal(upstream.body.intermediates.length, 1);
  assert.equal(upstream.body.intermediates[0].location.latLng.longitude, 8.9239288);
  assert.equal(upstream.body.destination.address, routePayload.places[2].address);
  assert.equal(upstream.body.optimizeWaypointOrder, false);
  assert.equal(upstream.body.routingPreference, 'TRAFFIC_AWARE_OPTIMAL');
  assert.equal(upstream.body.departureTime, undefined);
  assert.deepEqual(upstream.body.requestedReferenceRoutes, ['SHORTER_DISTANCE']);
  const result = await response.json();
  assert.equal(result.distanceMeters, 180000);
  assert.equal(result.durationMillis, 6600000);
  assert.equal(result.staticDurationMillis, 6000000);
  assert.equal(result.shortest, true);
  assert.equal(result.traffic, true);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), origin);
  assert.equal(JSON.stringify(result).includes('unit-test-secret'), false);
});

test('Places exige une cuisine italienne ou locale et exclut les autres cuisines', async t => {
  let upstreamBody;
  let upstreamHeaders;
  mockGoogle(t, async (url, options) => {
    assert.equal(url, 'https://places.googleapis.com/v1/places:searchText');
    upstreamBody = JSON.parse(options.body);
    upstreamHeaders = options.headers;
    const raw = [
      { name: 'Osteria Cheap A', rating: 4.9, priceLevel: 'PRICE_LEVEL_INEXPENSIVE', reviews: 100, status: 'OPERATIONAL', type: 'Restaurant', types: ['restaurant', 'italian_restaurant'] },
      { name: 'Trattoria Expensive B', rating: 5.0, priceLevel: 'PRICE_LEVEL_EXPENSIVE', reviews: 900, status: 'OPERATIONAL', type: 'Restaurant italien', types: ['italian_restaurant'] },
      { name: 'Ristorante Low C', rating: 4.4, priceLevel: 'PRICE_LEVEL_INEXPENSIVE', reviews: 800, status: 'OPERATIONAL', type: 'Restaurant italien', types: ['italian_restaurant'] },
      { name: 'Pizzeria Closed D', rating: 4.9, priceLevel: 'PRICE_LEVEL_INEXPENSIVE', reviews: 700, status: 'CLOSED_PERMANENTLY', type: 'Pizzeria', types: ['restaurant'] },
      { name: 'Cucina Moderate E', rating: 4.8, priceLevel: 'PRICE_LEVEL_MODERATE', reviews: 200, status: 'OPERATIONAL', type: 'Cuisine traditionnelle', types: ['restaurant'] },
      { name: 'Trattoria Extra G', rating: 4.7, priceLevel: 'PRICE_LEVEL_INEXPENSIVE', reviews: 500, status: 'OPERATIONAL', type: 'Restaurant', types: ['restaurant'] },
      { name: 'Auberge Locale H', rating: 4.6, priceLevel: 'PRICE_LEVEL_INEXPENSIVE', reviews: 50, status: 'OPERATIONAL', type: 'Auberge locale', types: ['restaurant'] },
      { name: 'Fast Food Royal', rating: 5.0, priceLevel: 'PRICE_LEVEL_INEXPENSIVE', reviews: 1000, status: 'OPERATIONAL', type: 'Restaurant italien', types: ['italian_restaurant', 'fast_food_restaurant'] },
      { name: 'Chinese Palace', rating: 5.0, priceLevel: 'PRICE_LEVEL_INEXPENSIVE', reviews: 1000, status: 'OPERATIONAL', type: 'Restaurant', types: ['chinese_restaurant'] },
      { name: 'Sushi Royal', rating: 5.0, priceLevel: 'PRICE_LEVEL_INEXPENSIVE', reviews: 1000, status: 'OPERATIONAL', type: 'Restaurant italien', types: ['italian_restaurant'] },
      { name: 'Beyrouth Libanais', rating: 5.0, priceLevel: 'PRICE_LEVEL_INEXPENSIVE', reviews: 1000, status: 'OPERATIONAL', type: 'Restaurant', types: ['lebanese_restaurant'] },
      { name: 'Athènes Grec', rating: 5.0, priceLevel: 'PRICE_LEVEL_INEXPENSIVE', reviews: 1000, status: 'OPERATIONAL', type: 'Restaurant', types: ['greek_restaurant'] },
      { name: 'Osteria Française', rating: 5.0, priceLevel: 'PRICE_LEVEL_INEXPENSIVE', reviews: 1000, status: 'OPERATIONAL', type: 'Cuisine française', types: ['french_restaurant'] },
      { name: 'Mystery Restaurant', rating: 5.0, priceLevel: 'PRICE_LEVEL_INEXPENSIVE', reviews: 1000, status: 'OPERATIONAL', type: 'Restaurant', types: ['restaurant'] }
    ];
    return Response.json({ places: raw.map(place => ({
      displayName: { text: place.name }, primaryTypeDisplayName: { text: place.type }, types: place.types,
      rating: place.rating, priceLevel: place.priceLevel, userRatingCount: place.reviews,
      businessStatus: place.status, formattedAddress: 'Adresse test', googleMapsUri: 'https://www.google.com/maps/search/?api=1&query=Test'
    })) });
  });
  const response = await worker.fetch(call('/api/places', { city: 'Florence', lat: 43.7731, lng: 11.2555, region: 'IT' }), env);
  assert.equal(response.status, 200);
  assert.equal(upstreamBody.minRating, 4.5);
  assert.deepEqual(upstreamBody.priceLevels, ['PRICE_LEVEL_INEXPENSIVE', 'PRICE_LEVEL_MODERATE']);
  assert.equal(upstreamBody.strictTypeFiltering, true);
  assert.equal(upstreamBody.locationBias.circle.center.latitude, 43.7731);
  assert.match(upstreamBody.textQuery, /italiens.*traditionnels.*locaux/);
  assert.match(upstreamHeaders['X-Goog-FieldMask'], /places\.types/);
  const result = await response.json();
  assert.deepEqual(result.places.map(place => place.name), ['Osteria Cheap A', 'Cucina Moderate E', 'Trattoria Extra G']);
  assert.deepEqual(result.places.map(place => place.priceLevel), ['INEXPENSIVE', 'MODERATE', 'INEXPENSIVE']);
  assert.equal(result.places.some(place => /Fast Food|Chinese|Sushi|Libanais|Grec|Française|Mystery/.test(place.name)), false);
  assert.equal(JSON.stringify(result).includes('unit-test-secret'), false);
});

test('CORS, méthodes et charges invalides sont refusés', async t => {
  mockGoogle(t, async () => { throw new Error('Google ne doit pas être appelé'); });
  const denied = await worker.fetch(call('/api/routes', routePayload, 'https://attaquant.example'), env);
  assert.equal(denied.status, 403);
  assert.equal(denied.headers.get('Access-Control-Allow-Origin'), null);
  const options = await worker.fetch(call('/api/routes', {}, origin, 'OPTIONS'), env);
  assert.equal(options.status, 204);
  assert.equal(options.headers.get('Access-Control-Allow-Origin'), origin);
  const get = await worker.fetch(call('/api/routes', {}, origin, 'GET'), env);
  assert.equal(get.status, 405);
  const invalid = await worker.fetch(call('/api/routes', { places: [{ lat: 999, lng: 0 }, { lat: 0, lng: 0 }] }), env);
  assert.equal(invalid.status, 400);
  const missing = await worker.fetch(call('/api/places', { city: 'X', lat: 0, lng: 0, region: 'IT' }), env);
  assert.equal(missing.status, 400);
});

test('Le Durable Object applique la limite de 12 requêtes par minute', async () => {
  const values = new Map();
  const storage = { get: async key => values.get(key), put: async (key, value) => values.set(key, value) };
  const limiter = new RateLimiter({ storage });
  for (let index = 0; index < 12; index += 1) {
    const response = await limiter.fetch();
    assert.equal((await response.json()).success, true);
  }
  const blocked = await limiter.fetch();
  assert.equal((await blocked.json()).success, false);
  assert.equal(values.has('counters'), true);
  assert.equal(JSON.stringify([...values.values()]).includes('CF-Connecting-IP'), false);
});

test('Le mode production refuse de fonctionner sans limitation configurée', async t => {
  mockGoogle(t, async () => { throw new Error('Google ne doit pas être appelé'); });
  const response = await worker.fetch(call('/api/routes', routePayload), { ...env, RATE_LIMIT_REQUIRED: 'true', RATE_LIMITER: undefined });
  assert.equal(response.status, 503);
  assert.equal((await response.json()).error.includes('limitation de débit'), true);
});

test('Une clé serveur absente ou refusée produit une erreur sanitaire', async t => {
  const missing = await worker.fetch(call('/api/routes', routePayload), { ALLOWED_ORIGIN: origin });
  assert.equal(missing.status, 503);
  assert.equal((await missing.json()).error.includes('unit-test-secret'), false);
  mockGoogle(t, async () => new Response(JSON.stringify({ error: { status: 'PERMISSION_DENIED', message: 'detail interne' } }), { status: 403, headers: { 'Content-Type': 'application/json' } }));
  const denied = await worker.fetch(call('/api/routes', routePayload), env);
  assert.equal(denied.status, 502);
  const text = await denied.text();
  assert.equal(text.includes('detail interne'), false);
  assert.equal(text.includes('unit-test-secret'), false);
});
