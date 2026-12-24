# TRAVAIL EN COURS · recette GATL

Branche de test : `recette/lots-gatl`, créée depuis le commit `49f0685` (état de `main` et de `apercu` au départ).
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
| A6 | 17 champs ou boutons sans nom accessible, sur 5 pages | Moyenne |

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
| 1 | Corrections A3 et A6 | À faire |
| 2 | Quai : déchargement latéral sur les deux sites | À faire |
| 3 | Carnet PFMP autonome | À faire |

## 3. Prochaine action

Lot 1.
