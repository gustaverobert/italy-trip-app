/* Via — traduction italien → français et OCR d’une photo prise avec l’appareil photo. */
(() => {
  'use strict';
  const V = window.Via;
  const { esc, icon } = V;
  let busy = false;
  let photoFile = null;
  let photoUrl = '';
  let ocrText = '';
  let tesseractPromise = null;

  function section() {
    return `<section class="content-section translator-section" aria-labelledby="translatorTitle"><div class="section-heading"><h2 id="translatorTitle">Traduire l’italien</h2><span class="section-meta">Italien → français</span></div>
      <form id="translateTextForm" class="card translator-card"><span class="place-icon">${icon('languages')}</span><div class="translator-heading"><h3>Texte saisi</h3><p>Collez un menu, un panneau ou une phrase.</p></div><div class="field"><label for="translationInput">Texte italien</label><textarea id="translationInput" name="text" maxlength="1000" placeholder="Es. : Il conto, per favore…" required></textarea></div><button class="button primary full" type="submit" data-translation-busy>${icon('languages')} Traduire en français</button><div id="translationTextResult" class="translation-result" aria-live="polite"></div></form>
      <form id="translatePhotoForm" class="card translator-card"><span class="place-icon coral">${icon('camera')}</span><div class="translator-heading"><h3>Photo en direct · façon Lens</h3><p>Photographiez un menu ou un panneau en italien.</p></div><input class="camera-input" id="translationPhoto" name="photo" type="file" accept="image/*" capture="environment" data-translation-busy><label class="button secondary full camera-label" for="translationPhoto">${icon('camera')} Ouvrir l’appareil photo</label><div id="photoPreview" class="photo-preview"${photoUrl ? '' : ' hidden'}>${photoUrl ? `<img src="${esc(photoUrl)}" alt="Photo à traduire">` : ''}</div><div id="ocrStatus" class="ocr-status" aria-live="polite"></div><div class="field mt-12"><label for="photoText">Texte italien reconnu · modifiable</label><textarea id="photoText" name="text" maxlength="1500" placeholder="Le texte apparaîtra ici après la photo…">${esc(ocrText)}</textarea></div><button class="button primary full" type="submit" data-translation-busy>${icon('languages')} Traduire le texte de la photo</button><div id="photoTranslationResult" class="translation-result" aria-live="polite"></div></form>
      <p class="form-help">L’appareil photo natif s’ouvre sur iPhone. La photo et l’OCR restent sur l’appareil ; <strong>le texte saisi ou reconnu est transmis à MyMemory</strong> pour être traduit. Tesseract et les données italiennes nécessitent Internet au premier usage. Traduction automatique à vérifier avant toute décision importante.</p></section>`;
  }
  function setBusy(value) {
    busy = value;
    V.$$('[data-translation-busy]').forEach(element => { element.disabled = value; });
  }
  function setStatus(message, progress = null) {
    const element = V.$('#ocrStatus');
    if (!element) return;
    element.innerHTML = message ? `<span>${esc(message)}</span>${Number.isFinite(progress) ? `<progress max="1" value="${Math.max(0, Math.min(1, progress))}"></progress>` : ''}` : '';
  }
  function setResult(target, content, isError = false) {
    const element = V.$(target === 'text' ? '#translationTextResult' : '#photoTranslationResult');
    if (!element) return;
    element.classList.toggle('error', isError);
    element.innerHTML = content ? `<small>${isError ? 'ERREUR' : 'FRANÇAIS · MYMEMORY'}</small><p>${esc(content)}</p>` : '';
  }
  function decodeEntities(value) {
    const area = document.createElement('textarea');
    area.innerHTML = String(value || '');
    return area.value;
  }
  function chunks(text, maximum = 450) {
    const result = [];
    let remaining = String(text).trim();
    while (remaining.length > maximum) {
      let cut = remaining.lastIndexOf(' ', maximum);
      if (cut < 200) cut = maximum;
      result.push(remaining.slice(0, cut).trim());
      remaining = remaining.slice(cut).trim();
    }
    if (remaining) result.push(remaining);
    return result;
  }
  async function requestTranslation(text) {
    const clean = String(text || '').trim();
    if (!clean) throw new Error('Saisissez ou reconnaissez d’abord un texte italien.');
    if (!navigator.onLine) throw new Error('Connexion requise pour la traduction.');
    const translated = [];
    for (const chunk of chunks(clean)) {
      const url = new URL('https://api.mymemory.translated.net/get');
      url.searchParams.set('q', chunk);
      url.searchParams.set('langpair', 'it|fr');
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Service de traduction indisponible (${response.status}).`);
      const data = await response.json();
      const value = data?.responseData?.translatedText;
      if (Number(data?.responseStatus) !== 200 || !value || /MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(value)) {
        throw new Error(data?.responseDetails || value || 'Traduction refusée ou quota MyMemory atteint.');
      }
      translated.push(decodeEntities(value));
    }
    return translated.join(' ');
  }
  async function translateWithUI(text, target) {
    const translated = await requestTranslation(text);
    setResult(target, translated);
  }
  async function withBusy(task, errorTarget) {
    if (busy) return;
    setBusy(true);
    try { await task(); }
    catch (error) { setResult(errorTarget, error.message || 'Opération impossible.', true); }
    finally { setBusy(false); setStatus(''); }
  }

  function loadTesseract() {
    if (window.Tesseract) return Promise.resolve();
    if (tesseractPromise) return tesseractPromise;
    tesseractPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
      script.async = true;
      script.onload = () => window.Tesseract ? resolve() : reject(new Error('OCR indisponible.'));
      script.onerror = () => { tesseractPromise = null; reject(new Error('Impossible de charger Tesseract. Vérifiez la connexion.')); };
      document.head.appendChild(script);
    });
    return tesseractPromise;
  }
  async function prepareImage(file) {
    if (!file?.type.startsWith('image/')) throw new Error('Choisissez une photo au format image.');
    if (file.size > 20 * 1024 * 1024) throw new Error('La photo dépasse la limite de 20 Mo.');
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = () => reject(new Error('Photo illisible.')); image.src = url; });
      const scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext('2d');
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      return await new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Impossible de préparer la photo.')), 'image/jpeg', .88));
    } finally { URL.revokeObjectURL(url); }
  }
  async function recognize(file) {
    setStatus('Préparation de la photo…');
    const prepared = await prepareImage(file);
    setStatus('Chargement de l’OCR italien…', 0);
    await loadTesseract();
    const result = await window.Tesseract.recognize(prepared, 'ita', {
      logger: message => {
        if (message.status === 'recognizing text') setStatus(`Reconnaissance du texte · ${Math.round((message.progress || 0) * 100)} %`, message.progress || 0);
        else if (message.status) setStatus('Préparation de la reconnaissance italienne…', message.progress || 0);
      }
    });
    const text = String(result?.data?.text || '').replace(/\r/g, '').split('\n').map(line => line.trim()).filter(Boolean).join('\n').slice(0, 1500);
    if (!text) throw new Error('Aucun texte lisible. Reprenez la photo bien à plat, nette et éclairée.');
    ocrText = text;
    const field = V.$('#photoText');
    if (field) field.value = text;
    return text;
  }
  async function processPhoto(file) {
    photoFile = file;
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    photoUrl = URL.createObjectURL(file);
    const preview = V.$('#photoPreview');
    if (preview) { preview.hidden = false; preview.innerHTML = `<img src="${esc(photoUrl)}" alt="Photo à traduire">`; }
    ocrText = '';
    setResult('photo', '');
    const text = await recognize(file);
    setStatus('Texte reconnu · traduction en français…');
    await translateWithUI(text, 'photo');
  }

  V.forms.translateTextForm = form => {
    const text = String(new FormData(form).get('text') || '').trim();
    setResult('text', '');
    withBusy(() => translateWithUI(text, 'text'), 'text');
  };
  V.forms.translatePhotoForm = form => {
    const text = String(new FormData(form).get('text') || '').trim();
    if (text) { ocrText = text; withBusy(() => translateWithUI(text, 'photo'), 'photo'); }
    else if (photoFile) withBusy(() => processPhoto(photoFile), 'photo');
    else setResult('photo', 'Prenez d’abord une photo ou saisissez le texte reconnu.', true);
  };
  document.addEventListener('change', event => {
    if (event.target.id !== 'translationPhoto') return;
    const file = event.target.files?.[0];
    if (file) withBusy(() => processPhoto(file), 'photo');
  });

  V.translate = { section, requestTranslation, processPhoto, recognize };
})();
