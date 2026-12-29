/* Coût d'affichage des exercices de conduite, comparé à la mission existante « charger un camion ».
   Usage : node outils-recette/exos-cout.cjs [port]. Quatre caméras fixes par entreprise, identiques pour toutes les missions (deux dans la cour, une dans la cour vers l'entrepôt d'à côté, une devant le palettier), qualité basse ; appels de dessin et triangles, sans carte graphique. */
const { ouvrir } = require('./commun3d.cjs'), path = require('path');
(async () => {
  const t = await ouvrir(path.resolve(__dirname, '..'), +process.argv[2] || 8395);
  for (const site of ['CEL', 'NOR']) for (const m of ['load', 'rampe', 'chrono', 'gerbeur-sol', 'gerbeur-pile', 'gerbeur-rack']) {
    const p = await t.page('demo-chateau-3d/entrepot-v34-portail.html?demo=1&debug=1#!monde3d.html?demo=1&debug=1&q=bas', () => sessionStorage.setItem('cel:demo:teacher', '1'));
    for (let i = 0; i < 90 && !(await p.evaluate(() => !!window.__cel3d?.ready && !!window.cel3d).catch(() => 0)); i++) await p.waitForTimeout(700);
    await p.evaluate(([s, m]) => { document.querySelector('#mp-co')?.remove(); __cel3d.player.g.position.set(s === 'NOR' ? 406 : 41, 0, s === 'NOR' ? 112 : 52); __cel3d.game.start('ENGIN-1', { dockMode: m, site: s }); }, [site, m]); await p.waitForTimeout(3000);
const r = await p.evaluate(site => { const { renderer, scene, THREE } = cel3d, cam = new THREE.PerspectiveCamera(55, 1.6, .3, 400), v = __cel3d.game.banc.veh(), nor = site === 'NOR', x = nor ? 406 : 41, z = nor ? 103 : 43;
      const V = [[x + 2, 4, z + 17, x + 1, 1, z], [x - 4, 3, z + 4, x + 6, 1, z + 9], [x + 10, 3, z + 6, x - 6, 1, z + 8], nor ? [401, 3, 137, 401, 1.5, 127] : [11.2, 3, 9, 13.9, 1.5, 1]];
      renderer.info.autoReset = false; const L = V.map(c => { cam.position.set(...c.slice(0, 3)); cam.lookAt(...c.slice(3)); renderer.info.reset(); renderer.render(scene, cam); return renderer.info.render.calls + '/' + Math.round(renderer.info.render.triangles / 1000); }); renderer.info.autoReset = true;
      let e = 0, tri = 0; scene.traverse(o => { if (o.isMesh && o.visible) { let q = o; while (q && !(Math.hypot(q.position.x - v.x, q.position.z - v.z) < .01 && q.position.y < .01 && q.children.length > 3)) q = q.parent; if (q) { e++; tri += (o.geometry.index?.count || o.geometry.attributes.position.count) / 3; } } }); return [L, e, Math.round(tri)]; }, site);
    console.log(site, m.padEnd(13), 'appels/k triangles :', r[0].map(x => x.padStart(9)).join(' '), `· engin et conducteur : ${r[1]} objets, ${r[2]} triangles`); await p.close();
  }
  await t.fin();
})().catch(e => { console.log('ECHEC', e.message); process.exit(1); });
