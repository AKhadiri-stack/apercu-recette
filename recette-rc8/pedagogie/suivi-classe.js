'use strict';
/* Onglet � Suivi de classe � du tableau de bord professeur.
   Lecture seule des preuves CPro (cel_t_classes, gatl_t_cpro_preuves) et des s�ances d�clar�es dans � Ma semaine �.
   Comportement, planning et bulletins pr�par�s ici restent dans ce navigateur (cl� gatl-suivi-prof-v1) : aucune �criture serveur,
   aucune note modifi�e, aucun point retir�. Export et reprise par fichier. */
(() => {
  const CLE = 'gatl-suivi-prof-v1', SEANCES = 'rc79-live-gatl-v43-progression-demo-v1';
  const el = (t, x, c) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; };
  const bt = (t, f, c = 'secondary') => { const b = el('button', t, c); b.type = 'button'; b.onclick = f; return b; };
  const iso = d => d.toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' });
  const midi = s => new Date(s + 'T12:00:00Z');
  const plus = (s, n) => { const d = midi(s); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const lundi = s => plus(s, -((midi(s).getUTCDay() + 6) % 7));
  const fr = s => /^\d{4}-\d\d-\d\d/.test(s || '') ? s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4) : '';
  const court = s => s.slice(8, 10) + '/' + s.slice(5, 7);
  const nomNiveau = ['Non �valu�e', 'Insuffisante', 'Fragile', 'Satisfaisante', 'Tr�s bonne'];
  const lib = c => window.CPRO?.REF?.[c] || '';
  const ordre = (a, b) => a.localeCompare(b, 'fr', { numeric: true });
  const DEFAUT = { comportement: [], planning: {}, bulletins: {}, replis: {}, trous: [] };
  const lireJson = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
  const sain = x => ({ ...DEFAUT, ...(x && typeof x === 'object' && !Array.isArray(x) ? x : {}), comportement: Array.isArray(x?.comportement) ? x.comportement : [], planning: x?.planning && typeof x.planning === 'object' ? x.planning : {}, bulletins: x?.bulletins && typeof x.bulletins === 'object' ? x.bulletins : {}, replis: x?.replis && typeof x.replis === 'object' ? x.replis : {} });

  /* ---------- Calculs (test�s sans navigateur) ---------- */
  const seancesDe = (base, seances, classe, seq) => Object.entries(seances || {}).filter(([k, v]) => { const p = k.split('|'), n = Number(p[0]?.slice(1)); return p[3] === classe && p[5] === seq.d && base.semaines?.[classe]?.[seq.d]?.[n] === seq.id && v?.statut && v.statut !== 'prevue'; }).map(([, v]) => v.statut);
  function frise(base, seances, classe, jour) {
    const plan = base?.plan?.[classe] || {};
    return (base?.sequences || []).filter(s => plan[s.id]).map(s => {
      const [debut, fin] = plan[s.id], L = seancesDe(base, seances, classe, s), n = x => L.filter(y => y === x).length;
      return { ...s, debut, fin, codes: [...new Set((base.memos || []).filter(m => m.seq === s.id).flatMap(m => m.codes || []))].sort(ordre),
        moment: debut > jour ? '� venir' : fin < jour ? 'p�riode pass�e' : 'en cours', realisee: n('realisee'), partielle: n('partielle'), reportee: n('reportee'), annulee: n('annulee') };
    }).sort((a, b) => a.debut.localeCompare(b.debut) || a.d.localeCompare(b.d));
  }
  /** Comp�tences d'un �l�ve r�parties : acquises (niveau 3 ou 4), en cours (1 ou 2), rendues � corriger, restantes (pr�vues, sans preuve). */
  function repartir(bilanEleve, prevues) {
    const r = { acquises: [], enCours: [], aCorriger: [], restantes: [] };
    for (const c of [...new Set([...prevues, ...Object.keys(bilanEleve || {})])].sort(ordre)) {
      const x = bilanEleve?.[c];
      if (x?.preuves?.length) (x.niveau >= 3 ? r.acquises : r.enCours).push(c); else if (x?.attente) r.aCorriger.push(c); else r.restantes.push(c);
    }
    return r;
  }
  function modulesDe(preuves, eleve, debut = '', fin = '9999') {
    const M = new Map();
    for (const x of preuves || []) {
      if (x.e !== eleve || /^evaluation/.test(x.s) || !x.r) continue; const j = iso(new Date(x.d)); if (j < debut || j > fin) continue;
      const k = x.s === 'a_evaluer' ? 'exercice:' + x.r : x.s + ':' + x.r, m = M.get(k) || { ref: x.r, titre: x.t || x.r, codes: new Set(), date: '', attente: false }; m.codes.add(x.c); if (j > m.date) m.date = j; if (x.s === 'a_evaluer') m.attente = true; M.set(k, m);
    }
    return [...M.values()].map(m => ({ ...m, codes: [...m.codes].sort(ordre) })).sort((a, b) => b.date.localeCompare(a.date));
  }
  /** Proposition de la semaine : s�quence dont la p�riode couvre la semaine, puis exercices des comp�tences les moins acquises. */
  function proposer(base, parcours, classe, discipline, semaine, faibles = []) {
    const fin = plus(semaine, 4), plan = base?.plan?.[classe] || {};
    const S = (base?.sequences || []).filter(s => s.d === discipline && plan[s.id] && plan[s.id][0] <= fin && plan[s.id][1] >= semaine);
    if (!S.length) return { sequences: [], choix: [], motif: 'Aucune s�quence pr�vue cette semaine : vacances, PFMP ou programme non charg�.' };
    const choix = [];
    for (const s of S) {
      choix.push(s.id + ' � ' + s.titre);
      const p = (parcours || []).find(x => x.seq === s.id); if (!p) continue;
      for (const [nom] of p.exercices || []) choix.push(s.id + ' � Exercice : ' + nom); choix.push(s.id + ' � Entrep�t 3D : ' + p.entrepot, s.id + ' � Magasin 3D : ' + p.magasin);
    }
    const codes = new Set((base.memos || []).filter(m => S.some(s => s.id === m.seq)).flatMap(m => m.codes || [])), reprise = faibles.filter(c => !codes.has(c)).slice(0, 2);
    for (const c of reprise) choix.push('Reprise � ' + c + ' ' + lib(c));
    return { sequences: S.map(s => s.id), choix, motif: 'Pr�vu : ' + S.map(s => s.id + ' (' + court(plan[s.id][0]) + '  ' + court(plan[s.id][1]) + ')').join(', ') };
  }
  const TYPES = [['implication', 'Implication, entraide', '+'], ['securite+', 'Consignes de s�curit� respect�es', '+'], ['progres', 'Progr�s constat�', '+'], ['securite-', 'Consigne de s�curit� non respect�e', '-'], ['tenue', 'Tenue ou EPI manquant', '-'], ['materiel', 'Mat�riel oubli�', '-'], ['retard', 'Retard', '-'], ['travail', 'Travail non fait ou arr�t�', '-'], ['autre', 'Autre fait', '�']];
  const type = k => TYPES.find(t => t[0] === k) || TYPES.at(-1);
  /** Brouillon de bulletin : uniquement des faits compt�s ; rien n'est invent� quand les preuves manquent. */
  function bulletin({ bilanPeriode, modules, comportement }) {
    const r = repartir(bilanPeriode, []), P = [];
    const nommer = L => L.slice(0, 3).map(c => (lib(c) || c).replace(/\s*\(.*\)$/, '').replace(/^./, x => x.toLowerCase())).join(' ; ');
    if (!r.acquises.length && !r.enCours.length) P.push('Pas encore assez de travaux �valu�s sur la p�riode pour �tablir un bilan.');
    if (r.acquises.length) P.push(`${r.acquises.length} comp�tence(s) au niveau attendu, notamment : ${nommer(r.acquises)}.`);
    if (r.enCours.length) P.push(`� consolider : ${nommer(r.enCours)}.`);
    const att = modules.filter(m => m.attente).length; if (att) P.push(att > 1 ? `${att} travaux rendus restent � corriger.` : "Un travail rendu reste � corriger.");
    const plusN = comportement.filter(x => type(x.type)[2] === '+').length, moins = comportement.filter(x => type(x.type)[2] === '-');
    if (plusN) P.push(`${plusN} fait(s) positif(s) relev�(s) en s�ance.`);
    if (moins.length) P.push('Points de vigilance relev�s : ' + [...new Set(moins.map(x => type(x.type)[1].toLowerCase()))].join(', ') + '.');
    return { ...r, texte: P.join(' ') };
  }

  /* ---------- Affichage ---------- */
  const CSS = `.sv{display:block}.sv .barre{display:flex;flex-wrap:wrap;gap:8px;align-items:end;margin:8px 0 12px}.sv .barre label{display:flex;flex-direction:column;font-weight:650;font-size:.9rem;gap:3px}
  .sv details.bloc{border:1px solid #cfe2f5;border-radius:14px;background:#fff;margin:12px 0;padding:0}.sv details.bloc>summary{cursor:pointer;padding:13px 16px;font-weight:750;font-size:1.08rem}.sv details.bloc>div{padding:0 16px 16px}
  .sv .defile{overflow-x:auto;max-width:100%}.sv table{border-collapse:collapse;width:100%;font-size:.92rem}.sv th,.sv td{padding:7px 9px;border:1px solid #d3e4f3;text-align:left;vertical-align:top}
  .sv .frise{width:max-content;min-width:100%}.sv .frise th:not(:first-child){min-width:140px;width:150px;font-weight:600}.sv .frise th:first-child,.sv .frise td:first-child{position:sticky;left:0;background:#fff;z-index:1;width:170px}
  .sv .frise th small,.sv .frise td small{display:block;font-weight:400;color:#4c6479}.sv .now{box-shadow:inset 0 4px 0 #f07628}
  .sv .jauge{height:9px;border-radius:9px;background:#e1eaf2;overflow:hidden;margin:3px 0}.sv .jauge i{display:block;height:100%;background:#1f8a5b}
  .sv .puces{display:flex;flex-wrap:wrap;gap:5px}.sv .puce{padding:3px 9px;border-radius:20px;font-size:.85rem;background:#eef4fa;border:1px solid #cfdeeb}.sv .puce.ok{background:#e3f5ea;border-color:#9fd3b4}.sv .puce.moyen{background:#fff1dc;border-color:#edc58c}.sv .puce.attente{background:#f0ecfb;border-color:#c9bdec}
  .sv textarea{box-sizing:border-box;width:100%;min-height:96px}.sv input,.sv select,.sv textarea{font:inherit;padding:7px;max-width:100%}.sv .cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));gap:12px}
  .sv-feuille{display:none}
  @media print{@page{margin:14mm}body.sv-print>*:not(.sv-feuille){display:none!important}body.sv-print>.sv-feuille{display:block;font:10.5pt/1.4 "Segoe UI",Arial,sans-serif;color:#111}.sv-feuille h1{font-size:17pt;margin:0 0 3mm}.sv-feuille h2{font-size:12pt;margin:5mm 0 2mm;border-bottom:1.5px solid #f07628}.sv-feuille table{width:100%;border-collapse:collapse}.sv-feuille td,.sv-feuille th{border:1px solid #8fa3b5;padding:1.5mm 2mm;text-align:left}.sv-feuille tr{break-inside:avoid}.sv-feuille p{white-space:pre-wrap}.sv-feuille .page{break-after:page}.sv-feuille .page:last-child{break-after:auto}}`;
  const table = (tetes, lignes) => { const t = el('table'), h = el('thead'), tr = el('tr'), b = el('tbody'); tetes.forEach(x => tr.append(el('th', x))); h.append(tr); for (const l of lignes) { const r = el('tr'); for (const x of l) { const td = el('td'); td.append(x instanceof Node ? x : String(x ?? '')); r.append(td); } b.append(r); } t.append(h, b); return t; };
  const puces = (L, c) => { const d = el('div', null, 'puces'); for (const x of L) { const p = el('span', x, 'puce ' + c); p.title = lib(x); d.append(p); } if (!L.length) d.append(el('span', 'Aucune', 'subtle')); return d; };

  async function ouvrir(host, rpc, { parcours = [] } = {}) {
    if (!document.getElementById('sv-css')) { const s = el('style', CSS); s.id = 'sv-css'; document.head.append(s); }
    const base = window.GATL_MEMOS || {}, S = sain(lireJson(CLE));
    const etat = el('p', '', 'subtle'); etat.setAttribute('role', 'status');
    const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(S)); return true; } catch { etat.textContent = 'Sauvegarde locale impossible : exporte ton suivi.'; return false; } };
    host.classList.add('sv'); host.replaceChildren(el('h2', '?? Suivi de classe'), etat); etat.textContent = 'Chargement des classes.';
    let classes = [];
    try { classes = (await rpc('cel_t_classes') || []).filter(c => !c.archived); } catch (e) { etat.textContent = 'Classes indisponibles : ' + (e?.message || 'r�essaie.') + ' Le planning reste utilisable.'; }
    const plan = Object.keys(base.plan || {}), sel = el('select'), depuis = el('input'); depuis.type = 'date'; depuis.value = '2026-09-01';
    for (const c of classes) sel.append(new Option(c.code + ' � ' + c.label, c.id));
    const seances = () => lireJson(SEANCES)?.seances || {};
    let D = null, B = {}, tour = 0;
    const classe = () => classes.find(c => c.id === sel.value), code = () => { const c = String(classe()?.code || '').toUpperCase(); return plan.includes(c) ? c : ''; };
    const prevues = () => [...new Set(frise(base, {}, code(), iso(new Date())).flatMap(s => s.codes))];
    const eleves = () => [...(D?.eleves || [])];

    const blocs = {};
    const bloc = (id, titre) => { const d = el('details', null, 'bloc'), z = el('div'); d.open = S.replis[id] !== true; d.append(el('summary', titre), z); d.ontoggle = () => { S.replis[id] = !d.open; sauver(); }; blocs[id] = { d, z }; return d; };
    const tous = v => { for (const b of Object.values(blocs)) b.d.open = v; };
    const label = (t, x) => { const l = el('label', t); l.append(x); return l; };
    const fichier = el('input'); fichier.type = 'file'; fichier.accept = '.json,application/json'; fichier.hidden = true; fichier.setAttribute('aria-label', 'Fichier de suivi');
    fichier.onchange = async () => { const f = fichier.files[0]; fichier.value = ''; if (!f) return; try { const x = JSON.parse(await f.text()); if (x?.format !== 'gatl-suivi-prof' || !x.donnees) throw 0; if (!confirm('Remplacer le comportement, le planning et les bulletins pr�par�s sur cet ordinateur par ceux du fichier ?')) return; Object.assign(S, sain(x.donnees)); sauver(); dessiner(); etat.textContent = 'Suivi repris depuis le fichier.'; } catch { etat.textContent = 'Fichier de suivi illisible. Rien n'a �t� modifi�.'; } };
    const barre = el('div', null, 'barre');
    barre.append(label('Classe', sel), label('Preuves depuis le', depuis), bt('Actualiser', () => charger()), bt('Tout d�plier', () => tous(true)), bt('Tout replier', () => tous(false)),
      bt('Exporter mon suivi', () => { const u = URL.createObjectURL(new Blob([JSON.stringify({ format: 'gatl-suivi-prof', version: 1, date: iso(new Date()), donnees: S }, null, 1)], { type: 'application/json' })), a = el('a'); a.href = u; a.download = 'Suivi-professeur.json'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); }), bt('Reprendre un suivi', () => fichier.click()), fichier);
    host.replaceChildren(el('h2', '?? Suivi de classe'), el('p', 'Les comp�tences viennent des preuves d�j� enregistr�es. Le comportement, le planning et les bulletins pr�par�s ici restent dans ce navigateur : exporte-les pour changer d'ordinateur.', 'subtle'), barre, etat,
      bloc('classe', 'Progression de la classe'), bloc('prof', 'Ma progression de l'ann�e'), bloc('comp', 'Comp�tences acquises et restantes'), bloc('bulletin', 'Bulletins'), bloc('comportement', 'Comportement en s�ance'), bloc('planning', 'Planning de la semaine'));

    function vueClasse() {
      const z = blocs.classe.z, F = frise(base, seances(), code(), iso(new Date()));
      if (!F.length) { z.replaceChildren(el('p', classe() ? 'Aucune progression annuelle n'est charg�e pour ' + classe().code + '. Les comp�tences restent consultables plus bas.' : 'Aucune classe.')); return; }
      const t = el('table', null, 'frise'), h = el('tr'); h.append(el('th', '�l�ve'));
      for (const s of F) { const th = el('th', s.id + ' � ' + s.titre); if (s.moment === 'en cours') th.className = 'now'; th.append(el('small', court(s.debut) + '  ' + court(s.fin) + ' � ' + s.moment), el('small', s.realisee || s.partielle ? `${s.realisee} s�ance(s) r�alis�e(s), ${s.partielle} partielle(s)` : 'S�ances non d�clar�es')); h.append(th); }
      const cellule = (ok, vu, n) => { const td = el('td'); if (!n) { td.append(el('small', 'Pas de comp�tence CPro d�clar�e')); return td; } const j = el('div', null, 'jauge'), i = el('i'); i.style.width = Math.round(ok / n * 100) + '%'; j.append(i); td.append(j, el('small', `${ok} acquise(s) sur ${n}` + (vu > ok ? ` � ${vu - ok} en cours` : ''))); return td; };
      const head = el('thead'), b = el('tbody'); head.append(h);
      for (const e of eleves()) { const tr = el('tr'); tr.append(el('td', e.nom)); for (const s of F) { const r = repartir(B[e.id], []); tr.append(cellule(s.codes.filter(c => r.acquises.includes(c)).length, s.codes.filter(c => r.acquises.includes(c) || r.enCours.includes(c)).length, s.codes.length)); } b.append(tr); }
      t.append(head, b); const d = el('div', null, 'defile'); d.tabIndex = 0; d.setAttribute('role', 'region'); d.setAttribute('aria-label', 'Progression de la classe, de gauche � droite'); d.append(t);
      z.replaceChildren(el('p', 'L'ann�e se lit de gauche � droite. Le trait orange marque la p�riode en cours. Une comp�tence est acquise au niveau 3 ou 4.'), d);
      const now = t.querySelector('.now'); if (now) d.scrollLeft = Math.max(0, now.offsetLeft - 190);
    }
    function vueProf() {
      const z = blocs.prof.z, L = [], X = seances(), jour = iso(new Date());
      for (const c of plan) { const F = frise(base, X, c, jour); for (const d of [...new Set(F.map(s => s.d))]) { const G = F.filter(s => s.d === d), du = G.filter(s => s.debut <= jour), fait = du.filter(s => s.realisee || s.partielle), j = el('div', null, 'jauge'), i = el('i'); i.style.width = Math.round(du.length / G.length * 100) + '%'; j.append(i); const td = el('div'); td.append(j, el('small', `${du.length} s�quence(s) commenc�e(s) au calendrier sur ${G.length}`)); L.push([c, d, td, `${fait.length} sur ${du.length}`, String(G.reduce((s, x) => s + x.realisee, 0)), String(G.reduce((s, x) => s + x.reportee + x.annulee, 0)), G.find(s => s.moment === 'en cours')?.titre || G.find(s => s.moment === '� venir')?.titre || 'Programme termin�']); } }
      const d = el('div', null, 'defile'); d.append(table(['Classe', 'Discipline', 'Avancement du calendrier', 'S�quences avec s�ance d�clar�e', 'S�ances r�alis�es', 'Report�es ou annul�es', 'En cours ou � suivre'], L));
      const o = el('div', null, 'barre'); o.append(bt('Voir le bilan annuel d�taill�', () => window.showTab?.('progression')));
      z.replaceChildren(L.length ? d : el('p', 'Aucune progression charg�e.'), el('p', 'Le calendrier dit ce qui est pr�vu. Seules tes d�clarations dans � Ma semaine � disent ce qui est fait.', 'subtle'), o);
    }
    function choixEleve(garde) { const s = el('select'); for (const e of eleves()) s.append(new Option(e.nom, e.id)); if (garde && eleves().some(e => e.id === garde)) s.value = garde; return s; }
    function vueComp() {
      const z = blocs.comp.z, P = prevues(), s = choixEleve(z.querySelector('select')?.value), corps = el('div');
      if (!eleves().length) { z.replaceChildren(el('p', 'Aucun �l�ve � afficher pour cette classe.')); return; }
      const maj = () => { const r = repartir(B[s.value], P), M = modulesDe(D.preuves, s.value), g = el('div', null, 'cols'); for (const [t, k, c] of [['Acquises', 'acquises', 'ok'], ['En cours', 'enCours', 'moyen'], ['Rendues, � corriger', 'aCorriger', 'attente'], ['Restantes', 'restantes', '']]) { const b = el('div'); b.append(el('h4', `${t} (${r[k].length})`), puces(r[k], c)); g.append(b); }
        const d = el('div', null, 'defile'); d.append(table(['Module r�alis�', 'Derni�re date', 'Comp�tences'], M.map(m => [m.titre + (m.attente ? ' � � corriger' : ''), fr(m.date), m.codes.join(', ')]))); corps.replaceChildren(g, el('h4', `Modules r�alis�s (${M.length})`), M.length ? d : el('p', 'Aucun module avec preuve sur la p�riode.')); };
      s.onchange = maj;
      const n = eleves().length, C = [...new Set([...P, ...Object.values(B).flatMap(x => Object.keys(x))])].sort(ordre).map(c => { const L = eleves().map(e => B[e.id]?.[c]).filter(x => x?.preuves.length); return [c + ' � ' + lib(c), `${L.filter(x => x.niveau >= 3).length} / ${n}`, `${L.length} / ${n}`, L.length ? '' : 'Jamais �valu�e']; });
      const cl = el('details'), d = el('div', null, 'defile'); d.append(table(['Comp�tence', '�l�ves au niveau attendu', '�l�ves �valu�s', '� pr�voir'], C)); cl.append(el('summary', `Toute la classe � ${C.filter(x => x[3]).length} comp�tence(s) pr�vues jamais �valu�es`), d);
      const b = el('div', null, 'barre'); b.append(label('�l�ve', s)); z.replaceChildren(b, corps, cl, el('p', '� Restantes � : pr�vues dans la progression de la classe et sans preuve not�e depuis la date choisie.', 'subtle')); maj();
    }
    const periodes = () => { const x = lireJson('gatl-trimestres-2026-2027'); return Array.isArray(x) && x.length === 3 && x.every(t => Array.isArray(t) && t[1] && t[2]) ? x : [['T1', '2026-09-01', '2026-12-19'], ['T2', '2027-01-04', '2027-03-20'], ['T3', '2027-03-22', '2027-07-04']]; };
    function donneesBulletin(id, t) {
      const L = (D?.preuves || []).filter(x => x.e === id && iso(new Date(x.d)) >= t[1] && iso(new Date(x.d)) <= t[2]);
      const comportement = S.comportement.filter(x => x.eleve === id && x.date >= t[1] && x.date <= t[2]), modules = modulesDe(L, id), bilanPeriode = window.GATLCproBilan?.bilan({ preuves: L })?.[id] || {};
      return { bilanPeriode, modules, comportement, ...bulletin({ bilanPeriode, modules, comportement }) };
    }
    function feuille(id, t) {
      const x = donneesBulletin(id, t), k = id + '|' + t[0], p = el('section', null, 'page'), e = eleves().find(y => y.id === id);
      p.append(el('h1', 'Bulletin de suivi � ' + t[0]), el('p', `${e?.nom || ''} � ${classe()?.code || ''} � du ${fr(t[1])} au ${fr(t[2])}`));
      const C = [...x.acquises, ...x.enCours, ...x.aCorriger].sort(ordre); p.append(el('h2', 'Comp�tences �valu�es'), C.length ? table(['Comp�tence', 'Niveau'], C.map(c => { const b = x.bilanPeriode[c]; return [c + ' � ' + lib(c), b?.preuves.length ? nomNiveau[b.niveau] + (b.valide ? ' (valid�)' : ' (propos�)') : 'Rendu, � corriger']; })) : el('p', 'Aucune sur la p�riode.'));
      p.append(el('h2', 'Modules r�alis�s'), el('p', x.modules.length ? x.modules.map(m => m.titre).join(' � ') : 'Aucun avec preuve sur la p�riode.'), el('h2', 'Appr�ciation'), el('p', S.bulletins[k]?.texte ?? x.texte), el('p', S.bulletins[k]?.relu ? 'Appr�ciation relue par le professeur.' : 'Brouillon non relu par le professeur.'));
      return p;
    }
    function imprimer(pages, titre) { document.querySelector('.sv-feuille')?.remove(); const f = el('div', null, 'sv-feuille'); f.append(...pages); document.body.append(f); const a = document.title; document.title = titre; document.body.classList.add('sv-print'); addEventListener('afterprint', () => { document.body.classList.remove('sv-print'); document.title = a; f.remove(); }, { once: true }); window.print(); }
    function vueBulletin() {
      const z = blocs.bulletin.z; if (!eleves().length) { z.replaceChildren(el('p', 'Aucun �l�ve � afficher pour cette classe.')); return; }
      const s = choixEleve(z.querySelector('[data-e]')?.value), T = periodes(), t = el('select'), avant = z.querySelector('[data-t]')?.value, corps = el('div'); s.dataset.e = t.dataset.t = '1';
      for (const x of T) t.append(new Option(`${x[0]} � ${court(x[1])}  ${court(x[2])}`, x[0])); const j = iso(new Date()); t.value = avant || (T.find(x => j <= x[2]) || T[2])[0]; const per = () => T.find(x => x[0] === t.value);
      const maj = () => { const k = s.value + '|' + t.value, x = donneesBulletin(s.value, per()), a = el('textarea'), relu = el('input'), l = el('label'); a.setAttribute('aria-label', 'Appr�ciation'); a.value = S.bulletins[k]?.texte ?? x.texte; relu.type = 'checkbox'; relu.checked = !!S.bulletins[k]?.relu; l.append(relu, ' J'ai relu cette appr�ciation');
        a.oninput = () => { S.bulletins[k] = { texte: a.value, relu: false }; relu.checked = false; sauver(); }; relu.onchange = () => { S.bulletins[k] = { texte: a.value, relu: relu.checked }; sauver(); };
        const o = el('div', null, 'barre'); o.append(bt('Reprendre la proposition', () => { if (S.bulletins[k] && !confirm('Remplacer ton texte par la proposition calcul�e ?')) return; delete S.bulletins[k]; sauver(); maj(); }), bt('Imprimer ce bulletin', () => imprimer([feuille(s.value, per())], 'Bulletin-' + t.value), ''), bt('Imprimer toute la classe', () => imprimer(eleves().map(e => feuille(e.id, per())), 'Bulletins-' + (classe()?.code || '') + '-' + t.value)));
        corps.replaceChildren(el('p', `${x.acquises.length} acquise(s) � ${x.enCours.length} en cours � ${x.modules.length} module(s) � ${x.comportement.length} fait(s) de comportement`), a, l, o); };
      s.onchange = t.onchange = maj; const b = el('div', null, 'barre'); b.append(label('�l�ve', s), label('P�riode', t)); z.replaceChildren(b, corps, el('p', 'Le texte est une proposition calcul�e � partir des preuves et de tes relev�s. Relis-le avant de l'utiliser. Aucune note n'est calcul�e ni modifi�e.', 'subtle')); maj();
    }
    function vueComportement() {
      const z = blocs.comportement.z; if (!eleves().length) { z.replaceChildren(el('p', 'Aucun �l�ve � afficher pour cette classe.')); return; }
      const s = choixEleve(z.querySelector('select')?.value), t = el('select'), d = el('input'), n = el('input'); for (const x of TYPES) t.append(new Option(x[2] + ' ' + x[1], x[0])); d.type = 'date'; d.value = iso(new Date()); n.maxLength = 200; n.placeholder = 'Le fait, sans jugement';
      const ids = new Set(eleves().map(e => e.id)), nom = id => eleves().find(e => e.id === id)?.nom || '', L = S.comportement.filter(x => ids.has(x.eleve)).sort((a, b) => b.date.localeCompare(a.date));
      const b = el('div', null, 'barre'); b.append(label('�l�ve', s), label('Date', d), label('Fait observ�', t), label('Pr�cision (facultative)', n), bt('Ajouter', () => { if (!d.value) return; S.comportement.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), eleve: s.value, date: d.value, type: t.value, note: n.value.trim() }); sauver(); vueComportement(); vueBulletin(); }, ''));
      const R = eleves().map(e => { const X = L.filter(x => x.eleve === e.id); return [e.nom, String(X.filter(x => type(x.type)[2] === '+').length), String(X.filter(x => type(x.type)[2] === '-').length), X[0] ? fr(X[0].date) + ' � ' + type(X[0].type)[1] : 'Aucun relev�']; });
      const h = el('details'), dv = el('div', null, 'defile'), d2 = el('div', null, 'defile'); dv.append(table(['Date', '�l�ve', 'Fait', 'Pr�cision', ''], L.map(x => [fr(x.date), nom(x.eleve), type(x.type)[2] + ' ' + type(x.type)[1], x.note, bt('Supprimer', () => { if (!confirm('Supprimer ce relev� ?')) return; S.comportement = S.comportement.filter(y => y.id !== x.id); sauver(); vueComportement(); vueBulletin(); })]))); h.append(el('summary', `Tous les relev�s (${L.length})`), dv);
      d2.append(table(['�l�ve', 'Faits positifs', 'Points de vigilance', 'Dernier relev�'], R)); z.replaceChildren(b, d2, h, el('p', 'Note des faits dat�s, pas des jugements ni des informations de sant�. Ces relev�s n'enl�vent aucun point et ne d�clenchent aucune sanction.', 'subtle'));
    }
    const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];
    let semaine = lundi(iso(new Date()));
    function faibles(c) { if (c !== code() || !D) return []; const n = {}; for (const e of eleves()) for (const [k, x] of Object.entries(B[e.id] || {})) if (x.preuves.length && x.niveau <= 2) n[k] = (n[k] || 0) + 1; return Object.keys(n).sort((a, b) => n[b] - n[a]); }
    function vuePlanning() {
      const z = blocs.planning.z, L = Array.isArray(S.planning[semaine]) ? S.planning[semaine] : [], b = el('div', null, 'barre'), d = el('input'); d.type = 'date'; d.value = semaine; d.onchange = () => { if (d.value) { semaine = lundi(d.value); vuePlanning(); } };
      const garder = () => { if (L.length) S.planning[semaine] = L; else delete S.planning[semaine]; sauver(); }, discs = c => [...new Set((base.sequences || []).filter(s => base.plan?.[c]?.[s.id]).map(s => s.d))];
      const defaut = x => proposer(base, parcours, x.classe, x.discipline, semaine, faibles(x.classe));
      const ajouter = x => { const p = defaut(x); L.push({ ...x, activite: p.choix[0] || '', manuel: false }); };
      b.append(bt('? Semaine pr�c�dente', () => { semaine = plus(semaine, -7); vuePlanning(); }), label('Semaine du', d), bt('Semaine suivante ?', () => { semaine = plus(semaine, 7); vuePlanning(); }));
      const o = el('div', null, 'barre'), prec = S.planning[plus(semaine, -7)];
      o.append(bt('Ajouter un cr�neau', () => { ajouter({ jour: 'Lundi', heure: '08:00', classe: code() || plan[0] || '', discipline: discs(code() || plan[0])[0] || '' }); garder(); vuePlanning(); }, ''));
      const copier = bt('Reprendre mes cr�neaux de la semaine pr�c�dente', () => { if (L.length && !confirm('Ajouter les cr�neaux de la semaine pr�c�dente � ceux d�j� saisis ?')) return; for (const { jour, heure, classe, discipline } of prec) ajouter({ jour, heure, classe, discipline }); garder(); vuePlanning(); }); copier.disabled = !prec?.length; o.append(copier);
      o.append(bt('Actualiser les propositions', () => { for (const x of L) if (!x.manuel) x.activite = defaut(x).choix[0] || ''; garder(); vuePlanning(); }));
      L.sort((a, c) => JOURS.indexOf(a.jour) - JOURS.indexOf(c.jour) || a.heure.localeCompare(c.heure));
      const lignes = L.map((x, i) => {
        const p = defaut(x), j = el('select'), h = el('input'), c = el('select'), di = el('select'), a = el('select'), libre = el('input'), cel = el('div');
        for (const v of JOURS) j.append(new Option(v)); j.value = x.jour; h.type = 'time'; h.value = x.heure; for (const v of new Set([...plan, x.classe].filter(Boolean))) c.append(new Option(v)); c.value = x.classe; for (const v of new Set([...discs(x.classe), x.discipline].filter(Boolean))) di.append(new Option(v)); di.value = x.discipline;
        a.append(new Option('Choisir.', '')); for (const v of p.choix) a.append(new Option(v)); a.append(new Option('Autre activit� (� �crire)', '*')); a.value = p.choix.includes(x.activite) ? x.activite : x.manuel ? '*' : ''; libre.value = x.activite; libre.hidden = a.value !== '*'; libre.setAttribute('aria-label', 'Activit� �crite');
        [[j, 'Jour'], [h, 'Heure'], [c, 'Classe'], [di, 'Discipline'], [a, 'Activit�']].forEach(([e, t]) => e.setAttribute('aria-label', t));
        j.onchange = () => { x.jour = j.value; garder(); vuePlanning(); }; h.onchange = () => { x.heure = h.value; garder(); vuePlanning(); };
        c.onchange = () => { x.classe = c.value; x.discipline = discs(x.classe)[0] || ''; if (!x.manuel) x.activite = defaut(x).choix[0] || ''; garder(); vuePlanning(); }; di.onchange = () => { x.discipline = di.value; if (!x.manuel) x.activite = defaut(x).choix[0] || ''; garder(); vuePlanning(); };
        a.onchange = () => { x.manuel = true; if (a.value === '*') { x.activite = ''; libre.value = ''; libre.hidden = false; libre.focus(); } else { x.activite = a.value; libre.hidden = true; } garder(); etiquette.textContent = 'Ton choix'; }; libre.oninput = () => { x.activite = libre.value; x.manuel = true; garder(); };
        const etiquette = el('small', x.manuel ? 'Ton choix' : x.activite ? 'Proposition � ' + p.motif : p.motif); cel.append(a, libre, etiquette); return [j, h, c, di, cel, bt('Retirer', () => { L.splice(L.indexOf(x), 1); garder(); vuePlanning(); })];
      });
      const dv = el('div', null, 'defile'); dv.append(table(['Jour', 'Heure', 'Classe', 'Discipline', 'Activit�', ''], lignes));
      o.append(bt('Imprimer la semaine', () => { const p = el('section', null, 'page'); p.append(el('h1', 'Semaine du ' + fr(semaine)), table(['Jour', 'Heure', 'Classe', 'Discipline', 'Activit�'], L.map(x => [x.jour, x.heure, x.classe, x.discipline, x.activite]))); imprimer([p], 'Planning-' + semaine); }));
      z.replaceChildren(b, L.length ? dv : el('p', 'Aucun cr�neau cette semaine. Ajoute tes cr�neaux une fois, puis reprends-les chaque semaine.'), o, el('p', 'La s�quence pr�vue est propos�e d'office. D�s que tu choisis une activit�, ton choix n'est plus remplac�. Ce planning n'ouvre et n'attribue aucun exercice.', 'subtle'));
    }
    function dessiner() { for (const v of [vueClasse, vueProf, vueComp, vueBulletin, vueComportement, vuePlanning]) try { v(); } catch (e) { console.error('Suivi de classe', e); etat.textContent = 'Une partie du suivi n'a pas pu s'afficher.'; } }
    async function charger() {
      const n = ++tour; D = null; B = {};
      if (sel.value) { etat.textContent = 'Lecture des preuves.'; try { const x = await rpc('gatl_t_cpro_preuves', { p_class: sel.value, p_depuis: (depuis.value || '2026-09-01') + 'T00:00:00+01:00' }); if (n !== tour) return; D = { ...x, eleves: x?.eleves || [], preuves: x?.preuves || [] }; B = window.GATLCproBilan?.bilan(D) || {}; etat.textContent = `${D.eleves.length} �l�ve(s) � ${D.preuves.filter(p => p.s !== 'a_evaluer').length} preuve(s) not�e(s)`; } catch (e) { if (n !== tour) return; etat.textContent = 'Preuves indisponibles : ' + (e?.message || 'r�essaie.'); } }
      dessiner();
    }
    sel.onchange = depuis.onchange = charger; await charger();
  }
  window.GATLSuivi = { ouvrir, calcul: { frise, repartir, modulesDe, proposer, bulletin, lundi, plus } };
})();

