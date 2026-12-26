# Audit phase 5 — Suivi personnalisé de l'apprentissage

**Périmètre :** formation autonome Linux, 7 domaines, 42 fiches conceptuelles, 490 questions formatives originales. Plateforme de test interne. Aucune note officielle, publication de banque Moodle ou modification des supports.

| Étape | Contrôle de cohérence |
|---|---|
| 5.5 | Cartographie des 42 thèmes, référentiel inchangé, chaque réponse reliée par identifiant stable ; non-réponse distincte d'échec ; derniers résultats et mode d'observation distingués des fiches déclarées étudiées. |
| 5.6 | J+1 après réponse guidée/incorrecte/partielle ; 1/3/7/14/30 jours après réussites complètes sans indice à échéance ; réussite anticipée sans report ; migration et validation des observations ; aucune échéance pour non-réponse. |
| 5.7 | Sept dates civiles consécutives, priorité aux scores faibles puis dates anciennes, même question une seule fois prévue, capacité réglable, reports et total restant, préférences locales. |
| 5.8 | Identifiants connus, ordre valide, réponses et brouillon restaurés, durée et échéance de l'examen conservées, reprise sans écrasement, expiration unique et abandon explicite sans bilan. |
| 5.9 | Tests statiques, cohérence du référentiel, non-régression des phases 1–4, clés Preview/officiel séparées, tests navigateur bureau/mobile et procédure de recette enseignant. |

## Règles et limites pédagogiques

- Les observations formatives sont des indications de travail, pas des estimations psychométriques ou une preuve de compétence professionnelle. Le mode sans indice désigne l'interface : il ne garantit pas l'absence d'aide extérieure.
- Une réponse non soumise ne contribue pas aux observations ni aux échéances. Le score de bilan historique inclut les questions non répondues comme non réussies, indépendamment de la cartographie.
- Les intervalles sont une heuristique explicite, non une adaptation validée expérimentalement. Le calendrier projette les échéances connues sans anticiper les résultats futurs ; le volume est un objectif, pas une limite.
- Seuls les bilans terminés alimentent les observations. Le brouillon actif reste distinct, et une session abandonnée ne modifie pas la cartographie ni le planning.
- Une session active et un profil par navigateur/environnement. Pas de serveur, notifications, synchronisation entre appareils, garantie anti-triche ou gestion collaborative multi-onglets. Un changement d'heure système peut influer sur le chronomètre. L'export JSON peut contenir le brouillon : à conserver localement. Un stockage indisponible est signalé dans la session.
- Aucun changement des énoncés, réponses ou corrections pédagogiques des 490 questions ; aucune donnée issue des banques Moodle.

## Contrôles et recette

Le test statique comporte des vérifications des transitions, de la migration, des échéances, de la capacité, de la cartographie et de la restauration de snapshots valides ou invalides. Le test navigateur couvre les parcours historiques et les nouvelles interactions (cartographie, planning, révision, sauvegarde, restauration, examen échu, abandon, mobile). La comparaison aux supports LaTeX se fait localement avec le script existant, sans ajouter les supports au dépôt public.

La réussite des workflows de développement puis de Preview, ainsi que la parité hors workflows et la publication Pages, sont à vérifier pour le commit livré. Recette enseignant : ouvrir Progression, changer de domaine et d'objectif, terminer un entraînement, constater le calendrier et les thèmes, commencer un nouvel entraînement, recharger puis reprendre. Tester également sur mobile. Aucun déploiement officiel sans validation explicite.

Ajustements de recette : vérifier l’ordre du menu, le texte introductif, le filtre indépendant de progression, la conservation du compteur global et la largeur de la carte unique sur ordinateur et mobile.

Recette de la sous-navigation : onglet par défaut, contenu exclusif, filtres indépendants, liens directs, rechargement, historique précédent/suivant, accès au planning depuis l’entraînement, conservation des bilans et reprise. Sauvegarde de l’état antérieur dans `backup/phase5-avant-onglets-20261226`.
