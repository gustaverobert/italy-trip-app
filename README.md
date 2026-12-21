# Via — carnet de voyage

PWA française pour iPhone, pensée comme un carnet de voyage italien. Interface claire inspirée de la maquette fournie : photo immersive, feuille blanche, vert forêt, cartes arrondies et navigation pouce.

**URL GitHub Pages :** https://gustaverobert.github.io/italy-trip-app/

Aucun framework ni build n’est nécessaire. Le noyau, les photos, les QR et les suggestions de secours sont servis localement.

## Les quatre onglets

### 1. Étape du jour
- **Verrou anti-spoiler** : le programme et les suggestions restent masqués jusqu’à la résolution de l’énigme par le profil actif.
- Programme par journée et rendez-vous « en ce moment » / « prochain » lorsque la date correspond.
- **Trois incontournables** par ville étape, avec sélecteur de ville pour les journées à plusieurs étapes. Ces cartes ne contiennent ni bouton Itinéraire ni bouton Maps.
- **Itinéraire du jour complet** avec les logements comme points de départ/arrivée, distance totale et durée avec trafic.
- Google Routes demande une route `SHORTER_DISTANCE` en mode `TRAFFIC_AWARE_OPTIMAL`. L’application choisit la route étiquetée comme la plus courte ou, à défaut, la distance minimale parmi les routes retournées. L’ordre prévu des étapes est conservé.
- Bouton **Itinéraire Waze** avec deep link direct vers l’application Waze. Waze ouvre la prochaine destination ; pour une journée à plusieurs arrêts, les autres étapes sont à ajouter dans Waze.
- Météo horaire Open-Meteo autour de la position GPS du téléphone ou de la ville sélectionnée.
- **Trois restaurants** par ville, uniquement avec une note Google d’au moins **4,5/5** et un positionnement petit budget / bon rapport qualité-prix.
- Logement du soir sans boutons de navigation ou de réservation, stationnement GPS/manuel.
- L’ancien bloc Budget express et ses dépenses ont été supprimés.

### 2. Billets
- Les billets musée et hébergements datés ne sont visibles qu’après résolution de l’énigme correspondante ; les documents personnels restent accessibles.
- **Quatre QR originaux extraits et décodés** : deux Brunelleschi Pass et deux Cappelle Medicee, dont celui de Chloé.
- QR agrandissables et disponibles hors ligne, avec uniquement les informations utiles et les alertes de cohérence des PDF.
- Hébergements, confirmations et codes d’auto-enregistrement à importer.
- Documents véhicule, identité, transport et autres pièces jointes dans IndexedDB ; codes masqués par défaut.

### 3. Carte
- Itinéraire, villes, logements et ZTL datés masqués tant que l’étape est verrouillée.
- Clé Google Maps déjà renseignée dans `config.js` et utilisée automatiquement ; aucun bouton ni formulaire de configuration dans l’interface.
- Google Maps centré sur l’étape ou sur la position GPS du téléphone.
- Journées, étapes réelles, logement, wishlist et parkings avec boutons GPS.
- Calques personnalisables : itinéraire, wishlist, parkings et ZTL.
- Polygones ZTL issus des données municipales de Florence, Bologne, Pise, Lucques et Gênes ; lien officiel pour Asti.
- Mode simplifié de secours si la clé est refusée sur un domaine.

### 4. Guide
- Riposo, ZTL, fêtes, numéros d’urgence cliquables et glossaire italien hors ligne.
- **Juste sous le mot du jour**, traduction d’un texte saisi italien → français avec MyMemory.
- Juste en dessous, **photo en direct façon Lens** : appareil photo natif iPhone, orientation EXIF normalisée, contraste amélioré, modèle italien haute précision et seconde passe si nécessaire. Un résultat douteux bloque la traduction automatique au lieu d’envoyer du charabia ; le texte reste modifiable.
- Wishlist restaurants/activités et notes filtrées selon les étapes déverrouillées, checklist partageable/importable **(copie, pas de synchronisation temps réel)**.

## Énigmes du jour

- Six jeux sur les six jours : **code secret, photo mystère, rébus, quiz à trois indices, puzzle de neuf pièces**, puis une **variante différente du code secret** pour le sixième jour.
- Chaque participant crée un profil local. Changer de profil reverrouille immédiatement les étapes que ce participant n’a pas résolues ; progrès et scores sont indépendants.
- Base de **100 points** par jeu, minimum 20. Erreur : −10 points, ou −5 pour le quiz. Indices du quiz : −20, −15 puis −15 points. Le puzzle se joue en touchant deux pièces pour les échanger, puis en identifiant le lieu reconstitué.
- Le programme, les billets/hébergements datés, la carte du jour, les villes de la wishlist et les notes datées sont filtrés. Urgences, traducteur et documents personnels restent accessibles.
- Une vérification toutes les 30 secondes et au retour au premier plan détecte le changement de jour pendant le voyage.
- **Limite :** il s’agit d’un masquage anti-spoiler dans l’interface, pas d’un coffre-fort. Les données du voyage restent dans les fichiers publics JavaScript et les empreintes de réponses ne sont pas cryptographiques. Il n’y a ni compte, ni serveur, ni classement en ligne.

## Publier et installer sur iPhone

1. Pousser le contenu à la racine de la branche `main`.
2. Dans **Settings → Pages**, choisir **Deploy from a branch**, branche `main`, dossier `/ (root)`.
3. Ouvrir l’URL HTTPS dans **Safari** sur iPhone.
4. Toucher **Partager → Sur l’écran d’accueil → Ajouter**.
5. Ouvrir Via depuis la nouvelle icône. La première visite en ligne installe le service worker et met les ressources en cache.

Le bouton d’installation dans l’en-tête et l’indicateur « En ligne » ont été retirés ; l’installation native iOS reste disponible par le menu Partager de Safari.

Après une mise à jour, recharger une fois en ligne. Si iOS conserve une ancienne coquille, fermer le raccourci, recharger Safari puis recréer le raccourci.

## Google Cloud : carte, trafic et restaurants

La clé fournie est dans `config.js`. Une clé côté client est nécessairement visible ; les restrictions Google Cloud sont indispensables.

Activer les trois services suivants dans le projet Google Cloud, avec facturation :

1. **Maps JavaScript API** : fond de carte, repères et polygones ZTL.
2. **Routes API** : distance, route la plus courte et durée avec trafic en temps réel.
3. **Places API (New)** : notes, tarifs et sélection des restaurants en direct.

Restreindre la clé au referrer `https://gustaverobert.github.io/italy-trip-app/*` et aux seules API nécessaires. La clé se modifie uniquement dans `config.js` ; l’ancien bouton de configuration et le remplacement local ont été supprimés.

**État testé le 21 décembre 2026 à 01:00, après l’activation signalée :** Maps JavaScript fonctionne sur GitHub Pages, mais les appels REST directs de Routes et Places répondent encore **403 `PERMISSION_DENIED`, raison `ACCESS_DENIED`**, pour `routes.googleapis.com` et `places.googleapis.com`. L’activation seule ne suffit donc pas dans l’état actuel. Vérifier que les API sont activées **dans le même projet que celui de la clé**, que la facturation est active et que les **restrictions d’API de la clé** autorisent Routes API et Places API (New), en plus du referrer. Les boutons **Réessayer** et **Actualiser la sélection** relancent les appels après correction. En attendant :
- le trajet affiche une explication et n’invente aucune distance ;
- les restaurants affichent une sélection de secours datée, issue de recherches publiques Google Maps « restaurants pas chers » ;
- le bouton Waze reste utilisable.

Les routes sont mises en cache dix minutes et les restaurants six heures pour limiter les appels facturés.

## Restaurants : critères et secours

En mode direct, `restaurants.js` demande à Google Places :
- `minRating: 4.5` ;
- type de lieu `restaurant` avec filtre strict ;
- niveaux de prix `INEXPENSIVE` ou `MODERATE` ;
- exclusion des établissements définitivement fermés.

Les résultats sont triés par note, tarif puis nombre d’avis et limités à trois. Si moins de trois résultats directs sont disponibles, la sélection de secours complète la liste en le signalant.

Le secours dans `data.js` contient trois adresses par ville, toutes notées au moins 4,5 lors du relevé public du **21 décembre 2026**. Chaque carte possède un lien Google Maps pour revérifier la note, l’adresse, les horaires et les prix. Les notes et le rapport qualité-prix peuvent évoluer.

## Hors ligne et services en ligne

Le service worker met en cache le HTML, CSS, JavaScript, les icônes, les photos, les images des énigmes, les quatre QR, le GeoJSON et les suggestions de secours. Sont disponibles hors ligne : énigmes et profils, programme déjà déverrouillé, incontournables, restaurants de secours, billets déverrouillés, documents importés, stationnement, wishlist, checklist, notes et glossaire.

Nécessitent Internet : fonds Google Maps, calcul du trafic, actualisation Places, itinéraires Waze, météo actualisée, géocodage, traduction MyMemory et premier chargement de Tesseract/des données OCR italiennes.

## Confidentialité — important

- **GitHub Pages et la clé Google côté client sont publics.** Restreindre la clé et surveiller les quotas/facturation.
- Les quatre QR musée intégrés dans `assets/tickets/` et leurs valeurs dans `data.js` sont publics. Ne pas y ajouter de pièce d’identité, carte grise ou code d’hébergement.
- Les PDF sources sont exclus par `.gitignore` et retirés du suivi Git. Ils restent dans le dossier local. **L’historique Git précédent contient encore les anciens PDF** : un nouveau commit ne les efface pas. Pour une confidentialité réelle, il faudrait nettoyer l’historique et demander de nouveaux billets aux émetteurs.
- Les documents importés restent dans IndexedDB, **sans chiffrement ni synchronisation**. Effacer les données Safari ou utiliser la navigation privée peut les supprimer.
- Stationnement, wishlist, checklist, notes, **noms des participants, progrès et scores des énigmes** utilisent localStorage.
- La photo et l’OCR restent sur l’appareil. **Le texte saisi ou reconnu est transmis à MyMemory** pour la traduction. Ne pas photographier/traduire de documents confidentiels.
- La géolocalisation n’est demandée qu’à la suite d’une action explicite.

## Points à vérifier avant le départ

- L’adresse de **Villa Rosazza à San Salvatore Monferrato est vérifiée** ; l’ancienne alerte rouge a été supprimée.
- L’hébergement à Gênes pour la nuit du 1er janvier reste à définir.
- Les confirmations et codes d’arrivée des logements restent à importer.
- Les PDF de Chloé contiennent des incohérences de nom signalées dans les billets. Les QR sont distincts et ont été décodés, mais les documents originaux doivent être contrôlés.
- Horaires ZTL, ouvertures pendant les fêtes, accès aux monuments, notes/prix des restaurants et signalisation sur place doivent être revérifiés.

## Structure

```text
index.html                 Coquille et navigation
styles.css                 Design mobile et safe areas iOS
app.js                     Noyau, Étape du jour et Billets
puzzles.js                 Formats, indices et empreintes des énigmes
enigmes.js                 Profils, scores, jeux et verrou anti-spoiler
map.js                     Google Maps, GPS et calques
routing.js                 Routes Google, distance minimale et trafic
data.js                    Voyage, incontournables et restaurants de secours
restaurants.js             Filtres Google Places et sélection de trois adresses
translate.js               MyMemory, appareil photo et OCR Tesseract contrôlé
guide.js                   Guide, wishlist, checklist et notes
config.js                  Clé Google publique côté client
manifest.webmanifest       Installation PWA
sw.js                      Cache hors ligne
assets/                    Icônes, photos, images de jeux et quatre QR
data/ztl.geojson           Tracés municipaux
data/SOURCES.md            Sources, licences et méthodes
```

## Vérifications effectuées

- Syntaxe `node --check` de tous les modules JavaScript.
- Décodage et nouveau décodage des quatre images QR extraites.
- Tests Chrome mobile 320 et 390 px sans débordement horizontal.
- Suppression des anciens blocs, trois incontournables/restaurants, liens Waze et quatre QR.
- Double Google simulé : choix de la route de 180 km contre 200 km, trafic, ordre des étapes et filtres Places validés.
- Vraie carte Google Maps chargée sur le domaine GitHub Pages sans erreur d’authentification.
- MyMemory réel : « Il conto, per favore » → « L'addition s'il vous plaît ! ».
- Vrai OCR Tesseract sur un menu italien incliné et texturé : texte intégral reconnu exactement, confiance 95 %. Texte absurde bloqué avant MyMemory ; correction manuelle puis traduction validées.
- Six énigmes jouées de bout en bout, pénalités et indices, puzzle en neuf pièces, deux profils indépendants, score total et persistance vérifiés.
- Verrous testés sur accueil, billets, carte, wishlist et notes ; affichage 320/390 px sans débordement.
- Persistance IndexedDB et rechargement hors ligne avec les quatre QR, les secours, la photo mystère et le puzzle.

Voir `data/SOURCES.md` pour les licences, les sources ZTL, les méthodes de relevé et les services en ligne.
