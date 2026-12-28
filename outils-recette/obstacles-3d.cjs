/* Objets visibles entre 0,35 m et 1,70 m du sol sans obstacle associé : on pourrait les traverser.
   Une seule image par site, vue de dessus, en coupe horizontale. Les objets plus hauts que 1,70 m
   (murs, rayonnages) ne sont pas vus par cette coupe : ils sont contrôlés par ailleurs.
   Usage : node outils-recette/obstacles-3d.cjs [surface minimale en m², 0.3 par défaut] */
const { ouvrir } = require('./commun3d.cjs'), path = require('path');
(async () => {
  const t = await ouvrir(path.resolve(__dirname, '..'), +process.env.PORT || 8176), mini = +process.argv[2] || 0.3;
  const p = await t.page('demo-chateau-3d/entrepot-v34-portail.html?demo=1&debug=1#!monde3d.html?demo=1&debug=1&q=bas', () => sessionStorage.setItem('cel:demo:teacher', '1'));
  for (let i = 0; i < 90 && !(await p.evaluate(() => !!window.__cel3d?.ready && !!window.cel3d).catch(() => 0)); i++) await p.waitForTimeout(700);
  const r = await p.evaluate(mini => {
    const { THREE, scene, renderer, colliders, humans, player } = cel3d, pas = 0.125, out = {};
    for (const [site, x0, x1, z0, z1] of [['CEL', -84, 84, -54, 60], ['NOR', 336, 504, 84, 198]]) {
      const W = (x1 - x0) / pas, H = (z1 - z0) / pas, cam = new THREE.OrthographicCamera(-W * pas / 2, W * pas / 2, H * pas / 2, -H * pas / 2, 0.001, 1.35);
      cam.position.set((x0 + x1) / 2, 1.7, (z0 + z1) / 2); cam.up.set(0, 0, -1); cam.lookAt(cam.position.x, 0, cam.position.z); cam.updateMatrixWorld(true);
      const caches = []; for (const h of humans) if (h.g.visible) { h.g.visible = false; caches.push(h.g); }
      scene.traverse(o => { if ((o.isSprite || o.isLine || o.isPoints || (o.isMesh && o.material && !Array.isArray(o.material) && o.material.transparent)) && o.visible) { o.visible = false; caches.push(o); } });
      const fond = scene.background, brume = scene.fog, rt = new THREE.WebGLRenderTarget(W, H); scene.background = new THREE.Color(0); scene.fog = null; scene.overrideMaterial = new THREE.MeshBasicMaterial({ color: '#fff', side: THREE.DoubleSide });
      renderer.setRenderTarget(rt); renderer.render(scene, cam); const px = new Uint8Array(W * H * 4); renderer.readRenderTargetPixels(rt, 0, 0, W, H, px); renderer.setRenderTarget(null);
      scene.overrideMaterial = null; scene.background = fond; scene.fog = brume; caches.forEach(o => { o.visible = true; });
      const libre = new Uint8Array(W * H), m = 0.2; let plein = 0;
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (px[(j * W + i) * 4] > 100) { plein++; libre[j * W + i] = 1; }
      for (const c of colliders) for (let j = Math.max(0, Math.floor((z1 - c.z1 - m) / pas)); j < Math.min(H, (z1 - c.z0 + m) / pas); j++) for (let i = Math.max(0, Math.floor((c.x0 - m - x0) / pas)); i < Math.min(W, (c.x1 + m - x0) / pas); i++) libre[j * W + i] = 0;
      const L = []; for (let k = 0; k < W * H; k++) if (libre[k]) { const pile = [k]; libre[k] = 0; let n = 0, a = 1e9, b = -1, c = 1e9, d = -1; while (pile.length) { const q = pile.pop(), i = q % W, j = (q - i) / W; n++; a = Math.min(a, i); b = Math.max(b, i); c = Math.min(c, j); d = Math.max(d, j); for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const I = i + u, J = j + v; if (I >= 0 && J >= 0 && I < W && J < H && libre[J * W + I]) { libre[J * W + I] = 0; pile.push(J * W + I); } } }
        const s = n * pas * pas; if (s >= mini) L.push({ x: +(x0 + (a + b + 1) / 2 * pas).toFixed(1), z: +(z1 - (c + d + 1) / 2 * pas).toFixed(1), l: +((b - a + 1) * pas).toFixed(1), p: +((d - c + 1) * pas).toFixed(1), m2: +s.toFixed(1) }); }
      out[site] = { surface: +(plein * pas * pas).toFixed(0), L: L.sort((a, b) => b.m2 - a.m2) };
    }
    return out;
  }, mini);
  for (const s of ['CEL', 'NOR']) { console.log(s, 'surface vue', r[s].surface, 'm² · objets sans obstacle :', r[s].L.length); r[s].L.slice(0, 45).forEach(o => console.log('  ', JSON.stringify(o))); }
  console.log('erreurs', p.erreurs); await t.fin();
})().catch(e => { console.error('ÉCHEC', e); process.exit(1); });
