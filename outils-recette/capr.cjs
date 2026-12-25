/* Modules CAP R avec un élève fictif et un serveur simulé : accès, carte « Ta mission », brouillon retrouvé, note envoyée, module fermé.
   Usage : node outils-recette/capr.cjs [dossier des captures] */
const { ouvrir } = require('./commun3d.cjs'), path = require('path'), assert = require('assert'); const sortie = process.argv[2] || require('os').tmpdir();
const P = { 'ligne-95': ['CAPR-LIGNE95', 'capr-ligne95'], 'bons-mots': ['CAPR-MOTS', 'capr-mots'], 'info-voyageurs': ['CAPR-INFO', 'capr-info'], 'client-mecontent': ['CAPR-RECLAM', 'capr-reclam'], 'jeux-de-role': ['CAPR-ROLES', 'capr-roles'] };
(async () => {
  const t = await ouvrir(path.resolve(__dirname, '..'), +process.env.PORT || 8153); t.ctx.setDefaultTimeout(8000);
  let ouverts = Object.values(P).map(x => x[0]); const etats = {}, notes = {}, tetes = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
  await t.ctx.route(/supabase\.co/, r => { const q = r.request(), n = q.url().split('/').pop(); if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: tetes }); const a = q.postDataJSON() || {}; let v = null;
    if (n === 'gatl_student_open_activities') v = ouverts.map(activity_id => ({ activity_id }));
    if (n === 'capr_mine') v = { eleve: { id: 'e-fictif', nom: 'Élève Fictif' }, classe: '2CAPR', modules: {} };
    if (n === 'capr_open') v = { run: a.p_module, etat: etats[a.p_module] || {}, tentative: 1 };
    if (n === 'capr_save') { etats[a.p_run] = a.p_state; v = {}; }
    if (n === 'capr_submit') { notes[a.p_run] = a.p_score; v = { note: a.p_score, tentative: 1 }; }
    if (n === 'gatl_student_hours') v = { open: true, server_time: new Date().toISOString(), next_change: new Date(Date.now() + 36e5).toISOString() };
    return r.fulfill({ status: 200, headers: tetes, contentType: 'application/json', body: JSON.stringify(v) }); });
  const jeton = () => sessionStorage.setItem('gatl-plateforme-eleve', 'jeton-fictif'), gestes = { 'ligne-95': '#dial button', 'bons-mots': '#m1 button', 'info-voyageurs': '#r1 input, #r1 select, #r1 button', 'client-mecontent': '#c1 button', 'jeux-de-role': '#sits button, #sits a, #sits .sit' };
  for (const [f, [, mod]] of Object.entries(P)) {
    let p = await t.page(`modules-capr/${f}.html`, jeton); p.on('dialog', d => d.accept()); await p.locator('.scn').waitFor(); const x = await p.locator('.scn').innerText();
    assert.match(x, /Réseau de bus \(fictif\)/); assert.ok(!/Noroît|Épluches/.test(x)); assert.equal(await p.locator('.scn select').count(), 0); assert.equal(await p.locator('.scn details').count(), 3);
    const lien = await p.locator('.scn details a').getAttribute('href'); assert.equal((await p.request.get(lien)).status(), 200, f + ' lien de reprise');
    for (const w of [390, 1366]) { await p.setViewportSize({ width: w, height: 800 }); const d = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); assert.ok(d <= 0, `${f} déborde de ${d} à ${w}`); await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: path.join(sortie, `capr-${f}-${w}.png`) }); }
    assert.ok(await p.locator('button', { hasText: 'Confort' }).count(), 'confort absent');
    await p.locator(gestes[f]).first().click(); await p.waitForTimeout(300);
    if (f === 'jeux-de-role') { await p.getByPlaceholder(/observateur/).fill('Prénomfictif'); await p.locator('#jeu textarea').fill('Retour fictif'); await p.getByRole('button', { name: /Enregistrer cette situation/ }).click(); for (let i = 0; i < 40 && !etats[mod]; i++) await p.waitForTimeout(150); const s = JSON.stringify(etats[mod]); assert.ok(s?.includes('Retour fictif'), 'grille non envoyée'); assert.ok(!s.includes('Prénomfictif'), 'prénom envoyé'); delete etats[mod]; }
    await p.evaluate(m => localStorage.setItem('gatl-modules:' + m + ':essai', '"brouillon fictif"'), mod); for (let i = 0; i < 40 && !etats[mod]; i++) await p.waitForTimeout(150); assert.ok(JSON.stringify(etats[mod] || '').includes('brouillon fictif'), f + ' brouillon non envoyé');
    await p.evaluate(() => localStorage.clear()); await p.reload(); await p.locator('.scn').waitFor(); assert.equal(await p.evaluate(m => localStorage.getItem('gatl-modules:' + m + ':essai'), mod), '"brouillon fictif"', f + ' brouillon perdu');
    if (f === 'jeux-de-role') await p.locator('#sits .faite').waitFor();
    await p.evaluate(m => localStorage.setItem('gatl-modules:' + m, JSON.stringify({ note: 14, serie: 1, date: Date.now() })), mod); await p.locator('#capr-sync', { hasText: '14 / 20' }).waitFor(); assert.equal(notes[mod], 14);
    assert.deepEqual(p.erreurs, [], f); await p.close(); console.log(`OK  ${f} : accès, mission, confort, brouillon retrouvé, note transmise (serveur simulé)`);
  }
  let p = await t.page('modules-capr/index.html', jeton); await p.locator('a.mod').first().waitFor(); assert.equal(await p.locator('a.mod').count(), 5); ouverts = ['CAPR-MOTS']; await p.reload(); await p.waitForFunction(() => document.querySelectorAll('a.mod').length === 1);
  await p.goto(p.url().replace('index', 'ligne-95')); await p.getByText('Cet exercice est fermé').waitFor(); assert.equal(await p.locator('.scn').count(), 0); await p.close(); console.log('OK  module fermé : refusé, sans carte'); await t.fin();
})().catch(e => { console.error('ÉCHEC', String(e.stack).slice(0, 900)); process.exit(1); });
