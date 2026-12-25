'use strict';
/* Entraînement au QCM de l'épreuve E32 du bac pro Métiers de la logistique (arrêté du 8 janvier 2025) :
   partie 1 = 15 connaissances générales + 25 technologie et stabilité + 10 plaques de charge ; partie 2 = 50 exploitation.
   Questions rédigées pour GATL : ce ne sont pas des sujets officiels.
   Format : [question, bonne réponse, mauvaise, mauvaise, explication]. Les questions de plaque sont calculées plus bas. */
window.GATL_QCM = (() => {
  const GENERAL = [
    ['Qui délivre l’autorisation de conduite ?', 'L’employeur', 'Le fabricant du chariot', 'Le centre de formation', 'L’employeur la délivre après avoir vérifié la santé, les compétences et la connaissance des lieux.'],
    ['Tu changes d’entreprise. Ton ancienne autorisation de conduite est-elle valable ?', 'Non, le nouvel employeur doit en délivrer une', 'Oui, pendant 5 ans', 'Oui, si le chariot est du même modèle', 'L’autorisation est liée à un employeur et à ses lieux de travail.'],
    ['Que prouve un CACES® R489 ?', 'Que les connaissances et le savoir-faire pour conduire en sécurité ont été contrôlés', 'Que l’on peut conduire partout sans autorisation', 'Que le chariot est en bon état', 'Le CACES® ne remplace pas l’autorisation de l’employeur.'],
    ['Combien de temps un CACES® R489 est-il valable ?', '5 ans', '2 ans', '10 ans', 'Il se renouvelle avant la fin des 5 ans.'],
    ['Quelle catégorie R489 correspond au gerbeur à conducteur porté ?', '1B', '3', '5', 'La catégorie 1B lève à plus de 1,20 m avec un conducteur porté.'],
    ['Quelle catégorie R489 correspond au chariot frontal jusqu’à 6 tonnes ?', '3', '1A', '5', 'Le frontal en porte-à-faux jusqu’à 6 tonnes est en catégorie 3.'],
    ['Quelle catégorie R489 correspond au chariot à mât rétractable ?', '5', '2B', '3', 'Le mât rétractable est en catégorie 5.'],
    ['Quel organisme conseille les entreprises sur la prévention et publie la recommandation R489 ?', 'L’Assurance Maladie – Risques professionnels', 'La mairie', 'La douane', 'La recommandation R489 vient de la branche Risques professionnels de l’Assurance Maladie.'],
    ['Que peut faire un salarié face à un danger grave et immédiat ?', 'Alerter et se retirer de la situation', 'Continuer et en parler le lendemain', 'Finir vite son travail', 'C’est le droit de retrait, avec une alerte immédiate.'],
    ['Qui rappelle les règles de circulation d’un site ?', 'Le plan de circulation', 'La facture du chariot', 'Le bon de commande', 'Le plan indique les sens, les vitesses et les passages piétons.'],
    ['Quel document décrit les risques de l’entreprise et les actions de prévention ?', 'Le document unique d’évaluation des risques', 'La lettre de voiture', 'Le carnet d’adresses', 'L’employeur l’établit et le met à jour.'],
    ['Un collègue sans autorisation te demande les clés du chariot. Que fais-tu ?', 'Je refuse et je préviens le responsable', 'Je les prête pour cinq minutes', 'Je les prête s’il reste en zone vide', 'Seule une personne autorisée conduit, même pour un petit déplacement.'],
    ['À quelle fréquence un chariot élévateur passe-t-il sa vérification générale périodique ?', 'Tous les 6 mois', 'Tous les 5 ans', 'Seulement après un accident', 'Ce contrôle s’ajoute à la vérification faite à la prise de poste.'],
    ['Pourquoi ne pas conduire après avoir bu de l’alcool ou consommé un stupéfiant ?', 'Les réflexes et le jugement sont diminués', 'Le chariot consomme davantage', 'C’est seulement interdit la nuit', 'Le conducteur se met en danger et met les autres en danger.'],
    ['Qu’est-ce qu’un presque-accident ?', 'Un événement qui aurait pu blesser quelqu’un', 'Un accident sans témoin', 'Un retard de livraison', 'Le signaler permet d’agir avant le vrai accident.']
  ];
  const TECHNIQUE = [
    ['Quel est le rôle du contrepoids d’un chariot frontal ?', 'Équilibrer la charge portée à l’avant', 'Augmenter la vitesse', 'Protéger la batterie de la pluie', 'Sans contrepoids, le chariot basculerait vers l’avant.'],
    ['Que se passe-t-il quand le centre de gravité de la charge s’éloigne du talon des fourches ?', 'La capacité du chariot diminue', 'La capacité augmente', 'Rien ne change', 'La charge fait davantage levier vers l’avant.'],
    ['Que se passe-t-il quand la charge monte ?', 'Le chariot devient moins stable', 'Le chariot devient plus stable', 'La charge devient plus légère', 'Le centre de gravité de l’ensemble monte aussi.'],
    ['Qu’appelle-t-on le talon des fourches ?', 'La partie verticale contre laquelle la charge s’appuie', 'La pointe des fourches', 'Le dessous du chariot', 'La charge doit être plaquée contre le talon ou le tablier.'],
    ['Quelle position des fourches réduit le risque de chute de la charge ?', 'Écartées de façon égale et le plus largement possible sous la charge', 'Serrées au centre', 'Une fourche plus haute que l’autre', 'Une base large et centrée stabilise la charge.'],
    ['Où est placé le centre de gravité d’une charge carrée et homogène ?', 'Au milieu', 'Sur un coin', 'Toujours en haut', 'Quand le poids est bien réparti, il est au centre.'],
    ['À quoi sert le dosseret d’appui de charge ?', 'À éviter que des colis tombent vers le conducteur', 'À reposer le dos du conducteur', 'À accrocher une remorque', 'Il retient les colis quand le mât est incliné en arrière.'],
    ['À quoi sert le protège-conducteur ?', 'À protéger contre la chute d’objets', 'À protéger de la pluie seulement', 'À augmenter la capacité', 'Il ne protège pas d’une charge trop lourde ou mal posée sur lui.'],
    ['Que mesure l’horamètre ?', 'Le nombre d’heures de fonctionnement', 'La vitesse', 'Le poids de la charge', 'Il sert à prévoir l’entretien.'],
    ['Quel est l’avantage principal d’un mât rétractable ?', 'Travailler en hauteur dans des allées étroites', 'Rouler vite sur la route', 'Porter plus de 10 tonnes', 'Le mât avance pour prendre la charge, puis recule.'],
    ['Qu’est-ce que la levée libre ?', 'La hauteur dont les fourches montent sans que le mât se déploie', 'La levée sans charge', 'La levée faite par un piéton', 'Elle est utile sous un plafond bas ou dans une remorque.'],
    ['Que fait un équipement ajouté sur le tablier, comme une pince ?', 'Il diminue la capacité du chariot', 'Il augmente la capacité', 'Il ne change rien', 'Il ajoute du poids et éloigne la charge : une plaque adaptée est nécessaire.'],
    ['Quand la direction agit-elle sur les roues arrière, que surveilles-tu en tournant ?', 'Le balayage de l’arrière du chariot', 'Seulement la pointe des fourches', 'Le plafond uniquement', 'L’arrière s’écarte vers l’extérieur du virage.'],
    ['Quel pneu convient le mieux à un sol extérieur irrégulier ?', 'Un pneu à air ou souple', 'Un petit bandage dur', 'Une roue de transpalette', 'Il amortit et accroche mieux.'],
    ['Quelle énergie est la plus adaptée à un entrepôt fermé ?', 'L’électricité', 'Le diesel', 'L’essence', 'Un moteur thermique rejette des gaz dangereux dans un lieu fermé.'],
    ['Quel gaz une batterie au plomb peut-elle libérer pendant la charge ?', 'De l’hydrogène', 'De l’azote', 'De l’hélium', 'L’hydrogène est explosif : on aère et on évite toute flamme.'],
    ['Quel équipement portes-tu pour ajouter de l’eau dans une batterie au plomb ?', 'Des lunettes et des gants adaptés', 'Un casque antibruit seulement', 'Aucun équipement', 'L’acide peut brûler la peau et les yeux.'],
    ['Que signale une flaque d’huile sous le mât ?', 'Une fuite possible du circuit hydraulique', 'Une batterie bien chargée', 'Un pneu trop gonflé', 'On arrête le chariot et on signale.'],
    ['À quoi servent les chaînes du mât ?', 'À lever le tablier avec les fourches', 'À attacher la charge', 'À freiner le chariot', 'Leur usure se contrôle visuellement à la prise de poste.'],
    ['Quelle force pousse un chariot à se renverser dans un virage pris trop vite ?', 'La force centrifuge', 'La force du vent', 'La poussée hydraulique', 'On ralentit avant le virage, surtout à vide.'],
    ['Quel type de renversement risque-t-on en freinant fort avec une charge haute ?', 'Vers l’avant', 'Vers l’arrière', 'Aucun', 'La charge et l’élan entraînent le chariot vers l’avant.'],
    ['Dans quel cas un frontal à vide est-il instable ?', 'Dans un virage rapide', 'À l’arrêt sur sol plat', 'Fourches au sol, moteur coupé', 'Sans charge, le poids est à l’arrière et le chariot se couche plus facilement.'],
    ['Que contient la plaque de charge ?', 'Les masses autorisées selon la hauteur et le centre de gravité', 'Le nom du conducteur', 'Le prix du chariot', 'On la lit avant de lever une charge inhabituelle.'],
    ['Une palette de 800 kg est posée sur les fourches. La capacité lue est 1 000 kg. Quelle est la marge ?', '200 kg', '1 800 kg', '800 kg', '1 000 − 800 = 200 kg.'],
    ['Une charge fait 1 200 mm de long et repose contre le talon. Où est son centre de gravité si elle est homogène ?', 'À 600 mm du talon', 'À 1 200 mm du talon', 'À 300 mm du talon', 'Il est à la moitié de la longueur : 1 200 ÷ 2.']
  ];
  const EXPLOITATION = [
    ['Quelle est la première chose à faire à la prise de poste ?', 'Vérifier le chariot et ses documents', 'Rouler vite pour tester les freins', 'Lever une palette lourde', 'On contrôle avant d’utiliser.'],
    ['Le klaxon ne marche pas. Que fais-tu ?', 'Je signale et je n’utilise pas le chariot', 'Je crie pour prévenir', 'Je roule en marche arrière', 'Le klaxon est un organe de sécurité.'],
    ['Où notes-tu une anomalie constatée ?', 'Sur le carnet ou la fiche de suivi du chariot', 'Sur la palette', 'Nulle part si elle est petite', 'La trace écrite protège le conducteur suivant.'],
    ['Quand boucles-tu la ceinture du chariot ?', 'Avant de démarrer', 'Seulement dehors', 'Seulement avec une charge', 'Elle garde le conducteur dans le poste en cas de renversement.'],
    ['Le chariot se renverse. Que fais-tu ?', 'Je reste au poste et je m’agrippe', 'Je saute du côté de la chute', 'Je saute du côté opposé', 'Sauter expose à l’écrasement par le chariot.'],
    ['À quelle hauteur roules-tu avec une charge ?', 'Environ 15 cm du sol', 'Environ 1 m du sol', 'À hauteur des yeux', 'Une charge basse garde le chariot stable.'],
    ['Comment incliner le mât pour rouler avec une charge ?', 'Légèrement vers l’arrière', 'Vers l’avant au maximum', 'Peu importe', 'La charge s’appuie contre le tablier.'],
    ['La charge cache la vue vers l’avant. Que fais-tu ?', 'Je roule en marche arrière ou je me fais guider', 'Je lève la charge pour voir dessous', 'Je me penche hors du chariot', 'On doit toujours voir son trajet.'],
    ['Comment descendre une pente avec un frontal chargé ?', 'En marche arrière, charge côté montée', 'En marche avant, charge côté descente', 'De travers', 'La charge reste plaquée contre le tablier.'],
    ['Comment monter une pente avec un frontal chargé ?', 'En marche avant, charge côté montée', 'En marche arrière, charge côté descente', 'En zigzag', 'La charge reste du côté haut.'],
    ['Peux-tu faire demi-tour sur une pente ?', 'Non, le chariot peut se renverser', 'Oui, à vide', 'Oui, si je vais vite', 'Le chariot se retrouverait de travers.'],
    ['Tu arrives à un croisement sans visibilité. Que fais-tu ?', 'Je ralentis, je klaxonne et je regarde', 'J’accélère pour dégager', 'Je passe au milieu', 'Un piéton peut sortir à tout moment.'],
    ['Un piéton marche devant toi. Que fais-tu ?', 'Je m’arrête ou je garde mes distances jusqu’à ce qu’il me voie', 'Je le dépasse de près', 'Je lève les fourches pour passer', 'Le contact visuel évite l’accident.'],
    ['Une personne veut monter sur les fourches pour attraper un carton. Que réponds-tu ?', 'Non, c’est interdit', 'Oui, si je monte doucement', 'Oui, avec un casque', 'Les fourches servent aux charges, jamais aux personnes.'],
    ['Peut-on passer sous une charge levée ?', 'Non, jamais', 'Oui, en courant', 'Oui, si elle est légère', 'La charge ou le mât peut descendre.'],
    ['Un ami te demande de l’emmener sur le chariot. Il n’y a qu’un siège. Que fais-tu ?', 'Je refuse', 'Je l’installe sur le contrepoids', 'Je le laisse debout à côté', 'Un passager n’est admis que sur un siège prévu.'],
    ['Quelle distance gardes-tu derrière un autre chariot ?', 'Assez pour m’arrêter sans le toucher', '50 cm', 'Aucune en allée', 'La distance dépend de la vitesse, du sol et de la charge.'],
    ['Le sol est mouillé. Que changes-tu ?', 'Je roule plus lentement et j’anticipe', 'Rien', 'Je freine plus fort', 'La distance d’arrêt augmente.'],
    ['Comment engager les fourches dans une palette ?', 'Droites, à plat et jusqu’au talon', 'De travers', 'Seulement à moitié', 'La charge doit s’appuyer sur toute la longueur utile.'],
    ['Avant de lever, que vérifies-tu au-dessus de toi ?', 'Les obstacles : racks, tuyaux, éclairages', 'La couleur du plafond', 'Rien', 'Le mât déployé peut accrocher un obstacle.'],
    ['Tu dois déposer à 4 m. Quand lèves-tu la charge ?', 'À l’arrêt, devant l’emplacement', 'En roulant dans l’allée', 'Dès le quai', 'On ne roule pas avec une charge haute.'],
    ['Tu lèves une charge. Où mets-tu ton corps ?', 'À l’intérieur du poste de conduite', 'Un bras dans le mât', 'Une jambe dehors', 'Le mât peut écraser une main ou un bras.'],
    ['Comment gerber une palette sur une autre ?', 'Bien alignée, si la charge du dessous le permet', 'Décalée pour voir l’étiquette', 'Toujours, quel que soit le produit', 'On vérifie le pictogramme et la stabilité.'],
    ['Une palette a deux planches cassées. Que fais-tu ?', 'Je ne la stocke pas en hauteur et je signale', 'Je la monte vite', 'Je la mets tout en haut', 'Elle peut céder sur les lisses.'],
    ['Tu as touché un montant de rayonnage. Que fais-tu ?', 'Je m’arrête et je signale tout de suite', 'Je repars si rien ne tombe', 'Je redresse le montant', 'Un rayonnage abîmé peut s’écrouler plus tard.'],
    ['Avant d’entrer dans une remorque à quai, que contrôles-tu ?', 'Le camion est immobilisé, le plancher et le pont de liaison sont en bon état', 'Seulement la couleur du camion', 'Rien si le chauffeur est là', 'Un départ du camion ferait tomber le chariot.'],
    ['Où est le chauffeur pendant que tu charges sa remorque ?', 'Dans la zone prévue par le protocole de sécurité', 'Au volant, moteur en marche', 'Dans la remorque avec toi', 'Le protocole fixe sa place.'],
    ['Que consulte-t-on pour savoir combien pèse une charge ?', 'L’étiquette ou le document de la charge', 'La hauteur de la palette', 'La couleur du film', 'Si la masse est inconnue, on demande ou on pèse.'],
    ['Peut-on soulever une charge avec deux chariots en même temps ?', 'Non, sauf opération spéciale étudiée et encadrée', 'Oui, si les conducteurs sont amis', 'Oui, à petite vitesse', 'La répartition du poids devient imprévisible.'],
    ['Peut-on ajouter un poids à l’arrière pour lever plus lourd ?', 'Non, c’est interdit', 'Oui, une personne suffit', 'Oui, avec une palette', 'La capacité du constructeur ne doit jamais être modifiée ainsi.'],
    ['Comment stationner un chariot ?', 'Fourches au sol, frein serré, contact coupé, clé retirée', 'Fourches levées, clé dessus', 'Devant une issue de secours', 'Personne ne doit trébucher ni utiliser le chariot.'],
    ['Où ne faut-il jamais stationner ?', 'Devant un extincteur ou une issue', 'Dans la zone prévue', 'Dans la zone de charge libre', 'Les secours doivent rester accessibles.'],
    ['Tu quittes le chariot deux minutes. Que fais-tu de la clé ?', 'Je la retire et je la garde', 'Je la laisse', 'Je la pose sur le siège', 'Une personne non autorisée pourrait démarrer.'],
    ['Quand mets-tu la batterie en charge ?', 'Dans la zone prévue, chariot arrêté et contact coupé', 'Dans l’allée', 'Moteur en marche', 'La zone est aérée et signalée.'],
    ['Pour débrancher la batterie, que tires-tu ?', 'La prise, après avoir arrêté le chargeur', 'Le câble', 'Les deux câbles à la fois', 'Tirer le câble l’abîme et peut faire une étincelle.'],
    ['Que signifie un sol marqué par deux bandes et des silhouettes de piétons ?', 'Un passage réservé ou prioritaire pour les piétons', 'Une zone de vitesse', 'Une zone de charge', 'On ralentit et on laisse passer.'],
    ['Un losange rouge avec une flamme est collé sur un colis transporté. De quoi s’agit-il ?', 'D’une marchandise dangereuse inflammable', 'D’un colis à garder au chaud', 'D’un colis urgent', 'On suit la consigne du site et on demande si on ne sait pas.'],
    ['Un bidon fuit sur ta palette. Que fais-tu d’abord ?', 'Je m’arrête, j’éloigne les personnes et j’alerte', 'Je continue jusqu’au stock', 'J’essuie avec ma manche', 'Le produit peut être dangereux.'],
    ['Un collègue est blessé. Dans quel ordre agis-tu ?', 'Protéger, alerter, secourir', 'Secourir, filmer, alerter', 'Alerter demain', 'On évite d’abord un deuxième accident.'],
    ['Quel numéro permet de joindre les secours partout en Europe ?', '112', '115', '3949', 'Le 112 est gratuit et valable dans toute l’Union européenne.'],
    ['Quel équipement protège tes pieds ?', 'Des chaussures de sécurité', 'Des baskets épaisses', 'Des bottes de pluie', 'La coque protège d’un écrasement.'],
    ['Peut-on téléphoner en conduisant un chariot ?', 'Non, je m’arrête d’abord', 'Oui, avec une main', 'Oui, à vide', 'Le téléphone détourne le regard et l’attention.'],
    ['Une charge longue dépasse sur les côtés. Que fais-tu ?', 'Je vérifie la largeur du trajet et je roule lentement', 'Je passe comme d’habitude', 'Je la lève très haut', 'Elle peut heurter un piéton ou un rayonnage.'],
    ['Comment prendre une charge dont le poids est d’un seul côté ?', 'En plaçant son centre de gravité entre les fourches', 'En la prenant par le côté léger', 'Avec une seule fourche', 'La charge ne doit pas basculer sur le côté.'],
    ['Un chef pressé te demande de dépasser la capacité « pour une fois ». Que réponds-tu ?', 'Je refuse et je propose une autre solution', 'J’accepte', 'J’accepte si je roule doucement', 'La plaque de charge s’applique toujours.'],
    ['Que fais-tu avant de reculer ?', 'Je regarde des deux côtés et derrière moi', 'Je klaxonne sans regarder', 'Je recule vite', 'Les miroirs et le bip ne remplacent pas le regard.'],
    ['Quelle vitesse adoptes-tu dans l’entrepôt ?', 'Celle du plan de circulation, adaptée à la situation', 'La vitesse maximale du chariot', '30 km/h', 'La limite est un maximum, pas un objectif.'],
    ['Tu trouves une palette dans une allée de secours. Que fais-tu ?', 'Je la déplace si je suis autorisé et je signale', 'Je la contourne sans rien dire', 'J’en pose une autre à côté', 'L’évacuation doit rester libre.'],
    ['À la fin du poste, que transmets-tu au collègue suivant ?', 'L’état du chariot et les anomalies', 'Rien', 'Seulement l’heure', 'L’information évite un accident.'],
    ['Quelle attitude montre un conducteur sûr ?', 'Des gestes souples, un regard loin et une vitesse régulière', 'Des accélérations fortes', 'Des freinages au dernier moment', 'La souplesse protège la charge et les personnes.']
  ];
  /* Plaques de charge fictives : lignes = hauteur, colonnes = distance du centre de gravité au talon. */
  const PLAQUES = {
    noroit: [{ nom: 'Chariot frontal N-12', cg: [500, 600, 700], h: [[3000, [2000, 1750, 1500]], [4000, [1800, 1600, 1350]], [5000, [1450, 1250, 1050]]] }, { nom: 'Mât rétractable N-31', cg: [500, 600, 700], h: [[4500, [1600, 1400, 1200]], [6000, [1300, 1150, 950]], [7500, [950, 800, 650]]] }],
    chateau: [{ nom: 'Chariot frontal C-04', cg: [500, 600, 700], h: [[3000, [1600, 1400, 1200]], [3800, [1450, 1250, 1100]], [4600, [1150, 1000, 850]]] }, { nom: 'Mât rétractable C-09', cg: [500, 600, 700], h: [[4000, [1400, 1250, 1050]], [5500, [1150, 1000, 850]], [6500, [800, 700, 550]]] }]
  };
  const n = x => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ' '), m = x => String(x / 1000).replace('.', ',') + ' m';
  function plaques(site) {
    const L = [], [A, B] = PLAQUES[site];
    const lire = (P, i, j) => { const v = P.h[i][1][j], autres = [P.h[i][1][j === 2 ? 1 : j + 1], P.h[i === 2 ? 1 : i + 1][1][j]].filter(x => x !== v); while (new Set([v, ...autres]).size < 3) autres.push(v + 50 * (autres.length + 1)); const [a, b] = [...new Set(autres)];
      L.push([`Quelle masse maximale peux-tu lever à ${m(P.h[i][0])}, centre de gravité à ${P.cg[j]} mm ?`, n(v) + ' kg', n(a) + ' kg', n(b) + ' kg', `Ligne ${m(P.h[i][0])}, colonne ${P.cg[j]} mm : ${n(v)} kg.`, P]); };
    const decider = (P, i, j, masse) => { const v = P.h[i][1][j], ok = masse <= v;
      const oui = 'Oui, la masse est autorisée', non = 'Non, la masse dépasse la capacité';
      L.push([`Une charge pèse ${n(masse)} kg, avec un centre de gravité à ${P.cg[j]} mm. Peux-tu la lever à ${m(P.h[i][0])} ?`, ok ? oui : non, ok ? non : oui, 'La plaque ne permet pas de le savoir', `Capacité lue : ${n(v)} kg. ${n(masse)} kg est ${ok ? 'inférieur ou égal' : 'supérieur'} à cette limite.`, P]); };
    lire(A, 0, 0); lire(A, 1, 2); lire(A, 2, 1); lire(B, 1, 0); lire(B, 2, 2);
    decider(A, 1, 1, A.h[1][1][1]); decider(A, 2, 0, A.h[2][1][0] + 50); decider(B, 0, 2, B.h[0][1][2] - 100); decider(B, 2, 1, B.h[2][1][1] + 150);
    { const masse = B.h[1][1][1]; L.push([`Une charge pèse ${n(masse)} kg, centre de gravité à 600 mm. Quelle est la hauteur la plus grande autorisée sur la plaque ?`, m(B.h[1][0]), m(B.h[2][0]), m(B.h[0][0]), `À ${m(B.h[1][0])}, la limite est ${n(masse)} kg. À ${m(B.h[2][0])}, elle n’est plus que de ${n(B.h[2][1][1])} kg.`, B]); }
    return L;
  }
  const theme = (nom, L) => L.map((x, i) => ({ id: nom[0] + i, theme: nom, l: x[0], o: x.slice(1, 4), pourquoi: x[4], plaque: x[5] || null }));
  return site => [theme('Connaissances générales', GENERAL).concat(theme('Technologie et stabilité', TECHNIQUE), theme('Plaques de charge', plaques(site))), theme('Exploitation', EXPLOITATION)];
})();
