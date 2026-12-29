'use strict';
/* Scénarisation des exercices existants : dossiers logistiques, missions du portail et modules d'entraînement.
   Ajoute à l'écran l'entreprise, le rôle, le niveau, la production attendue, les critères, les pièges et la reprise conseillée.
   Aucune réponse chiffrée ici : le dépôt est public, les corrigés restent dans la base.
   GATLScenario.completer(mission) : comble les rubriques vides d'un dossier, sans toucher aux questions ni aux identifiants.
   GATLScenario.fiche(mission)     : les 16 rubriques de scénarisation (page fiches-scenarisation.html).
   GATLScenario.carte(donnees)     : carte « Ta mission » affichée à l'élève. */
window.GATLScenario = (() => {
  const RACINE = new URL('..', document.currentScript?.src || location.href).href;
  const SITES = { chateau: 'Château d’Épluches Log', noroit: 'Noroît' }, CLE = 'gatl-situations-site';
  const NIVEAUX = ['', 'Découverte', 'Application', 'Approfondissement'];

  let courant = 'chateau', cle = '';
  const site = () => courant;
  function situations() { for (const z of document.querySelectorAll('[data-situation]')) { z.dataset.origine ??= z.innerHTML; z.innerHTML = courant !== 'noroit' ? z.dataset.origine : z.dataset.origine.replace(/([Ll])e Château d[’']Épluches(?: Log)?/g, 'Noroît').replace(/([Aa])u Château d[’']Épluches(?: Log)?/g, (_, a) => (a === 'A' ? 'À' : 'à') + ' Noroît').replace(/([Dd])u Château d[’']Épluches(?: Log)?/g, '$1e Noroît').replace(/Château d[’']Épluches(?: Log)?/g, 'Noroît'); } }
  addEventListener('DOMContentLoaded', situations);
  function changerSite(s) { courant = s; setTimeout(situations); try { localStorage.setItem(CLE, JSON.stringify(s)); } catch {} }
  try { const s = JSON.parse(localStorage.getItem(CLE)); if (SITES[s]) courant = s; } catch {}
  { const s = new URLSearchParams(location.search).get('site'); if (SITES[s]) changerSite(s); }       // ?site=noroit choisit l'entreprise à l'ouverture

  /* Modules conseillés pour s'entraîner à nouveau */
  const M = {
    reception: ['reception', 'Réception de marchandises'], adressage: ['adressage', 'Adressage des emplacements'], inventaire: ['inventaire', 'Inventaire et écarts'],
    stocks: ['gestion-stocks', 'Gestion des stocks'], picking: ['picking', 'Le parcours du préparateur'], palette: ['palettisation', 'Plan de palettisation'],
    remorque: ['chargement-remorque', 'Chargement de la semi-remorque'], risques: ['chasse-aux-risques', 'Chasse aux risques'], plaque: ['plaque-de-charge', 'Plaque de charge'],
    emballage: ['emballage-etiquetage', 'Emballage et étiquetage'], tournees: ['plan-tournees', 'Construire une tournée'], conduite: ['temps-de-conduite', 'Temps de conduite et de repos'],
    cout: ['cout-de-revient', 'Coût de revient d’un transport'], mode: ['mode-de-transport', 'Choisir le mode de transport'], cmr: ['lettre-de-voiture', 'Lettre de voiture CMR'],
    indicateurs: ['indicateurs', 'Indicateurs logistiques'], quiz: ['quiz-revision', 'Quiz de révision'], incoterms: ['incoterms', 'Incoterms 2020'], situations: ['situations', 'Situations professionnelles'], epreuves: ['epreuves', 'Entraînement aux épreuves'],
    ligne95: ['ligne-95', 'Une journée sur la ligne 95', 'capr'], mots: ['bons-mots', 'Les bons mots', 'capr'], info: ['info-voyageurs', 'Info voyageurs', 'capr'], reclam: ['client-mecontent', 'Client mécontent', 'capr'], roles: ['jeux-de-role', 'Jeux de rôle au volant', 'capr']
  };
  const lien = k => M[k] && { titre: M[k][1], url: RACINE + `modules-${M[k][2] || 'entrepot'}/` + M[k][0] + '.html' };

  /* Dossiers 02 à 48 : les pièges viennent de la règle de calcul du document DR3 */
  const REGLES = {
    'écart signé': ['Faire « attendu − constaté » : le signe est alors inversé.', 'Additionner un manque et un excédent : ils ne se compensent pas.'],
    'marge résiduelle signée': ['Oublier de retirer la réserve ou la marge de sécurité.', 'Refuser une marge égale à zéro alors que la procédure l’accepte.'],
    'solde signé après rapprochement': ['Oublier la quantité déjà tracée ailleurs.', 'Compter deux fois la même quantité.'],
    'nombre de capacités nécessaires': ['Arrondir à l’entier inférieur : le reliquat n’a plus de place.', 'Ajouter une capacité alors que la division tombe juste.'],
    'taux constaté': ['Diviser par les réussites au lieu du total contrôlé.', 'Arrondir trop tôt, avant de comparer au minimum.'],
    'quantité à transférer': ['Transférer jusqu’au seuil au lieu de l’objectif.', 'Déclencher un transfert alors que le stock est exactement au seuil.'],
    'nombre de conditionnements à transférer': ['Donner un nombre de pièces au lieu d’un nombre de colis complets.', 'Arrondir à l’entier inférieur : le besoin n’est plus couvert.'],
    'solde disponible après nouvelle demande': ['Promettre le stock physique sans retirer les réservations.', 'Lire un solde négatif comme une quantité disponible.'],
    'hauteur totale': ['Oublier la hauteur de la palette.', 'Compter la palette à chaque couche.']
  };
  const REPRISE = { 'réception': 'reception', 'adressage': 'adressage', 'rangement': 'adressage', 'inventaire': 'inventaire', 'qualité': 'reception', 'sécurité': 'risques', 'réapprovisionnement': 'stocks', 'préparation': 'picking', 'palettisation': 'palette',
    'expédition': 'remorque', 'gestion des stocks': 'stocks', 'pilotage': 'indicateurs', 'transport': 'tournees', 'commercial': 'cout', 'relation client': 'reception', 'logistique': 'stocks', 'clientele': 'situations', 'administratif': 'stocks', 'comptabilite': 'cout', 'rh': 'situations' };
  const ROLES = { 'réception': 'agent de réception', 'adressage': 'agent de stock', 'rangement': 'cariste', 'inventaire': 'agent d’inventaire', 'qualité': 'agent de contrôle qualité', 'sécurité': 'agent référent sécurité', 'réapprovisionnement': 'agent de réapprovisionnement',
    'préparation': 'préparateur ou préparatrice de commandes', 'palettisation': 'agent de conditionnement', 'expédition': 'agent d’expédition', 'gestion des stocks': 'gestionnaire de stock', 'pilotage': 'assistant ou assistante logistique', 'transport': 'agent d’exploitation transport',
    'commercial': 'assistant commercial ou assistante commerciale', 'relation client': 'chargé ou chargée de relation client', 'logistique': 'agent logistique', 'clientele': 'chargé ou chargée de relation client', 'administratif': 'assistant ou assistante approvisionnement', 'comptabilite': 'assistant ou assistante comptable', 'rh': 'assistant ou assistante RH' };

  /* Dossiers à scénario propre : [pièges], module de reprise */
  const PROPRES = {
    'CEL-LOG-01': [['Croire le logiciel sans regarder le terrain.', 'Poser une palette avant d’avoir libéré la place.'], 'adressage'],
    'CEL-LOG-49': [['Oublier de multiplier par le nombre de mois.', 'Appliquer la remise sans relire sa condition.'], 'cout'],
    'CEL-LOG-50': [['Recopier la quantité commandée au lieu de la quantité préparée.', 'Oublier d’annoncer le reliquat au client.'], 'stocks'],
    'CEL-LOG-51': [['Calculer la TVA avant la remise.', 'Refaire la facture au lieu d’établir un avoir.'], 'cout'],
    'CEL-LOG-52': [['Promettre une solution absente de la procédure.', 'Répondre à un seul motif sur les trois.'], 'reception'],
    'CEL-LOG-53': [['Chercher un coupable au lieu d’une cause.', 'Proposer une mesure sans responsable ni date.'], 'risques'],
    'CEL-LOG-54': [['Écrire « sous réserve de déballage » : cette mention ne décrit aucun dommage.', 'Oublier de confirmer les réserves par écrit.'], 'reception'],
    'CEL-LOG-55': [['Recalculer le CMUP après une sortie.', 'Confondre stock d’alerte et stock de sécurité.'], 'stocks'],
    'CEL-LOG-56': [['Donner un chiffre sans le comparer à l’objectif.', 'Proposer une action vague, sans date.'], 'indicateurs'],
    'CEL-LOG-57': [['Placer la pause après la limite de conduite.', 'Compter la livraison comme du temps de conduite.'], 'conduite'],
    'CEL-LOG-58': [['Inclure la clé de contrôle dans le calcul.', 'Multiplier les rangs impairs au lieu des rangs pairs.'], 'emballage'],
    'CEL-LOG-59': [['Confondre PTAC et charge utile.', 'Vérifier la masse sans vérifier le nombre de places.'], 'remorque'],
    'CEL-LOG-60': [['Mettre le carton souillé avec le carton propre.', 'Oublier que la masse totale ne change pas.'], 'situations'],
    'CEL-LOG-61': [['Comparer les distances sans tenir compte du véhicule.', 'Oublier de convertir les grammes en kilogrammes.'], 'mode'],
    'CEL-LOG-62': [['Ne regarder que le poids et oublier la hauteur de prise.', 'Se contenter de « faire attention ».'], 'risques'],
    'CEL-LOG-63': [['Se tromper de sens avec les températures négatives.', 'Ranger le produit le plus froid en dernier.'], 'reception'],
    'CEL-LOG-64': [['Ranger par taille au lieu de ranger par danger.', 'Choisir un bac de rétention trop petit.'], 'emballage'],
    'CEL-LOG-65': [['Arrondir le nombre de préparateurs à l’entier inférieur.', 'Oublier de convertir les secondes en minutes.'], 'picking'],
    'CMD150-01': [['Confirmer un délai avant d’avoir vérifié.', 'Oublier une information de la fiche.'], 'situations'], 'CMD150-02': [['Calculer la TVA sur une seule ligne.', 'Oublier le transport.'], 'cout'],
    'CMD150-03': [['Commander le besoin total sans retirer le stock.', 'Oublier la référence dans le message.'], 'stocks'], 'CMD150-04': [['Signer sans réserve pour aller plus vite.', 'Mettre en stock un produit douteux.'], 'reception'],
    'CMD150-05': [['Dépasser la charge autorisée.', 'Compter les produits bloqués comme disponibles.'], 'plaque'], 'CMD150-06': [['Expédier la quantité commandée sans regarder le stock.', 'Oublier de prévenir le client du manque.'], 'picking'],
    'CMD150-07': [['Choisir un véhicule trop grand pour la rue.', 'Oublier une mention sur la lettre de voiture.'], 'cmr'], 'CMD150-08': [['Facturer la quantité commandée au lieu de la quantité livrée.', 'Oublier une mention obligatoire.'], 'cout'],
    'CMD150-09': [['Répondre sans reconnaître l’erreur.', 'Oublier la TVA dans l’avoir.'], 'reception'], 'ECO-CONTRAT-01': [['Confondre période d’essai et préavis.', 'Donner un avis sans citer la règle.'], 'situations'],
    'LOG-INV-01': [['Corriger le stock avant d’avoir recompté.', 'Oublier le signe de l’écart.'], 'inventaire'], 'RH-ACCUEIL-01': [['Oublier un document du dossier.', 'Écrire un courriel sans heure ni lieu.'], 'situations'],
    'CEL-LOG-66': [['Arrondir le nombre de rangées au-dessus.', 'Choisir un sens sans le justifier par un calcul.'], 'remorque'], 'CEL-LOG-67': [['Confondre limite d’empilage et poids maximal.', 'Donner la consigne sans la raison.'], 'emballage'],
    'CEL-LOG-68': [['Compter les jours du calendrier au lieu des jours ouvrés.', 'Oublier le stock de sécurité.'], 'stocks'], 'CEL-LOG-69': [['Oublier la palette dans la hauteur et dans le poids.', 'Garder des cartons coupés dans le calcul.'], 'palette'],
    'CEL-LOG-70': [['Oublier le signe de l’écart.', 'Compenser une perte par un excédent d’une autre référence.'], 'inventaire'], 'CEL-LOG-71': [['Faire commencer un camion avant son arrivée.', 'Oublier le temps de contrôle des documents.'], 'reception'],
    'CEL-LOG-72': [['Comparer seulement le coût des commandes.', 'Appliquer le taux au stock final au lieu du stock moyen.'], 'stocks'], 'CEL-LOG-73': [['Choisir le transporteur par la ville sans vérifier le département.', 'Prendre un véhicule trop petit.'], 'mode'],
    'CEL-LOG-74': [['Enregistrer les mouvements dans le désordre.', 'Ajouter une sortie au lieu de la retirer.'], 'stocks'], 'CEL-LOG-75': [['Confondre expéditeur et transporteur.', 'Signer sans relire les quantités.'], 'cmr'],
    'CEL-LOG-76': [['Charger au fond la première livraison.', 'Envoyer une palette en stock alors qu’elle repart.'], 'remorque'], 'CEL-LOG-77': [['Diviser dans le mauvais sens.', 'Donner un taux sans le comparer à l’objectif.'], 'indicateurs'],
    'CEL-LOG-78': [['Remettre en stock sans contrôler l’article.', 'Oublier d’enregistrer le retour.'], 'reception'], 'CEL-LOG-79': [['Commencer sans lire tout le dossier.', 'Reporter une erreur d’une partie à la suivante sans vérifier.'], 'situations'],
    'CEL-LOG-80': [['Oublier de compter le niveau du sol.', 'Confondre surface de la zone et surface des racks.'], 'adressage'], 'CEL-LOG-81': [['Oublier la pause dans l’heure d’arrivée.', 'Lire 1,5 h comme 1 h 50.'], 'conduite'],
    'CEL-LOG-82': [['Choisir l’engin sans regarder la hauteur.', 'Oublier de vérifier l’autorisation de conduite.'], 'plaque'], 'CEL-LOG-83': [['Choisir le moins cher sans regarder le délai.', 'Oublier la part fixe du tarif.'], 'mode'],
    'CEL-LOG-84': [['Classer selon le pourcentage simple au lieu du cumulé.', 'Croire qu’une référence C est inutile.'], 'stocks'], 'CEL-LOG-85': [['Calculer le volume en centimètres.', 'Prendre toujours le poids réel.'], 'emballage'],
    'CEL-LOG-86': [['Suivre l’ordre du bon sans regarder le plan.', 'Oublier le retour au quai.'], 'picking'], 'CEL-LOG-87': [['Oublier le stock de sécurité.', 'Compter en jours du calendrier au lieu des jours ouvrés.'], 'stocks']
  };

  /* Dossiers 66 à 87, livrés sans plan, grille ni synthèse, parfois sans indices : [minutes par partie + bilan, indices, à retenir, précisions de consigne] */
  const COMPLEMENTS = {
    'CEL-LOG-66': [[12, 12, 8, 15, 8], [['Une rangée incomplète ne compte pas.', 'Total = rangées × palettes par rangée.'], ['Relis DR2 : la longueur de la palette est en travers.', 'La méthode est la même que dans AC1.'], ['Compare chaque total à la commande.', 'Regarde ensuite combien de places restent libres.'], ['Commence par la réponse : est-ce que tout tient ?', 'Donne le sens choisi et les places libres.']],
      [['Rangées', 'Longueur utile ÷ longueur occupée, arrondi à l’entier inférieur.'], ['Sens de chargement', 'On compare toujours les deux sens.'], ['Non gerbable', 'Une palette au sol = une place.']]],
    'CEL-LOG-67': [[10, 10, 8, 12, 5], [['Imagine le geste demandé par le dessin.', 'Le nombre de C4 parle de colis, pas de kilos.'], ['Relis la signification trouvée en AC1.', 'Une action est interdite si elle contredit le pictogramme.'], ['Il pleut : quel colis craint l’eau ?', 'Suis ensuite l’ordre donné dans la consigne.'], ['Une phrase par colis.', 'Explique la raison : « parce que… ».']],
      [['Pictogramme', 'Il donne une consigne sans texte, la même dans tous les pays.'], ['Limite d’empilage', 'Le nombre maximal de colis identiques superposés.'], ['Consigne', 'Une action et sa raison.']], { 2: 'Ensuite viennent les verres, puis les lampes à garder debout, puis les vases à empilage limité.' }],
    'CEL-LOG-68': [[12, 8, 12, 13, 5], [['Additionne les quatre semaines.', 'Quatre semaines de cinq jours ouvrés.'], ['Reprends la consommation par jour d’AC1.', 'Le résultat peut avoir une décimale.'], ['Additionne d’abord les jours.', 'Stock à écouler = stock actuel − point de commande.'], ['Commence par la date limite.', 'Appuie-la sur deux chiffres.']],
      [['Couverture', 'Stock ÷ consommation par jour.'], ['Point de commande', 'Niveau de stock qui déclenche la commande.'], ['Stock de sécurité', 'Réserve contre un retard ou une hausse des ventes.']]],
    'CEL-LOG-69': [[15, 12, 10, 12, 6], [['Garde seulement les cartons entiers.', 'Cartons par couche = longueur × largeur.'], ['Retire la hauteur de la palette avant de diviser.', 'Total = cartons par couche × couches.'], ['Poids des cartons = nombre × poids d’un carton.', 'Ajoute la palette une seule fois.'], ['Écris une ligne par information.', 'Le préparateur doit pouvoir monter la palette sans te demander.']],
      [['Disposition', 'Deux sens possibles : on garde celui qui place le plus de cartons.'], ['Hauteur', 'La palette vide compte dans la hauteur maximale.'], ['Poids brut', 'Cartons + palette.']]],
    'CEL-LOG-70': [[10, 13, 10, 12, 5], [['Compté moins informatique.', 'Un manque s’écrit avec le signe −.'], ['Garde le signe de l’écart dans le calcul.', 'Le total additionne des valeurs positives et négatives.'], ['Combien de références ont un écart nul ?', 'Compare les valeurs, pas les quantités.'], ['Cite le total puis la référence prioritaire.', 'Une cause reste une hypothèse à vérifier.']],
      [['Écart', 'Compté − informatique.'], ['Fiabilité', 'Part des références sans écart.'], ['Priorité', 'On traite d’abord l’écart qui coûte le plus.']]],
    'CEL-LOG-71': [[10, 15, 8, 12, 5], [['26 palettes : multiplie par 1,5.', 'Ajoute le contrôle une fois par camion.'], ['Début = l’heure la plus tardive entre l’arrivée et le quai libre.', 'La fin d’un camion libère le quai.'], ['Compare l’heure de début et l’heure d’arrivée.', 'Additionne les trois attentes.'], ['Repère à quelle heure l’attente commence.', 'Donne l’attente totale pour convaincre.']],
      [['Durée à quai', 'Déchargement + contrôle des documents.'], ['Attente', 'Début − arrivée.'], ['Goulot', 'L’étape qui fait attendre toutes les autres.']]],
    'CEL-LOG-72': [[8, 12, 12, 9, 4], [['Additionne les deux stocks.', 'Divise ensuite par deux.'], ['20 % = × 0,20.', 'Passation = nombre de commandes × coût d’une commande.'], ['Le stock moyen change aussi : relis DR3.', 'Compare les deux totaux, pas une seule ligne.'], ['Commence par ta recommandation.', 'Appuie-la sur l’écart entre les deux totaux.']],
      [['Possession', 'Ce que coûte le stock gardé.'], ['Passation', 'Ce que coûtent les commandes.'], ['Équilibre', 'Quand l’un baisse, l’autre monte.']]],
    'CEL-LOG-73': [[8, 8, 12, 12, 5], [['Le département est entre parenthèses dans DR2.', 'Cherche ce numéro dans DR1.'], ['Compare le nombre de palettes au maximum du porteur.', 'Choisis le plus petit véhicule qui suffit.'], ['Divise par la capacité du véhicule choisi.', 'Multiplie par 100 puis arrondis.'], ['Le transporteur doit savoir où, quand et combien.', 'Termine par une demande de confirmation.']],
      [['Affectation', 'Le département donne le transporteur.'], ['Véhicule', 'Le plus petit qui suffit.'], ['Taux de remplissage', 'Palettes ÷ capacité × 100.']]],
    'CEL-LOG-74': [[14, 10, 9, 12, 5], [['Pars du stock au 1er mars.', 'Chaque résultat sert à la ligne suivante.'], ['Additionne les entrées, puis les sorties.', 'Tu dois retrouver le dernier stock d’AC1.'], ['Cherche le premier stock inférieur au seuil.', 'Manque = seuil − stock du jour.'], ['Commence par répondre : a-t-on manqué de stock ?', 'Propose une action pour la prochaine fois.']],
      [['Fiche de stock', 'Stock d’avant + entrée − sortie.'], ['Contrôle', 'Deux calculs différents doivent donner le même stock final.'], ['Seuil d’alerte', 'En dessous, il faut réagir.']]],
    'CEL-LOG-75': [[10, 12, 10, 13, 5], null, [['Expéditeur', 'Celui qui remet la marchandise.'], ['Destinataire', 'Celui qui la reçoit.'], ['Lettre de voiture', 'Elle suit la marchandise et prouve le transport.']]],
    'CEL-LOG-76': [[12, 8, 12, 13, 5], [['Cherche la ville de la palette dans DR2.', 'La tournée est la lettre au début de la ligne.'], ['Compte les lettres trouvées en AC1.', 'Le total doit faire huit palettes.'], ['Qui est livré en dernier dans la tournée A ?', 'Relis la dernière phrase de DR3.'], ['Explique avec des mots simples.', 'Suis l’ordre du matin : arrivée, tri, chargement.']],
      [['Cross-docking', 'La marchandise repart sans être stockée.'], ['Tri', 'La destination donne la tournée et le quai.'], ['Chargement', 'Dernier livré, premier chargé.']]],
    'CEL-LOG-77': [[8, 15, 10, 12, 5], null, [['Taux', 'Résultats conformes ÷ total × 100.'], ['Objectif', 'Un taux se lit toujours face à un objectif.'], ['Action', 'Elle vise la cause principale.']]],
    'CEL-LOG-78': [[10, 12, 10, 13, 5], null, [['Retour', 'On identifie, on contrôle, on décide, on enregistre.'], ['Remise en stock', 'Seulement si l’article est comme neuf.'], ['Traçabilité', 'Chaque décision est notée.']]],
    'CEL-LOG-80': [[13, 13, 7, 12, 5], [['Longueur d’une rangée ÷ longueur d’un module.', 'Emplacements = palettes par niveau × niveaux.'], ['Surface des racks : longueur × profondeur × nombre de rangées.', 'Taux = racks ÷ zone × 100.'], ['Compare 450 au total d’AC1.', 'Places libres = capacité − palettes attendues.'], ['Réponds d’abord oui ou non.', 'Ajoute la capacité et les places libres.']],
      [['Emplacement', 'Une place pour une palette.'], ['Capacité', 'Modules × palettes par niveau × niveaux.'], ['Occupation au sol', 'Surface des racks ÷ surface de la zone.']]],
    'CEL-LOG-81': [[8, 14, 12, 11, 5], null, [['Durée', 'Distance ÷ vitesse.'], ['Pause', 'Elle s’ajoute au temps de trajet.'], ['Heure décimale', '0,5 h = 30 minutes.']]],
    'CEL-LOG-82': [[12, 12, 10, 11, 5], null, [['Engin', 'Il dépend de la charge, de la hauteur et du lieu.'], ['Conducteur', 'Il lui faut une autorisation valable.'], ['Doute', 'On ne monte pas : on demande.']]],
    'CEL-LOG-83': [[13, 5, 12, 11, 4], [['Repère l’unité de chaque tarif : kilo ou kilomètre.', 'Pour B, ajoute la part fixe.'], ['Compare les trois résultats.', 'Ici, ne regarde pas encore le délai.'], ['Écarte d’abord l’offre qui arrive trop tard.', 'TTC = HT × 1,2.'], ['Explique pourquoi une offre moins chère peut être écartée.', 'Termine par ton choix et son prix.']],
      [['Tarif', 'Il peut avoir une part fixe et une part variable.'], ['Délai', 'On compare seulement les offres qui le respectent.'], ['TTC', 'Prix HT + TVA.']]],
    'CEL-LOG-84': [[15, 10, 6, 14, 5], [['Additionne les sorties ligne après ligne.', 'Divise chaque cumul par le total.'], ['Compare le pourcentage cumulé aux limites de DR2.', 'Part des références = nombre en A ÷ 8 × 100.'], ['Quel produit demande le plus de déplacements ?', 'Relis la dernière règle de DR2.'], ['Cite les deux pourcentages de la classe A.', 'Relie le classement à la distance parcourue.']],
      [['Pourcentage cumulé', 'Il additionne les lignes déjà lues.'], ['Classe A', 'Peu de références, beaucoup de sorties.'], ['Rangement', 'Plus ça sort, plus c’est près.']]],
    'CEL-LOG-85': [[10, 10, 14, 11, 5], [['80 cm = 0,80 m.', 'Multiplie les trois dimensions.'], ['Volume × 250.', 'Garde le plus grand des deux poids.'], ['Le moteur doit entrer dans les trois dimensions du carton.', 'Refais le poids taxable avec le nouveau carton.'], ['Dis ce que le transporteur facture vraiment.', 'Donne l’économie en euros.']],
      [['Poids volumétrique', 'La place prise, traduite en kilos.'], ['Poids taxable', 'Le plus grand des deux poids.'], ['Emballage', 'Le plus petit carton qui protège.']]],
    'CEL-LOG-86': [[10, 14, 10, 11, 5], null, [['Parcours', 'On suit le plan, pas l’ordre du bon.'], ['Distance', 'Le retour au quai compte.'], ['Implantation', 'Rapprocher ce qui sort souvent fait gagner du temps.']]],
    'CEL-LOG-87': [[10, 13, 10, 12, 5], null, [['Point de commande', 'Consommation pendant le délai + sécurité.'], ['Délai', 'Temps entre la commande et la livraison.'], ['Rupture', 'Le stock arrive à zéro avant la livraison.']]]
  };

  /* Modules d'entraînement. contexte : @ = nom de l'entreprise */
  const F = (role, contexte, objectif, codes, duree, niveau, preuve, criteres, pieges, reprise) => ({ role, contexte, objectif, codes, duree, niveau, preuve, criteres, pieges, reprise });
  const C = (role, contexte, objectif, competence, niveau, preuve, criteres, pieges, reprise) => ({ ...F(role, contexte, objectif, [competence], 60, niveau, preuve, criteres, pieges, reprise), entreprise: 'Réseau de bus (fictif)' });
  const MODULES = {
    'reception': F('agent de réception', 'Un camion vient d’arriver chez @. Le conducteur attend ta signature.', 'Contrôler la livraison et écrire des réserves utiles.', ['C1.4.1', 'C1.4.2'], 25, 2, 'Contrôle des palettes et réserves', ['Chaque palette est comparée au bon de livraison', 'Les réserves décrivent le manque ou le dommage'], ['Signer avant d’avoir compté.', 'Écrire « sous réserve de déballage ».'], 'situations'),
    'adressage': F('agent de stock', 'Chez @, un nouveau cariste cherche ses palettes. Il a besoin d’adresses justes.', 'Lire et trouver une adresse de stockage.', ['C1.5.1'], 15, 1, 'Adresses trouvées', ['L’allée, la travée et le niveau sont dans le bon ordre'], ['Inverser travée et niveau.', 'Compter le sol comme niveau 1.'], 'inventaire'),
    'inventaire': F('agent d’inventaire', 'Le stock informatique de @ ne correspond plus aux étagères.', 'Compter, calculer les écarts et chercher leur cause.', ['C1.6.2'], 20, 2, 'Tableau des écarts', ['Les quantités comptées sont justes', 'Chaque écart garde son signe', 'La cause proposée est logique'], ['Regarder le stock informatique avant de compter.', 'Oublier le signe de l’écart.'], 'stocks'),
    'gestion-stocks': F('gestionnaire de stock', 'Chez @, une référence risque de manquer la semaine prochaine.', 'Tenir une fiche de stock et savoir quand commander.', ['C1.6.1', 'C3.2.2'], 25, 2, 'Fiche de stock, stock d’alerte et ordre de sortie', ['Le stock est juste après chaque mouvement', 'Le stock d’alerte tient compte du délai', 'Le lot qui expire en premier sort en premier'], ['Ajouter une sortie au lieu de la retirer.', 'Confondre date d’arrivée et date limite.'], 'inventaire'),
    'picking': F('préparateur ou préparatrice de commandes', 'Une commande urgente tombe chez @. Le départ est proche.', 'Prélever tous les articles avec le trajet le plus court.', ['C2.2.1'], 15, 1, 'Parcours de prélèvement', ['Tous les articles sont prélevés', 'Le trajet évite les allers-retours'], ['Suivre l’ordre du bon sans regarder le plan.', 'Oublier le retour au quai.'], 'adressage'),
    'palettisation': F('agent de conditionnement', 'Un client de @ attend des palettes stables et pas trop hautes.', 'Construire un plan de palettisation conforme.', ['C2.2.3'], 20, 2, 'Plan de palettisation', ['Aucun carton ne dépasse', 'La hauteur et la masse sont respectées'], ['Oublier la hauteur de la palette.', 'Vérifier la hauteur sans vérifier la masse.'], 'plaque'),
    'chargement-remorque': F('agent d’expédition', 'Une tournée de @ dessert plusieurs clients avec une seule remorque.', 'Placer les palettes dans l’ordre des livraisons.', ['C2.4.3'], 20, 2, 'Plan de chargement', ['Le dernier client livré est au fond', 'Les masses sont réparties', 'La charge utile est respectée'], ['Mettre le premier client au fond.', 'Concentrer les palettes lourdes d’un seul côté.'], 'palette'),
    'chasse-aux-risques': F('agent référent sécurité', 'Avant l’ouverture, tu fais le tour de sécurité de l’entrepôt de @.', 'Repérer les dangers et proposer une prévention.', ['C1.2.1', 'C1.2.2'], 15, 1, 'Relevé des risques', ['Les 8 dangers sont repérés', 'Chaque mesure répond au bon risque'], ['Cliquer au hasard.', 'Confondre le danger et ses conséquences.'], 'emballage'),
    'plaque-de-charge': F('cariste', 'Chez @, on te demande de monter une palette lourde en hauteur.', 'Décider si la manœuvre est autorisée.', ['C4.1.1'], 15, 2, 'Décisions justifiées', ['La masse, la hauteur et le centre de gravité sont lus', 'La décision respecte la plaque'], ['Regarder seulement la masse.', 'Oublier que la capacité baisse avec la hauteur.'], 'palette'),
    'emballage-etiquetage': F('agent de conditionnement', '@ expédie des produits fragiles et des produits dangereux.', 'Choisir l’emballage et lire les étiquettes.', ['C2.2.3', 'C1.2.3'], 20, 1, 'Choix d’emballage et lecture d’étiquette', ['L’emballage protège le produit', 'Chaque pictogramme est compris'], ['Choisir l’emballage le plus solide sans regarder le produit.', 'Confondre pictogramme de danger et de manutention.'], 'reception'),
    'plan-tournees': F('agent d’exploitation transport', 'Les camions de @ partent livrer plusieurs clients dans la journée.', 'Construire une tournée courte et réalisable.', ['C2.4.1', 'C2.4.2'], 30, 3, 'Tournée justifiée', ['Tous les clients sont livrés dans leur créneau', 'La pause est placée à temps', 'Le choix est expliqué'], ['Chercher le plus court sans regarder les créneaux.', 'Oublier la pause.'], 'conduite'),
    'temps-de-conduite': F('agent d’exploitation transport', 'Tu contrôles la semaine d’un conducteur qui travaille pour @.', 'Repérer les infractions aux temps de conduite et de repos.', ['C2.4.2'], 20, 3, 'Analyse de la semaine', ['Chaque durée est comparée à la bonne limite'], ['Compter l’attente comme une pause.', 'Regarder un jour sans regarder la semaine.'], 'tournees'),
    'cout-de-revient': F('assistant ou assistante transport', 'Un client demande un prix à @. Il faut d’abord savoir ce que la tournée coûte.', 'Calculer un coût de revient et un prix de vente.', ['C2.6.1'], 30, 3, 'Calcul du coût et prix proposé', ['Les coûts au km, à l’heure et au jour sont séparés', 'La marge s’ajoute au coût'], ['Mélanger kilomètres et heures.', 'Oublier les frais fixes.'], 'tournees'),
    'mode-de-transport': F('assistant ou assistante transport', 'Des clients de @ envoient des marchandises très différentes.', 'Choisir le mode de transport adapté.', ['C2.6.1'], 20, 2, 'Choix justifiés', ['Le mode répond au critère principal de l’envoi'], ['Choisir toujours le plus rapide.', 'Oublier la quantité à transporter.'], 'cout'),
    'lettre-de-voiture': F('assistant ou assistante transport', '@ expédie un lot à l’étranger. Le conducteur attend son document.', 'Remplir une lettre de voiture internationale.', ['C2.4.4', 'C2.6.2'], 25, 2, 'Lettre de voiture CMR complétée', ['Chaque information est dans la bonne case', 'Les quantités sont celles de l’ordre de transport'], ['Confondre expéditeur et transporteur.', 'Confondre adresse du client et lieu de livraison.'], 'incoterms'),
    'incoterms': F('assistant ou assistante import-export', '@ prépare une vente à l’étranger. Il faut savoir qui paie quoi.', 'Dire qui paie, qui assure et où passe le risque.', ['C2.6.2'], 25, 3, 'Tableau des Incoterms', ['Le transport, l’assurance, le risque et la douane sont attribués'], ['Croire que celui qui paie porte toujours le risque.', 'Confondre CIF et FOB.'], 'cmr'),
    'indicateurs': F('assistant ou assistante logistique', 'Le responsable de @ veut comprendre la semaine en quelques chiffres.', 'Calculer des indicateurs et proposer une action.', ['C3.3.1', 'C3.3.2'], 25, 3, 'Tableau d’indicateurs et action', ['Les taux sont justes', 'Chaque résultat est comparé à l’objectif', 'L’action répond au problème'], ['Diviser dans le mauvais sens.', 'Proposer une action sans lien avec le chiffre.'], 'stocks'),
    'quiz-revision': F('nouvel équipier ou nouvelle équipière', 'Avant de prendre ton poste chez @, tu vérifies ce que tu sais.', 'Réviser tous les thèmes.', ['Toutes les compétences'], 10, 1, 'Score du quiz', ['Les erreurs sont relues et comprises'], ['Répondre trop vite : le temps ne compte pas dans la note.'], 'situations'),
    'epreuves': F('candidat ou candidate au bac pro Métiers de la logistique', 'Tu t’entraînes sur des dossiers fictifs de @, avec le temps de l’épreuve.', 'Se préparer aux épreuves E21, E22 et E32.', ['Bloc 2', 'Bloc 3', 'Conduite en sécurité'], 100, 3, 'Compte rendu, copie ou QCM', ['Le temps est respecté', 'Les calculs sont justes', 'Chaque décision est expliquée'], ['Commencer sans lire tous les documents.', 'Oublier de garder du temps pour relire.'], 'situations'),
    /* CAP R : réseau de bus fictif, ces modules ne se jouent ni à Noroît ni au Château d'Épluches */
    'ligne-95': C('conducteur ou conductrice de bus', 'Tu prends ton service sur la ligne 95. Douze arrêts, douze voyageurs.', 'Accueillir chaque voyageur, en sécurité et à l’heure.', 'Prendre en charge le client', 2, 'Fiche réflexe et note', ['Les voyageurs sont accueillis avec respect', 'La sécurité passe avant l’heure', 'Le bus reste à l’heure quand c’est possible'], ['Rattraper le retard en prenant un risque.', 'Répondre sans avoir écouté.'], 'mots'),
    'bons-mots': C('conducteur ou conductrice de bus', 'Des voyageurs te parlent toute la journée. Certains ne parlent pas français.', 'Choisir des mots polis et clairs.', 'Communiquer', 1, 'Trois phrases à réutiliser', ['Les phrases sont polies', 'La reformulation propose une aide', 'Le regard et la posture montrent que tu écoutes'], ['Dire « calmez-vous ».', 'Dire « je ne sais pas » sans chercher de réponse.'], 'roles'),
    'info-voyageurs': C('conducteur ou conductrice de bus', 'Des voyageurs demandent un horaire ou une correspondance. Une perturbation arrive.', 'Lire une fiche horaire et annoncer une perturbation.', 'Traiter l’information liée au service', 2, 'Réponses et annonces', ['L’horaire lu est le bon', 'L’annonce dit quoi, où et combien de temps', 'L’annonce propose une solution'], ['Lire la mauvaise colonne de la fiche horaire.', 'Oublier la solution dans l’annonce.'], 'ligne95'),
    'client-mecontent': C('conducteur ou conductrice de bus', 'Un voyageur est en colère. Une réclamation écrite attend aussi une réponse.', 'Calmer un voyageur et répondre à une réclamation.', 'Suivre et fidéliser le client', 3, 'Échange réussi et réponse écrite', ['Tu écoutes avant de répondre', 'Tu reformules le problème', 'Tu promets seulement ce qui est possible'], ['Se justifier tout de suite.', 'Promettre un remboursement.'], 'mots'),
    'jeux-de-role': C('conducteur, voyageur ou observateur, chacun son tour', 'Par trois, vous rejouez des situations vécues dans un bus.', 'Réagir à l’oral devant un voyageur.', 'Accueillir et gérer une situation', 2, 'Grille remplie par l’observateur', ['La règle est rappelée avec calme', 'Une solution est proposée', 'L’observateur donne un conseil utile'], ['Jouer sans lire la situation.', 'Juger la personne au lieu du geste.'], 'reclam')
  };

  const JUSTE = 'Le travail demandé est juste';
  const minus = s => String(s || '').trim().toLowerCase();
  const texteDe = m => JSON.stringify([m.intro, m.documents, m.steps, m.summary, m.title]);
  const regleDe = m => { const t = (m.documents || []).map(d => d.text || '').join(' ').match(/Calcule « ([^»]+?) »/); return t ? t[1].trim() : ''; };
  /* Un dossier qui nomme une entreprise garde la sienne. Les autres se jouent dans l'une ou l'autre. */
  const auChoix = m => /^CEL-LOG-/.test(m.id || '') && m.id !== 'CEL-LOG-01' && !/Épluches|Noroît/.test(texteDe(m));

  function completer(m) {
    const vide = x => !Array.isArray(x) || !x.length;
    if (!m?.bank) return m;
    const r = { ...m, consolidation: m.consolidation || [], reflection: m.reflection || [], rubric: m.rubric || [] };
    if (vide(m.rubric)) r.rubric = (m.objectives || []).map(o => [o, 'Aucun résultat exploitable', 'Une partie du travail est juste', JUSTE, 'Le travail est juste et la méthode est expliquée']);
    const c = COMPLEMENTS[m.id]; if (!c) return r;
    const [minutes, indices, retenir, precisions = {}] = c;
    if ((m.steps || []).length === 4 && !/\d+ min ·/.test(JSON.stringify(m.intro || []))) r.intro = [...(m.intro || []), { text: minutes.map((n, i) => `${n} min · ${i < 4 ? 'AC' + (i + 1) : 'bilan'}.`).join(' ') }];
    if (vide(m.hints) && indices) r.hints = indices.map((L, i) => ['AC' + (i + 1), ...L]);
    if (vide(m.consolidation)) r.consolidation = retenir;
    r.steps = (m.steps || []).map((s, i) => precisions[i] ? { ...s, brief: [s.brief, precisions[i]].filter(Boolean).join(' ') } : s);
    return r;
  }

  function niveauDe(m) {
    if (m.career?.tier) return Math.min(3, m.career.tier);
    if (!(m.levels || []).some(l => /seconde|2n?de/i.test(l))) return 3;
    return (m.duration || 0) > 60 || m.levels.length > 1 ? 2 : 1;
  }
  function fiche(brut) {
    const m = completer(brut), service = minus(m.service), regle = regleDe(m), propre = PROPRES[m.id], qs = (m.steps || []).flatMap(s => s.questions || []);
    const points = qs.reduce((s, q) => s + (Number(q.points) || 0), 0), objectifs = m.objectives || (m.steps || []).map(s => s.title);
    const reprise = propre?.[1] || REPRISE[service];
    return { id: m.id, titre: m.title, contexte: m.summary || '', entreprise: auChoix(m) ? null : SITES.chateau, role: ROLES[service] || 'agent logistique', objectif: m.skill || objectifs[0] || '', objectifs,
      consignes: (m.steps || []).filter(s => s.brief || (s.questions || []).length).length, documents: (m.documents || []).map(d => d.title || 'Document'), etapes: (m.steps || []).map(s => s.title),
      codes: (m.competences || []).map(c => typeof c === 'string' ? c : c?.ref || c?.code || '').filter(Boolean), criteres: (m.rubric || []).length ? m.rubric.map(l => [l[0], l[3]]) : objectifs.map(o => [o, '']),
      bareme: points ? points + ' points répartis sur les questions' : (m.rubric || []).length ? 'Grille en 4 niveaux. Repère proposé : ' + m.rubric.length + ' objectifs de même poids' : '', pieges: propre?.[0] || REGLES[regle] || [],
      preuve: m.production || (qs.some(q => q.type === 'long' || q.type === 'text') ? 'Réponses et écrit professionnel' : 'Réponses enregistrées'), reprise: lien(reprise), duree: m.duration, niveau: NIVEAUX[niveauDe(m)] };
  }

  const el = (n, t, c) => { const e = document.createElement(n); if (t != null) e.textContent = t; if (c) e.className = c; return e; };
  function style() {
    if (document.getElementById('gatl-scenario-style')) return;
    const s = el('style'); s.id = 'gatl-scenario-style';
    s.textContent = `.scn{margin:12px 0;padding:12px 16px;border:1px solid #c9d6e4;border-left:6px solid #14324f;border-radius:12px;background:#fff;color:#14263c;font-size:1rem;line-height:1.5;text-align:left}
      .scn[data-site=noroit]{border-left-color:#0b7285}.scn h2{margin:0 0 6px;font-size:1.15rem;color:#14324f}.scn p{margin:4px 0;color:#14263c}.scn ul{margin:4px 0 6px;padding-left:22px}.scn .scnInfos{display:flex;flex-wrap:wrap;gap:4px 18px;margin:6px 0}
      .scn details{margin:6px 0 0;border:0;padding:0;background:none}.scn summary{cursor:pointer;font-weight:700;min-height:32px;padding:4px 0;color:#14324f}.scn select{display:inline-block;width:auto;font:inherit;min-height:40px;padding:4px 8px;margin-left:6px;border:1px solid #7a8da1;border-radius:8px;background:#fff;color:#14263c;max-width:100%}
      .scn button{font:inherit;font-weight:700;min-height:42px;padding:6px 14px;margin:8px 0 0;border:1px solid #14324f;border-radius:9px;background:#14324f;color:#fff;cursor:pointer}.scn .scnLigne{display:none;align-items:center;gap:6px 14px}.scn .scnLigne p{flex:1 1 320px;margin:0}.scn .scnLigne button{margin:0;background:#fff;color:#14324f}
      @media screen{.scn.scnReplie>*{display:none}.scn.scnReplie{padding:7px 14px}.scn.scnReplie>.scnLigne{display:flex;flex-wrap:wrap}}@media print{.scn .scnLigne,.scn .scnLu{display:none}}.scn a{color:#0b4f8a;font-weight:700}@media print{.scn select,.scn .scnEcran{display:none}.scn{break-inside:avoid}}`;
    document.head.append(s);
  }
  const liste = L => { const u = el('ul'); L.forEach(x => u.append(el('li', x))); return u; };
  const gras = (nom, v) => { const p = el('p'); p.append(el('strong', nom + ' : '), document.createTextNode(v)); return p; };
  const replie = (titre, ...n) => { const d = el('details', null, 'scnEcran'); d.append(el('summary', titre), ...n); return d; };

  /* d : { entreprise fixe ou null, contexte(site), role, objectif, preuve, codes, criteres[], pieges[], reprise, duree, niveau, auChangement } */
  function carte(d) {
    style();
    const c = el('section', null, 'scn'), entete = el('p'), contexte = el('p'), nom = el('span'); c.setAttribute('aria-label', 'Ta mission');
    const peindre = () => { const s = d.entreprise ? 'chateau' : site(); c.dataset.site = s; nom.textContent = d.entreprise || SITES[s]; contexte.textContent = d.contexte ? d.contexte(SITES[s]) : ''; contexte.hidden = !contexte.textContent; };
    entete.append(el('strong', 'Entreprise : '), nom);
    if (!d.entreprise) {
      const l = el('label', null, 'scnEcran'), choix = el('select'); l.append(' · Changer', choix);
      for (const [k, t] of Object.entries(SITES)) choix.append(new Option(t, k)); choix.value = site(); choix.setAttribute('aria-label', 'Entreprise de la mission');
      choix.addEventListener('change', () => { changerSite(choix.value); peindre(); d.auChangement?.(choix.value); }); entete.append(l);
    }
    const infos = el('div', null, 'scnInfos'); if (d.niveau) infos.append(gras('Niveau', d.niveau)); if (d.duree) infos.append(gras('Durée', 'environ ' + d.duree + ' min')); if (d.codes?.length) infos.append(gras('Compétences', d.codes.join(' · ')));
    c.append(el('h2', 'Ta mission'), entete, contexte, gras('Ton rôle', d.role)); if (d.objectif) c.append(gras('Ton objectif', d.objectif)); if (d.preuve) c.append(gras('Ce que tu produis', d.preuve)); c.append(infos);
    if (d.criteres?.length) c.append(replie('Pour réussir', liste(d.criteres)));
    if (d.pieges?.length) c.append(replie('Pièges fréquents', liste(d.pieges)));
    if (d.reprise) { const a = el('a', d.reprise.titre); a.href = d.reprise.url; a.target = '_blank'; a.rel = 'noopener'; const p = el('p', 'Entraîne-toi avec : '); p.append(a); c.append(replie('Pour reprendre si c’est difficile', p)); }
    // Après la première lecture, la carte se réduit à une ligne : rôle et objectif. « Relire » la rouvre. L'impression la montre en entier.
    const cleLue = () => 'gatl-mission-lue:' + (d.id || cle) + ':' + site(), lue = () => { try { return !!localStorage.getItem(cleLue()); } catch { return false; } }, noter = () => { try { localStorage.setItem(cleLue(), '1'); } catch {} };
    const compris = el('button', 'J’ai compris, je commence', 'scnLu'), relire = el('button', 'Relire ma mission'), ligne = el('div', null, 'scnLigne'), resume = el('p'); compris.type = relire.type = 'button';
    const plier = o => { c.classList.toggle('scnReplie', o); relire.setAttribute('aria-expanded', String(!o)); };
    resume.append(el('strong', 'Ta mission : '), document.createTextNode(d.role.charAt(0).toUpperCase() + d.role.slice(1) + (d.objectif ? '. ' + d.objectif : ''))); ligne.append(resume, relire); c.prepend(ligne); c.append(compris);
    compris.onclick = () => { noter(); plier(true); relire.focus({ preventScroll: true }); }; relire.onclick = () => { plier(false); compris.focus({ preventScroll: true }); };
    document.addEventListener('input', e => { if (!c.contains(e.target)) noter(); }, { once: true, capture: true });   // déjà commencé : la carte sera réduite à la prochaine ouverture
    plier(lue()); peindre(); return c;
  }
  function carteMission(m, auChangement) {
    const f = fiche(m);
    return carte({ ...f, contexte: null, auChangement, criteres: f.criteres.map(([o, n]) => n && n !== JUSTE ? `${o} : ${n.charAt(0).toLowerCase() + n.slice(1)}` : o) });
  }
  /* Nom affiché dans le bandeau d'une mission */
  const nomPour = m => m && auChoix(m) ? SITES[site()] : SITES.chateau;

  /* Module d'entraînement : la carte se place sous l'en-tête. */
  cle = location.pathname.split('/').pop().replace(/\.html$/, '');
  const module = MODULES[cle], NOMMENT = ['reception', 'lettre-de-voiture', 'plan-tournees'];
  if (module && /\/modules-(entrepot|capr)\//.test(location.pathname)) {
    const poser = () => { const h = document.querySelector('main > header, header'); if (!h || document.querySelector('.scn')) return;
      let touche = false; document.addEventListener('input', e => { if (!e.target.closest('.scn')) touche = true; }, true);
      const suite = el('p', null, 'scnEcran'); suite.setAttribute('role', 'status');
      const changer = () => {                                          // les énoncés qui nomment l'entreprise sont reconstruits, sauf si l'élève a commencé
        if (!NOMMENT.includes(cle)) return;
        if (!touche) { const u = new URL(location.href); u.searchParams.delete('site'); history.replaceState(null, '', u); location.reload(); return; }
        suite.textContent = 'Tes réponses sont gardées. Les documents prendront le nouveau nom à la prochaine ouverture.';
      };
      h.after(carte({ ...module, entreprise: module.entreprise || null, contexte: s => module.contexte.replace('@', s), niveau: NIVEAUX[module.niveau], reprise: lien(module.reprise), auChangement: changer }), suite); };
    document.readyState === 'loading' ? addEventListener('DOMContentLoaded', poser) : poser();
  }
  return { SITES, MODULES, lien, titreModule: id => Object.values(M).find(x => x[0] === id)?.[1] || id, site, nom: () => SITES[site()], nomPour, completer, fiche, carteMission };
})();
