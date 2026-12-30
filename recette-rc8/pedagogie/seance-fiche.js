'use strict';
/* Fiche d'une séance : impression A4, vrai fichier PDF et affichage au vidéoprojecteur.
   Ne reçoit que la séance (classe, date, horaires, objectifs, exercices, consignes) : aucune donnée d'élève n'entre ici. */
window.GATLFicheSeance = (() => {
  const h = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const para = t => String(t || '').split(/\n+/).map(x => x.trim()).filter(Boolean);
  const min = n => Number(n) > 0 ? n + ' min' : '';
  const CSS = `@page{size:A4;margin:15mm}*{box-sizing:border-box}:root{color-scheme:light;background:#fff}body{background:#fff;margin:0 auto;max-width:180mm;padding:8mm 0;font:12pt/1.45 Arial,Helvetica,sans-serif;color:#111}
.outils{position:sticky;top:0;display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:10px 14px;margin-bottom:6mm;background:#e8f3fc;font-size:11pt}.outils button{font:inherit;font-weight:700;padding:9px 14px;border:0;border-radius:8px;background:#1d6fb8;color:#fff;cursor:pointer}
h1{margin:0 0 2mm;font-size:20pt;line-height:1.2;color:#14406b}h2{margin:6mm 0 2mm;font-size:14pt;color:#14406b;break-after:avoid}p{margin:1.5mm 0}.quand{font-size:13pt;font-weight:700}.cadre{padding:3mm 5mm;border:1.5px solid #5aa9e6;border-radius:3mm;break-inside:avoid}
ol.exos{list-style:none;margin:0;padding:0}ol.exos>li{display:grid;grid-template-columns:11mm minmax(0,1fr) auto;gap:0 3mm;padding:3mm 0;border-top:1px solid #9bb7d0;break-inside:avoid}ol.exos .n{font-size:15pt;font-weight:700;color:#1d6fb8}ol.exos b{font-size:12.5pt}ol.exos .d{font-weight:700;white-space:nowrap}ol.exos .c{grid-column:2/4}.petit{font-size:10pt;color:#444}ul{margin:1mm 0;padding-left:6mm}
body.projo{max-width:none;padding:0 4vw 4vh;font-size:clamp(20px,2.1vw,40px);line-height:1.35}body.projo .outils{font-size:15px;margin:0 -4vw 2vh}body.projo h1{font-size:1.9em}body.projo h2{font-size:1.25em;margin:.8em 0 .3em}body.projo .quand,body.projo ol.exos b{font-size:1.08em}body.projo ol.exos>li{grid-template-columns:1.8em minmax(0,1fr) auto;padding:.45em 0}body.projo ol.exos .n{font-size:1.3em}@media screen{body.projo .petit{display:none}}
@media print{.outils{display:none}body,body.projo{max-width:none;padding:0;font-size:12pt;line-height:1.45}body.projo h1{font-size:20pt}body.projo h2{font-size:14pt}body.projo ol.exos>li{grid-template-columns:11mm minmax(0,1fr) auto;padding:3mm 0}}`;
  function html(f, projo = false) {
    let x = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${h(nomFichier(f))}</title><style>${CSS}</style></head><body class="${projo ? 'projo' : ''}"><div class="outils"><button type="button" id="imp">Imprimer</button><button type="button" id="pro">${projo ? 'Affichage normal' : 'Affichage vidéoprojecteur'}</button></div>`;
    x += `<h1>${h(f.titre)}</h1><p class="quand">${h([f.classe, f.groupe].filter(Boolean).join(' · '))}</p><p class="quand">${h(f.date)} · ${h(f.debut)} à ${h(f.fin)}${f.duree ? ' (' + h(f.duree) + ')' : ''}</p><p class="petit">${h([f.discipline, f.salle && 'salle ' + f.salle].filter(Boolean).join(' · '))}</p>`;
    if (f.objectifs) x += '<h2>Objectifs</h2>' + para(f.objectifs).map(p => `<p>${h(p)}</p>`).join('');
    if (f.consignes) x += '<h2>Consignes</h2><div class="cadre">' + para(f.consignes).map(p => `<p>${h(p)}</p>`).join('') + '</div>';
    x += '<h2>Exercices</h2>' + (f.exos.length ? '<ol class="exos">' + f.exos.map((e, i) => `<li><span class="n">${i + 1}</span><b>${h(e.titre)}</b><span class="d">${h(min(e.duree))}</span>${e.consigne ? `<div class="c">${para(e.consigne).map(p => `<p>${h(p)}</p>`).join('')}</div>` : ''}<span class="c petit">${h(e.type || '')}</span></li>`).join('') + '</ol>' : '<p>Aucun exercice prévu.</p>');
    if (f.competences?.length) x += `<div class="petit"><h2>Compétences travaillées</h2><ul>${f.competences.map(c => `<li>${h(c)}</li>`).join('')}</ul></div>`;
    return x + '</body></html>';
  }
  const nomFichier = f => ['Séance', f.classe, f.groupe, f.iso, f.debut.replace(':', 'h')].filter(Boolean).join(' ').replace(/[\\/:*?"<>|]/g, ' ');
  function ouvrir(f, { projo = false, imprimer = false } = {}) {
    const w = window.open('', '_blank'); if (!w) return false;
    w.document.write(html(f, projo)); w.document.close(); const d = w.document;
    d.getElementById('imp').onclick = () => w.print();
    d.getElementById('pro').onclick = e => { const on = d.body.classList.toggle('projo'); e.target.textContent = on ? 'Affichage normal' : 'Affichage vidéoprojecteur'; };
    if (imprimer) setTimeout(() => { try { w.print(); } catch { /* le bouton Imprimer reste disponible */ } }, 400);
    return true;
  }

  // ---------- fichier PDF : texte sélectionnable, polices Helvetica du lecteur PDF, aucun service externe ----------
  const CP = { '€': 128, '‚': 130, '„': 132, '…': 133, '‰': 137, 'Œ': 140, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151, '™': 153, 'œ': 156, 'Ÿ': 159 };
  const EQUIV = { '→': '>', '←': '<', '⇒': '=>', '−': '-', '‑': '-', '≥': '>=', '≤': '<=', '≠': '<>', '≈': '~', '✕': 'x', '✔': 'v', '✓': 'v', '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', 'ʳ': 'r', 'ᵉ': 'e', '′': "'", '″': '"', '\u202f': '\u00a0', '\u2009': '\u00a0', '\u2003': ' ', '\ufb01': 'fi', 'Σ': 'Somme', 'Δ': 'Écart', '▶': '>', '●': '•', '■': '•', '▪': '•', '∕': '/', '⁄': '/' };
  const permis = c => CP[c] || c.charCodeAt(0) >= 32 && c.charCodeAt(0) < 256 && !(c.charCodeAt(0) > 126 && c.charCodeAt(0) < 160);
  const LETTRES = { 'ı': 'i', 'ł': 'l', 'Ł': 'L', 'đ': 'd', 'Đ': 'D', 'ħ': 'h', 'ə': 'e' };
  /* Lettre absente des polices PDF (ğ, ş, ć) : on garde la lettre sans son signe plutôt que de la perdre. */
  const base = c => permis(c) ? c : LETTRES[c] || [...c.normalize('NFD')].filter(permis).join('');
  const net = t => [...[...String(t ?? '').normalize('NFC')].map(c => EQUIV[c] ?? c).join('')].map(base).join('');
  const perdus = t => [...String(t ?? '').normalize('NFC')].filter(c => !(c in EQUIV) && !base(c) && !/[\s\p{Extended_Pictographic}\ufe0f\u200d\u200b\u00ad]/u.test(c));
  const code = t => [...net(t)].map(c => { const n = CP[c] || c.charCodeAt(0); return n > 126 || c === '(' || c === ')' || c === '\\' ? '\\' + n.toString(8).padStart(3, '0') : c; }).join('');
  const A4 = [595.28, 841.89], M = 45, BLEU = '0.08 0.25 0.42', NOIR = '0.07 0.07 0.07', GRIS = '0.3 0.3 0.3';

  function moteur(paysage = false) {
    const [L, H] = paysage ? [A4[1], A4[0]] : A4, W = L - 2 * M;
    const ctx = document.createElement('canvas').getContext('2d'), pages = [], images = [], memo = new Map(); let ops, y;
    const large = (t, s, g) => { const k = (g ? 'b' : 'n') + t; let w = memo.get(k); if (w === undefined) { ctx.font = (g ? 'bold ' : '') + '100px Arial, Helvetica, sans-serif'; w = ctx.measureText(net(t)).width; memo.set(k, w); } return w * s / 100; };
    const page = () => { ops = []; pages.push(ops); y = H - M; };
    const place = n => { if (y - n < M + 14 && y < H - M) page(); };
    const mettre = (t, x, s, g, c = NOIR, yy = y) => { if (net(t)) ops.push(`BT /${g ? 'B' : 'R'} ${s} Tf ${c} rg ${x.toFixed(2)} ${yy.toFixed(2)} Td (${code(t)}) Tj ET`); };
    const trait = (x1, y1, x2, y2, c = '0.47 0.47 0.47', e = .6, p = '') => ops.push(`${c} RG ${e} w ${p || '[] 0 d'} ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`);
    /* Mots : { t texte, g gras, e espace avant, saut, boite, vide }. */
    const mots = (t, g = false) => String(t ?? '').split(/\n+/).flatMap((p, i) => [...(i ? [{ saut: 1 }] : []), ...p.split(/[ \t\r]+/).filter(Boolean).map(m => ({ t: m, g, e: 1 }))]);
    function couper(T, s, l) {
      const R = []; let r = [], w = 0; const fin = () => { if (r.length) R.push(r); r = []; w = 0; };
      for (const m0 of T) {
        if (m0.saut) { fin(); continue; } let m = m0; const n = z => z.boite ? s + 5 : z.vide || large(z.t, s, z.g), esp = z => r.length && z.e ? large(' ', s, false) : 0;
        if (r.length && w + esp(m) + n(m) > l && m.e) fin();
        while (m.t && n(m) > l - w - esp(m)) { let k = m.t.length; while (k > 1 && large(m.t.slice(0, k), s, m.g) > l - w - esp(m)) k--; if (k <= 1 && r.length) { fin(); continue; } r.push({ ...m, t: m.t.slice(0, k), x: w + esp(m) }); fin(); m = { ...m, t: m.t.slice(k), e: 0 }; if (!m.t) break; }
        if (m.t || m.boite || m.vide) { const x = w + esp(m); r.push({ ...m, x }); w = x + n(m); }
      }
      fin(); return R;
    }
    function tracer(r, x, s, c) {
      let i = 0; while (i < r.length) { const m = r[i]; if (m.boite) { ops.push(`0.07 0.07 0.07 RG 0.8 w [] 0 d ${(x + m.x).toFixed(2)} ${(y - 1.5).toFixed(2)} ${s} ${s} re S`); i++; continue; } if (m.vide) { trait(x + m.x, y - 2, x + m.x + m.vide - 4, y - 2, NOIR); i++; continue; }
        let t = m.t, j = i + 1; while (j < r.length && r[j].t && !!r[j].g === !!m.g) { t += (r[j].e ? ' ' : '') + r[j].t; j++; } mettre(t, x + m.x, s, m.g, c); i = j; }
    }
    const texte = (T, s = 11, { g = false, x = M, l = W, c, apres = 3 } = {}) => { for (const r of couper(Array.isArray(T) ? T : mots(T, g), s, l)) { place(s * 1.35); y -= s * 1.05; tracer(r, x, s, c); y -= s * .3; } y -= apres; };
    /* Garde un bloc entier sur une page quand il y tient. */
    const bloc = f => { const n = pages.length, k = ops.length, y0 = y, o = ops; f(); if (pages.length > n && y0 < H - M) { pages.length = n; o.length = k; ops = o; page(); f(); } };
    function tableau(lignes, entete, s = 10, fond = '0.91 0.95 0.99') {                                       // lignes : [[{ T, vide }]]
      const n = Math.max(1, ...lignes.map(r => r.length)), P = 4, lh = s * 1.3, larg = Array(n).fill(0), mini = Array(n).fill(18);
      for (const r of lignes) r.forEach((c, i) => { let w = 0; for (const m of c.T) { if (m.saut) { larg[i] = Math.max(larg[i], w); w = 0; continue; } const k = m.t ? large(m.t, s, m.g) : m.vide || s + 5; w += k + 3; mini[i] = Math.max(mini[i], Math.min(k, 150)); } larg[i] = Math.max(larg[i], w, c.vide ? 62 : 18); });
      let C = larg.map((w, i) => Math.max(mini[i], Math.min(w, 260)) + 2 * P); const tot = C.reduce((p, q) => p + q, 0);
      if (tot < W) C = C.map(w => w * W / tot); else { const m = mini.map(w => w + 2 * P), sm = m.reduce((p, q) => p + q, 0); C = sm >= W ? m.map(w => w * W / sm) : C.map((w, i) => m[i] + (w - m[i]) * (W - sm) / (tot - sm || 1)); }
      const rang = (r, tete) => {
        let R = Array.from({ length: n }, (_, i) => couper(r[i]?.T || [], s, C[i] - 2 * P)); const vide = r.some(c => c?.vide), haut = k => Math.max(k * lh + 2 * P, vide ? 26 : 0);
        do {
          let k = Math.max(1, ...R.map(q => q.length)); const dispo = Math.floor((y - M - 14 - 2 * P) / lh);
          if (haut(k) > y - M - 14) { if (haut(k) < H - 2 * M - 60 || dispo < 3) { if (y < H - M) { page(); if (!tete && entete) rang(lignes[0], true); } } k = Math.min(k, Math.max(1, Math.floor((y - M - 14 - 2 * P) / lh))); }
          const h = haut(k); if (tete) ops.push(`${fond} rg ${M} ${(y - h).toFixed(2)} ${W.toFixed(2)} ${h.toFixed(2)} re f`); let x = M; const y0 = y;
          for (let i = 0; i < n; i++) { y = y0 - P + s * .25; for (const q of R[i].slice(0, k)) { y -= lh; tracer(q, x + P, s); } y = y0; ops.push(`0.47 0.47 0.47 RG 0.6 w [] 0 d ${x.toFixed(2)} ${(y0 - h).toFixed(2)} ${C[i].toFixed(2)} ${h.toFixed(2)} re S`); x += C[i]; }
          y = y0 - h; R = R.map(q => q.slice(k));
        } while (R.some(q => q.length));
      };
      place(60); lignes.forEach((r, i) => rang(r, entete && !i)); y -= 7;
    }
    function image(im, l = paysage ? 620 : 420) { const w = Math.min(l, W, im.w), k = Math.min(1, (H - 2 * M - 60) / (w * im.h / im.w)), ww = w * k, hh = ww * im.h / im.w; place(hh + 6); let i = images.indexOf(im); if (i < 0) i = images.push(im) - 1; y -= hh; ops.push(`q ${ww.toFixed(2)} 0 0 ${hh.toFixed(2)} ${(M + (W - ww) / 2).toFixed(2)} ${y.toFixed(2)} cm /I${i} Do Q`); y -= 8; }
    function fichier(titre) {
      pages.forEach((p, i) => { const t = `Page ${i + 1} / ${pages.length}`; ops = p; mettre(t, L - M - large(t, 9), 9, false, GRIS, 28); });
      const n0 = 6 + images.length, O = ['<< /Type /Catalog /Pages 2 0 R /Lang (fr-FR) >>', `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => n0 + 2 * i + ' 0 R').join(' ')}] >>`, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>', `<< /Title (${code(titre)}) /Producer (GATL) >>`];
      for (const im of images) O.push(`<< /Type /XObject /Subtype /Image /Width ${im.pw} /Height ${im.ph} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.data.length} >>\nstream\n${im.data}\nendstream`);
      const X = images.length ? ' /XObject << ' + images.map((_, i) => `/I${i} ${6 + i} 0 R`).join(' ') + ' >>' : '';
      for (const p of pages) { const s = p.join('\n'), n = O.length + 1; O.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${L} ${H}] /Resources << /Font << /R 3 0 R /B 4 0 R >>${X} >> /Contents ${n + 1} 0 R >>`, `<< /Length ${s.length} >>\nstream\n${s}\nendstream`); }
      let s = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'; const pos = O.map((o, i) => { const p = s.length; s += `${i + 1} 0 obj\n${o}\nendobj\n`; return p; }), x = s.length;
      s += `xref\n0 ${O.length + 1}\n0000000000 65535 f \n${pos.map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${O.length + 1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${x}\n%%EOF`;
      const o = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) o[i] = s.charCodeAt(i); return new Blob([o], { type: 'application/pdf' });
    }
    page();
    return { L, W, paysage, texte, mots, titre: t => { place(60); y -= 9; texte(t, 14, { g: true, c: BLEU, apres: 3 }); }, page: () => { if (y < H - M) page(); }, place, bloc, tableau, image, trait, large, mettre, fichier, descendre: n => { y -= n; }, get y() { return y; }, set y(v) { y = v; } };
  }

  function ecrireFiche(m, f) {
    const { L, W } = m;
    m.texte(f.titre, 20, { g: true, c: BLEU, apres: 5 }); m.texte([f.classe, f.groupe].filter(Boolean).join(' · '), 13, { g: true, apres: 2 });
    m.texte(`${f.date} · ${f.debut} à ${f.fin}${f.duree ? ' (' + f.duree + ')' : ''}`, 13, { g: true, apres: 2 }); m.texte([f.discipline, f.salle && 'salle ' + f.salle].filter(Boolean).join(' · '), 10, { c: GRIS });
    if (f.objectifs) { m.titre('Objectifs'); m.texte(f.objectifs); }
    if (f.consignes) { m.titre('Consignes'); m.texte(f.consignes); }
    m.titre('Exercices'); if (!f.exos.length) m.texte('Aucun exercice prévu.');
    f.exos.forEach((e, i) => m.bloc(() => {
      m.place(50); m.trait(M, m.y, L - M, m.y, '0.61 0.72 0.82', .7); m.descendre(5); const haut = m.y;
      m.y = haut - 13; m.mettre(String(i + 1), M, 14, true, '0.11 0.44 0.72'); if (min(e.duree)) m.mettre(min(e.duree), L - M - m.large(min(e.duree), 11, true), 11, true); m.y = haut;
      m.texte(e.titre, 12, { g: true, x: M + 26, l: W - 95, apres: 1 }); if (e.consigne) m.texte(e.consigne, 11, { x: M + 26, l: W - 26, apres: 1 }); if (e.type) m.texte(e.type, 9, { x: M + 26, l: W - 26, c: GRIS }); m.descendre(3);
    }));
    if (f.competences?.length) { m.titre('Compétences travaillées'); for (const c of f.competences) m.texte('• ' + c, 10, { apres: 1 }); }
  }
  function pdf(f) { const m = moteur(); ecrireFiche(m, f); return m.fichier(nomFichier(f)); }

  /* Activité sans énoncé imprimable (3D, TP sur ordinateur) : ce que l'on sait, rien d'inventé. */
  function ecrireActivite(m, f, e) {
    m.texte(e.titre, 20, { g: true, c: BLEU, apres: 5 }); m.texte([f.classe, f.groupe].filter(Boolean).join(' · '), 13, { g: true, apres: 2 }); m.texte(`${f.date} · ${f.debut} à ${f.fin}`, 13, { g: true, apres: 4 });
    m.texte([e.type, min(e.duree)].filter(Boolean).join(' · '), 11, { c: GRIS }); m.texte('Cette activité se fait sur ordinateur. Ouvre-la depuis ton portail élève.', 12, { g: true });
    if (e.consigne) { m.titre('Consigne'); m.texte(e.consigne); } if (e.competences?.length) { m.titre('Compétences travaillées'); for (const c of e.competences) m.texte('• ' + c, 10, { apres: 1 }); }
  }

  // ---------- énoncé complet : relit la feuille A4 déjà utilisée pour l'impression ----------
  async function schema(svg) {
    const s = svg.cloneNode(true), v = (s.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number), w = v[2] || parseFloat(s.getAttribute('width')) || 600, h = v[3] || parseFloat(s.getAttribute('height')) || 400, k = Math.min(3, 1400 / w);
    s.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); s.setAttribute('width', w); s.setAttribute('height', h);
    const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(s)); await im.decode();
    const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
    return { w: Math.max(w, 380), h: h * Math.max(w, 380) / w, pw: c.width, ph: c.height, data: atob(c.toDataURL('image/jpeg', .9).split(',')[1]) };
  }
  async function photo(i) { const im = new Image(); im.src = i.getAttribute('src'); await im.decode(); const k = Math.min(1, 1400 / im.naturalWidth), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); const w = Math.max(380, im.naturalWidth); return { w, h: w * c.height / c.width, pw: c.width, ph: c.height, data: atob(c.toDataURL('image/jpeg', .9).split(',')[1]) }; }
  const BLOCS = new Set('P DIV SECTION H1 H2 H3 H4 UL OL LI TABLE FIGURE BLOCKQUOTE DL DT DD'.split(' '));
  async function ecrireFeuille(m, html) {
    const { L, W } = m;
    const doc = new DOMParser().parseFromString(html, 'text/html'), S = new Map(); doc.querySelectorAll('.outils,script,style').forEach(e => e.remove()); for (const s of doc.querySelectorAll('figure svg,figure img')) try { S.set(s, await (s.tagName === 'IMG' ? photo : schema)(s)); } catch { /* schéma illisible : la légende reste */ }
    const enLigne = (n, g = false, R = [], etat = { e: 1 }) => { for (const c of n.childNodes) { if (c.nodeType === 3) { const t = c.data; if (/^\s/.test(t)) etat.e = 1; for (const x of t.split(/\s+/).filter(Boolean)) { R.push({ t: x, g, e: etat.e }); etat.e = 1; } etat.e = /\s$/.test(t) || !t ? 1 : 0; } else if (c.nodeType === 1) { if (c.tagName === 'BR') { R.push({ saut: 1 }); etat.e = 1; } else if (c.classList.contains('case')) { R.push({ boite: 1, e: 1 }); etat.e = 1; } else if (n.classList?.contains('court') && c.tagName === 'SPAN') { R.push({ vide: 150, e: 1 }); etat.e = 1; } else { if (BLOCS.has(c.tagName) && R.length) { R.push({ saut: 1 }); etat.e = 1; } enLigne(c, g || /^(B|STRONG|TH)$/.test(c.tagName), R, etat); if (BLOCS.has(c.tagName)) { R.push({ saut: 1 }); etat.e = 1; } } } } return R; };
    const passer = (n, o = {}) => {
      let suite = []; const vider = () => { if (suite.length) { const d = doc.createElement('p'); d.append(...suite.map(x => x.cloneNode(true))); suite = []; if (d.textContent.trim() || d.querySelector('.case')) element(d, o); } };
      for (const c of [...n.childNodes]) if (c.nodeType === 1 && BLOCS.has(c.tagName)) { vider(); element(c, o); } else if (c.nodeType === 1 || c.nodeType === 3 && c.data.trim()) suite.push(c); vider();
    };
    const element = (e, o = {}) => {
      const T = e.tagName, k = e.classList, x = M + (o.x || 0), l = W - (o.x || 0) - (o.d || 0);
      if (T === 'H1') return m.texte(enLigne(e, true), 18, { c: BLEU, apres: 5 });
      if (T === 'H2') { m.place(70); m.descendre(8); m.texte(enLigne(e, true), 14, { c: BLEU, apres: 1 }); m.trait(M, m.y, L - M, m.y, '0.35 0.66 0.9', 1); return m.descendre(6); }
      if (T === 'H3') { m.place(60); m.descendre(5); return m.texte(enLigne(e, true), 12, { x, l, apres: 3 }); }
      if (T === 'H4') { m.place(45); return m.texte(enLigne(e, true), 11.5, { x, l, apres: 3 }); }
      if (T === 'TABLE') { const R = [...e.rows].map(r => [...r.cells].map(c => ({ T: enLigne(c, c.tagName === 'TH' || k.contains('entete')), vide: k.contains('entete') || k.contains('vide') || c.classList.contains('vide') }))); return R.length && m.tableau(R, !!e.tHead?.rows.length, m.paysage ? 9 : 10, /^#[0-9a-f]{6}$/i.test(e.dataset.fond || '') ? [1, 3, 5].map(i => (parseInt(e.dataset.fond.slice(i, i + 2), 16) / 255).toFixed(3)).join(' ') : undefined); }
      if (k.contains('couv')) { m.descendre(170); [...e.children].forEach(c => m.texte(enLigne(c, true), c.tagName === 'H1' ? 28 : 15, { c: c.tagName === 'H1' ? BLEU : undefined, apres: 14 })); return m.page(); }
      if (T === 'FIGURE') { const s = e.querySelector('svg,img'); if (s && S.has(s)) m.image(S.get(s)); const g = e.querySelector('figcaption'); return g && m.texte(enLigne(g), 9.5, { c: GRIS }); }
      if (T === 'UL' || T === 'OL') { [...e.children].forEach((li, i) => { const R = enLigne(li), q = k.contains('cases'); m.bloc(() => { if (!q) { m.place(16); const y0 = m.y; m.y = y0 - 11.5; m.mettre(T === 'OL' ? i + 1 + '.' : '•', x + 2, 11, false); m.y = y0; } m.texte(R, 11, { x: x + (q ? 0 : 18), l: l - (q ? 0 : 18), apres: 3 }); }); }); return m.descendre(3); }
      if (k.contains('lignes')) { [...e.children].forEach(() => { m.place(27); m.descendre(25); m.trait(M, m.y, L - M, m.y, '0.47 0.47 0.47', .8, '[1.5 2.5] 0 d'); }); return m.descendre(8); }
      if (k.contains('question')) { const f = () => { m.place(60); m.descendre(6); const p = e.querySelector(':scope>.pts'); let d = 0; if (p) { const t = p.textContent.trim(); d = m.large(t, 11, true) + 12; m.mettre(t, L - M - d + 12, 11, true, NOIR, m.y - 12); } for (const c of e.children) if (c !== p) element(c, { ...o, d: c.tagName === 'H4' ? d : 0 }); m.descendre(4); }; return k.contains('longue') ? f() : m.bloc(f); }
      if (k.contains('exo') && !k.contains('premier')) m.page();
      if (T === 'P' || T === 'DT' || T === 'DD' || T === 'LI') { const R = enLigne(e, T === 'DT'), n = k.contains('note'); return R.length && m.texte(R, n ? 9.5 : 11, { x, l, c: n ? GRIS : undefined, apres: 4 }); }
      if (k.contains('consignes') || k.contains('rep') || T === 'BLOCKQUOTE') return passer(e, { ...o, x: (o.x || 0) + 10 });
      return k.contains('entier') ? m.bloc(() => passer(e, o)) : passer(e, o);
    };
    passer(doc.body);
  }
  /* parts : [{ fiche }, { feuille: html }, { fiche, activite }] ; chaque partie commence une page. */
  async function dossier(parts, titre, { paysage = false } = {}) { const m = moteur(paysage); let i = 0; for (const p of parts) { if (i++) m.page(); if (p.feuille) await ecrireFeuille(m, p.feuille); else if (p.activite) ecrireActivite(m, p.fiche, p.activite); else ecrireFiche(m, p.fiche); } return m.fichier(titre); }
  function donner(blob, nom) { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = nom.replace(/[\\/:*?"<>|]/g, ' ').slice(0, 120).trim() + '.pdf'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000); return a.download; }
  const telecharger = f => donner(pdf(f), nomFichier(f));
  return { html, ouvrir, pdf, dossier, donner, telecharger, nomFichier, perdus };
})();
