# Via — carnet de voyage

PWA française pour iPhone, pensée comme un carnet de voyage italien. Interface claire inspirée de la maquette fournie : photo immersive, vert forêt, cartes arrondies et navigation pouce.

**URL GitHub Pages :** https://gustaverobert.github.io/italy-trip-app/

Aucun framework ni build n’est nécessaire. Le noyau, Leaflet, les photos, les QR et les suggestions de secours sont servis localement.

## Sécurité des clés — architecture actuelle

- **Aucune clé Google n’est intégrée au navigateur ou à `config.js`.** La nouvelle clé fournie dans la conversation n’a été écrite dans aucun fichier du projet.
- La carte interactive utilise **Leaflet 1.9.4 + OpenStreetMap**, servis sans clé Google. Les marqueurs, le GPS, les itinéraires dessinés et les polygones ZTL sont conservés.
- Routes et Places passent exclusivement par un **relais Cloudflare Worker privé** (`proxy/worker.mjs`). La clé est enregistrée comme secret Cloudflare, jamais dans GitHub Pages.
- `googleProxyUrl` pointe vers **https://via-google-proxy.via-gustaverobert.workers.dev**. Le Worker, son Durable Object de limitation et le secret sont déployés sur le compte `via-gustaverobert`. Les appels Routes et Places réels ont été validés le 25 décembre 2026.
- Une clé Google Maps JavaScript utilisée directement dans une PWA statique est forcément visible dans le navigateur. Le secret demandé et Google Maps JavaScript côté client sont donc incompatibles. Les liens Google Maps/Waze externes, eux, ne nécessitent aucune clé intégrée.
- Retirer une clé du fichier actuel ne l’efface pas de l’historique Git. L’unique ancienne clé trouvée dans les six commits, empreinte `6dd201df8781`, a été **révoquée dans Google Cloud le 25 décembre 2026** et est désormais refusée avec `API_KEY_INVALID`. Sa chaîne reste dans l’historique mais est inutilisable. Restreindre la clé serveur aux API nécessaires et configurer alertes/quotas de facturation.

Le scanner `scripts/check-secrets.cjs` analyse les fichiers suivis ou non ignorés sans afficher les valeurs trouvées. La GitHub Action `.github/workflows/security.yml` exécute ce contrôle, les tests du relais et les vérifications de syntaxe à chaque push/pull request. Les fichiers `.env`, `.pem`, `.key`, `config.local.js`, `secrets/` et `proxy/.dev.vars` sont exclus par `.gitignore`.

## En-tête dynamique

La salutation affiche **« buongiorno »** en minuscules par défaut, alignée avec `via.` et avec la même couleur, graisse et famille de caractères. Safari ne permet pas de lire automatiquement le nom du propriétaire de l’iPhone : à la première ouverture, Via demande donc le prénom à afficher. Il est enregistré séparément dans `via.userName.v1`, uniquement dans ce navigateur, et la salutation devient **« buongiorno + prénom »**. Sous 370 px, sa taille passe à 23 px et les prénoms très longs sont tronqués avec une ellipse pour éviter tout débordement.

Toucher la salutation permet de la modifier à tout moment. Elle est indépendante des profils des énigmes : changer de joueur ne change pas le propriétaire de l’appareil. Le profil actif peut seulement servir de suggestion dans le formulaire. Si la première demande est fermée sans réponse, « buongiorno » reste affiché et la salutation demeure cliquable.

## Les cinq onglets

### 1. Étape du jour

- Verrou anti-spoiler : programme et suggestions masqués jusqu’à la résolution de l’énigme par le profil actif.
- Compteur **JOUR x / 6** sans date répétée ; la date reste dans le contenu du jour.
- Programme par journée, météo horaire Open-Meteo à la demande, prochain trajet et stationnement GPS/manuel.
- Trois incontournables et trois restaurants par ville étape, sauf à Meylan qui est uniquement le lieu d’arrivée final.
- Restaurants limités aux adresses **italiennes, traditionnelles et locales** : osterias, trattorias, pizzerias, auberges, cuisines régionales, etc. La double validation Worker/navigateur exclut fast-food, cuisines chinoise, japonaise/sushi, libanaise, grecque et autres cuisines étrangères, ainsi que les libellés génériques sans indice italien ou local. Une exclusion explicite prime sur un indice italien ; le secours éditorial local complète les résultats si nécessaire.
- Itinéraire complet dans l’ordre prévu, avec distance minimale et trafic lorsque le relais privé est configuré. Bouton Waze vers la prochaine destination ; les autres arrêts restent à ajouter manuellement dans Waze.
- Logement ou adresse d’arrivée finale, sans ancien bloc Budget express.

### 2. Billets

- Quatre QR originaux hors ligne : deux Brunelleschi Pass et deux Cappelle Medicee, avec les alertes de cohérence des PDF. Le bloc est titré **« Billets musées »**.
- **Aucun prix par personne ou prix total** dans les billets ; les anciennes valeurs ont aussi été retirées de `data.js`.
- Billets et hébergements datés révélés progressivement par les énigmes.
- Hébergements affichés avec adresses et liens officiels. Le bouton **Maps** ouvre uniquement leur localisation dans Google Maps, sans position d’origine ni calcul d’itinéraire. Son libellé est rapproché à **4 px de l’épingle**. **Les mentions et boutons d’ajout de confirmations/codes de réservation ont été supprimés.**
- « Mes documents » conserve les documents véhicule, identité, transport et autres. Le formulaire ne propose plus les types réservation/auto-enregistrement ni le champ code. Les anciens enregistrements IndexedDB ne sont pas effacés automatiquement.

### 3. Carte

- **Leaflet/OpenStreetMap sans clé**, avec attribution visible et fichiers Leaflet locaux sous licence BSD-2-Clause.
- Étapes, logement, wishlist, parkings, position GPS, polyligne du jour et polygones ZTL municipaux.
- Calques activables : Étapes, Wishlist, Parkings et ZTL.
- **Repères du jour** : chaque adresse de départ, d’étape intermédiaire ou d’arrivée est affichée une seule fois.
- Liens externes Google Maps et Waze. Les tracés ZTL restent informatifs : horaires, arrêtés et panneaux sur place priment.
- Contenus datés masqués tant que l’étape est verrouillée.

### 4. Guide

- Riposo, ZTL, fêtes, urgences et traduction italien → français avec photo OCR et contrôle qualité.
- **Le mot du jour** propose un bouton circulaire de 44 px avec deux flèches. Il fait défiler 13 expressions italiennes et leur traduction ; le choix est conservé pour la journée dans `via.wordOfDay.v1` et fonctionne hors ligne.
- L’onglet se termine par **Italien de survie**, disponible hors ligne.

### 5. Souvenirs

- **Ma wishlist** avec filtres par ville et par type, filtrée selon les étapes déverrouillées. Comme le premier bloc de Billets, il est séparé de la phrase d’introduction par **22 px** à 320 comme à 390 px ; les autres sections conservent leur espacement de 25 px.
- **Carnet & moments forts**, déplacé depuis le Guide et filtré selon les étapes déverrouillées. Le bouton **＋ Note** reste supprimé ; **Ajouter un souvenir** est disponible ici.
- **Photos & album partagé** : appareil photo arrière, sélection multiple, copie IndexedDB et partage natif iOS.
- Les blocs **Checklist à partager** et **Sources & confidentialité** restent supprimés. Les attributions et licences sont documentées dans `data/SOURCES.md` et `vendor/leaflet/LICENSE`.

Les cinq pictogrammes de navigation ont une **largeur visible identique**, calibrée sur **Étape du jour** : 18 unités sur 24, soit 16,50 px à 390 px et 15 px à 320 px.

## Dernières étapes du voyage

### 1er janvier 2027

**BOB Florence → Pise → Lucques → Gênes (Flex, étape intermédiaire) → La Dimora del Viandante (étape finale et nuit).**

- B&B : Via Dante Alighieri 1, 14037 Portacomaro AT, Italie.
- Site : https://www.ladimoradelviandante.it/
- Coordonnées issues de la page Contact officielle : **44.957576, 8.258213**.
- Il s’agit d’une vérification de l’adresse et du site, pas d’une confirmation de réservation.

### 2 janvier 2027

**La Dimora del Viandante, Portacomaro → 2 Rue Saint-Vincent Porte la Tine, 38240 Meylan.**

- Gênes n’est plus le point de départ.
- L’adresse exacte est utilisée par Routes, Google Maps et Waze.
- Nominatim ne retourne que le centroïde de la rue (**45.2132728, 5.7870235**), pas le numéro 2. Le marqueur est donc explicitement signalé comme approximatif.
- Aucun incontournable ni restaurant n’est affiché pour Meylan.
- **Confidentialité :** cette adresse est enregistrée dans `data.js` comme les autres étapes ; elle est donc publique sur GitHub Pages.

## Photos, Photos iOS et album « Chic & Gueux »

1. Dans **Souvenirs → Photos & album partagé**, toucher **Prendre une photo** pour la caméra arrière, ou **Ajouter une ou plusieurs photos**.
2. Via enregistre une copie dans IndexedDB sur le téléphone : 25 Mo maximum par image, 80 images, disponibles hors ligne. La migration de la base en version 2 préserve les documents existants.
3. Pour enregistrer dans la photothèque, toucher **Partager** sur une image ou **Tout partager**, puis choisir **Enregistrer dans Photos** dans la feuille iOS.
4. Dans l’app Photos, sélectionner les images puis **Partager → Ajouter à un album partagé → Chic & Gueux**. L’album doit déjà exister et l’utilisateur doit avoir l’autorisation d’y contribuer.
5. Option : créer un raccourci « Via Chic & Gueux » acceptant les images dans la feuille de partage, avec « Enregistrer dans la photothèque » puis « Publier dans un album partagé » en choisissant **Chic & Gueux**. Les instructions sont aussi dans l’application.

**Limite importante :** une PWA Safari ne peut pas écrire directement dans Photos ou dans un album iCloud partagé précis. Via ne peut pas non plus confirmer que la copie a réussi. Le partage natif et le raccourci doivent être validés sur l’iPhone physique. Supprimer une copie dans Via ne supprime pas les copies déjà placées dans Photos ou iCloud.

## Énigmes du jour

- Six jeux : **code secret, photo mystère, rébus, quiz à trois indices, puzzle de neuf pièces**, puis une variante du code secret.
- Profils locaux indépendants, changement de profil avec reverrouillage immédiat, progression et scores persistants.
- Base de 100 points, minimum 20. Erreur : −10 points, ou −5 pour le quiz. Indices du quiz : −20, −15 puis −15 points.
- Programme, billets/hébergements datés, carte, villes de wishlist et notes datées filtrés. Urgences, traducteur, documents et photos personnelles restent accessibles.
- Vérification du changement de jour toutes les 30 secondes et au retour au premier plan.
- **Limite :** masquage anti-spoiler dans l’interface, pas chiffrement. Les données du voyage restent dans le JavaScript public et les empreintes de réponses ne sont pas cryptographiques.

## Relais Routes et Places déployé

Le Worker **https://via-google-proxy.via-gustaverobert.workers.dev** est déployé avec le secret `GOOGLE_MAPS_API_KEY` et l’URL est renseignée dans `config.js`. Le mode d’emploi pour une maintenance ou un nouveau déploiement reste dans [`proxy/README.md`](proxy/README.md). Ne jamais mettre la clé dans Git, dans `config.js` ou dans `wrangler.toml`.

Tests réels du 25 décembre 2026 :

- Florence → Pise → Lucques → Gênes → La Dimora del Viandante : **404,306 km**, route `SHORTER_DISTANCE` avec trafic ;
- La Dimora del Viandante → adresse exacte de Meylan : **290,353 km**, route `SHORTER_DISTANCE` avec trafic ;
- Places Florence : **Osteria San Simone 4,9**, **Locanda de' Medici 4,9** et **Trattoria del Pennello 4,8**, avec tarifs et liens.

Tests Places réels du 26 décembre 2026 après ciblage italien/local : **trois adresses éligibles dans chacune des sept villes étapes** (San Salvatore Monferrato, Asti, Bologne, Florence, Pise, Lucques et Gênes). Les résultats comprenaient notamment des trattorias, osterias, pizzerias et cuisines toscanes/italiennes.

Dans Via, les boutons **Réessayer** et **Actualiser la sélection** relancent les appels. Les distances et notes évoluent avec le trafic et les avis Google.

Le Worker valide origine, méthode, JSON, taille, coordonnées et adresses. Il n’ajoute la clé que côté serveur et ne la retourne jamais. **CORS n’est pas une authentification** : un Durable Object limite chaque IP à 12 requêtes par minute et 72 par heure, avec une empreinte SHA-256 au lieu de l’IP en clair. `RATE_LIMIT_REQUIRED=true` impose un refus si cette protection est absente. Des quotas, alertes Google Cloud et, contre les réseaux de bots, Cloudflare Access/App Check restent recommandés.

Si le relais est indisponible ou si Google refuse une requête :

- le trajet affiche une explication et aucune distance inventée ;
- les restaurants affichent le secours daté du 21 décembre 2026 ;
- Waze et les liens Google Maps restent utilisables.

Les routes sont mises en cache dix minutes et les restaurants six heures sous **`via.restaurants.v5`**, qui invalide les anciennes sélections non filtrées.

## Publier et installer sur iPhone

1. Pousser le contenu à la racine de `main`.
2. Dans **Settings → Pages**, choisir **Deploy from a branch**, branche `main`, dossier `/ (root)`.
3. Ouvrir l’URL HTTPS dans Safari sur iPhone.
4. Toucher **Partager → Sur l’écran d’accueil → Ajouter**.
5. Ouvrir Via depuis la nouvelle icône. La première visite en ligne installe le service worker `via-shell-v5.3.0`.

Après une mise à jour, recharger une fois en ligne. Si iOS conserve une ancienne coquille, fermer le raccourci, recharger Safari puis le recréer.

## Hors ligne et services en ligne

Le service worker met en cache le HTML, CSS, JavaScript, Leaflet, les icônes, les photos statiques, les énigmes, les quatre QR, le GeoJSON et les secours. Sont disponibles hors ligne : énigmes/profils, contenus déverrouillés, billets, documents, photos importées dans Via, stationnement, wishlist, notes et glossaire. Les tuiles OpenStreetMap ne sont pas mises en cache par le service worker.

Nécessitent Internet : tuiles OpenStreetMap, relais Routes/Places, Waze et liens Google Maps, météo actualisée, géocodage, traduction MyMemory et premier chargement de Tesseract/des données OCR italiennes.

## Confidentialité

- Les quatre QR musée et leurs valeurs dans `data.js` sont publics. Ne pas y ajouter de pièce d’identité, carte grise ou code d’hébergement.
- Les PDF sources sont exclus par `.gitignore` et retirés du suivi Git actuel. **L’historique Git précédent contient encore d’anciens PDF et la chaîne de l’ancienne clé** : un nouveau commit ne les efface pas. Cette clé a été révoquée et ne fonctionne plus ; purger l’historique serait une opération séparée avec réécriture et force-push.
- Documents et photos utilisent IndexedDB, **sans chiffrement ni synchronisation**. Effacer les données Safari ou utiliser la navigation privée peut les supprimer.
- Stationnement, wishlist, notes, nom d’affichage, choix du mot du jour, profils et scores utilisent localStorage. L’ancienne checklist n’est plus chargée ni affichée.
- La photo OCR reste sur l’appareil ; **le texte saisi ou reconnu est transmis à MyMemory**. Ne pas photographier/traduire de documents confidentiels.
- Les photos de **Souvenirs** ne sont envoyées vers Photos/iCloud ou un raccourci qu’après une action Partager explicite.
- La géolocalisation n’est demandée qu’à la suite d’une action explicite.

## Structure

```text
index.html                 Coquille, salutation et navigation
styles.css                 Design mobile, Leaflet et galerie photo
app.js                     Noyau, étapes, billets et IndexedDB v2
puzzles.js / enigmes.js    Jeux, profils, scores et verrou anti-spoiler
map.js                     Leaflet/OpenStreetMap, GPS et calques
google.js                  Client du relais privé, sans clé
routing.js                 Distance minimale et trafic via relais
restaurants.js             Filtres Places italiens/locaux et secours daté
guide.js                   Guide, mot du jour, wishlist, notes et photos
translate.js               MyMemory et OCR Tesseract contrôlé
config.js                  URL publique du relais, sans secret ni prénom
proxy/                     Worker privé, configuration et tests simulés
scripts/check-secrets.cjs  Détection de clés dans les fichiers à committer
vendor/leaflet/            Leaflet local, images et licence
sw.js                      Cache hors ligne v5
assets/                    Icônes, photos, énigmes et quatre QR
data/                      ZTL, sources et licences
```

## Vérifications effectuées en local

- Syntaxe `node --check` de tous les modules et du Worker.
- Six tests Node du relais : ordre/adresse exacte, 180 km contre 200 km, filtres Places, CORS, limitation de débit, erreurs sanitaires et absence de secret dans les réponses.
- Scanner de secrets sur les fichiers suivis et non ignorés : aucune clé détectée.
- Tests Chrome mobile V5.3 : « buongiorno » par défaut et avec prénom, formulaire/confirmation, absence de troncature pour Gustave à 320/390 px, titre **Billets musées**, espacement introduction/premier bloc identique à **22 px** dans Billets et Souvenirs, bouton circulaire de 44 px, cycle complet de 13 mots, focus, persistance quotidienne et fonctionnement hors ligne du cache v5.3.0.
- Tests Chrome mobile V5.2 : exclusion simulée du fast-food et des cuisines chinoise, sushi, libanaise, grecque et française, rejet des libellés génériques, trois cartes filtrées avant classement, ancien cache restaurant invalidé, persistance hors ligne et écart **Maps/épingle de 4 px** mesuré à 320 et 390 px ; cache v5.2.0 validé.
- Tests Chrome mobile V5.1 : carnet déplacé dans Souvenirs entre wishlist et photos, verrou anti-spoiler et persistance hors ligne conservés, largeurs géométriques des cinq icônes identiques à la référence Étape du jour (**16,50 px à 390 px et 15 px à 320 px**), cache v5.1.0 validé.
- Tests Chrome mobile V5 : six compteurs sans date répétée, aucun prix dans les billets, quatre localisations Maps sans itinéraire, adresse unique pour chaque repère des six jours, cinq onglets à 320/390 px, Guide terminé par Italien de survie, Souvenirs avec wishlist/photos et persistance hors ligne du cache v5.0.0, des notes, de la wishlist, d’une photo et des quatre QR.
- Tests Chrome mobile V4 : migration IndexedDB v1 → v2, document legacy préservé, « bonjour » initial en minuscules, saisie puis modification Gustave → Chloé, styles identiques, persistance sans nouvelle demande, suppressions demandées, trois photos, partage de fichiers simulé et persistance hors ligne.
- Nouveau parcours jour 5/jour 6, Gênes Flex, B&B final, départ de Portacomaro, adresse exacte de Meylan et absence de suggestions/appel Places pour Meylan.
- Carte Leaflet avec tuiles simulées : marqueurs, GPS, polyligne, polygones ZTL et calques activables.
- Relais frontend simulé : charges Routes/Places, choix 180 km, filtres et navigation Google avec adresse exacte.
- Six énigmes rejouées de bout en bout, deux profils, pénalités, score total 535 et quatre QR hors ligne : tests V3 toujours passent.
- Affichage 320 et 390 px sans débordement horizontal.
- Tests précédents toujours valides pour l’OCR réel à 95 % et MyMemory.

**Reste à valider sur l’appareil réel :** le parcours « Enregistrer dans Photos / Chic & Gueux » sur un iPhone physique. Les appels publics Via et les tuiles OpenStreetMap sont revérifiés après chaque publication ; la surveillance des quotas Google Cloud demeure nécessaire.
