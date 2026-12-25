'use strict';
/* RC8 � Compl�ments du tableau de bord professeur (charg�s par plateforme-professeur.html).
   Le tableau de bord RC7.9 reste celui stock� en base (empreinte v�rifi�e) ; ce fichier ajoute :
   1. des �tiquettes d'�tat exactes (fini � D�monstration seulement � ou case vide pour un dossier d�j� en base) ;
   2. l'onglet � Entrep�t 3D � acc�s professeur � : ouverture libre du simulateur en mode test, sans compte �l�ve ;
   3. l'onglet � Bar�mes et CPRO automatiques � : contr�le des bar�mes et des comp�tences proposables. */
(() => {
  const ETIQUETTE_EN_BASE = 'Enregistr� en base � � v�rifier en classe';
  // 1. �tiquettes ---------------------------------------------------------------------------
  window.rc8TestLabel = item => {
    if (!item?.test) return '';
    let cat = item.categorie;
    try { cat = window.ccCategory ? window.ccCategory(item) : cat; } catch {}
    if (cat === 'en-base' && (item.test === 'demonstration' || item.test === 'a-verifier')) return ETIQUETTE_EN_BASE;
    try { return ccData?.tests?.[item.test] || item.test; } catch { return item.test; }
  };
  function corrigerEtats() {
    const orig = window.ccCategory; if (!orig || orig.rc8) return;
    const wrap = function (item) {
      const c = orig(item);
      if (c === 'en-base' && !item.rc8) {
        item.rc8 = true;
        if (/d�monstration|enregistrement en base � faire/i.test(item.etat || '')) item.etat = 'Enregistr� en base � ouvrable par attribution';
        if (/d�monstration|apr�s enregistrement en base/i.test(item.dispo_eleves || '')) item.dispo_eleves = 'Sur attribution � la classe (portail �l�ves)';
        if (/apr�s raccordement/i.test(item.corrige || '')) item.corrige = 'Corrig� et bar�me /20 en base (professeur seulement)';
        if (/^Non \(nouveau\)$/.test(item.visible_prof_publie || '')) item.visible_prof_publie = 'Oui � en base';
      }
      return c;
    };
    wrap.rc8 = true; window.ccCategory = wrap;
    try { if (ccData?.categories && !ccData.categories['en-base']) ccData.categories['en-base'] = 'Enregistr� en base'; } catch {}
  }
  // 2 et 3. Onglets ---------------------------------------------------------------------------
  const el = (t, x, c) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; };
  // S�quences professionnelles de la progression 2de GATL 2026-2027 (Ma progression).
  // Les modules restent des entra�nements : leurs notes locales ne valent pas une �valuation CPro valid�e.
  const PARCOURS_3D = [
    { seq: 'SC1', titre: 'D�couvrir les zones et travailler en s�curit�', codes: 'C1.1 � C1.2.1 � C1.2.2', entrepot: 'Chasse aux risques, conduite � vide', magasin: 'Visite du plateau, chasse aux risques', exercices: [['Chasse aux risques', 'chasse-aux-risques.html']] },
    { seq: 'SC2', titre: 'R�ceptionner et contr�ler une livraison', codes: 'C1.3.1 � C1.4.1 � C1.4.2', entrepot: 'R�ception express', magasin: 'R�ception et contr�le, dossier litige', exercices: [['R�ception de marchandises', 'reception.html']] },
    { seq: 'SC3', titre: 'Ranger et suivre les stocks', codes: 'C1.5.1 � C1.6.1 � C1.6.2', entrepot: 'Rangement � pied, inventaire surprise', magasin: 'Mise en stock, inventaire tournant, r�approvisionnement', exercices: [['Adressage', 'adressage.html'], ['Gestion des stocks', 'gestion-stocks.html'], ['Inventaire et �carts', 'inventaire.html']] },
    { seq: 'SC5', titre: 'Pr�parer une commande', codes: 'C2.1.1 � C2.2.1 � C2.2.2', entrepot: 'Commande � sauver', magasin: 'Pr�paration, colisage et tourn�e', exercices: [['Pr�paration de commandes', 'picking.html']] },
    { seq: 'SC7', titre: 'Conditionner et identifier les colis', codes: 'C2.2.3 � C2.2.4', entrepot: 'Chargement de tourn�e', magasin: 'Emballage et palettisation', exercices: [['Emballage et �tiquetage', 'emballage-etiquetage.html'], ['Palettisation', 'palettisation.html']] }
  ];
  function parcours3D(scene) {
    const bloc = el('section'); bloc.style.cssText = 'margin:18px 0;padding:16px;border:1px solid #d5dfe7;border-radius:14px;background:#f5f8fb';
    bloc.append(el('h3', 'Exercices selon ma progression � 2de GATL'), el('p', 'Dans chaque �tape : mission 3D, exercice guid�, puis retour sur la comp�tence. Les dates des s�quences varient selon la classe : consulte � Ma progression � avant de les proposer.', 'subtle'));
    const grille = el('div'); grille.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px';
    for (const p of PARCOURS_3D) {
      const carte = el('article'); carte.style.cssText = 'padding:13px;border:1px solid #d5dfe7;border-radius:12px;background:#fff';
      carte.append(el('strong', p.seq), el('h4', p.titre), el('p', p.codes, 'subtle'), el('p', 'Mission 3D : ' + p[scene]));
      const liens = el('div'); liens.style.cssText = 'display:flex;flex-wrap:wrap;gap:7px';
      for (const [nom, fichier] of p.exercices) {
        const a = el('a', nom, 'btn'); a.href = 'modules-entrepot/' + fichier; a.target = '_blank'; a.rel = 'noopener'; a.style.cssText = 'display:inline-block;font-size:13px;padding:7px 10px'; liens.append(a);
      }
      carte.append(liens); grille.append(carte);
    }
    const quiz = el('a', 'Quiz de fin de parcours', 'btn'); quiz.href = 'modules-entrepot/quiz-revision.html'; quiz.target = '_blank'; quiz.rel = 'noopener'; quiz.style.cssText = 'display:inline-block;margin-top:12px';
    bloc.append(grille, quiz, el('p', 'Ces modules sont des entra�nements not�s localement. Pour une preuve nominative du portfolio, utilise une mission 3D enregistr�e ou une copie remise depuis le portail �l�ves.', 'subtle'));
    return bloc;
  }
  const CAPR_MODULES = [
    ['CAPR-LIGNE95', 'Une journ�e sur la ligne 95', 'ligne-95.html'],
    ['CAPR-MOTS', 'Les bons mots', 'bons-mots.html'],
    ['CAPR-INFO', 'Info voyageurs', 'info-voyageurs.html'],
    ['CAPR-RECLAM', 'Client m�content', 'client-mecontent.html'],
    ['CAPR-ROLES', 'Jeux de r�le au volant', 'jeux-de-role.html']
  ];
  const isCapr = c => /^CAP[- ]|CAP\s*R|CAP\s+RELATION/i.test([c?.code,c?.label,c?.diploma].join(' '));
  function autoriserApercu() {
    try {
      const session = JSON.parse(sessionStorage.getItem('rc79-live-gatl-session-professeur') || 'null');
      if (session?.access_token) localStorage.setItem('gatl-mode-test-prof', JSON.stringify({token:session.access_token,exp:Date.now()+2*3600e3}));
    } catch {}
  }
  async function cartesCapr(host, cls) {
    host.dataset.caprClass = cls.id;
    host.replaceChildren(el('h3', 'Relation client�le � CAP R'), el('p', 'Chargement des quatre exercices.'));
    let rules;
    try { rules = await rpc('gatl_t_activity_access', {p_class:cls.id}) || []; }
    catch (error) { host.lastChild.textContent = 'Acc�s indisponibles : ' + (error?.message || 'r�essaie.'); return; }
    if (host.dataset.caprClass !== cls.id) return;
    const grid = el('div', null, 'cc-grid');
    for (const [id, title, page] of CAPR_MODULES) {
      const rule = rules.find(r => r.activity_id === id && r.scope === 'class');
      const card = el('article', null, 'cc-ex'); card.dataset.id = id;
      card.append(el('h4', title), el('p', id + ' � Relation client�le � ' + (rule?.open_now ? 'Ouvert aux �l�ves' : 'Ferm� aux �l�ves'), 'cc-meta'));
      const actions = el('div', null, 'cc-acts');
      const test = el('a', 'Tester'); test.href = 'modules-capr/' + page + '?prof=1'; test.target = '_blank'; test.rel = 'noopener'; test.onclick = autoriserApercu;
      actions.append(test);
      for (const [state, label] of [['ouvert','Ouvrir'],['ferme','Fermer']]) {
        const button = el('button', label); button.type = 'button'; button.disabled = rule?.state === state;
        button.onclick = async () => {
          button.disabled = true;
          try {
            await rpc('gatl_t_activity_access_set', {p_activity:id,p_class:cls.id,p_state:state,p_scope:'class',p_target:cls.id});
            await cartesCapr(host, cls);
          } catch (error) { button.disabled = false; alert('Enregistrement impossible : ' + (error?.message || 'r�essaie.')); }
        };
        actions.append(button);
      }
      card.append(actions); grid.append(card);
    }
    host.replaceChildren(el('h3', 'Relation client�le � CAP R � 4 exercices'), grid);
  }
  const RC8Prof = {
    progression() {
      const section = document.getElementById('progression');
      if (!section || !window.GATL_MEMOS) return;
      let host = document.getElementById('rc8ProgressionEtat');
      if (!host) {
        host = el('div'); host.id = 'rc8ProgressionEtat';
        host.style.cssText = 'margin:14px 0;padding:16px;border:1px solid #cfe2f5;border-radius:14px;background:#fff';
        section.querySelector('.section-top')?.after(host);
      }
      const base = window.GATL_MEMOS, classes = Object.keys(base.plan || {});
      if (!classes.length) return;
      const choix = host.querySelector('select')?.value || classes[0];
      const classe = classes.includes(choix) ? choix : classes[0];
      let saisies = {};
      try { saisies = JSON.parse(localStorage.getItem('rc79-live-gatl-v43-progression-demo-v1') || '{}').seances || {}; } catch {}
      const parSeq = {};
      for (const [cle, valeur] of Object.entries(saisies)) {
        const x = cle.split('|'), n = Number(x[0]?.slice(1)), c = x[3], discipline = x[5];
        if (c !== classe || !Number.isInteger(n) || !discipline) continue;
        const seq = base.semaines?.[c]?.[discipline]?.[n];
        if (seq && valeur?.statut && valeur.statut !== 'prevue') (parSeq[seq] ||= []).push(valeur.statut);
      }
      const now = new Date(), today = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
      const sequences = (base.sequences || []).filter(s => base.plan[classe]?.[s.id]);
      const atteintes = sequences.filter(s => base.plan[classe][s.id][0] <= today);
      const declarees = atteintes.filter(s => (parSeq[s.id] || []).some(v => v === 'realisee' || v === 'partielle'));
      const select = el('select'); select.setAttribute('aria-label', 'Classe pour l'avancement de la progression');
      for (const c of classes) select.append(new Option(c, c)); select.value = classe; select.onchange = () => this.progression();
      const actualiser = el('button', 'Actualiser apr�s mes saisies', 'secondary'); actualiser.type = 'button'; actualiser.onclick = () => this.progression();
      const renseigner = el('button', 'Renseigner mes s�ances', 'secondary'); renseigner.type = 'button';
      renseigner.onclick = () => section.querySelector('#progressionFramePanel')?.scrollIntoView({behavior:'smooth',block:'start'});
      const publier = el('button', 'Publier l'�tat aux �l�ves', 'secondary'); publier.type = 'button';
      publier.onclick = () => window.showTab?.('memosPane');
      const top = el('div'); top.style.cssText = 'display:flex;gap:8px;align-items:center;flex-wrap:wrap';
      top.append(el('h3', '�tat d'avancement � professeur'), select, actualiser, renseigner, publier);
      const resume = el('p', `${atteintes.length} s�quence(s) pr�vues � ce jour � ${declarees.length} avec au moins une s�ance d�clar�e r�alis�e ou partielle � ${Object.values(parSeq).flat().length} s�ance(s) renseign�e(s).`);
      const detail = el('div'); detail.style.cssText = 'overflow-x:auto';
      const table = el('table'); table.style.cssText = 'width:100%;border-collapse:collapse';
      const head = el('tr'); for (const titre of ['S�quence', 'P�riode pr�vue', 'D�clarations', 'Lecture']) head.append(el('th', titre)); table.append(head);
      for (const s of sequences) {
        const p = base.plan[classe][s.id], l = parSeq[s.id] || [];
        const fait = l.filter(v => v === 'realisee').length, partiel = l.filter(v => v === 'partielle').length, reporte = l.filter(v => v === 'reportee').length;
        const prevu = p[0] > today ? '� venir selon le planning' : p[1] < today ? 'P�riode pass�e' : 'P�riode en cours';
        const lecture = fait || partiel ? 'Activit� d�clar�e ; fin de s�quence � confirmer' : reporte ? 'Report signal�' : 'R�alisation non renseign�e';
        const tr = el('tr');
        for (const valeur of [s.id + ' � ' + s.titre, p[0] + '  ' + p[1], `${fait} r�alis�e(s), ${partiel} partielle(s), ${reporte} report�e(s)`, prevu + ' � ' + lecture]) {
          const td = el('td', valeur); td.style.cssText = 'padding:7px;border-bottom:1px solid #dce9f7;vertical-align:top'; tr.append(td);
        }
        table.append(tr);
      }
      detail.append(table);
      const annual = el('div'); if (window.GATLAnnual) window.GATLAnnual.render(annual, base, saisies, PARCOURS_3D);
      host.replaceChildren(annual, top, resume, el('p', 'Le planning indique ce qui �tait pr�vu ; seules vos d�clarations dans � Ma semaine � attestent ce qui a �t� fait. Les saisies actuelles restent dans ce navigateur. Publiez leur �tat dans � M�mos �l�ves � pour que les �l�ves le voient.', 'subtle'), detail);
    },
    inspection() {
      const host = document.getElementById('rc8Inspection');
      if (!host) return;
      if (host.querySelector('iframe')) return;
      const link = el('a', 'Ouvrir la fiche en plein �cran ou l'imprimer');
      link.href = 'pedagogie/conduite-seance.html'; link.target = '_blank'; link.rel = 'noopener';
      const frame = el('iframe');
      frame.src = link.href; frame.title = 'Conduite de s�ance et exemples fictifs de portfolio';
      frame.style.cssText = 'width:100%;height:min(78vh,900px);min-height:540px;border:1px solid #cfe3f3;border-radius:14px;background:white';
      host.replaceChildren(el('h2', 'Conduite de s�ance � inspection'), el('p', 'D�roul�, paroles de briefing, points d'observation et trois portfolios fictifs. La fiche est imprimable.'), link, frame);
    },
    caprCatalog(cls) {
      if (!isCapr(cls)) return false;
      const section = document.getElementById('catalogueComplet');
      section.querySelector('.section-top h2').textContent = 'Exercices CAP R � relation client�le';
      section.querySelector('.cc-filters').hidden = true;
      section.querySelector('#ccModules').hidden = true;
      section.querySelector('#ccModuleView').hidden = true;
      for (const id of ['ccCounts','ccLegend','ccStatusLine','ccExportCsv']) document.getElementById(id).hidden = true;
      let host = document.getElementById('rc8CaprCatalog');
      if (!host) { host = el('div'); host.id = 'rc8CaprCatalog'; section.append(host); }
      host.hidden = false;
      cartesCapr(host, cls);
      return true;
    },
    restoreCatalog() {
      const section = document.getElementById('catalogueComplet');
      section.querySelector('.section-top h2').textContent = 'Catalogue des exercices GATL';
      section.querySelector('.cc-filters').hidden = false;
      for (const id of ['ccCounts','ccLegend','ccStatusLine','ccExportCsv']) document.getElementById(id).hidden = false;
      document.getElementById('rc8CaprCatalog')?.setAttribute('hidden', '');
    },
    caprInventory(cls) {
      if (!isCapr(cls)) return false;
      cartesCapr(document.getElementById('items'), cls);
      document.getElementById('assignmentHelp').textContent = 'Les quatre exercices CAP R sont r�glables dans � Exercices CAP R �.';
      return true;
    },
    caprAssignments(cls) {
      if (!isCapr(cls)) return false;
      const section = document.getElementById('catalog');
      section.querySelector('h2').textContent = 'Ouvrir ou fermer les exercices CAP R';
      section.querySelectorAll(':scope > .row, :scope > label, :scope > h3, :scope > #assignments, :scope > details').forEach(e => e.hidden = true);
      document.getElementById('availabilityMode').value = 'all';
      this.caprInventory(cls);
      return true;
    },
    restoreAssignments() {
      const section = document.getElementById('catalog');
      section.querySelector('h2').textContent = 'Ouvrir ou fermer des exercices';
      section.querySelectorAll(':scope > .row, :scope > label, :scope > h3, :scope > #assignments, :scope > details').forEach(e => e.hidden = false);
    },
    catalogueVisible(item, cls) {
      if (!cls) return true;
      const code = String(cls.code || '').toUpperCase();
      const classes = String(item.classe || '').toLowerCase();
      // 2GATL-DEV : classe fictive de seconde, m�me catalogue que les secondes r�elles.
      if (/^2BACGTL[12]$|^2GATL-DEV$/.test(code)) return /2nde gatl|2bacgtl[12]/i.test(classes);
      if (code === '1BACLOG' || /^1GATL/.test(code)) return /1re logistique|1baclog|1re gatl|1gatl/i.test(classes);
      return classes.includes(code.toLowerCase());
    },
    async capr() {
      const s = document.getElementById('rc8Capr'); if (!s) return;
      s.replaceChildren(el('h2', 'Exercices CAP R � relation client�le'), el('p', 'Chargement des classes.'));
      const modules = CAPR_MODULES;
      try {
        const classes = (await rpc('cel_t_classes') || []).filter(c => !c.archived && isCapr(c));
        if (!classes.length) { s.lastChild.textContent = 'Aucune classe CAP R active dans ce compte.'; return; }
        const select = el('select');
        for (const c of classes) select.append(new Option(c.code + ' � ' + c.label, c.id));
        const info = el('p', '', 'subtle'), list = el('div');
        const preview = el('a', 'Tester les quatre modules'); preview.href = 'modules-capr/index.html?prof=1'; preview.target = '_blank'; preview.rel = 'noopener';
        preview.onclick = autoriserApercu;
        s.replaceChildren(el('h2', 'Exercices CAP R � relation client�le'), el('label', 'Classe'), select, preview, info, list);
        const render = async () => {
          info.textContent = 'Lecture des acc�s.'; list.replaceChildren();
          try {
            const rules = await rpc('gatl_t_activity_access', {p_class: select.value}) || [];
            for (const [id, title, page] of modules) {
              const rule = rules.find(r => r.activity_id === id && r.scope === 'class');
              const row = el('div', null, 'card');
              row.append(el('strong', title), el('p', rule?.open_now ? 'Ouvert aux �l�ves' : 'Ferm� aux �l�ves'));
              const test = el('a', 'Tester'); test.href = 'modules-capr/' + page + '?prof=1'; test.target = '_blank'; test.rel = 'noopener'; test.onclick = autoriserApercu; row.append(test);
              for (const [state, label] of [['ouvert','Ouvrir'],['ferme','Fermer']]) {
                const button = el('button', label); button.type = 'button'; button.disabled = rule?.state === state;
                button.onclick = async () => {
                  button.disabled = true; info.textContent = 'Enregistrement.';
                  try {
                    await rpc('gatl_t_activity_access_set', {p_activity:id,p_class:select.value,p_state:state,p_scope:'class',p_target:select.value});
                    await render();
                  } catch (error) { info.textContent = 'Enregistrement impossible : ' + (error?.message || 'r�essaie.'); button.disabled = false; }
                };
                row.append(button);
              }
              list.append(row);
            }
            info.textContent = 'Acc�s mis � jour pour ' + select.selectedOptions[0].textContent + '.';
          } catch (error) { info.textContent = 'Lecture des acc�s impossible : ' + (error?.message || 'r�essaie.'); }
        };
        select.onchange = render; await render();
      } catch (error) { s.lastChild.textContent = 'Chargement impossible : ' + (error?.message || 'r�essaie.'); }
    },
    entrepot() {
      const s = document.getElementById('rc8Entrepot'); if (!s || s.dataset.pret) return; s.dataset.pret = '1';
      s.append(el('h2', 'Entrep�t 3D'),
        el('p', 'Ouvre le simulateur en mode test professeur : sans compte �l�ve, � toute heure, en d�monstration (rien n'est enregistr� dans les notes). Le guide de prise en main du simulateur (d�placements, EPI, scanner, prise, levage, transport, d�pose, confirmation WMS) s'affiche � l'�cran. L'acc�s est v�rifi� par ta session professeur pendant 2 heures.', 'subtle'));
      const liens = [
        ['Tester l'entrep�t 3D (choix libre des missions)', 'demo-chateau-3d/test-professeur.html'],
        ['Entrep�t 3D complet (version historique)', 'demo-chateau-3d/entrepot.html?demo=1&prof=1']
      ];
      const ul = el('ul');
      const autoriser = () => {
        let token = null; try { token = sessionStorage.getItem('rc79-live-gatl-plateforme-prof') || JSON.parse(sessionStorage.getItem('rc79-live-gatl-session-professeur') || 'null')?.access_token; } catch {}
        try { if (token) localStorage.setItem('gatl-mode-test-prof', JSON.stringify({ token, exp: Date.now() + 2 * 3600e3 })); } catch {}
      };
      for (const [t, h] of liens) { const li = el('li'), a = el('a', t); a.href = h; a.addEventListener('click', autoriser); li.append(a); ul.append(li); }
      s.append(ul, parcours3D('entrepot'), el('p', 'Les �l�ves ne voient l'entrep�t 3D que dans son propre module, selon tes ouvertures. Il n'est jamais ajout� automatiquement � un devoir.', 'subtle'));
    },
    magasin() {
      const s = document.getElementById('rc8Magasin'); if (!s || s.dataset.pret) return; s.dataset.pret = '1';
      // Plateau technique 3D (magasin) : 20 missions reli�es au r�f�rentiel CPro. Charg� � la demande, pour ne pas lancer la 3D � chaque ouverture du tableau de bord.
      const url = 'modules-entrepot/plateau-technique-3d.html', zone = el('div');
      const ouvrir = el('a', 'Ouvrir le magasin dans un nouvel onglet', 'btn'); ouvrir.href = url; ouvrir.target = '_blank'; ouvrir.rel = 'noopener';
      const voir = el('button', 'Afficher le magasin ici', 'btn'); voir.type = 'button';
      voir.onclick = () => { const f = el('iframe'); f.src = url; f.title = 'Magasin 3D, plateau technique'; f.allow = 'fullscreen; camera'; f.setAttribute('allowfullscreen', ''); f.style.cssText = 'width:100%;height:min(78vh,760px);border:0;border-radius:12px;background:#0f2238;margin-top:10px'; zone.replaceChildren(f); voir.hidden = true; };
      const barre = el('div'); barre.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin:10px 0'; barre.append(voir, ouvrir);
      const ul = el('ul'); for (const t of ['R�ception, contr�le, dossier litige et retours (C1.4, C3.2.3)', 'Mise en stock, rotation FIFO / FEFO, inventaire tournant, r�approvisionnement, m�thode ABC (C1.5, C1.6, C3.1, C3.3)', 'Pr�paration de commande, colisage, tourn�e, emballage, palettisation (C2.2)', 'Choix du transport et lettre de voiture (C2.6.1, C2.4.4)', 'S�curit�, manutention, d�chets, indicateurs de performance (C1.2, C3.2.4, C3.2.2)']) ul.append(el('li', t));
      s.append(el('h2', 'Magasin 3D'), el('p', 'Le plateau technique en 3D : l'�l�ve se d�place dans le magasin et r�alise 20 missions not�es sur 20, chacune reli�e aux comp�tences du r�f�rentiel.', 'subtle'), barre, ul,
        parcours3D('magasin'), el('p', 'Chaque mission termin�e devient une preuve CPro. L'�l�ve exporte son bilan (bouton � Mes comp�tences CPro �, puis � Exporter pour le professeur �) et tu l'importes dans l'onglet ?? Bilan CPro, vue � Par sc�nario � ou � Par �l�ve �.', 'subtle'), zone);
    },
    async bareme() {
      const s = document.getElementById('rc8Bareme'); if (!s) return;
      s.replaceChildren(el('h2', 'Bar�mes et CPRO automatiques'),
        el('p', 'Une comp�tence n'est propos�e automatiquement � la remise que si elle repose sur au moins 2 questions objectivables et 3 points. Sinon elle reste � � �valuer par le professeur �. Ta validation remplace toujours la proposition.', 'subtle'),
        el('p', 'Chargement.'));
      let lignes = [];
      try { lignes = await rpc('gatl_t_bareme_audit'); }
      catch (e) { s.lastChild.textContent = 'Contr�le indisponible sur cette base (fonction gatl_t_bareme_audit � installer).'; return; }
      const t = el('table'), th = el('thead'), tb = el('tbody');
      th.innerHTML = '<tr><th>Exercice</th><th>Bar�me</th><th>Questions</th><th>Proposition automatique</th><th>� �valuer par le professeur</th><th>Alerte</th></tr>';
      for (const r of lignes || []) {
        const tr = el('tr'), comp = Object.entries(r.competences || {});
        const auto = comp.filter(([, v]) => v.suffisant).map(([c, v]) => `${c} (${v.items} q � ${v.max} pts)`).join(', ');
        const prof = comp.filter(([, v]) => !v.suffisant).map(([c]) => c).join(', ');
        const alerte = [r.questions_sans_corrige?.length ? 'corrig� absent ou non reli� aux questions' : '', Number(r.points_total) !== 20 ? 'bar�me sur ' + r.points_total : ''].filter(Boolean).join(' � ');
        for (const v of [r.mission_id + ' � ' + (r.titre || ''), r.points_total, r.questions, auto || '-', prof || '-', alerte || 'OK']) tr.append(el('td', String(v)));
        if (alerte) tr.style.background = '#fff2df';
        tb.append(tr);
      }
      t.append(th, tb); const sc = el('div', null, 'scroll'); sc.append(t); s.lastChild.replaceWith(sc);
    },
    // 18/12 � Bilan CPro global : toutes les preuves de l'�l�ve converties en niveaux (pedagogie/cpro-bilan.js)
    cpro() {
      const s = document.getElementById('rc8Cpro'); if (!s) return;
      if (!window.GATLCproBilan) { s.replaceChildren(el('h2', '?? Bilan CPro'), el('p', 'Module non charg� : actualise la page.')); return; }
      return window.GATLCproBilan.ouvrir(s, rpc);
    },
    // Suivi de classe : progression, comp�tences, bulletins, comportement, planning (pedagogie/suivi-classe.js)
    suivi() {
      const s = document.getElementById('rc9Suivi'); if (!s) return;
      if (!window.GATLSuivi) { s.replaceChildren(el('h2', '?? Suivi de classe'), el('p', 'Module non charg� : actualise la page.')); return; }
      return window.GATLSuivi.ouvrir(s, rpc, { parcours: PARCOURS_3D }).then(() => {
        const d = el('details', null, 'bloc'), z = el('div'), ul = el('ul'); d.append(el('summary', 'Supports � consulter'), z);
        for (const [t, h, note] of [['Entra�nement � comp�tences sans activit�', 'modules-entrepot/entrainement-competences.html', 'Proposition non not�e, � valider avant de la donner aux �l�ves'], ['Dossier PFMP de l'�l�ve', 'pedagogie/PFMP-Carnet.html', 'Recherche, CV, lettre, entretien et carnet ; reste sur l'ordinateur de l'�l�ve']]) { const li = el('li'), a = el('a', t); a.href = h; a.target = '_blank'; a.rel = 'noopener'; li.append(a, ' � ' + note); ul.append(li); }
        z.append(ul); s.append(d);
      });
    },
    // RC9 � Correction assist�e des copies papier (pedagogie/copies-papier.js)
    papier() {
      const s = document.getElementById('rc9Papier'); if (!s) return;
      if (!window.GATLCopiesPapier) { s.replaceChildren(el('h2', '?? Copies papier'), el('p', 'Module non charg� : actualise la page.')); return; }
      return window.GATLCopiesPapier.ouvrir(s, rpc);
    },
    // RC9 lot 4 � Diffusion des corrections apr�s remise (pedagogie/corrections.js)
    corrections() {
      const s = document.getElementById('rc9Corrections'); if (!s) return;
      if (!window.GATLCorrections) { s.replaceChildren(el('h2', '? Corrections'), el('p', 'Module non charg� : actualise la page.')); return; }
      return window.GATLCorrections.ouvrir(s, rpc);
    },
    // 16/12 (P4) � Atelier du professeur : cr�ation et correction des exercices (pedagogie/atelier-prof.js)
    atelier() {
      const s = document.getElementById('rc8Atelier'); if (!s) return;
      if (!window.GATLAtelierProf) { s.replaceChildren(el('h2', '?? Atelier du professeur'), el('p', 'Module non charg� : actualise la page.')); return; }
      return window.GATLAtelierProf.ouvrir(s, rpc);
    },
    // 16/12 (P1) � R�sultats CAP R, s�par�s des r�sultats GATL (gatl_t_capr_results / gatl_t_capr_detail).
    // Les notes viennent de gatl_platform.capr_runs : une ligne par �l�ve, module et tentative.
    async caprNotes() {
      const s = document.getElementById('rc8CaprNotes'); if (!s) return;
      s.replaceChildren(el('h2', '?? R�sultats CAP R � Relation client�le'), el('p', 'Chargement des classes.'));
      let classes;
      try { classes = (await rpc('cel_t_classes') || []).filter(c => !c.archived); }
      catch (error) { s.lastChild.textContent = 'Classes indisponibles : ' + (error?.message || 'r�essaie.'); return; }
      const select = el('select');
      for (const c of classes) select.append(new Option(c.code + ' � ' + c.label, c.id));
      const prefere = classes.find(c => /CAP/i.test(c.code)); if (prefere) select.value = prefere.id;
      const zone = el('div'); const info = el('p', '', 'subtle');
      const barre = el('div'); barre.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center';
      const recharger = el('button', '? Actualiser'); recharger.type = 'button';
      const csv = el('button', '? Export CSV'); csv.type = 'button';
      barre.append(el('label', 'Classe'), select, recharger, csv);
      s.replaceChildren(el('h2', '?? R�sultats CAP R � Relation client�le'), barre, info, zone,
        el('p', 'Ces r�sultats ne se m�langent pas avec les copies GATL : ils viennent des 4 modules de relation client�le. La note est calcul�e par le module dans le navigateur de l'�l�ve, puis born�e au bar�me et adoucie par le serveur ; le d�tail des r�ponses est conserv� pour contr�le.', 'subtle'));
      let dernier = null;
      const render = async () => {
        if (!s.isConnected || s.hidden) return;
        try {
          const d = await rpc('gatl_t_capr_results', { p_class: select.value });
          dernier = d;
          const mods = Object.entries(d.modules || {});
          const t = el('table'); t.style.cssText = 'width:100%;border-collapse:collapse';
          const th = el('tr');
          for (const h of ['�l�ve', ...mods.map(([, m]) => m.titre), 'Moyenne']) { const c = el('th', h); c.style.cssText = 'text-align:left;padding:6px;border-bottom:2px solid #d6e0ea;font-size:.95rem'; th.append(c); }
          t.append(th);
          let avec = 0;
          for (const e of d.eleves || []) {
            const tr = el('tr');
            const nom = el('td', e.nom); nom.style.cssText = 'padding:6px;border-bottom:1px solid #eef2f6'; tr.append(nom);
            const notes = [];
            for (const [id, m] of mods) {
              const r = e.resultats?.[id];
              const c = el('td'); c.style.cssText = 'padding:6px;border-bottom:1px solid #eef2f6';
              if (r && typeof r.note === 'number') {
                notes.push(r.note);
                const b = el('button', String(r.note).replace('.', ',') + ' / ' + (r.max ?? 20) + (r.tentatives > 1 ? ' (' + r.tentatives + ' essais)' : ''));
                b.type = 'button'; b.style.cssText = 'border:0;background:none;color:#0d628d;text-decoration:underline;cursor:pointer;font:inherit;padding:0';
                b.onclick = () => detail(e, id, m);
                c.append(b);
              } else if (r?.en_cours) c.append(el('span', '? en cours'));
              else c.append(el('span', '-'));
              tr.append(c);
            }
            const moy = el('td', notes.length ? String(Math.round(notes.reduce((x, y) => x + y, 0) / notes.length * 10) / 10).replace('.', ',') : '-');
            moy.style.cssText = 'padding:6px;border-bottom:1px solid #eef2f6;font-weight:700'; tr.append(moy);
            if (notes.length) avec++;
            t.append(tr);
          }
          zone.replaceChildren((d.eleves || []).length ? t : el('p', 'Aucun �l�ve actif dans cette classe.'));
          info.textContent = avec + ' �l�ve(s) avec au moins une note � mis � jour � ' + new Date().toLocaleTimeString('fr-FR');
        } catch (error) { info.textContent = 'R�sultats indisponibles : ' + (error?.message || 'r�essaie.'); zone.replaceChildren(); }
      };
      async function detail(eleve, module, meta) {
        const fen = el('div'); fen.style.cssText = 'background:#fff;border:1px solid #d6e0ea;border-radius:12px;padding:12px;margin-top:10px';
        fen.append(el('h3', meta.titre + ' � ' + eleve.nom), el('p', 'Chargement du d�tail.'));
        zone.append(fen);
        try {
          const list = await rpc('gatl_t_capr_detail', { p_student: eleve.id, p_module: module });
          const corps = el('div');
          for (const r of list) {
            const bloc = el('details'); bloc.append(el('summary', 'Tentative ' + r.tentative + ' � ' + (r.statut === 'remis' ? (String(r.note).replace('.', ',') + '/' + r.max + (r.detail?.brut != null ? ' (brut ' + r.detail.brut + ')' : '')) : 'en cours') + (r.serie ? ' � s�rie ' + r.serie : '') + (r.remis ? ' � ' + new Date(r.remis).toLocaleString('fr-FR') : '')));
            const pre = el('pre', JSON.stringify(r.detail ?? {}, null, 1)); pre.style.cssText = 'white-space:pre-wrap;font-size:12px;max-height:280px;overflow:auto;background:#f6f9fc;padding:8px;border-radius:8px';
            bloc.append(pre); corps.append(bloc);
          }
          const fermer = el('button', '? Fermer le d�tail'); fermer.type = 'button'; fermer.onclick = () => fen.remove();
          fen.replaceChildren(el('h3', meta.titre + ' � ' + eleve.nom), list.length ? corps : el('p', 'Aucune tentative.'), fermer);
        } catch (error) { fen.replaceChildren(el('h3', meta.titre), el('p', 'D�tail indisponible : ' + (error?.message || 'r�essaie.'))); }
      }
      csv.onclick = () => {
        if (!dernier) return;
        const mods = Object.entries(dernier.modules || {});
        const lignes = [['Eleve', ...mods.map(([, m]) => m.titre)].join(';')];
        for (const e of dernier.eleves || []) lignes.push([e.nom, ...mods.map(([id]) => { const r = e.resultats?.[id]; return typeof r?.note === 'number' ? String(r.note).replace('.', ',') : ''; })].join(';'));
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob(['\ufeff' + lignes.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
        a.download = 'resultats-capr-' + (select.selectedOptions[0]?.text || 'classe').replace(/[^\w-]+/g, '-') + '.csv'; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      };
      select.onchange = recharger.onclick = render; render();
      clearInterval(this._caprTimer); this._caprTimer = setInterval(() => { if (!document.hidden) render(); }, 30000);
    },
    // 16/12 � Classement live (gatl_t_leaderboard) : liste compl�te, jetons, projection plein �cran, mise � jour toutes les 20 s.
    async classement() {
      const s = document.getElementById('rc8Classement'); if (!s) return;
      s.replaceChildren(el('h2', '?? Classement live'), el('p', 'Chargement des classes.'));
      let classes;
      try { classes = (await rpc('cel_t_classes') || []).filter(c => !c.archived); }
      catch (error) { s.lastChild.textContent = 'Classes indisponibles : ' + (error?.message || 'r�essaie.'); return; }
      const select = el('select'); for (const c of classes) select.append(new Option(c.code + ' � ' + c.label, c.id));
      const per = el('select'); for (const [v, t] of [['jour', 'Aujourd'hui'], ['semaine', 'Cette semaine'], ['tout', 'Depuis le d�but']]) per.append(new Option(t, v)); per.value = 'semaine';
      const projeter = el('button', '? Projeter en plein �cran'); projeter.type = 'button';
      const zone = el('div'); zone.style.cssText = 'background:#fff;padding:12px;border-radius:12px';
      const info = el('p', '', 'subtle');
      const regle = el('p', 'Jetons : pour chaque exercice (meilleure note de chaque �l�ve), 1er = 3 jetons, 2e = 2, 3e = 1, et +1 jeton pour une note = 14/20. Les �l�ves ne voient que les 5 premiers et leur propre place.', 'subtle');
      const barre = el('div'); barre.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center';
      barre.append(el('label', 'Classe'), select, el('label', 'P�riode'), per, projeter);
      s.replaceChildren(el('h2', '?? Classement live'), barre, info, zone, regle);
      projeter.onclick = () => { try { document.fullscreenElement ? document.exitFullscreen() : zone.requestFullscreen(); } catch {} };
      const render = async () => {
        if (!s.isConnected || s.hidden) return;
        try {
          const d = await rpc('gatl_t_leaderboard', { p_class: select.value, p_periode: per.value });
          const t = el('table'); t.style.cssText = 'width:100%;border-collapse:collapse;font-size:1.05rem';
          const th = el('tr'); for (const h of ['Rang', '�l�ve', 'Jetons', 'Moyenne /20', 'Exercices rendus']) { const c = el('th', h); c.style.cssText = 'text-align:left;padding:6px;border-bottom:2px solid #d6e0ea'; th.append(c); }
          t.append(th);
          for (const x of d.liste || []) { const tr = el('tr'); for (const v of [['??', '??', '??'][x.rang - 1] || x.rang, x.nom, '?? ' + x.jetons, String(x.moyenne).replace('.', ','), x.rendus]) { const c = el('td', String(v)); c.style.cssText = 'padding:6px;border-bottom:1px solid #eef2f6'; tr.append(c); } t.append(tr); }
          zone.replaceChildren(el('h3', '?? ' + select.selectedOptions[0].text + ' � ' + per.selectedOptions[0].text), (d.liste || []).length ? t : el('p', 'Aucun exercice rendu sur cette p�riode.'));
          info.textContent = 'Mis � jour � ' + new Date(d.mis_a_jour).toLocaleTimeString('fr-FR') + ' � actualisation automatique toutes les 20 s.';
        } catch (error) { info.textContent = 'Classement indisponible : ' + (error?.message || 'r�essaie.'); }
      };
      select.onchange = per.onchange = render; render();
      clearInterval(this._clTimer); this._clTimer = setInterval(() => { if (!document.hidden) render(); }, 20000);
    }
  };
  // � Copies et corrections � : r�ponses dans l'ordre des �tapes, textes des choix et intitul�s des cases au lieu des codes.
  // Affichage seulement : ni la r�ponse enregistr�e ni le corrig� ne sont modifi�s.
  RC8Prof.lignesCopie = (copy, corrigeParDefaut) => {
    const contenu = copy.mission.content || {}, cles = copy.mission.answer_key || {}, reponses = copy.attempt.answers || {};
    const questions = (contenu.steps || []).flatMap(step => step.questions || []);
    const bilans = (contenu.reflection || []).map((label, i) => ({ id: 'bilan' + (i + 1), label: String(label) }));
    const connues = [...questions, ...bilans], ids = new Set(connues.map(q => q.id));
    const autres = Object.keys(reponses).filter(id => !ids.has(id)).map(id => ({ id, label: id }));
    const texte = v => v == null || v === '' ? '(sans r�ponse)' : typeof v === 'object' ? JSON.stringify(v) : String(v);
    const libelle = (q, v) => { const o = [...(q.options || []), ...(q.items || [])].find(x => String(x?.v ?? x) === String(v)); return o ? String(o.label ?? o.v ?? o) : texte(v); };
    const liste = (q, v) => q.type === 'order' ? v.map(x => libelle(q, x)).join('  ')
      : [...(q.options || []).filter(o => v.some(x => String(x) === String(o.v ?? o))).map(o => String(o.label ?? o.v ?? o)), ...v.filter(x => !(q.options || []).some(o => String(o.v ?? o) === String(x))).map(texte)].join(' � ') || '(sans r�ponse)';
    // Cases d'un tableau, dans l'ordre des lignes : � intitul� de ligne, colonne : valeur �.
    const cases = (q, valeur) => { const vues = new Set(), L = [];
      for (const ligne of q.rows || []) { if (!Array.isArray(ligne)) continue; const champs = ligne.filter(c => c && typeof c === 'object' && c.input), nom = ligne.filter(c => typeof c !== 'object' || c === null).map(texte).join(' � ');
        ligne.forEach((c, i) => { if (!c || typeof c !== 'object' || !c.input) return; const v = valeur(c.input); vues.add(c.input); if (v === undefined) return; L.push([nom, champs.length > 1 || !nom ? q.columns?.[i] : ''].filter(Boolean).join(', ') + ' : ' + texte(v)); }); }
      return { L, vues }; };
    const reponse = (q, v) => { if (Array.isArray(v)) return liste(q, v); if (v && typeof v === 'object') { const { L, vues } = cases(q, k => v[k] ?? ''); return [...L, ...Object.keys(v).filter(k => !vues.has(k)).map(k => k + ' : ' + texte(v[k]))].join(' � ') || '(sans r�ponse)'; } return libelle(q, v); };
    const attendu = (q, k) => { if (!k || k.criteria?.length) return corrigeParDefaut(k);
      if (k.cells && q.rows) return cases(q, c => k.cells[c]?.value).L.join(' � ') || corrigeParDefaut(k);
      if (q.options || q.items) { if (k.values?.length) return q.type === 'choice' ? k.values.map(v => libelle(q, v)).join(' / ') : liste(q, k.values); if (k.value != null) return libelle(q, k.value); }
      return corrigeParDefaut(k); };
    return [...connues, ...autres].filter(q => q.id in reponses).map(q => [q.label || q.id, reponse(q, reponses[q.id]), attendu(q, cles[q.id]) || 'Voir le bar�me de l'activit�']);
  };
  window.RC8Prof = RC8Prof;
  // L'onglet Entrep�t 3D appartient � la section Exercices de la barre lat�rale.
  function boutons3D() {
    const tabs = document.getElementById('tabs');
    if (!tabs) return;
    const entree = [...tabs.querySelectorAll('button')].find(b => /Entrep�t 3D/.test(b.textContent));
    const capr = [...tabs.querySelectorAll('button')].find(b => /Exercices CAP R/.test(b.textContent));
    const magasin = [...tabs.querySelectorAll('button')].find(b => /Magasin 3D/.test(b.textContent));
    const modules = [...tabs.querySelectorAll('button')].find(b => /Modules et corrig�s/.test(b.textContent));
    if (entree && modules) modules.after(entree);
    if (magasin && entree) entree.after(magasin);
    if (capr && modules) modules.after(capr);
    document.getElementById('rc8-tester-3d')?.remove();
    tabs.querySelectorAll('.rc8-tester-3d').forEach(lien => lien.remove());
  }
  addEventListener('DOMContentLoaded', boutons3D); addEventListener('load', boutons3D);
  addEventListener('DOMContentLoaded', corrigerEtats);
  addEventListener('load', corrigerEtats);
})();

