# Plan : recevoir les notes des quatre nouveaux cas du quai

**État : préparé, non appliqué.** `gatl-dev` n'a été ni lue ni modifiée pour ce plan. Il s'appuie sur les fichiers de la branche et sur l'état relevé le 25/12/2026.

## 1. Ce qui changerait

| Où | Aujourd'hui | Après accord |
|---|---|---|
| Base, `gatl__modules_entrainement()` | 30 modules | Les mêmes 30, plus `quai-express`, `quai-pont-mobile`, `quai-tente`, `quai-embarque` |
| Base, `cel_cpro_map` | Pas de ligne pour ces 4 modules | 4 lignes, codes provisoires C1.3.2, C1.4.1, C4.2.2 |
| Site, `MODULES_RECUS` dans `casquai3d.js` | `quai-lateral` seul | Les 4 noms ajoutés |
| Site, catalogue de `plateforme-eleves.html` | Les cas du quai n'ont pas de compétence, donc le planning du suivi de classe ne les propose pas | Codes ajoutés aux 4 cas |

Aucune table n'est créée ou modifiée. Aucune ligne d'élève, d'enseignant ou de note n'est lue ou changée.

## 2. Impact

| Sujet | Effet |
|---|---|
| Notes déjà enregistrées | Inchangées |
| Bilan CPro, onglet professeur | Chaque cas joué compte comme une activité. Sa note sur 20 est reportée telle quelle sur ses trois compétences |
| Poids de C1.3.2, C1.4.1 et C4.2.2 | **Point d'attention.** Avec le latéral, cinq missions alimentent les mêmes trois codes. Le niveau proposé dépendra surtout du quai, et les trois codes recevront toujours la même note |
| Suivi de classe | Il retient les trois dernières preuves : trois missions du quai de suite remplacent les preuves plus anciennes de ces compétences |
| Niveau fixé par le professeur | Toujours prioritaire sur la proposition |
| Codes modifiés plus tard | Le Bilan CPro lit la correspondance à l'affichage : les notes déjà reçues seraient reclassées aussi |
| Notes gardées avant l'accord | Elles restent sur l'ordinateur de l'élève et ne partent pas seules |
| Valeur de la note | Calculée dans le navigateur : entraînement, pas évaluation certificative |

## 3. Ouverture par le professeur

L'élève peut ouvrir un cas depuis le portail dès que le serveur répond « ouvert ». Le site est déjà prêt, et la fonction d'ouverture n'est pas modifiée par ce plan.

Deux points ne peuvent pas être confirmés sans lire la base :

- si `gatl_t_activity_access_set` accepte ces quatre identifiants comme elle accepte `WMS-QUAI-SIDE` ;
- si l'écran « Ouvrir ou fermer des exercices », stocké en base, les affiche. Sinon, l'ouverture passerait par le planning du suivi de classe.

### `main` a changé depuis le 25/12/2026

Trois versions ont été enregistrées sur `main` le 25/12/2026 au soir, en dehors de cette branche. Elles reprennent les quatre cas, avec les mêmes noms de modules : la proposition de base convient donc aux deux versions. En revanche, `MODULES_RECUS` n'existe que dans cette branche. L'étape « Site » se fera sur la version retenue par Alix.

## 4. Fichiers

- [Proposition](PROPOSITION-quai-nouveaux-cas.sql)
- [Retour arrière](ANNULATION-quai-nouveaux-cas.sql)
- [Vérifications en lecture seule](VERIFICATIONS-quai-nouveaux-cas.sql), non lancées
- [Compétences, mission par mission](COMPETENCES-QUAI.md)

## 5. Protections

| Risque | Protection |
|---|---|
| La liste en base a changé depuis le 25/12/2026 | Le script compare la liste entière et s'arrête sans rien modifier |
| Un professeur a réglé une correspondance | Elle est gardée, à l'aller comme au retour |
| Note envoyée deux fois | Identifiant unique, doublon ignoré |
| Mauvais projet | À lancer sur `gatl-dev` seulement, jamais sur `gatl-pilote` |

## 6. Étapes, seulement après un accord écrit d'Alix

1. Lancer les vérifications en lecture seule et garder le résultat.
2. Appliquer la proposition sur `gatl-dev`.
3. Relancer les vérifications : 34 modules, 4 correspondances, tout le reste identique.
4. Compléter le site sur la branche de test (les deux lignes « Site » du tableau 1).
5. Envoyer une note par cas avec un élève fictif, au Château puis à Noroît, et la retrouver dans le Bilan CPro.

## 7. Essais faits, sans toucher à la base réelle

Base locale jetable, avec une copie de la fonction de réception :

| Essai | Résultat |
|---|---|
| Avant la proposition | `quai-express` refusé, « MODULE_INCONNU » |
| Après | 34 modules, 4 nouvelles notes acceptées, latéral et quiz toujours acceptés, doublon ignoré, module inventé refusé |
| Anciens libellés, correspondances et droits de la fonction | Identiques |
| Lancée sur une liste différente, ou deux fois | Refusée, sans effet |
| Retour arrière | Liste des 30 modules identique, notes conservées, correspondance changée par un professeur gardée |

Navigateur réel, élève fictif, serveur simulé (`quai-activation.cjs`, qui active le réglage seulement dans sa copie de la page) : les 4 cas s'ouvrent depuis le portail et envoient chacun une seule note sous le bon module, au Château d'Épluches et à Noroît. Exercice rendu sans être joué : l'essai porte sur l'ouverture et l'envoi, pas sur la mission.
