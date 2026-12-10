# Portfolio — Emile Frezza

Site portfolio du BUT R&T (parcours Pilotage de projets de réseaux), en HTML, CSS et JavaScript, sans framework ni étape de build.

## Les pages

| Fichier | Contenu |
|---|---|
| `index.html` | Accueil, carte des compétences, terminal interactif |
| `competences.html` | Les 5 compétences, radar, matrice SAÉ × compétences (lien direct : `competences.html#c3`) |
| `projets.html` | Fiches d'analyse des SAÉ et du stage, cycle réflexif (lien direct : `projets.html#sae502`) |
| `labo.html` | Atelier à 7 onglets : mes infras, simulateur façon Packet Tracer, console Cisco IOS, Wireshark simulé, défis (panne, tickets helpdesk, quiz), modèle OSI, sous-réseaux et VLSM (lien direct : `labo.html#sim`, `#cli`, `#wire`, `#defis`…) |
| `parcours.html` | Frise en barres, timeline, outils |
| `passions.html` | Sport collectif, jeux vidéo, informatique, montagne, avec une scène interactive chacune |
| `contact.html` | Coordonnées, fenêtre de stage, préparation d'un message |

Le labo est découpé en fichiers `assets/labo-*.js` (un par outil) et `assets/labo.css`. Le style et les effets communs (menu, curseur, transitions, palette Ctrl+K, fond animé) sont dans `assets/neon.css` et `assets/core.js`.

## Mettre en ligne sur GitHub Pages

1. Crée un dépôt nommé `emlfrz.github.io` sur GitHub (ou n'importe quel nom).
2. Envoie tout le contenu de ce dossier à la racine du dépôt (les 6 fichiers `.html`, le dossier `assets/` et `README.md`).
3. Dans le dépôt, va dans **Settings → Pages**, puis choisis **Deploy from a branch**, la branche `main` et le dossier `/ (root)`.
4. Le site sera en ligne à l'adresse `https://emlfrz.github.io/` (ou `https://emlfrz.github.io/NOM-DU-DEPOT/`).

## Modifier le contenu

Tout le texte se trouve dans **`assets/data.js`**, inutile de toucher au reste :

| Ce que tu veux changer | Où |
|---|---|
| Auto-positionnement par compétence | `COMPETENCES[].auto` → `"renforcer"`, `"en cours"` ou `"acquis"` |
| Analyse de pratique d'une SAÉ | `SAE[].analyse` (situation de départ, ce que j'ai fait, difficulté, solution, ce que j'en retiens) |
| Preuves (captures, PDF, vidéo) | `SAE[].preuves` → `[{ label: "Schéma réseau", href: "assets/preuves/schema.png" }]` |
| Compétences mobilisées par une SAÉ | `SAE[].comps` → `["c1", "c4"]` |
| Détail d'une compétence (niveaux, preuves, bilan) | `COMP_DETAIL.c1` … `c5` → `bilan: "…"` |
| Frise du parcours | `PARCOURS` |
| Passions (textes, détails perso) | `PASSIONS` → `details: "…"` |
| Schéma réseau interactif | `TOPOS` (machines, positions de 0 à 1, liens ; `[a, b, 1]` = lien de supervision) |

Un champ à `null` s'affiche « À compléter » sur le site.

- **LinkedIn** : décommente la ligne prévue dans `contact.html` et mets l'URL de ton profil.
- **CV** : remplace `assets/Emile_FREZZA_CV.pdf` par ta nouvelle version, sous le même nom.
