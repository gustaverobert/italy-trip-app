# Via — carnet de voyage

PWA française pour iPhone, pensée comme un carnet de voyage italien. Interface claire inspirée de la maquette fournie : photo immersive, feuille blanche, vert forêt, cartes arrondies et navigation pouce.

**URL GitHub Pages :** https://gustaverobert.github.io/italy-trip-app/

Aucun framework, aucun build et aucun CDN JavaScript ne sont nécessaires pour le noyau de l’application.

## Les quatre onglets

### 1. Aujourd’hui
- Programme par journée et rendez-vous « en ce moment » / « prochain » lorsque la date correspond.
- Prochain trajet avec suivi manuel des étapes et lancement Google Maps.
- Météo horaire Open-Meteo autour de la position GPS du téléphone ou de la ville sélectionnée.
- Dépense express, total et dernières dépenses.
- Repère « Où est la voiture ? » avec coordonnées GPS, note et itinéraire piéton.
- Logement du soir et avertissements sur les informations à vérifier.

### 2. Billets
- QR codes **originaux extraits et décodés** des trois PDF, agrandissables et disponibles hors ligne.
- Uniquement les informations utiles : titulaire, date, créneau, validité, prix, accès et références.
- Hébergements, confirmations et codes d’auto-enregistrement à importer.
- Documents véhicule, identité, transport et autres pièces jointes dans IndexedDB.
- Codes importés masqués par défaut ; pièces jointes ouvertes uniquement à la demande.

### 3. Carte
- Google Maps centré sur l’étape ou sur la position GPS du téléphone.
- Journées, étapes, logement, wishlist et parkings avec boutons GPS.
- Calques personnalisables : itinéraire, wishlist, parkings et ZTL.
- Polygones ZTL issus des données municipales de Florence, Bologne, Pise, Lucques et Gênes ; lien officiel pour Asti.
- Mode simplifié sans clé : iframe Google Maps, géolocalisation, listes et itinéraires restent utilisables.

### 4. Guide
- Riposo, ZTL, fêtes, numéros d’urgence cliquables et glossaire italien hors ligne.
- Wishlist restaurants/activités par ville, avec géocodage Nominatim facultatif.
- Checklist partageable par iOS et importable par l’autre personne **(copie, pas de synchronisation temps réel)**.
- Notes de voyage, moments favoris et partage du carnet.

## Publier sur GitHub Pages

1. Pousser le contenu à la racine de la branche `main`.
2. Dans **Settings → Pages**, choisir **Deploy from a branch**, branche `main`, dossier `/ (root)`.
3. Ouvrir l’URL HTTPS dans **Safari** sur iPhone.
4. Toucher **Partager → Sur l’écran d’accueil → Ajouter**.
5. Ouvrir Via depuis la nouvelle icône. La première visite en ligne installe le service worker et met les ressources en cache.

Après une mise à jour, recharger une fois en ligne. Si iOS conserve une ancienne coquille, fermer le raccourci, recharger Safari puis recréer le raccourci.

## Activer tous les calques Google Maps

Sans clé, l’onglet Carte utilise le mode simplifié. Pour afficher les marqueurs multiples, la ligne du trajet et les polygones ZTL directement sur Google Maps :

1. Créer une clé dans Google Cloud et activer **Maps JavaScript API**.
2. Restreindre la clé au referrer `https://gustaverobert.github.io/italy-trip-app/*` et à cette seule API.
3. Dans Via → **Carte → bouton de configuration**, coller la clé. Elle est stockée uniquement dans ce navigateur.
4. Alternative pour tous les appareils : renseigner `googleMapsApiKey` dans `config.js`. Une clé côté client reste visible ; les restrictions Google Cloud sont donc indispensables.

La facturation et les quotas éventuels dépendent du compte Google Cloud.

## Personnaliser le voyage

- `data.js` : dates, étapes, horaires, logements, billets, glossaire et sources ZTL.
- `assets/images/` : photos locales des villes.
- `assets/tickets/` : images des QR originaux.
- `data/ztl.geojson` : polygones et attribution des ZTL.
- `config.js` : clé Google Maps facultative.
- `styles.css` : palette et mise en page.

Les trajets sans billet ont volontairement le statut **horaire flexible / à confirmer**. Ne pas les transformer en horaires précis sans information source.

## Hors ligne et services en ligne

Le service worker met en cache le HTML, CSS, JavaScript, les icônes, les photos, les QR et le GeoJSON. Sont ensuite disponibles hors ligne : programme, billets statiques, documents importés, budget, stationnement, wishlist, checklist, notes et glossaire.

Nécessitent Internet : fonds Google Maps, itinéraires, météo actualisée, géocodage d’une nouvelle adresse et partage système. La dernière météo reçue reste visible hors ligne avec son horodatage.

## Confidentialité — important

- **GitHub Pages est public.** Les QR musée intégrés dans `assets/tickets/` et leurs valeurs dans `data.js` sont accessibles à toute personne ayant l’URL. Ne pas y ajouter de pièce d’identité, carte grise ou code d’hébergement.
- Les PDF sources sont exclus par `.gitignore` et retirés du prochain commit. Ils restent dans le dossier local. **L’historique Git précédent les contient encore** : supprimer un fichier dans un nouveau commit n’efface pas l’historique. Pour une confidentialité réelle, il faudrait nettoyer l’historique et demander de nouveaux billets aux émetteurs.
- Les documents importés sur l’iPhone restent dans IndexedDB, **sans chiffrement ni synchronisation**. Ils ne sont pas envoyés à GitHub. Effacer les données Safari ou utiliser la navigation privée peut les supprimer.
- Budget, notes, checklist, wishlist et parkings utilisent localStorage. Faire des exports/partages de sauvegarde pour les informations importantes.
- La géolocalisation n’est demandée qu’à la suite d’une action explicite.

## Points à vérifier avant le départ

- Villa Rosazza est géolocalisée à **San Salvatore Monferrato**, et non à Asti : vérifier réservation et point de départ.
- L’hébergement à Gênes pour la nuit du 1er janvier reste à définir.
- Les confirmations et codes d’arrivée des logements ne figuraient pas dans les fichiers fournis : ils sont à importer.
- Le PDF de Chloé contient une incohérence de nom entre une ligne produit et le bloc « User Information » ; une alerte est affichée.
- Le PDF des Cappelle Medicee confirme **un seul billet nominatif**, pour Gustave ; aucun second titulaire n’est inventé.
- Horaires ZTL, ouvertures pendant les fêtes et signalisation sur place doivent être revérifiés.

## Structure

```text
index.html                 Coquille et navigation
styles.css                 Design mobile et safe areas iOS
app.js                     Noyau, Aujourd’hui, Billets, IndexedDB
map.js                     Google Maps, GPS et calques
guide.js                   Guide, wishlist, checklist et notes
data.js                    Données modifiables du voyage
config.js                  Configuration Google Maps
manifest.webmanifest       Installation PWA
sw.js                      Cache hors ligne
assets/                    Icônes, photos et QR
data/ztl.geojson           Tracés municipaux
data/SOURCES.md            Sources, licences et méthode d’extraction
```

## Vérifications effectuées

- Syntaxe `node --check` des fichiers JavaScript.
- Décodage et nouveau décodage des trois images QR extraites.
- Test Chrome mobile 390 × 844 : quatre onglets, QR, budget, parking, wishlist, checklist, notes et document IndexedDB.
- Persistance après rechargement et rechargement réel avec le réseau désactivé.
- Aucune erreur JavaScript console lors du parcours de test.

Voir `data/SOURCES.md` pour les licences des photos, les sources ZTL, OpenStreetMap/Nominatim et les notes d’extraction.
