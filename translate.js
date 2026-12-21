/* Via — traduction italien → français et OCR photo local avec contrôle de qualité. */
(() => {
  'use strict';
  const V = window.Via;
  const { esc, icon } = V;
  const TESSERACT_VERSION = '5.1.1';
  const ITALIAN_LANG_PATH = 'https://tessdata.projectnaptha.com/4.0.0_best';
  const COMMON_ITALIAN = new Set(`il lo la i gli le un uno una di del della dei delle a ad al alla ai alle da dal dalla in nel nella nei nelle con su sul sulla per tra fra e ed o ma che chi cui non più molto poco si ci mi ti vi
    conto favore grazie prego buongiorno buonasera buonanotte arrivederci ciao menu ristorante trattoria pizzeria osteria bar caffe caffè acqua vino birra analcolico antipasti antipasto primi primo secondi secondo contorni contorno dolci dolce pasta pizze pizza risotto gnocchi carne pesce verdure verdura insalata formaggio pane coperto servizio toilette bagno uscita entrata ingressi ingresso aperto aperti aperta aperte chiuso chiusi chiusa chiuse
    oggi domani ieri stasera sera mattina qui qua dove come quando quanto quanti costa costano euro prezzo prezzi camera camere colazione pranzo cena tavolo tavoli prenotazione prenotato nome cognome signore signori signora permesso vietato attenzione pericolo lavoro lavori
    cucina tradizionale italiana bruschette bruschetta pomodoro funghi branzino forno tiramisu tiramisù ragù
    piazza san marco duomo torre museo musei chiesa chiese moneta soldi bancomat carta contanti wifi parcheggio automobile treno stazione binario`.split(/\s+/));
  let busy = false;
  let photoFile = null;
  let photoUrl = '';
  let preparedCanvas = null;
  let ocrText = '';
  let tesseractPromise = null;

  function section() {
    return `<section class="content-section translator-section" aria-labelledby="translatorTitle"><div class="section-heading"><h2 id="translatorTitle">Traduire l’italien</h2><span class="section-meta">Italien → français</span></div>
      <form id="translateTextForm" class="card translator-card"><span class="place-icon">${icon('languages')}</span><div class="translator-heading"><h3>Texte saisi</h3><p>Collez un menu, un panneau ou une phrase.</p></div><div class="field"><label for="translationInput">Texte italien</label><textarea id="translationInput" name="text" maxlength="1000" placeholder="Es. : Il conto, per favore…" required></textarea></div><button class="button primary full" type="submit" data-translation-busy>${icon('languages')} Traduire en français</button><div id="translationTextResult" class="translation-result" aria-live="polite"></div></form>
      <form id="translatePhotoForm" class="card translator-card"><span class="place-icon coral">${icon('camera')}</span><div class="translator-heading"><h3>Photo en direct · façon Lens</h3><p>Photographiez un menu ou un panneau en italien.</p></div><input class="camera-input" id="translationPhoto" name="photo" type="file" accept="image/*" capture="environment" data-translation-busy><label class="button secondary full camera-label" for="translationPhoto">${icon('camera')} Ouvrir l’appareil photo</label><div id="photoPreview" class="photo-preview"${photoUrl ? '' : ' hidden'}>${photoUrl ? `<img src="${esc(photoUrl)}" alt="Photo normalisée à traduire">` : ''}</div><div id="ocrStatus" class="ocr-status" aria-live="polite"></div><div class="field mt-12"><label for="photoText">Texte italien reconnu · vérifiez et corrigez</label><textarea id="photoText" name="text" maxlength="1500" placeholder="Le texte apparaîtra ici après la photo…">${esc(ocrText)}</textarea></div><button class="button primary full" type="submit" data-translation-busy>${icon('languages')} Traduire le texte vérifié</button><div id="photoTranslationResult" class="translation-result" aria-live="polite"></div></form>
      <p class="form-help">Pour une meilleure lecture : texte bien droit et net, photo à plat, sans reflet ni ombre, en restant à 20–40 cm. L’orientation est normalisée et deux passes OCR sont possibles. <strong>Si le résultat semble incertain, la traduction automatique est bloquée</strong> pour éviter du charabia : reprenez la photo ou corrigez le texte. La photo et l’OCR restent sur l’appareil ; le texte transmis à MyMemory nécessite Internet. Le modèle italien haute précision (environ 7 Mo) est téléchargé au premier usage.</p></section>`;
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
    element.innerHTML = content ? `<small>${isError ? 'À VÉRIFIER' : 'FRANÇAIS · MYMEMORY'}</small><p>${esc(content)}</p>` : '';
  }
  function decodeEntities(value) {
    const area = document.createElement('textarea');
    area.innerHTML = String(value || '');
    return area.value;
  }
  function chunks(text, maximumBytes = 450) {
    const encoder = new TextEncoder();
    const result = [];
    let current = '';
    String(text || '').trim().split(/\s+/).filter(Boolean).forEach(word => {
      const candidate = current ? `${current} ${word}` : word;
      if (current && encoder.encode(candidate).length > maximumBytes) { result.push(current); current = word; }
      else current = candidate;
    });
    if (current) result.push(current);
    return result.map(chunk => {
      if (encoder.encode(chunk).length <= maximumBytes) return chunk;
      let part = '';
      const pieces = [];
      Array.from(chunk).forEach(character => {
        if (encoder.encode(part + character).length > maximumBytes) { pieces.push(part); part = character; }
        else part += character;
      });
      if (part) pieces.push(part);
      return pieces;
    }).flat();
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
    finally { setBusy(false); }
  }

  function loadTesseract() {
    if (window.Tesseract) return Promise.resolve();
    if (tesseractPromise) return tesseractPromise;
    tesseractPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = `https://cdn.jsdelivr.net/npm/tesseract.js@${TESSERACT_VERSION}/dist/tesseract.min.js`;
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
    let source;
    let objectUrl = '';
    let bitmap = false;
    try {
      if (window.createImageBitmap) {
        try { source = await createImageBitmap(file, { imageOrientation: 'from-image' }); bitmap = true; }
        catch { source = null; }
      }
      if (!source) {
        objectUrl = URL.createObjectURL(file);
        const image = new Image();
        await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = () => reject(new Error('Photo illisible.')); image.src = objectUrl; });
        source = image;
      }
      const width = source.naturalWidth || source.width;
      const height = source.naturalHeight || source.height;
      if (!width || !height) throw new Error('Dimensions de la photo illisibles.');
      const longest = Math.max(width, height);
      let scale = Math.min(1, 2000 / longest);
      if (longest < 1000) scale = Math.min(2, 1400 / longest);
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      const context = canvas.getContext('2d', { alpha: false });
      context.fillStyle = '#ffffff'; context.fillRect(0, 0, canvas.width, canvas.height);
      context.imageSmoothingEnabled = true; context.imageSmoothingQuality = 'high';
      context.drawImage(source, 0, 0, canvas.width, canvas.height);
      return canvas;
    } finally {
      if (bitmap) source?.close?.();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    }
  }
  function grayscaleContrast(source) {
    const canvas = document.createElement('canvas');
    canvas.width = source.width; canvas.height = source.height;
    const context = canvas.getContext('2d', { alpha: false });
    context.drawImage(source, 0, 0);
    const image = context.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = image.data;
    const histogram = new Uint32Array(256);
    const luminance = new Uint8ClampedArray(canvas.width * canvas.height);
    for (let index = 0, pixel = 0; index < pixels.length; index += 4, pixel += 1) {
      const value = Math.round(pixels[index] * .2126 + pixels[index + 1] * .7152 + pixels[index + 2] * .0722);
      luminance[pixel] = value; histogram[value] += 1;
    }
    const total = luminance.length;
    let low = 0, high = 255, count = 0;
    for (let value = 0; value < 256; value += 1) { count += histogram[value]; if (count >= total * .01) { low = value; break; } }
    count = 0;
    for (let value = 255; value >= 0; value -= 1) { count += histogram[value]; if (count >= total * .01) { high = value; break; } }
    if (high - low < 40) { low = 0; high = 255; }
    for (let index = 0, pixel = 0; index < pixels.length; index += 4, pixel += 1) {
      const stretched = (luminance[pixel] - low) * 255 / (high - low);
      const value = Math.max(0, Math.min(255, (stretched - 128) * 1.08 + 128));
      pixels[index] = value; pixels[index + 1] = value; pixels[index + 2] = value; pixels[index + 3] = 255;
    }
    context.putImageData(image, 0, 0);
    return canvas;
  }
  function cleanOcrText(value) {
    return String(value || '').normalize('NFC').replace(/\r/g, '').split('\n').map(line => line.replace(/[\t ]+/g, ' ').trim()).filter(line => /[\p{L}\p{N}]{2}/u.test(line)).join('\n').slice(0, 1500).trim();
  }
  function analyzeText(value, confidence) {
    const text = cleanOcrText(value);
    const words = text.toLocaleLowerCase('it').match(/[\p{L}']+/gu) || [];
    const candidates = words.map(word => word.replace(/^(?:l|d|un|all|dell|nell|sull)'/, '')).filter(word => word.length > 2);
    const known = candidates.filter(word => COMMON_ITALIAN.has(word)).length;
    const dictionaryRatio = candidates.length ? known / candidates.length : 0;
    const nonSpace = Math.max(1, text.replace(/\s/g, '').length);
    const weird = (text.match(/[^\p{L}\p{N}\s.,;:'’!?()\/()+&%€-]/gu) || []).join('').length;
    const weirdRatio = weird / nonSpace;
    const noVowel = candidates.filter(word => word.length >= 5 && !/[aeiouàèéìòù]/.test(word)).length;
    const repeated = /(.)\1{4,}/u.test(text);
    const numericConfidence = Math.max(0, Math.min(100, Number(confidence) || 0));
    const acceptable = Boolean(text) && numericConfidence >= 50 && weirdRatio < .08 && !repeated && !noVowel && (dictionaryRatio >= .16 || (numericConfidence >= 72 && dictionaryRatio >= .08) || (candidates.length <= 4 && numericConfidence >= 82 && dictionaryRatio > 0));
    const score = numericConfidence * .65 + dictionaryRatio * 25 + (1 - weirdRatio) * 10 - noVowel * 4 - (repeated ? 20 : 0);
    return { text, confidence: numericConfidence, dictionaryRatio, weirdRatio, acceptable, score };
  }
  function betterAnalysis(first, second) {
    if (first.acceptable !== second.acceptable) return first.acceptable ? first : second;
    return second.score > first.score ? second : first;
  }
  async function recognizePrepared(canvas) {
    setStatus('Chargement de l’OCR italien haute précision…', 0);
    await loadTesseract();
    let worker;
    try {
      worker = await window.Tesseract.createWorker('ita', 1, {
        langPath: ITALIAN_LANG_PATH, gzip: true,
        logger: message => {
          if (message.status === 'recognizing text') setStatus(`Reconnaissance du texte · ${Math.round((message.progress || 0) * 100)} %`, message.progress || 0);
          else if (message.status) setStatus('Préparation du modèle italien…', message.progress || 0);
        }
      });
      await worker.setParameters({ tessedit_pageseg_mode: '3', preserve_interword_spaces: '1', user_defined_dpi: '300' });
      setStatus('Première lecture · contraste normalisé…', 0);
      const gray = grayscaleContrast(canvas);
      const firstResult = await worker.recognize(gray);
      const first = analyzeText(firstResult?.data?.text, firstResult?.data?.confidence);
      let best = first;
      if (!first.acceptable || first.confidence < 72 || first.dictionaryRatio < .25) {
        setStatus('Deuxième lecture · image couleur et texte dispersé…', 0);
        await worker.setParameters({ tessedit_pageseg_mode: '11', preserve_interword_spaces: '1', user_defined_dpi: '300' });
        const secondResult = await worker.recognize(canvas);
        const second = analyzeText(secondResult?.data?.text, secondResult?.data?.confidence);
        best = betterAnalysis(first, second);
      }
      return best;
    } finally { if (worker) await worker.terminate(); }
  }
  function canvasBlob(canvas) {
    return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Impossible de préparer la photo.')), 'image/jpeg', .9));
  }
  async function recognize(file) {
    const analysis = await recognizePrepared(await prepareImage(file));
    if (!analysis.text) throw new Error('Aucun texte lisible. Reprenez la photo bien à plat, nette et éclairée.');
    return analysis.text;
  }
  async function processPhoto(file) {
    photoFile = file;
    ocrText = '';
    setResult('photo', '');
    setStatus('Préparation et orientation de la photo…');
    const canvas = await prepareImage(file);
    preparedCanvas = canvas;
    const blob = await canvasBlob(canvas);
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    photoUrl = URL.createObjectURL(blob);
    const preview = V.$('#photoPreview');
    if (preview) { preview.hidden = false; preview.innerHTML = `<img src="${esc(photoUrl)}" alt="Photo normalisée à traduire">`; }
    const analysis = await recognizePrepared(canvas);
    ocrText = analysis.text;
    const field = V.$('#photoText');
    if (field) field.value = analysis.text;
    if (!analysis.text) {
      setStatus('Aucun texte détecté.');
      setResult('photo', 'Aucun texte lisible. Reprenez la photo bien à plat, nette, éclairée et sans reflet.', true);
      return analysis;
    }
    const confidence = Math.round(analysis.confidence);
    if (!analysis.acceptable) {
      setStatus(`Lecture incertaine · confiance ${confidence} %. Traduction automatique suspendue.`);
      setResult('photo', 'Ce texte semble contenir des erreurs OCR. Reprenez la photo plus nette et bien droite, ou corrigez le texte reconnu puis appuyez sur « Traduire le texte vérifié ».', true);
      return analysis;
    }
    setStatus(`Texte reconnu · confiance ${confidence} %. Vérifiez-le avant toute utilisation.`);
    await translateWithUI(analysis.text, 'photo');
    return analysis;
  }

  V.forms.translateTextForm = form => {
    const text = String(new FormData(form).get('text') || '').trim();
    setResult('text', '');
    withBusy(() => translateWithUI(text, 'text'), 'text');
  };
  V.forms.translatePhotoForm = form => {
    const text = String(new FormData(form).get('text') || '').trim();
    if (text) { ocrText = text; setStatus(''); withBusy(() => translateWithUI(text, 'photo'), 'photo'); }
    else if (photoFile) withBusy(() => processPhoto(photoFile), 'photo');
    else setResult('photo', 'Prenez d’abord une photo ou saisissez le texte reconnu.', true);
  };
  document.addEventListener('change', event => {
    if (event.target.id !== 'translationPhoto') return;
    const file = event.target.files?.[0];
    if (file) withBusy(() => processPhoto(file), 'photo');
  });

  V.translate = { section, requestTranslation, processPhoto, recognize, prepareImage, analyzeText, chunks,
    getPreparedCanvas: () => preparedCanvas };
})();
