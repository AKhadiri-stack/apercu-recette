'use strict';
/* Onglet « Tutoriel » du portail professeur : première séance pas à pas, recherche « Je veux… », fiche de chaque onglet, points de vigilance.
   Textes fixes, sans donnée d'élève. Aucun appel à la base : les boutons ouvrent un onglet, rien de plus.
   Les étapes cochées restent sur cet appareil. */
window.GATLTutorielProf = (() => {
  const CLE = 'gatl-tutoriel-prof';
  const el = (t, x, c) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; };
  const plat = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’']/g, ' ');

  // Première séance, dans l'ordre. [onglet, titre, ce que tu fais]
  const ETAPES = [
    ['gatlTester', 'Essaie l’activité', 'Choisis Château d’Épluches ou Noroît Distribution, puis « Tester l’activité ». Tu la vois comme un élève. Rien n’est enregistré.'],
    ['gatlPresentation', 'Prépare ta mise en situation', 'Choisis l’activité. L’écran à projeter est prêt : situation, mission, documents, déroulé. Aucun corrigé ni nom d’élève n’y apparaît.'],
    ['gatlSeances', 'Ouvre les exercices de la séance', 'Les exercices de « Ma semaine » sont déjà affichés. Ajoute, retire ou change l’ordre si besoin, puis clique sur « Ouvrir les activités de la séance ». Rien ne s’ouvre sans ta confirmation.'],
    ['tracking', 'Suis la classe pendant la séance', 'Tu vois qui est actif, les brouillons et les copies remises. L’onglet « Alertes » signale les collages et les sorties de page.'],
    ['copies', 'Lis et corrige les copies', 'Filtre sur « Remises », puis clique sur « Corriger ». La note calculée est une proposition : elle devient officielle quand tu l’enregistres.'],
    ['rc9Corrections', 'Décide quand montrer la correction', 'Elle est fermée par défaut. Tu choisis pour chaque mission : fermée, ouverte maintenant, ouverte à une date, ou dès la remise de chaque copie.'],
    ['cpro', 'Valide les compétences', 'Case en pointillés : niveau suggéré. Case pleine : niveau que tu as positionné. Clique sur une case pour décider.']
  ];

  // Fiches : [onglet, à quoi il sert, comment faire, ce qui est enregistré, mots de recherche]
  const L = 'Consultation : rien n’est modifié', B = 'Enregistré dans la base', N = 'Reste sur cet appareil', P = 'Proposition : ta validation décide';
  const FICHES = [
    ['Piloter', [
      ['synthesePilotage', 'La vue d’ensemble de la classe : moyenne, compétences, progression et dernières alertes.', 'Choisis une activité dans la liste pour voir la note de chaque élève.', L, 'moyenne resultats classe vue ensemble'],
      ['progression', 'Ta progression annuelle et tes séances.', 'Choisis la classe, puis « Renseigner mes séances ». Tes saisies ne suivent pas sur un autre ordinateur.', N, 'planning semaine sequence calendrier annee'],
      ['gatlSeances', 'Les exercices de chaque séance du jour, à partir de « Ma semaine ».', 'Modifie la séance si besoin, puis « Ouvrir les activités de la séance ». Tu peux l’imprimer, l’exporter en PDF ou la projeter.', 'Tes modifications sont gardées, l’onglet indique où', 'jour aujourd hui ouvrir automatique imprimer pdf projeter seance'],
      ['gatlImpressions', 'Tes documents prêts à imprimer : planning, progression, séances, évaluations, portfolios.', 'Choisis le document, puis « Imprimer » ou « Enregistrer en PDF ». Sur les autres onglets, utilise la barre « Imprimer cet onglet ».', L, 'imprimer pdf papier planning progression portfolio evaluations document exporter'],
      ['tracking', 'Ce que fait la classe en ce moment.', 'Filtre par élève, par exercice ou par période.', L, 'direct connecte presence qui travaille brouillon'],
      ['alertsPane', 'Les collages, sorties de page et textes ajoutés d’un coup.', 'Lis l’alerte avec l’élève avant de conclure. Le retrait de points est un réglage à part, que tu enregistres toi-même.', N, 'triche ia copier coller fraude points retires']]],
    ['Exercices', [
      ['gatlPresentation', 'La mise en situation à projeter avant l’exercice.', 'Choisis l’activité, adapte les étapes avec « Modifier », puis projette. Tu peux ajouter ton briefing en vidéo.', N, 'projeter diaporama video briefing scenario'],
      ['catalogueComplet', 'Tous les exercices, classés par module.', 'Cherche par mot, par module ou par compétence. Tu peux exporter la liste.', L, 'chercher trouver exercice liste'],
      ['catalog', 'L’accès des élèves à chaque exercice.', 'Ouvre une fiche pour un réglage précis, ou coche plusieurs exercices pour les ouvrir ou les fermer ensemble.', B, 'ouvrir fermer acces autoriser programmer date heure groupe'],
      ['libraryPane', 'Les exercices et leurs corrigés, réservés au professeur.', 'Clique sur « Charger les corrigés des séances » et choisis ton fichier professeur.', L, 'corrige solution reponse'],
      ['rc8Entrepot', 'L’entrepôt en 3D et ses exercices, dans l’ordre de la progression.', 'Ouvre-le en mode test pour l’essayer sans compte élève.', L, '3d chariot simulateur conduite'],
      ['rc8Magasin', 'Le plateau technique en 3D et ses 20 missions.', 'L’élève exporte son bilan, puis tu l’importes dans « Bilan CPro ».', L, '3d magasin plateau'],
      ['dstPane', 'Tes devoirs sur table, du sujet à la correction.', 'Prépare le barème, importe les copies, puis valide les résultats avant de les enregistrer.', P, 'dst devoir sujet pdf controle imprimer photo'],
      ['rc8Capr', 'Les exercices de relation clientèle pour les classes de CAP.', 'Choisis la classe, puis ouvre ou ferme chaque exercice.', B, 'cap bus relation clientele'],
      ['memosPane', 'Les mémos de cours que les élèves peuvent lire et imprimer.', 'Modifie un mémo, puis « Publier aux élèves » pour leur envoyer tes changements.', B, 'cours memo fiche imprimer publier'],
      ['documentsPane', 'Tes propres documents : PDF, photo, Word, PowerPoint ou Excel.', 'Importe un fichier de 4 Mo au maximum, relis-le, puis rattache-le à un module.', B, 'importer fichier word powerpoint'],
      ['gatlSavoirEtre', 'Le comportement et les attitudes, avec ton barème 2027. Séparé des notes, des compétences et du CPRO.', 'Choisis les élèves concernés et le fait observé, puis note le contexte et tes actions. Tu obtiens le bilan de la classe, la fiche de chaque élève et les règles à distribuer, en PDF. Tes observations sont enregistrées sur ton compte, visibles par toi seul·e.', N, 'comportement discipline retard telephone reprimande exclusion parents regles conduite savoir etre']]],
    ['Évaluer', [
      ['copies', 'Les copies de la classe, brouillons et remises.', 'Clique sur « Corriger », vérifie la proposition, puis « Enregistrer la note officielle ».', B, 'corriger noter copie note officielle'],
      ['cpro', 'Le niveau de chaque élève, compétence par compétence.', 'Clique sur une case, choisis le niveau, puis « Enregistrer le niveau ». Tu décides aussi si la classe voit ses positionnements.', B, 'competence niveau positionnement cpro valider'],
      ['bilanEleve', 'La fiche complète d’un élève.', 'Sélectionne l’élève : notes, activités et compétences sont réunies.', L, 'fiche eleve parents entretien'],
      ['portfolioPane', 'Les portfolios de tes élèves.', 'Lis le portfolio ou sors-le en PDF. Tu peux aussi fermer l’écriture.', B, 'portfolio trace pdf'],
      ['bilanNotes', 'Les notes officielles, et les propositions à part.', 'Vérifie la liste, puis exporte-la ou imprime-la.', L, 'notes export csv bulletin moyenne'],
      ['gatlCarnet', 'Les résultats des entraînements de l’entrepôt 3D.', 'Consulte le tri, les calculs, la préparation, la prise de poste, les défis et les aléas.', L, '3d entrainement tri calculs aleas'],
      ['ranking', 'Des repères pour situer la classe.', 'Ils ne remplacent pas ton appréciation.', L, 'classement'],
      ['syntheses', 'Les résultats par élève, par exercice et par compétence.', 'Exporte ou imprime la synthèse avant un conseil de classe.', L, 'conseil de classe synthese imprimer']]],
    ['Régler et approfondir', [
      ['codes', 'Les codes de connexion des élèves.', 'Vérifie leur validité ou remplace un code perdu. Le nouveau code s’affiche une seule fois : note-le tout de suite.', B, 'code perdu connexion mot de passe oublie'],
      ['horaires', 'Les heures d’accès des élèves : du lundi au vendredi, de 8 h 30 à 18 h, hors vacances et jours fériés.', 'Ajoute une dérogation pour ouvrir ou fermer exceptionnellement, pour un élève, la classe ou tous.', B, 'heure vacances derogation soir week-end ferme'],
      ['assist3d', 'L’aide donnée dans chaque mission 3D notée.', 'Choisis : assistance libre, pénalité progressive ou évaluation autonome. L’entraînement reste toujours libre.', B, 'aide penalite 3d assistance'],
      ['anciensTp', 'Les travaux des anciens TP transmis par les élèves.', 'Consulte-les ici.', L, 'ancien tp'],
      ['rc9Suivi', 'Le suivi par élève : preuves, compétences et bulletins.', 'Exporte ce que tu prépares si tu changes d’ordinateur.', N, 'bulletin appreciation suivi'],
      ['rc8Inspection', 'Un déroulé de séance et des portfolios fictifs, à présenter ou à imprimer.', 'Ouvre la fiche en plein écran ou imprime-la.', L, 'inspection visite'],
      ['rc8Cpro', 'Le bilan CPro complet, à partir des preuves enregistrées.', 'Le niveau proposé vient des trois dernières preuves. Ton évaluation remplace la proposition.', P, 'bilan cpro preuve trimestre'],
      ['rc9Papier', 'La correction assistée d’une copie papier.', 'Choisis la photo ou le PDF, valide chaque question, puis enregistre la note.', P, 'papier scan photo'],
      ['rc9Corrections', 'Le moment où les élèves voient leur correction.', 'Seul un élève dont la copie est remise peut la voir. En bas, ouvre aussi les copies des TP « Réception au quai 2 » et « Stock disponible ».', B, 'corrige visible resultats montrer cacher'],
      ['gatlExports', 'Tes scénarios, séances et bilans en Word, Excel, CSV ou PDF.', 'Choisis, vérifie, puis exporte. Rien n’est envoyé vers CPRO : tu recopies ou tu importes toi-même.', L, 'export cpro word excel scenario'],
      ['rc8Classement', 'Le classement en direct.', 'À projeter si tu veux animer la séance.', L, 'classement projeter'],
      ['rc8CaprNotes', 'Les résultats des modules de CAP.', 'Ils ne se mélangent pas avec les autres copies.', L, 'cap resultats'],
      ['rc8Atelier', 'La création et la modification de tes exercices.', 'Un exercice déjà publié se corrige par une nouvelle version : les copies rendues sont gardées.', B, 'creer modifier exercice publier archiver'],
      ['rc8Bareme', 'Les barèmes et les règles des propositions automatiques.', 'Une compétence trop peu évaluée reste « à évaluer par le professeur ».', L, 'bareme points regle']]],
    ['Outils', [
      ['gatlTester', 'Tous les exercices des deux entreprises, comme un élève, à toute heure.', 'Le catalogue s’ouvre dans un nouvel onglet. Garde ton tableau de bord ouvert.', 'Aucune trace : ni copie, ni note', 'essayer voir comme eleve demonstration']]]
  ];

  const VIGILANCE = [
    ['Un élève dit « c’est fermé ».', 'Regarde d’abord les horaires, puis l’ouverture de l’exercice pour sa classe.', 'horaires'],
    ['Un élève demande sa correction.', 'Elle reste cachée tant que tu ne l’as pas ouverte, même si sa copie est corrigée.', 'rc9Corrections'],
    ['Une note s’affiche déjà.', 'C’est une proposition calculée. Elle ne compte pas tant que tu ne l’as pas enregistrée.', 'bilanNotes'],
    ['Tu changes d’ordinateur.', 'Les séances renseignées, le suivi de classe, le barème des alertes et tes présentations modifiées restent sur l’ancien. Exporte ton suivi avant.', 'rc9Suivi'],
    ['Tu veux mieux protéger ton compte.', 'Dans la barre de gauche, sous « Outils », ouvre « Sécurité du compte ». Le second code sur téléphone est facultatif.', '']
  ];

  const CSS = `
#gatlTutoriel .gt-intro{font-size:1.05rem;max-width:62ch}
#gatlTutoriel .gt-etapes{list-style:none;margin:14px 0 6px;padding:0}
#gatlTutoriel .gt-etapes>li{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 14px;align-items:start;padding:14px 0;border-top:1px solid #d9e6f2}
#gatlTutoriel .gt-coche{display:flex;align-items:center;gap:8px;margin:0;font-weight:800;color:#12304a;font-size:1.05rem}
#gatlTutoriel .gt-coche input{width:24px;height:24px;margin:0;accent-color:#1f7a4d;flex:none}
#gatlTutoriel .gt-etapes h4{margin:0;font-size:1.05rem;color:#12304a}
#gatlTutoriel .gt-etapes p{margin:3px 0 0;max-width:66ch}
#gatlTutoriel .gt-etapes li.fait h4{color:#1f6b45}
#gatlTutoriel .gt-ouvrir{white-space:normal;text-align:left;margin:0;max-width:100%}
#gatlTutoriel .gt-etapes .gt-ouvrir{max-width:15rem}
#gatlTutoriel .gt-cherche{display:block;margin:10px 0;font-weight:700}
#gatlTutoriel .gt-cherche input{display:block;width:min(100%,34rem);margin-top:4px;min-height:44px;box-sizing:border-box}
#gatlTutoriel .gt-groupe{margin:20px 0 6px;font-size:1.05rem;color:#12304a}
#gatlTutoriel .gt-fiches{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,290px),1fr));gap:12px}
#gatlTutoriel .gt-fiche{display:flex;flex-direction:column;gap:6px;padding:14px;border:1px solid #cfdfee;border-radius:12px;background:#fff}
#gatlTutoriel .gt-fiche h5{display:flex;align-items:center;gap:8px;margin:0;font-size:1rem;color:#12304a}
#gatlTutoriel .gt-fiche h5 .g-picto{width:26px;height:26px;flex:none}
#gatlTutoriel .gt-fiche p{margin:0}
#gatlTutoriel .gt-trace{font-size:.86rem;color:#40566b}
#gatlTutoriel .gt-fiche .gt-ouvrir{align-self:flex-start;margin-top:auto}
#gatlTutoriel .gt-vigilance{margin:8px 0;padding:0;list-style:none}
#gatlTutoriel .gt-vigilance li{padding:12px 0;border-top:1px solid #d9e6f2}
#gatlTutoriel .gt-vigilance button{margin-top:6px}
#gatlTutoriel .gt-haut{display:flex;flex-wrap:wrap;gap:10px;margin:10px 0}
@media(max-width:640px){#gatlTutoriel .gt-etapes>li{grid-template-columns:auto minmax(0,1fr)}#gatlTutoriel .gt-etapes .gt-ouvrir{grid-column:2;justify-self:start;margin-top:6px}}
@media print{#gatlTutoriel button,#gatlTutoriel .gt-cherche,#gatlTutoriel .gt-coche input{display:none!important}#gatlTutoriel .gt-fiche,#gatlTutoriel li{break-inside:avoid}#gatlTutoriel [hidden]{display:revert!important}}`;

  const bouton = id => [...document.querySelectorAll('#tabs button[data-pane]')].find(b => b.dataset.pane === id && getComputedStyle(b).visibility !== 'hidden');
  const nom = id => { const b = bouton(id); if (!b) return ''; const c = b.cloneNode(true); c.querySelectorAll('.g-badge,svg').forEach(x => x.remove()); return c.textContent.replace(/^[\s\p{Extended_Pictographic}\uFE0F\u200D]+/u, '').trim(); };
  function versOnglet(id) {
    const n = nom(id); if (!n) return null;
    const b = el('button', 'Aller à « ' + n + ' »', 'gt-ouvrir'); b.type = 'button'; b.dataset.vers = id;
    b.onclick = () => { bouton(id)?.click(); scrollTo({ top: 0 }); }; return b;
  }
  const lire = () => { try { const v = JSON.parse(localStorage.getItem(CLE) || '[]'); return new Set(Array.isArray(v) ? v : []); } catch { return new Set(); } };
  const garder = s => { try { localStorage.setItem(CLE, JSON.stringify([...s])); } catch { /* coches gardées pour cette page seulement */ } };

  function ouvrir() {
    const s = document.getElementById('gatlTutoriel'); if (!s || s.dataset.pret) return; s.dataset.pret = '1';
    if (!document.getElementById('gt-style')) { const c = el('style', CSS); c.id = 'gt-style'; document.head.append(c); }
    const faits = lire(), etat = el('p', null, 'subtle'); etat.setAttribute('role', 'status');
    const compter = () => { const n = ETAPES.filter(e => faits.has(e[0])).length; etat.textContent = n ? `${n} étape${n > 1 ? 's' : ''} sur ${ETAPES.length} cochée${n > 1 ? 's' : ''}.` : 'Coche les étapes au fur et à mesure.'; };
    const ol = el('ol', null, 'gt-etapes');
    ETAPES.forEach(([id, titre, texte], i) => {
      const li = el('li'), lab = el('label', null, 'gt-coche'), c = el('input'), corps = el('div'); c.type = 'checkbox'; c.checked = faits.has(id); c.setAttribute('aria-label', `Étape ${i + 1} faite : ${titre}`);
      li.classList.toggle('fait', c.checked); c.onchange = () => { c.checked ? faits.add(id) : faits.delete(id); li.classList.toggle('fait', c.checked); garder(faits); compter(); };
      lab.append(c, el('span', String(i + 1))); corps.append(el('h4', titre), el('p', texte)); li.append(lab, corps); const b = versOnglet(id); if (b) li.append(b); ol.append(li);
    }); compter();

    const lab = el('label', 'Je veux…', 'gt-cherche'), q = el('input'); q.type = 'search'; q.placeholder = 'corriger une copie, code perdu, vacances…'; lab.append(q);
    const bilan = el('p', null, 'subtle'); bilan.setAttribute('role', 'status'); const zone = el('div'), cartes = [];
    for (const [groupe, liste] of FICHES) {
      const g = el('section'), gr = el('div', null, 'gt-fiches');
      for (const [id, sert, faire, trace, mots] of liste) {
        const n = nom(id); if (!n) continue;
        const a = el('article', null, 'gt-fiche'), h = el('h5'), dessin = window.GATLPictosProf?.svg?.(id); a.dataset.fiche = id; if (dessin) h.append(dessin); h.append(el('span', n));
        a.append(h, el('p', sert), el('p', faire), el('p', trace + '.', 'gt-trace'), versOnglet(id)); gr.append(a); cartes.push({ a, g, t: plat([n, sert, faire, mots].join(' ')) });
      }
      if (gr.children.length) { g.append(el('h4', groupe, 'gt-groupe'), gr); zone.append(g); }
    }
    const VIDES = new Set('je veux voudrais comment faire un une le la les l d de des du a au aux mon ma mes ou et en pour'.split(' '));
    const filtrer = () => {
      const mots = plat(q.value).split(/[^a-z0-9]+/).filter(m => m && !VIDES.has(m)); let n = 0;
      for (const c of cartes) { const ok = mots.every(m => c.t.includes(m.length > 4 ? m.replace(/(er|ir|re|s|es)$/, '') : m)); c.a.hidden = !ok; if (ok) n++; }
      zone.querySelectorAll('section').forEach(g => { g.hidden = ![...g.querySelectorAll('.gt-fiche')].some(a => !a.hidden); });
      bilan.textContent = !mots.length ? `${cartes.length} onglets expliqués.` : n ? `${n} onglet${n > 1 ? 's' : ''} pour cette recherche.` : 'Aucun onglet trouvé. Essaie un mot plus simple, par exemple « note » ou « ouvrir ».';
    }; q.oninput = filtrer; filtrer();

    const ul = el('ul', null, 'gt-vigilance');
    for (const [t, x, id] of VIGILANCE) { const li = el('li'); li.append(el('strong', t + ' '), document.createTextNode(x)); const b = versOnglet(id); if (b) li.append(el('br'), b); ul.append(li); }
    const imp = el('button', 'Imprimer le tutoriel'); imp.type = 'button'; imp.onclick = () => window.print();
    const haut = el('div', null, 'gt-haut'); haut.append(imp);
    s.replaceChildren(el('h2', 'Tutoriel'), el('p', 'Mène ta première séance pas à pas, ou cherche directement ce que tu veux faire. Lire ce tutoriel ne modifie rien.', 'gt-intro'), haut,
      el('h3', 'Ta première séance'), etat, ol, el('h3', 'Trouver le bon onglet'), lab, bilan, zone, el('h3', 'Bon à savoir'), ul);
  }
  return { ouvrir, onglets: () => FICHES.flatMap(f => f[1].map(x => x[0])) };
})();
