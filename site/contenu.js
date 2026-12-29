/* =====================================================================
   CONTENU DU SITE — Blaiz The Designer
   ---------------------------------------------------------------------
   C'est le SEUL fichier à modifier pour changer les textes, les boutons,
   les affiches, les vidéos, les services et les prix.

   Règles simples :
   - Gardez les guillemets "..." autour des textes.
   - Gardez la virgule à la fin de chaque ligne d'une liste.
   - Pour une apostrophe dans un texte, écrivez-la normalement : "l'idée".
   - Après une modification, rechargez la page pour voir le résultat.
   - La version anglaise du site est dans contenu-en.js : faites-y le même
     changement en anglais (mêmes noms de fichiers pour les images et vidéos).
   ===================================================================== */

window.SITE = {

  /* ---------- CONTACT ---------- */
  contact: {
    whatsapp: "243970689819",                 // numéro WhatsApp sans + ni espaces
    messageWhatsapp: "Bonjour Blaiz, je souhaite un devis.",
    telephoneAffiche: "+243 970 689 819",
    instagram: "blaiz_the_designer",
    ville: "Lubumbashi, RDC"
  },

  /* ---------- TEXTES ET BOUTONS ---------- */
  textes: {
    // Grand titre : mettez *entre étoiles* le mot en orange italique
    titre: "Des visuels qui font *parler* de votre marque.",
    description: "Je suis Blaise Yumba, designer graphique à Lubumbashi. Affiches, identités visuelles, motion design, impression, réseaux sociaux, sites web et logiciels, pour les entreprises, les églises et les événements.",
    boutonWhatsapp: "WhatsApp",
    boutonRealisations: "Voir mes réalisations",
    pastille: "Design pro dès 35 $",

    titreRealisations: "Réalisations",
    introRealisations: "Mes affiches, rangées par dossier. Ouvrez-en un, puis touchez une affiche pour la voir en grand.",
    aideDossier: "Touchez un dossier pour sortir les affiches.",
    boutonRanger: "Ranger les affiches",
    nomDossierTout: "Toutes les affiches",

    titreMotion: "Motion design",
    introMotion: "Vidéos animées pour les réseaux sociaux : annonces, promos, présentations. Touchez une vidéo pour la voir en grand, avec le son.",

    titreServices: "Ce que je fais pour vous",
    introServices: "De l'idée jusqu'au fichier prêt à imprimer, à publier ou à mettre en ligne.",
    caseAutreBesoin: "Un autre besoin ?",
    texteAutreBesoin: "Dites-moi votre idée, je vous propose la bonne solution.",

    titreTarifs: "Tarifs",
    introTarifs: "Prix indicatifs en dollars américains. Ils peuvent varier selon la complexité du projet.",
    boutonGrille: "Voir la grille tarifaire",
    boutonGrilleFermer: "Masquer la grille tarifaire",
    conditions: ["Acompte de 60 % à la commande", "Fichiers prêts pour l'impression et le digital", "Motion design et logiciels sur devis"],

    nom: "Blaise Yumba",
    metier: "Designer graphique · Lubumbashi",
    titreApropos: "Derrière chaque affiche, il y a une idée.",
    apropos: [
      "Je crée des visuels pour les commerces, les restaurants, les églises, les agences et les familles qui célèbrent un grand jour. Mon travail : comprendre votre message, puis le rendre impossible à ignorer, sur une affiche, une vidéo ou un site.",
      "Aujourd'hui, j'accompagne aussi mes clients avec des sites web et des logiciels de gestion, pour qu'ils soient visibles et mieux organisés."
    ],

    titreMethode: "Comment on travaille",
    titreContact: "Un projet ? *Parlons-en.*",
    introContact: "Remplissez le formulaire : il prépare votre message de devis, prêt à envoyer sur WhatsApp.",
    boutonFormulaire: "Préparer mon message",
    boutonEnvoyer: "Envoyer sur WhatsApp",
    boutonCopier: "Copier le message",
    messageCopie: "Message copié",
    lienEspaceClient: "Espace client : récupérer mes fichiers",
    piedDePage: "© 2026 Blaise Yumba · Designer graphique · Lubumbashi",

    /* menu, boutons et formulaire */
    navRealisations: "Réalisations", navMotion: "Motion", navServices: "Services", navTarifs: "Tarifs", navApropos: "À propos", navContact: "Contact",
    sousTelephone: "WhatsApp et appels", sousVille: "Travail à distance partout",
    boutonPasser: "Passer",
    fermer: "Fermer",
    ouvrirDossier: "Ouvrir le dossier",
    voirEnGrand: "Voir {titre} en grand",
    voirVideo: "Voir la vidéo {titre}",
    affichesCompte: "affiches",
    devisTitre: "DEVIS", devisTotal: "Total", devisEnvoyer: "Envoyer ✓",
    champNom: "Votre nom", exempleNom: "Ex. : Marvelous Restaurant",
    champService: "Service",
    champDelai: "Pour quand ?", exempleDelai: "Ex. : vendredi prochain",
    champBudget: "Budget (USD)", exempleBudget: "Ex. : 50",
    champProjet: "Votre projet", exempleProjet: "Ex. : une affiche pour notre soirée du 31 décembre, avec le menu et le prix d'entrée.",
    erreurNom: "Écrivez votre nom (2 lettres minimum).",
    erreurBudget: "Écrivez seulement un nombre, sans signe.",
    messageDevis: "Bonjour Blaiz, je suis {nom}. Je souhaite un devis pour : {service}.",
    ligneProjet: "Projet", lignePour: "Pour", ligneBudget: "Budget",
    groupeDossiers: "Dossiers de réalisations", groupeTarifs: "Catégories de tarifs", groupeClients: "Clients"
  },

  /* ---------- CHIFFRES DU HAUT ---------- */
  chiffres: [
    { nombre: 1380, suffixe: "+", texte: "abonnés Instagram" },
    { nombre: 24, suffixe: "", texte: "affiches dans ce portfolio" },
    { nombre: 4, suffixe: "", texte: "vidéos de motion design" }
  ],

  /* ---------- AFFICHES ----------
     Pour ajouter une affiche :
     1. Mettez l'image dans le dossier img/ (JPG, PNG ou WEBP, 1000 px de large maximum).
     2. Ajoutez une ligne ci-dessous. "dossier" = le nom du dossier où elle sera rangée.
        Un nouveau nom de dossier crée un nouveau dossier tout seul.
     3. L'ordre de la liste = l'ordre d'affichage. Les 3 premières de chaque dossier
        dépassent du dossier en verre.                                              */
  affiches: [
    { image: "black-mamba.webp",     titre: "Black Mamba Empire",           detail: "Bâche 3 m × 80 cm, mini-supermarché", dossier: "Commerce" },
    { image: "boolba.webp",          titre: "The Boolba Store",             detail: "Accessoires électroniques",          dossier: "Commerce" },
    { image: "soup.webp",            titre: "Weekend Soup",                 detail: "Promo restaurant Marvelous",         dossier: "Restauration" },
    { image: "eric-fanny.webp",      titre: "Save the date",                detail: "Eric & Fanny, mariage coutumier",    dossier: "Événements" },
    { image: "eagle-vision.webp",    titre: "Eagle Vision Power",           detail: "Profil d'entreprise",                dossier: "Identité visuelle" },
    { image: "yummy-burger.webp",    titre: "Burger + Coca à 7 $",          detail: "Yummy All The Way",                  dossier: "Restauration" },
    { image: "bible.webp",           titre: "Don't forget your Bible",      detail: "Dallia Church",                      dossier: "Église" },
    { image: "mazda.webp",           titre: "Obtenez votre Mazda",          detail: "Saint Joseph Mituka",                dossier: "Commerce" },
    { image: "rise.webp",            titre: "Rise Agency",                  detail: "Hôtesses d'accueil",                 dossier: "Commerce" },
    { image: "marche.webp",          titre: "Le Marché du Week-end",        detail: "Annonce de retour",                  dossier: "Événements" },
    { image: "womans-day.webp",      titre: "Woman's Day",                  detail: "Time is precious",                   dossier: "Réseaux sociaux" },
    { image: "as-services.webp",     titre: "AS Services",                  detail: "Garage automobile",                  dossier: "Commerce" },
    { image: "yummy-ouverture.webp", titre: "Grande ouverture",             detail: "Yummy All The Way",                  dossier: "Restauration" },
    { image: "save-the-date.webp",   titre: "Save the date",                detail: "Patrice & Delphine",                 dossier: "Événements" },
    { image: "friday.webp",          titre: "It's Friday",                  detail: "Concept Coca-Cola",                  dossier: "Réseaux sociaux" },
    { image: "b-logistic.webp",      titre: "Commandez votre voiture",      detail: "The B. Logistic",                    dossier: "Commerce" },
    { image: "ghislain-serah.webp",  titre: "Traditional Wedding",          detail: "Ghislain & Serah",                   dossier: "Événements" },
    { image: "mcm.webp",             titre: "Transport scolaire",           detail: "MCM Multiservices",                  dossier: "Commerce" },
    { image: "afrique-du-sud.webp",  titre: "L'Afrique du Sud vous attend", detail: "Agence de visas",                    dossier: "Commerce" },
    { image: "lets-talk.webp",       titre: "Let's talk",                   detail: "1990 vs 2000, groupe WhatsApp",      dossier: "Réseaux sociaux" },
    { image: "femme-moderne.webp",   titre: "Week-end Vibe",                detail: "Campagne lifestyle",                 dossier: "Réseaux sociaux" },
    { image: "workers-day.webp",     titre: "International Worker's Day",   detail: "Journée du 1er mai",                 dossier: "Réseaux sociaux" },
    { image: "weekend-vibe.webp",    titre: "Weekend Vibe",                 detail: "Affiche soirée",                     dossier: "Réseaux sociaux" },
    { image: "promotion.webp",       titre: "Grande promotion",             detail: "King Medias, mois de la femme",      dossier: "Commerce" }
  ],

  /* ---------- VIDÉOS (dossier vid/) ----------
     "video" = fichier MP4, "image" = image affichée avant la lecture. */
  videos: [
    { video: "christmas-market.mp4",    image: "christmas-market.jpg",    titre: "Lubumbashi Christmas Market", detail: "Annonce d'événement" },
    { video: "marche-du-weekend.mp4",   image: "marche-du-weekend.jpg",   titre: "Le Marché du Week-end",       detail: "Découvertes & shopping" },
    { video: "entreprise-en-ligne.mp4", image: "entreprise-en-ligne.jpg", titre: "Votre entreprise en ligne",   detail: "Sites web et logiciels de gestion" },
    { video: "curly-hair.mp4",          image: "curly-hair.jpg",          titre: "Curly Hair",                  detail: "Promo salon de coiffure" }
  ],

  /* ---------- SERVICES ----------
     icone possible : pen, book, print, social, web, motion, code */
  services: [
    { icone: "pen",    titre: "Conception graphique",       texte: "Flyers, affiches grand format, dépliants, cartes de visite.",             prix: "dès 20 $" },
    { icone: "book",   titre: "Profil d'entreprise",        texte: "Une revue claire pour présenter votre société à vos partenaires.",       prix: "dès 100 $" },
    { icone: "print",  titre: "Impression",                 texte: "Flyers, dépliants, badges et roll-up, livrés prêts à l'emploi.",         prix: "dès 0,50 $ / pièce" },
    { icone: "social", titre: "Réseaux sociaux",            texte: "Publications chaque semaine et campagnes sponsorisées Meta.",            prix: "dès 100 $ / mois" },
    { icone: "web",    titre: "Sites web",                  texte: "Du site d'une page à la boutique en ligne.",                             prix: "dès 150 $" },
    { icone: "motion", titre: "Motion design",              texte: "Logos animés, reels, publicités et vidéos d'annonce pour vos réseaux.", prix: "sur devis" },
    { icone: "code",   titre: "Développement de logiciels", texte: "Facturation, stock, paiements : des outils de gestion sur mesure.",      prix: "sur devis" }
  ],

  /* ---------- TARIFS : [ nom, détail, prix ] ---------- */
  tarifs: {
    "Design": [
      ["Flyer commercial", "Conception graphique", "35 $"],
      ["Flyer non lucratif", "Église, association", "25 $"],
      ["Dépliant", "Conception graphique", "50 $"],
      ["Affiche grand format", "Conception graphique", "dès 80 $"],
      ["Cartes de visite", "Recto, 100 pièces", "20 $"],
      ["Cartes de visite", "Recto verso, 100 pièces", "35 $"],
      ["Profil d'entreprise", "Moins de 10 pages", "100 $"],
      ["Profil d'entreprise", "Plus de 10 pages", "150 $"]
    ],
    "Impression": [
      ["Flyers A4 recto", "Par pièce", "0,50 $"],
      ["Flyers A5 recto verso", "Par pièce", "0,50 $"],
      ["Dépliant", "Par pièce", "1 $"],
      ["Badges", "Par badge", "3,50 $"],
      ["Roll-up 80 × 200 cm", "Conception incluse", "120 $"]
    ],
    "Réseaux sociaux": [
      ["Pack 1", "2 publications par semaine", "100 $ / mois"],
      ["Pack 2", "2 publications par semaine + boost", "200 $ / mois"],
      ["Pack 3", "3 publications par semaine, produits en détail + boost", "300 $ / mois"]
    ],
    "Sites web": [
      ["Une page", "Site vitrine simple", "150 $"],
      ["Site vitrine complet", "3 à 5 pages", "300 – 500 $"],
      ["Boutique en ligne", "Site e-commerce", "600 – 1 000 $"]
    ]
  },

  /* ---------- MÉTHODE : [ titre, texte ] ---------- */
  methode: [
    ["Le brief", "Vous m'expliquez votre besoin sur WhatsApp : message, cible, date."],
    ["Le devis", "Je vous envoie le prix. Un acompte de 60 % lance le projet."],
    ["La création", "Je vous présente une première proposition."],
    ["Les retouches", "On ajuste ensemble jusqu'à la version finale."],
    ["La livraison", "Fichiers HD pour l'impression, les réseaux ou le web."]
  ],

  /* ---------- CLIENTS (bande orange qui défile) ---------- */
  clients: ["Marvelous", "Le Marché du Week-end", "Boolba Store", "Eagle Vision Power", "Yummy All The Way", "Église Dieu d'Alliance", "The B. Logistic", "MCM Multiservices", "Saint Joseph Mituka", "AS Services", "Rise Agency", "Black Mamba Empire", "Éclair Power Group", "Pragma", "King Medias"],

  /* ---------- CHOIX DU FORMULAIRE DE DEVIS ---------- */
  choixFormulaire: ["Affiche / flyer", "Logo et identité visuelle", "Profil d'entreprise", "Impression", "Gestion des réseaux sociaux", "Motion design (vidéo animée)", "Site web", "Logiciel / application", "Autre"],

  /* ---------- DEVIS AFFICHÉ SUR LE TÉLÉPHONE : [ ligne, prix ] ---------- */
  devisTelephone: { lignes: [["Flyer commercial", "35 $"], ["Cartes de visite", "20 $"]], total: "55 $" }
};
