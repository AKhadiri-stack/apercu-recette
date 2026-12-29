/* Scénarisation des exercices : carte « Ta mission » sur les dossiers et les modules, dans les deux entreprises, et page des fiches.
   Usage : node outils-recette/scenarisation.cjs [dossier des captures] ; PARTIE=dossiers|modules|fiches|portail */
const { ouvrir } = require('./commun3d.cjs'), path = require('path'), assert = require('assert'), fs = require('fs');
const racine = path.resolve(__dirname, '..'), sortie = process.argv[2] || require('os').tmpdir(), PARTIE = process.env.PARTIE || 'tout', ok = t => console.log('OK  ' + t), actif = p => ['tout', p].includes(PARTIE);
(async () => {
  const t = await ouvrir(racine, +process.env.PORT || 8151); t.ctx.setDefaultTimeout(9000);
  const deborde = p => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (actif('dossiers')) {
    // Catalogue simulé : la page statique fournit l'énoncé, aucune base n'est appelée.
    await t.ctx.route(/supabase\.co/, r => r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: JSON.stringify(r.request().url().includes('cel_catalog') ? Array.from({ length: 73 }, (_, i) => ({ id: 'CEL-LOG-' + String(i + 1).padStart(2, '0'), version: 1 })) : { open: true, server_time: new Date().toISOString(), next_change: new Date(Date.now() + 36e5).toISOString() }) }));
    let choix = 0, fixes = 0;
    for (let i = 1; i <= 73; i++) for (const site of ['chateau', 'noroit']) {
      const n = String(i).padStart(2, '0'), p = await t.page(`logistique/cel-log-${n}.html?apercu=1&site=${site}`); await p.locator('.scn').waitFor();
      const x = await p.locator('.scn').innerText(), selecteur = await p.locator('.scn select').count(), marque = await p.locator('.logBrand strong').first().innerText();
      assert.match(x, /Ton rôle/, n); assert.match(x, /Niveau/, n); assert.equal(await p.locator('.scn details').count(), 3, n + ' rubriques');
      if (selecteur) { site === 'noroit' && choix++; assert.equal(marque, site === 'noroit' ? 'Noroît' : 'Château d’Épluches Log', n); } else { site === 'noroit' && fixes++; assert.equal(marque, 'Château d’Épluches Log', n); }
      if (i >= 66) { assert.ok(await p.locator('summary', { hasText: 'Indice' }).count() >= 8, n + ' indices'); assert.ok(await p.locator('h2', { hasText: 'Grille' }).count(), n + ' grille'); assert.equal(await p.locator('h2', { hasText: 'Retour réflexif' }).count(), 0); }
      if (i === 3) {                                                    // changer d'entreprise garde les réponses
        await p.locator('#sheet input').first().fill('03-02'); await p.locator('.scn select').selectOption('noroit'); assert.equal(await p.locator('.logBrand strong').first().innerText(), 'Noroît'); assert.equal(await p.locator('#sheet input').first().inputValue(), '03-02');
        for (const w of [1366, 390]) { await p.setViewportSize({ width: w, height: 800 }); assert.ok(await deborde(p) <= 0, 'déborde ' + w); await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: path.join(sortie, `dossier-${site}-${w}.png`) }); }
      }
      assert.deepEqual(p.erreurs, [], n); await p.close();
    }
    ok(`73 dossiers ouverts dans les deux entreprises : ${choix} jouables dans l'une ou l'autre, ${fixes} liés au Château par leur énoncé`);
  }
  if (actif('modules')) {
    const L = fs.readdirSync(path.join(racine, 'recette-rc8/modules-entrepot')).filter(f => f.endsWith('.html') && fs.readFileSync(path.join(racine, 'recette-rc8/modules-entrepot', f), 'utf8').includes('scenario.js'));
    for (const f of L) for (const site of ['chateau', 'noroit']) {
      const p = await t.page(`modules-entrepot/${f}?site=${site}`); await p.locator('.scn').waitFor(); await p.waitForTimeout(150);
      const x = await p.locator('.scn').innerText(), nom = site === 'noroit' ? 'Noroît' : 'Château d’Épluches Log'; assert.ok(x.includes(nom), f + ' ' + site); assert.ok(!x.includes('@'), f);
      if (/lettre|plan-tournees/.test(f)) { const c = await p.locator('main').innerText(); assert.equal(/Épluches/.test(c.replace(x, '').replace('Château d’Épluches Log', '')), site === 'chateau', f + ' nom dans l’énoncé'); }
      for (const w of [1366, 390]) { await p.setViewportSize({ width: w, height: 800 }); assert.ok(await deborde(p) <= 0, f + ' déborde ' + w); if (f === 'reception.html') await p.screenshot({ path: path.join(sortie, `module-${site}-${w}.png`) }); }
      assert.deepEqual(p.erreurs, [], f); await p.close();
    }
    ok(L.length + ' modules scénarisés dans les deux entreprises, sans débordement');
    const p = await t.page('modules-entrepot/lettre-de-voiture.html?site=chateau'); await p.locator('.scn select').selectOption('noroit'); await p.waitForFunction(() => document.querySelector('.scn')?.dataset.site === 'noroit' && /Noroît · 4 rue du Port/.test(document.body.innerText)); ok('lettre de voiture : l’expéditeur suit l’entreprise choisie'); await p.close();
  }
  if (actif('fiches')) {
    const p = await t.page('pedagogie/fiches-scenarisation.html'); await p.waitForFunction(() => /fiche\(s\) sur/.test(document.querySelector('#etat').textContent), null, { timeout: 30000 }); const e = await p.locator('#etat').innerText(); console.log('    ' + e); assert.match(e, /Toutes les rubriques sont remplies\.$/);
    await p.locator('#cherche').fill('réserves'); await p.locator('summary').first().click(); assert.equal(await p.locator('details[open] dt').count(), 16);
    for (const w of [1366, 390]) { await p.setViewportSize({ width: w, height: 800 }); assert.ok(await deborde(p) <= 0); await p.screenshot({ path: path.join(sortie, `fiches-${w}.png`) }); } await p.pdf({ path: path.join(sortie, 'fiche.pdf'), preferCSSPageSize: true });
    assert.deepEqual(p.erreurs, []); ok('fiches de scénarisation : 16 rubriques, recherche, impression');
  }
  if (actif('portail')) {
    const enonce = fs.readFileSync(path.join(racine, 'recette-rc8/logistique/cel-log-71.html'), 'utf8'), mission = { ...JSON.parse(enonce.match(/id="bank-content">([\s\S]*?)<\/script>/)[1]), version: 1 }, sauve = [];
    const R = { gatl_student_hours: { open: true, server_time: new Date().toISOString(), next_change: new Date(Date.now() + 36e5).toISOString() }, gatl_platform_status: true, gatl_portal_login: { token: 'jeton-fictif', student: { id: 'e1', identifier: 'ELEVE-FICTIF' }, class: { code: '2BACGTL1', name: '2BACGTL1' } }, gatl_platform_catalog: { missions: [{ ...mission, steps: undefined }] }, cel_student_dashboard: { attempts: [], assignments: [{ mission_id: mission.id, unlocked: true, version: 1 }] }, gatl_cpro_mine: { visible: true, positions: [] }, gatl_student_open_activities: [] };
    await t.ctx.route(/supabase\.co/, r => { const n = r.request().url().split('/').pop(); if (n === 'cel_save_attempt') sauve.push(r.request().postDataJSON()); const v = n in R ? R[n] : n === 'gatl_platform_open' ? mission : n === 'cel_save_attempt' ? { attempt_id: 'a1', rev: sauve.length } : null; return r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: JSON.stringify(v) }); });
    const p = await t.page('plateforme-eleves.html?site=chateau'); await p.locator('#code').fill('ABCDEFGHJKLM'); await p.locator('#login button').click(); await p.locator('[data-mission-id="CEL-LOG-71"] button, button[data-mission-id="CEL-LOG-71"]').first().click(); await p.locator('.scn').waitFor();
    await p.locator('#sheet fieldset input').first().fill('49'); await p.locator('.scn select').selectOption('noroit'); assert.equal(await p.locator('#sheet .logBrand strong').first().innerText(), 'Noroît'); assert.equal(await p.locator('#sheet fieldset input').first().inputValue(), '49');
    for (const w of [1366, 390]) { await p.setViewportSize({ width: w, height: 800 }); assert.ok(await deborde(p) <= 0, 'portail ' + w); await p.locator('.scn').scrollIntoViewIfNeeded(); await p.screenshot({ path: path.join(sortie, `portail-${w}.png`) }); }
    await p.waitForTimeout(2500); assert.ok(sauve.length, 'rien enregistré'); assert.ok(sauve.every(x => !JSON.stringify(x).includes('noroit'))); assert.deepEqual(p.erreurs, []); ok('portail élèves : carte affichée, entreprise changée sans perdre la réponse, ' + sauve.length + ' sauvegarde(s) simulée(s)');
  }
  await t.fin();
})().catch(e => { console.error('ÉCHEC', e); process.exit(1); });
