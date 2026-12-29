# ECE Learn

**Votre espace d'apprentissage interactif**

ECE Learn est une plateforme pédagogique ECE. **ECE Learn Linux — version 1.0 — est validée le 28 décembre 2026 pour publication officielle**, à l’issue des cinq phases et du lot de consolidation. Elle est prête à être mise à disposition des étudiants par l’enseignant.

## Accès et environnements

- **Site officiel :** https://bm-ece.github.io/ece-learn/ — dépôt `bm-ece/ece-learn`, branche `main`.
- **Cours Linux :** https://bm-ece.github.io/ece-learn/linux/.
- **Preview :** https://bm-ece.github.io/ece-learn-preview/ — dépôt `bm-ece/ece-learn-preview`, branche `main`.
- **Développement :** branche `develop/multicourse-platform` du dépôt `bm-ece/ece-learn`.

## Fonctionnement actuel

Le portail propose ING1, ING2 et ING3. **Linux est associé uniquement à ING3**. Réseaux, Programmation et Cybersécurité ne sont pas encore disponibles et n'ont pas de niveau attribué. Le choix du niveau filtre le catalogue, sans empêcher l'ouverture d'un lien direct.

Le cours Linux comporte **79 fiches pratiques, 42 fiches conceptuelles (121 au total), 490 questions formatives, 7 domaines, 14 séances, 7 laboratoires, 28 étapes de manipulation guidée, un terminal, un atelier Bash, 44 simulateurs (44 défis, 7 missions de diagnostic transversales), 7 ateliers d’application et 14 diagnostics autonomes**.

## Architecture

- `index.html` : portail ECE Learn ; `linux/index.html` : cours Linux.
- `js/catalog.js`, `js/portal.js` : catalogue et choix du niveau.
- `js/routing.js`, `js/storage.js`, `js/progress.js`, `js/app.js` : navigation, sauvegarde et fonctionnement Linux.
- `components/` : leçons, quiz et navigation.
- `courses/linux/` : contenus, laboratoires, simulateurs et terminal.
- `css/` : présentation ; `tests/` et `.github/workflows/` : vérifications.

## Données locales

La progression Linux utilise `ece_learn_linux_progress_2026` sur le site officiel et `ece_learn_preview_linux_progress_2026` sur Preview. Le niveau choisi est mémorisé sous `ece_learn_selected_level`.

Les données sont enregistrées localement dans le navigateur ; elles ne constituent ni un compte étudiant ni une synchronisation entre appareils. Les données du navigateur restent locales ; une réinitialisation relève d’une décision explicite de l’utilisateur.

## Règles de développement et de validation

Le portail conserve sa référence graphique validée au commit `52354f55`. Toute modification visuelle nécessite un accord préalable.

Circuit de travail : **développement → CI verte → synchronisation complète Preview → contrôle de parité → recette → autorisation explicite de publication**. La branche `main` correspond au site officiel de diffusion. Les évolutions ultérieures suivent le même circuit de validation. Le chantier initial est clôturé après la réussite des contrôles de publication.

Voir [audit final](docs/AUDIT-FINAL.md), [architecture](docs/ARCHITECTURE.md), [inventaire technique](docs/INVENTAIRE-TECHNIQUE.md), [déploiement Preview](docs/DEPLOIEMENT-PREVIEW.md) et [recette](docs/RECETTE-PREVIEW.md).

Les concepts et les résultats des sessions formatives utilisent des champs additionnels dans la sauvegarde locale existante. Les anciennes validations, les identifiants 1–79 et les clés de stockage restent inchangés. Voir [enrichissement pédagogique](docs/ENRICHISSEMENT.md).
