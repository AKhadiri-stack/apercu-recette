/* Contraste des textes visibles (RGAA 3.2 : 4,5, ou 3 pour un grand texte), toutes les pages.
   Usage : PORT=8301 PARTIE=0/4 node outils-recette/contraste.cjs [RESULTAT.json]. Boutons désactivés et textes sur image ignorés ; dégradé : pire couleur. */
const { ouvrir } = require('./commun3d.cjs'), fs = require('fs'), path = require('path'), racine = path.resolve(__dirname, '..');
const [I, N] = (process.env.PARTIE || '0/1').split('/').map(Number), FILTRE = process.env.FILTRE ? new RegExp(process.env.FILTRE) : null;
const pages = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.name === 'vendor' ? [] : e.isDirectory() ? pages(path.join(d, e.name)) : e.name.endsWith('.html') ? [path.relative(path.join(racine, 'recette-rc8'), path.join(d, e.name))] : []);
const mesurer = () => {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgba = c => { const m = c.match(/^rgba?\(([^)]+)\)/); if (m) { const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [v[0], v[1], v[2], v[3] ?? 1]; } cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const sur = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const lum = c => { const [r, g, b] = c.slice(0, 3).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const rap = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const fonds = e => { const couches = []; for (let n = e; n; n = n.parentElement) { const s = getComputedStyle(n), im = s.backgroundImage; if (/url\(/.test(im)) return null; if (im !== 'none') { couches.push((im.match(/rgba?\([^)]+\)|color\([^)]+\)/g) || []).map(rgba)); if (couches.at(-1).every(c => c[3] === 1) && !/no-repeat/.test(s.backgroundRepeat)) break; } const c = rgba(s.backgroundColor); if (c[3]) { couches.push([c]); if (c[3] === 1) break; } }
    let L = [[255, 255, 255, 1]]; for (const c of couches.reverse()) L = c.flatMap(x => L.map(y => sur(x, y))).slice(0, 12); return L; };
  const vus = new Map(), w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t; t = w.nextNode();) {
    const e = t.parentElement; if (!t.data.trim() || !/[\p{L}\p{N}]/u.test(t.data) || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || e.closest('script,style,svg,:disabled,[aria-disabled=true],[inert]')) continue;
    const s = getComputedStyle(e), px = parseFloat(s.fontSize), grand = px >= 24 || px >= 18.66 && +s.fontWeight >= 700, F = fonds(e); if (!F) continue;
    let op = 1; for (let n = e; n; n = n.parentElement) op *= +getComputedStyle(n).opacity;
    const c = rgba(s.color), r = Math.min(...F.map(f => rap(sur([c[0], c[1], c[2], c[3] * op], f), f))); if (r >= (grand ? 3 : 4.5) - .01) continue;
    const nom = x => x.tagName.toLowerCase() + (x.id ? '#' + x.id : '') + [...x.classList].map(k => '.' + k).join(''), k = nom(e.parentElement) + '>' + nom(e) + '|' + s.color;
    const b = e.getBoundingClientRect(); if (!vus.has(k)) vus.set(k, { k, seuil: grand ? 3 : 4.5, clip: F.length > 1 && b.width > 1 && b.height > 1 ? { x: b.x + scrollX, y: b.y + scrollY, width: b.width, height: b.height } : null, couleur: c.slice(0, 3), r: Math.round(r * 100) / 100, fond: F[0].slice(0, 3).map(Math.round).join(','), t: t.data.trim().slice(0, 40), n: 0 }); vus.get(k).n++;
  }
  return [...vus.values()];
};
/* Dégradé : on photographie le fond réel derrière le texte, texte masqué, et on garde le vingtième le plus défavorable. */
async function verifier(p) {
  const L = await p.evaluate(mesurer), garde = []; if (!L.some(x => x.clip)) return L;
  const st = await p.addStyleTag({ content: '*{color:transparent!important;-webkit-text-fill-color:transparent!important;animation:none!important;transition:none!important}' });
  for (const x of L) {
    if (!x.clip) { garde.push(x); continue; }
    const img = (await p.screenshot({ clip: x.clip, fullPage: true })).toString('base64');
    x.r = await p.evaluate(async ([src, c]) => { const im = new Image(); im.src = 'data:image/png;base64,' + src; await im.decode(); const v = Object.assign(document.createElement('canvas'), { width: im.width, height: im.height }).getContext('2d'); v.drawImage(im, 0, 0); const d = v.getImageData(0, 0, im.width, im.height).data;
      const lum = (r, g, b) => [r, g, b].map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0), a = lum(...c), R = []; for (let i = 0; i < d.length; i += 4) { const b = lum(d[i], d[i + 1], d[i + 2]); R.push((Math.max(a, b) + .05) / (Math.min(a, b) + .05)); } R.sort((x, y) => x - y); return Math.round(R[R.length / 20 | 0] * 100) / 100; }, [img, x.couleur]);
    if (x.r < x.seuil) garde.push(x);
  }
  await st.evaluate(e => e.remove()); return garde;
}
module.exports = { mesurer, verifier };
if (require.main === module) (async () => {
  const t = await ouvrir(racine, +process.env.PORT || 8301), res = {}; let ko = 0;
  const L = pages(path.join(racine, 'recette-rc8')).sort().filter(p => !FILTRE || FILTRE.test(p)).filter((_, i) => i % N === I);
  for (const p of L) { const g = await t.page(p + (/^logistique\/cel/.test(p) ? '?apercu=1' : '')); await g.waitForTimeout(700); await g.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; })); await g.waitForTimeout(150); const r = await verifier(g); if (r.length) { res[p] = r; ko++; } await g.close(); }
  if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(res, null, 1));
  console.log(`${L.length} pages, ${ko} avec un texte peu contrasté`); await t.fin(); process.exitCode = ko ? 1 : 0;
})().catch(e => { console.error('ÉCHEC', e); process.exit(1); });
