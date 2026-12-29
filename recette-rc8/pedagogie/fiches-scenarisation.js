'use strict';
/* Page professeur : rassemble la scénarisation des dossiers, des missions 3D, des modules et des situations. Lecture seule. */
(async () => {
  const S = window.GATLScenario, $ = id => document.getElementById(id), DEUX = Object.values(S.SITES).join(' ou ');
  const el = (n, t) => { const e = document.createElement(n); if (t != null) e.textContent = t; return e; };
  const deFiche = (famille, f) => ({ famille, id: f.id, titre: f.titre, niveau: f.niveau, duree: f.duree, champs: [
    ['Contexte professionnel', f.contexte], ['Entreprise', f.entreprise || DEUX + ', au choix'], ['Rôle de l’élève', f.role], ['Objectif', f.objectifs?.length ? f.objectifs : f.objectif],
    ['Consignes', f.consignes ? f.consignes + ' parties avec consigne' : ''], ['Documents', f.documents], ['Étapes', f.etapes], ['Compétences', (f.codes || []).join(' · ')],
    ['Critères de réussite', f.criteres.map(c => Array.isArray(c) ? c.filter(Boolean).join(' : ') : c)], ['Barème', f.bareme], ['Production attendue', f.preuve], ['Corrigé', f.corrige || 'Dans le tableau de bord professeur'],
    ['Erreurs fréquentes', f.pieges], ['Remédiation', f.reprise ? 'Module « ' + f.reprise.titre + ' »' : ''], ['Durée', f.duree ? 'environ ' + f.duree + ' min' : ''], ['Niveau', f.niveau]] });
  const L = [], manques = [], lire = async u => { const r = await fetch(u); if (!r.ok) throw Error(u); return r.text(); };

  await Promise.all(Array.from({ length: 73 }, async (_, i) => {
    const n = String(i + 1).padStart(2, '0');
    try { const d = new DOMParser().parseFromString(await lire(`../logistique/cel-log-${n}.html`), 'text/html'); L.push(deFiche('Dossiers logistiques', S.fiche(JSON.parse(d.getElementById('bank-content').textContent)))); } catch { manques.push('CEL-LOG-' + n); }
  }));
  try {
    const d = new DOMParser().parseFromString(await lire('../demo-chateau-3d/entrepot-v34-portail.html'), 'text/html'), P = JSON.parse(d.getElementById('cel-package').textContent);
    for (const [k, m] of Object.entries(P.data)) if (/^data\/missions\//.test(k)) L.push(deFiche('Missions Château d’Épluches', S.fiche(m)));
    // Cas du quai : la fiche vient du module que joue l'élève, pas d'une copie.
    const u = URL.createObjectURL(new Blob([P.modules['@cel/js/casquai3d.js']], { type: 'text/javascript' })), Q = await import(u); URL.revokeObjectURL(u);
    for (const id of Object.keys(Q.CAS_QUAI)) L.push(deFiche('Simulations 3D au quai', { ...Q.ficheCas(id), entreprise: DEUX + ', au choix' }));
    // Exercices notés de conduite : rampe, temps imparti, gerbeur. Même principe, même source que l'élève.
    const v = URL.createObjectURL(new Blob([P.modules['@cel/js/exosconduite3d.js']], { type: 'text/javascript' })), X = await import(v); URL.revokeObjectURL(v);
    for (const id of Object.keys(X.EXOS)) L.push(deFiche('Conduite 3D · rampe, temps et gerbeur', { ...X.ficheExo(id), entreprise: DEUX + ', au choix' }));
  } catch { manques.push('missions 3D'); }
  for (const [id, m] of Object.entries(S.MODULES)) L.push(deFiche(m.entreprise ? 'CAP R · relation client' : 'Modules d’entraînement', { ...m, id, titre: S.titreModule(id),
    contexte: m.contexte.replace('@', DEUX), consignes: 1, documents: ['Données affichées à l’écran, renouvelées à chaque série'], etapes: ['Lire la situation', 'Répondre', 'Vérifier et corriger'], bareme: 'Note sur 20 calculée par le module', corrige: 'Affiché après vérification',
    niveau: ['', 'Découverte', 'Application', 'Approfondissement'][m.niveau], reprise: S.lien(m.reprise) }));
  for (const s of window.GATL_SITUATIONS(S.site())) L.push(deFiche('Situations professionnelles', { id: s.id, titre: s.titre, contexte: s.contexte, role: s.role, objectif: s.objectif, consignes: s.q.length, documents: s.docs.map(x => x[0]), etapes: s.q.map(q => q.l), codes: s.codes,
    criteres: [s.objectif], bareme: s.q.reduce((t, q) => t + q.p, 0) + ' points', preuve: 'Réponses et écrit professionnel', corrige: 'Affiché après la réponse', pieges: s.q.map(q => q.erreur).filter(Boolean), reprise: { titre: 'Situations professionnelles, nouvel essai' }, duree: s.duree, niveau: s.niveau }));

  L.sort((a, b) => a.famille.localeCompare(b.famille, 'fr') || a.id.localeCompare(b.id, 'fr'));
  const remplir = (id, tous, vals) => { $(id).append(new Option(tous, ''), ...[...new Set(vals)].filter(Boolean).map(v => new Option(v, v))); };
  remplir('famille', 'Toutes', L.map(x => x.famille)); remplir('niveau', 'Tous', L.map(x => x.niveau));
  const vide = v => v == null || v === '' || (Array.isArray(v) && !v.length), plat = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const incompletes = L.filter(x => x.champs.some(c => vide(c[1])));
  function montrer() {
    const q = plat($('cherche').value), R = L.filter(x => (!$('famille').value || x.famille === $('famille').value) && (!$('niveau').value || x.niveau === $('niveau').value) && (!q || plat(JSON.stringify([x.titre, x.id, x.champs])).includes(q)));
    $('etat').textContent = `${R.length} fiche(s) sur ${L.length}. ` + (incompletes.length ? `${incompletes.length} fiche(s) à compléter.` : 'Toutes les rubriques sont remplies.') + (manques.length ? ' Non lus : ' + manques.join(', ') + '.' : '');
    $('liste').replaceChildren(...R.map(x => {
      const d = el('details'), s = el('summary', x.titre), dl = el('dl'); s.append(el('small', [x.famille, x.id, x.niveau, x.duree && x.duree + ' min'].filter(Boolean).join(' · ')));
      for (const [k, v] of x.champs) { const dd = el('dd'); if (vide(v)) { dd.textContent = 'À compléter'; dd.className = 'absent'; } else if (Array.isArray(v)) { const u = el('ul'); v.forEach(t => u.append(el('li', t))); dd.append(u); } else dd.textContent = v; dl.append(el('dt', k), dd); }
      d.append(s, dl); return d;
    }));
  }
  for (const id of ['cherche', 'famille', 'niveau']) $(id).addEventListener('input', montrer);
  $('imprimer').addEventListener('click', () => { if (!document.querySelector('#liste details[open]')) { $('etat').textContent = 'Ouvre d’abord au moins une fiche.'; return; } print(); });
  montrer();
})();
