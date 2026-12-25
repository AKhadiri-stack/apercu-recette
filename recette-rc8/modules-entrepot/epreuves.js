'use strict';
/* Entraînement aux épreuves du bac pro Métiers de la logistique : E21 (équipe), E22 (écrit), E32 (QCM).
   Brouillon et résultats gardés dans le navigateur : le serveur ne connaît pas encore ce module.
   Le minuteur informe, il ne bloque jamais. Les écrits sont appréciés par le professeur, jamais notés ici. */
(() => {
  const U = new URLSearchParams(location.search), app = document.getElementById('app'), F = window.GATLFeuille;
  const el = (t, x, c) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; }, mettre = (e, ...x) => { e.append(...x.filter(y => y != null)); return e; };
  const bouton = (t, f, c) => { const b = el('button', t, c); b.type = 'button'; b.onclick = f; return b; }, liste = L => mettre(el('ul'), ...L.map(x => el('li', x)));
  const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, garder = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const fr = x => String(Math.round(x * 100) / 100).replace('.', ',');
  const SITES = { chateau: 'Château d’Épluches', noroit: 'Noroît' }; let site = SITES[U.get('site')] ? U.get('site') : lire('gatl-situations-site', 'chateau'); if (!SITES[site]) site = 'chateau';
  const D = () => window.GATL_EPREUVES(site), cle = x => `gatl-epreuves:${site}:${x}`;
  const professeur = (() => { try { return !!JSON.parse(sessionStorage.getItem('rc79-live-gatl-session-professeur') || 'null')?.access_token; } catch { return false; } })();
  let tic = 0; const quitter = () => { clearInterval(tic); tic = 0; scrollTo(0, 0); };
  const confirmer = (hote, texte, oui, f) => { const z = mettre(el('div', null, 'faux'), el('p', texte), mettre(el('div', null, 'barre'), bouton(oui, f), bouton('Annuler', () => z.remove(), 'second'))); z.setAttribute('role', 'alert'); hote.querySelector('[role=alert]')?.remove(); hote.append(z); z.querySelector('button').focus(); };

  /* ---------- réponses ---------- */
  const nombre = t => { const x = String(t ?? '').trim().replace(/[\s\u202f\u00a0]/g, '').replace(',', '.'); return /^-?\d+(\.\d+)?$/.test(x) ? Number(x) : null; };
  function part(q, r) {
    if (r == null || r === '') return 0;
    if (q.t === 'nombre') return nombre(r) != null && Math.abs(nombre(r) - q.b) < .006 ? 1 : 0;
    if (q.t === 'multi') return Math.max(0, (r.filter(x => q.b.includes(x)).length - r.filter(x => !q.b.includes(x)).length) / q.b.length);
    return q.t === 'choix' && r === q.b ? 1 : 0;
  }
  const bonne = q => q.t === 'nombre' ? `${fr(q.b)} ${q.u}` : [].concat(q.b).map(i => q.o[i]).join(' ; ');
  const dite = (q, r) => r == null || r === '' || r.length === 0 ? '' : q.t === 'choix' ? q.o[r] : q.t === 'multi' ? r.map(i => q.o[i]).join(' ; ') : q.t === 'nombre' ? `${r} ${q.u}` : r;
  /* Question : écrit dans R[k] à chaque saisie. fini = correction affichée. */
  function champ(q, R, k, sauver, fini, num) {
    const fs = el('fieldset'), change = v => { R[k] = v; sauver(); }; fs.append(el('legend', `${num ? num + '. ' : ''}${q.l}${q.p ? ` (${q.p} point${q.p > 1 ? 's' : ''})` : ''}`));
    if (q.t === 'choix' || q.t === 'multi') { const L = q.o.map((o, i) => { const n = el('input'); n.type = q.t === 'choix' ? 'radio' : 'checkbox'; n.name = 'q' + k; n.checked = [].concat(R[k] ?? []).includes(i); n.onchange = () => change(q.t === 'choix' ? i : L.map((x, j) => x.checked ? j : -1).filter(j => j >= 0)); fs.append(mettre(el('label', null, 'opt'), n, el('span', o))); return n; }); if (q.t === 'multi') fs.firstChild.append(' (plusieurs réponses)'); }
    if (q.t === 'nombre') { const n = el('input'); n.type = 'text'; n.inputMode = 'decimal'; n.autocomplete = 'off'; n.value = R[k] ?? ''; n.setAttribute('aria-label', `${q.l} Réponse en ${q.u}`); n.oninput = () => change(n.value); fs.append(mettre(el('p'), n, ' ' + q.u)); }
    if (q.t === 'texte') { const n = el('textarea'); n.rows = 7; n.value = R[k] ?? ''; n.setAttribute('aria-label', q.l); n.oninput = () => change(n.value); fs.append(n); }
    fs.querySelectorAll('input,textarea').forEach(n => { n.disabled = fini; });
    if (fini) { const p = part(q, R[k]); fs.append(q.t === 'texte' ? mettre(el('div', null, 'juste'), el('b', 'Ton professeur regardera :'), liste(q.attendu)) : mettre(el('div', null, p === 1 ? 'juste' : 'faux'), el('b', p === 1 ? 'Exact. ' : p > 0 ? 'En partie. ' : 'À revoir. '), q.pourquoi, p < 1 ? el('p', 'Réponse attendue : ' + bonne(q)) : null)); }
    return fs;
  }
  function tableau(cols, rows) { const t = el('table'); t.append(mettre(el('thead'), mettre(el('tr'), ...cols.map(c => { const h = el('th', c); h.scope = 'col'; return h; }))), mettre(el('tbody'), ...rows.map(r => mettre(el('tr'), ...r.map(c => el('td', c)))))); return mettre(el('div', null, 'tab'), t); }
  const documents = (L, ouvert) => L.map(d => { const x = mettre(el('details', null, 'workDoc'), el('summary', d.titre), d.texte ? el('pre', d.texte) : null, d.cols ? tableau(d.cols, d.rows) : null); x.open = !!ouvert; return x; });
  const pourFeuille = L => L.map(d => ({ title: d.titre, text: d.texte, columns: d.cols, rows: d.rows }));

  /* ---------- minuteur : e.t = { reste, depuis } en secondes ---------- */
  const reste = t => t.reste - (t.depuis ? (Date.now() - t.depuis) / 1000 : 0), minutes = s => { const a = Math.abs(Math.round(s)), h = Math.floor(a / 3600), m = Math.floor(a % 3600 / 60), x = String(a % 60).padStart(2, '0'); return (s < 0 ? '+' : '') + (h ? `${h} h ${String(m).padStart(2, '0')} min ${x}` : `${m} min ${x} s`); };
  function minuteur(e, sauver, nom, chaque) {
    const z = el('div', null, 'temps'), b = el('b'), info = el('span'), p = bouton('', () => { const r = reste(e.t); e.t = e.t.depuis ? { reste: r } : { reste: r, depuis: Date.now() }; sauver(); peindre(); }, 'second'); z.setAttribute('role', 'timer');
    const peindre = () => { const r = reste(e.t); b.textContent = r >= 0 ? minutes(r) : 'Temps dépassé de ' + minutes(r).slice(1); info.textContent = r < 0 ? 'Le jour de l’épreuve, tu devrais t’arrêter. Ici, tu peux finir.' : ''; p.textContent = e.t.depuis ? 'Pause' : 'Reprendre'; chaque?.(r); };
    z.append(el('span', nom), b, p, info); peindre(); clearInterval(tic); tic = setInterval(() => z.isConnected ? peindre() : clearInterval(tic), 1000); return z;
  }
  const lancer = (min, tiers) => ({ reste: Math.round(min * 60 * (tiers ? 4 / 3 : 1)), depuis: Date.now() });
  function caseTiers() { const n = el('input'); n.type = 'checkbox'; n.checked = lire('gatl-epreuves:tiers', false); n.onchange = () => garder('gatl-epreuves:tiers', n.checked); return mettre(el('label', null, 'opt'), n, el('span', 'Tiers temps : un tiers de temps en plus')); }
  const tiers = () => !!lire('gatl-epreuves:tiers', false);

  /* ---------- accueil ---------- */
  function accueil() {
    quitter(); history.replaceState(null, '', location.pathname + '?site=' + site); const d = D(), etat = x => { const e = lire(cle(x), null); return !e ? '' : e.rendu ? 'Terminé' : 'En cours'; };
    const carteEp = (titre, forme, texte, x, ...b) => mettre(el('article', null, 'carte'), el('h2', titre), el('p', forme, 'doux'), el('p', texte), etat(x) ? el('p', etat(x)) : null, mettre(el('div', null, 'barre'), ...b));
    const choix = mettre(el('div', null, 'barre'), ...Object.entries(SITES).map(([k, t]) => { const b = bouton(t, () => { site = k; garder('gatl-situations-site', k); accueil(); }, 'second'); b.setAttribute('aria-pressed', k === site); return b; }));
    app.replaceChildren(mettre(el('section', null, 'carte'), el('h1', 'Entraînement aux épreuves'), el('p', 'Bac pro Métiers de la logistique. Ces sujets fictifs reprennent la durée et la forme des épreuves. Ils ne remplacent pas un sujet officiel.'), el('h3', 'Mon entreprise'), choix, caseTiers()),
      mettre(el('div', null, 'liste'),
        carteEp(d.E21.titre, 'Pratique · 1 h 40 · équipe de 4 à 6', '10 min pour lire seul, 1 h en équipe avec trois aléas, puis 30 min pour écrire ton compte rendu.', 'e21', bouton(etat('e21') ? 'Ouvrir E21' : 'Commencer E21', e21), professeur ? bouton('Fiche professeur E21', ficheE21, 'second') : null),
        carteEp(d.E22.titre, 'Écrit · 3 h · quatre dossiers indépendants', 'Fais tout le sujet, ou un seul dossier de 40 à 50 min.', 'e22', bouton(etat('e22') ? 'Ouvrir E22' : 'Commencer E22', () => e22()), professeur ? bouton('Corrigé E22', corrigeE22, 'second') : null),
        carteEp('E32 · QCM conduite en sécurité', 'QCM · 100 questions · deux parties de 1 h 15', 'La conduite se passe en atelier : ce QCM prépare seulement la partie théorique. Il faut au moins 12 sur 20.', 'qcm1', bouton('Partie 1', () => qcm('qcm1')), bouton('Partie 2', () => qcm('qcm2')), bouton('20 questions rapides', () => qcm('court'), 'second'))),
      resultatQcm() || '', mettre(el('p'), Object.assign(el('a', 'Retour aux modules'), { href: 'index.html' })));
  }
  function resultatQcm() { const a = lire(cle('qcm1'), null), b = lire(cle('qcm2'), null); if (!a?.rendu || !b?.rendu) return null; const s = a.score + b.score, n = noteQcm(s); return mettre(el('section', null, 'carte'), el('h2', `QCM complet : ${fr(n)} / 20`), el('p', `${s} bonnes réponses sur 100. ${n >= 12 ? 'Le seuil de 12 est atteint.' : 'Le seuil de 12 n’est pas encore atteint : relis tes erreurs et recommence.'}`)); }
  const noteQcm = s => Math.ceil(s / 5 * 2) / 2;            // score sur 100 divisé par 5, arrondi au demi-point supérieur

  /* ---------- E21 ---------- */
  function e21() {
    quitter(); const s = D().E21, k = cle('e21'), e = lire(k, null) || { phase: 'role', R: {}, decisions: {}, cr: {}, auto: {}, vus: 0 }, sauver = () => garder(k, e); history.replaceState(null, '', `${location.pathname}?site=${site}&epreuve=e21`);
    const tete = sous => mettre(el('section', null, 'carte'), el('h1', s.titre), el('p', s.contexte), sous ? el('p', sous) : null, mettre(el('div', null, 'barre'), bouton('Toutes les épreuves', accueil, 'second')));
    const role = () => s.roles[e.role], carteRole = () => mettre(el('section', null, 'carte'), el('h2', 'Mon poste : ' + role()[0]), el('p', role()[1]), liste(role()[2]));
    const suite = (texte, f) => { const z = mettre(el('section', null, 'carte'), mettre(el('div', null, 'barre'), bouton(texte, () => f(z)))); return z; };
    if (e.phase === 'role') return app.replaceChildren(tete('Choisis ton poste avec ton équipe. À quatre, regroupez Expédition et Transport, puis Contrôle et Retours.'), mettre(el('div', null, 'liste'), ...s.roles.map((r, i) => mettre(el('article', null, 'carte'), el('h2', r[0]), el('p', r[1]), mettre(el('div', null, 'barre'), bouton('Prendre ce poste : ' + r[0], () => { e.role = i; e.phase = 'lecture'; e.t = lancer(10, tiers()); sauver(); e21(); }))))));
    if (e.phase === 'lecture') return app.replaceChildren(minuteur(e, sauver, 'Lecture seul'), tete('Lis en silence. Repère ce qui concerne ton poste.'), carteRole(), mettre(el('section', null, 'carte'), el('h2', 'Documents'), ...documents(s.docs, true)), suite('Passer au travail en équipe', () => { e.phase = 'equipe'; e.t = lancer(60, tiers()); e.total = e.t.reste; sauver(); e21(); }));
    if (e.phase === 'equipe') {
      const zone = mettre(el('section', null, 'carte'), el('h2', 'Aléas')); zone.setAttribute('aria-live', 'polite'); const attente = el('p', 'Des imprévus vont arriver. Continuez le travail.'); zone.append(attente);
      const montrer = n => { while (zone.querySelectorAll('.alea').length < n) { const i = zone.querySelectorAll('.alea').length, a = s.aleas[i], t = el('textarea'); t.rows = 3; t.value = e.decisions[i] ?? ''; t.setAttribute('aria-label', 'Décision de l’équipe, aléa ' + (i + 1)); t.oninput = () => { e.decisions[i] = t.value; sauver(); }; zone.append(mettre(el('div', null, 'faux alea'), el('b', `Aléa ${i + 1} · ${a.titre}. `), a.texte, el('p', 'Que décidez-vous ? Qui le fait ? Pourquoi ?'), t)); } attente.hidden = n > 0; suivant.hidden = n >= s.aleas.length; };
      const suivant = bouton('Recevoir l’aléa suivant maintenant', () => { e.vus = Math.min(s.aleas.length, e.vus + 1); sauver(); montrer(e.vus); }, 'second');
      const suivi = r => { const fait = (e.total - r) / e.total * 60, n = s.aleas.filter(a => fait >= a.min).length; if (n > e.vus) { e.vus = n; sauver(); } montrer(e.vus); };
      const m = minuteur(e, sauver, 'Travail en équipe', suivi);
      return app.replaceChildren(m, tete('Faites le travail en atelier. Notez ici vos vérifications et vos décisions.'), carteRole(), mettre(zone, suivant), mettre(el('section', null, 'carte'), el('h2', 'Documents'), ...documents(s.docs)), mettre(el('section', null, 'carte'), el('h2', 'Vérifications de l’équipe'), el('p', 'La correction vient à la fin.', 'doux'), ...s.q.map((q, i) => champ(q, e.R, i, sauver, false, i + 1))),
        suite('Passer au compte rendu individuel', z => confirmer(z, 'Tu ne pourras plus changer les vérifications ni les décisions.', 'Passer au compte rendu', () => { e.phase = 'ecrit'; e.t = lancer(30, tiers()); sauver(); e21(); })));
    }
    if (e.phase === 'ecrit') return app.replaceChildren(minuteur(e, sauver, 'Compte rendu seul'), tete('Écris seul, avec tes mots.'), mettre(el('section', null, 'carte'), ...s.compteRendu.map(([t, aide, n], i) => { const x = el('textarea'); x.rows = n + 1; x.value = e.cr[i] ?? ''; x.setAttribute('aria-label', t); x.oninput = () => { e.cr[i] = x.value; sauver(); }; return mettre(el('div'), el('h2', t), el('p', aide), x); })), mettre(el('section', null, 'carte'), el('h2', 'Documents'), ...documents(s.docs)),
      suite('Rendre mon compte rendu', z => confirmer(z, 'Tu verras ensuite la correction des vérifications.', 'Rendre', () => { e.phase = 'bilan'; e.rendu = Date.now(); delete e.t; sauver(); e21(); })));
    const ok = s.q.filter((q, i) => part(q, e.R[i]) === 1).length, NIV = ['À travailler', 'En cours', 'Réussi', 'Très bien réussi'];
    app.replaceChildren(tete(`Poste : ${role()[0]}`), mettre(el('section', null, 'carte'), el('h2', `Vérifications : ${ok} justes sur ${s.q.length}`), el('p', 'Ce n’est pas une note. Le jour de l’épreuve, deux évaluateurs observent ton travail et lisent ton compte rendu.'), ...s.q.map((q, i) => champ(q, e.R, i, sauver, true, i + 1))),
      mettre(el('section', null, 'carte'), el('h2', 'Les aléas : ce qu’on pouvait faire'), ...s.aleas.map((a, i) => mettre(el('div'), el('h3', a.titre + '. ' + a.texte), el('p', 'Votre décision : ' + (e.decisions[i]?.trim() || 'non écrite')), liste(a.attendu)))),
      mettre(el('section', null, 'carte'), el('h2', 'Je m’évalue'), ...s.criteres.map((c, i) => { const x = el('select'); x.append(new Option('Choisir', '')); NIV.forEach((n, j) => x.append(new Option(n, j))); x.value = e.auto[i] ?? ''; x.setAttribute('aria-label', c); x.onchange = () => { e.auto[i] = x.value; sauver(); }; return mettre(el('p'), c + ' ', x); })),
      fin(k, () => F.ouvrir(F.page({ titre: s.titre, sousTitre: `${D().entreprise} · Poste : ${role()[0]}`, parties: [{ titre: 'Compte rendu', intro: [{ text: s.contexte }], questions: s.compteRendu.map(([t], i) => ({ q: { type: 'long', label: t }, reponse: e.cr[i] || '(non rempli)' })) }, { titre: 'Décisions et vérifications', questions: [...s.aleas.map((a, i) => ({ q: { type: 'long', label: `Aléa : ${a.texte}` }, reponse: e.decisions[i] || '(non rempli)' })), ...s.q.map((q, i) => ({ q: { type: 'long', label: q.l }, reponse: dite(q, e.R[i]) || '(non rempli)' })), ...s.criteres.map((c, i) => ({ q: { type: 'long', label: 'Je m’évalue : ' + c }, reponse: NIV[e.auto[i]] || '(non rempli)' }))] }] })), e21));
  }
  function fin(k, imprimer, refaire) { const z = mettre(el('section', null, 'carte'), mettre(el('div', null, 'barre'), bouton('Imprimer / PDF', imprimer), bouton('Recommencer', () => confirmer(z, 'Tes réponses seront effacées. Imprime-les avant si tu veux les garder.', 'Effacer et recommencer', () => { localStorage.removeItem(k); refaire(); }), 'second'), bouton('Toutes les épreuves', accueil, 'second'))); return z; }

  /* ---------- E22 ---------- */
  function e22() {
    quitter(); const s = D().E22, k = cle('e22'), e = lire(k, null) || { R: {}, choix: null }, sauver = () => garder(k, e); history.replaceState(null, '', `${location.pathname}?site=${site}&epreuve=e22`);
    const tete = mettre(el('section', null, 'carte'), el('h1', s.titre), el('p', s.contexte), mettre(el('div', null, 'barre'), bouton('Toutes les épreuves', accueil, 'second')));
    if (!e.choix) { const go = (L, m) => () => { e.choix = L; e.t = lancer(m, tiers()); sauver(); e22(); };
      return app.replaceChildren(tete, mettre(el('div', null, 'liste'), mettre(el('article', null, 'carte'), el('h2', 'Sujet complet'), el('p', '3 heures, quatre dossiers. Barème : 20 points.'), mettre(el('div', null, 'barre'), bouton('Commencer le sujet complet', go([0, 1, 2, 3], 180)))), ...s.dossiers.map((d, i) => mettre(el('article', null, 'carte'), el('h2', `Dossier ${i + 1}`), el('p', d.titre), el('p', `${d.min} min · ${d.codes.join(', ')} · 5 points`, 'doux'), mettre(el('div', null, 'barre'), bouton(`Faire le dossier ${i + 1} seul`, go([i], d.min), 'second')))))); }
    const cartes = e.choix.map(i => { const d = s.dossiers[i], c = mettre(el('section', null, 'carte'), el('h2', `Dossier ${i + 1} · ${d.titre}`), el('p', d.situation), el('p', 'Documents utiles : ' + d.base.map(b => s.base[b].titre.split(' · ')[0]).join(', '), 'doux'), ...documents(d.base.map(b => s.base[b])), ...d.q.map((q, j) => champ(q, e.R, i + '-' + j, sauver, !!e.rendu, j + 1))); c.id = 'dossier' + (i + 1); return c; });
    const Q = e.choix.flatMap(i => s.dossiers[i].q.map((q, j) => [q, i + '-' + j])), auto = Q.filter(([q]) => q.t !== 'texte');
    if (!e.rendu) { const z = mettre(el('section', null, 'carte'), mettre(el('div', null, 'barre'), bouton('Rendre ma copie', () => { const vides = Q.filter(([, c]) => e.R[c] == null || !String(e.R[c]).trim()).length; confirmer(z, vides ? `Il reste ${vides} question(s) sans réponse.` : 'Toutes les questions ont une réponse.', 'Rendre', () => { e.rendu = Date.now(); delete e.t; sauver(); e22(); }); })));
      return app.replaceChildren(minuteur(e, sauver, 'E22'), tete, ...cartes, z); }
    const max = auto.reduce((t, [q]) => t + q.p, 0), n = auto.reduce((t, [q, c]) => t + part(q, e.R[c]) * q.p, 0), ecrit = Q.filter(([q]) => q.t === 'texte').reduce((t, [q]) => t + q.p, 0);
    app.replaceChildren(tete, mettre(el('section', null, 'carte'), el('h2', `Questions corrigées ici : ${fr(n)} / ${max}`), el('p', `Écrits : ${ecrit} points à donner par ton professeur.`)), ...cartes,
      fin(k, () => F.ouvrir(F.page({ titre: s.titre, bareme: e.choix.length * 5, sousTitre: D().entreprise, parties: e.choix.map(i => ({ titre: `Dossier ${i + 1} · ${s.dossiers[i].titre}`, intro: [{ text: s.dossiers[i].situation }], documents: pourFeuille(s.dossiers[i].base.map(b => s.base[b])), questions: s.dossiers[i].q.map((q, j) => ({ q: { type: 'long', label: q.l }, points: q.p, reponse: dite(q, e.R[i + '-' + j]) || '(sans réponse)' })) })) })), e22));
  }

  /* ---------- E32 ---------- */
  const melanger = (L, g) => { const r = [...L]; let x = g; for (let i = r.length - 1; i > 0; i--) { x = (x * 1103515245 + 12345) % 2147483648; const j = Math.floor(x / 2147483648 * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  function qcm(nom) {
    quitter(); const P = window.GATL_QCM(site), k = cle(nom), tout = [...P[0].map(q => ({ ...q, id: '1' + q.id })), ...P[1].map(q => ({ ...q, id: '2' + q.id }))]; let e = lire(k, null); history.replaceState(null, '', `${location.pathname}?site=${site}&epreuve=${nom}`);
    if (!e) { const g = 1 + Math.floor(Math.random() * 1e6), base = nom === 'qcm1' ? tout.slice(0, 50) : nom === 'qcm2' ? tout.slice(50) : [...melanger(tout.slice(0, 40), g).slice(0, 8), ...melanger(tout.slice(40, 50), g).slice(0, 2), ...melanger(tout.slice(50), g).slice(0, 10)]; e = { g, L: (nom === 'qcm1' ? base : melanger(base, g + 7)).map(q => q.id), R: {}, i: 0, t: lancer(nom === 'court' ? 30 : 75, tiers()) }; garder(k, e); }
    const sauver = () => garder(k, e), Q = e.L.map(id => tout.find(q => q.id === id)), ordre = i => melanger([0, 1, 2], e.g + i * 31 + 3), titre = { qcm1: 'QCM partie 1 : connaissances, technologie, plaques', qcm2: 'QCM partie 2 : exploitation', court: 'QCM rapide' }[nom];
    const plaque = q => q.plaque ? mettre(el('div'), el('h3', 'Plaque de charge · ' + q.plaque.nom + ' (kg)'), tableau(['Hauteur', ...q.plaque.cg.map(c => c + ' mm')], q.plaque.h.map(([h, L]) => [fr(h / 1000) + ' m', ...L.map(x => String(x).replace(/\B(?=(\d{3})+$)/g, ' '))]))) : null;
    if (e.rendu) return bilanQcm(nom, k, e, Q, titre, plaque);
    const corps = el('section', null, 'carte'), nav = el('div', null, 'nav'), rendre = el('section', null, 'carte');
    const dessiner = focus => { const q = Q[e.i], fs = el('fieldset'); fs.style.borderTop = '0'; const l = el('legend', `Question ${e.i + 1} sur ${Q.length}. ${q.l}`); fs.append(l);
      ordre(e.i).forEach(o => { const n = el('input'); n.type = 'radio'; n.name = 'qcm'; n.checked = e.R[e.i] === o; n.onchange = () => { e.R[e.i] = o; sauver(); numeros(); }; fs.append(mettre(el('label', null, 'opt'), n, el('span', q.o[o]))); });
      corps.replaceChildren(...[el('p', q.theme, 'doux'), plaque(q), fs, mettre(el('div', null, 'barre'), e.i ? bouton('Précédente', () => { e.i--; sauver(); dessiner(1); }, 'second') : null, e.i < Q.length - 1 ? bouton('Suivante', () => { e.i++; sauver(); dessiner(1); }) : null)].filter(Boolean)); numeros(); if (focus) { l.tabIndex = -1; l.focus({ preventScroll: true }); } };
    const numeros = () => nav.replaceChildren(...Q.map((_, i) => { const b = bouton(i + 1, () => { e.i = i; sauver(); dessiner(1); corps.scrollIntoView({ block: 'start' }); }, i in e.R ? '' : 'vide'); b.setAttribute('aria-label', `Question ${i + 1}, ${i in e.R ? 'répondue' : 'sans réponse'}`); if (i === e.i) b.setAttribute('aria-pressed', 'true'); return b; }));
    const d = el('details'); d.append(el('summary', 'Toutes les questions'), nav); rendre.append(d, mettre(el('div', null, 'barre'), bouton('Rendre le QCM', () => { const v = Q.length - Object.keys(e.R).length; confirmer(rendre, v ? `Il reste ${v} question(s) sans réponse.` : 'Toutes les questions ont une réponse.', 'Rendre', () => { e.rendu = Date.now(); e.score = Q.filter((_, i) => e.R[i] === 0).length; delete e.t; sauver(); qcm(nom); }); })));
    app.replaceChildren(minuteur(e, sauver, titre), mettre(el('section', null, 'carte'), el('h1', titre), el('p', 'Une seule bonne réponse. Pas de point retiré si tu te trompes.'), mettre(el('div', null, 'barre'), bouton('Toutes les épreuves', accueil, 'second'))), corps, rendre); dessiner();
  }
  function bilanQcm(nom, k, e, Q, titre, plaque) {
    const themes = [...new Set(Q.map(q => q.theme))].map(t => { const I = Q.map((q, i) => q.theme === t ? i : -1).filter(i => i >= 0); return [t, `${I.filter(i => e.R[i] === 0).length} / ${I.length}`]; }), faux = Q.map((q, i) => [q, i]).filter(([, i]) => e.R[i] !== 0), seuil = e.score / Q.length >= .6;
    app.replaceChildren(mettre(el('section', null, 'carte'), el('h1', titre), el('h2', `${e.score} bonnes réponses sur ${Q.length}`), el('p', seuil ? 'Tu es au niveau attendu (12 sur 20) sur ce QCM.' : 'Tu n’es pas encore au niveau attendu (12 sur 20). Relis les explications, puis recommence.'), nom === 'court' ? null : el('p', 'La note sur 20 se calcule avec les deux parties.'), tableau(['Thème', 'Bonnes réponses'], themes), el('p', 'Ce résultat ne donne pas le droit de conduire.')), nom === 'court' ? '' : resultatQcm() || '',
      mettre(el('section', null, 'carte'), el('h2', faux.length ? 'À relire' : 'Bravo, tout est juste'), ...faux.map(([q, i]) => mettre(el('div', null, 'faux'), el('b', q.l), plaque(q), el('p', 'Ta réponse : ' + (i in e.R ? q.o[e.R[i]] : 'aucune')), el('p', 'Bonne réponse : ' + q.o[0]), el('p', q.pourquoi)))),
      fin(k, () => F.ouvrir(F.page({ titre, note: String(e.score), bareme: Q.length, sousTitre: D().entreprise, parties: [{ titre: 'Résultats par thème', documents: [{ title: 'Bonnes réponses', columns: ['Thème', 'Résultat'], rows: themes }], questions: faux.map(([q, i]) => ({ q: { type: 'long', label: q.l }, reponse: `Ma réponse : ${i in e.R ? q.o[e.R[i]] : 'aucune'}\nBonne réponse : ${q.o[0]}\n${q.pourquoi}` })) }] })), () => qcm(nom)));
  }

  /* ---------- professeur ---------- */
  function ficheE21() { const s = D().E21; F.ouvrir(F.page({ titre: 'Fiche professeur · ' + s.titre, sousTitre: D().entreprise, parties: [{ titre: 'Déroulé', intro: [{ text: `10 min de lecture seul, 60 min en équipe, 30 min d’écrit.\nÀ observer : ${s.criteres.join(' ; ')}.` }], documents: pourFeuille(s.docs), questions: s.aleas.map(a => ({ q: { type: 'long', label: `Aléa, ${a.min}e minute · ${a.texte}` }, reponse: 'Attendu :\n' + a.attendu.join('\n') })) }, { titre: 'Vérifications', questions: s.q.map(q => ({ q: { type: 'long', label: q.l }, reponse: `${bonne(q)}\n${q.pourquoi}` })) }] })); }
  function corrigeE22() { const s = D().E22; F.ouvrir(F.page({ titre: 'Corrigé · ' + s.titre, sousTitre: D().entreprise, parties: s.dossiers.map((d, i) => ({ titre: `Dossier ${i + 1} · ${d.titre}`, questions: d.q.map(q => ({ q: { type: 'long', label: q.l }, points: q.p, reponse: q.t === 'texte' ? 'Attendu :\n' + q.attendu.join('\n') : `${bonne(q)}\n${q.pourquoi}` })) })) })); }

  window.GATLEpreuves = { part, noteQcm };
  ({ e21, e22, qcm1: () => qcm('qcm1'), qcm2: () => qcm('qcm2'), court: () => qcm('court') }[U.get('epreuve')] || accueil)();
})();
