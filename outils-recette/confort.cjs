/* Confort de lecture et déplacement de son propre texte. Usage : node outils-recette/confort.cjs [dossier des captures] */
const { ouvrir } = require('./commun3d.cjs'), path = require('path'), assert = require('assert');
const sortie = process.argv[2] || require('os').tmpdir(), ok = t => console.log('OK  ' + t);
(async () => {
  const t = await ouvrir(path.resolve(__dirname, '..'), +process.env.PORT || 8158); t.ctx.setDefaultTimeout(9000);
  await t.ctx.route(/supabase\.co/, r => /hours/.test(r.request().url()) ? r.fallback() : r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: JSON.stringify([{ id: 'CEL-LOG-55', version: 1 }, { id: 'CEL-LOG-03', version: 1 }]) }));
  for (const [url, site] of [['logistique/cel-log-03.html?apercu=1&site=chateau', 'Château'], ['logistique/cel-log-03.html?apercu=1&site=noroit', 'Noroît'], ['modules-entrepot/reception.html?site=noroit', 'module Noroît'], ['modules-entrepot/gestion-stocks.html?site=chateau', 'module Château'], ['modules-entrepot/lettre-de-voiture.html', 'lettre de voiture'], ['pedagogie/PFMP-Carnet-de-suivi.html', 'carnet PFMP'], ['plateforme-eleves.html', 'portail élèves']]) {
    const p = await t.page(url); await p.waitForTimeout(400); if (await p.locator('.scn').count()) await p.locator('.scn').waitFor();
    await p.getByRole('button', { name: 'Aa Confort' }).click(); await p.getByLabel('Taille du texte').selectOption('1.5'); for (const n of ['Lettres et lignes plus espacées', 'Police simple', 'Fond crème', 'Règle de lecture']) await p.getByLabel(n).check();
    for (const w of [1366, 390]) { await p.setViewportSize({ width: w, height: 768 }); await p.waitForTimeout(150); const d = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); const L = d <= 0 ? '' : await p.evaluate(() => [...document.querySelectorAll('main *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1).slice(0, 6).map(e => e.tagName + '.' + e.className + '#' + e.id + ' ' + e.textContent.slice(0, 25)).join(' | ')); assert.ok(d <= 0, `${site} : déborde de ${d} px en ${w} ${L}`); }
    await p.setViewportSize({ width: 1366, height: 768 }); assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('main')).zoom), '1.5'); await p.keyboard.press('Escape'); assert.equal(await p.locator('#cfPanneau').isVisible(), false);
    await p.screenshot({ path: path.join(sortie, 'confort-' + site.replace(/\W/g, '') + '.png') });
    await p.reload(); await p.waitForTimeout(300); assert.equal((await p.evaluate(() => GATLConfort.reglages())).taille, 1.5); await p.evaluate(() => localStorage.removeItem('gatl-confort')); assert.deepEqual(p.erreurs, [], site); ok(site + ' : réglages appliqués, mémorisés, sans débordement à 150 %'); await p.close();
  }
  // Son propre texte se déplace ; un texte du presse-papiers reste bloqué.
  await t.ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
  const p = await t.page('logistique/cel-log-55.html?apercu=1'), z = p.locator('#sheet textarea').first(); await z.waitFor();
  await p.evaluate(() => navigator.clipboard.writeText('TEXTE VENU D’AILLEURS')); await z.focus(); await p.keyboard.press('Control+V'); assert.equal(await z.inputValue(), ''); ok('texte extérieur bloqué');
  await z.pressSequentially('Deux. Un. '); await z.evaluate(e => e.setSelectionRange(0, 6)); await p.keyboard.press('Control+X'); assert.equal(await z.inputValue(), 'Un. '); await p.keyboard.press('End'); await p.keyboard.press('Control+V'); assert.equal(await z.inputValue(), 'Un. Deux. ');
  assert.equal(await p.evaluate(() => navigator.clipboard.readText()), 'TEXTE VENU D’AILLEURS'); ok('texte de l’élève déplacé, presse-papiers intact');
  assert.equal(await p.evaluate(() => JSON.stringify(Object.values(current.answers)).includes('Un. Deux. ')), true); assert.deepEqual(await p.evaluate(() => current.events.filter(e => e.kind === 'bulk_insert')), []); ok('réponse mise à jour, aucun signal à tort');
  assert.deepEqual(p.erreurs, []); await t.fin();
})().catch(e => { console.error('ÉCHEC', e); process.exit(1); });
