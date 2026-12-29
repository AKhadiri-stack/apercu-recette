/* La barre d'outils ne recouvre jamais un champ : page descendue, champ par champ, sur toutes les pages (ordinateur et téléphone).
   Usage : PORT=8311 PARTIE=0/4 node outils-recette/barre-outils.cjs */
const { ouvrir } = require('./commun3d.cjs'), fs = require('fs'), path = require('path'), racine = path.resolve(__dirname, '..'), R = path.join(racine, 'recette-rc8');
const [I, N] = (process.env.PARTIE || '0/1').split('/').map(Number);
const pages = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.name === 'vendor' ? [] : e.isDirectory() ? pages(path.join(d, e.name)) : /\.html$/.test(e.name) && /fenetres-docs\.js/.test(fs.readFileSync(path.join(d, e.name), 'utf8')) ? [path.relative(R, path.join(d, e.name))] : []);
(async () => {
  const t = await ouvrir(racine, +process.env.PORT || 8311); let ko = 0, champs = 0, n = 0;
  for (const p of pages(R).sort().filter((_, i) => i % N === I)) for (const w of [[1366, 768], [390, 844]]) {
    const g = await t.page(p + (/^logistique\/cel/.test(p) ? '?apercu=1' : '')); await g.setViewportSize({ width: w[0], height: w[1] }); await g.waitForTimeout(500);
    const r = await g.evaluate(async () => {
      const b = document.querySelector('.gdf-dock'); if (!b) return { sans: true }; const pb = [], v = e => e.checkVisibility({ visibilityProperty: true, opacityProperty: true });
      document.querySelectorAll('details').forEach(d => { d.open = true; });
      const L = [...document.querySelectorAll('input:not([type=hidden]),textarea,select,button,a[href]')].filter(e => v(e) && !e.closest('.gdf-dock,#cfPanneau,.gdf-win'));
      for (const e of L) { if (e.matches('input,textarea,select')) e.focus(); e.scrollIntoView({ block: 'nearest', behavior: 'instant' }); const a = e.getBoundingClientRect(), z = b.getBoundingClientRect(); if (a.width && a.bottom > z.top + 1 && a.top < z.bottom && a.height < innerHeight * .7) pb.push((e.id || e.name || e.textContent.trim() || e.tagName).slice(0, 40)); }
      const H = [...b.querySelectorAll('.gdf-btn')].filter(v).map(e => e.getBoundingClientRect()), z = b.getBoundingClientRect();
      return { n: L.length, pb, flot: [...document.querySelectorAll('body *')].filter(e => !e.closest('.gdf-dock') && getComputedStyle(e).position === 'fixed' && v(e) && e.getBoundingClientRect().height && e.getBoundingClientRect().height < innerHeight * .8 && e.getBoundingClientRect().bottom > z.top + 1 && e.getBoundingClientRect().top < z.bottom).map(e => e.id || e.className).slice(0, 4), petit: H.some(h => h.height < 36), sort: H.some(h => h.right > innerWidth + 1 || h.left < 0), over: document.documentElement.scrollWidth - innerWidth, nb: H.length };
    });
    n++; champs += r.n || 0; if (r.sans || r.pb.length || r.flot.length || r.petit || r.sort || r.over > 2 || g.erreurs.length) { ko++; console.log('À VOIR', p, w[0], JSON.stringify(r).slice(0, 400), g.erreurs.join('|')); }
    await g.close();
  }
  console.log(`${n} ouvertures, ${champs} champs et boutons, ${ko} à voir`); await t.fin(); process.exitCode = ko ? 1 : 0;
})().catch(e => { console.error('ÉCHEC', e); process.exit(1); });
