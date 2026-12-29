# TRAVAIL EN COURS · recette GATL

Branche de test : **`recette/depuis-main`**, créée le 29/12/2026 depuis `main` (`b09444b`), à la demande d'Alix. L'ancienne branche `recette/lots-gatl` (lots 0 à 17, partie de `49f0685`) est gardée telle quelle : ne plus y travailler.
À relire en premier après toute interruption.

## Règles du chantier

- Travail sur cette branche seulement : `main`, `apercu`, `Test-WMS` et le portail principal ne sont pas touchés.
- Aucune fusion, publication ni migration de base.
- Données et comptes fictifs uniquement. Le dépôt est **public** : ne rien y écrire de personnel.
- Toute évolution est faite et testée dans **Noroît** et **Château d'Épluches**.
- Rien n'est « terminé » sans preuve de test.

## Hypothèses de travail

| Sujet | Hypothèse retenue | Statut |
|---|---|---|
| Classe 2CAPR | « 2CAPR – CAP Relation Clientèle » | **À confirmer** |
| PFMP | Module autonome, sans lien ni modification de Pronote ou CPRO | Échanges éventuels à étudier plus tard |
| Base de développement | Une seule modification, sur `gatl-dev` uniquement | Accord écrit d'Alix et application le 25/12/2026 |
| Bulletin et comportement | Données fictives seulement. Alix demandera l'avis du DPD avant l'usage réel | Avis attendu |
| GitHub Pages | Laissé tel quel sur la version d'origine. Rien de nouveau publié | Décidé le 25/12/2026 |
| Priorités | Comparatif des plateformes validé le 25/12/2026 | Validé |

## 1. État des lieux (avant toute modification)

### Dépôt

- 191 fichiers. Une page d'essai à la racine et la recette RC8/RC9 dans `recette-rc8/`.
- Un seul commit accessible : pas d'historique ni de fichier de migration dans ce dépôt.
- `main` et `apercu` sont identiques. La branche par défaut est `apercu`.
- **GitHub Pages était déjà actif avant ce chantier** : une publication de `main` a réussi le 24/12/2026 à 23 h 20 UTC. Rien n'a été changé à ce réglage.
- Toutes les pages connectées visent `gatl-dev`. Aucune ne vise `gatl-pilote`. Seule la clé publique figure dans les fichiers.

### Contenu

| Ensemble | Emplacement | Constat |
|---|---|---|
| Portail élèves | `plateforme-eleves.html` | Catalogue de 285 entrées, 14 modules, portfolio, parcours guidé, documents flottants |
| Portail professeur | `plateforme-professeur.html` | Page de connexion : **le tableau de bord lui-même est stocké en base** (version `rc79-dec14-v3`, empreinte vérifiée), puis complété par les scripts de `pedagogie/` |
| Dossiers logistiques | `logistique/cel-log-01` à `73` | 73 pages |
| Modules de l'entrepôt | `modules-entrepot/` | 20 exercices, plus bilan, illustrations et accueil |
| CAP | `modules-capr/`, `cap-bus-ligne-27.html` | 5 modules, plus la ligne 27 |
| Entrepôt 3D | `demo-chateau-3d/entrepot-v34-portail.html` | Titre « V44 ». Contient **les deux sites** : Château d'Épluches et Noroît |
| Noroît, rangement | `logistique/noroit-rangement-palettes.html` | Simulateur séparé : 3 modes, 5 épreuves cariste, résultats gardés dans le navigateur |
| PFMP | `pedagogie/PFMP-*.html` | CV, lettre, entretien, recherche de stage. **Aucun suivi** de candidatures ni de période |

### Écarts Noroît / Château d'Épluches

| Fonction | Château d'Épluches | Noroît |
|---|---|---|
| Quai arrière : charger, décharger, contrôler | Présent | Présent (même moteur) |
| Déchargement latéral, camion bâché | **Absent** (cité comme mauvaise réponse) | **Absent** |
| Vues globale, suivi, conducteur, près de l'engin, fourches | 5 vues | 5 vues dans l'entrepôt 3D ; 3 vues dans le simulateur séparé |
| Niveaux de qualité graphique | 3 | 3 |
| Résultats remontés au professeur | Entrepôt 3D : oui | Simulateur séparé : **non**, stockage local |
| Dossiers logistiques écrits | Entreprise principale | Présent surtout comme client |

### Anomalies et points de vigilance

| N° | Constat | Gravité |
|---|---|---|
| A1 | 15 pages citées par le catalogue sont absentes : `cel-log-74` à `87` et `nouveaux-dossiers-gatl.html`. Les dossiers s'ouvrent depuis la base, donc l'effet est à vérifier avec un compte fictif | Moyenne |
| A2 | `logistique/catalogue-gatl-complet.json` est absent : le portail utilise sa copie intégrée | Faible |
| A3 | Entrepôt 3D vers 1 000 px de large : la consigne du bandeau s'écrase sur un mot par ligne et passe sous les boutons | Moyenne |
| A4 | Le tableau de bord professeur n'est pas dans le dépôt : toute refonte passe par un complément dans `pedagogie/` ou par la base (accord nécessaire) | Structurante |
| A5 | Trois variantes de l'entrepôt 3D coexistent (`entrepot.html`, `entrepot-v34-portail.html`, `entrepot-test-depose.html`) | Moyenne |
| A6 | 12 champs sans nom accessible, sur 3 pages (17 relevés d'abord, dont 5 faux positifs dans des blocs repliés) | Moyenne |
| A7 | Noroît : la vue « Suivi » montrait l'avant du chariot | Moyenne |
| A8 | Quai : l'assistance annoncée « libre » retirait 6 points | Moyenne |
| A9 | PDF : un tableau de deux lignes poussait la suite à la page suivante | Moyenne |
| A10 | PDF : un mot très long (lien) sortait de la feuille | Moyenne |
| A11 | Catalogue logistique : tableau trop large à l'impression | Faible |
| A12 | Dossiers à l'impression : 10 pages presque vides au lieu de 4 | Moyenne |
| A13 | Incoterms et lettre de voiture : débordement en 390 px de large | Moyenne |
| A14 | Noroît 3D : les rayonnages et palettes du Château restaient affichés dans ceux de Noroît (plus de 2 000 objets, traversables) | Forte |
| A15 | Noroît 3D : haie en travers de la voie du siège, bac à arbre traversable, escalier flottant | Moyenne |
| A16 | 3D : salariés de bureau debout dans leur chaise, conducteur dans un camion garé | Moyenne |
| A17 | Noroît 3D : gilets marqués « Château d'Épluches Log », aucun salarié en mouvement | Moyenne |
| A18 | CAP-R : le brouillon des jeux de rôle n'arrivait jamais au professeur (corrigé) | Haute |
| A19 | Château 3D : ENGIN-2, 3 et 4 refusaient de démarrer dès qu'il fallait vider un emplacement garni de cartons (corrigé) | Haute |
| A20 | Entrepôt 3D sur téléphone : commandes de levée cachées par la fiche ou hors de l'écran (corrigé) | Haute |
| A21 | Camions à quai : l'avant de la cabine dépassait son obstacle de 40 cm ; mât traversable à Noroît (corrigé) | Faible |

A1 est levée pour les dossiers CEL-LOG-74 à 87 : ils sont publiés en base de développement (lecture seule). Les pages CEL-LOG-03 à 48 n'y figurent pas : à vérifier avec un compte fictif.

### Tests de départ

Base volontairement coupée, contrôle des horaires simulé « ouvert ».

| Test | Résultat |
|---|---|
| 138 pages ouvertes en 1366 × 768 | 0 erreur JavaScript, 0 fichier manquant au chargement, 0 débordement horizontal |
| Les mêmes en 390 × 844 | 0 erreur, 0 débordement |
| 205 scripts, contrôle de syntaxe | 205 valides |
| Quai arrière 3D ouvert sur les deux sites | S'ouvre sans erreur |

**Non testé** : connexion réelle, enregistrement en base, vrai Chromebook, impression papier.

## 2. Lots

| Lot | Contenu | État |
|---|---|---|
| 0 | État des lieux | Fait |
| 1 | Bandeau 3D, noms accessibles (A3, A6) | Fait, testé |
| 2 | Déchargement latéral, arrivée du camion, bon de livraison (A7, A8) | Fait, testé sur les deux sites |
| 3 | Carnet PFMP autonome | Fait, testé |
| 4 | Ma progression (portail élèves) | Fait, testé avec une base simulée |
| 5 | Suivi de classe : vue générale, planning, bulletin, comportement, PFMP, exports | Fait, testé avec des classes fictives et une base simulée |
| 6 | Neuf situations professionnelles | Fait, testé sur les deux sites |
| 7 | Contrôle des PDF (A9 à A11) et recette | Fait sur les modèles de feuilles |

| 8 | Scénarisation des exercices existants, 112 fiches professeur | Fait, testé sur les deux sites |
| 9 | Personnages et décors 3D (A14 à A17), bilan PDF de l'exercice 3D | Fait, testé sur les deux sites |
| 10 | Confort de lecture, déplacement de son propre texte | Fait, testé |
| 11 | Modules CAP-R scénarisés (A18) | Fait, testé avec un serveur simulé |
| 12 | Entraînements E21, E22 et E32 | Fait, testé sur les deux sites |
| 13 | Textures, éclairage et qualité 3D réglable (A19) | Fait, testé sur les deux sites |
| 14 | Déchargement latéral relié au portail ; [plan de la modification de base](base-de-donnees/PLAN.md) | Fait, appliqué et essayé sur `gatl-dev` |
| 15 | Documents à côté des questions, 3D sur téléphone, obstacles hauts (A20, A21) | Fait, testé sur les deux sites |
| 16 | Quatre cas du quai dans les deux entreprises : latéral côté par côté, livraison express, pont mobile et tente, chariot embarqué. Textes et barème dans `casquai3d.js`, décors dans `decorquai3d.js`, moteur dans `jeu3d.js` | Fait, notes des nouveaux modules non reçues par la base |
| 17 | Base et compétences des nouveaux cas : modification de `gatl-dev` préparée avec retour arrière et vérifications (`base-de-donnees/PLAN-QUAI.md`), compétences examinées mission par mission (`COMPETENCES-QUAI.md`), codes marqués provisoires dans les fiches | Préparé, **non appliqué**, en attente d'Alix |
| 18 | Nouvelle branche depuis `main` : report de ce qui manquait (réglage des notes reçues, codes provisoires, déplacement de son propre texte, plan de base, outils d'essai). Dans `main`, les cas `express` et `embarque` des lots 16 et 17 s'appellent `livraison` et `transporteur` | Fait, testé sur les deux sites |

Le bilan complet est dans [RAPPORT-RECETTE.md](RAPPORT-RECETTE.md).

## 3. Rejouer les tests

Les scripts sont dans `outils-recette/`, à lancer depuis la racine. Playwright est nécessaire.

| Script | Contrôle |
|---|---|
| `parcours.cjs` | Toutes les pages : Chromebook, smartphone, impression |
| `syntaxe.py .` | Tous les scripts. `integrite-reponses.js` est signalé à tort : c'est un module |
| `pfmp.cjs` | Carnet PFMP |
| `suivi.cjs` | Suivi de classe et portail élèves, base simulée |
| `situations.cjs` | Les situations, tout juste puis tout faux |
| `quai-lateral.cjs CEL conforme`, `quai-lateral-clavier.cjs NOR` | Mission latérale |
| `non-regression-3d.cjs CEL` | Quai arrière et rangement. ENGIN-1 et 2 donnent « plan null » au Château : même résultat sur la version d'origine |
| `pdf.cjs` | Feuilles élèves et corrigés |
| `coherence-dossiers.py` | Recalcul des dossiers. Lit les fichiers sources : signale toujours 66 à 73, complétés à l'affichage par `scenario.js` |
| `scenarisation.cjs` | Cartes de mission et fiches, `PARTIE=dossiers`, `modules`, `fiches` ou `portail` |
| `confort.cjs` | Confort de lecture et blocage du collage |
| `personnages.cjs 4` | Traversées, sauts, superpositions sur 4 minutes simulées par site |
| `documents.cjs chateau`, puis `noroit` | Documents à côté des questions |
| `telephone-3d.cjs CEL`, puis `NOR` | Commandes 3D sur téléphone |
| `obstacles-hauts.cjs` | Volumes de plus de 1,70 m sans obstacle |
| `obstacles-3d.cjs` | Objets bas visibles sans obstacle. Les chariots et camions mobiles sont signalés : c'est normal |
| `epreuves.cjs`, `capr.cjs` | Entraînements E21, E22 et E32, modules CAP-R |
| `quai-portail.cjs CEL`, puis `NOR` | Élève fictif : mission latérale ouverte depuis le portail, note gardée puis envoyée, exercice fermé |
| `quai-arriere.cjs CEL unload`, puis `load` et `NOR` | Quai arrière joué jusqu'au bilan, sans base |
| `envoi-reel.cjs` | Envoi réel vers `gatl-dev` : écrit des notes, élève fictif seulement |
| `envoi-notes.cjs` | Situations : note gardée puis envoyée une seule fois |
| `demarrage-engins.cjs CEL`, puis `NOR` | 48 démarrages de missions en rayonnage |
| `perf-3d.cjs` | Coût d'affichage par site et par qualité |
| `cas-quai.cjs CEL side avarie`, puis `NOR` | Un cas du quai de bout en bout : `side`, `livraison`, `pont`, `tente`, `transporteur` ; constats `conforme`, `manquant`, `avarie`, `reference` |
| `quai-activation.cjs CEL`, puis `NOR` | Répétition : les quatre nouveaux cas ouverts depuis le portail et envoyés à un serveur simulé, comme si la base les acceptait |
| `quai-exercices.cjs CEL`, puis `NOR` | Exercices courts venus de `main` : accès, gestes et départ |
| `modules3d.py` | Extraire ou réinsérer un module du paquet 3D |
| `contraste.cjs` | Lisibilité des textes sur toutes les pages, `PARTIE=0/4`, `FILTRE=nom` |
| `barre-outils.cjs` | Barre du bas : aucun champ ni bouton caché, `PARTIE=0/3`. `chateau-epluches-3d` signalée sans barre : c'est une redirection |
| `interface-3d.cjs CEL`, puis `NOR` | Fiche courte, une consigne, un compteur |
| `carte-mission.cjs` | Carte « Ta mission » réduite après lecture, par entreprise |
| `dossier-prevention.cjs` | Dossier E31, pages comparées au PDF, schéma à la souris, au doigt et au clavier |
| `pages-prevention.cjs` | Pages annoncées comparées au PDF A4, 102 dossiers fictifs |
| `exos-conduite.cjs CEL\|NOR MISSION bien\|fautes` | Exercices notés de conduite, joués jusqu'au bilan (rampe, chrono, gerbeur-sol, gerbeur-pile, gerbeur-rack) |
| `exos-portail.cjs CEL\|NOR` | Les mêmes par un élève fictif : aucun envoi, fermeture, réglage du temps |
| `exos-cout.cjs` | Coût d'affichage des exercices, à caméra égale |
| `essai-chromebook.py SORTIE.html` | Refait le fichier d'essai de fluidité (hors dépôt) |
| `essai-anglais.py SORTIE.html` | Exercice d'anglais en un seul fichier, à ouvrir en local pour écouter la voix |
| `tableur.py`, puis `tableur.py verifier` | Fabrique ou vérifie les fichiers Excel de l'exercice (à relancer si les mouvements changent) |

## Lot 19 · améliorations 1 à 5, 9 et 10 (29/12/2026)

Demande d'Alix : ces sept améliorations seulement, sur cette branche. Le n° 6 a été fait ensuite (lot 20), les autres restent en attente. Détail et preuves dans `RAPPORT-RECETTE.md`.

- N° 5 : `pedagogie/PFMP-Dossier-prevention.html`, `pfmp-prevention.js`, `prevention-exemples.js`, `schema-chaine.js` (aussi dans `portfolio.js` et `PFMP-Carnet.html`).
- N° 9 et 10 : deux situations de plus dans `modules-entrepot/situations-donnees.js`, fichiers dans `modules-entrepot/fichiers/`. Leurs notes ne sont pas reçues par la base.

- Dossier E31 : tableaux présentés comme brouillons, validé par Alix le 29/12/2026 pour l'exemple Noroît seulement. **Ne pas utiliser pour l'épreuve avant d'avoir le modèle national** (circulaire et annexes demandées par Alix) ; ajuster alors l'export.

- Classeurs ouverts dans Excel par Alix le 29/12/2026 : tout est bon. Voix anglaise : une phrase entendue par Alix, bien prononcée (entreprise non précisée, mots clés non confirmés).

## Lot 20 · conduite 3D notée, n° 6 (29/12/2026)

Demande d'Alix : développer sans attendre l'essai, sur cette branche. **Aucune mise en ligne avant l'essai de fluidité sur Chromebook** (semaine du 04/01/2027).

- Textes, questions, barème et temps : `@cel/js/exosconduite3d.js`. Moteur : `jeu3d.js`, partie `setupExo`. Gerbeur : `engins3d.js`.
- Notes gardées sur l'ordinateur (`cel:3d:cas-quai`) ; temps du professeur dans `cel:3d:temps-conseilles`.
- Au Château, ne pas placer d'exercice devant E-08 : un collègue s'y tient et arrête l'engin.
- Rampe : sens des fourches **à vide** non noté (Alix, 29/12/2026) tant qu'un formateur CACES et la notice de l'engin ne l'ont pas confirmé. Ne pas le remettre sans son accord. Pour l'essai : `exos-conduite.cjs CEL|NOR rampe autre-sens`.
- Reste : essai Chromebook, conduite complète par une personne, choix d'Alix (voir le rapport), catalogue du portail et base (accord séparé).

## 4. Prochaine action

**Consigne d'Alix du 25/12/2026** : aucune autre opération de base, aucune nouvelle demande d'accès réseau. Tests non destructifs seulement ; ne pas lancer `envoi-reel.cjs`.

**Validé par Alix le 25/12/2026** : Delta Test a 4 compétences au niveau 4 dans le Bilan CPro. Rien n'est publié pour le moment.

1. Alix relit les compétences associées aux 10 modules.
2. Alix essaie la branche sur un vrai Chromebook et imprime une feuille.
3. Ensuite : résultats du simulateur Noroît séparé (demande un autre accord sur la base).
4. Accord d'Alix à demander avant de recevoir en base les notes des quatre nouveaux cas. `envoi-reel.cjs` suit l'ancien déroulé du latéral : l'adapter avant de le relancer.
