# GATL · Rapport final de la recette RC9 · 31 décembre 2026

**Conclusion : GO AVEC RÉSERVES**, pour la recette seulement. La mise en production reste la décision d’Alix.

## Version figée

| Élément | Valeur |
|---|---|
| Site | https://akhadiri-stack.github.io/apercu-recette/ |
| Étiquette | `rc9-recette-finale-2026-12-31` |
| Code des pages | commit `fe5a768` ; ce gel ajoute seulement ce rapport et la checklist |
| Contrôle avant gel | 313 fichiers en ligne sur 313 identiques à la version enregistrée |
| Base | `gatl-dev`, migrations jusqu’à `rc9_43` |
| Production `gatl-pilote` | ni consultée ni modifiée |

## Trois niveaux de preuve

- **Réel** : site publié et base de recette, avec la connexion d’Alix ou un compte fictif.
- **Simulé** : vraies pages dans un vrai navigateur, serveur imité, données fictives. Rien n’est écrit en base.
- **Restant à faire** : pas encore prouvé.

## Tests réels

| Module | Résultat |
|---|---|
| Connexion professeur renforcée | Contrôles réussis |
| Séances du jour | Quatre séances du 4 janvier affichées avec leurs exercices |
| Modification d’une séance | Exercice remplacé et consigne ajoutée, relus en base, puis effacés |
| Ouverture et fermeture | Classe fictive seulement : confirmation demandée, TEST-ALPHA passe de 25 à 26 exercices, puis revient à 25 après fermeture |
| PDF d’une séance | Deux fichiers fabriqués : fiche (1 page) et version avec énoncés (5 pages). Non imprimés sur papier |
| Comportement et attitudes | Onglet et barème affichés sur la classe fictive. En base, seules ses deux fonctions lisent ces données ; aucun lien avec les notes, les compétences ou le CPRO |
| Tester la plateforme | Château : 273 activités listées. Noroît : 266. Un exercice ouvert sur chaque site ; remise bloquée, essayée à Noroît |
| Copies, carnet 3D, corrections, notes, portfolios, classement, exports | Huit onglets ouverts sur la classe fictive, sans erreur |
| Remise de TP avec compte élève | Deux copies fictives reçues et visibles côté professeur |
| Corrigés | Fermés par défaut ; les 33 réglages de 2BACGTL1 sont sur « Fermée » |

## Tests simulés, rejoués le 31 décembre

| Domaine | Résultat |
|---|---|
| Séances du jour | 58/58 Chrome, 58/58 Brave |
| Comportement et attitudes | 57/57 Chrome, 57/57 Brave |
| Impressions et PDF | 22/22 Chrome, 22/22 Brave |
| Portail professeur, tous les onglets | 64/64 Chrome, 64/64 Brave |
| Tutoriel, carnet, classement et corrections, suivi de classe | 28/28, 18/18, 10/10, 6/6 |
| Portail élève : connexion, brouillon, remise, lecture seule | 33/33 Chrome, 33/33 Brave ; 45 fiches ouvertes sans erreur |
| Cycle complet des exercices à questions | 64 exercices sur 64 : saisie, sauvegarde, une seule remise, relecture seule, aucun corrigé (2) |
| Mode test : chaque activité ouverte une fois | Château 247/247, Noroît 240/240, aucun défaut (1) |
| Résultats masqués : CAP-R, entrepôt 3D, magasin 3D, quiz | 31/31, 21/21 par site, 17/17, 8/8 et 9/9 |
| Résultats CAP-R ouverts par le professeur | 16/16 |
| Présentation, navigation, exports | 32/32, 5/5, 17/17 et 19/19 |
| Remise des deux TP | 48/48 Chrome, 48/48 Brave |
| Double code | 68/68 Chrome, 68/68 Brave |

(1) Au premier passage, certaines scènes 3D n’ont pas démarré : huit fenêtres 3D étaient ouvertes en même temps et le disque de l’ordinateur était plein. Rejouées à trois au plus, toutes passent. Ne sont pas comptés : 15 liens externes et 11 activités sans énoncé, par site.

(2) Un premier passage signalait un champ encore actif sur les copies remises : c’est le menu d’affichage « Château / Noroît », pas une réponse. Contrôle refait en l’excluant.

## Données avant et après ces contrôles

| Données | Nombre | Contenu |
|---|---|---|
| Copies | 82 | identique |
| Notes officielles | 33 | identique |
| Élèves | 89 | identique |
| Autres notes et propositions | 53 | identique |
| Évaluations de compétences | 20 | identique |
| Copies de TP, fictives | 2 | identique |
| Ouvertures d’exercices | toutes classes | identique |
| Séances modifiées, faits de comportement | 0 et 0 | inchangé |

Aucune anomalie : pas de note hors barème, pas de note sur un brouillon, pas de note sans copie.

## Réserves

1. **Sécurité du compte professeur** : une étape complémentaire est reportée par Alix. Elle ne bloque pas la recette.
2. **Matériel** : vrai Chromebook, impression sur papier et vidéoprojecteur non essayés.
3. **Remise d’un dossier logistique** : `CEL-LOG-25` est resté en brouillon pour TEST-ALPHA. Une remise réelle réussie reste à prouver sur cet exercice.
4. **45 dossiers sans énoncé publié** (`CEL-LOG-03` à `48`, sauf 25) : attribués à 2BACGTL1 et 2BACGTL2, mais les élèves ne peuvent pas les ouvrir. En attente de relecture.
5. **Comportement** : premier enregistrement réel d’un fait à faire. Reprendre d’abord les observations gardées dans l’autre navigateur.
6. **Protection des données** : avis du délégué, information des familles et durée de conservation à décider par l’établissement.
7. **CPRO** : import dans le vrai CPRO jamais essayé.
8. **Isolement entre deux professeurs** : la recette n’a qu’un compte professeur.
9. **Entraînements 2D de l’entrepôt** : leurs résultats restent visibles sans autorisation. Choix d’Alix attendu.
10. **Notation des deux TP** : lecture et export seulement.

Les autres réserves techniques restent décrites dans l’audit du 30 décembre.

## Retour arrière

Chaque étape a son étiquette dans le dépôt. L’état avant le double code est `rc9-avant-double-code`. Les scripts de la base sont dans `base-de-donnees/`.

**GO AVEC RÉSERVES**
