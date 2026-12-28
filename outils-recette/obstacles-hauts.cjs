/* Complète obstacles-3d.cjs : volumes pleins coupés à une hauteur donnée (murs, rayonnages, camions, poteaux) sans obstacle associé.
   À la hauteur de coupe, une caméra regarde vers le bas : dans un volume, elle voit d'abord l'envers de sa face du dessous.
   Limite : un simple panneau sans épaisseur n'est pas vu. Usage : node outils-recette/obstacles-hauts.cjs [hauteur, 1.75 par défaut] [surface minimale en m²] */
const { ouvrir } = require('./commun3d.cjs'), path = require('path');
(async () => {
  const t = await ouvrir(path.resolve(__dirname, '..'), +process.env.PORT || 8177), h = +process.argv[2] || 1.75, mini = +process.argv[3] || 0.15;
  const p = await t.page('demo-chateau-3d/entrepot-v34-portail.html?demo=1&debug=1#!monde3d.html?demo=1&debug=1&q=bas', () => sessionStorage.setItem('cel:demo:teacher', '1'));
  for (let i = 0; i < 90 && !(await p.evaluate(() => !!window.__cel3d?.ready && !!window.cel3d).catch(() => 0)); i++) await p.waitForTimeout(500);
  const r = await p.evaluate(([h, mini]) => {
    const { THREE, scene, renderer, colliders, humans } = cel3d, pas = 0.125, out = {}, mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    mat.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace(/}\s*$/, 'gl_FragColor = vec4(gl_FrontFacing ? 0. : 1., 0., 0., 1.); gl_FragDepth = gl_FragCoord.z - (gl_FrontFacing ? 0. : .0004);\n}'); };
    for (const [site, x0, x1, z0, z1] of [['CEL', -84, 84, -54, 60], ['NOR', 336, 504, 84, 198]]) {
      const W = (x1 - x0) / pas, H = (z1 - z0) / pas, cam = new THREE.OrthographicCamera(-W * pas / 2, W * pas / 2, H * pas / 2, -H * pas / 2, 0.001, 4);
      cam.position.set((x0 + x1) / 2, h, (z0 + z1) / 2); cam.up.set(0, 0, -1); cam.lookAt(cam.position.x, 0, cam.position.z); cam.updateMatrixWorld(true);
      const caches = []; for (const u of humans) if (u.g.visible) { u.g.visible = false; caches.push(u.g); }
      scene.traverse(o => { if ((o.isSprite || o.isLine || o.isPoints || (o.isMesh && o.material && !Array.isArray(o.material) && o.material.transparent)) && o.visible) { o.visible = false; caches.push(o); } });
      const fond = scene.background, brume = scene.fog, rt = new THREE.WebGLRenderTarget(W, H); scene.background = new THREE.Color(0); scene.fog = null; scene.overrideMaterial = mat;
      renderer.setRenderTarget(rt); renderer.render(scene, cam); const px = new Uint8Array(W * H * 4); renderer.readRenderTargetPixels(rt, 0, 0, W, H, px); renderer.setRenderTarget(null); scene.overrideMaterial = null; scene.background = fond; scene.fog = brume; caches.forEach(o => { o.visible = true; });
      const libre = new Uint8Array(W * H), m = 0.2; let plein = 0; for (let k = 0; k < W * H; k++) if (px[k * 4] > 100) { plein++; libre[k] = 1; }
      for (const c of colliders) for (let j = Math.max(0, Math.floor((z1 - c.z1 - m) / pas)); j < Math.min(H, (z1 - c.z0 + m) / pas); j++) for (let i = Math.max(0, Math.floor((c.x0 - m - x0) / pas)); i < Math.min(W, (c.x1 + m - x0) / pas); i++) libre[j * W + i] = 0;
      const L = []; for (let k = 0; k < W * H; k++) if (libre[k]) { const pile = [k]; libre[k] = 0; let n = 0, a = 1e9, b = -1, c = 1e9, d = -1; while (pile.length) { const q = pile.pop(), i = q % W, j = (q - i) / W; n++; a = Math.min(a, i); b = Math.max(b, i); c = Math.min(c, j); d = Math.max(d, j); for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const I = i + u, J = j + v; if (I >= 0 && J >= 0 && I < W && J < H && libre[J * W + I]) { libre[J * W + I] = 0; pile.push(J * W + I); } } }
        const s = n * pas * pas; if (s < mini) continue; const X = x0 + (a + b + 1) / 2 * pas, Z = z1 - (c + d + 1) / 2 * pas, ray = new THREE.Raycaster(new THREE.Vector3(X, h, Z), new THREE.Vector3(0, -1, 0)), hit = ray.intersectObjects(scene.children, true).find(q => q.object.visible), bas = hit ? +hit.point.y.toFixed(2) : null, noms = []; for (let o = hit?.object; o && noms.length < 4; o = o.parent) if (o.name) noms.push(o.name);
        L.push({ x: +X.toFixed(1), z: +Z.toFixed(1), l: +((b - a + 1) * pas).toFixed(1), p: +((d - c + 1) * pas).toFixed(1), m2: +s.toFixed(1), bas, nom: noms.join('<') }); }
      out[site] = { surface: +(plein * pas * pas).toFixed(0), L: L.sort((a, b) => b.m2 - a.m2) };
    } return out;
  }, [h, mini]);
  for (const s of ['CEL', 'NOR']) { console.log(s, `volumes pleins à ${h} m :`, r[s].surface, 'm² · sans obstacle :', r[s].L.length); r[s].L.slice(0, 40).forEach(o => console.log('  ', JSON.stringify(o))); } console.log('erreurs', p.erreurs); await t.fin();
})().catch(e => { console.error('ÉCHEC', e); process.exit(1); });
