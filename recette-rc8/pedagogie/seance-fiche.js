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
  const net = t => [...String(t ?? '').normalize('NFC').replace(/[\u202f\u2009]/g, '\u00a0').replace(/→/g, '>').replace(/×/g, 'x')].filter(c => CP[c] || c.charCodeAt(0) >= 32 && c.charCodeAt(0) < 256 && !(c.charCodeAt(0) > 126 && c.charCodeAt(0) < 160)).join('');
  const code = t => [...net(t)].map(c => { const n = CP[c] || c.charCodeAt(0); return n > 126 || c === '(' || c === ')' || c === '\\' ? '\\' + n.toString(8).padStart(3, '0') : c; }).join('');
  function pdf(f) {
    const L = 595.28, H = 841.89, M = 45, W = L - 2 * M, ctx = document.createElement('canvas').getContext('2d'), pages = []; let ops, y;
    const large = (t, s, g) => { ctx.font = (g ? 'bold ' : '') + '100px Arial, Helvetica, sans-serif'; return ctx.measureText(net(t)).width * s / 100; };
    const page = () => { ops = []; pages.push(ops); y = H - M; };
    const place = n => { if (y - n < M + 14) page(); };
    const mettre = (t, x, s, g, c = '0.07 0.07 0.07') => ops.push(`BT /${g ? 'B' : 'R'} ${s} Tf ${c} rg ${x.toFixed(2)} ${y.toFixed(2)} Td (${code(t)}) Tj ET`);
    const couper = (t, s, g, l) => { const R = []; for (const p of para(t)) { let a = ''; for (let mot of p.split(/\s+/)) { while (large(mot, s, g) > l) { let k = mot.length; while (k > 1 && large(mot.slice(0, k), s, g) > l) k--; if (a) { R.push(a); a = ''; } R.push(mot.slice(0, k)); mot = mot.slice(k); } const b = a ? a + ' ' + mot : mot; if (a && large(b, s, g) > l) { R.push(a); a = mot; } else a = b; } if (a) R.push(a); } return R; };
    const texte = (t, s = 11, { g = false, x = M, l = W, c, apres = 3 } = {}) => { for (const r of couper(t, s, g, l)) { place(s * 1.35); y -= s * 1.05; mettre(r, x, s, g, c); y -= s * .3; } y -= apres; };
    const BLEU = '0.08 0.25 0.42', titre = t => { place(60); y -= 9; texte(t, 14, { g: true, c: BLEU, apres: 3 }); };
    page(); texte(f.titre, 20, { g: true, c: BLEU, apres: 5 }); texte([f.classe, f.groupe].filter(Boolean).join(' · '), 13, { g: true, apres: 2 });
    texte(`${f.date} · ${f.debut} à ${f.fin}${f.duree ? ' (' + f.duree + ')' : ''}`, 13, { g: true, apres: 2 }); texte([f.discipline, f.salle && 'salle ' + f.salle].filter(Boolean).join(' · '), 10, { c: '0.3 0.3 0.3' });
    if (f.objectifs) { titre('Objectifs'); texte(f.objectifs); }
    if (f.consignes) { titre('Consignes'); texte(f.consignes); }
    titre('Exercices'); if (!f.exos.length) texte('Aucun exercice prévu.');
    f.exos.forEach((e, i) => {
      const t = couper(e.titre, 12, true, W - 95), c = couper(e.consigne, 11, false, W - 26); place(Math.min(400, 16 + t.length * 16 + c.length * 15 + 14));
      ops.push(`0.61 0.72 0.82 RG 0.7 w ${M} ${y.toFixed(2)} m ${L - M} ${y.toFixed(2)} l S`); y -= 5; const haut = y;
      y -= 13; mettre(String(i + 1), M, 14, true, '0.11 0.44 0.72'); if (min(e.duree)) mettre(min(e.duree), L - M - large(min(e.duree), 11, true), 11, true); y = haut;
      texte(e.titre, 12, { g: true, x: M + 26, l: W - 95, apres: 1 }); if (e.consigne) texte(e.consigne, 11, { x: M + 26, l: W - 26, apres: 1 }); if (e.type) texte(e.type, 9, { x: M + 26, l: W - 26, c: '0.3 0.3 0.3' }); y -= 3;
    });
    if (f.competences?.length) { titre('Compétences travaillées'); for (const c of f.competences) texte('• ' + c, 10, { apres: 1 }); }
    pages.forEach((p, i) => { const t = `Page ${i + 1} / ${pages.length}`; y = 28; ops = p; mettre(t, L - M - large(t, 9), 9, false, '0.3 0.3 0.3'); });
    const O = ['<< /Type /Catalog /Pages 2 0 R /Lang (fr-FR) >>', `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => 6 + 2 * i + ' 0 R').join(' ')}] >>`, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>', `<< /Title (${code(nomFichier(f))}) /Producer (GATL) >>`];
    for (const p of pages) { const s = p.join('\n'), n = O.length + 1; O.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${L} ${H}] /Resources << /Font << /R 3 0 R /B 4 0 R >> >> /Contents ${n + 1} 0 R >>`, `<< /Length ${s.length} >>\nstream\n${s}\nendstream`); }
    let s = '%PDF-1.4\n'; const pos = O.map((o, i) => { const p = s.length; s += `${i + 1} 0 obj\n${o}\nendobj\n`; return p; }), x = s.length;
    s += `xref\n0 ${O.length + 1}\n0000000000 65535 f \n${pos.map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${O.length + 1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${x}\n%%EOF`;
    return new Blob([Uint8Array.from(s, c => c.charCodeAt(0))], { type: 'application/pdf' });
  }
  function telecharger(f) { const u = URL.createObjectURL(pdf(f)), a = document.createElement('a'); a.href = u; a.download = nomFichier(f) + '.pdf'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000); return a.download; }
  return { html, ouvrir, pdf, telecharger, nomFichier };
})();
