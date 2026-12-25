# Rapport de recette GATL · 25/12/2026

Branche `recette/lots-gatl`. **Le brief n'est pas terminé** : les parties qui restent sont listées au point 10.

## Tableau de synthèse

| Fonctionnalité | Noroît | Château d'Épluches | Tests | Statut |
|---|---|---|---|---|
| Déchargement par le côté, 11 étapes | Oui | Oui | Mission complète sur les deux sites ; prise au clavier | Fait |
| Arrivée du camion en marche arrière | Oui | Oui | Images et contrôle des obstacles fixes | Fait |
| Quai arrière : charger, décharger | Oui | Oui | Prise de palette ; la suite n'a pas été rejouée | Non-régression partielle |
| Vues 3D (5 vues) | Vue « Suivi » corrigée | Inchangé | Contrôle visuel | Fait |
| Neuf situations professionnelles | Oui | Oui | 20/20, 0/20, reprise, PDF | Fait |
| Carnet PFMP | Exemple fictif | Exemple fictif | Saisie, alertes, sauvegarde, PDF, smartphone | Fait |
| Suivi de classe | Classe fictive | Classe fictive | Tous les onglets, ordinateur et smartphone | Fait, base réelle non testée |
| Planning, trois modes | Oui | Oui | Rien ne s'ouvre sans clic | Fait, base réelle non testée |
| Ma progression | Commun | Commun | Portail avec base simulée | Fait, base réelle non testée |
| PDF élèves et corrigés | Oui | Oui | 12 feuilles modèles, couleur et noir et blanc | Fait |
| Personnages, décors, textures | Inchangé | Inchangé | Aucun | **À faire** |
| Scénarisation des exercices existants | Non relue | Non relue | Aucun | **À faire** |

## 1. Fichiers modifiés

- `demo-chateau-3d/entrepot-v34-portail.html` : modules `jeu3d`, `monde3d`, `parcours3d`, `interface3d`.
- `modules-entrepot/` : `index`, `indicateurs`, `inventaire`, `palettisation`. Nouveaux : `situations.html`, `situations.js`, `situations-donnees.js`.
- `pedagogie/` : `impression.js`, `prof-rc8.js`. Nouveaux : `PFMP-Carnet-de-suivi.html`, `pfmp-carnet.js`, `pfmp-commun.js`, `suivi-classe.html`, `suivi-classe.js`, `suivi-commun.js`, `planning-auto.js`, `progression-eleve.js`.
- `plateforme-eleves.html`, `plateforme-professeur.html`, `logistique/catalogue.html`.
- `outils-recette/`, `TRAVAIL-EN-COURS.md` et ce rapport.

Aucun fichier supprimé.

## 2. Fonctionnalités ajoutées

- **Quai** : camion bâché, accès latéral, mise en sécurité imposée, contrôle, anomalie, zones STOCK et LITIGE.
- **PFMP** : entreprises, candidatures, relances, entretiens, démarches, journal, bilan, auto-évaluation, alertes, PDF.
- **Élève** : onglet « Ma progression » avec compétences, résultats, conseils et objectifs.
- **Professeur** : onglet « Suivi de classe » avec vue générale, élèves, compétences, planning, PFMP, comportement, bulletin, alertes, exports et paramètres.
- **Situations** : chaîne logistique, réception, dégroupage, produits, panne de ligne, rupture, poste de travail, équipe, fin de poste.

## 3 et 9. Corrections

Anomalies A3 et A6 à A11 du journal corrigées.

## 4, 5 et 8. Tests et résultats

| Test | Résultat |
|---|---|
| 141 pages en 1366 × 768 et 390 × 844 | 0 erreur, 0 fichier manquant, 0 débordement |
| Les mêmes en média impression | 1 débordement, corrigé ensuite sans nouvelle mesure. 78 pages sans contenu imprimable avant connexion |
| 216 scripts | Tous valides |
| Carnet, suivi, situations, 3D, PDF | Tous réussis sur les deux sites |

Environnement : Chromium sans carte graphique, base coupée ou simulée, données fictives.

**Non testé** : connexion réelle, enregistrement en base, vrai Chromebook, impression papier.

## 6. Formats PDF vérifiés

Texte, grand tableau, schéma, exercice long, copie remplie, corrigé séparé, carnet PFMP, bulletin, situations. L'exercice 3D n'a pas été contrôlé en PDF.

## 7. Exercices scénarisés

Neuf, dans les deux entreprises, avec contexte, rôle, objectif, documents, étapes, compétences, barème, correction et remédiation. Les exercices déjà présents n'ont pas été relus un par un.

## 10. Anomalies et travaux restants

- Relire la scénarisation des exercices existants.
- Personnages, gestes, textures et collisions générales : non repris.
- Le simulateur Noroît séparé ne remonte toujours pas ses résultats au professeur.
- Les situations gardent leurs résultats dans le navigateur : le serveur refuse un module non déclaré.
- Au smartphone, l'entrepôt 3D reste chargé en panneaux.
- Tableau de bord d'origine non refondu : il est stocké en base. Notes, modules, documents et statistiques restent dans leurs onglets actuels.
- Exception au blocage du collage pour les élèves DYS, entraînements E21, E22 et E32 : non faits.
- 15 pages du catalogue absentes (A1) : à vérifier avec un compte fictif.

## 11. Points nécessitant une validation

1. Intitulé « 2CAPR – CAP Relation Clientèle », **à confirmer**.
2. Nombre de semaines de PFMP : 20 par défaut, modifiable par l'élève.
3. Déclarer en base les situations et le déchargement latéral, pour que les notes remontent.
4. Observations de comportement et appréciations : gardées dans le navigateur du professeur. Avis du DPD conseillé avant tout usage réel.
5. Ouverture automatique sans clic : demanderait une tâche côté serveur.
6. GitHub Pages était déjà actif sur `main` avant ce chantier, et le dépôt est public.

## 12 à 14. Confirmations

| Point | Réponse |
|---|---|
| Seule la branche de test a été modifiée | Oui |
| `main` et portail principal intacts | Oui |
| Rien n'a été publié ni fusionné | Oui |
| Aucune migration lancée | Oui |
| Les deux entreprises ont été testées | Oui, pour les ajouts |
| Les PDF ont été contrôlés | Oui, sauf l'exercice 3D |
| Chaque exercice a été scénarisé | **Non** : seulement les neuf nouveaux |
| Rapport disponible | Oui |
