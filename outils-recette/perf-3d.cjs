/* Coût d'affichage de l'entrepôt 3D : triangles, appels de dessin et durée médiane d'une image, par niveau de qualité et par entreprise.
   Usage : node outils-recette/perf-3d.cjs [autre-page.html à comparer, placée dans demo-chateau-3d]
   Rendu logiciel : les durées servent à comparer deux versions, pas à prédire la fluidité d'un Chromebook. */
const { ouvrir } = require('./commun3d.cjs'), path = require('path');
const VUES = { chateau: [[10, 2.2, 18, 10, 1.2, -5], [-35, 3, 45, -10, 2, 20]], noroit: [[396, 2.2, 126, 396, 1.2, 146], [430, 3, 100, 405, 2, 126]] };
(async () => {
  const t = await ouvrir(path.resolve(__dirname, '..'), +process.env.PORT || 8185);
  for (const f of ['entrepot-v34-portail.html', ...process.argv.slice(2)]) for (const q of ['bas', 'moyen', 'eleve', 'max']) {
    const p = await t.page(`demo-chateau-3d/${f}?demo=1&debug=1#!monde3d.html?demo=1&debug=1&q=${q}`, () => sessionStorage.setItem('cel:demo:teacher', '1'));
    for (let i = 0; i < 90 && !(await p.evaluate(() => !!window.__cel3d?.ready && !!window.cel3d).catch(() => 0)); i++) await p.waitForTimeout(700);
    for (const [site, V] of Object.entries(VUES)) for (const [n, v] of V.entries()) {
      await p.evaluate(([x, , z]) => cel3d.player.g.position.set(x, 0, z), v); await p.waitForTimeout(3000);
      const r = await p.evaluate(([x, y, z, a, b, c]) => { const { renderer, scene, THREE } = cel3d, cam = new THREE.PerspectiveCamera(55, 1.6, .3, 400), px = new Uint8Array(4), gl = renderer.getContext(), T = []; cam.position.set(x, y, z); cam.lookAt(a, b, c); renderer.info.autoReset = false; let info;
        for (let i = 0; i < 12; i++) { renderer.info.reset(); const d = performance.now(); renderer.render(scene, cam); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); if (i > 2) T.push(performance.now() - d); info = { ...renderer.info.render }; }
        renderer.info.autoReset = true; T.sort((m, k) => m - k); return `${info.triangles} triangles, ${info.calls} appels, ${T[4].toFixed(0)} ms`; }, v);
      console.log(`${f} · ${q} · ${site} ${n ? 'extérieur' : 'intérieur'} : ${r}`);
    }
    if (p.erreurs.length) console.log('ERREURS', p.erreurs); await p.close();
  }
  await t.fin();
})().catch(e => { console.error('ÉCHEC', e); process.exit(1); });
