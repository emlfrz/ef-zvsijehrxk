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
    auto: "acquis"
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
    auto: "en cours"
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
    auto: "en cours"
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
    auto: "acquis"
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
    auto: "acquis"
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
    role: "Mise en place de deux serveurs Debian 13 : la messagerie HQMAILSRV et la supervision SUPSRV.",
    tags: ["Debian 13", "Postfix / Dovecot", "ZFS", "Zabbix", "Active Directory"],
    comps: ["c1", "c3", "c5"],
    analyse: {
      depart: "Le sujet reprend une épreuve WorldSkills : monter en 6 jours toute l'infrastructure de l'entreprise fictive WSL2025 (siège, site distant et Internet). Nous étions 5 (2 Pilpro, 3 Cyber). Ma part : la messagerie HQMAILSRV et la supervision SUPSRV, à présenter en démonstration devant le jury.",
      actions: "Sur HQMAILSRV, j'ai créé un pool ZFS en RAID-Z chiffré, déplacé les dossiers personnels dans /data/home, installé Postfix et Dovecot avec SMTPS et IMAPS uniquement, les groupes de diffusion all@ et admin@, le blocage des pièces jointes .zip et le webmail Roundcube en HTTPS, puis relié les comptes à l'Active Directory avec sssd. Sur SUPSRV, j'ai installé Zabbix 7.4, accessible depuis le poste MGMTCLT, avec des alertes envoyées par mail au groupe IT via mon serveur de messagerie.",
      difficulte: "Mes serveurs dépendaient de machines tenues par d'autres membres (Active Directory, autorité de certification, routage entre VLAN), qui n'étaient pas prêtes en même temps. En plus, les VM n'avaient pas d'accès à Internet pour installer les paquets.",
      solution: "J'ai découpé le travail en phases : d'abord tout ce qui ne dépendait que de moi (ZFS, messagerie avec un certificat temporaire, Zabbix), puis l'intégration à l'AD dès qu'elle a été prête. J'ai ajouté une carte réseau temporaire pour installer les paquets avant de basculer sur l'adressage définitif, et j'ai pris un instantané de la VM avant chaque étape risquée. J'ai validé la chaîne de bout en bout : une alerte Zabbix arrive bien par mail dans Roundcube.",
      retiens: "Dans un projet où tout dépend de tout, il faut repérer dès le départ ce qui bloque quoi et le mettre dans le planning. Tester chaque brique dès qu'elle est installée et garder des instantanés m'a fait gagner beaucoup de temps. La démonstration s'est bien passée."
    },
    preuves: [
      { label: "Schéma de mes deux serveurs", href: "assets/preuves/sae501-schema.png" }
    ]
  },
  {
    id: "sae502", code: "SAÉ 502", date: "Octobre 2026",
    title: "Piloter un projet informatique : l'informatisation d'une clinique",
    pitch: "Concevoir et déployer le système d'information d'une clinique de campagne, du chiffrage du matériel jusqu'aux serveurs.",
    team: "Groupe de 5 : Pilpro, Cyber et IOM",
    role: "Supervision Zabbix (Debian 12 sur Proxmox), serveur DPI (dossier patient, PHP/MariaDB), serveur GAP, analyse des coûts (neuf, reconditionné ou location) et pilotage du projet.",
    tags: ["Proxmox VE", "Zabbix", "Debian 12", "PHP / MariaDB", "Chiffrage"],
    comps: ["c1", "c4", "c5"],
    analyse: {
      depart: "Informatiser une clinique de campagne en équipe de 5, avec une méthode agile : cahier des charges, architecture sécurisée qui sépare les données administratives et médicales, démonstrateur et présentation finale. En plus du pilotage, je devais livrer la supervision, les applications DPI et GAP et l'analyse des coûts.",
      actions: "J'ai monté la supervision Zabbix 7.0 sur Debian 12 dans Proxmox (agents, découverte automatique, modèles MariaDB et Apache, tags et tableau de bord). J'ai développé le DPI en PHP / MariaDB servi en HTTPS, avec des rôles (médecin, infirmier, aide-soignant, direction), une protection CSRF, des requêtes préparées, un verrouillage après 5 échecs et un journal des accès. Le GAP gère 30 lits sans double occupation et une facturation au tarif figé à l'admission. J'ai comparé achat neuf, reconditionné et location, et rédigé mes parties du dossier de conception.",
      difficulte: "En relisant l'architecture du groupe, j'ai relevé des écarts avec le cahier des charges : tous les serveurs étaient dans un seul VLAN alors que les données médicales devaient être isolées, et le cluster Proxmox à 2 nœuds n'avait pas de quorum. Le tout en 3 jours.",
      solution: "J'ai présenté ces points à l'équipe comme des sujets à trancher ensemble, plutôt que de modifier seul le travail des autres. De mon côté, j'ai séparé le DPI et le GAP dans deux bases distinctes, reliées uniquement par le numéro de patient, pour qu'aucune donnée médicale ne se retrouve dans la partie administrative.",
      retiens: "Comparer l'architecture au cahier des charges dès le début évite de découvrir les écarts à la fin. J'ai aussi appris à documenter honnêtement ce qui est réalisé : la liaison DPI–GAP prévue par API est restée une saisie manuelle, et le dossier le dit. Côté coûts, le reconditionné devient le plus rentable au-delà d'environ 8,5 mois."
    },
    preuves: [
      { label: "Schéma de ma partie (Zabbix, DPI, GAP)", href: "assets/preuves/sae502-schema.png" }
    ]
  },
  {
    id: "sae503", code: "SAÉ 503", date: "Novembre → décembre 2026",
    title: "Autoconsommation solaire et smart grid",
    pitch: "Étudier un projet d'autoconsommation collective et le réseau intelligent qui pilote production et consommation.",
    team: "Groupe Pilpro de 3, avec le parcours IOM",
    role: "Volet commercial de l'offre freeSun : argumentaire auprès des communes et des commerces.",
    tags: ["Smart grid", "Autoconsommation", "Commercial", "Gestion de projet"],
    comps: ["c2", "c4", "c5"],
    analyse: {
      depart: "Pour l'entreprise fictive freeSun, notre groupe Pilpro de 3 étudiants accompagnait une opération d'autoconsommation collective d'électricité solaire, avec le parcours IOM qui construisait la partie technique (prises connectées, MQTT, LoRa). Soutenance le 3 décembre. Je me suis occupé de la partie commerciale.",
      actions: "J'ai construit l'argumentaire de l'offre : pourquoi consommer sur place (le surplus revendu rapporte environ 0,04 €/kWh alors qu'on l'achète environ 0,20 €/kWh), à qui s'adresser (communes, commerçants, centres de soin, familles précaires) et comment présenter le projet aux communes. Je me suis appuyé sur des opérations existantes en Bourgogne-Franche-Comté et sur le cas d'une ombrière de parking de supermarché.",
      difficulte: "Les chiffres n'étaient pas les mêmes d'un document du groupe à l'autre (par exemple le prix du kWh partagé), et la réglementation de l'autoconsommation collective a changé pendant le projet.",
      solution: "Nous avons fait une relecture croisée des documents pour fixer une seule valeur pour chaque chiffre, en nous appuyant sur des sources officielles à jour. J'ai centré l'argumentaire sur les économies d'autoconsommation plutôt que sur la revente, qui rapporte peu.",
      retiens: "Un argumentaire commercial ne tient que si les chiffres sont cohérents et sourcés : un seul écart suffit à faire douter un élu. J'ai aussi vu l'intérêt de travailler avec l'équipe technique pour ne vendre que ce qui est réalisable."
    },
    preuves: [
      { label: "Schéma du volet commercial", href: "assets/preuves/sae503-schema.png" }
    ]
  },
  {
    id: "stage-lyon", code: "Stage", date: "Avril → juin 2026 · 2 mois",
    title: "Administrateur réseaux à la Métropole de Lyon",
    pitch: "Stage au service Assainissement : sécuriser les accès, superviser les routeurs et maintenir le réseau de plus de 130 sites.",
    team: "Service Assainissement, Métropole de Lyon",
    role: "Sécurisation des accès (proxy et bastion), migration vers GLPI 11, VPN IPsec, supervision Zabbix en SNMP, restructuration du site de Pierre-Bénite, tickets et dépannage.",
    tags: ["Stormshield", "GLPI 11", "IPsec", "Zabbix / SNMP", "STP"],
    comps: ["c1", "c2", "c5"],
    analyse: {
      depart: "Stage de 2ᵉ année au service informatique du pôle Assainissement de la Métropole de Lyon, à partir du 13 avril 2026. Le service supervise plus de 130 sites (stations de pompage, bassins de rétention, équipements industriels), reliés en ADSL ou en fibre.",
      actions: "J'ai mis en place une architecture proxy + bastion pour les accès d'administration : VLAN dédiés, interfaces et politique de filtrage sur le pare-feu Stormshield. J'ai migré l'inventaire de WAPT vers GLPI 11 (serveur, agents Linux, déploiement d'applications), préparé un VPN IPsec vers un site distant en 4G, enrôlé les routeurs dans Zabbix en SNMP avec un tableau de bord de 4 widgets, et encadré les prestataires pendant la restructuration du site de Pierre-Bénite. En parallèle : tickets ADSL et dépannage de postes.",
      difficulte: "Le 7 mai, la mise en haute disponibilité de deux routeurs à Pierre-Bénite a créé une boucle de niveau 2. La tempête de broadcast a coupé tout le site : fours, supervision et automates de vannes. Autre blocage : la carte SIM 4G du site distant n'avait pas d'IP publique fixe, ce qui empêchait le tunnel IPsec direct.",
      solution: "Nous sommes revenus immédiatement à un routeur unique, ce qui a rétabli le service, puis nous avons fait un retour d'expérience sur site et prévu de rejouer la mise en HA avec une validation préalable du STP. Pour le VPN, j'ai proposé une VM relais avec une IP publique fixe qui termine le tunnel IPsec côté Métropole.",
      retiens: "Sur un réseau qui pilote des procédés industriels, une erreur de configuration a des conséquences physiques. On valide le STP avant d'ajouter de la redondance, on intervient dans une fenêtre de maintenance et on garde un retour arrière prêt. Un conflit de version SNMP entre Zabbix et l'application d'astreinte, qui a déclenché 130 alertes, m'a aussi appris à vérifier la compatibilité entre outils avant chaque changement en production."
    },
    preuves: [
      { label: "Architecture proxy + bastion", href: "assets/preuves/stage-proxy-bastion.png" },
      { label: "Incident : tempête de broadcast", href: "assets/preuves/stage-tempete-broadcast.png" },
      { label: "VPN : pivot vers une VM relais", href: "assets/preuves/stage-vpn-vm-relais.png" },
      { label: "Planning : supervision Zabbix", href: "assets/preuves/stage-planning-zabbix.png" }
    ]
  }
];

/* ---------- Frise du parcours ----------
   type : "formation" | "experience" | "certif" ; next:true = à venir  */
const PARCOURS = [
  { type: "formation", when: "2024 → 2027", title: "BUT Réseaux & Télécommunications", where: "IUT de Montbéliard, Université de Franche-Comté", items: ["Parcours Pilotage de projets de réseaux (3ᵉ année)"] },
  { type: "experience", when: "Juin → juillet 2026", title: "Ouvrier de production (CDD)", where: "Baie Plast, usine de fenêtres" },
  { type: "experience", when: "Avril → juin 2026", title: "Stagiaire administrateur réseaux", where: "Métropole de Lyon, service Assainissement", items: ["Architecture proxy + bastion sur pare-feu Stormshield", "Migration de WAPT vers GLPI 11, VPN IPsec", "Supervision des routeurs dans Zabbix (SNMP)", "Tickets, dépannage et documentation"] },
  { type: "certif", when: "Certifications", title: "CCNA Cisco · MOOC ANSSI · Pix", where: "Réseaux, cybersécurité, compétences numériques" },
  { type: "formation", when: "2021 → 2024", title: "Baccalauréat STI2D, option SIN — mention Bien", where: "Lycée Galilée" },
  { type: "experience", when: "Avant le BUT", title: "Stage d'observation en géomètre", where: "Vinci Construction", items: ["Relevés topographiques et lecture de plans sur le terrain"] },
  { type: "experience", when: "Job étudiant", title: "Employé en restauration", where: "Service client, gestion du stress, travail en équipe" }
];

/* ---------- Compétences techniques (CV) ---------- */
const SKILLS = [
  { t: "Réseaux & télécoms", s: ["Cisco (routeurs, switchs)", "Packet Tracer", "GNS3", "Wireshark", "Fibre FTTH / FTTO", "Cuivre, ADSL / VDSL", "Génie civil télécom"] },
  { t: "Systèmes & virtualisation", s: ["Linux Debian", "Windows 10 / 11", "Windows Server", "Proxmox VE", "VirtualBox", "Zabbix"] },
  { t: "Développement", s: ["Python", "HTML / CSS / JavaScript", "PHP / MariaDB", "Sensibilisation ANSSI"] },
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
      { id: "gap", x: .9, y: .84, k: "vm", name: "VM GAP", role: "Gestion administrative des patients : 30 lits, admissions et facturation.", os: "Debian, VM dédiée", mine: true }
    ],
    links: [["net","fw"],["fw","sw"],["sw","poste"],["sw","pve"],["pve","zbx"],["pve","dpi"],["pve","gap"],["zbx","dpi",1],["zbx","gap",1]]
  },
  sae501: {
    label: "SAÉ 501 · WorldSkills",
    cap: "Schéma simplifié — à compléter avec la topologie du sujet",
    ping: ["cli", "sw", "hyp", "mail"],
    nodes: [
      { id: "net", x: .08, y: .5, k: "cloud", name: "Internet", role: "Réseau extérieur." },
      { id: "rt", x: .27, y: .5, k: "router", name: "Routeur du siège (HQ)", role: "Routage entre le siège et l'extérieur." },
      { id: "sw", x: .46, y: .5, k: "switch", name: "Switch du siège", role: "Commutation et VLAN du siège." },
      { id: "cli", x: .46, y: .86, k: "pc", name: "Clients HQ", role: "Postes utilisateurs du siège." },
      { id: "hyp", x: .66, y: .5, k: "server", name: "Hyperviseur", role: "Héberge les serveurs virtuels du groupe." },
      { id: "sup", x: .78, y: .18, k: "vm", name: "SUPSRV", role: "Serveur de supervision de l'infrastructure.", mine: true },
      { id: "mail", x: .9, y: .74, k: "vm", name: "HQMAILSRV", role: "Messagerie : SMTPS, IMAPS et webmail Roundcube, comptes de l'Active Directory.", mine: true }
    ],
    links: [["net","rt"],["rt","sw"],["sw","cli"],["sw","hyp"],["hyp","sup"],["hyp","mail"],["sup","mail",1]]
  }
};

/* ---------- Passions ----------
   details : tes précisions personnelles (club, poste, jeux préférés, sorties…) — null = « À compléter »  */
const PASSIONS = [
  {
    id: "sport", title: "Sport collectif", tag: "Handball · football", col: "#178a4c",
    intro: "Sur un terrain, on gagne ensemble ou on perd ensemble. Le handball et le football m'ont appris à jouer pour l'équipe, à communiquer vite et à garder mon sang-froid quand le score se resserre.",
    gains: ["Travailler en équipe et tenir son rôle", "Communiquer vite et clairement sous pression", "Accepter la critique pour progresser"],
    details: null
  },
  {
    id: "jeux", title: "Jeux vidéo", tag: "Solo et multijoueur", col: "#6d4fd1",
    intro: "En solo, j'aime comprendre les mécaniques et chercher la meilleure stratégie. En multijoueur, tout repose sur la coordination… et sur un bon ping.",
    gains: ["Coordination et communication en équipe", "Analyse et adaptation de stratégie", "Curiosité pour la latence et les réseaux"],
    details: "Mes jeux du moment : Rocket League et Valorant, en équipe, où tout se joue sur la communication et les réflexes, et ARK, un jeu de survie où l'on construit et gère ses ressources sur la durée."
  },
  {
    id: "tech", title: "Informatique et nouvelles technologies", tag: "Applications · jeux · sites web", col: "#2457d6",
    intro: "En dehors des cours, je continue à créer : des applications, des petits jeux et des sites web. J'aime mener un projet de bout en bout, de l'idée jusqu'à la mise en ligne, et suivre les nouvelles technologies.",
    gains: ["Mener un projet de l'idée à la mise en ligne", "Autonomie face à un problème technique", "Veille technologique régulière"],
    details: "Ce que j'aime le plus : partir d'une idée, la découper en étapes et la voir fonctionner en vrai, comme sur l'animation ci-contre."
  },
  {
    id: "montagne", title: "La montagne", tag: "Randonnée sur plusieurs jours · ski", col: "#4f7396",
    intro: "Sur plusieurs jours, une randonnée devient un vrai projet : on prépare l'itinéraire et les étapes, on gère le matériel et les réserves, on surveille la météo, on garde un rythme tenable et on sait renoncer quand les conditions changent.",
    gains: ["Préparer et anticiper les risques", "Persévérer sur la durée", "Savoir adapter le plan en cours de route"],
    details: "Randonnée, parfois en itinérance sur plusieurs jours, et ski l'hiver."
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
      { t: "Messagerie et supervision", d: "Mise en place des serveurs HQMAILSRV (SMTPS, IMAPS, webmail, ZFS) et SUPSRV (Zabbix) dans une infrastructure d'entreprise inspirée de WorldSkills.", sae: "sae501" },
      { t: "Infrastructure virtualisée d'une clinique", d: "Supervision Zabbix sur Debian 12 et Proxmox, serveurs DPI (PHP/MariaDB) et GAP sur des VM dédiées.", sae: "sae502" },
      { t: "Administration en entreprise", d: "À la Métropole de Lyon : proxy + bastion sur Stormshield, migration vers GLPI 11, supervision des routeurs en SNMP et gestion d'un incident de tempête de broadcast.", sae: "stage-lyon" },
      { t: "Certification CCNA Cisco", d: "Routage, commutation, VLAN et adressage IP sur équipements Cisco (Packet Tracer, GNS3)." }
    ],
    bilan: "Acquis : j'ai conçu, installé et administré des services réseau complets (messagerie sécurisée, supervision, applications web) et géré un vrai incident en entreprise. À consolider : la conception d'un réseau en haute disponibilité de bout en bout, que je n'ai encore vue qu'en partie."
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
      { t: "Accès distants et liaisons", d: "Pendant mon stage : VPN IPsec vers un site distant en 4G (via une VM relais), liaison en fibre noire entre deux sites et tickets ADSL.", sae: "stage-lyon" },
      { t: "Smart grid et autoconsommation", d: "Projet de groupe sur l'autoconsommation collective et le réseau électrique intelligent (smart grid).", sae: "sae503" }
    ],
    bilan: "En cours : j'ai travaillé sur des accès distants (VPN IPsec, fibre noire, ADSL) et sur les réseaux d'accès. Il me reste à démontrer le déploiement d'un accès sans fil sécurisé et d'un système de communication d'entreprise comme la ToIP."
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
      { t: "Ce portfolio", d: "Site multipage en HTML, CSS et JavaScript, avec des outils réseau interactifs." }
    ],
    bilan: "En cours : j'ai développé des applications web sécurisées (DPI, GAP) et des applications mobiles personnelles. Il me reste à piloter un développement complet : cahier des charges, formation des utilisateurs et maintenance dans la durée."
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
      { t: "Projet énergie", d: "Volet commercial d'un projet d'autoconsommation collective, mené avec l'équipe technique du parcours IOM.", sae: "sae503" }
    ],
    bilan: "Acquis au niveau visé : j'ai coordonné ma partie de projets en équipe pluridisciplinaire, défendu mes choix et livré jusqu'à la démonstration. Je veux encore progresser sur la rédaction d'un cahier des charges ou d'un appel d'offres complet."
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
      { t: "Argumentaire commercial", d: "Présentation de l'offre freeSun aux communes et aux commerces, avec des chiffres cohérents et sourcés.", sae: "sae503" },
      { t: "Relation avec les usagers", d: "Traitement des demandes des agents pendant mon stage, avec documentation et traçabilité des interventions.", sae: "stage-lyon" }
    ],
    bilan: "Acquis au niveau visé : j'ai chiffré des solutions (neuf, reconditionné, location), porté un argumentaire commercial et suivi mes tâches avec une méthode agile. À renforcer : la prise en compte de l'accessibilité et du handicap dans mes projets."
  }
};
