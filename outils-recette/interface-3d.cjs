/* Écran 3D allégé : une seule consigne à la fois, fiche courte par défaut, détail à la demande, repère au sol à l'endroit à atteindre.
   Usage : node outils-recette/interface-3d.cjs CEL|NOR [port] */
const { ouvrir } = require('./commun3d.cjs'), path = require('path'), assert = require('assert'), site = process.argv[2] || 'CEL', ok = t => console.log('OK  ' + site + ' ' + t);
(async () => {
  const t = await ouvrir(path.resolve(__dirname, '..'), +process.argv[3] || 8145), p = await t.page('demo-chateau-3d/entrepot-v34-portail.html?demo=1#!monde3d.html?demo=1&q=bas', () => sessionStorage.setItem('cel:demo:teacher', '1'));
  for (let i = 0; i < 90 && !(await p.evaluate(() => !!window.__cel3d?.ready).catch(() => 0)); i++) await p.waitForTimeout(700);
  await p.evaluate(s => { __cel3d.player.g.position.set(s === 'NOR' ? 406 : 41, 0, s === 'NOR' ? 112 : 52); __cel3d.game.start('ENGIN-1', { dockMode: 'side' }); }, site); await p.waitForTimeout(3500);
  const vu = s => p.evaluate(s => [...document.querySelectorAll(s)].filter(e => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && e.getBoundingClientRect().height > 0).length, s);
  assert.equal(await vu('.fiche-etape'), 1, 'une étape en cours'); assert.equal(await vu('.fiche-detail'), 0, 'détail caché au départ'); ok('fiche courte : ' + (await p.locator('.fiche-etape').first().innerText()).slice(0, 70).replace(/\s+/g, ' '));
  const b = p.locator('#gb-detail'); assert.match(await b.innerText(), /Voir le détail/); await b.evaluate(x => x.click()); await p.waitForTimeout(500); assert.ok(await vu('.fiche-detail, .fiche-liste') > 0, 'détail affiché'); assert.match(await b.innerText(), /Réduire/); await b.evaluate(x => x.click()); await p.waitForTimeout(400); assert.equal(await vu('.fiche-detail'), 0); ok('détail ouvert puis refermé à la demande');
  const texte = await p.evaluate(() => document.body.innerText), n = (texte.match(/\b\d+ sur \d+\b/g) || []); assert.ok(new Set(n).size <= 1, 'compteurs affichés : ' + n); assert.doesNotMatch(texte, /Geste \d\/\d/); ok('un seul compteur : ' + (n[0] || 'aucun'));
  assert.deepEqual(p.erreurs, []); await t.fin(); console.log('RÉUSSI');
})().catch(e => { console.error('ÉCHEC', e.message); process.exit(1); });
