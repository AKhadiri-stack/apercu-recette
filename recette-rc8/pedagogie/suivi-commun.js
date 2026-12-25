'use strict';
/* Calculs communs à « Ma progression » (élève) et au « Suivi de classe » (professeur).
   Règle de niveau : la même que le Bilan CPro (moyenne des trois dernières preuves notées, seuils 35 / 60 / 85 %).
   La décision du professeur remplace toujours la proposition. */
window.GATLSuiviCommun = (() => {
  const JOUR = 864e5, C = () => window.CPRO || {};
  const LIVRET = ['Non évaluée', 'Non maîtrisée', 'Insuffisamment maîtrisée', 'Maîtrisée', 'Bien maîtrisée'];
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const plus = (date, n) => { const d = new Date(date + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); };
  const moyenne = L => L.length ? L.reduce((s, x) => s + x, 0) / L.length : null;
  const niveau = p => p == null ? 0 : p >= 85 ? 4 : p >= 60 ? 3 : p >= 35 ? 2 : 1;

  /* preuves : { e élève, c compétence, r activité, t titre, d date, p/m points, n niveau, s source, a autonomie } */
  function bilan(preuves) {
    const B = {};
    for (const x of preuves || []) {
      const c = ((B[x.e] ??= {})[x.c] ??= { preuves: [], attente: 0, valide: null });
      if (x.s === 'a_evaluer') { c.attente++; continue; }
      const pct = x.m > 0 && x.p != null ? Math.max(0, Math.min(100, x.p / x.m * 100)) : x.n ? ({ 1: 20, 2: 47, 3: 72, 4: 95 })[x.n] : null;
      if (pct == null) continue;
      c.preuves.push({ ...x, pct });
      if (x.s === 'evaluation:prof' && (!c.valide || x.d > c.valide.d)) c.valide = { n: x.n, d: x.d };
    }
    for (const e of Object.values(B)) for (const c of Object.values(e)) {
      c.preuves.sort((a, b) => a.d < b.d ? -1 : 1);
      const L = c.preuves, avant = moyenne(L.slice(-6, -3).map(x => x.pct));
      c.pct = moyenne(L.slice(-3).map(x => x.pct)); c.niveau = c.valide?.n ?? niveau(c.pct);
      c.situations = new Set(L.map(x => x.r || x.t)).size;
      c.fiable = !!c.valide || c.situations >= 2;               // une seule activité ne suffit pas pour conclure
      c.tendance = avant == null ? null : Math.round(c.pct - avant);
      c.autonomie = L.map(x => x.a).filter(Boolean).at(-1) || null;
    }
    return B;
  }
  /* Synthèse d'un élève : aide à la décision, jamais un jugement. */
  function profil(b = {}, auj = iso(new Date())) {
    const codes = Object.keys(b).filter(c => b[c].preuves.length), toutes = codes.flatMap(c => b[c].preuves);
    const der = toutes.map(x => String(x.d).slice(0, 10)).sort().at(-1) || null;
    const tri = f => codes.filter(f).sort((x, y) => b[x].pct - b[y].pct);
    const recent = moyenne(toutes.filter(x => String(x.d).slice(0, 10) > plus(auj, -42)).map(x => x.pct)), ancien = moyenne(toutes.filter(x => String(x.d).slice(0, 10) <= plus(auj, -42)).map(x => x.pct));
    return {
      codes, forts: tri(c => b[c].niveau >= 3 && b[c].fiable).reverse(), fragiles: tri(c => b[c].niveau <= 2), aConfirmer: tri(c => !b[c].fiable),
      attente: Object.values(b).reduce((s, c) => s + c.attente, 0), derniere: der,
      inactif: !der || new Date(auj) - new Date(der) > 21 * JOUR, progres: recent != null && ancien != null ? Math.round(recent - ancien) : null,
      autonomie: toutes.sort((x, y) => x.d < y.d ? -1 : 1).map(x => x.a).filter(Boolean).at(-1) || null
    };
  }
  const codesDe = a => (C().IDS?.[a.id]?.c || a.cpro || a.competences || []).map(c => typeof c === 'string' ? c : c?.ref || c?.code || '').filter(c => /^C[1-4]\.\d/.test(c));
  /* Activités conseillées : d'abord celles qui travaillent les codes demandés, jamais celles déjà faites. */
  function conseils(codes, activites, faites = new Set(), max = 3) {
    return activites.filter(a => !faites.has(a.id)).map(a => { const v = codesDe(a).filter(c => codes.includes(c)); return { a, codes: v, rang: v.length ? codes.indexOf(v[0]) : 99, taille: codesDe(a).length }; })
      .filter(x => x.codes.length).sort((x, y) => x.rang - y.rang || y.codes.length - x.codes.length || x.taille - y.taille).slice(0, max);
  }
  return { LIVRET, iso, plus, moyenne, niveau, bilan, profil, codesDe, conseils };
})();
