'use strict';
/* Dossier de prévention des risques (E31, situation 2). Tout reste dans le navigateur, clé « gatl-pfmp-prevention-v1 ».
   La reprise du carnet ne copie jamais le nom de l'entreprise : il devient « Entreprise A », « Entreprise B »… */
(() => {
  const P = GATLPfmp, { el } = P, by = id => document.getElementById(id), MIN = 300, PAGES_MAX = 10;
  P.installer();
  const ANNEES = [['', 'Choisir'], 'Seconde', 'Première', 'Terminale'];
  const PFMP = [['annee', 'Classe', 'choix', ANNEES], ['debut', 'Premier jour', 'date'], ['fin', 'Dernier jour', 'date'], ['organisation', 'Type d’entreprise, sans son nom'], ['service', 'Service'], ['activites', 'Mes activités principales', 'texte']];
  const SITU = [['pfmp', 'Pendant quelle PFMP ?', 'choix', [['', 'Choisir'], 'PFMP 1', 'PFMP 2', 'PFMP 3', 'PFMP 4', 'PFMP 5', 'PFMP 6']], ['theme', 'Thème', 'choix', [['', 'Choisir'], 'Circulation des engins et des piétons', 'Port de charge et postures', 'Chute de hauteur ou de plain-pied', 'Chute d’objet', 'Produits dangereux', 'Quai et chargement', 'EPI et consignes', 'Autre']], ['situation', 'Ce que j’ai vu ou fait', 'texte']];
  const DESCRIPTION = [['lieu', 'Où et quand cela se passe-t-il ?', 'Le type d’entreprise, la zone, le moment de la journée.'], ['activite', 'Que faisait-on ?', 'Le travail en cours, les personnes par leur fonction, le matériel.'], ['dangers', 'Quels sont les dangers ?', 'Ce qui peut blesser : un chariot qui recule, un sol mouillé, une charge lourde…'], ['risques', 'Que peut-il arriver, et à qui ?', 'L’accident possible, la blessure, les personnes exposées.'], ['mesures', 'Quelles protections existent déjà ?', 'Marquage, consignes, EPI, formation, signalement.']];
  const REFLEXION = [['protocole', 'Quel protocole ai-je choisi ?', 'La règle, à quoi elle sert, qui doit l’appliquer.'], ['application', 'Comment est-il appliqué ?', 'Les étapes que tu as suivies ou vues, dans l’ordre.'], ['limites', 'Qu’est-ce qui marche, qu’est-ce qui marche moins bien ?', 'Donne un exemple précis pour chaque.'], ['ameliorer', 'Que proposes-tu d’améliorer ?', 'Une idée réaliste, son avantage, et qui doit donner son accord.'], ['appris', 'Qu’est-ce que cela change pour toi ?', 'Ce que tu feras au prochain stage ou au lycée.']];
  // Un mot contient au moins une lettre ou un chiffre : les signes « : » et « ; » précédés d'une espace ne comptent pas.
  const mots = t => (String(t || '').match(/[\p{L}\p{N}][\p{L}\p{N}'’\-]*/gu) || []).length;
  const liste = x => Array.isArray(x) ? x.filter(y => y && typeof y === 'object') : [], objet = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {};
  const nb = x => Math.min(20, Math.max(0, Math.round(Number(x) || 0)));                                      // pages ajoutées à la main
  const normal = d => ({ pfmp: liste(d.pfmp), situations: liste(d.situations), rendu: { mode: d.rendu?.mode === 'national' ? 'national' : 'gatl', modele: nb(d.rendu?.modele), annexes: nb(d.rendu?.annexes) }, description: objet(d.description), reflexion: objet(d.reflexion) });
  const mien = normal(P.lire('prevention-v1', {})); let D = mien, exemple = null;
  const total = (o, Q) => Q.reduce((n, [k]) => n + mots(o[k]), 0);
  const carnet = () => { let suivi = {}; try { suivi = JSON.parse(localStorage.getItem('gatl-carnet-pfmp-v1')) || {}; } catch {} return { mon: Object.values(objet(P.lire('carnet-v1', {}).periodes)).map(objet), suivi: liste(suivi.periodes), pistes: liste(suivi.pistes) }; };
  const nomsReels = () => { const c = carnet(); return [...new Set([...c.mon.map(p => p.fiche?.entreprise), ...c.suivi.map(p => p.entreprise), ...c.pistes.map(p => p.entreprise)].map(x => String(x || '').split(/[,;(·\n]| - /)[0].trim()).filter(x => x.length > 3))]; };
  const tousTextes = () => [...D.pfmp, ...D.situations, D.description, D.reflexion].flatMap(o => Object.values(o)).filter(x => typeof x === 'string').join('\n');
  const echappe = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function nomsTrouves() { if (exemple) return []; const t = tousTextes(), L = nomsReels().filter(n => new RegExp('(?<![\\p{L}\\p{N}])' + echappe(n) + '(?![\\p{L}\\p{N}])', 'iu').test(t)); for (const m of t.matchAll(/\b(?:M\.|Mr|Mme|Mlle|Monsieur|Madame)\s+\p{Lu}[\p{L}-]*/gu)) L.push(m[0]); return [...new Set(L)]; }

  let minuteur;
  const change = () => { if (!exemple) P.ecrire('prevention-v1', D); compter(); clearTimeout(minuteur); minuteur = setTimeout(verifier, 400); };
  function compter() { for (const [k, Q] of [['description', DESCRIPTION], ['reflexion', REFLEXION]]) { const n = total(D[k], Q), z = by('mots-' + k); z.textContent = n >= MIN ? `${n} mots : le minimum de ${MIN} est atteint.` : `${n} mots sur ${MIN} : il en manque ${MIN - n}.`; z.className = 'compte ' + (n >= MIN ? 'ok' : 'non'); } }
  const national = () => D.rendu.mode === 'national';
  const lignesPfmp = () => D.pfmp.map((x, i) => [`PFMP ${i + 1}${x.annee ? '\n' + x.annee : ''}`, x.debut || x.fin ? `du ${P.jour(x.debut)}\nau ${P.jour(x.fin)}` : '', [x.organisation, x.service].filter(Boolean).join('\n'), x.activites]);
  const T1 = ['PFMP', 'Dates', 'Entreprise et service', 'Activités'], T2 = ['PFMP', 'Thème', 'Situation observée'], lignesSitu = () => D.situations.map(x => [x.pfmp, x.theme, x.situation]);
  function blocs() {
    const T = P.tableau, texte = (o, Q) => Q.filter(([k]) => (o[k] || '').trim()).map(([k]) => ['p', o[k].trim()]), rien = t => [['p', t]], JOINT = 'Voir le modèle national visé par l’établissement, joint au dossier.', BROUILLON = 'Brouillon de préparation : ce tableau n’est pas le modèle national.', h = t => ['h2', t];
    return [['h1', 'Dossier de prévention des risques et des dangers'], ['p', exemple ? 'Exemple fictif · ' + exemple : 'Nom et prénom : ........................................   Classe : ....................'], ['p', 'Baccalauréat professionnel Métiers de la logistique · Épreuve E31, situation 2'],
      h('1. Tableau récapitulatif des PFMP'), ...(national() ? rien(JOINT) : D.pfmp.length ? [['p', BROUILLON], T(T1, lignesPfmp())] : rien('À compléter.')),
      h('2. Situations observées'), ...(national() ? rien(JOINT) : D.situations.length ? [['p', BROUILLON], T(T2, lignesSitu())] : rien('À compléter.')),
      h('3. Description d’une situation à risque'), ...(total(D.description, DESCRIPTION) ? texte(D.description, DESCRIPTION) : rien('À compléter.')),
      h('4. Écrit réflexif sur les protocoles'), ...(total(D.reflexion, REFLEXION) ? texte(D.reflexion, REFLEXION) : rien('À compléter.'))];
  }
  /* Nombre de pages : la feuille est posée hors écran avec les mesures de l'impression, puis coupée en pages A4 comme le fait le navigateur :
     un paragraphe garde au moins trois lignes de chaque côté, un titre reste avec la suite, une ligne de tableau n'est pas coupée. */
  function mesure() {
    const f = el('div', null, 'pfmp-feuille'); f.style.cssText = 'display:block;position:absolute;left:-9999px;top:0;width:182mm;font:11pt/1.45 "Segoe UI",Arial,sans-serif;visibility:hidden'; f.setAttribute('aria-hidden', 'true');
    for (const b of blocs()) f.append(b instanceof Node ? b : el(...b));
    f.querySelectorAll('p').forEach(x => x.style.cssText = 'margin:0 0 2mm;white-space:pre-wrap;overflow-wrap:anywhere'); f.querySelectorAll('h1').forEach(x => x.style.cssText = 'font-size:19pt;margin:0 0 2mm;letter-spacing:normal'); f.querySelectorAll('h2').forEach(x => x.style.cssText = 'font-size:12.5pt;margin:5mm 0 1.5mm;padding-bottom:1mm;border-bottom:1.5px solid;letter-spacing:normal');
    f.querySelectorAll('table').forEach(x => x.style.cssText = 'width:100%;table-layout:fixed;border-collapse:collapse;font-size:9.5pt;margin:0 0 3mm'); f.querySelectorAll('td,th').forEach(x => x.style.cssText = 'border:1px solid;padding:1.5mm 2mm;white-space:pre-wrap;overflow-wrap:break-word');
    document.body.append(f); const boite = x => x.getBoundingClientRect(), H = boite(f).width / 182 * 269, L = [...f.children], parts = [0, 0, 0, 0, 0]; let page = 1, y = 0, part = 0, bas = boite(f).top;
    const ligne = x => parseFloat(getComputedStyle(x).lineHeight), nb3 = x => { const n = Math.round(boite(x).height / ligne(x)); return n < 6 ? n : 3; };       // moins de six lignes : jamais coupé
    const debut = x => !x ? 0 : x.tagName === 'TABLE' ? boite(x.rows[0]).height + (x.rows[1] ? boite(x.rows[1]).height : 0) : x.tagName === 'P' ? nb3(x) * ligne(x) : boite(x).height;
    const suivante = () => { page++; y = 0; };
    L.forEach((x, i) => {
      const b = boite(x), saut = Math.max(0, b.top - bas); bas = b.bottom; if (x.tagName === 'H2') part++; parts[part] += b.height / H; let ecart = y ? saut : 0;
      if (x.tagName === 'P') {
        const l = ligne(x); let n = Math.round(b.height / l);
        for (;;) { let k = Math.floor((H - y - ecart) / l + .01); if (k >= n) { y += ecart + n * l; break; } if (n - k < 3) k = n - 3; if (k < 3) k = 0; if (!k && !y) { y = n * l; break; } n -= k; suivante(); ecart = 0; }
      } else if (x.tagName === 'TABLE') {
        const [tete, ...R] = [...x.rows].map(r => boite(r).height); y += ecart; if (y + debut(x) > H && y) suivante(); y += tete;
        for (const h of R) { if (y + h > H + .5 && y > tete) { suivante(); y = tete; } y += h; while (y > H + .5) { page++; y -= H; } }
      } else { const s = L[i + 1], apres = x.tagName === 'H2' && s ? boite(s).top - b.bottom + debut(s) : 0; if (y && y + ecart + b.height + apres > H + .5) { suivante(); ecart = 0; } y += ecart + b.height; }
    });
    f.remove(); const ajout = (national() ? D.rendu.modele : 0) + D.rendu.annexes; return { texte: page, ajout, total: page + ajout, haut: page - 1 + y / H, parts };
  }
  const pages = () => mesure().total;
  /* Trop long : combien de mots retirer, et où. On ne propose jamais de descendre sous 300 mots. */
  function raccourcir(m, nd, nr) {
    const place = PAGES_MAX - m.ajout; if (place < 1) return [`Tes pages jointes prennent ${m.ajout} pages à elles seules. Retire des annexes.`];
    const trop = m.haut - place; let reste = trop + .1; const L = [];
    const T = [['la partie 3', nd, m.parts[3], DESCRIPTION, D.description], ['la partie 4', nr, m.parts[4], REFLEXION, D.reflexion]].sort((a, b) => b[1] - a[1]);
    for (const [nom, n, h, Q, o] of T) { const libre = Math.max(0, n - MIN); if (reste <= 0 || !libre || !h) continue; const w = Math.min(libre, Math.ceil(reste * n / h / 10) * 10); reste -= w * h / n; const [, titre] = Q.reduce((a, b) => mots(o[b[0]]) > mots(o[a[0]]) ? b : a); L.push(`Retire environ ${w} mots dans ${nom}. Commence par « ${titre} », ta réponse la plus longue.`); }
    if (reste > .02) L.push(m.ajout ? 'Réduis aussi tes annexes et tes tableaux.' : 'Raccourcis aussi tes tableaux : une ou deux lignes par case suffisent.'); return L;
  }
  const manques = () => D.pfmp.flatMap((x, i) => { const L = [['annee', 'classe'], ['debut', 'premier jour'], ['fin', 'dernier jour'], ['organisation', 'type d’entreprise'], ['activites', 'activités']].filter(([k]) => !(x[k] || '').trim()).map(([, t]) => t); return L.length ? [`PFMP ${i + 1} (${L.join(', ')})`] : []; });
  function verifier() {
    const nd = total(D.description, DESCRIPTION), nr = total(D.reflexion, REFLEXION), m = mesure(), pg = m.total, vides = manques(), noms = nomsTrouves(), sans = D.pfmp.map((_, i) => 'PFMP ' + (i + 1)).filter(n => !D.situations.some(s => s.pfmp === n && (s.situation || '').trim()));
    const L = [[D.pfmp.length > 0, D.pfmp.length ? `${D.pfmp.length} PFMP dans le tableau.` : 'Ajoute tes PFMP dans la partie 1.'],
      ...(D.pfmp.length ? [[!vides.length, vides.length ? `Cases vides à remplir avant de reporter : ${vides.join(' ; ')}.` : 'Toutes les cases du tableau des PFMP sont remplies.']] : []),
      [D.pfmp.length > 0 && !sans.length, !D.pfmp.length ? 'Les situations observées viendront ensuite.' : sans.length ? `Situation observée à ajouter pour : ${sans.join(', ')}.` : 'Chaque PFMP a une situation observée.'],
      [nd >= MIN, `Situation à risque : ${nd} mots sur ${MIN} au minimum.`], [nr >= MIN, `Écrit sur les protocoles : ${nr} mots sur ${MIN} au minimum.`],
      [pg <= PAGES_MAX, (pg <= PAGES_MAX ? `Environ ${pg} page(s) sur ${PAGES_MAX} au maximum.` : `Environ ${pg} pages : il faut raccourcir, la limite est ${PAGES_MAX}.`) + (m.ajout ? ` Dont ${m.ajout} page(s) jointe(s).` : '') + (pg === PAGES_MAX ? ' C’est juste : vérifie le nombre de pages dans l’aperçu avant d’imprimer.' : ''), pg > PAGES_MAX ? raccourcir(m, nd, nr) : []],
      [!noms.length, noms.length ? `Nom à remplacer : ${noms.join(', ')}.` : 'Aucun nom de ton carnet trouvé. Relis quand même ton texte.']];
    by('controle').replaceChildren(...L.map(([ok, t, plus]) => { const li = el('li', (ok ? '✓ ' : 'À faire · ') + t, ok ? 'ok' : ''); if (plus?.length) { const u = el('ul'); u.append(...plus.map(x => el('li', x, 'conseil'))); li.append(u); } return li; }));
    by('trop').hidden = pg <= PAGES_MAX; by('trop').textContent = `Ton dossier fait environ ${pg} pages. Tu peux l’imprimer pour le relire, mais raccourcis-le avant de le rendre.`;
  }
  const guide = (hote, o, Q) => hote.replaceChildren(...Q.map(([k, t, aide]) => { const l = el('label', t), a = el('textarea'); l.append(el('small', aide), a); a.rows = 4; a.value = o[k] || ''; a.readOnly = !!exemple; a.oninput = () => { o[k] = a.value; change(); }; return l; }));
  function dessiner() {
    P.fiches(by('pfmp'), D.pfmp, PFMP, { ajouter: 'Ajouter une PFMP', titre: (x, i) => `PFMP ${i + 1}${x.annee ? ' · ' + x.annee : ''}`, neuf: { annee: '' }, change });
    P.fiches(by('situations'), D.situations, SITU, { ajouter: 'Ajouter une situation observée', titre: (x, i) => 'Situation ' + (i + 1), neuf: { pfmp: '', theme: '' }, change });
    for (const [id, k] of [['mode', 'mode'], ['modele', 'modele'], ['annexes', 'annexes']]) { by(id).value = D.rendu[k]; by(id).disabled = !!exemple; } by('zoneModele').hidden = !national();
    guide(by('description'), D.description, DESCRIPTION); guide(by('reflexion'), D.reflexion, REFLEXION);
    if (exemple) for (const z of [by('pfmp'), by('situations')]) { z.querySelectorAll('input,select,textarea').forEach(x => x.disabled = true); z.querySelectorAll('.pfmp-outils').forEach(x => x.remove()); }
    by('bandeau').hidden = !exemple; by('zoneReprise').hidden = !!exemple; by('bandeauTitre').textContent = exemple ? `Exemple fictif · ${exemple}.` : ''; compter(); verifier();
  }
  function reprendre() {
    const c = carnet(), t = x => typeof x === 'string' ? x.trim() : ''; let n = 0;
    const sources = [...c.mon.filter(p => p.fiche && Object.values(p.fiche).some(t)).map(p => ({ nom: t(p.fiche.entreprise), debut: t(p.fiche.debut), fin: t(p.fiche.fin), type: t(p.fiche.activite), service: t(p.fiche.service), activites: liste(p.journal).map(j => t(j.activite)).filter(Boolean) })),
      ...c.suivi.map(p => ({ nom: t(p.entreprise), debut: t(p.debut), fin: t(p.fin), type: '', service: t(p.service), activites: [] }))].sort((a, b) => a.debut.localeCompare(b.debut)), vus = {}, noms = nomsReels();
    const cacher = x => noms.reduce((s, nom) => s.replace(new RegExp(echappe(nom), 'giu'), 'l’entreprise'), x);
    for (const s of sources) {
      const cle = s.nom.toLowerCase(); if (!(cle in vus)) vus[cle] = 'Entreprise ' + String.fromCharCode(65 + Object.keys(vus).length);
      if (D.pfmp.some(p => s.debut ? p.debut === s.debut : p.organisation?.startsWith(vus[cle]))) continue;
      D.pfmp.push({ annee: '', debut: s.debut, fin: s.fin, organisation: vus[cle] + (s.type ? ' · ' + cacher(s.type) : ''), service: cacher(s.service), activites: cacher([...new Set(s.activites)].slice(0, 6).join('\n')) }); n++;
    }
    if (n) { change(); dessiner(); } by('info').textContent = n ? `${n} PFMP reprise(s), sans le nom de l’entreprise. Choisis la classe, puis vérifie chaque ligne.` : 'Rien de nouveau à reprendre dans ton carnet.';
  }
  by('mode').onchange = () => { D.rendu.mode = by('mode').value; by('zoneModele').hidden = !national(); change(); };
  for (const k of ['modele', 'annexes']) { by(k).oninput = () => { D.rendu[k] = nb(by(k).value); change(); }; by(k).onchange = () => { by(k).value = D.rendu[k]; }; }
  /* Report sur le modèle national : le tableau est copié avec sa mise en forme, à coller dans Word, LibreOffice ou Google Docs. */
  async function copier(nom, cols, L) {
    if (!L.length) { by('copie').textContent = 'Ce tableau est encore vide.'; return; }
    const net = x => String(x || '').replace(/\s*\n\s*/g, ' · ').replace(/\t/g, ' '), t = [cols, ...L].map(l => l.map(net).join('\t')).join('\n'), html = P.tableau(cols, L); html.border = '1'; html.querySelectorAll('td,th').forEach(c => { c.innerHTML = c.innerHTML.replace(/\n/g, '<br>'); });
    try { await navigator.clipboard.write([new ClipboardItem({ 'text/plain': new Blob([t], { type: 'text/plain' }), 'text/html': new Blob([html.outerHTML], { type: 'text/html' }) })]); by('copie').textContent = `${nom} copié (brouillon). Ouvre le modèle du lycée, colle-le à côté, puis reporte chaque case.`; }
    catch { by('copie').textContent = 'Copie impossible sur cet appareil. Imprime le dossier et recopie le tableau.'; }
  }
  by('copier1').onclick = () => copier('Tableau des PFMP', T1, lignesPfmp()); by('copier2').onclick = () => copier('Tableau des situations', T2, lignesSitu());
  by('reprise').onclick = reprendre;
  by('pdf').onclick = () => P.imprimer(exemple ? 'Exemple-dossier-prevention' : 'Dossier-prevention-E31', blocs());
  for (const x of window.GATL_EXEMPLES_PREVENTION || []) by('exemples').append(P.bouton('Voir l’exemple ' + x.nom, () => { exemple = x.nom; D = normal(structuredClone(x)); dessiner(); by('bandeau').scrollIntoView(); by('retour').focus({ preventScroll: true }); }));
  by('retour').onclick = () => { exemple = null; D = mien; dessiner(); by('exemples').querySelector('button').focus(); };
  window.GATLPrevention = { mots, pages }; dessiner();
})();
