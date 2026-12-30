'use strict';
/* Onglet « Suivi du comportement et des attitudes professionnelles ».
   Base : le suivi et la fiche « Règles de conduite 2027 » du professeur. Barème, réprimandes, exclusions et seuils d'alerte repris tels quels.
   - Les faits sont enregistrés dans la base de recette (table gatl_teacher_behaviour, lisible par son seul auteur), avec une copie sur cet ordinateur. Rien n'est montré aux élèves.
   - Strictement séparé des notes, moyennes, classements, compétences et du CPRO : ce module n'écrit nulle part ailleurs et aucun autre module ne lit ses données.
   - Aucune transmission à Pronote : le professeur recopie à la main s'il le souhaite. */
window.GATLSavoirEtre = (() => {
  const NOM = 'Suivi du comportement et des attitudes professionnelles', MENTION = 'Ce suivi est indépendant des notes, des compétences et du CPRO. Il constitue un outil d’observation pédagogique et peut être reporté manuellement dans Pronote par l’enseignant.';
  let CLE = 'gatl-savoir-etre-v1'; const SUIVI = 'gatl-suivi-prof-v1';
  const el = (t, x, c) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; };
  const btn = (t, f, c = 'secondary') => { const b = el('button', t, c); b.type = 'button'; b.onclick = f; return b; };
  const h = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const n1 = v => new Intl.NumberFormat('fr-FR').format(v), fr = iso => iso.split('-').reverse().join('/'), pl = (n, s, p = s + 's') => `${n1(n)} ${n >= 2 ? p : s}`;
  const auj = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' }), plat = t => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).sort().join(' ');
  const estDate = v => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v;

  // ---------- règles 2027 : [n°, manquement, points, niveau] ----------
  const MOTIFS = [[1, 'Retard non justifié', .5, 1], [2, 'Retard suite à une pause', .5, 1], [3, 'PC manquant', .5, 1], [4, 'Calculatrice manquante', .5, 1], [5, 'Lutin non mis à jour', .5, 1], [6, 'Sac sur la table', .5, 1], [7, 'Bonnet ou casquette', .5, 1], [8, 'Entrer sans frapper ni attendre', .5, 1],
    [9, 'Bavardage intempestif', 1, 2], [10, 'Sifflements ou bruits', 1, 2], [11, 'Cris', 1, 2], [12, 'Sommeil pendant le cours', 1, 2], [13, 'Manque de tenue en classe', 1, 2], [14, 'Téléphone non autorisé', 1, 2], [15, 'Consommations en classe', 1, 2], [16, 'Demande du professeur non respectée', 1, 2], [17, 'Turbulences répétées', 1.5, 2], [29, 'Utilisation d’écouteurs', 1, 2],
    [18, 'Jets de projectiles', 2, 3], [19, 'Provocations', 2, 3], [20, 'Insolence', 2, 3], [21, 'Moqueries (élève ou professeur)', 2, 3], [22, 'Mensonge avéré', 2, 3], [23, 'Utilisation de vapoteuse', 2, 3], [24, 'Heure de colle non respectée', 2, 3], [25, 'Insultes ou propos déplacés', 3, 3],
    [26, 'Gestes déplacés', 5, 4], [27, 'Bagarre', 5, 4], [28, 'Harcèlement', 5, 4]].map(([id, titre, points, niveau]) => ({ id, titre, points, niveau }));
  const NIVEAUX = [['Oubli ou tenue', '− 0,5 point', '#dce9fa', '#17438a'], ['Perturbation du cours', '− 1 à − 1,5 point', '#ffe6cf', '#883808'], ['Manque de respect', '− 2 à − 3 points + réprimande', '#fbdde4', '#922047'], ['Faits graves', '− 5 points + signalement à la direction', '#ecdcf0', '#652b69']];
  /* Observations sans point : attitudes constatées, positives ou neutres. */
  const OBS = [['implication', 'Implication, entraide'], ['securite', 'Consignes de sécurité respectées'], ['progres', 'Progrès constaté'], ['autre', 'Autre observation']], obs = k => OBS.find(o => o[0] === k)?.[1];
  const motif = id => MOTIFS.find(m => m.id === id), SEUIL = { points: 5, exclusions: 2 };

  // ---------- données ----------
  const neuf = () => ({ version: 1, faits: [], suites: {} });
  function sain(x) {
    if (!x || x.version !== 1 || !Array.isArray(x.faits)) throw Error('Format de sauvegarde non reconnu.');
    const f = x.faits; if (!f.every(y => y && typeof y.id === 'string' && typeof y.eleve === 'string' && estDate(y.date) && Array.isArray(y.motifs) && y.motifs.every(motif) && typeof y.detail === 'string' && (y.obs === undefined || Array.isArray(y.obs) && y.obs.every(obs))) || new Set(f.map(y => y.id)).size !== f.length) throw Error('Sauvegarde incohérente : rien n’a été importé.');
    return { version: 1, faits: f.map(y => ({ id: y.id, eleve: y.eleve, date: y.date, motifs: [...new Set(y.motifs)], reprimande: !!y.reprimande, exclusion: !!y.exclusion, detail: y.detail.slice(0, 700), obs: y.obs || [], contexte: String(y.contexte || '').slice(0, 300), actions: String(y.actions || '').slice(0, 700), cree: Number(y.cree) || 0 })), suites: x.suites && typeof x.suites === 'object' && !Array.isArray(x.suites) ? { ...x.suites } : {} };
  }
  let S = neuf(), illisible = false;
  /* Une mémoire par compte professeur : un collègue connecté sur le même ordinateur ne voit pas ces faits. */
  const moi = () => (typeof teacherSession === 'object' && teacherSession?.user?.id) || '';
  let compte = '', base = { rev: 0, sale: false, vu: false }, envoi = null, info = ['', false];
  const cleBase = () => 'gatl-comportement-base-v1|' + compte;
  const retenir = () => { try { localStorage.setItem(cleBase(), JSON.stringify(base)); } catch { /* refait à la prochaine ouverture */ } };
  function charger() {
    compte = moi(); CLE = 'gatl-savoir-etre-v1' + (compte ? '|' + compte : ''); S = neuf(); illisible = false; base = { rev: 0, sale: false, vu: false }; info = ['', false];
    try { const t = localStorage.getItem(CLE); if (t) S = sain(JSON.parse(t)); } catch { illisible = true; }
    try { const b = JSON.parse(localStorage.getItem(cleBase())); if (b && Number.isInteger(b.rev)) base = { rev: b.rev, sale: !!b.sale, vu: !!b.vu }; } catch { /* première ouverture */ }
  }
  function ecrire(x) { if (illisible) throw Error('Les données déjà présentes sur cet ordinateur sont illisibles. Elles n’ont pas été remplacées : importe d’abord une sauvegarde.'); try { localStorage.setItem(CLE, JSON.stringify(x)); } catch { throw Error('Enregistrement impossible sur cet ordinateur : la mémoire du navigateur est pleine ou bloquée.'); } S = x; }
  function garder(x) { if (compte !== moi()) throw Error('Le compte connecté a changé. Rouvre cet onglet avant d’enregistrer.'); ecrire(x); base.sale = true; retenir(); envoyer(); }

  // ---------- base de recette : l'ordinateur garde une copie, rien n'est écrasé si un autre appareil a écrit ----------
  function annoncer(t, ko = false) { info = [t, ko]; const e = hote?.querySelector('.se-base'); if (e) { e.textContent = t; e.classList.toggle('ko', ko); } }
  const delai = p => Promise.race([p, new Promise((_, r) => setTimeout(() => r(Error('délai dépassé')), 12000))]);
  const reunir = (a, b) => { const m = new Map([...b.faits, ...a.faits].map(f => [f.id, f])); return { version: 1, faits: [...m.values()], suites: { ...b.suites, ...a.suites } }; };
  const lireBase = async () => { const r = await delai(rpc('gatl_t_comportement')); if (!r || !Number.isInteger(r.revision)) throw Error('réponse inattendue'); return { rev: r.revision, doc: r.document ? sain(r.document) : null }; };
  const enAttente = () => annoncer('La base est injoignable : tes observations sont gardées sur cet ordinateur. Elles seront envoyées à la prochaine ouverture de l’onglet.', true);
  const aJour = () => annoncer('Enregistré dans la plateforme (base de recette), visible par toi seul·e.');
  function envoyer() { return envoi ??= (async () => {
    const qui = compte; annoncer('Enregistrement dans la plateforme…');
    try {
      for (let n = 0; base.sale && n < 6; n++) {
        const x = S, r = await delai(rpc('gatl_t_comportement_set', { p_document: x, p_revision: base.rev })); if (qui !== compte || qui !== moi()) return;
        if (r?.ok) { base.rev = r.revision; base.vu = true; if (S === x) base.sale = false; }
        else { const d = await lireBase(); if (qui !== compte || qui !== moi()) return; if (d.doc) ecrire(reunir(S, d.doc)); base.rev = d.rev; }
        retenir();
      }
      base.sale ? enAttente() : aJour();
    } catch { if (qui === compte) enAttente(); }
  })().finally(() => { envoi = null; }); }
  async function synchroniser() {
    if (!compte) return; const qui = compte; if (envoi) await envoi;
    try {
      const d = await lireBase(); if (qui !== compte || qui !== moi()) return;
      if (illisible) { if (!d.doc) return; const t = localStorage.getItem(CLE); if (t) localStorage.setItem('gatl-comportement-illisible-v1|' + compte, t); illisible = false; ecrire(d.doc); base = { rev: d.rev, sale: false, vu: true }; retenir(); return aJour(); }
      if (base.vu && !base.sale) { if (d.doc) { ecrire(d.doc); base.rev = d.rev; } else if (S.faits.length) { base.rev = 0; base.sale = true; } }
      else if (base.vu && d.rev === base.rev) { /* même révision : la copie locale est la plus récente */ }
      else { const u = d.doc ? reunir(S, d.doc) : S; base.sale = u.faits.length > 0 && JSON.stringify(u) !== JSON.stringify(d.doc); base.rev = d.rev; if (d.doc) ecrire(u); }
      base.vu = true; retenir(); if (base.sale) await envoyer(); else aJour();
    } catch { if (qui === compte) enAttente(); }
  }

  // ---------- calculs : mêmes règles que le suivi d'origine ----------
  let T = [['T1', '2026-09-01', '2026-11-30'], ['T2', '2026-12-01', '2027-03-15'], ['T3', '2027-03-16', '2027-07-04']];
  const trimestre = d => Math.max(0, T.findIndex(t => d <= t[2]) < 0 ? 2 : T.findIndex(t => d <= t[2]));
  function historique(eleve, faits = S.faits) {
    let n = 0, tr = -1;
    return faits.filter(f => f.eleve === eleve).sort((a, b) => a.date.localeCompare(b.date) || a.cree - b.cree || a.id.localeCompare(b.id)).map(f => {
      const t = trimestre(f.date); if (t !== tr) { n = 0; tr = t; } const m = f.motifs.map(motif), r = m.filter(x => x.niveau === 3).length || Number(f.reprimande), auto = Math.floor((n + r) / 3) - Math.floor(n / 3); n += r;
      return { ...f, t, m, reprimandes: r, exclusions: Math.max(Number(f.exclusion), auto), auto, points: m.reduce((s, x) => s + x.points, 0), direction: m.some(x => x.niveau === 4) };
    });
  }
  const total = L => { const s = L.reduce((a, f) => ({ points: a.points + f.points, reprimandes: a.reprimandes + f.reprimandes, exclusions: a.exclusions + f.exclusions }), { points: 0, reprimandes: 0, exclusions: 0 }); return { ...s, faits: L.length, note: Math.max(0, 20 - s.points), alerte: s.points >= SEUIL.points || s.exclusions >= SEUIL.exclusions }; };
  /* période : « 0 », « 1 », « 2 » (trimestre) ou « 2027-01 » (mois) */
  const dansPeriode = (L, p) => p.length === 1 ? L.filter(f => f.t === Number(p)) : L.filter(f => f.date.startsWith(p));
  const nomPeriode = p => p.length === 1 ? `${['1er', '2e', '3e'][p]} trimestre (du ${fr(T[p][1])} au ${fr(T[p][2])})` : new Date(p + '-01T12:00:00Z').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' }).replace(/^./, c => c.toUpperCase());
  const periodes = () => { const L = T.map((t, i) => [String(i), nomPeriode(String(i))]), d = new Date(T[0][1] + 'T12:00:00Z'); d.setUTCDate(1); while (d.toISOString().slice(0, 10) <= T[2][2]) { const m = d.toISOString().slice(0, 7); L.push([m, nomPeriode(m)]); d.setUTCMonth(d.getUTCMonth() + 1); } return L; };
  const eleves = () => (selectedClass()?.students || []).filter(s => s.active !== false).slice().sort((a, b) => a.display_name.localeCompare(b.display_name, 'fr'));
  const suitesDe = f => [f.reprimandes && pl(f.reprimandes, 'réprimande'), f.exclusions && pl(f.exclusions, 'exclusion') + (f.auto ? ' (3e réprimande)' : ''), f.direction && 'Signalement à la direction'].filter(Boolean).join(' · ');
  const intitule = f => [...f.m.map(x => x.titre), ...f.obs.map(obs)].join(' · ') || 'Suivi';
  /* Anciens relevés de « Suivi de classe » : affichés ici, sans point, jamais modifiés. */
  const ANCIENS = { implication: 'Implication, entraide', 'securite+': 'Consignes de sécurité respectées', progres: 'Progrès constaté', 'securite-': 'Consigne de sécurité non respectée', tenue: 'Tenue ou EPI manquant', materiel: 'Matériel oublié', retard: 'Retard', travail: 'Travail non fait ou arrêté' };
  const anciens = id => { try { return (JSON.parse(localStorage.getItem(SUIVI) || '{}').comportement || []).filter(x => x.eleve === id && estDate(x.date)).map(x => ({ date: x.date, texte: (ANCIENS[x.type] || 'Autre fait') + (x.note ? ' : ' + x.note : '') })); } catch { return []; } };

  // ---------- documents ----------
  const I = () => window.GATLImpressions, ENTETE = '<p class="note">Lycée professionnel Château d’Épluches · Saint-Ouen-l’Aumône</p>';
  function courbe(L, p) {
    const [a, b] = p.length === 1 ? [T[p][1], T[p][2]] : [p + '-01', new Date(Date.UTC(+p.slice(0, 4), +p.slice(5), 0)).toISOString().slice(0, 10)], j = x => (Date.parse(x) - Date.parse(a)) / 864e5, fin = Math.max(1, j(b)), x = d => (34 + 480 * Math.min(1, Math.max(0, j(d) / fin))).toFixed(1), y = v => (112 - v * 5).toFixed(1); let v = 20, c = `M34 ${y(20)}`;
    for (const f of L) { v = Math.max(0, v - f.points); c += ` H${x(f.date)} V${y(v)}`; } c += ' H514';
    return `<figure><svg viewBox="0 0 530 134" role="img" aria-label="Note de 20 à ${n1(v)} sur 20" style="font:10px Arial,sans-serif;background:#fff">${[20, 15, 10, 5, 0].map(g => `<path d="M34 ${y(g)}H514" stroke="#d5e0ea" stroke-width="1"/><text x="8" y="${Number(y(g)) + 3}" fill="#333">${g}</text>`).join('')}<path d="${c}" fill="none" stroke="#1d6fb8" stroke-width="2.5"/><text x="34" y="130" fill="#333">${fr(a)}</text><text x="514" y="130" text-anchor="end" fill="#333">${fr(b)}</text></svg><figcaption>Évolution de la note de comportement</figcaption></figure>`;
  }
  function ficheHtml(e, p, signature = true) {
    const L = dansPeriode(historique(e.id), p), t = total(L), P = anciens(e.id).filter(x => p.length === 1 ? trimestre(x.date) === Number(p) : x.date.startsWith(p)).sort((a, b) => a.date.localeCompare(b.date));
    return ENTETE + `<h1>${NOM}</h1><p class="note">${MENTION}</p><p><b>${h(e.display_name)}</b> · ${h(selectedClass().label)}</p><p>${h(nomPeriode(p))} · édité le ${fr(auj())}</p><table><thead><tr><th>Note de comportement</th><th>Points perdus</th><th>Réprimandes</th><th>Exclusions</th></tr></thead><tbody><tr><td><b>${n1(t.note)} / 20</b></td><td>${n1(t.points)}</td><td>${t.reprimandes}</td><td>${t.exclusions}</td></tr></tbody></table>` +
      (p.length === 1 && t.alerte ? '<p><b>Alerte parents : seuil du trimestre atteint.</b></p>' : '') + (L.length ? courbe(L, p) : '') + '<h2>Faits et suites</h2>' + (L.length ? `<table><thead><tr><th>Date</th><th>Fait observé</th><th>Contexte</th><th>Points</th><th>Suites et actions</th></tr></thead><tbody>${L.map(f => `<tr><td>${fr(f.date)}</td><td>${h([...f.m.map(x => `${x.titre} (n° ${x.id})`), ...f.obs.map(obs)].join(' · ') || 'Suivi')}${f.detail ? '<br>' + h(f.detail) : ''}</td><td>${h(f.contexte)}</td><td>${f.points ? '−' + n1(f.points) : '0'}</td><td>${[suitesDe(f), f.actions].filter(Boolean).map(h).join('<br>')}</td></tr>`).join('')}</tbody></table>` : '<p>Aucun fait enregistré sur cette période.</p>') +
      (P.length ? `<h2>Relevés plus anciens, sans point</h2><ul>${P.map(x => `<li>${fr(x.date)} · ${h(x.texte)}</li>`).join('')}</ul>` : '') + (signature ? '<h2>Signatures</h2><table><tbody><tr><td class="vide">Élève</td><td class="vide">Responsable légal</td><td class="vide">Professeur</td></tr></tbody></table>' : '');
  }
  const ficheDoc = (L, p) => ({ titre: `Suivi du comportement ${L.length === 1 ? L[0].display_name : selectedClass().label} ${p.length === 1 ? 'T' + (+p + 1) : p}`, pages: L.map(e => ficheHtml(e, p)), note: 'Ce document contient des noms d’élèves.' });
  const ligneClasse = (e, p) => { const L = dansPeriode(historique(e.id), p), t = total(L); return { e, L, t, faire: [p.length === 1 && t.alerte && 'parents', L.some(f => f.direction) && 'direction'].filter(Boolean) }; };
  const FAIRE = { parents: 'Prévenir les parents', direction: 'Signaler à la direction' }, cleSuite = (e, p, k) => `${e.id}|${p}|${k}`, etatSuite = (e, p, k) => S.suites[cleSuite(e, p, k)];
  function classeDoc(p) { const R = eleves().map(e => ligneClasse(e, p)); return { titre: `Suivi du comportement bilan ${selectedClass().label} ${p.length === 1 ? 'T' + (+p + 1) : p}`, paysage: true, note: 'Ce document contient des noms d’élèves.', html: ENTETE + `<h1>${NOM}</h1><p class="note">${MENTION}</p><p>${h(selectedClass().label)} · ${h(nomPeriode(p))} · édité le ${fr(auj())}</p><table><thead><tr><th>Élève</th><th>Note /20</th><th>Points perdus</th><th>Faits</th><th>Réprimandes</th><th>Exclusions</th><th>Suites à donner</th></tr></thead><tbody>${R.map(({ e, t, faire }) => `<tr><td>${h(e.display_name)}</td><td>${n1(t.note)}</td><td>${n1(t.points)}</td><td>${t.faits}</td><td>${t.reprimandes}</td><td>${t.exclusions}</td><td>${h(faire.map(k => FAIRE[k] + (etatSuite(e, p, k) ? ` (fait le ${fr(etatSuite(e, p, k))})` : '')).join(' · '))}</td></tr>`).join('')}</tbody></table>` }; }
  /* Fiche élève « Règles de conduite 2027 » : recto les règles, verso l'historique. Contenu du professeur, mise en page revue. */
  function reglesPages(e) {
    const bande = i => { const L = MOTIFS.filter(m => m.niveau === i + 1), k = Math.ceil(L.length / 2), [t, pts, fond, ton] = NIVEAUX[i], c = m => m ? `<td>${m.id}</td><td>${h(m.titre)}</td><td><b>−${n1(m.points)}</b></td>` : '<td></td><td></td><td></td>'; return `<h3>Niveau ${i + 1} · ${h(t)} : ${h(pts)}</h3><table class="regles" data-fond="${fond}" style="--fond:${fond};--ton:${ton}"><thead><tr><th>N°</th><th>Manquement</th><th>Points</th><th>N°</th><th>Manquement</th><th>Points</th></tr></thead><tbody>${Array.from({ length: k }, (_, j) => `<tr>${c(L[j])}${c(L[j + k])}</tr>`).join('')}</tbody></table>`; };
    const id = `<table class="entete"><tbody><tr><td>Nom et prénom : ${h(e?.display_name || '')}</td><td>Classe : ${h(e ? selectedClass().label : '')}</td></tr></tbody></table>`;
    return [ENTETE + '<h1>Règles de conduite en classe · 2027</h1><p><b>Je commence le trimestre avec 20 / 20.</b> Chaque manquement retire des points.</p>' + [0, 1, 2, 3].map(bande).join('') + '<p><b>Alerte parents : dès 5 points perdus ou 2 exclusions dans le trimestre.</b></p>',
      ENTETE + '<h1>Réprimandes, exclusion et suivi</h1><table><thead><tr><th>Étape</th><th>Ce qui se passe</th></tr></thead><tbody><tr><td><b>1re réprimande</b></td><td>Avertissement oral, noté sur ma fiche.</td></tr><tr><td><b>2e réprimande</b></td><td>Dernier avertissement, noté sur ma fiche.</td></tr><tr><td><b>3e réprimande = exclusion</b></td><td>Je quitte le cours pour la vie scolaire avec un travail à faire.</td></tr><tr><td><b>Alerte parents</b></td><td>Dès 2 exclusions ou 5 points perdus.</td></tr></tbody></table><p>Les réprimandes, les exclusions et les points perdus s’additionnent sur tout le trimestre.</p><h2>Historique</h2>' + id + '<p>Trimestre : ……………</p><table><thead><tr><th>Date</th><th>Manquement (n°)</th><th>Points</th><th>Réprimande</th><th>Exclusion</th></tr></thead><tbody>' + '<tr><td class="vide"></td><td class="vide"></td><td class="vide"></td><td class="vide"></td><td class="vide"></td></tr>'.repeat(10) + '</tbody></table><p><b>Total du trimestre : 20 − ……… = ……… / 20</b></p><table><tbody><tr><td class="vide">Signature de l’élève</td><td class="vide">Signature du responsable légal</td></tr></tbody></table>'];
  }
  const reglesDoc = L => ({ titre: 'Règles de conduite 2027' + (L.length === 1 && L[0] ? ' ' + L[0].display_name : L.length > 1 ? ' ' + selectedClass().label : ''), pages: L.flatMap(e => reglesPages(e)), note: L[0] ? 'Ce document contient des noms d’élèves.' : '' });

  // ---------- écran ----------
  const CSS = `#gatlSavoirEtre .se-mention{margin:10px 0;padding:12px 14px;border-left:5px solid #1d6fb8;border-radius:8px;background:#e8f3fc;color:#12304a;font-weight:600}#gatlSavoirEtre .se-carte input[type=text]{width:100%;box-sizing:border-box;font:inherit;padding:8px}#gatlSavoirEtre .se-carte>label{display:block;margin:10px 0}#gatlSavoirEtre .se-vues,#gatlSavoirEtre .se-ligne{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:end;margin:12px 0}#gatlSavoirEtre .se-ligne label{margin:0}#gatlSavoirEtre .se-vues button[aria-pressed=true]{background:#12304a!important;color:#fff!important;border-color:#12304a!important}#gatlSavoirEtre .se-carte{margin:12px 0;padding:14px 16px;border:1px solid #bcd2e6;border-radius:14px;background:#fff;color:#12304a}#gatlSavoirEtre .se-carte h3{margin:0 0 8px}
#gatlSavoirEtre .se-puces{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,190px),1fr));gap:8px}#gatlSavoirEtre .se-puce{display:flex;justify-content:space-between;gap:8px;align-items:center;width:100%;margin:0;padding:9px 11px;text-align:left;font-weight:600;background:#fff;color:#12304a;border:1.5px solid #b9cbdc;border-radius:10px;box-shadow:none;overflow-wrap:anywhere}#gatlSavoirEtre .se-puce[aria-pressed=true]{background:#12304a!important;color:#fff!important;border-color:#12304a!important}#gatlSavoirEtre .se-puce small{font-weight:700;white-space:nowrap;font-size:.85em}
#gatlSavoirEtre .se-niveau{margin:10px 0;padding:10px 12px;border-radius:12px}#gatlSavoirEtre .se-niveau h4{margin:0 0 8px;font-size:1rem}#gatlSavoirEtre .se-coche{display:flex;gap:8px;align-items:center;font-weight:400}#gatlSavoirEtre .se-coche input{width:20px;height:20px;margin:0}#gatlSavoirEtre textarea{width:100%;box-sizing:border-box;font:inherit;padding:8px}#gatlSavoirEtre .se-etat{min-height:1.4em;font-weight:700;color:#1f6b45}#gatlSavoirEtre .se-etat.ko{color:#a11d13}#gatlSavoirEtre .se-defile{overflow-x:auto}#gatlSavoirEtre table{width:100%;border-collapse:collapse}#gatlSavoirEtre .se-carte td,#gatlSavoirEtre .se-carte th{color:#12304a}#gatlSavoirEtre .se-alerte{color:#a11d13;font-weight:700}#gatlSavoirEtre .se-papier{max-width:820px;overflow-x:auto}#gatlSavoirEtre .se-papier table.regles th{background:var(--fond);color:var(--ton)}#gatlSavoirEtre .se-papier td,#gatlSavoirEtre .se-papier th{border:1px solid #9fb4c7;padding:6px 8px;text-align:left}#gatlSavoirEtre .se-papier td.vide{height:30px}#gatlSavoirEtre svg{max-width:100%;height:auto}#gatlSavoirEtre select{max-width:100%}`;
  let hote, vue = 'saisir', sel = new Set(), mot = new Set(), modif = null, per = null, qui = '', dernier = null, brouillon = {}, msg = ['', false];
  const dire = (t, ko) => { msg = [t, !!ko]; const e = hote?.querySelector('.se-etat'); if (e) { e.textContent = t; e.classList.toggle('ko', !!ko); } };
  const essayer = f => { try { f(); } catch (e) { dire(e.message, true); } };
  const liste = (o, v, f) => { const s = el('select'); for (const [k, t] of o) { const x = el('option', t); x.value = k; s.append(x); } s.value = v; s.onchange = () => f(s.value); return s; };
  const champ = (t, i) => { const l = el('label', t + ' '); l.append(i); return l; }, coche = (t, v, f, bloque) => { const l = el('label', null, 'se-coche'), i = el('input'); i.type = 'checkbox'; i.checked = v; i.disabled = !!bloque; i.onchange = () => f(i.checked); l.append(i, t); return l; };
  const carte = (t, ...x) => { const s = el('section', null, 'se-carte'); if (t) s.append(el('h3', t)); s.append(...x); return s; }, ligne = (...x) => { const d = el('div', null, 'se-ligne'); d.append(...x); return d; };
  const sorties = doc => [btn('Imprimer', () => I().sortir(async () => doc(), 'papier', dire), ''), btn('Enregistrer en PDF', () => I().sortir(async () => doc(), 'pdf', dire))];
  const libre = () => { sel.clear(); mot.clear(); modif = null; brouillon = {}; };
  function demander(titre, texte, oui) { const d = el('dialog', null, 'se-dialogue'); d.style.cssText = 'max-width:480px;border:0;border-radius:16px;padding:20px;color:#12304a;background:#fff'; const non = btn('Annuler', () => d.close()); d.append(el('h3', titre), el('p', texte), ligne(btn(oui[0], () => { d.close(); essayer(oui[1]); }, ''), non)); d.onclose = () => d.remove(); hote.append(d); d.showModal(); non.focus(); }

  function saisir() {
    const E = eleves(), M = [...mot].map(motif), n3 = M.filter(m => m.niveau === 3).length, pts = M.reduce((s, m) => s + m.points, 0), da = el('input'), de = el('textarea'); da.type = 'date'; da.max = auj(); da.value = brouillon.date || auj(); da.onchange = () => { brouillon.date = da.value; }; de.rows = 2; de.maxLength = 700; de.value = brouillon.detail || ''; de.placeholder = 'Ce que tu as vu ou entendu, sans jugement ni information de santé'; de.oninput = () => { brouillon.detail = de.value; };
    const co = el('input'), ac = el('textarea'); co.type = 'text'; co.maxLength = 300; co.value = brouillon.contexte || ''; co.placeholder = 'Exemple : TP réception, salle 205, travail en binôme'; co.oninput = () => { brouillon.contexte = co.value; }; ac.rows = 2; ac.maxLength = 700; ac.value = brouillon.actions || ''; ac.placeholder = 'Exemple : entretien en fin de cours, appel à la famille'; ac.oninput = () => { brouillon.actions = ac.value; };
    const O = el('div', null, 'se-niveau'), og = el('div', null, 'se-puces'); O.style.background = '#e2f3e8'; const oh = el('h4', 'Observation sans point'); oh.style.color = '#1c5a38'; for (const [k, t] of OBS) { const b = btn(t, () => { const X = new Set(brouillon.obs || []); X.has(k) ? X.delete(k) : X.add(k); brouillon.obs = [...X]; redessiner('#o-' + k); }, 'se-puce'); b.id = 'o-' + k; b.setAttribute('aria-pressed', (brouillon.obs || []).includes(k)); og.append(b); } O.append(oh, og);
    const p = el('div', null, 'se-puces'), t0 = String(trimestre(auj())); for (const e of E) { const b = btn('', () => { if (modif) return dire('Tu modifies un fait : l’élève ne peut pas changer. Annule, puis saisis un nouveau fait.', true); sel.has(e.id) ? sel.delete(e.id) : sel.add(e.id); redessiner('#e-' + e.id); }, 'se-puce'), t = total(dansPeriode(historique(e.id), t0)); b.id = 'e-' + e.id; b.setAttribute('aria-pressed', sel.has(e.id)); b.append(el('span', e.display_name), el('small', n1(t.note) + '/20')); p.append(b); }
    const N = NIVEAUX.map(([t, pt, fond, ton], i) => { const z = el('div', null, 'se-niveau'), g = el('div', null, 'se-puces'); z.style.background = fond; const h4 = el('h4', `Niveau ${i + 1} · ${t} (${pt})`); h4.style.color = ton; for (const m of MOTIFS.filter(x => x.niveau === i + 1)) { const b = btn('', () => { mot.has(m.id) ? mot.delete(m.id) : mot.add(m.id); redessiner('#m-' + m.id); }, 'se-puce'); b.id = 'm-' + m.id; b.setAttribute('aria-pressed', mot.has(m.id)); b.append(el('span', m.titre), el('small', '−' + n1(m.points))); g.append(b); } z.append(h4, g); return z; });
    const suite = [pts && `Retrait prévu : ${pl(pts, 'point')} par élève.`, n3 && `${pl(n3, 'réprimande comptée', 'réprimandes comptées')} (niveau 3).`, M.some(m => m.niveau === 4) && 'Fait à signaler à la direction.'].filter(Boolean).join(' ');
    const ok = btn(modif ? 'Enregistrer la modification' : `Enregistrer pour ${pl(sel.size, 'élève')}`, () => essayer(enregistrer), ''); ok.disabled = !sel.size;
    const A = ligne(ok); if (modif) A.append(btn('Annuler la modification', () => { libre(); vue = 'eleve'; dessiner(); })); if (dernier && !modif) A.append(btn('Annuler le dernier enregistrement', () => essayer(() => { garder({ ...S, faits: S.faits.filter(f => !dernier.includes(f.id)) }); dernier = null; dire('Dernier enregistrement annulé.'); dessiner(); })));
    return [carte(modif ? 'Modifier un fait' : '1. Les élèves concernés', el('p', modif ? E.find(e => sel.has(e.id))?.display_name || '' : 'Choisis seulement les élèves concernés. La note affichée est celle du trimestre en cours.', 'subtle'), ...(modif ? [] : [p])),
      carte(modif ? 'Le fait observé' : '2. Le fait observé', O, ...N), carte(modif ? 'Date, contexte et suites' : '3. Date, contexte et suites', ligne(champ('Date du fait', da), coche('Réprimande', n3 ? true : !!brouillon.reprimande, v => { brouillon.reprimande = v; }, n3), coche('Exclusion directe', !!brouillon.exclusion, v => { brouillon.exclusion = v; })), champ('Contexte', co), champ('Observation', de), champ('Actions mises en place', ac), el('p', suite, 'subtle'), A)];
  }
  function enregistrer() {
    const date = hote.querySelector('input[type=date]').value, M = MOTIFS.filter(m => mot.has(m.id)).map(m => m.id), n3 = M.some(id => motif(id).niveau === 3), r = !n3 && !!brouillon.reprimande, x = !!brouillon.exclusion;
    if (!estDate(date) || date > auj()) throw Error('Choisis une date passée ou celle du jour.'); const o = brouillon.obs || [], detail = (brouillon.detail || '').trim(); if (!M.length && !r && !x && !o.length) throw Error('Choisis un fait observé, une réprimande ou une exclusion.'); if (o.includes('autre') && !detail) throw Error('Décris l’observation dans le champ « Observation ».');
    const f = { date, motifs: M, reprimande: r, exclusion: x, detail, obs: o, contexte: (brouillon.contexte || '').trim(), actions: (brouillon.actions || '').trim() }, nb = sel.size;
    if (modif) { const id = modif; garder({ ...S, faits: S.faits.map(y => y.id === id ? { ...y, ...f } : y) }); libre(); vue = 'eleve'; dire('Fait modifié.'); return dessiner(); }
    const L = [...sel].map((e, i) => ({ id: Date.now().toString(36) + '-' + i + Math.random().toString(36).slice(2, 8), eleve: e, cree: Date.now() + i, ...f })); garder({ ...S, faits: [...S.faits, ...L] }); dernier = L.map(y => y.id); libre(); dire(`Fait enregistré pour ${pl(nb, 'élève')}.`); dessiner();
  }
  function tab(T0, R) { const d = el('div', null, 'se-defile'), t = el('table'), a = el('thead'), b = el('tbody'), r = el('tr'); r.append(...T0.map(x => el('th', x))); a.append(r); for (const l of R) { const y = el('tr'); y.append(...l.map(c => { const k = el('td'); k.append(...[].concat(c)); return k; })); b.append(y); } t.append(a, b); d.append(t); return d; }
  function classe() {
    const p = per, R = eleves().map(e => ligneClasse(e, p)), reste = R.reduce((s, x) => s + x.faire.filter(k => !etatSuite(x.e, p, k)).length, 0);
    const suites = x => x.faire.map(k => { const v = etatSuite(x.e, p, k); return coche(FAIRE[k] + (v ? ` · fait le ${fr(v)}` : ''), !!v, c => essayer(() => { const s = { ...S.suites }; if (c) s[cleSuite(x.e, p, k)] = auj(); else delete s[cleSuite(x.e, p, k)]; garder({ ...S, suites: s }); dessiner(); })); });
    const csv = () => { const q = v => { const t = String(v); return '"' + (/^[=+\-@\t\r]/.test(t) ? "'" : '') + t.replaceAll('"', '""') + '"'; }, u = '\ufeff' + [['Élève', 'Classe', 'Période', 'Note de comportement sur 20', 'Points perdus', 'Faits', 'Réprimandes', 'Exclusions'], ...R.map(({ e, t }) => [e.display_name, selectedClass().label, nomPeriode(p), n1(t.note), n1(t.points), t.faits, t.reprimandes, t.exclusions])].map(l => l.map(q).join(';')).join('\r\n'); fichier(`suivi-comportement-${selectedClass().label}-${p.length === 1 ? 'T' + (+p + 1) : p}.csv`, u, 'text/csv;charset=utf-8'); };
    return [carte('Bilan de la classe', el('p', reste ? `${pl(reste, 'suite')} à donner.` : 'Aucune suite en attente.', reste ? 'se-alerte' : 'subtle'), ligne(...sorties(() => classeDoc(p)), btn('Toutes les fiches en PDF', () => I().sortir(async () => ficheDoc(eleves(), p), 'pdf', dire)), btn('Exporter (CSV)', csv)),
      tab(['Élève', 'Note /20', 'Points perdus', 'Faits', 'Réprimandes', 'Exclusions', 'Suites à donner'], R.map(x => [btn(x.e.display_name, () => { qui = x.e.id; vue = 'eleve'; dessiner(); }), n1(x.t.note), n1(x.t.points), String(x.t.faits), String(x.t.reprimandes), String(x.t.exclusions), suites(x)])), p.length > 1 ? el('p', 'L’alerte parents se calcule sur le trimestre : choisis un trimestre pour la voir.', 'subtle') : '')];
  }
  function eleve() {
    const E = eleves(), e = E.find(x => x.id === qui) || E[0]; qui = e.id; const L = dansPeriode(historique(e.id), per), t = total(L), z = el('div', null, 'se-papier'); if (L.length) z.innerHTML = courbe(L, per);
    const P = anciens(e.id).filter(x => per.length === 1 ? trimestre(x.date) === Number(per) : x.date.startsWith(per));
    return [carte(null, ligne(champ('Élève', liste(E.map(x => [x.id, x.display_name]), e.id, v => { qui = v; dessiner(); })), ...sorties(() => ficheDoc([e], per)), btn('Copier la note', () => navigator.clipboard.writeText(n1(t.note)).then(() => dire('Note copiée : ' + n1(t.note) + ' / 20.'), () => dire('Note à recopier : ' + n1(t.note) + ' / 20.')))),
      el('p', `Note de comportement : ${n1(t.note)} / 20 · ${pl(t.points, 'point perdu', 'points perdus')} · ${pl(t.reprimandes, 'réprimande')} · ${pl(t.exclusions, 'exclusion')}`), per.length === 1 && t.alerte ? el('p', 'Alerte parents : seuil du trimestre atteint.', 'se-alerte') : '', z,
      L.length ? tab(['Date', 'Fait observé', 'Contexte', 'Points', 'Suites et actions', ''], L.slice().reverse().map(f => [fr(f.date), [intitule(f), ...(f.detail ? [el('br'), el('small', f.detail)] : [])], f.contexte, f.points ? '−' + n1(f.points) : '0', [suitesDe(f), ...(f.actions ? [suitesDe(f) ? el('br') : '', f.actions] : [])], [btn('Modifier', () => { libre(); modif = f.id; sel.add(f.eleve); f.motifs.forEach(m => mot.add(m)); brouillon = { date: f.date, detail: f.detail, reprimande: f.reprimande, exclusion: f.exclusion, obs: [...f.obs], contexte: f.contexte, actions: f.actions }; vue = 'saisir'; dessiner(); }), btn('Retirer', () => demander('Retirer ce fait ?', `${fr(f.date)} · ${intitule(f)}. Les totaux seront recalculés.`, ['Oui, retirer', () => { garder({ ...S, faits: S.faits.filter(y => y.id !== f.id) }); dire('Fait retiré.'); dessiner(); }]))]])) : el('p', 'Aucun fait enregistré sur cette période.')),
      ...(P.length ? [carte('Relevés plus anciens', tab(['Date', 'Fait'], P.map(x => [fr(x.date), x.texte])), el('p', 'Notés auparavant dans « Suivi de classe ». Ils ne retirent aucun point.', 'subtle'))] : [])];
  }
  function regles() { const z = el('div', null, 'se-papier'); z.innerHTML = reglesPages(null).map(p => p.replaceAll('<h1>', '<h3>').replaceAll('</h1>', '</h3>')).join('<hr>'); return [carte('Fiche élève · Règles de conduite 2027', el('p', 'Recto : les règles. Verso : l’historique à remplir. Pour distribuer la fiche, imprime en recto verso.', 'subtle'), ligne(...sorties(() => reglesDoc([null])), btn('Une fiche au nom de chaque élève (PDF)', () => I().sortir(async () => reglesDoc(eleves()), 'pdf', dire))), z)]; }
  function fichier(nom, t, type) { const u = URL.createObjectURL(new Blob([t], { type })), a = el('a'); a.href = u; a.download = nom; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); }
  /* Sauvegarde de cet onglet, ou sauvegarde du fichier « suivi-comportement-classe.html ». */
  function lire(x) {
    if (x?.format === 'gatl-savoir-etre') { const y = sain(x.donnees); return { faits: y.faits, suites: y.suites, sans: [] }; }
    if (x?.version !== 1 || !Array.isArray(x.facts) || !x.classes) throw Error('Fichier non reconnu : choisis une sauvegarde de cet onglet ou de ton suivi du comportement.');
    const sans = new Set(), faits = []; for (const f of x.facts) { const c = roster.find(y => plat(y.code) === plat(f.className) || plat(y.label) === plat(f.className)), C = c ? c.students.filter(s => plat(s.display_name) === plat(f.student)) : []; if (C.length !== 1) { sans.add(`${f.student} (${f.className})`); continue; } faits.push({ id: 'import-' + f.id, eleve: C[0].id, date: f.date, motifs: f.reasons, reprimande: f.warning, exclusion: f.exclusion, detail: f.detail || '', cree: f.created }); }
    return { faits: sain({ version: 1, faits }).faits, suites: {}, sans: [...sans] };
  }
  function importer(x) { const y = lire(x), ici = new Set(S.faits.map(f => f.id)), N = y.faits.filter(f => !ici.has(f.id)), fin = () => { illisible = false; garder({ version: 1, faits: [...S.faits, ...N], suites: { ...y.suites, ...S.suites } }); dire(`${pl(N.length, 'fait importé', 'faits importés')}.`); dessiner(); };
    demander('Importer cette sauvegarde ?', `${pl(N.length, 'fait à ajouter', 'faits à ajouter')}, ${pl(y.faits.length - N.length, 'déjà présent', 'déjà présents')}. Rien n’est effacé.` + (y.sans.length ? ` Élèves non retrouvés dans tes classes, leurs faits ne seront pas importés : ${y.sans.join(', ')}.` : ''), ['Oui, importer', fin]); }
  function sauvegarde() { const i = el('input'); i.type = 'file'; i.accept = '.json,application/json'; i.setAttribute('aria-label', 'Fichier de sauvegarde à importer'); i.onchange = async () => { try { importer(JSON.parse(await i.files[0].text())); } catch (e) { dire(e instanceof SyntaxError ? 'Ce fichier n’est pas une sauvegarde lisible.' : e.message, true); } i.value = ''; };
    return [carte('Sauvegarde', el('p', 'Les faits sont enregistrés dans la plateforme, sur ton compte : tu les retrouves sur un autre ordinateur en te connectant. Tu peux aussi garder une sauvegarde dans un fichier. La durée de conservation est à confirmer avec ta direction.'), ligne(btn('Télécharger la sauvegarde', () => { fichier(`suivi-comportement-sauvegarde-${auj()}.json`, JSON.stringify({ format: 'gatl-savoir-etre', donnees: S }), 'application/json'); dire('Sauvegarde téléchargée. Elle contient des données d’élèves : garde-la sur un espace autorisé.'); }, '')), el('h4', 'Importer'), el('p', 'Tu peux aussi importer la sauvegarde de ton fichier « suivi-comportement-classe.html » (bouton « Télécharger la sauvegarde » de ce fichier).', 'subtle'), i)]; }

  function redessiner(focus) { const y = scrollY; dessiner(); scrollTo(0, y); hote.querySelector(focus.replace(/^#(.*)$/, (_, i) => '#' + CSS_(i)))?.focus({ preventScroll: true }); }
  const CSS_ = i => window.CSS.escape(i);
  function dessiner() {
    if (!hote) return; const c = selectedClass(), v = el('div', null, 'se-vues'), etat = el('p', msg[0], 'se-etat' + (msg[1] ? ' ko' : '')); etat.setAttribute('role', 'status'); per ??= String(trimestre(auj()));
    for (const [k, t] of [['saisir', 'Saisir un fait'], ['classe', 'Bilan de la classe'], ['eleve', 'Fiche d’un élève'], ['regles', 'Règles à distribuer'], ['sauvegarde', 'Sauvegarde']]) { const b = btn(t, () => { if (modif) libre(); vue = k; dire(''); dessiner(); }); b.setAttribute('aria-pressed', vue === k); v.append(b); }
    hote.replaceChildren(el('h2', NOM), el('p', MENTION, 'se-mention'), el('p', (c ? c.label + ' · ' : '') + 'Réservé au professeur, évite de projeter cet onglet. Rien n’est transmis aux élèves, à leur famille ni à Pronote.', 'subtle'), v);
    if (vue === 'classe' || vue === 'eleve') hote.append(ligne(champ('Période', liste(periodes(), per, x => { per = x; dessiner(); }))));
    const eb = el('p', info[0], 'se-base subtle' + (info[1] ? ' ko' : '')); eb.setAttribute('role', 'status'); hote.append(eb, etat); if (illisible) dire('Les données de cet onglet sont illisibles sur cet ordinateur. Elles n’ont pas été effacées : importe une sauvegarde.', true);
    if (!eleves().length && !['regles', 'sauvegarde'].includes(vue)) return hote.append(el('p', 'Choisis une classe qui contient des élèves.')); hote.append(...({ saisir, classe, eleve, regles, sauvegarde })[vue]());
  }
  let branche = false;
  async function ouvrir() {
    hote = document.getElementById('gatlSavoirEtre'); if (!hote) return; if (!document.getElementById('se-style')) { const s = el('style', CSS); s.id = 'se-style'; document.head.append(s); }
    if (compte !== moi()) { libre(); dernier = null; qui = ''; msg = ['', false]; charger(); }
    if (!branche) { branche = true; charger(); document.getElementById('classes')?.addEventListener('change', () => { libre(); dernier = null; qui = ''; msg = ['', false]; if (!hote.hidden) dessiner(); }); try { const x = await rpc('gatl_t_trimestres'); if (Array.isArray(x) && x.length === 3 && x.every(t => estDate(t[1]) && estDate(t[2]))) T = x; } catch { /* dates de l'année par défaut */ } }
    const c = compte; hote.replaceChildren(el('h2', NOM), el('p', 'Chargement de tes observations…')); await synchroniser(); if (c === compte) dessiner();
  }
  return { ouvrir, MOTIFS, _calcul: { historique, total, trimestre }, _lire: lire, _base: () => ({ ...base }) };
})();
