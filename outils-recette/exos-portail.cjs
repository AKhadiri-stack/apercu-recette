/* Exercices de conduite ouverts par un élève fictif, serveur simulé : bonne entreprise, notes gardées sans envoi, fermeture par le professeur, réglage du temps conseillé.
   Usage : node outils-recette/exos-portail.cjs CEL|NOR (L=480 H=300 conseillés) */
const { ouvrir } = require('./commun3d.cjs'), path = require('path'), assert = require('assert'); const co = process.argv[2] || 'CEL';
(async () => {
  const t = await ouvrir(path.resolve(__dirname, '..'), +process.env.PORT || (co === 'CEL' ? 8166 : 8167)), tetes = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
  let ouvert = true, pret = false; const recus = [], refus = [], appels = [];
  await t.ctx.route(/supabase\.co/, r => { const q = r.request(), n = q.url().split('/').pop().split('?')[0]; appels.push(n); if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: tetes }); let a = {}; try { a = q.postDataJSON() || {}; } catch {} let v = null, status = 200;
    if (n === 'cel_student_me') v = { student: { id: 'e-fictif', identifier: 'ELEVE-FICTIF', display_name: 'Élève Fictif' }, class: { id: 'c1', code: '2BACGTL1', label: '2BACGTL1' }, teams: [] };
    if (n === 'gatl_student_hours' || n === 'gatl_student_hours_v2') v = { open: true, server_time: new Date().toISOString(), next_change: new Date(Date.now() + 36e5).toISOString() };
    if (n === 'gatl_activity_state') v = { open: a.p_activity === 'WMS-CHRONO' ? ouvert : true, message: 'Ouvert jeudi.', closed_items: [] };
    if (n === 'cel_catalog') v = [];
    if (n === 'cel_student_dashboard') v = { attempts: [], assignments: [] };
    if (n === 'cel_game_progress') v = { activities: [], earned: 0, possible: 180, note20: 0, validated: 0, badges: [], next: null };
    if (n === 'gatl_module_submit') { if (!pret) { refus.push(a); status = 400; v = { code: '22023', message: 'MODULE_INCONNU' }; } else { recus.push(a); v = { ok: true, note: a.p_score, tentative: 1 }; } }
    return r.fulfill({ status, headers: tetes, contentType: 'application/json', body: JSON.stringify(v) }); });
  const ouvre = async () => { const p = await t.page('demo-chateau-3d/entrepot-v34-portail.html#!monde3d.html?activite=WMS-CHRONO&q=bas', () => sessionStorage.setItem('cel:student:chateau-3d', 'jeton-fictif')); for (let i = 0; i < 90 && !(await p.evaluate(() => !!window.__cel3d?.ready).catch(() => 0)); i++) await p.waitForTimeout(700); return p; };
  const p = await ouvre(), bo = f => p.evaluate(f); assert.ok(await bo(() => !!__cel3d.S), 'élève non reconnu');
  const exo = () => bo(() => __cel3d.game.banc?.exo?.() || null);
  for (let i = 0; i < 60 && !(await exo()); i++) { await p.evaluate(co => { const v = s => document.querySelector(s); if (v('#avatar-ed')) { const n = v('#av-name'); if (n && !n.value) { n.value = 'Fictif'; n.dispatchEvent(new Event('input', { bubbles: true })); } v('#av-ok')?.click(); } v(`#mp-co [data-co=${co}]`)?.click(); }, co); await p.waitForTimeout(700); }
  let e = await exo(); assert.ok(e, 'exercice non ouvert depuis le portail'); assert.equal(e.base.x > 200 ? 'NOR' : 'CEL', co); console.log('OK  exercice du temps ouvert depuis le portail, entreprise ' + co);
  const envois = n => /submit|finish|attempt|start/.test(n), avant = appels.filter(envois).length;
  for (const m of ['rampe', 'chrono', 'gerbeur-sol', 'gerbeur-pile', 'gerbeur-rack']) {
    await p.evaluate(m => { __cel3d.game.start('ENGIN-1', { dockMode: m }); }, m); await p.waitForTimeout(700); await bo(() => __cel3d.game.debug.submit()); await p.waitForTimeout(600);
    assert.ok(await bo(() => /Note gardée sur cet ordinateur/.test(document.body.textContent)), 'message de note gardée absent : ' + m);
    assert.ok(await bo(() => / 0 \/ 20/.test([...document.querySelectorAll('h3')].map(x => x.textContent).join())), 'exercice arrêté au départ : 0 attendu, ' + m); }
  const L = await bo(() => JSON.parse(localStorage.getItem('cel:3d:cas-quai') || '[]'));
  assert.deepEqual(L.map(x => x.module), ['conduite-rampe', 'conduite-temps', 'gerbeur-sol', 'gerbeur-pile', 'gerbeur-rack']); assert.ok(L.every(x => x.entreprise === (co === 'NOR' ? 'Noroît' : 'Château d’Épluches')));
  assert.equal(appels.filter(envois).length, avant, 'envoi inattendu : ' + appels.slice(-8)); console.log('OK  cinq notes gardées sur l’ordinateur, aucun envoi ; exercice arrêté au départ = 0/20');
  await bo(() => __cel3d.game.openMenu()); await p.waitForTimeout(800); assert.equal(await bo(() => !!document.querySelector('#gm-temps')), false); assert.equal(await bo(() => document.querySelectorAll('[data-dock=rampe],[data-dock=chrono],[data-dock^=gerbeur]').length), 5); console.log('OK  élève : cinq exercices au menu, aucun réglage du temps'); assert.deepEqual(p.erreurs, []); await p.close();
  ouvert = false; const f = await ouvre(); await f.waitForTimeout(4000); assert.equal(await f.evaluate(() => __cel3d.game.banc?.exo?.() || null), null); console.log('OK  exercice fermé par le professeur : non lancé'); await f.close();
  // Professeur : réglage du temps conseillé, pris en compte, puis remis à la valeur de départ.
  const g = await t.page('demo-chateau-3d/entrepot-v34-portail.html?demo=1#!monde3d.html?demo=1&q=bas', () => { sessionStorage.removeItem('cel:student:chateau-3d'); sessionStorage.setItem('cel:demo:teacher', '1'); }); for (let i = 0; i < 90 && !(await g.evaluate(() => !!window.__cel3d?.ready).catch(() => 0)); i++) await g.waitForTimeout(700);
  const regler = (k, v) => g.evaluate(async ([k, v]) => { document.querySelector('#mp-co')?.remove(); await __cel3d.game.openMenu(); const s = document.querySelector('#gm-temps-m'), n = document.querySelector('#gm-temps'); s.value = k; s.onchange(); const d = +n.value; if (v == null) document.querySelector('#gm-temps-x').click(); else { n.value = v; document.querySelector('#gm-temps-ok').click(); } return [d, +n.value, document.querySelector('#gm-temps-msg').textContent, s.options.length]; }, [k, v]);
  const conseil = m => g.evaluate(async ([m, co]) => { __cel3d.game.start('ENGIN-1', { dockMode: m, site: co }); await new Promise(r => setTimeout(r, 800)); return __cel3d.game.banc.exo().conseil; }, [m, co]);
  const d = await regler('rampe', 3); assert.equal(d[1], 3); assert.match(d[2], /enregistré/); assert.equal(await conseil('rampe'), 180); assert.match((await regler('rampe', 90))[2], /entre 1 et 60/); assert.equal(await conseil('rampe'), 180);
  assert.equal((await regler('rampe'))[1], d[0]); assert.equal(await conseil('rampe'), d[0] * 60); console.log(`OK  professeur : temps réglé à 3 min, 90 min refusé, valeur de départ remise (${d[0]} min) ; ${d[3]} missions réglables`);
  assert.deepEqual(g.erreurs, []); await t.fin(); console.log('RÉUSSI', co);
})().catch(e => { console.log('ECHEC', co, e.message); process.exit(1); });
