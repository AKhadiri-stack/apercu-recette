# Plan : recevoir les notes des situations et du déchargement latéral

**État : proposition. Rien n'est appliqué.** À lancer sur la base de développement (`gatl-dev`) seulement après l'accord écrit d'Alix.

## 1. Analyse

- Le serveur n'accepte la note d'un module que s'il figure dans la liste de la fonction `gatl__modules_entrainement()`. Elle contient 20 modules.
- Les neuf situations professionnelles et le déchargement latéral n'y sont pas. Le serveur répond « MODULE_INCONNU ».
- En attendant, la note reste sur l'appareil de l'élève. Elle partira seule, une seule fois, quand le serveur l'acceptera.
- L'ouverture par classe fonctionne déjà : la fonction existante accepte ces activités.

## 2. Choix

| Solution | Effet | Décision |
|---|---|---|
| Ajouter une activité 3D notée | Baisse les notes déjà affichées, car la note sur 20 divise par le total des points possibles | Écartée |
| Compléter la liste des modules | Aucune table modifiée, notes existantes inchangées | **Retenue** |

## 3. Ce qui change

| Objet | Avant | Après |
|---|---|---|
| `public.gatl__modules_entrainement()` | 20 modules | Les mêmes 20, plus 9 situations et `quai-lateral` |
| `public.cel_cpro_map` | Pas de ligne pour ces 10 modules | 10 lignes ajoutées, une par module |

Aucune table n'est créée ou modifiée. Aucune ligne d'élève, d'enseignant ou de note n'est lue ou changée.

Compétences proposées pour le Bilan CPro, **à relire par Alix** :

| Module | Compétences |
|---|---|
| Suivre un produit dans la chaîne logistique | C1.1 |
| Prévoir l'équipe et le matériel d'une réception | C1.3.1, C1.3.2 |
| Dégrouper et reconditionner une palette | C1.5.2 |
| Lire les caractéristiques d'un produit | C2.1.1, C3.1 |
| Mesurer l'effet d'une panne | C2.3.1, C2.3.2 |
| Annoncer une rupture de stock | C2.2.2, C3.4.1, C3.4.2 |
| Améliorer un poste de travail | C3.3.3, C3.3.2 |
| Animer un point d'équipe | C3.4.3, C3.4.4 |
| Terminer son poste avec un chariot | C4.4.1, C4.4.2, C4.4.3 |
| Déchargement latéral | C1.3.2, C1.4.1, C4.2.2 |

## 4. Fichiers

- [Modification proposée](PROPOSITION-situations-et-quai-lateral.sql)
- [Retour arrière](ANNULATION-situations-et-quai-lateral.sql)

## 5. Risques et protections

| Risque | Protection |
|---|---|
| La liste a changé depuis la relecture du 25/12/2026 | Le script s'arrête sans rien modifier |
| Un professeur a déjà réglé une correspondance | Elle est gardée |
| Une note envoyée deux fois | Chaque essai porte un identifiant unique, le serveur ignore le doublon |
| La note est calculée dans le navigateur | Limite déjà présente pour les 20 modules actuels. À garder pour l'entraînement, pas pour une évaluation certificative |

## 6. Étapes, après accord

1. Relire en base la liste des modules et les droits de la fonction.
2. Appliquer la proposition sur `gatl-dev`, jamais sur `gatl-pilote`.
3. Vérifier : 30 modules, 10 correspondances, mêmes droits.
4. Envoyer une note avec un élève fictif, au Château puis à Noroît, et la retrouver côté professeur.
5. En cas de problème, lancer le retour arrière. Les notes déjà reçues restent en base.

## 7. Preuves

| Essai | Résultat |
|---|---|
| Base locale jetable, avant | « MODULE_INCONNU » |
| Après la proposition | 30 modules, 10 envois acceptés, doublon ignoré, droits et anciens libellés identiques |
| Proposition lancée deux fois | Refusée, sans effet |
| Retour arrière | Liste identique à celle de `gatl-dev` (empreinte comparée en lecture seule) |
| `envoi-notes.cjs` et `quai-portail.cjs`, deux entreprises, serveur simulé | Note gardée, puis envoyée une seule fois |

**Limite** : la base locale reproduit les tables utiles et une version légèrement abrégée de la fonction de réception. L'essai sur `gatl-dev` reste à faire.
