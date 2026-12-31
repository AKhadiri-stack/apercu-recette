'use strict';
/* Onglet « Imprimer mes documents » et barre « Imprimer / PDF » présente sur les autres onglets du portail professeur.
   - Documents construits à partir des données : planning de la semaine, progression, séances du jour, état des évaluations, portfolios.
   - Barre : reprend ce qui est affiché dans l'onglet (texte, tableaux, graphiques), sans les boutons.
   Lecture seule : aucun appel n'écrit en base. Les fichiers sont fabriqués sur l'ordinateur, rien n'est envoyé. */
window.GATLImpressions = (() => {
  const el = (t, x, c) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; };
  const btn = (t, f, c = 'secondary') => { const b = el('button', t, c); b.type = 'button'; b.onclick = f; return b; };
  const h = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'], fr = iso => iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : '', aujourd = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' });
  const nb = (v, d = 1) => v == null || !Number.isFinite(v) ? '—' : v.toFixed(d).replace('.', ',').replace(/,0+$/, '');
  const pl = (n, s, p = s + 's') => `${n} ${n > 1 ? p : s}`;
  const tete = (titre, sous) => `<h1>${h(titre)}</h1><p>${h([sous, 'édité le ' + fr(aujourd())].filter(Boolean).join(' · '))}</p>`;
  const tableau = (T, R, vide = 'Rien à afficher.') => R.length ? `<table><thead><tr>${T.map(t => `<th>${h(t)}</th>`).join('')}</tr></thead><tbody>${R.map(r => `<tr>${r.map(c => `<td>${c && c.html != null ? c.html : h(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>` : `<p>${h(vide)}</p>`;
  const S = () => window.GATLSeances;

  // ---------- sortie commune : { titre, html (corps) ou pages [html], paysage } ----------
  const page = d => `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${h(d.titre)}</title><style>${GATLFeuille.CSS}
@page{size:A4 ${d.paysage ? 'landscape' : 'portrait'};margin:13mm}body{max-width:none;color-scheme:light;background:#fff}${d.paysage ? 'th,td{font-size:9pt;padding:1.2mm 1.5mm}body{font-size:10.5pt}' : ''}.saut{break-before:page}table.regles th{background:var(--fond)!important;color:var(--ton)}table.regles td,table.regles th{padding:1.1mm 2mm}figure svg,figure img{max-width:100%;height:auto}.couv{min-height:200mm!important}</style></head><body>${(d.pages || [d.html]).map((p, i) => i ? `<div class="saut">${p}</div>` : p).join('')}</body></html>`;
  function imprimer(d) {
    document.getElementById('giCadre')?.remove(); const w = el('iframe'); w.id = 'giCadre'; w.title = 'Impression'; w.style.cssText = 'position:fixed;left:-9999px;width:1100px;height:800px;border:0';
    return new Promise((ok, ko) => { w.onload = () => setTimeout(() => { try { w.contentWindow.focus(); w.contentWindow.print(); ok(); } catch (e) { ko(e); } }, 250); w.srcdoc = page(d); document.body.append(w); });
  }
  async function enPdf(d) { const F = window.GATLFicheSeance; return F.donner(await F.dossier((d.pages || [d.html]).map(p => ({ feuille: p })), d.titre, { paysage: d.paysage }), d.titre); }
  let occupe = false;
  async function sortir(faire, mode, dire) {
    if (occupe) return; occupe = true; dire('Préparation…');
    try { const d = await faire(); if (mode === 'pdf') { const n = await enPdf(d); dire(`PDF téléchargé : ${n}.${d.note ? ' ' + d.note : ''}`); } else { await imprimer(d); dire('La fenêtre d’impression est ouverte.' + (d.note ? ' ' + d.note : '')); } }
    catch (e) { dire(e?.message || String(e), true); } finally { occupe = false; }
  }

  // ---------- planning de la semaine ----------
  const semaines = () => S()._etat.D.semaines;
  const semaineDe = iso => semaines().find(w => new Date(Date.parse(w.lundi + 'T12:00:00Z') + 6 * 864e5).toISOString().slice(0, 10) >= iso) || semaines().at(-1);
  const seancesDe = n => S()._etat.A.filter(s => s.n === n).map(s => ({ s, x: S()._seance(s) }));
  function planning(n, detail) {
    const w = semaines().find(x => x.n === n), L = seancesDe(n); if (!L.length) throw Error('Aucun cours dans ton emploi du temps pour cette semaine.');
    const f = L.map(({ s, x }) => ({ s, f: S().fiche(x) })), jour = i => new Date(Date.parse(w.lundi + 'T12:00:00Z') + i * 864e5).toISOString().slice(0, 10), H = [...new Set(f.map(y => y.f.debut))].sort();
    const ailleurs = f.filter(y => y.f.iso < jour(0) || y.f.iso > jour(4));
    const cellule = (d, he) => ({ html: f.filter(y => y.f.iso === jour(d) && y.f.debut === he).map(({ s, f: y }) => `<p><b>${h(y.debut)} – ${h(y.fin)}</b><br><b>${h([y.classe, y.groupe].filter(Boolean).join(' · '))}</b><br>${h(y.discipline)}${y.salle ? '<br>Salle ' + h(y.salle) : ''}<br>${h(s.ferie ? s.ferie : s.pf ? 'Classe en PFMP' : y.titre !== y.discipline ? y.titre : '')}</p>`).join('') });
    let html = tete(`Planning de la semaine ${n}`, `du ${fr(jour(0))} au ${fr(jour(4))}`) + (w.feries?.length ? `<p><b>${h(w.feries.join(' · '))}</b></p>` : '') + tableau(['Début', ...JOURS.map((j, i) => `${j} ${fr(jour(i)).slice(0, 5)}`)], H.map(he => [he, ...JOURS.map((_, d) => cellule(d, he))]));
    if (ailleurs.length) html += '<h2>Séances déplacées à une autre semaine</h2>' + tableau(['Date', 'Horaire', 'Classe', 'Séance'], ailleurs.map(({ f: y }) => [y.date, `${y.debut} – ${y.fin}`, y.classe, y.titre]));
    if (detail) html += '<h2>Exercices prévus</h2>' + tableau(['Jour', 'Horaire', 'Classe', 'Séance', 'Exercices'], f.filter(y => !y.s.pf && !y.s.ferie).map(({ f: y }) => [y.date, `${y.debut} – ${y.fin}`, [y.classe, y.groupe].filter(Boolean).join(' · '), y.titre, y.exos.map(e => e.titre).join('\n') || 'Aucun exercice prévu'].map((c, i) => i === 4 ? { html: c.split('\n').map(h).join('<br>') } : c)));
    return { titre: `Planning semaine ${n} du ${fr(jour(0)).replaceAll('/', '-')}`, html, paysage: true };
  }

  // ---------- progression annuelle ----------
  function choixProgression() { const D = S()._etat.D; return [...Object.keys(D.progressions || {}).map(c => [c, 'Techniques professionnelles']), ...Object.entries(D.eco_proposition || {}).filter(([, v]) => Object.keys(v.plan || {}).length).map(([c]) => [c, 'Économie-droit'])].sort((a, b) => a.join().localeCompare(b.join(), 'fr')); }
  function progression(classe, discipline, detail) {
    const D = S()._etat.D, tp = discipline === 'Techniques professionnelles', P = tp ? D.progressions[classe] : null, plan = D.eco_proposition?.[classe]?.plan || {}, src = tp ? D.scenarios : D.eco_modules;
    const sujet = n => { if (tp) { const p = P.find(x => x.n === n); return { p, q: src.find(x => x.id === p?.scenario) }; } const m = Object.keys(plan).find(k => plan[k].includes(n)); return { q: src.find(x => x.id === m) }; };
    const vus = new Map(), R = D.semaines.map(w => { const { p, q } = sujet(w.n), pf = (D.pfmp || []).find(x => x.classe.startsWith(classe) && !(x.au < w.lundi || x.du > w.vendredi)); if (q) vus.set(q.id, [...(vus.get(q.id) || []), w.n]);
      return [w.n, `${fr(w.lundi).slice(0, 5)} au ${fr(w.vendredi).slice(0, 5)}`, [pf && 'PFMP', q?.titre, p?.special].filter(Boolean).join(' · ') || '—', (p?.evals || []).map(e => `${e[1]} : ${e[2]}`).join(' / '), (w.feries || []).join(' · ')]; });
    const liste = l => l?.length ? `<ul>${l.map(x => `<li>${h(x)}</li>`).join('')}</ul>` : '';
    let html = tete('Progression annuelle', `${classe} · ${discipline}`) + (!tp && D.eco_proposition?.[classe]?.note ? `<p class="note">${h(D.eco_proposition[classe].note)}</p>` : '') + '<h2>Semaine par semaine</h2>' + tableau(['Semaine', 'Dates', tp ? 'Séquence' : 'Module', 'Évaluations prévues', 'À noter'], R);
    if (detail) { html += `<h2>${tp ? 'Séquences' : 'Modules'}</h2>`; for (const [id, sem] of vus) { const q = src.find(x => x.id === id); html += `<h3>${h(q.titre)}</h3><p>Semaines ${h(sem.join(', '))}</p>${q.objectifs ? `<p><b>Objectifs :</b> ${h(q.objectifs)}</p>` : ''}${q.themes?.length ? '<p><b>Questions étudiées</b></p>' + liste(q.themes) : ''}${q.competences?.length ? '<p><b>Compétences</b></p>' + liste(q.competences.map(c => `${c.code} ${c.libelle}`)) : ''}${q.exercices?.length ? '<p><b>Exercices proposés</b></p>' + liste(q.exercices.map(x => x.titre)) : ''}`; } }
    return { titre: `Progression ${classe} ${discipline}`, html, paysage: true };
  }

  // ---------- séances du jour ----------
  function seances(iso, enonces) {
    const L = S()._etat.A.filter(s => !s.pf && !s.ferie).map(s => S()._seance(s)).filter(x => x.date === iso); if (!L.length) throw Error('Aucune séance ce jour-là.');
    const nom = L.find(x => S().nomTrouve(x)); if (nom) throw Error(`Un nom d’élève figure dans le texte de la séance ${nom.debut} ${nom.classe}. Retire-le dans « Séances du jour » avant d’imprimer.`);
    const F = L.map(x => S().fiche(x)), para = t => `<p>${h(t).replace(/\n+/g, '</p><p>')}</p>`;
    const pages = F.map(f => `<h1>${h(f.titre)}</h1><p><b>${h([f.classe, f.groupe].filter(Boolean).join(' · '))}</b></p><p><b>${h(f.date)} · ${h(f.debut)} à ${h(f.fin)}${f.duree ? ` (${h(f.duree)})` : ''}</b></p><p class="note">${h([f.discipline, f.salle && 'salle ' + f.salle].filter(Boolean).join(' · '))}</p>${f.objectifs ? '<h2>Objectifs</h2>' + para(f.objectifs) : ''}${f.consignes ? '<h2>Consignes</h2>' + para(f.consignes) : ''}<h2>Exercices</h2>${f.exos.length ? '<ol>' + f.exos.map(e => `<li><b>${h(e.titre)}</b>${e.duree ? ' · ' + h(e.duree) + ' min' : ''}${e.consigne ? '<br>' + h(e.consigne) : ''}</li>`).join('') + '</ol>' : '<p>Aucun exercice prévu.</p>'}${f.competences?.length ? '<h2>Compétences travaillées</h2><ul>' + f.competences.map(c => `<li>${h(c)}</li>`).join('') + '</ul>' : ''}`);
    return { titre: `Séances du ${fr(iso).replaceAll('/', '-')}`, pages };
  }

  // ---------- état des évaluations ----------
  const classeDe = id => roster.find(c => c.id === id), actifs = c => (c.students || []).filter(s => s.active !== false);
  async function evaluations(id, noms) {
    const c = classeDe(id), [A0, G0] = await Promise.all([rpc('cel_t_attempts', { p_filter: { class_id: id } }), rpc('gatl_t_grades', { p_class: id })]), A = (A0 || []).filter(a => a.mission_id !== 'PORTFOLIO'), G = window.GATLPropositions.separer(G0 || []), E = actifs(c), idDe = new Map(E.map(s => [s.identifier, s.id]));
    const off = G.filter(g => g.score != null && E.some(s => s.id === g.student_id)), sur20 = g => 20 * g.score / (g.max || 20), moy = l => l.length ? l.reduce((s, g) => s + sur20(g), 0) / l.length : null, cle = (s, m) => s + '|' + m, note = new Set(off.map(g => cle(g.student_id, g.activity_id)));
    const attente = a => a.status === 'submitted' && a.score == null && !note.has(cle(idDe.get(a.owner_label), a.mission_id));
    const titre = x => A.find(a => a.mission_id === x)?.mission_title || GATLSeances._etat.cat.get(x)?.titre || window.CPRO?.IDS?.[x]?.t || x, ids = [...new Set([...A.map(a => a.mission_id), ...G.map(g => g.activity_id)])].sort((a, b) => titre(a).localeCompare(titre(b), 'fr'));
    const R = ids.map(x => { const a = A.filter(y => y.mission_id === x), g = off.filter(y => y.activity_id === x); return [titre(x), a.filter(y => y.status !== 'submitted').length, a.filter(y => y.status === 'submitted').length, a.filter(attente).length, g.length, nb(moy(g))]; });
    const plan = S()._etat.D?.progressions?.[c.code], prevues = (plan || []).flatMap(p => (p.evals || []).map(e => { const w = semaines().find(y => y.n === p.n); return [p.n, w ? `du ${fr(w.lundi)}` : '', e[1], e[2]]; }));
    let html = tete('État de mes évaluations', c.label) + `<p>${pl(A.filter(a => a.status === 'submitted').length, 'copie remise', 'copies remises')} · <b>${pl(A.filter(attente).length, 'copie')} à noter</b> · ${pl(off.length, 'note enregistrée', 'notes enregistrées')}</p><p class="note">Seules les notes que tu as enregistrées comptent dans les moyennes. Les propositions automatiques n’y figurent pas. Une copie de binôme compte pour une copie.</p><h2>Par activité</h2>` + tableau(['Activité', 'Brouillons', 'Copies remises', 'À noter', 'Notes enregistrées', 'Moyenne /20'], R, 'Aucune copie ni note pour cette classe.');
    if (noms) html += '<h2>Par élève</h2>' + tableau(['Élève', 'Copies individuelles remises', 'À noter', 'Notes enregistrées', 'Moyenne /20'], E.slice().sort((a, b) => a.display_name.localeCompare(b.display_name, 'fr')).map(s => { const a = A.filter(y => y.owner_label === s.identifier && y.status === 'submitted'), g = off.filter(y => y.student_id === s.id); return [s.display_name, a.length, a.filter(attente).length, g.length, nb(moy(g))]; }), 'Aucun élève dans cette classe.');
    if (prevues.length) html += '<h2>Évaluations prévues dans la progression</h2>' + tableau(['Semaine', 'Date', 'Type', 'Évaluation'], prevues);
    return { titre: `État des évaluations ${c.label}`, html, paysage: true, note: noms ? NOMS : '' };
  }

  // ---------- portfolios ----------
  const NOMS = 'Ce document contient des noms d’élèves : garde-le sur un espace autorisé par l’établissement.';
  const activitesDe = (A, s) => A.filter(a => a.mission_id !== 'PORTFOLIO' && a.owner_label === s.identifier).map(a => ({ titre: a.mission_title, etat: a.status === 'submitted' ? 'Copie remise' : 'En cours', codes: window.GATLTableauCompetences?.codes?.(a.mission_id) || [] }));
  async function portfolios(id, eleve) {
    const c = classeDe(id), [A, N] = await Promise.all([rpc('cel_t_attempts', { p_filter: { class_id: id } }), rpc('gatl_t_cpro_grid', { p_class: id }).catch(() => null)]), E = actifs(c).filter(s => !eleve || s.id === eleve).sort((a, b) => a.display_name.localeCompare(b.display_name, 'fr')), pages = [], sans = [], illisibles = [];
    for (const s of E) {
      const p = (A || []).find(a => a.mission_id === 'PORTFOLIO' && a.owner_label === s.identifier); if (!p) { sans.push(s); continue; }
      let d; try { d = (await rpc('cel_t_attempt', { p_attempt: p.id })).attempt.answers; } catch { illisibles.push(s); continue; }
      const t = GATLPortfolio.html(d, { nom: s.display_name, classe: c.label, positions: new Map((N?.positions || []).filter(x => x.student_id === s.id).map(x => [x.competence, x.niveau])), activites: activitesDe(A, s) }), doc = new DOMParser().parseFromString(t, 'text/html'); doc.querySelectorAll('.outils,script,style').forEach(e => e.remove()); const T = activitesDe(A, s); if (!/Activités enregistrées sur la plateforme/.test(t) && T.length) { const x = doc.createElement('div'); x.innerHTML = '<h2>Activités enregistrées sur la plateforme</h2>' + tableau(['Activité', 'État', 'Compétences travaillées'], T.map(a => [a.titre, a.etat, a.codes.join(', ') || '—'])); doc.querySelector('.couv')?.after(...x.childNodes); } pages.push(doc.body.innerHTML);
    }
    if (illisibles.length) throw Error(`${pl(illisibles.length, 'portfolio n’a', 'portfolios n’ont')} pas pu être lu${illisibles.length > 1 ? 's' : ''}. Rien n’a été imprimé : réessaie dans un instant.`);
    if (!pages.length) throw Error(eleve ? 'Cet élève n’a pas encore commencé son portfolio.' : 'Aucun élève de cette classe n’a commencé son portfolio.');
    return { titre: eleve ? `Portfolio ${E[0].display_name}` : `Portfolios ${c.label}`, pages, note: NOMS + (sans.length && !eleve ? ` ${pl(sans.length, 'élève n’a', 'élèves n’ont')} pas encore commencé.` : '') };
  }

  // ---------- ce qui est affiché dans un onglet ----------
  const SAUTE = 'button,script,style,template,noscript,datalist,progress,meter,[hidden],.no-print,.gi-barre,input[type=file],input[type=password],input[type=hidden],input[type=search],input[type=button],input[type=submit]';
  const EMOJI = /[\p{Extended_Pictographic}\ufe0f\u200d]/gu, SENS = { '✅': 'Oui', '✔': 'Oui', '✓': 'Oui', '❌': 'Non', '✖': 'Non', '🟢': 'Vert', '🟡': 'Jaune', '🟠': 'Orange', '🔴': 'Rouge', '🔒': 'Fermé', '🔓': 'Ouvert' };
  const propre = t => { const s = String(t ?? '').replace(/\s+/g, ' '); return s.replace(EMOJI, '').trim() ? s : [...s.matchAll(EMOJI)].map(m => SENS[m[0]] || '').join(' ') || s; };
  function visible(e) { const v = e.ownerDocument.defaultView, c = v.getComputedStyle(e); return c.display !== 'none' && c.visibility !== 'hidden' && c.opacity !== '0' && !(e.tagName !== 'BR' && c.position === 'absolute' && e.offsetWidth <= 2); }
  function dessin(s) {
    const r = s.getBoundingClientRect(); if (r.width < 80 || r.height < 30) return ''; const c = s.cloneNode(true), a = [s, ...s.querySelectorAll('*')], b = [c, ...c.querySelectorAll('*')], v = s.ownerDocument.defaultView;
    a.forEach((x, i) => { const y = v.getComputedStyle(x); b[i].setAttribute('style', ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'opacity', 'font-size', 'font-weight', 'text-anchor', 'dominant-baseline', 'display', 'visibility'].map(p => `${p}:${y.getPropertyValue(p)}`).join(';') + ';font-family:Arial,sans-serif'); });
    if (!c.getAttribute('viewBox')) c.setAttribute('viewBox', `0 0 ${Math.round(r.width)} ${Math.round(r.height)}`); c.removeAttribute('class'); return `<figure>${new XMLSerializer().serializeToString(c)}</figure>`;
  }
  const valeur = e => e.tagName === 'SELECT' ? propre([...e.selectedOptions].map(o => o.textContent).join(', ')) : e.type === 'checkbox' || e.type === 'radio' ? (e.checked ? '[x]' : '[  ]') : e.type === 'range' || e.type === 'color' ? '' : /^\d{4}-\d\d-\d\d$/.test(e.value) ? fr(e.value) : e.value;
  const EN_LIGNE = new Set(['inline', 'inline-block', 'inline-flex', 'inline-grid', 'contents']);
  /* Rend une suite de morceaux : texte en ligne (chaîne) ou bloc ({ b: html }). */
  function morceaux(n, out) {
    for (const c of n.childNodes) {
      if (c.nodeType === 3) { if (c.data.trim()) out.push(h(propre(c.data))); else if (out.length) out.push(' '); continue; }
      if (c.nodeType !== 1 || c.matches(SAUTE) && !(c.tagName === 'BUTTON' && c.matches('.cg-cell,[data-niveau],td button'))) continue; if (!visible(c)) continue; const T = c.tagName;
      if (T === 'BR') { out.push('<br>'); continue; } if (T === 'IFRAME') { try { if (c.contentDocument?.body) out.push({ b: blocs(c.contentDocument.body) }); } catch { /* page extérieure */ } continue; }
      if (T.toLowerCase() === 'svg') { const s = dessin(c); if (s) out.push({ b: s }); continue; } if (T === 'CANVAS' || T === 'IMG') { try { if (c.getBoundingClientRect().width >= 80) { let k = c; if (T === 'IMG') { k = document.createElement('canvas'); k.width = c.naturalWidth; k.height = c.naturalHeight; k.getContext('2d').drawImage(c, 0, 0); } out.push({ b: `<figure><img src="${k.toDataURL('image/png')}" alt=""></figure>` }); } } catch { if (c.alt) out.push(h(c.alt)); } continue; }
      if (T === 'SELECT' || T === 'INPUT' || T === 'TEXTAREA') { const v = valeur(c); if (v) out.push(` ${T === 'SELECT' || T === 'INPUT' && !/checkbox|radio/.test(c.type) ? `<b>${h(v)}</b>` : h(v).replace(/\n/g, '<br>')} `); continue; }
      if (T === 'TABLE') { out.push({ b: grille(c) }); continue; } if (T === 'LABEL' && c.querySelector('input,select,textarea') && ![...c.querySelectorAll('input,select,textarea')].some(x => !x.matches(SAUTE) && valeur(x))) continue;
      const m = []; if (T === 'DETAILS' && !c.open) { const s = c.querySelector(':scope>summary'); if (s) morceaux(s, m); } else morceaux(c, m); if (!m.some(x => x.b || x.trim())) { const t = c.getAttribute('aria-label') || c.title; if (t && T !== 'A') out.push(' ' + h(propre(t)) + ' '); continue; }
      const p = c.ownerDocument.defaultView.getComputedStyle(c), pere = c.parentElement && c.ownerDocument.defaultView.getComputedStyle(c.parentElement).display, simple = m.every(x => !x.b);
      if (simple && (EN_LIGNE.has(p.display) || /flex/.test(pere) && !/^(H\d|P|LI|UL|OL|SECTION|ARTICLE)$/.test(T))) { const t = m.join(''); if (/flex|grid/.test(pere) && out.some(x => !x.b && x.trim()) && !out.at(-1)?.b) out.push(' · '); out.push(/^(B|STRONG)$/.test(T) || Number(p.fontWeight) >= 700 && T === 'SPAN' ? `<b>${t}</b>` : t); continue; }
      const bal = /^H[1-6]$/.test(T) ? 'h' + Math.min(4, Math.max(2, Number(T[1]))) : T === 'SUMMARY' ? 'h4' : T === 'LI' && /^(UL|OL)$/.test(c.parentElement.tagName) ? 'li' : T === 'UL' || T === 'OL' ? T.toLowerCase() : null;
      out.push({ b: bal && simple ? `<${bal}>${m.join('')}</${bal}>` : bal === 'ul' || bal === 'ol' ? `<${bal}>${m.filter(x => x.b).map(x => x.b).join('')}</${bal}>` : bal === 'li' ? `<li>${m.map(x => x.b || x).join('')}</li>` : assembler(m) });
    }
    return out;
  }
  function assembler(m) { let r = '', l = ''; const vider = () => { const t = l.replace(/^(\s|<br>| · )+|(\s|<br>| · )+$/g, ''); if (t) r += `<p>${t}</p>`; l = ''; }; for (const x of m) if (x.b != null) { vider(); r += x.b; } else l += x; vider(); return r; }
  const blocs = n => assembler(morceaux(n, []));
  function grille(t) {
    const G = [], tetes = new Set();
    [...t.rows].filter(visible).forEach((r, i) => { G[i] ||= []; if (r.parentElement.tagName === 'THEAD' || [...r.cells].every(c => c.tagName === 'TH')) tetes.add(i); let k = 0; for (const c of r.cells) { while (G[i][k] !== undefined) k++; if (!visible(c)) continue; const txt = blocs(c).replace(/^<p>([\s\S]*)<\/p>$/, (a, b) => b.includes('<p>') ? a : b) || h(propre(c.getAttribute('aria-label') || c.title || '')); for (let y = 0; y < (c.rowSpan || 1); y++) for (let x = 0; x < (c.colSpan || 1); x++) (G[i + y] ||= [])[k + x] = x || y ? '' : txt; k += c.colSpan || 1; } });
    const R = G.filter((r, i) => i < t.rows.length), n = Math.max(0, ...R.map(r => r.length)); if (!n) return ''; const nu = x => String(x ?? '').replace(/<(br|\/p)[^>]*>/g, ' ').replace(/<[^>]+>/g, ''), pleines = [...Array(n).keys()].filter(k => R.some((r, i) => !tetes.has(i) && nu(r[k]).trim()) || !R.some((r, i) => !tetes.has(i)));
    /* Tableau trop large pour une page : on le coupe en plusieurs, en répétant la première colonne. */
    const large = k => Math.max(3, ...R.map(r => Math.max(0, ...nu(r[k]).split(/\s+/).map(m => Math.min(m.length, 24))))) + 2, lots = []; let lot = [], w = 0; const un = pleines[0]; for (const k of pleines.slice(1)) { if (lot.length && w + large(k) > 145 - large(un)) { lots.push(lot); lot = []; w = 0; } lot.push(k); w += large(k); } lots.push(lot);
    const entete = Math.max(-1, ...[...tetes].filter(i => i < 3)), ligne = (r, K, b) => `<tr>${K.map(k => `<${b}>${r[k] ?? ''}</${b}>`).join('')}</tr>`, leg = t.caption && visible(t.caption) ? `<p><b>${h(propre(t.caption.textContent))}</b></p>` : '';
    return leg + lots.map((l, i) => { const K = [un, ...l]; return (i ? '<p class="note">Suite du tableau</p>' : '') + `<table>${entete >= 0 ? `<thead>${R.slice(0, entete + 1).map(r => ligne(r, K, 'th')).join('')}</thead>` : ''}<tbody>${R.slice(entete + 1).map(r => ligne(r, K, 'td')).join('')}</tbody></table>`; }).join('');
  }
  function affiche(id) {
    const s = document.getElementById(id), nom = nomOnglet(id), c = selectedClass()?.label; if (!s || s.hidden) throw Error('Cet onglet n’est pas affiché.'); const corps = blocs(s); if (corps.replace(/<[^>]+>/g, '').trim().length < 3 && !/<(svg|img)/.test(corps)) throw Error('Cet onglet n’affiche rien à imprimer pour l’instant.');
    const doc = new DOMParser().parseFromString(corps, 'text/html'), larges = [...doc.querySelectorAll('table')].some(t => (t.rows[0]?.cells.length || 0) > 5);
    const premier = doc.querySelector('h2'); if (premier && premier.textContent.trim().toLowerCase() === nom.toLowerCase()) premier.remove(); return { titre: `${nom}${c ? ' ' + c : ''} ${fr(aujourd()).replaceAll('/', '-')}`, html: tete(nom, c) + doc.body.innerHTML, paysage: larges, note: 'Vérifie s’il contient des noms d’élèves avant de le partager.' };
  }
  const nomOnglet = id => { const b = document.querySelector(`#tabs [data-pane="${id}"]`); if (!b) return id; const c = b.cloneNode(true); c.querySelectorAll('.g-badge,svg').forEach(x => x.remove()); return c.textContent.replace(EMOJI, '').replace(/\d+$/, '').trim(); };

  // ---------- écran ----------
  const CSS = `.gi-barre{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;justify-content:flex-end;margin:0 0 10px}.gi-barre[hidden]{display:none!important}#dash>.gi-barre:not([hidden])~#synthesePilotage .sp-heading{margin:0 0 10px!important}.gi-barre span{flex:1 1 220px;text-align:right;font-size:.9rem}.gi-barre .ko,.gi-etat.ko{color:#a11d13;font-weight:700}
#gatlImpressions .gi-carte{margin:14px 0;padding:16px;border:1px solid #bcd2e6;border-radius:14px;background:#fff}#gatlImpressions .gi-carte h3{margin:0 0 4px}#gatlImpressions .gi-ligne{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:end;margin:10px 0 0}#gatlImpressions .gi-ligne label{margin:0;max-width:100%}#gatlImpressions select,#gatlImpressions input[type=date]{max-width:100%;box-sizing:border-box}#gatlImpressions .gi-coche{display:flex;gap:8px;align-items:center;font-weight:400}#gatlImpressions .gi-coche input{width:20px;height:20px;margin:0}.gi-etat{min-height:1.4em;margin:8px 0 0;font-weight:700;color:#1f6b45}#gatlImpressions .gi-autres{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}`;
  const liste = (o, v) => { const s = el('select'); for (const [k, t] of o) { const x = el('option', t); x.value = k; s.append(x); } if (v != null) s.value = v; return s; };
  const champ = (t, i) => { const l = el('label', t + ' '); l.append(i); return l; }, coche = (t, v) => { const l = el('label', null, 'gi-coche'), i = el('input'); i.type = 'checkbox'; i.checked = v; l.append(i, t); l.i = i; return l; };
  function carte(titre, aide, champs, faire) { const s = el('section', null, 'gi-carte'), l = el('div', null, 'gi-ligne'), e = el('p', '', 'gi-etat'); e.setAttribute('role', 'status'); const dire = (t, ko) => { e.textContent = t; e.classList.toggle('ko', !!ko); }; l.append(...champs, btn('Imprimer', () => sortir(faire, 'papier', dire), ''), btn('Enregistrer en PDF', () => sortir(faire, 'pdf', dire))); s.append(el('h3', titre), el('p', aide, 'subtle'), l, e); return s; }
  const AUTRES = [['cpro', 'Notes et compétences'], ['bilanNotes', 'Bilan des notes'], ['bilanEleve', 'Bilan par élève'], ['syntheses', 'Synthèses'], ['copies', 'Liste des copies'], ['rc9Suivi', 'Suivi de classe et bulletins'], ['gatlSavoirEtre', 'Comportement et attitudes'], ['rc8Cpro', 'Bilan CPro'], ['ranking', 'Classements'], ['rc8CaprNotes', 'Résultats CAP R'], ['gatlCarnet', 'Carnet de stage 3D'], ['memosPane', 'Mémos élèves'], ['dstPane', 'Devoirs sur table'], ['catalogueComplet', 'Catalogue des exercices'], ['gatlTutoriel', 'Tutoriel']];
  async function ouvrir() {
    const H = document.getElementById('gatlImpressions'); if (!H) return; styler(); H.replaceChildren(el('h2', 'Imprimer mes documents'), el('p', 'Choisis un document, puis imprime-le ou enregistre-le en PDF. Rien n’est modifié ni envoyé : le fichier est fabriqué sur ton ordinateur.', 'subtle'));
    let pret = true; try { await S().preparer(); if (!S()._etat.D?.semaines) throw 0; } catch { pret = false; }
    if (pret) {
      const D = S()._etat.D, w = semaineDe(aujourd()), sem = liste(D.semaines.map(x => [x.n, `Semaine ${x.n} · du ${fr(x.lundi)} au ${fr(x.vendredi)}`]), w.n), ex = coche('avec les exercices prévus', true); H.append(carte('Mon planning de la semaine', 'Tes cours jour par jour, avec les salles, les PFMP et tes modifications de séance.', [champ('Semaine', sem), ex], () => planning(Number(sem.value), ex.i.checked)));
      const P = choixProgression(), pr = liste(P.map((p, i) => [i, p.join(' · ')]), 0), de = coche('avec le détail des séquences', true); if (P.length) H.append(carte('Ma progression', 'L’année semaine par semaine, avec les évaluations prévues et les PFMP.', [champ('Classe', pr), de], () => progression(...P[pr.value], de.i.checked)));
      const da = el('input'), A = S()._etat.A.filter(s => !s.pf && !s.ferie && s.date >= aujourd()); da.type = 'date'; da.value = A[0]?.date || aujourd(); H.append(carte('Mes séances du jour', 'Une page par séance : objectifs, consignes et exercices. Pour joindre les énoncés, passe par l’onglet « Séances du jour ».', [champ('Date', da), btn('Ouvrir « Séances du jour »', () => document.querySelector('#tabs [data-pane=gatlSeances]').click())], () => seances(da.value)));
    } else H.append(el('p', 'Le planning n’est pas disponible pour l’instant : recharge la page. Les autres documents restent accessibles.', 'gi-etat ko'));
    const cl = roster.map(c => [c.id, c.label]), ici = selectedClass()?.id, ev = liste(cl, ici), no = coche('avec le détail par élève', true); H.append(carte('L’état de mes évaluations', 'Copies remises, copies à noter, notes enregistrées et évaluations prévues.', [champ('Classe', ev), no], () => evaluations(ev.value, no.i.checked)));
    const pc = liste(cl, ici), pe = el('select'), remplir = () => pe.replaceChildren(...[['', 'Toute la classe'], ...actifs(classeDe(pc.value)).slice().sort((a, b) => a.display_name.localeCompare(b.display_name, 'fr')).map(s => [s.id, s.display_name])].map(([k, t]) => { const o = el('option', t); o.value = k; return o; })); pc.onchange = remplir; remplir(); H.append(carte('Les portfolios élèves', 'Un portfolio par élève, chacun sur ses propres pages.', [champ('Classe', pc), champ('Élève', pe)], () => portfolios(pc.value, pe.value)));
    const au = el('section', null, 'gi-carte'), z = el('div', null, 'gi-autres'); for (const [id, t] of AUTRES) { const b = document.querySelector(`#tabs [data-pane="${id}"]`); if (b) z.append(btn(t, () => { b.click(); scrollTo(0, 0); })); } au.append(el('h3', 'Les autres documents'), el('p', 'Ouvre l’onglet, choisis la classe et l’affichage, puis utilise la barre « Imprimer cet onglet » en haut de la page.', 'subtle'), z); H.append(au);
  }
  const styler = () => { if (!document.getElementById('gi-style')) { const s = el('style', CSS); s.id = 'gi-style'; document.head.append(s); } };
  const SANS_BARRE = new Set(['gatlImpressions', 'gatlSavoirEtre', 'gatlSeances', 'gatlTester']); let barre, info, vu;
  function poser() {
    const dash = document.getElementById('dash'), s1 = dash?.querySelector(':scope>section'); if (!s1 || typeof currentTab === 'undefined') return;
    if (!barre) { styler(); barre = el('div', null, 'gi-barre no-print'); info = el('span', ''); info.setAttribute('role', 'status'); const dire = (t, ko) => { info.textContent = t; info.classList.toggle('ko', !!ko); }; barre.append(info, btn('Imprimer cet onglet', () => sortir(() => affiche(currentTab), 'papier', dire)), btn('Enregistrer en PDF', () => sortir(() => affiche(currentTab), 'pdf', dire))); }
    if (barre.parentElement !== dash) s1.before(barre); if (vu !== currentTab) { vu = currentTab; info.classList.remove('ko'); info.textContent = 'Imprime ce qui est affiché. Ouvre d’abord les blocs repliés à ajouter.'; barre.hidden = SANS_BARRE.has(currentTab); }
  }
  setInterval(() => { try { poser(); } catch { /* le portail n'est pas encore prêt */ } }, 400);
  return { ouvrir, sortir, planning, progression, seances, evaluations, portfolios, affiche, page, enPdf, imprimer };
})();
