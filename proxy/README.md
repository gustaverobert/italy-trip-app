# Relais privé Google Routes & Places

Ce Worker Cloudflare conserve la clé Google **uniquement côté serveur**. Le navigateur envoie seulement les étapes ou la ville au Worker ; celui-ci ajoute la clé dans l’en-tête `X-Goog-Api-Key` puis retourne uniquement les données nécessaires à Via.

```text
Safari / Via  →  Worker HTTPS  →  Google Routes / Places
                  ↑
        secret GOOGLE_MAPS_API_KEY
        jamais présent dans GitHub Pages
```

La carte interactive utilise Leaflet/OpenStreetMap sans clé. Les liens Google Maps et Waze restent des liens externes sans clé intégrée.

## 1. Préparer Google Cloud

1. Activer **Routes API** et **Places API (New)** dans le projet associé à la clé, avec la facturation.
2. Utiliser une clé réservée au serveur, distincte de toute clé navigateur.
3. Dans les restrictions d’API, autoriser uniquement Routes API et Places API (New).
4. Si la plateforme de déploiement fournit des adresses IP sortantes stables, ajouter une restriction IP adaptée. Ne pas inventer une plage IP.
5. Configurer des alertes de facturation, des quotas et une surveillance d’utilisation. Révoquer toute ancienne clé encore présente dans l’historique public.

## 2. Déployer le Worker

Depuis ce dossier, avec un compte Cloudflare et Node.js :

```bash
npx wrangler@latest login
npx wrangler@latest deploy
npx wrangler@latest secret put GOOGLE_MAPS_API_KEY
```

Le déploiement crée le Worker et la migration `v1` du Durable Object de limitation. La commande `secret put` demande ensuite la clé de manière interactive. **Ne pas la mettre dans la commande, dans `wrangler.toml`, dans `.dev.vars` commité, dans `config.js` ou dans un message Git.** Le fichier `proxy/.dev.vars` est ignoré par Git pour le développement local uniquement. Tant que le secret n’est pas enregistré, le Worker refuse les appels sans exposer de clé.

Le nom du Worker est dans `wrangler.toml`. Modifier `ALLOWED_ORIGIN` si le domaine change. L’origine attendue est `https://gustaverobert.github.io`, sans chemin.

## 3. Connecter Via

Après le déploiement, copier l’URL HTTPS du Worker dans la propriété non sensible `googleProxyUrl` de `../config.js`, par exemple sous la forme `https://via-google-proxy.compte.workers.dev`, puis publier ce seul changement d’URL. **Ne jamais copier la clé dans cette propriété.**

Dans Via, utiliser ensuite **Réessayer** sur le trajet et **Actualiser la sélection** sur les restaurants. Les réponses sont mises en cache dix minutes pour les routes et six heures pour les restaurants sous `via.restaurants.v5`.

La recherche Places cible les restaurants **italiens, traditionnels, typiques et locaux**. Avant le tri et la limite à trois résultats, le Worker exige un indice italien/local dans le nom, le type affiché ou les types Google. Il exclut le fast-food, les cuisines étrangères et les libellés génériques sans indice pertinent ; une exclusion explicite prime sur un indice italien. Le navigateur répète ce contrôle et le secours éditorial local complète les résultats si nécessaire.

## Sécurité et limites

- Le Worker valide l’origine, la méthode, le type JSON, la taille de la charge, les coordonnées, les adresses et les paramètres envoyés à Google. Il ne renvoie ni clé ni en-tête sensible et ne journalise pas les réponses Google.
- **CORS n’est pas une authentification** : un client non navigateur peut falsifier un en-tête Origin. Un Durable Object limite donc chaque IP à **12 requêtes par minute et 72 par heure**, avec une empreinte SHA-256 au lieu de l’IP en clair. `RATE_LIMIT_REQUIRED=true` impose un refus si cette protection est absente. Cette limite réduit les abus mais ne remplace ni Cloudflare Access/App Check contre les réseaux de bots, ni les quotas et alertes Google Cloud. La facturation Durable Objects éventuelle dépend de l’offre du compte.
- Le secret doit être renouvelé s’il a été exposé. Retirer une clé d’un fichier récent ne l’efface pas de l’historique Git.
- Le scanner à la racine vérifie les fichiers suivis et non ignorés : `node scripts/check-secrets.cjs`. La GitHub Action exécute aussi ce contrôle à chaque push et pull request.

## Tests locaux sans clé réelle

```bash
node --test proxy/worker.test.mjs
```

Les tests simulent Google avec une valeur factice et vérifient notamment l’ordre des étapes, l’adresse exacte de Meylan, le choix de la distance minimale, les filtres Places italiens/locaux et les exclusions fast-food/chinois/sushi/libanais/grec/français, CORS et l’absence de secret dans les réponses.
