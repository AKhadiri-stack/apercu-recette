/* Les situations professionnelles, faites du début à la fin : tout juste, puis tout faux, reprise après rechargement, PDF.
   Usage : SITE=noroit PORT=8151 node outils-recette/situations.cjs [captures] */
const { ouvrir } = require('./commun3d.cjs'), path = require('path'), assert = require('assert'); const site = process.env.SITE || 'chateau', sortie = process.argv[2] || require('os').tmpdir();
global.window = {}; require('../recette-rc8/modules-entrepot/situations-donnees.js'); const L = window.GATL_SITUATIONS(site);
(async () => {
  const t = await ouvrir(path.resolve(__dirname, '..'), +process.env.PORT || 8151); t.ctx.setDefaultTimeout(6000);
  const p = await t.page('modules-entrepot/situations.html?site=' + site); await p.waitForSelector('.liste'); assert.equal(await p.locator('.liste article').count(), L.length);
  const repondre = async (q, juste) => {
    if (q.t === 'choix') await p.locator('.opt input').nth(juste ? q.b : (q.b + 1) % q.o.length).check();
    if (q.t === 'multi') for (let i = 0; i < q.o.length; i++) if (juste === q.b.includes(i)) await p.locator('.opt input').nth(i).check();
    if (q.t === 'nombre') await p.locator('form input').fill(juste ? String(q.b).replace('.', ',') : '1');
    if (q.t === 'texte') await p.locator('form textarea').fill('Texte fictif <b>essai</b>.');
    if (q.t === 'ordre') for (let i = 0; i < q.items.length; i++) await p.getByLabel('Rang de : ' + q.items[i], { exact: true }).selectOption({ value: String(juste ? i : (i + 1) % q.items.length) });
  };
  for (const [n, s] of L.entries()) for (const juste of [true, false]) {
    await p.goto(p.url().split('?')[0] + `?site=${site}&situation=${s.id}`); await p.evaluate(k => localStorage.removeItem(k), `gatl-situations:${site}:${s.id}`); await p.reload(); await p.setViewportSize(juste ? { width: 1366, height: 768 } : { width: 390, height: 844 });
    for (const [i, q] of s.q.entries()) {
      await p.locator('legend', { hasText: `Question ${i + 1} ` }).waitFor();
      if (!juste && i === 0) { await p.getByRole('button', { name: 'Valider' }).click(); assert.equal(await p.getByRole('button', { name: 'Suivant' }).count(), 0, 'réponse vide acceptée'); if (q.aide) { await p.getByRole('button', { name: 'Un indice' }).click(); assert.match(await p.locator('form').innerText(), /Indice/); } }
      await repondre(q, juste); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), s.id + ' déborde'); if (juste && i === 1) { await p.reload(); assert.match(await p.locator('legend').innerText(), /Question 2/); }
      await p.getByRole('button', { name: 'Valider' }).click(); const ret = await p.locator('form [role=status]').innerText(); if (q.p) assert.match(ret, juste ? /Exact/ : /À revoir/, s.id + ' q' + (i + 1) + ' : ' + ret);
      if (n === 1 && i === 0) await p.screenshot({ path: path.join(sortie, `sit-${site}-${juste ? 'large' : 'petit'}.png`), fullPage: true });
      await p.locator('form').getByRole('button', { name: /Suivant|Voir mon bilan/ }).click();
    }
    assert.equal(await p.locator('h2').first().innerText(), juste ? '20 / 20' : '0 / 20', s.id);
    const lien = await p.getByRole('link', { name: /entraînement conseillé/ }).getAttribute('href'); assert.ok(require('fs').existsSync(path.join(__dirname, '../recette-rc8/modules-entrepot', lien)));
    if (juste) { await p.evaluate(() => { const o = window.open; window.open = (...a) => { const w = o(...a); w.print = () => {}; return w; }; }); const [z] = await Promise.all([p.waitForEvent('popup'), p.getByRole('button', { name: /Imprimer/ }).click()]); await z.waitForTimeout(150); assert.equal(await z.locator('.rep b').count(), 0); await z.pdf({ path: path.join(sortie, `sit-${site}-${s.id}.pdf`), preferCSSPageSize: true, printBackground: true }); await z.close(); }
    if (!juste) console.log(`OK  ${site} · ${s.id} : 20/20, 0/20, reprise, lien, PDF`);
  }
  assert.deepEqual(p.erreurs, []); console.log('OK  ' + site + ' sans erreur'); await t.fin();
})().catch(e => { console.error('ÉCHEC', String(e.stack).slice(0, 900)); process.exit(1); });
