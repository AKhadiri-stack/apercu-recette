'use strict';
/* Onglet « Ma progression » du portail élèves. Lit les données déjà chargées par le portail : aucune requête ajoutée.
   Les objectifs choisis par l'élève restent dans son navigateur. */
window.GATLProgression = (() => {
  const el = (t, x, c) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; };
  const css = el('style'); css.textContent = `#progressionEleve{display:none}.vue-progression>:not(#progressionEleve,#eleveOnglets){display:none!important}.vue-progression>#progressionEleve{display:block}
  #progressionEleve .gpr-carte{background:#fff;border:1px solid #d3e4f3;border-radius:14px;padding:14px 16px;margin:0 0 14px}#progressionEleve h2{margin:0 0 6px}#progressionEleve h3{margin:0 0 6px;font-size:1.05rem}
  #progressionEleve .gpr-trois{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));gap:12px}#progressionEleve .gpr-trois>div{border-top:6px solid var(--t);background:#f3f9ff;border-radius:12px;padding:12px}
  #progressionEleve ul{padding-left:1.1rem;margin:6px 0}#progressionEleve li{margin:6px 0}#progressionEleve .gpr-l{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;border-top:1px solid #d3e4f3;padding:8px 0}
  #progressionEleve label{display:block;font-weight:650;margin:8px 0}#progressionEleve input{width:100%;min-height:44px;font:inherit;padding:8px}#progressionEleve .gpr-jauge{height:12px;border-radius:9px;background:#d3e4f3;overflow:hidden}#progressionEleve .gpr-jauge i{display:block;height:100%;background:#1f8a5b}`;
  document.head.append(css);
  let X = null, positions = new Map();
  const cle = () => 'gatl-objectifs-' + (X?.user?.student?.identifier || 'eleve');
  const lib = c => c + ' · ' + (window.CPRO?.libelle(c) || '');
  function dessiner() {
    const z = document.getElementById('progressionEleve'); if (!z || !X || !window.GATLSuiviCommun) return;
    if (z.contains(document.activeElement) && document.activeElement.matches('input')) return;   // ne pas couper une saisie
    const S = window.GATLSuiviCommun, wms = X.isWms, rendu = m => wms(m.id) ? !!X.jeux.get(m.id)?.best : X.attempts.some(a => a.mission_id === m.id && a.status === 'submitted'), commence = m => rendu(m) || X.attempts.some(a => a.mission_id === m.id);
    const faites = X.missions.filter(rendu), restantes = X.missions.filter(m => !rendu(m)), vues = {};
    for (const m of X.missions.filter(commence)) for (const c of S.codesDe(m)) (vues[c] ??= []).push(m.title);
    const codes = [...new Set([...Object.keys(vues), ...positions.keys()])].sort(window.CPRO?.ordre), niv = c => Number(positions.get(c)?.niveau) || 0;
    const acquis = codes.filter(c => niv(c) >= 3), renforcer = codes.filter(c => niv(c) && niv(c) <= 2).sort((a, b) => niv(a) - niv(b)), cours = codes.filter(c => !niv(c));
    const carte = (...x) => { const s = el('section', null, 'gpr-carte'); s.append(...x); return s; };
    const jauge = el('div', null, 'gpr-jauge'), i = el('i'); i.style.width = (X.missions.length ? faites.length / X.missions.length * 100 : 0) + '%'; jauge.append(i); jauge.setAttribute('role', 'img'); jauge.setAttribute('aria-label', `${faites.length} activités terminées sur ${X.missions.length}`);
    const trois = el('div', null, 'gpr-trois');
    for (const [t, L, coul, rien] of [['Acquises', acquis, '#1f8a5b', 'Pas encore. Chaque activité rendue t’en rapproche.'], ['En cours', cours, '#1a73c4', 'Commence une activité pour en travailler une.'], ['À renforcer', renforcer, '#b65200', 'Rien à signaler pour le moment.']]) {
      const d = el('div'); d.style.setProperty('--t', coul); d.append(el('h3', `${t} (${L.length})`)); if (!L.length) d.append(el('p', rien));
      const u = el('ul'); for (const c of L) { const li = el('li', lib(c)), n = window.CPRO?.niv?.(niv(c)); if (niv(c)) li.append(el('br'), el('small', n.label)); if (positions.get(c)?.commentaire) li.append(el('br'), el('small', 'Ton professeur : ' + positions.get(c).commentaire)); u.append(li); } if (L.length) d.append(u); trois.append(d);
    }
    const ouvrables = [...restantes.filter(m => !X.verrou(m)), ...X.extra.map(a => ({ ...a, title: a.titre }))], conseils = S.conseils([...renforcer, ...cours], ouvrables), rec = el('div');
    for (const { a, codes: cs } of conseils) { const l = el('div', null, 'gpr-l'), t = el('div'); t.append(el('b', a.title), el('br'), el('small', (renforcer.includes(cs[0]) ? 'Pour renforcer ' : 'Pour continuer ') + lib(cs[0]))); const b = el('button', 'Ouvrir'); b.type = 'button'; b.setAttribute('aria-label', 'Ouvrir ' + a.title); b.onclick = () => a.ouvrir ? location.assign(a.ouvrir) : X.ouvrir(a, b); l.append(t, b); rec.append(l); }
    if (!conseils.length) rec.append(el('p', renforcer.length ? 'Aucun exercice ouvert ne travaille ces compétences. Relis tes mémos et demande à ton professeur.' : 'Continue les activités ouvertes par ton professeur.'));
    const notes = el('div'), notees = X.attempts.filter(a => a.grade).sort((a, b) => String(a.updated_at) < String(b.updated_at) ? 1 : -1).slice(0, 5);
    for (const a of notees) { const l = el('div', null, 'gpr-l'); l.append(el('span', X.missions.find(m => m.id === a.mission_id)?.title || a.mission_id), el('b', String(a.grade.score).replace('.', ',') + ' / ' + String(a.grade.max).replace('.', ','))); notes.append(l); if (a.grade.comment) notes.append(el('p', a.grade.comment)); }
    if (!notees.length) notes.append(el('p', 'Aucune note publiée pour le moment.'));
    let obj = {}; try { obj = JSON.parse(localStorage.getItem(cle()) || '{}') || {}; } catch {}
    const champ = (k, t) => { const l = el('label', t), n = el('input'); n.maxLength = 160; n.value = obj[k] || ''; n.oninput = () => { obj[k] = n.value; try { localStorage.setItem(cle(), JSON.stringify(obj)); } catch {} }; l.append(n); return l; };
    const reste = el('details'); reste.append(el('summary', `Voir les ${restantes.length} activité(s) restante(s)`)); const u = el('ul'); for (const m of restantes) u.append(el('li', m.title + (commence(m) ? ' (commencée)' : ''))); reste.append(u);
    z.replaceChildren(carte(el('h2', 'Ma progression'), el('p', `${faites.length} activité(s) terminée(s) sur ${X.missions.length}.`), jauge, ...(restantes.length ? [reste] : [])),
      carte(el('h2', 'Mes compétences'), el('p', 'Le niveau est donné par ton professeur. Il peut toujours évoluer.'), trois), carte(el('h2', 'Conseillé pour toi'), rec),
      carte(el('h2', 'Mes derniers résultats'), el('p', 'Une note mesure un exercice. Une compétence se construit sur plusieurs.'), notes),
      carte(el('h2', 'Mes objectifs'), el('p', 'Ils restent sur cet appareil.'), champ('semaine', 'Cette semaine, je veux réussir à…'), champ('aide', 'Pour y arriver, j’ai besoin de…'), champ('fier', 'Ce que je réussis mieux qu’avant…')));
  }
  function ouvrir() {
    const c = document.getElementById('catalog'); for (const x of ['portfolio', 'memos', 'documents', 'classement']) c.classList.remove('vue-' + x); c.classList.add('vue-progression');
    document.querySelectorAll('#eleveOnglets button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.vue === 'progression'))); dessiner();
  }
  function installer() {
    const n = document.getElementById('eleveOnglets'); if (!n || !n.childElementCount || n.querySelector('[data-vue=progression]')) return;
    if (!document.getElementById('progressionEleve')) { const s = el('section', null, 'pf'); s.id = 'progressionEleve'; n.after(s); }
    const b = el('button', 'Ma progression'); b.type = 'button'; b.dataset.vue = 'progression'; b.setAttribute('aria-pressed', 'false'); b.onclick = ouvrir; n.children[0].after(b);
    const a = el('a', 'Mon dossier PFMP'); a.href = 'pedagogie/PFMP-Carnet.html'; a.target = '_blank'; a.rel = 'noopener'; a.style.cssText = 'align-self:center;padding:10px 14px;font-weight:700'; n.append(a);
    n.addEventListener('click', e => { const x = e.target.closest('button'); if (x && x.dataset.vue !== 'progression') document.getElementById('catalog').classList.remove('vue-progression'); }, true);
  }
  return {
    donnees(x) { if (X && X.token !== x.token) positions = new Map(); X = x; installer(); dessiner(); },
    positions(m) { positions = m; dessiner(); },
    fermer() { X = null; positions = new Map(); document.getElementById('catalog')?.classList.remove('vue-progression'); document.getElementById('progressionEleve')?.replaceChildren(); }
  };
})();
