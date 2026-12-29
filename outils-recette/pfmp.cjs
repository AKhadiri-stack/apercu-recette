/* Carnet PFMP : saisie réelle, exemples Noroît et Château d'Épluches, sauvegarde, import refusé, PDF, tailles d'écran.
   Usage : node outils-recette/pfmp.cjs [dossier des captures] */
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const racine = path.resolve(__dirname, '../recette-rc8'), sortie = process.argv[2] || require('os').tmpdir();
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const srv = http.createServer((q, r) => { const f = path.join(racine, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(racine) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = `http://localhost:${srv.address().port}/pedagogie/PFMP-Carnet-de-suivi.html`, nav = await chromium.launch(), erreurs = [];
  const ok = t => console.log('OK  ' + t);
  const page = async (w, h) => { const c = await nav.newContext({ viewport: { width: w, height: h }, acceptDownloads: true, locale: 'fr-FR', timezoneId: 'Europe/Paris' }), p = await c.newPage(); p.on('pageerror', e => erreurs.push(e.message)); p.on('response', r => r.status() > 399 && !r.url().endsWith('favicon.ico') && erreurs.push(r.status() + ' ' + r.url())); await p.goto(base); return p; };
  const p = await page(1366, 768), onglet = n => p.getByRole('tab', { name: n }).click();
  await p.getByRole('button', { name: 'Ajouter une entreprise' }).click();
  await p.getByLabel('Entreprise', { exact: true }).fill('Entreprise fictive <b>A</b>');
  await p.getByLabel('Candidature envoyée le').fill('2026-12-01');
  await p.getByLabel('Candidature envoyée le').blur(); await p.waitForTimeout(100);
  assert.equal(await p.getByLabel('Relance prévue le').inputValue(), '2026-12-08'); assert.equal(await p.getByLabel('Où en es-tu ?').inputValue(), 'Candidature envoyée'); ok('relance proposée à 7 jours, état mis à jour');
  assert.match(await p.locator('#alertes').innerText(), /relance prévue le 08\/12\/2026/); ok('alerte de relance');
  await p.getByLabel('Où en es-tu ?').selectOption('Accord obtenu'); await p.getByRole('button', { name: 'Utiliser pour ma PFMP' }).click();
  await p.getByLabel('Début', { exact: true }).fill('2027-01-11'); await p.getByLabel('Début', { exact: true }).blur(); await p.waitForTimeout(80); await p.getByLabel('Fin', { exact: true }).fill('2027-01-29'); await p.getByLabel('Fin', { exact: true }).blur(); await p.waitForTimeout(80);
  assert.match(await p.locator('#vue h3').first().innerText(), /3 semaine/); ok('période du 11 au 29 janvier 2027 : 3 semaines');
  await onglet(/journal/); await p.getByRole('button', { name: 'Ajouter une journée' }).click(); await p.getByLabel('Ce que j’ai fait').fill('Contrôle de palettes'); await p.locator('details summary').last().click(); await p.getByLabel(/C1\.4\.1/).check();
  await onglet(/bilan/); await p.getByLabel(/C1\.4\.1/).selectOption('2'); await p.getByLabel('Mes missions principales').fill('mot '.repeat(151)); await p.waitForTimeout(80); assert.match(await p.locator('#vue').innerText(), /151 mot\(s\) sur 150 : raccourcis/); ok('compteur de 150 mots');
  await p.reload(); assert.match(await p.locator('#vue').innerText(), /C1\.4\.1/); assert.equal(await p.getByLabel(/C1\.4\.1/).inputValue(), '2'); ok('reprise au même onglet, saisies conservées');
  await onglet(/Garder/); let d = p.waitForEvent('download'); await p.getByRole('button', { name: 'Télécharger ma sauvegarde' }).click(); const f = path.join(sortie, 'carnet-test.json'); await (await d).saveAs(f);
  const faux = path.join(sortie, 'faux.json'); fs.writeFileSync(faux, '{"a":1}'); await p.locator('input[type=file]').setInputFiles(faux); await p.waitForTimeout(150); assert.match(await p.locator('#etat').innerText(), /pas un carnet/); ok('fichier étranger refusé, carnet intact');
  const effacer = p.getByRole('button', { name: /Effacer mon carnet|Confirmer : tout/ }); await effacer.click(); await effacer.click(); assert.equal(await p.evaluate(() => localStorage.getItem('gatl-carnet-pfmp-v1')), null); ok('effacement en deux temps');
  await p.locator('input[type=file]').setInputFiles(f); await p.waitForTimeout(300); assert.equal(await p.getByLabel('Entreprise', { exact: true }).inputValue(), 'Entreprise fictive <b>A</b>'); ok('import de la sauvegarde');
  for (const [nom, bouton] of [['noroit', 'Exemple Noroît'], ['chateau', 'Exemple Château d’Épluches']]) for (const [w, h] of [[1366, 768], [390, 844]]) {
    const q = await page(w, h); await q.getByRole('tab', { name: /Garder/ }).click(); await q.getByRole('button', { name: bouton }).click();
    for (const t of await q.getByRole('tab').all()) { await t.click(); const r = await q.evaluate(() => ({ deb: document.documentElement.scrollWidth - innerWidth, sans: [...document.querySelectorAll('input:not([type=file]),select,textarea')].filter(x => x.offsetParent && !x.labels.length).length })); assert.ok(r.deb <= 0, nom + ' déborde de ' + r.deb); assert.equal(r.sans, 0); }
    await q.getByRole('tab', { name: /Chercher/ }).click(); await q.screenshot({ path: path.join(sortie, `pfmp-${nom}-${w}.png`), fullPage: true });
    if (w > 1000) { await q.getByRole('tab', { name: /Garder/ }).click(); await q.evaluate(() => { const o = window.open; window.open = (...a) => { const w = o(...a); w.print = () => {}; return w; }; }); const [z] = await Promise.all([q.waitForEvent('popup'), q.getByRole('button', { name: /Imprimer/ }).click()]); await z.waitForTimeout(300); await z.pdf({ path: path.join(sortie, `pfmp-${nom}.pdf`), preferCSSPageSize: true, printBackground: true }); }
    ok(`exemple ${nom} en ${w} px : 5 onglets sans débordement, champs nommés`); await q.context().close();
  }
  assert.deepEqual(erreurs, []); ok('aucune erreur'); await nav.close(); srv.close();
})().catch(e => { console.error('ÉCHEC', e); process.exit(1); });
