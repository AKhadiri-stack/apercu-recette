/* Barre de gauche du tableau de bord professeur : sections à dérouler ou fermer, et pictogrammes (dessins : pictos-prof.js).
   Le tableau de bord construit lui-même ses onglets : ce module complète la barre sans déplacer ni retirer d'onglet.
   L'onglet ouvert reste visible dans une section fermée. Le choix est gardé sur cet ordinateur. */
(() => {
  'use strict';
  const CLE = 'gatl-barre-prof-fermees';
  const LIENS = { 'professeur.html': 'atelierHistorique', '3d': 'prof3d', 'securite-compte.html': 'securite', '#gatlTutoriel': 'gatlTutoriel', '#gatlTester': 'gatlTester' };
  const PILOTER = ['progression', 'gatlSeances', 'gatlImpressions', 'tracking', 'alertsPane'];
  const EXERCICES = ['gatlPresentation', 'catalogueComplet', 'catalog', 'libraryPane', 'rc8Entrepot', 'rc8Magasin', 'dstPane', 'rc8Capr', 'memosPane', 'documentsPane', 'gatlSavoirEtre'];
  const EVALUER = ['copies', 'rc9Papier', 'rc9Corrections', 'cpro', 'bilanNotes', 'bilanEleve', 'rc8Cpro', 'rc8CaprNotes', 'gatlCarnet', 'portfolioPane', 'syntheses', 'ranking'];
  const REGLER = ['codes', 'horaires', 'assist3d', 'rc8Bareme', 'rc8Atelier', 'rc8Inspection', 'rc9Suivi', 'rc8Classement', 'gatlExports', 'anciensTp'];
  const DANS_OUTILS = { gatlTutoriel: 'Tutoriel', gatlTester: 'Tester la plateforme' };
  const picto = nom => window.GATLPictosProf.svg(LIENS[nom] || nom);
  // « 🧭 Suivi de classe » : le dessin remplace l'émoji, le nom de la rubrique ne change pas.
  const sansEmoji = b => { const n = [...b.childNodes].find(x => x.nodeType === 3 && x.data.trim()); if (n) { const v = n.data.replace(/^[\s\p{Extended_Pictographic}\uFE0F\u200D]+/u, ''); if (v !== n.data) n.data = v; } };
  function habiller(b, nom) { const s = b.querySelector('svg'); if (s?.dataset.picto !== nom && !(s && s.dataset.picto === 'autre' && !window.GATLPictosProf.a(nom))) { const p = picto(nom); s ? s.replaceWith(p) : b.prepend(p); } sansEmoji(b); }
  let fermees; try { fermees = new Set([].concat(JSON.parse(localStorage.getItem(CLE) || '[]'))); } catch { fermees = new Set(); }
  const garder = () => { try { localStorage.setItem(CLE, JSON.stringify([...fermees])); } catch { /* choix gardé pour cette page seulement */ } };

  const style = document.createElement('style');
  style.textContent = `
html[data-g=portail-prof] #g-side .g-section>.g-picto,html[data-g=portail-prof] #g-side #tabs button .g-picto,html[data-g=portail-prof] #g-side .g-picto{width:28px;height:28px;flex:none;box-sizing:border-box;padding:3px;border-radius:8px;background:#fff;box-shadow:0 0 0 1px #c9dcee}
html[data-g=portail-prof] .claude-layout #g-side #tabs button{padding:5px 8px}
html[data-g=portail-prof] .teacher-hero h1{display:flex;align-items:center;gap:12px}html[data-g=portail-prof] .teacher-hero h1 .g-picto{width:46px;height:46px;flex:none;box-sizing:border-box;padding:5px;border-radius:13px;background:#fff;box-shadow:0 0 0 1px #c9dcee,0 3px 10px #12304a1a}
html[data-g=portail-prof] #g-side .g-section{display:flex;align-items:center;gap:8px;margin-top:10px;padding:8px 10px;border-radius:10px;cursor:pointer;user-select:none;font-size:.76rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--g-encre,#12304a)}
html[data-g=portail-prof] #g-side #tabs>.g-section:first-child{margin-top:0}
html[data-g=portail-prof] #g-side .g-section:hover{background:#fff}
html[data-g=portail-prof] #g-side .g-section:focus-visible{outline:3px solid var(--g-orange,#f28c28);outline-offset:1px}
html[data-g=portail-prof] #g-side .g-section>.g-picto{width:22px;height:22px;padding:0;background:none;box-shadow:none}
html[data-g=portail-prof] #g-side .g-section>.g-chevron{margin-left:auto;width:9px;height:9px;flex:none;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg) translate(-2px,-2px);transition:transform .15s}
html[data-g=portail-prof] #g-side .g-section[aria-expanded=false]>.g-chevron{transform:rotate(-45deg)}
html[data-g=portail-prof] #g-side .g-section>.g-badge{margin-left:auto;letter-spacing:0}
html[data-g=portail-prof] #g-side .g-section>.g-badge+.g-chevron{margin-left:4px}
html[data-g=portail-prof] #g-side .g-outils a{display:flex;align-items:center;gap:10px}
html[data-g=portail-prof] #g-side .g-outils .g-section{margin-top:0}
html[data-g=portail-prof] .claude-layout #g-side #tabs button:is([data-pane=gatlTutoriel],[data-pane=gatlTester]){display:none}
html[data-g=portail-prof] #g-side .g-outils a[aria-current=page]{background:var(--g-bleu,#12304a);color:#fff}
@media(min-width:901px){
  html[data-g=portail-prof] #g-side #tabs button[data-groupe]{margin-top:0}
  html[data-g=portail-prof] #g-side #tabs button[data-groupe]::before{display:none}
  html[data-g=portail-prof] .claude-layout #g-side #tabs button.g-ferme:not([aria-pressed=true]),html[data-g=portail-prof] #g-side .g-outils a.g-ferme:not([aria-current=page]){display:none}
}
@media(max-width:900px){html[data-g=portail-prof] #g-side #tabs .g-section{display:none}}
/* tableaux larges : ils défilent dans leur cadre, la page ne déborde plus en fenêtre étroite */
@media(max-width:900px){html[data-g=portail-prof] :is(#synthesePilotage,#rc8Cpro,#rc8CaprNotes,#rc8Atelier){overflow-x:auto}}
@media(prefers-reduced-motion:reduce){html[data-g=portail-prof] #g-side .g-chevron{transition:none!important}}`;

  function entete(nom) {
    const e = document.createElement('div'), t = document.createElement('span'), c = document.createElement('span');
    e.className = 'g-section'; e.dataset.section = nom; e.tabIndex = 0; e.setAttribute('role', 'button');
    t.textContent = nom; c.className = 'g-chevron'; c.setAttribute('aria-hidden', 'true'); e.append(picto(nom), t, c);
    const basculer = () => { fermees.has(nom) ? fermees.delete(nom) : fermees.add(nom); garder(); completer(); };
    e.addEventListener('click', basculer);
    e.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); basculer(); } });
    return e;
  }
  function regler(e, membres) {
    const nom = e.dataset.section, ferme = fermees.has(nom), ouvert = String(!ferme);
    if (e.getAttribute('aria-expanded') !== ouvert) { e.setAttribute('aria-expanded', ouvert); e.title = (ferme ? 'Dérouler' : 'Fermer') + ' la section ' + nom; }
    for (const m of membres) if (m.classList.contains('g-ferme') !== ferme) m.classList.toggle('g-ferme', ferme);
    // section fermée : le nombre d'alertes ou de copies en attente reste visible sur son titre
    const n = ferme ? membres.reduce((s, m) => s + (parseInt(m.querySelector('.g-badge')?.textContent, 10) || 0), 0) : 0;
    let b = e.querySelector('.g-badge');
    if (!n) b?.remove(); else { if (!b) { b = document.createElement('span'); b.className = 'g-badge'; e.querySelector('.g-chevron').before(b); } if (b.textContent !== String(n)) b.textContent = n; }
  }
  function completer() {
    const tabs = document.querySelector('#g-side #tabs'); if (!tabs) return;
    if (!style.isConnected) document.head.append(style);
    // Ordre choisi par Alix pour « Piloter », « Exercices », « Évaluer » et « Régler ». Les onglets de DANS_OUTILS restent dans la page, masqués : tous les liens vers eux marchent.
    let avant = tabs.querySelector(':scope>button[data-pane=synthesePilotage]'); const suivant = b => { let n = b.nextElementSibling; while (n?.classList.contains('g-section')) n = n.nextElementSibling; return n; };
    if (avant) for (const id of [...PILOTER, ...Object.keys(DANS_OUTILS), ...EXERCICES, ...EVALUER, ...REGLER]) { const b = tabs.querySelector(`:scope>button[data-pane=${id}]`); if (!b) continue; if (suivant(avant) !== b) avant.after(b); avant = b; }
    // Le premier onglet présent porte le titre de la rubrique.
    for (const [nom, ids] of [['Exercices', EXERCICES], ['Évaluer', EVALUER], ['Régler', REGLER]]) ids.map(id => tabs.querySelector(`:scope>button[data-pane=${id}]`)).filter(Boolean).forEach((b, k) => { if (k) { if (b.dataset.groupe) delete b.dataset.groupe; } else if (b.dataset.groupe !== nom) b.dataset.groupe = nom; });
    let actif = null;
    for (const b of tabs.querySelectorAll(':scope>button[data-pane]')) { habiller(b, b.dataset.pane); if (b.getAttribute('aria-pressed') === 'true') actif = b.dataset.pane; }
    const h1 = document.querySelector('.teacher-hero h1'); if (h1 && actif) habiller(h1, actif);
    let e = null, membres = []; const vus = new Set();
    const finir = () => { if (e) regler(e, membres); };
    for (const b of [...tabs.querySelectorAll(':scope>button')]) {
      if (b.dataset.groupe) {
        finir(); const nom = b.dataset.groupe; membres = []; vus.add(nom);
        e = [...tabs.querySelectorAll(':scope>.g-section')].find(x => x.dataset.section === nom) || entete(nom);
        if (b.previousElementSibling !== e) b.before(e);
      }
      if (e) membres.push(b);
    }
    finir(); tabs.querySelectorAll(':scope>.g-section').forEach(x => { if (!vus.has(x.dataset.section)) x.remove(); });
    const outils = document.querySelector('#g-side .g-outils');
    if (outils) {
      let t = outils.querySelector('.g-section'); if (!t) { t = entete('Outils'); const b = outils.querySelector(':scope>b'); b ? b.replaceWith(t) : outils.prepend(t); }
      if (!outils.querySelector('a[href="securite-compte.html"]')) { const a = document.createElement('a'); a.href = 'securite-compte.html'; a.textContent = 'Sécurité du compte'; outils.append(a); }
      let place = t;
      for (const [id, nom] of Object.entries(DANS_OUTILS)) {
        const onglet = () => document.querySelector(`#g-side #tabs>button[data-pane=${id}]`); let l = outils.querySelector(`a[href="#${id}"]`); if (!l && !onglet()) continue;
        if (!l) { l = document.createElement('a'); l.href = '#' + id; l.textContent = nom; l.addEventListener('click', ev => { ev.preventDefault(); onglet()?.click(); }); place.after(l); }
        if ((l.getAttribute('aria-current') === 'page') !== (actif === id)) actif === id ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current');
        place = l;
      }
      const liens = [...outils.querySelectorAll('a')];
      for (const a of liens) habiller(a, LIENS[/3d/i.test(a.getAttribute('href')) ? '3d' : a.getAttribute('href')] || 'autre');
      regler(t, liens);
    }
  }
  let prevu = false;
  new MutationObserver(() => { if (prevu) return; prevu = true; setTimeout(() => { prevu = false; completer(); }, 60); }).observe(document, { childList: true, subtree: true });
  completer();
})();
