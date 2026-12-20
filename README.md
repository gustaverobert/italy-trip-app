# Via — carnet de voyage

Application web progressive (PWA) optimisée iPhone, pensée comme un carnet de voyage italien. Aucune installation, aucun build, hébergeable sur GitHub Pages. Ajoutez-la à l’écran d’accueil depuis Safari pour une expérience type application native.

## Aperçu des fonctions (4 onglets)

- **Aujourd’hui** : programme du jour, photo emblématique selon la ville, météo locale (Open-Meteo, liée à votre position GPS), repère de stationnement, budget et accès rapide aux billets.
- **Billets** : QR codes générés directement dans l’app pour les pass musées (Brunelleschi, Cappelle Medicee), documents personnels enregistrés hors ligne (IndexedDB), et liste des hébergements avec liens de réservation.
- **Carte** : carte Google Maps centrée sur l’étape du jour, bouton de centrage GPS sur votre position réelle, étapes et adresses, ouverture du trajet dans Plans (Apple).
- **Guide** : expressions italiennes, traduction italien → français (MyMemory), reconnaissance de texte par photo (OCR Tesseract.js), checklist, notes de voyage et wishlist.

## Corrections apportées dans cette version

- **Interface refondue** : design épuré, moderne et ergonomique (polices système iOS, cartes arrondies, ombres douces, palette vert/sable, barre de navigation inférieure optimisée pouce).
- **Fonctions redondantes supprimées** : l’onglet Aujourd’hui n’affiche plus d’iframe carte dupliquée ; la carte dédiée se trouve uniquement dans l’onglet Carte. Les étapes, sélecteurs de journée et hébergements sont partagés sans duplication.
- **Géolocalisation Google Maps corrigée** : la carte est désormais centrée sur les coordonnées de destination (ou sur votre position GPS après autorisation) au lieu d’une simple requête de recherche.
- **QR codes corrigés** : génération côté client (bibliothèque QRCode), plus d’images manquantes ; les codes s’affichent correctement pour chaque pass musée.
- **Chemins des documents corrigés** : les PDF sont référencés à la racine (plus de dossier `assets/` manquant).
- **PWA iOS** : `apple-touch-icon`, `apple-mobile-web-app-capable`, thème de couleur, service worker hors ligne et icônes 180/192/512 px.

## Publier sur GitHub Pages

1. Créez un dépôt GitHub et ajoutez le contenu de ce dossier à sa racine.
2. Dans **Settings → Pages**, choisissez **Deploy from a branch**, branche `main`, dossier `/ (root)`.
3. Ouvrez l’URL HTTPS dans Safari sur iPhone, puis **Partager → Sur l’écran d’accueil**.
4. Après chaque mise à jour, retirez l’ancien raccourci, rechargez Safari et ajoutez à nouveau la page (iOS met en cache l’ancienne coquille).

## Données du voyage

28 décembre 2026 – 2 janvier 2027 :
- 28/12 : Rumilly → Asti · B&B Villa Rosazza
- 29/12 : Asti → Bologne · Villa Primodì
- 30/12 : Bologne → Florence · BOB W Santa Croce Florence
- 31/12 : Florence (réveillon) · BOB W Santa Croce Florence
- 01/01 : Florence → Pise → Lucques → Gênes · hébergement à définir
- 02/01 : Gênes → Meylan

Les dates, liens et adresses sont à vérifier sur vos réservations réelles avant le départ.

## Données et confidentialité

- Météo : API publique Open-Meteo (aucune clé requise), actualisation au clic, nécessite Internet.
- Cartes : Google Maps en iframe publique (sans clé API Platform). Vérifiez circulation et signalisation ZTL sur place.
- Traduction : MyMemory gratuit ; le texte saisi est transmis à leur API. Ne pas envoyer de données sensibles.
- OCR : Tesseract.js chargé depuis jsDelivr ; Internet requis à la première utilisation.
- Billets, notes, checklist, budget et stationnement restent dans le stockage de ce navigateur, sans chiffrement ni synchronisation. Prévoir une sauvegarde.

## Développement

Fichier unique `index.html` (HTML + CSS + JS), `sw.js` pour le service worker hors ligne, `manifest.webmanifest` pour l’installation PWA. Aucun framework ni dépendance à installer localement.