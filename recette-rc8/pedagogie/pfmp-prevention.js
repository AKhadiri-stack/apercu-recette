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
  const normal = d => ({ pfmp: liste(d.pfmp), situations: liste(d.situations), description: objet(d.description), reflexion: objet(d.reflexion) });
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
  function blocs() {
    const T = P.tableau, texte = (o, Q) => Q.filter(([k]) => (o[k] || '').trim()).map(([k]) => ['p', o[k].trim()]), rien = t => [['p', t]], h = t => ['h2', t];
    return [['h1', 'Dossier de prévention des risques et des dangers'], ['p', exemple ? 'Exemple fictif · ' + exemple : 'Nom et prénom : ........................................   Classe : ....................'], ['p', 'Baccalauréat professionnel Métiers de la logistique · Épreuve E31, situation 2'],
      h('1. Tableau récapitulatif des PFMP'), ...(D.pfmp.length ? [T(['PFMP', 'Dates', 'Entreprise et service', 'Activités'], D.pfmp.map((x, i) => [`PFMP ${i + 1}${x.annee ? '\n' + x.annee : ''}`, x.debut || x.fin ? `du ${P.jour(x.debut)}\nau ${P.jour(x.fin)}` : '', [x.organisation, x.service].filter(Boolean).join('\n'), x.activites]))] : rien('À compléter.')),
      h('2. Situations observées'), ...(D.situations.length ? [T(['PFMP', 'Thème', 'Situation observée'], D.situations.map(x => [x.pfmp, x.theme, x.situation]))] : rien('À compléter.')),
      h('3. Description d’une situation à risque'), ...(total(D.description, DESCRIPTION) ? texte(D.description, DESCRIPTION) : rien('À compléter.')),
      h('4. Écrit réflexif sur les protocoles'), ...(total(D.reflexion, REFLEXION) ? texte(D.reflexion, REFLEXION) : rien('À compléter.'))];
  }
  /* Nombre de pages : la feuille est mesurée hors écran à la largeur utile d'une page A4 (182 mm), avec 5 % de marge pour les coupures. */
  function pages() {
    const f = el('div', null, 'pfmp-feuille'); f.style.cssText = 'display:block;position:absolute;left:-9999px;top:0;width:182mm;font:11pt/1.45 "Segoe UI",Arial,sans-serif;visibility:hidden'; f.setAttribute('aria-hidden', 'true');
    for (const b of blocs()) f.append(b instanceof Node ? b : el(...b));
    f.querySelectorAll('p').forEach(x => x.style.cssText = 'margin:0 0 2mm;white-space:pre-wrap;overflow-wrap:anywhere'); f.querySelectorAll('h1').forEach(x => x.style.cssText = 'font-size:19pt;margin:0 0 2mm'); f.querySelectorAll('h2').forEach(x => x.style.cssText = 'font-size:12.5pt;margin:5mm 0 1.5mm;padding-bottom:1mm');
    f.querySelectorAll('table').forEach(x => x.style.cssText = 'width:100%;table-layout:fixed;border-collapse:collapse;font-size:9.5pt;margin:0 0 3mm'); f.querySelectorAll('td,th').forEach(x => x.style.cssText = 'border:1px solid;padding:1.5mm 2mm;white-space:pre-wrap;overflow-wrap:break-word');
    document.body.append(f); const mm = f.getBoundingClientRect().width / 182, n = Math.max(1, Math.ceil(f.getBoundingClientRect().height * 1.05 / mm / 269)); f.remove(); return n;
  }
  function verifier() {
    const nd = total(D.description, DESCRIPTION), nr = total(D.reflexion, REFLEXION), pg = pages(), noms = nomsTrouves(), sans = D.pfmp.map((_, i) => 'PFMP ' + (i + 1)).filter(n => !D.situations.some(s => s.pfmp === n && (s.situation || '').trim()));
    const L = [[D.pfmp.length > 0, D.pfmp.length ? `${D.pfmp.length} PFMP dans le tableau.` : 'Ajoute tes PFMP dans la partie 1.'],
      [D.pfmp.length > 0 && !sans.length, !D.pfmp.length ? 'Les situations observées viendront ensuite.' : sans.length ? `Situation observée à ajouter pour : ${sans.join(', ')}.` : 'Chaque PFMP a une situation observée.'],
      [nd >= MIN, `Situation à risque : ${nd} mots sur ${MIN} au minimum.`], [nr >= MIN, `Écrit sur les protocoles : ${nr} mots sur ${MIN} au minimum.`],
      [pg <= PAGES_MAX, pg <= PAGES_MAX ? `Environ ${pg} page(s) sur ${PAGES_MAX} au maximum.` : `Environ ${pg} pages : il faut raccourcir, la limite est ${PAGES_MAX}.`],
      [!noms.length, noms.length ? `Nom à remplacer : ${noms.join(', ')}.` : 'Aucun nom de ton carnet trouvé. Relis quand même ton texte.']];
    by('controle').replaceChildren(...L.map(([ok, t]) => el('li', (ok ? '✓ ' : 'À faire · ') + t, ok ? 'ok' : '')));
  }
  const guide = (hote, o, Q) => hote.replaceChildren(...Q.map(([k, t, aide]) => { const l = el('label', t), a = el('textarea'); l.append(el('small', aide), a); a.rows = 4; a.value = o[k] || ''; a.readOnly = !!exemple; a.oninput = () => { o[k] = a.value; change(); }; return l; }));
  function dessiner() {
    P.fiches(by('pfmp'), D.pfmp, PFMP, { ajouter: 'Ajouter une PFMP', titre: (x, i) => `PFMP ${i + 1}${x.annee ? ' · ' + x.annee : ''}`, neuf: { annee: '' }, change });
    P.fiches(by('situations'), D.situations, SITU, { ajouter: 'Ajouter une situation observée', titre: (x, i) => 'Situation ' + (i + 1), neuf: { pfmp: '', theme: '' }, change });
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
  by('reprise').onclick = reprendre;
  by('pdf').onclick = () => P.imprimer(exemple ? 'Exemple-dossier-prevention' : 'Dossier-prevention-E31', blocs());
  for (const x of window.GATL_EXEMPLES_PREVENTION || []) by('exemples').append(P.bouton('Voir l’exemple ' + x.nom, () => { exemple = x.nom; D = normal(structuredClone(x)); dessiner(); by('bandeau').scrollIntoView(); by('retour').focus({ preventScroll: true }); }));
  by('retour').onclick = () => { exemple = null; D = mien; dessiner(); by('exemples').querySelector('button').focus(); };
  window.GATLPrevention = { mots, pages }; dessiner();
})();
