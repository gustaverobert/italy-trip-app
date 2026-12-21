/* Via — énigmes quotidiennes, profils locaux, scores et verrouillage anti-spoiler. */
(() => {
  'use strict';
  const V = window.Via;
  const { esc, icon } = V;
  const STORAGE_KEY = 'via.enigmes.v1';
  const saved = V.readStore(STORAGE_KEY, {});
  const store = {
    version: 1,
    participants: Array.isArray(saved.participants) ? saved.participants : [],
    activeId: String(saved.activeId || '')
  };
  store.participants.forEach(participant => {
    participant.games = participant.games && typeof participant.games === 'object' ? participant.games : {};
  });
  if (!store.participants.some(participant => participant.id === store.activeId)) store.activeId = store.participants[0]?.id || '';

  const TYPES = {
    code: { label: 'Le code secret', icon: 'key' },
    photo: { label: 'La photo mystère', icon: 'camera' },
    rebus: { label: 'Le rébus', icon: 'languages' },
    quiz: { label: 'Le quiz à 3 indices', icon: 'star' },
    puzzle: { label: 'Le puzzle mystère', icon: 'grid' }
  };
  let feedback = null;
  let selectedPiece = null;
  let lastDate = V.localISODate();
  let dayTimer = null;

  function persist() { V.save(STORAGE_KEY, store); }
  function activeParticipant() { return store.participants.find(participant => participant.id === store.activeId) || null; }
  function gameFor(date) { return (window.VIA_PUZZLES || []).find(game => game.date === date) || null; }
  function recordFor(date, create = false) {
    const participant = activeParticipant();
    if (!participant) return null;
    if (!participant.games[date] && create) {
      participant.games[date] = { solved: false, score: 0, attempts: 0, hintCount: 0, order: [], moves: 0, puzzleComplete: false };
    }
    return participant.games[date] || null;
  }
  function isUnlocked(date) { return Boolean(recordFor(date)?.solved); }
  function totalScore(participant) {
    return Object.values(participant?.games || {}).reduce((total, record) => total + (record.solved ? Number(record.score) || 0 : 0), 0);
  }
  function solvedCount(participant) { return Object.values(participant?.games || {}).filter(record => record.solved).length; }
  function potentialPoints(game, record) {
    const attemptCost = game.type === 'quiz' ? 5 : 10;
    const hintCost = (game.hints || []).slice(0, Number(record.hintCount) || 0).reduce((total, hint) => total + Number(hint.cost || 0), 0);
    return Math.max(20, Number(game.basePoints || 100) - (Number(record.attempts) || 0) * attemptCost - hintCost);
  }
  function normalize(value) {
    return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function hashAnswer(value) {
    const text = normalize(value);
    let hash = 2166136261;
    for (let index = 0; index < text.length; index += 1) hash = Math.imul(hash ^ text.charCodeAt(index), 16777619);
    return (hash >>> 0).toString(16).padStart(8, '0');
  }
  function answerIsCorrect(game, value) { return Boolean(value.trim()) && game.answerHashes.includes(hashAnswer(value)); }

  function dayChipsMarkup() {
    return `<div class="chip-row day-chips puzzle-day-chips" aria-label="Choisir une journée">${V.DATA.days.map((day, index) => {
      const solved = isUnlocked(day.date);
      return `<button class="chip${index === V.state.dayIndex ? ' active' : ''}${solved ? ' puzzle-solved' : ''}" type="button" data-action="select-day" data-index="${index}" aria-label="${esc(V.formatDate(day.date))} · ${solved ? 'étape déverrouillée' : 'énigme à résoudre'}">${esc(day.short)}</button>`;
    }).join('')}</div>`;
  }
  function participantBar(participant) {
    const initial = Array.from(participant.name.trim())[0]?.toLocaleUpperCase('fr') || '?';
    return `<div class="player-bar"><span class="player-avatar">${esc(initial)}</span><div class="player-copy"><strong>${esc(participant.name)}</strong><small>${totalScore(participant)} points · ${solvedCount(participant)} / ${V.DATA.days.length} énigmes résolues</small></div><button class="text-button" type="button" data-action="manage-participants">Changer</button></div>`;
  }
  function participantForm() {
    return `<section class="card puzzle-card participant-welcome"><span class="place-icon">${icon('users')}</span><h2>Qui relève le défi ?</h2><p>Créez un profil pour jouer individuellement. Sur un téléphone partagé, chaque participant pourra changer de profil sans déverrouiller les réponses des autres.</p><form id="participantForm"><div class="field"><label for="participantName">Votre prénom ou pseudo</label><input id="participantName" name="name" maxlength="30" autocomplete="nickname" required placeholder="Ex. Gustave"></div><button class="button primary full" type="submit">Créer mon profil et jouer</button></form><p class="form-help">Profils, progrès et scores restent uniquement dans ce navigateur. Aucun compte et aucune synchronisation en temps réel.</p></section>`;
  }
  function answerForm(game, record) {
    if (game.type === 'puzzle' && !record.puzzleComplete) return '';
    return `<form id="puzzleAnswerForm" class="puzzle-answer-form"><div class="field"><label for="puzzleAnswer">${game.type === 'puzzle' ? 'Quel lieu avez-vous reconstitué ?' : 'Votre réponse'}</label><div class="puzzle-answer-row"><input id="puzzleAnswer" name="answer" maxlength="100" autocomplete="off" autocapitalize="words" spellcheck="false" required placeholder="Saisissez le nom du lieu"><button class="button primary" type="submit">Valider</button></div><small>Majuscules, accents et espaces sont ignorés.</small></div></form>`;
  }
  function quizMarkup(game, record) {
    const hintCount = Math.min(Number(record.hintCount) || 0, game.hints.length);
    const revealed = game.hints.slice(0, hintCount).map((hint, index) => `<div class="quiz-hint"><span>${index + 1}</span><p>${esc(hint.text)}</p></div>`).join('');
    const next = game.hints[hintCount];
    return `<div class="quiz-hints">${revealed}${next ? `<button class="button secondary full quiz-hint-button" type="button" data-action="puzzle-hint" data-index="${hintCount}">${icon('star')} Révéler l’indice ${hintCount + 1} · −${next.cost} pts</button>` : '<p class="form-help">Les trois indices sont révélés. À vous de trouver !</p>'}</div>`;
  }
  function validOrder(order, size) {
    return Array.isArray(order) && order.length === size && order.every((piece, index) => Number.isInteger(piece) && piece >= 0 && piece < size) && new Set(order).size === size;
  }
  function shuffledOrder(seed, size) {
    let value = seed >>> 0 || 1;
    const random = () => { value = (Math.imul(value, 1664525) + 1013904223) >>> 0; return value / 4294967296; };
    const order = Array.from({ length: size }, (_, index) => index);
    for (let attempt = 0; attempt < 60; attempt += 1) {
      for (let index = order.length - 1; index > 0; index -= 1) {
        const other = Math.floor(random() * (index + 1));
        [order[index], order[other]] = [order[other], order[index]];
      }
      const correct = order.filter((piece, index) => piece === index).length;
      if (correct <= 2 && correct < size) return order;
    }
    return order.map((_, index) => (index + 1) % size);
  }
  function ensurePuzzleOrder(game, record) {
    if (game.type !== 'puzzle') return;
    const size = Number(game.gridSize || 3) ** 2;
    if (record.puzzleComplete) { record.order = Array.from({ length: size }, (_, index) => index); return; }
    if (!validOrder(record.order, size)) {
      const participant = activeParticipant();
      const seed = parseInt(hashAnswer(`${participant.id} ${game.date} puzzle`), 16);
      record.order = shuffledOrder(seed, size);
    }
    if (record.order.every((piece, index) => piece === index)) record.puzzleComplete = true;
  }
  function puzzleMarkup(game, record) {
    const gridSize = Number(game.gridSize || 3);
    const size = gridSize ** 2;
    ensurePuzzleOrder(game, record);
    if (record.puzzleComplete) return `<div class="puzzle-complete"><img src="${esc(game.image)}" alt="Photographie reconstituée à identifier"><p>${icon('check')} Image reconstituée en ${Number(record.moves) || 0} échanges. Identifiez maintenant le lieu.</p></div>`;
    const pieces = record.order.map((piece, screenIndex) => {
      const row = Math.floor(piece / gridSize);
      const column = piece % gridSize;
      const selected = selectedPiece?.date === game.date && selectedPiece.index === screenIndex;
      const x = gridSize === 1 ? 0 : column * (100 / (gridSize - 1));
      const y = gridSize === 1 ? 0 : row * (100 / (gridSize - 1));
      return `<button class="puzzle-piece${selected ? ' selected' : ''}" type="button" data-action="puzzle-piece" data-index="${screenIndex}" aria-label="Pièce ${screenIndex + 1}${selected ? ', sélectionnée' : ''}" aria-pressed="${selected}" style="background-image:url('${esc(game.image)}');background-position:${x}% ${y}%;background-size:${gridSize * 100}% ${gridSize * 100}%"></button>`;
    }).join('');
    return `<div class="puzzle-board" id="puzzleBoard" style="grid-template-columns:repeat(${gridSize},1fr)" aria-label="Puzzle de ${gridSize} par ${gridSize} pièces">${pieces}</div><div class="puzzle-board-meta"><span>${Number(record.moves) || 0} échange${Number(record.moves) > 1 ? 's' : ''}</span><span>Touchez deux pièces pour les échanger</span></div><button class="text-button" type="button" data-action="reset-puzzle">Recommencer le mélange</button>`;
  }
  function creditMarkup(game) {
    const credit = game.credit;
    if (!credit) return '';
    return `<p class="puzzle-photo-credit">${esc(credit.prefix || 'Photo')} : ${esc(credit.author)}${credit.site ? ` / <a href="${esc(credit.siteUrl)}" target="_blank" rel="noopener">${esc(credit.site)}</a>` : ''} / <a href="${esc(credit.licenseUrl)}" target="_blank" rel="noopener">${esc(credit.license)}</a> · <a href="${esc(credit.sourceUrl)}" target="_blank" rel="noopener">Source Wikimedia</a> · ${esc(credit.adaptation)}</p>`;
  }
  function gameBodyMarkup(game, record) {
    if (game.type === 'code') return `<div class="secret-cipher">${esc(game.cipher)}</div><p class="cipher-note">${esc(game.cipherNote)}</p>`;
    if (game.type === 'photo') return `<div class="mystery-photo" style="--zoom:${Number(game.zoom) || 2.4};--focus-x:${Number(game.focusX) || 50}%;--focus-y:${Number(game.focusY) || 50}%"><img src="${esc(game.image)}" alt="Photographie zoomée et partiellement masquée"><span class="mystery-mask mask-a">?</span><span class="mystery-mask mask-b">?</span><span class="mystery-mask mask-c">?</span></div>${creditMarkup(game)}<p class="cipher-note">Observez les formes, les couleurs et les détails architecturaux.</p>`;
    if (game.type === 'rebus') return `<div class="rebus-row" aria-label="Illustrations du rébus">${game.symbols.map((symbol, index) => `${index ? '<b>+</b>' : ''}<span>${esc(symbol)}</span>`).join('')}</div><p class="cipher-note">${esc(game.cipherNote)}</p>`;
    if (game.type === 'quiz') return quizMarkup(game, record);
    return puzzleMarkup(game, record) + creditMarkup(game);
  }
  function gameCardMarkup(day) {
    const game = gameFor(day.date);
    const participant = activeParticipant();
    const record = recordFor(day.date, true);
    if (!game || !participant || !record) return '<div class="card empty">Énigme indisponible pour cette date.</div>';
    const meta = TYPES[game.type] || TYPES.code;
    const points = potentialPoints(game, record);
    const message = feedback?.date === day.date ? feedback : null;
    return `<section class="card puzzle-card" id="puzzleCard" data-game-type="${esc(game.type)}"><div class="puzzle-card-head"><span class="place-icon sand">${icon(meta.icon)}</span><div><p class="eyebrow">ÉNIGME DU JOUR</p><h2>${esc(meta.label)}</h2></div><span class="tag sand">Intermédiaire</span></div><p class="puzzle-instruction">${esc(game.instruction)}</p><div class="puzzle-points"><div><strong>${points}</strong><span>points possibles</span></div><small>Base ${Number(game.basePoints || 100)} pts · ${game.type === 'quiz' ? '−5 pts par erreur' : '−10 pts par erreur'}${game.type === 'quiz' ? ' · indices déductibles' : ''}<br>${Number(record.attempts) || 0} erreur${Number(record.attempts) > 1 ? 's' : ''}${game.type === 'puzzle' && record.puzzleComplete ? ' · image reconstituée' : ''}</small></div>${gameBodyMarkup(game, record)}${answerForm(game, record)}<div id="puzzleFeedback" class="puzzle-feedback${message?.error ? ' error' : ''}" role="status" aria-live="polite">${message ? esc(message.text) : ''}</div></section>`;
  }
  function lockedMarkup(day) {
    const participant = activeParticipant();
    return `<div class="puzzle-hero"><div class="puzzle-hero-top"><span class="hero-date">JOUR ${V.state.dayIndex + 1} / ${V.DATA.days.length} · ${esc(day.short).toUpperCase()}</span><span class="puzzle-lock-pill">${icon('lock')} Verrouillé</span></div><span class="puzzle-hero-icon">${icon('lock')}</span><p class="eyebrow">ÉNIGME DU JOUR</p><h2>À vous de découvrir l’étape.</h2><p>Une bonne réponse révèle le programme, les billets datés et les repères de cette journée.</p></div><div class="today-sheet puzzle-sheet">${dayChipsMarkup()}${participant ? participantBar(participant) : ''}${participant ? gameCardMarkup(day) : participantForm()}<div class="notice info"><strong>Mode anti-spoiler :</strong> tant que cette énigme n’est pas résolue pour le profil actif, les contenus datés restent masqués. Le guide pratique, les urgences et vos documents restent accessibles.</div></div>`;
  }
  function renderLocked(day) {
    if (selectedPiece?.date !== day.date) selectedPiece = null;
    const participant = activeParticipant();
    if (participant) {
      const record = recordFor(day.date, true);
      const game = gameFor(day.date);
      if (game && record) { ensurePuzzleOrder(game, record); persist(); }
    }
    V.$('#todayContent').innerHTML = lockedMarkup(day);
    updateNav();
    decorateDayChips();
  }
  function solvedBanner(day) {
    const participant = activeParticipant();
    const record = recordFor(day.date);
    if (!participant || !record?.solved) return '';
    return `<div class="puzzle-success-banner"><span class="place-icon">${icon('check')}</span><div><strong>Énigme résolue · +${Number(record.score) || 0} pts</strong><small>${esc(participant.name)} · ${totalScore(participant)} points au total</small></div><button class="text-button" type="button" data-action="manage-participants">Profil</button></div>`;
  }
  function refreshCard(day) {
    const card = V.$('#puzzleCard');
    if (card) card.outerHTML = gameCardMarkup(day);
    const input = V.$('#puzzleAnswer');
    if (input) input.focus({ preventScroll: true });
  }
  function refreshAll() {
    V.renderAll();
    V.maps?.onDayChange();
    updateNav();
  }
  function createParticipant(form) {
    const name = String(new FormData(form).get('name') || '').trim().replace(/\s+/g, ' ');
    if (name.length < 2) { V.toast('Saisissez au moins deux caractères.'); return; }
    if (store.participants.some(participant => normalize(participant.name) === normalize(name))) { V.toast('Ce nom de participant existe déjà.'); return; }
    const participant = { id: V.uid(), name, games: {}, createdAt: Date.now() };
    store.participants.push(participant);
    store.activeId = participant.id;
    persist();
    if (!V.$('#modalBackdrop').hidden) V.closeModal();
    feedback = null; selectedPiece = null;
    refreshAll();
    V.toast(`Profil de ${name} créé. Bonne énigme !`);
  }
  function manageParticipants() {
    const rows = store.participants.map(participant => `<div class="participant-row"><span class="player-avatar">${esc(Array.from(participant.name)[0]?.toLocaleUpperCase('fr') || '?')}</span><div><strong>${esc(participant.name)}</strong><small>${totalScore(participant)} pts · ${solvedCount(participant)} énigmes résolues</small></div>${participant.id === store.activeId ? `<span class="tag">Actif</span>` : `<button class="button secondary small" type="button" data-action="switch-participant" data-id="${esc(participant.id)}">Jouer</button>`}</div>`).join('');
    V.openModal('Participants & scores', `<div class="participant-list">${rows || '<div class="empty">Aucun participant pour le moment.</div>'}</div><form id="participantModalForm" class="new-participant-form"><div class="field"><label for="newParticipantName">Ajouter un participant</label><input id="newParticipantName" name="name" maxlength="30" autocomplete="off" required placeholder="Prénom ou pseudo"></div><button class="button secondary full" type="submit">${icon('plus')} Créer un profil individuel</button></form><p class="form-help">Les scores sont locaux à cet appareil : il n’y a pas de classement en ligne ni de synchronisation entre téléphones.</p>`);
  }
  function submitAnswer(form) {
    const participant = activeParticipant();
    const day = V.currentDay();
    const game = gameFor(day.date);
    const record = recordFor(day.date, true);
    if (!participant || !game || !record || record.solved) return;
    const value = String(new FormData(form).get('answer') || '').trim();
    if (!value) { V.toast('Saisissez une réponse.'); return; }
    if (answerIsCorrect(game, value)) {
      record.score = potentialPoints(game, record);
      record.solved = true;
      record.solvedAt = Date.now();
      persist();
      feedback = null;
      refreshAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      V.toast(`Bravo ${participant.name} · +${record.score} points. Étape révélée !`);
      return;
    }
    record.attempts = (Number(record.attempts) || 0) + 1;
    persist();
    feedback = { date: day.date, error: true, text: `Ce n’est pas la bonne réponse. Il vous reste ${potentialPoints(game, record)} points possibles.` };
    refreshCard(day);
    V.toast('Ce n’est pas la bonne réponse. Réessayez !');
  }

  Object.assign(V.actions, {
    'manage-participants': manageParticipants,
    'switch-participant': button => {
      const participant = store.participants.find(entry => entry.id === button.dataset.id);
      if (!participant) return;
      store.activeId = participant.id;
      persist(); feedback = null; selectedPiece = null;
      V.closeModal(); refreshAll();
      V.toast(`Profil de ${participant.name} actif. Ses étapes non résolues sont masquées.`);
    },
    'puzzle-hint': button => {
      const day = V.currentDay(); const game = gameFor(day.date); const record = recordFor(day.date, true);
      const index = Number(button.dataset.index);
      if (!game || game.type !== 'quiz' || !record || index !== Number(record.hintCount) || !game.hints[index]) return;
      record.hintCount = index + 1;
      persist();
      feedback = { date: day.date, error: false, text: `Indice ${index + 1} révélé · −${game.hints[index].cost} points.` };
      refreshCard(day);
    },
    'puzzle-piece': button => {
      const day = V.currentDay(); const game = gameFor(day.date); const record = recordFor(day.date, true);
      if (!game || game.type !== 'puzzle' || !record || record.puzzleComplete) return;
      ensurePuzzleOrder(game, record);
      const index = Number(button.dataset.index);
      if (!Number.isInteger(index) || index < 0 || index >= record.order.length) return;
      if (!selectedPiece || selectedPiece.date !== day.date) selectedPiece = { date: day.date, index };
      else if (selectedPiece.index === index) selectedPiece = null;
      else {
        const first = selectedPiece.index;
        [record.order[first], record.order[index]] = [record.order[index], record.order[first]];
        record.moves = (Number(record.moves) || 0) + 1;
        selectedPiece = null;
        if (record.order.every((piece, pieceIndex) => piece === pieceIndex)) {
          record.puzzleComplete = true;
          feedback = { date: day.date, error: false, text: 'Image reconstituée ! Il reste à identifier le lieu.' };
        }
      }
      persist(); renderLocked(day);
      if (record.puzzleComplete) V.toast('Image reconstituée · identifiez maintenant le lieu.');
    },
    'reset-puzzle': () => {
      const day = V.currentDay(); const record = recordFor(day.date, true);
      if (!record || !confirm('Recommencer le mélange de ce puzzle ? Les erreurs déjà comptées sont conservées.')) return;
      record.order = []; record.moves = 0; record.puzzleComplete = false;
      selectedPiece = null; feedback = null; persist(); renderLocked(day);
    }
  });
  V.forms.participantForm = createParticipant;
  V.forms.participantModalForm = createParticipant;
  V.forms.puzzleAnswerForm = submitAnswer;

  function updateNav() {
    const button = V.$('.nav-button[data-tab="today"]');
    const badge = V.$('#todayLockBadge');
    const locked = !isUnlocked(V.currentDay().date);
    button?.classList.toggle('day-locked', locked);
    if (badge) badge.hidden = !locked;
    button?.setAttribute('aria-label', locked ? 'Étape du jour verrouillée · résoudre l’énigme' : 'Étape du jour déverrouillée');
  }
  function decorateDayChips() {
    V.$$('[data-action="select-day"]').forEach(button => {
      const day = V.DATA.days[Number(button.dataset.index)];
      if (!day) return;
      const solved = isUnlocked(day.date);
      button.classList.toggle('puzzle-solved', solved);
      button.setAttribute('aria-label', `${V.formatDate(day.date)} · ${solved ? 'étape déverrouillée' : 'énigme à résoudre'}`);
    });
  }
  function checkDay() {
    const today = V.localISODate();
    if (today === lastDate) return;
    lastDate = today;
    const index = V.DATA.days.findIndex(day => day.date === today);
    if (index < 0) return;
    V.state.dayIndex = index;
    feedback = null; selectedPiece = null;
    refreshAll();
    V.toast('Nouvelle journée · une nouvelle énigme vous attend.');
  }
  function start() {
    if (dayTimer) return;
    dayTimer = setInterval(checkDay, 30000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) checkDay(); });
  }

  V.enigmes = { isUnlocked, renderLocked, solvedBanner, updateNav, decorateDayChips, start, checkDay, normalize, hashAnswer,
    activeParticipant: () => activeParticipant()?.id || '', totalScore: participant => totalScore(participant) };
})();
