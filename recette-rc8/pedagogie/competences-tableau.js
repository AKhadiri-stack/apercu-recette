/* Tableau de bord professeur : l'évaluation des compétences passe en premier, les notes viennent ensuite.
   Appelé à chaque affichage de la synthèse avec les lignes déjà chargées (aucun appel serveur, aucune écriture).
   Un niveau validé vient du professeur (position) ; un niveau proposé vient du logiciel (suggestion) et reste à valider. */
(() => {
  'use strict';
  const NOMS = ['Non évalué', 'Maîtrise insuffisante', 'Maîtrise fragile', 'Maîtrise satisfaisante', 'Très bonne maîtrise'], TEINTES = ['#cfd3dc', '#f38c62', '#eebb48', '#39ab7c', '#4060d9'];
  const el = (t, texte, classe) => { const n = document.createElement(t); if (texte != null) n.textContent = texte; if (classe) n.className = classe; return n; };
  const bouton = (texte, f, classe) => { const b = el('button', texte, classe); b.type = 'button'; b.onclick = f; return b; };
  const pl = (n, mot) => n + ' ' + mot + (n > 1 ? 's' : '');
  const ouvrir = (id, eleve) => window.showTab?.(id, eleve);

  /* Bilan d'un élève sur les compétences retenues : validées par le professeur, proposées, et par niveau. */
  function bilan(skills, scope) {
    const b = { n: [0, 0, 0, 0, 0], valides: 0, proposes: 0 };
    for (const s of skills || []) {
      if (scope && !scope.has(s.code)) continue;
      const lv = Number(s.position ?? s.suggestion?.lv); if (!(lv >= 1 && lv <= 4)) continue;
      b.n[lv]++; s.position == null ? b.proposes++ : b.valides++;
    }
    b.total = b.valides + b.proposes; b.acquis = b.n[3] + b.n[4]; b.renforcer = b.n[1] + b.n[2]; return b;
  }

  /* Compétences officielles d'une copie absente du catalogue : même activité sans le préfixe du portail. Jamais de code inventé. */
  function codes(id) {
    const I = window.CPRO?.IDS || {}, x = I[id] || I[String(id).replace(/^PORT-/, '')];
    return (x?.c || []).filter(c => window.CPRO.estCode(c));
  }
  /* Les mêmes copies pour la grille « Notes et compétences », afin que les deux écrans proposent les mêmes niveaux. */
  function orphelines(ids, connus) {
    const vus = new Set(connus.flatMap(i => [i.id, i.bibliotheque])), L = [];
    for (const id of new Set(ids)) if (id && !vus.has(id) && codes(id).length) L.push({ id, titre: window.CPRO.IDS[id]?.t || window.CPRO.IDS[id.replace(/^PORT-/, '')]?.t || id, cpro: codes(id), bibliotheque: id });
    return L;
  }
  /* Une note devient un niveau pour chaque compétence de l'activité. Un niveau déjà saisi par le professeur reste prioritaire. */
  function convertir(result, note) {
    const saisis = result?.grade?.competences || {}, C = window.CPRO, liste = new Set([...(result?.item?.cpro || []), ...Object.keys(saisis)].filter(c => C.estCode(c)));
    return [...liste].sort(C.ordre).map(code => saisis[code] ? { code, lv: Number(saisis[code]), saisi: true } : note == null ? null : { code, lv: C.niveauDepuisPct(note * 5), saisi: false }).filter(Boolean);
  }

  const style = document.createElement('style');
  style.textContent = `
#gcZone{margin:0 0 18px}#gcZone>h3{margin:0 0 10px;font-size:1.12rem}
#gcZone .gc-grille{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:16px;align-items:start}
#gcZone .sp-box{border-top:5px solid var(--g-orange,#ff8a2b)}
#gcZone #spSkills{max-height:460px;overflow-y:auto}
#gcZone table{width:100%;border-collapse:collapse}#gcZone th,#gcZone td{text-align:left;padding:8px 6px;vertical-align:middle}
#gcZone .gc-barre{display:flex;height:11px;min-width:90px;border-radius:999px;overflow:hidden;background:#cfd3dc}
#gcZone .gc-vide{color:var(--g-gris,#51677d)}
#spKpis>.gc-kpi{border-left:5px solid var(--g-bleu,#1a73c4)!important}
#spKpis>.gc-second strong{font-size:1.15rem;font-weight:700}
#gcAnnuel{margin-top:16px}#gcAnnuel .gc-jauge{display:grid;grid-template-columns:190px minmax(0,1fr) 110px;gap:12px;align-items:center;margin:8px 0}#gcAnnuel .gc-retard{margin:12px 0;font-weight:700}#gcAnnuel .gc-defile{overflow-x:auto}#gcAnnuel summary{cursor:pointer;font-weight:700;padding:6px 0}#gcAnnuel .gc-encours td{background:#fff6ec}#gcAnnuel small{display:block;margin-top:8px}
@media(max-width:620px){#gcAnnuel .gc-jauge{grid-template-columns:minmax(0,1fr)}}
.gc-niv{display:inline-flex;align-items:center;gap:5px;margin:0 6px 4px 0;font-size:.86rem;font-weight:700;white-space:nowrap}.gc-niv::before{content:"";width:11px;height:11px;border-radius:50%;background:var(--t)}
#spTable .gc-note,#spTable .gc-note *{font-weight:500;font-size:.84rem}
@media(max-width:1100px){#gcZone .gc-grille{grid-template-columns:minmax(0,1fr)}}`;

  function indicateurs(L) {
    const k = document.getElementById('spKpis'); if (!k) return;
    k.querySelectorAll('.gc-kpi').forEach(x => x.remove());
    const carte = (titre, valeur, detail) => { const b = bouton(null, () => ouvrir('cpro'), 'gc-kpi'); b.append(el('span', titre), el('strong', String(valeur)), el('small', detail)); return b; };
    const s = c => L.reduce((t, x) => t + x.b[c], 0);
    k.prepend(carte('Élèves évalués', L.filter(x => x.b.valides).length + ' / ' + L.length, 'Au moins une compétence validée'), carte('Niveaux à valider', s('proposes'), 'Proposés par le logiciel'), carte('À renforcer', s('renforcer'), 'Compétences insuffisantes ou fragiles'));
    const notes = [...k.children].find(x => /^Notes finales/.test(x.textContent)); if (notes) { notes.classList.add('gc-second'); k.append(notes); }
  }
  function parEleve(L) {
    const boite = el('article', null, 'sp-box'), tete = el('div', null, 'sp-card-head'), t = el('table'), h = el('tr'), corps = el('tbody'), thead = el('thead');
    tete.append(el('h3', 'Compétences par élève'), bouton('Évaluer', () => ouvrir('cpro'), 'secondary'));
    for (const c of ['Élève', 'Niveaux', 'Acquises', 'À renforcer', 'À valider']) { const th = el('th', c); th.scope = 'col'; h.append(th); } thead.append(h);
    for (const { st, b } of L) {
      const r = el('tr'), nom = el('td'), niv = el('td'); nom.append(bouton(st.display_name, () => ouvrir('bilanEleve', st.id), 'sp-student'));
      if (b.total) { const barre = el('div', null, 'gc-barre'), lu = [4, 3, 2, 1].filter(i => b.n[i]).map(i => NOMS[i] + ' ' + b.n[i]).join(' · ');
        barre.setAttribute('role', 'img'); barre.setAttribute('aria-label', lu); barre.title = lu;
        for (const i of [4, 3, 2, 1]) if (b.n[i]) { const p = el('span'); p.style.flexGrow = String(b.n[i]); p.style.backgroundColor = TEINTES[i]; barre.append(p); } niv.append(barre);
      } else niv.append(el('span', 'Pas encore évalué', 'gc-vide'));
      r.append(nom, niv, ...[b.acquis, b.renforcer, b.proposes].map(n => el('td', b.total ? String(n) : '—'))); corps.append(r);
    }
    t.append(thead, corps); boite.append(tete, t, el('small', 'Acquises : satisfaisante ou très bonne. À valider : niveau proposé, déjà compté dans les autres colonnes, à confirmer par toi.')); return boite;
  }
  /* Progression par élève : la colonne « Compétences » passe avant les colonnes de notes, qui restent consultables. */
  function progression(rows) {
    const t = document.querySelector('#spTable table'), mission = document.getElementById('spMission')?.value || ''; if (!t || t.querySelector('.gc-col')) return;
    const tetes = [...t.querySelectorAll('thead th')], rang = tetes.findIndex(x => /^Note sur/.test(x.textContent)), lignes = [...t.querySelectorAll('tbody tr')]; if (rang < 0 || lignes.length !== rows.length) return;
    const th = el('th', 'Compétences', 'gc-col'); th.scope = 'col'; tetes[rang].before(th); tetes.slice(rang).forEach(x => x.classList.add('gc-note'));
    lignes.forEach((tr, i) => {
      const res = rows[i].results.find(x => !mission || x.item.id === mission), s = res && window.spScores ? window.spScores(res) : {}, note = s.final ?? s.global ?? null, td = el('td', null, 'gc-col'), L = convertir(res, note);
      for (const x of L) { const c = el('span', x.code + ' · ' + NOMS[x.lv].replace(/^Maîtrise /, '').replace('Très bonne maîtrise', 'très bonne'), 'gc-niv'); c.style.setProperty('--t', TEINTES[x.lv]);
        c.title = (window.CPRO.libelle(x.code) || x.code) + ' : ' + NOMS[x.lv] + (x.saisi ? ', saisi par le professeur' : ', proposé d’après la note de ' + String(note).replace('.', ',') + '/20'); td.append(c); }
      if (!L.length) td.append(el('span', note == null ? '—' : 'Aucune compétence reliée', 'gc-vide'));
      const cases = [...tr.children]; cases[rang].before(td); cases.slice(rang).forEach(x => x.classList.add('gc-note'));
    });
  }
  /* Notes qui ne peuvent pas devenir des compétences : activité sans code du référentiel. */
  function aRelier(rows) {
    const T = new Set(); for (const r of rows) for (const x of r.results) { const s = window.spScores ? window.spScores(x) : {}; if ((s.final ?? s.global) != null && !convertir(x, 1).length) T.add(x.item.titre || x.item.id); } return [...T];
  }
  /* ---- Progression atteinte / progression annuelle à atteindre ----
     Prévu : séquences datées du planning (GATL_MEMOS). Atteint : niveaux des élèves, jamais les séances ni les dates.
     Une compétence est atteinte quand au moins la moitié de la classe a un niveau satisfaisant ou très bon VALIDÉ par le professeur.
     Avec les niveaux encore proposés, elle est seulement « à confirmer ». */
  function annuelle(sequences, rows, jour) {
    const n = rows.length, seuil = Math.max(1, Math.ceil(n / 2)), etats = new Map();
    const lire = code => { if (etats.has(code)) return etats.get(code); let val = 0, tout = 0, evalues = 0;
      for (const r of rows) { const k = (r.skills || []).find(x => x.code === code), lv = k ? Number(k.position ?? k.suggestion?.lv) : 0; if (!(lv >= 1)) continue; evalues++; if (lv >= 3) { tout++; if (k.position != null) val++; } }
      const e = { code, val, tout, evalues, etat: n && val >= seuil ? 'atteinte' : n && tout >= seuil ? 'confirmer' : evalues ? 'cours' : 'non' }; etats.set(code, e); return e; };
    const L = sequences.map(q => ({ ...q, attendue: q.fin < jour, encours: q.debut <= jour && q.fin >= jour, comp: q.codes.map(lire) }));
    const an = new Set(L.flatMap(q => q.codes)), du = new Set(L.filter(q => q.attendue).flatMap(q => q.codes)), nb = (E, t) => [...E].filter(c => lire(c).etat === t).length;
    const hors = [...new Set(rows.flatMap(r => (r.skills || []).filter(k => Number(k.position ?? k.suggestion?.lv) >= 1).map(k => k.code)))].filter(c => !an.has(c));
    return { L, n, seuil, an: an.size, du: du.size, atteintes: nb(an, 'atteinte'), confirmer: nb(an, 'confirmer'), retard: [...du].filter(c => lire(c).etat !== 'atteinte'), hors };
  }
  const ETATS = { atteinte: ['atteinte', '#39ab7c'], confirmer: ['à confirmer', '#4060d9'], cours: ['en cours', '#eebb48'], non: ['pas évaluée', '#cfd3dc'] };
  const fr = d => d.split('-').reverse().slice(0, 2).join('/');
  let modele = '';
  function blocAnnuel(rows) {
    const boite = el('article', null, 'sp-box'), tete = el('div', null, 'sp-card-head'); boite.id = 'gcAnnuel';
    tete.append(el('h3', 'Progression atteinte / progression annuelle à atteindre'), bouton('Ma semaine', () => ouvrir('progression'), 'secondary')); boite.append(tete);
    const base = window.GATL_MEMOS, plans = Object.keys(base?.plan || {}), propre = String((typeof selectedClass === 'function' ? selectedClass() : null)?.code || '').replace(/\s/g, ''), aSon = plans.includes(propre), classe = aSon ? propre : modele;
    if (!window.GATLAnnual || !plans.length) { boite.append(el('p', 'Progression annuelle indisponible.')); return boite; }
    if (!aSon) {
      const l = el('label', 'Aucune progression annuelle n’est enregistrée pour cette classe. Comparer à celle de : '), c = el('select'); c.append(new Option('Choisir une classe', '')); for (const p of plans) c.append(new Option(p, p)); c.value = modele;
      c.onchange = () => { modele = c.value; boite.replaceWith(blocAnnuel(rows)); }; l.append(c); boite.append(l); if (!classe) return boite;
    }
    let saisies = {}; try { saisies = JSON.parse(localStorage.getItem('rc79-live-gatl-v43-progression-demo-v1') || '{}').seances || {}; } catch { /* aucune séance déclarée ici */ }
    const jour = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' }), S = window.GATLAnnual.build(base, saisies, [], jour).filter(x => x.classe === classe), A = annuelle(S, rows, jour);
    if (!A.an) { boite.append(el('p', 'La progression de cette classe ne précise aucune compétence : la comparaison n’est pas possible.')); return boite; }
    const jauge = (titre, v, coul) => { const d = el('div', null, 'gc-jauge'), b = el('div', null, 'gc-barre'), p = el('span'), pc = Math.round(v / A.an * 100); p.style.cssText = 'width:' + pc + '%;background:' + coul; b.append(p); b.setAttribute('role', 'img'); b.setAttribute('aria-label', titre + ' : ' + v + ' sur ' + A.an); d.append(el('span', titre), b, el('b', v + ' / ' + A.an + ' · ' + pc + ' %')); return d; };
    boite.append(jauge('À atteindre à ce jour', A.du, '#12304a'), jauge('Atteintes et validées', A.atteintes, ETATS.atteinte[1]), jauge('À confirmer par toi', A.confirmer, ETATS.confirmer[1]));
    boite.append(el('p', A.retard.length ? pl(A.retard.length, 'compétence') + ' à reprendre ou à valider : ' + A.retard.join(', ') + '.' : 'Tout ce qui était prévu à ce jour est atteint.', 'gc-retard'));
    const t = el('table'), h = el('tr'), th = el('thead'), corps = el('tbody'); for (const c of ['Séquence', 'Période', 'Séances déclarées', 'Compétences prévues']) { const x = el('th', c); x.scope = 'col'; h.append(x); } th.append(h);
    for (const q of A.L) {
      const tr = el('tr'), c = el('td'); if (q.encours) tr.className = 'gc-encours';
      for (const k of q.comp) { const x = el('span', k.code + ' · ' + ETATS[k.etat][0] + ' ' + k.tout + '/' + A.n, 'gc-niv'); x.style.setProperty('--t', ETATS[k.etat][1]); x.title = (window.CPRO?.libelle(k.code) || k.code) + ' : ' + k.tout + ' élève(s) au moins satisfaisant(s), dont ' + k.val + ' validé(s), sur ' + A.n; c.append(x); }
      if (!q.comp.length) c.append(el('span', 'Non précisées dans la progression', 'gc-vide'));
      const s = q.realisee + q.partielle; tr.append(el('td', q.id + ' · ' + q.titre), el('td', fr(q.debut) + ' au ' + fr(q.fin) + (q.attendue ? ' · passée' : q.encours ? ' · en cours' : ' · à venir')), el('td', s ? String(s) : 'Aucune'), c); corps.append(tr);
    }
    t.append(th, corps); const d = el('details'), z = el('div', null, 'gc-defile'); z.append(t); d.append(el('summary', 'Voir le détail par séquence'), z); boite.append(d);
    boite.append(el('small', 'Atteinte : au moins ' + pl(A.seuil, 'élève') + ' sur ' + A.n + ' avec un niveau satisfaisant ou très bon que tu as validé. Les séances déclarées viennent de cet ordinateur.' + (A.hors.length ? ' Évaluées hors progression : ' + A.hors.join(', ') + '.' : '')));
    return boite;
  }
  function afficher(rows, scope) {
    const kpis = document.getElementById('spKpis'), classe = document.getElementById('spSkills')?.closest('.sp-box'); if (!kpis || !classe) return;
    if (!style.isConnected) document.head.append(style);
    const L = rows.map(r => ({ st: r.st, b: bilan(r.skills, scope) }));
    indicateurs(L);
    let zone = document.getElementById('gcZone');
    if (!zone) { zone = el('section'); zone.id = 'gcZone'; zone.append(el('h3', 'Évaluation des compétences', 'gs-titre'), el('div', null, 'gc-grille')); }
    if (kpis.nextElementSibling !== zone) kpis.after(zone);
    const grille = zone.querySelector('.gc-grille'); grille.replaceChildren(parEleve(L), classe); progression(rows);
    zone.querySelectorAll('.gc-regle').forEach(x => x.remove()); document.getElementById('gcAnnuel')?.remove(); zone.append(blocAnnuel(rows));
    zone.append(el('p', 'Conversion des notes : moins de 7/20, insuffisante ; de 7 à moins de 12, fragile ; de 12 à moins de 17, satisfaisante ; 17 et plus, très bonne. C’est une proposition : ta validation décide.', 'gc-regle note'));
    const manque = aRelier(rows); if (manque.length) zone.append(el('p', 'Notes sans compétence reliée : ' + manque.join(', ') + '.', 'gc-regle note'));
    // graphiques de notes : conservés, sous la progression
    const notes = document.getElementById('gsClasse'), colonnes = document.querySelector('#synthesePilotage .sp-columns');
    if (notes && colonnes && colonnes.nextElementSibling !== notes) colonnes.after(notes);
    const titre = notes?.querySelector('.gs-titre'); if (titre && titre.textContent !== 'Notes et avancement') titre.textContent = 'Notes et avancement';
  }
  window.GATLTableauCompetences = { bilan, codes, orphelines, convertir, annuelle, afficher(rows, scope) { const f = () => { try { afficher(rows, scope); } catch (e) { console.warn('Bloc compétences indisponible', e); } }; setTimeout(f, 0); } };
})();
