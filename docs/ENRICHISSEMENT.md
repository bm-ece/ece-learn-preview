# Enrichissement pédagogique — lot 1
- 42 concepts originaux (6 par chapitre), rattachés aux sections pré-Lab des supports LaTeX et aux fiches pratiques historiques. Identifiants C-Pn-nn distincts des liens 1–79.
- 140 questions formatives indépendantes, 20 par chapitre : 11 QCU, 5 QCM, 2 V/F, 2 RC ; 6 Comprendre, 8 Appliquer, 6 Analyser. Objectif ultérieur : 490 après recette pédagogique.
- Les banques Moodle privées ne sont ni copiées, ni importées dans ce site public. Les réponses formatives locales sont inspectables dans le code : ce module n'est pas une évaluation officielle sécurisée.
- Les examens blancs du lot 1 mélangent l'ordre des questions et des réponses (pas encore plusieurs tirages distincts dans une même partie). Chronomètre facultatif. Une actualisation de la page interrompt la session en cours ; les bilans terminés sont sauvegardés.
- Les concepts étudiés sont déclaratifs ; la réussite aux exercices est suivie séparément des XP historiques. La progression et les résultats restent dans le navigateur, sans authentification ni synchronisation.
- Les nouveaux simulateurs et les laboratoires enrichis feront l'objet d'une étape ultérieure.

## Phase 1 — finalisation de la bibliothèque (recette enseignant en Preview)
- 121 fiches, réparties en 79 fiches pratiques et 42 fiches conceptuelles. Tous les identifiants, les URLs, les exercices et l'ancien calcul XP sont conservés.
- Chaque fiche pratique indique un objectif d'apprentissage et une référence exacte (section et sous-section) de son support. Chaque concept contient un objectif, deux points clés, une observation guidée et une ou plusieurs références aux sections du cours.
- Les associations entre les deux bibliothèques sont réciproques. Les liens transversaux historiques restent disponibles, y compris les exemples relatifs au démarrage qui se travaillent dans les domaines processus et services.
- L'accueil, la progression par domaine et les compteurs distinguent fiches pratiques validées et concepts déclarés étudiés. Une étape terminée suppose maintenant aussi d'avoir étudié ses six concepts. Cela ne change ni les validations historiques ni les XP.
- L'audit local des intitulés des sept supports LaTeX (avant les sections Lab) est reproductible avec `python tests/verify-course-alignment.py /chemin/vers/les/archives`. Aucun support privé n'est ajouté au dépôt. L'audit vérifie les références, pas l'exhaustivité de tous les sujets du cours ni la validation pédagogique par l'enseignant.
- Le lot de 140 questions reste inchangé. Les 350 questions supplémentaires, les simulateurs et les laboratoires enrichis relèvent des phases suivantes.

### Bibliothèque unifiée
La navigation latérale propose une seule entrée **Bibliothèque**, avec deux onglets : **Fiches conceptuelles (42)** pour comprendre et **Fiches pratiques (79)** pour appliquer. L'entrée générale ouvre les concepts ; depuis une fiche détaillée, elle revient à son type et son domaine. Les liens directs historiques `?view=catalog`, `?view=concepts`, `?view=learn&notion=...` et `?view=concept&concept=...` sont conservés. Le filtre de domaine reste commun aux onglets ; la recherche est propre à chaque type et se réinitialise au changement d'onglet. L'entraînement est une rubrique distincte. Aucun contenu, identifiant ni état de progression n'est modifié.

### Tableau de bord harmonisé
L'accueil présente quatre cartes dans l'ordre Fiches conceptuelles étudiées (sur 42), Fiches pratiques validées (sur 79), Laboratoires réussis (sur 7) et Questions disponibles (140 dans le lot 1). Les trois indicateurs de progression ont des barres ; l'entraînement affiche le nombre de sessions terminées enregistrées, sans assimiler le stock de questions à des validations. Chaque carte ouvre son activité. Quatre colonnes sur grand écran, deux sur écran intermédiaire et une sur petit écran. L'en-tête suit l'ordre concepts, fiches pratiques, laboratoires, XP. Les deux descriptions de la Bibliothèque reprennent exactement la formulation validée par l'enseignant. Les données pédagogiques et les clés de progression ne changent pas.
La navigation ouvre désormais chaque destination en haut de son panneau de contenu, y compris depuis les cartes situées en bas de l'accueil : le défilement indépendant sur ordinateur et celui de la fenêtre sur mobile sont traités ensemble.

Les intitulés des deux collections sont harmonisés sur les onglets, les retours à la bibliothèque, le parcours et la progression. Les compteurs de l’en-tête emploient les formes courtes « fiches conceptuelles » et « fiches pratiques », tandis que les cartes du tableau de bord précisent « étudiées » et « validées ».
