# Référentiel visuel ECE Learn Linux — consolidation ergonomique

Ce référentiel complète la charte ECE 2026 sans la remplacer. Il concerne les composants Linux, pas la pédagogie, les données, le portail ni les moteurs interactifs.

## Constat avant consolidation (Preview)

Mesure dans Chromium à 1 363 px : les huit bandeaux possédaient 46 px de marge intérieure haute et latérale ; Simulateurs et Laboratoires avaient 24 px en bas, les autres 46 px. Les titres avaient 10 px de marge haute et 18 px en bas. Le titre d'entrée d'une carte pouvait cumuler 20 px de marge intérieure et 27 px de marge haute (Configuration de session). Les filtres de catalogue mesuraient environ 42 à 48 px selon leur contexte. Les hauteurs des cartes dépendaient légitimement de leur contenu. Les boutons d'une même rangée de fiches étaient déjà alignés et les badges de simulateur étaient en regard du domaine.

## Règles retenues et justification

| Élément | Valeur | Justification |
| --- | --- | --- |
| Bandeau desktop (>900 px) | 36 px de marge intérieure sur les quatre côtés | Réduire l'espace avant le contenu tout en conservant une respiration supérieure à celle des cartes. |
| Bandeau tablette (481–900 px) | 24 px vertical, 20 px horizontal | Maintenir la hiérarchie avec moins de largeur. |
| Bandeau téléphone (≤480 px) | 20 px vertical, 16 px horizontal | Favoriser l'accès au contenu et éviter l'écrasement des titres longs. |
| Titre de bandeau | 0 px en haut, 16 px en bas ; 10 px au-dessus si précédé d'un surtitre direct | La marge intérieure suffit ; le surtitre reste distinct. Un en-tête composé avec badge règle son propre écart. |
| Police des titres | Funnel Display, taille responsive inchangée (maximum 51 px) | Conserver la hiérarchie et la charte. |
| Carte standard | 20 px desktop/tablette, 16 px téléphone | Conserver les cartes lisibles ; les cartes compactes, console et tableaux gardent leur densité adaptée. |
| Premier titre h2/h3 d'une carte | 0 px de marge supérieure | Éliminer le double espacement, sans supprimer les espacements des sous-sections internes. |
| Séparation des grandes sections | 24 px desktop, 20 px ≤900 px | Rythme distinct des espaces entre cartes (14 px). |
| Filtres de catalogue et de configuration | min. 48 px, min. 44 px ≤480 px, texte 15 px | Hauteur et lisibilité cohérentes ; les labels peuvent rester plus discrets. |
| Boutons d'action principaux et onglets | min. 44 px, largeur naturelle | Cible confortable, sans agrandir les contrôles denses des simulateurs et de l'arborescence. |
| Badges, couleurs, bordures, typographies | inchangés | Conserver les statuts déjà validés et leur hiérarchie. |

Les filtres Simulateurs/Laboratoires gardent un libellé et un compteur de résultats ; sur petit écran, ils s'empilent pour éviter un débordement. La Bibliothèque conserve deux champs, un compteur et une action séparés. Les cartes avec exemples de commandes, les étapes de mission et les panneaux techniques gardent leurs propres dispositions.

## Recette et limites

- Contrôle CSS et comparaison des marges du bandeau à largeur identique : anciennes règles du bandeau réappliquées temporairement par le test, sans modifier le contenu. Cette comparaison isole les marges, elle ne reconstitue pas l'ancien site complet.
- Six largeurs : 320, 390, 768, 1024, 1366 et 1920 px, avec les huit rubriques, les deux onglets Bibliothèque et un échantillon de pages d'activités et onglets Progression sur téléphone et ordinateur.
- Vérification des dimensions, des débordements horizontaux, de la taille des filtres, de l'alignement et des marges en tête de carte.
- Les tests scientifiques et fonctionnels existants restent nécessaires, ainsi que l'inspection visuelle de Preview et la validation humaine. Ce référentiel n'est ni un audit WCAG exhaustif, ni une certification de chaque état visuel.
