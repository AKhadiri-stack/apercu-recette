'use strict';
/* Planning hebdomadaire relié à la progression annuelle (memos-base.js). Calcul pur : ne publie rien.
   Trois modes : automatique (sélection acceptée d'office), semi-automatique (chaque activité à valider, par défaut), manuel (aucune proposition).
   Dans les trois modes, l'ouverture aux élèves reste un geste du professeur, après aperçu. */
window.GATLPlanning = (() => {
  const S = window.GATLSuiviCommun, JOUR = 864e5, MODES = { auto: 'Automatique', semi: 'Semi-automatique (à valider)', manuel: 'Manuel' };
  const midi = d => new Date(d + 'T12:00:00');
  const lundi = d => { const x = midi(d); return S.plus(d, -((x.getDay() + 6) % 7)); };
  function feries(an) {                                                       // jours fériés de métropole, Pâques par la méthode de Meeus
    const a = an % 19, b = Math.floor(an / 100), c = an % 100, d = b >> 2, e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
    const p = `${an}-${String(Math.floor(n / 31)).padStart(2, '0')}-${String(n % 31 + 1).padStart(2, '0')}`;
    return new Set([`${an}-01-01`, S.plus(p, 1), `${an}-05-01`, `${an}-05-08`, S.plus(p, 39), S.plus(p, 50), `${an}-07-14`, `${an}-08-15`, `${an}-11-01`, `${an}-11-11`, `${an}-12-25`]);
  }
  const ferie = d => feries(Number(d.slice(0, 4))).has(d);
  function ouvre(d) { while ([0, 6].includes(midi(d).getDay()) || ferie(d)) d = S.plus(d, 1); return d; }
  function limite(d) { while ([0, 6].includes(midi(d).getDay()) || ferie(d)) d = S.plus(d, -1); return d; }
  function semaine(base, classe, debut) {
    const fin = S.plus(debut, 4), seqs = (base.sequences || []).filter(s => { const p = base.plan?.[classe]?.[s.id]; return p && p[0] <= fin && p[1] >= debut; });
    const codes = [...new Set(seqs.flatMap(s => (base.memos || []).filter(m => m.seq === s.id).flatMap(m => m.codes)))].filter(c => /^C[1-4]/.test(c));
    return { debut, fin, seqs, codes, feries: [0, 1, 2, 3, 4].map(n => S.plus(debut, n)).filter(ferie) };
  }
  const semaines = (base, classe) => { const P = Object.values(base.plan?.[classe] || {}); if (!P.length) return []; const L = [], fin = P.map(p => p[1]).sort().at(-1); for (let d = lundi(P.map(p => p[0]).sort()[0]); d <= fin; d = S.plus(d, 7)) L.push(d); return L; };
  /* eleves : [{id}] · B : bilan · faites : Map élève → Set d'activités · absents : élèves à ne pas compter cette semaine */
  function proposer({ base, classe, debut, eleves, B, activites, faites = new Map(), absents = [], mode = 'semi', deja = [] }) {
    if (mode === 'manuel') return [];
    const w = semaine(base, classe, debut); if (!w.seqs.length) return [];
    const la = eleves.filter(e => !absents.includes(e.id)), maitrise = c => la.length > 0 && la.filter(e => B[e.id]?.[c]?.fiable && B[e.id][c].niveau >= 3).length / la.length >= .7;
    const utiles = w.codes.filter(c => !maitrise(c)), pris = new Set(deja.map(x => x.id)), L = [], statut = mode === 'auto' ? 'valide' : 'propose';
    const toutes = new Set(activites.filter(a => la.length && la.every(e => faites.get(e.id)?.has(a.id))).map(a => a.id));
    const mettre = (a, codes, pour, motif) => { if (pris.has(a.id) || !la.length) return; pris.add(a.id); L.push({ id: a.id, titre: a.titre, codes, pour, motif, ouvre: ouvre(debut), limite: limite(w.fin), statut }); };
    for (const { a, codes } of S.conseils(utiles, activites, new Set([...toutes, ...pris]), 3)) mettre(a, codes, 'classe', 'Objectif de la semaine : ' + w.seqs.map(s => s.titre).join(' ; '));
    // Remédiation : une activité par compétence fragile de la semaine, réservée aux élèves concernés.
    const passees = [...new Set((base.sequences || []).filter(s => base.plan[classe]?.[s.id]?.[1] < debut).flatMap(s => (base.memos || []).filter(m => m.seq === s.id).flatMap(m => m.codes)))];
    for (const c of [...w.codes, ...passees]) {
      if (L.filter(x => x.pour !== 'classe').length >= 2) break;
      const qui = la.filter(e => B[e.id]?.[c]?.preuves.length && B[e.id][c].niveau <= 2); if (!qui.length) continue;
      const r = S.conseils([c], activites, new Set([...pris, ...activites.filter(a => qui.every(e => faites.get(e.id)?.has(a.id))).map(a => a.id)]), 1)[0]; if (r) mettre(r.a, r.codes, qui.map(e => e.id), 'Remédiation');
    }
    return L;
  }
  return { MODES, lundi, ferie, ouvre, limite, semaine, semaines, proposer };
})();
