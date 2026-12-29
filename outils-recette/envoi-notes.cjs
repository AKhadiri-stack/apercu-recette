/* Envoi des notes des situations avec un élève fictif et un serveur simulé, avant puis après la modification de la base.
   Les neuf situations. Usage : node outils-recette/envoi-notes.cjs [chateau|noroit] */
const { ouvrir } = require('./commun3d.cjs'), path = require('path'), assert = require('assert');
global.window = {}; require('../recette-rc8/modules-entrepot/situations-donnees.js');
(async () => {
  const t = await ouvrir(path.resolve(__dirname, '..'), +process.env.PORT || 8155), tetes = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }; t.ctx.setDefaultTimeout(8000);
  let pret = false; const recus = [];
  await t.ctx.route(/supabase\.co/, r => { const q = r.request(), n = q.url().split('/').pop(); if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: tetes }); const a = q.postDataJSON() || {}; let v = null, status = 200;
    if (/^gatl_student_hours/.test(n)) v = { open: true, server_time: new Date().toISOString(), next_change: new Date(Date.now() + 36e5).toISOString() };
    if (n === 'cel_student_me') v = { student: { id: 'e-fictif' } };
    if (n === 'gatl_module_submit') { if (!pret) { status = 400; v = { code: '22023', message: 'MODULE_INCONNU' }; } else { if (!recus.some(x => x.p_client_id === a.p_client_id)) recus.push(a); v = { ok: true, note: a.p_score, tentative: 1 }; } }
    return r.fulfill({ status, headers: tetes, contentType: 'application/json', body: JSON.stringify(v) }); });
  for (const site of (process.argv[2] || 'chateau,noroit').split(',')) for (const s of window.GATL_SITUATIONS(site)) {
    pret = false; recus.length = 0; const p = await t.page(`modules-entrepot/situations.html?site=${site}&situation=${s.id}`, () => sessionStorage.setItem('gatl-plateforme-eleve', 'jeton-fictif'));
    for (const q of s.q) { await p.locator('legend').waitFor();
      if (q.t === 'choix') await p.locator('.opt input').nth(q.b).check(); if (q.t === 'multi') for (const i of q.b) await p.locator('.opt input').nth(i).check(); if (q.t === 'nombre') await p.locator('form input').fill(String(q.b)); if (q.t === 'texte') await p.locator('form textarea').fill('Texte fictif.');
      if (q.t === 'ordre') for (let i = 0; i < q.items.length; i++) await p.getByLabel('Rang de : ' + q.items[i], { exact: true }).selectOption({ value: String(i) });
      await p.getByRole('button', { name: 'Valider' }).click(); await p.locator('form').getByRole('button', { name: /Suivant|Voir mon bilan/ }).click(); }
    await p.getByText('gardé sur cet ordinateur').waitFor(); const file = () => p.evaluate(() => JSON.parse(localStorage.getItem('gatl-modules-file-envoi') || '[]')); assert.equal((await file()).length, 1); assert.equal(recus.length, 0);
    pret = true; await p.reload(); await p.waitForTimeout(500); assert.equal((await file()).length, 1, 'nouvel essai trop tôt');                       // attente d'une heure respectée, bilan relu sans second envoi
    await p.evaluate(() => { const L = JSON.parse(localStorage.getItem('gatl-modules-file-envoi')); L[0].apres = 0; localStorage.setItem('gatl-modules-file-envoi', JSON.stringify(L)); }); await p.reload(); await p.getByText('reçu par le serveur').waitFor();
    assert.equal(recus.length, 1); assert.equal(recus[0].p_module, 'situation-' + s.id); assert.equal(recus[0].p_score, 20); assert.equal(recus[0].p_detail.entreprise, site === 'noroit' ? 'Noroît' : 'Château d’Épluches'); assert.ok(!JSON.stringify(recus[0]).includes('Texte fictif'), 'texte envoyé');
    if (process.env.SORTIE) require('fs').writeFileSync(`${process.env.SORTIE}/envoi-${s.id}-${site}.json`, JSON.stringify({ ...recus[0], p_token: undefined }));
    await p.reload(); await p.waitForTimeout(500); assert.equal(recus.length, 1); assert.equal((await file()).length, 0); assert.deepEqual(p.erreurs, []); await p.close(); console.log(`OK  ${site} · ${s.id} : note gardée avant la modification, envoyée une seule fois après`);
  }
  await t.fin();
})().catch(e => { console.error('ÉCHEC', String(e.stack).slice(0, 900)); process.exit(1); });
