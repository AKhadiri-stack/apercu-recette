'use strict';
/* Remise des TP « Réception au quai 2 » et « Stock disponible » par le compte de l'élève (remplace les codes partagés).
   - Élève : la session du portail identifie la copie (gatl_tp_submit). Aucun nom ni code à saisir. Aucune note ni correction n'est affichée.
   - Brouillon : rangé par compte, pour qu'un Chromebook partagé ne mélange pas deux élèves. Un ancien brouillon n'est jamais effacé.
   - Professeur : lecture seule des copies de ses classes (gatl_t_tp_results), avec sa session du tableau de bord. */
window.GATLRemise = (() => {
  const BASE = 'https://bknuhbaitmtmtvkfeyxf.supabase.co/rest/v1/rpc/', CLE = 'sb_publishable_vu4hGF4zOuoVznb37djYMQ_IVRzmro0';
  const el = (t, x, c) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; };
  const bouton = (t, f) => { const b = el('button', t); b.type = 'button'; b.onclick = f; return b; };
  const lireJson = (s, k) => { try { return JSON.parse(s.getItem(k) || 'null'); } catch { return null; } };
  const enTest = () => !!window.GATL_TESTER;

  async function rpc(nom, corps, jeton) {
    const r = await fetch(BASE + nom, { method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(12000), body: JSON.stringify(corps || {}),
      headers: { apikey: CLE, 'Content-Type': 'application/json', ...(jeton ? { Authorization: 'Bearer ' + jeton } : {}) } });
    const d = await r.json().catch(() => null);
    if (!r.ok) throw Object.assign(Error(String(d?.message || 'HTTP ' + r.status)), { statut: r.status });
    return d;
  }

  // ---------- élève ----------
  const jetonEleve = () => { try { return sessionStorage.getItem('gatl-plateforme-eleve'); } catch { return null; } };
  async function compte() {
    if (enTest()) return { etat: 'test' };
    const jeton = jetonEleve(); if (!jeton) return { etat: 'absent' };
    try {
      const d = await rpc('cel_student_me', { p_token: jeton });
      if (!d?.student?.id) return { etat: 'indisponible' };
      return { etat: 'ok', jeton, id: d.student.id, nom: d.student.display_name || d.student.identifier, identifiant: d.student.identifier, classe: d.class?.label || d.class?.code || '' };
    } catch (e) { return { etat: e.statut >= 400 && e.statut < 500 ? 'invalide' : 'indisponible' }; }
  }
  const PHRASES = {
    test: 'Essai professeur : tu peux tout remplir, aucune copie n’est envoyée.',
    absent: 'Pour remettre ta copie, ouvre ce TP depuis le portail élève après t’être connecté·e. Ici, tu peux t’entraîner et télécharger ton travail.',
    invalide: 'Ta session est terminée ou l’accès est fermé. Reconnecte-toi au portail élève : ton brouillon est gardé sur cet appareil.',
    indisponible: 'Ton compte n’a pas pu être vérifié. Vérifie la connexion, puis réessaie.'
  };
  /* Vérifie le compte, puis donne à la page le bon brouillon. Tant que le compte n'est pas sûr, la page reste verrouillée. */
  async function installer({ hote, base, valide, rempli, pret }) {
    hote.setAttribute('role', 'status'); hote.replaceChildren(el('span', 'Vérification de ton compte…'));
    const c = await compte();
    if (c.etat === 'invalide' || c.etat === 'indisponible') {
      hote.replaceChildren(el('span', PHRASES[c.etat] + ' '));
      if (c.etat === 'invalide') { const a = el('a', 'Ouvrir le portail élève'); a.href = 'plateforme-eleves.html'; hote.append(a); }
      else hote.append(bouton('Réessayer', () => installer({ hote, base, valide, rempli, pret })));
      return;
    }
    const cle = c.etat === 'ok' ? base + ':' + c.id : base, lu = lireJson(localStorage, cle), brouillon = valide(lu) ? lu : null;
    const phrase = c.etat === 'ok' ? `Copie au nom de ${c.nom}${c.classe ? ' · ' + c.classe : ''}` : PHRASES[c.etat];
    hote.replaceChildren(el('span', phrase));
    pret({ cle, compte: c, brouillon });
    const ancien = c.etat === 'ok' && !brouillon ? lireJson(localStorage, base) : null;
    if (valide(ancien) && !ancien.sent && rempli(ancien)) {
      const zone = el('p'); zone.append('Un brouillon sans nom existe sur cet appareil. S’il est à toi : ', bouton('Reprendre ce brouillon', () => { zone.remove(); pret({ cle, compte: c, brouillon: ancien, repris: true }); }));
      hote.append(zone);
    }
  }
  async function empreinte(t) { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(o => o.toString(16).padStart(2, '0')).join(''); }
  async function envoyer({ compte: c, source, ref, titre, reponses, partenaire }) {
    if (c?.etat !== 'ok') throw Error('COMPTE');
    if (jetonEleve() !== c.jeton) throw Error('SESSION_INVALIDE');
    const contenu = { remis: true, reponses, ...(partenaire ? { partenaire } : {}) };
    try { await rpc('gatl_tp_submit', { p_token: c.jeton, p_source: source, p_ref: ref, p_label: titre, p_payload: contenu, p_hash: await empreinte(JSON.stringify(contenu)) }); return { deja: false }; }
    catch (e) { if (/TRAVAIL_DEJA_REMIS/.test(e.message)) return { deja: true }; throw e; }
  }
  const expliquer = (e, c) => /COMPTE/.test(e.message) ? PHRASES[c?.etat] || PHRASES.absent
    : /SESSION_INVALIDE|FERME|HORAIRE/i.test(e.message) ? PHRASES.invalide
    : e instanceof TypeError || e.name === 'TimeoutError' ? 'Connexion indisponible. Ta copie n’est pas confirmée : réessaie ou télécharge-la.'
    : 'La remise n’a pas été confirmée. Réessaie ou télécharge ta copie.';

  // ---------- professeur ----------
  const jetonProf = () => {
    const s = lireJson(sessionStorage, 'rc79-live-gatl-session-professeur'); if (s?.access_token) return s.access_token;
    const t = lireJson(localStorage, 'gatl-mode-test-prof'); return t?.token && t.exp > Date.now() ? t.token : null;
  };
  const date = v => new Date(v).toLocaleString('fr-FR', { timeZone: 'Europe/Paris' });
  const plat = t => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function professeur({ hote, source, entetes, fichier, binome = false }) {
    const COLONNES = ['Élève', 'Classe', ...(binome ? ['Binôme'] : []), ...entetes, 'Remise'];
    let copies = [], minuterie, tour = 0;
    const etat = el('p', '', 'status'); etat.setAttribute('role', 'status');
    const filtre = el('select'), cherche = el('input'), table = el('table'), corps = el('tbody'), cadre = el('div', null, 'scroll'), actions = el('div', null, 'actions');
    cherche.type = 'search'; filtre.add(new Option('Toutes les classes', ''));
    const champ = (t, x) => { const l = el('label', t + ' '); l.append(x); return l; };
    const ligne = el('tr'); for (const t of COLONNES) { const th = el('th', t); th.scope = 'col'; th.style.overflowWrap = 'normal'; th.style.wordBreak = 'normal'; ligne.append(th); }
    const tete = el('thead'); tete.append(ligne); table.append(tete, corps); table.hidden = true; cadre.append(table);
    // Fenêtre étroite : le tableau défile dans son cadre, les mots ne sont pas coupés.
    cadre.style.overflowX = 'auto'; table.style.cssText = `min-width:${COLONNES.length * 125}px;word-break:normal;overflow-wrap:normal`;
    const voir = bouton('Afficher les copies', () => charger(true)); voir.className = 'primary';
    const csv = bouton('Exporter le CSV', exporter); csv.disabled = true;
    actions.append(voir, csv);
    hote.replaceChildren(actions, champ('Classe affichée', filtre), champ('Rechercher un élève', cherche), etat, cadre);
    const cellules = c => [c.nom, c.classe, ...(binome ? [c.partenaire] : []), ...entetes.map((_, i) => c.reponses[i] ?? ''), date(c.remise)];
    const visibles = () => { const q = plat(cherche.value.trim()); return copies.filter(c => (!filtre.value || c.classe === filtre.value) && (!q || plat(c.nom + ' ' + c.identifiant + ' ' + c.partenaire).includes(q))); };
    function dessiner() {
      const v = visibles(); corps.replaceChildren();
      for (const c of v) { const tr = corps.insertRow(); for (const x of cellules(c)) { const td = tr.insertCell(); td.style.overflowWrap = 'normal'; td.style.wordBreak = 'normal';
        if (x.length > 140) { const d = el('details'), p = el('p', x); p.style.whiteSpace = 'pre-wrap'; d.append(el('summary', 'Lire la réponse'), p); td.append(d); } else { td.textContent = x; td.style.whiteSpace = 'pre-wrap'; } } }
      table.hidden = !v.length; csv.disabled = !v.length;
    }
    filtre.onchange = dessiner; cherche.oninput = dessiner;
    async function charger(debut) {
      clearTimeout(minuterie); const n = ++tour;
      if (enTest()) { etat.textContent = 'Les copies ne s’affichent pas pendant un essai. Ouvre-les depuis ton tableau de bord, onglet « Ouvrir les corrections aux élèves ».'; return; }
      const jeton = jetonProf();
      if (!jeton) { copies = []; dessiner(); etat.textContent = 'Espace réservé au professeur. Ouvre ce TP depuis ton tableau de bord, onglet « Ouvrir les corrections aux élèves ».'; return; }
      if (debut) etat.textContent = 'Chargement des copies…';
      try {
        const classes = (await rpc('cel_t_classes', {}, jeton) || []).filter(c => !c.archived);
        const lots = await Promise.all(classes.map(c => rpc('gatl_t_tp_results', { p_class: c.id }, jeton).then(l => (l || []).filter(r => r.source === source).map(r => ({ nom: r.student || r.identifier, identifiant: r.identifier || '', classe: c.label || c.code, partenaire: String(r.payload?.partenaire || ''),
          reponses: (Array.isArray(r.payload?.reponses) ? r.payload.reponses : []).map(String), remise: r.last_sent_at }))).catch(e => { if (/CLASSE_INACCESSIBLE/.test(e.message)) return []; throw e; })));
        if (n !== tour) return;
        copies = lots.flat().sort((a, b) => String(b.remise).localeCompare(String(a.remise)));
        const garde = filtre.value, noms = [...new Set(copies.map(c => c.classe))].sort((a, b) => a.localeCompare(b, 'fr'));
        filtre.replaceChildren(new Option('Toutes les classes', ''), ...noms.map(x => new Option(x, x))); filtre.value = noms.includes(garde) ? garde : '';
        const ouverts = corps.querySelector('details[open]'); if (debut || !ouverts) dessiner();
        etat.textContent = (copies.length ? copies.length + (copies.length > 1 ? ' copies reçues' : ' copie reçue') : 'Aucune copie reçue pour l’instant') + ' · mise à jour toutes les 30 secondes.';
      } catch (e) {
        if (n !== tour) return;
        etat.textContent = e.statut === 401 || e.statut === 403 || /PROFESSEUR/.test(e.message) ? 'Ta session professeur est terminée. Reconnecte-toi à ton tableau de bord, puis rouvre cette page.' : 'Lecture indisponible. Nouvel essai dans 30 secondes.';
        if (e.statut === 401 || e.statut === 403) { copies = []; dessiner(); return; }
      }
      minuterie = setTimeout(() => { if (hote.closest('[hidden]')) return; charger(false); }, 30000);
    }
    function exporter() {
      const q = v => { const t = String(v); return '"' + (/^\s*[=+@-]/.test(t) ? "'" : '') + t.replaceAll('"', '""') + '"'; };
      const l = [COLONNES, ...visibles().map(cellules)];
      const a = el('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + l.map(x => x.map(q).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' })); a.download = fichier; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    }
    return { ouvrir: () => charger(true), fermer: () => { tour++; clearTimeout(minuterie); copies = []; dessiner(); etat.textContent = ''; } };
  }
  return { installer, envoyer, expliquer, professeur };
})();
