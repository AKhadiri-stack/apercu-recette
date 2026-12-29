'use strict';
/* Schéma « ma place dans la supply chain » : l'élève déplace des étapes (souris, doigt, ou boutons au clavier).
   Le schéma est rangé dans le même champ texte qu'avant : « Fournisseur → ★ Réception → Client », puis la phrase de l'élève à la ligne.
   Un ancien texte n'est donc jamais perdu : sans flèche, il devient la phrase ; avec des flèches, il devient le schéma. */
window.GATLSchemaChaine = (() => {
  const ETAPES = ['Producteur', 'Fournisseur', 'Transport amont', 'Réception', 'Contrôle', 'Mise en stock', 'Préparation de commandes', 'Emballage', 'Expédition', 'Transport aval', 'Magasin', 'Client final', 'Retours'];
  const el = (t, x, c) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; };
  const lire = v => { const t = String(v || ''), i = t.indexOf('\n'), un = i < 0 ? t : t.slice(0, i), suite = i < 0 ? '' : t.slice(i + 1);
    if (!/→|->/.test(un) && !/^★ /.test(un)) return { etapes: [], phrase: t };
    return { etapes: un.split(/\s*(?:→|->)\s*/).map(x => x.trim()).filter(Boolean).map(x => ({ nom: x.replace(/^★\s*/, ''), moi: x.startsWith('★') })), phrase: suite }; };
  const ecrire = d => { const l = d.etapes.map(x => (x.moi ? '★ ' : '') + x.nom).join(' → ');
    return d.etapes.length === 1 && !d.etapes[0].moi ? l + ' →' + (d.phrase ? '\n' + d.phrase : '') : l ? l + (d.phrase ? '\n' + d.phrase : '') : d.phrase; };
  let style = false;
  const CSS = `.sch{border:1px solid #b9cfe3;border-radius:12px;background:#f7fbff;padding:10px 12px;margin:8px 0;min-width:0}.sch .sch-titre{font-weight:700;margin:0 0 4px}.sch p{margin:4px 0 8px;font-weight:400}
  .sch ol{list-style:none;margin:8px 0;padding:0;display:flex;flex-wrap:wrap;gap:10px 26px}.sch li{position:relative;background:#fff;border:2px solid #7d9ab5;border-radius:10px;padding:6px 8px;width:172px;max-width:100%}
  .sch li:not(:last-child)::after{content:"→";position:absolute;right:-24px;top:50%;transform:translateY(-50%);font-weight:800;font-size:20px;color:#145c9e}.sch li.moi{border-color:#b65200;background:#fff6e8}.sch li.pris{opacity:.55;border-style:dashed}
  .sch .sch-nom{display:block;font-weight:700;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;padding:6px 2px;overflow-wrap:anywhere}.sch .sch-nom small{display:block;color:#8a3d00;font-weight:700}
  .sch .sch-b{display:flex;gap:4px}.sch .sch-b button{flex:1;min-width:0;min-height:36px;padding:2px!important;margin:0;font-size:15px;line-height:1.1}
  html .sch button{background:#fff!important;color:#145c9e!important;border:1px solid #145c9e!important;border-radius:8px;font-weight:700;cursor:pointer}html .sch button:disabled{color:#5b6d7e!important;border-color:#b9cfe3!important;cursor:default}html .sch button[aria-pressed=true]{background:#b65200!important;color:#fff!important;border-color:#b65200!important}
  .sch .sch-ajout{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.sch .sch-ajout button{min-height:40px;padding:4px 10px!important;margin:0}`;
  /** objet[cle] garde le texte ; change() est appelé après chaque modification. */
  function champ(objet, cle, change, { titre = 'Ma place dans la supply chain', max = 1500 } = {}) {
    if (!style) { style = true; const s = el('style'); s.textContent = CSS; document.head.append(s); }
    const d = lire(objet[cle]), z = el('div', null, 'sch'), ol = el('ol'), info = el('p', '', 'sch-info'), ajout = el('div', null, 'sch-ajout'); z.setAttribute('role', 'group'); z.setAttribute('aria-label', titre); info.setAttribute('role', 'status'); ol.setAttribute('aria-label', 'Mon schéma, dans l’ordre');
    const garder = t => { objet[cle] = ecrire(d).slice(0, max); change(); if (t) info.textContent = t; };
    const bouton = (t, nom, f) => { const b = el('button', t); b.type = 'button'; b.setAttribute('aria-label', nom); b.title = nom; b.onclick = f; return b; };
    const refaire = (i, k) => { dessiner(); (ol.children[i]?.querySelectorAll('button')[k] || ajout.querySelector('button'))?.focus({ preventScroll: true }); };
    const deplacer = (i, n, k) => { const [x] = d.etapes.splice(i, 1); d.etapes.splice(n, 0, x); garder(`${x.nom} : place ${n + 1} sur ${d.etapes.length}.`); refaire(n, k); };
    function glisser(ev, li, x) {
      if (ev.button) return; ev.preventDefault(); let bouge = false; li.classList.add('pris');
      const va = e => { bouge = true; const c = document.elementsFromPoint(e.clientX, e.clientY).find(n => n.parentNode === ol && n !== li); if (!c) return; const r = c.getBoundingClientRect(), L = [...ol.children]; if (r.top > li.getBoundingClientRect().bottom || L.indexOf(c) !== L.indexOf(li)) { L.indexOf(c) > L.indexOf(li) ? c.after(li) : c.before(li); } };
      const fin = () => { document.removeEventListener('pointermove', va); document.removeEventListener('pointerup', fin); document.removeEventListener('pointercancel', fin); li.classList.remove('pris'); if (!bouge) return; const n = [...ol.children].indexOf(li), i = d.etapes.indexOf(x); if (n !== i) { d.etapes.splice(i, 1); d.etapes.splice(n, 0, x); garder(`${x.nom} : place ${n + 1} sur ${d.etapes.length}.`); } dessiner(); };
      document.addEventListener('pointermove', va); document.addEventListener('pointerup', fin); document.addEventListener('pointercancel', fin);
    }
    function dessiner() {
      ol.replaceChildren(...d.etapes.map((x, i) => {
        const li = el('li', null, x.moi ? 'moi' : ''), n = el('span', x.nom, 'sch-nom'), b = el('div', null, 'sch-b'); if (x.moi) n.append(el('small', '★ C’est ici que je travaille'));
        n.addEventListener('pointerdown', e => glisser(e, li, x));
        const g = bouton('◀', `Avancer ${x.nom} d’une place`, () => deplacer(i, i - 1, 0)), r = bouton('▶', `Reculer ${x.nom} d’une place`, () => deplacer(i, i + 1, 1)); g.disabled = !i; r.disabled = i === d.etapes.length - 1;
        const m = bouton('★', `Je travaille à l’étape ${x.nom}`, () => { x.moi = !x.moi; garder(x.moi ? `Ta place : ${x.nom}.` : ''); refaire(i, 2); }); m.setAttribute('aria-pressed', x.moi);
        b.append(g, r, m, bouton('✕', `Retirer ${x.nom}`, () => { d.etapes.splice(i, 1); garder(`${x.nom} retirée du schéma.`); refaire(Math.min(i, d.etapes.length - 1), 3); })); li.append(n, b); return li; }));
      ajout.replaceChildren(...ETAPES.filter(t => !d.etapes.some(x => x.nom === t)).map(t => bouton('+ ' + t, 'Ajouter ' + t, () => { d.etapes.push({ nom: t, moi: false }); garder(`${t} ajoutée à la fin.`); dessiner(); ajout.querySelector('button')?.focus({ preventScroll: true }); })));
      if (!info.textContent) info.textContent = d.etapes.length ? (d.etapes.some(x => x.moi) ? '' : 'Appuie sur ★ à l’étape où tu travailles.') : 'Ton schéma est vide. Ajoute une première étape.';
    }
    const l = el('label', 'Ma phrase pour expliquer le schéma (facultatif)'), t = el('textarea'); t.rows = 2; t.maxLength = max - 400; t.value = d.phrase; t.oninput = () => { d.phrase = t.value; garder(); }; l.append(t);
    z.append(el('p', titre, 'sch-titre'), el('p', 'Ajoute les étapes, puis fais-les glisser pour les mettre dans l’ordre. Marque d’une étoile ★ l’étape où tu travailles.'), ol, info, ajout, l); dessiner(); return z;
  }
  return { champ, lire, ecrire, ETAPES };
})();
