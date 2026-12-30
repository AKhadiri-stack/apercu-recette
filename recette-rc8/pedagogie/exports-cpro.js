'use strict';
/* Onglet « Exports pédagogiques / CPRO » du portail professeur. Module indépendant : s'il ne se charge pas, le reste du portail fonctionne.
   Lecture seule : aucune écriture en base, aucun envoi vers CPRO ni vers un autre service. Les fichiers sont fabriqués dans le navigateur. */
window.GATLExportsCpro = (() => {
  const K = window.GATLExportCoeur, base = new URL('.', document.currentScript?.src || location.href).href;
  const el = (t, x, c) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; };
  const TYPES = { scenario: 'Scénario ou dossier', seance: 'Séance', sequence: 'Séquence complète', situation: 'Situation professionnelle', exercice: 'Exercice', '3d': 'Activité 3D', pfmp: 'Bilan PFMP', libre: 'Fiche vide' };
  let source = null, paquet3d = null, attente = null, etat = { dossiers: [], preuves: null, classe: null };
  const NOTE = 'Aucun envoi vers CPRO : tu recopies ou tu importes toi-même le fichier.';

  function charger() { // cadre caché : fiches de scénarisation, situations et mémos
    return source ||= new Promise((ok, ko) => { const f = el('iframe'); f.hidden = true; f.title = 'Source des fiches'; f.src = base + 'exports-cpro-source.html'; f.onload = () => f.contentWindow.GATLScenario ? ok(f.contentWindow) : ko(Error('Fiches indisponibles.')); f.onerror = () => ko(Error('Fiches indisponibles.')); document.body.append(f); }).catch(e => { source = null; throw e; });
  }
  const est3d = i => !!i.resultat_id || /3D|simulateur/i.test(i.type || '');
  const typeDe = i => /^Séance/.test(i.type) || /^SEANCE-/.test(i.id) ? 'seance' : est3d(i) ? '3d' : /^(Dossier|Mission|TP)/.test(i.type) ? 'scenario' : 'exercice';

  async function choix(type) {
    const w = await charger(), cat = (typeof ccData !== 'undefined' && ccData ? ccData : (await gatlLoadCatalogue()).data || {}).activites || [];
    if (type === 'pfmp' || type === 'libre') return [{ id: type === 'pfmp' ? 'PFMP' : 'FICHE', titre: type === 'pfmp' ? 'Bilan de PFMP à compléter' : 'Nouvelle fiche', type }];
    if (type === 'situation') return w.GATL_SITUATIONS(w.GATLScenario.site()).map(s => ({ id: 'situation-' + s.id, titre: s.titre, type, brut: s }));
    if (type === 'sequence') return (w.GATL_MEMOS.sequences || []).map(q => ({ id: q.id, titre: q.titre, type, plan: w.GATL_MEMOS.plan }));
    return cat.filter(i => i.statut === 'distinct' && typeDe(i) === type).map(i => ({ id: i.id, titre: i.titre, type, item: i }));
  }

  /* Contenu connu → champs. Ce qui n'est pas connu reste vide et signalé « à compléter ». */
  function memos(w, codes, seq) { return (w.GATL_MEMOS.memos || []).filter(m => seq ? m.seq === seq : (m.codes || []).some(c => codes.includes(c))).slice(0, seq ? 12 : 3); }
  const sansBalise = t => { const e = document.createElement('template'); e.innerHTML = String(t ?? ''); return (e.content.textContent || '').replace(/\s+/g, ' ').trim(); };
  function depuisFiche(c, f, w, i, m = null) { // m : mission complète, quand elle est connue (grille, aides, points à retenir…)
    const grille = (m?.rubric || []).filter(l => l?.[3]), aides = (m?.hints || []).length, retenir = (m?.consolidation || []).map(l => Array.isArray(l) ? l.map(sansBalise).filter(Boolean).join(' : ') : sansBalise(l)).filter(Boolean), pieges = f.pieges || [];
    const etapes = (m?.steps || []).map((s, n) => { const q = (s.questions || []).length; return (n + 1) + '. ' + sansBalise(s.title) + (s.brief ? ' : ' + sansBalise(s.brief) : '') + (q ? ' (' + q + ' question' + (q > 1 ? 's' : '') + ')' : ''); });
    const codes = [...new Set((f.codes?.length ? f.codes : i?.cpro || []))].map(k => typeof k === 'string' ? k : k?.ref || k?.code || '').filter(Boolean), M = memos(w, codes), ref = window.CPRO?.REF || {}, d = f.duree || '';
    return { id: c.id, type: TYPES[c.type], refs: [c.id, i?.bibliotheque, i?.resultat_id].filter(Boolean), codes, champs: {
      titre: f.titre || c.titre, formation: [f.formation || i?.classe, f.niveau].filter(Boolean).join(' · '), contexte: K.lignes([f.contexte, f.entreprise && 'Entreprise : ' + f.entreprise, f.role && 'Rôle de l’élève : ' + f.role]), problematique: f.problematique || '',
      materiel: est3d(i || {}) || c.type === '3d' ? 'Ordinateur, navigateur, entrepôt 3D GATL' : 'Ordinateur, navigateur, plateforme GATL', liens: i?.ouvrir ? new URL('../' + i.ouvrir, base).href : '', espace: '', secteur: 'Logistique', taches: K.lignes(f.etapes),
      competences: codes.map(k => k + (ref[k] ? ' · ' + ref[k] : '')).join('\n'), criteres: K.lignes(f.criteres), indicateurs: grille.map(l => l[0] + ' · niveau 3 : ' + l[3] + (l[4] ? ' · niveau 4 : ' + l[4] : '')).join('\n'), ressources: K.lignes(f.documents), objectifs: K.lignes(f.objectifs?.length ? f.objectifs : f.objectif), duree: d ? (/\D/.test(String(d)) ? String(d) : d + ' min') : '',
      prerequis: (m?.requires || []).length ? 'Activités à valider avant : ' + m.requires.join(', ') : '', savoirs: M.map(m => m.titre + '\n' + (m.mots || '')).join('\n\n'), deroulement: etapes.length ? K.lignes(etapes) : K.lignes((f.etapes || []).map((e, n) => (n + 1) + '. ' + e)), evaluation: K.lignes([f.bareme, f.preuve && 'Production attendue : ' + f.preuve]),
      differenciation: aides ? 'Aides graduées dans l’activité : ' + aides + ' indice' + (aides > 1 ? 's' : '') + ' ou série' + (aides > 1 ? 's' : '') + ' d’indices, ouverts par l’élève selon son besoin' : '',
      remediation: K.lignes([f.reprise && 'Entraînement proposé : ' + (f.reprise.titre || String(f.reprise)), pieges.length && 'Erreurs fréquentes à reprendre :', ...pieges]), trace: K.lignes([...retenir, ...M.map(m => m.methode).filter(Boolean)]) } };
  }
  /* Séance (Économie-droit, français, relation client…) : tout vient de la page que l'élève ouvre (GATL-eleves.html).
     Rien n'est ajouté : une rubrique absente de cette page reste « À compléter par l'enseignant ». */
  let cours = null;
  function objetApres(t, nom) { const d = t.indexOf(nom); if (d < 0) throw Error('Séances illisibles.'); let j = d + nom.length, n = 0, txt = false; const a = j; for (; j < t.length; j++) { const c = t[j]; if (txt) { if (c === '\\') j++; else if (c === '"') txt = false; } else if (c === '"') txt = true; else if (c === '{') n++; else if (c === '}' && !--n) break; } return JSON.parse(t.slice(a, j + 1)); }
  function chargerCours() {
    return cours ||= fetch(base + '../GATL-eleves.html').then(r => { if (!r.ok) throw Error('Séances introuvables.'); return r.text(); }).then(t => {
      const s = t.slice(t.indexOf('const scenarioMeta')), classes = {}, matieres = {}, aj = (c, p) => (classes[c] ||= []).push(p);
      for (const m of (s.match(/const classes = \{([\s\S]*?)\};/)?.[1] || '').matchAll(/'([^']+)':\s*\[([^\]]*)\]/g)) for (const p of m[2].matchAll(/'(\w)'/g)) aj(m[1], p[1]);
      for (const m of s.matchAll(/classes\["([^"]+)"\] = \[[^;]*'(\w)'\];/g)) aj(m[1], m[2]);
      for (const m of (s.match(/const subjects = \{([^}]*)\}/)?.[1] || '').matchAll(/(\w):'([^']*)'/g)) matieres[m[1]] = m[2];
      for (const m of s.matchAll(/subjects\.(\w) = "([^"]*)"/g)) matieres[m[1]] = m[2];
      const schemas = new Set([...(s.match(/const D = \{([\s\S]*?)\n\};/)?.[1] || '').matchAll(/^\s*(\w\d\d):/gm)].map(m => m[1]));
      return { lessons: objetApres(t, 'const lessons = '), classes, matieres, schemas };
    }).catch(e => { cours = null; throw e; });
  }
  const NOMBRE = /\b(deux|trois|quatre|cinq|six|sept|huit|neuf|dix|\d+)\b/i;
  async function seance(c, i) {
    const C = await chargerCours(), id = i.id.replace(/^SEANCE-/, ''), s = C.lessons[id]; if (!s) return null;
    const p = id[0], h = new DOMParser().parseFromString(s.documents || '', 'text/html').body, net = e => (e?.textContent || '').replace(/\s+/g, ' ').trim(), brut = q => net(new DOMParser().parseFromString(q, 'text/html').body);
    const titres = [...h.querySelectorAll('h3')], sous = e => { const L = []; for (let x = e.nextElementSibling; x && x.tagName !== 'H3'; x = x.nextElementSibling) L.push(net(x)); return L.filter(Boolean).join('\n'); }, estRepere = e => /^Repères?$/i.test(net(e));
    // Les séances n'ont pas toutes la même forme : à défaut de paragraphe « contexte », la situation est le premier texte donné à l'élève.
    const contexte = net(h.querySelector('.contexte')) || net([...h.querySelectorAll('p:not(.meta)')].find(e => net(e) && !/^Objectif/i.test(net(e))));
    const encadres = [...h.querySelectorAll('.repere')].map(net).filter(Boolean), reperes = encadres.length ? encadres : titres.filter(estRepere).map(sous).filter(Boolean), docs = titres.filter(e => !estRepere(e)).map(net).filter(Boolean), module = net(h.querySelector('.meta')).split('·')[1]?.trim();
    const Q = (s.questions || []).map(brut), prod = Q.find(q => /^Production professionnelle/i.test(q)), plus = Q.find(q => /^Pour approfondir/i.test(q)), base6 = Q.filter(q => q !== prod && q !== plus);
    // Phrases des consignes : la première dit quoi faire, les suivantes disent ce qui est attendu. Elles sont recopiées, jamais reformulées.
    const phrases = q => q.replace(/^\d+\.\s*/, '').replace(/^(Production professionnelle|Pour approfondir)\s*—\s*/i, '').match(/[^.!?]+[.!?]+/g)?.map(x => x.trim()) || [q], nom = q => q === prod ? 'Production professionnelle' : 'Question ' + (Q.indexOf(q) + 1);
    const tete = [...base6, ...(prod ? [prod] : [])], criteres = tete.flatMap(q => phrases(q).slice(1).map(x => nom(q) + ' : ' + x)), indicateurs = tete.flatMap(q => phrases(q).filter(x => NOMBRE.test(x)).map(x => nom(q) + ' : ' + x));
    const classes = Object.keys(C.classes).filter(k => C.classes[k].includes(p)), avant = Object.keys(C.lessons).filter(k => k[0] === p && k < id), absents = K.ABSENT, vrais = (i.cpro || []).filter(k => /^C\d(\.\d+)*$/.test(k)), schema = C.schemas.has(id);
    return { id: c.id, type: TYPES[c.type], refs: [c.id], codes: [...new Set(vrais)], champs: {
      titre: s.title || c.titre, formation: [classes.join(', '), C.matieres[p], module].filter(Boolean).join(' · '), contexte, problematique: s.objective ? 'Point de départ, objectif de la séance : ' + s.objective + '\nQuestion à formuler : ' + absents : '',
      materiel: 'Ordinateur, navigateur, plateforme GATL (ou fiche papier imprimable de la séance)', liens: new URL('../GATL-eleves.html', base).href, espace: '', secteur: '',
      taches: K.lignes([...base6.map((q, n) => /^\d+\./.test(q) ? q : (n + 1) + '. ' + q), prod]), competences: vrais.length ? vrais.map(k => k + ((window.CPRO?.REF || {})[k] ? ' · ' + window.CPRO.REF[k] : '')).join('\n') : (s.objective ? 'Capacité visée : ' + s.objective + '\n' : '') + 'Matière : ' + (C.matieres[p] || '') + '\nCodes de compétences CPRO : ' + absents,
      criteres: criteres.length ? 'Attendus écrits dans les consignes :\n' + K.lignes(criteres) : '', indicateurs: indicateurs.length ? 'Quantités demandées dans les consignes :\n' + K.lignes(indicateurs) : '',
      ressources: K.lignes([...(docs.length ? docs : ['Situation de travail donnée dans la séance']), reperes.length && 'Repères de cours', schema && 'Schéma d’aide']), objectifs: s.objective || '', duree: '',
      prerequis: avant.length ? 'Séances placées avant celle-ci dans la plateforme : ' + avant.map(k => k + ' · ' + C.lessons[k].title).join(' ; ') + '\nAutres prérequis : ' + absents : '', savoirs: K.lignes(reperes),
      deroulement: K.lignes(['Lire la situation' + (reperes.length ? ', les repères' : '') + (docs.length ? ' et ' + docs.length + ' document' + (docs.length > 1 ? 's' : '') : ''), ...(base6.length ? ['Répondre aux questions 1 à ' + base6.length] : []), prod && 'Rédiger la production professionnelle', plus && 'Traiter la question « Pour approfondir »', 'Relire, télécharger son travail et le déposer dans l’ENT'].filter(Boolean).map((x, n) => (n + 1) + '. ' + x)) + '\nDurée de chaque étape : ' + absents,
      evaluation: K.lignes([Q.length + ' réponses écrites, corrigées par le professeur (aucune note automatique dans cette séance)', prod && 'Production attendue : ' + prod.replace(/^[^—]*—\s*/, '')]) + '\nBarème : ' + absents,
      differenciation: K.lignes([schema && 'Aide : schéma affiché avec les documents', (reperes.length || docs.length) && 'Aide : documents et repères consultables pendant toute la séance', 'Rythme : brouillon conservé, séance reprise plus tard', 'Support : fiche papier imprimable', plus && 'Approfondissement : ' + plus.replace(/^[^—]*—\s*/, '')]),
      remediation: '', trace: K.lignes([reperes.length && 'Repères à conserver :', ...reperes, prod && 'Écrit de l’élève à conserver : production professionnelle.']) } };
  }
  // Contenu d'origine, pour la présentation de séance. Non énumérable : il n'entre dans aucun export.
  const source_ = (s, d) => Object.defineProperty(d, 'source', { value: s });
  async function dossier(c) {
    const w = await charger(), S = w.GATLScenario, i = c.item;
    if (c.type === 'pfmp' || c.type === 'libre') return { id: c.id, type: TYPES[c.type], refs: [], codes: [], champs: Object.fromEntries(K.CHAMPS.map(([k]) => [k, c.type === 'pfmp' ? ({ titre: 'Bilan de PFMP', contexte: 'Entreprise d’accueil : \nPériode (du … au …) : \nTuteur : ', taches: 'Activités confiées : ', evaluation: 'Appréciation du tuteur : \nObservations du professeur : ' })[k] || '' : ''])) };
    if (c.type === 'situation') { const s = c.brut; return source_({ situation: s }, depuisFiche(c, { titre: s.titre, contexte: s.contexte, role: s.role, objectif: s.objectif, documents: s.docs.map(x => x[0]), etapes: s.q.map(q => q.l), criteres: s.q.flatMap(q => q.criteres || []), codes: s.codes, bareme: s.q.reduce((t, q) => t + (q.p || 0), 0) + ' points', preuve: 'Réponses et écrit professionnel', reprise: s.remed?.[1] ? { titre: s.remed[1] } : null, pieges: s.q.map(q => q.erreur).filter(Boolean), duree: s.duree, niveau: s.niveau }, w)); }
    if (c.type === 'sequence') {
      const M = memos(w, [], c.id), codes = [...new Set(M.flatMap(m => m.codes || []))], cat = (await choix('scenario')).filter(x => x.item.cpro?.length && x.item.cpro.every(k => codes.includes(k))).slice(0, 10);
      const dates = Object.entries(c.plan || {}).filter(([, p]) => p[c.id]).map(([k, p]) => `${k} : du ${p[c.id][0].split('-').reverse().join('/')} au ${p[c.id][1].split('-').reverse().join('/')}`);
      const d = depuisFiche(c, { titre: c.id + ' · ' + c.titre, codes, objectifs: M.map(m => m.titre), etapes: cat.map(x => x.titre + ' (' + x.id + ')'), duree: dates.join('\n') }, w);
      d.champs.savoirs = M.map(m => m.titre + '\n' + (m.mots || '')).join('\n\n'); d.champs.trace = M.map(m => m.titre + '\n' + (m.methode || '')).join('\n\n'); d.refs = cat.map(x => x.id); return d;
    }
    if (/^SEANCE-/.test(i.id)) { const d = await seance(c, i).catch(() => null); if (d) return d; }
    let f = null, brut = null;
    if (i.bibliotheque && !/^PORT-WMS/.test(i.bibliotheque)) try { const m = await rpc('cel_get_mission', { p_id: i.bibliotheque, p_version: null, p_token: null }); if (m?.title || m?.steps) { brut = { ...m, title: m.title || i.titre }; f = S.fiche(brut); } } catch {}
    if (!f && /^logistique\/.*\.html$/.test(i.emplacement || '')) try { const r = await fetch(base + '../' + i.emplacement); if (r.ok) { const b = new DOMParser().parseFromString(await r.text(), 'text/html').getElementById('bank-content'); if (b) { brut = JSON.parse(b.textContent); f = S.fiche(brut); } } } catch {}
    if (!f && est3d(i)) try { paquet3d ||= fetch(base + '../demo-chateau-3d/entrepot-v34-portail.html').then(r => r.text()).then(t => JSON.parse(new DOMParser().parseFromString(t, 'text/html').getElementById('cel-package').textContent).data); const D = await paquet3d, m = Object.entries(D).find(([k, v]) => /^data\/missions\//.test(k) && (v.id === i.id || v.id === i.bibliotheque))?.[1]; if (m) { brut = m; f = S.fiche(m); } } catch { paquet3d = null; }
    return source_({ fiche: f, mission: brut && S.completer ? S.completer(brut) : brut }, depuisFiche(c, { ...(f || { objectif: i.notes, bareme: (i.type.match(/\(.*(pts|\/20).*\)/) || [''])[0].replace(/[()]/g, '') }), codes: i.cpro }, w, i, brut && S.completer ? S.completer(brut) : brut));
  }

  const telecharger = (nom, contenu, type) => { const a = el('a'), u = URL.createObjectURL(new Blob([contenu], { type })); a.href = u; a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); };
  const MIME = { csv: 'text/csv;charset=utf-8', json: 'application/json', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', zip: 'application/zip' };

  async function ouvrir() {
    const s = document.getElementById('gatlExports'); if (!s) return;
    if (s.dataset.pret) { if (attente) ajouter(attente); attente = null; return; }
    s.dataset.pret = '1'; style();
    const champ = (nom, e) => { const l = el('label', nom); l.append(e); return l; }, option = (e, L) => e.replaceChildren(...L.map(([v, t]) => new Option(t, v)));
    const info = el('p', '', 'xcInfo'); info.setAttribute('role', 'status');
    const dire = (t, alerte) => { info.textContent = t; info.classList.toggle('xcAlerte', !!alerte); };
    // 1. choisir
    const type = el('select'), cherche = el('input'), liste = el('select'), plus = el('button', 'Ajouter à l’export'), restaurer = el('input'); option(type, Object.entries(TYPES)); cherche.type = 'search'; cherche.placeholder = 'Titre, code ou compétence'; liste.multiple = true; liste.size = 7; plus.type = 'button'; restaurer.type = 'file'; restaurer.accept = '.json,application/json';
    const b1 = bloc('1. Choisir', champ('Type', type), champ('Rechercher', cherche), champ('Activités (Ctrl + clic pour en choisir plusieurs)', liste), plus, champ('Ou rouvrir une sauvegarde JSON', restaurer));
    // 2. élèves
    const avec = el('input'), classe = el('select'), groupe = el('select'), eleve = el('select'), debut = el('input'), fin = el('input'), codes = el('input'), portee = el('select'), anonyme = el('input'); avec.type = anonyme.type = 'checkbox'; anonyme.checked = true; debut.type = fin.type = 'date'; codes.placeholder = 'Toutes, ou C1.4.1 C2.2.1'; option(portee, [['activites', 'Activités choisies seulement'], ['tout', 'Toutes les activités de la période']]);
    const filtre = el('div', null, 'xcGrille'); filtre.hidden = true; filtre.append(champ('Classe', classe), champ('Groupe', groupe), champ('Élève', eleve), champ('Du', debut), champ('Au', fin), champ('Compétences', codes), champ('Résultats de', portee));
    const b2 = bloc('2. Résultats des élèves (facultatif)', coche(avec, 'Joindre les résultats et les preuves d’acquisition'), filtre, coche(anonyme, 'Remplacer les noms par « Élève 01 », « Élève 02 »…'));
    // 3. vérifier et modifier
    const onglets = el('div', null, 'xcOnglets'), zone = el('div'), b3 = bloc('3. Vérifier et compléter', onglets, zone);
    // 4. exporter
    const inclus = new Set(K.CHAMPS.map(c => c[0])), boites = el('div', null, 'xcCoches'); for (const [k, t] of K.CHAMPS) { const c = el('input'); c.type = 'checkbox'; c.checked = true; c.disabled = k === 'titre'; c.onchange = () => { c.checked ? inclus.add(k) : inclus.delete(k); apercu(); }; boites.append(coche(c, t)); }
    const detail = el('details'); detail.append(el('summary', 'Choisir les rubriques à exporter'), boites);
    const separes = el('input'); separes.type = 'checkbox'; const actions = el('div', null, 'xcActions'), vue = el('iframe'); vue.title = 'Aperçu de l’export'; vue.className = 'xcVue';
    for (const [k, t] of [['docx', 'Word (.docx)'], ['xlsx', 'Excel (.xlsx)'], ['csv', 'CSV'], ['pdf', 'Imprimer ou PDF'], ['json', 'Sauvegarde JSON']]) { const b = el('button', t); b.type = 'button'; b.dataset.format = k; b.onclick = () => exporter(k).catch(e => dire('Export impossible : ' + e.message, true)); actions.append(b); }
    const b4 = bloc('4. Prévisualiser et exporter', detail, coche(separes, 'Un fichier par activité (dans un .zip)'), actions, vue);
    // 5. CPRO
    const fichier = el('input'), relie = el('div'); fichier.type = 'file'; fichier.accept = '.csv,text/csv';
    const assiste = el('div'), b5 = bloc('5. Transfert assisté vers CPRO', el('p', 'Scénario : copie chaque champ, dans l’ordre du formulaire de CPRO. ' + NOTE), assiste,
      el('h4', 'Résultats : compléter le CSV exporté par CPRO'), el('p', 'Dans CPRO, exporte l’évaluation en CSV, charge-la ici, puis réimporte le fichier complété. Seules les cases vides reçoivent un niveau validé par toi. Une compétence non évaluée reste vide. Essai réel dans CPRO encore à faire : contrôle le résultat à l’écran avant d’enregistrer.'), champ('CSV exporté par CPRO (reste sur cet ordinateur)', fichier), relie);
    s.replaceChildren(el('h2', '📤 Exports pédagogiques / CPRO'), el('p', 'Prépare un scénario, une séance ou un bilan, puis exporte-le. Rien n’est modifié dans les notes. ' + NOTE, 'subtle'), info, b1, b2, b3, b4, b5);

    let candidats = [], actif = 0, classes = [];
    const montrerListe = () => { const q = K.plat(cherche.value); option(liste, candidats.filter(c => !q || K.plat([c.id, c.titre, ...(c.item?.cpro || [])].join(' ')).includes(q)).slice(0, 300).map(c => [c.id, c.titre + ' · ' + c.id])); };
    type.onchange = async () => { dire('Chargement…'); try { candidats = await choix(type.value); montrerListe(); dire(candidats.length + ' choix disponibles.'); } catch (e) { dire('Liste indisponible : ' + e.message, true); } };
    cherche.oninput = montrerListe;
    ajouter = async L => { plus.disabled = true; dire('Préparation des fiches…'); try { for (const c of L) { const d = await dossier(c), n = etat.dossiers.findIndex(x => x.id === d.id && !['PFMP', 'FICHE'].includes(d.id)); if (n >= 0) { actif = n; continue; } etat.dossiers.push(d); actif = etat.dossiers.length - 1; } montrer(); dire(etat.dossiers.length + ' activité(s) dans l’export.'); } catch (e) { dire('Fiche indisponible : ' + e.message, true); } finally { plus.disabled = false; } };
    plus.onclick = () => { const L = [...liste.selectedOptions].map(o => candidats.find(c => c.id === o.value)).filter(Boolean); L.length ? ajouter(L) : dire('Choisis au moins une activité dans la liste.', true); };
    restaurer.onchange = async () => { const f = restaurer.files[0]; if (!f) return; try { etat.dossiers.push(...K.relireJson(await f.text())); actif = etat.dossiers.length - 1; montrer(); dire('Sauvegarde rouverte.'); } catch (e) { dire(e.message, true); } restaurer.value = ''; };

    const classeActive = () => classes.find(c => c.id === classe.value), elevesDe = () => { const c = classeActive(), g = (c?.teams || []).find(t => t.id === groupe.value), m = g && (g.members || g.students || []).map(x => typeof x === 'string' ? x : x.id || x.student_id); return (c?.students || []).filter(e => e.active !== false && (!m || m.includes(e.id)) && (!eleve.value || e.id === eleve.value)).map(e => ({ id: e.id, nom: e.display_name || e.identifier, identifiant: e.identifier })); };
    const majClasse = async () => { const c = classeActive(); option(groupe, [['', 'Toute la classe'], ...(c?.teams || []).map(t => [t.id, t.label])]); option(eleve, [['', 'Tous'], ...(c?.students || []).filter(e => e.active !== false).map(e => [e.id, e.display_name || e.identifier])]); etat.preuves = null; if (!c) return; dire('Lecture des résultats…'); try { etat.preuves = (await rpc('gatl_t_cpro_preuves', { p_class: c.id, p_depuis: '2026-09-01T00:00:00Z' }))?.preuves || []; dire(''); } catch { dire('Résultats indisponibles pour cette classe.', true); } relier(); apercu(); };
    const ouvrirClasses = async () => { if (classes.length) return; classes = (await rpc('cel_t_classes') || []).filter(c => !c.archived); option(classe, classes.map(c => [c.id, c.label])); const deja = document.getElementById('classes')?.value; if (classes.some(c => c.id === deja)) classe.value = deja; await majClasse(); };
    avec.onchange = () => { filtre.hidden = !avec.checked; (avec.checked ? ouvrirClasses() : Promise.resolve()).then(apercu).catch(e => dire('Classes indisponibles : ' + e.message, true)); };
    classe.onchange = () => majClasse(); for (const e of [groupe, eleve, debut, fin, codes, portee, anonyme]) e.addEventListener('change', () => { relier(); apercu(); });

    const listeCodes = () => (codes.value.match(/C[1-4](\.\d+){1,2}/g) || []), resultatsChoisis = () => !avec.checked || !etat.preuves ? [] : K.resultats(etat.preuves, elevesDe(), { codes: listeCodes().length ? listeCodes() : portee.value === 'activites' ? [...new Set(etat.dossiers.flatMap(d => d.codes))].filter(c => window.CPRO?.REF?.[c]) : null, debut: debut.value, fin: fin.value, refs: portee.value === 'activites' ? etat.dossiers.flatMap(d => d.refs) : null });
    function paquet(D = etat.dossiers) {
      const p = { titre: D.length === 1 ? D[0].champs.titre || D[0].id : 'Export pédagogique · ' + D.length + ' activités', mention: 'Plateforme GATL · export du ' + new Date().toLocaleDateString('fr-FR') + ' · document de travail à relire.', anonyme: false, dossiers: D, competences: K.correspondance(D.flatMap(d => d.codes), window.CPRO?.REF), resultats: resultatsChoisis(), ref: window.CPRO?.REF || {} };
      return anonyme.checked ? K.anonymiser(p, ((classeActive() || (typeof selectedClass === 'function' ? selectedClass() : null))?.students || []).map(e => ({ id: e.id, nom: e.display_name || e.identifier, identifiant: e.identifier }))) : p;
    }
    const cles = () => K.CHAMPS.map(c => c[0]).filter(k => inclus.has(k));
    let minuteur; function apercu() { clearTimeout(minuteur); minuteur = setTimeout(() => { vue.hidden = !etat.dossiers.length && !resultatsChoisis().length; if (!vue.hidden) vue.srcdoc = K.html(paquet(), cles()); }, 250); }
    const produire = (f, p) => f === 'docx' ? K.docx(p, cles()) : f === 'xlsx' ? K.xlsx([['Activités', K.tableActivites(p, cles())], ['Compétences', K.tableCompetences(p)], ...(p.resultats.length ? [['Résultats', K.tableResultats(p)]] : [])]) : f === 'csv' ? K.csv([...K.tableActivites(p, cles()), ...(p.resultats.length ? [[], ...K.tableResultats(p)] : [])]) : K.json(p);
    async function exporter(f) {
      if (!etat.dossiers.length && !resultatsChoisis().length) { dire('Ajoute d’abord une activité ou des résultats.', true); return; }
      const nom = t => 'gatl-' + (K.plat(t).replace(/ /g, '-').slice(0, 60) || 'export'), p = paquet();
      if (f === 'pdf') { const w = el('iframe'); w.style.cssText = 'position:fixed;width:0;height:0;border:0'; w.srcdoc = K.html(p, cles()); w.onload = () => { w.contentWindow.focus(); w.contentWindow.print(); setTimeout(() => w.remove(), 60000); }; document.body.append(w); return; }
      if (separes.checked && etat.dossiers.length > 1) telecharger(nom(p.titre) + '-' + f + '.zip', K.zip(etat.dossiers.map((d, n) => [String(n + 1).padStart(2, '0') + '-' + nom(d.champs.titre || d.id) + '.' + f, produire(f, paquet([d]))])), MIME.zip);
      else telecharger(nom(p.titre) + '.' + f, produire(f, p), MIME[f]);
      dire('Fichier créé' + (p.resultats.length && !p.anonyme ? '. Il contient des noms d’élèves : garde-le dans un dossier protégé.' : '.'), p.resultats.length && !p.anonyme);
    }
    function montrer() {
      onglets.replaceChildren(...etat.dossiers.map((d, n) => { const b = el('button', d.champs.titre || d.id); b.type = 'button'; b.setAttribute('aria-pressed', n === actif); b.onclick = () => { actif = n; montrer(); }; return b; }));
      const d = etat.dossiers[actif]; zone.replaceChildren(); if (!d) { zone.append(el('p', 'Aucune activité choisie.')); assiste.replaceChildren(); apercu(); return; }
      const vides = el('p', '', 'subtle'), dit = () => { const m = K.manquants(d); vides.textContent = m.length ? K.ABSENT + ' : ' + m.join(', ') + '.' : 'Toutes les rubriques sont remplies.'; }; dit();
      const retirer = el('button', 'Retirer cette activité'); retirer.type = 'button'; retirer.className = 'secondary'; retirer.onclick = () => { etat.dossiers.splice(actif, 1); actif = Math.max(0, actif - 1); montrer(); };
      const C = K.correspondance(d.codes, window.CPRO?.REF), inconnues = C.filter(c => c.etat !== 'reconnue');
      zone.append(el('p', d.type + ' · ' + d.id + ' · ' + (C.length ? C.filter(c => c.etat === 'reconnue').length + ' compétence(s) reconnue(s) sur ' + C.length : 'aucune compétence associée')), ...(inconnues.length ? [el('p', 'Sans correspondance officielle : ' + inconnues.map(c => c.interne + ' (' + c.etat + ')').join(', ') + '.', 'xcAlerte')] : []), vides);
      for (const [partie, t] of [['cpro', 'Champs du formulaire de scénario CPRO'], ['prepa', 'Compléments pédagogiques']]) { const g = el('fieldset'); g.append(el('legend', t)); for (const [k, nom, p, n] of K.CHAMPS) if (p === partie) { const a = el(n > 1 ? 'textarea' : 'input'); if (n > 1) a.rows = n; a.value = d.champs[k] || ''; a.placeholder = K.ABSENT; a.classList.toggle('xcVide', K.incomplet(a.value) || !a.value); a.oninput = () => { d.champs[k] = a.value; a.classList.toggle('xcVide', K.incomplet(a.value) || !a.value.trim()); dit(); apercu(); }; a.onchange = () => transfert(d); g.append(champ(nom, a)); } zone.append(g); }
      zone.append(retirer); transfert(d); apercu();
    }
    function transfert(d) {
      assiste.replaceChildren(el('p', 'Fiche : ' + (d.champs.titre || d.id)), ...K.CHAMPS.filter(c => c[2] === 'cpro').map(([k, nom], n) => { const l = el('div', null, 'xcCopie'), b = el('button', 'Copier'), v = paquet([d]).dossiers[0].champs[k] || ''; b.type = 'button'; b.disabled = !v; b.setAttribute('aria-label', 'Copier : ' + nom);
        b.onclick = async () => { try { await navigator.clipboard.writeText(v); } catch { const t = el('textarea'); t.value = v; document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); } b.textContent = 'Copié ✓'; setTimeout(() => { b.textContent = 'Copier'; }, 1500); };
        l.append(el('strong', (n + 1) + '. ' + nom), el('span', v ? v.replace(/\n/g, ' / ').slice(0, 140) : K.ABSENT), b); return l; }));
    }
    let csvCpro = null; fichier.onchange = async () => { const f = fichier.files[0]; if (!f) return; try { csvCpro = K.lireCsvCpro(new TextDecoder('utf-8', { ignoreBOM: true }).decode(await f.arrayBuffer())); csvCpro.nom = f.name; await ouvrirClasses(); relier(); } catch (e) { csvCpro = null; relie.replaceChildren(); dire(e.message, true); } };
    function relier() {
      if (!csvCpro) return; const E = (classeActive()?.students || []).filter(e => e.active !== false).map(e => ({ id: e.id, nom: e.display_name || e.identifier })), ref = window.CPRO?.REF || {}, tE = el('div', null, 'xcGrille'), tC = el('div', null, 'xcGrille'), sE = [], sC = [];
      const cl = el('select'); option(cl, classes.map(c => [c.id, c.label])); cl.value = classe.value; cl.onchange = () => { classe.value = cl.value; majClasse(); };
      for (const c of csvCpro.eleves) { const m = el('select'); option(m, [['', 'Ne pas remplir'], ...E.map(e => [e.id, e.nom])]); m.value = K.trouverEleve(c.nom, E); sE.push([c.col, m]); tE.append(champ(c.nom, m)); }
      for (const c of csvCpro.lignes) { const m = el('select'); option(m, [['', 'Ne pas remplir'], ...Object.keys(ref).map(k => [k, k + ' · ' + ref[k].slice(0, 70)])]); m.value = ref[c.code] ? c.code : ''; sC.push([c.lig, m]); tC.append(champ(c.texte, m)); }
      const go = el('button', 'Créer le CSV complété'); go.type = 'button'; go.onclick = () => { if (!etat.preuves) { dire('Résultats indisponibles.', true); return; }
        const R = K.resultats(etat.preuves, E, { codes: Object.keys(ref), debut: debut.value, fin: fin.value }), cases = []; for (const [col, e] of sE) for (const [lig, k] of sC) if (e.value && k.value) { const r = R.find(x => x.e === e.value && x.code === k.value); if (r?.niveau) cases.push({ lig, col, niveau: r.niveau }); }
        const o = K.remplirCsvCpro(csvCpro, cases); telecharger(csvCpro.nom.replace(/\.csv$/i, '') + '-complete.csv', o.texte, MIME.csv); dire(`${o.ecrites} case(s) remplie(s), ${o.gardees} déjà remplie(s) laissée(s) telle(s) quelle(s). Vérifie l’écran de CPRO avant d’enregistrer.`); };
      relie.replaceChildren(champ('Classe', cl), el('h4', 'Élèves'), tE, el('h4', 'Compétences'), tC, el('p', 'Lettres utilisées : ' + [4, 3, 2, 1].map(n => n + ' → ' + csvCpro.lettres[n]).join(', ') + '. Correspondance proposée, à confirmer par ton équipe.'), go);
    }
    montrer(); await type.onchange(); if (attente) { const a = attente; attente = null; await ajouter(a); }
    s.gatlTest = { paquet, produire, etat };
  }
  let ajouter = L => { attente = L; };
  const bloc = (t, ...n) => { const s = el('section', null, 'xcBloc'); s.append(el('h3', t), ...n); return s; }, coche = (c, t) => { const l = el('label', null, 'xcCoche'); l.append(c, ' ' + t); return l; };
  function style() { if (document.getElementById('xcStyle')) return; const s = el('style'); s.id = 'xcStyle'; s.textContent = `#gatlExports .xcVide{background:#fff8ea;border-color:#d99a3a}#gatlExports .xcVide::placeholder{color:#8a4b00;opacity:1}#gatlExports .xcBloc{border:1px solid #cfe2f5;border-radius:12px;padding:14px;margin:12px 0;background:#fff}#gatlExports h3{margin:0 0 8px}#gatlExports .xcGrille{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:8px}#gatlExports label{display:block;margin:6px 0}#gatlExports .xcCoche{display:flex;gap:8px;align-items:center;min-height:32px}#gatlExports .xcCoche input{width:auto;flex:none}#gatlExports select,#gatlExports input:not([type=checkbox]),#gatlExports textarea{width:100%;box-sizing:border-box}#gatlExports .xcOnglets,#gatlExports .xcActions{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}#gatlExports .xcOnglets button{max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;background:#fff;color:#0a2f6b;border:1px solid #7a8da1}#gatlExports .xcOnglets button[aria-pressed=true]{background:#0a2f6b;color:#fff}#gatlExports .xcCoches{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))}#gatlExports .xcVue{width:100%;height:460px;border:1px solid #9fb3c8;border-radius:8px;background:#fff}#gatlExports .xcCopie{display:grid;grid-template-columns:minmax(130px,230px) minmax(0,1fr) auto;gap:8px;align-items:center;border-bottom:1px solid #e3eaf1;padding:6px 0}#gatlExports .xcCopie span{overflow-wrap:anywhere;font-size:.9rem}#gatlExports .xcAlerte{color:#8a2b00;font-weight:700}@media(max-width:700px){#gatlExports .xcCopie{grid-template-columns:1fr auto}#gatlExports .xcCopie span{grid-column:1/-1;grid-row:2}}`; document.head.append(s); }
  /* Bouton de la fiche complète d'une activité */
  function bouton(item) { const b = el('button', '📤 Exporter vers CPRO', 'no-print'); b.type = 'button'; b.onclick = () => { attente = [{ id: item.id, titre: item.titre, type: typeDe(item), item }]; document.getElementById('ccSheet')?.close(); showTab('gatlExports'); }; return b; }
  return { charger, choix, dossier, mission: id => rpc('cel_get_mission', { p_id: id, p_version: null, p_token: null }), typeDe, TYPES, ouvrir: () => ouvrir().catch(e => { const s = document.getElementById('gatlExports'); if (s) { delete s.dataset.pret; s.replaceChildren(el('h2', '📤 Exports pédagogiques / CPRO'), el('p', 'Écran indisponible : ' + e.message)); } }), bouton };
})();
