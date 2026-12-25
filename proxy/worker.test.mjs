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

test('Places filtre note, tarif et fermeture puis limite à trois', async t => {
  let upstreamBody;
  mockGoogle(t, async (url, options) => {
    assert.equal(url, 'https://places.googleapis.com/v1/places:searchText');
    upstreamBody = JSON.parse(options.body);
    const raw = [
      ['Cheap A', 4.9, 'PRICE_LEVEL_INEXPENSIVE', 100, 'OPERATIONAL'],
      ['Expensive B', 5.0, 'PRICE_LEVEL_EXPENSIVE', 900, 'OPERATIONAL'],
      ['Low C', 4.4, 'PRICE_LEVEL_INEXPENSIVE', 800, 'OPERATIONAL'],
      ['Closed D', 4.9, 'PRICE_LEVEL_INEXPENSIVE', 700, 'CLOSED_PERMANENTLY'],
      ['Moderate E', 4.8, 'PRICE_LEVEL_MODERATE', 200, 'OPERATIONAL'],
      ['Cheap F', 4.8, 'PRICE_LEVEL_INEXPENSIVE', 50, 'OPERATIONAL'],
      ['Extra G', 4.7, 'PRICE_LEVEL_INEXPENSIVE', 500, 'OPERATIONAL']
    ];
    return Response.json({ places: raw.map(([name, rating, priceLevel, reviews, status]) => ({
      displayName: { text: name }, primaryTypeDisplayName: { text: 'Restaurant' }, rating, priceLevel,
      userRatingCount: reviews, businessStatus: status, formattedAddress: 'Adresse test', googleMapsUri: 'https://www.google.com/maps/search/?api=1&query=Test'
    })) });
  });
  const response = await worker.fetch(call('/api/places', { city: 'Florence', lat: 43.7731, lng: 11.2555, region: 'IT' }), env);
  assert.equal(response.status, 200);
  assert.equal(upstreamBody.minRating, 4.5);
  assert.deepEqual(upstreamBody.priceLevels, ['PRICE_LEVEL_INEXPENSIVE', 'PRICE_LEVEL_MODERATE']);
  assert.equal(upstreamBody.strictTypeFiltering, true);
  assert.equal(upstreamBody.locationBias.circle.center.latitude, 43.7731);
  const result = await response.json();
  assert.deepEqual(result.places.map(place => place.name), ['Cheap A', 'Cheap F', 'Moderate E']);
  assert.deepEqual(result.places.map(place => place.priceLevel), ['INEXPENSIVE', 'INEXPENSIVE', 'MODERATE']);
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
