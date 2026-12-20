# Sources, licences et notes de données — Via

Dernière vérification documentaire : **20 décembre 2026**.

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

La maquette `.jfif` fournie sert uniquement de référence visuelle locale ; elle n’est pas publiée dans l’application.

## 3. Coordonnées et géocodage

- Les coordonnées initiales des étapes et hébergements ont été préparées avec [Nominatim](https://nominatim.openstreetmap.org/), puis regroupées dans `data.js`.
- Données sous-jacentes : © les contributeurs d’[OpenStreetMap](https://www.openstreetmap.org/copyright), disponibles sous [ODbL](https://opendb.org/odbl/).
- Lors de l’ajout d’une wishlist sans coordonnées, une recherche Nominatim peut être effectuée en ligne. L’adresse reste utilisable avec Google Maps même si cette recherche échoue.
- La position GPS du téléphone n’est enregistrée que lorsque l’utilisateur demande explicitement un repère de stationnement ou l’utilise pour une wishlist. La météo utilise aussi la position à la demande.

## 4. Billets et QR codes

Les trois PDF fournis localement ont été rendus en image, puis les QR codes ont été **décodés et revérifiés** avec `jsQR`. Les images affichées dans `assets/tickets/` sont des recadrages des QR originaux avec leur zone blanche ; elles ne sont pas des QR régénérés à partir d’une référence.

- Brunelleschi Pass : deux QR distincts, un par titulaire.
- Cappelle Medicee : un QR et un seul billet nominatif confirmés par le PDF fourni.
- Anomalie source signalée dans l’app : le bloc « User Information » du PDF de Chloé indique Chloé PERIER-MUZET, tandis qu’une ligne produit reprend le nom Gustave ROBERT. Le document original doit être vérifié.
- Les PDF complets sont exclus du dépôt par `.gitignore` afin de limiter la publication de données personnelles. Les QR statique restent néanmoins **publics** sur GitHub Pages : ne pas y ajouter de pièces d’identité ou de documents véhicule.

## 5. Urgences et informations pratiques

- [Italia.it — informations pratiques et numéros d’urgence](https://www.italia.it/) — la page « Numeri di emergenza e assistenza » est liée directement dans le guide de l’application.
- [Protection civile italienne — Emergencies](https://domande-risposte.protezionecivile.gov.it/en/approfondimento/emergencies/)

Numéros affichés : 112 (urgence européenne), 118 (secours médical), 115 (pompiers), 113 (police), 1530 (secours en mer). Le déploiement du 112 n’étant pas uniforme en Italie, les anciens numéros restent présentés.

## 6. Services en ligne

- Météo : [Open-Meteo](https://open-meteo.com/), sans clé, uniquement à la demande ; la dernière réponse est mise en cache dans localStorage.
- Carte et itinéraires : [Google Maps](https://www.google.com/maps/). Le mode sans clé utilise une iframe Google Maps ; les calques personnalisés nécessitent Maps JavaScript API et une clé restreinte.
- Aucun CDN JavaScript n’est requis pour le noyau de l’application ou les QR codes hors ligne.
