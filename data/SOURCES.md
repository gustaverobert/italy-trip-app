# Sources, licences et notes de données — Via

Dernière vérification documentaire : **25 décembre 2026**.

## 1. Tracés ZTL

Les polygones de `ztl.geojson` proviennent de services publics municipaux. Les coordonnées ont seulement été arrondies à cinq décimales et les doublons consécutifs supprimés. Les propriétés utiles (ville, nom, source et licence) ont été ajoutées.

| Ville | Source et extraction | Contenu intégré | Licence / attribution |
|---|---|---|---|
| Florence | [Dataset « ZTL diurna » — Comune di Firenze](https://opendata.comune.fi.it/page_dataset_show?id=9257a75e-3af3-4845-b37d-1540be29115a) · [GeoJSON source](https://datigis.comune.fi.it/json/ztl_diurna.json) | Secteurs diurnes A, B et O | Comune di Firenze, **CC BY 4.0** |
| Bologne | [Dataset « Zona a traffico limitato »](https://opendata.comune.bologna.it/explore/dataset/zona-a-traffico-limitato/) · [Export GeoJSON](https://opendata.comune.bologna.it/api/explore/v2.1/catalog/datasets/zona-a-traffico-limitato/exports/geojson) | 14 entités du dataset communal | Comune di Bologna, données ouvertes municipales |
| Pise | [Couche ArcGIS « Aree pedonali e limitazioni al traffico »](https://sit.comune.pisa.it/arcgis/rest/services/PSI/MapServer/33) | Uniquement les entités `zona a traffico limitato` : ZTL Nord et Sud | Comune di Pisa, données ouvertes municipales |
| Lucques | [Couche ArcGIS « ZTL »](https://sit.comune.lucca.it/arcgis/rest/services/base/ztl/MapServer/2) | Secteurs A, B et C, dont la zone piétonne | Comune di Lucca, données ouvertes municipales |
| Gênes | [Dataset « Zone a traffico limitato »](https://dati.comune.genova.it/dataset/zone-a-traffico-limitato) · [GeoJSON source](https://opendatacomunegenova.s3.eu-south-1.amazonaws.com/risorse/Zone_traffico_limitato.geojson) | 75 entités de type `ZTL` | Comune di Genova, **CC BY 4.0** |
| Asti | [Carte municipale ZTL / ZTM, juin 2025](https://www.comune.asti.it/amministrazione/documenti-dati/documenti/mappa-ztl-ztm-aggiornata-al-01062025) | Lien officiel seulement ; aucun polygone intégré | Città di Asti |

Pages réglementaires complémentaires :

- [Florence — Zone Traffico Limitato](https://mobilita.comune.fi.it/muoversi/muoversi/ztl.html)
- [Bologne — Zona traffico limitato](https://www.comune.bologna.it/servizi-informazioni/zona-traffico-limitato-ztl)
- [Pise — Informations ZTL](https://mobilita.pisamo.net/ztl/)
- [Lucques — Argument ZTL](https://www.comune.lucca.it/argomento/ztl/)

**Avertissement :** ces tracés sont informatifs. Ils ne donnent aucun droit de circulation ou de stationnement. Les arrêtés en vigueur, horaires, permissions et panneaux sur place priment toujours. Les données doivent être revérifiées avant chaque déplacement en voiture.

## 2. Photos des villes

Les images ont été recadrées au format 1000 × 675 px et compressées pour la PWA. Lorsqu’une licence share-alike l’exige, l’adaptation recadrée est proposée sous la même licence que la photo source.

| Fichier local | Auteur | Licence | Source |
|---|---|---|---|
| `assets/images/florence.jpg` | Tim D | [Unsplash License](https://unsplash.com/license) | [Photo du Duomo de Florence](https://unsplash.com/photos/O77lJxTsMjA) · [image source](https://images.unsplash.com/photo-1759490662832-06669ae1d9b7) |
| `assets/images/asti.jpg` | Maltoni Elio | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | [Wikimedia Commons — IL_DUOMO_._Asti.jpg](https://commons.wikimedia.org/wiki/File:IL_DUOMO_._Asti.jpg) |
| `assets/images/bologna.jpg` | Fabio Ciminelli | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons — Torri di Bologna](https://commons.wikimedia.org/wiki/File:Torri_di_Bologna,_Bologna.jpg) |
| `assets/images/pisa.jpg` | Arne Müseler | [CC BY-SA 3.0 de](https://creativecommons.org/licenses/by-sa/3.0/de/deed.en) | [Wikimedia Commons — Italy_-_Pisa.jpg](https://commons.wikimedia.org/wiki/File:Italy_-_Pisa.jpg) |
| `assets/images/lucca.jpg` | Arne Müseler | [CC BY-SA 3.0 de](https://creativecommons.org/licenses/by-sa/3.0/de/deed.en) | [Wikimedia Commons — Italy_-_Lucca_-_2.jpg](https://commons.wikimedia.org/wiki/File:Italy_-_Lucca_-_2.jpg) |
| `assets/images/genoa.jpg` | Julian Lupyan | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) | [Wikimedia Commons — Piazza de Ferrari, Genoa](https://commons.wikimedia.org/wiki/File:Piazza_de_Ferrari,_Genoa.jpg) |
| `assets/images/meylan.jpg` | Milky | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | [Wikimedia Commons — Avenue de Verdun, Meylan](https://commons.wikimedia.org/wiki/File:Avenue_de_Verdun_-_Meylan.JPG) |
| `assets/images/rumilly.jpg` | Oxxo | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | [Wikimedia Commons — Hôtel de ville de Rumilly](https://commons.wikimedia.org/wiki/File:Rumilly_-_H%C3%B4tel_de_ville.jpg) |

Images dérivées pour les énigmes, avec crédit également visible dans l’interface :

- `assets/puzzles/photo-jour-2.jpg` : recadrage 4:3 de `bologna.jpg`, **Fabio Ciminelli**, **CC BY-SA 4.0**, [source Wikimedia](https://commons.wikimedia.org/wiki/File:Torri_di_Bologna,_Bologna.jpg).
- `assets/puzzles/puzzle-jour-5.jpg` : adaptation carrée avec fond flou de [Italy - Pisa - Leaning Tower.jpg](https://commons.wikimedia.org/wiki/File:Italy_-_Pisa_-_Leaning_Tower.jpg), **Photo/Map: Arne Müseler / arne-mueseler.com / CC-BY-SA-3.0**, [licence](https://creativecommons.org/licenses/by-sa/3.0/de/deed.de). La page source signale aussi les règles italiennes patrimoniales applicables aux reproductions ; cet usage Via est personnel et non commercial.

La maquette `.jfif` fournie sert uniquement de référence visuelle locale ; elle n’est pas publiée dans l’application.

## 3. Coordonnées et géocodage

- Les coordonnées initiales des étapes et hébergements ont été préparées avec [Nominatim](https://nominatim.openstreetmap.org/), puis regroupées dans `data.js`.
- **La Dimora del Viandante** : l’adresse Via Dante 1, 14037 Portacomaro AT et les coordonnées **44.957576, 8.258213** proviennent de la [page Contact officielle du B&B](https://www.ladimoradelviandante.it/contatti.html), qui contient aussi sa carte et son lien Google Maps. Le site officiel est [ladimoradelviandante.it](https://www.ladimoradelviandante.it/).
- **Arrivée à Meylan** : l’adresse exacte fournie est « 2 Rue Saint-Vincent Porte la Tine, 38240 Meylan ». [Nominatim](https://nominatim.openstreetmap.org/) retourne la rue (`way 282544308`) et son centroïde **45.2132728, 5.7870235**, mais pas le numéro 2. Ce point est donc seulement un repère cartographique approximatif, signalé dans Via. Les calculs Routes et les liens de navigation utilisent `routeAddress` / `navigationAddress` avec l’adresse exacte, pas une prétendue géolocalisation du numéro.
- Données sous-jacentes : © les contributeurs d’[OpenStreetMap](https://www.openstreetmap.org/copyright), disponibles sous [ODbL](https://opendb.org/odbl/).
- Lors de l’ajout d’une wishlist sans coordonnées, une recherche Nominatim peut être effectuée en ligne. L’adresse reste utilisable avec Google Maps même si cette recherche échoue.
- La position GPS du téléphone n’est enregistrée que lorsque l’utilisateur demande explicitement un repère de stationnement ou l’utilise pour une wishlist. La météo utilise aussi la position à la demande.

## 4. Billets et QR codes

Les quatre PDF fournis localement ont été rendus en image, puis les QR codes ont été **décodés et revérifiés** avec `jsQR`. Les images affichées dans `assets/tickets/` sont des recadrages des QR originaux avec leur zone blanche ; elles ne sont pas des QR régénérés à partir d’une référence.

- Brunelleschi Pass : deux QR distincts, un par titulaire.
- Cappelle Medicee : deux PDF et deux QR distincts, pour Gustave et Chloé, avec le même créneau du 31 décembre 2026 à 10:00–10:15.
- Anomalies source signalées dans l’app : le bloc « User Information » du Brunelleschi Pass de Chloé indique Chloé PERIER-MUZET, tandis qu’une ligne produit reprend le nom Gustave ROBERT. Le second PDF des Cappelle Medicee indique Chloé comme titulaire, mais son bloc client mentionne Gustave Robert. Les documents originaux doivent être vérifiés.
- Les PDF complets sont exclus du dépôt par `.gitignore` afin de limiter la publication de données personnelles. Les QR statiques restent néanmoins **publics** sur GitHub Pages : ne pas y ajouter de pièces d’identité ou de documents véhicule.

## 5. Incontournables et restaurants

### Incontournables

La sélection éditoriale est limitée à trois lieux emblématiques par ville étape dans `data.js`. Sources institutionnelles notamment consultées :

- [Comune di San Salvatore Monferrato — San Salvatore la Porta del Monferrato](https://www.comune.sansalvatoremonferrato.al.it/vivere_il_comune/luoghi/luogo_17.html) : Torre Paleologa, Torre civica Campanone, centro storico et églises.
- [Office de tourisme de Florence — Piazzale Michelangelo](https://tour.florence.it/florence/what-to-see/details/piazzale-michelangelo) et [Opera di Santa Maria del Fiore](https://duomo.firenze.it/).
- [Visit Tuscany — Dix incontournables à Florence](https://www.visittuscany.com/en/ideas/10-things-to-do-in-florence/).

Les autres suggestions reprennent des monuments et quartiers emblématiques connus. Les accès, horaires et éventuelles fermetures pour travaux doivent être revérifiés sur les sites officiels avant la visite.

### Restaurants

La sélection de secours a été préparée le **21 décembre 2026** à partir des pages publiques Google Maps avec des recherches « restaurants pas chers » pour San Salvatore Monferrato, Asti, Bologne, Florence, Pise, Lucques et Gênes. Meylan est le lieu d’arrivée final et ne reçoit ni incontournables ni restaurants. Seules des adresses affichant **4,5/5 ou plus** ont été retenues. Les noms, notes et adresses sont dans `data.js` ; chaque carte de l’application possède un lien Google Maps de revérification.

Cette sélection est un **secours daté**, pas une prétendue réponse Places en direct. Les notes, prix, horaires et la qualité perçue du rapport qualité-prix peuvent changer.

Le mode direct utilise [Google Places — Text Search](https://developers.google.com/maps/documentation/places/web-service/search-text) **via le relais privé** `proxy/worker.mjs`, avec `minRating: 4.5`, le type `restaurant`, les prix `INEXPENSIVE`/`MODERATE` et l’exclusion des établissements définitivement fermés. La requête cible explicitement les **restaurants italiens, traditionnels, typiques et locaux**.

Le Worker et le navigateur appliquent ensuite une double validation sur le nom, le type affiché et les types Google : seuls les indices italiens, traditionnels, locaux ou régionaux sont acceptés. Fast-food et cuisines étrangères sont exclus, y compris lorsqu’un indice italien est également présent. Un simple libellé « Restaurant » sans autre indice ne suffit pas. Le filtrage précède le tri par note, tarif et nombre d’avis, puis la limite à trois adresses. Le cache `via.restaurants.v5` invalide les anciennes sélections ; toute complétion par le secours éditorial local est signalée.

Les tests réels du **26 décembre 2026** ont retourné trois adresses éligibles dans chacune des sept villes étapes. Exemples obtenus : Trattoria Vecchia Griglia et Casa Alfredo - Cucina Toscana à Florence, Trattoria Da Stelio à Pise, La Cucina di Sonia à Gênes, Il Portico di San Donato à Bologne, Restaurant Campanarò à Asti et Osteria la Dritta à Lucques. Ces résultats restent à revérifier sur Google Maps avant le déplacement.

## 6. Urgences et informations pratiques

- [Italia.it — informations pratiques et numéros d’urgence](https://www.italia.it/) — la page « Numeri di emergenza e assistenza » est liée directement dans le guide de l’application.
- [Protection civile italienne — Emergencies](https://domande-risposte.protezionecivile.gov.it/en/approfondimento/emergencies/)

Numéros affichés : 112 (urgence européenne), 118 (secours médical), 115 (pompiers), 113 (police), 1530 (secours en mer). Le déploiement du 112 n’étant pas uniforme en Italie, les anciens numéros restent présentés.

Le **Mot du jour** réutilise les expressions italiennes et leurs traductions de `data.js`, sans service externe. Son bouton circulaire affiche l’expression suivante parmi 13 choix ; la sélection est conservée localement pour la date courante et reste utilisable hors ligne.

## 7. Services en ligne

- Météo : [Open-Meteo](https://open-meteo.com/), sans clé, uniquement à la demande ; la dernière réponse est mise en cache dans localStorage.
- Carte : [Leaflet 1.9.4](https://leafletjs.com/) est servi localement avec sa [licence BSD-2-Clause](../vendor/leaflet/LICENSE). Les tuiles proviennent d’[OpenStreetMap](https://www.openstreetmap.org/copyright) et l’attribution est visible sur la carte. Cette migration sans clé conserve les marqueurs, le GPS, les polylignes et les polygones ZTL. Les liens Google Maps externes restent utilisables sans clé intégrée. Les boutons **Maps** des hébergements utilisent une recherche de localisation sans origine ni calcul d’itinéraire.
- Trafic et distance : [Routes API — ComputeRoutes](https://developers.google.com/maps/documentation/routes/reference/rest/v2/TopLevel/computeRoutes) et [routes plus courtes](https://developers.google.com/maps/documentation/routes/shorter-distance-routes). Le navigateur appelle uniquement `google.js`, qui contacte le relais privé configuré dans `googleProxyUrl`. Le Worker ajoute le secret serveur et demande `TRAFFIC_AWARE_OPTIMAL` et `SHORTER_DISTANCE`, sans réorganiser les étapes. Les tests simulés valident le choix de **180 km contre 200 km** et l’adresse exacte de Meylan. Le Worker est déployé sur `https://via-google-proxy.via-gustaverobert.workers.dev` avec le secret Cloudflare. Les appels réels du **25 décembre 2026** ont donné **404,306 km** pour Florence → Pise → Lucques → Gênes → Portacomaro et **290,353 km** pour Portacomaro → Meylan, tous deux avec `shortest: true` et `traffic: true`. Le CORS HTTPS a répondu **204** après propagation du nouveau sous-domaine.
- Restaurants : [Places API (New) — SearchText](https://developers.google.com/maps/documentation/places/web-service/search-text), appelée uniquement via le Worker. Le test réel du 25 décembre 2026 avait donné trois adresses à Florence : Osteria San Simone (4,9), Locanda de' Medici (4,9) et Trattoria del Pennello (4,8). Après le ciblage italien/local du 26 décembre 2026, trois adresses éligibles ont été obtenues dans chacune des sept villes étapes. La sélection de secours documentée reste affichée si le relais est indisponible, si Google refuse la requête ou si les résultats ne satisfont pas les filtres.
- Photos et album iCloud : [Web Share API](https://developer.apple.com/videos/play/wwdc2019/518/) ouvre la feuille native à la suite d’un toucher. [L’assistance Apple](https://support.apple.com/fr-fr/guide/iphone/iph10caf6f49/ios) documente l’ajout manuel à un album partagé. Safari ne peut pas écrire directement dans Photos ou dans « Chic & Gueux » : Via conserve une copie IndexedDB et propose Partager, puis les instructions Photos ou un raccourci iOS optionnel.
- Navigation : [Waze Deep Links](https://developers.google.com/waze/deeplinks), avec une destination par lien. Waze ne reçoit pas automatiquement toute la suite d’étapes.
- Traduction : [MyMemory — spécifications API](https://mymemory.translated.net/doc/spec.php) et [limites d’usage](https://mymemory.translated.net/doc/usagelimits.php). Le texte italien est transmis à MyMemory ; un test réel italien → français a réussi le 21 décembre 2026.
- OCR : [Tesseract.js](https://tesseract.projectnaptha.com/) et [documentation API](https://github.com/naptha/tesseract.js/blob/master/docs/api.md). La bibliothèque et le modèle [Tessdata Best italien](https://github.com/tesseract-ocr/tessdata_best) sont chargés depuis leurs CDN au premier usage (environ 7 Mo compressés). La photo est normalisée localement : orientation EXIF, taille maximale 2000 px, niveaux de gris avec étirement du contraste, puis seconde passe couleur/texte dispersé si nécessaire. Un contrôle de confiance, de caractères et de vocabulaire italien bloque la traduction automatique des résultats douteux. Sur le menu italien incliné et texturé du test réel, tout le texte a été reconnu exactement avec **95 % de confiance**, y compris « Il conto, per favore ». Un texte absurde a été bloqué avant MyMemory, puis la correction manuelle a été traduite avec succès.
- Sécurité des clés : [recommandations Google Maps Platform](https://developers.google.com/maps/api-security-best-practices). Aucune clé Google n’est nécessaire dans le navigateur. Le relais privé impose une limitation Durable Object de 12 requêtes par minute et 72 par heure et par empreinte d’IP, avec refus si cette protection est absente. Le scanner `scripts/check-secrets.cjs` et la GitHub Action bloquent les clés détectées dans les fichiers suivis ou non ignorés. L’unique ancienne clé trouvée dans l’historique, empreinte `6dd201df8781`, a été révoquée le 25 décembre 2026 et est refusée avec `API_KEY_INVALID`. Sa chaîne demeure dans Git mais est inutilisable ; la purger nécessiterait une réécriture séparée de l’historique.
- Aucun CDN JavaScript n’est requis pour le noyau de l’application, Leaflet, les QR, les énigmes ou les secours hors ligne. Les CDN Tesseract/Tessdata sont uniquement sollicités pour la fonction photo en ligne.

## 8. Énigmes et verrou anti-spoiler

- Les six configurations sont dans `puzzles.js` ; les cinq formats et la variante du sixième jour sont jouables hors ligne avec leurs images locales. Les réponses acceptées sont comparées après normalisation à des empreintes FNV-1a non cryptographiques, afin d’éviter une divulgation immédiate dans l’interface.
- Les profils, pièces du puzzle, indices, tentatives et scores sont stockés dans `localStorage` sous `via.enigmes.v1`. Il n’y a aucune synchronisation entre appareils.
- Le verrou filtre l’interface des onglets Étape du jour, Billets, Carte, Guide ainsi que la wishlist et le carnet de Souvenirs. Les documents personnels, les urgences, la traduction et les photos locales restent accessibles. **Ce n’est pas une protection cryptographique** : le code source public contient les données du voyage et une personne technique peut les consulter. Le mode est conçu pour éviter les spoilers pendant le jeu, pas pour protéger des secrets.

## 9. Stockage local et confidentialité

- La base IndexedDB `via-travel-v2` passe en version 2 : le magasin `documents` existant est préservé et un magasin `photos` est ajouté. Les fichiers et images y sont conservés sans chiffrement ni synchronisation. Les URL `blob:` servent seulement à les afficher dans le navigateur.
- Les photos sont copiées dans Via après une sélection explicite. Leur envoi vers Photos, un album iCloud ou un raccourci part toujours de la feuille de partage iOS déclenchée par l’utilisateur. Via ne peut pas confirmer qu’une copie a réellement été ajoutée à « Chic & Gueux ».
- La suppression d’une photo dans Via ne supprime pas les copies déjà placées dans Photos ou dans iCloud ; l’avertissement de suppression le précise.
- Stationnement, wishlist, notes, profils et scores utilisent localStorage. Le prénom de la salutation est demandé à la première ouverture puis enregistré séparément sous `via.userName.v1`, car Safari ne communique pas le nom du propriétaire de l’iPhone. « buongiorno » reste en minuscules et la salutation est modifiable par un toucher. Le choix du Mot du jour est enregistré sous `via.wordOfDay.v1` avec la date courante. L’ancienne checklist n’est plus chargée ni affichée. Les documents et photos restent accessibles hors ligne, sans compte ni synchronisation.
- `config.js` ne contient que l’URL non sensible du relais ; le prénom de la salutation reste uniquement dans le stockage local de chaque appareil. Les fichiers `.env`, `.pem`, `.key`, `config.local.js`, `secrets/` et `proxy/.dev.vars` sont exclus par `.gitignore`.
