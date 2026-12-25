'use strict';
/* Suivi de classe (professeur) : lecture rapide, planning, bulletin, comportement, PFMP.
   Deux sources : une classe fictive (Noroît ou Château d'Épluches), ou la classe réelle quand la page est ouverte
   depuis le tableau de bord connecté (pont RC8Prof.pontSuivi, lecture par les fonctions déjà installées).
   Les saisies propres à cette page (observations, appréciations, planning, carnets importés) restent dans le navigateur du professeur. */
(() => {
  const S = window.GATLSuiviCommun, P = window.GATLPfmpRegles, PL = window.GATLPlanning, F = window.GATLFeuille, BASE = window.GATL_MEMOS;
  const $ = i => document.getElementById(i), lib = c => window.CPRO?.libelle(c) || '', AUJ = S.iso(new Date());
  const el = (t, x, c) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; };
  const mettre = (e, ...x) => { e.append(...x); return e; };
  const bouton = (t, f, c) => { const b = el('button', t, c); b.type = 'button'; b.onclick = f; return b; };
  const badge = n => el('span', S.LIVRET[n], 'badge n' + n);
  const fr = d => P.fr(String(d).slice(0, 10)), num = v => String(Math.round(v * 10) / 10).replace('.', ',');
  const pont = (() => { try { return parent !== window ? parent.RC8Prof?.pontSuivi || null : null; } catch { return null; } })();
  const CATEGORIES = ['Ponctualité', 'Assiduité', 'Participation', 'Respect des consignes', 'Respect des personnes', 'Respect du matériel', 'Sécurité', 'Autonomie', 'Travail en équipe', 'Communication', 'Persévérance', 'Progrès', 'Incident', 'Accompagnement'];
  const NATURES = ['Point d’appui', 'À améliorer', 'Fait à suivre'], ETIQUETTE = /\b(paresseu|fainéant|insolent|ingérable|nul(le)?s?\b|toujours|jamais|incapable|mauvais (élève|esprit)|violent)/i;
  const BLOCS = { C1: 'Réception et stockage', C2: 'Préparation et expédition', C3: 'Qualité et amélioration', C4: 'Conduite d’engins' };
  const PERIODES = ['Trimestre 1', 'Trimestre 2', 'Trimestre 3'];

  let classe = null, B = {}, profils = {}, local = {}, activites = [], onglet = 'general', choix = null, recherche = '';
  const vide = () => ({ mode: 'semi', plan: '', obs: [], appr: {}, planning: {}, absents: {}, pfmp: {} });
  const cle = () => 'gatl-suivi-classe-v1:' + classe.id;
  const garder = () => { try { localStorage.setItem(cle(), JSON.stringify(local)); dire('Enregistré dans ce navigateur à ' + new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) + '.'); } catch { dire('Enregistrement impossible dans ce navigateur : exporte tes données.'); } };
  const dire = t => { $('etat').textContent = t; };
  const nom = id => classe.eleves.find(e => e.id === id)?.nom || 'Élève absent de la liste';

  /* Classe fictive : reproductible (pas de tirage au hasard), 12 élèves, profils variés. */
  function fictive(site) {
    const N = site === 'noroit', eleves = Array.from({ length: 12 }, (_, i) => ({ id: site + '-' + (i + 1), nom: `Élève ${N ? 'N' : 'C'}${String(i + 1).padStart(2, '0')}` })), preuves = [];
    const codes = N ? ['C1.2.1', 'C1.4.1', 'C1.4.2', 'C1.5.1', 'C1.6.2', 'C4.1.1', 'C3.2.2'] : ['C1.2.1', 'C1.4.1', 'C1.6.1', 'C2.2.1', 'C2.2.3', 'C2.2.5', 'C3.4.1'];
    const parc = N ? ['Noroît · contrôle au quai', 'Noroît · rangement grande hauteur', 'Noroît · inventaire'] : ['Château d’Épluches · réception', 'Château d’Épluches · préparation', 'Château d’Épluches · étiquetage'];
    eleves.forEach((e, i) => { if (i === 11) return; codes.forEach((c, j) => { const n = 1 + (i * 3 + j) % 5; for (let k = 0; k < n; k++) preuves.push({ e: e.id, c, r: 'FICTIF-' + (j + k) % 3, t: parc[(j + k) % 3], d: S.plus(AUJ, -((n - k) * 11 + (i === 10 ? 30 : i % 4))), p: Math.max(1, Math.min(20, 5 + (i * 5 + j * 4) % 12 + (i % 3 ? k : -k))), m: 20, s: k % 2 ? 'exercice' : '3d', a: ['Guidé', 'Avec aide', 'Seul'][Math.min(2, (i + k) % 4)] }); }); if (i % 5 === 0) preuves.push({ e: e.id, c: codes[0], r: 'FICTIF-X', t: parc[0], d: AUJ, s: 'a_evaluer' }); });
    return { id: 'fictive-' + site, nom: `Classe fictive · ${N ? 'Noroît' : 'Château d’Épluches'}`, fictive: true, site, eleves, preuves };
  }
  async function catalogue() {
    const site = classe.site || 'chateau', sit = window.GATL_SITUATIONS(site).map(s => ({ id: 'situation-' + s.id, titre: 'Situation : ' + s.titre, cpro: s.codes, ouvrir: `modules-entrepot/situations.html?site=${site}&situation=${s.id}`, ouverture: 'lien' }));
    activites = [...activites.filter(a => a.ouverture !== 'lien'), ...sit]; if (activites.length > sit.length) return;
    const t = await (await fetch('../plateforme-eleves.html')).text(), j = JSON.parse(new DOMParser().parseFromString(t, 'text/html').getElementById('catalogue-inline').textContent);
    activites = [...sit, ...j.activites.filter(a => S.codesDe(a).length && a.ouverture !== 'aucune' && !/copie du groupe/i.test(a.titre))];
  }
  async function charger(id) {
    dire('Chargement de la classe…');
    try {
      classe = id.startsWith('fictive-') ? fictive(id.slice(8)) : await pont.donnees(id);
      await catalogue().catch(() => dire('Catalogue indisponible : le planning ne pourra pas proposer d’activités.'));
    } catch (e) { dire('Classe indisponible : ' + (e?.message || 'réessaie.')); return; }
    local = vide(); try { const x = JSON.parse(localStorage.getItem(cle()) || 'null'); if (x && typeof x === 'object') local = { ...vide(), ...x }; } catch {}
    if (classe.fictive && !Object.keys(local.pfmp).length) classe.eleves.slice(0, 3).forEach((e, i) => { const c = P.exemple(classe.site); if (i === 2) { c.periodes[0].entreprise = ''; c.periodes[0].debut = S.plus(AUJ, 14); c.periodes[0].fin = S.plus(AUJ, 34); c.journal = []; } local.pfmp[e.id] = c; });
    if (!BASE.plan[local.plan]) local.plan = Object.keys(BASE.plan).find(p => classe.nom.includes(p)) || Object.keys(BASE.plan)[0];
    B = S.bilan(classe.preuves); profils = Object.fromEntries(classe.eleves.map(e => [e.id, S.profil(B[e.id], AUJ)])); choix = classe.eleves[0]?.id || null;
    dire(`${classe.eleves.length} élèves · ${classe.preuves.length} preuves · ${classe.fictive ? 'données fictives' : 'lecture de la base ; tes saisies restent dans ce navigateur'}.`); dessiner();
  }

  // Alertes : du plus urgent au moins urgent --------------------------------------------------
  function alertes() {
    const L = [], a = (n, e, t, o = 'eleves') => L.push({ n, e, t, o });
    for (const e of classe.eleves) {
      const p = profils[e.id], c = local.pfmp[e.id];
      if (!p.codes.length) a(1, e.id, 'aucune preuve enregistrée'); else if (p.inactif) a(2, e.id, 'aucune preuve depuis plus de trois semaines (dernière le ' + fr(p.derniere) + ')');
      if (p.fragiles.length >= 3) a(p.fragiles.length > p.codes.length * .6 ? 1 : 2, e.id, `${p.fragiles.length} compétences à renforcer sur ${p.codes.length}`);
      if (p.progres != null && p.progres <= -15) a(2, e.id, `résultats récents en baisse de ${-p.progres} points`);
      if (p.attente) a(2, e.id, `${p.attente} copie(s) à corriger`);
      if (c) for (const x of P.alertes(c, AUJ)) a(x.n, e.id, x.texte, 'pfmp');
      for (const o of local.obs) if (o.e === e.id && o.suivi && o.suivi <= AUJ && !o.clos) a(2, e.id, 'suivi prévu le ' + fr(o.suivi) + ' : ' + o.categorie.toLowerCase(), 'comportement');
    }
    return L.sort((x, y) => x.n - y.n);
  }
  function listeAlertes(L) {
    if (!L.length) return [el('p', 'Aucune alerte.')];
    return L.map(x => { const d = el('div', null, 'alerte' + (x.n === 1 ? ' urgent' : '')), b = bouton(nom(x.e), () => { choix = x.e; montrer(x.o); }, 'lien'); d.append(el('b', x.n === 1 ? 'Prioritaire · ' : 'À prévoir · '), b, ' : ' + x.t); return d; });
  }
  const pile = c => { const n = [0, 0, 0, 0, 0]; for (const e of classe.eleves) n[B[e.id]?.[c]?.niveau || 0]++; const d = el('div', null, 'pile'); d.setAttribute('role', 'img'); d.setAttribute('aria-label', S.LIVRET.map((t, i) => `${t} : ${n[i]}`).join(', ')); d.title = d.getAttribute('aria-label'); for (const i of [4, 3, 2, 1]) if (n[i]) { const x = el('i', null, 'n' + i); x.style.width = n[i] / classe.eleves.length * 100 + '%'; d.append(x); } return { d, n }; };
  const codesClasse = () => [...new Set(classe.preuves.map(x => x.c))].sort(window.CPRO?.ordre);
  const panneau = (titre, ...x) => mettre(el('section', null, 'panel'), el('h2', titre), ...x);
  function tableau(cols, lignes) { const t = el('table'), h = el('tr'), tb = el('tbody'), z = el('div', null, 'tab'); for (const c of cols) { const th = el('th', c); th.scope = 'col'; h.append(th); } for (const l of lignes) { const r = el('tr'); for (const c of l) { const d = el('td'); d.append(c ?? '—'); r.append(d); } tb.append(r); } t.append(mettre(el('thead'), h), tb); z.append(t); z.tabIndex = 0; z.setAttribute('role', 'region'); z.setAttribute('aria-label', cols[0] + ' : tableau'); return z; }
  function champ(t, v, f, { options, type = 'text', lignes, large } = {}) { const l = el('label', t, large ? 'large' : ''), i = el(options ? 'select' : lignes ? 'textarea' : 'input'); if (options) for (const o of options) i.append(Array.isArray(o) ? new Option(o[1], o[0]) : new Option(o, o)); else if (lignes) i.rows = lignes; else i.type = type; i.value = v ?? ''; i.setAttribute('aria-label', t); i.onchange = () => f(i.value); l.append(i); return l; }
  const choixEleve = () => champ('Élève', choix, v => { choix = v; dessiner(); }, { options: classe.eleves.map(e => [e.id, e.nom]) });

  const VUES = {
    general: ['Vue générale', v => {
      const A = alertes(), suivre = new Set(A.filter(x => x.n === 1).map(x => x.e)), codes = codesClasse(), tous = classe.eleves.flatMap(e => Object.values(B[e.id] || {})).filter(c => c.preuves.length), ok = tous.filter(c => c.niveau >= 3).length;
      const place = classe.eleves.filter(e => local.pfmp[e.id]), sans = place.filter(e => !P.resume(local.pfmp[e.id], AUJ).place), att = classe.eleves.reduce((s, e) => s + profils[e.id].attente, 0);
      const c = el('div', null, 'cartes'); for (const [n, t, coul, o] of [[suivre.size, 'élève(s) à voir en priorité', '#b3261e', 'alertes'], [tous.length ? Math.round(ok / tous.length * 100) + ' %' : '—', 'des positionnements sont maîtrisés', '#25753f', 'competences'], [att, 'copie(s) à corriger', '#a75200', 'alertes'], [place.length ? sans.length + ' / ' + place.length : '—', 'carnet(s) PFMP sans entreprise', '#1a73c4', 'pfmp']]) { const d = el('div', null, 'carte'); d.style.setProperty('--t', coul); d.append(el('b', String(n)), el('span', t), el('br'), bouton('Voir', () => montrer(o), 'lien')); d.querySelector('button').setAttribute('aria-label', 'Voir : ' + t); c.append(d); }
      const comp = panneau('Compétences de la classe'); for (const x of codes.map(k => ({ k, ...pile(k) })).sort((a, b) => (b.n[1] + b.n[2]) - (a.n[1] + a.n[2])).slice(0, 6)) comp.append(mettre(el('div', null, 'ligne'), el('span', x.k + ' · ' + lib(x.k)), x.d, el('b', `${x.n[1] + x.n[2]} fragile(s)`)));
      comp.append(el('p', 'Vert : maîtrisé. Orange et rouge : à renforcer. Gris : pas encore évalué.', 'doux'));
      const f = panneau('Trouver un élève'), z = el('div'), q = champ('Nom ou code', recherche, () => {}); q.querySelector('input').type = 'search';
      const lister = () => { const L = classe.eleves.filter(e => e.nom.toLowerCase().includes(recherche.toLowerCase())); z.replaceChildren(tableau(['Élève', 'À renforcer', 'Points forts', 'Autonomie', 'Dernière preuve'], L.map(e => { const p = profils[e.id]; return [bouton(e.nom, () => { choix = e.id; montrer('eleves'); }, 'lien'), String(p.fragiles.length), String(p.forts.length), p.autonomie || 'Non renseignée', p.derniere ? fr(p.derniere) : 'Aucune']; }))); };
      q.querySelector('input').oninput = e => { recherche = e.target.value; lister(); }; lister(); f.append(q, z);
      v.append(c, mettre(el('div', null, 'deux'), panneau('À faire en premier', ...listeAlertes(A.filter((x, i) => A.findIndex(y => y.e === x.e) === i).slice(0, 6))), comp), f);
    }],
    eleves: ['Élèves', v => {
      const p = profils[choix], b = B[choix] || {}, faites = new Set(classe.preuves.filter(x => x.e === choix).map(x => x.r)), rec = S.conseils([...p.fragiles, ...p.aConfirmer], activites, faites, 3), liste = (L, t) => L.length ? mettre(el('ul'), ...L.slice(0, 5).map(c => el('li', `${c} · ${lib(c)}`))) : el('p', t);
      const conseil = !p.codes.length ? 'Prévoir une première activité courte et guidée.' : p.fragiles.length >= 3 ? 'Reprendre une compétence à la fois, en petit groupe, avec un modèle.' : p.fragiles.length ? 'Proposer une activité guidée, puis la même tâche sans aide.' : 'Proposer une situation avec aléa ou un rôle de tuteur.';
      const obs = local.obs.filter(o => o.e === choix).slice(0, 4);
      v.append(panneau('Fiche élève', choixEleve(), mettre(el('p'), `Autonomie observée : ${p.autonomie || 'non renseignée'}. Progrès récents : ${p.progres == null ? 'pas assez de recul' : (p.progres > 0 ? '+' : '') + p.progres + ' points'}. Dernière preuve : ${p.derniere ? fr(p.derniere) : 'aucune'}.`), el('p', 'Ces repères aident à décider. Ils ne sont pas un jugement et restent à croiser avec tes observations.', 'doux')),
        mettre(el('div', null, 'deux'), panneau('Points forts', liste(p.forts, 'Pas encore de point fort confirmé par deux activités.')), panneau('Compétences prioritaires', liste(p.fragiles, 'Aucune compétence fragile.')),
          panneau('Accompagnement conseillé', el('p', conseil), ...(rec.length ? [el('p', 'Exercices recommandés :'), mettre(el('ul'), ...rec.map(x => el('li', `${x.a.titre} (${x.codes.join(', ')})`)))] : [])), panneau('Dernières observations', ...(obs.length ? obs.map(o => el('p', `${fr(o.date)} · ${o.categorie} · ${o.faits}`)) : [el('p', 'Aucune observation.')]))),
        panneau('Compétences et preuves', tableau(['Compétence', 'Niveau', 'Preuves', 'Tendance', 'Autonomie'], Object.keys(b).filter(c => b[c].preuves.length).sort(window.CPRO?.ordre).map(c => { const x = b[c], n = mettre(el('span'), badge(x.niveau)); n.append(' ' + (x.valide ? 'validé' : x.fiable ? 'proposé' : 'à confirmer')); const d = mettre(el('details'), el('summary', `${x.preuves.length} preuve(s), ${x.situations} activité(s)`), mettre(el('ul'), ...x.preuves.slice().reverse().map(y => el('li', `${fr(y.d)} · ${y.t || y.r} · ${Math.round(y.pct)} %`)))); return [c + ' · ' + lib(c), n, d, x.tendance == null ? '—' : (x.tendance > 0 ? '+' : '') + x.tendance + ' pts', x.autonomie || '—']; }))));
    }],
    competences: ['Compétences', v => {
      const vues = codesClasse(), attendues = [...new Set((BASE.sequences || []).filter(s => BASE.plan[local.plan]?.[s.id]?.[0] <= AUJ).flatMap(s => BASE.memos.filter(m => m.seq === s.id).flatMap(m => m.codes)))], jamais = attendues.filter(c => !vues.includes(c));
      v.append(panneau('Répartition par compétence', ...vues.map(k => { const x = pile(k), s = new Set(classe.preuves.filter(p => p.c === k).map(p => p.r)).size; return mettre(el('div', null, 'ligne'), el('span', `${k} · ${lib(k)}`), x.d, el('small', s + ' activité(s)')); })),
        panneau('Compétences prévues, sans aucune preuve', jamais.length ? mettre(el('ul'), ...jamais.map(c => el('li', c + ' · ' + lib(c)))) : el('p', 'Toutes les compétences déjà prévues ont au moins une preuve.')), el('p', 'Pour valider un niveau, utilise l’onglet « Bilan CPro » du tableau de bord : ta décision remplace la proposition.', 'doux'));
    }],
    planning: ['Planning', planning],
    pfmp: ['PFMP', v => {
      const f = el('input'); f.type = 'file'; f.accept = '.json'; f.hidden = true; f.onchange = async () => { try { local.pfmp[choix] = P.lire(JSON.parse(await f.files[0].text())); garder(); dessiner(); dire('Carnet rattaché à ' + nom(choix) + '.'); } catch { dire('Ce fichier n’est pas un carnet PFMP.'); } };
      const c = local.pfmp[choix], L = classe.eleves.map(e => { const x = local.pfmp[e.id], r = x && P.resume(x, AUJ); return [bouton(e.nom, () => { choix = e.id; dessiner(); }, 'lien'), !x ? 'Carnet non reçu' : r.place ? r.prochaine.entreprise : r.prochaine ? 'Sans entreprise' : 'Aucune période à venir', x ? `${r.envoyees} envoyée(s)` : '—', r?.prochaine ? `${fr(r.prochaine.debut)} au ${fr(r.prochaine.fin)}` : '—', x ? `${r.faites} / ${x.objectif} sem.` : '—', x ? String(P.alertes(x, AUJ).length) : '—']; });
      const sans = classe.eleves.filter(e => { const x = local.pfmp[e.id]; return !x || !P.resume(x, AUJ).place; });
      v.append(panneau('Où en est la classe', el('p', `${sans.length} élève(s) sans entreprise confirmée ou sans carnet reçu.`), tableau(['Élève', 'Entreprise', 'Candidatures', 'Dates', 'Semaines faites', 'Alertes'], L)));
      const d = panneau('Carnet de l’élève', mettre(el('div', null, 'barre'), choixEleve(), bouton('Importer son carnet', () => f.click(), 'second'), f)); v.append(d);
      if (!c) { d.append(el('p', 'Demande à l’élève son fichier de sauvegarde (page « Mon carnet PFMP »).')); return; }
      d.append(...P.alertes(c, AUJ).map(a => el('p', a.texte, 'alerte' + (a.n === 1 ? ' urgent' : ''))), tableau(['Journée', 'Missions', 'Autonomie', 'Compétences', 'Tuteur'], c.journal.map(j => [fr(j.date), j.mission, j.aide, j.codes.join(', '), j.tuteur || '—'])));
      const ev = c.evaluation ??= { visite: '', bilan: '' }; d.append(mettre(el('div', null, 'grille'), champ('Échange avec le tuteur et visite', ev.visite, x => { ev.visite = x; garder(); }, { lignes: 3 }), champ('Mon évaluation de la période', ev.bilan, x => { ev.bilan = x; garder(); }, { lignes: 3 })));
    }],
    comportement: ['Comportement', v => {
      const n = { date: AUJ, categorie: CATEGORIES[0], nature: NATURES[0], faits: '', suite: '', suivi: '' }, av = el('p', '', 'alerte'); av.hidden = true; av.setAttribute('role', 'status');
      const faits = champ('Ce que j’ai vu ou entendu (faits datés, sans interprétation)', '', x => n.faits = x, { lignes: 3, large: true }), t = faits.querySelector('textarea');
      t.oninput = () => { n.faits = t.value; const m = t.value.match(ETIQUETTE); av.hidden = !m; if (m) av.textContent = `« ${m[0]} » ressemble à une étiquette. Décris plutôt le fait : quoi, quand, combien de fois.`; };
      v.append(panneau('Nouvelle observation', mettre(el('div', null, 'grille'), choixEleve(), champ('Date', AUJ, x => n.date = x, { type: 'date' }), champ('Sujet', n.categorie, x => n.categorie = x, { options: CATEGORIES }), champ('Nature', n.nature, x => n.nature = x, { options: NATURES }), faits, champ('Suite donnée ou aide proposée', '', x => n.suite = x, { large: true }), champ('À revoir le (facultatif)', '', x => n.suivi = x, { type: 'date' })), av,
        bouton('Ajouter l’observation', () => { if (!n.faits.trim() || !n.date) return dire('Décris le fait et sa date avant d’ajouter.'); local.obs.unshift({ id: P.id(), e: choix, ...n }); garder(); dessiner(); })));
      const L = local.obs.filter(o => o.e === choix), k = NATURES.map(x => `${x} : ${L.filter(o => o.nature === x).length}`).join(' · ');
      v.append(panneau('Observations de ' + nom(choix), el('p', k), L.length ? tableau(['Date', 'Sujet', 'Nature', 'Faits', 'Suite', ''], L.map(o => [fr(o.date), o.categorie, o.nature, o.faits, (o.suite || '—') + (o.suivi ? ` · à revoir le ${fr(o.suivi)}` : ''), mettre(el('span'), ...(o.suivi && !o.clos ? [bouton('Suivi fait', () => { o.clos = true; garder(); dessiner(); }, 'second')] : []), confirmer('Retirer', () => { local.obs.splice(local.obs.indexOf(o), 1); garder(); dessiner(); }))])) : el('p', 'Aucune observation. Pense aussi à noter ce qui va bien.')));
    }],
    bulletin: ['Bulletin', bulletin],
    alertes: ['Alertes', v => v.append(panneau('Toutes les alertes', ...listeAlertes(alertes())))],
    exports: ['Exports', v => {
      v.append(panneau('Exporter', el('p', 'Ces fichiers peuvent contenir des données d’élèves : garde-les sur un espace autorisé par l’établissement.', 'doux'), mettre(el('div', null, 'barre'),
        bouton('Compétences (CSV)', () => csv('competences', [['Élève', 'Compétence', 'Intitulé', 'Niveau', 'Statut', 'Preuves', 'Activités'], ...classe.eleves.flatMap(e => Object.entries(B[e.id] || {}).filter(([, x]) => x.preuves.length).map(([c, x]) => [e.nom, c, lib(c), S.LIVRET[x.niveau], x.valide ? 'validé' : x.fiable ? 'proposé' : 'à confirmer', x.preuves.length, x.situations]))])),
        bouton('Bulletin validé (CSV)', () => csv('bulletin', [['Élève', 'Période', 'Appréciation', 'Validée le'], ...classe.eleves.flatMap(e => PERIODES.filter(p => local.appr[e.id]?.[p]?.valide).map(p => [e.nom, p, local.appr[e.id][p].texte, fr(local.appr[e.id][p].valide)]))])),
        bouton('PFMP (CSV)', () => csv('pfmp', [['Élève', 'Entreprise', 'Début', 'Fin', 'Alertes'], ...classe.eleves.map(e => { const c = local.pfmp[e.id], p = c && P.resume(c, AUJ).prochaine; return [e.nom, p?.entreprise || '', p?.debut || '', p?.fin || '', c ? P.alertes(c, AUJ).length : 'carnet non reçu']; })])),
        bouton('Synthèse de la classe (PDF)', () => imprimer('Synthèse de classe', classe.eleves.map(e => { const p = profils[e.id]; return [e.nom, p.forts.slice(0, 3).join(', ') || '—', p.fragiles.slice(0, 3).join(', ') || '—', p.autonomie || '—']; }), ['Élève', 'Points forts', 'À renforcer', 'Autonomie'])),
        bouton('Mes saisies (sauvegarde JSON)', () => telecharger('suivi-' + classe.id + '.json', JSON.stringify(local), 'application/json'), 'second'))));
    }],
    parametres: ['Paramètres', v => {
      v.append(panneau('Planning', mettre(el('div', null, 'grille'), champ('Mode', local.mode, x => { local.mode = x; garder(); }, { options: Object.entries(PL.MODES) }), champ('Progression suivie', local.plan, x => { local.plan = x; garder(); }, { options: Object.keys(BASE.plan) }))),
        panneau('Données personnelles', el('p', 'Observations, appréciations, planning et carnets importés restent dans ce navigateur, sur cet ordinateur. N’écris aucune information de santé ou familiale. Efface-les en fin d’année ou sur un poste partagé.'), confirmer('Effacer mes saisies pour cette classe', () => { localStorage.removeItem(cle()); charger(classe.id); })));
    }]
  };
  function confirmer(t, f) { let ok = false; return bouton(t, function () { if (ok) return f(); ok = true; this.textContent = 'Confirmer : ' + t.toLowerCase(); }, 'danger'); }

  // Planning --------------------------------------------------------------------------------
  function planning(v) {
    const S1 = PL.semaines(BASE, local.plan), ici = PL.lundi(AUJ), debut = local.semaine && S1.includes(local.semaine) ? local.semaine : S1.find(d => d >= ici) || S1.at(-1), w = PL.semaine(BASE, local.plan, debut), L = local.planning[debut] ??= [], abs = local.absents[debut] ??= [];
    const faites = new Map(classe.eleves.map(e => [e.id, new Set(classe.preuves.filter(x => x.e === e.id).map(x => x.r))]));
    for (const [d, l] of Object.entries(local.planning)) if (d !== debut) for (const x of l) if (x.statut === 'ouvert') for (const e of x.pour === 'classe' ? classe.eleves.map(y => y.id) : x.pour) faites.get(e)?.add(x.id);
    const calculer = () => { const n = PL.proposer({ base: BASE, classe: local.plan, debut, eleves: classe.eleves, B, activites, faites, absents: abs, mode: local.mode, deja: L }); L.push(...n); garder(); dire(n.length ? `${n.length} activité(s) proposée(s). Rien n’est ouvert aux élèves.` : 'Aucune nouvelle proposition pour cette semaine.'); dessiner(); };
    const actifs = L.filter(x => x.statut !== 'refuse'), i = S1.indexOf(debut), aller = d => { local.semaine = d; garder(); dessiner(); };
    const haut = panneau('Semaine du ' + fr(debut) + ' au ' + fr(w.fin), el('p', w.seqs.length ? 'Objectif : ' + w.seqs.map(s => s.titre).join(' ; ') : 'Aucune séquence prévue : vacances, PFMP ou semaine libre.'), el('p', w.codes.length ? 'Compétences : ' + w.codes.join(', ') : w.seqs.length ? 'Cette séquence n’est pas reliée à une compétence du référentiel : ajoute les activités toi-même.' : '', 'doux'));
    if (w.feries.length) haut.append(el('p', 'Jour férié : ' + w.feries.map(fr).join(', ') + '. Les ouvertures sont décalées.', 'alerte'));
    const prec = bouton('Semaine précédente', () => aller(S1[i - 1]), 'second'), suiv = bouton('Semaine suivante', () => aller(S1[i + 1]), 'second'); prec.disabled = i < 1; suiv.disabled = i >= S1.length - 1;
    const prop = bouton('Proposer des activités', calculer); prop.disabled = local.mode === 'manuel' || !w.codes.length;
    haut.append(mettre(el('div', null, 'barre'), prec, suiv, champ('Mode', local.mode, x => { local.mode = x; garder(); dessiner(); }, { options: Object.entries(PL.MODES) }), prop));
    const dabs = mettre(el('details'), el('summary', `Élèves absents ou en PFMP cette semaine (${abs.length})`)); for (const e of classe.eleves) { const c = el('input'); c.type = 'checkbox'; c.checked = abs.includes(e.id); c.onchange = () => { c.checked ? abs.push(e.id) : abs.splice(abs.indexOf(e.id), 1); garder(); }; const l = mettre(el('label', null, 'puce'), c, ' ' + e.nom); dabs.append(l); } haut.append(dabs); v.append(haut);
    const bas = panneau('Aperçu avant ouverture'); if (!actifs.length) bas.append(el('p', 'Aucune activité pour cette semaine.'));
    const noms = { propose: 'Proposée, à valider', valide: 'Validée, pas encore ouverte', ouvert: 'Ouverte aux élèves' };
    for (const x of actifs) {
      const c = el('article', null, 'carte'), act = activites.find(a => a.id === x.id), pour = x.pour === 'classe' ? 'toute la classe' : x.pour.map(nom).join(', ');
      c.append(el('h3', x.titre), el('p', `${noms[x.statut]} · pour ${pour}`), el('p', `${x.motif} · ${x.codes.map(k => k + ' ' + lib(k)).join(' ; ')}`, 'doux'));
      const g = el('div', null, 'grille'), fige = x.statut === 'ouvert';
      g.append(champ('Ouverture prévue', x.ouvre, y => { if (!y) return; x.ouvre = PL.ouvre(y); if (x.limite < x.ouvre) x.limite = x.ouvre; garder(); dessiner(); }, { type: 'date' }), champ('Date limite', x.limite, y => { if (!y) return; x.limite = y < x.ouvre ? x.ouvre : y; garder(); dessiner(); }, { type: 'date' }));
      if (!fige) g.append(champ('Remplacer par', x.id, y => { const a = activites.find(z => z.id === y); Object.assign(x, { id: a.id, titre: a.titre, codes: S.codesDe(a), motif: 'Choix du professeur', statut: 'valide' }); garder(); dessiner(); }, { options: activites.map(a => [a.id, a.titre]) }));
      const d = mettre(el('details'), el('summary', 'Choisir les élèves')), m = classe.eleves.map(e => { const k = el('input'); k.type = 'checkbox'; k.checked = x.pour === 'classe' || x.pour.includes(e.id); k.disabled = fige; k.onchange = () => { const q = classe.eleves.filter((_, j) => m[j].k.checked).map(z => z.id); if (!q.length) { k.checked = true; return dire('Garde au moins un élève, ou retire l’activité.'); } x.pour = q.length === classe.eleves.length ? 'classe' : q; garder(); }; return { k, l: mettre(el('label', null, 'puce'), k, ' ' + e.nom) }; }); d.append(...m.map(y => y.l));
      const b = el('div', null, 'barre'); if (x.statut === 'propose') b.append(bouton('Valider', () => { x.statut = 'valide'; garder(); dessiner(); }));
      if (x.statut === 'valide') b.append(confirmer('Ouvrir aux élèves', async () => {
        if (classe.fictive) { x.statut = 'ouvert'; garder(); dessiner(); return dire('Essai : ouverture simulée, rien n’a été envoyé.'); }
        if (!pont?.ouvrir || ['serveur-mission', 'lien'].includes(act?.ouverture) || x.pour !== 'classe') return dire(act?.ouverture === 'lien' ? 'Situation accessible par son lien : bouton « Voir l’exercice », à transmettre à la classe.' : 'Cette activité s’ouvre dans « Ouvrir ou fermer des exercices ». La sélection reste notée ici.');
        try { await pont.ouvrir(x.id, classe.id, true); x.statut = 'ouvert'; garder(); dessiner(); dire('Activité ouverte à la classe.'); } catch (e) { dire('Ouverture impossible : ' + (e?.message || 'réessaie.')); }
      }));
      if (fige) b.append(confirmer('Refermer', async () => { try { if (!classe.fictive) await pont.ouvrir(x.id, classe.id, false); x.statut = 'valide'; garder(); dessiner(); } catch (e) { dire('Fermeture impossible : ' + (e?.message || 'réessaie.')); } }));
      if (act?.ouvrir) { const a = el('a', 'Voir l’exercice', 'puce'); a.href = '../' + act.ouvrir; a.onclick = a.onauxclick = () => { try { parent.RC8Prof?.autoriserApercu?.(); } catch {} }; a.target = '_blank'; a.rel = 'noopener'; b.append(a); }
      if (!fige) b.append(bouton('Retirer', () => { x.statut = 'refuse'; garder(); dessiner(); }, 'second'));
      c.append(g, d, b); bas.append(c);
    }
    if (activites.length) { const s = champ('Ajouter une activité', '', y => { if (!y) return; const a = activites.find(z => z.id === y), k = L.findIndex(z => z.id === y); if (k >= 0) L.splice(k, 1); L.push({ id: a.id, titre: a.titre, codes: S.codesDe(a), pour: 'classe', motif: 'Choix du professeur', ouvre: PL.ouvre(debut), limite: PL.limite(w.fin), statut: 'valide' }); garder(); dessiner(); }, { options: [['', 'Choisir…'], ...activites.filter(a => !actifs.some(x => x.id === a.id)).map(a => [a.id, a.titre])] }); bas.append(s); }
    v.append(bas, el('p', 'La date prévue sert de repère : l’ouverture demande toujours ton clic. Une ouverture sans intervention demanderait une tâche côté serveur.', 'doux'));
  }

  // Bulletin --------------------------------------------------------------------------------
  function propositions(id) {
    const p = profils[id], f = p.forts[0] && lib(p.forts[0]).toLowerCase(), r = p.fragiles[0] && lib(p.fragiles[0]).toLowerCase();
    if (!p.codes.length) return ['Les activités évaluées sont encore trop peu nombreuses pour situer les compétences. Un point individuel est prévu.'];
    const prog = p.progres > 5 ? ' Les résultats récents progressent.' : '', but = r ? ` Objectif : ${r}, avec une activité guidée puis en autonomie.` : ' Objectif : tenir ce niveau dans des situations plus complexes.';
    return [(f ? `Point d’appui : ${f}.` : 'Des compétences sont en cours d’acquisition.') + prog + but, `${p.forts.length} compétence(s) confirmée(s), ${p.fragiles.length} à renforcer.${prog}${but}`];
  }
  const synthese = id => Object.entries(BLOCS).map(([b, t]) => { const L = Object.entries(B[id] || {}).filter(([c, x]) => c.startsWith(b) && x.preuves.length), m = S.moyenne(L.map(([, x]) => x.pct)); return [t, L.length ? S.LIVRET[S.niveau(m)] : 'Non évaluée', L.length, L.length ? num(m / 5) + ' / 20' : '—']; });
  function bulletin(v) {
    const per = PERIODES.includes(local.periode) ? local.periode : PERIODES[0], a = (local.appr[choix] ??= {})[per] ??= { texte: '', valide: '', histo: [] }, i = classe.eleves.findIndex(e => e.id === choix), faits = classe.eleves.filter(e => local.appr[e.id]?.[per]?.valide).length;
    const suiv = bouton('Élève suivant', () => { choix = classe.eleves[(i + 1) % classe.eleves.length].id; dessiner(); }, 'second');
    v.append(panneau('Bulletin de classe', mettre(el('div', null, 'barre'), choixEleve(), champ('Période', per, x => { local.periode = x; garder(); dessiner(); }, { options: PERIODES }), suiv), el('p', `${faits} appréciation(s) validée(s) sur ${classe.eleves.length}.`)));
    const z = el('textarea'), n = el('span'), l = mettre(el('label', 'Appréciation générale'), z), compter = () => { n.textContent = `${z.value.length} / 400 caractères`; }; z.rows = 5; z.maxLength = 400; z.value = a.texte; compter();
    const etat = el('p', a.valide ? 'Validée le ' + fr(a.valide) + '.' : 'Brouillon : elle ne sera pas exportée sans ta validation.', a.valide ? 'doux' : 'alerte');
    z.oninput = () => { a.texte = z.value; if (a.valide) { a.valide = ''; etat.textContent = 'Texte modifié : à valider de nouveau.'; etat.className = 'alerte'; } compter(); garder(); };
    const props = mettre(el('details'), el('summary', 'Propositions à adapter'), ...propositions(choix).map(t => mettre(el('div', null, 'carte'), el('p', t), bouton('Partir de ce texte', () => { z.value = t.slice(0, 400); z.oninput(); z.focus(); }, 'second'))));
    const obs = local.obs.filter(o => o.e === choix);
    v.append(mettre(el('div', null, 'deux'), panneau('Appréciation de ' + nom(choix), props, l, n, etat, bouton('Valider cette appréciation', () => { if (!a.texte.trim()) return dire('Écris une appréciation avant de valider.'); a.valide = AUJ; a.histo.unshift({ d: new Date().toISOString(), t: a.texte }); garder(); dessiner(); }), ...(a.histo.length ? [mettre(el('details'), el('summary', `Historique (${a.histo.length})`), ...a.histo.map(h => el('p', new Date(h.d).toLocaleString('fr-FR') + ' · ' + h.t)))] : [])),
      panneau('Pour t’aider', tableau(['Domaine', 'Synthèse', 'Compétences', 'Moyenne indicative'], synthese(choix).map(r => r.map(String))), el('p', 'La moyenne résume des activités. Le niveau décrit une compétence. Les deux ne se remplacent pas.', 'doux'), el('h3', 'Observations'), ...(obs.length ? obs.slice(0, 5).map(o => el('p', `${fr(o.date)} · ${o.nature} · ${o.faits}`)) : [el('p', 'Aucune.')]))));
    v.append(panneau('Vue de la classe', tableau(['Élève', 'Maîtrisées', 'À renforcer', 'Appréciation'], classe.eleves.map(e => [bouton(e.nom, () => { choix = e.id; dessiner(); }, 'lien'), String(Object.values(B[e.id] || {}).filter(x => x.niveau >= 3).length), String(profils[e.id].fragiles.length), local.appr[e.id]?.[per]?.valide ? 'Validée' : local.appr[e.id]?.[per]?.texte ? 'Brouillon' : 'À écrire'])),
      mettre(el('div', null, 'barre'), bouton('Imprimer le bulletin de cet élève (PDF)', () => imprimerBulletin([choix], per)), bouton('Imprimer tous les bulletins validés (PDF)', () => { const L = classe.eleves.filter(e => local.appr[e.id]?.[per]?.valide).map(e => e.id); L.length ? imprimerBulletin(L, per) : dire('Aucune appréciation validée pour cette période.'); }, 'second'))));
  }
  const tete = t => `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${F.h(t)}</title><style>${F.CSS}.bul+.bul{break-before:page}thead{display:table-header-group}</style></head><body><div class="outils"><button type="button" id="imp">Imprimer / Enregistrer en PDF</button></div>`;
  const tab = (cols, L) => '<table><thead><tr>' + cols.map(c => `<th>${F.h(c)}</th>`).join('') + '</tr></thead><tbody>' + L.map(l => '<tr>' + l.map(c => `<td>${F.h(c)}</td>`).join('') + '</tr>').join('') + '</tbody></table>';
  const sortir = x => { if (!F.ouvrir(x)) dire('Fenêtre bloquée : autorise les fenêtres pour ce site.'); };
  const imprimer = (t, L, cols) => sortir(tete(t) + `<h1>${F.h(t)}</h1><p>${F.h(classe.nom)} · ${fr(AUJ)}</p>` + tab(cols, L) + '</body></html>');
  function imprimerBulletin(ids, per) {
    sortir(tete('Bulletin') + ids.map(id => { const a = local.appr[id]?.[per]; return `<section class="bul"><h1>Bulletin · ${F.h(per)}</h1><p><b>${F.h(nom(id))}</b> · ${F.h(classe.nom)}</p><h2>Synthèse par domaine</h2>${tab(['Domaine', 'Synthèse', 'Compétences évaluées', 'Moyenne indicative'], synthese(id))}<h2>Compétences</h2>${tab(['Compétence', 'Niveau'], Object.entries(B[id] || {}).filter(([, x]) => x.preuves.length).sort((x, y) => window.CPRO.ordre(x[0], y[0])).map(([c, x]) => [`${c} · ${lib(c)}`, S.LIVRET[x.niveau] + (x.valide ? '' : ' (proposition)')]))}<div class="question"><h2>Appréciation générale</h2>${a?.valide ? '<div class="rep">' + F.para(a.texte) + '</div>' : '<p class="note">Appréciation non validée.</p>'}</div></section>`; }).join('') + '</body></html>');
  }
  function telecharger(n, t, type) { const u = URL.createObjectURL(new Blob([t], { type })), a = el('a'); a.href = u; a.download = n; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); }
  const csv = (n, L) => telecharger(n + '-' + AUJ + '.csv', '\uFEFF' + L.map(l => l.map(v => { let t = String(v ?? ''); if (/^\s*[=+@-]/.test(t)) t = "'" + t; return '"' + t.replaceAll('"', '""') + '"'; }).join(';')).join('\r\n'), 'text/csv;charset=utf-8');

  function dessiner() { for (const b of $('onglets').children) { const i = b.id === 'o-' + onglet; b.setAttribute('aria-selected', i); b.tabIndex = i ? 0 : -1; } const v = $('vue'); v.setAttribute('aria-labelledby', 'o-' + onglet); v.replaceChildren(); if (classe?.eleves.length) VUES[onglet][1](v); else v.append(panneau('Classe vide', el('p', 'Aucun élève dans cette classe.'))); }
  function montrer(o) { onglet = o; try { localStorage.setItem('gatl-suivi-onglet', o); } catch {} dessiner(); $('vue').focus({ preventScroll: true }); }
  async function demarrer() {
    for (const k in VUES) { const b = bouton(VUES[k][0], () => montrer(k)); b.id = 'o-' + k; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'vue'); $('onglets').append(b); }
    $('onglets').onkeydown = e => { const L = [...$('onglets').children], i = L.indexOf(document.activeElement), n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: L.length - 1 }[e.key]; if (n == null || i < 0) return; e.preventDefault(); const b = L[(n + L.length) % L.length]; b.click(); b.focus(); };
    try { const o = localStorage.getItem('gatl-suivi-onglet'); if (VUES[o]) onglet = o; } catch {}
    const liste = [['fictive-chateau', 'Classe fictive · Château d’Épluches'], ['fictive-noroit', 'Classe fictive · Noroît']];
    if (pont) try { liste.unshift(...(await pont.classes()).map(c => [c.id, c.nom])); } catch { dire('Classes réelles indisponibles : seules les classes fictives sont proposées.'); }
    $('entete').append(champ('Classe', liste[0][0], charger, { options: liste })); await charger(liste[0][0]);
  }
  demarrer();
})();
