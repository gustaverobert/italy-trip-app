/* Via — carte interactive Leaflet/OpenStreetMap sans clé, GPS et calques ZTL. */
(() => {
  'use strict';
  const V = window.Via;
  const { state, DATA, $, icon, esc } = V;
  let map = null;
  let tileLayer = null;
  let ztl = null;
  let ztlError = '';
  let tileError = false;
  let tileTimer = null;
  let markers = [];
  let polygons = [];
  let routeLine = null;
  let placeRegistry = new Map();
  let markerRegistry = new Map();

  const LAYERS = {
    itinerary: { label: 'Étapes', color: '#173f35' },
    wishlist: { label: 'Wishlist', color: '#c96f55' },
    parking: { label: 'Parkings', color: '#3b74a8' },
    ztl: { label: 'ZTL', color: '#9b7b45' }
  };
  const hasCoordinates = place => place && place.lat !== null && place.lat !== '' && place.lng !== null && place.lng !== '' && Number.isFinite(Number(place.lat)) && Number.isFinite(Number(place.lng));
  const position = place => [Number(place.lat), Number(place.lng)];
  function dayRoutePlaces() { const day = V.currentDay(); return day.driving === false ? V.getStopPlaces(day) : V.getRoutePlaces(day); }
  function dayLocked() { return Boolean(V.enigmes && !V.enigmes.isUnlocked(V.currentDay().date)); }

  function collectPlaces() {
    const day = V.currentDay();
    const cities = V.getDayCities(day);
    const places = [];
    dayRoutePlaces().forEach((place, index) => places.push({ ...place, key: `stop-${index}`, kind: 'itinerary', group: 'itinerary', label: String(index + 1) }));
    const stay = V.getStay(day.stayId);
    if (stay) {
      const place = V.getPlace(stay.placeId);
      if (place && !dayRoutePlaces().some(entry => entry.id === place.id)) places.push({ ...place, key: `stay-${stay.id}`, kind: 'stay', group: 'itinerary', label: 'H', subtitle: stay.night });
    }
    state.wishlist.filter(place => cities.includes(place.city)).forEach(place => places.push({
      ...place, key: `wish-${place.id}`, kind: 'wishlist', group: 'wishlist', label: '★',
      subtitle: place.type === 'restaurant' ? 'Restaurant wishlist' : 'Activité wishlist'
    }));
    state.parkings.filter(place => !place.city || cities.includes(place.city)).forEach(place => places.push({
      ...place, key: `parking-${place.id}`, kind: 'parking', group: 'parking', label: 'P',
      name: place.label, address: place.note || place.city || 'Parking enregistré', subtitle: 'Parking enregistré'
    }));
    return places;
  }
  function visiblePlaces() {
    if (dayLocked()) return [];
    return collectPlaces().filter(place => state.mapLayers[place.group] !== false);
  }
  function placeIcon(place) {
    if (place.kind === 'parking') return { name: 'parking', className: 'blue' };
    if (place.kind === 'wishlist') return { name: place.type === 'restaurant' ? 'food' : 'activity', className: 'coral' };
    if (place.kind === 'stay') return { name: 'bed', className: '' };
    return { name: 'pin', className: '' };
  }

  function renderDayTabs() {
    const day = V.currentDay();
    $('#mapDayTabs').innerHTML = DATA.days.map((entry, index) => `<button class="chip${index === state.dayIndex ? ' active' : ''}" type="button" data-action="select-day" data-index="${index}">${esc(entry.short)}</button>`).join('');
    $('#mapSubtitle').textContent = dayLocked() ? `${V.formatDate(day.date)} · Étape masquée` : `${V.formatDate(day.date)} · ${day.title}`;
    V.enigmes?.decorateDayChips();
  }
  function renderRoute() {
    const day = V.currentDay();
    const places = dayRoutePlaces();
    const walking = day.driving === false;
    $('#mapRouteCard').innerHTML = `<div class="route-summary"><p class="eyebrow">TRAJET DU JOUR</p><h3>${esc(day.title)}</h3><p>${places.length} repère${places.length > 1 ? 's' : ''} · ${walking ? 'journée à pied' : 'itinéraire en voiture'} · vérifiez les ZTL avant de partir.</p></div>`;
  }
  function renderLayers() {
    $('#mapLayers').innerHTML = Object.entries(LAYERS).map(([key, layer]) => `<button class="layer-toggle" type="button" data-action="toggle-layer" data-layer="${key}" aria-pressed="${state.mapLayers[key] !== false}"><span class="layer-toggle-dot" style="color:${layer.color}"></span>${layer.label}</button>`).join('');
  }
  function renderPlaceList() {
    const places = visiblePlaces();
    placeRegistry = new Map(places.map(place => [place.key, place]));
    $('#mapPlaceCount').textContent = `${places.length} affiché${places.length > 1 ? 's' : ''}`;
    $('#mapPlaces').innerHTML = places.length ? places.map(place => {
      const glyph = placeIcon(place);
      const primary = place.subtitle || place.address || place.city;
      const secondary = place.kind === 'itinerary' && place.subtitle && place.address && place.subtitle !== place.address ? place.address : '';
      return `<div class="place-row"><span class="place-icon small ${glyph.className}">${icon(glyph.name)}</span><div class="place-copy"><h3>${esc(place.name)}</h3><p>${esc(primary)}${secondary ? `<br>${esc(secondary)}` : ''}${place.locationNote ? `<br><span class="map-precision">${esc(place.locationNote)}</span>` : ''}</p></div><div class="place-actions">${hasCoordinates(place) ? `<button class="icon-button soft" type="button" data-action="focus-place" data-key="${esc(place.key)}" aria-label="Voir ${esc(place.name)} sur la carte">${icon('map')}</button>` : ''}<button class="icon-button soft" type="button" data-action="directions-registry" data-key="${esc(place.key)}" aria-label="Itinéraire vers ${esc(place.name)}">${icon('navigation')}</button></div></div>`;
    }).join('') : '<div class="empty">Aucun repère dans les calques sélectionnés pour cette journée.</div>';
  }
  function renderZtlList() {
    const cities = V.getDayCities();
    const infos = DATA.ztlInfo.filter(info => cities.includes(info.city));
    $('#ztlList').innerHTML = `${infos.length ? infos.map(info => `<article class="ztl-card"><h3>${esc(info.city)} · ${esc(info.label)}</h3><p>${esc(info.note)}</p><a href="${esc(info.url)}" target="_blank" rel="noopener">Consulter la source officielle ↗</a></article>`).join('') : '<div class="card empty">Aucun tracé ZTL intégré pour cette étape. Vérifiez toujours la signalisation locale.</div>'}<div class="notice"><strong>Important :</strong> les polygones sont informatifs et ne donnent aucun droit d’accès. Horaires, permissions, arrêtés et panneaux sur place priment.</div>`;
  }
  function renderLists() {
    $('#mapLayers').hidden = dayLocked();
    $('.map-card').hidden = dayLocked();
    if (dayLocked()) {
      placeRegistry = new Map();
      $('#mapRouteCard').innerHTML = `<div class="route-summary map-locked-card">${icon('lock')}<p class="eyebrow">ÉTAPE MASQUÉE</p><h3>Résolvez l’énigme pour révéler cette journée.</h3><p>Les itinéraires, logements, villes et ZTL datés restent cachés pour le profil actif.</p><button class="button small" type="button" data-action="tab" data-tab="today">Ouvrir l’énigme du jour</button></div>`;
      $('#mapModeNotice').innerHTML = '';
      $('#mapPlaceCount').textContent = 'Masqué';
      $('#mapPlaces').innerHTML = '<div class="empty">Les repères de cette étape sont verrouillés.</div>';
      $('#ztlList').innerHTML = '<div class="card empty">Les informations ZTL de la ville secrète sont masquées.</div>';
      return;
    }
    renderRoute(); renderLayers(); renderPlaceList(); renderZtlList();
  }

  function updateModeNotice() {
    const element = $('#mapModeNotice');
    if (dayLocked()) { element.innerHTML = ''; return; }
    if (!window.L) { element.innerHTML = '<div class="notice">La bibliothèque cartographique locale n’a pas pu être chargée. Rechargez Via pour rétablir la carte et les calques.</div>'; return; }
    if (tileError) { element.innerHTML = '<div class="notice">Le fond OpenStreetMap est momentanément indisponible. Les repères et tracés restent dans Via ; rechargez la carte une fois en ligne.</div>'; return; }
    if (ztlError) { element.innerHTML = `<div class="notice">Carte active, mais les tracés ZTL n’ont pas pu être chargés. ${esc(ztlError)}</div>`; return; }
    element.innerHTML = '';
  }
  function initMap() {
    if (map || !window.L) return;
    const center = dayRoutePlaces().find(hasCoordinates) || V.getStopPlaces().find(hasCoordinates) || { lat: 45.2132728, lng: 5.7870235 };
    map = window.L.map($('#osmMap'), { center: position(center), zoom: 13, zoomControl: true, attributionControl: true, preferCanvas: true });
    tileLayer = window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributeurs'
    }).addTo(map);
    tileLayer.on('tileerror', () => {
      tileError = true;
      clearTimeout(tileTimer);
      tileTimer = setTimeout(updateModeNotice, 400);
    });
    tileLayer.on('load', () => { tileError = false; updateModeNotice(); });
  }
  function clearMapObjects() {
    if (map) {
      markers.forEach(layer => map.removeLayer(layer));
      polygons.forEach(layer => map.removeLayer(layer));
      if (routeLine) map.removeLayer(routeLine);
    }
    markers = []; polygons = []; routeLine = null;
    markerRegistry.clear();
  }
  function markerColor(kind) {
    return { itinerary: '#173f35', stay: '#285c4d', wishlist: '#c96f55', parking: '#3b74a8' }[kind] || '#173f35';
  }
  function addMarker(place) {
    if (!hasCoordinates(place)) return;
    const marker = window.L.marker(position(place), {
      title: place.name,
      icon: window.L.divIcon({
        className: `via-div-marker ${esc(place.kind)}`,
        html: `<span style="background:${markerColor(place.kind)}">${esc(place.label || '')}</span>`,
        iconSize: [30, 30], iconAnchor: [15, 15]
      })
    }).addTo(map);
    const query = place.navigationAddress || `${Number(place.lat).toFixed(6)},${Number(place.lng).toFixed(6)}`;
    marker.bindPopup(`<div class="via-popup"><strong>${esc(place.name)}</strong><p>${esc(place.address || place.subtitle || place.city)}</p>${place.locationNote ? `<small>${esc(place.locationNote)}</small>` : ''}<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}" target="_blank" rel="noopener">Ouvrir dans Google Maps →</a></div>`);
    markers.push(marker); markerRegistry.set(place.key, marker);
  }
  function addRoute() {
    if (state.mapLayers.itinerary === false) return;
    const places = dayRoutePlaces().filter(hasCoordinates);
    if (places.length < 2) return;
    routeLine = window.L.polyline(places.map(position), { color: '#173f35', opacity: .72, weight: 4 }).addTo(map);
  }
  function addPolygon(coordinates) {
    const paths = coordinates.map(ring => ring.map(coordinate => [coordinate[1], coordinate[0]]));
    const polygon = window.L.polygon(paths, { color: '#a47b36', opacity: .85, weight: 1.4, fillColor: '#d7b56d', fillOpacity: .16, interactive: false }).addTo(map);
    polygons.push(polygon);
  }
  function addZtl() {
    if (state.mapLayers.ztl === false || !ztl) return;
    const cities = V.getDayCities();
    ztl.features.filter(feature => cities.includes(feature.properties.city)).forEach(feature => {
      if (feature.geometry.type === 'Polygon') addPolygon(feature.geometry.coordinates);
      if (feature.geometry.type === 'MultiPolygon') feature.geometry.coordinates.forEach(addPolygon);
    });
  }
  function addUserMarker() {
    if (!state.currentPosition) return;
    const marker = window.L.marker([state.currentPosition.lat, state.currentPosition.lng], {
      title: 'Ma position', zIndexOffset: 1000,
      icon: window.L.divIcon({ className: 'via-div-marker user', html: '<span></span>', iconSize: [24, 24], iconAnchor: [12, 12] })
    }).addTo(map);
    marker.bindPopup('<div class="via-popup"><strong>Ma position</strong></div>');
    markers.push(marker); markerRegistry.set('user', marker);
  }
  function renderInteractiveMap(preserveView = false) {
    if (dayLocked() || !map) { clearMapObjects(); return; }
    clearMapObjects();
    visiblePlaces().forEach(addMarker);
    addRoute(); addZtl(); addUserMarker();
    if (!preserveView) {
      const places = dayRoutePlaces().filter(hasCoordinates);
      if (places.length === 1) map.setView(position(places[0]), 14);
      else if (places.length > 1) map.fitBounds(window.L.latLngBounds(places.map(position)), { padding: [35, 35], maxZoom: 15 });
    }
    setTimeout(() => map?.invalidateSize(), 80);
  }
  function renderMap(preserveView = false) {
    const locked = dayLocked();
    $('.map-card').hidden = locked;
    $('#mapLayers').hidden = locked;
    if (locked) {
      clearMapObjects();
      $('#mapModeNotice').innerHTML = '';
      return;
    }
    if (!window.L) { updateModeNotice(); return; }
    initMap();
    renderInteractiveMap(preserveView);
    updateModeNotice();
  }

  function onTab() { renderMap(); }
  function onDayChange() {
    renderDayTabs(); renderLists();
    if (state.tab === 'map') renderMap();
    else if (map) clearMapObjects();
  }
  function onDataChange() { renderLists(); if (state.tab === 'map') renderMap(true); }
  async function loadZtl() {
    try {
      const response = await fetch('./data/ztl.geojson');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      ztl = await response.json(); ztlError = '';
      if (map && !dayLocked()) renderInteractiveMap(true);
    } catch { ztlError = 'Vérifiez votre connexion puis rechargez l’application.'; }
    updateModeNotice();
  }
  async function locate() {
    if (dayLocked()) { V.toast('Résolvez d’abord l’énigme de cette étape.'); return; }
    const button = $('[data-action="locate-map"]'); button.disabled = true;
    V.toast('Recherche de votre position…');
    try {
      const result = await V.getPosition();
      state.currentPosition = { lat: result.coords.latitude, lng: result.coords.longitude };
      renderMap(true);
      map?.flyTo([state.currentPosition.lat, state.currentPosition.lng], 15);
      V.toast('Carte centrée sur votre position');
    } catch (error) { V.toast(error.message); }
    finally { button.disabled = false; }
  }
  Object.assign(V.actions, {
    'toggle-layer': button => { const layer = button.dataset.layer; state.mapLayers[layer] = state.mapLayers[layer] === false; V.save('via.mapLayers.v2', state.mapLayers); renderLists(); renderMap(true); },
    'locate-map': locate,
    'focus-place': button => {
      const place = placeRegistry.get(button.dataset.key); if (!place || !hasCoordinates(place)) return;
      renderMap(true);
      map?.flyTo(position(place), 16);
      const marker = markerRegistry.get(place.key);
      if (marker) setTimeout(() => marker.openPopup(), 250);
      $('.map-card').scrollIntoView({ behavior: 'smooth', block: 'center' });
    },
    'directions-registry': button => { const place = placeRegistry.get(button.dataset.key); if (place) V.directionsTo(place, place.kind === 'parking' ? 'walking' : 'driving'); }
  });

  V.maps = {
    renderDayTabs, renderLists, onTab, onDayChange, onDataChange, loadZtl, renderMap,
    getLayerCounts: () => ({ markers: markers.length, polygons: polygons.length, route: Boolean(routeLine) })
  };
})();
