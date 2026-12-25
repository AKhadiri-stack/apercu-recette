'use strict';
/* Carnet PFMP : règles communes à la page élève et au suivi du professeur.
   Aucun envoi réseau, aucun lien avec Pronote ni CPRO. Les seules données fournies ici sont fictives. */
window.GATLPfmpRegles = (() => {
  const VERSION = 1, JOUR = 864e5;
  const STATUTS = ['À vérifier', 'À contacter', 'Candidature envoyée', 'Relancée', 'Entretien prévu', 'Accord obtenu', 'Refus'];
  const AUTO = ['Je découvre', 'J’y arrive avec de l’aide', 'J’y arrive seul', 'Je peux l’expliquer à un autre'];
  const COMPETENCES = ['C1.1', 'C1.2.1', 'C1.2.2', 'C1.4.1', 'C1.4.2', 'C1.5.1', 'C1.6.1', 'C1.6.2', 'C2.1.2', 'C2.2.1', 'C2.2.2', 'C2.2.3', 'C2.2.4', 'C2.2.5', 'C2.4.3', 'C2.4.4', 'C2.5', 'C3.2.1', 'C3.2.4', 'C3.4.1', 'C3.4.2', 'C4.1.1', 'C4.1.2', 'C4.2.1', 'C4.4.1'];
  const DEMARCHES = [
    ['convention', 'Convention signée par tous (élève, famille si mineur, entreprise, lycée)', 'avant'],
    ['liaison', 'Documents de liaison remis au tuteur', 'avant'],
    ['epi', 'EPI et tenue vérifiés avec l’entreprise', 'avant'],
    ['derogation', 'Mineur et travaux réglementés : démarche vérifiée par le lycée (ou sans objet)', 'avant'],
    ['conduite', 'Conduite d’un engin : autorisation écrite de l’employeur (sinon, aucune conduite)', 'pendant'],
    ['attestation', 'Attestation de PFMP remise par l’entreprise', 'apres']
  ];
  const vide = () => ({ version: VERSION, code: '', classe: '', objectif: 20, pistes: [], periodes: [], journal: [], bilan: { auto: {} } });
  const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const plus = (date, n) => { const d = new Date(date + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); };
  const ecart = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / JOUR);
  const fr = d => d ? new Date(d + 'T12:00:00').toLocaleDateString('fr-FR') : '—';
  const mots = t => (String(t || '').trim().match(/\S+/g) || []).length;
  const semaines = p => p.debut && p.fin && p.fin >= p.debut ? Math.max(1, Math.round((ecart(p.debut, p.fin) + 1) / 7)) : 0;

  /* Un fichier importé est une donnée extérieure : on ne garde que les champs connus, au bon type. */
  const texte = (v, n = 3000) => typeof v === 'string' || typeof v === 'number' ? String(v).slice(0, n) : '';
  const jour = v => /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(new Date(v + 'T12:00:00')) ? v : '';
  const table = v => Array.isArray(v) ? v.slice(0, 400).filter(x => x && typeof x === 'object') : [];
  const parmi = (v, l) => l.includes(v) ? v : l[0];
  function lire(brut) {
    if (!brut || typeof brut !== 'object' || brut.version !== VERSION || !Array.isArray(brut.periodes)) throw Error('Ce fichier n’est pas un carnet PFMP.');
    const b = brut.bilan && typeof brut.bilan === 'object' ? brut.bilan : {}, auto = {};
    for (const c of COMPETENCES) if (Number.isInteger(b.auto?.[c]) && b.auto[c] >= 1 && b.auto[c] <= 4) auto[c] = b.auto[c];
    return {
      version: VERSION, code: texte(brut.code, 40), classe: texte(brut.classe, 40), objectif: Math.min(40, Math.max(1, Number(brut.objectif) || 20)),
      pistes: table(brut.pistes).map(p => ({ id: texte(p.id, 40) || id(), entreprise: texte(p.entreprise, 200), commune: texte(p.commune, 200), activite: texte(p.activite), contact: texte(p.contact, 300), statut: parmi(p.statut, STATUTS), candidature: jour(p.candidature), relance: jour(p.relance), entretien: jour(p.entretien), notes: texte(p.notes) })),
      periodes: table(brut.periodes).map(p => ({ id: texte(p.id, 40) || id(), debut: jour(p.debut), fin: jour(p.fin), entreprise: texte(p.entreprise, 200), service: texte(p.service, 200), visite: jour(p.visite), demarches: Object.fromEntries(DEMARCHES.map(([k]) => [k, parmi(p.demarches?.[k], ['a-faire', 'en-cours', 'fait', 'sans-objet'])])) })),
      journal: table(brut.journal).map(j => ({ id: texte(j.id, 40) || id(), date: jour(j.date), presence: parmi(j.presence, ['Présent', 'Retard', 'Absent']), mission: texte(j.mission), aide: parmi(j.aide, AUTO), codes: Array.isArray(j.codes) ? j.codes.filter(c => COMPETENCES.includes(c)) : [], preuve: texte(j.preuve), tuteur: texte(j.tuteur) })),
      bilan: { auto, missions: texte(b.missions), appris: texte(b.appris), difficultes: texte(b.difficultes), suite: texte(b.suite), tuteur: texte(b.tuteur) }
    };
  }

  /* Alertes d'échéance : { n: 1 urgent · 2 à prévoir, texte } */
  function alertes(c, auj = iso(new Date())) {
    const L = [], dire = (n, t) => L.push({ n, texte: t });
    for (const p of c.pistes) {
      const nom = p.entreprise || 'Piste sans nom';
      if (['Refus', 'Accord obtenu'].includes(p.statut)) continue;
      if (p.statut !== 'Entretien prévu' && p.relance && p.relance <= auj) dire(1, `${nom} : relance prévue le ${fr(p.relance)}.`);
      if (p.statut === 'Entretien prévu' && p.entretien) {
        const d = ecart(auj, p.entretien);
        if (d >= 0 && d <= 7) dire(1, `${nom} : entretien le ${fr(p.entretien)}.`);
        if (d < 0) dire(2, `${nom} : l’entretien du ${fr(p.entretien)} est passé, note la réponse.`);
      }
    }
    for (const p of c.periodes) {
      if (!p.debut || !p.fin) continue;
      if (p.fin < p.debut) { dire(1, `Période du ${fr(p.debut)} : la fin précède le début.`); continue; }
      const d = ecart(auj, p.debut), manque = quand => DEMARCHES.filter(([k, , q]) => q === quand && !['fait', 'sans-objet'].includes(p.demarches?.[k]));
      if (!p.entreprise && d <= 45 && p.fin >= auj) dire(d <= 21 ? 1 : 2, `PFMP du ${fr(p.debut)} : aucune entreprise ${d >= 0 ? `à ${d} jour(s) du départ` : 'renseignée'}.`);
      if (p.entreprise && d <= 21 && p.fin >= auj) for (const [k, t] of manque('avant')) dire(k === 'convention' || d <= 7 ? 1 : 2, `PFMP du ${fr(p.debut)} : ${t.split(/ \(| :/)[0].toLowerCase()} à terminer.`);
      if (d < 0 && p.fin >= auj && !c.journal.some(j => j.date >= plus(auj, -3) && j.date <= auj)) dire(2, 'Journal : aucune journée notée depuis trois jours.');
      if (p.fin < auj && p.entreprise && p.demarches?.attestation !== 'fait') dire(1, `PFMP terminée le ${fr(p.fin)} : attestation à récupérer.`);
    }
    return L.sort((a, b) => a.n - b.n);
  }
  function resume(c, auj = iso(new Date())) {
    const prochaine = c.periodes.filter(p => p.fin >= auj).sort((a, b) => a.debut < b.debut ? -1 : 1)[0] || null;
    const faites = c.periodes.filter(p => p.entreprise && p.fin && p.fin < auj).reduce((s, p) => s + semaines(p), 0);
    const codes = {}; for (const j of c.journal) for (const k of j.codes) codes[k] = (codes[k] || 0) + 1;
    return { prochaine, faites, codes, pistes: c.pistes.length, envoyees: c.pistes.filter(p => p.candidature).length, place: !!prochaine?.entreprise, absences: c.journal.filter(j => j.presence === 'Absent').length };
  }

  /* Exemples fictifs : même parcours dans les deux entreprises pédagogiques. Dates calées sur la date du jour. */
  function exemple(site, auj = iso(new Date())) {
    const noroit = site === 'noroit', c = vide();
    c.code = noroit ? 'EXEMPLE-N' : 'EXEMPLE-C'; c.classe = 'Classe fictive';
    const nom = noroit ? 'Noroît (entreprise pédagogique)' : 'Château d’Épluches Log (entreprise pédagogique)';
    c.pistes = [
      { id: 'a', entreprise: nom, commune: 'Ville fictive', activite: noroit ? 'Plateforme de stockage grande hauteur' : 'Réception et préparation de commandes', contact: 'Accueil, service logistique', statut: 'Accord obtenu', candidature: plus(auj, -60), relance: '', entretien: plus(auj, -45), notes: 'Accord confirmé par le service.' },
      { id: 'b', entreprise: 'Magasin Fictif Nord', commune: 'Ville fictive', activite: 'Réserve et mise en rayon', contact: 'Responsable de réserve', statut: 'Candidature envoyée', candidature: plus(auj, -12), relance: plus(auj, -2), entretien: '', notes: '' }];
    c.periodes = [{ id: 'p', debut: plus(auj, -8), fin: plus(auj, 10), entreprise: nom, service: noroit ? 'Quai et stockage' : 'Réception', visite: plus(auj, 3), demarches: { convention: 'fait', liaison: 'fait', epi: 'fait', derogation: 'sans-objet', conduite: 'sans-objet', attestation: 'a-faire' } }];
    c.journal = noroit ? [
      { id: 'j1', date: plus(auj, -7), presence: 'Présent', mission: 'Découverte des allées, des travées et des niveaux de stockage.', aide: AUTO[0], codes: ['C1.1', 'C1.2.1'], preuve: 'Plan de zone complété.', tuteur: '' },
      { id: 'j2', date: plus(auj, -1), presence: 'Présent', mission: 'Contrôle de 12 palettes au quai et signalement d’un film déchiré.', aide: AUTO[1], codes: ['C1.4.1', 'C1.4.2'], preuve: 'Fiche de contrôle sans nom de client.', tuteur: 'Contrôle soigneux, vocabulaire à consolider.' }
    ] : [
      { id: 'j1', date: plus(auj, -7), presence: 'Présent', mission: 'Visite de l’entrepôt et règles de circulation.', aide: AUTO[0], codes: ['C1.1', 'C1.2.2'], preuve: 'Schéma des zones.', tuteur: '' },
      { id: 'j2', date: plus(auj, -1), presence: 'Présent', mission: 'Préparation de 8 lignes de commande au terminal.', aide: AUTO[2], codes: ['C2.2.1', 'C2.2.5'], preuve: 'Bon de préparation anonymisé.', tuteur: 'Préparation exacte, travail régulier.' }];
    c.bilan = { auto: noroit ? { 'C1.4.1': 2, 'C1.4.2': 2 } : { 'C2.2.1': 3, 'C2.2.5': 2 }, missions: noroit ? 'J’ai participé au contrôle et au rangement des palettes.' : 'J’ai préparé des commandes et suivi les sorties de stock.', appris: 'Je vérifie avant de valider.', difficultes: 'Retenir les adresses.', suite: 'M’entraîner à l’adressage.', tuteur: '' };
    return c;
  }
  return { VERSION, STATUTS, AUTO, COMPETENCES, DEMARCHES, vide, id, iso, plus, ecart, fr, mots, semaines, lire, alertes, resume, exemple };
})();
