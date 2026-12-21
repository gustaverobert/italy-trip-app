/* Via — guide pratique, wishlist, checklist partagée et carnet de notes. */
(() => {
  'use strict';
  const V = window.Via;
  const { state, DATA, icon, esc } = V;

  function cityList() {
    const cities = [];
    DATA.days.filter(day => !V.enigmes || V.enigmes.isUnlocked(day.date)).forEach(day => V.getDayCities(day).forEach(city => { if (!cities.includes(city)) cities.push(city); }));
    return cities;
  }
  function noteUnlocked(note) { return !V.enigmes || V.enigmes.isUnlocked(note.dayDate); }
  function infoSection() {
    return `<div class="guide-hero"><p class="eyebrow">LE MOT DU JOUR</p><h2>Buongiorno.</h2><p>Bonjour — de quoi commencer la journée du bon pied.</p></div>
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
  function checklistSection() {
    const done = state.checks.filter(check => check.done).length;
    return `<section class="content-section"><div class="section-heading"><h2>Checklist à partager</h2><button class="text-button" type="button" data-action="share-checklist">Partager ↗</button></div><div class="card check-list">${state.checks.map(check => `<div class="check-row"><input id="check-${esc(check.id)}" type="checkbox" data-check-id="${esc(check.id)}"${check.done ? ' checked' : ''}><label for="check-${esc(check.id)}">${esc(check.text)}</label><button class="delete-button" type="button" data-action="delete-check" data-id="${esc(check.id)}" aria-label="Supprimer ${esc(check.text)}">${icon('trash')}</button></div>`).join('')}</div><div class="button-row mt-12"><button class="button secondary small" type="button" data-action="add-check">${icon('plus')} Ajouter</button><button class="button ghost small" type="button" data-action="import-checklist">Importer une liste</button></div><p class="form-help"><span id="checkProgress">${done} / ${state.checks.length} terminé${done === 1 ? '' : 's'}</span>. Le partage envoie une copie par iOS ; l’autre personne peut l’importer. Pas de synchronisation en temps réel.</p></section>`;
  }
  function notesSection() {
    const visibleNotes = state.notes.filter(noteUnlocked);
    const lockedNotes = state.notes.length - visibleNotes.length;
    const notes = [...visibleNotes].sort((a, b) => Number(b.highlight) - Number(a.highlight) || b.createdAt - a.createdAt);
    return `<section class="content-section"><div class="section-heading"><h2>Carnet & moments forts</h2><span><button class="text-button" type="button" data-action="share-notes">Partager</button> · <button class="text-button" type="button" data-action="add-note">＋ Note</button></span></div>
      ${notes.length ? notes.map(note => {
        const day = DATA.days.find(entry => entry.date === note.dayDate);
        return `<article class="note-card${note.highlight ? ' highlight' : ''}"><div class="note-top"><h3>${esc(note.title)}</h3><div class="note-actions"><button class="delete-button${note.highlight ? ' active' : ''}" type="button" data-action="toggle-note" data-id="${esc(note.id)}" aria-label="${note.highlight ? 'Retirer des moments forts' : 'Ajouter aux moments forts'}">${icon('star')}</button><button class="delete-button" type="button" data-action="delete-note" data-id="${esc(note.id)}" aria-label="Supprimer ${esc(note.title)}">${icon('trash')}</button></div></div><p>${esc(note.text)}</p><div class="note-meta">${esc(day?.label || V.formatDate(note.dayDate))}${note.highlight ? ' · MOMENT FORT' : ''}</div></article>`;
      }).join('') : '<div class="card empty"><strong>Votre carnet est prêt</strong>Notez une adresse, une rencontre ou votre moment préféré du voyage.</div>'}
      ${lockedNotes ? `<div class="card empty locked-content">${icon('lock')}<strong>${lockedNotes} note${lockedNotes > 1 ? 's' : ''} masquée${lockedNotes > 1 ? 's' : ''}</strong>Résolvez les énigmes correspondantes pour les retrouver.</div>` : ''}
      <button class="button secondary full" type="button" data-action="add-note">${icon('plus')} Ajouter un souvenir</button></section>`;
  }
  function sourcesSection() {
    return `<section class="content-section"><div class="section-heading"><h2>Sources & confidentialité</h2></div><div class="card sources-list">
      <details><summary>Données ZTL et carte</summary><p>Tracés GeoJSON des données ouvertes des villes de Florence, Bologne, Pise, Lucques et Gênes. Asti renvoie vers sa carte municipale. Les fonds et itinéraires utilisent Google Maps. <a href="./data/SOURCES.md" target="_blank" rel="noopener">Voir les sources et licences ↗</a></p></details>
      <details><summary>Photos</summary><p>Photos de villes documentées dans <a href="./data/SOURCES.md" target="_blank" rel="noopener">data/SOURCES.md</a>, avec auteurs et licences. Certaines images ont été recadrées et redimensionnées.</p></details>
      <details><summary>Données personnelles</summary><p>Stationnement, wishlist, checklist, notes, profils des participants et scores des énigmes sont stockés dans localStorage. Documents et pièces jointes sont dans IndexedDB. Aucune synchronisation ni aucun chiffrement : protégez votre appareil et exportez vos informations importantes.</p></details>
      <details><summary>Traduction & appareil photo</summary><p>La photo reste sur l’appareil et Tesseract effectue l’OCR localement après téléchargement de ses données. Le texte saisi ou reconnu est envoyé à MyMemory pour la traduction italien → français. Ces deux services nécessitent Internet.</p></details>
      <details><summary>À vérifier avant le départ</summary><p>Les horaires non billettés sont flexibles et les confirmations d’hébergement restent à ajouter. Les informations datées et les éventuelles incohérences de billets apparaissent après résolution de l’énigme correspondante.</p></details>
    </div></section>`;
  }
  function render() {
    V.$('#guideContent').innerHTML = infoSection() + glossarySection() + wishlistSection() + checklistSection() + notesSection() + sourcesSection();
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
  function parseChecklist(text) {
    const trimmed = text.trim();
    if (trimmed.startsWith('{')) {
      const parsed = JSON.parse(trimmed);
      const items = Array.isArray(parsed) ? parsed : parsed.checks;
      if (!Array.isArray(items)) throw new Error('Format absent');
      return items.map(item => typeof item === 'string' ? { text: item, done: false } : { text: String(item.text || '').trim(), done: Boolean(item.done) }).filter(item => item.text);
    }
    return trimmed.split(/\r?\n/).filter(line => line.trim() && !/^CHECKLIST VIA/i.test(line.trim())).map(line => {
      const match = line.match(/^\s*(?:[-*•]\s*)?\[([ xX])\]\s*(.+)$/);
      if (match) return { done: match[1].toLowerCase() === 'x', text: match[2].trim() };
      const checked = /^\s*[☑✓]/.test(line);
      const cleaned = line.replace(/^\s*(?:[-*•]\s*)?[☑✓☐○]?\s*/, '').trim();
      return { text: cleaned, done: checked };
    }).filter(item => item.text);
  }

  Object.assign(V.actions, {
    'guide-filter': button => { if (button.dataset.kind === 'city') state.guideCity = button.dataset.value; else state.guideType = button.dataset.value; render(); },
    'add-wish': openWishlistForm,
    'delete-wish': button => { if (!confirm('Retirer ce lieu de la wishlist ?')) return; state.wishlist = state.wishlist.filter(place => place.id !== button.dataset.id); V.save('via.wishlist.v2', state.wishlist); render(); V.maps?.onDataChange(); V.toast('Lieu retiré de la wishlist'); },
    'directions-wish': button => {
      const place = state.wishlist.find(entry => entry.id === button.dataset.id); if (!place) return;
      const destination = { ...place, address: place.address || `${place.name}, ${place.city}` };
      V.directionsTo(destination);
    },
    'add-check': () => V.openModal('Ajouter à la checklist', '<form id="checkForm"><div class="field"><label for="checkText">Élément à ne pas oublier</label><input id="checkText" name="text" maxlength="160" placeholder="Ex. Réserver le parking relais" required></div><button class="button primary full" type="submit">Ajouter à la liste</button></form>'),
    'delete-check': button => { state.checks = state.checks.filter(check => check.id !== button.dataset.id); V.save('via.checks.v2', state.checks); render(); },
    'share-checklist': () => shareText('Checklist Via — Italie', `CHECKLIST VIA — ITALIE\n\n${state.checks.map(check => `[${check.done ? 'x' : ' '}] ${check.text}`).join('\n')}`),
    'import-checklist': () => V.openModal('Importer une checklist', '<form id="importChecksForm"><div class="field"><label for="checksImport">Liste reçue</label><textarea id="checksImport" name="text" placeholder="[ ] Passeports\n[x] Billets hors ligne\n[ ] Carte grise" required></textarea><small>Collez une liste partagée au format [ ] / [x], ou un export JSON Via.</small></div><div class="field"><label for="checksMode">Mode</label><select id="checksMode" name="mode"><option value="merge">Fusionner avec ma liste</option><option value="replace">Remplacer ma liste</option></select></div><button class="button primary full" type="submit">Importer</button></form>'),
    'add-note': openNoteForm,
    'toggle-note': button => { const note = state.notes.find(entry => entry.id === button.dataset.id); if (!note) return; note.highlight = !note.highlight; V.save('via.notes.v2', state.notes); render(); },
    'delete-note': button => { if (!confirm('Supprimer cette note ?')) return; state.notes = state.notes.filter(note => note.id !== button.dataset.id); V.save('via.notes.v2', state.notes); render(); V.toast('Note supprimée'); },
    'share-notes': () => shareText('Carnet Via — Italie', `CARNET VIA — ITALIE\n\n${state.notes.filter(noteUnlocked).map(note => `${note.highlight ? '★ ' : ''}${note.title}\n${V.formatDate(note.dayDate)}\n${note.text}`).join('\n\n---\n\n')}`)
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
  V.forms.checkForm = form => {
    const text = String(new FormData(form).get('text')).trim(); if (!text) return;
    state.checks.push({ id: V.uid(), text, done: false }); V.save('via.checks.v2', state.checks); V.closeModal(); render(); V.toast('Élément ajouté');
  };
  V.forms.importChecksForm = form => {
    const data = new FormData(form);
    try {
      const imported = parseChecklist(String(data.get('text'))).map(check => ({ id: V.uid(), ...check }));
      if (!imported.length) throw new Error('Liste vide');
      if (data.get('mode') === 'replace') state.checks = imported;
      else {
        const existing = new Set(state.checks.map(check => check.text.toLocaleLowerCase('fr')));
        state.checks.push(...imported.filter(check => !existing.has(check.text.toLocaleLowerCase('fr'))));
      }
      V.save('via.checks.v2', state.checks); V.closeModal(); render(); V.toast('Checklist importée');
    } catch { V.toast('Format de liste illisible.'); }
  };
  V.forms.noteForm = form => {
    const data = new FormData(form);
    state.notes.push({ id: V.uid(), title: String(data.get('title')).trim(), dayDate: data.get('dayDate'), text: String(data.get('text')).trim(), highlight: data.get('highlight') === 'on', createdAt: Date.now() });
    V.save('via.notes.v2', state.notes); V.closeModal(); render(); V.toast('Souvenir ajouté au carnet');
  };

  V.guide = { render, toggleCheck: (id, done) => {
    const check = state.checks.find(entry => entry.id === id); if (!check) return;
    check.done = done; V.save('via.checks.v2', state.checks);
    const count = state.checks.filter(entry => entry.done).length;
    const progress = V.$('#checkProgress');
    if (progress) progress.textContent = `${count} / ${state.checks.length} terminé${count === 1 ? '' : 's'}`;
  } };
})();
