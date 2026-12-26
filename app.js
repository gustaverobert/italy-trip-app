/* Via — noyau de l’application, onglets Aujourd’hui et Billets. */
window.Via = (() => {
  'use strict';

  const DATA = window.VIA_DATA;
  const CONFIG = window.VIA_CONFIG || {};
  const USER_NAME_KEY = 'via.userName.v1';
  const USER_NAME_PROMPT_KEY = 'via.userNamePrompt.v1';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const actions = {};
  const forms = {};

  const ICONS = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19"/>',
    cloud: '<path d="M6 18a4 4 0 0 1-.5-8A6 6 0 0 1 17 8a5 5 0 0 1 1 10Z"/>',
    rain: '<path d="M6 15a4 4 0 0 1-.5-8A6 6 0 0 1 17 5a5 5 0 0 1 1 10M8 18l-1 3m5-3-1 3m5-3-1 3"/>',
    snow: '<path d="M6 15a4 4 0 0 1-.5-8A6 6 0 0 1 17 5a5 5 0 0 1 1 10M8 18v4m-2-2 4 0m5-2v4m-2-2h4"/>',
    storm: '<path d="M6 15a4 4 0 0 1-.5-8A6 6 0 0 1 17 5a5 5 0 0 1 1 10M13 14l-3 5h4l-3 4"/>',
    fog: '<path d="M6 14a4 4 0 0 1-.5-8A6 6 0 0 1 17 4a5 5 0 0 1 1 10M4 17h16M6 20h12"/>',
    home: '<path d="m3 10 9-7 9 7v10h-6v-6H9v6H3Z"/>',
    ticket: '<path d="M5 3h14v18H5zM8 8h8m-8 4h8m-8 4h5"/>',
    map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15m6-12v15"/>',
    book: '<path d="M4 5.5A3.5 3.5 0 0 1 7.5 2H20v17H7.5A3.5 3.5 0 0 0 4 22ZM4 5.5V22M8 7h8m-8 4h7"/>',
    car: '<path d="m5 11 1.5-5h11l1.5 5M3 13a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5H3ZM5 18v2m14-2v2"/><circle cx="7" cy="14" r="1"/><circle cx="17" cy="14" r="1"/>',
    parking: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/>',
    wallet: '<path d="M4 6h14a2 2 0 0 1 2 2v11H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12v3"/><path d="M15 11h7v5h-7a2.5 2.5 0 0 1 0-5Z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
    navigation: '<path d="m3 11 18-8-8 18-2-8-8-2Z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    bed: '<path d="M3 19V5m0 10h18v4M7 11V7h5a3 3 0 0 1 3 3v1M3 15h18"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3m3 0-1 14H7L6 7m4 4v6m4-6v6"/>',
    share: '<circle cx="18" cy="5" r="2"/><circle cx="6" cy="12" r="2"/><circle cx="18" cy="19" r="2"/><path d="m8 11 8-5m-8 7 8 5"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z"/>',
    food: '<path d="M7 3v8m-3-8v5a3 3 0 0 0 6 0V3M7 11v10M16 3v18m0-18c3 2 4 5 4 8h-4"/>',
    activity: '<path d="M4 20 20 4M7 4h13v13"/><circle cx="6" cy="18" r="2"/>',
    pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
    external: '<path d="M14 4h6v6m0-6-9 9M18 13v7H4V6h7"/>',
    file: '<path d="M6 2h8l4 4v16H6zM14 2v5h5M9 12h6m-6 4h6"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9m-4 4 3 3m-6 0 3 3"/>',
    alert: '<path d="M12 3 2 21h20ZM12 9v5m0 3v1"/>',
    phone: '<path d="M7 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2c-3.5-1.5-6.5-4.5-8-8l2-2Z"/>',
    coffee: '<path d="M4 8h13v7a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5ZM17 9h2a3 3 0 0 1 0 6h-2M7 3v2m4-2v2"/>',
    moon: '<path d="M20 15a8 8 0 0 1-11-11 9 9 0 1 0 11 11Z"/>',
    gps: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
    route: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h3a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7"/>',
    users: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2m1-15a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v1"/>',
    note: '<path d="M5 3h14v18H5zM8 8h8m-8 4h8m-8 4h5"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    chevron: '<path d="m9 5 7 7-7 7"/>',
    camera: '<path d="M4 7h3l2-3h6l2 3h3v13H4Z"/><circle cx="12" cy="13" r="4"/>',
    languages: '<path d="M4 5h10M9 3v2m-3 2c1 4 4 7 8 9m-6-4c1 2 3 4 6 5M13 21l4-10 4 10m-6-3h4"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'
  };
  function icon(name) { return `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.pin}</svg>`; }
  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
  }
  function readStore(key, fallback) {
    try { const raw = localStorage.getItem(key); return raw === null ? fallback : JSON.parse(raw); }
    catch { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch { toast('Stockage local indisponible ou plein.'); return false; }
  }
  function uid() { return window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`; }
  function localISODate(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
  function initialDayIndex() {
    const today = localISODate();
    const exact = DATA.days.findIndex(day => day.date === today);
    if (exact >= 0) return exact;
    if (today < DATA.days[0].date) return 0;
    return DATA.days.length - 1;
  }
  function formatDate(date, options = {}) {
    return new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', ...options }).format(new Date(`${date}T12:00:00`));
  }
  function formatDateTime(timestamp) {
    return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(timestamp));
  }
  function currentDay() { return DATA.days[state.dayIndex]; }
  function getPlace(id) { return DATA.places[id] ? { id, ...DATA.places[id] } : null; }
  function getStay(id) { return DATA.stays.find(stay => stay.id === id) || null; }
  function getStopPlaces(day = currentDay()) { return day.stopIds.map(getPlace).filter(Boolean); }
  function getRoutePlaces(day = currentDay()) { return (day.routeIds || day.stopIds).map(getPlace).filter(Boolean); }
  function getExploreCities(day = currentDay()) {
    if (Array.isArray(day.exploreCities)) return day.exploreCities;
    const places = getStopPlaces(day);
    return places.length ? [places.at(-1).city] : [];
  }
  function getExploreCity(day = currentDay()) {
    const cities = getExploreCities(day);
    const selected = state.exploreCities[day.date];
    return cities.includes(selected) ? selected : cities[0];
  }
  function getCityPlace(city) {
    const entry = Object.entries(DATA.places).find(([, place]) => place.city === city);
    return entry ? { id: entry[0], ...entry[1] } : null;
  }
  function getDayCities(day = currentDay()) {
    const places = getStopPlaces(day);
    const stay = getStay(day.stayId);
    if (stay) { const place = getPlace(stay.placeId); if (place) places.push(place); }
    return [...new Set(places.map(place => place.city))];
  }
  function getLegs(day = currentDay()) {
    if (day.driving === false) return [];
    const places = getRoutePlaces(day);
    return places.slice(0, -1).map((from, index) => ({ from, to: places[index + 1] }));
  }

  let legacyNote = '';
  try { legacyNote = localStorage.getItem('via-notes') || ''; } catch { /* stockage indisponible */ }

  const state = {
    tab: 'today', dayIndex: initialDayIndex(),
    exploreCities: readStore('via.exploreCities.v1', {}),
    currentParking: readStore('via.currentParking.v2', null),
    parkings: readStore('via.parkings.v2', []),
    legProgress: readStore('via.legProgress.v2', {}),
    weather: readStore('via.weather.v2', null), weatherLoading: false, weatherError: '',
    documents: [], dbError: false,
    photos: [], photosError: false,
    notes: readStore('via.notes.v2', legacyNote ? [{ id: uid(), dayDate: DATA.days[0].date, title: 'Note importée', text: legacyNote, highlight: false, createdAt: Date.now() }] : []),
    wishlist: readStore('via.wishlist.v2', []),
    guideCity: 'all', guideType: 'all',
    mapLayers: readStore('via.mapLayers.v2', { itinerary: true, wishlist: true, parking: true, ztl: true }),
    currentPosition: null, lastFocus: null
  };

  let toastTimer;
  function toast(message) {
    const element = $('#toast');
    if (!element) return;
    element.textContent = message;
    element.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => element.classList.remove('show'), 2800);
  }
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); toast('Copié dans le presse-papiers'); }
    catch {
      const area = document.createElement('textarea'); area.value = text; area.style.position = 'fixed'; area.style.opacity = '0';
      document.body.appendChild(area); area.select();
      const copied = document.execCommand('copy'); area.remove();
      toast(copied ? 'Copié dans le presse-papiers' : 'Copie indisponible');
    }
  }
  function openModal(title, html) {
    state.lastFocus = document.activeElement;
    $('#modalTitle').textContent = title;
    $('#modalContent').innerHTML = html;
    $('#modalBackdrop').hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => $('.modal-sheet [data-action="close-modal"]')?.focus({ preventScroll: true }), 40);
  }
  function closeModal() {
    $('#modalBackdrop').hidden = true;
    $('#modalContent').innerHTML = '';
    document.body.style.overflow = '';
    state.lastFocus?.focus?.({ preventScroll: true });
  }
  function getPosition(options = {}) {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) { reject(new Error('La géolocalisation n’est pas disponible sur cet appareil.')); return; }
      navigator.geolocation.getCurrentPosition(resolve, error => {
        reject(new Error(error.code === 1 ? 'Position refusée. Autorisez la localisation dans les réglages Safari.' : 'Position indisponible. Réessayez dans un endroit dégagé.'));
      }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000, ...options });
    });
  }
  function openUrl(url) { window.open(url, '_blank', 'noopener,noreferrer'); }
  function wazeUrl(place) {
    if (place?.navigationAddress) return `https://waze.com/ul?q=${encodeURIComponent(place.navigationAddress)}&navigate=yes`;
    if (!place || !Number.isFinite(Number(place.lat)) || !Number.isFinite(Number(place.lng))) return 'https://waze.com/';
    return `https://waze.com/ul?ll=${Number(place.lat).toFixed(6)},${Number(place.lng).toFixed(6)}&navigate=yes`;
  }
  function directionsTo(destination, travelMode = 'driving', origin = null) {
    const destinationValue = destination && typeof destination === 'object'
      ? (destination.navigationAddress || (Number.isFinite(destination.lat) && Number.isFinite(destination.lng) ? `${destination.lat},${destination.lng}` : destination.address || destination.name))
      : destination;
    const params = new URLSearchParams({ api: '1', destination: destinationValue || '', travelmode: travelMode });
    if (origin) {
      params.set('origin', Number.isFinite(origin.lat) && Number.isFinite(origin.lng) ? `${origin.lat},${origin.lng}` : origin.address || origin.name);
    }
    openUrl(`https://www.google.com/maps/dir/?${params.toString()}`);
  }

  function placeLocationUrl(place) {
    const query = place && typeof place === 'object'
      ? (place.navigationAddress || [place.name, place.address].filter(Boolean).join(', '))
      : String(place || '');
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  }
  function setTab(tab) {
    if (!['today', 'tickets', 'map', 'guide', 'memories'].includes(tab)) return;
    state.tab = tab;
    $$('.view').forEach(view => { view.hidden = view.dataset.view !== tab; });
    $$('.nav-button').forEach(button => {
      const active = button.dataset.tab === tab;
      button.classList.toggle('active', active);
      if (active) button.setAttribute('aria-current', 'page'); else button.removeAttribute('aria-current');
    });
    if (tab === 'today') renderToday();
    if (tab === 'tickets') renderTickets();
    if (tab === 'map' && api.maps) { api.maps.renderDayTabs(); api.maps.renderLists(); api.maps.onTab(); }
    if ((tab === 'guide' || tab === 'memories') && api.guide) api.guide.render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function weatherIcon(code) {
    const value = Number(code);
    if (value === 0) return 'sun';
    if ([1, 2].includes(value)) return 'sun';
    if (value === 3) return 'cloud';
    if ([45, 48].includes(value)) return 'fog';
    if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(value)) return 'rain';
    if ([71, 73, 75, 77, 85, 86].includes(value)) return 'snow';
    if ([95, 96, 99].includes(value)) return 'storm';
    return 'cloud';
  }
  function weatherHoursMarkup() {
    const record = state.weather;
    if (!record?.data?.hourly?.time?.length) {
      return `<div class="empty">${state.weatherLoading ? 'Localisation et prévisions en cours…' : 'Activez la position pour obtenir la météo horaire locale.'}</div>
        <div class="button-row" style="padding:0 16px 12px">
          <button class="button secondary small" type="button" data-action="refresh-weather">${icon('gps')} Autour de moi</button>
          <button class="button ghost small" type="button" data-action="weather-destination">Ville du jour</button>
        </div>`;
    }
    const data = record.data;
    const hourly = data.hourly;
    const times = hourly.time;
    let start = times.findIndex(time => time >= (data.current?.time || times[0]));
    if (start < 0) start = 0;
    const hours = times.slice(start, start + 12).map((time, offset) => {
      const index = start + offset;
      const probability = hourly.precipitation_probability?.[index];
      return `<div class="weather-hour"><small>${esc(time.slice(11, 16))}</small>${icon(weatherIcon(hourly.weather_code?.[index]))}<strong>${Math.round(hourly.temperature_2m?.[index] ?? 0)}°</strong><span>${Number.isFinite(probability) ? `${probability}%` : ''}</span></div>`;
    }).join('');
    const locationLabel = record.source === 'gps' ? 'Autour de moi' : 'Étape sélectionnée';
    return `<div class="weather-hours">${hours}</div><p class="weather-status">${locationLabel} · Open-Meteo · actualisé ${formatDateTime(record.savedAt)}${state.weatherError ? `<br>${esc(state.weatherError)}` : ''}</p>`;
  }
  function getNowInfo(day) {
    if (day.date !== localISODate()) {
      return { item: day.schedule.find(item => item.time) || day.schedule[0], label: 'PROGRAMME DU JOUR', current: false };
    }
    const now = new Date();
    const minutes = now.getHours() * 60 + now.getMinutes();
    const toMinutes = time => { const [hours, mins] = time.split(':').map(Number); return hours * 60 + mins; };
    const timed = day.schedule.filter(item => item.time).map(item => ({ item, start: toMinutes(item.time), end: toMinutes(item.endTime || item.time) + (item.endTime ? 0 : 60) }));
    const current = timed.find(entry => minutes >= entry.start && minutes < entry.end);
    if (current) return { item: current.item, label: 'EN CE MOMENT', current: true };
    const next = timed.find(entry => entry.start > minutes);
    if (next) return { item: next.item, label: 'PROCHAIN RENDEZ-VOUS', current: false };
    return { item: day.schedule.find(item => !item.time) || day.schedule[0], label: timed.length ? 'JOURNÉE EN COURS' : 'À ORGANISER', current: false };
  }
  function scheduleMarkup(day, nowInfo) {
    return day.schedule.map(item => {
      const isCurrent = nowInfo.current && item === nowInfo.item;
      return `<div class="schedule-item${isCurrent ? ' current' : ''}">
        <div class="schedule-time${item.time ? '' : ' empty-time'}">${item.time ? esc(item.time) : 'Flex'}</div>
        <div class="schedule-marker"></div>
        <div class="schedule-copy"><h3>${esc(item.title)}</h3><p class="${item.warning ? 'schedule-warning' : ''}">${esc(item.detail)}</p>
        ${item.ticketId ? `<button class="text-button" type="button" data-action="open-ticket" data-id="${esc(item.ticketId)}">Voir le billet →</button>` : ''}</div>
      </div>`;
    }).join('');
  }
  function nextLegMarkup(day) {
    const legs = getLegs(day);
    if (!legs.length) return '';
    const progress = Math.min(Number(state.legProgress[day.date]) || 0, legs.length);
    if (progress >= legs.length) {
      return `<div class="next-leg"><p class="eyebrow">PROCHAINE ÉTAPE</p><h3>Trajets du jour terminés</h3><p class="small muted mt-8">Vous pouvez réinitialiser le suivi pour ce jour.</p><button class="button sand small mt-12" type="button" data-action="reset-legs">Réinitialiser</button></div>`;
    }
    const leg = legs[progress];
    const places = getRoutePlaces(day);
    const traffic = api.routing?.markup(day.date) || '<div class="traffic-loading">Calcul de la route la plus courte avec le trafic en temps réel…</div>';
    return `<div class="next-leg"><div class="next-leg-heading"><p class="eyebrow">PROCHAIN TRAJET · JOUR COMPLET</p><span class="leg-progress">${progress + 1} / ${legs.length}</span></div>
      <div class="leg-route"><strong>${esc(leg.from.name)}</strong>${icon('arrow')}<strong>${esc(leg.to.name)}</strong></div>
      <ol class="route-stop-list" aria-label="Itinéraire complet du jour">${places.map((place, index) => `<li><span>${index + 1}</span><strong>${esc(place.name)}</strong></li>`).join('')}</ol>
      <div id="dayTraffic" class="traffic-summary" data-day="${esc(day.date)}">${traffic}</div>
      <div class="button-row"><a class="button primary small" href="${esc(wazeUrl(leg.to))}" aria-label="Ouvrir la prochaine destination dans Waze">${icon('navigation')} Itinéraire Waze</a><button class="button sand small" type="button" data-action="complete-leg">Étape suivante</button></div>
      <p class="form-help">Le résumé Google porte sur toutes les étapes, dans leur ordre prévu. Waze ouvre directement la prochaine destination ; ajoutez les autres arrêts dans Waze si nécessaire.</p></div>`;
  }
  function stayMarkup(day) {
    const stay = getStay(day.stayId);
    if (!stay) {
      const finalPlace = day.date === DATA.trip.end ? getStopPlaces(day).at(-1) : null;
      if (finalPlace) return `<div class="card stay-mini"><span class="place-icon">${icon('pin')}</span><div class="stay-mini-copy"><h3>${esc(finalPlace.name)}</h3><p>${esc(finalPlace.address)}</p></div></div>${finalPlace.locationNote ? `<p class="form-help">${esc(finalPlace.locationNote)}</p>` : ''}`;
      return '<div class="card empty"><strong>Aucune nuit renseignée</strong>Retour prévu sans nuitée à l’hôtel.</div>';
    }
    const place = getPlace(stay.placeId);
    return `<div class="card stay-mini"><span class="place-icon">${icon('bed')}</span><div class="stay-mini-copy"><h3>${esc(place.name)}</h3><p>${esc(stay.night)}<br>${esc(place.address)}</p></div></div>`;
  }
  function exploreChips(day, city) {
    const cities = getExploreCities(day);
    if (cities.length < 2) return '';
    return `<div class="chip-row explore-chips" aria-label="Choisir la ville à découvrir">${cities.map(entry => `<button class="chip${entry === city ? ' active' : ''}" type="button" data-action="select-explore-city" data-city="${esc(entry)}">${esc(entry)}</button>`).join('')}</div>`;
  }
  function highlightsMarkup(day, city) {
    const highlights = (DATA.highlights[city] || []).slice(0, 3);
    return `<section class="content-section"><div class="section-heading"><h2>Incontournables</h2><span class="section-meta">3 à découvrir · ${esc(city)}</span></div>${exploreChips(day, city)}<div class="card highlight-list">${highlights.map((place, index) => `<article class="highlight-item"><span class="highlight-number">${String(index + 1).padStart(2, '0')}</span><div><h3>${esc(place.name)}</h3><p>${esc(place.detail)}</p></div></article>`).join('')}</div></section>`;
  }
  function restaurantsMarkup(day, city) {
    const content = api.restaurants?.markup(city) || '<div class="card empty">Chargement des bonnes adresses…</div>';
    return `<section class="content-section"><div class="section-heading"><h2>Restaurants · bons plans</h2><span class="section-meta">3 adresses · cuisine locale</span></div>${exploreChips(day, city)}<div id="restaurantResults" data-city="${esc(city)}">${content}</div></section>`;
  }
  function parkingMarkup() {
    const parking = state.currentParking;
    return `<div class="card parking-card"><span class="place-icon blue">${icon('car')}</span><div class="parking-copy"><h3>${parking ? esc(parking.label) : 'Où est la voiture ?'}</h3><p>${parking ? `${esc(formatDateTime(parking.savedAt))}<br>${Number(parking.lat).toFixed(5)}, ${Number(parking.lng).toFixed(5)}` : 'Enregistrez votre position GPS ou un repère manuel.'}</p></div>${parking ? `<button class="button secondary small" type="button" data-action="parking-directions">${icon('navigation')} Y aller</button>` : `<button class="button primary small" type="button" data-action="parking-gps">Marquer</button>`}</div>${parking ? `<div class="button-row mt-8"><button class="button ghost small" type="button" data-action="parking-form">Modifier le repère</button><button class="button ghost small" type="button" data-action="delete-parking" data-id="${esc(parking.id)}">Supprimer</button></div>` : `<button class="text-button mt-8" type="button" data-action="parking-form">Saisir des coordonnées manuellement</button>`}`;
  }

  function renderToday() {
    const day = currentDay();
    if (api.enigmes && !api.enigmes.isUnlocked(day.date)) { api.enigmes.renderLocked(day); return; }
    const nowInfo = getNowInfo(day);
    const destination = getStopPlaces(day).at(-1) || getPlace(day.stopIds[0]);
    const image = day.image || destination?.image || 'rumilly';
    const temperature = state.weather?.data?.current?.temperature_2m;
    const weatherCode = state.weather?.data?.current?.weather_code;
    const item = nowInfo.item;
    const exploreCity = getExploreCity(day);
    const hasExploreCities = getExploreCities(day).length > 0;
    const nextLeg = nextLegMarkup(day);
    $('#todayContent').innerHTML = `
      <div class="hero">
        <img class="hero-image" src="./assets/images/${esc(image)}.jpg" alt="${esc(destination?.city || day.title)}">
        <div class="hero-top"><span class="hero-date">JOUR ${state.dayIndex + 1} / ${DATA.days.length}</span><button class="weather-pill" type="button" data-action="refresh-weather" aria-label="Actualiser la météo avec ma position">${icon(weatherIcon(weatherCode))}<span>${Number.isFinite(temperature) ? `${Math.round(temperature)}°` : 'Météo'}</span></button></div>
        <div class="hero-caption"><p class="eyebrow">${esc(formatDate(day.date)).toUpperCase()}</p><h2>${esc(day.title)}</h2><p>${esc(DATA.trip.dateRange)}</p></div>
      </div>
      <div class="today-sheet">
        <div class="chip-row day-chips" aria-label="Choisir une journée">${DATA.days.map((entry, index) => `<button class="chip${index === state.dayIndex ? ' active' : ''}" type="button" data-action="select-day" data-index="${index}">${esc(entry.short)}</button>`).join('')}</div>
        ${api.enigmes?.solvedBanner(day) || ''}
        <section class="now-card"><p class="eyebrow">${esc(nowInfo.label)}</p><div class="now-meta">${icon(item.time ? 'clock' : 'calendar')} ${item.time ? esc(item.time) + (item.endTime ? `–${esc(item.endTime)}` : '') : 'Horaire flexible'}</div><h3>${esc(item.title)}</h3><p>${esc(item.detail)}</p>${item.ticketId ? `<button class="button small" type="button" data-action="open-ticket" data-id="${esc(item.ticketId)}">${icon('ticket')} Voir le billet</button>` : ''}</section>
        <section class="content-section"><div class="section-heading"><h2>Au programme</h2><span class="section-meta">${esc(day.short)}</span></div><div class="card schedule-list">${scheduleMarkup(day, nowInfo)}</div></section>
        ${hasExploreCities ? highlightsMarkup(day, exploreCity) : ''}
        ${nextLeg ? `<section class="content-section">${nextLeg}</section>` : ''}
        <section class="content-section"><div class="section-heading"><h2>${day.date === DATA.trip.end ? 'Arrivée finale' : 'Logement ce soir'}</h2></div>${stayMarkup(day)}</section>
        <section class="content-section"><div class="card weather-card"><div class="section-heading"><h2>Météo heure par heure</h2><button class="text-button" type="button" data-action="refresh-weather">Actualiser</button></div>${weatherHoursMarkup()}</div></section>
        ${hasExploreCities ? restaurantsMarkup(day, exploreCity) : ''}
        <section class="content-section"><div class="section-heading"><h2>Stationnement</h2><span class="section-meta">Repère privé local</span></div>${parkingMarkup()}</section>
      </div>`;
    api.routing?.mount();
    if (hasExploreCities) api.restaurants?.mount(exploreCity);
    api.enigmes?.updateNav();
    api.enigmes?.decorateDayChips();
  }

  async function refreshWeather(source = 'gps') {
    if (api.enigmes && !api.enigmes.isUnlocked(currentDay().date)) { toast('Résolvez d’abord l’énigme de cette étape.'); return; }
    if (state.weatherLoading) return;
    state.weatherLoading = true; state.weatherError = ''; renderToday();
    try {
      let lat, lng;
      if (source === 'gps') {
        const position = await getPosition({ enableHighAccuracy: false, maximumAge: 300000 });
        lat = position.coords.latitude; lng = position.coords.longitude;
        state.currentPosition = { lat, lng };
      } else {
        const place = getStopPlaces().at(-1) || getStopPlaces()[0];
        lat = place.lat; lng = place.lng;
      }
      const url = new URL('https://api.open-meteo.com/v1/forecast');
      url.searchParams.set('latitude', lat); url.searchParams.set('longitude', lng);
      url.searchParams.set('current', 'temperature_2m,weather_code');
      url.searchParams.set('hourly', 'temperature_2m,weather_code,precipitation_probability');
      url.searchParams.set('forecast_days', '2'); url.searchParams.set('timezone', 'auto');
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Météo indisponible (${response.status}).`);
      const data = await response.json();
      if (data.error) throw new Error(data.reason || 'Prévisions indisponibles.');
      state.weather = { data, source, lat, lng, savedAt: Date.now() };
      save('via.weather.v2', state.weather);
      toast(source === 'gps' ? 'Météo locale actualisée' : 'Météo de l’étape actualisée');
    } catch (error) { state.weatherError = error.message || 'Impossible de charger la météo.'; toast(state.weatherError); }
    finally { state.weatherLoading = false; renderToday(); }
  }

  function openParkingForm(values = {}, edit = false) {
    const dayPlace = getStopPlaces().at(-1) || getStopPlaces()[0];
    openModal(edit ? 'Modifier le repère voiture' : 'Enregistrer le stationnement', `<form id="parkingForm" data-id="${edit ? esc(values.id || '') : ''}">
      <div class="field"><label for="parkingLabel">Nom du repère</label><input id="parkingLabel" name="label" maxlength="100" value="${esc(values.label || `Voiture · ${dayPlace.city}`)}" required></div>
      <div class="field-row"><div class="field"><label for="parkingLat">Latitude</label><input id="parkingLat" name="lat" type="number" step="any" inputmode="decimal" value="${esc(values.lat ?? '')}" required></div><div class="field"><label for="parkingLng">Longitude</label><input id="parkingLng" name="lng" type="number" step="any" inputmode="decimal" value="${esc(values.lng ?? '')}" required></div></div>
      <button class="button secondary full" type="button" data-action="fill-current-coords" data-form="parkingForm">${icon('gps')} Utiliser ma position actuelle</button>
      <div class="field mt-12"><label for="parkingNote">Note (niveau, couleur, sortie…)</label><textarea id="parkingNote" name="note" maxlength="500" placeholder="Niveau -2, près de l’ascenseur…">${esc(values.note || '')}</textarea></div>
      <button class="button primary full" type="submit">Enregistrer sur cet appareil</button><p class="form-help">Ce repère alimente aussi le calque Parkings de la carte. Il n’est pas synchronisé.</p></form>`);
  }

  function datedContentUnlocked(date) { return !api.enigmes || api.enigmes.isUnlocked(date); }
  function lockedContentMarkup(count, label, pluralLabel = `${label}s`) {
    if (!count) return '';
    return `<div class="card empty locked-content">${icon('lock')}<strong>${count} ${esc(count > 1 ? pluralLabel : label)} masqué${count > 1 ? 's' : ''}</strong>Résolvez l’énigme correspondante avec le profil actif pour révéler ce contenu.</div>`;
  }
  function ticketCardMarkup(ticket) {
    return `<article class="card ticket-card" id="ticket-${esc(ticket.id)}"><div class="ticket-head"><span class="place-icon">${icon('ticket')}</span><div class="ticket-heading"><h3>${esc(ticket.title)}</h3><p>${esc(ticket.subtitle)}</p></div></div>
      <div class="ticket-facts"><span class="ticket-fact">${esc(ticket.date)}</span><span class="ticket-fact">${esc(ticket.time)}</span></div>
      <div class="ticket-holders">${ticket.holders.map((holder, index) => `<div class="holder-card"><button class="qr-button" type="button" data-action="show-qr" data-ticket="${esc(ticket.id)}" data-holder="${index}" aria-label="Agrandir le QR code de ${esc(holder.name)}"><img src="${esc(holder.qrImage)}" alt="QR code de ${esc(holder.name)}" loading="lazy"></button><div class="holder-info"><h3>${esc(holder.name)}</h3><p>Réf. ${esc(holder.reference)}</p>${holder.booking ? `<p>Réservation ${esc(holder.booking)}</p>` : ''}<button class="text-button" type="button" data-action="show-qr" data-ticket="${esc(ticket.id)}" data-holder="${index}">Agrandir le QR code →</button></div></div>`).join('')}</div>
      <details class="ticket-details"><summary>Informations & références utiles</summary><div class="ticket-details-content"><p>${esc(ticket.validity)}</p><ul>${ticket.details.map(detail => `<li>${esc(detail)}</li>`).join('')}</ul><div class="reference-grid">${ticket.holders.map(holder => `<div class="reference-item"><small>Valeur décodée du QR · ${esc(holder.name)}</small><strong>${esc(holder.qrValue)}</strong></div>`).join('')}</div>${ticket.holders.filter(holder => holder.warning).map(holder => `<div class="notice">${esc(holder.warning)}</div>`).join('')}</div></details></article>`;
  }
  const DOCUMENT_TYPES = { lodging: 'Hébergement', access: 'Auto-enregistrement', vehicle: 'Véhicule', identity: 'Identité', transport: 'Transport', other: 'Document' };
  function documentsMarkup() {
    if (state.dbError) return '<div class="notice">Le stockage IndexedDB est indisponible. Les documents importés ne peuvent pas être conservés dans ce mode de navigation.</div>';
    if (!state.documents.length) return '<div class="card empty"><strong>Aucun document importé</strong>Ajoutez une carte grise, une pièce d’identité ou un billet de transport. Les fichiers restent sur cet iPhone.</div>';
    return `<div class="card list-card">${[...state.documents].sort((a, b) => b.createdAt - a.createdAt).map(document => `<div class="document-row"><span class="place-icon small ${document.type === 'identity' || document.type === 'vehicle' ? 'sand' : ''}">${icon(document.type === 'access' ? 'key' : document.type === 'vehicle' ? 'car' : document.type === 'identity' ? 'users' : 'file')}</span><div class="document-copy"><h3>${esc(document.title)}</h3><p>${esc(DOCUMENT_TYPES[document.type] || 'Document')}${document.date ? ` · ${esc(formatDate(document.date, { weekday: undefined }))}` : ''}${document.time ? ` à ${esc(document.time)}` : ''}${document.notes ? `<br>${esc(document.notes)}` : ''}</p></div><div class="document-actions">${document.file ? `<button class="icon-button soft" type="button" data-action="open-document" data-id="${esc(document.id)}" aria-label="Ouvrir la pièce jointe">${icon('file')}</button>` : ''}<button class="delete-button" type="button" data-action="delete-document" data-id="${esc(document.id)}" aria-label="Supprimer ${esc(document.title)}">${icon('trash')}</button></div></div>`).join('')}</div>`;
  }
  function staysMarkup() {
    const visibleStays = DATA.stays.filter(stay => DATA.days.some(day => day.stayId === stay.id && datedContentUnlocked(day.date)));
    const lockedCount = DATA.stays.length - visibleStays.length;
    const rows = visibleStays.map(stay => {
      const place = getPlace(stay.placeId);
      return `<div class="stay-row"><span class="place-icon small">${icon('bed')}</span><div class="stay-copy"><h3>${esc(place.name)}</h3><p>${esc(stay.night)}<br>${esc(place.address)}</p></div><div class="stay-actions">${stay.url ? `<button class="button ghost small" type="button" data-action="open-link" data-url="${esc(stay.url)}">Site ↗</button>` : ''}<button class="button ghost small" type="button" data-action="locate-place" data-place-id="${esc(place.id)}" aria-label="Localiser ${esc(place.name)} dans Google Maps">${icon('pin')} Maps</button></div></div>`;
    }).join('');
    return `${visibleStays.length ? `<div class="card list-card">${rows}</div>` : ''}${lockedContentMarkup(lockedCount, 'hébergement')}`;
  }
  function renderTickets() {
    const visibleTickets = DATA.tickets.filter(ticket => datedContentUnlocked(ticket.dayDate));
    const lockedTickets = DATA.tickets.length - visibleTickets.length;
    $('#ticketsContent').innerHTML = `
      <section><div class="section-heading"><h2>Billets musées</h2><span class="section-meta">QR originaux extraits</span></div>${visibleTickets.map(ticketCardMarkup).join('')}${lockedContentMarkup(lockedTickets, 'billet daté', 'billets datés')}</section>
      <section class="document-section"><div class="section-heading"><h2>Hébergements</h2><span class="section-meta">Adresses & liens</span></div>${staysMarkup()}</section>
      <section class="document-section"><div class="section-heading"><h2>Mes documents</h2><button class="text-button" type="button" data-action="add-document">＋ Ajouter</button></div>${documentsMarkup()}<button class="button secondary full mt-12" type="button" data-action="add-document">${icon('plus')} Ajouter un document</button></section>
      <div class="privacy-note">${icon('lock')}<div><strong>Confidentialité</strong><br>Les documents importés restent dans IndexedDB, sans chiffrement ni synchronisation. Protégez votre iPhone et faites une sauvegarde. Les QR musée intégrés sont des fichiers publics du site : n’y ajoutez jamais de pièce d’identité.</div></div>`;
  }

  function openDocumentForm() {
    openModal('Ajouter un document', `<form id="documentForm">
      <div class="field"><label for="documentType">Type</label><select id="documentType" name="type"><option value="vehicle">Document véhicule</option><option value="identity">Pièce d’identité</option><option value="transport">Billet de transport</option><option value="other">Autre document</option></select></div>
      <div class="field"><label for="documentTitle">Titre utile</label><input id="documentTitle" name="title" maxlength="120" placeholder="Ex. Carte grise" required></div>
      <div class="field-row"><div class="field"><label for="documentDate">Date (facultatif)</label><input id="documentDate" name="date" type="date"></div><div class="field"><label for="documentTime">Heure</label><input id="documentTime" name="time" type="time"></div></div>
      <div class="field"><label for="documentNotes">Informations utiles (facultatif)</label><textarea id="documentNotes" name="notes" maxlength="1000" placeholder="Numéro, référence ou précision utile…"></textarea></div>
      <div class="field"><label for="documentFile">Photo ou PDF (facultatif)</label><input id="documentFile" name="file" type="file" accept="image/*,.pdf"><small>12 Mo maximum. Le fichier est stocké localement et n’est jamais envoyé à un serveur.</small></div>
      <button class="button primary full" type="submit">Enregistrer hors ligne</button></form>`);
  }
  function showQr(ticketId, holderIndex) {
    const ticket = DATA.tickets.find(entry => entry.id === ticketId);
    if (ticket && !datedContentUnlocked(ticket.dayDate)) { toast('Ce billet reste masqué tant que son énigme n’est pas résolue.'); return; }
    const holder = ticket?.holders[holderIndex];
    if (!holder) return;
    openModal(holder.name, `<img class="qr-large" src="${esc(holder.qrImage)}" alt="QR code agrandi de ${esc(holder.name)}"><div class="card card-padded"><span class="tag">${esc(ticket.title)}</span><h3 class="mt-12">${esc(ticket.date)} · ${esc(ticket.time)}</h3><p class="small muted mt-8">${esc(ticket.validity)}</p><div class="reference-grid"><div class="reference-item"><small>Référence</small><strong>${esc(holder.reference)}</strong></div><div class="reference-item"><small>Valeur décodée du QR</small><strong>${esc(holder.qrValue)}</strong></div></div><button class="button secondary full mt-12" type="button" data-action="copy-text" data-value="${esc(holder.qrValue)}">Copier la valeur du QR</button></div>${holder.warning ? `<div class="notice">${esc(holder.warning)}</div>` : ''}`);
  }

  let dbPromise;
  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (!window.indexedDB) { reject(new Error('IndexedDB absent')); return; }
      const request = indexedDB.open('via-travel-v2', 2);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains('documents')) db.createObjectStore('documents', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('photos')) db.createObjectStore('photos', { keyPath: 'id' });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error('Fermez les autres onglets Via pour autoriser la mise à jour du stockage local.'));
    });
    return dbPromise;
  }
  function checkStore(storeName) {
    if (!['documents', 'photos'].includes(storeName)) throw new Error('Stockage local inconnu.');
  }
  async function idbAdd(record, storeName = 'documents') {
    checkStore(storeName);
    const db = await openDB();
    return new Promise((resolve, reject) => { const transaction = db.transaction(storeName, 'readwrite'); transaction.objectStore(storeName).add(record); transaction.oncomplete = resolve; transaction.onerror = () => reject(transaction.error); transaction.onabort = () => reject(transaction.error); });
  }
  async function idbGetAll(storeName = 'documents') {
    checkStore(storeName);
    const db = await openDB();
    return new Promise((resolve, reject) => { const request = db.transaction(storeName, 'readonly').objectStore(storeName).getAll(); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); });
  }
  async function idbDelete(id, storeName = 'documents') {
    checkStore(storeName);
    const db = await openDB();
    return new Promise((resolve, reject) => { const transaction = db.transaction(storeName, 'readwrite'); transaction.objectStore(storeName).delete(id); transaction.oncomplete = resolve; transaction.onerror = () => reject(transaction.error); transaction.onabort = () => reject(transaction.error); });
  }
  async function loadDocuments() {
    const [documents, photos] = await Promise.allSettled([idbGetAll('documents'), idbGetAll('photos')]);
    if (documents.status === 'fulfilled') { state.documents = documents.value; state.dbError = false; }
    else { state.documents = []; state.dbError = true; }
    if (photos.status === 'fulfilled') { state.photos = photos.value; state.photosError = false; }
    else { state.photos = []; state.photosError = true; }
    renderTickets();
    if (state.tab === 'guide' || state.tab === 'memories') api.guide?.render();
  }
  function addPhotoRecord(record) { return idbAdd(record, 'photos'); }
  function deletePhotoRecord(id) { return idbDelete(id, 'photos'); }
  function openDocument(id) {
    const documentRecord = state.documents.find(document => document.id === id);
    if (!documentRecord?.file) { toast('Aucune pièce jointe pour ce document.'); return; }
    const url = URL.createObjectURL(documentRecord.file);
    const link = document.createElement('a'); link.href = url; link.target = '_blank'; link.rel = 'noopener'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  Object.assign(actions, {
    tab: button => setTab(button.dataset.tab),
    'edit-user-name': () => openUserNameForm(),
    'select-day': button => { state.dayIndex = Number(button.dataset.index); renderToday(); api.maps?.onDayChange(); },
    'select-explore-city': button => { const day = currentDay(); state.exploreCities[day.date] = button.dataset.city; save('via.exploreCities.v1', state.exploreCities); renderToday(); },
    'close-modal': closeModal,
    'refresh-weather': () => refreshWeather('gps'),
    'weather-destination': () => refreshWeather('destination'),
    'parking-gps': async () => { toast('Recherche de votre position…'); try { const position = await getPosition(); openParkingForm({ lat: position.coords.latitude, lng: position.coords.longitude }); } catch (error) { toast(error.message); } },
    'parking-form': () => openParkingForm(state.currentParking || {}, Boolean(state.currentParking)),
    'parking-directions': () => { if (state.currentParking) directionsTo(state.currentParking, 'walking'); },
    'delete-parking': button => { if (!confirm('Supprimer ce repère de stationnement ?')) return; state.parkings = state.parkings.filter(parking => parking.id !== button.dataset.id); if (state.currentParking?.id === button.dataset.id) state.currentParking = null; save('via.parkings.v2', state.parkings); save('via.currentParking.v2', state.currentParking); renderToday(); api.maps?.onDataChange(); toast('Repère supprimé'); },
    'complete-leg': () => { const day = currentDay(); const legs = getLegs(day); state.legProgress[day.date] = Math.min((Number(state.legProgress[day.date]) || 0) + 1, legs.length); save('via.legProgress.v2', state.legProgress); renderToday(); },
    'reset-legs': () => { const day = currentDay(); state.legProgress[day.date] = 0; save('via.legProgress.v2', state.legProgress); renderToday(); },
    'locate-place': button => { const place = getPlace(button.dataset.placeId); if (place) openUrl(placeLocationUrl(place)); },
    'open-ticket': button => {
      const ticket = DATA.tickets.find(entry => entry.id === button.dataset.id);
      if (ticket && !datedContentUnlocked(ticket.dayDate)) { toast('Résolvez d’abord l’énigme associée à ce billet.'); return; }
      setTab('tickets'); setTimeout(() => document.getElementById(`ticket-${button.dataset.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
    },
    'show-qr': button => showQr(button.dataset.ticket, Number(button.dataset.holder)),
    'add-document': () => openDocumentForm(),
    'open-document': button => openDocument(button.dataset.id),
    'delete-document': async button => { if (!confirm('Supprimer définitivement ce document de cet appareil ?')) return; try { await idbDelete(button.dataset.id); state.documents = state.documents.filter(document => document.id !== button.dataset.id); renderTickets(); toast('Document supprimé'); } catch { toast('Suppression impossible dans ce navigateur.'); } },
    'copy-text': button => copyText(button.dataset.value || ''),
    'open-link': button => openUrl(button.dataset.url),
    'fill-current-coords': async button => { const form = document.getElementById(button.dataset.form); if (!form) return; toast('Recherche de votre position…'); try { const position = await getPosition(); form.elements.lat.value = position.coords.latitude; form.elements.lng.value = position.coords.longitude; toast('Coordonnées ajoutées'); } catch (error) { toast(error.message); } }
  });

  forms.parkingForm = form => {
    const data = new FormData(form); const lat = Number(data.get('lat')); const lng = Number(data.get('lng'));
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) { toast('Coordonnées GPS invalides.'); return; }
    const place = getStopPlaces().at(-1) || getStopPlaces()[0];
    const record = { id: form.dataset.id || uid(), label: String(data.get('label')).trim(), note: String(data.get('note') || '').trim(), lat, lng, city: place.city, savedAt: Date.now() };
    const exists = state.parkings.some(parking => parking.id === record.id);
    state.parkings = exists ? state.parkings.map(parking => parking.id === record.id ? record : parking) : [record, ...state.parkings].slice(0, 50);
    state.currentParking = record;
    save('via.parkings.v2', state.parkings); save('via.currentParking.v2', state.currentParking);
    closeModal(); renderToday(); api.maps?.onDataChange(); toast('Voiture repérée sur cet appareil');
  };
  forms.userNameForm = form => {
    const name = normalizedUserName(new FormData(form).get('name'));
    if (!name) { toast('Saisissez un prénom à afficher.'); return; }
    save(USER_NAME_KEY, name);
    save(USER_NAME_PROMPT_KEY, true);
    updateGreeting();
    closeModal();
    toast(`Prénom enregistré · buongiorno ${name}`);
  };
  forms.documentForm = async form => {
    const data = new FormData(form); const file = data.get('file');
    if (file?.size > 12 * 1024 * 1024) { toast('Le fichier dépasse la limite de 12 Mo.'); return; }
    const record = {
      id: uid(), type: data.get('type'), title: String(data.get('title')).trim(),
      date: data.get('date') || '', time: data.get('time') || '', notes: String(data.get('notes') || '').trim(),
      file: file?.size ? file : null, fileName: file?.size ? file.name : '', createdAt: Date.now()
    };
    const button = form.querySelector('[type="submit"]'); button.disabled = true; button.textContent = 'Enregistrement…';
    try { await idbAdd(record); state.documents.push(record); state.dbError = false; closeModal(); renderTickets(); toast('Document disponible hors ligne sur cet appareil'); }
    catch { button.disabled = false; button.textContent = 'Enregistrer hors ligne'; toast('Stockage plein ou indisponible. Essayez un fichier plus léger.'); }
  };

  function renderAll() {
    renderToday(); renderTickets();
    api.maps?.renderDayTabs(); api.maps?.renderLists();
    api.guide?.render();
    api.enigmes?.updateNav(); api.enigmes?.decorateDayChips();
  }
  function normalizedUserName(value) {
    return Array.from(String(value ?? '').trim().replace(/\s+/g, ' ')).slice(0, 30).join('');
  }
  function storedUserName() { return normalizedUserName(readStore(USER_NAME_KEY, '')); }
  function suggestedUserName() {
    const saved = storedUserName();
    if (saved) return saved;
    const store = readStore('via.enigmes.v1', {});
    const active = Array.isArray(store.participants) ? store.participants.find(participant => participant.id === store.activeId) : null;
    return normalizedUserName(active?.name || '');
  }
  function updateGreeting() {
    const element = $('#userGreeting');
    const name = storedUserName();
    if (!element) return;
    element.textContent = name ? `buongiorno ${name}` : 'buongiorno';
    element.setAttribute('aria-label', name ? `buongiorno ${name}. Modifier le prénom affiché` : 'Définir le prénom affiché dans la salutation');
  }
  function openUserNameForm() {
    const current = storedUserName();
    openModal(current ? 'Modifier votre prénom' : 'Bienvenue sur Via', `<form id="userNameForm"><div class="field"><label for="userNameInput">Quel prénom devons-nous afficher ?</label><input id="userNameInput" name="name" maxlength="30" autocomplete="given-name" value="${esc(suggestedUserName())}" placeholder="Ex. Gustave" required></div><p class="form-help">Il sert uniquement à afficher « buongiorno … » dans l’en-tête et reste dans ce navigateur. Toucher la salutation permet de le modifier plus tard.</p><button class="button primary full" type="submit">Enregistrer mon prénom</button></form>`);
    setTimeout(() => $('#userNameInput')?.focus({ preventScroll: true }), 60);
  }
  function maybePromptUserName() {
    if (storedUserName() || readStore(USER_NAME_PROMPT_KEY, false)) return;
    save(USER_NAME_PROMPT_KEY, true);
    openUserNameForm();
  }
  function init() {
    updateGreeting();
    renderAll(); loadDocuments(); api.maps?.loadZtl(); api.enigmes?.start(); maybePromptUserName();
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-action]');
    if (button) { const handler = actions[button.dataset.action]; if (handler) { event.preventDefault(); handler(button, event); } return; }
    if (event.target.id === 'modalBackdrop') closeModal();
  });
  document.addEventListener('submit', event => {
    const handler = forms[event.target.id];
    if (handler) { event.preventDefault(); handler(event.target, event); }
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && !$('#modalBackdrop').hidden) closeModal(); });
  window.addEventListener('DOMContentLoaded', init);

  const api = {
    DATA, CONFIG, state, actions, forms, $, $$, icon, esc, readStore, save, uid, localISODate,
    formatDate, formatDateTime, currentDay, getPlace, getStay, getStopPlaces, getRoutePlaces, getExploreCities, getExploreCity, getCityPlace, getDayCities, getLegs,
    toast, copyText, openModal, closeModal, getPosition, openUrl, wazeUrl, directionsTo, setTab,
    renderToday, renderTickets, renderAll, refreshWeather, weatherIcon,
    addPhotoRecord, deletePhotoRecord, updateGreeting, openUserNameForm
  };
  return api;
})();
