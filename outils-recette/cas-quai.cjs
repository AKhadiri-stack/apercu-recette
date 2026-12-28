// Cas du quai, joués de bout en bout : node cas-quai.cjs CEL|NOR side|livraison|pont|tente|transporteur [conforme|manquant|avarie|reference] [dossier] [port]
// Chaque cas commence par des erreurs volontaires (accès, ordre, piège, constat, décision) ; la note et la reprise des erreurs sont vérifiées.
const { ouvrir } = require('./commun3d.cjs'), path = require('path');
const [, , site = 'CEL', mode = 'livraison', cas = 'conforme', dossier = require('os').tmpdir(), port = '8140'] = process.argv;
(async () => {
  const t = await ouvrir(path.resolve(__dirname, '..'), +port), sortie = n => path.join(dossier, `cas-${mode}-${site}-${n}.png`);
  const p = await t.page('demo-chateau-3d/entrepot-v34-portail.html?demo=1#!monde3d.html?demo=1&q=' + (process.env.Q || 'bas'), () => sessionStorage.setItem('cel:demo:teacher', '1'));
  const verif = (ok, quoi) => { if (!ok) throw Error('échec : ' + quoi); console.log('✔', quoi); };
  for (let i = 0; i < 90 && !(await p.evaluate(() => !!window.__cel3d?.ready).catch(() => 0)); i++) await p.waitForTimeout(700);
  await p.evaluate(([s, m]) => { __cel3d.player.g.position.set(s === 'NOR' ? 406 : 41, 0, s === 'NOR' ? 112 : 52); __cel3d.game.start('ENGIN-1', { dockMode: m }); }, [site, mode]);
  const banc = (f, a) => p.evaluate(new Function('a', 'const b=__cel3d.game.banc,d=__cel3d.game.debug;return (' + f + ')'), a);
  const etat = () => banc('({e:b.etape(),v:b.veh(),p:b.palettes(),q:b.quaiEtat()})');
  const jusqu = async (e, s = 80) => { for (let i = 0; i < s * 2; i++) { if ((await etat()).e === e) return; await p.waitForTimeout(500); } throw Error('attendu ' + e + ' : ' + JSON.stringify(await etat())); };
  const clic = async s => { if (!await p.evaluate(s => { const x = document.querySelector(s); x?.click(); return !!x; }, s)) throw Error('bouton absent ' + s); };
  const photo = async n => { if (process.env.PHOTOS === '0') return; const st = process.env.NU && await p.addStyleTag({ content: 'body *{visibility:hidden!important}canvas{visibility:visible!important}' }); await p.screenshot({ path: sortie(n) }); if (st) await st.evaluate(x => x.remove()); };
  const calme = async () => { for (let i = 0; i < 90; i++) { if (!(await banc('d.autoOp()')) && Math.abs((await etat()).v.v) < 0.01) return; await p.waitForTimeout(400); } };
  const auto = async suivante => { await banc('d.startAuto()'); await jusqu(suivante); await calme(); };
  const passer = async nom => { await p.waitForTimeout(+(process.env.ANIM || 1200)); await photo(nom); if ((await etat()).q.occupe) await banc('b.quaiAnims()'); await p.waitForTimeout(400); };
  const erreurs = async () => (await etat()).q.erreurs;
  const libre = async quoi => { const b = await banc('b.bloque()'); verif(!b, quoi + ' : aucun contact (' + b + ')'); };

  // Contenu du cas, lu dans la page livrée : l'essai suit les mêmes données que l'élève.
  const C = await p.evaluate(async m => { const x = await import('@cel/js/casquai3d.js'); return x.CAS_QUAI[m]; }, mode);
  await p.waitForTimeout(900); await photo('0-arrivee'); await clic('#q-passer'); await p.waitForTimeout(300);
  verif((await etat()).e === 'acces', 'la fiche s’ouvre sur le choix');
  const mauvais = Object.keys(C.acces.choix).find(k => k !== C.acces.bon);
  await clic(`[data-acces=${mauvais}]`); verif((await erreurs()).acces === 1, 'mauvais choix refusé et compté');
  await clic(`[data-acces=${C.acces.bon}]`);
  if (C.epi) { await clic('[data-epi=ecouteurs]'); await clic('#q-epi'); verif((await erreurs()).acces === 2, 'mauvais équipement refusé et compté'); await clic('[data-epi=ecouteurs]'); for (const k of C.epi.bons) await clic(`[data-epi=${k}]`); await clic('#q-epi'); }
  verif((await etat()).e === 'securite', 'étape sécurité atteinte'); await photo('1-securite');
  const verrou = await etat(); await p.keyboard.down('z'); await p.waitForTimeout(600); await p.keyboard.up('z');
  verif(Math.hypot((await etat()).v.x - verrou.v.x, (await etat()).v.z - verrou.v.z) < 0.02, 'chariot bloqué avant le feu vert');
  const gestes = async bloc => { for (const [k] of C[bloc].gestes) { await clic(`[data-geste=${k}]`); if (k !== 'accord' && (await etat()).q.occupe) await passer(k); } };
  const dernier = C.securite.gestes.filter(g => g[2].length).pop()[0];
  await clic(`[data-geste=${dernier}]`); await clic(`[data-geste=${C.securite.pieges[0][0]}]`);
  verif((await erreurs()).securite === 2 && !(await etat()).q.gestes.length, 'geste trop tôt et piège refusés, rien n’a bougé');
  await gestes('securite');
  if (mode === 'transporteur') { verif((await etat()).e === 'livreur', 'le conducteur décharge'); for (const n of ['a', 'b', 'c', 'd', 'e', 'f']) { await p.waitForTimeout(+(process.env.ANIM || 1200) * 2); await photo('2-livreur-' + n); }
    await banc('b.quaiAnims()'); await p.waitForTimeout(300); if ((await etat()).q.occupe) await banc('b.quaiAnims()');
    const q = (await etat()).p[0]; verif(q.y < 0.05, 'palette au sol'); }
  await jusqu('scan'); await p.waitForTimeout(1900); await photo('3-pret'); await libre('départ');
  if (mode === 'side') { await clic('#q-autre-cote'); verif((await erreurs()).securite === 3, 'ouvrir l’autre côté pendant le travail : refusé'); verif(await banc('(f=>b.murs().filter(m=>Math.abs(m.z1-f)<.02&&m.z1-m.z0<.1).length===1&&b.murs().filter(m=>Math.abs(m.z1-f+1)<.02).length===1)(b.quaiEtat().plateau.z0)'), 'côté 2 fermé par sa bâche et barré (obstacles réels)'); }
  if (mode === 'pont') {   // le chariot passe vraiment sur le pont, au clavier
    const z0 = (await etat()).v.z; await p.keyboard.down('z'); for (let i = 0; i < 60 && (await etat()).v.z > (await etat()).q.z + 0.6; i++) await p.waitForTimeout(150); await p.keyboard.up('z'); await calme();
    const v = (await etat()).v, m = await banc('b.mesures()'); verif(z0 - v.z > 4 && !m.collisions, 'pont franchi au volant, sans contact (' + (z0 - v.z).toFixed(1) + ' m)'); await photo('3-sur-le-pont'); }
  await clic('#g-scan');
  const controle = async (c, etape) => { await jusqu(etape); await banc('b.quaiCas(a)', c); await p.evaluate(() => 0);
    const choisir = async (k, d) => { await p.evaluate(([k, d]) => { document.querySelector('#q-constat').value = k; document.querySelector('#q-decision').value = d; document.querySelector('#q-valider').click(); }, [k, d]); };
    const av = (await erreurs()).controle; await choisir(c === 'avarie' ? 'manquant' : 'avarie', 'signer'); await choisir(c, 'tard'); verif((await erreurs()).controle === av + 2, 'constat faux puis « ranger avant de contrôler » refusés'); await photo('5-' + etape); await choisir(c, c === 'conforme' ? 'signer' : 'reserve'); };
  if (mode !== 'transporteur') {
    await jusqu('pick'); await banc('d.startAuto()'); await p.waitForTimeout(4200); await photo('4-prise'); await jusqu('transport'); await calme(); await libre('palette sortie');
    await banc('b.placer(b.quaiEtat().x,b.quaiEtat().z+8,Math.PI,.15)'); await auto('controle');
  }
  await controle(cas, 'controle'); await jusqu('reprise'); await auto('rangement');
  if (cas === 'conforme') { await banc('b.placer(b.quaiEtat().x-1,b.quaiEtat().zones[0].z,Math.PI/2,.15)'); await p.waitForTimeout(1500); }   // arrêt marqué à la ligne STOP
  await banc('(z=>b.placer(z.x-3.3,z.z,Math.PI/2,.15))(b.quaiEtat().zones[a])', cas === 'conforme' ? 0 : 1); await libre('devant la zone de rangement');
  await p.waitForTimeout(300); verif((await etat()).q.arret === (cas === 'conforme'), 'arrêt au STOP ' + (cas === 'conforme' ? 'observé' : 'oublié et signalé'));
  const suite = C.bascule ? 'bascule' : C.cloture ? 'cloture' : 'fin'; await auto(suite); await photo('6-range');
  if (C.bascule) {
    await clic('[data-geste=ouvre2]'); await clic('[data-geste=laisser1]'); verif((await erreurs()).securite === 5, 'côté 2 refusé tant que le côté 1 n’est pas fermé et verrouillé');
    await gestes('bascule'); await p.waitForTimeout(5000); await photo('7-tour'); if ((await etat()).q.occupe) await banc('b.quaiAnims()');
    await jusqu('scan2'); await p.waitForTimeout(1200); await photo('8-cote2'); await libre('départ côté 2'); await clic('#g-scan'); await jusqu('pick2'); await banc('d.startAuto()'); await jusqu('transport2'); await calme(); await libre('palette 2 sortie');
    await banc('b.placer(b.quaiEtat().x,b.quaiEtat().z-10.5,0,.15)'); await auto('controle2'); await controle('manquant', 'controle2');
  }
  if (C.cloture) { const d = C.cloture.gestes.filter(g => g[2].length).pop()[0]; await clic(`[data-geste=${d}]`); verif((await erreurs()).cloture === 1, 'fin d’opération dans le désordre refusée'); await gestes('cloture'); }
  await jusqu('fin'); await p.waitForTimeout(700); await photo('9-fin'); await clic('#g-end'); await p.waitForSelector('#g-imprimer', { state: 'attached', timeout: 30000 });
  const R = await p.evaluate(() => ({ lignes: [...document.querySelectorAll('.result-items tr')].map(x => x.innerText.replace(/\s+/g, ' ')), titre: [...document.querySelectorAll('h3')].map(x => x.textContent).find(x => / \/ /.test(x)) }));
  console.log(R.titre); R.lignes.forEach(l => console.log('   ', l)); verif(R.lignes.length === 7 && / \/ 20$/.test(R.titre), 'barème du cas, 7 critères sur 20');
  // Remédiation : chaque erreur revient, une mauvaise réponse est refusée, puis la bonne est expliquée.
  await photo('10-bilan'); await clic('#g-revoir'); let revues = 0;
  for (; revues < 20; revues++) { if (!await p.evaluate(() => !!document.querySelector('[data-rep]'))) break;
    for (let k = 0; k < 6; k++) { if (!await p.evaluate(k => { const b = document.querySelector(`[data-rep="${k}"]`); b?.click(); return !!document.querySelector('[data-rep]'); }, k)) break; }
    await clic('#g-rep-suite'); }
  verif(revues >= 4 && await p.evaluate(() => /Toutes tes erreurs sont revues/.test(document.querySelector('#g-reprise').textContent)), revues + ' erreurs revues par des questions');
  const feuille = await p.evaluate(() => { document.querySelector('#g-imprimer').click(); const f = document.getElementById('g-feuille'); f.onload = null; return f.srcdoc; });
  verif(feuille.includes(site === 'NOR' ? 'Noroît Distribution' : 'Château d’Épluches Log') && feuille.includes('Ce que je dois revoir') && feuille.includes('À retenir'), 'bilan à imprimer, au nom de l’entreprise');
  const pg = await t.ctx.newPage(); await pg.setContent(feuille); await pg.pdf({ path: path.join(dossier, `bilan-${mode}-${site}.pdf`), preferCSSPageSize: true, printBackground: true });
  verif(!p.erreurs.length, 'aucune erreur de page ' + p.erreurs.join(' | ')); console.log('RÉUSSI', site, mode, cas); await t.fin();
})().catch(e => { console.log('ECHEC', site, mode, cas, e.message); process.exit(1); });
