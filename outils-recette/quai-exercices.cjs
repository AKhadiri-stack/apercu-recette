/* Exercices courts du quai venus de main (express, latéral, chariot embarqué) : ouverture, mauvais accès refusé, gestes, départ sans contact, dans chaque entreprise.
   Usage : node outils-recette/quai-exercices.cjs CEL|NOR. Les cas complets sont joués par cas-quai.cjs. */
const { ouvrir } = require('./commun3d.cjs'), assert = require('assert'), site = process.argv[2] || 'CEL';
(async () => {
  const t = await ouvrir(require('path').resolve(__dirname, '..'), +process.env.PORT || (site === 'NOR' ? 8197 : 8196)), p = await t.page('demo-chateau-3d/entrepot-v34-portail.html?demo=1#!monde3d.html?demo=1&q=bas', () => sessionStorage.setItem('cel:demo:teacher', '1'));
  for (let i = 0; i < 100 && !(await p.evaluate(() => !!window.__cel3d?.ready).catch(() => 0)); i++) await p.waitForTimeout(500);
  const etat = () => p.evaluate(() => ({ e: __cel3d.game.banc.etape(), q: __cel3d.game.banc.quaiEtat() })), clic = s => p.evaluate(s => { const x = document.querySelector(s); if (!x) throw Error('absent ' + s); x.click(); }, s);
  for (const [mode, bon, faux, suite] of [['express', 'sol', 'tirer', 'scan'], ['lateral', 'aire', 'voie', 'scan'], ['embarque', 'chauffeur', 'stagiaire', 'descente']]) {
    await p.evaluate(([s, m]) => { __cel3d.player.g.position.set(s === 'NOR' ? 406 : 41, 0, s === 'NOR' ? 112 : 52); __cel3d.game.start('ENGIN-1', { dockMode: m }); }, [site, mode]); await p.waitForTimeout(700);
    await p.evaluate(() => document.querySelector('#q-passer')?.click()); await p.waitForTimeout(300);
    await clic(`[data-acces=${faux}]`); assert.equal((await etat()).q.erreurs.acces, 1); await clic(`[data-acces=${bon}]`); assert.equal((await etat()).e, 'securite');
    for (const g of await p.evaluate(() => [...document.querySelectorAll('[data-geste]')].map(x => x.dataset.geste))) { await clic(`[data-geste=${g}]`); await p.evaluate(() => __cel3d.game.banc.quaiAnims()); await p.waitForTimeout(150); }
    for (let i = 0; i < 60 && (await etat()).e !== suite; i++) await p.waitForTimeout(400);
    assert.equal((await etat()).e, suite, mode); assert.ok(!(await p.evaluate(() => __cel3d.game.banc.bloque())), mode + ' : contact au départ'); assert.equal(await p.evaluate(() => __cel3d.player.g.position.x > 200), site === 'NOR');
    console.log(`OK  ${site} ${mode} : accès, gestes, départ`);
  }
  assert.deepEqual(p.erreurs, []); await t.fin();
})().catch(e => { console.error('ÉCHEC', site, String(e.stack).slice(0, 900)); process.exit(1); });
