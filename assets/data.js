/* =====================================================================
   CONTENU DU PORTFOLIO — c'est ce fichier que tu modifies.
   Tout champ à null s'affiche comme « À compléter » sur le site.
   ===================================================================== */

/* ---------- Les 5 compétences (référentiel BUT R&T, parcours Pilpro) ----------
   auto : ton auto-positionnement → null | "renforcer" | "en cours" | "acquis"     */
const COMPETENCES = [
  {
    id: "c1", code: "C1", short: "Administrer",
    name: "Administrer les réseaux et l'Internet",
    act: "Concevoir, déployer et administrer des infrastructures réseau et les services qui tournent dessus.",
    ce: [
      "En choisissant les solutions et technologies réseaux adaptées",
      "En respectant les principes fondamentaux de la sécurité informatique",
      "En justifiant les choix technologiques retenus (démarche scientifique, recherche documentaire, veille technologique)",
      "En documentant le travail réalisé, en français et en anglais",
      "En respectant les normes et réglementations techniques et environnementales en vigueur",
      "En collaborant de façon adaptée selon les publics, en français et en anglais"
    ],
    auto: null
  },
  {
    id: "c2", code: "C2", short: "Connecter",
    name: "Connecter les entreprises et les usagers",
    act: "Déployer et maintenir les supports de transmission, mettre en service les équipements d'accès fixes ou mobiles.",
    ce: [
      "En justifiant par une démarche scientifique les solutions et technologies retenues",
      "En intervenant en toute sécurité sur les installations et équipements sous tension",
      "En s'interrogeant sur l'impact environnemental des solutions proposées",
      "En communiquant avec le client et les différents acteurs impliqués, en français et en anglais"
    ],
    auto: null
  },
  {
    id: "c3", code: "C3", short: "Développer",
    name: "Développer des outils et applications informatiques pour les R&T",
    act: "Exploiter et sécuriser les données, automatiser les déploiements, développer des outils internes pour une équipe.",
    ce: [
      "En répondant aux besoins par une solution efficiente qui tient compte des évolutions technologiques",
      "En prenant en compte des problématiques de sécurité",
      "En documentant le travail réalisé en français ou en anglais",
      "En utilisant à bon escient les sources d'information, les plateformes collaboratives et les ressources numériques"
    ],
    auto: null
  },
  {
    id: "c4", code: "C4", short: "Piloter",
    name: "Piloter des projets techniques et réglementaires des R&T",
    act: "Faire coïncider les solutions réseaux et télécoms avec la demande du client, puis accompagner leur mise en place.",
    ce: [
      "En défendant les choix techniques retenus, en phase avec le marché",
      "En priorisant les tâches d'un projet technique R&T à l'aide d'outils adaptés",
      "En prenant en compte l'éco-responsabilité de l'entreprise",
      "En assurant une communication de qualité entre les différents protagonistes des projets"
    ],
    auto: null
  },
  {
    id: "c5", code: "C5", short: "Organiser",
    name: "Organiser des activités R&T en termes relationnels, financiers et commerciaux",
    act: "Coordonner les intervenants, suivre les objectifs opérationnels, prioriser (par exemple en cas de cyberattaque) et valoriser les projets.",
    ce: [
      "En mettant en œuvre une méthode agile",
      "En respectant des contraintes technico-économiques, éthiques, réglementaires, de délais et de qualité",
      "En communiquant à l'écrit et à l'oral avec les acteurs d'un projet, en français et en anglais",
      "En analysant ses actions en situation professionnelle, en s'autoévaluant pour améliorer sa pratique",
      "En prenant en compte les problématiques liées aux situations de handicap et à l'accessibilité"
    ],
    auto: null
  }
];

/* ---------- SAÉ et expériences ----------
   comps : compétences mobilisées (à valider avec ton équipe pédagogique)
   analyse : ta réflexion, champ par champ (null = « À compléter »)
   preuves : liste de { label, href } (captures, schémas, livrables, vidéo…)  */
const SAE = [
  {
    id: "sae501", code: "SAÉ 501", date: "Décembre 2026",
    title: "Infrastructure d'entreprise, sujet WorldSkills",
    pitch: "Monter en équipe une infrastructure réseau et systèmes complète, inspirée de l'épreuve WorldSkills, et la présenter en démonstration.",
    team: "Groupe de 5 : 2 étudiants Pilpro, 3 étudiants Cyber",
    role: "Mise en place de la VM SUPSRV (serveur de supervision) et de la VM HQWEBSRV (serveur web).",
    tags: ["Debian", "Supervision", "Serveur web", "Virtualisation"],
    comps: ["c1", "c3", "c5"],
    analyse: { depart: null, actions: null, difficulte: null, solution: null, retiens: null },
    preuves: []
  },
  {
    id: "sae502", code: "SAÉ 502", date: "Automne 2026",
    title: "Piloter un projet informatique : l'informatisation d'une clinique",
    pitch: "Concevoir et déployer le système d'information d'une clinique de campagne, du chiffrage du matériel jusqu'aux serveurs.",
    team: "Projet de groupe",
    role: "Supervision Zabbix (Debian 12 sur Proxmox), serveur DPI (dossier patient, PHP/MariaDB), serveur GAP, analyse des coûts (neuf, reconditionné ou location) et pilotage du projet.",
    tags: ["Proxmox VE", "Zabbix", "Debian 12", "PHP / MariaDB", "Chiffrage"],
    comps: ["c1", "c4", "c5"],
    analyse: { depart: null, actions: null, difficulte: null, solution: null, retiens: null },
    preuves: []
  },
  {
    id: "sae503", code: "SAÉ 503", date: "Automne 2026",
    title: "Autoconsommation solaire et smart grid",
    pitch: "Étudier un projet d'autoconsommation collective et le réseau intelligent qui pilote production et consommation.",
    team: "Projet de groupe, parcours Pilpro",
    role: null,
    tags: ["Smart grid", "Énergie", "Gestion de projet"],
    comps: ["c2", "c4", "c5"],
    analyse: { depart: null, actions: null, difficulte: null, solution: null, retiens: null },
    preuves: []
  },
  {
    id: "stage-lyon", code: "Stage", date: "2026 · 2 mois",
    title: "Administrateur réseaux à la Métropole de Lyon",
    pitch: "Stage au service Assainissement : maintenir l'infrastructure réseau et traiter les incidents des utilisateurs.",
    team: "Service Assainissement, Métropole de Lyon",
    role: "Administration et maintenance du réseau, diagnostic et résolution d'incidents (Wireshark, ping, tracert), traitement de tickets, documentation et traçabilité des interventions.",
    tags: ["Wireshark", "Diagnostic", "Ticketing", "Documentation"],
    comps: ["c1", "c2", "c5"],
    analyse: { depart: null, actions: null, difficulte: null, solution: null, retiens: null },
    preuves: []
  }
];

/* ---------- Frise du parcours ----------
   type : "formation" | "experience" | "certif" ; next:true = à venir  */
const PARCOURS = [
  { type: "experience", when: "15 mars → 2 juillet 2027", title: "Stage de fin de BUT — en recherche", where: "Réseaux & télécoms, région lyonnaise de préférence", next: true },
  { type: "formation", when: "2024 → 2027", title: "BUT Réseaux & Télécommunications", where: "IUT de Montbéliard, Université de Franche-Comté", items: ["Parcours Pilotage de projets de réseaux (3ᵉ année)"] },
  { type: "experience", when: "Juin → juillet 2026", title: "Ouvrier de production (CDD)", where: "Baie Plast, usine de fenêtres" },
  { type: "experience", when: "2026 · 2 mois", title: "Stagiaire administrateur réseaux", where: "Métropole de Lyon, service Assainissement", items: ["Administration et maintenance de l'infrastructure réseau", "Diagnostic d'incidents avec Wireshark, ping, tracert", "Documentation et traçabilité des interventions"] },
  { type: "certif", when: "Certifications", title: "CCNA Cisco · MOOC ANSSI · Pix", where: "Réseaux, cybersécurité, compétences numériques" },
  { type: "formation", when: "2021 → 2024", title: "Baccalauréat STI2D, option SIN — mention Bien", where: "Lycée Galilée" },
  { type: "experience", when: "Avant le BUT", title: "Stage d'observation en géomètre", where: "Vinci Construction", items: ["Relevés topographiques et lecture de plans sur le terrain"] },
  { type: "experience", when: "Job étudiant", title: "Employé en restauration", where: "Service client, gestion du stress, travail en équipe" }
];

/* ---------- Compétences techniques (CV) ---------- */
const SKILLS = [
  { t: "Réseaux & télécoms", s: ["Cisco (routeurs, switchs)", "Packet Tracer", "GNS3", "Wireshark", "Fibre FTTH / FTTO", "Cuivre, ADSL / VDSL", "Génie civil télécom"] },
  { t: "Systèmes & virtualisation", s: ["Linux Debian", "Windows 10 / 11", "Windows Server", "Proxmox VE", "VirtualBox", "Zabbix"] },
  { t: "Développement & cyber", s: ["Python", "HTML / CSS / JavaScript", "PHP / MariaDB", "Sensibilisation ANSSI"] },
  { t: "Gestion de projet", s: ["Planification et suivi", "Chiffrage et coûts", "Documentation", "Traçabilité dans un SI"] },
  { t: "Langues & centres d'intérêt", s: ["Anglais B2", "Italien B1", "Handball, football", "Nouvelles technologies", "Jeux vidéo"] }
];

/* ---------- Schémas réseau (section Infra) ----------
   x, y : position de 0 à 1 dans le cadre. Remplace par ta topologie réelle.  */
const TOPOS = {
  sae502: {
    label: "SAÉ 502 · Clinique",
    cap: "Schéma simplifié de l'infrastructure de la clinique",
    ping: ["poste", "sw", "pve", "dpi"],
    nodes: [
      { id: "net", x: .08, y: .5, k: "cloud", name: "Internet", role: "Accès opérateur de la clinique." },
      { id: "fw", x: .27, y: .5, k: "router", name: "Routeur / pare-feu", role: "Sortie Internet et filtrage entre les réseaux." },
      { id: "sw", x: .46, y: .5, k: "switch", name: "Switch cœur", role: "Relie les postes de soins aux serveurs." },
      { id: "poste", x: .46, y: .86, k: "pc", name: "Postes soignants", role: "Accèdent au dossier patient via le navigateur." },
      { id: "pve", x: .66, y: .5, k: "server", name: "Hôte Proxmox VE", role: "Héberge toutes les machines virtuelles du projet." },
      { id: "zbx", x: .74, y: .14, k: "vm", name: "VM Zabbix", role: "Supervision : surveille les serveurs et affiche les alertes dans l'interface Zabbix.", os: "Debian 12", mine: true },
      { id: "dpi", x: .9, y: .5, k: "vm", name: "VM DPI", role: "Dossier patient informatisé, avec interface web et comptes locaux.", os: "Debian + PHP / MariaDB", mine: true },
      { id: "gap", x: .9, y: .84, k: "vm", name: "VM GAP", role: null, os: "Debian, VM dédiée", mine: true }
    ],
    links: [["net","fw"],["fw","sw"],["sw","poste"],["sw","pve"],["pve","zbx"],["pve","dpi"],["pve","gap"],["zbx","dpi",1],["zbx","gap",1]]
  },
  sae501: {
    label: "SAÉ 501 · WorldSkills",
    cap: "Schéma simplifié — à compléter avec la topologie du sujet",
    ping: ["cli", "sw", "hyp", "web"],
    nodes: [
      { id: "net", x: .08, y: .5, k: "cloud", name: "Internet", role: "Réseau extérieur." },
      { id: "rt", x: .27, y: .5, k: "router", name: "Routeur du siège (HQ)", role: "Routage entre le siège et l'extérieur." },
      { id: "sw", x: .46, y: .5, k: "switch", name: "Switch du siège", role: "Commutation et VLAN du siège." },
      { id: "cli", x: .46, y: .86, k: "pc", name: "Clients HQ", role: "Postes utilisateurs du siège." },
      { id: "hyp", x: .66, y: .5, k: "server", name: "Hyperviseur", role: "Héberge les serveurs virtuels du groupe." },
      { id: "sup", x: .78, y: .18, k: "vm", name: "SUPSRV", role: "Serveur de supervision de l'infrastructure.", mine: true },
      { id: "web", x: .9, y: .74, k: "vm", name: "HQWEBSRV", role: "Serveur web du siège.", mine: true }
    ],
    links: [["net","rt"],["rt","sw"],["sw","cli"],["sw","hyp"],["hyp","sup"],["hyp","web"],["sup","web",1]]
  }
};

/* ---------- Passions ----------
   details : tes précisions personnelles (club, poste, jeux préférés, sorties…) — null = « À compléter »  */
const PASSIONS = [
  {
    id: "sport", title: "Sport collectif", tag: "Handball · football", col: "#3cffa0",
    intro: "Sur un terrain, on gagne ensemble ou on perd ensemble. Le handball et le football m'ont appris à jouer pour l'équipe, à communiquer vite et à garder mon sang-froid quand le score se resserre.",
    gains: ["Travailler en équipe et tenir son rôle", "Communiquer vite et clairement sous pression", "Accepter la critique pour progresser"],
    details: null
  },
  {
    id: "jeux", title: "Jeux vidéo", tag: "Solo et multijoueur", col: "#8b5cf6",
    intro: "En solo, j'aime comprendre les mécaniques et chercher la meilleure stratégie. En multijoueur, tout repose sur la coordination… et sur un bon ping.",
    gains: ["Coordination et communication en équipe", "Analyse et adaptation de stratégie", "Curiosité pour la latence et les réseaux"],
    details: null
  },
  {
    id: "tech", title: "Informatique et nouvelles technologies", tag: "Réseaux · cybersécurité · automatisation", col: "#22e5ff",
    intro: "En dehors des cours, je continue à bidouiller : un VPS à moi, des scripts Python qui automatisent des tâches répétitives, et une veille sur la cybersécurité et les nouvelles technologies.",
    gains: ["Autonomie face à un problème technique", "Automatiser plutôt que répéter", "Veille technologique régulière"],
    details: null
  },
  {
    id: "montagne", title: "La montagne", tag: "Randonnée · grand air", col: "#cfe8ff",
    intro: "La montagne, c'est un projet à l'échelle d'une journée : on prépare l'itinéraire, on surveille la météo, on garde un rythme tenable et on sait renoncer quand les conditions changent.",
    gains: ["Préparer et anticiper les risques", "Persévérer sur la durée", "Savoir adapter le plan en cours de route"],
    details: null
  }
];

/* ---------- Détail des compétences (référentiel BUT R&T, parcours Pilotage de projets de réseaux) ----------
   ref : intitulé du référentiel de compétences · cible : niveau visé en fin de BUT 3
   niveaux : titre officiel du niveau + résumé de ses apprentissages critiques (voir le référentiel pour l'intitulé exact)
   preuves : ce que j'ai fait et qui le démontre (sae : lien vers la fiche de la page Projets)
   bilan : ce qu'il me reste à démontrer (null = « À compléter »)  */
const COMP_DETAIL = {
  c1: {
    ref: "Administrer les réseaux et l'Internet", cible: 3,
    situations: ["Conception et administration de l'infrastructure réseau d'une entreprise", "Installation et administration des services réseau informatiques", "Déploiement et administration de solutions fixes pour les clients d'un opérateur"],
    niveaux: [
      { t: "Assister l'administrateur du réseau", ac: ["Bases de l'électricité", "Architecture numérique et codage de l'information", "Configuration d'un réseau local", "Fondamentaux des systèmes d'exploitation", "Dépannage d'un réseau local", "Installation d'un poste client"] },
      { t: "Administrer un réseau", ac: ["Routage dynamique", "Qualité de service et sécurité de base", "Déploiement de postes clients et de services virtualisés", "Services réseau avancés et supervision", "Réseaux d'opérateurs et architecture d'Internet", "Travail en équipe"] },
      { t: "Concevoir un réseau", ac: ["Concevoir un réseau d'entreprise : haute disponibilité, QoS, sécurité", "Rédiger la documentation technique", "Réaliser une maquette de démonstration", "Défendre son projet", "Communiquer avec les parties prenantes", "Gérer le planning"] }
    ],
    preuves: [
      { t: "Supervision et serveur web", d: "Mise en place des VM SUPSRV (supervision) et HQWEBSRV (web) dans une infrastructure d'entreprise inspirée de WorldSkills.", sae: "sae501" },
      { t: "Infrastructure virtualisée d'une clinique", d: "Supervision Zabbix sur Debian 12 et Proxmox, serveurs DPI (PHP/MariaDB) et GAP sur des VM dédiées.", sae: "sae502" },
      { t: "Administration en entreprise", d: "Maintenance du réseau de la Métropole de Lyon, diagnostic d'incidents (Wireshark, ping, tracert), tickets et traçabilité.", sae: "stage-lyon" },
      { t: "Certification CCNA Cisco", d: "Routage, commutation, VLAN et adressage IP sur équipements Cisco (Packet Tracer, GNS3)." }
    ],
    bilan: null
  },
  c2: {
    ref: "Connecter les entreprises et les usagers", cible: 3,
    situations: ["Déploiement des supports et systèmes de transmission", "Mise en service et administration des équipements d'accès fixe ou mobile d'un opérateur", "Déploiement d'accès sans fil pour l'entreprise", "Déploiement des systèmes de communication de l'entreprise"],
    niveaux: [
      { t: "Découvrir les transmissions et la ToIP", ac: ["Mesurer et analyser un signal", "Comprendre et modéliser un système de transmission simple", "Déployer des supports de transmission", "Raccorder un poste en téléphonie sur IP", "Communiquer avec un client"] },
      { t: "Maîtriser les différentes composantes des solutions de connexion des entreprises et des usagers", ac: ["Systèmes de transmission complexes", "Accès distant sécurisé", "Interconnexion de plusieurs sites via les réseaux d'opérateurs", "Administration d'un réseau d'accès opérateur", "Organiser un projet conforme au cahier des charges"] },
      { t: "Déployer une solution de connexion ou de communication sur IP", ac: ["Systèmes de communication d'entreprise", "Accès sans fil sécurisé", "Réseaux d'accès opérateur sécurisés", "Accès sécurisé des salariés au système d'information", "Collaborer en français et en anglais"] }
    ],
    preuves: [
      { t: "Réseaux d'accès et câblage", d: "Fibre FTTH / FTTO, cuivre, ADSL / VDSL, génie civil télécom : chambres, fourreaux et lecture de plans réseau." },
      { t: "Diagnostic de connectivité", d: "Pendant mon stage, recherche de pannes de liaison et de connectivité des postes et équipements.", sae: "stage-lyon" },
      { t: "Smart grid et autoconsommation", d: "Projet de groupe sur l'autoconsommation collective et le réseau électrique intelligent (smart grid).", sae: "sae503" }
    ],
    bilan: null
  },
  c3: {
    ref: "Créer des outils et applications informatiques pour les R&T", cible: 3,
    situations: ["Conception, déploiement et maintenance du système d'information d'une entreprise", "Automatisation du déploiement et de la maintenance des outils logiciels", "Développement d'outils informatiques à usage interne d'une équipe"],
    niveaux: [
      { t: "S'intégrer dans un service informatique", ac: ["Utiliser un système informatique", "Lire et corriger un programme", "Traduire un algorithme", "Connaître l'architecture du web", "Choisir un mécanisme de gestion de données", "Travailler dans un environnement collaboratif"] },
      { t: "Développer une application R&T", ac: ["Automatiser l'administration système par des scripts", "Développer une application web ou mobile à partir d'un cahier des charges", "Utiliser les protocoles réseau client / serveur", "Mettre en œuvre un système de gestion de données", "Accéder aux données depuis une application"] },
      { t: "Piloter un projet de développement d'une application R&T", ac: ["Rédiger un cahier des charges", "Mettre en place des outils collaboratifs", "Former les utilisateurs", "Déployer et maintenir une solution", "Assurer une veille technologique", "Sécuriser l'environnement applicatif"] }
    ],
    preuves: [
      { t: "Serveur DPI", d: "Dossier patient informatisé en PHP / MariaDB, avec comptes locaux, sur une VM Debian dédiée.", sae: "sae502" },
      { t: "Robot de veille en Python", d: "Projet personnel : un script qui surveille des annonces, filtre selon mes critères et m'alerte sur Telegram, pensé pour tourner sur mon VPS." },
      { t: "Ce portfolio", d: "Site multipage en HTML, CSS et JavaScript, publié sur GitHub Pages, avec des outils réseau interactifs." }
    ],
    bilan: null
  },
  c4: {
    ref: "Mettre en œuvre des projets techniques et réglementaires des R&T dans son activité", cible: 2,
    situations: ["Adéquation technique des solutions réseaux et télécoms à la demande du client", "Élaboration de solutions techniques adaptées au client", "Accompagnement technique de la mise en place des solutions"],
    niveaux: [
      { t: "Mettre en œuvre un projet R&T", ac: ["Comprendre un cahier des charges technique", "Planifier les étapes d'un projet", "Co-animer une équipe technique", "Proposer des solutions efficientes", "Expliquer un sujet technique à ses interlocuteurs"] },
      { t: "Opérationnaliser un projet R&T", ac: ["Rédiger un appel d'offres ou un cahier des charges", "Animer des équipes pluridisciplinaires", "Coordonner tout ou partie d'un projet", "Mettre en œuvre des solutions efficientes", "Livrer le projet et en assurer le suivi technique"] }
    ],
    preuves: [
      { t: "Pilotage d'un projet informatique", d: "Partie pilotage de la SAÉ 502 et rédaction de mes parties du dossier de conception : supervision, DPI, GAP, coûts.", sae: "sae502" },
      { t: "Équipe mixte Pilpro et Cyber", d: "Coordination dans un groupe de cinq, avec deux parcours différents, jusqu'à la démonstration.", sae: "sae501" },
      { t: "Projet énergie", d: "Projet de groupe du parcours Pilpro sur l'autoconsommation collective.", sae: "sae503" }
    ],
    bilan: null
  },
  c5: {
    ref: "Gérer des activités réseaux et télécommunications en termes organisationnels, relationnels, financiers et commerciaux", cible: 2,
    situations: ["Communication et stratégie technique, en interne et en externe, pour des projets R&T", "Suivi des objectifs opérationnels de projets R&T", "Pilotage de la relation client"],
    niveaux: [
      { t: "Élaborer un projet technique", ac: ["Gérer les contraintes d'un projet", "Planifier des solutions techniques", "Mesurer l'importance de la communication", "Construire de bonnes relations de travail"] },
      { t: "Mettre en place et suivre un projet technique", ac: ["Mener une gestion de projet rigoureuse", "Gérer équipes et tâches avec souplesse", "Assumer ses responsabilités envers l'équipe", "Promouvoir les solutions et offres livrées", "Proposer des solutions innovantes"] }
    ],
    preuves: [
      { t: "Analyse des coûts", d: "Comparaison achat neuf, reconditionné ou location pour équiper la clinique de la SAÉ 502.", sae: "sae502" },
      { t: "Simulation d'entreprise Cesim", d: "Jeu de gestion en équipe sur un marché de smartphones : prix, marketing et décisions commerciales tour après tour." },
      { t: "Relation avec les usagers", d: "Traitement des demandes des agents pendant mon stage, avec documentation et traçabilité des interventions.", sae: "stage-lyon" }
    ],
    bilan: null
  }
};
