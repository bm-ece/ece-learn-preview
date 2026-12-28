# Environnements et déploiement — ECE Learn

**Statut : ECE Learn Linux 1.0, validée le 28 décembre 2026 pour publication officielle.**

## Environnements

| Environnement | Dépôt et branche | URL |
| --- | --- | --- |
| Site officiel | `bm-ece/ece-learn` — `main` | https://bm-ece.github.io/ece-learn/ |
| Linux | Même dépôt — `main` | https://bm-ece.github.io/ece-learn/linux/ |
| Preview | `bm-ece/ece-learn-preview` — `main` | https://bm-ece.github.io/ece-learn-preview/ |
| Développement | `bm-ece/ece-learn` — `develop/multicourse-platform` | Branche de travail |

Les deux sites sont publiés via GitHub Pages. Le site officiel est la référence de diffusion de la version validée ; Preview conserve son rôle d’environnement de recette.

## Circuit de mise à jour

1. Développer sur `develop/multicourse-platform`.
2. Obtenir une CI verte, comprenant les tests statiques et navigateur.
3. Synchroniser tous les fichiers applicatifs vers `bm-ece/ece-learn-preview/main`.
4. Vérifier le contrôle de parité des fichiers, hors `.github/workflows/`.
5. Vérifier le déploiement Pages et réaliser la recette sur Preview.
6. Modifier `bm-ece/ece-learn/main` uniquement après autorisation explicite, puis vérifier ses tests et son déploiement.

Les workflows diffèrent selon les dépôts et ne sont pas copiés lors de la synchronisation. Celle-ci doit être complète et contrôlée.

## Chemins

| Usage | Site officiel | Preview |
| --- | --- | --- |
| Portail | `/ece-learn/` | `/ece-learn-preview/` |
| Linux | `/ece-learn/linux/` | `/ece-learn-preview/linux/` |
| Notion 12 | `/ece-learn/linux/?view=learn&notion=12` | `/ece-learn-preview/linux/?view=learn&notion=12` |

## Données locales

Les deux sites utilisent la même origine `bm-ece.github.io`, donc des clés distinctes sont nécessaires :

- Site officiel : `ece_learn_linux_progress_2026`.
- Preview : `ece_learn_preview_linux_progress_2026`.
- Niveau choisi : `ece_learn_selected_level`.

Le stockage est local au navigateur. Les données de progression existantes sont conservées lors des mises à jour ; aucune synchronisation entre appareils n’est fournie.

## Précautions

Préserver la référence graphique du portail (`52354f55`). Ne pas confondre la réussite d’un déploiement GitHub Pages avec la validation pédagogique. La version 1.0 a reçu cette validation ; toute évolution ultérieure suit le circuit de recette.
