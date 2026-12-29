/* Nombre de pages annoncé comparé au vrai PDF A4, longueur par longueur, surtout entre 9 et 11 pages.
   Usage : PORT=8178 node outils-recette/pages-prevention.cjs */
const { ouvrir } = require('./commun3d.cjs'), path = require('path');
(async () => {
  const t = await ouvrir(path.resolve(__dirname, '..'), +process.env.PORT || 8178), p = await t.page('pedagogie/PFMP-Dossier-prevention.html'); let n = 0, faux = 0;
  await p.evaluate(() => { window.print = () => {}; });
  const V = ['Contrôler les palettes.', 'Je range les livraisons, puis je tiens la réserve propre avec mon tuteur.\nJe filme les palettes.'], M = 'le cariste recule dans une allée étroite et vérifie toujours que personne ne passe derrière lui avant de poser la palette au sol'.split(' ');
  let g = 7; const hasard = k => (g = (g * 16807) % 2147483647) % k, texte = k => { const R = []; for (let i = 0; i < k; i++) R.push(M[hasard(M.length)] + (hasard(11) ? '' : '.') + (hasard(70) ? '' : '\n')); return R.join(' '); };
  const mots = [...Array.from({ length: 12 }, (_, i) => 300 + i * 370), ...Array.from({ length: 90 }, (_, i) => 5000 + i * 20)], vus = {};
  for (const [i, k] of mots.entries()) {
    const D = { pfmp: Array.from({ length: 1 + i % 6 }, (_, j) => ({ annee: 'Première', debut: '2026-01-12', fin: '2026-02-06', organisation: 'Entreprise A · entrepôt fictif', service: 'Quai', activites: V[(i + j) % 2] })), situations: Array.from({ length: i % 9 }, (_, j) => ({ pfmp: 'PFMP 1', theme: 'Quai et chargement', situation: V[(i + j + 1) % 2] })), description: {}, reflexion: {} };
    for (const [o, L] of [[D.description, ['lieu', 'activite', 'dangers', 'risques', 'mesures']], [D.reflexion, ['protocole', 'application', 'limites', 'ameliorer', 'appris']]]) for (const c of L) o[c] = texte(Math.round(k / 10 * (.6 + hasard(80) / 100)));
    await p.evaluate(d => localStorage.setItem('gatl-pfmp-prevention-v1', JSON.stringify(d)), D); await p.reload(); await p.evaluate(() => { window.print = () => {}; }); await p.evaluate(() => document.fonts.ready);
    const dit = await p.evaluate(() => GATLPrevention.pages()); await p.locator('#pdf').click(); const b = await p.pdf({ preferCSSPageSize: true }), vrai = (b.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length; n++; vus[vrai] = (vus[vrai] || 0) + 1; if (dit !== vrai) { faux++; console.log(`ÉCART ${k} mots : annoncé ${dit}, imprimé ${vrai}`); }
  }
  console.log(`${n} dossiers fictifs, ${faux} écart(s). Répartition par nombre de pages : ${JSON.stringify(vus)}`); await t.fin(); process.exit(faux ? 1 : 0);
})();
