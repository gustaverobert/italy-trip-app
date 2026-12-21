/* Via — carte Google Maps, géolocalisation et calques ZTL. */
(() => {
  'use strict';
  const V = window.Via;
  const { state, DATA, $, icon, esc } = V;
  let map = null;
  let mapsPromise = null;
  let mode = 'idle';
  let authFailed = false;
  let ztl = null;
  let ztlError = '';
  let markers = [];
  let polygons = [];
  let routeLine = null;
  let infoWindow = null;
  let placeRegistry = new Map();
  let markerRegistry = new Map();

  const LAYERS = {
    itinerary: { label: 'Étapes', color: '#173f35' },
    wishlist: { label: 'Wishlist', color: '#c96f55' },
    parking: { label: 'Parkings', color: '#3b74a8' },
    ztl: { label: 'ZTL', color: '#9b7b45' }
  };
  const hasCoordinates = place => place && place.lat !== null && place.lat !== '' && place.lng !== null && place.lng !== '' && Number.isFinite(Number(place.lat)) && Number.isFinite(Number(place.lng));
  const position = place => ({ lat: Number(place.lat), lng: Number(place.lng) });
  function dayRoutePlaces() { const day = V.currentDay(); return day.driving === false ? V.getStopPlaces(day) : V.getRoutePlaces(day); }
  function apiKey() { return V.CONFIG.googleMapsApiKey || ''; }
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
      return `<div class="place-row"><span class="place-icon small ${glyph.className}">${icon(glyph.name)}</span><div class="place-copy"><h3>${esc(place.name)}</h3><p>${esc(place.subtitle || place.address || place.city)}${place.kind === 'itinerary' ? `<br>${esc(place.address)}` : ''}</p></div><div class="place-actions">${hasCoordinates(place) ? `<button class="icon-button soft" type="button" data-action="focus-place" data-key="${esc(place.key)}" aria-label="Voir ${esc(place.name)} sur la carte">${icon('map')}</button>` : ''}<button class="icon-button soft" type="button" data-action="directions-registry" data-key="${esc(place.key)}" aria-label="Itinéraire vers ${esc(place.name)}">${icon('navigation')}</button></div></div>`;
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
    if (mode === 'full') {
      element.innerHTML = ztlError ? `<div class="notice">Carte active, mais les tracés ZTL n’ont pas pu être chargés. ${esc(ztlError)}</div>` : '';
      return;
    }
    if (mode === 'loading') { element.innerHTML = '<div class="notice info">Chargement de Google Maps et des calques…</div>'; return; }
    if (mode === 'error') { element.innerHTML = '<div class="notice">La clé Google Maps semble invalide ou restreinte. Le mode carte simplifié reste disponible.</div>'; return; }
    element.innerHTML = '<div class="notice"><strong>Mode carte simplifié.</strong> La carte et le GPS restent disponibles. Vérifiez la clé dans <strong>config.js</strong> et son autorisation pour Maps JavaScript API.</div>';
  }
  function refreshFallback() {
    const dayPlace = V.getStopPlaces().at(-1) || V.getStopPlaces()[0];
    const center = state.currentPosition || dayPlace;
    if (!center || !hasCoordinates(center)) return;
    $('#googleMap').hidden = true;
    const frame = $('#mapFallback');
    frame.hidden = false;
    frame.src = `https://www.google.com/maps?q=${Number(center.lat).toFixed(6)},${Number(center.lng).toFixed(6)}&z=${state.currentPosition ? 15 : 13}&output=embed`;
  }

  function loadGoogleMaps(key) {
    if (window.google?.maps) return Promise.resolve();
    if (mapsPromise) return mapsPromise;
    const promise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=weekly&language=fr`;
      script.async = true; script.defer = true;
      script.onload = () => window.google?.maps ? resolve() : reject(new Error('Google Maps absent'));
      script.onerror = () => reject(new Error('Chargement de Google Maps impossible'));
      document.head.appendChild(script);
    });
    mapsPromise = promise;
    promise.catch(() => { if (mapsPromise === promise) mapsPromise = null; });
    return promise;
  }
  function initMap() {
    if (map) return;
    const center = V.getStopPlaces().at(-1) || V.getStopPlaces()[0];
    map = new window.google.maps.Map($('#googleMap'), {
      center: position(center), zoom: 13, disableDefaultUI: true, zoomControl: true,
      gestureHandling: 'greedy', clickableIcons: false, fullscreenControl: false,
      streetViewControl: false, mapTypeControl: false
    });
    infoWindow = new window.google.maps.InfoWindow();
  }
  function clearMapObjects() {
    markers.forEach(marker => marker.setMap(null)); markers = [];
    polygons.forEach(polygon => polygon.setMap(null)); polygons = [];
    if (routeLine) { routeLine.setMap(null); routeLine = null; }
    markerRegistry.clear();
  }
  function markerColor(kind) {
    return { itinerary: '#173f35', stay: '#285c4d', wishlist: '#c96f55', parking: '#3b74a8' }[kind] || '#173f35';
  }
  function addMarker(place) {
    if (!hasCoordinates(place)) return;
    const marker = new window.google.maps.Marker({
      map, position: position(place), title: place.name,
      label: { text: place.label || '', color: '#ffffff', fontSize: place.kind === 'wishlist' ? '13px' : '11px', fontWeight: '700' },
      icon: { path: window.google.maps.SymbolPath.CIRCLE, fillColor: markerColor(place.kind), fillOpacity: 1, strokeColor: '#ffffff', strokeWeight: 2, scale: place.kind === 'itinerary' ? 13 : 12 }
    });
    marker.addListener('click', () => {
      const query = encodeURIComponent(`${place.lat},${place.lng}`);
      infoWindow.setContent(`<div style="font-family:-apple-system,sans-serif;max-width:230px;color:#18352d"><strong style="font-size:14px">${esc(place.name)}</strong><p style="font-size:12px;color:#718078;margin:6px 0">${esc(place.address || place.subtitle || place.city)}</p><a href="https://www.google.com/maps/search/?api=1&query=${query}" target="_blank" rel="noopener" style="color:#173f35;font-weight:700;font-size:12px">Ouvrir dans Google Maps →</a></div>`);
      infoWindow.open({ map, anchor: marker });
    });
    markers.push(marker); markerRegistry.set(place.key, marker);
  }
  function addRoute() {
    if (state.mapLayers.itinerary === false) return;
    const places = dayRoutePlaces();
    if (places.length < 2) return;
    routeLine = new window.google.maps.Polyline({
      map, path: places.map(position), strokeColor: '#173f35', strokeOpacity: .72, strokeWeight: 4,
      geodesic: true
    });
  }
  function addPolygon(coordinates) {
    const paths = coordinates.map(ring => ring.map(coordinate => ({ lat: coordinate[1], lng: coordinate[0] })));
    const polygon = new window.google.maps.Polygon({
      map, paths, strokeColor: '#a47b36', strokeOpacity: .85, strokeWeight: 1.4,
      fillColor: '#d7b56d', fillOpacity: .16, clickable: false, zIndex: 1
    });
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
    const marker = new window.google.maps.Marker({
      map, position: state.currentPosition, title: 'Ma position', zIndex: 20,
      icon: { path: window.google.maps.SymbolPath.CIRCLE, fillColor: '#3b74a8', fillOpacity: 1, strokeColor: '#ffffff', strokeWeight: 3, scale: 8 }
    });
    markers.push(marker); markerRegistry.set('user', marker);
  }
  function renderGoogleMap(preserveView = false) {
    if (dayLocked()) { clearMapObjects(); return; }
    if (!map || mode !== 'full') return;
    clearMapObjects();
    visiblePlaces().forEach(addMarker);
    addRoute(); addZtl(); addUserMarker();
    if (!preserveView) {
      const places = dayRoutePlaces();
      if (places.length === 1) { map.setCenter(position(places[0])); map.setZoom(14); }
      else if (places.length > 1) {
        const bounds = new window.google.maps.LatLngBounds();
        places.forEach(place => bounds.extend(position(place)));
        map.fitBounds(bounds, 42);
        window.google.maps.event.addListenerOnce(map, 'idle', () => { if (map.getZoom() > 15) map.setZoom(15); });
      }
    }
  }
  function renderMap(preserveView = false) {
    const locked = dayLocked();
    $('.map-card').hidden = locked;
    $('#mapLayers').hidden = locked;
    if (locked) {
      clearMapObjects();
      infoWindow?.close();
      $('#googleMap').hidden = true;
      $('#mapFallback').hidden = true;
      $('#mapFallback').removeAttribute('src');
      $('#mapModeNotice').innerHTML = '';
      return;
    }
    if (mode === 'full') {
      $('#googleMap').hidden = false; $('#mapFallback').hidden = true;
      renderGoogleMap(preserveView);
    } else refreshFallback();
    updateModeNotice();
  }

  async function onTab() {
    if (dayLocked()) { renderMap(); return; }
    const key = apiKey();
    if (!key) { mode = 'fallback'; renderMap(); return; }
    if (authFailed) { mode = 'error'; renderMap(); return; }
    if (window.google?.maps) {
      mode = 'full'; initMap(); renderMap(); return;
    }
    if (mode === 'loading') return;
    mode = 'loading'; updateModeNotice();
    try {
      await loadGoogleMaps(key);
      mode = 'full'; initMap(); renderMap();
    } catch {
      mode = 'error'; mapsPromise = null; renderMap();
    }
  }
  function onDayChange() { renderDayTabs(); renderLists(); renderMap(); }
  function onDataChange() { renderLists(); if (state.tab === 'map') renderMap(true); }
  async function loadZtl() {
    try {
      const response = await fetch('./data/ztl.geojson');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      ztl = await response.json(); ztlError = '';
      if (mode === 'full' && !dayLocked()) renderGoogleMap(true);
    } catch { ztlError = 'Vérifiez votre connexion puis rechargez l’application.'; updateModeNotice(); }
  }
  async function locate() {
    if (dayLocked()) { V.toast('Résolvez d’abord l’énigme de cette étape.'); return; }
    const button = $('[data-action="locate-map"]'); button.disabled = true;
    V.toast('Recherche de votre position…');
    try {
      const result = await V.getPosition();
      state.currentPosition = { lat: result.coords.latitude, lng: result.coords.longitude };
      if (mode === 'full') { renderGoogleMap(true); map.panTo(state.currentPosition); map.setZoom(15); }
      else refreshFallback();
      V.toast('Carte centrée sur votre position');
    } catch (error) { V.toast(error.message); }
    finally { button.disabled = false; }
  }
  Object.assign(V.actions, {
    'toggle-layer': button => { const layer = button.dataset.layer; state.mapLayers[layer] = state.mapLayers[layer] === false; V.save('via.mapLayers.v2', state.mapLayers); renderLists(); renderMap(true); },
    'locate-map': locate,
    'focus-place': button => {
      const place = placeRegistry.get(button.dataset.key); if (!place || !hasCoordinates(place)) return;
      if (mode === 'full' && map) {
        map.panTo(position(place)); map.setZoom(16);
        const marker = markerRegistry.get(place.key); if (marker) window.google.maps.event.trigger(marker, 'click');
      } else {
        const frame = $('#mapFallback'); frame.src = `https://www.google.com/maps?q=${Number(place.lat).toFixed(6)},${Number(place.lng).toFixed(6)}&z=16&output=embed`;
      }
      $('.map-card').scrollIntoView({ behavior: 'smooth', block: 'center' });
    },
    'directions-registry': button => { const place = placeRegistry.get(button.dataset.key); if (place) V.directionsTo(place, place.kind === 'parking' ? 'walking' : 'driving'); }
  });
  window.gm_authFailure = () => { authFailed = true; mode = 'error'; mapsPromise = null; renderMap(); };

  V.maps = { renderDayTabs, renderLists, onTab, onDayChange, onDataChange, loadZtl, renderMap,
    loadGoogle: () => loadGoogleMaps(apiKey()), hasApiKey: () => Boolean(apiKey()) };
})();
