'use strict';
/* « Tester la plateforme » : catalogue professeur de chaque entreprise. Chaque activité s'ouvre dans un cadre, sous une barre
   qui rappelle l'entreprise et ramène au catalogue. L'isolation est assurée par mode-test.js, chargé par chaque page d'exercice.
   Le catalogue est celui des élèves (plateforme-eleves.html), complété par les missions publiées en base : rien n'est recopié ici. */
(() => {
  const API = 'https://bknuhbaitmtmtvkfeyxf.supabase.co', CLE = 'sb_publishable_vu4hGF4zOuoVznb37djYMQ_IVRzmro0', $ = id => document.getElementById(id);
  const NOMS = { chateau: 'Château d’Épluches', noroit: 'Noroît Distribution' }, CO = { chateau: 'CEL', noroit: 'NOR' };
  const F3 = 'Entrepôt 3D', FQ = '3D · quais, cour et conduite', FS = '3D · aléas, défis et stage', FN = 'Atelier Noroît 3D', FD = 'Dossiers et missions GATL', FM = 'Modules d’entraînement', FP = 'Situations professionnelles', FE = 'Épreuves E21, E22 et E32', FC = 'CAP R · relation client', FV = 'PFMP, CV et entretien', FT = 'Séances, TP et économie-droit', FX = 'Ressources sur un autre site';
  const FAMILLES = [F3, FQ, FS, FN, FD, FM, FP, FE, FC, FV, FT, FX];
  let site = NOMS[new URLSearchParams(location.search).get('site')] ? new URLSearchParams(location.search).get('site') : 'chateau', L = [], pret = false, enCours = null;
  const el = (t, x, c) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; };
  const plat = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ').toLowerCase();

  // ---------- isolation de l'onglet ----------
  const marquer = () => { try {
    for (const k of Object.keys(sessionStorage)) if (!/^(gatl-tester|cel:demo:teacher$)/.test(k)) sessionStorage.removeItem(k);   // cet onglet n'emporte aucune session, ni élève ni professeur
    sessionStorage.setItem('gatl-tester', JSON.stringify({ site })); sessionStorage.setItem('cel:demo:teacher', '1');
  } catch {} };
  const demarquer = () => { try { sessionStorage.removeItem('gatl-tester'); sessionStorage.removeItem('cel:demo:teacher'); } catch {} };
  addEventListener('pagehide', demarquer); addEventListener('pageshow', () => { if (pret) marquer(); });
  const jeton = () => { try { const t = JSON.parse(localStorage.getItem('gatl-mode-test-prof') || 'null'); return t?.token && t.exp > Date.now() ? t.token : null; } catch { return null; } };
  const rpc = async (nom, args = {}) => { const r = await fetch(API + '/rest/v1/rpc/' + nom, { method: 'POST', cache: 'no-store', headers: { apikey: CLE, Authorization: 'Bearer ' + jeton(), 'Content-Type': 'application/json' }, body: JSON.stringify(args) }); const d = await r.json().catch(() => null); if (!r.ok) throw Error(d?.message || 'serveur'); return d; };

  // ---------- adresses ----------
  const monde = (suite = '') => `demo-chateau-3d/entrepot-v34-portail.html?demo=1&prof=1#!monde3d.html?demo=1&prof=1&entreprise=${CO[site]}&site=${CO[site]}${suite}`;
  const jeu = id => () => monde('&jeu=' + id), act = id => () => monde('&activite=' + id);
  const page = (p, suite = '') => () => `${p}${p.includes('?') ? '&' : '?'}prof=1&site=${site}${suite}`;

  // sites : 'deux' = l'activité change selon l'entreprise ; 'chateau' / 'noroit' = propre à un site ; 'commun' = énoncé sans choix d'entreprise
  function construire(cat, base) {
    const R = [], vus = new Set(), plus = (id, titre, type, famille, sites, url, opt = {}) => { if (vus.has(id)) return; vus.add(id); R.push({ id, titre, type, famille, sites, url, ...opt }); };
    const publiees = new Map(base.map(m => [m.id, m])), parId = new Map(cat.map(a => [a.id, a]));
    plus('ENTREPOT-3D', 'Visite libre de l’entrepôt 3D', 'Monde 3D complet', F3, 'deux', () => monde());
    for (const a of cat) if (/^PORT-WMS-/.test(a.id)) plus(a.id, a.titre, a.type, F3, /ENGIN/.test(a.id) ? 'deux' : 'chateau', jeu(a.id.slice(9)));   // conduite, défis, bonus et rangement à pied : la scène n'existe qu'au Château
    plus('WMS-TUTO-PALETTE', parId.get('WMS-TUTO-PALETTE')?.titre || 'Prendre et déposer une palette', 'Entraînement guidé', F3, 'chateau', jeu('TUTO-PALETTE'));
    plus('MAGASIN-3D', 'Magasin 3D du plateau technique', 'Monde 3D, toutes les missions', F3, 'commun', page('modules-entrepot/plateau-technique-3d.html'));
    for (const [c, t] of [['EXPRESS', 'Livraison express à la camionnette'], ['LATERAL', 'Décharger par le côté, sous abri'], ['EMBARQUE', 'Transporteur avec son chariot embarqué']]) plus('WMS-QUAI-' + c, t, 'Exercice de quai 3D', FQ, 'deux', act('WMS-QUAI-' + c));
    for (const [c, t] of [['RAMPE', 'Monter et descendre la rampe'], ['CHRONO', 'Conduire en temps imparti'], ['GERBEUR-SOL', 'Gerbeur : dépose au sol'], ['GERBEUR-PILE', 'Gerbeur : pile de palettes'], ['GERBEUR-RACK', 'Gerbeur : rangement en rack']]) plus('WMS-' + c, t, 'Exercice noté de conduite 3D', FQ, 'deux', act('WMS-' + c));
    for (const a of cat) {
      const id = a.id;
      if (a.ouverture === 'aucune' || id === 'QUIZ-DIRECT-DEMO') continue;
      if (/^WMS-QUAI-/.test(id)) plus(id, a.titre, a.type, FQ, 'deux', act(id));
      else if (/^WMS-NOR-/.test(id)) plus(id, a.titre, a.type, F3, 'noroit', act(id));
      else if (/^WMS-(OPERATION|ST-BADGE)$/.test(id)) plus(id, a.titre, a.type, FS, 'deux', () => monde());
      else if (/^WMS-/.test(id)) plus(id, a.titre, a.type, FS, 'deux', act(id));
      else if (/^NOROIT-(CACES|M)/.test(id)) plus(id, a.titre, a.type, FN, 'noroit', page('logistique/noroit-rangement-palettes.html', '&atelier=' + (/THEORIE$/.test(id) ? 'theorie' : /CACES/.test(id) ? 'epreuve-' + id.slice(-1) : 'mission-' + id.slice(-1))));
      else if (id === 'NOROIT-RANGEMENT') plus(id, a.titre, a.type, FN, 'noroit', page(a.ouvrir));
      else if (id === 'QUIZ-DIRECT') plus(id, a.titre + ' · questions de démonstration', a.type, FT, 'commun', () => 'demo-chateau-3d/entrepot-v34-portail.html?demo=1&prof=1#!quiz.html?demo=1&prof=1');
      else if (/^https?:/.test(a.ouvrir)) plus(id, a.titre, a.type, FX, 'commun', () => a.ouvrir, { externe: true });
      else if (/^CEL-LOG-/.test(id)) plus(id, a.titre, a.type, FD, 'deux', null, { mission: id, fiche: a.ouvrir });
      else if (a.ouverture === 'serveur-mission') plus(id, a.titre, a.type, FD, 'chateau', null, { mission: id });
      else if (/^PORT-/.test(id)) plus(id, a.titre, a.type, FD, 'commun', null, { mission: id });
      else if (id === 'TP-ACHAT-VENTE') for (const [c, n] of [['acheteur', 'côté acheteur'], ['vendeur', 'côté vendeur']]) plus(id + '-' + c.toUpperCase(), a.titre + ' · ' + n, a.type, FT, 'commun', page('achat-vente-' + c + '.html'));
      else if (a.categorie !== 'sous-activite') plus(id, a.titre, a.type, FT, 'commun', page(a.ouvrir));
    }
    for (const m of base) if (m.id === 'CAP-BUS-27') plus(m.id, m.title, 'Mission CAP', FC, 'commun', page('cap-bus-ligne-27.html', '&apercu=1')); else if (!/^PORT-WMS-/.test(m.id) && !/^(DOCS|MEMOS)-/.test(m.id) && m.id !== 'PORTFOLIO') plus(m.id, m.title, 'Mission en base', FD, 'commun', null, { mission: m.id });
    for (const x of R) if (x.mission && !publiees.has(x.mission) && !(x.fiche && +x.id.slice(8) <= 73)) x.absente = true;   // dossiers 01 à 73 : l'énoncé est aussi dans leur page
    const S = window.GATLScenario;
    for (const [id, m] of Object.entries(S.MODULES)) m.entreprise ? plus('CAPR-' + id.toUpperCase(), S.titreModule(id), 'Module CAP R', FC, 'commun', page('modules-capr/' + id + '.html')) : plus('MODULE-' + id.toUpperCase(), S.titreModule(id), 'Module d’entraînement', FM, 'deux', page('modules-entrepot/' + id + '.html'));
    for (const s of window.GATL_SITUATIONS(site)) plus('SITUATION-' + s.id.toUpperCase(), s.titre, 'Situation professionnelle', FP, 'deux', page('modules-entrepot/situations.html', '&situation=' + s.id));
    for (const [id, t, d, e] of [['E21', 'E21 · Épreuve pratique en équipe', '1 h 40, équipe de 4 à 6', 'e21'], ['E22', 'E22 · Épreuve écrite', '3 h, quatre dossiers', 'e22'], ['E32-1', 'E32 · QCM conduite en sécurité, partie 1', '1 h 15', 'qcm1'], ['E32-2', 'E32 · QCM conduite en sécurité, partie 2', '1 h 15', 'qcm2'], ['E32-COURT', 'E32 · QCM conduite en sécurité, 20 questions', 'Entraînement rapide', 'court']]) plus('EPREUVE-' + id, t, d, FE, 'deux', page('modules-entrepot/epreuves.html', '&epreuve=' + e));
    for (const [id, t, f] of [['PFMP-STAGE', 'Trouver ma PFMP en 2027', 'Trouver-un-stage-2027'], ['PFMP-CV', 'CV et lettre de motivation', 'CV-Lettre-Fiche-guidee'], ['PFMP-ENTRETIEN', 'Entretien blanc · grille d’observation', 'Entretien-blanc-Grille'], ['PFMP-CARNET', 'Mon carnet de PFMP', 'Carnet'], ['PFMP-ECHEANCES', 'Échéances et remise PFMP', 'Carnet-de-suivi'], ['PFMP-PREVENTION', 'Mon dossier de prévention des risques', 'Dossier-prevention']]) plus(id, t, 'Outil PFMP', FV, 'commun', page('pedagogie/PFMP-' + f + '.html'));
    return R;
  }
  const ici = x => x.sites === 'deux' || x.sites === 'commun' || x.sites === site;

  // ---------- catalogue ----------
  const badge = x => x.sites === 'commun' ? 'Énoncé commun aux deux entreprises' : x.sites === 'deux' ? NOMS[site] : 'Seulement ' + NOMS[x.sites];
  function dessiner() {
    document.documentElement.dataset.site = site; $('b-site').textContent = '🏢 ' + NOMS[site];
    document.querySelectorAll('[data-s]').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === site));
    const mots = plat($('q').value).split(/\s+/).filter(Boolean), f = $('famille').value, p = $('portee').value, tout = L.filter(ici);
    const R = tout.filter(x => (!f || x.famille === f) && (!p || (p === 'commun') === (x.sites === 'commun')) && mots.every(m => plat(x.id + ' ' + x.titre + ' ' + x.type + ' ' + x.famille).includes(m)));
    const liste = $('liste'); liste.replaceChildren();
    for (const nom of FAMILLES) {
      const G = R.filter(x => x.famille === nom); if (!G.length) continue;
      const g = el('div', null, 'grille'); liste.append(el('h2', nom + ' · ' + G.length), g);
      for (const x of G) {
        const c = el('article', null, 'carte'); c.dataset.id = x.id; const b = el('button', x.externe ? 'Ouvrir le site ↗' : 'Tester l’activité', 'p'); b.type = 'button'; b.disabled = !pret || x.absente; b.setAttribute('aria-label', b.textContent + ' : ' + x.titre); b.onclick = () => tester(x);
        c.append(el('code', x.id), el('h3', x.titre), el('small', x.type || ''), el('span', badge(x), 'puce' + (x.sites === 'commun' ? '' : ' ici')));
        if (x.absente) c.append(el('small', 'Énoncé absent de la base de recette : activité non testable.'));
        c.append(b); g.append(c);
      }
    }
    const propres = tout.filter(x => x.sites !== 'commun').length, abs = tout.filter(x => x.absente).length;
    $('compte').textContent = L.length ? `${R.length} activité${R.length > 1 ? 's' : ''} affichée${R.length > 1 ? 's' : ''} sur ${tout.length} · ${propres} avec ${NOMS[site]}, ${tout.length - propres} en énoncé commun${abs ? ` · ${abs} sans énoncé en base` : ''}.` : '';
    if (L.length && !R.length) liste.append(el('p', 'Aucune activité ne correspond. Efface la recherche ou change de famille.'));
  }
  function choisir(s) { site = s; history.replaceState(null, '', '?site=' + s); if (pret) marquer(); if (sources) L = construire(...sources); dessiner(); }

  // ---------- essai ----------
  const cadre = $('cadre');
  async function tester(x) {
    if (x.externe) return void window.open(x.url(), '_blank', 'noopener');
    if (!jeton()) return refuser('Ta session professeur a expiré. Reviens au tableau de bord et ouvre de nouveau « Tester la plateforme ».');
    let url;
    try {
      marquer(); for (const k of Object.keys(sessionStorage)) if (/^gatl-tester:/.test(k)) sessionStorage.removeItem(k);   // chaque essai repart de zéro
      if (x.mission) {
        let m = await rpc('cel_get_mission', { p_id: x.mission, p_version: null, p_token: null });
        if (!m?.steps && x.fiche) m = JSON.parse(new DOMParser().parseFromString(await fetch(x.fiche).then(r => r.text()), 'text/html').getElementById('bank-content').textContent);
        if (!m?.steps) throw Error('énoncé absent');
        sessionStorage.setItem('gatl-tester:v:gatl-apercu-exercice', JSON.stringify({ ...m, version: m.version || 1 })); url = page('logistique/apercu-exercice.html', '&apercu=1')();
      } else url = x.url();
    } catch (e) { $('etat').className = ''; $('etat').textContent = 'Activité ' + x.id + ' impossible à ouvrir : ' + e.message + '.'; return $('etat').scrollIntoView({ block: 'center' }); }
    enCours = x; const [avant, diese] = url.split(/#(.*)/s); url = avant + (avant.includes('?') ? '&' : '?') + 'essai=' + Date.now() + (diese ? '#' + diese : '');
    $('b-quoi').replaceChildren(x.titre + ' ', el('small', `· ${x.id} · ${x.sites === 'commun' ? 'énoncé commun' : 'site ' + NOMS[site]} · test, rien n’est enregistré`));
    document.body.classList.add('essai'); $('catalogue').hidden = true; cadre.hidden = $('retour').hidden = $('recharger').hidden = false; $('fermer').hidden = true; if (!history.state?.essai) history.pushState({ essai: 1 }, ''); cadre.contentWindow.location.replace(new URL(url, location.href));   // sans étape d'historique : « Précédent » ramène au catalogue
  }
  function fermerEssai() {
    if (!enCours) return; const x = enCours; enCours = null; cadre.contentWindow.location.replace('about:blank'); document.body.classList.remove('essai');
    $('catalogue').hidden = $('fermer').hidden = false; cadre.hidden = $('retour').hidden = $('recharger').hidden = true;
    $('b-quoi').replaceChildren('Mode test professeur ', el('small', '· rien n’est enregistré')); dessiner();
    const b = document.querySelector(`[data-id="${CSS.escape(x.id)}"] button`); b?.scrollIntoView({ block: 'center' }); b?.focus({ preventScroll: true });
  }
  $('retour').onclick = fermerEssai; addEventListener('popstate', fermerEssai); $('recharger').onclick = () => enCours && tester(enCours);
  addEventListener('message', e => { if (e.origin === location.origin && e.source === cadre.contentWindow && e.data?.gatlTester === 'retour') fermerEssai(); });
  // Un lien « retour au portail » dans une activité ramène au catalogue, jamais à une page de connexion.
  cadre.onload = () => { let p = ''; try { p = cadre.contentWindow.location.pathname; } catch {} if (enCours) { if (/\/(plateforme-eleves|plateforme-professeur|professeur|activites-gatl|test-professeur)\.html$/.test(p)) fermerEssai(); else try { cadre.contentWindow.focus(); } catch {} } };
  $('fermer').onclick = () => { demarquer(); window.close(); setTimeout(() => { $('etat').textContent = 'Tu peux fermer cet onglet. Ton tableau de bord est resté ouvert.'; }, 300); };
  document.querySelectorAll('[data-s]').forEach(b => b.onclick = () => choisir(b.dataset.s));
  $('famille').append(new Option('Toutes les familles', ''), ...FAMILLES.map(f => new Option(f, f))); $('q').oninput = $('famille').onchange = $('portee').onchange = dessiner;

  // ---------- démarrage ----------
  let sources = null;
  function refuser(t) { pret = false; demarquer(); if (enCours) fermerEssai(); $('etat').className = ''; $('etat').textContent = t; dessiner(); }
  (async () => {
    dessiner();
    if (!jeton()) return refuser('Session professeur introuvable. Ouvre cette page depuis ton tableau de bord, rubrique « Tester la plateforme ».');
    try { if (await rpc('cel_is_teacher') !== true) return refuser('Session professeur non reconnue. Reconnecte-toi au tableau de bord.'); } catch { return refuser('Vérification impossible. Reconnecte-toi au tableau de bord, puis réessaie.'); }
    try {
      const [t, base] = await Promise.all([fetch('plateforme-eleves.html').then(r => r.text()), rpc('cel_catalog')]);
      sources = [JSON.parse(new DOMParser().parseFromString(t, 'text/html').getElementById('catalogue-inline').textContent).activites, base || []];
    } catch { return refuser('Catalogue indisponible. Recharge la page.'); }
    pret = true; marquer(); L = construire(...sources); $('etat').className = 'ok'; $('etat').textContent = '✔ Session professeur vérifiée. Les essais restent dans cet onglet.'; dessiner();
    window.GATLTesterPage = { liste: () => L.filter(ici).map(({ url, ...x }) => ({ ...x, url: url?.() })), tester: id => tester(L.find(x => x.id === id)) };
  })();
})();
