# Audit final GATL / RC9 · 30 décembre 2026

**Conclusion : GO AVEC RÉSERVES** (recette uniquement ; la mise en production reste la décision d’Alix).

## Version testée

| Élément | Valeur |
|---|---|
| Site | https://akhadiri-stack.github.io/apercu-recette/ |
| Commit au début de l’audit | `d3fb8fc` (223 fichiers publiés sur 223 identiques au commit) |
| Commit corrigé et publié | `3a28816` (223 sur 223 identiques, contrôle refait après publication) |
| Base | `gatl-dev`, migrations jusqu’à `rc9_32` |
| Production `gatl-pilote` et dépôt `Test-WMS` | jamais touchés |

Trois niveaux de preuve :
- **Réel** : mesuré sur le site publié ou dans la base de recette.
- **Simulé** : vraies pages dans un vrai Chrome ou Brave, mais serveur imité et élève fictif. Rien n’est écrit en base.
- **Non réalisé** : indiqué plus bas.

## Anomalies trouvées et corrigées

1. **Des propositions de correction passaient pour des notes officielles.** 27 propositions importées le 30/12 sur des copies remises, plus 1 « non rendu », s’affichaient comme validées. Elles comptaient dans les moyennes, l’historique et les preuves CPRO, avec la date d’import au lieu de la date de remise.
   Désormais : « Proposition sur la copie remise le …, à vérifier ». Elles ne comptent plus, et seul un enregistrement du professeur les rend officielles. Aucune note n’a été modifiée.
2. **Le classement élève utilisait des notes non publiées.** Un élève voyait une moyenne calculée sur des notes automatiques ou non publiées. Il se limite maintenant aux notes publiées et aux résultats des exercices 3D.
3. **Un quiz pouvait être créé pour la classe d’un autre professeur.** Le serveur vérifie maintenant que la classe appartient au professeur connecté.

Fichiers modifiés : `recette-rc8/pedagogie/propositions-notes.js`, `base-de-donnees/rc9_31_32_audit_final.md`, ce rapport. Migrations : `rc9_31`, `rc9_32`.

Vérification après correction :
- portail professeur 57/57 sous Chrome et sous Brave, avec un cas de proposition sur copie ;
- en base : 28 lignes reconnues comme propositions, 5 notes officielles inchangées ;
- les fonctions corrigées refusent toujours un accès anonyme (401 ou 403).
- Le contenu renvoyé à un professeur réellement connecté n’a pas été vérifié : première ligne de la checklist.

## Tests réalisés

| Domaine | Preuve | Résultat |
|---|---|---|
| Portail élève : codes faux, horaires, copie vide, panne réseau, reprise, impression, remise, lecture seule, onglets, déconnexion | Simulé, Chrome et Brave | 33/33 et 33/33 |
| Cycle complet de chaque exercice à questions : ouvrir, répondre, sauvegarder, triple clic sur Remettre, rouvrir | Simulé | 64 exercices sur 64, une seule remise à chaque fois, aucun corrigé ni juste/faux |
| Pages autonomes : achat-vente, TP, Économie-Droit, modules CAP-R et entrepôt, PFMP, CV, lettre, entretien, dossiers logistiques | Simulé, remplies et cliquées automatiquement | aucune erreur JavaScript imputable aux pages |
| Ligne de bus 27 | Simulé | 11/11 |
| Horaires : 8 h 29, 8 h 30, 17 h 59, 18 h, samedi, vacances, rentrée, lundi de Pâques, Ascension, été | Réel, fonctions du serveur | 10/10 |
| Calcul des notes, 416 questions publiées | Réel, fonctions du serveur | bonne réponse = maximum ; réponse vide = 0 et jamais comptée comme échec CPRO |
| Cohérence des notes en base : doublons, hors barème, note sur brouillon, non rendu noté | Réel | 0 anomalie |
| Portail professeur : tous les onglets, notes, propositions, filtres | Simulé, Chrome et Brave | 57/57 et 57/57 |
| Libération des corrigés, recherche, publication jamais cochée d’avance, consultation sans écriture | Simulé | 10/10 |
| Comportement et planning : ajout, conservation après rechargement | Simulé | 6/6 |
| Exports CSV, Excel, Word, JSON, PDF | Simulé | 12/12, 19/19 et 10/10 |
| Accès sans compte : tables et fonctions | Réel | tout est refusé, sauf horaires et catalogue, publics par conception |
| Secrets dans le code publié | Réel | aucun ; seule la clé publique de `gatl-dev` |
| Isolement des classes | Lecture des règles serveur | classe du professeur vérifiée, sauf anciens TP (réserve 7) |
| 3D Château et Noroît : exercices de quai, rampe, gerbeur, express, tente, transporteur, déplacement à pied | Simulé, vraie 3D | tous démarrent, répondent et s’arrêtent (*) |
| 3D : 5 vues, collisions | Simulé, vraie 3D | 5 vues distinctes, aucun mur traversé sur les deux sites |
| Fluidité sur cet ordinateur | Mesuré | Château 53 à 55 images/s, Noroît 44 à 47 |
| Piétons (page d’essai séparée) | Simulé, vraie 3D | 18/18 par site (**) |
| Arrière, avant, actualisation, impression | Simulé, Chrome et Brave | 5/5 et 5/5 |
| Liens et erreurs sur 151 pages | Simulé | 0 lien mort, 0 débordement, 1 erreur sur une page non utilisée (réserve 9) |

(*) Tente et transporteur échouaient à un contrôle automatique. Rejoués avec les bonnes réponses, ils fonctionnent : c’était le robot de test.
(**) Noroît : un passage à 17/18 alors que l’ordinateur était très chargé, puis 18/18 au nouvel essai.

## Tests non réalisés

- Connexion et remise réelles avec TEST-ALPHA, connexion réelle du professeur : il faut le code et le mot de passe, et le portail élève est fermé jusqu’au 4 janvier 2027 à 8 h 30.
- Isolement entre deux professeurs réels : la recette n’a qu’un compte professeur.
- Missions 3D jouées en entier jusqu’au résultat par un élève, avec retour dans le portail professeur.
- Vrai Chromebook : une résolution simulée ne le remplace pas. Impression papier. Ouverture des exports dans Excel et Word.

## Réserves

1. **Résultats visibles en fin d’activité** : les modules CAP-R et les exercices 3D affichent leur résultat à l’élève sans autorisation. C’est contraire à la règle stricte « aucun score avant autorisation ».
2. **CMD150-07 et CMD150-03** : les questions « Imprévu » ne s’affichent pas dans le portail élève, mais comptent dans le maximum (4 points sur 15 et 2 sur 13). La note proposée est donc trop basse ; à corriger à la main en attendant.
3. **11 questions rédigées** (CMD150-01, 02, 03, 04, 06, 07, 09, ECO-CONTRAT-01, LOG-INV-01, RH-ACCUEIL-01) affichent des points qui ne sont pas dans le barème automatique.
4. **8 exercices** (CEL-LOG-66, 67, 69, 70, 79, 83, 84 et DST-01) : un mot-clé d’un seul caractère peut donner des points à un texte faux. La réponse reste à corriger par le professeur.
5. **23 copies de décembre** gardent leur ancienne note automatique, calculée avant le barème adouci. Non recalculées volontairement.
6. **Classement élève** : les cinq premiers sont affichés avec prénom, initiale et moyenne publiée.
7. **Anciens TP** (stock, réception, expédition) : lisibles par tout compte professeur, pas seulement celui de la classe. À fermer avant d’ajouter un collègue.
8. **Comportement, planning et bulletins** (Suivi de classe) : gardés seulement dans le navigateur du professeur. Exporter la sauvegarde avant de changer d’ordinateur ou de vider le navigateur.
9. **Page ancienne** `entrepot-v34-manutention.html` : erreur JavaScript, non reliée au portail.
10. **Production** : la page de la ligne 27 y garde l’ancien affichage des points. Non touchée.
11. **Supabase** : protection contre les mots de passe compromis désactivée ; 4 anciennes fonctions sans chemin de recherche fixé.
12. **Console** : un avertissement sans blocage (« Couche mobile ») a été relevé au chargement du portail professeur.

## Données avant et après

| | Avant | Après |
|---|---|---|
| Heure (UTC) | 15:00:50 | 15:26:14 |
| Tables / lignes | 58 / 1 548 | 58 / 1 548 |
| Empreinte globale | `6406d3079306670630aa7e2a4a8cce1f` | `6406d3079306670630aa7e2a4a8cce1f` |

Aucune donnée élève n’a été ajoutée, modifiée ou supprimée.

## Retour arrière

1. Site : `git revert 3a28816` puis publication. Version figée avant l’audit : étiquette `rc9-figee-2026-12-30`.
2. Base : bloc SQL dans `base-de-donnees/rc9_31_32_audit_final.md`, sur `gatl-dev` seulement.

## Checklist finale pour Alix

- [ ] Se connecter au portail professeur : les 27 copies importées doivent indiquer « Proposition …, à vérifier ».
- [ ] Ouvrir une de ces copies, vérifier la note proposée, puis l’enregistrer si elle convient : elle devient officielle.
- [ ] Après le 4 janvier, 8 h 30 : se connecter avec TEST-ALPHA, commencer un exercice, recharger la page, puis remettre.
- [ ] Vérifier que TEST-ALPHA ne voit ni note ni corrigé.
- [ ] Ouvrir le corrigé pour 2GATL-DEV, vérifier que TEST-ALPHA le voit, puis le refermer.
- [ ] Sur un Chromebook : une mission 3D au Château et une à Noroît, jusqu’au résultat, puis retrouver ce résultat dans le portail professeur.
- [ ] Ouvrir un export CPRO dans Excel et un dans Word ; imprimer une fiche.
- [ ] Décider pour les réserves 1, 2 et 6.

**GO AVEC RÉSERVES**
