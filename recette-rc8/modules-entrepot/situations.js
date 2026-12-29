'use strict';
/* Moteur des situations professionnelles. Brouillon gardé dans le navigateur ; la note part par resultats-modules.js si l'élève est connecté. */
(() => {
  const U = new URLSearchParams(location.search), app = document.getElementById('app'), F = window.GATLFeuille, lib = c => window.CPRO?.libelle(c) || '';
  const el = (t, x, c) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; }, mettre = (e, ...x) => { e.append(...x); return e; };
  const bouton = (t, f, c) => { const b = el('button', t, c); b.type = 'button'; b.onclick = f; return b; };
  const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, garder = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const SITES = { chateau: 'Château d’Épluches', noroit: 'Noroît' }; let site = SITES[U.get('site')] ? U.get('site') : lire('gatl-situations-site', 'chateau'); if (!SITES[site]) site = 'chateau';
  let taille = Number(lire('gatl-situations-taille', 1)) || 1; const regler = () => document.documentElement.style.setProperty('--taille', taille); regler();
  const cle = s => `gatl-situations:${site}:${s.id}`, neuf = () => ({ i: 0, r: {}, fini: {}, aide: {} });
  const nombre = t => { const x = String(t).trim().replace(/[\s\u202f\u00a0]/g, '').replace(',', '.'); return /^-?\d+(\.\d+)?$/.test(x) ? Number(x) : null; };
  const egal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  /* Part de réussite entre 0 et 1. Choix multiples : bonnes réponses moins mauvaises. Ordre : éléments bien placés. */
  function part(q, r) {
    if (q.t === 'nombre') return nombre(r) != null && Math.abs(nombre(r) - q.b) < .005 ? 1 : 0;
    if (q.t === 'choix') return r === q.b ? 1 : 0;
    if (q.t === 'multi') return Math.max(0, (r.filter(x => q.b.includes(x)).length - r.filter(x => !q.b.includes(x)).length) / q.b.length);
    if (q.t === 'ordre') return r.filter((x, i) => x === i).length / q.items.length;
    return 0;
  }
  const points = (s, e) => Math.round(s.q.reduce((t, q, i) => t + (q.p && i in e.fini ? part(q, e.r[i]) * q.p : 0), 0) * 2) / 2;
  const reponse = (q, r) => q.t === 'choix' ? q.o[r] : q.t === 'multi' ? r.map(i => q.o[i]).join(' ; ') : q.t === 'ordre' ? r.map((x, i) => `${i + 1}. ${q.items[x]}`).join(' ; ') : q.t === 'nombre' ? `${r} ${q.u}` : r;
  const bonne = q => q.t === 'choix' ? q.o[q.b] : q.t === 'multi' ? q.b.map(i => q.o[i]).join(' ; ') : q.t === 'ordre' ? q.items.map((x, i) => `${i + 1}. ${x}`).join(' ; ') : `${String(q.b).replace('.', ',')} ${q.u}`;
  const texteTaille = () => mettre(el('div', null, 'barre'), bouton('Texte plus petit', () => { taille = Math.max(.9, Math.round((taille - .1) * 10) / 10); garder('gatl-situations-taille', taille); regler(); }, 'second'), bouton('Texte plus grand', () => { taille = Math.min(1.5, Math.round((taille + .1) * 10) / 10); garder('gatl-situations-taille', taille); regler(); }, 'second'));
  function lecture(texte) { if (!('speechSynthesis' in window)) return []; const b = bouton('Écouter', () => { if (speechSynthesis.speaking) return speechSynthesis.cancel(); const m = new SpeechSynthesisUtterance(texte()); m.lang = 'fr-FR'; m.rate = .9; speechSynthesis.speak(m); }, 'second'); return [b]; }
  /* Voix anglaise : celle de l'ordinateur. Sans voix installée, on le dit et le texte reste lisible. */
  function dire(texte, info) {
    if (!('speechSynthesis' in window)) { info.textContent = 'La lecture à voix haute n’existe pas sur cet appareil. Lis le texte.'; return; }
    speechSynthesis.cancel(); const m = new SpeechSynthesisUtterance(texte), voix = speechSynthesis.getVoices(), en = voix.find(x => /^en[-_]GB/i.test(x.lang)) || voix.find(x => /^en/i.test(x.lang));
    m.lang = en?.lang || 'en-GB'; if (en) m.voice = en; m.rate = .85; info.textContent = voix.length && !en ? 'Aucune voix anglaise sur cet appareil : la prononciation peut être fausse.' : ''; speechSynthesis.speak(m);
  }
  const table = (cols, L, en) => { const t = el('table'), h = el('tr'), b = el('tbody'); for (const c of cols) { const x = el('th', c); x.scope = 'col'; h.append(x); } for (const l of L) b.append(mettre(el('tr'), ...l.map(c => c instanceof Node ? mettre(el('td'), c) : el('td', c)))); if (en) t.lang = 'en'; const z = mettre(el('div', null, 'tab'), mettre(t, mettre(el('thead'), h), b)); z.tabIndex = 0; z.setAttribute('role', 'region'); z.setAttribute('aria-label', 'Tableau : ' + cols.join(', ')); return z; };
  function csv(M) { const L = [['Date', 'Référence', 'Désignation', 'Type', 'Quantité', 'Document'], ...M.lignes.map(x => [x.date.split('-').reverse().join('/'), x.ref, x.nom, x.type, x.q, x.doc])]; const u = URL.createObjectURL(new Blob(['\ufeff' + L.map(l => l.join(';')).join('\r\n')], { type: 'text/csv' })), a = el('a'); a.href = u; a.download = M.fichier.replace('.xlsx', '.csv'); a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); }
  function plus(x) {
    if (!x) return []; const L = [], info = el('p', '', 'doux'); info.setAttribute('role', 'status');
    if (x.tableau) L.push(table(...x.tableau, x.en));
    if (x.audio) L.push(mettre(el('div', null, 'barre'), bouton('Écouter en anglais', () => dire(x.audio, info), 'second')), info, mettre(el('details'), el('summary', 'Lire ce qu’il dit'), Object.assign(el('p', x.audio), { lang: 'en' })));
    if (x.mots) L.push(table(['Anglais', 'Français', 'Écouter'], x.mots.map(([a, f]) => { const b = bouton('▶', () => dire(a, info), 'second mot'); b.setAttribute('aria-label', 'Écouter : ' + a); return [Object.assign(el('span', a), { lang: 'en' }), f, b]; })), info);
    if (x.fichiers) L.push(mettre(el('div', null, 'barre'), ...x.fichiers.map(([h, t]) => { const a = el('a', t, 'btn'); a.href = h; a.download = ''; return a; }), ...(x.csv ? [bouton('Télécharger en CSV', () => csv(x.csv), 'second')] : [])));
    return L;
  }
  const taire = () => { try { speechSynthesis.cancel(); } catch {} };

  function accueil() {
    taire(); history.replaceState(null, '', location.pathname + '?site=' + site); const L = window.GATL_SITUATIONS(site), z = el('div', null, 'liste');
    for (const s of L) { const e = lire(cle(s), neuf()), n = Object.keys(e.fini).length, fini = n === s.q.length; z.append(mettre(el('article', null, 'carte'), el('h2', s.titre), el('p', s.objectif), mettre(el('p', null, 'doux'), `${s.duree} min · ${s.niveau} · ${s.codes.join(', ')}`), el('p', fini ? `Terminée : ${String(points(s, e)).replace('.', ',')} / 20` : n ? `En cours : ${n} question(s) sur ${s.q.length}` : 'À commencer'), Object.assign(bouton(fini ? 'Revoir' : n ? 'Reprendre' : 'Commencer', () => ouvrir(s)), { ariaLabel: (fini ? 'Revoir : ' : n ? 'Reprendre : ' : 'Commencer : ') + s.titre }))); }
    const choix = mettre(el('div', null, 'barre'), ...Object.entries(SITES).map(([k, t]) => { const b = bouton(t, () => { site = k; garder('gatl-situations-site', k); accueil(); }, 'second'); b.setAttribute('aria-pressed', k === site); return b; }));
    app.replaceChildren(mettre(el('section', null, 'carte'), el('h1', 'Situations professionnelles'), el('p', 'Lis la situation, réponds, puis lis la correction. Tu peux t’arrêter : tes réponses sont gardées ici.'), el('h3', 'Mon entreprise'), choix, texteTaille()), z, mettre(el('p'), Object.assign(el('a', 'Retour aux modules'), { href: 'index.html' })));
  }
  function ouvrir(s) { const e = lire(cle(s), neuf()); if (!e.fini || !e.r) Object.assign(e, neuf()); history.replaceState(null, '', `${location.pathname}?site=${site}&situation=${s.id}`); if (Object.keys(e.fini).length === s.q.length) return bilan(s, e); page(s, e); }
  function page(s, e) {
    taire(); const i = e.i = Math.min(e.i, s.q.length - 1), q = s.q[i], fini = i in e.fini, sauver = () => garder(cle(s), e);
    const prog = el('progress'); prog.max = s.q.length; prog.value = Object.keys(e.fini).length; prog.setAttribute('aria-label', 'Avancement');
    const haut = mettre(el('section', null, 'carte'), el('h1', s.titre), el('p', s.contexte), el('p', s.role), mettre(el('p'), ...s.codes.map(c => el('span', `${c} · ${lib(c)}${s.provisoire ? ' · à confirmer' : ''}`, 'puce'))), prog, mettre(el('div', null, 'barre'), ...lecture(() => [s.contexte, s.role, q.l, ...(q.o || [])].join('. ')), bouton('Toutes les situations', accueil, 'second')));
    const docs = mettre(el('section', null, 'carte docs'), el('h2', 'Documents'), ...s.docs.map(([t, x, extra]) => { const d = mettre(el('details', null, 'workDoc'), el('summary', t), el('pre', x), ...plus(extra)); d.open = true; return d; }));
    const f = el('form', null, 'carte'), fs = el('fieldset'), retour = el('div'); retour.setAttribute('role', 'status'); fs.append(el('legend', `Question ${i + 1} sur ${s.q.length}. ${q.l}`)); let get;
    if (q.t === 'choix' || q.t === 'multi') { const L = q.o.map((o, k) => { const n = el('input'); n.type = q.t === 'choix' ? 'radio' : 'checkbox'; n.name = 'r'; n.checked = [].concat(e.r[i] ?? []).includes(k); fs.append(mettre(el('label', null, 'opt'), n, Object.assign(el('span', o), q.en ? { lang: 'en' } : {}))); return n; }); if (q.t === 'multi') fs.firstChild.append(' (plusieurs réponses)'); get = () => { const r = L.map((n, k) => n.checked ? k : -1).filter(k => k >= 0); return r.length ? q.t === 'choix' ? r[0] : r : null; }; }
    if (q.t === 'nombre') { const n = el('input'); n.type = 'text'; n.inputMode = 'decimal'; n.autocomplete = 'off'; n.value = e.r[i] ?? ''; n.setAttribute('aria-label', `${q.l} Réponse en ${q.u}`); fs.append(n, ' ' + q.u); get = () => nombre(n.value) == null ? null : n.value.trim(); }
    if (q.t === 'texte') { const n = el('textarea'); n.rows = 6; n.value = e.r[i] ?? ''; if (q.en) n.lang = 'en'; n.setAttribute('aria-label', q.l); fs.append(el('p', 'Vérifie que ton texte contient :'), mettre(el('ul'), ...q.criteres.map(c => el('li', c))), n); get = () => n.value.trim() || null; }
    if (q.t === 'ordre') { const m = q.items.map((_, k) => k).sort((a, b) => q.items[a].localeCompare(q.items[b], 'fr')), L = m.map(k => { const n = el('select'); n.append(new Option('Rang', '')); q.items.forEach((_, r) => n.append(new Option(r + 1, r))); const p = (e.r[i] || []).indexOf(k); n.value = p < 0 ? '' : p; n.setAttribute('aria-label', 'Rang de : ' + q.items[k]); fs.append(mettre(el('div', null, 'ligne'), el('span', q.items[k]), n)); return n; }); get = () => { const r = []; L.forEach((n, j) => { if (n.value !== '') r[+n.value] = m[j]; }); return r.filter(x => x != null).length === q.items.length ? r : null; }; }
    fs.disabled = fini; f.append(fs, retour);
    // Classement pas encore complet : gardé à part, sans compter comme une réponse.
    const rangs = q.t === 'ordre' ? [...fs.querySelectorAll('select')] : []; if (rangs.length && e.r[i] == null) (e.partiel?.[i] || []).forEach((v, k) => { if (rangs[k]) rangs[k].value = v; });
    f.oninput = () => { const r = get(); if (r != null) { e.r[i] = r; sauver(); } else if (rangs.length) { e.partiel = { ...e.partiel, [i]: rangs.map(n => n.value) }; sauver(); } };
    const nav = el('div', null, 'barre'); nav.style.marginTop = '12px';
    if (i) nav.append(bouton('Précédent', () => { e.i--; sauver(); page(s, e); }, 'second'));
    if (!fini) { if (q.aide) nav.append(bouton('Un indice', () => { e.aide[i] = 1; sauver(); retour.replaceChildren(el('p', 'Indice : ' + q.aide, 'faux')); }, 'second')); const b = el('button', 'Valider'); b.type = 'submit'; nav.append(b); }
    else nav.append(bouton(i + 1 < s.q.length ? 'Suivant' : 'Voir mon bilan', () => { if (i + 1 < s.q.length) { e.i++; sauver(); page(s, e); } else bilan(s, e); }));
    f.onsubmit = x => { x.preventDefault(); const r = get(); if (r == null) return retour.replaceChildren(el('p', q.t === 'nombre' ? 'Écris un nombre.' : q.t === 'ordre' ? 'Donne un rang différent à chaque étape.' : 'Donne ta réponse avant de valider.', 'faux')); e.r[i] = r; e.fini[i] = 1; sauver(); page(s, e); };
    if (fini) { const p = q.p ? part(q, e.r[i]) : null; retour.append(q.t === 'texte' ? mettre(el('div', 'Texte gardé. Ton professeur l’appréciera avec les critères ci-dessus.', 'juste'), ...(q.modele ? [el('p', 'Exemple possible, à comparer avec le tien :'), Object.assign(el('p', q.modele), { lang: q.en ? 'en' : 'fr' })] : [])) : mettre(el('div', null, p === 1 ? 'juste' : 'faux'), el('b', p === 1 ? 'Exact. ' : p > 0 ? 'En partie. ' : 'À revoir. '), q.pourquoi, ...(p < 1 ? [el('p', 'Réponse attendue : ' + bonne(q))] : []), ...(p < 1 && q.erreur ? [el('p', 'Erreur fréquente : ' + q.erreur)] : []))); }
    f.append(nav); app.replaceChildren(haut, docs, f); if (page.deja) { const l = f.querySelector('legend'); l.tabIndex = -1; l.focus({ preventScroll: true }); f.scrollIntoView({ block: 'nearest' }); } page.deja = true;
  }
  function bilan(s, e) {
    taire(); const n = points(s, e), pc = n * 5, niveau = pc >= 85 ? 4 : pc >= 60 ? 3 : pc >= 35 ? 2 : 1, NOM = ['', 'à retravailler avec de l’aide', 'fragile, à consolider', 'satisfaisante', 'très bonne'], aides = Object.keys(e.aide).length, rater = s.q.filter((q, i) => q.p && part(q, e.r[i]) < 1);
    // La note part une seule fois par essai terminé (resultats-modules.js) ; relire son bilan ne renvoie rien.
    if (!e.envoye) { e.envoye = Date.now(); garder('gatl-modules:situation-' + s.id, { note: n, date: e.envoye, entreprise: SITES[site], indices: aides }); }
    garder(cle(s), e);
    app.replaceChildren(mettre(el('section', null, 'carte'), el('h1', s.titre), el('h2', `${String(n).replace('.', ',')} / 20`), el('p', `Réussite ${NOM[niveau]} sur cette activité, ${aides ? `avec ${aides} indice(s)` : 'sans indice'}. Une seule activité ne suffit pas pour valider une compétence.`), el('p', 'Le texte n’est pas compté dans la note : ton professeur l’apprécie.')),
      mettre(el('section', null, 'carte'), el('h2', rater.length ? 'À reprendre' : 'Bravo'), ...(rater.length ? [mettre(el('ul'), ...rater.map(q => el('li', `${q.l} ${q.pourquoi}`)))] : [el('p', 'Toutes les réponses sont exactes. Essaie l’autre entreprise.')]), el('p', s.remed[1]), Object.assign(el('a', 'Ouvrir l’entraînement conseillé', 'btn second'), { href: s.remed[0] })),
      mettre(el('div', null, 'barre'), bouton('Imprimer / PDF', () => imprimer(s, e, n)), bouton('Relire mes réponses', () => { e.i = 0; page(s, e); }, 'second'), bouton('Recommencer', () => { localStorage.removeItem(cle(s)); ouvrir(s); }, 'second'), bouton('Toutes les situations', accueil, 'second')));
  }
  function imprimer(s, e, n) {
    const q = s.q.map((x, i) => ({ q: { type: 'long', label: x.l }, points: x.p, reponse: reponse(x, e.r[i]) }));
    F.ouvrir(F.page({ titre: s.titre, sousTitre: `${SITES[site]} · ${s.codes.map(c => c + ' ' + lib(c)).join(' ; ')}`, note: String(n).replace('.', ','), parties: [{ intro: [{ text: s.contexte + '\n' + s.role }], documents: s.docs.map(([title, text, x]) => ({ title, text: x?.audio ? text + '\n« ' + x.audio + ' »' : text, ...(x?.tableau ? { columns: x.tableau[0], rows: x.tableau[1] } : x?.mots ? { columns: ['Anglais', 'Français'], rows: x.mots } : {}) })), questions: q }] }));
  }
  window.GATLSituations = { part, bonne };
  const d = window.GATL_SITUATIONS(site).find(s => s.id === U.get('situation')); d ? ouvrir(d) : accueil();
})();
