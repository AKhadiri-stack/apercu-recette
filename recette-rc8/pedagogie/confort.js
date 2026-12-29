'use strict';
/* Confort de lecture : taille, espacement, police simple, fond crème, règle de lecture et lecture à voix haute.
   Réglages gardés dans ce navigateur, jamais envoyés. Les réponses et l'impression ne sont pas modifiées. */
(() => {
  if (window.GATLConfort || window.top !== window.self) return;
  const CLE = 'gatl-confort', DEFAUT = { taille: 1, espace: false, police: false, creme: false, regle: false };
  let r = { ...DEFAUT }; try { r = { ...DEFAUT, ...JSON.parse(localStorage.getItem(CLE)) }; } catch {}
  const TAILLES = [[1, 'Normale'], [1.15, 'Grande'], [1.3, 'Très grande'], [1.5, 'Maximale']], R = document.documentElement;
  const el = (n, t, c) => { const e = document.createElement(n); if (t != null) e.textContent = t; if (c) e.className = c; return e; };
  const style = el('style'); style.textContent = `
    @media screen{
      html[data-cf-taille] main{zoom:var(--cf-taille)}
      html:is([data-cf-taille],[data-cf-espace]) main :is(p,li,h1,h2,h3,legend,label,summary,td,th,dd,button,a,strong){overflow-wrap:anywhere}
      @media(max-width:700px){html[data-cf-taille] main{zoom:min(var(--cf-taille),1.3)}html[data-cf-taille] main :is(td,th,td input,td select){min-width:0!important}html[data-cf-taille] main table{max-width:100%}html[data-cf-taille] main :is(select,input,textarea,fieldset){max-width:100%;min-width:0}}
      html[data-cf-espace] main :is(p,li,td,th,dd,dt,label,legend,summary,h1,h2,h3,textarea,input,select,button){letter-spacing:.05em!important;word-spacing:.14em!important}
      html[data-cf-espace] main :is(p,li,td,th,dd,label,summary,textarea){line-height:1.85!important}
      html[data-cf-police] main,html[data-cf-police] main *:not(svg *){font-family:Verdana,"DejaVu Sans",Tahoma,sans-serif!important;font-style:normal!important}
      html[data-cf-creme] body,html[data-cf-creme] main :is(.work,.card,.annex,.carte,.panel,.scn,fieldset,details){background-color:#fdf6e3!important;background-image:none}
      #cfRegle{position:fixed;left:0;right:0;height:3.2em;pointer-events:none;z-index:2147483000;border-block:3px solid #b55d0a;box-shadow:0 0 0 200vmax #14263c2e}
      .cfLu{outline:3px solid #b55d0a!important;outline-offset:3px}}
    #cfBouton,#cfPanneau button,#cfPanneau select{font:700 15px/1.3 system-ui,sans-serif;min-height:42px;border-radius:10px;cursor:pointer}
    #cfBouton{position:fixed;left:12px;bottom:12px;z-index:2147483100;padding:8px 13px;border:2px solid #fff;background:#14324f;color:#fff;box-shadow:0 3px 12px #0004}
    #cfBouton.gdf-btn{position:static}html.gdf-barre #cfPanneau{left:auto;right:12px;bottom:56px}
    #cfPanneau{position:fixed;left:12px;bottom:64px;z-index:2147483100;width:min(330px,calc(100vw - 24px));max-height:calc(100vh - 90px);overflow:auto;padding:14px 16px;border-radius:14px;border:1px solid #b9c7d6;background:#fff;color:#14263c;box-shadow:0 10px 34px #0004;font:15px/1.45 system-ui,sans-serif}
    #cfPanneau h2{margin:0 0 8px;font-size:18px;color:#14324f}#cfPanneau label{display:flex;align-items:center;gap:10px;min-height:42px;font-weight:600;color:#14263c}#cfPanneau input{width:22px;height:22px;flex:none;margin:0;display:inline-block}
    #cfPanneau select{width:auto;flex:1;display:inline-block;padding:6px;border:1px solid #7a8da1;background:#fff;color:#14263c}#cfPanneau .cfB{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}#cfPanneau button{border:0;padding:8px 12px;background:#14324f;color:#fff}#cfPanneau button.cfS{background:#e5eef6;color:#14263c}#cfPanneau p{margin:8px 0 0;color:#40566c}
    @media print{#cfBouton,#cfPanneau,#cfRegle{display:none!important}}`;
  const bouton = el('button', 'Aa Confort'), panneau = el('section'), regle = el('div'), message = el('p');
  let lecture = false;
  function appliquer() {
    for (const k of ['espace', 'police', 'creme']) r[k] ? R.setAttribute('data-cf-' + k, '') : R.removeAttribute('data-cf-' + k);
    if (r.taille > 1) { R.setAttribute('data-cf-taille', ''); R.style.setProperty('--cf-taille', r.taille); } else R.removeAttribute('data-cf-taille');
    regle.hidden = !r.regle; regle.style.display = r.regle ? '' : 'none';
    try { localStorage.setItem(CLE, JSON.stringify(r)); } catch {}
  }
  const taire = () => { window.speechSynthesis?.cancel(); document.querySelectorAll('.cfLu').forEach(x => x.classList.remove('cfLu')); };
  function dire(texte, bloc) {
    taire(); texte = texte.replace(/\s+/g, ' ').trim(); if (!texte) return;
    const m = new SpeechSynthesisUtterance(texte.replace(/\bDR ?(\d)/g, 'document réponse $1').replace(/\bAC ?(\d)/g, 'activité $1').replace(/\bWMS\b/g, 'logiciel de stock')); m.lang = 'fr-FR'; m.rate = .92;
    const v = speechSynthesis.getVoices().find(x => /^fr/i.test(x.lang)); if (v) m.voice = v;
    bloc?.classList.add('cfLu'); m.onend = m.onerror = () => bloc?.classList.remove('cfLu'); speechSynthesis.speak(m);
  }
  function monter() {
    panneau.id = 'cfPanneau'; panneau.hidden = true; panneau.setAttribute('role', 'dialog'); panneau.setAttribute('aria-label', 'Confort de lecture'); regle.id = 'cfRegle'; regle.setAttribute('aria-hidden', 'true');
    bouton.id = 'cfBouton'; bouton.replaceChildren(el('span', 'Aa'), el('span', ' Confort', 'gdf-txt')); bouton.setAttribute('aria-label', 'Aa Confort'); bouton.type = 'button'; bouton.setAttribute('aria-expanded', 'false'); bouton.setAttribute('aria-controls', 'cfPanneau');
    const taille = el('select'), lt = el('label', 'Taille du texte'); TAILLES.forEach(([v, t]) => taille.append(new Option(t, v))); taille.value = r.taille; taille.onchange = () => { r.taille = +taille.value; appliquer(); }; lt.append(taille);
    const cases = [['espace', 'Lettres et lignes plus espacées'], ['police', 'Police simple'], ['creme', 'Fond crème'], ['regle', 'Règle de lecture']].map(([k, t]) => { const l = el('label'), c = el('input'); c.type = 'checkbox'; c.checked = r[k]; c.onchange = () => { r[k] = c.checked; appliquer(); }; l.append(c, t); return l; });
    const b = el('div', null, 'cfB'), voix = 'speechSynthesis' in window;
    if (voix) { const e = el('button', 'Écouter un passage'), s = el('button', 'Arrêter', 'cfS'); e.type = s.type = 'button'; e.onclick = () => { const sel = String(getSelection()); if (sel.trim()) return dire(sel); lecture = true; message.textContent = 'Touche le paragraphe à écouter.'; }; s.onclick = () => { lecture = false; message.textContent = ''; taire(); }; b.append(e, s); }
    const z = el('button', 'Tout remettre', 'cfS'); z.type = 'button'; z.onclick = () => { r = { ...DEFAUT }; taille.value = 1; cases.forEach(l => { l.firstChild.checked = false; }); appliquer(); }; b.append(z);
    message.setAttribute('role', 'status'); panneau.append(el('h2', 'Confort de lecture'), lt, ...cases, b, message, el('p', 'Tes réponses ne changent pas.'));
    const basculer = o => { panneau.hidden = !o; bouton.setAttribute('aria-expanded', o); if (o) taille.focus(); };
    bouton.onclick = () => basculer(panneau.hidden);
    addEventListener('keydown', e => { if (e.key === 'Escape' && !panneau.hidden) { basculer(false); bouton.focus(); } });
    addEventListener('pointermove', e => { if (r.regle) regle.style.top = `calc(${e.clientY}px - 1.6em)`; }, { passive: true });
    document.addEventListener('focusin', e => { if (r.regle && !panneau.contains(e.target)) regle.style.top = `calc(${e.target.getBoundingClientRect().top}px)`; });
    document.addEventListener('click', e => {                       // un seul passage à la fois ; le clic d'écoute n'active rien d'autre
      if (!lecture || panneau.contains(e.target) || e.target === bouton) return;
      const bloc = e.target.closest('p,li,td,th,dd,legend,summary,h1,h2,h3,label'); if (!bloc) return;
      e.preventDefault(); e.stopPropagation(); lecture = false; message.textContent = ''; dire(bloc.innerText, bloc);
    }, true);
    document.head.append(style); document.body.append(regle, panneau, bouton); appliquer();
    const barre = document.querySelector('.gdf-dock'); if (barre) { bouton.classList.add('gdf-btn'); barre.append(bouton); }   // barre commune de fenetres-docs.js
  }
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', monter) : monter();
  window.GATLConfort = { reglages: () => ({ ...r }) };
})();
