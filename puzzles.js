/* Énigmes anti-spoiler : les réponses acceptées sont stockées sous forme d’empreintes normalisées. */
window.VIA_PUZZLES = [
  {
    date: "2026-12-28", type: "code", basePoints: 100,
    instruction: "Décryptez le code pour identifier le lieu qui vous attend.",
    cipher: "22-9-12-12-1 / 18-15-19-1-26-26-1",
    cipherNote: "A = 1, B = 2, … Z = 26. La barre oblique sépare les deux mots.",
    answerHashes: ["6e8f82a1", "c5327001", "b3ed3fe2"]
  },
  {
    date: "2026-12-29", type: "photo", basePoints: 100,
    instruction: "Cette photo est zoomée et partiellement masquée. Reconnaissez la ville d’arrivée.",
    image: "./assets/puzzles/photo-jour-2.jpg", zoom: 2.45, focusX: 52, focusY: 46,
    credit: { author: "Fabio Ciminelli", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/", sourceUrl: "https://commons.wikimedia.org/wiki/File:Torri_di_Bologna,_Bologna.jpg", adaptation: "recadrée" },
    answerHashes: ["22293f71", "262945bd"]
  },
  {
    date: "2026-12-30", type: "rebus", basePoints: 100,
    instruction: "Assemblez les sons des trois illustrations pour trouver la prochaine ville.",
    symbols: ["🌸", "🐀", "⛪"],
    cipherNote: "Pensez « fleur », « rongeur » et « édifice religieux », puis laissez les liaisons faire le reste.",
    answerHashes: ["a6eeee95", "9f4ad008"]
  },
  {
    date: "2026-12-31", type: "quiz", basePoints: 100,
    instruction: "Trouvez le lieu du rendez-vous de 10 h. Les indices réduisent les points gagnés.",
    hints: [
      { text: "La ville est traversée par l’Arno et son centre historique est mondialement célèbre.", cost: 20 },
      { text: "Le lieu est associé à une famille de banquiers et de mécènes de la Renaissance.", cost: 15 },
      { text: "Son nom signifie littéralement « chapelles » de cette famille ; l’entrée se trouve piazza di Madonna degli Aldobrandini.", cost: 15 }
    ],
    answerHashes: ["cfb84cf7", "c394eba5", "4b8d3b63"]
  },
  {
    date: "2027-01-01", type: "puzzle", basePoints: 100,
    instruction: "Échangez les neuf pièces pour reconstituer la photo, puis identifiez la première étape après Florence.",
    image: "./assets/puzzles/puzzle-jour-5.jpg", gridSize: 3,
    credit: { prefix: "Photo/Map", author: "Arne Müseler", site: "arne-mueseler.com", siteUrl: "http://www.arne-mueseler.com", license: "CC-BY-SA-3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/de/deed.de", sourceUrl: "https://commons.wikimedia.org/wiki/File:Italy_-_Pisa_-_Leaning_Tower.jpg", adaptation: "recadrée avec fond flou" },
    answerHashes: ["181b0dc2", "141b0776"]
  },
  {
    date: "2027-01-02", type: "code", basePoints: 100,
    instruction: "Une nouvelle variante du code secret pour découvrir le point d’arrivée du voyage.",
    cipher: "NFZMBO",
    cipherNote: "Décalez chaque lettre d’un cran vers la gauche dans l’alphabet : B → A, C → B, etc.",
    answerHashes: ["f7f89eb5"]
  }
];
