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
      name: "Meylan · retour", city: "Meylan", image: "meylan",
      address: "Meylan, Isère, France", lat: 45.2097372, lng: 5.7783610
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
      url: "https://sites.google.com/view/bbvillarosazza", status: "à vérifier",
      warning: "L’adresse est à San Salvatore Monferrato, pas à Asti. Vérifiez la réservation et l’itinéraire."
    },
    {
      id: "villa-primodi", placeId: "villa-primodi", night: "Nuit du 29 au 30 décembre",
      url: "https://fr.airbnb.ch/rooms/1601541235413588539", status: "à vérifier",
      warning: "Informations reprises de l’ancien carnet : confirmation et code d’arrivée à ajouter."
    },
    {
      id: "bob-florence", placeId: "bob-florence", night: "Nuits du 30 au 31 décembre et du 31 décembre au 1er janvier",
      url: "https://www.booking.com/hotel/it/bob-w-santa-croce-florence.fr.html", status: "à vérifier",
      warning: "Informations reprises de l’ancien carnet : confirmation et code d’arrivée à ajouter."
    }
  ],

  days: [
    {
      date: "2026-12-28", short: "28 déc.", label: "lundi 28 décembre", title: "Rumilly → Asti",
      image: "asti", stopIds: ["rumilly", "asti"], stayId: "villa-rosazza",
      schedule: [
        { time: "", title: "Départ de Rumilly", detail: "Route vers le Piémont · horaire à confirmer", placeId: "rumilly", type: "route" },
        { time: "", title: "Installation à Villa Rosazza", detail: "Adresse à San Salvatore Monferrato · étape à vérifier", placeId: "villa-rosazza", type: "stay", warning: true }
      ]
    },
    {
      date: "2026-12-29", short: "29 déc.", label: "mardi 29 décembre", title: "Asti → Bologne",
      image: "bologna", stopIds: ["asti", "bologna"], stayId: "villa-primodi",
      schedule: [
        { time: "", title: "Départ vers Bologne", detail: "Point de départ réel à confirmer selon le logement", placeId: "asti", type: "route" },
        { time: "", title: "Arrivée et installation à Villa Primodì", detail: "Confirmation et code d’arrivée à ajouter", placeId: "villa-primodi", type: "stay" }
      ]
    },
    {
      date: "2026-12-30", short: "30 déc.", label: "mercredi 30 décembre", title: "Bologne → Florence",
      image: "florence", stopIds: ["bologna", "florence"], stayId: "bob-florence",
      schedule: [
        { time: "", title: "Bologne → Florence", detail: "Prévoir un parking extérieur et vérifier la ZTL", placeId: "florence", type: "route" },
        { time: "", title: "Installation à BOB W Santa Croce", detail: "Code d’arrivée à ajouter depuis la confirmation", placeId: "bob-florence", type: "stay" },
        { time: "18:00", title: "Montée du Dôme de Brunelleschi", detail: "Rendez-vous ferme à 18 h · Porta della Mandorla · 463 marches", placeId: "florence", type: "ticket", ticketId: "brunelleschi" }
      ]
    },
    {
      date: "2026-12-31", short: "31 déc.", label: "jeudi 31 décembre", title: "Florence & réveillon",
      image: "florence", stopIds: ["cappelle", "florence"], stayId: "bob-florence", driving: false,
      schedule: [
        { time: "10:00", endTime: "10:15", title: "Cappelle Medicee", detail: "Créneau réservé · billet nominatif de Gustave", placeId: "cappelle", type: "ticket", ticketId: "cappelle" },
        { time: "", title: "Florence & réveillon", detail: "Programme libre · enregistrez vos adresses dans la wishlist", placeId: "florence", type: "free" }
      ]
    },
    {
      date: "2027-01-01", short: "1er janv.", label: "vendredi 1er janvier", title: "Florence → Pise → Lucques → Gênes",
      image: "genoa", stopIds: ["florence", "pisa", "lucca", "genoa"], stayId: null,
      schedule: [
        { time: "", title: "Départ de Florence", detail: "Première étape : Pise · horaire à confirmer", placeId: "florence", type: "route" },
        { time: "", title: "Étape à Pise", detail: "Piazza dei Miracoli · durée libre", placeId: "pisa", type: "free" },
        { time: "", title: "Étape à Lucques", detail: "Centre historique · vérifier les accès ZTL", placeId: "lucca", type: "free" },
        { time: "", title: "Arrivée à Gênes", detail: "Hébergement du 1er janvier encore à définir", placeId: "genoa", type: "stay", warning: true }
      ]
    },
    {
      date: "2027-01-02", short: "2 janv.", label: "samedi 2 janvier", title: "Gênes → Meylan",
      image: "meylan", stopIds: ["genoa", "meylan"], stayId: null,
      schedule: [
        { time: "", title: "Départ de Gênes", detail: "Trajet retour · horaire à confirmer", placeId: "genoa", type: "route" },
        { time: "", title: "Arrivée à Meylan", detail: "Fin du carnet de voyage", placeId: "meylan", type: "free" }
      ]
    }
  ],

  tickets: [
    {
      id: "brunelleschi", title: "Brunelleschi Pass", subtitle: "Duomo de Florence · 2 titulaires",
      date: "30 décembre 2026", time: "Montée du Dôme à 18:00 sharp", placeId: "florence",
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
      id: "cappelle", title: "Cappelle Medicee", subtitle: "Florence · 1 billet nominatif",
      date: "31 décembre 2026", time: "Créneau d’entrée 10:00–10:15", placeId: "cappelle",
      validity: "Une seule entrée, à la date et à l’heure réservées",
      price: "14 € au total · billet 11 € + frais de prévente 3 €",
      details: [
        "Billet numérique nominatif de Gustave ROBERT. Aucun second titulaire n’est confirmé dans le PDF fourni.",
        "Présenter le QR code sur smartphone ou sur papier. Un justificatif est requis pour un tarif réduit ou gratuit.",
        "Commande 24582426 · Piazza di Madonna degli Aldobrandini 6, Firenze."
      ],
      holders: [
        {
          name: "Gustave ROBERT", reference: "Commande 24582426", booking: "",
          qrValue: "0942690002211000006654", qrImage: "./assets/tickets/cappelle-gustave.png"
        }
      ]
    }
  ],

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
