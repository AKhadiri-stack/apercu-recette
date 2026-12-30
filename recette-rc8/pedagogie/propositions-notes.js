'use strict';
/* 30/12/2026 · Propositions de notes issues des brouillons.
   Une proposition (« brouillon-evalue ») ou une mention « non rendu » n'est JAMAIS une note officielle :
   elle sort du champ « score » et passe dans « proposition », pour ne compter ni dans les moyennes officielles,
   ni dans les suggestions CPRO, ni dans les exports de notes. Après l'enregistrement par le professeur,
   le serveur renvoie « proposition-validee » : la note redevient une note officielle ordinaire. */
window.GATLPropositions = (() => {
  const nb = v => Number(v).toLocaleString('fr-FR', { maximumFractionDigits: 2 });
  const jour = d => d ? new Date(d).toLocaleDateString('fr-FR') : '';
  // « proposition-copie » (audit final) : proposition importée sur une copie remise, jamais enregistrée par le professeur.
  const ATTENTE = new Set(['brouillon-evalue', 'proposition-copie', 'non-rendu']);
  function separer(liste) {
    if (!Array.isArray(liste)) return liste;
    return liste.map(g => {
      if (!ATTENTE.has(g?.based_on)) return g;
      const rendu = g.based_on !== 'non-rendu' && g.score != null;
      return { ...g, score: null, proposition: { score: rendu ? Number(g.score) : null, max: Number(g.max) || 20, nonRendu: !rendu, copie: g.based_on === 'proposition-copie', at: g.at } };
    });
  }
  function texte(g) {
    const p = g?.proposition;
    if (!p) return '';
    return p.nonRendu ? 'Travail non rendu · aucune note' : `${p.copie ? 'Proposition sur la copie remise le' : 'Brouillon du'} ${jour(p.at)} : ${nb(p.score)} / ${nb(p.max)}, à vérifier`;
  }
  function avis(g) { const t = texte(g); return [t, g?.comment || ''].filter(Boolean).join(' · '); }
  const ORIGINES = { 'proposition-validee': 'Proposition validée', 'brouillon-evalue': 'Proposition sur brouillon (non officielle)', 'proposition-copie': 'Proposition sur copie (non officielle)', 'non-rendu': 'Travail non rendu', 'copie papier': 'Copie papier', copie: 'Copie en ligne' };
  return { separer, texte, avis, origine: b => ORIGINES[b] || 'Saisie' };
})();
