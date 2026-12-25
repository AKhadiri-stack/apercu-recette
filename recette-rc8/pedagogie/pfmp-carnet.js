'use strict';
/* Page élève du carnet PFMP. Stockage local seulement ; l'export JSON sert à changer d'appareil ou à remettre le carnet au professeur. */
(() => {
  const P = window.GATLPfmpRegles, CLE = 'gatl-carnet-pfmp-v1', CLE_ONGLET = CLE + '-onglet';
  const $ = i => document.getElementById(i), lib = c => window.CPRO?.libelle(c) || '';
  const el = (t, x, c) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; };
  const bouton = (t, f, c) => { const b = el('button', t, c); b.type = 'button'; b.onclick = f; return b; };
  let carnet = P.vide(), confirmation = null;
  try { const s = localStorage.getItem(CLE); if (s) carnet = P.lire(JSON.parse(s)); } catch { $('etat').textContent = 'Le carnet gardé ici est illisible. Importe ta dernière sauvegarde.'; }

  function garder() {
    try { localStorage.setItem(CLE, JSON.stringify(carnet)); $('etat').textContent = 'Enregistré sur cet appareil à ' + new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) + '.'; }
    catch { $('etat').textContent = 'Enregistrement impossible ici. Télécharge ton carnet avant de fermer.'; }
    dessinerAlertes();
  }
  function champ(nom, objet, cle, { type = 'text', options, lignes, large, apres } = {}) {
    const l = el('label', nom, large ? 'large' : ''), i = el(options ? 'select' : lignes ? 'textarea' : 'input');
    if (options) for (const o of options) i.append(new Option(Array.isArray(o) ? o[1] : o, Array.isArray(o) ? o[0] : o)); else if (lignes) i.rows = lignes; else i.type = type;
    i.value = objet[cle] ?? ''; l.append(i);
    i.addEventListener(options || type === 'date' ? 'change' : 'input', () => { objet[cle] = type === 'number' ? Number(i.value) || 0 : i.value; apres?.(i.value); garder(); });
    return l;
  }
  const grille = (...x) => { const g = el('div', null, 'grille'); g.append(...x); return g; };
  function retirer(liste, x, quoi) {
    return bouton('Retirer', function () {
      if (confirmation !== x) { confirmation = x; this.textContent = 'Confirmer le retrait'; return; }
      confirmation = null; liste.splice(liste.indexOf(x), 1); garder(); dessiner(); $('etat').textContent = quoi + ' retirée.'; $('vue').focus();
    }, 'danger');
  }
  function ajouter(texte, liste, neuf) {
    return bouton(texte, () => { liste.unshift(neuf()); garder(); dessiner(); $('vue').querySelector('.fiche input, .fiche select')?.focus(); });
  }

  const VUES = {
    recherche: ['1. Chercher', v => {
      v.append(el('h2', 'Mes entreprises'), el('p', 'Note une fiche par entreprise. Sans réponse, prévois une relance après environ une semaine.', 'doux'));
      const b = el('div', null, 'barre'); b.append(ajouter('Ajouter une entreprise', carnet.pistes, () => ({ id: P.id(), entreprise: '', commune: '', activite: '', contact: '', statut: P.STATUTS[0], candidature: '', relance: '', entretien: '', notes: '' })));
      const a = el('a', 'Préparer mon message et mon appel', 'bouton second'); a.href = 'PFMP-Trouver-un-stage-2027.html'; b.append(a); v.append(b);
      if (!carnet.pistes.length) v.append(el('p', 'Aucune entreprise pour l’instant. Vise trois pistes proches de chez toi.'));
      for (const p of carnet.pistes) {
        const f = el('article', null, 'fiche'), t = el('div', null, 'barre'), h = el('h3', p.entreprise || 'Nouvelle entreprise'); t.append(h, retirer(carnet.pistes, p, 'Entreprise'));
        f.append(t, grille(
          champ('Entreprise', p, 'entreprise', { apres: x => h.textContent = x || 'Nouvelle entreprise' }), champ('Commune et trajet', p, 'commune'),
          champ('Activité', p, 'activite'), champ('Service ou fonction à contacter', p, 'contact'),
          champ('Où en es-tu ?', p, 'statut', { options: P.STATUTS, apres: () => setTimeout(dessiner) }),
          champ('Candidature envoyée le', p, 'candidature', { type: 'date', apres: x => { if (x && !p.relance) p.relance = P.plus(x, 7); if (x && P.STATUTS.indexOf(p.statut) < 2) p.statut = P.STATUTS[2]; setTimeout(dessiner); } }),
          champ('Relance prévue le', p, 'relance', { type: 'date' }), champ('Entretien le', p, 'entretien', { type: 'date', apres: x => { if (x) p.statut = 'Entretien prévu'; setTimeout(dessiner); } }),
          champ('Réponse et notes', p, 'notes', { lignes: 2, large: true })));
        if (p.statut === 'Accord obtenu' && p.entreprise && !carnet.periodes.some(x => x.entreprise === p.entreprise))
          f.append(bouton('Utiliser pour ma PFMP', () => { const libre = carnet.periodes.find(x => !x.entreprise); if (libre) libre.entreprise = p.entreprise; else carnet.periodes.unshift(periode(p.entreprise)); garder(); montrer('periodes'); }));
        v.append(f);
      }
    }],
    periodes: ['2. Préparer', v => {
      const r = P.resume(carnet), pc = Math.min(100, r.faites / carnet.objectif * 100), j = el('div', null, 'jauge'), i = el('i'); i.style.width = pc + '%'; j.append(i);
      j.setAttribute('role', 'img'); j.setAttribute('aria-label', `${r.faites} semaines faites sur ${carnet.objectif}`);
      v.append(el('h2', 'Mes périodes en entreprise'), el('p', `${r.faites} semaine(s) faite(s) sur ${carnet.objectif}.`), j, grille(champ('Nombre total de semaines (à confirmer avec le lycée)', carnet, 'objectif', { type: 'number' }), champ('Mon code élève', carnet, 'code'), champ('Ma classe', carnet, 'classe')),
        el('p', 'La convention est faite par le lycée. Ici, tu suis seulement où elle en est.', 'doux'), ajouter('Ajouter une période', carnet.periodes, () => periode('')));
      for (const p of carnet.periodes) {
        const f = el('article', null, 'fiche'), t = el('div', null, 'barre'), s = P.semaines(p); t.append(el('h3', p.debut ? `Du ${P.fr(p.debut)} au ${P.fr(p.fin)}${s ? ` · ${s} semaine(s)` : ''}` : 'Dates à compléter'), retirer(carnet.periodes, p, 'Période'));
        const red = { apres: () => setTimeout(dessiner), type: 'date' };
        f.append(t, grille(champ('Début', p, 'debut', red), champ('Fin', p, 'fin', red), champ('Entreprise', p, 'entreprise'), champ('Service', p, 'service'), champ('Visite du professeur', p, 'visite', { type: 'date' })));
        const d = el('fieldset'); d.style.marginTop = '12px'; d.append(el('legend', 'Mes démarches'), grille(...P.DEMARCHES.map(([k, nom]) => champ(nom, p.demarches, k, { options: [['a-faire', 'À faire'], ['en-cours', 'En cours'], ['fait', 'Fait'], ['sans-objet', 'Sans objet']] }))));
        f.append(d); v.append(f);
      }
    }],
    journal: ['3. Mon journal', v => {
      v.append(el('h2', 'Mon journal'), el('p', 'Chaque jour : ce que tu as fait, avec quelle aide, et ce qui le montre.', 'doux'), bouton('Reprendre mes journées de « Mon carnet »', reprendreCarnet, 'second'), ajouter('Ajouter une journée', carnet.journal, () => ({ id: P.id(), date: P.iso(new Date()), presence: 'Présent', mission: '', aide: P.AUTO[0], codes: [], preuve: '', tuteur: '' })));
      if (!carnet.journal.length) v.append(el('p', 'Aucune journée notée.'));
      for (const j of [...carnet.journal].sort((a, b) => a.date < b.date ? 1 : -1)) {
        const f = el('article', null, 'fiche'), t = el('div', null, 'barre'); t.append(el('h3', 'Journée du ' + P.fr(j.date)), retirer(carnet.journal, j, 'Journée'));
        const d = el('details'), s = el('summary'), z = el('div', null, 'codes'), titre = () => s.textContent = 'Compétences utilisées : ' + (j.codes.join(', ') || 'à choisir'); titre();
        for (const c of P.COMPETENCES) { const l = el('label'), i = el('input'); i.type = 'checkbox'; i.checked = j.codes.includes(c); i.onchange = () => { j.codes = P.COMPETENCES.filter(x => x === c ? i.checked : j.codes.includes(x)); titre(); garder(); }; l.append(i, `${c} · ${lib(c)}`); z.append(l); }
        d.append(s, z);
        f.append(t, grille(champ('Date', j, 'date', { type: 'date', apres: () => setTimeout(dessiner) }), champ('Présence', j, 'presence', { options: ['Présent', 'Retard', 'Absent'] }), champ('Mon autonomie', j, 'aide', { options: P.AUTO }),
          champ('Ce que j’ai fait', j, 'mission', { lignes: 3, large: true }), champ('Ce qui le montre (document sans donnée confidentielle, résultat…)', j, 'preuve', { lignes: 2, large: true }), champ('Remarque du tuteur, recopiée avec son accord', j, 'tuteur', { lignes: 2, large: true })), d);
        v.append(f);
      }
    }],
    bilan: ['4. Mon bilan', v => {
      const r = P.resume(carnet), codes = P.COMPETENCES.filter(c => r.codes[c] || carnet.bilan.auto[c]);
      v.append(el('h2', 'Mon bilan'), el('p', 'Avance par petites phrases. 150 mots au maximum pour l’ensemble de tes quatre réponses.', 'doux'));
      const compte = el('p'), total = () => { const n = ['missions', 'appris', 'difficultes', 'suite'].reduce((s, k) => s + P.mots(carnet.bilan[k]), 0); compte.textContent = `${n} mot(s) sur 150${n > 150 ? ' : raccourcis ton texte.' : '.'}`; compte.className = n > 150 ? 'alerte' : 'doux'; }; compte.setAttribute('role', 'status');
      v.append(grille(...[['missions', 'Mes missions principales'], ['appris', 'Ce que j’ai appris'], ['difficultes', 'Une difficulté et ma solution'], ['suite', 'Ce que je veux améliorer']].map(([k, t]) => champ(t, carnet.bilan, k, { lignes: 4, apres: () => setTimeout(total) }))), compte); total();
      v.append(el('h2', 'Mon auto-évaluation'), el('p', 'C’est ton avis. Ton professeur garde la décision sur le niveau.', 'doux'));
      if (!codes.length) v.append(el('p', 'Choisis d’abord des compétences dans ton journal.'));
      else v.append(grille(...codes.map(c => champ(`${c} · ${lib(c)} (${r.codes[c] || 0} journée(s))`, new Proxy(carnet.bilan.auto, { set: (o, k, x) => { if (x) o[k] = Number(x); else delete o[k]; return true; } }), c, { options: [['', 'À choisir'], ...P.AUTO.map((t, i) => [i + 1, t])] }))));
      v.append(el('h2', 'Observation générale du tuteur'), champ('Recopie-la avec son accord, ou fais-la écrire sur la version imprimée', carnet.bilan, 'tuteur', { lignes: 4 }));
    }],
    sauvegarde: ['5. Garder et rendre', v => {
      v.append(el('h2', 'Garder et rendre mon carnet'), el('p', 'Le PDF se lit et se signe. Le fichier de sauvegarde permet de continuer sur un autre appareil.'));
      const b = el('div', null, 'barre'), f = el('input'); f.type = 'file'; f.accept = '.json,application/json'; f.hidden = true;
      f.onchange = async () => { try { const n = P.lire(JSON.parse(await f.files[0].text())); sauver('carnet-pfmp-avant-import'); carnet = n; garder(); montrer('recherche'); $('etat').textContent = 'Carnet importé. L’ancien a été téléchargé par sécurité.'; } catch (e) { $('etat').textContent = e instanceof SyntaxError ? 'Ce fichier n’est pas un carnet PFMP.' : e.message; } f.value = ''; };
      b.append(bouton('Imprimer / Enregistrer en PDF', imprimer), bouton('Télécharger ma sauvegarde', () => sauver('carnet-pfmp'), 'second'), bouton('Importer une sauvegarde', () => f.click(), 'second'), f); v.append(b);
      v.append(el('h2', 'Découvrir avec un exemple'), el('p', 'Personnes et données fictives. Ton carnet actuel est d’abord téléchargé s’il est rempli.', 'doux'));
      const e = el('div', null, 'barre'); for (const [s, t] of [['noroit', 'Exemple Noroît'], ['chateau', 'Exemple Château d’Épluches']]) e.append(bouton(t, () => { if (carnet.pistes.length + carnet.periodes.length + carnet.journal.length) sauver('carnet-pfmp-avant-exemple'); carnet = P.exemple(s); garder(); montrer('recherche'); }, 'second')); v.append(e);
      v.append(el('h2', 'Effacer'), el('p', 'À faire sur un ordinateur partagé, après avoir téléchargé ta sauvegarde.', 'doux'), bouton('Effacer mon carnet de cet appareil', function () {
        if (confirmation !== 'tout') { confirmation = 'tout'; this.textContent = 'Confirmer : tout effacer ici'; return; }
        confirmation = null; carnet = P.vide(); try { localStorage.removeItem(CLE); localStorage.removeItem(CLE_ONGLET); } catch {} dessinerAlertes(); dessiner(); $('etat').textContent = 'Carnet effacé de cet appareil.';
      }, 'danger'));
    }]
  };
  // Journées et période déjà saisies dans « Mon carnet » : ajoutées ici sans doublon, sans rien changer là-bas.
  function reprendreCarnet() {
    let d = null; try { d = JSON.parse(localStorage.getItem('gatl-pfmp-carnet-v1') || 'null'); } catch {}
    const aides = ['J’ai observé', 'J’ai fait avec de l’aide', 'J’ai fait seul'], txt = v => typeof v === 'string' ? v.trim() : ''; let n = 0;
    for (const x of Object.values(d?.periodes || {})) {
      const f = x?.fiche || {};
      if (txt(f.entreprise) && !carnet.periodes.some(p => p.entreprise === txt(f.entreprise) && p.debut === txt(f.debut))) { carnet.periodes.push({ ...periode(txt(f.entreprise)), debut: txt(f.debut), fin: txt(f.fin), service: txt(f.service) }); n++; }
      for (const j of Array.isArray(x?.journal) ? x.journal : []) { const mission = txt(j.activite); if (!mission || carnet.journal.some(k => k.date === txt(j.date) && k.mission === mission)) continue;
        carnet.journal.push({ id: P.id(), date: txt(j.date), presence: 'Présent', mission, aide: P.AUTO[Math.max(0, aides.indexOf(j.autonomie))], codes: [], preuve: txt(j.outils), tuteur: '' }); n++; }
    }
    if (n) { garder(); dessiner(); } $('etat').textContent = n ? n + ' élément(s) repris de « Mon carnet ». Ajoute les compétences utilisées.' : 'Rien de nouveau à reprendre dans « Mon carnet ».';
  }
  function periode(entreprise) { return { id: P.id(), debut: '', fin: '', entreprise, service: '', visite: '', demarches: Object.fromEntries(P.DEMARCHES.map(([k]) => [k, 'a-faire'])) }; }
  function sauver(nom) {
    const u = URL.createObjectURL(new Blob([JSON.stringify(carnet, null, 1)], { type: 'application/json' })), a = el('a'); a.href = u; a.download = `${nom}-${P.iso(new Date())}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000);
  }
  function imprimer() {
    const F = window.GATLFeuille, h = F.h, b = carnet.bilan, ligne = '<div class="lignes"><i></i><i></i><i></i></div>';
    const t = (cols, L) => L.length ? '<table><thead><tr>' + cols.map(c => `<th>${h(c)}</th>`).join('') + '</tr></thead><tbody>' + L.map(l => '<tr>' + l.map(c => `<td${/^\d\d\/\d\d\/\d{4}/.test(c) ? ' class="date"' : ''}>${h(c)}</td>`).join('') + '</tr>').join('') + '</tbody></table>' : '<p class="note">Rien de noté.</p>';
    const nomDem = { 'a-faire': 'À faire', 'en-cours': 'En cours', fait: 'Fait', 'sans-objet': 'Sans objet' };
    let x = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Carnet PFMP</title><style>${F.CSS} tr{break-inside:avoid}thead{display:table-header-group}td{overflow-wrap:break-word}td.date{white-space:nowrap}.signe td{height:24mm}</style></head><body><div class="outils"><button type="button" id="imp">Imprimer / Enregistrer en PDF</button></div><h1>Carnet PFMP</h1><table class="entete"><tbody><tr><td>Code élève : ${h(carnet.code)}</td><td>Classe : ${h(carnet.classe)}</td></tr></tbody></table>`;
    x += '<h2>Mes périodes</h2>' + carnet.periodes.map(p => `<h3>Du ${P.fr(p.debut)} au ${P.fr(p.fin)} · ${h(p.entreprise || 'Entreprise à trouver')}${p.service ? ' · ' + h(p.service) : ''}</h3>` + t(['Démarche', 'État'], P.DEMARCHES.map(([k, n]) => [n, nomDem[p.demarches[k]]]))).join('');
    x += '<h2>Ma recherche</h2>' + t(['Entreprise', 'Activité', 'État', 'Envoi', 'Relance', 'Entretien'], carnet.pistes.map(p => [p.entreprise + (p.commune ? ' · ' + p.commune : ''), p.activite, p.statut, P.fr(p.candidature), P.fr(p.relance), P.fr(p.entretien)]));
    x += '<h2>Mon journal</h2>' + t(['Date', 'Ce que j’ai fait', 'Autonomie', 'Compétences', 'Preuve et remarque du tuteur'], [...carnet.journal].sort((a, c) => a.date < c.date ? -1 : 1).map(j => [P.fr(j.date) + (j.presence !== 'Présent' ? ' · ' + j.presence : ''), j.mission, j.aide, j.codes.join(', '), [j.preuve, j.tuteur && 'Tuteur : ' + j.tuteur].filter(Boolean).join(' · ')]));
    x += '<h2>Mon bilan</h2>' + [['Mes missions', b.missions], ['Ce que j’ai appris', b.appris], ['Une difficulté et ma solution', b.difficultes], ['Ce que je veux améliorer', b.suite]].map(([n, v]) => `<div class="question"><h4>${h(n)}</h4>${v ? '<div class="rep">' + F.para(v) + '</div>' : ligne}</div>`).join('');
    x += '<h2>Mon auto-évaluation</h2>' + t(['Compétence', 'Mon avis'], Object.entries(b.auto).map(([c, n]) => [`${c} · ${lib(c)}`, P.AUTO[n - 1]]));
    x += '<div class="question"><h2>Observation du tuteur</h2>' + (b.tuteur ? '<div class="rep">' + F.para(b.tuteur) + '</div>' : ligne) + '</div><div class="question"><h2>Évaluation du professeur</h2>' + ligne + '</div><div class="question"><h3>Dates et signatures</h3><table class="signe"><tbody><tr><td>Élève</td><td>Tuteur</td><td>Professeur</td></tr></tbody></table></div></body></html>';
    if (!F.ouvrir(x)) $('etat').textContent = 'Fenêtre bloquée : autorise les fenêtres pour ce site, puis recommence.';
  }
  function dessinerAlertes() {
    const L = P.alertes(carnet), r = P.resume(carnet), z = $('alertes'), c = el('div', null, 'chiffres');
    for (const [n, t] of [[r.pistes, 'entreprise(s) notée(s)'], [r.envoyees, 'candidature(s) envoyée(s)'], [carnet.journal.length, 'journée(s) notée(s)'], [Object.keys(r.codes).length, 'compétence(s) utilisée(s)']]) { const d = el('div'); d.append(el('b', String(n)), t); c.append(d); }
    z.replaceChildren(el('h2', 'À faire maintenant'), ...(L.length ? L.slice(0, 5).map(a => el('p', (a.n === 1 ? 'À faire vite · ' : 'À prévoir · ') + a.texte, 'alerte' + (a.n === 1 ? ' urgent' : ''))) : [el('p', carnet.pistes.length ? 'Aucune échéance urgente.' : 'Commence par ajouter une entreprise.')]), c);
  }
  let courant = 'recherche'; try { const o = localStorage.getItem(CLE_ONGLET); if (VUES[o]) courant = o; } catch {}
  function dessiner() {
    confirmation = null;
    for (const b of $('onglets').children) { const ici = b.id === 'o-' + courant; b.setAttribute('aria-selected', ici); b.tabIndex = ici ? 0 : -1; }
    const v = $('vue'); v.setAttribute('aria-labelledby', 'o-' + courant); v.replaceChildren(); VUES[courant][1](v);
  }
  function montrer(k) { courant = k; try { localStorage.setItem(CLE_ONGLET, k); } catch {} dessiner(); }
  for (const k in VUES) { const b = bouton(VUES[k][0], () => montrer(k)); b.id = 'o-' + k; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'vue'); $('onglets').append(b); }
  $('onglets').onkeydown = e => { const L = [...$('onglets').children], i = L.indexOf(document.activeElement), n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: L.length - 1 }[e.key]; if (n == null) return; e.preventDefault(); const b = L[(n + L.length) % L.length]; b.click(); b.focus(); };
  // Première ouverture : les pistes déjà saisies dans « Trouver ma PFMP » sont reprises, sans effacer l'ancien suivi.
  if (!carnet.pistes.length && !carnet.periodes.length) try {
    const a = JSON.parse(localStorage.getItem('gatl-pfmp-2027-v1') || 'null'), corr = { 'Contactée': 'Candidature envoyée', 'À relancer': 'Candidature envoyée', 'Accord à valider': 'Accord obtenu' };
    for (const l of a?.rows || []) if (String(l[0] || '').trim()) carnet.pistes.push({ id: P.id(), entreprise: String(l[0]), commune: '', activite: String(l[2] || ''), contact: String(l[1] || ''), statut: P.STATUTS.includes(l[3]) ? l[3] : corr[l[3]] || P.STATUTS[0], candidature: '', relance: '', entretien: '', notes: String(l[4] || '') });
    if (a?.debut) carnet.periodes.push({ ...periode(''), debut: a.debut, fin: a.fin || '' });
    if (carnet.pistes.length) $('etat').textContent = 'Tes pistes de « Trouver ma PFMP » ont été reprises.';
  } catch {}
  dessinerAlertes(); dessiner();
})();
