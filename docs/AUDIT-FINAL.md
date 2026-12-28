# Audit final – ECE Learn Linux (28 décembre 2026)

**Statut : ECE Learn Linux 1.0, validée le 28 décembre 2026 pour publication officielle.** La recette de développement et de Preview a réussi ; l’enseignant a donné son accord final. Les cinq phases et le lot de consolidation constituent la version 1.0. La clôture du chantier initial est actée sous réserve du succès des vérifications de publication sur `main`.

## Périmètre et référentiels

- Sept domaines du syllabus ECE OS Linux S6 et les supports de cours LaTeX ; 14 titres de séances et activités/TP synchronisés avec [le syllabus officiel](https://github.com/bm-ece/ece-os-linux-s6/blob/main/public/syllabus.html).
- Bibliothèque : 42 fiches conceptuelles et 79 pratiques ; identifiants, objectifs et références conservés.
- Entraînement : 490 questions formatives, 70 par domaine ; entraînement exclusivement formatif et indépendant des examens officiels. Les banques d’examen sont strictement exclues : aucun accès nécessaire, aucune modification, reproduction, importation ou référence vers leurs dépôts dans la plateforme.
- 44 simulations, 44 défis, 7 missions, 7 laboratoires guidés, 7 ateliers et 14 diagnostics autonomes ; progression et révisions personnalisées.
- Charte ECE 2026 : couleurs existantes, polices locales Funnel Display et Funnel Sans. Source : [Google Fonts](https://github.com/google/fonts/tree/main/ofl), licence SIL OFL dans assets/fonts/OFL.txt.

## Corrections

| Axe | Consolidation |
|---|---|
| Exactitude | PID/STAT avec ps -eo pid,stat,comm ; formulation de pipefail, tee, xargs et fichier ordinaire lisible. Aucune modification des identifiants ou bonnes réponses positionnelles. |
| Terminal | Redirections ordonnées, entrée standard, duplication de descripteurs, arguments cités, grep -F, wc -m, sort -u, sed ligne par ligne, erreurs et destinations de fichiers. Limites explicites et absence d'exécution réelle. |
| Persistance | Validation des structures, bornage indices et tentatives ; conservation des textes personnels, migration historique des chemins uniquement, protection de la racine. |
| Ergonomie | Polices de charte locales hors ligne ; contraste amélioré des boutons principaux ; lien clavier vers le contenu, navigation focalisée sur le titre, régions d'annonce de corrections. |
| Cohérence | Titres de séances et activités/TP alignés sur le syllabus actuel sans changer l'ordre des 79 notions et des sept domaines. |
| Recette | Suite statique et scientifique ; 80 commandes de référence et 12 cas Bash sur Linux natif ; 17 nouvelles comparaisons terminal (espacement wc normalisé) et tests de redirections, fichiers, stockage et polices. Anciens points d'entrée monolithiques redirigés vers la suite modulaire. |

## Limites assumées

Le terminal n'est pas GNU Bash : traitement de texte et options constituent un sous-ensemble, les observations système (dont l'instantané enrichi ps sans option) sont fictives ; ni processus, droits, liens ni connexions réels ne sont modifiés. Les performances et permissions réelles doivent être étudiées sur une machine Linux. Les mesures de réussite restent formatives, locales et non certificatives. Cette recette d'accessibilité ciblée ne constitue pas un audit WCAG exhaustif. Les tests de navigateur ne remplacent pas la validation visuelle humaine et les essais sur appareils physiques.

## Recette et publication

`node tests/smoke-static.mjs`, `node tests/consolidation.test.mjs`, `node tests/smoke-browser.mjs` (Playwright/Chromium). Vérifier sur Preview la lisibilité et la navigation des pages, la persistance, le terminal et les simulateurs. Conserver le workflow propre à la branche officielle main ; ne pas rétablir version-stable.

Recette finale validée par l’enseignant le 28 décembre 2026. Vérifications prépublication réussies : [développement](https://github.com/bm-ece/ece-learn/actions/runs/52331143113), [Preview](https://github.com/bm-ece/ece-learn-preview/actions/runs/52331164756) et [déploiement Preview](https://github.com/bm-ece/ece-learn-preview/actions/runs/52331162254). Publication autorisée sur `main`, en conservant ses workflows et l’historique des branches. Aucun dépôt de banques d’examen n’est impliqué.
