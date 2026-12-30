'use strict';
/* Correctif 16/12 · Documents en fenêtres flottantes + plein écran (élève et professeur).
   - Chaque document d'un exercice (#sheet .docs > details, details.workDoc) reçoit un bouton « Ouvrir à côté » :
     le document s'ouvre dans une fenêtre flottante, déplaçable et redimensionnable, au-dessus des questions.
     L'élève lit le document ET répond sans remonter la page.
   - Une seule barre d'outils, en bas de l'écran sur toutes les pages : Documents, Détacher une zone, Plein écran, Confort.
     La page garde la place de la barre : elle ne recouvre ni consigne ni champ une fois la page descendue jusqu'en bas.
   - Chaque fenêtre a un bouton plein écran ; un bouton « Plein écran » vaut pour toute la page.
   Aucun envoi réseau, aucune donnée enregistrée en base : uniquement l'affichage. */
(() => {
  if (window.__gatlDocsFlottants) return; window.__gatlDocsFlottants = true;
  const css = `
  html.gdf-barre{--gdf-h:46px;scroll-padding-bottom:calc(var(--gdf-h) + 12px)}
  html.gdf-barre body{padding-bottom:calc(var(--gdf-h) + 18px)!important}
  html.gdf-barre :is(#sheet,.work,.portal,form,main) :is(.bar,.saveStrip,.status){bottom:var(--gdf-h)}
  html.gdf-barre :is(.gf-dock,.cpro-flottant){bottom:calc(var(--gdf-h) + 8px)!important}
  .gdf-dock{position:fixed;left:0;right:0;bottom:0;height:46px;box-sizing:border-box;z-index:2147483000;display:flex;align-items:center;justify-content:flex-end;gap:8px;padding:3px 12px;background:#102b48;border-top:2px solid #f07628;font:600 14px/1.3 system-ui,"Segoe UI",sans-serif}
  .gdf-dock .gdf-btn{border:1px solid #6f8bab!important;border-radius:9px!important;min-height:38px;margin:0;padding:6px 13px!important;background:#1d446b!important;color:#fff!important;box-shadow:none!important;cursor:pointer;font:inherit!important;width:auto;white-space:nowrap}
  .gdf-dock .gdf-btn:hover,.gdf-dock .gdf-btn[aria-expanded=true]{background:#b65200!important}.gdf-dock .gdf-btn:focus-visible{outline:3px solid #ffc928!important;outline-offset:1px}
  .gdf-list{position:absolute;right:12px;bottom:calc(100% + 8px);background:#fff;color:#14263c;border:1px solid #cfd9e3;border-radius:12px;box-shadow:0 8px 26px #0003;padding:6px;max-height:50vh;overflow:auto;min-width:240px;max-width:min(380px,90vw)}
  .gdf-list button{display:block;width:100%;text-align:left;border:0;background:none;padding:8px 10px;border-radius:8px;cursor:pointer;font:500 14px/1.3 system-ui,sans-serif;color:#14263c}
  .gdf-list button:hover{background:#fff3e6}
  .gdf-open{margin-left:8px;border:1px solid #9fb3c6;border-radius:14px;background:#fff;color:#0d628d;padding:2px 9px;font:600 12.5px/1.4 system-ui,sans-serif;cursor:pointer;vertical-align:middle}
  .gdf-open:hover{border-color:#b65200;color:#b65200}
  .gdf-win{position:fixed;z-index:2147482000;background:#fff;color:#14263c;border:1px solid #9fb3c6;border-radius:12px;box-shadow:0 14px 40px #0005;display:flex;flex-direction:column;resize:both;overflow:hidden;min-width:280px;min-height:160px;max-width:98vw;max-height:96vh}
  .gdf-win:fullscreen{border-radius:0;max-width:none;max-height:none;width:100vw!important;height:100vh!important;resize:none}
  .gdf-head{display:flex;align-items:center;gap:6px;background:#102b48;color:#fff;padding:7px 8px 7px 12px;cursor:move;user-select:none;touch-action:none;font:700 14px/1.3 system-ui,sans-serif}
  .gdf-head span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .gdf-head button{border:0;border-radius:7px;background:#ffffff22;color:#fff;min-width:30px;height:28px;cursor:pointer;font:700 14px system-ui,sans-serif}
  .gdf-head button:hover{background:#b65200}
  .gdf-body{overflow:auto;padding:10px 12px;flex:1}
  .gdf-outils{display:flex;align-items:center;gap:6px;padding:6px 8px;background:#eaf2fa;border-bottom:1px solid #c9d9e8}.gdf-onglets{flex:1;display:flex;gap:6px;overflow-x:auto;scrollbar-width:thin;padding:1px}
  .gdf-outils button{flex:none;min-height:36px;padding:5px 11px;margin:0;border:1px solid #b7c9db;border-radius:9px;background:#fff!important;color:#14324f!important;font:600 13.5px/1.2 system-ui,"Segoe UI",sans-serif;cursor:pointer;box-shadow:none!important;white-space:nowrap;width:auto}
  .gdf-outils button:hover{border-color:#1a5a96;background:#f3f8fd!important}.gdf-outils button[aria-selected=true]{background:#14324f!important;color:#fff!important;border-color:#14324f}.gdf-outils button:disabled{opacity:.45;cursor:default}.gdf-outils button:focus-visible{outline:3px solid #ffc928;outline-offset:1px}
  .gdf-win .gdf-body{font-size:16px;line-height:1.55}.gdf-win .gdf-body table{font-size:inherit}.gdf-min .gdf-outils{display:none}
  @media(max-width:700px){.gdf-multi .gdf-head [data-a=prec],.gdf-multi .gdf-head [data-a=suiv]{display:none}.gdf-outils button{min-height:44px}}
  .gdf-onglets{position:relative}
  .gdf-win.gdf-cote{top:0!important;right:0!important;left:auto!important;bottom:0!important;width:min(44vw,620px)!important;height:100vh!important;max-height:100vh;border-radius:0;resize:none}
  @media (min-width:701px){html.gdf-avec-cote body{margin-right:min(44vw,620px)!important}html.gdf-avec-cote .gdf-dock{right:min(44vw,620px)}html.gdf-avec-cote .gdf-dock .gdf-txt{display:none}}
  .gdf-win.gdf-min .gdf-body{display:none}.gdf-win.gdf-min{height:auto!important;min-height:0;resize:none}
  .gdf-place{border:2px dashed #9fb3c6;border-radius:10px;padding:8px 10px;color:#53677b;font:500 13.5px system-ui,sans-serif;margin:6px 0}
  .gdf-place button{border:0;background:none;color:#0d628d;font-weight:700;cursor:pointer;text-decoration:underline}
  @media (max-width:700px){.gdf-head [data-a=cote]{display:none}.gdf-win,.gdf-win.gdf-cote{left:2vw!important;right:2vw;width:96vw!important;top:auto!important;bottom:70px;height:55vh!important}}
  .gdf-pin, .gdf-pin *{cursor:crosshair!important}.gdf-hover{outline:3px dashed #f07628!important;outline-offset:2px}
  .gdf-barre-doc{text-align:right;margin:-4px 0 4px}
  .gdf-note-champs{margin:0 0 8px;padding:6px 9px;border-radius:8px;background:#eef5fb;color:#14263c;font:600 12.5px system-ui,sans-serif}
  .gdf-liens{display:inline-flex;gap:6px;flex-wrap:wrap;margin-left:6px;vertical-align:middle}.gdf-liens .gdf-open{margin-left:0;min-height:28px}
  @media print{.gdf-liens,.gdf-dock,.gdf-open,.gdf-win{display:none!important}}`;
  const style = document.createElement('style'); style.textContent = css; document.head.append(style);

  const DOCS = '#sheet .docs > details, details.workDoc, details.gdf-doc';
  // 16/12 (suite) : documents des autres modules et exercices, repérés par leur classe ou par leur titre.
  const DOC_CLASSES = '.doc, .document, .documents > *, .source-card, .sheet.docs, [data-document], .gdf-bloc, .trade-doc'; // RC9 : documents commerciaux des TP (bon de commande, BL, facture)
  const DOC_TITRE = /^\s*(?:📄|📋|🗂|🧾|🗺)?\s*(document|doc\.|annexe|dr\s?\d|ressource|source|fiche|plan\b|bon de|bon d’|bon d'|extrait|relevé|tableau|facture|lettre de voiture|cmr|étiquette|catalogue|grille tarifaire|tarif|horaires?|fiche horaire|planning|carte|consigne|procédure|mail|message de|courriel|note de service|dossier|ligne\s*\d|bordereau|liste de|commande|bl[\s-]|packing|picking|devis|contrat|schéma|graphique)/i;
  const HEAD = 'h2,h3,h4,legend,figcaption,caption,summary';
  const wins = new Map(); let zTop = 2147482000, cascade = 0;
  const headOf = d => d.matches('details') ? d.querySelector(':scope > summary') : (d.querySelector(':scope > .gdf-barre-doc') || d.querySelector(HEAD));
  const titleOf = d => ((headOf(d)?.innerText) || d.getAttribute('aria-label') || 'Document').replace(/\s+/g, ' ').replace(/\s*Ouvrir à côté.*$/, '').replace(/\s+/g, ' ').trim().slice(0, 90);
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  const fsToggle = el => { try { if (fsEl()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else (el.requestFullscreen || el.webkitRequestFullscreen).call(el); } catch {} };

  // Position de lecture : gardée par page et par document pendant la session, retrouvée à la réouverture ou après un rechargement.
  const cleLecture = 'gatl-docs-lecture:' + location.pathname + location.search;
  let lecture = {}; try { lecture = JSON.parse(sessionStorage.getItem(cleLecture) || '{}') || {}; } catch {}
  const garderLecture = () => { try { sessionStorage.setItem(cleLecture, JSON.stringify(lecture)); } catch {} };
  const majCote = () => document.documentElement.classList.toggle('gdf-avec-cote', !!document.querySelector('.gdf-win.gdf-cote:not(.gdf-min)'));
  // Documents dans l'ordre de la page, ceux déjà détachés compris (repérés par la place qu'ils ont laissée).
  function ordre() {
    const rang = d => wins.has(d) ? wins.get(d).place : d;
    return [...new Set([...docs(), ...wins.keys()])].filter(d => rang(d).isConnected).sort((a, b) => rang(a).compareDocumentPosition(rang(b)) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
  }
  function voisin(d, pas) { const L = ordre(); remplacer(d, L[(L.indexOf(d) + pas + L.length) % L.length], pas); }
  function remplacer(d, n, pas = 0) { // remplace le document affiché, dans la même fenêtre et au même endroit
    if (!n || n === d) return; if (wins.has(n)) wins.get(n).close();
    const e = wins.get(d).el, cote = e.classList.contains('gdf-cote'), { left, top, width, height } = e.style; wins.get(d).close();
    const w = openWin(n); if (cote) w.cote(true); Object.assign(w.el.style, { left, top, width, height }); (pas ? w.el.querySelector(`[data-a=${pas > 0 ? 'suiv' : 'prec'}]`) : w.el.querySelector('.gdf-onglets [aria-selected=true]'))?.focus({ preventScroll: true }); return w;
  }
  /* Lire un document : sur grand écran, panneau fixe à droite des questions ; un autre document prend la place du premier
     (onglets en haut du panneau). Pour comparer deux documents, le bouton ◨ détache le premier en fenêtre libre. */
  function lire(d) {
    const fixe = [...wins.values()].find(w => w.el.classList.contains('gdf-cote') && w.el.isConnected);
    if (wins.has(d)) return openWin(d);
    if (fixe) { fixe.el.classList.remove('gdf-min'); return remplacer(fixe.d, d); }
    const w = openWin(d); if (innerWidth >= 1000) w.cote(true); return w;
  }
  // Taille du texte des documents, gardée sur l'appareil.
  const TAILLES = [1, 1.15, 1.3, 1.5]; let taille = 0; try { taille = Math.max(0, Math.min(3, Number(localStorage.getItem('gatl-docs-taille')) || 0)); } catch {}
  const grossir = pas => { taille = Math.max(0, Math.min(3, taille + pas)); try { localStorage.setItem('gatl-docs-taille', taille); } catch {} for (const w of wins.values()) w.zoom(); };
  const court = t => { const m = t.match(/^(DR\s?\d+)\s*[·:–-]\s*(.+)$/i); return m ? m[1] + ' · ' + (m[2].length > 22 ? m[2].slice(0, 20).trim() + '…' : m[2]) : t.length > 28 ? t.slice(0, 26).trim() + '…' : t; };
  function openWin(d) {
    if (wins.has(d)) { const w = wins.get(d); w.el.classList.remove('gdf-min'); w.el.style.zIndex = ++zTop; return w; }
    const win = document.createElement('section'); win.className = 'gdf-win'; win.dataset.gfIgnore = ''; win.setAttribute('role', 'dialog'); win.setAttribute('aria-label', titleOf(d));
    const W = Math.min(560, innerWidth * 0.46), H = Math.min(innerHeight * 0.72, 640), off = (cascade++ % 5) * 28;
    Object.assign(win.style, { width: W + 'px', height: H + 'px', left: Math.max(8, innerWidth - W - 24 - off) + 'px', top: (70 + off) + 'px', zIndex: ++zTop });
    const head = document.createElement('div'); head.className = 'gdf-head';
    head.innerHTML = `<span></span><button type="button" data-a="prec" title="Document précédent" aria-label="Document précédent">◀</button><button type="button" data-a="suiv" title="Document suivant" aria-label="Document suivant">▶</button><button type="button" data-a="cote" title="Panneau fixe à droite, à côté des questions" aria-label="Panneau latéral" aria-pressed="false">◨</button><button type="button" data-a="fs" title="Plein écran" aria-label="Plein écran">⛶</button><button type="button" data-a="min" title="Réduire">–</button><button type="button" data-a="x" title="Fermer et remettre le document dans la page">✕</button>`;
    head.querySelector('span').textContent = '📄 ' + titleOf(d);
    // Les champs déplacés gardent leurs écouteurs (collage bloqué) et leurs réponses restent
    // enregistrées : atelier.js conserve les réponses en mémoire, pas en relisant la page.
    const outils = document.createElement('div'); outils.className = 'gdf-outils'; outils.innerHTML = '<div class="gdf-onglets" role="tablist" aria-label="Documents de l’exercice"></div><button type="button" data-z="-1" aria-label="Réduire le texte">A−</button><button type="button" data-z="1" aria-label="Agrandir le texte">A+</button>';
    outils.onclick = e => { const z = e.target.closest('[data-z]'); if (z) grossir(Number(z.dataset.z)); };
    const champs = d.querySelectorAll('input:not([type=hidden]),textarea,select');
    const body = document.createElement('div'); body.className = 'gdf-body';
    // on déplace (sans copier) le contenu : les champs, cases et plans restent les mêmes
    const isDetails = d.matches('details');
    const moved = isDetails ? [...d.childNodes].filter(n => !(n.nodeType === 1 && n.matches('summary'))) : [d];
    const place = document.createElement('div'); place.className = 'gdf-place';
    place.innerHTML = 'Ce document est ouvert dans une fenêtre à côté. <button type="button">Le remettre ici</button>';
    if (isDetails) { for (const n of moved) body.append(n); d.append(place); d.open = true; }
    else { d.replaceWith(place); body.append(d); }
    if (champs.length) { const n = document.createElement('p'); n.className = 'gdf-note-champs'; n.textContent = '✍️ Tu peux répondre ici : tes réponses sont enregistrées comme dans la page, et le collage y reste bloqué.'; body.prepend(n); }
    win.append(head, outils, body); document.body.append(win);
    const titre = titleOf(d); body.tabIndex = 0; body.scrollTop = lecture[titre] || 0;
    body.addEventListener('scroll', () => { if (!win.isConnected) return; lecture[titre] = Math.round(body.scrollTop); clearTimeout(body.gdfT); body.gdfT = setTimeout(garderLecture, 200); }, { passive: true });
    const cote = on => { win.classList.toggle('gdf-cote', on); head.querySelector('[data-a=cote]').setAttribute('aria-pressed', String(on)); if (on) for (const [o, x] of wins) if (o !== d && x.el.classList.contains('gdf-cote')) x.cote(false); majCote(); };
    if (ordre().length + (wins.has(d) ? 0 : 1) < 2) head.querySelectorAll('[data-a=prec],[data-a=suiv]').forEach(b => { b.hidden = true; });
    const zoom = () => { body.style.zoom = TAILLES[taille]; outils.querySelector('[data-z="-1"]').disabled = !taille; outils.querySelector('[data-z="1"]').disabled = taille === 3; }; zoom();
    const w = { el: win, d, moved, place, cote, zoom };
    const close = () => { if (fsEl() === win) fsToggle(win); if (isDetails) { for (const n of moved) d.insertBefore(n, place); place.remove(); } else place.replaceWith(d); win.remove(); wins.delete(d); garderLecture(); majCote(); };
    w.close = close; wins.set(d, w);
    const L = ordre(), T = outils.querySelector('.gdf-onglets');
    if (L.length > 1) for (const x of L) { const b = document.createElement('button'), t = titleOf(x); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(x === d)); b.textContent = court(t); b.title = t; b.onclick = () => remplacer(d, x); T.append(b); }
    const montrerOnglet = () => { const b = T.querySelector('[aria-selected=true]'); if (b) T.scrollLeft = b.offsetLeft - T.offsetLeft - (T.clientWidth - b.offsetWidth) / 2; }; montrerOnglet(); requestAnimationFrame(montrerOnglet);
    win.classList.toggle('gdf-multi', L.length > 1);
    place.querySelector('button').onclick = close;
    head.onclick = e => { const a = e.target.closest('button')?.dataset.a; if (a === 'x') close(); else if (a === 'min') { win.classList.toggle('gdf-min'); majCote(); } else if (a === 'cote') cote(!win.classList.contains('gdf-cote')); else if (a === 'prec' || a === 'suiv') voisin(d, a === 'suiv' ? 1 : -1); else if (a === 'fs') fsToggle(win); };
    win.addEventListener('pointerdown', () => { win.style.zIndex = ++zTop; });
    // déplacement par la barre de titre
    head.addEventListener('pointerdown', e => {
      if (e.target.closest('button') || fsEl() === win || win.classList.contains('gdf-cote')) return;
      const r = win.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top; head.setPointerCapture(e.pointerId);
      const mv = ev => { win.style.left = Math.min(innerWidth - 80, Math.max(-r.width + 120, ev.clientX - dx)) + 'px'; win.style.top = Math.min(innerHeight - 40, Math.max(0, ev.clientY - dy)) + 'px'; };
      const up = () => { head.removeEventListener('pointermove', mv); head.removeEventListener('pointerup', up); head.removeEventListener('pointercancel', up); };
      head.addEventListener('pointermove', mv); head.addEventListener('pointerup', up); head.addEventListener('pointercancel', up);
    });
    return w;
  }

  // bouton « Ouvrir à côté » dans chaque document, et liste des documents
  const dock = document.createElement('div'); dock.className = 'gdf-dock'; dock.dataset.gfIgnore = '';
  const list = document.createElement('div'); list.className = 'gdf-list'; list.hidden = true;
  const docsBtn = document.createElement('button'); docsBtn.type = 'button'; docsBtn.className = 'gdf-btn'; docsBtn.hidden = true; docsBtn.setAttribute('aria-expanded', 'false');
  // Icône toujours visible ; texte caché sur petit écran, mais toujours lu par la synthèse vocale.
  const nommer = (b, ico, txt) => { if (b.dataset.nom === ico + txt) return; b.dataset.nom = ico + txt; const i = document.createElement('span'), t = document.createElement('span'); i.setAttribute('aria-hidden', 'true'); i.textContent = ico; t.className = 'gdf-txt'; t.textContent = ' ' + txt; b.replaceChildren(i, t); b.setAttribute('aria-label', txt); };
  const lister = o => { list.hidden = !o; docsBtn.setAttribute('aria-expanded', String(o)); if (o) renderList(); };
  const fsBtn = document.createElement('button'); fsBtn.type = 'button'; fsBtn.className = 'gdf-btn'; fsBtn.title = 'Afficher la page en plein écran (Échap pour sortir)';
  const fsLabel = () => { fsEl() === document.documentElement ? nommer(fsBtn, '🗗', 'Quitter le plein écran') : nommer(fsBtn, '⛶', 'Plein écran'); };
  fsBtn.onclick = () => fsToggle(document.documentElement); document.addEventListener('fullscreenchange', fsLabel); fsLabel();
  docsBtn.onclick = () => lister(list.hidden); document.addEventListener('keydown', e => { if (e.key === 'Escape' && !list.hidden) { lister(false); docsBtn.focus(); } });
  const pinBtn = document.createElement('button'); pinBtn.type = 'button'; pinBtn.className = 'gdf-btn'; nommer(pinBtn, '📌', 'Détacher une zone'); pinBtn.title = 'Clique ensuite sur n’importe quel cadre de la page (plan, tableau, consigne…) pour l’ouvrir dans une fenêtre flottante';
  let pinMode = false, hov = null;
  const pinOff = () => { pinMode = false; hov?.classList.remove('gdf-hover'); hov = null; document.documentElement.classList.remove('gdf-pin'); nommer(pinBtn, '📌', 'Détacher une zone'); };
  const pickable = t => { const b = t?.closest?.(ZONE); if (!b || b.closest('.gdf-win, .gdf-dock, header, nav, #catalog') || b.matches('main, body, html, #sheet')) return null; return b; };
  pinBtn.onclick = e => { e.stopPropagation(); if (pinMode) return pinOff(); pinMode = true; document.documentElement.classList.add('gdf-pin'); nommer(pinBtn, '✕', 'Annuler (clique un cadre)'); };
  document.addEventListener('mouseover', e => { if (!pinMode) return; const b = pickable(e.target); if (b === hov) return; hov?.classList.remove('gdf-hover'); hov = b; b?.classList.add('gdf-hover'); }, true);
  document.addEventListener('click', e => { if (!pinMode || e.target.closest('.gdf-dock')) return; e.preventDefault(); e.stopPropagation(); const b = pickable(e.target); pinOff(); if (b) openWin(b); }, true);
  document.addEventListener('keydown', e => { if (pinMode && e.key === 'Escape') pinOff(); });
  dock.append(list, docsBtn, pinBtn, fsBtn);
  dock.setAttribute('role', 'toolbar'); dock.setAttribute('aria-label', 'Outils de la page');
  const attach = () => { if (!dock.isConnected) document.body.append(dock); document.documentElement.classList.add('gdf-barre'); const c = document.getElementById('cfBouton'); if (c && c.parentElement !== dock) { c.classList.add('gdf-btn'); dock.append(c); } };

  const ZONE = 'section, article, figure, fieldset, details, table, .card, .panel, .doc, [class*="doc"], [class*="card"], [class*="panel"], div[class]';
  function blocFromHead(h) {
    let b = h.closest('details') && h.matches('summary') ? h.parentElement : h.parentElement?.closest(ZONE);
    if (h.matches('caption')) b = h.closest('table');
    if (!b || b === document.body || b.matches('main, body, html, #sheet, #catalog, .gdf-win, .gdf-dock') || b.closest('.gdf-win, .gdf-dock, header, nav, #catalog, #st-sms, #st-ring')) return null;
    const r = b.getBoundingClientRect(); if (r.height > innerHeight * 2.6 || r.width < 120) return null;
    if (b.querySelectorAll('input:not([type=hidden]), textarea, select').length > 3) return null; // zone de questions, pas un document
    return b;
  }
  function docs() {
    const set = new Set([...document.querySelectorAll(DOCS)].filter(d => d.querySelector(':scope > summary')));
    for (const d of document.querySelectorAll(DOC_CLASSES)) if (d.getBoundingClientRect().height > 30 && !d.matches('main, body')) set.add(d);
    for (const h of document.querySelectorAll(HEAD)) { if (!DOC_TITRE.test(h.textContent || '')) continue; const b = blocFromHead(h); if (b) set.add(b); }
    // ni doublon imbriqué, ni élément déjà flottant, ni bloc invisible
    const list = [...set].filter(d => !d.closest('.gdf-win, .gdf-dock') && d.isConnected && (d.offsetParent !== null || d.matches('details')));
    return list.filter(d => !list.some(o => o !== d && o.contains(d)));
  }
  function renderList() {
    list.replaceChildren(); const all = docs();
    const h = document.createElement('div'); h.style.cssText = 'padding:6px 10px;font:700 12.5px system-ui;color:#53677b'; h.textContent = 'Ouvrir un document à côté des questions'; list.append(h);
    for (const d of all) { const b = document.createElement('button'); b.type = 'button'; b.textContent = '📄 ' + titleOf(d); b.onclick = () => { lister(false); lire(d); }; list.append(b); }
  }
  // « Utilise DR1 et DR2 » : chaque document cité dans une consigne ou une question s'ouvre d'un clic, juste à côté du texte.
  function lier() {
    const parNumero = new Map(); for (const d of ordre()) { const m = titleOf(d).match(/^\W*DR\s?(\d+)\b/i); if (m && !parNumero.has(m[1])) parNumero.set(m[1], d); }
    if (!parNumero.size) return;
    for (const e of document.querySelectorAll('#sheet p, #sheet legend, #sheet label, #sheet li')) {
      if (e.closest('.gdf-win, .gdf-dock, .scn, .docs') || e.querySelector('p, li, label, .gdf-liens') || [...parNumero.values()].some(d => d.contains(e))) continue;
      const nums = [...new Set([...e.textContent.matchAll(/\bDR\s?(\d+)\b/gi)].map(m => m[1]))].filter(n => parNumero.has(n)); if (!nums.length) continue;
      const s = document.createElement('span'); s.className = 'gdf-liens';
      for (const n of nums) { const b = document.createElement('button'); b.type = 'button'; b.className = 'gdf-open'; b.textContent = '📄 DR' + n; b.setAttribute('aria-label', 'Ouvrir le document DR' + n + ' à côté'); b.onclick = ev => { ev.preventDefault(); ev.stopPropagation(); const d = ordre().find(x => new RegExp('^\\W*DR\\s?' + n + '\\b', 'i').test(titleOf(x))); if (d) lire(d); }; s.append(b); }
      e.append(s);
    }
  }
  function scan() {
    attach();
    for (const [d, w] of wins) if (!d.isConnected) { w.el.remove(); wins.delete(d); majCote(); } // la page a été reconstruite
    const all = docs();
    for (const d of all) {
      const s = headOf(d) || (() => { const x = document.createElement('div'); x.className = 'gdf-barre-doc'; d.prepend(x); return x; })();
      if (s && !s.querySelector('.gdf-open')) {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'gdf-open'; b.textContent = 'Ouvrir à côté'; b.title = 'Lire ce document à côté des questions';
        b.onclick = e => { e.preventDefault(); e.stopPropagation(); lire(d); };
        s.append(b);
      }
    }
    lier();
    docsBtn.hidden = !all.length; nommer(docsBtn, '📄', `Documents (${all.length})`);
    if (!all.length) lister(false);
  }
  let timer = 0; const later = () => { clearTimeout(timer); timer = setTimeout(scan, 150); };
  const start = () => { scan(); new MutationObserver(later).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'open'] }); }; // RC9 : rescan aussi quand une section cachée devient visible (après connexion)
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true }); else start();
  // P2 · 16/12 : un document détaché doit rester dans le PDF imprimé. Avant l'impression on le remet
  // à sa place dans la page (les champs de réponse gardent leur valeur : le nœud est déplacé, pas recréé),
  // et on rouvre les mêmes fenêtres juste après.
  let aRouvrir = [];
  const redocker = () => { if (!wins.size) return; if (!aRouvrir.length) aRouvrir = [...wins.keys()]; for (const w of [...wins.values()]) w.close(); };
  const rouvrir = () => { const l = aRouvrir; aRouvrir = []; for (const d of l) if (d.isConnected) openWin(d); scan(); };
  addEventListener('beforeprint', redocker);
  addEventListener('afterprint', rouvrir);
  if (window.matchMedia) { const mq = matchMedia('print'); mq.addEventListener?.('change', e => { if (e.matches) redocker(); else rouvrir(); }); }

  window.GATLDocsFlottants = { ouvrir: openWin, lire, scan, redocker, rouvrir,
    fermerTout: () => { aRouvrir = []; for (const w of [...wins.values()]) w.close(); },
    get ouvertes() { return wins.size; } };
})();

// 18/12 · couche smartphone (mobile.js, même dossier) : uniquement sous 760 px de large.
(() => { try { const src = document.currentScript && document.currentScript.src; if (!src || window.__gatlMobile || document.getElementById('gatl-mobile-js')) return; const s = document.createElement('script'); s.id = 'gatl-mobile-js'; s.src = new URL('mobile.js', src).href; document.head.append(s); } catch {} })();
