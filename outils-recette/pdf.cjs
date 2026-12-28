/* PDF élèves et corrigés : texte, tableau, schéma, exercice long, copie remplie, corrigé séparé ; couleur et noir et blanc.
   Usage : node outils-recette/pdf.cjs [dossier]  (pdftotext et pdftoppm nécessaires) */
const { ouvrir } = require('./commun3d.cjs'), path = require('path'), assert = require('assert'), { execFileSync: x } = require('child_process'); const S = process.argv[2] || require('os').tmpdir();
(async () => {
  const t = await ouvrir(path.resolve(__dirname, '..'), 8190), p = await t.page('pedagogie/PFMP-Carnet-de-suivi.html');
  for (const u of ['illustrations.js', 'graphiques.js']) await p.addScriptTag({ url: u });
  const L = await p.evaluate(() => {
    const F = window.GATLFeuille, long = 'Texte fictif assez long pour vérifier le retour à la ligne. '.repeat(12), sortie = [];
    for (const site of ['Noroît', 'Château d’Épluches']) {
      const q = (id, type, plus = {}) => ({ id, type, label: `Question ${id}`, points: 2, ...plus });
      const table = { id: 't', type: 'table', label: 'Complète le tableau', points: 4, columns: ['Référence', 'Désignation', 'Emplacement', 'Attendu', 'Compté', 'Écart'], rows: Array.from({ length: 25 }, (_, i) => [`REF-${i}`, 'Carton de pièces détachées', `A-${i}-2`, String(i * 12), { input: 'c' + i }, { input: 'e' + i }]) };
      const cas = {
        texte: { title: `Texte · ${site}`, intro: [{ text: long }], documents: [{ title: 'Message', text: long, from: 'Client fictif', to: site, subject: 'Commande' }], steps: [{ title: 'Étape', brief: 'Lis puis réponds.', questions: [q('1', 'short'), q('2', 'long'), q('3', 'number', { unit: 'colis' })] }] },
        tableau: { title: `Tableau · ${site}`, documents: [{ title: 'Stock', columns: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], rows: Array.from({ length: 30 }, (_, i) => Array.from({ length: 8 }, (_, j) => `Valeur ${i}.${j}`)) }], steps: [{ title: 'Étape', questions: [table] }] },
        schema: { title: `Schéma · ${site}`, documents: (window.GATLIllustrations?.documents || []).slice(0, 3).map(d => ({ title: 'Schéma ' + d, illustration: d })), steps: [{ title: 'Étape', questions: [q('1', 'choice', { options: [{ v: 'a', label: 'Premier' }, { v: 'b', label: 'Second' }] })] }] },
        long: { title: `Long · ${site}`, documents: [], steps: Array.from({ length: 8 }, (_, i) => ({ title: 'Étape ' + (i + 1), brief: 'Consigne courte.', questions: [q(i + '.1', 'long'), q(i + '.2', 'multi', { options: 'abcd'.split('').map(v => ({ v, label: 'Choix ' + v })) }), q(i + '.3', 'order', { items: 'abc'.split('').map(v => ({ v, label: 'Action ' + v })) })] })) }
      };
      for (const [k, c] of Object.entries(cas)) sortie.push([`${site === 'Noroît' ? 'noroit' : 'chateau'}-${k}`, F.exercice(c), k]);
      sortie.push([`${site === 'Noroît' ? 'noroit' : 'chateau'}-copie`, F.exercice(cas.texte, { reponses: { 1: 'Mot'.repeat(80), 2: long, 3: '12.5' } }), 'copie']);
      sortie.push([`${site === 'Noroît' ? 'noroit' : 'chateau'}-corrige`, F.exercice(cas.texte, { cles: { 1: { value: 'SECRET-CORRIGE' }, 2: { criteria: ['Un critère'] }, 3: { value: 12.5 } } }), 'corrige']);
    }
    return sortie;
  });
  for (const [nom, html, k] of L) {
    const z = await t.ctx.newPage(); await z.setContent(html); const f = path.join(S, nom + '.pdf'); await z.emulateMedia({ media: 'print' }); await z.setViewportSize({ width: 680, height: 960 });
    const large = await z.evaluate(() => document.documentElement.scrollWidth - innerWidth); assert.ok(large <= 0, nom + ' déborde de ' + large);
    await z.pdf({ path: f, preferCSSPageSize: true, printBackground: true }); await z.pdf({ path: path.join(S, nom + '-nb.pdf'), preferCSSPageSize: true, printBackground: false });
    const pages = x('pdftotext', ['-layout', f, '-']).toString().split('\f').slice(0, -1);
    pages.forEach((q, i) => { assert.match(q, new RegExp(`Page ${i + 1} / ${pages.length}`), nom + ' pagination'); assert.ok(q.replace(/Page \d+ \/ \d+/, '').trim().length > 20, nom + ' page vide ' + (i + 1)); });
    const tout = pages.join(''); assert.equal(/CORRIGÉ/.test(tout), k === 'corrige', nom + ' étiquette'); assert.equal(tout.includes('SECRET'), k === 'corrige'); if (k !== 'corrige') assert.match(tout, /Nom et prénom/);
    if (k === 'schema') assert.ok(await z.locator('figure svg').count() > 0, 'schéma absent'); if (k === 'tableau') assert.ok(pages.filter(q => /Référence/.test(q)).length >= 1);
    console.log('OK ', nom, pages.length, 'page(s)'); await z.close();
  }
  await t.fin();
})().catch(e => { console.error('ÉCHEC', String(e.stack).slice(0, 700)); process.exit(1); });
