# Architecture technique — ECE Learn

**Statut : ECE Learn Linux 1.0, validée le 28 décembre 2026 pour publication officielle.**

## Objectif et périmètre

ECE Learn est une plateforme pédagogique statique multi-matières. Le portail permet de sélectionner un niveau d'études et d'accéder aux cours disponibles. Chaque matière dispose de ses propres contenus et outils ; les services communs assurent la navigation, le stockage et la progression.

Le site utilise **HTML, CSS et JavaScript natifs**, sans framework, backend ni authentification.

## Structure actuelle — inventaire des fichiers versionnés

Cette arborescence résume les principaux fichiers et répertoires présents dans le dépôt ; elle n’est pas exhaustive. Elle n'inclut pas les cours futurs. Le dépôt Preview possède les mêmes fichiers **hors workflows**, adaptés à chaque environnement.

```text
ece-learn/
├── index.html                       # Point d'entrée du portail
├── README.md                        # Présentation et règles de validation
├── linux/                           # Accès au cours Linux
│   └── index.html                   # Point d'entrée du cours
├── assets/                          # Ressources graphiques
│   ├── ece-logo.jpg                 # Logo ECE
│   ├── favicon.svg                  # Icône du navigateur
│   └── fonts/                       # Polices ECE locales et licence OFL
├── css/                             # Présentation de l'interface
│   ├── tokens.css                   # Variables et constantes visuelles
│   ├── layout.css                   # Structure et adaptation responsive
│   ├── components.css               # Styles des composants
│   ├── portal.css                   # Styles du portail
│   ├── fonts.css                    # Déclarations des polices locales
│   └── styles.css                   # Point d'entrée des styles Linux
├── js/                              # Logique de l'application
│   ├── app.js                       # Coordination du cours Linux
│   ├── routing.js                   # Navigation et liens profonds Linux
│   ├── catalog.js                   # Catalogue des matières et niveaux
│   ├── portal.js                    # Interactions du portail
│   ├── storage.js                   # Stockage local du cours
│   ├── progress.js                  # Gestion de la progression Linux
│   └── revision.js                  # Cartographie et révisions personnalisées
├── components/                      # Composants pédagogiques Linux
│   ├── lesson.js                    # Présentation des leçons
│   ├── quiz.js                      # Questions et évaluations
│   ├── navigation.js                # Navigation pédagogique
│   └── enrichment.js                # Bibliothèque et entraînement formatif
├── courses/                         # Données et outils par matière
│   └── linux/                       # Cours Linux existant
│       ├── course.json              # Métadonnées du cours
│       ├── syllabus/                # Référentiel pédagogique
│       │   └── syllabus.json        # Domaines, notions et séances
│       ├── lessons/                 # Contenus pédagogiques
│       │   └── data.js              # Données des 79 notions
│       ├── concepts/                # 42 fiches conceptuelles
│       ├── practice/                 # 490 questions formatives
│       ├── labs/                    # Laboratoires pratiques, ateliers et diagnostics
│       │   ├── data.js              # Données des laboratoires
│       │   └── engine.js            # Logique des laboratoires
│       ├── simulators/              # Simulations Linux
│       │   ├── advanced.js          # Modèles complémentaires
│       │   └── index.js             # Catalogue et modèles historiques
│       └── terminal/                # Terminal et environnement simulés
│           ├── bash.js              # Atelier Bash : activités, diagnostics, interpréteur borné
│           ├── engine.js            # Moteur du terminal
│           └── fs.js                # Système de fichiers virtuel
├── tests/                           # Vérifications automatisées
│   ├── command-matrix.test.cjs      # Entrée historique redirigée vers la suite modulaire
│   ├── lessons.test.cjs             # Entrée historique redirigée
│   ├── simulator.test.cjs           # Entrée historique redirigée
│   ├── consolidation.test.mjs      # Comparaisons natives et robustesse
│   ├── lab-scientific.test.mjs      # Contrôles scientifiques des laboratoires
│   ├── smoke-browser.mjs            # Démarrage en navigateur desktop/mobile
│   └── smoke-static.mjs             # Vérifications statiques
├── docs/                            # Documentation du projet
│   ├── ARCHITECTURE.md              # Présent document
│   ├── DEPLOIEMENT-PREVIEW.md       # Procédure de déploiement Preview
│   ├── INVENTAIRE-TECHNIQUE.md     # Inventaire technique
│   ├── RECETTE-PREVIEW.md           # Procédure de recette
│   └── AUDIT-FINAL.md               # Validation de la version 1.0
└── .github/                         # Automatisation GitHub
    └── workflows/
        ├── simulator-tests.yml      # Régressions Linux (officiel uniquement)
        ├── verify-development.yml   # CI adaptée au dépôt / à la branche
        └── trigger-private-sync.yml  # Workflow propre à main, conservé
```

**Particularité Preview :** `simulator-tests.yml` n'y est pas présent ; `verify-development.yml` vérifie notamment la parité avec la branche de développement. Les composants et services actuels sont largement centrés sur Linux : leur réutilisation par d'autres matières n'est pas encore garantie.

## Catalogue et niveaux

Le portail propose **ING1, ING2 et ING3**. Le cours Linux est associé **à ING3 uniquement**. Réseaux, Programmation et Cybersécurité sont envisagés, sans affectation de niveau ni lien actif. Le choix du niveau est enregistré dans `ece_learn_selected_level` et ne contrôle pas l'accès par authentification.

## Cours Linux

Le cours contient **79 notions**, réparties en **7 domaines et 14 séances**, ainsi que **7 laboratoires**, **28 étapes de manipulation guidée**, un terminal, l'atelier Bash et **44 simulateurs**, avec trois modes pédagogiques et **7 missions de diagnostic**. Les données sont organisées sous `courses/linux/`.

La navigation directe est prise en charge :

| Activité | Chemin |
| --- | --- |
| Notion 12 | `/ece-learn/linux/?view=learn&notion=12` |
| Laboratoire 3 | `/ece-learn/linux/?view=lab&lab=3` |
| Ordonnancement CPU (route historique) | `/ece-learn/linux/?view=sim&simulateur=process` |
| Cycle des processus | `/ece-learn/linux/?view=sim&simulateur=lifecycle` |
| Mémoire virtuelle | `/ece-learn/linux/?view=sim&simulateur=memory` |
| Bibliothèque | `/ece-learn/linux/?view=catalog` |

## Persistance

Le navigateur conserve la progression Linux et le niveau choisi dans son `localStorage`.

- Site officiel : `ece_learn_linux_progress_2026`.
- Preview : `ece_learn_preview_linux_progress_2026`.
- Niveau : `ece_learn_selected_level`.

La séparation des clés empêche les essais sur Preview de modifier la progression du site officiel. Aucune synchronisation entre appareils n'est fournie.

## Environnements

- **Site officiel :** https://bm-ece.github.io/ece-learn/ — `bm-ece/ece-learn/main`.
- **Développement :** `bm-ece/ece-learn/develop/multicourse-platform`.
- **Preview :** https://bm-ece.github.io/ece-learn-preview/ — `bm-ece/ece-learn-preview/main`.

Les ressources utilisent des chemins relatifs compatibles avec les deux sites.

## Extension future — conventions et exemples (non implémentés)

Les exemples ci-dessous sont **prospectifs** : aucun dossier `reseaux/` ou `programmation/` n'est actuellement présent et aucun niveau ING ne leur est attribué. Ils illustrent une organisation possible, à valider au moment de concevoir un cours.

### Exemple A : Réseaux

```text
ece-learn/
├── reseaux/
│   └── index.html                   # Entrée du nouveau cours
└── courses/
    ├── linux/                       # Cours existant conservé
    └── reseaux/
        ├── course.json              # Métadonnées et configuration
        ├── syllabus/
        │   └── syllabus.json        # Programme Réseaux
        ├── lessons/
        │   └── data.js              # Leçons Réseaux
        ├── labs/
        │   ├── data.js              # Travaux pratiques
        │   └── engine.js            # Logique de validation
        └── simulators/
            └── index.js             # Simulation réseau éventuelle
```

### Exemple B : Programmation

```text
ece-learn/
├── programmation/
│   └── index.html                   # Entrée du nouveau cours
└── courses/
    └── programmation/
        ├── course.json              # Métadonnées du cours
        ├── syllabus/
        │   └── syllabus.json        # Programme pédagogique
        ├── lessons/
        │   └── data.js              # Notions
        ├── exercises/
        │   ├── data.js              # Exercices proposés
        │   └── engine.js            # Vérification des réponses
        └── editor/
            └── index.js             # Éditeur éventuel, si retenu
```

### Règles d'intégration

1. **Isoler les matières :** placer les données et outils spécifiques sous `courses/<matiere>/`, avec un point d'entrée propre si nécessaire. Ne pas insérer la logique d'un nouveau cours dans les moteurs Linux.
2. **Déclarer explicitement le cours :** mettre à jour `js/catalog.js` et définir son niveau seulement après décision pédagogique. Conserver les liens existants.
3. **Réutiliser avec discernement :** examiner `js/` et `components/` avant de mutualiser ; ne pas supposer que les modules actuellement centrés sur Linux sont génériques. Éviter les duplications inutiles.
4. **Isoler les données :** définir une progression et des clés `localStorage` distinctes par matière et par environnement ; ne pas écraser la progression Linux.
5. **Adapter les outils :** laboratoires, simulateurs, éditeurs ou terminaux sont facultatifs et propres aux besoins pédagogiques du cours.
6. **Tester et documenter :** compléter les tests, `README.md`, `ARCHITECTURE.md` et l'inventaire technique pour tout cours effectivement ajouté.
7. **Respecter le circuit de validation :** développement → CI verte → synchronisation Preview → parité hors workflows → recette → autorisation explicite → publication sur `main`. Préserver la référence graphique du portail et les workflows spécifiques.

## Qualité et évolutions

Les tests couvrent les contenus, les liens profonds, la navigation, les activités et la persistance sur des formats ordinateur et mobile. Le contrôle de parité compare les fichiers applicatifs entre développement et Preview, hors workflows.

La référence graphique validée est le commit `52354f55`. Toute modification visuelle ou publication sur le site officiel demande une validation explicite. La version 1.0 de Linux est validée pour publication ; la diffusion aux étudiants relève de l’enseignant.

Les prochaines matières, leurs niveaux et les éventuelles fonctions supplémentaires restent à définir et à valider.

Les modules `courses/linux/simulators/pedagogy.js` et `missions.js` ajoutent respectivement les trois modes et les incidents transversaux. Les modèles conservent leurs états indépendants et les réussites locales sont ajoutées au profil existant sans modifier le score XP.

Phase 4 : `courses/linux/labs/projects.js` contient les ateliers formatifs et leur restitution ; `labs/engine.js` gère les environnements isolés des laboratoires guidés et l'exécution via le terminal simulé existant. Les clés locales additives `guidedRuns`, `projectRuns` et `labProjectDone` préservent les validations historiques et séparent chaque environnement. La route `?view=labproject&lab=1` ouvre un atelier ; aucune commande native n'est exécutée.

Phase 4.2 : `courses/linux/labs/cases-data.js` contient les 14 incidents et critères ; `cases.js` gère les relevés immuables, preuves, décisions, notes et évaluateur Bash strict. Les routes `?view=labcases&domaine=3` et `?view=labcase&case=p3-seuil` permettent de filtrer et reprendre un cas. `caseRuns` (sans copie du système de fichiers, reconstruit à partir des fixtures) et `labCaseDone` sont des clés additives, séparées des laboratoires guidés, des ateliers, des missions de simulation et du terminal libre. Les références natives ne sont exécutées que dans les tests de développement, jamais dans le navigateur.

Phase 5 : `js/revision.js` contient les calculs purs de cartographie, répétition espacée, planning civil sur sept jours et validation des snapshots. Les clés locales additives `revisionLedger` (version 1, dernière observation par question), `revisionPrefs` (domaine et objectif) et `practiceSession` (version 1, identifiants, permutations, réponses, brouillon, échéance et durée) conservent le profil historique. La migration n'utilise que les observations datées des sessions antérieures ; aucune nouvelle observation n'est inventée. Les 100 derniers bilans restent conservés dans `practiceHistory`. L'export inclut le planning et l'éventuel brouillon ; la réinitialisation efface aussi ces clés. Le stockage est local, sans synchronisation ni garantie en cas d'effacement du navigateur. Les banques Moodle restent séparées.

Progression : `?view=progress` ouvre la vue d'ensemble ; `onglet=domaines`, `onglet=competences` et `onglet=revisions` donnent accès directement aux autres sections. Les onglets utilisent l'historique du navigateur, sans modifier les clés du profil ni les calculs.


### Navigation des simulateurs

`?view=sim` est le catalogue seul, avec `domaine` facultatif. Les routes historiques `?view=sim&simulateur=…` ouvrent le détail dans un dialogue natif ; `mode` et le filtre restent supportés. L'état d'ouverture et la position du catalogue sont des données de navigation (historique du navigateur), non des acquis pédagogiques. Les modèles et leur persistance restent indépendants.
