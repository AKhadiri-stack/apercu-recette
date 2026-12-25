/* Déchargement latéral ouvert depuis le portail par un élève fictif, serveur simulé : ouverture, bonne entreprise, note gardée puis envoyée, exercice fermé.
   Usage : node outils-recette/quai-portail.cjs CEL|NOR (L=480 H=300 conseillés) */
const { ouvrir } = require('./commun3d.cjs'), path = require('path'), assert = require('assert'); const co = process.argv[2] || 'CEL';
(async () => {
  const t = await ouvrir(path.resolve(__dirname, '..'), +process.env.PORT || (co === 'CEL' ? 8156 : 8157)), tetes = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
  let ouvert = true, pret = false; const recus = [], refus = [];
  await t.ctx.route(/supabase\.co/, r => { const q = r.request(), n = q.url().split('/').pop().split('?')[0]; if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: tetes }); let a = {}; try { a = q.postDataJSON() || {}; } catch {} let v = null, status = 200;
    if (n === 'cel_student_me') v = { student: { id: 'e-fictif', identifier: 'ELEVE-FICTIF', display_name: 'Élève Fictif' }, class: { id: 'c1', code: '2BACGTL1', label: '2BACGTL1' }, teams: [] };
    if (n === 'gatl_student_hours' || n === 'gatl_student_hours_v2') v = { open: true, server_time: new Date().toISOString(), next_change: new Date(Date.now() + 36e5).toISOString() };
    if (n === 'gatl_activity_state') v = { open: a.p_activity === 'WMS-QUAI-SIDE' ? ouvert : true, message: 'Ouvert jeudi.', closed_items: [] };
    if (n === 'cel_catalog') v = [];
    if (n === 'cel_student_dashboard') v = { attempts: [], assignments: [] };
    if (n === 'cel_game_progress') v = { activities: [], earned: 0, possible: 180, note20: 0, validated: 0, badges: [], next: null };
    if (n === 'gatl_module_submit') { if (!pret) { refus.push(a); status = 400; v = { code: '22023', message: 'MODULE_INCONNU' }; } else { recus.push(a); v = { ok: true, note: a.p_score, tentative: 1 }; } }
    return r.fulfill({ status, headers: tetes, contentType: 'application/json', body: JSON.stringify(v) }); });
  const ouvre = async () => { const p = await t.page('demo-chateau-3d/entrepot-v34-portail.html#!monde3d.html?activite=WMS-QUAI-SIDE&q=bas', () => sessionStorage.setItem('cel:student:chateau-3d', 'jeton-fictif')); for (let i = 0; i < 90 && !(await p.evaluate(() => !!window.__cel3d?.ready).catch(() => 0)); i++) await p.waitForTimeout(700); return p; };
  const p = await ouvre(); assert.ok(await p.evaluate(() => !!__cel3d.S), 'élève non reconnu');
  const actif = () => p.evaluate(() => __cel3d.game.banc?.quai?.() || null);
  for (let i = 0; i < 60 && (await actif()) !== 'side'; i++) { await p.evaluate(co => { const v = s => document.querySelector(s); if (v('#avatar-ed')) { const n = v('#av-name'); if (n && !n.value) { n.value = 'Fictif'; n.dispatchEvent(new Event('input', { bubbles: true })); } v('#av-ok')?.click(); } v(`#mp-co [data-co=${co}]`)?.click(); }, co); await p.waitForTimeout(700); }
  assert.equal(await actif(), 'side', 'mission non ouverte : ' + await p.evaluate(() => JSON.stringify([celAvatarPending, celCompany, __cel3d.multi?.co, !!document.querySelector('#mp-co'), !!document.querySelector('#avatar-ed'), !!document.querySelector('.st-card'), !!document.querySelector('#game-shell:not([hidden])')])) + await p.evaluate(() => document.body.innerText.slice(0, 500)));
  const x = await p.evaluate(() => __cel3d.game.banc.quaiEtat().x); assert.equal(x > 200 ? 'NOR' : 'CEL', co, 'mauvaise entreprise'); console.log('OK  mission ouverte depuis le portail, entreprise ' + co);
  const clic = s => p.evaluate(s => document.querySelector(s).click(), s), jusqu = async e => { for (let i = 0; i < 160; i++) { if ((await p.evaluate(() => __cel3d.game.banc.etape())) === e) return; await p.waitForTimeout(500); } throw Error('attendu ' + e); };
  await p.evaluate(() => __cel3d.game.banc.quaiCas('conforme')); await p.waitForSelector('#q-passer, [data-acces=cote]', { state: 'attached', timeout: 20000 }); await p.evaluate(() => document.querySelector('#q-passer')?.click()); await p.waitForSelector('[data-acces=cote]', { state: 'attached', timeout: 20000 }); await clic('[data-acces=cote]'); await jusqu('securite'); for (const g of ['arret', 'cales', 'documents', 'zone', 'bache', 'ridelles']) await clic(`[data-geste=${g}]`);
  await jusqu('scan'); await clic('#g-scan'); await jusqu('pick');
  const auto = () => p.evaluate(() => __cel3d.game.debug.startAuto()), finAuto = async () => { for (let i = 0; i < 60 && (await p.evaluate(() => __cel3d.game.debug.autoOp())); i++) await p.waitForTimeout(500); };
  await auto(); await jusqu('transport'); await finAuto(); await p.evaluate(() => { const b = __cel3d.game.banc, q = b.quaiEtat(); b.placer(q.x, q.z + 8, Math.PI, .15); });
  await auto(); await jusqu('controle'); await finAuto(); await p.evaluate(() => { document.querySelector('#q-constat').value = 'conforme'; document.querySelector('#q-valider').click(); });
  await jusqu('reprise'); await auto(); await jusqu('rangement'); await finAuto(); await p.evaluate(() => { const b = __cel3d.game.banc, z = b.quaiEtat().zones[0]; b.placer(z.x - 3.3, z.z, Math.PI / 2, .15); });
  await auto(); await jusqu('fin'); await finAuto(); for (let i = 0; i < 40 && Math.abs((await p.evaluate(() => __cel3d.game.banc.veh()?.v)) || 0) > .05; i++) await p.waitForTimeout(250); await clic('#g-end');
  await p.waitForSelector('#g-imprimer', { state: 'attached', timeout: 20000 }).catch(async () => { throw Error('bilan absent : ' + JSON.stringify([p.erreurs, await p.evaluate(() => [__cel3d.game.banc?.etape?.(), document.querySelector('#game-panel, #g-panel, [id*=panel]:not([hidden])')?.id, document.body.innerText.slice(0, 900)])])); }); await p.waitForTimeout(800);
  const file = () => p.evaluate(() => JSON.parse(localStorage.getItem('cel:3d:quai-lateral-attente') || '[]')); assert.equal(refus.length, 1); assert.equal((await file()).length, 1); assert.equal(refus[0].p_detail.entreprise, co === 'NOR' ? 'Noroît' : 'Château d’Épluches');
  pret = true; await p.evaluate(() => { const L = JSON.parse(localStorage.getItem('cel:3d:quai-lateral-attente')); L[0].apres = 0; localStorage.setItem('cel:3d:quai-lateral-attente', JSON.stringify(L)); dispatchEvent(new Event('online')); });
  for (let i = 0; i < 20 && (await file()).length; i++) await p.waitForTimeout(300); assert.equal(recus.length, 1); assert.equal(recus[0].p_client_id, refus[0].p_client_id); assert.equal(recus[0].p_module, 'quai-lateral'); if (process.env.SORTIE) require('fs').writeFileSync(`${process.env.SORTIE}/envoi-quai-${co}.json`, JSON.stringify({ ...recus[0], p_token: undefined })); console.log(`OK  note ${recus[0].p_score}/${recus[0].p_max} gardée avant la modification, envoyée une fois après`);
  assert.deepEqual(p.erreurs, []); await p.close();
  ouvert = false; const f = await ouvre(); await f.waitForTimeout(4000); assert.equal(await f.evaluate(() => __cel3d.game.banc?.quai?.() || null), null); console.log('OK  exercice fermé par le professeur : non lancé'); await t.fin();
})().catch(e => { console.error('ÉCHEC', String(e.stack).slice(0, 1200)); process.exit(1); });
