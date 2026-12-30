# Rapport de recette GATL RC9 · 30 décembre 2026

**Verdict : GO AVEC RÉSERVES, validé par Alix le 30/12/2026. RC9 FIGÉE.** Ce n'est pas une autorisation de production.

La phase suivante est la validation utilisateur, avec la [checklist des essais manuels](CHECKLIST-ESSAIS-RC9.md). Pendant cette phase, seule une anomalie bloquante confirmée par Alix peut entraîner une modification.

## 1. Version

| Élément | Valeur |
|---|---|
| Version testée | RC9, dossier `recette-rc8/` (le nom du dossier n'a pas changé) |
| Commit du code figé | `4a9a588` sur `main` ; les commits suivants n'ajoutent que ce rapport et la checklist |
| Repère de gel | étiquette `rc9-figee-2026-12-30` |
| Version précédente | `2f879c6`, gardée dans `sauvegarde/avant-rc9-finalisation-2f879c6` |
| Preuve de publication | Déploiement GitHub Pages du 30/12/2026, 13 h 43 UTC ; chaque fichier modifié est identique en ligne et dans son commit (7 sur 7, puis 3 sur 3) |
| Base utilisée | `gatl-dev` uniquement. Production non touchée |

Le commit `a28b556` cité dans la demande est sur la branche `apercu`. GitHub Pages sert `main`, qui contenait déjà le même correctif.

## 2. Liens

- Accueil : https://akhadiri-stack.github.io/apercu-recette/
- Professeur : https://akhadiri-stack.github.io/apercu-recette/recette-rc8/plateforme-professeur.html
- Élève : https://akhadiri-stack.github.io/apercu-recette/recette-rc8/plateforme-eleves.html

## 3. Brouillons et propositions

- 46 brouillons en base : 40 dans les classes réelles, 6 dans la classe de test.
- Les 40 brouillons réels sont traités : **28 propositions de note et 12 « non rendu »**. La demande annonçait 26 et 6 ; la base en contient davantage.
- Aucun doublon, aucune proposition orpheline, aucune note officielle créée à partir d'un brouillon. La date affichée est celle du travail de l'élève.
- 9 propositions sur 28 comptaient des réponses rédigées non corrigées, dans les points ou dans le barème. Elles ont été recalculées sans ces réponses ; les anciennes versions sont conservées.
- Aucune fonction accessible aux élèves ne lit ces propositions.

## 4. Anomalies corrigées

| Anomalie | Correction |
|---|---|
| Une proposition s'affichait comme « Note officielle » et entrait dans la moyenne et les suggestions CPRO | Elle est affichée à part ; elle devient officielle seulement si le professeur l'enregistre |
| Des points étaient estimés pour des réponses rédigées non corrigées | Points retirés de 9 propositions |
| Une question laissée vide pouvait compter comme un échec CPRO | Elle ne compte plus, quelle que soit la copie |
| L'auto-évaluation comptait deux fois avec la même copie | Comptée une seule fois |
| Une proposition restait affichée après la reprise ou la remise du travail | Elle disparaît |
| L'historique ne montrait pas la proposition d'origine | Il la montre |
| La carte « Portfolio » de l'élève menait à « Impossible d'ouvrir cet exercice » | Elle ouvre l'onglet « Mon portfolio » |

### Derniers correctifs, demandés par Alix avant le gel

| Demande | Résultat |
|---|---|
| Brouillons non validés hors du positionnement CPRO | Les 45 preuves issues de brouillons ne comptent plus. Les 124 autres preuves sont inchangées. Rien n'est supprimé : copies, réponses, propositions et preuves restent en base. Quand le professeur valide la note d'un brouillon, la preuve entre avec la note validée |
| `CAP-BUS-27` | La page affichait les points et l'explication après chaque décision, puis le score à la remise. Le serveur ne les donne plus avant la remise **et** l'ouverture de la correction par le professeur. Une note publiée seule s'affiche sans la correction |
| Cinq tables internes `gatl_sync` | Audit et protection : voir la partie 6 |
| Statuts dans les exports CPRO | Quatre statuts distincts : « Officiel · validé par le professeur », « Proposition · à valider », « À corriger par le professeur », « Non évalué ». Seul un résultat officiel porte un niveau. Le CSV du Bilan CPro indique aussi « valide », « propose », « a corriger » ou « non evalue » |

## 5. Fichiers et migrations

Fichiers modifiés : `plateforme-professeur.html`, `plateforme-eleves.html`, `cap-bus-ligne-27.html`, `pedagogie/cpro-bilan.js`.
Fichiers ajoutés : `pedagogie/propositions-notes.js`, `pedagogie/exports-cpro.js`, `pedagogie/exports-cpro-coeur.js`, `pedagogie/exports-cpro-source.html`.

Migrations ajoutées sur `gatl-dev` (les 7 précédentes étaient en place et n'ont pas été rejouées) :

1. `sauvegarde_avant_recette_rc9_20261230` : copie privée des données et des fonctions
2. `rc9_27_propositions_brouillons_et_cpro_fiables`
3. `rc9_27b_preuves_brouillons_autre_vocabulaire`
4. `rc9_28_gel_cpro_sans_brouillon_non_valide`
5. `rc9_29_gel_tables_internes_rls`
6. `rc9_30_gel_ligne27_score_apres_autorisation`

## 6. Audit des tables internes

| Point vérifié | Constat |
|---|---|
| Contenu | Un historique d'activités et quatre petites tables techniques de reprise |
| Droits | Propriétaire de la base seulement. Aucun accès pour les élèves, les visiteurs ou les comptes connectés ; schéma non exposé sur Internet |
| Fonctions associées | Deux, qui contrôlent la session élève ou le professeur de la classe avant de lire |
| Autres dépendances | Aucune vue, aucun déclencheur ajouté, aucune diffusion en direct |
| Protection ajoutée | Protection par ligne activée sur les 5 tables, sans règle d'accès, donc fermée par défaut ; même mesure sur la sauvegarde du 30/12 |
| Non-régression | Historique identique avant et après, empreinte comprise ; les deux fonctions refusent toujours un accès sans session valable ; l'accès direct par Internet est refusé |

## 7. Tests

« Simulé » signifie : vraies pages dans un vrai navigateur, serveur remplacé, élèves fictifs, rien d'envoyé en base.

| Domaine | Nature | Résultat final |
|---|---|---|
| Portail professeur, tous les onglets, notes et propositions | Simulé, Chrome et Brave | 56/56 et 56/56 |
| Portail élève : code, catalogue, saisie, sauvegarde automatique, panne réseau, reprise, remise, copie en lecture seule, onglets, impression, vacances | Simulé, Chrome et Brave | 33/33 et 33/33 |
| Ouverture des 45 fiches d'exercice avec leur contenu actuel | Simulé, Chrome | 10/10 contrôles, 45/45 fiches |
| Ligne 27, partie complète : 20 décisions, remise, note seule, correction autorisée | Simulé, Chrome et Brave | 11/11 et 11/11 |
| Ligne 27, règle du serveur : brouillon ou remise, correction fermée ou ouverte, autre élève | Fonction réelle sur tables temporaires | 5/5, seul le cas « remise et correction ouverte » répond |
| CPRO, brouillons exclus puis note validée | Fonction réelle ; validation simulée sur table temporaire | 45 exclues, 124 inchangées, preuve validée bien intégrée |
| Export CPRO, statuts en CSV, XLSX, DOCX, HTML et JSON | Local | 10/10 |
| Export CPRO, calculs et fichiers | Local | 12/12 |
| Export CPRO, écran professeur | Simulé, Chrome | 19/19 |
| 150 pages à 1366 et 390 px | Simulé, Chrome | 149 sans erreur JavaScript, 0 lien mort, 0 débordement |
| 3D, Château d'Épluches : 15 exercices de quai et de conduite | Démonstration locale, Chrome | 15/15 démarrent, l'engin attend la réponse puis répond au clavier |
| 3D, Noroît : 8 exercices | Démonstration locale, Chrome | 8/8, mêmes contrôles |
| 3D à pied, collisions, sur les deux sites | Démonstration locale, Chrome | 46 m parcourus par site, aucune traversée d'obstacle, aucun mouvement involontaire |
| Simulateur Noroît autonome, 1366 et 390 px | Local | S'ouvre sans erreur |
| Word et Excel sur les fichiers exportés | Réel | S'ouvrent, accents corrects |
| Données avant et après | Réel, lecture seule | 0 différence sur les notes officielles et les copies |
| Pages publiées | Réel, sans connexion | Fichiers identiques au commit |

La seule page en erreur est `demo-chateau-3d/entrepot-v34-manutention.html` : ancien fichier isolé, aucune page n'y mène. Après les derniers correctifs, les portails, les exports, la Ligne 27 et les 150 pages ont été repassés. La 3D, non modifiée, ne l'a pas été. Certains contrôles ont d'abord échoué ; tous les échecs restants venaient du banc d'essai, sauf l'onglet « séquence » de l'export et la carte Portfolio, tous deux corrigés puis repassés.

### Non réalisés

- Connexion, enregistrement, remise et refus entre classes avec un vrai compte fictif sur le serveur.
- Connexion réelle du professeur au tableau de bord.
- Chromebook réel. Seules des tailles d'écran ont été simulées.
- Import réel dans le CPRO officiel.
- Exercices 3D joués jusqu'au bilan, et enregistrement de leur résultat.
- Impression sur papier. Le PDF a été produit.
- Modules CAP RC, E21, E22, E32, CV, lettres et entretiens : ouverture des pages vérifiée, parcours complets non joués.

## 8. Export vers CPRO

| Catégorie | État |
|---|---|
| **Export natif CPRO vérifié** | **Aucun.** CPRO a son propre format de scénario (SCPRO), mais sa structure n'est pas publiée. Rien n'a été inventé |
| **Export documentaire** | XLSX, CSV UTF-8, DOCX, PDF par impression, JSON ; une fiche ou un groupe |
| **Transfert assisté** | Champs dans l'ordre de CPRO, bouton « Copier » par champ, champs manquants signalés |
| **Restant à valider** | Remplissage du CSV d'évaluation exporté par CPRO, documenté par CPRO en 2022 pour une autre filière. À essayer d'abord sur une situation fictive |

- Accès : onglet « Exports pédagogiques / CPRO », ou bouton « Exporter vers CPRO » dans une fiche.
- Contenus : scénario, séance, séquence, situation, exercice, activité 3D.
- Noms masqués par défaut. Rien n'est envoyé à un service externe. Aucune note modifiée.
- « Non évalué » n'est jamais transformé en « non acquis ». Un code inconnu est signalé.
- La correspondance niveau 4 = V, 3 = P, 2 = E, 1 = X est une proposition à confirmer.

## 9. Réserves

1. Les modules d'entraînement CAP R et les exercices 3D affichent leur résultat à l'élève en fin d'activité : c'est leur fonctionnement d'autocorrection. Non modifiés, car seule la Ligne 27 était demandée.
2. Dans la classe de test, `CEL-LOG-69` et `CMD150-09` ont une correction réglée sur « Dès la remise ». C'est un réglage explicite du professeur, conservé.
3. La moyenne des propositions donne le même poids à une proposition sur une question et à une proposition complète.
4. Les accès élèves sont fermés jusqu'au 4 janvier 2027 à 8 h 30, sauf comptes de test autorisés.
5. Limites déjà connues : résultats du simulateur Noroît autonome et de plusieurs exercices de quai gardés sur l'appareil ; résultats E21, E22 et E32 gardés dans le navigateur ; 8 situations sur 9 non reliées à la base ; 15 pages citées par le catalogue mais absentes.

Idées 3D souhaitées mais jamais développées : elles ne sont pas des régressions et n'ont pas été ajoutées.

## 10. Retour arrière

1. **Site** : annuler `4a9a588`, puis si besoin `62190eb` (`git revert`), et envoyer sur `main`. La branche `sauvegarde/avant-rc9-finalisation-2f879c6` garde l'état précédent.
2. **Fonctions de la base** : rejouer les définitions gardées dans `sauvegarde_rc9_20261230.fonctions_avant_gel` (derniers correctifs) ou `sauvegarde_rc9_20261230.fonctions` (état du matin).
3. **Propositions** : les 9 nouvelles versions portent les numéros 55 à 63 ; les anciennes sont intactes. Rétablir les preuves CPRO depuis `sauvegarde_rc9_20261230.cel_cpro_imports`. À faire seulement avec l'accord d'Alix.

## 11. Essais manuels

Voir [CHECKLIST-ESSAIS-RC9.md](CHECKLIST-ESSAIS-RC9.md).
