/* Via — guide pratique, carnet de notes, wishlist et photos locales. */
(() => {
  'use strict';
  const V = window.Via;
  const { state, DATA, icon, esc } = V;
  const PHOTO_MAX_BYTES = 25 * 1024 * 1024;
  const PHOTO_MAX_COUNT = 80;
  const photoUrls = new Map();
  const WORD_OF_DAY_KEY = 'via.wordOfDay.v1';
  const WORDS_OF_DAY = [
    { it: 'Buongiorno.', fr: 'Bonjour — de quoi commencer la journée du bon pied.' },
    { it: 'Buonasera', fr: 'Bonsoir' },
    ...DATA.glossary.slice(1)
  ];
  let savingPhotos = false;

  function initialWordOfDayIndex() {
    const saved = V.readStore(WORD_OF_DAY_KEY, null);
    const index = Number(saved?.index);
    return saved?.date === V.localISODate() && Number.isInteger(index) && index >= 0 && index < WORDS_OF_DAY.length ? index : 0;
  }
  let wordOfDayIndex = initialWordOfDayIndex();

  function cityList() {
    const cities = [];
    DATA.days.filter(day => !V.enigmes || V.enigmes.isUnlocked(day.date)).forEach(day => V.getDayCities(day).forEach(city => { if (!cities.includes(city)) cities.push(city); }));
    return cities;
  }
  function noteUnlocked(note) { return !V.enigmes || V.enigmes.isUnlocked(note.dayDate); }
  function infoSection() {
    const word = WORDS_OF_DAY[wordOfDayIndex];
    return `<div class="guide-hero"><div class="guide-word-top"><p class="eyebrow">LE MOT DU JOUR</p><button class="word-refresh" type="button" data-action="refresh-word" aria-label="Afficher le mot du jour suivant" title="Mot du jour suivant">${icon('refresh')}</button></div><div class="guide-word-copy" aria-live="polite" aria-atomic="true"><h2>${esc(word.it)}</h2><p>${esc(word.fr)}</p></div></div>
      ${V.translate?.section() || ''}
      <section class="content-section"><div class="section-heading"><h2>À savoir</h2></div><div class="info-grid">
        <article class="info-card"><span class="place-icon sand">${icon('coffee')}</span><h3>Le riposo</h3><p>Beaucoup de commerces indépendants ferment vers 13 h–16 h. Les horaires varient : vérifiez avant de vous déplacer.</p></article>
        <article class="info-card"><span class="place-icon coral">${icon('car')}</span><h3>Les ZTL</h3><p>Les centres historiques sont souvent réglementés. Garez-vous dehors et ne suivez pas le GPS sans lire les panneaux.</p></article>
        <article class="info-card"><span class="place-icon">${icon('calendar')}</span><h3>Fêtes & dimanche</h3><p>Les 31 décembre et 1er janvier peuvent modifier ouvertures et transports. Contrôlez les horaires officiels.</p></article>
        <article class="info-card"><span class="place-icon sand">${icon('food')}</span><h3>À table</h3><p>Le « coperto » ou service peut apparaître sur l’addition. Demandez « il conto, per favore » quand vous êtes prêt.</p></article>
      </div></section>
      <section class="content-section"><div class="section-heading"><h2>Urgences en Italie</h2><span class="section-meta">Appel gratuit</span></div><div class="emergency-grid">
        <a class="emergency-button" href="tel:112"><strong>112</strong><small>Urgence<br>européenne</small></a>
        <a class="emergency-button" href="tel:118"><strong>118</strong><small>Urgence<br>médicale</small></a>
        <a class="emergency-button" href="tel:115"><strong>115</strong><small>Pompiers</small></a>
        <a class="emergency-button" href="tel:113"><strong>113</strong><small>Police</small></a>
        <a class="emergency-button" href="tel:1530"><strong>1530</strong><small>Secours<br>en mer</small></a>
      </div><p class="form-help">Source officielle : <a href="https://www.italia.it/it/italia/informazioni-per-viaggiare/numeri-emergenza-e-assistenza" target="_blank" rel="noopener" style="text-decoration:underline">Italia.it</a>. Le 112 ne couvre pas encore uniformément tout le territoire ; les anciens numéros restent utiles.</p></section>`;
  }
  function glossarySection() {
    return `<section class="content-section"><div class="section-heading"><h2>Italien de survie</h2><span class="section-meta">Hors ligne</span></div><div class="card phrase-list">${DATA.glossary.map(phrase => `<div class="phrase-row"><strong>${esc(phrase.it)}</strong><span>${esc(phrase.fr)}</span></div>`).join('')}</div></section>`;
  }
  function wishlistSection() {
    const cities = cityList();
    if (!cities.length) return `<section class="content-section"><div class="section-heading"><h2>Ma wishlist</h2></div><div class="card empty locked-content">${icon('lock')}<strong>Wishlist masquée</strong>Résolvez une énigme pour découvrir les villes et enregistrer des adresses.</div></section>`;
    const filtered = state.wishlist.filter(place => cities.includes(place.city) && (state.guideCity === 'all' || place.city === state.guideCity) && (state.guideType === 'all' || place.type === state.guideType));
    return `<section class="content-section"><div class="section-heading"><h2>Ma wishlist</h2><button class="text-button" type="button" data-action="add-wish">＋ Ajouter</button></div>
      <div class="chip-row" aria-label="Filtrer par ville"><button class="chip${state.guideCity === 'all' ? ' active' : ''}" type="button" data-action="guide-filter" data-kind="city" data-value="all">Toutes les villes</button>${cities.map(city => `<button class="chip${state.guideCity === city ? ' active' : ''}" type="button" data-action="guide-filter" data-kind="city" data-value="${esc(city)}">${esc(city)}</button>`).join('')}</div>
      <div class="chip-row" aria-label="Filtrer par type"><button class="chip${state.guideType === 'all' ? ' active' : ''}" type="button" data-action="guide-filter" data-kind="type" data-value="all">Tout</button><button class="chip${state.guideType === 'restaurant' ? ' active' : ''}" type="button" data-action="guide-filter" data-kind="type" data-value="restaurant">Restaurants</button><button class="chip${state.guideType === 'activity' ? ' active' : ''}" type="button" data-action="guide-filter" data-kind="type" data-value="activity">Activités</button></div>
      ${filtered.length ? `<div class="wishlist-grid">${filtered.map(place => `<article class="wishlist-card"><span class="place-icon ${place.type === 'restaurant' ? 'sand' : 'coral'}">${icon(place.type === 'restaurant' ? 'food' : 'activity')}</span><span class="tag neutral">${esc(place.city)}</span><h3 class="mt-8">${esc(place.name)}</h3><p>${esc(place.address || (place.type === 'restaurant' ? 'Restaurant enregistré' : 'Activité enregistrée'))}</p><div class="button-row"><button class="button secondary small" type="button" data-action="directions-wish" data-id="${esc(place.id)}">${icon('navigation')} GPS</button><button class="delete-button" type="button" data-action="delete-wish" data-id="${esc(place.id)}" aria-label="Supprimer ${esc(place.name)}">${icon('trash')}</button></div></article>`).join('')}</div>` : '<div class="card empty"><strong>Votre wishlist est vide</strong>Ajoutez un restaurant ou une activité. Elle apparaîtra aussi dans le calque Wishlist de la carte.</div>'}
      <button class="button secondary full mt-12" type="button" data-action="add-wish">${icon('plus')} Enregistrer une adresse</button></section>`;
  }

  function photoUrl(photo) {
    if (!photo?.file) return '';
    if (!photoUrls.has(photo.id)) photoUrls.set(photo.id, URL.createObjectURL(photo.file));
    return photoUrls.get(photo.id);
  }
  function syncPhotoUrls() {
    const active = new Set(state.photos.map(photo => photo.id));
    photoUrls.forEach((url, id) => {
      if (!active.has(id)) { URL.revokeObjectURL(url); photoUrls.delete(id); }
    });
  }
  function photosSection() {
    const photos = [...state.photos].sort((a, b) => b.createdAt - a.createdAt);
    return `<div class="memory-photos">
      <div class="section-heading"><h2>Photos & album partagé</h2><span class="section-meta">Copie dans Via</span></div>
      <div class="card card-padded photo-capture-card">
        <input class="camera-input" id="memoryCamera" type="file" accept="image/*" capture="environment" aria-label="Prendre une photo avec l’appareil photo arrière">
        <label class="button primary full camera-label" for="memoryCamera">${icon('camera')} Prendre une photo</label>
        <input class="camera-input" id="memoryFiles" type="file" accept="image/*" multiple aria-label="Choisir une ou plusieurs photos">
        <label class="button secondary full camera-label mt-8" for="memoryFiles">${icon('plus')} Ajouter une ou plusieurs photos</label>
        <p class="form-help" id="photoSaveStatus" role="status" aria-live="polite">Répétez l’appareil photo pour plusieurs prises, ou sélectionnez-les ensemble. 25 Mo maximum par image, 80 images dans Via.</p>
      </div>
      <div class="notice info photo-ios-help"><strong>Photos + album iCloud « Chic & Gueux »</strong><br>Safari ne peut pas écrire directement dans Photos ou dans un album partagé précis. La copie dans Via est automatique. Pour le téléphone, touchez <strong>Partager → Enregistrer dans Photos</strong>. Dans Photos, sélectionnez les images puis <strong>Partager → Ajouter à un album partagé → Chic & Gueux</strong>.</div>
      <details class="photo-shortcut-help"><summary>Option : automatiser avec l’app Raccourcis</summary><ol><li>Créez un raccourci nommé « Via Chic & Gueux » et autorisez les images dans la feuille de partage.</li><li>Ajoutez l’action « Enregistrer dans la photothèque », puis l’action Photos « Publier dans un album partagé » (« Post to Shared Album » selon la version d’iOS). Choisissez <strong>Chic & Gueux</strong> et les images d’entrée.</li><li>Dans Via, touchez <strong>Partager → Via Chic & Gueux</strong>. iOS peut demander une confirmation.</li></ol></details>
      ${state.photosError ? '<div class="notice">Le stockage des photos est indisponible. Fermez les autres onglets Via puis rechargez la page.</div>' : ''}
      ${photos.length ? `<div class="button-row memory-share-all"><button class="button secondary small" type="button" data-action="share-memory-photos">${icon('share')} Tout partager</button></div><div class="memory-photo-grid">${photos.map(photo => `<article class="memory-photo-card"><button class="memory-photo-open" type="button" data-action="open-memory-photo" data-id="${esc(photo.id)}" aria-label="Agrandir ${esc(photo.name)}"><img src="${esc(photoUrl(photo))}" alt="${esc(photo.name)}" loading="lazy"></button><div class="memory-photo-copy"><h3>${esc(photo.name)}</h3><p>${esc(V.formatDateTime(photo.createdAt))} · copie locale</p><div class="button-row"><button class="button secondary small" type="button" data-action="share-memory-photo" data-id="${esc(photo.id)}">${icon('share')} Partager</button><button class="delete-button" type="button" data-action="delete-memory-photo" data-id="${esc(photo.id)}" aria-label="Supprimer ${esc(photo.name)} de Via">${icon('trash')}</button></div></div></article>`).join('')}</div>` : '<div class="card empty memory-empty"><strong>Aucune photo dans Via</strong>Les photos prises ou choisies apparaîtront ici et resteront disponibles hors ligne.</div>'}
    </div>`;
  }
  function notesSection() {
    const visibleNotes = state.notes.filter(noteUnlocked);
    const lockedNotes = state.notes.length - visibleNotes.length;
    const notes = [...visibleNotes].sort((a, b) => Number(b.highlight) - Number(a.highlight) || b.createdAt - a.createdAt);
    return `<section class="content-section"><div class="section-heading"><h2>Carnet & moments forts</h2><span><button class="text-button" type="button" data-action="share-notes">Partager</button></span></div>
      ${notes.length ? notes.map(note => {
        const day = DATA.days.find(entry => entry.date === note.dayDate);
        return `<article class="note-card${note.highlight ? ' highlight' : ''}"><div class="note-top"><h3>${esc(note.title)}</h3><div class="note-actions"><button class="delete-button${note.highlight ? ' active' : ''}" type="button" data-action="toggle-note" data-id="${esc(note.id)}" aria-label="${note.highlight ? 'Retirer des moments forts' : 'Ajouter aux moments forts'}">${icon('star')}</button><button class="delete-button" type="button" data-action="delete-note" data-id="${esc(note.id)}" aria-label="Supprimer ${esc(note.title)}">${icon('trash')}</button></div></div><p>${esc(note.text)}</p><div class="note-meta">${esc(day?.label || V.formatDate(note.dayDate))}${note.highlight ? ' · MOMENT FORT' : ''}</div></article>`;
      }).join('') : '<div class="card empty"><strong>Votre carnet est prêt</strong>Notez une adresse, une rencontre ou votre moment préféré du voyage.</div>'}
      ${lockedNotes ? `<div class="card empty locked-content">${icon('lock')}<strong>${lockedNotes} note${lockedNotes > 1 ? 's' : ''} masquée${lockedNotes > 1 ? 's' : ''}</strong>Résolvez les énigmes correspondantes pour les retrouver.</div>` : ''}
      <button class="button secondary full" type="button" data-action="add-note">${icon('plus')} Ajouter un souvenir</button></section>`;
  }
  function render() {
    V.$('#guideContent').innerHTML = infoSection() + glossarySection();
    V.$('#memoriesContent').innerHTML = wishlistSection() + notesSection() + `<section class="content-section memories-photos-section">${photosSection()}</section>`;
    syncPhotoUrls();
  }

  function openWishlistForm() {
    const cities = cityList();
    if (!cities.length) { V.toast('Résolvez d’abord une énigme pour découvrir les villes.'); return; }
    V.openModal('Ajouter à la wishlist', `<form id="wishlistForm"><div class="field"><label for="wishName">Nom du lieu</label><input id="wishName" name="name" maxlength="120" placeholder="Restaurant, musée, point de vue…" required></div><div class="field-row"><div class="field"><label for="wishType">Type</label><select id="wishType" name="type"><option value="restaurant">Restaurant</option><option value="activity">Activité</option></select></div><div class="field"><label for="wishCity">Ville</label><select id="wishCity" name="city">${cities.map(city => `<option>${esc(city)}</option>`).join('')}</select></div></div><div class="field"><label for="wishAddress">Adresse ou lieu connu</label><input id="wishAddress" name="address" maxlength="240" placeholder="Adresse, quartier ou monument"><small>Utilisée pour le lancement GPS et, en ligne, pour une recherche de coordonnées Nominatim.</small></div><div class="field-row"><div class="field"><label for="wishLat">Latitude (facultatif)</label><input id="wishLat" name="lat" type="number" step="any" inputmode="decimal"></div><div class="field"><label for="wishLng">Longitude (facultatif)</label><input id="wishLng" name="lng" type="number" step="any" inputmode="decimal"></div></div><button class="button secondary full" type="button" data-action="fill-current-coords" data-form="wishlistForm">${icon('gps')} Utiliser ma position actuelle</button><div class="field mt-12"><label for="wishNotes">Note (facultatif)</label><textarea id="wishNotes" name="notes" maxlength="500" placeholder="Plat à essayer, horaire, conseil…"></textarea></div><button class="button primary full" type="submit">Enregistrer dans la wishlist</button></form>`);
  }
  function openNoteForm() {
    const days = DATA.days.filter(day => !V.enigmes || V.enigmes.isUnlocked(day.date));
    if (!days.length) { V.toast('Résolvez d’abord une énigme pour ajouter un souvenir daté.'); return; }
    V.openModal('Ajouter un souvenir', `<form id="noteForm"><div class="field"><label for="noteTitle">Titre</label><input id="noteTitle" name="title" maxlength="120" placeholder="Une glace inoubliable…" required></div><div class="field"><label for="noteDay">Journée</label><select id="noteDay" name="dayDate">${days.map(day => `<option value="${day.date}"${day.date === V.currentDay().date ? ' selected' : ''}>${esc(day.label)} · ${esc(day.title)}</option>`).join('')}</select></div><div class="field"><label for="noteText">Votre note</label><textarea id="noteText" name="text" maxlength="3000" placeholder="Une adresse, une rencontre, un détail à retenir…" required></textarea></div><label class="checkbox-field"><input name="highlight" type="checkbox"> Marquer comme moment fort</label><button class="button primary full" type="submit">Enregistrer dans le carnet</button></form>`);
  }
  async function geocodeWishlist(id) {
    const place = state.wishlist.find(entry => entry.id === id);
    if (!place || place.lat !== null || !place.address || !navigator.onLine) return;
    try {
      const url = new URL('https://nominatim.openstreetmap.org/search');
      url.searchParams.set('format', 'jsonv2'); url.searchParams.set('limit', '1');
      url.searchParams.set('accept-language', 'fr'); url.searchParams.set('q', `${place.address}, ${place.city}`);
      const response = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!response.ok) return;
      const results = await response.json();
      if (!results[0]) return;
      place.lat = Number(results[0].lat); place.lng = Number(results[0].lon);
      V.save('via.wishlist.v2', state.wishlist); render(); V.maps?.onDataChange();
      V.toast('Position approximative ajoutée à la wishlist');
    } catch { /* l’adresse et le lancement GPS restent disponibles */ }
  }
  async function shareText(title, text) {
    if (navigator.share) {
      try { await navigator.share({ title, text }); return; }
      catch (error) { if (error.name === 'AbortError') return; }
    }
    await V.copyText(text);
  }

  async function savePhotos(input) {
    if (savingPhotos) return;
    const selected = Array.from(input.files || []);
    if (!selected.length) return;
    const valid = selected.filter(file => (file.type.startsWith('image/') || /\.(jpe?g|png|heic|heif|webp|gif)$/i.test(file.name)) && file.size <= PHOTO_MAX_BYTES);
    const rejected = selected.length - valid.length;
    const available = Math.max(0, PHOTO_MAX_COUNT - state.photos.length);
    const files = valid.slice(0, available);
    if (!files.length) { V.toast('Format, taille ou nombre maximal de photos non valide.'); input.value = ''; return; }
    savingPhotos = true; input.disabled = true;
    const status = V.$('#photoSaveStatus');
    if (status) status.textContent = `Enregistrement de ${files.length} photo${files.length > 1 ? 's' : ''} sur cet iPhone…`;
    let saved = 0;
    try {
      for (const [index, file] of files.entries()) {
        const record = {
          id: V.uid(), name: file.name || `Via-${Date.now()}-${index}.jpg`, file,
          dayDate: V.currentDay().date, source: input.id === 'memoryCamera' ? 'camera' : 'library',
          createdAt: Date.now() + index
        };
        await V.addPhotoRecord(record);
        state.photos.push(record); saved += 1;
      }
    } catch { /* les enregistrements déjà terminés sont conservés */ }
    finally {
      savingPhotos = false; input.disabled = false; input.value = '';
      render();
      const finalStatus = V.$('#photoSaveStatus');
      if (finalStatus) finalStatus.textContent = saved ? `${saved} photo${saved > 1 ? 's' : ''} enregistrée${saved > 1 ? 's' : ''} dans Via. Utilisez Partager pour Photos et Chic & Gueux.` : 'Enregistrement impossible : stockage plein ou indisponible.';
    }
    if (saved) V.toast(`${saved} photo${saved > 1 ? 's' : ''} copiée${saved > 1 ? 's' : ''} dans Via · partage iOS disponible`);
    else V.toast('Stockage plein ou indisponible. Libérez de l’espace puis réessayez.');
    if (rejected || files.length < valid.length) V.toast('Certaines images ont été ignorées : format, 25 Mo maximum ou limite de 80 photos.');
  }
  async function sharePhotos(ids = null) {
    const selected = ids ? state.photos.filter(photo => ids.includes(photo.id)) : state.photos;
    const files = selected.map(photo => photo.file).filter(Boolean);
    if (!files.length) { V.toast('Aucune photo à partager.'); return; }
    let canShareFiles = false;
    try { canShareFiles = Boolean(navigator.share) && (!navigator.canShare || navigator.canShare({ files })); }
    catch { canShareFiles = false; }
    if (canShareFiles) {
      try {
        await navigator.share({ files, title: 'Via — Chic & Gueux' });
        V.toast('Partage terminé · vérifiez Photos et l’album Chic & Gueux');
      } catch (error) { if (error.name !== 'AbortError') V.toast('Partage indisponible. Réessayez depuis Safari.'); }
      return;
    }
    files.forEach(file => {
      const url = URL.createObjectURL(file);
      const link = document.createElement('a'); link.href = url; link.download = file.name || 'via-photo.jpg'; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    });
    V.toast('Téléchargement lancé · dans iOS, utilisez plutôt Partager pour enregistrer dans Photos');
  }
  function openMemoryPhoto(id) {
    const photo = state.photos.find(entry => entry.id === id);
    if (!photo) return;
    V.openModal(photo.name, `<img class="memory-photo-large" src="${esc(photoUrl(photo))}" alt="${esc(photo.name)}"><p class="form-help">${esc(V.formatDateTime(photo.createdAt))} · copie stockée dans Via sur cet appareil.</p><button class="button primary full mt-12" type="button" data-action="share-memory-photo" data-id="${esc(photo.id)}">${icon('share')} Partager vers Photos / Chic & Gueux</button><p class="form-help">L’ajout à l’album partagé reste une action iOS : suivez les instructions affichées dans le carnet.</p>`);
  }

  Object.assign(V.actions, {
    'refresh-word': () => {
      wordOfDayIndex = (wordOfDayIndex + 1) % WORDS_OF_DAY.length;
      V.save(WORD_OF_DAY_KEY, { date: V.localISODate(), index: wordOfDayIndex });
      render();
      V.$('[data-action="refresh-word"]')?.focus({ preventScroll: true });
    },
    'guide-filter': button => { if (button.dataset.kind === 'city') state.guideCity = button.dataset.value; else state.guideType = button.dataset.value; render(); },
    'add-wish': openWishlistForm,
    'delete-wish': button => { if (!confirm('Retirer ce lieu de la wishlist ?')) return; state.wishlist = state.wishlist.filter(place => place.id !== button.dataset.id); V.save('via.wishlist.v2', state.wishlist); render(); V.maps?.onDataChange(); V.toast('Lieu retiré de la wishlist'); },
    'directions-wish': button => {
      const place = state.wishlist.find(entry => entry.id === button.dataset.id); if (!place) return;
      const destination = { ...place, address: place.address || `${place.name}, ${place.city}` };
      V.directionsTo(destination);
    },
    'add-note': openNoteForm,
    'toggle-note': button => { const note = state.notes.find(entry => entry.id === button.dataset.id); if (!note) return; note.highlight = !note.highlight; V.save('via.notes.v2', state.notes); render(); },
    'delete-note': button => { if (!confirm('Supprimer cette note ?')) return; state.notes = state.notes.filter(note => note.id !== button.dataset.id); V.save('via.notes.v2', state.notes); render(); V.toast('Note supprimée'); },
    'share-notes': () => shareText('Carnet Via — Italie', `CARNET VIA — ITALIE\n\n${state.notes.filter(noteUnlocked).map(note => `${note.highlight ? '★ ' : ''}${note.title}\n${V.formatDate(note.dayDate)}\n${note.text}`).join('\n\n---\n\n')}`),
    'share-memory-photo': button => sharePhotos([button.dataset.id]),
    'share-memory-photos': () => sharePhotos(),
    'open-memory-photo': button => openMemoryPhoto(button.dataset.id),
    'delete-memory-photo': async button => {
      if (!confirm('Supprimer cette photo de Via ? Les copies déjà placées dans Photos ou dans l’album iCloud ne seront pas supprimées.')) return;
      try {
        await V.deletePhotoRecord(button.dataset.id);
        state.photos = state.photos.filter(photo => photo.id !== button.dataset.id);
        if (!V.$('#modalBackdrop').hidden) V.closeModal();
        render(); V.toast('Copie Via supprimée · les copies Photos/iCloud sont conservées');
      } catch { V.toast('Suppression impossible dans ce navigateur.'); }
    }
  });

  V.forms.wishlistForm = form => {
    const data = new FormData(form);
    const latRaw = String(data.get('lat') || '').trim(); const lngRaw = String(data.get('lng') || '').trim();
    const lat = latRaw === '' ? null : Number(latRaw); const lng = lngRaw === '' ? null : Number(lngRaw);
    if ((lat !== null && !Number.isFinite(lat)) || (lng !== null && !Number.isFinite(lng)) || (lat !== null && Math.abs(lat) > 90) || (lng !== null && Math.abs(lng) > 180) || ((lat === null) !== (lng === null))) { V.toast('Coordonnées GPS invalides.'); return; }
    const record = { id: V.uid(), name: String(data.get('name')).trim(), type: data.get('type'), city: data.get('city'), address: String(data.get('address') || '').trim(), notes: String(data.get('notes') || '').trim(), lat, lng, createdAt: Date.now() };
    state.wishlist.push(record); V.save('via.wishlist.v2', state.wishlist);
    V.closeModal(); render(); V.maps?.onDataChange(); V.toast('Lieu ajouté à la wishlist');
    if (lat === null && record.address) geocodeWishlist(record.id);
  };
  V.forms.noteForm = form => {
    const data = new FormData(form);
    state.notes.push({ id: V.uid(), title: String(data.get('title')).trim(), dayDate: data.get('dayDate'), text: String(data.get('text')).trim(), highlight: data.get('highlight') === 'on', createdAt: Date.now() });
    V.save('via.notes.v2', state.notes); V.closeModal(); render(); V.toast('Souvenir ajouté au carnet');
  };

  document.addEventListener('change', event => {
    if (event.target.matches('#memoryCamera, #memoryFiles')) savePhotos(event.target);
  });
  V.guide = { render };
})();
