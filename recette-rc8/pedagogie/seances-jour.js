'use strict';
/* Onglet « Séances du jour » du portail professeur.
   Point de départ : « Ma semaine » (emploi du temps et progression du professeur). Le professeur modifie, ouvre, ferme, imprime et projette.
   - Toute ouverture ou fermeture passe par une confirmation. Un réglage déjà en place n'est remplacé que s'il est coché un par un.
   - L'ouverture automatique est arrêtée au départ ; elle se confirme une fois par classe et ne touche jamais un réglage existant.
   - Les modifications vont dans la table gatl_teacher_sessions (réservée au professeur). Tant qu'elle n'existe pas, elles restent sur l'ordinateur, et l'écran le dit.
   - Ni nom, ni note, ni copie d'élève : ce module ne lit que les classes et leurs réglages d'accès. */
window.GATLSeances = (() => {
  const LOCAL = 'gatl-seances-jour', JOURS = 14, F = () => window.GATLFicheSeance;
  const el = (t, x, c) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; };
  const btn = (t, f, c = 'secondary') => { const b = el('button', t, c); b.type = 'button'; b.onclick = f; return b; };
  const plat = t => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const appel = (n, b) => rpc(n, b);                                                   // connexion du tableau de bord

  // ---------- heure de Paris, quel que soit le réglage de l'ordinateur ----------
  const morceaux = d => Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(d).map(p => [p.type, p.value]));
  const paris = (d = new Date()) => { const p = morceaux(d); return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`; };
  function instant(local) { const u = Date.parse(local + ':00Z'); let t = u; for (let i = 0; i < 2; i++) t = u - (Date.parse(paris(new Date(t)) + ':00Z') - t); return t; }
  const plus = (iso, n) => new Date(Date.parse(iso + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
  const enClair = (iso, o = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) => { const t = new Date(iso + 'T12:00:00Z').toLocaleDateString('fr-FR', { ...o, timeZone: 'UTC' }); return t[0].toUpperCase() + t.slice(1); };
  const quand = t => { const p = paris(new Date(t)); return `${enClair(p.slice(0, 10), { weekday: 'long', day: 'numeric', month: 'long' }).toLowerCase()} à ${Number(p.slice(11, 13))} h ${p.slice(14)}`; };
  const minutes = h => { const [a, b] = h.split(':').map(Number); return a * 60 + b; }, heure = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const dureeTexte = m => m <= 0 ? '' : (m >= 60 ? Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + String(m % 60).padStart(2, '0') : '') : m + ' min');

  // ---------- séances de l'année : mêmes règles que « Ma semaine » ----------
  function annee(D) {
    const JJ = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'], A = [];
    for (const w of D.semaines || []) {
      const q = D.quinzaine?.[w.n], V = D.edt_versions.find(v => w.n >= v.de && w.n <= v.a) || D.edt_versions.at(-1);
      for (const e of V.slots) {
        if (!(e[7] === 'toutes' || q === '?' || e[7] === q)) continue;
        const discipline = e[5].split(' (')[0], pf = (D.pfmp || []).find(p => p.classe.startsWith(e[3]) && !(p.au < w.lundi || p.du > w.vendredi));
        const s = { key: `S${w.n}|${e[0]}|${e[1]}|${e[3]}|${e[4]}|${discipline}`, n: w.n, jour: e[0], date: plus(w.lundi, e[0]), debut: e[1], fin: e[2], classe: e[3], groupe: e[4], discipline, salle: e[6], ligne: e[3] + ' · ' + discipline + (e[4] !== 'Classe' ? ' · ' + e[4] : ''), pf, ferie: (w.feries || []).find(f => f.toLowerCase().includes(JJ[e[0]])) || null };
        if (!pf) {
          const p = discipline === 'Techniques professionnelles' && D.progressions?.[s.classe]?.find(x => x.n === w.n);
          if (p) { s.sc = p.scenario; s.special = p.special; }
          else if (discipline === 'Économie-droit') for (const [m, l] of Object.entries(D.eco_proposition?.[s.classe]?.plan || {})) if (l.includes(w.n)) s.mod = m;
        }
        A.push(s);
      }
    }
    A.sort((a, b) => a.n - b.n || a.jour - b.jour || a.debut.localeCompare(b.debut));
    const t = {}, k = s => s.ligne + '|' + (s.sc || s.mod);
    for (const s of A) if ((s.sc || s.mod) && !s.pf) s.idx = t[k(s)] = (t[k(s)] || 0) + 1;
    for (const s of A) if (s.idx) s.tot = t[k(s)];
    return A;
  }
  const libre3d = x => /^(?:PORT-WMS-|WMS-|NOROIT-)|^(?:CARISTE-ANCIEN|QUIZ-DIRECT)$/.test(x.id) || x.categorie === 'simulateur';
  const quiz = x => !!window.GATLEvaluation?.quizItem?.(x);
  /* « Ma semaine » donne la liste de la séquence : on la répartit dans l'ordre sur les séances du groupe. */
  function prevus(D, s) {
    const src = s.sc ? D.scenarios.find(x => x.id === s.sc) : s.mod ? D.eco_modules.find(x => x.id === s.mod) : null;
    const brut = src ? src.exercices || [] : ((D.sans_progression || []).find(x => (x.classe === s.classe || x.classe === '*') && s.discipline.startsWith(x.discipline)) || {}).ressources || [];
    const tous = brut.filter(x => !libre3d(x) && !quiz(x)), n = tous.length;
    let ids = []; if (src && n) { const a = Math.floor((s.idx - 1) * n / s.tot), b = Math.max(a + 1, Math.floor(s.idx * n / s.tot)); ids = tous.slice(a, b); }
    return { titre: src?.titre || s.special || s.discipline, objectifs: src?.objectifs || (src?.themes || []).join('\n'), competences: src?.competences || [], exos: ids.map(x => x.id), sequence: brut.map(x => x.id), infos: Object.fromEntries(brut.map(x => [x.id, x])), date: s.date, debut: s.debut, fin: s.fin, seul: !src };
  }

  // ---------- état ----------
  const E = { pret: false, D: null, A: [], docs: {}, base: false, classes: [], lib: new Map(), cat: new Map(), regles: {}, jour: '', filtre: '', etat: null, ouvertes: new Set() };
  const reglages = () => (E.docs._reglages ||= { classes: {}, auto: {}, ecrits: {} });
  const infos = id => { const c = E.cat.get(id), l = E.lib.get(id); let p; for (const s of [...(E.D?.scenarios || []), ...(E.D?.eco_modules || [])]) if ((p = (s.exercices || []).find(x => x.id === id))) break; return { id, titre: c?.titre || p?.titre || l?.title || id, type: c?.type || p?.type || '', duree: Number(l?.duration) || 0, sorte: sorte(id) }; };
  function sorte(id) { const c = E.cat.get(id), l = E.lib.get(id); if (id.startsWith('PORT-')) return l ? 'portail' : 'absent'; if (l) return 'mission'; return c?.ouverture === 'serveur-mission' ? 'absent' : /^[A-Z0-9][A-Z0-9.-]{1,60}$/.test(id) ? 'activite' : 'absent'; }
  function seance(s) {
    const P = prevus(E.D, s), d = E.docs[s.key] || {}, exos = (d.exos || P.exos.map(id => ({ id }))).map(x => ({ ...x, duree: x.duree ?? infos(x.id).duree }));
    const m = !!E.docs[s.key], date = d.date || P.date, debut = d.debut || P.debut, fin = d.fin || P.fin;
    return { s, P, modifie: m, date, debut, fin, exos, titre: d.titre ?? P.titre, objectifs: d.objectifs ?? P.objectifs, consignes: d.consignes || '', refermer: !!d.refermer, horaireChange: date !== P.date || debut !== P.debut || fin !== P.fin };
  }
  const coursPossible = s => !s.pf && !s.ferie && !['annulee', 'reportee'].includes(statutDeclare(s));
  function statutDeclare(s) { try { return JSON.parse(localStorage.getItem('rc79-live-gatl-v43-progression-demo-v1') || '{}').seances?.[s.key]?.statut || ''; } catch { return ''; } }
  const duJour = j => E.A.map(seance).filter(x => x.date === j).sort((a, b) => a.debut.localeCompare(b.debut));
  function prochain(j, sens = 1) { const L = [...new Set(E.A.filter(coursPossible).map(s => E.docs[s.key]?.date || s.date))].sort(); return sens > 0 ? L.find(d => d > j) : L.filter(d => d < j).at(-1); }
  const classeDe = s => { const id = reglages().classes[s.classe]; return E.classes.find(c => c.id === id) || (id === '' ? null : E.classes.find(c => c.code === s.classe)) || null; };

  // ---------- enregistrement des séances (jamais de donnée d'élève) ----------
  const lireLocal = () => { try { return JSON.parse(localStorage.getItem(LOCAL) || '{}') || {}; } catch { return {}; } };
  const manque = e => /404|PGRST202|Could not find|does not exist/i.test(String(e?.message || e));
  async function garder(cle) {
    const doc = E.docs[cle] || null;
    if (E.base) { try { await appel('gatl_t_seance_set', { p_key: cle, p_document: doc }); dire('Modification enregistrée.'); return true; } catch (e) { dire('Modification non enregistrée : ' + e.message, true); return false; } }
    try { localStorage.setItem(LOCAL, JSON.stringify(E.docs)); dire('Modification enregistrée sur cet ordinateur.'); return true; } catch { dire('Modification non enregistrée : la mémoire de l’ordinateur est pleine.', true); return false; }
  }
  function dire(t, ko = false) { if (!E.etat) return; E.etat.textContent = t; E.etat.className = 'sj-etat' + (ko ? ' ko' : ''); }

  async function charger() {
    const [D, classes, lib] = await Promise.all([appel('gatl_t_week_planning'), appel('cel_t_classes'), appel('cel_catalog')]);
    try { E.docs = await appel('gatl_t_seances') || {}; E.base = true; } catch (e) { if (!manque(e)) throw e; E.docs = lireLocal(); E.base = false; }
    E.D = D; E.classes = (classes || []).filter(c => !c.archived).map(c => ({ id: c.id, code: c.code, label: c.label, missions: c.assignments || [], noms: (c.students || []).flatMap(x => [x.display_name, x.identifier]) }));
    E.lib = new Map((lib || []).map(m => [m.id, m])); let cat = []; try { cat = JSON.parse(document.getElementById('catalogue-inline').textContent).activites || []; } catch { /* titres du planning */ }
    E.cat = new Map(cat.map(a => [a.id, a])); E.A = D?.semaines ? annee(D) : []; E.regles = {}; E.pret = true;
    if (!E.jour) { const j = paris().slice(0, 10); E.jour = duJour(j).length ? j : prochain(j) || j; }
  }
  async function lireRegles(c, neuf = false) {
    if (!c || E.regles[c.id] && !neuf) return;
    const [d, a] = await Promise.all([appel('gatl_platform_teacher_detail', { p_class: c.id }), appel('gatl_t_activity_access', { p_class: c.id })]);
    if (neuf) { const x = (await appel('cel_t_classes')).find(y => y.id === c.id); if (x) c.missions = x.assignments || []; }
    const R = new Map(), mettre = (id, portee, o, f, e) => { const r = R.get(id) || { partiel: false }; if (portee === 'class') Object.assign(r, { la: true, actif: e, o: o ? Date.parse(o) : null, f: f ? Date.parse(f) : null }); else r.partiel = true; R.set(id, r); };
    for (const m of c.missions) mettre(m.mission_id, 'class', null, m.due_at, m.unlocked);
    for (const x of a || []) mettre(x.activity_id, x.scope, x.opens_at, x.closes_at, x.state === 'ouvert');
    for (const x of d?.assignments || []) if (x.mission_id.startsWith('PORT-')) mettre(x.mission_id, x.scope, x.opens_at, x.closes_at, x.enabled);
    E.regles[c.id] = R;
  }
  /* aucun · prevu · ouvert · ferme */
  function regle(c, id, t = Date.now()) { const r = c && E.regles[c.id]?.get(id); if (!r?.la) return { etat: 'aucun', partiel: r?.partiel }; const etat = !r.actif || r.f && r.f <= t ? 'ferme' : r.o && r.o > t ? 'prevu' : 'ouvert'; return { ...r, etat, expire: !!(r.actif && r.f && r.f <= t) }; }
  const trace = (c, id) => reglages().ecrits?.[c.id]?.[id];
  const deNous = (c, id, r) => { const w = trace(c, id); return !!w && !w.manuel && r.la && r.actif && (w.o || null) === (r.o || null) && (w.f || null) === (r.f || null); };

  async function ecrire(c, id, actif, o, f, manuel = false, s = null) {
    const so = sorte(id); if (so === 'absent') throw Error('énoncé absent de la base');
    const loc = t => t ? paris(new Date(t)) : null, iso = t => t ? new Date(t).toISOString() : null;
    if (so === 'portail') await appel('gatl_platform_teacher_assign', { p_class: c.id, p_ids: [id], p_scope: 'class', p_target: c.id, p_enabled: actif, p_opens: actif ? loc(o) : null, p_closes: actif ? loc(f) : null });
    else if (so === 'mission') { const a = c.missions.find(m => m.mission_id === id); o = null; if (!actif) f = a?.due_at ? Date.parse(a.due_at) : null; await appel('cel_t_assign', { p_class: c.id, p_mission: id, p_version: a?.version || E.lib.get(id).version, p_unlocked: actif, p_due: iso(f) }); }
    else await appel('gatl_t_activity_access_set', { p_activity: id, p_class: c.id, p_state: actif ? 'ouvert' : 'ferme', p_opens: actif ? iso(o) : null, p_closes: actif ? iso(f) : null, p_message: null, p_scope: 'class', p_target: null });
    const w = (reglages().ecrits ||= {}); (w[c.id] ||= {})[id] = { a: actif, o: actif ? o || null : null, f: actif ? f || null : null, ...(manuel ? { manuel: true } : {}), ...(s ? { s } : {}) };
  }

  // ---------- ce que l'ouverture d'une séance changerait ----------
  function voulu(x, t = Date.now()) { const o = instant(x.date + 'T' + x.debut), fin = instant(x.date + 'T' + x.fin); return { o: o <= t ? null : o, f: x.refermer && fin > t ? fin : null, passee: fin <= t }; }
  /* Une activité n'a qu'un réglage par classe : on retient les séances qui l'ont programmée, pour n'en couper aucune et suivre un changement d'heure. */
  const futur = (o, t) => o && o > t ? o : null;
  function examiner(c, id, v, t = Date.now(), cle = '') {
    const i = infos(id), r = regle(c, id, t), ligne = { id, titre: i.titre, r, sorte: i.sorte, o: i.sorte === 'mission' ? null : v.o, f: v.f, tot: i.sorte === 'mission' && !!v.o };
    if (i.sorte === 'absent') return { ...ligne, action: 'impossible', texte: 'Énoncé absent de la base : ouverture impossible.' };
    if (r.etat === 'aucun') return { ...ligne, action: 'ouvrir', texte: effet(ligne) };
    const nous = deNous(c, id, r);
    if (nous && !r.expire) {                                                          // déjà programmée ici pour une autre séance : on élargit, on ne coupe pas
      const S = { ...(trace(c, id).s || {}), [cle]: { o: ligne.o, f: ligne.f } }; for (const k in S) if (S[k].f && S[k].f <= t) delete S[k];
      const V = Object.values(S), o = V.some(x => !futur(x.o, t)) ? null : Math.min(...V.map(x => x.o)), f = V.some(x => !x.f) ? null : Math.max(...V.map(x => x.f));
      if (futur(o, t) === futur(r.o, t) && f === (r.f || null)) return { ...ligne, action: 'rien', texte: decrire(r) };
      return { ...ligne, o, f, s: S, action: 'ouvrir', texte: effet({ ...ligne, o, f, tot: false }) };
    }
    if (nous) return { ...ligne, action: 'ouvrir', texte: effet(ligne) };
    const couvre = r.actif && !r.expire && (!r.o || r.o <= t || ligne.o && r.o <= ligne.o) && (ligne.f ? r.f === ligne.f : !r.f);
    return couvre ? { ...ligne, action: 'rien', texte: decrire(r) } : { ...ligne, action: 'conflit', texte: effet(ligne) };
  }
  const effet = l => (l.o ? 'S’ouvrira ' + quand(l.o) : 'S’ouvrira dès ta confirmation') + (l.f ? ', se fermera ' + quand(l.f) : ', restera ouvert') + (l.tot ? '. Ce type d’exercice ne peut pas attendre l’heure du cours' : '') + '.';
  const decrire = r => r.etat === 'aucun' ? 'Pas encore ouvert' : r.etat === 'prevu' ? 'S’ouvrira ' + quand(r.o) + (r.f ? ', se fermera ' + quand(r.f) : '') : r.etat === 'ouvert' ? 'Déjà ouvert' + (r.f ? ' jusqu’à ' + quand(r.f) : '') : r.expire ? 'Fermé depuis ' + quand(r.f) : 'Fermé';

  function dialogue(titre, corps, oui, faire) {
    return new Promise(fin => {
      const d = el('dialog', null, 'sj-dialogue'), msg = el('p', null, 'sj-etat'), ok = btn(oui, null, ''), non = btn('Annuler', () => d.close());
      msg.setAttribute('role', 'status'); const z = el('div', null, 'sj-actions'); z.append(ok, non); d.append(el('h3', titre), ...[].concat(corps), msg, z); d.setAttribute('aria-label', titre); let r = false;
      ok.onclick = async () => { ok.disabled = non.disabled = true; msg.textContent = 'Enregistrement…'; try { await faire(); r = true; d.close(); } catch (e) { msg.textContent = 'Non enregistré : ' + e.message; msg.classList.add('ko'); ok.disabled = non.disabled = false; } };
      d.onclose = () => { d.remove(); fin(r); }; document.body.append(d); d.showModal(); non.focus();
    });
  }
  async function appliquer(c, L, cle) { const ko = []; for (const l of L) try { await ecrire(c, l.id, true, l.o, l.f, false, l.s || { [cle]: { o: l.o, f: l.f } }); } catch (e) { ko.push(l.titre + ' (' + e.message + ')'); } await garder('_reglages'); await lireRegles(c, true); if (ko.length) throw Error(ko.join(' ; ')); }

  async function ouvrirSeance(x) {
    const c = classeDe(x.s); if (!c) return; await lireRegles(c, true);
    const v = voulu(x), L = x.exos.map(e => examiner(c, e.id, v, Date.now(), x.s.key)), corps = [el('p', `${c.label} · ${enClair(x.date)}, ${x.debut} à ${x.fin}`, 'sj-fort')];
    if (v.passee) corps.push(el('p', 'Cette séance est passée : les exercices s’ouvriront tout de suite et resteront ouverts.'));
    const bloc = (t, M, f) => { if (!M.length) return; const u = el('ul', null, 'sj-liste'); for (const l of M) u.append(f(l)); corps.push(el('h4', t), u); };
    const li = (l, t) => { const i = el('li'); i.append(el('b', l.titre), el('br'), document.createTextNode(t)); return i; }, coches = new Map();
    bloc('Va s’ouvrir', L.filter(l => l.action === 'ouvrir'), l => li(l, l.texte));
    bloc('Ouverture déjà configurée : coche pour la remplacer', L.filter(l => l.action === 'conflit'), l => { const i = el('li', null, 'sj-choisir'), a = el('label', null, 'sj-coche'), k = el('input'), s = el('span'); k.type = 'checkbox'; coches.set(l.id, k); s.append(el('b', l.titre), el('br'), document.createTextNode('Réglage actuel : ' + decrire(l.r).toLowerCase() + '. Si tu coches : ' + l.texte[0].toLowerCase() + l.texte.slice(1))); a.append(k, s); i.append(a); return i; });
    bloc('Rien à changer', L.filter(l => l.action === 'rien'), l => li(l, l.texte + '.')); bloc('Impossible', L.filter(l => l.action === 'impossible'), l => li(l, l.texte));
    if (!L.some(l => l.action === 'ouvrir' || l.action === 'conflit')) { dire(L.some(l => l.action === 'rien') ? 'Rien à changer : les exercices de la séance sont déjà réglés.' : 'Aucun exercice à ouvrir dans cette séance.'); return dessiner(); }
    const fait = await dialogue('Ouvrir les activités de la séance ?', corps, 'Oui, ouvrir', () => appliquer(c, L.filter(l => l.action === 'ouvrir' || coches.get(l.id)?.checked), x.s.key));
    dessiner(); dire(fait ? 'Ouvertures enregistrées pour ' + c.label + '.' : 'Rien n’a été changé.');
  }
  async function basculer(x, id, ouvrir) {
    const c = classeDe(x.s); if (!c) return; await lireRegles(c, true); const i = infos(id), r = regle(c, id);
    const corps = [el('p', i.titre, 'sj-fort'), el('p', `${c.label}. Réglage actuel : ${decrire(r).toLowerCase()}.`), el('p', ouvrir ? 'L’exercice s’ouvrira tout de suite et restera ouvert.' : 'Les élèves ne pourront plus l’ouvrir. Les copies déjà enregistrées sont gardées.')];
    if (r.la && !deNous(c, id, r)) corps.push(el('p', 'Ce réglage a déjà été choisi à la main : il sera remplacé.'));
    const fait = await dialogue(ouvrir ? 'Ouvrir cet exercice maintenant ?' : 'Fermer cet exercice ?', corps, ouvrir ? 'Oui, ouvrir' : 'Oui, fermer', async () => { await ecrire(c, id, ouvrir, null, null, true); await garder('_reglages'); await lireRegles(c, true); });
    dessiner(); dire(fait ? (ouvrir ? 'Exercice ouvert.' : 'Exercice fermé.') : 'Rien n’a été changé.');
  }

  // ---------- ouverture automatique (arrêtée au départ) ----------
  async function automatique(maintenant = Date.now()) {
    const auto = reglages().auto || {}; if (!Object.values(auto).some(Boolean)) return 0;
    const j = paris(new Date(maintenant)).slice(0, 10), fin = plus(j, JOURS), suivant = prochain(j) || j; let n = 0;
    for (const x of E.A.map(seance).filter(x => x.date >= j && x.date <= fin && coursPossible(x.s)).sort((a, b) => (a.date + a.debut).localeCompare(b.date + b.debut))) {
      const c = classeDe(x.s); if (!c || !auto[c.id]) continue; const v = voulu(x, maintenant); if (v.passee) continue; await lireRegles(c);
      for (const e of x.exos) {
        const l = examiner(c, e.id, v, maintenant, x.s.key); if (l.action !== 'ouvrir' || trace(c, e.id)?.manuel) continue;
        if (l.sorte === 'mission' && x.date > suivant) continue;                         // pas d'heure possible en base : au plus tôt la veille du cours
        await ecrire(c, e.id, true, l.o, l.f, false, l.s || { [x.s.key]: { o: l.o, f: l.f } }); const r = E.regles[c.id].get(e.id) || { partiel: false }; E.regles[c.id].set(e.id, Object.assign(r, { la: true, actif: true, o: l.sorte === 'mission' ? null : l.o, f: l.f })); n++;
      }
    }
    if (n) await garder('_reglages'); return n;
  }
  async function reglerAuto(c, on) {
    if (on) {
      const oui = await dialogue('Activer l’ouverture automatique ?', [el('p', c.label, 'sj-fort'), el('p', `Les exercices de tes séances des ${JOURS} prochains jours s’ouvriront seuls à l’heure du cours, même si tu n’es pas connecté.`), el('p', 'Les dossiers logistiques n’ont pas d’heure d’ouverture : ils s’ouvrent quand tu viens sur ton espace, au plus tôt la veille du cours.'), el('p', 'Les réglages que tu as déjà faits ne changent pas. Ouvre ton espace au moins une fois toutes les deux semaines pour préparer la suite.')], 'Oui, activer', async () => { reglages().auto[c.id] = true; if (!await garder('_reglages')) throw Error('réglage non enregistré'); await lireRegles(c, true); await automatique(); await lireRegles(c, true); });
      dessiner(); dire(oui ? 'Ouverture automatique activée pour ' + c.label + '.' : 'Rien n’a été changé.');
    } else { reglages().auto[c.id] = false; await garder('_reglages'); dessiner(); dire('Ouverture automatique arrêtée pour ' + c.label + '. Les ouvertures déjà programmées restent en place.'); }
  }

  // ---------- modifications ----------
  async function modifier(x, ch) {
    const d = { ...(E.docs[x.s.key] || {}), ...ch }, P = x.P;
    for (const k of ['date', 'debut', 'fin', 'titre', 'objectifs']) if (d[k] === P[k]) delete d[k];
    if (!d.consignes) delete d.consignes; if (!d.refermer) delete d.refermer;
    if (d.exos) { d.exos = d.exos.map(e => { const y = { id: e.id }; if (e.duree !== undefined && Number(e.duree) !== infos(e.id).duree) y.duree = Number(e.duree) || 0; if (e.consigne) y.consigne = e.consigne; return y; }); if (JSON.stringify(d.exos) === JSON.stringify(P.exos.map(id => ({ id })))) delete d.exos; }
    if (Object.keys(d).length) E.docs[x.s.key] = d; else delete E.docs[x.s.key];
    await garder(x.s.key);
  }
  const exosDe = x => x.exos.map(e => ({ ...e }));
  function choisir(x, i = -1) {                                                        // ajouter (i = -1) ou remplacer
    const d = el('dialog', null, 'sj-dialogue'), q = el('input'), z = el('div', null, 'sj-choix'), lab = el('label', 'Cherche par titre ou par numéro');
    q.type = 'search'; lab.append(q); const pris = new Set(x.exos.map(e => e.id)), seq = x.P.sequence.filter(id => !pris.has(id));
    const tous = [...new Set([...seq, ...[...E.cat.values()].filter(a => !['avec-parent', 'aucune'].includes(a.ouverture)).map(a => a.id)])].filter(id => !pris.has(id));
    const voir = () => { const m = plat(q.value).split(/\s+/).filter(Boolean), L = (m.length ? tous.filter(id => { const t = plat(id + ' ' + infos(id).titre + ' ' + infos(id).type); return m.every(y => t.includes(y)); }) : seq.length ? seq : tous).slice(0, 12); z.replaceChildren(el('p', m.length ? (L.length ? 'Résultats' : 'Aucun exercice trouvé.') : seq.length ? 'Autres exercices de la séquence' : 'Catalogue', 'subtle')); for (const id of L) { const n = infos(id), b = btn('', async () => { const e = exosDe(x); i < 0 ? e.push({ id }) : e.splice(i, 1, { id }); d.close(); await modifier(x, { exos: e }); const t = E.etat?.textContent; await rafraichir(); dire(t); }); b.className = 'secondary sj-item'; b.dataset.id = id; b.append(el('b', n.titre), el('span', id + (n.type ? ' · ' + n.type : '') + (n.sorte === 'absent' ? ' · énoncé absent, ne pourra pas s’ouvrir' : ''))); z.append(b); } };
    q.oninput = voir; voir(); d.append(el('h3', i < 0 ? 'Ajouter un exercice' : 'Remplacer « ' + infos(x.exos[i].id).titre + ' »'), lab, z, btn('Annuler', () => d.close())); d.setAttribute('aria-label', 'Choisir un exercice'); d.onclose = () => d.remove(); document.body.append(d); d.showModal(); q.focus();
  }

  // ---------- fiche ----------
  function fiche(x) { const m = minutes(x.fin) - minutes(x.debut); return { iso: x.date, date: enClair(x.date), classe: x.s.classe, groupe: x.s.groupe === 'Classe' ? '' : x.s.groupe, discipline: x.s.discipline, salle: x.s.salle, debut: x.debut, fin: x.fin, duree: dureeTexte(m), titre: x.titre, objectifs: x.objectifs, competences: x.P.competences.map(c => c.code ? c.code + ' · ' + (c.libelle || c.nom || c.titre || '') : String(c)).map(t => t.replace(/ · $/, '')), consignes: x.consignes, exos: x.exos.map(e => ({ ...infos(e.id), duree: e.duree, consigne: e.consigne || '' })) }; }
  /* Garde-fou : un nom ou un identifiant d'élève tapé dans une consigne bloque l'impression, le PDF et la projection. */
  function nomTrouve(x) {
    const mots = ' ' + plat([x.titre, x.objectifs, x.consignes, ...x.exos.map(e => e.consigne || '')].join(' ')).replace(/[^a-z0-9]+/g, ' ') + ' ', c = classeDe(x.s);
    for (const n of (c ? [c] : E.classes).flatMap(k => k.noms).filter(Boolean)) { const p = plat(n).replace(/[^a-z0-9]+/g, ' ').trim(), t = p.split(' '), L = [p, [...t].reverse().join(' '), ...n.split(/\s+/).filter(m => m.length > 3 && /\p{Lu}{2}/u.test(m) && m === m.toUpperCase()).map(m => plat(m).replace(/[^a-z0-9]+/g, ' ').trim())]; if (L.some(m => m.length > 3 && mots.includes(' ' + m + ' '))) return true; } return false;
  }
  function sortir(x, f) { if (nomTrouve(x)) return dire('Un nom d’élève figure dans le texte de la séance. Retire-le avant d’imprimer, d’exporter ou de projeter.', true); if (f(fiche(x)) === false) dire('Autorise l’ouverture de fenêtres dans ton navigateur, puis recommence.', true); }
  async function enonces(x, ids) {
    const ok = [], non = []; for (const id of ids) { try { ok.push((await gatlDossier(id)).content); } catch { non.push(infos(id).titre); } }
    if (!ok.length) return dire('Pas d’énoncé à imprimer : ' + non.join(' ; ') + '. Utilise « Énoncé en PDF » pour avoir la fiche de l’activité.', true);
    const pages = ok.map(c => GATLFeuille.exercice(c, { classe: x.s.classe, date: enClair(x.date) })), doc = pages.map(h => new DOMParser().parseFromString(h, 'text/html')); const tete = doc[0];
    doc.slice(1).forEach(d => { d.querySelector('.outils')?.remove(); const s = tete.createElement('div'); s.style.breakBefore = 'page'; s.innerHTML = d.body.innerHTML; tete.body.append(s); }); if (ok.length > 1) tete.title = 'Énoncés ' + x.s.classe + ' ' + x.date;
    if (!GATLFeuille.ouvrir('<!doctype html>' + tete.documentElement.outerHTML)) return dire('Autorise l’ouverture de fenêtres dans ton navigateur, puis recommence.', true);
    dire(non.length ? 'Énoncés prêts. Sur ordinateur seulement : ' + non.join(' ; ') + '.' : 'Énoncés prêts à imprimer.');
  }

  /* PDF direct : la fiche si demandée, puis chaque énoncé complet ; sans énoncé imprimable, une fiche d'activité. */
  async function enPdf(x, ids, avecFiche) {
    if (nomTrouve(x)) return dire('Un nom d’élève figure dans le texte de la séance. Retire-le avant d’imprimer, d’exporter ou de projeter.', true);
    dire('Préparation du PDF…'); const f = fiche(x), parts = avecFiche ? [{ fiche: f }] : [], sans = [];
    for (const id of ids) { let c = null; try { c = (await gatlDossier(id)).content; } catch { /* activité sur ordinateur */ } if (c) parts.push({ feuille: GATLFeuille.exercice(c, { classe: f.classe, date: f.date }) }); else { const e = f.exos.find(y => y.id === id); sans.push(e.titre); parts.push({ fiche: f, activite: { ...e, competences: E.cat.get(id)?.cpro_libelles || [] } }); } }
    try { const nom = F().donner(await F().dossier(parts, F().nomFichier(f)), avecFiche ? F().nomFichier(f) + ' complet' : f.exos.find(y => y.id === ids[0]).titre + ' ' + f.classe + ' ' + f.iso); dire('PDF téléchargé : ' + nom + '.' + (sans.length ? ' Activité sur ordinateur, fiche seulement : ' + sans.join(' ; ') + '.' : '')); } catch (e) { dire('Le PDF n’a pas pu être créé : ' + e.message, true); }
  }

  // ---------- écran ----------
  const CSS = `
#gatlSeances .sj-nav,.sj-actions{display:flex;flex-wrap:wrap;gap:10px;align-items:end;margin:10px 0}#gatlSeances .sj-nav label{margin:0}#gatlSeances input,#gatlSeances select,#gatlSeances textarea,.sj-dialogue input{box-sizing:border-box;max-width:100%}
#gatlSeances .sj-seance{margin:16px 0;padding:16px;border:1px solid #bcd2e6;border-radius:14px;background:#fff}#gatlSeances .sj-tete{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center}#gatlSeances .sj-tete h3{margin:0}#gatlSeances .sj-heure{font-size:1.15rem;font-weight:800;color:#12304a}
.sj-puce{display:inline-block;padding:3px 10px;border-radius:999px;font-size:.86rem;font-weight:800;background:#e6edf4;color:#28435b}.sj-puce.ouvert{background:#d9f2e2;color:#0d4a28}.sj-puce.ferme{background:#fbdfdc;color:#7d1a12}.sj-puce.prevu{background:#dcebfa;color:#123f6d}.sj-puce.modifie{background:#fff0d2;color:#6b4300}
#gatlSeances ol.sj-exos{list-style:none;margin:12px 0;padding:0}#gatlSeances .sj-exo{padding:12px 0;border-top:1px solid #d9e6f2}#gatlSeances .sj-exo h4{margin:0 0 4px;font-size:1.02rem}#gatlSeances .sj-exo p{margin:4px 0}#gatlSeances .sj-exo .sj-actions{margin:8px 0 0;gap:8px}#gatlSeances .sj-exo .sj-actions button{padding:7px 11px}
#gatlSeances .sj-champs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:10px;margin:10px 0}#gatlSeances .sj-champs label,#gatlSeances .sj-large{display:block;margin:0;font-weight:700}#gatlSeances .sj-champs input,#gatlSeances textarea,#gatlSeances .sj-large input{display:block;width:100%;margin-top:4px;font:inherit;font-weight:400}#gatlSeances textarea{min-height:64px;padding:8px}
.sj-liste .sj-choisir{list-style:none;margin-left:-20px}.sj-dialogue .sj-coche,#gatlSeances .sj-coche{font-weight:400}.sj-coche{display:flex!important;gap:10px;align-items:flex-start;font-weight:400}.sj-coche input{width:22px!important;height:22px;flex:none;margin:2px 0 0!important}
.sj-etat{min-height:1.4em;font-weight:700;color:#1f6b45}.sj-etat.ko{color:#a11d13}#gatlSeances .sj-vide{padding:18px;border:1px dashed #9bb7d0;border-radius:12px}
.sj-dialogue{width:min(680px,calc(100vw - 32px));max-height:86vh;overflow:auto;box-sizing:border-box;padding:20px;border:0;border-radius:16px;color:#12304a}.sj-dialogue::backdrop{background:rgba(9,26,43,.55)}.sj-dialogue h3{margin:0 0 8px}.sj-dialogue h4{margin:12px 0 4px}.sj-dialogue label{display:block;font-weight:700}.sj-dialogue input[type=search]{display:block;width:100%;min-height:44px;margin-top:4px}.sj-fort{font-weight:800}.sj-liste{margin:4px 0;padding-left:20px}.sj-choix{display:grid;gap:8px;margin:12px 0}.sj-choix p{margin:0}.sj-item{display:block;text-align:left}.sj-item b,.sj-item span{display:block}.sj-item span{font-weight:400;font-size:.88rem}`;
  const NOMS = { aucun: ['Prévu', 'prevu'], prevu: ['Prévu', 'prevu'], ouvert: ['Ouvert', 'ouvert'], ferme: ['Fermé', 'ferme'] }, puce = (t, c) => el('span', t, 'sj-puce ' + c);
  const champ = (t, type, v, f) => { const l = el('label', t), i = el('input'); i.type = type; i.value = v; i.onchange = () => f(i.value, i); l.append(i); return l; };
  const zone = (t, v, f, c = 'sj-large') => { const l = el('label', t, c), i = el('textarea'); i.value = v; i.maxLength = 4000; i.onchange = () => f(i.value.trim()); l.append(i); return l; };
  let hote;
  const apres = async (x, ch) => { await modifier(x, ch); const t = E.etat?.textContent, k = E.etat?.className; await rafraichir(); if (E.etat) { E.etat.textContent = t; E.etat.className = k; } };

  function carte(x) {
    const s = x.s, c = classeDe(s), a = el('article', null, 'sj-seance'), t = el('div', null, 'sj-tete'), decl = statutDeclare(s); a.dataset.seance = s.key;
    t.append(el('span', x.debut + ' – ' + x.fin, 'sj-heure'), el('h3', s.classe + (s.groupe === 'Classe' ? '' : ' · ' + s.groupe)), el('span', s.discipline + (s.salle ? ' · salle ' + s.salle : ''), 'subtle')); if (x.modifie) t.append(puce('Modifié', 'modifie')); a.append(t);
    if (s.pf || s.ferie) { a.append(el('p', s.pf ? 'Classe en stage (PFMP) : pas de cours.' : s.ferie)); return a; }
    if (decl === 'annulee' || decl === 'reportee') a.append(el('p', `Tu as déclaré cette séance ${decl === 'annulee' ? 'annulée' : 'reportée'} dans « Ma semaine » : pas d’ouverture automatique.`));
    a.append(el('p', x.titre, 'sj-fort')); if (s.tot && !E.docs[s.key]?.exos) a.append(el('p', `Séance ${s.idx} sur ${s.tot} de la séquence. Les exercices de « Ma semaine » sont répartis dans l’ordre.`, 'subtle'));
    if (!c) { const l = el('label', 'Cette classe n’est pas reliée à la plateforme. Choisis la classe des élèves : '), q = el('select'); q.append(new Option('Aucune', ''), ...E.classes.map(k => new Option(k.label, k.id))); q.onchange = async () => { reglages().classes[s.classe] = q.value; await garder('_reglages'); rafraichir(); }; l.append(q); a.append(l); }
    const ol = el('ol', null, 'sj-exos'), prevusIds = new Set(x.P.exos);
    x.exos.forEach((e, i) => {
      const n = infos(e.id), r = regle(c, e.id), li = el('li', null, 'sj-exo'), h4 = el('h4', `${i + 1}. ${n.titre} `), [nom, cl] = n.sorte === 'absent' ? ['Énoncé manquant', 'ferme'] : NOMS[r.etat], z = el('div', null, 'sj-actions'); li.dataset.exo = e.id;
      h4.append(puce(nom, cl)); if (!prevusIds.has(e.id) || E.docs[s.key]?.exos?.some(d => d.id === e.id && ('duree' in d || d.consigne))) h4.append(' ', puce('Modifié', 'modifie'));
      li.append(h4, el('p', [e.duree ? e.duree + ' min' : '', n.type, n.sorte === 'absent' ? 'Énoncé absent de la base : les élèves ne peuvent pas l’ouvrir' : c ? decrire(r) : '', r.partiel ? 'réglage particulier pour certains élèves' : ''].filter(Boolean).join(' · '), 'subtle')); if (e.consigne) li.append(el('p', 'Consigne : ' + e.consigne));
      const bouge = d => { const L = exosDe(x), [m] = L.splice(i, 1); L.splice(i + d, 0, m); apres(x, { exos: L }); }, haut = btn('↑', () => bouge(-1)), bas = btn('↓', () => bouge(1)); haut.disabled = !i; bas.disabled = i === x.exos.length - 1; haut.setAttribute('aria-label', 'Monter ' + n.titre); bas.setAttribute('aria-label', 'Descendre ' + n.titre);
      if (c && n.sorte !== 'absent') z.append(r.etat === 'ouvert' || r.etat === 'prevu' ? btn('Fermer', () => basculer(x, e.id, false)) : btn('Ouvrir maintenant', () => basculer(x, e.id, true)));
      z.append(btn('Imprimer l’énoncé', () => enonces(x, [e.id])), btn('Énoncé en PDF', () => enPdf(x, [e.id], false)), btn('Remplacer', () => choisir(x, i)), btn('Retirer', () => apres(x, { exos: exosDe(x).filter((_, j) => j !== i) })), haut, bas); li.append(z);
      const d = el('details'), g = el('div', null, 'sj-champs'); d.append(el('summary', 'Durée et consigne'), g); d.open = E.ouvertes.has(s.key + '#' + e.id); d.ontoggle = () => E.ouvertes[d.open ? 'add' : 'delete'](s.key + '#' + e.id);
      const maj = ch => { const L = exosDe(x); Object.assign(L[i], ch); apres(x, { exos: L }); }, du = champ('Durée (minutes)', 'number', e.duree || '', v => maj({ duree: Math.max(0, Math.min(600, Number(v) || 0)) })); du.querySelector('input').min = 0; g.append(du); d.append(zone('Consigne pour cet exercice', e.consigne || '', v => maj({ consigne: v }))); li.append(d); ol.append(li);
    });
    if (!x.exos.length) ol.append(el('li', x.P.seul ? 'Aucun exercice prévu dans « Ma semaine » pour cette séance. Ajoute ceux que tu veux.' : 'Aucun exercice dans cette séance.', 'sj-vide')); a.append(ol);
    const z1 = el('div', null, 'sj-actions'); if (c && x.exos.length) z1.append(btn('Ouvrir les activités de la séance', () => ouvrirSeance(x).catch(e => dire('Action impossible : ' + e.message, true)), '')); z1.append(btn('Ajouter un exercice', () => choisir(x))); a.append(z1);
    const z2 = el('div', null, 'sj-actions'); z2.append(btn('Imprimer la séance', () => sortir(x, f => F().ouvrir(f, { imprimer: true }))), btn('Exporter en PDF', () => sortir(x, f => { dire('PDF téléchargé : ' + F().telecharger(f)); })), btn('Projeter', () => sortir(x, f => F().ouvrir(f, { projo: true })))); if (x.exos.length) z2.append(btn('Imprimer tous les énoncés', () => enonces(x, x.exos.map(e => e.id))), btn('Tout en PDF, avec les énoncés', () => enPdf(x, x.exos.map(e => e.id), true))); a.append(z2);
    const d = el('details'), g = el('div', null, 'sj-champs'), m = minutes(x.fin) - minutes(x.debut); d.append(el('summary', 'Modifier la date, l’heure, les objectifs ou les consignes'), g); d.open = E.ouvertes.has(s.key); d.ontoggle = () => E.ouvertes[d.open ? 'add' : 'delete'](s.key);
    const horaire = ch => { const y = { date: x.date, debut: x.debut, fin: x.fin, ...ch }; if (!y.date || !y.debut || !y.fin || y.fin <= y.debut) { dessiner(); return dire('L’heure de fin doit venir après l’heure de début.', true); } const hors = y.debut < '08:30' || y.fin > '18:00' || [0, 6].includes(new Date(y.date + 'T12:00:00Z').getUTCDay()); if (y.date !== x.date) E.jour = y.date; apres(x, y).then(() => hors && dire('Séance enregistrée. Attention : l’accès des élèves est fermé hors du lundi au vendredi, de 8 h 30 à 18 h.', true)); };
    g.append(champ('Date', 'date', x.date, v => horaire({ date: v })), champ('Début', 'time', x.debut, v => horaire({ debut: v, fin: v ? heure(Math.min(1439, minutes(v) + m)) : x.fin })), champ('Fin', 'time', x.fin, v => horaire({ fin: v })), champ('Durée (minutes)', 'number', m, v => horaire({ fin: heure(Math.min(1439, minutes(x.debut) + (Number(v) || 0))) })));
    const ti = champ('Titre', 'text', x.titre, v => apres(x, { titre: v.trim() || x.P.titre })); ti.className = 'sj-large'; const ref = el('label', null, 'sj-coche'), k = el('input'); k.type = 'checkbox'; k.checked = x.refermer; k.onchange = () => apres(x, { refermer: k.checked }); ref.append(k, el('span', 'Refermer les exercices à la fin de la séance'));
    d.append(ti, zone('Objectifs', x.objectifs, v => apres(x, { objectifs: v })), zone('Consignes de la séance', x.consignes, v => apres(x, { consignes: v })), ref);
    if (x.modifie) d.append(btn('Revenir à « Ma semaine »', () => dialogue('Revenir à la séance prévue ?', [el('p', 'Tes modifications de cette séance seront effacées. Les ouvertures déjà faites ne changent pas.')], 'Oui, revenir', async () => { const v = E.docs[s.key]; delete E.docs[s.key]; if (!await garder(s.key)) { E.docs[s.key] = v; throw Error('réessaie dans un instant'); } }).then(rafraichir))); a.append(d);
    return a;
  }
  function dessiner() {
    if (!hote || !E.pret) return; const etat = E.etat?.textContent || '', kl = E.etat?.className || 'sj-etat', nav = el('div', null, 'sj-nav'), j = paris().slice(0, 10);
    const aller = d => { if (d) { E.jour = d; dire(''); rafraichir(); } }, av = prochain(E.jour, -1), ap = prochain(E.jour), b1 = btn('← Jour précédent', () => aller(av)), b2 = btn('Jour suivant →', () => aller(ap)); b1.disabled = !av; b2.disabled = !ap;
    const L = duJour(E.jour), noms = [...new Set(L.map(x => x.s.classe))], q = el('select'), lab = el('label', 'Classe'); q.append(new Option('Toutes', ''), ...noms.map(n => new Option(n, n))); q.value = noms.includes(E.filtre) ? E.filtre : ''; q.onchange = () => { E.filtre = q.value; dessiner(); }; lab.append(q);
    nav.append(champ('Jour', 'date', E.jour, aller), btn('Aujourd’hui', () => aller(j)), b1, b2, lab); E.etat = el('p', etat, kl); E.etat.setAttribute('role', 'status');
    const V = L.filter(x => !q.value || x.s.classe === q.value), corps = el('div'); for (const x of V) corps.append(carte(x));
    if (!V.length) corps.append(el('p', E.A.length ? 'Aucune séance ce jour-là dans « Ma semaine ».' + (ap ? ' Prochain jour de cours : ' + enClair(ap).toLowerCase() + '.' : '') : 'Aucun planning trouvé pour ton compte.', 'sj-vide'));
    const auto = el('details'), cl = [...new Map(E.A.map(s => classeDe(s)).filter(Boolean).map(c => [c.id, c])).values()]; auto.append(el('summary', 'Ouverture automatique' + (cl.some(c => reglages().auto?.[c.id]) ? ' : activée' : ' : arrêtée'))); auto.open = E.ouvertes.has('auto'); auto.ontoggle = () => E.ouvertes[auto.open ? 'add' : 'delete']('auto');
    for (const c of cl) { const l = el('label', null, 'sj-coche'), k = el('input'); k.type = 'checkbox'; k.dataset.auto = c.id; k.checked = !!reglages().auto?.[c.id]; k.onchange = () => reglerAuto(c, k.checked); l.append(k, el('span', c.label)); auto.append(l); }
    hote.replaceChildren(el('h2', 'Séances du jour'), el('p', enClair(E.jour) + (E.jour === j ? ' (aujourd’hui)' : ''), 'sj-heure'), nav, E.etat, corps, auto, el('p', E.base ? 'Tes modifications sont enregistrées dans la base, pour ton compte seulement.' : 'Tes modifications restent sur cet ordinateur : l’enregistrement dans la base n’est pas encore installé.', 'subtle'));
  }
  async function rafraichir() { try { await Promise.all([...new Set(duJour(E.jour).map(x => classeDe(x.s)).filter(Boolean))].map(c => lireRegles(c))); } catch (e) { dire('Réglages d’accès non lus : ' + e.message, true); } dessiner(); }
  let demarrage;
  const demarrer = () => demarrage ||= charger().then(() => automatique()).catch(e => { demarrage = null; throw e; });
  async function ouvrir() {
    hote = document.getElementById('gatlSeances'); if (!hote) return; if (!document.getElementById('sj-style')) { const s = el('style', CSS); s.id = 'sj-style'; document.head.append(s); }
    if (!E.pret) hote.replaceChildren(el('h2', 'Séances du jour'), el('p', 'Chargement de tes séances…', 'subtle'));
    try { await demarrer(); E.regles = {}; for (const c of E.classes) if (duJour(E.jour).some(x => classeDe(x.s) === c)) await lireRegles(c, true); dessiner(); }
    catch (e) { hote.replaceChildren(el('h2', 'Séances du jour'), el('p', 'Tes séances n’ont pas pu être chargées : ' + e.message, 'sj-etat ko'), btn('Réessayer', ouvrir)); }
  }
  // À l'ouverture du tableau de bord : prépare les ouvertures automatiques, seulement si une classe les a activées.
  const veille = setInterval(() => { if (!document.querySelector('#tabs [data-pane=gatlSeances]') || typeof rpc !== 'function') return; clearInterval(veille); demarrer().catch(() => { /* réessayé à l'ouverture de l'onglet */ }); }, 1500);
  return { preparer: demarrer, fiche, nomTrouve, ouvrir, annee, prevus, examiner, _etat: E, _seance: seance, _fiche: fiche, _automatique: automatique, _instant: instant };
})();
