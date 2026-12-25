# Via — carnet de voyage

PWA française pour iPhone, pensée comme un carnet de voyage italien. Interface claire inspirée de la maquette fournie : photo immersive, vert forêt, cartes arrondies et navigation pouce.

**URL GitHub Pages :** https://gustaverobert.github.io/italy-trip-app/

Aucun framework ni build n’est nécessaire. Le noyau, Leaflet, les photos, les QR et les suggestions de secours sont servis localement.

## Sécurité des clés — état volontaire de la version 4

- **Aucune clé Google n’est intégrée au navigateur ou à `config.js`.** La nouvelle clé fournie dans la conversation n’a été écrite dans aucun fichier du projet.
- La carte interactive utilise **Leaflet 1.9.4 + OpenStreetMap**, servis sans clé Google. Les marqueurs, le GPS, les itinéraires dessinés et les polygones ZTL sont conservés.
- Routes et Places passent exclusivement par un **relais Cloudflare Worker privé** (`proxy/worker.mjs`). La clé doit être enregistrée comme secret Cloudflare par le propriétaire du compte, jamais dans GitHub Pages.
- `googleProxyUrl` est vide dans la version livrée : **le relais n’est pas encore déployé et aucune actualisation réelle avec la nouvelle clé n’est revendiquée**. Les distances ne sont pas inventées et les restaurants de secours datés restent visibles.
- Une clé Google Maps JavaScript utilisée directement dans une PWA statique est forcément visible dans le navigateur. Le secret demandé et Google Maps JavaScript côté client sont donc incompatibles. Les liens Google Maps/Waze externes, eux, ne nécessitent aucune clé intégrée.
- Retirer une clé du fichier actuel ne l’efface pas de l’historique Git. **Révoquer les anciennes clés publiques**, restreindre la clé serveur aux API nécessaires et configurer alertes/quotas de facturation. Renouveler toute clé qui a été exposée.

Le scanner `scripts/check-secrets.cjs` analyse les fichiers suivis ou non ignorés sans afficher les valeurs trouvées. La GitHub Action `.github/workflows/security.yml` exécute ce contrôle, les tests du relais et les vérifications de syntaxe à chaque push/pull request. Les fichiers `.env`, `.pem`, `.key`, `config.local.js`, `secrets/` et `proxy/.dev.vars` sont exclus par `.gitignore`.

## En-tête

La mention **« Bonjour Gustave »** apparaît en haut à droite, alignée avec `via.` et avec la même taille, couleur, graisse et famille de caractères. Modifier la propriété non sensible `userName` dans `config.js` si le prénom de l’utilisateur de l’iPhone change. Safari ne permet pas de lire automatiquement le nom du propriétaire de l’appareil.

## Les quatre onglets

### 1. Étape du jour

- Verrou anti-spoiler : programme et suggestions masqués jusqu’à la résolution de l’énigme par le profil actif.
- Programme par journée, météo horaire Open-Meteo à la demande, prochain trajet et stationnement GPS/manuel.
- Trois incontournables et trois restaurants de secours par ville étape, sauf à Meylan qui est uniquement le lieu d’arrivée final.
- Itinéraire complet dans l’ordre prévu, avec distance minimale et trafic lorsque le relais privé est configuré. Bouton Waze vers la prochaine destination ; les autres arrêts restent à ajouter manuellement dans Waze.
- Logement ou adresse d’arrivée finale, sans ancien bloc Budget express.

### 2. Billets

- Quatre QR originaux hors ligne : deux Brunelleschi Pass et deux Cappelle Medicee, avec les alertes de cohérence des PDF.
- Billets et hébergements datés révélés progressivement par les énigmes.
- Hébergements affichés avec adresses, liens officiels et GPS. **Les mentions et boutons d’ajout de confirmations/codes de réservation ont été supprimés.**
- « Mes documents » conserve les documents véhicule, identité, transport et autres. Le formulaire ne propose plus les types réservation/auto-enregistrement ni le champ code. Les anciens enregistrements IndexedDB ne sont pas effacés automatiquement.

### 3. Carte

- **Leaflet/OpenStreetMap sans clé**, avec attribution visible et fichiers Leaflet locaux sous licence BSD-2-Clause.
- Étapes, logement, wishlist, parkings, position GPS, polyligne du jour et polygones ZTL municipaux.
- Calques activables : Étapes, Wishlist, Parkings et ZTL.
- Liens externes Google Maps et Waze. Les tracés ZTL restent informatifs : horaires, arrêtés et panneaux sur place priment.
- Contenus datés masqués tant que l’étape est verrouillée.

### 4. Guide

- Riposo, ZTL, fêtes, urgences et glossaire italien hors ligne.
- Traduction italien → français et photo OCR avec contrôle qualité ; un résultat douteux n’est pas envoyé automatiquement à MyMemory.
- Wishlist et carnet de notes filtrés selon les étapes déverrouillées.
- **Carnet & moments forts enrichi de photos** : appareil photo arrière, sélection multiple, copie IndexedDB et partage natif iOS.
- Les blocs **Checklist à partager** et **Sources & confidentialité** ont été entièrement retirés de cet onglet. Les attributions et licences restent documentées dans `data/SOURCES.md` et `vendor/leaflet/LICENSE`.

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

1. Dans **Guide → Carnet & moments forts → Photos & album partagé**, toucher **Prendre une photo** pour la caméra arrière, ou **Ajouter une ou plusieurs photos**.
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

## Activer réellement Routes et Places sans exposer la clé

Le mode d’emploi complet est dans [`proxy/README.md`](proxy/README.md). En résumé :

1. Activer Routes API et Places API (New) dans le projet Google Cloud associé à la clé serveur, avec facturation et restrictions d’API appropriées.
2. Déployer `proxy/worker.mjs` sur son propre compte Cloudflare.
3. Enregistrer la clé interactivement avec `npx wrangler@latest secret put GOOGLE_MAPS_API_KEY`. Ne jamais la mettre dans la commande, dans Git, dans `config.js` ou dans `wrangler.toml`.
4. Copier uniquement l’URL HTTPS du Worker dans `googleProxyUrl` dans `config.js`, puis publier ce changement non sensible.
5. Dans Via, utiliser **Réessayer** pour le trajet et **Actualiser la sélection** pour les restaurants.

Le Worker valide origine, méthode, JSON, taille, coordonnées et adresses. Il n’ajoute la clé que côté serveur et ne la retourne jamais. **CORS n’est pas une authentification** : pour une exposition durable, ajouter Cloudflare Access/App Check ou un contrôle de débit adapté, ainsi que des quotas et alertes Google Cloud.

Tant que ces étapes externes ne sont pas faites :

- le trajet affiche une explication et aucune distance inventée ;
- les restaurants affichent le secours daté du 21 décembre 2026 ;
- Waze et les liens Google Maps restent utilisables.

Les routes sont mises en cache dix minutes et les restaurants six heures.

## Publier et installer sur iPhone

1. Pousser le contenu à la racine de `main`.
2. Dans **Settings → Pages**, choisir **Deploy from a branch**, branche `main`, dossier `/ (root)`.
3. Ouvrir l’URL HTTPS dans Safari sur iPhone.
4. Toucher **Partager → Sur l’écran d’accueil → Ajouter**.
5. Ouvrir Via depuis la nouvelle icône. La première visite en ligne installe le service worker `via-shell-v4.0.0`.

Après une mise à jour, recharger une fois en ligne. Si iOS conserve une ancienne coquille, fermer le raccourci, recharger Safari puis le recréer.

## Hors ligne et services en ligne

Le service worker met en cache le HTML, CSS, JavaScript, Leaflet, les icônes, les photos statiques, les énigmes, les quatre QR, le GeoJSON et les secours. Sont disponibles hors ligne : énigmes/profils, contenus déverrouillés, billets, documents, photos importées dans Via, stationnement, wishlist, notes et glossaire. Les tuiles OpenStreetMap ne sont pas mises en cache par le service worker.

Nécessitent Internet : tuiles OpenStreetMap, relais Routes/Places, Waze et liens Google Maps, météo actualisée, géocodage, traduction MyMemory et premier chargement de Tesseract/des données OCR italiennes.

## Confidentialité

- Les quatre QR musée et leurs valeurs dans `data.js` sont publics. Ne pas y ajouter de pièce d’identité, carte grise ou code d’hébergement.
- Les PDF sources sont exclus par `.gitignore` et retirés du suivi Git actuel. **L’historique Git précédent contient encore d’anciens PDF et d’anciennes clés** : un nouveau commit ne les efface pas.
- Documents et photos utilisent IndexedDB, **sans chiffrement ni synchronisation**. Effacer les données Safari ou utiliser la navigation privée peut les supprimer.
- Stationnement, wishlist, notes, nom d’affichage, profils et scores utilisent localStorage. L’ancienne checklist n’est plus chargée ni affichée.
- La photo OCR reste sur l’appareil ; **le texte saisi ou reconnu est transmis à MyMemory**. Ne pas photographier/traduire de documents confidentiels.
- Les photos du carnet ne sont envoyées vers Photos/iCloud ou un raccourci qu’après une action Partager explicite.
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
restaurants.js             Filtres Places et secours daté
guide.js                   Guide, wishlist, notes et photos
translate.js               MyMemory et OCR Tesseract contrôlé
config.js                  Nom d’affichage et URL publique du relais, sans secret
proxy/                     Worker privé, configuration et tests simulés
scripts/check-secrets.cjs  Détection de clés dans les fichiers à committer
vendor/leaflet/            Leaflet local, images et licence
sw.js                      Cache hors ligne v4
assets/                    Icônes, photos, énigmes et quatre QR
data/                      ZTL, sources et licences
```

## Vérifications effectuées en local

- Syntaxe `node --check` de tous les modules et du Worker.
- Quatre tests Node du relais : ordre/adresse exacte, 180 km contre 200 km, filtres Places, CORS, erreurs sanitaires et absence de secret dans les réponses.
- Scanner de secrets sur les fichiers suivis et non ignorés : aucune clé détectée.
- Tests Chrome mobile V4 : migration IndexedDB v1 → v2, document legacy préservé, salutation aux styles identiques, suppressions demandées, trois photos, partage de fichiers simulé, suppression et persistance hors ligne.
- Nouveau parcours jour 5/jour 6, Gênes Flex, B&B final, départ de Portacomaro, adresse exacte de Meylan et absence de suggestions/appel Places pour Meylan.
- Carte Leaflet avec tuiles simulées : marqueurs, GPS, polyligne, polygones ZTL et calques activables.
- Relais frontend simulé : charges Routes/Places, choix 180 km, filtres et navigation Google avec adresse exacte.
- Six énigmes rejouées de bout en bout, deux profils, pénalités, score total 535 et quatre QR hors ligne : tests V3 toujours passent.
- Affichage 320 et 390 px sans débordement horizontal.
- Tests précédents toujours valides pour l’OCR réel à 95 % et MyMemory.

**Restent à valider avec les services et l’appareil réels :** déploiement du Worker avec la vraie clé, appels Routes/Places réels et parcours « Enregistrer dans Photos / Chic & Gueux » sur un iPhone physique. Les tuiles publiques dépendent du réseau OpenStreetMap.
