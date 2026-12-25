/* Données du voyage — modifier ce fichier pour personnaliser le carnet. */
window.VIA_DATA = {
  trip: {
    name: "Italie en liberté",
    start: "2026-12-28",
    end: "2027-01-02",
    dateRange: "28 décembre 2026 — 2 janvier 2027"
  },

  places: {
    rumilly: {
      name: "Rumilly", city: "Rumilly", image: "rumilly",
      address: "Rumilly, Haute-Savoie, France", lat: 45.8672156, lng: 5.9425679
    },
    asti: {
      name: "Asti · centre historique", city: "Asti", image: "asti",
      address: "Asti, Piemonte, Italie", lat: 44.8260126, lng: 8.2026863
    },
    bologna: {
      name: "Bologne · centre historique", city: "Bologne", image: "bologna",
      address: "Piazza Maggiore, Bologna, Italie", lat: 44.4938203, lng: 11.3426327
    },
    florence: {
      name: "Florence · Duomo", city: "Florence", image: "florence",
      address: "Piazza del Duomo, Firenze, Italie", lat: 43.7731014, lng: 11.2554774
    },
    cappelle: {
      name: "Cappelle Medicee", city: "Florence", image: "florence",
      address: "Piazza di Madonna degli Aldobrandini 6, Firenze, Italie", lat: 43.7750224, lng: 11.2533742
    },
    pisa: {
      name: "Pise · Piazza dei Miracoli", city: "Pise", image: "pisa",
      address: "Piazza del Duomo, Pisa, Italie", lat: 43.7230859, lng: 10.3953210
    },
    lucca: {
      name: "Lucques · Piazza Napoleone", city: "Lucques", image: "lucca",
      address: "Piazza Napoleone, Lucca, Italie", lat: 43.8413101, lng: 10.5024855
    },
    genoa: {
      name: "Gênes · Porto Antico", city: "Gênes", image: "genoa",
      address: "Porto Antico, Genova, Italie", lat: 44.4085050, lng: 8.9239288
    },
    meylan: {
      name: "Meylan · arrivée finale", city: "Meylan", image: "meylan",
      address: "2 Rue Saint-Vincent Porte la Tine, 38240 Meylan, France",
      navigationAddress: "2 Rue Saint-Vincent Porte la Tine, 38240 Meylan, France",
      routeAddress: "2 Rue Saint-Vincent Porte la Tine, 38240 Meylan, France",
      lat: 45.2132728, lng: 5.7870235,
      locationNote: "Repère approximatif au centroïde de la rue ; la navigation utilise l’adresse exacte du numéro 2."
    },
    "dimora-del-viandante": {
      name: "La Dimora del Viandante", city: "Portacomaro", image: "asti",
      address: "Via Dante Alighieri 1, 14037 Portacomaro AT, Italie",
      lat: 44.957576, lng: 8.258213
    },
    "villa-rosazza": {
      name: "B&B Villa Rosazza", city: "San Salvatore Monferrato", image: "asti",
      address: "Via Maggiore Frascarolo 40, 15046 San Salvatore Monferrato AL, Italie",
      lat: 44.9983641, lng: 8.5583169
    },
    "villa-primodi": {
      name: "Villa Primodì", city: "Bologne", image: "bologna",
      address: "Via Clemente Primodì 16, 40138 Bologna, Italie",
      lat: 44.4884912, lng: 11.3636628
    },
    "bob-florence": {
      name: "BOB W Santa Croce Florence", city: "Florence", image: "florence",
      address: "Lungarno della Zecca Vecchia 26, 50122 Firenze, Italie",
      lat: 43.7665383, lng: 11.2645483
    }
  },

  stays: [
    {
      id: "villa-rosazza", placeId: "villa-rosazza", night: "Nuit du 28 au 29 décembre",
      url: "https://sites.google.com/view/bbvillarosazza", status: "vérifiée"
    },
    {
      id: "villa-primodi", placeId: "villa-primodi", night: "Nuit du 29 au 30 décembre",
      url: "https://fr.airbnb.ch/rooms/1601541235413588539", status: "à vérifier"
    },
    {
      id: "bob-florence", placeId: "bob-florence", night: "Nuits du 30 au 31 décembre et du 31 décembre au 1er janvier",
      url: "https://www.booking.com/hotel/it/bob-w-santa-croce-florence.fr.html", status: "à vérifier"
    },
    {
      id: "dimora-del-viandante", placeId: "dimora-del-viandante", night: "Nuit du 1er au 2 janvier",
      url: "https://www.ladimoradelviandante.it/", status: "adresse vérifiée"
    }
  ],

  days: [
    {
      date: "2026-12-28", short: "28 déc.", label: "lundi 28 décembre", title: "Rumilly → Asti",
      image: "asti", stopIds: ["rumilly", "asti"], routeIds: ["rumilly", "villa-rosazza"],
      exploreCities: ["San Salvatore Monferrato", "Asti"], stayId: "villa-rosazza",
      schedule: [
        { time: "", title: "Départ de Rumilly", detail: "Route vers le Piémont · horaire à confirmer", placeId: "rumilly", type: "route" },
        { time: "", title: "Installation à Villa Rosazza", detail: "Adresse vérifiée à San Salvatore Monferrato", placeId: "villa-rosazza", type: "stay" }
      ]
    },
    {
      date: "2026-12-29", short: "29 déc.", label: "mardi 29 décembre", title: "Asti → Bologne",
      image: "bologna", stopIds: ["asti", "bologna"], routeIds: ["villa-rosazza", "villa-primodi"],
      exploreCities: ["Bologne"], stayId: "villa-primodi",
      schedule: [
        { time: "", title: "Départ vers Bologne", detail: "Point de départ réel à confirmer selon le logement", placeId: "asti", type: "route" },
        { time: "", title: "Arrivée et installation à Villa Primodì", detail: "Arrivée et installation à Bologne", placeId: "villa-primodi", type: "stay" }
      ]
    },
    {
      date: "2026-12-30", short: "30 déc.", label: "mercredi 30 décembre", title: "Bologne → Florence",
      image: "florence", stopIds: ["bologna", "florence"], routeIds: ["villa-primodi", "bob-florence", "florence"],
      exploreCities: ["Florence"], stayId: "bob-florence",
      schedule: [
        { time: "", title: "Bologne → Florence", detail: "Prévoir un parking extérieur et vérifier la ZTL", placeId: "florence", type: "route" },
        { time: "", title: "Installation à BOB W Santa Croce", detail: "Arrivée et installation à Florence", placeId: "bob-florence", type: "stay" },
        { time: "18:00", title: "Montée du Dôme de Brunelleschi", detail: "Rendez-vous ferme à 18 h · Porta della Mandorla · 463 marches", placeId: "florence", type: "ticket", ticketId: "brunelleschi" }
      ]
    },
    {
      date: "2026-12-31", short: "31 déc.", label: "jeudi 31 décembre", title: "Florence & réveillon",
      image: "florence", stopIds: ["cappelle", "florence"], routeIds: [], exploreCities: ["Florence"],
      stayId: "bob-florence", driving: false,
      schedule: [
        { time: "10:00", endTime: "10:15", title: "Cappelle Medicee", detail: "Créneau réservé · billets de Gustave et Chloé", placeId: "cappelle", type: "ticket", ticketId: "cappelle" },
        { time: "", title: "Florence & réveillon", detail: "Programme libre · enregistrez vos adresses dans la wishlist", placeId: "florence", type: "free" }
      ]
    },
    {
      date: "2027-01-01", short: "1er janv.", label: "vendredi 1er janvier", title: "Florence → Pise → Lucques → Gênes → Portacomaro",
      image: "genoa", stopIds: ["florence", "pisa", "lucca", "genoa", "dimora-del-viandante"], routeIds: ["bob-florence", "pisa", "lucca", "genoa", "dimora-del-viandante"],
      exploreCities: ["Pise", "Lucques", "Gênes"], stayId: "dimora-del-viandante",
      schedule: [
        { time: "", title: "Départ de Florence", detail: "Première étape : Pise · horaire à confirmer", placeId: "florence", type: "route" },
        { time: "", title: "Étape à Pise", detail: "Piazza dei Miracoli · durée libre", placeId: "pisa", type: "free" },
        { time: "", title: "Étape à Lucques", detail: "Centre historique · vérifier les accès ZTL", placeId: "lucca", type: "free" },
        { time: "", title: "Étape à Gênes", detail: "Étape intermédiaire flexible · Porto Antico", placeId: "genoa", type: "free" },
        { time: "", title: "Nuit à La Dimora del Viandante", detail: "Étape finale de la journée · installation à Portacomaro", placeId: "dimora-del-viandante", type: "stay" }
      ]
    },
    {
      date: "2027-01-02", short: "2 janv.", label: "samedi 2 janvier", title: "Portacomaro → Meylan",
      image: "meylan", stopIds: ["dimora-del-viandante", "meylan"], routeIds: ["dimora-del-viandante", "meylan"],
      exploreCities: [], stayId: null,
      schedule: [
        { time: "", title: "Départ de La Dimora del Viandante", detail: "Départ de Portacomaro · trajet retour flexible", placeId: "dimora-del-viandante", type: "route" },
        { time: "", title: "Arrivée à Meylan", detail: "2 Rue Saint-Vincent Porte la Tine, 38240 Meylan · fin du voyage", placeId: "meylan", type: "free" }
      ]
    }
  ],

  tickets: [
    {
      id: "brunelleschi", title: "Brunelleschi Pass", subtitle: "Duomo de Florence · 2 titulaires",
      dayDate: "2026-12-30", date: "30 décembre 2026", time: "Montée du Dôme à 18:00 sharp", placeId: "florence",
      validity: "Valable 3 jours calendaires du 30 décembre 2026 au 1er janvier 2027",
      price: "30 € par personne",
      details: [
        "Dôme, campanile, baptistère, musée et Santa Reparata inclus.",
        "Accès au Dôme par la Porta della Mandorla. Montée de 463 marches, sans ascenseur.",
        "Présenter le QR code et une pièce d’identité. Le créneau de montée est fixe."
      ],
      holders: [
        {
          name: "Gustave ROBERT", reference: "12-2421-63-300798081", booking: "87-15NZ1R4T",
          qrValue: "502637903899882588079356", qrImage: "./assets/tickets/brunelleschi-gustave.png"
        },
        {
          name: "Chloé PERIER-MUZET", reference: "12-2421-63-300798080", booking: "87-6654WJ3",
          qrValue: "502637903899882588078333", qrImage: "./assets/tickets/brunelleschi-chloe.png",
          warning: "Le bloc « User Information » du PDF indique Chloé, tandis qu’une ligne produit reprend le nom Gustave. Vérifiez le document original avant le départ."
        }
      ]
    },
    {
      id: "cappelle", title: "Cappelle Medicee", subtitle: "Florence · 2 billets nominatifs",
      dayDate: "2026-12-31", date: "31 décembre 2026", time: "Créneau d’entrée 10:00–10:15", placeId: "cappelle",
      validity: "Une seule entrée par billet, à la date et à l’heure réservées",
      price: "14 € par personne · 28 € pour les 2 billets",
      details: [
        "Billets numériques nominatifs de Gustave ROBERT et Chloé PERIER-MUZET, extraits de deux PDF distincts.",
        "Présenter le QR code sur smartphone ou sur papier. Un justificatif est requis pour un tarif réduit ou gratuit.",
        "Commande 24582426 · Piazza di Madonna degli Aldobrandini 6, Firenze."
      ],
      holders: [
        {
          name: "Gustave ROBERT", reference: "Commande 24582426", booking: "",
          qrValue: "0942690002211000006654", qrImage: "./assets/tickets/cappelle-gustave.png"
        },
        {
          name: "Chloé PERIER-MUZET", reference: "Commande 24582426", booking: "",
          qrValue: "0942690002341000006654", qrImage: "./assets/tickets/cappelle-chloe.png",
          warning: "Le titulaire indiqué est Chloé PERIER-MUZET et le QR est distinct de celui de Gustave. Le bloc client du second PDF mentionne toutefois Gustave Robert : vérifiez le document original avant l’entrée."
        }
      ]
    }
  ],

  highlights: {
    "San Salvatore Monferrato": [
      { name: "Torre Paleologa", detail: "La tour emblématique de 1410 et son point de vue sur le Monferrato." },
      { name: "Torre civica Campanone", detail: "L’autre tour historique, perchée sur la colline opposée." },
      { name: "Centre historique · San Martino et San Siro", detail: "Palazzi signorili et églises des XVe–XVIe siècles." }
    ],
    "Asti": [
      { name: "Cathédrale Santa Maria Assunta", detail: "Le Duomo gothique et ses précieuses œuvres d’art." },
      { name: "Torre Troiana", detail: "Le grand vestige médiéval qui domine le centre d’Asti." },
      { name: "Palazzo Mazzetti", detail: "Palais historique et musée d’art dans le centre ancien." }
    ],
    "Bologne": [
      { name: "Piazza Maggiore & San Petronio", detail: "Le cœur monumental de Bologne et sa basilique immense." },
      { name: "Due Torri", detail: "Asinelli et Garisenda, symboles médiévaux de la ville · accès à revérifier." },
      { name: "Portiques et sanctuaire de San Luca", detail: "La célèbre montée sous les portiques jusqu’à la colline." }
    ],
    "Florence": [
      { name: "Duomo & coupole de Brunelleschi", detail: "Le monument emblématique de Florence et son panorama." },
      { name: "Ponte Vecchio", detail: "Le célèbre pont des orfèvres au-dessus de l’Arno." },
      { name: "Piazzale Michelangelo", detail: "La plus célèbre terrasse panoramique sur Florence." }
    ],
    "Pise": [
      { name: "Piazza dei Miracoli", detail: "La tour penchée, le Duomo et le baptistère réunis." },
      { name: "Santa Maria della Spina", detail: "La petite église gothique au bord de l’Arno." },
      { name: "Borgo Stretto & lungarno", detail: "Rues commerçantes historiques et promenade au fil de l’eau." }
    ],
    "Lucques": [
      { name: "Mura rinascimentali", detail: "Le tour complet des remparts, à pied ou à vélo." },
      { name: "Piazza dell’Anfiteatro", detail: "La place ovale née de l’ancien amphithéâtre romain." },
      { name: "Torre Guinigi", detail: "La tour aux arbres suspendus et sa vue sur les toits." }
    ],
    "Gênes": [
      { name: "Porto Antico", detail: "Le vieux port, son aquarium et sa grande roue panoramique." },
      { name: "Via Garibaldi & Palazzi dei Rolli", detail: "Les somptueux palais inscrits au patrimoine mondial." },
      { name: "San Lorenzo & les caruggi", detail: "La cathédrale rayée et les ruelles médiévales typiques." }
    ]
  },

  restaurantFallbackVerifiedAt: "21 décembre 2026",
  restaurantFallback: {
    "San Salvatore Monferrato": [
      { name: "Villaforte Food & Wine", rating: 4.9, type: "Restaurant italien", address: "Via Giacomo Matteotti, 20" },
      { name: "Pizzeria Forno In Frasca", rating: 4.8, type: "Pizzeria", address: "Via Frascarolo, 18" },
      { name: "Ristorante Olimpia", rating: 4.6, type: "Restaurant italien", address: "Cascina Olimpia, 69" }
    ],
    "Asti": [
      { name: "La Corte Astigiana", rating: 5.0, type: "Restaurant", address: "Piazza Roma, 12" },
      { name: "Restaurant Campanarò", rating: 4.7, type: "Cuisine du Piémont", address: "Corso Vittorio Alfieri, 36" },
      { name: "Osteria della Piazza", rating: 4.7, type: "Restaurant italien", address: "Via Giovanni Giobert, 8" }
    ],
    "Bologne": [
      { name: "Ristorante Mamima", rating: 4.8, type: "Restaurant", address: "Via Lodovico Berti, 15b" },
      { name: "Trattoria di Via Serra", rating: 4.6, type: "Restaurant italien", address: "Via Luigi Serra, 9b" },
      { name: "Sfoglia Rina", rating: 4.5, type: "Restaurant", address: "Via Castiglione, 5/b" }
    ],
    "Florence": [
      { name: "Osteria del Corso", rating: 4.8, type: "Restaurant", address: "Via del Corso, 36r" },
      { name: "Trattoria Giovanni", rating: 4.8, type: "Cuisine traditionnelle", address: "Via Sant’Agostino, 38r" },
      { name: "Dal Vinaio", rating: 4.8, type: "Restaurant italien", address: "Via Vacchereccia, 10r" }
    ],
    "Pise": [
      { name: "L’Ostellino", rating: 4.8, type: "Restaurant · sandwichs", address: "Piazza Felice Cavallotti, 1" },
      { name: "Trattoria Da Stelio", rating: 4.8, type: "Restaurant toscan", address: "Piazza Dante Alighieri, 11" },
      { name: "Il Ristoro della Pe’", rating: 4.7, type: "Restaurant italien", address: "Via Giosuè Carducci, 73" }
    ],
    "Lucques": [
      { name: "Osteria da Pasquale", rating: 4.9, type: "Restaurant italien", address: "Corte Morovelli, 4" },
      { name: "L’Angolo Tondo", rating: 4.8, type: "Restaurant italien", address: "Piazza dell’Anfiteatro, 51" },
      { name: "Osteria la Dritta", rating: 4.8, type: "Restaurant", address: "Piazza San Francesco, 33" }
    ],
    "Gênes": [
      { name: "La Voglia di Genova · A Coae de Zena", rating: 4.7, type: "Cuisine de Ligurie", address: "Salita di Coccagna, 10 R" },
      { name: "Settepolpette", rating: 4.7, type: "Cuisine de Ligurie", address: "Piazza della Raibetta, 9R/11R" },
      { name: "Trattoria del Boia", rating: 4.6, type: "Cuisine de Ligurie", address: "Piazza Cavour, 7R" }
    ]
  },

  ztlInfo: [
    { city: "Asti", label: "Carte officielle ZTL / ZTM", url: "https://www.comune.asti.it/amministrazione/documenti-dati/documenti/mappa-ztl-ztm-aggiornata-al-01062025", note: "Carte municipale de juin 2025 · tracés non intégrés." },
    { city: "Bologne", label: "ZTL du centre historique", url: "https://www.comune.bologna.it/servizi-informazioni/zona-traffico-limitato-ztl", note: "Vérifiez les horaires, secteurs et éventuelles zones piétonnes." },
    { city: "Florence", label: "ZTL et secteurs municipaux", url: "https://mobilita.comune.fi.it/muoversi/muoversi/ztl.html", note: "Tracés diurnes A, B et O intégrés · horaires à revérifier." },
    { city: "Pise", label: "Informations officielles ZTL", url: "https://mobilita.pisamo.net/ztl/", note: "ZTL Nord et Sud intégrées." },
    { city: "Lucques", label: "ZTL et zone piétonne", url: "https://www.comune.lucca.it/argomento/ztl/", note: "Secteurs A, B et C intégrés · consultez les arrêtés récents." },
    { city: "Gênes", label: "Zone a traffico limitato", url: "https://dati.comune.genova.it/dataset/zone-a-traffico-limitato", note: "Tracés municipaux intégrés · règlement d’accès à vérifier." }
  ],

  glossary: [
    { it: "Buongiorno / Buonasera", fr: "Bonjour / Bonsoir" },
    { it: "Per favore", fr: "S’il vous plaît" },
    { it: "Grazie mille", fr: "Merci beaucoup" },
    { it: "Scusi", fr: "Excusez-moi / pardon" },
    { it: "Non capisco", fr: "Je ne comprends pas" },
    { it: "Parla francese o inglese?", fr: "Parlez-vous français ou anglais ?" },
    { it: "Dov’è il bagno?", fr: "Où sont les toilettes ?" },
    { it: "Dov’è la stazione?", fr: "Où est la gare ?" },
    { it: "Quanto costa?", fr: "Combien cela coûte-t-il ?" },
    { it: "Il conto, per favore", fr: "L’addition, s’il vous plaît" },
    { it: "Vorrei…", fr: "Je voudrais…" },
    { it: "Aiuto!", fr: "À l’aide !" }
  ]
};
