# Essai : sécurité des piétons dans les entrepôts 3D (30/12/2026)

Module séparé de la RC9 figée. Aucun fichier de la RC9 n'est modifié, aucune table n'est créée, la production n'est pas touchée.

- Page : `recette-rc8/demo-chateau-3d/essai-pietons.html`
- Module : `recette-rc8/demo-chateau-3d/pietons3d.js`
- La page charge l'entrepôt de la RC9 et le relie au module dans la mémoire du navigateur. Si l'entrepôt change, elle s'arrête avec un message au lieu de mal fonctionner.

## Zones

| Zone | Règle à pied |
|---|---|
| Cheminement vert, passage protégé | Circulation normale |
| Voie d'engins (allée principale, voies latérales) | Avertissement, puis pénalité |
| Allées entre racks, quai, préparation | Libre ; rappel « Attention : circulation d'engins » si un engin arrive tout près |

Passages peints en plus, car aucun n'existait à ces endroits : trois au Château, un au bout de chaque allée à Noroît (six).

## Barème de départ (réglable par le professeur)

| Situation | Effet |
|---|---|
| Sortie de moins de 1,5 s | Rien |
| Première sortie | Avertissement |
| Encore dehors 4 s après | −0,5 |
| Récidive | −1 |
| Traversée devant un engin en marche, hors passage | −2 |
| Collision | Arrêt de sécurité et −2 |
| Contact sur un passage protégé | Arrêt de sécurité, sans point |
| Plafond | 20 % de la note maximale (4 sur 20) |

Un événement ne compte qu'une fois. Au volant, aucune règle piéton. Hors mission : messages seulement, sans point.
Le barème voyage dans le lien copié pour les élèves ; il n'est pas verrouillé.

## Note et bilan

La pénalité est **proposée**. La note calculée par le serveur ne change pas ; le bilan montre les deux.
Le bilan est joint aux mesures de l'essai et gardé sur l'ordinateur. Compétences existantes citées : C1.2.2, et C1.2.3 en cas de situation dangereuse.

## Chariots

Au Château, les chariots automatiques continuent de rouler pendant les six missions à pied (ils étaient coupés). Ils ne servent que les niveaux 1 et 2 ; les missions à pied utilisent le sol. Les exercices de conduite ne changent pas.

## Contrôles

Essais automatiques, avec Chrome sur un ordinateur, en mode test professeur. Aucune donnée envoyée au serveur.

| Contrôle | Résultat |
|---|---|
| Règle à pied (sorties, récidive, danger, collision, racks, sortie autorisée, conduite, bilan) | Château 18/18, Noroît 18/18 |
| Personnages en marche relevés sur une voie d'engins | Château : 155 sur 1 519 avant, 17 sur 2 068 après. Noroît : 365 sur 1 959 avant, 0 sur 1 361 après |
| Trajet au clic par les passages | 4 trajets sur 4 dans chaque site |
| Six missions à pied du Château, chariots en marche | 6/6 démarrent sans reproche |
| Exercices de conduite existants (16 lancements sur les deux sites) | 14 sans écart. Tente et transporteur : un contrôle automatique échoue, de la même façon sur la RC9 ; à vérifier à la main |
| Fluidité | Château 60 images/s (RC9 : 60). Noroît 58 (RC9 : 60) |

Une sortie autorisée a été simulée par le test. Dans les missions, elle s'applique autour des dangers à constater de la « Chasse aux risques ».

## À faire avant une intégration définitive

- Afficher le bilan piéton dans le portail professeur (aujourd'hui : dans l'essai et sur l'ordinateur utilisé).
- Enregistrer le barème par classe dans la base.
- Essayer avec un vrai compte élève et un vrai Chromebook : non réalisé.
