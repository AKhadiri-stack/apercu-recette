/* Comp�tences d'une mission : certaines missions les stockent en cha�nes ("C1.4.1"),
   d'autres en objets ({ref:"AGO-P1", evaluated:true}). Tout affichage qui les concat�ne
   directement produit � [object Object] �. Ce module ram�ne les deux formes � un code,
   sans rien perdre : l'objet d'origine reste accessible par refObjet().
   RC9 � corrige le d�faut relev� le 23/12 dans le formulaire de correction. */
(function () {
  const codeDe = (v) => {
    if (v == null) return '';
    if (typeof v === 'string') return v.trim();
    if (typeof v === 'object') return String(v.ref || v.code || v.competence || v.id || v.label || '').trim();
    return String(v).trim();
  };
  const liste = (value) => (Array.isArray(value) ? value : value ? [value] : [])
    .map(codeDe).filter(Boolean);
  // Retrouve l'entr�e d'origine (objet ou cha�ne) correspondant � un code, pour ne rien perdre.
  const refObjet = (value, code) => (Array.isArray(value) ? value : []).find(v => codeDe(v) === code) ?? code;
  window.GATLCompetences = { codeDe, liste, refObjet };
})();

