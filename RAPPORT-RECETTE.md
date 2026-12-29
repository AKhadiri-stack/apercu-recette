# Rapport de recette GATL · mis à jour le 29/12/2026

> **Publication de test, 29/12/2026.** À la demande d’Alix, la branche `recette/depuis-main` a été intégrée à `main` par la [PR n° 1](https://github.com/AKhadiri-stack/apercu-recette/pull/1). [La page d’accès aux essais](https://akhadiri-stack.github.io/apercu-recette/recette-rc8/essai-ameliorations.html) est publiée sur GitHub Pages. Les mentions « rien publié » ci-dessous décrivent l’état avant cette intégration. La base n’a pas été modifiée. Les essais sur un vrai Chromebook, l’impression papier et la connexion avec un code élève restent à faire ; le sens des fourches à vide sur la rampe n’est pas noté.


Branche `recette/depuis-main`, créée depuis `main` (`b09444b`) à la demande d'Alix. Elle remplace `recette/lots-gatl`, conservée telle quelle. **Le brief n'est pas terminé** : les parties qui restent sont listées au point 10.

## Tableau de synthèse

| Fonctionnalité | Noroît | Château d'Épluches | Tests | Base utilisée | Statut |
|---|---|---|---|---|---|
| Déchargement latéral, un seul côté à la fois | Oui | Oui | Deux palettes, autre côté verrouillé, erreurs volontaires, bilan | Simulée | Fait |
| Livraison express, camionnette et une palette | Oui | Oui | Mission complète, erreurs volontaires, bilan | Aucune | Fait, note gardée sur l'appareil |
| Pont mobile quand le quai est occupé | Oui | Oui | Mission complète, pont franchi au clavier, bilan | Aucune | Fait, note gardée sur l'appareil |
| Tente extérieure du parking | Oui | Oui | Mission complète, équipements, zone tampon, bilan | Aucune | Fait, note gardée sur l'appareil |
| Chariot embarqué du transporteur | Oui | Oui | Mission complète, contrôle avant stock, bilan | Aucune | Fait, note gardée sur l'appareil |
| Arrivée du camion en marche arrière | Oui | Oui | Images et contrôle des obstacles fixes | Aucune | Fait |
| Déchargement latéral ouvert depuis le portail | Oui | Oui | Mission complète avec un élève fictif, note envoyée une fois | Réelle et simulée | Fait, note reçue par `gatl-dev` |
| Missions en rayonnage (ENGIN-1 à 4) | Oui | Corrigé | 48 démarrages sur 48 par site | Aucune | Fait |
| Conduite 3D notée : rampe, temps imparti, gerbeur (n° 6) | Oui | Oui | 5 missions, sans faute et avec fautes, 20 parcours sur 20 | Aucune | Fait sur PC, **essai sur Chromebook obligatoire avant toute mise en ligne** ; notes gardées sur l'ordinateur |
| Quai arrière : charger, décharger | Oui | Oui | Chargement et déchargement joués jusqu'au bilan (20/20) | Aucune | Fait |
| Vues 3D (5 vues) | Vue « Suivi » corrigée | Inchangé | Contrôle visuel | Aucune | Fait |
| Onze situations professionnelles, dont anglais et tableur | Oui | Oui | 20/20, 0/20, reprise, PDF ; note envoyée une seule fois | Réelle et simulée | Fait ; 1 situation envoyée à la vraie base ; les deux nouvelles restent sur l’ordinateur |
| Carnet PFMP | Exemple fictif | Exemple fictif | Saisie, alertes, sauvegarde, PDF, smartphone | Aucune | Fait |
| Suivi de classe | Classe fictive | Classe fictive | Tous les onglets, ordinateur et smartphone | Simulée | Fait, vraie base non testée |
| Planning, trois modes | Oui | Oui | Rien ne s'ouvre sans clic | Simulée | Fait, vraie base non testée |
| Ma progression | Commun | Commun | Portail avec base simulée | Simulée | Fait, vraie base non testée |
| PDF élèves et corrigés | Oui | Oui | 12 feuilles modèles, couleur et noir et blanc | Aucune | Fait |
| Personnages 3D | Oui | Oui | 4 minutes simulées par site : 0 traversée d'obstacle fixe | Aucune | Fait |
| Décors 3D | Objets en double, haie et escalier corrigés | Obstacles contrôlés | Coupe automatique et images | Aucune | Fait |
| Textures et éclairage 3D | Oui | Oui | Images et coût mesuré par niveau de qualité | Aucune | Fait, vrai Chromebook non mesuré |
| Entraînements E21, E22 et E32 | Oui | Oui | Tout juste, tout faux, reprise, tiers temps, PDF | Aucune | Fait |
| Modules CAP-R | Réseau de bus fictif | Réseau de bus fictif | 5 modules, serveur simulé | Simulée | Fait |
| Exercices existants scénarisés | Oui | Oui, dont 9 dossiers liés au Château | 73 dossiers et 18 modules ouverts | Aucune | Fait |
| Confort de lecture | Commun | Commun | 7 pages, ordinateur et smartphone | Aucune | Fait |
| Documents à côté des questions | Oui | Oui | Dossier 66 en détail ; 142 pages ouvertes sans erreur | Aucune | Fait |
| Entrepôt 3D sur téléphone | Oui | Oui | Portrait et paysage simulés, levée au doigt | Aucune | Fait, vrai téléphone non testé |
| Bilan PDF d'un exercice 3D | Oui | Oui | Mission latérale, 1 page | Aucune | Fait |

« Base utilisée » : **réelle** = `gatl-dev` a répondu ; **simulée** = le script d'essai répond à la place du serveur ; **aucune** = la fonction n'envoie rien, ou l'envoi n'a pas été essayé.

## Conduite 3D notée (n° 6, lot 20, 29/12/2026)

Demande d'Alix : développer les trois exercices sur la branche de test, essayer sur PC, vérifier la fluidité sur Chromebook **avant toute mise en ligne**. Rien n'est publié, aucune base touchée.

| Exercice | Contenu | Compétences (provisoires) |
|---|---|---|
| Rampe | 4 passages au chariot frontal : à vide puis en charge. Allure, trajectoire, fourches ; sens noté **en charge seulement** | C4.2.3 |
| Temps imparti | 2 palettes, arrêt au STOP. Temps affiché, 3 niveaux. Aucun point de temps en cas de faute de sécurité | C4.2.6, C4.2.2 |
| Gerbeur au sol | Prise, passage entre les plots, dépose, stationnement fourches au sol | C4.3.1, C4.4.1 |
| Gerbeur, pile | 3 charges au plus, gerbage puis dégerbage. La palette du dessous est refusée | C4.3.1 |
| Gerbeur, palettier | 3 palettes, 3 niveaux, plaque de charge à lire | C4.3.1 |

Chaque mission est notée sur 20, donne un bilan à imprimer au nom de l'entreprise et reprend les erreurs une par une. Entrée : menu J, « Exercices notés de conduite ». Le professeur y règle aussi le temps conseillé de 21 missions, **sur son ordinateur seulement**.

### Essais (PC sans carte graphique, temps accéléré, serveur absent ou simulé)

- `exos-conduite.cjs` : 5 missions × 2 entreprises × 2 parcours. Sans faute : 20/20 partout. Avec fautes volontaires : points perdus et erreurs revues partout.
- `exos-portail.cjs`, deux entreprises : élève fictif, bonne entreprise, cinq notes gardées sans aucun envoi, exercice fermé par le professeur non lancé, réglage du temps.
- Missions existantes rejouées après l'ajout : quai arrière, quatre cas du quai (un essai chacun, deux par entreprise), déchargement latéral (Château), exercices courts du quai, démarrage des missions en rayonnage (48 sur 48 par site), interface, téléphone, obstacles, personnages. Aucun échec.
- Défaut trouvé et corrigé : au Château, un collègue se tenait devant l'emplacement choisi et bloquait le gerbeur. La mission se joue maintenant en E-06.

### Coût d'affichage

`exos-cout.cjs`, mêmes caméras pour toutes les missions : au plus 7 % de triangles et 12 % d'appels de dessin en plus que la mission « charger un camion ». Le gerbeur et son conducteur comptent 50 objets, contre 71 pour le chariot frontal. Cela ne prédit pas la fluidité d'un Chromebook.

### Limites

- Les fiches et la manœuvre assistée ont été jouées par un programme. Entre deux manœuvres, l'engin est replacé. Seuls les passages de la rampe, le premier gerbage, les plots, le STOP et le stationnement sont conduits aux touches. Un trajet complet par une personne reste à faire.
- Le professeur ne peut pas encore ouvrir ou fermer ces exercices depuis le portail : ils ne sont pas dans son catalogue. Les notes en base demandent un accord séparé.
- Le temps réglé par le professeur ne suit pas sur les ordinateurs des élèves.

### Choix à valider par Alix

- 5 km/h au plus sur la rampe ; temps de l'exercice chronométré : 8, 6 ou 4 min 30.
- Plaque de charge fictive : 1 200, 1 000 et 600 kg.
- Sens **en charge** : palette vers le haut, d'après [INRS ED 766](https://inrs.fr/dam/jcr:0747609d-ee27-4fce-87b4-36669b22f035/ed766.pdf). Noté.
- Sens **à vide** : **notation suspendue** à la demande d'Alix (29/12/2026), jusqu'à confirmation par un formateur CACES et par la notice de l'engin simulé. L'élève monte et descend dans le sens de son choix, sans perte de point ni erreur. La question, la consigne et la correction qui donnaient ce sens sont retirées ; le bilan annonce « sens non noté ». Les 6 points du critère portent sur les deux passages en charge. Essai : à vide dans un sens puis dans l'autre, 20/20 dans les deux entreprises. L'engin simulé n'a pas de modèle réel : il reste à choisir la notice de référence.
- La grille officielle R489 catégorie 1B n'a pas été trouvée en ligne : ces missions n'en sont pas une copie.

## Améliorations 1 à 5, 9 et 10 (lot 19, 29/12/2026)

Choisies par Alix parmi 13 propositions. Le n° 6 (conduite 3D) n'est pas développé : il attend l'essai sur un vrai Chromebook. Aucune modification de base, aucune publication, données fictives seulement.

| N° | Ce qui change | Essai fait | Noroît | Château d'Épluches |
|---|---|---|---|---|
| 1 | Textes et boutons peu lisibles assombris (seuil RGAA : 4,5, ou 3 pour un grand texte) | `contraste.cjs`, 145 pages | Commun | Commun |
| 2 | Une seule barre d'outils, en bas de page, avec sa place réservée | `barre-outils.cjs`, 127 pages en ordinateur et téléphone : aucun champ caché | Commun | Commun |
| 3 | Entrepôt 3D : une consigne à la fois, un seul compteur, fiche courte, détail sur demande, repère au sol à l'endroit à atteindre | `interface-3d.cjs`, `cas-quai.cjs`, `telephone-3d.cjs` | 5 cas sur 5 | 5 cas sur 5 |
| 4 | « Ta mission » réduite à une ligne après la première lecture, propre à chaque entreprise, entière à l'impression ; texte sur l'envoi des notes corrigé | `carte-mission.cjs`, `scenarisation.cjs` | Oui | Oui |
| 5 | Dossier de prévention E31 : reprise du carnet, guide, compteurs, PDF ; schéma de la supply chain à déplacer dans le carnet et le portfolio | `dossier-prevention.cjs` | Exemple complet | Exemple complet |
| 9 | Situation « Lire un document de transport en anglais » | `situations.cjs` : 20/20 et 0/20, reprise, PDF | Oui (palette manquante) | Oui (cartons mouillés) |
| 10 | Situation « Suivre un stock avec un tableur », fichiers `.xlsx` et CSV | `tableur.py` relit les fichiers et recalcule les réponses ; `situations.cjs` | Oui | Oui |

**Dossier de prévention.** La reprise remplace le nom de l'entreprise par « Entreprise A », « Entreprise B ». Un nom présent dans le carnet, ou « M. » et « Mme » suivis d'un nom, est signalé avant l'impression. Un nom écrit autrement peut passer : la relecture reste nécessaire. Pages annoncées comparées au vrai PDF sur 102 dossiers fictifs de 2 à 12 pages, dont 67 de 9 à 11 pages : aucun écart (`pages-prevention.cjs`, Chromium). L'estimation précédente comptait parfois une page de trop, signalé par Alix : le calcul suit maintenant les coupures d'impression, et le PDF est toujours en A4. Dépasser la limite avertit, sans jamais bloquer l'impression.

**Après relecture d'Alix (29/12/2026).**

- *Plus de 10 pages* : la page dit combien de mots retirer, dans quelle partie et par quelle réponse commencer, sans descendre sous 300 mots. Essai : conseil suivi, le PDF passe de 15 à 10 pages. Les annexes et le modèle national joints sont comptés. L'impression reste possible pour relire.
- *Modèle national* : l'arrêté l'impose pour **les deux tableaux** (PFMP et situations observées), sans en donner les colonnes. Il est absent des parties lues du guide d'accompagnement de mars 2025 et de la page du CERPEG ; la circulaire 2025 concerne l'ancien diplôme. **Alix demande la circulaire nationale et ses annexes au lycée ou à l'inspection ; l'export sera ajusté ensuite.** En attendant, les deux tableaux portent la mention « brouillon de préparation » à l'écran et dans le PDF : cases vides signalées, tableaux à copier vers Word ou Google Docs, et choix « Je joins le modèle national rempli », qui retire les tableaux d'essai du PDF.
- *Validation d'Alix (29/12/2026)* : la mention « brouillon » est validée **pour l'exemple Noroît seulement**. L'exemple du Château d'Épluches n'a pas encore été relu par Alix. **Le modèle national reste à obtenir avant tout usage pour l'épreuve.**
- **Essai réel fait par Alix (29/12/2026)** : les classeurs de Noroît et du Château d'Épluches s'ouvrent dans Excel ; tri des mouvements, dates et accents corrects.
- **Essai réel fait par Alix (29/12/2026)** : fichier autonome (`essai-anglais.py`, ni base, ni réseau) ouvert dans un navigateur ; une phrase anglaise entendue, correctement prononcée. Entreprise non précisée ; l'autre phrase et les mots clés ne sont pas notés comme écoutés. Chromebook non essayé.
- *Corrigé du tableur, Noroît* : PN-1756 (22 pour un seuil de 25), PN-2055 (40 pour 60) et PN-2356 (18 pour 20), comme trouvé par Alix.

**Schéma.** Souris, doigt ou clavier. Il est rangé dans le même champ qu'avant : un ancien texte est conservé et devient la phrase d'explication.

**Corrigé au passage.** Sur téléphone, 13 modules gardaient deux colonnes trop étroites. Ils passent maintenant sur une colonne.

**Limites.**

- La base ne connaît pas encore `situation-anglais` et `situation-tableur` : leurs notes restent sur l'ordinateur et le bilan s'imprime. Les recevoir demande un accord séparé d'Alix.
- Compétences **provisoires**, affichées « à confirmer » : C1.3.2 et C1.4.2 pour l'anglais, C1.6.1 pour le tableur.
- La réserve en anglais et le message à la responsable ne sont pas notés par la machine : le professeur les apprécie.
- La voix anglaise est celle de l'ordinateur. Une phrase écoutée par Alix sur un vrai ordinateur ; sans voix anglaise, la page le dit et le texte reste lisible.
- Les fichiers `.xlsx` ont été ouverts dans Excel par Alix, pas dans Google Sheets.
- Contraste : trois signalements restants, sur des pages archivées (`test-inventaire-20261211`, non modifiées) et sur le « 27 » du bus, posé en réalité sur une vitre foncée.
- Essais simulés seulement : ni vrai Chromebook, ni vrai téléphone, ni impression papier.

Contrôles généraux rejoués : 145 pages en trois formats sans erreur, lien absent ni débordement ; 73 dossiers et 18 modules ; 125 fiches professeur complètes ; carnet PFMP, suivi de classe, documents, confort de lecture, épreuves.

## 0. Report depuis `main` (lot 18)

`main` contenait déjà presque tout le travail des lots 1 à 16, parfois adapté. Rien de ce qui vient de `main` n'a été retiré ni remplacé par une version plus ancienne.

| Élément | Dans `main` | Fait ici |
|---|---|---|
| Quatre cas du quai et latéral complet | Oui, sous le titre « Réceptions complètes » | Gardés tels quels, noms de `main` conservés (`livraison`, `transporteur`) |
| Exercices courts du quai (express, latéral, chariot embarqué), rampe mobile | Oui, propres à `main` | Gardés |
| Réglage qui dit quelles notes la base accepte, prêt pour l'accord d'Alix | Non | Reporté |
| Compétences du quai marquées « provisoire » dans les fiches | Non | Reporté |
| Déplacer son propre texte dans une réponse ; texte extérieur toujours bloqué | À moitié : le portail l'attendait, le script manquait | Reporté, message aux élèves remis en accord |
| Proposition de base, retour arrière, vérifications, compétences examinées | Non | Reporté, **toujours non appliqué** |
| Outils d'essai, journal et ce rapport | Non | Reportés, adaptés aux écrans de `main` |

Le dossier PFMP, le suivi de classe, les horaires des modules et le tableau par compétences sont ceux de `main`.

**Essais refaits sur cette branche** (navigateur réel, données fictives, aucun appel à la vraie base) :

| Essai | Noroît | Château d'Épluches |
|---|---|---|
| Latéral, livraison, pont, tente, transporteur : joués jusqu'au bilan avec erreurs volontaires | 5 sur 5 | 5 sur 5 |
| Latéral depuis le portail, note envoyée une fois ; quatre nouvelles notes gardées sans envoi | Oui | Oui |
| Répétition de l'activation des quatre cas, serveur simulé | Oui | Oui |
| Exercices courts de `main` : accès, gestes, départ sans contact (pas joués jusqu'au bilan) | 3 sur 3 | 3 sur 3 |
| Quai arrière avec rampe mobile | Décharger 20/20, charger 20/20 | Décharger 20/20, charger 20/20 |
| Neuf situations, épreuves E21, E22 et E32, documents, 3D sur téléphone | Oui | Oui |
| Démarrage des missions en rayonnage | 48 sur 48 | 48 sur 48 |

Communs : 145 pages en trois formats sans erreur, lien absent ni débordement ; 73 dossiers et 18 modules ; 123 fiches professeur complètes ; modules CAP-R ; carnet PFMP ; suivi de classe ; confort de lecture ; PDF ; obstacles et personnages 3D.

Les parties qui suivent décrivent les essais du 25/12/2026 sur `recette/lots-gatl`, sauf indication contraire.

## 1. Fichiers modifiés

- `demo-chateau-3d/entrepot-v34-portail.html` : modules `jeu3d`, `monde3d`, `vie3d`, `perso3d`, `parcours3d`, `interface3d`.
- `modules-entrepot/` : `index`, `indicateurs`, `inventaire`, `palettisation`. Nouveaux : `situations.html`, `situations.js`, `situations-donnees.js`.
- `pedagogie/` : `impression.js`, `prof-rc8.js`. Nouveaux : `PFMP-Carnet-de-suivi.html`, `pfmp-carnet.js`, `pfmp-commun.js`, `suivi-classe.html`, `suivi-classe.js`, `suivi-commun.js`, `planning-auto.js`, `progression-eleve.js`, `scenario.js`, `fiches-scenarisation.html`, `fiches-scenarisation.js`, `confort.js`. Modifié aussi : `fenetres-docs.js`.
- 18 modules de `modules-entrepot/`, `logistique/atelier.js`, `logistique/atelier.css`, `logistique/cel-log-66.html`, `integrite-reponses.js`, `integrite-reponses-direct.js`.
- `plateforme-eleves.html`, `plateforme-professeur.html`, `logistique/catalogue.html`.
- `modules-entrepot/epreuves*` (entraînements), `resultats-modules.js`, les 5 pages CAP-R et leur `resultats.js`.
- `base-de-donnees/` : plan, modification (appliquée sur `gatl-dev` le 25/12/2026) et retour arrière SQL.
- `outils-recette/`, `TRAVAIL-EN-COURS.md` et ce rapport.

Aucun fichier supprimé.

## 2. Fonctionnalités ajoutées

- **Cas du quai (lot 16)** : latéral côté par côté, livraison express, pont mobile, tente du parking, chariot embarqué. Chaque cas a un contexte, un rôle, des consignes, des erreurs possibles, des compétences, un barème sur 20 et une reprise des erreurs. Les fiches professeur lisent le même fichier que l'exercice.

- **Quai** : camion bâché, accès latéral, mise en sécurité imposée, contrôle, anomalie, zones STOCK et LITIGE.
- **PFMP** : entreprises, candidatures, relances, entretiens, démarches, journal, bilan, auto-évaluation, alertes, PDF.
- **Élève** : onglet « Ma progression » avec compétences, résultats, conseils et objectifs.
- **Professeur** : onglet « Suivi de classe » avec vue générale, élèves, compétences, planning, PFMP, comportement, bulletin, alertes, exports et paramètres.
- **Exercices existants** : carte « Ta mission » avec choix de l'entreprise, et 112 fiches professeur de 16 rubriques.
- **Lecture** : bouton « Aa Confort » (taille, espacement, police, fond, règle, écoute). L'élève peut déplacer son propre texte ; le collage extérieur reste bloqué.
- **3D** : bilan imprimable à la fin de l'exercice, salariés en mouvement à Noroît.
- **Épreuves** : entraînements E21, E22 et E32 avec minuteur, tiers temps et corrigé professeur.
- **3D** : façade et intérieur de Noroît éclairés comme au Château, qualité « maximale » en option, baisse automatique si l'appareil ralentit.
- **Documents** : panneau fixe à côté des questions, document précédent et suivant, position de lecture mémorisée, bouton « DR1 » dans la consigne.
- **Situations** : chaîne logistique, réception, dégroupage, produits, panne de ligne, rupture, poste de travail, équipe, fin de poste.

## 3 et 9. Corrections

Anomalies A3 et A6 à A21 du journal corrigées. La plus gênante : au Château, les missions ENGIN-2, 3 et 4 refusaient de démarrer 33 fois sur 36, déjà sur la version d'origine. À Noroît, l'entrepôt affichait les rayonnages du Château dans les siens : leur retrait fait passer la vue de contrôle de 339 942 à 192 188 triangles.

## 4, 5 et 8. Tests et résultats

Tous les essais utilisent des données fictives et Chromium sans carte graphique.

### A. Navigateur et vraie base `gatl-dev`

Seuls ces quatre essais ont vraiment traversé toute la chaîne, de la page à la base (25/12/2026).

| Exercice joué en entier | Château d'Épluches | Noroît |
|---|---|---|
| Situation « Suivre un produit dans la chaîne logistique » | 20/20, reçue une fois | 20/20, reçue une fois |
| Déchargement latéral 3D | 20/20, reçue une fois | 20/20, reçue une fois |

Trois éléments n'étaient pas dans les conditions d'une classe :

- la session de l'élève fictif a été ouverte directement en base, sans passer par l'écran de connexion ;
- l'horaire général était simulé « ouvert », à cause des vacances ;
- un outil d'essai relayait les échanges entre la page et la base, sans changer les réponses.

**Validation par Alix, le 25/12/2026** : dans le Bilan CPro de la classe fictive `2GATL-DEV`, Delta Test apparaît bien avec 4 compétences au niveau 4, et les résultats sont remontés dans `gatl-dev`.

Ce constat concorde avec les 4 notes envoyées. Deux exercices ont été joués, chacun dans les deux entreprises. Ils portent sur quatre compétences différentes, et 100 % de réussite donne le niveau 4 (à partir de 85 %).

| Exercice | Notes envoyées | Compétences alimentées |
|---|---|---|
| Situation « Suivre un produit dans la chaîne logistique » | 2 notes de 20/20 | C1.1 |
| Déchargement latéral 3D | 2 notes de 20/20 | C1.3.2, C1.4.1, C4.2.2 |

### B. Vraie base, sans navigateur

| Test | Résultat |
|---|---|
| Modification appliquée sur `gatl-dev` | 30 modules. Anciennes notes, libellés, droits et correspondances identiques |
| Vraie fonction de réception, élève fictif | 10 modules acceptés dans chaque entreprise, doublon reconnu, module inventé refusé. Essai annulé, aucune trace |

### C. Navigateur réel, serveur simulé

Les pages sont vraiment jouées, mais aucune donnée ne part vers la base. Ces essais ne prouvent pas l'enregistrement réel.

| Test | Résultat |
|---|---|
| Neuf situations, dans chaque entreprise | Note gardée si le serveur refuse, puis envoyée une seule fois |
| Déchargement latéral ouvert depuis le portail | Bonne entreprise, note envoyée une fois, exercice fermé non lancé |
| Suivi de classe et « Ma progression » | 11 onglets sans débordement, export, bulletin, aucune erreur |
| 5 modules CAP-R | Accès, mission, brouillon, note transmise, module fermé refusé |

### D. Navigateur réel, sans envoi à un serveur

| Test | Résultat |
|---|---|
| 142 pages en 1366 × 768, 390 × 844 et impression | 0 erreur, 0 fichier manquant, 0 débordement. 78 pages n'ont rien à imprimer avant connexion |
| Déchargement latéral, palette conforme ou avec anomalie | Mission complète dans les deux entreprises |
| Quai arrière, chargement et déchargement | Missions complètes, 20/20 dans les deux entreprises. Trajets entre deux manœuvres raccourcis |
| ENGIN-1 à 4 | 48 démarrages sur 48 dans chaque entreprise |
| Obstacles et personnages 3D | 0 traversée, 0 saut, 0 erreur. Aucun volume de plus de 1,70 m sans obstacle |
| Entrepôt 3D sur téléphone, portrait et paysage | 9 commandes visibles, fourches levées au doigt, dans les deux entreprises |
| Documents à côté des questions | Dossier 66 dans les deux entreprises : panneau latéral, précédent et suivant, lecture retrouvée après rechargement, réponses gardées, impression |
| 73 dossiers et 18 modules, dans les deux entreprises | Tous ouverts, aucune erreur |
| Entraînements E21, E22 et E32 | Tout juste, tout faux, reprise et tiers temps, dans les deux entreprises |
| Carnet PFMP et 12 feuilles PDF | Aucune erreur |

### E. Hors navigateur

| Test | Résultat |
|---|---|
| Modification et retour arrière sur une base locale jetable | Acceptés, sans perte |
| 221 scripts | Valides ; `integrite-reponses.js`, qui est un module, est signalé à tort |

### F. Quatre nouveaux cas du quai (lot 16)

Navigateur réel, aperçu professeur, sans envoi à un serveur. Chaque cas est joué à Noroît **et** au Château d'Épluches, de l'arrivée du véhicule au bilan.

| Contrôle, pour chaque cas et chaque site | Résultat |
|---|---|
| Mauvais choix, geste trop tôt, geste interdit, mauvais constat, « ranger avant de contrôler » | Refusés, expliqués et comptés |
| Chariot bloqué avant le feu vert | Oui |
| Contacts avec un obstacle pendant la manœuvre (camion, bâche, barrière, pont, poteaux) | 0 aux points contrôlés |
| Palette conforme vers le stock (ou la zone tampon), palette avec anomalie vers LITIGE | Oui |
| Note sur 20 en 7 critères, erreurs revues par des questions | Oui |
| Bilan A4 au nom de la bonne entreprise | Oui |
| Erreurs de page | 0 |

- Latéral : ouvrir l'autre côté pendant le travail est refusé. Le côté 2 est fermé par sa bâche et une barrière, qui sont de vrais obstacles. Il s'ouvre seulement quand le côté 1 est fermé et verrouillé.
- Pont mobile : passage réel au clavier sur 8,5 m, sans contact.
- Chariot embarqué : la palette au sol ne peut pas être prise avant le contrôle.
- Élève fictif, serveur simulé, deux sites : la note du latéral part une seule fois. Les quatre nouvelles notes restent sur l'ordinateur, sans envoi.
- Anciens exercices rejoués : quai arrière, missions en rayonnage, obstacles, personnages, téléphone, fiches (123 complètes), suivi de classe et ouverture de toutes les pages en trois formats, sans erreur.
- Répétition de l'activation (lot 17), élève fictif et serveur simulé : les quatre cas s'ouvrent depuis le portail et envoient chacun une note, dans les deux entreprises. Le site livré n'envoie toujours rien pour eux.
- Script de base essayé sur une base locale jetable : application, doublon, refus et retour arrière conformes. Rien de lancé sur `gatl-dev`.
- Limites : une partie des déplacements est placée par l'essai, puis la prise et la dépose sont faites par l'aide à la manœuvre. Le trajet complet au volant par un élève reste à essayer.

### Pas encore testé

- Connexion avec un code élève.
- Huit des neuf situations, du navigateur à la vraie base.
- Suivi de classe, « Ma progression » et CAP-R avec la vraie base.
- Vrai Chromebook et impression papier.

## 6. Formats PDF vérifiés

Texte, grand tableau, schéma, exercice long, copie remplie, corrigé séparé, carnet PFMP, bulletin, situations. Bilan de l'exercice 3D : contrôlé sur la mission latérale, dans les deux entreprises.

## 7. Exercices scénarisés

Les neuf nouvelles situations, 73 dossiers et 18 modules. Une fiche professeur couvre chacune des 130 activités retenues. Neuf dossiers restent liés au Château par leur énoncé.

Les 5 modules CAP-R ont aussi leur carte de mission. Le plateau technique 3D garde sa propre présentation des missions.

## 10. Anomalies et travaux restants

- Fluidité 3D : mesurée sans carte graphique seulement. Noroît intérieur demande environ un quart de temps en plus qu'avant.
- Collisions : les engins en mouvement et les panneaux sans épaisseur ne sont pas couverts par le contrôle automatique.
- Pages CEL-LOG-03 à 48 : absentes de la table des missions en base.
- Calculs : dans cinq dossiers (17, 18, 19, 22, 39), le relevé correctif ne change pas le résultat. À relire par le professeur.
- Le simulateur Noroît séparé ne remonte toujours pas ses résultats au professeur.
- Situations et déchargement latéral : 8 des 9 situations n'ont pas été envoyées depuis le navigateur vers la vraie base. La note est calculée dans le navigateur : entraînement seulement.
- Au téléphone, l'entrepôt 3D est utilisable mais la fiche de mission cache une partie de la scène : la replier pour conduire. Non essayé sur un vrai téléphone.
- Documents : le bouton « DR1 » n'apparaît que si la consigne cite le document et si celui-ci porte ce numéro. Sinon, le bouton « Documents » les liste tous.
- Tableau de bord d'origine non refondu : il est stocké en base. Notes, modules, documents et statistiques restent dans leurs onglets actuels.
- Entraînements E21, E22 et E32 : résultats gardés dans le navigateur. Les écrits sont à noter par le professeur.

## 11. Points nécessitant une validation

- **Exercices proches dans l'entrepôt 3D** : l'express, le latéral et le chariot embarqué existent en version courte (venue de `main`) et en version complète. Les deux sont gardées, sous deux titres du menu. À décider : garder les deux ou une seule.
- **Notes des quatre nouveaux cas** : elles restent sur l'ordinateur et le bilan s'imprime. La modification de `gatl-dev` qui permettrait de les recevoir est **préparée pour relecture, non appliquée** : [plan et impact](base-de-donnees/PLAN-QUAI.md). La base n'a pas été ouverte pour la préparer.
- **Ouverture par le professeur** : correction de ce rapport. Le site sait déjà ouvrir ces cas depuis le portail. Reste à vérifier en base que la fonction d'ouverture et l'écran du professeur les acceptent.
- **Compétences des missions du quai** : C1.3.2, C1.4.1 et C4.2.2 gardées à titre provisoire. [Examen mission par mission](base-de-donnees/COMPETENCES-QUAI.md) : elles conviennent à l'express, au pont et à la tente ; un remplacement est proposé pour le chariot embarqué et le latéral.
- **Barème du déchargement latéral** : il passe aux 7 critères des nouveaux cas, toujours sur 20. Les anciennes notes ne changent pas.

1. Intitulé « 2CAPR – CAP Relation Clientèle », **à confirmer**.
2. Nombre de semaines de PFMP : 20 par défaut, modifiable par l'élève.
3. Compétences associées aux 10 nouveaux modules : appliquées comme proposé, à relire. Voir le [plan et les preuves](base-de-donnees/PLAN.md).
4. Observations de comportement et appréciations : gardées dans le navigateur du professeur. Alix demandera l'avis du DPD avant tout usage réel ; données fictives seulement d'ici là.
5. Ouverture automatique sans clic : demanderait une tâche côté serveur.
6. GitHub Pages reste actif comme avant sur la version d'origine, à la demande d'Alix. Rien de nouveau n'est publié. Le dépôt est public.

## 12 à 14. Confirmations

| Point | Réponse |
|---|---|
| Seule la branche de test a été modifiée | Oui |
| `main` et portail principal | Non modifiés par ce travail |
| Rien n'a été publié ni fusionné | Oui |
| Migrations | Une seule, accordée par Alix, sur `gatl-dev` uniquement |
| Les deux entreprises ont été testées | Oui, pour les ajouts |
| Les PDF ont été contrôlés | Oui, à l'écran ; impression papier non testée |
| Chaque exercice a été scénarisé | Oui ; le plateau 3D garde sa propre présentation |
| Rapport disponible | Oui |
