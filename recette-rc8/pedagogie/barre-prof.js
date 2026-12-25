/* Barre de gauche du tableau de bord professeur : sections à dérouler ou fermer, et pictogrammes manquants.
   Le tableau de bord construit lui-même ses onglets : ce module complète la barre sans déplacer ni retirer d'onglet.
   L'onglet ouvert reste visible dans une section fermée. Le choix est gardé sur cet ordinateur. */
(() => {
  'use strict';
  const CLE = 'gatl-barre-prof-fermees';
  const TRACES = {
    // onglets sans pictogramme
    rc8Capr: 'M4 4h11v8H9l-3 3v-3H4zM18 9h2v8h-2v3l-3-3h-4v-2', rc8Entrepot: 'M3 21V9l9-5 9 5v12M7 21v-8h10v8M7 17h10M12 13v8',
    rc8Magasin: 'M4 10v11h16V10M3 10l2-6h14l2 6zM9 10V4M15 10V4M10 21v-6h4v6', rc8Bareme: 'M12 3v18M8 21h8M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z',
    // sections
    Piloter: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M15.5 8.5l-2 5-5 2 2-5z', Exercices: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', Évaluer: 'M5 4h14v17H5zM9 4V2h6v2M8.5 13l2.5 2.5 4.5-5',
    Régler: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4', Outils: 'M14.5 6.5a4 4 0 0 1 5-3l-2.5 2.5 1 2 2 1L22 6.5a4 4 0 0 1-5.5 4.5L8 20a2.1 2.1 0 0 1-3-3l8.5-8.5a4 4 0 0 1 1-2',
    // liens de la section Outils
    'professeur.html': 'M4 4h10v16H4zM14 8h6v12h-6M7 8h4M7 12h4', '3d': 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9', autre: 'M12 5v14M5 12h14'
  };
  const NS = 'http://www.w3.org/2000/svg';
  function picto(nom) {
    const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'g-picto');
    p.setAttribute('d', TRACES[nom] || TRACES.autre);
    for (const [k, v] of [['fill', 'none'], ['stroke', 'currentColor'], ['stroke-width', '1.9'], ['stroke-linecap', 'round'], ['stroke-linejoin', 'round']]) p.setAttribute(k, v);
    s.append(p); return s;
  }
  let fermees; try { fermees = new Set([].concat(JSON.parse(localStorage.getItem(CLE) || '[]'))); } catch { fermees = new Set(); }
  const garder = () => { try { localStorage.setItem(CLE, JSON.stringify([...fermees])); } catch { /* choix gardé pour cette page seulement */ } };

  const style = document.createElement('style');
  style.textContent = `
html[data-g=portail-prof] #g-side .g-picto{width:18px;height:18px;flex:none}
html[data-g=portail-prof] #g-side .g-section{display:flex;align-items:center;gap:8px;margin-top:10px;padding:8px 10px;border-radius:10px;cursor:pointer;user-select:none;font-size:.76rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--g-encre,#12304a)}
html[data-g=portail-prof] #g-side #tabs>.g-section:first-child{margin-top:0}
html[data-g=portail-prof] #g-side .g-section:hover{background:#fff}
html[data-g=portail-prof] #g-side .g-section:focus-visible{outline:3px solid var(--g-orange,#f28c28);outline-offset:1px}
html[data-g=portail-prof] #g-side .g-section>.g-picto{color:#b45309}
html[data-g=portail-prof] #g-side .g-section>.g-chevron{margin-left:auto;width:9px;height:9px;flex:none;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg) translate(-2px,-2px);transition:transform .15s}
html[data-g=portail-prof] #g-side .g-section[aria-expanded=false]>.g-chevron{transform:rotate(-45deg)}
html[data-g=portail-prof] #g-side .g-section>.g-badge{margin-left:auto;letter-spacing:0}
html[data-g=portail-prof] #g-side .g-section>.g-badge+.g-chevron{margin-left:4px}
html[data-g=portail-prof] #g-side .g-outils a{display:flex;align-items:center;gap:10px}
html[data-g=portail-prof] #g-side .g-outils .g-section{margin-top:0}
@media(min-width:901px){
  html[data-g=portail-prof] #g-side #tabs button[data-groupe]{margin-top:0}
  html[data-g=portail-prof] #g-side #tabs button[data-groupe]::before{display:none}
  html[data-g=portail-prof] .claude-layout #g-side #tabs button.g-ferme:not([aria-pressed=true]),html[data-g=portail-prof] #g-side .g-outils a.g-ferme{display:none}
}
@media(max-width:900px){html[data-g=portail-prof] #g-side #tabs .g-section{display:none}}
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
    for (const b of tabs.querySelectorAll(':scope>button[data-pane]')) if (TRACES[b.dataset.pane] && !b.querySelector('svg')) b.prepend(picto(b.dataset.pane));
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
      const liens = [...outils.querySelectorAll('a')];
      for (const a of liens) if (!a.querySelector('svg')) a.prepend(picto(/3d/i.test(a.getAttribute('href')) ? '3d' : a.getAttribute('href')));
      regler(t, liens);
    }
  }
  let prevu = false;
  new MutationObserver(() => { if (prevu) return; prevu = true; setTimeout(() => { prevu = false; completer(); }, 60); }).observe(document, { childList: true, subtree: true });
  completer();
})();
