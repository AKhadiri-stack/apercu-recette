/* Quai arrière joué jusqu'au bilan, en aperçu professeur : déchargement et chargement. Aucune écriture en base (réseau coupé).
   Usage : node outils-recette/quai-arriere.cjs CEL|NOR unload|load. Les trajets entre deux manœuvres sont raccourcis (engin replacé), comme dans quai-lateral.cjs. */
const { ouvrir } = require('./commun3d.cjs'), assert = require('assert'); const [site, mode] = process.argv.slice(2);
(async () => {
  const t = await ouvrir(require('path').resolve(__dirname, '..'), 8190 + (site === 'NOR' ? 1 : 0) + (mode === 'load' ? 2 : 0)), p = await t.page('demo-chateau-3d/entrepot-v34-portail.html?demo=1#!monde3d.html?demo=1&q=bas', () => sessionStorage.setItem('cel:demo:teacher', '1'));
  const ev = (f, a) => p.evaluate(f, a), pause = ms => p.waitForTimeout(ms), clic = s => ev(s => { const e = document.querySelector(s); if (!e) throw Error('absent : ' + s); e.click(); }, s), etape = () => ev(() => __cel3d.game.banc.etape());
  const etat = () => ev(() => JSON.stringify([__cel3d.game.banc.etape(), __cel3d.game.banc.veh(), __cel3d.game.banc.palettes(), __cel3d.game.banc.quaiEtat()])), jusqu = async e => { for (let i = 0; i < 80; i++) { if ((await etape()) === e) return; await pause(500); } throw Error('attendu ' + e + ' : ' + (await etat())); };
  const auto = () => ev(() => __cel3d.game.debug.startAuto()), fin = async () => { for (let i = 0; i < 60 && (await ev(() => __cel3d.game.debug.autoOp())); i++) await pause(500); };
  for (let i = 0; i < 100 && !(await ev(() => !!window.__cel3d?.ready).catch(() => 0)); i++) await pause(500);
  await ev(([s, m]) => { __cel3d.player.g.position.set(s === 'NOR' ? 406 : 41, 0, s === 'NOR' ? 112 : 52); __cel3d.game.start('ENGIN-1', { dockMode: m }); }, [site, mode]); await pause(700);
  if (mode === 'unload') await ev(() => __cel3d.game.banc.quaiCas('conforme')); await clic('#q-passer'); await clic('[data-acces=rampe]'); for (const g of ['arret', 'cales', 'documents', 'plancher', 'pont']) { await clic(`[data-geste=${g}]`); await ev(() => __cel3d.game.banc.quaiAnims?.()); }
  await jusqu('scan'); if (mode === 'unload') await ev(() => { const b = __cel3d.game.banc, o = b.palettes()[0]; b.placer(o.x, o.z + 3.6, Math.PI, .1); }); // la palette est en haut de la rampe
  await clic('#g-scan'); await jusqu('pick'); await auto(); await jusqu('transport'); await fin();
  for (const d of mode === 'load' ? [5, 4, 3, 2] : [8, 10, 12, 14, 16]) { await ev(d => { const b = __cel3d.game.banc, q = b.quaiEtat(); b.placer(q.x, q.z + d, Math.PI, .15); }, d); if (await ev(() => !!__cel3d.game.debug.autoPlan())) break; } /* l'aide à la dépose part à moins de 5 m */ console.log(site, mode, 'plan', await ev(() => JSON.stringify(__cel3d.game.debug.autoPlan())), await etat()); await auto();
  if (mode === 'unload') { await jusqu('controle'); await fin(); await ev(() => { document.querySelector('#q-constat').value = 'conforme'; document.querySelector('#q-valider').click(); }); await jusqu('reprise'); await auto(); await jusqu('rangement'); await fin();
    await ev(() => { const b = __cel3d.game.banc, z = b.quaiEtat().zones[0]; b.placer(z.x - 3.3, z.z, Math.PI / 2, .15); }); await auto(); }
  await jusqu('fin'); await fin(); for (let i = 0; i < 40 && Math.abs((await ev(() => __cel3d.game.banc.veh()?.v)) || 0) > .05; i++) await pause(250);
  await clic('#g-end'); await p.waitForSelector('#g-imprimer', { state: 'attached', timeout: 20000 }); const titre = await ev(() => [...document.querySelectorAll('h3')].map(x => x.textContent).find(x => / — .*\//.test(x))); assert.ok(titre); assert.deepEqual(p.erreurs, []); console.log(`OK  ${site} ${mode} : ${titre}`); await t.fin();
})().catch(e => { console.error('ÉCHEC', site, mode, String(e.stack).slice(0, 1500)); process.exit(1); });
