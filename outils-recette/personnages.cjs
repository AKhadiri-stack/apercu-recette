/* Personnages de l'entrepôt 3D : positions, traversées et vie des deux sites, sur plusieurs minutes simulées.
   Usage : node outils-recette/personnages.cjs [minutes simulées] ; DETAIL=1 pour la liste complète */
const { ouvrir } = require('./commun3d.cjs'), path = require('path');
(async () => {
  const t = await ouvrir(path.resolve(__dirname, '..'), +process.env.PORT || 8171), minutes = +process.argv[2] || 5;
  const p = await t.page('demo-chateau-3d/entrepot-v34-portail.html?demo=1&debug=1#!monde3d.html?demo=1&debug=1&q=bas', () => sessionStorage.setItem('cel:demo:teacher', '1'));
  for (let i = 0; i < 90 && !(await p.evaluate(() => !!window.__cel3d?.ready && !!window.cel3d).catch(() => 0)); i++) await p.waitForTimeout(700);
  const r = await p.evaluate(minutes => {
    const { humans, colliders, life, player, THREE } = cel3d, q = new THREE.Vector3(), M = new Map(), suivis = new Map(), dt = 1 / 20;
    const nom = h => h.nom || h.p?.name || [h.outfit || '', h.g.name || ''].join(' ').trim() || 'personnage';
    const voir = (h, i, phase) => {
      if (h === player || h.seated || h.ghost || !h.g.visible) return; let a = h.g.parent, ok = !!a; while (a && ok) { if (!a.visible) ok = false; a = a.parent; } if (!ok) return;
      h.g.getWorldPosition(q); const s = suivis.get(h) || { i, x0: q.x, z0: q.z, dist: 0, x: q.x, z: q.z, site: q.x > 200 ? 'NOR' : 'CEL' }; const d = Math.hypot(q.x - s.x, q.z - s.z); if (d > 1.2) s.saut = Math.max(s.saut || 0, +d.toFixed(1)); s.dist += d; s.x = q.x; s.z = q.z; s.y = +q.y.toFixed(2); suivis.set(h, s);
      if (q.y > 0.4) return; for (const c of colliders) if (q.x > c.x0 + .06 && q.x < c.x1 - .06 && q.z > c.z0 + .06 && q.z < c.z1 - .06) { const k = i + '|' + (c.kind || 'obstacle') + '|' + c.x0.toFixed(1) + ',' + c.z0.toFixed(1); M.set(k, { i, site: s.site, x: +q.x.toFixed(1), z: +q.z.toFixed(1), kind: c.kind || 'obstacle', w: +(c.x1 - c.x0).toFixed(1), d: +(c.z1 - c.z0).toFixed(1), n: (M.get(k)?.n || 0) + 1 }); }
    };
    const N = Math.round(minutes * 60 / dt); for (const [x, z] of [[-16, 30], [436, 110]]) { player.g.position.set(x, 0, z); for (let k = 0; k < N; k++) { life.tick(dt, k * dt, { paused: false, insideAny: false, gameActive: true }); if (k % 4 === 0) humans.forEach((h, i) => voir(h, i)); } }
    const S = [...suivis.values()], site = c => S.filter(s => s.site === c);
    const proches = []; for (let a = 0; a < S.length; a++) for (let b = a + 1; b < S.length; b++) if (S[a].y < .4 && S[b].y < .4 && Math.hypot(S[a].x - S[b].x, S[a].z - S[b].z) < .4) proches.push([S[a].i, S[b].i, +S[a].x.toFixed(1), +S[a].z.toFixed(1)]);
    return { total: humans.length, sites: ['CEL', 'NOR'].map(c => ({ site: c, visibles: site(c).length, marcheurs: site(c).filter(s => s.dist > 5).length })), traversees: [...M.values()], sauts: S.filter(s => s.saut), proches, enlair: S.filter(s => s.y > .05 || s.y < -.05).map(s => [s.i, s.site, +s.x.toFixed(1), s.y, +s.z.toFixed(1)]) };
  }, minutes);
  console.log(JSON.stringify(r.sites)); console.log('dans un obstacle :', r.traversees.length); for (const x of r.traversees) console.log('  ', JSON.stringify(x)); console.log('sauts', JSON.stringify(r.sauts)); console.log('superposés', JSON.stringify(r.proches)); console.log('hauteur non nulle', JSON.stringify(r.enlair)); console.log('erreurs', p.erreurs); await t.fin();
  process.exitCode = r.traversees.length || r.sauts.length || r.proches.length || p.erreurs.length ? 1 : 0;
})().catch(e => { console.error('ÉCHEC', e); process.exit(1); });
