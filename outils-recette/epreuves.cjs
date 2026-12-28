/* Entraînement aux épreuves E21, E22 et E32, du début à la fin : tout juste, tout faux, reprise après rechargement, tiers temps, PDF.
   Usage : SITE=noroit PORT=8152 node outils-recette/epreuves.cjs [dossier des captures] */
const { ouvrir } = require('./commun3d.cjs'), path = require('path'), assert = require('assert'), fs = require('fs'); const site = process.env.SITE || 'chateau', sortie = process.argv[2] || require('os').tmpdir(), ok = t => console.log(`OK  ${site} · ${t}`);
global.window = {}; for (const f of ['epreuves-donnees', 'epreuves-qcm']) require(`../recette-rc8/modules-entrepot/${f}.js`);
const D = window.GATL_EPREUVES(site), QCM = window.GATL_QCM(site);
(async () => {
  const t = await ouvrir(path.resolve(__dirname, '..'), +process.env.PORT || 8152); t.ctx.setDefaultTimeout(6000);
  const p = await t.page('modules-entrepot/epreuves.html?site=' + site), base = p.url().split('?')[0], b = (n, x = {}) => p.getByRole('button', { name: n, ...x });
  await p.evaluate(() => {}); await t.ctx.addInitScript(() => { window.print = () => {}; });
  const tailles = async nom => { for (const w of [390, 1366]) { await p.setViewportSize({ width: w, height: 800 }); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), nom + ' déborde ' + w); await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: path.join(sortie, `ep-${site}-${nom}-${w}.png`), fullPage: nom === 'accueil' }); } };
  const repondre = async (q, fs, juste) => {
    if (q.t === 'choix') await fs.locator('input').nth(juste ? q.b : (q.b + 1) % q.o.length).check();
    if (q.t === 'multi') for (let i = 0; i < q.o.length; i++) if (juste === q.b.includes(i)) await fs.locator('input').nth(i).check();
    if (q.t === 'nombre') await fs.locator('input').fill(juste ? String(q.b).replace('.', ',') : '1');
    if (q.t === 'texte') await fs.locator('textarea').fill('Texte fictif <b>essai</b>.');
  };
  const imprimer = async nom => { const [z] = await Promise.all([p.waitForEvent('popup'), b(/Imprimer/).click()]); await z.waitForTimeout(200); assert.equal(await z.locator('b', { hasText: 'essai' }).count(), 0, 'HTML interprété'); assert.ok(await z.locator('.question').count() > 0 || nom === 'qcm'); await z.pdf({ path: path.join(sortie, `ep-${site}-${nom}.pdf`), preferCSSPageSize: true }); await z.close(); };
  const effacer = async () => { await p.evaluate(() => localStorage.clear()); await p.goto(`${base}?site=${site}`); };
  await p.locator('.liste article').nth(2).waitFor(); assert.match(await b(site === 'noroit' ? 'Noroît' : 'Château d’Épluches').getAttribute('aria-pressed'), /true/); await tailles('accueil');

  // E21
  await b('Commencer E21').click(); await b(/Prendre ce poste/).nth(2).click(); assert.match(await p.locator('.temps b').innerText(), /^(10 min 00|9 min 5\d)/); await tailles('e21-lecture');
  await b('Pause').click(); await p.reload(); await b('Reprendre').waitFor(); await b('Passer au travail en équipe').click(); assert.match(await p.locator('.temps b').innerText(), /^(1 h 00|59 min)/);
  assert.equal(await p.locator('.alea').count(), 0); await b(/aléa suivant/).click(); assert.equal(await p.locator('.alea').count(), 1); await p.locator('.alea textarea').first().fill('Décision fictive');
  const cle = `gatl-epreuves:${site}:e21`; await p.evaluate(k => { const e = JSON.parse(localStorage.getItem(k)); e.t.depuis -= 31 * 6e4; localStorage.setItem(k, JSON.stringify(e)); }, cle); await p.reload(); await p.locator('.alea').nth(1).waitFor(); assert.equal(await p.locator('.alea').count(), 2, 'aléa de la 30e minute'); assert.equal(await p.locator('.alea textarea').first().inputValue(), 'Décision fictive');
  await p.evaluate(k => { const e = JSON.parse(localStorage.getItem(k)); e.t.depuis -= 40 * 6e4; localStorage.setItem(k, JSON.stringify(e)); }, cle); await p.reload(); assert.equal(await p.locator('.alea').count(), 3); assert.match(await p.locator('.temps').innerText(), /dépassé/);
  for (const [i, q] of D.E21.q.entries()) await repondre(q, p.locator('fieldset').nth(i), true); assert.equal(await p.locator('.juste').count(), 0, 'correction visible trop tôt'); await tailles('e21-equipe');
  await b('Passer au compte rendu individuel').click(); await b('Passer au compte rendu', { exact: true }).click(); for (let i = 0; i < D.E21.compteRendu.length; i++) await p.locator('textarea').nth(i).fill('Texte fictif <b>essai</b>.');
  await b('Rendre mon compte rendu').click(); await b('Rendre', { exact: true }).click(); assert.match(await p.locator('main').innerText(), new RegExp(`${D.E21.q.length} justes sur ${D.E21.q.length}`)); await p.locator('select').first().selectOption('2'); await p.reload(); assert.equal(await p.locator('select').first().inputValue(), '2'); await tailles('e21-bilan'); await imprimer('e21'); ok('E21 : trois temps, pause, aléas à 15, 30 et 45 min, compte rendu, impression');

  // E22 : sujet complet tout juste, puis un dossier tout faux
  await effacer(); await b('Commencer E22').click(); await b('Commencer le sujet complet').click(); assert.match(await p.locator('.temps b').innerText(), /^(3 h 00|2 h 59)/);
  const Q = D.E22.dossiers.flatMap(d => d.q); for (const [i, q] of Q.entries()) await repondre(q, p.locator('fieldset').nth(i), true); await p.reload(); await p.locator('fieldset').first().waitFor(); assert.equal(await p.locator('textarea').first().inputValue(), 'Texte fictif <b>essai</b>.'); assert.equal(await p.locator('.juste').count(), 0); await tailles('e22');
  await b('Rendre ma copie').click(); assert.match(await p.locator('[role=alert]').innerText(), /Toutes/); await b('Rendre', { exact: true }).click(); assert.match(await p.locator('main').innerText(), /corrigées ici : 12 \/ 12[\s\S]*8 points/); await imprimer('e22');
  await b('Recommencer').click(); await b('Effacer et recommencer').click(); await b('Faire le dossier 3 seul').click(); for (const [i, q] of D.E22.dossiers[2].q.entries()) if (q.t !== 'texte') await repondre(q, p.locator('fieldset').nth(i), false); await b('Rendre ma copie').click(); assert.match(await p.locator('[role=alert]').innerText(), /1 question/); await b('Rendre', { exact: true }).click(); assert.match(await p.locator('main').innerText(), /corrigées ici : 0 \/ 3/); ok('E22 : sujet complet 12/12, dossier seul 0/3, écrits laissés au professeur, impression');

  // E32 : deux parties justes, tiers temps, puis 20 questions fausses
  await effacer(); await p.getByLabel(/Tiers temps/).check(); const tout = QCM.flat();
  const qcm = async (n, juste) => { for (let i = 0; i < n; i++) { const l = (await p.locator('legend').innerText()).replace(/^Question \d+ sur \d+\. /, ''), q = tout.find(x => x.l === l); assert.ok(q, l); if (q.plaque) assert.ok(await p.locator('main table').count(), 'plaque absente'); await p.locator('.opt', { has: p.getByText(q.o[juste ? 0 : 1], { exact: true }) }).locator('input').check(); if (i === 4) { await p.reload(); assert.match(await p.locator('legend').innerText(), /Question 5/); assert.equal(await p.locator('.opt input:checked').count(), 1); } if (i < n - 1) await b('Suivante').click(); } await b('Rendre le QCM').click(); await b('Rendre', { exact: true }).click(); };
  await b('Partie 1', { exact: true }).click(); assert.match(await p.locator('.temps b').innerText(), /^1 h (40|39)/); await tailles('qcm'); await qcm(50, true); assert.match(await p.locator('main').innerText(), /50 bonnes réponses sur 50/);
  await b('Toutes les épreuves').first().click(); await b('Partie 2', { exact: true }).click(); await qcm(50, true); assert.match(await p.locator('main').innerText(), /QCM complet : 20 \/ 20/);
  await b('Toutes les épreuves').first().click(); await b('20 questions rapides').click(); await qcm(20, false); assert.match(await p.locator('main').innerText(), /0 bonnes réponses sur 20[\s\S]*pas encore/); assert.equal(await p.locator('.faux').count(), 20); await tailles('qcm-bilan'); await imprimer('qcm');
  assert.deepEqual(await p.evaluate(() => [0, 1, 59, 60, 61, 100].map(GATLEpreuves.noteQcm)), [0, .5, 12, 12, 12.5, 20]); ok('E32 : 100/100 en deux parties, 0/20 en rapide, tiers temps, reprise, calcul de la note, impression');

  // Professeur : fiche et corrigé visibles seulement avec une session professeur
  await effacer(); assert.equal(await b(/Fiche professeur|Corrigé/).count(), 0); await p.evaluate(() => sessionStorage.setItem('rc79-live-gatl-session-professeur', '{"access_token":"fictif"}')); await p.reload(); for (const n of ['Fiche professeur E21', 'Corrigé E22']) { const [z] = await Promise.all([p.waitForEvent('popup'), b(n).click()]); await z.waitForTimeout(200); assert.match(await z.locator('body').innerText(), /Attendu/); await z.pdf({ path: path.join(sortie, `ep-${site}-${n.slice(0, 5)}.pdf`), preferCSSPageSize: true }); await z.close(); } ok('fiche professeur E21 et corrigé E22');
  assert.deepEqual(p.erreurs, []); ok('sans erreur'); await t.fin();
})().catch(e => { console.error('ÉCHEC', String(e.stack).slice(0, 900)); process.exit(1); });
