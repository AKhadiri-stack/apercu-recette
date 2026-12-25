'use strict';
/* Entraînements au format E21 (pratique en équipe, 10 + 60 + 30 min) et E22 (écrit de 3 h, dossiers indépendants).
   Sujets fictifs rédigés pour GATL, calculés pour chaque entreprise. Ce ne sont pas des sujets officiels.
   q.t : choix | nombre | multi | texte (jamais noté par la machine, attendu = éléments pour le professeur). */
window.GATL_EPREUVES = site => {
  const N = site === 'noroit', e = N ? 'Noroît' : 'Château d’Épluches Log', v = (n, c) => N ? n : c, f = x => String(Math.round(x * 100) / 100).replace('.', ',');
  const heure = t => `${Math.floor(t / 60)} h ${String(t % 60).padStart(2, '0')}`;

  /* ---------- E21 ---------- */
  const art = v(['Pneu 205/55', 'Batterie 12 V', 'Huile 5 L'], ['Pâtes 500 g', 'Sauce tomate', 'Jus 1 L']);
  const cl = v(['Garage du Port', 'Auto Service Est', 'Centre Pneus'], ['Épicerie du Parc', 'Superette Mozart', 'Cantine du Lac']);
  const cmd = v([[40, 12, 24], [60, 0, 36], [20, 24, 0]], [[48, 36, 24], [96, 0, 48], [0, 60, 36]]), stock = v([110, 40, 72], [150, 90, 120]);
  const tot = [0, 1, 2].map(i => cmd.reduce((s, c) => s + c[i], 0)), k = tot.findIndex((x, i) => x > stock[i]), manque = tot[k] - stock[k];
  const pal = v([5, 6, 4], [4, 6, 3]), palettes = pal.reduce((a, b) => a + b), depart = v(630, 615), route = v(35, 25), decharge = v(20, 15), route2 = v(25, 30), arrivee2 = depart + route + decharge + route2;
  const rendues = v([18, 4, 3], [22, 5, 2]), aRendre = rendues[0] - rendues[1], tarif = v([19, 12], [16, 9]), forfait = v(290, 195), coutA = tarif[0] * palettes, coutB = forfait;
  const E21 = {
    id: 'e21', titre: 'E21 · Activités logistiques coordonnées', codes: ['C2.1', 'C2.2', 'C2.4', 'C2.5', 'C2.6'],
    contexte: `Il est ${v('8 h 30', '8 h 15')} chez ${e}. Trois clients attendent leur commande aujourd’hui. Un seul camion part à ${heure(depart)}. Ton équipe prépare, contrôle, charge et transmet les documents.`,
    roles: [
      ['Coordination', 'Tu répartis le travail, tu surveilles l’heure et tu décides avec l’équipe.', ['Noter qui fait quoi', 'Faire un point toutes les 15 minutes', 'Prévenir le client en cas de changement']],
      ['Préparation', 'Tu prélèves les articles des trois commandes.', ['Vérifier le stock avant de prélever', 'Prélever dans un ordre logique', 'Signaler tout manque']],
      ['Contrôle et emballage', 'Tu contrôles les quantités et tu construis des palettes stables.', ['Comparer au bon de commande', 'Filmer et étiqueter', 'Écarter un produit abîmé']],
      ['Expédition', 'Tu prépares le plan de chargement et les documents.', ['Charger le dernier client livré au fond', 'Vérifier les documents', 'Calculer l’heure d’arrivée']],
      ['Transport', 'Tu compares les offres et tu échanges avec le transporteur.', ['Comparer prix et délai', 'Confirmer par écrit', 'Transmettre les consignes']],
      ['Retours', 'Tu traites les palettes et contenants rendus.', ['Compter et trier', 'Écarter les supports abîmés', 'Mettre à jour le suivi']]],
    docs: [
      { titre: 'Commandes du jour', cols: ['Client', ...art, 'Palettes'], rows: cl.map((c, i) => [c, ...cmd[i], pal[i]]) },
      { titre: 'Stock disponible', cols: ['Article', 'Quantité'], rows: art.map((a, i) => [a, stock[i]]) },
      { titre: 'Tournée', texte: `Départ : ${heure(depart)}\nRoute jusqu’à ${cl[0]} : ${route} min\nDéchargement : ${decharge} min\nRoute jusqu’à ${cl[1]} : ${route2} min\nOrdre de livraison : ${cl.join(', puis ')}` },
      { titre: 'Offres de transport de secours', cols: ['Transporteur', 'Prix', 'Livraison'], rows: [['Trans-Aube', `${tarif[0]} € par palette`, 'Aujourd’hui'], ['Rapid’Ouest', `Forfait ${forfait} €`, 'Aujourd’hui'], ['Eco-Lent', `${tarif[1]} € par palette`, 'Dans 3 jours']] },
      { titre: 'Palettes rendues', texte: `Palettes rendues ce matin : ${rendues[0]}\nPalettes cassées : ${rendues[1]}\nPalettes sales à nettoyer : ${rendues[2]} (réutilisables après nettoyage)` }],
    q: [
      { t: 'choix', l: 'Quel article ne couvre pas les trois commandes ?', o: art, b: k, pourquoi: `Besoin : ${tot[k]}. Stock : ${stock[k]}. Il manque ${manque}.` },
      { t: 'nombre', l: 'Combien d’unités manque-t-il pour cet article ?', b: manque, u: 'unités', pourquoi: `${tot[k]} − ${stock[k]} = ${manque}.` },
      { t: 'choix', l: 'Quel client charges-tu en premier, au fond du camion ?', o: cl, b: 2, pourquoi: `${cl[2]} est livré en dernier : ses palettes entrent en premier.` },
      { t: 'choix', l: `À quelle heure arrives-tu chez ${cl[1]} ?`, o: [heure(arrivee2 - decharge), heure(arrivee2), heure(arrivee2 + decharge)], b: 1, pourquoi: `${heure(depart)} + ${route} + ${decharge} + ${route2} min = ${heure(arrivee2)}.` },
      { t: 'choix', l: `Le camion tombe en panne. Quelle offre livre les ${palettes} palettes aujourd’hui au meilleur prix ?`, o: ['Trans-Aube', 'Rapid’Ouest', 'Eco-Lent'], b: coutA < coutB ? 0 : 1, pourquoi: `Trans-Aube : ${palettes} × ${tarif[0]} = ${coutA} €. Rapid’Ouest : ${coutB} €. Eco-Lent livre trop tard.` },
      { t: 'nombre', l: 'Combien de palettes rendues sont réutilisables, après nettoyage si besoin ?', b: aRendre, u: 'palettes', pourquoi: `${rendues[0]} − ${rendues[1]} cassées = ${aRendre}.` }],
    aleas: [
      { min: 15, titre: 'Client', texte: `${cl[1]} appelle : la livraison doit arriver 30 minutes plus tôt.`, attendu: ['Vérifier la faisabilité avec la tournée avant de répondre', 'Proposer un nouvel ordre ou un horaire réaliste', 'Prévenir les autres clients si l’ordre change'] },
      { min: 30, titre: 'Matériel', texte: `Une palette préparée pour ${cl[0]} penche et deux cartons sont écrasés.`, attendu: ['Arrêter la manutention et sécuriser la zone', 'Écarter et enregistrer les cartons abîmés', 'Reconstituer, filmer, contrôler de nouveau'] },
      { min: 45, titre: 'Équipe', texte: 'Le membre de l’équipe chargé de l’expédition doit s’absenter. Sa tâche n’est pas finie.', attendu: ['Faire un point rapide sur ce qui reste', 'Répartir la tâche selon les compétences', 'Vérifier les documents avant le départ'] }],
    compteRendu: [['Ma mission', 'Quel était ton poste ? Qu’est-ce que tu devais produire ?', 3], ['Ce que j’ai fait', 'Raconte les étapes dans l’ordre. Donne des quantités et des heures.', 6], ['Un aléa', 'Qu’est-ce qui s’est passé ? Qu’a décidé l’équipe, et pourquoi ?', 5], ['La sécurité et la qualité', 'Quelle règle as-tu appliquée ?', 3], ['Ce que j’améliorerais', 'Propose une amélioration et explique son effet.', 4]],
    criteres: ['La demande du client est respectée', 'La préparation et le chargement sont justes', 'L’équipe communique et se répartit le travail', 'Les aléas sont traités sans mettre personne en danger', 'Le compte rendu est clair, avec des faits et des chiffres']
  };

  /* ---------- E22 ---------- */
  const lots = v([['N-101', 240, '12/03', 160], ['N-102', 300, '19/03', 180]], [['C-201', 360, '30/04', 210], ['C-202', 240, '18/06', 40]]), L1 = lots[0], bloque = L1[1] - L1[3];
  const venteLot = v([[cl[0], 90], [cl[2], 70]], [[cl[0], 120], [cl[1], 90]]), rappele = v(48, 75), taux = rappele / L1[3] * 100;
  const km = v(420, 260), vide = v(147, 104), partVide = vide / km * 100, conso = v(30, 25), litres = v(84, 52), litresGagnes = litres * conso / 100;
  const film = v(18, 12), filmBas = v(15, 9), sem = 46, gainFilm = (film - filmBas) * sem, dem = v(270, 208), cadence = v(18, 16), h = 5, prep = Math.ceil(dem / (cadence * h)), dispo = prep - 1, fait = dispo * cadence * h, resteL = dem - fait;
  const temp = v(['Batteries au lithium', 'Pneus', 'Bidons d’huile'], ['Yaourts', 'Pâtes', 'Glaces']);
  const zone = v(['Zone ventilée, à l’écart, avec suivi des chocs', 'Zone standard, pile stable, à l’abri du soleil', 'Bac de rétention'], ['Chambre froide positive', 'Zone sèche', 'Chambre froide négative']);
  const E22 = {
    id: 'e22', titre: 'E22 · Efficacité responsable des activités', codes: ['C3.1', 'C3.2', 'C3.3', 'C3.4'],
    contexte: `Tu es assistant ou assistante logistique chez ${e}. Quatre dossiers t’attendent. Ils sont indépendants : tu peux commencer par celui que tu veux.`,
    base: [
      { titre: 'B1 · Zones de stockage', cols: ['Produit', 'Zone prévue'], rows: temp.map((t, i) => [t, zone[i]]) },
      { titre: 'B2 · Suivi des lots', cols: ['Lot', 'Reçu', v('Date de réception', 'Date limite'), 'Expédié'], rows: lots },
      { titre: 'B3 · Expéditions du lot ' + L1[0], cols: ['Client', 'Quantité'], rows: venteLot },
      { titre: 'B4 · Règle de rappel', texte: '1. Bloquer le stock restant du lot.\n2. Prévenir chaque client livré, avec le numéro de lot.\n3. Compter les retours et calculer le taux de rappel.\n4. Garder une trace de chaque action.' },
      { titre: 'B5 · Tournées et film', texte: `Kilomètres par semaine : ${km}, dont ${vide} à vide\nGazole par semaine : ${litres} litres\nPropositions reçues : regrouper les retours (baisse prévue du gazole : ${conso} %) ; régler la filmeuse (${film} kg de film par semaine aujourd’hui, ${filmBas} kg après réglage)\nActivité : ${sem} semaines par an` },
      { titre: 'B6 · Équipe de préparation', texte: `Commandes de demain : ${dem} lignes\nCadence observée : ${cadence} lignes par heure et par personne\nTemps de préparation : ${h} heures\nUn nouvel équipier porte un appareil auditif : il a besoin de voir la personne qui parle.` }],
    dossiers: [
      { titre: 'Adapter le processus au produit', codes: ['C3.1'], min: 40, situation: 'Trois produits arrivent en même temps. Ils ne suivent pas le même chemin.', base: [0, 1], q: [
        { t: 'choix', p: 1, l: `Où ranges-tu : ${temp[0]} ?`, o: zone, b: 0, pourquoi: `Document B1 : ${zone[0]}.` },
        { t: 'choix', p: 1, l: `Où ranges-tu : ${temp[2]} ?`, o: zone, b: 2, pourquoi: `Document B1 : ${zone[2]}.` },
        { t: 'choix', p: 1, l: `Quel lot sort en premier : ${L1[0]} ou ${lots[1][0]} ?`, o: [L1[0] + v(', reçu en premier', ', date limite la plus proche'), lots[1][0] + v(', reçu en dernier', ', date limite la plus lointaine'), 'Peu importe'], b: 0, pourquoi: v('Premier entré, premier sorti (FIFO).', 'Premier périmé, premier sorti (FEFO).') },
        { t: 'texte', p: 2, l: 'Explique au nouvel équipier pourquoi les trois produits ne suivent pas le même chemin.', attendu: ['Un risque ou une contrainte est cité pour au moins deux produits', 'La zone et la règle de sortie sont justifiées'] }] },
      { titre: 'Suivre un lot et organiser un rappel', codes: ['C3.2'], min: 50, situation: `Le fabricant demande le rappel du lot ${L1[0]}.`, base: [1, 2, 3], q: [
        { t: 'nombre', p: 1, l: 'Combien d’unités de ce lot dois-tu bloquer en stock ?', b: bloque, u: 'unités', pourquoi: `${L1[1]} reçues − ${L1[3]} expédiées = ${bloque}.` },
        { t: 'multi', p: 1, l: 'Quels clients dois-tu prévenir ?', o: cl, b: venteLot.map(x => cl.indexOf(x[0])), pourquoi: `Document B3 : ${venteLot.map(x => x[0]).join(' et ')}.` },
        { t: 'nombre', p: 1, l: `${rappele} unités sont revenues. Quel est le taux de rappel ? Arrondis à l’unité.`, b: Math.round(taux), u: '%', pourquoi: `${rappele} ÷ ${L1[3]} × 100 = ${f(taux)} %${Number.isInteger(taux) ? '' : `, soit ${Math.round(taux)} %`}.` },
        { t: 'texte', p: 2, l: 'Écris le message envoyé aux clients.', attendu: ['Le numéro de lot et l’article sont donnés', 'L’action demandée est claire : ne plus vendre, isoler, retourner', 'Un contact ou un délai est indiqué', 'Le ton reste professionnel'] }] },
      { titre: 'Améliorer dans une démarche RSE', codes: ['C3.3'], min: 50, situation: 'La direction veut réduire les kilomètres à vide et le plastique.', base: [4], q: [
        { t: 'nombre', p: 1, l: 'Quelle part des kilomètres est faite à vide ?', b: partVide, u: '%', pourquoi: `${vide} ÷ ${km} × 100 = ${f(partVide)} %.` },
        { t: 'nombre', p: 1, l: 'Combien de litres de gazole le regroupement des retours économise-t-il par semaine ?', b: litresGagnes, u: 'litres', pourquoi: `${litres} × ${conso} ÷ 100 = ${f(litresGagnes)} litres.` },
        { t: 'nombre', p: 1, l: 'Combien de kilos de film économise-t-on par an ?', b: gainFilm, u: 'kg', pourquoi: `(${film} − ${filmBas}) × ${sem} = ${gainFilm} kg.` },
        { t: 'texte', p: 2, l: 'Quelle action proposes-tu de lancer en premier ? Justifie avec un chiffre et un effet sur les salariés.', attendu: ['Un choix clair', 'Un chiffre juste', 'Un effet humain : fatigue, sécurité ou organisation', 'Un moyen de vérifier le résultat'] }] },
      { titre: 'Coordonner une petite équipe', codes: ['C3.4'], min: 40, situation: 'Tu organises la préparation de demain.', base: [5], q: [
        { t: 'nombre', p: 1, l: 'Combien de préparateurs faut-il pour finir à l’heure ?', b: prep, u: 'personnes', pourquoi: `${dem} ÷ (${cadence} × ${h}) = ${f(dem / (cadence * h))}${dem % (cadence * h) ? `, donc ${prep}` : ''}.` },
        { t: 'nombre', p: 1, l: `Une personne est absente : il en reste ${dispo}. Combien de lignes ne seront pas prêtes ?`, b: resteL, u: 'lignes', pourquoi: `${dispo} × ${cadence} × ${h} = ${fait} lignes. ${dem} − ${fait} = ${resteL}.` },
        { t: 'choix', p: 1, l: 'Comment transmets-tu la consigne au nouvel équipier ?', o: ['Face à lui, en parlant normalement, avec la consigne écrite', 'De loin, en criant', 'Je le dis à un collègue qui répétera peut-être'], b: 0, pourquoi: 'Il voit la personne qui parle et garde une trace écrite.' },
        { t: 'texte', p: 2, l: 'Écris la consigne d’équipe pour demain, en tenant compte de l’absence.', attendu: ['Une solution pour les lignes restantes : priorité, renfort ou report annoncé au client', 'Les tâches sont réparties', 'Une règle de sécurité', 'Le nouvel équipier est inclus'] }] }]
  };
  return { entreprise: e, E21, E22 };
};
