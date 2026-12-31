/* Carnet de stage, côté professeur : lecture seule (gatl_t_carnet_classe, gatl_t_carnet_eleve).
   Montre le vrai résultat des entraînements, même quand il est encore fermé pour les élèves. N'enregistre rien. */
(() => {
  'use strict';
  const el = (t, x, c) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; };
  const fr = n => String(Math.round(n * 10) / 10).replace('.', ','), liste = x => Array.isArray(x) ? x : [], num = x => typeof x === 'number' && Number.isFinite(x);
  const quand = t => { const d = t ? new Date(t) : null; return d && !isNaN(d) ? d.toLocaleString('fr-FR', { timeZone: 'Europe/Paris', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'; };
  const SITE = { CEL: 'Château d’Épluches', NOR: 'Noroît Distribution' };
  const COLONNES = [['Tri des déchets', /^Tri des déchets/], ['Calculs', /^Calculs d’exploitation/], ['Préparation RF', /^Préparation RF/], ['Prise de poste', /^Prise de poste/]];
  const COMP = { C1: 'Réceptionner et contrôler les marchandises', C2: 'Stocker et ranger', C3: 'Préparer et expédier des commandes', C4: 'Conduire un engin en sécurité', C5: 'Réaliser un inventaire', C6: 'Hygiène, sécurité, environnement', C7: 'Communiquer en situation professionnelle', C8: 'Calculer et utiliser les outils numériques', SE: 'Savoir-être professionnel' };
  const NIVEAUX = [[0.85, 'Maîtrisé'], [0.6, 'Acquis'], [0.35, 'En cours d’acquisition'], [0, 'Non acquis']];
  const BADGES = { ponctuel: 'Ponctuel·le', hygiene: 'Mains propres', cafe: 'Pilier de la machine à café', tri: 'Trieur·se pro', or: 'Chasseur·se de carton doré', zero: 'Zéro accident', bilan: 'Bilan au top', rebond: 'Rebond', vgp: 'Prise de poste au top', curieux: 'Curieux·se' };
  const HORS_INCIDENT = new Set(['result', 'check', 'star', 'badge', 'day', 'interview', 'bilan', 'help', 'wc', 'cafe']);
  // Un résultat du journal : la note est soit à part (note, score), soit écrite à la fin du titre (anciennes versions).
  function lire(e) {
    const brut = String(e.titre ?? e.label ?? ''), m = brut.match(/^(.*?) : (\d+(?:[.,]\d+)?\/\d+.*)$/);
    const note = e.note && e.note !== 'remis' ? String(e.note).replace('erreur(s)', 'erreurs').replace(/\((0|1) erreurs\)/, '($1 erreur)') : num(e.score) && num(e.max) ? fr(e.score) + '/' + e.max : m ? m[2] : 'Remis, sans détail';
    return { t: e.t, jour: e.jour ?? e.day, titre: m ? m[1] : brut, note: note.replace(/(\d)\.(\d)/, '$1,$2') };
  }
  const style = `.cs-wrap{overflow-x:auto}.cs-t{width:100%;border-collapse:collapse;margin-top:8px}.cs-t th,.cs-t td{padding:8px;border-bottom:1px solid #dfe8f1;text-align:left;vertical-align:top}.cs-t th{border-bottom:2px solid #c9dcee;font-size:.92rem}.cs-t small{display:block;color:#4a6075}.cs-barre{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:10px 0}.cs-etat{padding:4px 10px;border-radius:99px;font-weight:700;background:#e3e8ef;color:#334e68}.cs-etat.ouvert{background:#d9f2e3;color:#14532d}.cs-detail{margin-top:18px;padding-top:14px;border-top:3px solid #1f6fbf}.cs-detail h4{margin:18px 0 4px}.cs-detail ul{margin:6px 0;padding-left:20px}`;
  function tableau(titres, lignes, legende) {
    const w = el('div', null, 'cs-wrap'), t = el('table', null, 'cs-t'), h = el('tr'); w.tabIndex = 0; w.setAttribute('role', 'region'); w.setAttribute('aria-label', legende);
    for (const x of titres) { const c = el('th', x); c.scope = 'col'; h.append(c); } const th = el('thead'), tb = el('tbody'); th.append(h); t.append(th, tb);
    for (const l of lignes) { const r = el('tr'); for (const x of l) { const c = el('td'); c.append(x instanceof Node ? x : String(x ?? '—')); r.append(c); } tb.append(r); }
    w.append(t); return w;
  }
  function cellule(L) { if (!L.length) return '—'; const c = el('span', L[0].note); if (L.length > 1) c.append(el('small', L.length + ' essais, le dernier affiché')); return c; }
  function csv(nom, lignes) {
    const s = v => { v = String(v ?? ''); if (/^[=+\-@\t]/.test(v)) v = "'" + v; return /[";\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    const a = el('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + lignes.map(l => l.map(s).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' })); a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  function fiche(eleve, d) {
    const k = d?.carnet || {}, log = liste(k.log), ev = liste(k.evid), z = el('div');
    z.append(el('p', [SITE[d?.entreprise] || 'Entreprise non choisie', 'jour de stage ' + (k.dayN ?? '—'), 'dernière connexion ' + quand(d?.vu)].join(' · '), 'subtle'));
    // exercices : journal, plus ceux qui ne laissent qu'une preuve (quiz, lavage des mains)
    const L = log.filter(e => e && (e.kind === 'result' || e.kind === 'check')).map(lire);
    for (const e of ev) {
      if (!num(e?.v)) continue; const n = /^Quiz de la cafét/.test(e.src) ? 5 : /^Tri des déchets$/.test(e.src) ? 6 : /^Lavage des mains$/.test(e.src) ? 1 : 0; if (!n) continue;
      if (L.some(x => x.titre === e.src && Math.abs(x.t - e.t) < 2000)) continue;
      L.push({ t: e.t, jour: e.d, titre: e.src, note: n === 1 ? (e.v === 1 ? 'Sans erreur' : 'Avec erreur') : fr(e.v * n) + '/' + n });
    }
    L.sort((a, b) => b.t - a.t);
    z.append(el('h4', 'Exercices réalisés'), L.length ? tableau(['Exercice', 'Résultat', 'Date'], L.map(x => [x.titre, x.note, quand(x.t)]), 'Exercices réalisés') : el('p', 'Aucun exercice enregistré.'));
    const comp = Object.entries(COMP).map(([c, nom]) => { const t = ev.filter(e => e?.c === c && num(e.v)), six = t.slice(-6); if (!six.length) return null; const m = six.reduce((s, e) => s + e.v, 0) / six.length; return [nom, NIVEAUX.find(([s]) => m >= s)[1], Math.round(m * 100) + ' %', t.length]; }).filter(Boolean);
    z.append(el('h4', 'Compétences travaillées dans le jeu'), comp.length ? tableau(['Compétence', 'Niveau estimé', 'Moyenne des 6 dernières preuves', 'Preuves'], comp, 'Compétences') : el('p', 'Aucune preuve enregistrée.'), el('p', 'Repère calculé par le jeu : il n’entre ni dans les notes, ni dans le Bilan CPro.', 'subtle'));
    const inc = new Map(); for (const e of log) if (e && !HORS_INCIDENT.has(e.kind)) { const x = inc.get(e.label) || { n: 0, p: 0 }; x.n++; x.p += num(e.pts) ? e.pts : 0; inc.set(e.label, x); }
    z.append(el('h4', 'Incidents · ' + fr(num(k.errPts) ? k.errPts : 0) + ' point(s) d’erreur au compteur'), inc.size ? tableau(['Incident', 'Nombre', 'Points'], [...inc].sort((a, b) => b[1].n - a[1].n).map(([t, x]) => [t, x.n, fr(x.p)]), 'Incidents') : el('p', 'Aucun incident dans le journal.'));
    const suivi = [...liste(k.interviews).map(i => ['Entretien avec la direction', i.day, num(i.score) ? fr(i.score) + '/' + i.max : '—', [liste(i.faits).length && 'Faits : ' + liste(i.faits).join(' ; '), i.explain && 'Explication : ' + i.explain, i.plan && 'Engagement : ' + i.plan]]), ...liste(k.bilans).map(b => [(b.mode === 'visite' ? 'Visite' : 'Appel') + ' · ' + (b.who || ''), b.day, num(b.score) ? fr(b.score) + '/' + b.max : '—', [b.reussite && 'Réussite : ' + b.reussite, b.difficulte && 'Difficulté : ' + b.difficulte, b.objectif && 'Objectif : ' + b.objectif]])];
    if (suivi.length) z.append(el('h4', 'Entretiens et bilans'), tableau(['Type', 'Jour', 'Score', 'Contenu'], suivi.map(l => { const u = el('div'); l[3].filter(Boolean).forEach(t => u.append(el('div', t))); return [l[0], l[1], l[2], u]; }), 'Entretiens et bilans'));
    const badges = Object.keys(k.badges || {}).map(b => BADGES[b] || b), att = liste(k.attente);
    z.append(el('h4', 'Étoiles et badges'), el('p', fr(num(k.stars) ? k.stars : 0) + ' étoile(s) · ' + (badges.length ? 'badges : ' + badges.join(', ') : 'aucun badge')));
    if (att.length) { const u = el('ul'); for (const x of att) u.append(el('li', x.inc ? x.inc[1] + ' : +' + fr(x.inc[2] || 0) + ' point(s) d’erreur' : x.why + ' : +' + fr(x.n || 0) + ' étoile(s)' + (x.badge ? ' et badge « ' + (BADGES[x.badge] || x.badge) + ' »' : ''))); z.append(el('p', 'En attente, invisible pour l’élève tant que le résultat est fermé :'), u); }
    return z;
  }
  async function ouvrir(s, rpc) {
    if (!s) return; const titre = () => el('h2', 'Carnet de stage'); s.replaceChildren(titre(), el('p', 'Chargement des classes…'));
    if (!document.getElementById('cs-style')) { const y = el('style', style); y.id = 'cs-style'; document.head.append(y); }
    let classes; try { classes = (await rpc('cel_t_classes') || []).filter(c => !c.archived); } catch (e) { s.lastChild.textContent = 'Classes indisponibles : ' + (e?.message || 'réessaie.'); return; }
    if (!classes.length) { s.lastChild.textContent = 'Aucune classe active.'; return; }
    const sel = el('select'), lab = el('label', 'Classe '), maj = el('button', 'Actualiser'), exp = el('button', 'Exporter en CSV'), etat = el('span', '', 'cs-etat'), cor = el('button', 'Régler l’ouverture'), info = el('p', '', 'subtle'), zone = el('div'), det = el('div'), barre = el('div', null, 'cs-barre'); info.setAttribute('role', 'status');
    for (const c of classes) sel.append(new Option(c.code + ' · ' + c.label, c.id)); const deja = document.getElementById('classes')?.value; if (classes.some(c => c.id === deja)) sel.value = deja; lab.append(sel); for (const b of [maj, exp, cor]) b.type = 'button'; exp.disabled = true; cor.title = 'Ouvre l’onglet « Ouvrir les corrections aux élèves », ligne « Carnet de stage »'; cor.onclick = () => document.querySelector('[data-pane=rc9Corrections]')?.click();
    barre.append(lab, maj, exp, etat, cor);
    s.replaceChildren(titre(), el('p', 'Vrais résultats des entraînements de l’entrepôt 3D : tri, calculs, préparation RF, prise de poste, défis et aléas. Lecture seule : rien n’est noté ni modifié.', 'subtle'), barre, info, zone, det);
    let tour = 0, vue = null, tourDet = 0;
    const charger = async () => {
      const n = ++tour; tourDet++; vue = null; exp.disabled = true; det.replaceChildren(); zone.replaceChildren(); etat.textContent = ''; etat.className = 'cs-etat'; info.textContent = 'Chargement des carnets…';
      let d; try { d = await rpc('gatl_t_carnet_classe', { p_class: sel.value }); if (!d) throw Error('réponse vide'); } catch (e) { if (n === tour) info.textContent = 'Carnets indisponibles : ' + (e?.message || 'réessaie.'); return; }
      if (n !== tour) return;
      vue = liste(d.eleves).map(e => { const R = liste(e.resultats).map(lire).sort((a, b) => b.t - a.t); return { e, par: COLONNES.map(([, re]) => R.filter(x => re.test(x.titre))), autres: R.filter(x => !COLONNES.some(([, re]) => re.test(x.titre))) }; });
      etat.textContent = d.ouvert ? 'Résultats ouverts aux élèves' : 'Résultats fermés pour les élèves'; etat.classList.toggle('ouvert', !!d.ouvert);
      const avec = vue.filter(v => v.e.carnet).length; info.textContent = avec + ' carnet(s) sur ' + vue.length + ' élève(s) · mis à jour à ' + new Date().toLocaleTimeString('fr-FR', { timeZone: 'Europe/Paris' });
      if (!vue.length) { zone.append(el('p', 'Aucun élève actif dans cette classe.')); return; }
      exp.disabled = false;
      zone.append(tableau(['Élève', ...COLONNES.map(c => c[0]), 'Autres activités', 'Dernière connexion', 'Carnet'], vue.map(v => {
        const nom = el('span', v.e.nom); if (v.e.entreprise) nom.append(el('small', SITE[v.e.entreprise] || v.e.entreprise));
        let b = 'Pas encore de carnet'; if (v.e.carnet) { b = el('button', 'Voir le carnet'); b.type = 'button'; b.setAttribute('aria-label', 'Voir le carnet de ' + v.e.nom); b.onclick = () => detail(v.e); }
        return [nom, ...v.par.map(cellule), v.autres.length ? v.autres.length + ' résultat(s)' : '—', quand(v.e.vu), b]; }), 'Carnets de la classe'));
    };
    async function detail(e) {
      const n = ++tourDet, h = el('h3', 'Carnet de ' + e.nom); h.tabIndex = -1; const cadre = el('section', null, 'cs-detail'), fermer = el('button', 'Fermer le carnet'); fermer.type = 'button'; fermer.onclick = () => { tourDet++; det.replaceChildren(); };
      cadre.append(h, el('p', 'Chargement…')); det.replaceChildren(cadre); h.focus({ preventScroll: true }); cadre.scrollIntoView({ block: 'start' });
      try { const d = await rpc('gatl_t_carnet_eleve', { p_student: e.id }); if (n === tourDet) cadre.replaceChildren(h, fiche(e, d), fermer); }
      catch (x) { if (n === tourDet) cadre.replaceChildren(h, el('p', 'Carnet indisponible : ' + (x?.message || 'réessaie.')), fermer); }
    }
    exp.onclick = () => { if (vue) csv('carnets-stage-' + (sel.selectedOptions[0]?.text || 'classe').replace(/[^\w-]+/g, '-') + '.csv', [['Élève', 'Entreprise', 'Exercice', 'Résultat', 'Date'], ...vue.flatMap(v => [...v.par.flat(), ...v.autres].sort((a, b) => b.t - a.t).map(x => [v.e.nom, SITE[v.e.entreprise] || '', x.titre, x.note, quand(x.t)]))]); };
    sel.onchange = maj.onclick = charger; await charger();
  }
  window.GATLCarnetStage = { ouvrir };
})();
