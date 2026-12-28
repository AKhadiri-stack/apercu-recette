/* Répétition de l'ouverture des quatre nouveaux cas du quai, comme si la base les acceptait déjà : élève fictif, serveur simulé, aucun appel réel.
   Le site livré garde MODULES_RECUS = ['quai-lateral'] ; l'essai modifie seulement la page servie à son navigateur.
   Usage : node outils-recette/quai-activation.cjs CEL|NOR */
const { ouvrir } = require('./commun3d.cjs'), path = require('path'), assert = require('assert'), fs = require('fs'); const co = process.argv[2] || 'CEL';
const racine = path.resolve(__dirname, '..'), fichier = path.join(racine, 'recette-rc8/demo-chateau-3d/entrepot-v34-portail.html');
const CAS = { LIVRAISON: 'quai-express', PONT: 'quai-pont-mobile', TENTE: 'quai-tente', TRANSPORTEUR: 'quai-embarque' };
(async () => {
  const t = await ouvrir(racine, +process.env.PORT || (co === 'CEL' ? 8166 : 8167)), tetes = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, recus = [];
  const source = fs.readFileSync(fichier, 'utf8'), avant = "MODULES_RECUS = ['quai-lateral']"; assert.equal(source.split(avant).length, 2, 'réglage introuvable');
  const active = source.replace(avant, `MODULES_RECUS = ${JSON.stringify(['quai-lateral', ...Object.values(CAS)]).replace(/"/g, "'")}`);
  await t.ctx.route(/entrepot-v34-portail\.html/, r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: active }));
  await t.ctx.route(/supabase\.co/, r => { const q = r.request(), n = q.url().split('/').pop().split('?')[0]; if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: tetes }); let a = {}, v = null; try { a = q.postDataJSON() || {}; } catch {}
    if (n === 'cel_student_me') v = { student: { id: 'e-fictif', identifier: 'ELEVE-FICTIF', display_name: 'Élève Fictif' }, class: { id: 'c1', code: '2BACGTL1', label: '2BACGTL1' }, teams: [] };
    if (/^gatl_student_hours/.test(n)) v = { open: true, server_time: new Date().toISOString(), next_change: new Date(Date.now() + 36e5).toISOString() };
    if (n === 'gatl_activity_state') v = { open: true, closed_items: [] };
    if (n === 'cel_catalog') v = [];
    if (n === 'cel_student_dashboard') v = { attempts: [], assignments: [] };
    if (n === 'cel_game_progress') v = { activities: [], earned: 0, possible: 180, note20: 0, validated: 0, badges: [], next: null };
    if (n === 'gatl_module_submit') { recus.push(a); v = { ok: true, note: a.p_score, tentative: 1 }; }
    return r.fulfill({ status: 200, headers: tetes, contentType: 'application/json', body: JSON.stringify(v) }); });
  const seul = process.argv[3];
  for (const [id, module] of Object.entries(CAS).filter(([k]) => !seul || k === seul)) {
    const p = await t.page('demo-chateau-3d/entrepot-v34-portail.html#!monde3d.html?activite=WMS-QUAI-' + id + '&q=bas', () => sessionStorage.setItem('cel:student:chateau-3d', 'jeton-fictif')), n = recus.length;
    for (let i = 0; i < 90 && !(await p.evaluate(() => !!window.__cel3d?.ready).catch(() => 0)); i++) await p.waitForTimeout(700);
    const actif = () => p.evaluate(() => __cel3d.game.banc?.quai?.() || null);
    for (let i = 0; i < 60 && (await actif()) !== id.toLowerCase(); i++) { await p.evaluate(co => { const v = s => document.querySelector(s); if (v('#avatar-ed')) { const n = v('#av-name'); if (n && !n.value) { n.value = 'Fictif'; n.dispatchEvent(new Event('input', { bubbles: true })); } v('#av-ok')?.click(); } v(`#mp-co [data-co=${co}]`)?.click(); }, co); await p.waitForTimeout(700); }
    assert.equal(await actif(), id.toLowerCase(), id + ' non ouvert');
    await p.evaluate(() => __cel3d.game.debug.submit()); for (let i = 0; i < 40 && recus.length === n; i++) await p.waitForTimeout(300); await p.waitForTimeout(600);
    assert.equal(recus.length, n + 1, id + ' : un seul envoi'); const x = recus[n];
    assert.equal(x.p_module, module); assert.equal(x.p_max, 20); assert.equal(x.p_detail.criteres.length, 7); assert.equal(x.p_detail.entreprise, co === 'NOR' ? 'Noroît' : 'Château d’Épluches'); assert.match(x.p_client_id, /^[A-Za-z0-9-]{8,64}$/); assert.ok(JSON.stringify(x.p_detail).length < 20000);
    assert.equal(await p.evaluate(() => localStorage.getItem('cel:3d:quai-lateral-attente')), '[]', 'file vidée'); assert.ok(!(await p.evaluate(() => /Note gardée sur cet ordinateur/.test(document.body.textContent))));
    assert.deepEqual(p.erreurs, []); console.log(`OK  ${co} ${id} : ouvert depuis le portail, envoyé une fois sous « ${module} »`); await p.close();
  }
  await t.fin();
})().catch(e => { console.error('ÉCHEC', String(e.stack).slice(0, 1200)); process.exit(1); });
