'use strict';
/* Dossier PFMP : ce qui est commun aux pages (recherche, CV et lettre, entretien, carnet, dossier de prévention).
   Tout reste dans le navigateur (localStorage, clés « gatl-pfmp-… ») : aucun envoi réseau, ni Pronote ni CPro.
   La clé historique « gatl-pfmp-2027-v1 » de la page de recherche garde son format. */
(() => {
  if (window.GATLPfmp) return;
  const PREFIXE = 'gatl-pfmp-';
  const duDossier = k => k.startsWith(PREFIXE) || k === 'gatl-carnet-pfmp-v1'; // le carnet d'échéances fait partie du dossier : téléchargé, repris et effacé avec lui
  const PAGES = [['PFMP-Trouver-un-stage-2027.html', 'Ma recherche'], ['PFMP-CV-Lettre-Fiche-guidee.html', 'CV et lettre'],
    ['PFMP-Entretien-blanc-Grille.html', 'Entretien blanc'], ['PFMP-Carnet.html', 'Mon carnet'], ['PFMP-Dossier-prevention.html', 'Dossier prévention'], ['PFMP-Carnet-de-suivi.html', 'Échéances et remise']];
  const el = (t, x, c) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; };
  const bouton = (t, f) => { const b = el('button', t); b.type = 'button'; b.onclick = f; return b; };
  const lire = (cle, defaut = {}) => { try { const v = JSON.parse(localStorage.getItem(PREFIXE + cle)); return v && typeof v === 'object' ? v : defaut; } catch { return defaut; } };
  const ecrire = (cle, v) => { try { localStorage.setItem(PREFIXE + cle, JSON.stringify(v)); dire(''); return true; } catch { dire('Sauvegarde impossible sur cet appareil. Télécharge ton dossier ou imprime-le avant de fermer.'); return false; } };
  const jour = d => /^\d{4}-\d\d-\d\d$/.test(d || '') ? d.split('-').reverse().join('/') : (d || '');
  const aujourdhui = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' });

  const style = el('style'); style.textContent = `
  .pfmp-nav{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 14px}
  .pfmp-nav a{padding:8px 14px;border-radius:999px;background:#fff;border:1px solid #b9cfe3;color:#145c9e;font-weight:700;text-decoration:none}
  .pfmp-nav a[aria-current]{background:#145c9e;color:#fff;border-color:#145c9e}
  .pfmp-outils{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.pfmp-outils button.leger{background:#fff;color:#145c9e;border:1px solid #b9cfe3}
  .pfmp-alerte{color:#8a2b00;font-weight:700;margin:6px 0}.pfmp-alerte:empty{display:none}
  .pfmp-ligne{border:1px solid #c9dada;border-radius:10px;padding:12px;margin:10px 0;background:#fff}
  .pfmp-retard{border-left:5px solid #b65200}
  .pfmp-feuille{display:none}
  @media print{
    @page{size:A4;margin:14mm}
    .pfmp-nav,.pfmp-outils,.pfmp-alerte{display:none!important}
    body.pfmp-impression{background:#fff!important;padding:0!important}
    body.pfmp-impression>*:not(.pfmp-feuille){display:none!important}
    body.pfmp-impression>.pfmp-feuille{display:block;color:#111;font:11pt/1.45 "Segoe UI",Arial,sans-serif}
    .pfmp-feuille h1{font-size:19pt;margin:0 0 2mm;color:#102b48}.pfmp-feuille h2{font-size:12.5pt;margin:5mm 0 1.5mm;padding-bottom:1mm;border-bottom:1.5px solid #f07628;color:#102b48;break-after:avoid}
    .pfmp-feuille p{margin:0 0 2mm;white-space:pre-wrap;overflow-wrap:anywhere;orphans:3;widows:3}
    .pfmp-feuille table{width:100%;table-layout:fixed;border-collapse:collapse;font-size:9.5pt;margin:0 0 3mm}.pfmp-feuille th,.pfmp-feuille td{border:1px solid #8fa3b5;padding:1.5mm 2mm;text-align:left;vertical-align:top;overflow-wrap:break-word;white-space:pre-wrap}
    .pfmp-feuille .c6 th:nth-child(1){width:12%}.pfmp-feuille .c6 th:nth-child(2){width:26%}.pfmp-feuille .c6 th:nth-child(4){width:12%}
    .pfmp-feuille th{background:#eef4fa!important}.pfmp-feuille tr{break-inside:avoid}.pfmp-feuille thead{display:table-header-group}
    .pfmp-feuille .droite{text-align:right}.pfmp-feuille .espace{margin-top:8mm}
  }`;
  document.head.append(style);

  let alerte = null;
  const dire = t => { if (alerte) alerte.textContent = t; };

  /** Imprime uniquement les blocs fournis : [balise, texte, classe] ou élément. L'élève choisit « Enregistrer en PDF ». */
  function imprimer(titre, blocs) {
    document.querySelector('.pfmp-feuille')?.remove();
    const f = el('div', null, 'pfmp-feuille');
    for (const b of blocs) if (b) f.append(b instanceof Node ? b : el(...b));
    document.body.append(f);
    const avant = document.title; document.title = titre; document.body.classList.add('pfmp-impression');
    const fin = () => { document.body.classList.remove('pfmp-impression'); document.title = avant; };
    addEventListener('afterprint', fin, { once: true });
    window.print();
  }
  const tableau = (entetes, lignes) => { const t = el('table', null, 'c' + entetes.length), h = el('thead'), b = el('tbody'), tr = el('tr'); for (const x of entetes) tr.append(el('th', x)); h.append(tr);
    for (const l of lignes) { const r = el('tr'); for (const x of l) r.append(el('td', x || '')); b.append(r); } t.append(h, b); return t; };

  const cles = () => Object.keys(localStorage).filter(duDossier);
  function telecharger(nom, texte, type) { const u = URL.createObjectURL(new Blob([texte], { type })), a = el('a'); a.href = u; a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); }
  function exporter() { telecharger('Mon-dossier-PFMP.json', JSON.stringify({ format: 'gatl-pfmp', version: 1, date: aujourdhui(), donnees: Object.fromEntries(cles().map(k => [k, localStorage.getItem(k)])) }, null, 1), 'application/json'); }
  async function importer(fichier) {
    try {
      const x = JSON.parse(await fichier.text()), L = Object.entries(x?.donnees || {}).filter(([k, v]) => duDossier(k) && typeof v === 'string');
      if (x?.format !== 'gatl-pfmp' || !L.length) throw 0;
      for (const [, v] of L) JSON.parse(v);
      if (cles().length && !confirm('Reprendre ce dossier ? Il remplace le dossier PFMP présent sur cet ordinateur.')) return;
      for (const [k, v] of L) localStorage.setItem(k, v);
      quitter = true; location.reload();
    } catch { dire('Ce fichier n’est pas un dossier PFMP lisible. Rien n’a été modifié.'); }
  }
  let quitter = false;                       // après un effacement ou une reprise, ne pas réenregistrer l'ancienne page

  function installer() {
    const main = document.querySelector('main'), ici = decodeURIComponent(location.pathname.split('/').pop());
    const nav = el('nav', null, 'pfmp-nav'); nav.setAttribute('aria-label', 'Mon dossier PFMP');
    for (const [h, t] of PAGES) { const a = el('a', t); a.href = h; if (h === ici) a.setAttribute('aria-current', 'page'); nav.append(a); }
    const outils = el('div', null, 'pfmp-outils'), f = el('input'); f.type = 'file'; f.accept = '.json,application/json'; f.hidden = true; f.setAttribute('aria-label', 'Fichier de mon dossier PFMP');
    f.onchange = () => { if (f.files[0]) importer(f.files[0]); f.value = ''; };
    outils.append(bouton('Télécharger mon dossier', exporter), bouton('Reprendre mon dossier', () => f.click()),
      bouton('Effacer mon dossier de cet ordinateur', () => { if (!confirm('Effacer ta recherche, ton CV, ta lettre, ton entretien, ton carnet et ton dossier de prévention de cet ordinateur ? Télécharge d’abord ton dossier si tu veux le garder.')) return; quitter = true; cles().forEach(k => localStorage.removeItem(k)); location.reload(); }), f);
    outils.querySelectorAll('button').forEach(b => b.classList.add('leger'));
    alerte = el('p', '', 'pfmp-alerte'); alerte.setAttribute('role', 'alert');
    main.prepend(nav);
    main.querySelector('header')?.append(el('p', 'Ton dossier reste sur cet ordinateur et n’est envoyé à personne. Sur un ordinateur du lycée, télécharge-le puis efface-le avant de partir.', 'muted screen'), outils, alerte);
  }

  /** Enregistre tous les champs d'une page sans identifiant propre (CV, entretien). */
  function sauverPage(cle) {
    const champs = [...document.querySelectorAll('main input:not([type=file]),main textarea,main select')].filter(c => !c.closest('.pfmp-outils')), vus = {};
    const nom = c => { const t = (c.getAttribute('aria-label') || [...(c.closest('label')?.childNodes || [])].filter(n => n.nodeType === 3).map(n => n.data).join(' ') || c.id || 'champ').trim().toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').slice(0, 60); vus[t] = (vus[t] || 0) + 1; return vus[t] > 1 ? t + '-' + vus[t] : t; };
    const liste = champs.map(c => [nom(c), c]), garde = lire(cle);
    for (const [n, c] of liste) if (n in garde) c.type === 'checkbox' ? c.checked = garde[n] === true : c.value = garde[n];
    const sauver = () => { if (!quitter) ecrire(cle, { ...garde, ...Object.fromEntries(liste.map(([n, c]) => [n, c.type === 'checkbox' ? c.checked : c.value])) }); };
    document.addEventListener('input', sauver); document.addEventListener('change', sauver);
  }

  /** Liste de fiches répétables (journal des échanges, journées du carnet). champs : [clé, libellé, type, options]. */
  function fiches(hote, L, champs, { ajouter, titre, neuf = {}, change, retard }) {
    const dessiner = () => {
      hote.replaceChildren();
      L.forEach((x, i) => {
        const c = el('article', null, 'pfmp-ligne' + (retard?.(x) ? ' pfmp-retard' : '')), g = el('div', null, 'fields');
        c.append(el('strong', titre(x, i)));
        for (const [k, t, type, options] of champs) {
          const l = el('label', t), e = el(type === 'texte' ? 'textarea' : type === 'choix' ? 'select' : 'input');
          if (type === 'date') e.type = 'date';
          if (type === 'choix') for (const o of options) e.append(Array.isArray(o) ? new Option(o[1], o[0]) : new Option(o, o));
          if (type === 'choix' && x[k] && ![...e.options].some(o => o.value === x[k])) e.append(new Option(x[k], x[k]));
          e.value = x[k] ?? ''; e.oninput = () => { x[k] = e.value; change(); };
          if (type === 'date') e.onchange = () => { x[k] = e.value; change(); dessiner(); };
          l.append(e); g.append(l);
        }
        const s = bouton('Supprimer', () => { if (confirm('Supprimer cette ligne ?')) { L.splice(i, 1); change(); dessiner(); } });
        const o = el('div', null, 'pfmp-outils'); s.className = 'leger'; o.append(s); c.append(g, o); hote.append(c);
      });
      const a = bouton(ajouter, () => { L.push({ ...neuf, date: aujourdhui() }); change(); dessiner(); hote.lastChild.previousSibling?.querySelector('input,textarea,select')?.focus(); });
      const o = el('div', null, 'pfmp-outils'); o.append(a); hote.append(o);
    };
    dessiner(); return dessiner;
  }

  const MOYENS = ['Appel', 'E-mail', 'Visite', 'Formulaire en ligne', 'Par une connaissance'];
  const REPONSES = ['En attente', 'Rendez-vous proposé', 'Accord à faire valider', 'Refus', 'Demande de renseignements'];
  const relancer = x => (x.reponse || 'En attente') === 'En attente' && x.relance && x.relance <= aujourdhui();
  function echanges(hote) {
    const L = lire('echanges-v1', { lignes: [] }), info = el('p', '', 'note'); L.lignes = Array.isArray(L.lignes) ? L.lignes : [];
    const maj = () => { const r = L.lignes.filter(relancer); info.textContent = !L.lignes.length ? 'Note ici chaque appel, message ou visite, puis la réponse reçue.' : `${L.lignes.length} démarche(s) · ${L.lignes.filter(x => (x.reponse || 'En attente') !== 'En attente').length} réponse(s) · ` + (r.length ? 'à relancer : ' + r.map(x => x.entreprise || 'entreprise à préciser').join(', ') : 'aucune relance à faire aujourd’hui'); };
    const zone = el('div'); hote.append(info, zone);
    fiches(zone, L.lignes, [['date', 'Date', 'date'], ['entreprise', 'Entreprise'], ['moyen', 'Moyen utilisé', 'choix', MOYENS], ['contact', 'Service ou fonction de la personne'], ['reponse', 'Réponse reçue', 'choix', REPONSES], ['relance', 'Relancer le', 'date'], ['note', 'Ce qui a été dit', 'texte']],
      { ajouter: 'Ajouter une démarche', titre: (x, i) => `Démarche ${i + 1}${relancer(x) ? ' · à relancer' : ''}`, neuf: { moyen: 'Appel', reponse: 'En attente' }, change: () => { if (!quitter) ecrire('echanges-v1', L); maj(); }, retard: relancer });
    maj();
  }
  window.GATLPfmp = { el, bouton, lire, ecrire: (c, v) => quitter || ecrire(c, v), jour, aujourdhui, imprimer, tableau, installer, sauverPage, fiches, echanges, telecharger, relancer };
})();
