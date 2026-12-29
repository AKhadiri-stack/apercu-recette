/* Carte « Ta mission » : entière la première fois, réduite après « J'ai compris » ou une première réponse, propre à chaque entreprise,
   rouverte à la demande, entière à l'impression. Usage : PORT=8176 node outils-recette/carte-mission.cjs */
const { ouvrir } = require('./commun3d.cjs'), path = require('path'), assert = require('assert'), ok = t => console.log('OK  ' + t);
(async () => {
  const t = await ouvrir(path.resolve(__dirname, '..'), +process.env.PORT || 8176); t.ctx.setDefaultTimeout(8000);
  // Catalogue simulé, comme dans scenarisation.cjs : aucune base n'est appelée.
  await t.ctx.route(/supabase\.co/, r => r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: JSON.stringify(r.request().url().includes('cel_catalog') ? [{ id: 'CEL-LOG-03', version: 1 }] : { open: true, server_time: new Date().toISOString(), next_change: new Date(Date.now() + 36e5).toISOString() }) }));
  for (const [site, autre] of [['chateau', 'noroit'], ['noroit', 'chateau']]) for (const page of ['modules-entrepot/reception.html', 'logistique/cel-log-03.html?apercu=1', 'modules-entrepot/gestion-stocks.html']) {
    const lien = s => page + (page.includes('?') ? '&' : '?') + 'site=' + s, p = await t.page(lien(site)); await p.evaluate(() => { for (const k of Object.keys(localStorage)) if (k.startsWith('gatl-mission-lue')) localStorage.removeItem(k); }); await p.reload(); const c = p.locator('.scn'); await c.waitFor();
    assert.match(await c.innerText(), /Ton rôle/); const h = (await c.boundingBox()).height;
    await p.getByRole('button', { name: 'J’ai compris, je commence' }).focus(); await p.keyboard.press('Enter'); assert.match(await c.innerText(), /^Ta mission : /); assert.doesNotMatch(await c.innerText(), /Ton rôle/); const petit = (await c.boundingBox()).height; assert.ok(petit < h / 2.5, `${petit} / ${h}`); assert.equal(await p.evaluate(() => document.activeElement.textContent), 'Relire ma mission');
    await p.reload(); await c.waitFor(); assert.doesNotMatch(await c.innerText(), /Ton rôle/); await p.emulateMedia({ media: 'print' }); assert.match(await c.innerText(), /Ton rôle/); await p.emulateMedia({ media: 'screen' });
    await p.getByRole('button', { name: 'Relire ma mission' }).click(); assert.match(await c.innerText(), /Ton rôle/);
    const q = await t.page(lien(autre)); await q.locator('.scn').waitFor(); assert.match(await q.locator('.scn').innerText(), /Ton rôle/); assert.deepEqual([...p.erreurs, ...q.erreurs], []); await p.close(); await q.close(); ok(`${site} · ${page.split('?')[0]} : ${Math.round(h)} px puis ${Math.round(petit)} px`);
  }
  await t.fin(); console.log('RÉUSSI');
})().catch(e => { console.error('ÉCHEC', e.message); process.exit(1); });
