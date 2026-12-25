/* Envoi réel vers gatl-dev avec la session d'un élève FICTIF : une situation et la mission latérale, jouées dans le navigateur. Écrit des notes en base.
   Usage : JETON=/chemin/du/jeton node outils-recette/envoi-reel.cjs situation|quai CEL|NOR — seul l'horaire général est simulé « ouvert » (commun3d.cjs). */
const { ouvrir } = require('./commun3d.cjs'), path = require('path'), fs = require('fs'), assert = require('assert'); const [quoi, co] = process.argv.slice(2);
const API = 'https://bknuhbaitmtmtvkfeyxf.supabase.co/', jeton = fs.readFileSync(process.env.JETON, 'utf8').trim(), site = co === 'NOR' ? 'noroit' : 'chateau', nom = co === 'NOR' ? 'Noroît' : 'Château d’Épluches';
global.window = {}; require('../recette-rc8/modules-entrepot/situations-donnees.js');
(async () => {
  const t = await ouvrir(path.resolve(__dirname, '..'), 8180 + (co === 'NOR' ? 1 : 0) + (quoi === 'quai' ? 2 : 0)), echanges = [];
  // Le navigateur de test passe par curl pour joindre la vraie base ; la réponse du serveur est rendue telle quelle.
  await t.ctx.route(u => u.href.startsWith(API) && !u.href.includes('/rpc/gatl_student_hours'), async r => { const q = r.request(), tetes = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }; if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: tetes });
    const h = q.headers(), args = ['-sS', '-m', '25', '-w', '\n%{http_code}', '-X', q.method(), '-H', 'apikey: ' + h.apikey, '-H', 'content-type: application/json']; if (q.postData()) args.push('--data-binary', '@-'); args.push(q.url());
    const sortie = await new Promise(ok => { const c = require('child_process').execFile('curl', args, { maxBuffer: 3e7 }, (e, s) => ok(e ? '\n599' : s)); c.stdin.end(q.postData() || ''); }); const i = sortie.lastIndexOf('\n'), status = +sortie.slice(i + 1), body = sortie.slice(0, i);
    const f = q.url().split('/').pop().split('?')[0]; echanges.push([f, status]); if (f === 'gatl_module_submit') { const a = q.postDataJSON(); console.log('ENVOI', JSON.stringify([a.p_module, a.p_score, a.p_detail.entreprise, a.p_client_id]), '→', status, body); }
    return status === 599 ? r.abort() : r.fulfill({ status, headers: tetes, contentType: 'application/json', body }); });
  const j = JSON.stringify(jeton); let p;
  if (quoi === 'situation') {
    const s = window.GATL_SITUATIONS(site).find(x => x.id === 'chaine'); p = await t.page(`modules-entrepot/situations.html?site=${site}&situation=chaine`, `sessionStorage.setItem('gatl-plateforme-eleve', ${j})`);
    for (const q of s.q) { await p.locator('legend').waitFor();
      if (q.t === 'choix') await p.locator('.opt input').nth(q.b).check(); if (q.t === 'multi') for (const i of q.b) await p.locator('.opt input').nth(i).check(); if (q.t === 'nombre') await p.locator('form input').fill(String(q.b)); if (q.t === 'texte') await p.locator('form textarea').fill('Texte fictif.');
      if (q.t === 'ordre') for (let i = 0; i < q.items.length; i++) await p.getByLabel('Rang de : ' + q.items[i], { exact: true }).selectOption({ value: String(i) });
      await p.getByRole('button', { name: 'Valider' }).click(); await p.locator('form').getByRole('button', { name: /Suivant|Voir mon bilan/ }).click(); }
    await p.getByText('reçu par le serveur').waitFor({ timeout: 30000 }); assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem('gatl-modules-file-envoi') || '[]').length), 0); await p.reload(); await p.waitForTimeout(3000);
  } else {
    p = await t.page('demo-chateau-3d/entrepot-v34-portail.html#!monde3d.html?activite=WMS-QUAI-SIDE&q=bas', `sessionStorage.setItem('cel:student:chateau-3d', ${j})`);
    const ev = (f, a) => p.evaluate(f, a), pause = ms => p.waitForTimeout(ms), etape = () => ev(() => window.__cel3d?.game?.banc?.etape?.() || null).catch(() => null), clic = s => ev(s => document.querySelector(s).click(), s);
    const jusqu = async e => { for (let i = 0; i < 160; i++) { if ((await etape()) === e) return; await pause(500); } throw Error(`attendu ${e}, vu ${await etape()} : ` + (await ev(() => document.body.innerText.slice(0, 300)))); };
    for (let i = 0; i < 160 && !(await etape()); i++) { await ev(co => { const v = s => document.querySelector(s); if (v('#avatar-ed')) { const n = v('#av-name'); if (n && !n.value) { n.value = 'Fictif'; n.dispatchEvent(new Event('input', { bubbles: true })); } v('#av-ok')?.click(); } v(`#mp-co [data-co=${co}]`)?.click(); }, co).catch(() => {}); await pause(600); }
    const auto = () => ev(() => __cel3d.game.debug.startAuto()), fin = async () => { for (let i = 0; i < 60 && (await ev(() => __cel3d.game.debug.autoOp())); i++) await pause(500); };
    assert.equal((await ev(() => __cel3d.game.banc.quaiEtat().x)) > 200 ? 'NOR' : 'CEL', co); await ev(() => __cel3d.game.banc.quaiCas('conforme')); await p.waitForSelector('#q-passer, [data-acces=cote]', { state: 'attached' }); await ev(() => document.querySelector('#q-passer')?.click()); await p.waitForSelector('[data-acces=cote]', { state: 'attached' });
    await clic('[data-acces=cote]'); await jusqu('securite'); for (const g of ['arret', 'cales', 'documents', 'zone', 'bache', 'ridelles']) await clic(`[data-geste=${g}]`); await jusqu('scan'); await clic('#g-scan'); await jusqu('pick'); await auto(); await jusqu('transport'); await fin();
    await ev(() => { const b = __cel3d.game.banc, q = b.quaiEtat(); b.placer(q.x, q.z + 8, Math.PI, .15); }); await auto(); await jusqu('controle'); await fin(); await ev(() => { document.querySelector('#q-constat').value = 'conforme'; document.querySelector('#q-valider').click(); }); await jusqu('reprise'); await auto(); await jusqu('rangement'); await fin();
    await ev(() => { const b = __cel3d.game.banc, z = b.quaiEtat().zones[0]; b.placer(z.x - 3.3, z.z, Math.PI / 2, .15); }); await auto(); await jusqu('fin'); await fin(); for (let i = 0; i < 40 && Math.abs((await ev(() => __cel3d.game.banc.veh()?.v)) || 0) > .05; i++) await pause(250);
    await clic('#g-end'); await p.waitForSelector('#g-imprimer', { state: 'attached', timeout: 20000 }); for (let i = 0; i < 40 && (await ev(() => JSON.parse(localStorage.getItem('cel:3d:quai-lateral-attente') || '[]').length)); i++) await pause(500);
    assert.equal(await ev(() => JSON.parse(localStorage.getItem('cel:3d:quai-lateral-attente')).length), 0, 'note encore en attente');
  }
  assert.deepEqual(echanges.filter(x => x[0] === 'gatl_module_submit'), [['gatl_module_submit', 200]]); assert.deepEqual(p.erreurs, []); const autres = {}; echanges.forEach(([f, s]) => autres[f + ' ' + s] = (autres[f + ' ' + s] || 0) + 1); console.log(`OK  ${quoi} ${nom} : note reçue une seule fois par gatl-dev`, JSON.stringify(autres)); await t.fin();
})().catch(e => { console.error('ÉCHEC', String(e.stack).replaceAll(jeton, '***').slice(0, 1200)); process.exit(1); });
