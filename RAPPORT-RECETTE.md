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
| Personnages 3D | Oui | Oui | 4 minutes simulées par site : 0 traversée d'obstacle fixe | Fait |
| Décors 3D | Objets en double, haie et escalier corrigés | Obstacles contrôlés | Coupe automatique et images | Fait ; textures non refaites |
| Exercices existants scénarisés | Oui | Oui, dont 9 dossiers liés au Château | 73 dossiers et 18 modules ouverts | Fait, modules CAP-R exclus |
| Confort de lecture | Commun | Commun | 7 pages, ordinateur et smartphone | Fait |
| Bilan PDF d'un exercice 3D | Oui | Oui | Mission latérale, 1 page | Fait |

## 1. Fichiers modifiés

- `demo-chateau-3d/entrepot-v34-portail.html` : modules `jeu3d`, `monde3d`, `vie3d`, `perso3d`, `parcours3d`, `interface3d`.
- `modules-entrepot/` : `index`, `indicateurs`, `inventaire`, `palettisation`. Nouveaux : `situations.html`, `situations.js`, `situations-donnees.js`.
- `pedagogie/` : `impression.js`, `prof-rc8.js`. Nouveaux : `PFMP-Carnet-de-suivi.html`, `pfmp-carnet.js`, `pfmp-commun.js`, `suivi-classe.html`, `suivi-classe.js`, `suivi-commun.js`, `planning-auto.js`, `progression-eleve.js`, `scenario.js`, `fiches-scenarisation.html`, `fiches-scenarisation.js`, `confort.js`.
- 18 modules de `modules-entrepot/`, `logistique/atelier.js`, `logistique/atelier.css`, `logistique/cel-log-66.html`, `integrite-reponses.js`, `integrite-reponses-direct.js`.
- `plateforme-eleves.html`, `plateforme-professeur.html`, `logistique/catalogue.html`.
- `outils-recette/`, `TRAVAIL-EN-COURS.md` et ce rapport.

Aucun fichier supprimé.

## 2. Fonctionnalités ajoutées

- **Quai** : camion bâché, accès latéral, mise en sécurité imposée, contrôle, anomalie, zones STOCK et LITIGE.
- **PFMP** : entreprises, candidatures, relances, entretiens, démarches, journal, bilan, auto-évaluation, alertes, PDF.
- **Élève** : onglet « Ma progression » avec compétences, résultats, conseils et objectifs.
- **Professeur** : onglet « Suivi de classe » avec vue générale, élèves, compétences, planning, PFMP, comportement, bulletin, alertes, exports et paramètres.
- **Exercices existants** : carte « Ta mission » avec choix de l'entreprise, et 112 fiches professeur de 16 rubriques.
- **Lecture** : bouton « Aa Confort » (taille, espacement, police, fond, règle, écoute). L'élève peut déplacer son propre texte ; le collage extérieur reste bloqué.
- **3D** : bilan imprimable à la fin de l'exercice, salariés en mouvement à Noroît.
- **Situations** : chaîne logistique, réception, dégroupage, produits, panne de ligne, rupture, poste de travail, équipe, fin de poste.

## 3 et 9. Corrections

Anomalies A3 et A6 à A17 du journal corrigées. À Noroît, l'entrepôt affichait les rayonnages du Château dans les siens : leur retrait fait passer la vue de contrôle de 339 942 à 192 188 triangles.

## 4, 5 et 8. Tests et résultats

| Test | Résultat |
|---|---|
| 141 pages en 1366 × 768 et 390 × 844 | 0 erreur, 0 fichier manquant, 0 débordement |
| Correction de cette mesure | Incoterms et lettre de voiture débordaient bien à 390 px. Corrigés et remesurés |
| Mission latérale complète après les changements 3D | Réussie sur les deux sites |
| Quai arrière et rangement après les changements 3D | S'ouvrent, prise de palette correcte. ENGIN-1 au Château : « plan null », comme sur la version d'origine |
| Les mêmes en média impression | 1 débordement (catalogue), corrigé et remesuré à 0. 78 pages sans contenu imprimable avant connexion |
| 219 scripts | Valides ; `integrite-reponses.js`, qui est un module, est signalé à tort |
| Carnet, suivi, situations, 3D, PDF | Tous réussis sur les deux sites |

Environnement : Chromium sans carte graphique, base coupée ou simulée, données fictives.

**Non testé** : connexion réelle, enregistrement en base, vrai Chromebook, impression papier.

## 6. Formats PDF vérifiés

Texte, grand tableau, schéma, exercice long, copie remplie, corrigé séparé, carnet PFMP, bulletin, situations. Bilan de l'exercice 3D : contrôlé sur la mission latérale, dans les deux entreprises.

## 7. Exercices scénarisés

Les neuf nouvelles situations, 73 dossiers et 18 modules. Une fiche professeur couvre chacune des 112 activités retenues. Neuf dossiers restent liés au Château par leur énoncé.

Exclus : modules CAP-R (accès par code élève). Le plateau technique 3D garde sa propre présentation des missions.

## 10. Anomalies et travaux restants

- Textures et éclairage 3D : non refaits.
- Collisions : la coupe automatique ne voit pas les objets de plus de 1,70 m ; les engins en mouvement ne sont pas couverts.
- Pages CEL-LOG-03 à 48 : absentes de la table des missions en base.
- Calculs : dans cinq dossiers (17, 18, 19, 22, 39), le relevé correctif ne change pas le résultat. À relire par le professeur.
- Le simulateur Noroît séparé ne remonte toujours pas ses résultats au professeur.
- Les situations gardent leurs résultats dans le navigateur : le serveur refuse un module non déclaré.
- Au smartphone, l'entrepôt 3D reste chargé en panneaux.
- Tableau de bord d'origine non refondu : il est stocké en base. Notes, modules, documents et statistiques restent dans leurs onglets actuels.
- Entraînements E21, E22 et E32 : non faits.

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
| Les PDF ont été contrôlés | Oui, à l'écran ; impression papier non testée |
| Chaque exercice a été scénarisé | **Presque** : les modules CAP-R restent à faire |
| Rapport disponible | Oui |
