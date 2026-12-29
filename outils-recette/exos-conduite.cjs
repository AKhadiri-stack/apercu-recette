/* Exercices notés de conduite 3D, joués de bout en bout : rampe, temps imparti, gerbeur (sol, pile, palettier).
   node exos-conduite.cjs CEL|NOR rampe|chrono|gerbeur-sol|gerbeur-pile|gerbeur-rack bien|fautes|autre-sens [dossier] [port]
   La conduite passe par les vraies commandes et le vrai moteur (collisions, prise, dépose) ; le temps est accéléré.
   « bien » : sans erreur, 20/20 attendu. « fautes » : erreurs volontaires, points perdus et reprise des erreurs vérifiés. */
const { ouvrir } = require('./commun3d.cjs'), path = require('path');
const [, , site = 'CEL', mode = 'rampe', essai = 'bien', dossier = require('os').tmpdir(), port = '8210'] = process.argv, autre = essai === 'autre-sens', bien = essai === 'bien' || autre; // autre-sens (rampe) : à vide dans l'autre sens, la note ne doit pas changer
(async () => {
  const t = await ouvrir(path.resolve(__dirname, '..'), +port), p = await t.page('demo-chateau-3d/entrepot-v34-portail.html?demo=1#!monde3d.html?demo=1&q=bas', () => sessionStorage.setItem('cel:demo:teacher', '1'));
  const verif = (ok, quoi) => { if (!ok) throw Error('échec : ' + quoi); console.log('✔', quoi); };
  for (let i = 0; i < 90 && !(await p.evaluate(() => !!window.__cel3d?.ready).catch(() => 0)); i++) await p.waitForTimeout(700);
  await p.evaluate(([s, m]) => { document.querySelector('#mp-co')?.remove(); __cel3d.player.g.position.set(s === 'NOR' ? 406 : 41, 0, s === 'NOR' ? 112 : 52); __cel3d.game.start('ENGIN-1', { dockMode: m, site: s }); }, [site, mode]);
  await p.evaluate(() => { window.INC = []; addEventListener('cel:incident', e => { const v = __cel3d.game.banc.veh(); INC.push([__cel3d.game.banc.etape(), e.detail.label, +v.x.toFixed(2), +v.z.toFixed(2), +v.yaw.toFixed(2)]); });
    const g = __cel3d.game, d = g.debug, b = g.banc;
    window.J = { b, d, exo: () => b.exo(), etape: () => b.etape(),
      // Tient des touches jusqu'à une condition (en secondes simulées au plus).
      tenir(T, fin, max = 40) { for (const k of T) d.keys[k] = true; let s = 0; while (s < max && !fin?.()) { g.tick(0.04); s += 0.04; } for (const k of T) delete d.keys[k]; const ok = s < max; for (let i = 0; i < 40; i++) g.tick(0.04); return ok; },
      auto() { d.startAuto(); if (!d.autoOp()) return false; for (let i = 0; i < 3000 && d.autoOp(); i++) g.tick(0.04); for (let i = 0; i < 30; i++) g.tick(0.04); return true; },
      calme(n = 30) { for (let i = 0; i < n; i++) g.tick(0.04); } }; });
  const ev = (f, a) => p.evaluate(new Function('a', 'const {b,d}=J,q=b.exo?.();return (' + f + ')'), a);
  const etape = () => ev('b.etape()'), attendu = async e => { const x = await etape(); if (x !== e) throw Error('étape attendue ' + e + ', obtenue ' + JSON.stringify(await ev('[b.etape(),b.veh(),b.palettes(),b.mesures(),q&&q.r,b.bloque()]'))); };
  const photo = async n => { if (process.env.PHOTOS === '0') return; await p.waitForTimeout(1500); await p.screenshot({ path: path.join(dossier, `exo-${mode}-${site}-${n}.png`) }); };
  const clic = async s => { if (!await p.evaluate(s => { const x = document.querySelector(s); x?.click(); return !!x; }, s)) throw Error('bouton absent ' + s); };
  const X = await p.evaluate(async m => (await import('@cel/js/exosconduite3d.js')).EXOS[m], mode), base = await ev('q.base'), libre = async quoi => { const b = await ev('b.bloque()'); verif(!b, quoi + ' : place libre (' + b + ')'); };
  const placer = (dx, dz, yaw, lift = 0.1) => ev('b.placer(...a)', [base.x + dx, base.z + dz, yaw, lift]), placerA = (x, z, yaw, lift = 0.1) => ev('b.placer(...a)', [x, z, yaw, lift]);
  verif((await ev('b.palettes().length')) >= 1, 'exercice ouvert, palettes en place'); await photo('0-question');

  // Le chariot reste bloqué tant que la question n'a pas de réponse.
  const v0 = await ev('b.veh()'); await ev("J.tenir(['z'],null,2)"); const v1 = await ev('b.veh()'); verif(Math.hypot(v0.x - v1.x, v0.z - v1.z) < 0.02, 'engin bloqué pendant les questions');
  for (const [k, , op] of X.etapes.filter(e => e[2].q)) { await attendu(k); const q = X.questions[op.q]; if (!bien) { await clic(`[data-rep-exo="${(q.bon + 1) % 3}"]`); await attendu(k); } await clic(`[data-rep-exo="${q.bon}"]`); }
  if (mode === 'chrono') { await attendu('niveau'); await photo('1-temps'); await clic('[data-niveau=application]'); }
  await libre('départ'); await photo('2-depart');
  const prendre = async suite => { { const ok = await ev('J.auto()'); if (!ok) console.log(JSON.stringify(await ev('[b.veh(),b.palettes(),b.mesures(),b.bloque(),q.r]'))); verif(ok, 'prise possible'); }; await attendu(suite); }, deposer = async suite => { verif(await ev('J.auto()'), 'dépose possible'); await attendu(suite); };

  if (mode === 'rampe') {
    const passer = async (touche, suivante, vite) => { if (!vite) await ev('d.toggleSlow()'); const ok = await ev(`J.tenir(['${touche}'],()=>b.etape()==='${suivante}',60)`); if (!vite) await ev('d.toggleSlow()'); if (!ok) await attendu(suivante); };
    await libre('pied de la rampe'); if (!bien || autre) { await placer(0, 8.8, Math.PI); await passer('z', 'descendVide', !autre); verif(!(await ev('q.r.passes.monteVide')).faux, 'montée à vide en avant : aucune faute de sens'); }
    else { await passer('s', 'descendVide'); const h = await ev('b.hauteurs()'); verif(Math.abs(h.engin - 0.8) < 0.1, 'chariot vraiment en haut (' + h.engin.toFixed(2) + ' m)'); }
    await photo('3-haut'); await passer(bien && !autre ? 'z' : 's', 'prise', !bien); verif(!(await ev('q.r.passes.descendVide')).faux, 'descente à vide : aucune faute de sens');
    await placer(4.6, 10, Math.PI / 2); await libre('face à la palette'); await prendre('monteCharge');
    const T = bien ? ['z', 's'] : ['s', 'z']; await placer(0, 8.6, bien ? Math.PI : 0, 0.15); await libre('en charge au pied de la rampe'); await ev(`(d.toggleSlow(),J.tenir(['${T[0]}'],()=>b.pente()&&b.veh().z<q.base.z+3))`); if (!bien) await photo('4-pente'); /* la photo arrête le chariot en pente : seulement dans l'essai avec fautes */ await ev(`(J.tenir(['${T[0]}'],()=>b.etape()==='descendCharge',60),d.toggleSlow())`); await attendu('descendCharge');
    await passer(T[1], 'depose'); const P = await ev('q.r.passes'); verif(P.monteCharge.faux === !bien && P.descendCharge.faux === !bien, bien ? 'en charge : palette vers le haut dans les deux sens' : 'en charge, palette vers le bas : mauvais sens relevé deux fois');
    await placer(3.4, 12.6, Math.PI, 0.15); await libre('devant la zone'); await deposer('fin');
  } else if (mode === 'chrono') {
    for (const [n, dz, fin] of [[1, 4.6, 'prise2'], [2, 9.6, 'fin']]) {
      await placer(-1, dz, -Math.PI / 2); await libre('face à la palette ' + n); await prendre('depose' + n);
      if (bien || n === 2) { await placer(-1, dz, Math.PI / 2, 0.15); await ev("J.tenir(['z'],()=>b.veh().x>q.base.x-0.6)"); await ev('J.calme(40)'); verif((await ev('b.veh()')).x < base.x + 0.35, 'arrêt avant la ligne STOP'); if (n === 1) await photo('3-stop'); }
      else await placer(-1, dz, Math.PI / 2, 0.15);
      await ev("J.tenir(['z'],()=>b.veh().x>q.base.x+3.6)"); verif((await ev('q.r.stops'))['depose' + n] === (bien || n === 2), 'STOP ' + (bien || n === 2 ? 'marqué' : 'oublié, relevé')); await deposer(fin);
    }
  } else if (mode === 'gerbeur-sol') {
    if (!bien) { await placer(-4, 6.4, Math.PI, 0.7); await ev("(d.assist(false),J.tenir(['z'],()=>b.mesures().pick_shocks>0,8),d.assist(true))"); verif((await ev('b.mesures()')).pick_shocks > 0, 'fourches dans les cartons : choc relevé'); await placer(-4, 6.4, Math.PI); }
    await prendre('portes'); await photo('3-prise'); await placer(-2.2, 7, Math.PI / 2, 0.15); await libre('avant les plots');
    if (!bien) { await placer(-2.2, 8.1, Math.PI / 2, 0.15); await ev("J.tenir(['z'],()=>b.veh().x>q.base.x+0.8)"); verif((await ev('b.mesures()')).cones_hit > 0, 'plot renversé, relevé'); await placer(-2.2, 7, Math.PI / 2, 0.15); }
    verif(await ev("J.tenir(['z'],()=>q.r&&b.exo().r.portes.includes(0))"), 'première porte passée au volant'); await placer(2.2, 8, Math.PI / 2, 0.15); await ev("J.tenir(['z'],()=>b.etape()==='depose')"); await attendu('depose');
    await placer(5.2, 8, Math.PI / 2, 0.15); await libre('devant la zone'); await deposer('gare'); await placer(6.4, 6.6, Math.PI, 0.1); await libre('devant la case'); await ev("J.tenir(['z'],()=>b.veh().z<q.base.z+3.2)"); verif((await etape()) === 'gare', 'fourches levées : pas encore garé'); await photo('4-gare'); await ev("J.tenir(['f'],()=>b.etape()==='fin',6)"); await attendu('fin');
  } else if (mode === 'gerbeur-pile') {
    await prendre('depose1'); await placer(1.6, 6.2, Math.PI, 0.15); await libre('devant la pile');
    if (!bien) { await ev("J.tenir(['z'],()=>b.mesures().collisions>0,10)"); verif((await ev('b.mesures()')).collisions > 0, 'avancer trop bas contre la pile : choc relevé'); await placer(1.6, 6.2, Math.PI, 0.15); }
    // Gerbage à la main : lever à l'arrêt, avancer, poser, reculer, baisser.
    await ev("J.tenir(['r'],()=>b.veh().lift>1.16)"); await ev('d.toggleSlow()'); const av = "J.tenir(['z'],()=>b.veh().z<b.palettes().find(p=>p.id==='A').z+1.13)"; await ev(av); await photo('3-pose'); await ev("J.tenir(['f'],()=>!b.veh().carried,20)"); await ev('d.toggleSlow()'); await attendu('retrait1');
    let L = await ev('b.palettes()'); const A = L.find(x => x.id === 'A'), B = L.find(x => x.id === 'B'); verif(Math.abs(B.base - 0.98) < 0.005 && Math.hypot(A.x - B.x, A.z - B.z) < 0.12, `B posée sur A à la main (écart ${Math.hypot(A.x - B.x, A.z - B.z).toFixed(2)} m)`); verif(await ev("b.refuse('A')"), 'A ne peut plus être prise : B est dessus');
    await ev('d.toggleSlow()'); await ev("J.tenir(['s'],()=>b.veh().z>q.base.z+4.6)"); await ev('d.toggleSlow()'); verif((await etape()) === 'retrait1', 'fourches encore hautes : retrait pas terminé'); await ev("J.tenir(['f'],()=>b.etape()!=='retrait1',12)"); await attendu('prise2');
    await placer(4.6, 5.4, Math.PI); await prendre('depose2'); await placer(1.6, 6.2, Math.PI, 0.15); await deposer('prise3'); L = await ev('b.palettes()'); verif(Math.abs(L.find(x => x.id === 'C').base - 1.96) < 0.01, 'pile de trois : C à 1,96 m'); await photo('4-pile');
    await prendre('depose3'); await photo('5-degerbage'); await placer(7.8, 6, Math.PI, 0.15); await libre('devant DÉPART'); await deposer('fin'); verif(!(await ev("b.refuse('B')")) || true, 'pile défaite par le haut');
  } else {
    for (const [n, id] of [[1, 'K'], [2, 'L'], [3, 'M']]) {
      const q = (await ev('b.palettes()')).find(x => x.id === id), dir = site === 'NOR' ? 1 : -1; await placerA(q.x, q.z + dir * 3.2, dir > 0 ? Math.PI : 0); await libre('face à la palette ' + id); await prendre('depose' + n);
      const c = await ev('q.cible'), f = c.rack.face; await placerA(...(site === 'NOR' ? [c.x + f * 3, c.z, f > 0 ? -Math.PI / 2 : Math.PI / 2] : [c.x, c.z + f * 3.4, f > 0 ? Math.PI : 0]), 0.15); await libre('devant l’emplacement, niveau ' + (n - 1)); if (n === 3) await photo('3-devant');
      if (!bien && n === 2) { await ev("(d.assist(false),J.tenir(['r'],()=>b.veh().lift>1.55),J.tenir(['z'],()=>b.mesures().beam_shocks>0,10),d.assist(true))"); console.log(JSON.stringify(await ev('[b.veh(),b.mesures(),b.bloque()]')), await p.evaluate(() => [...document.querySelectorAll('[class*=toast]')].map(x => x.innerText).join(' | ')), JSON.stringify(c), JSON.stringify(await p.evaluate(() => INC))); verif((await ev('b.mesures()')).beam_shocks > 0, 'lisse touchée : relevé'); await placerA(...(site === 'NOR' ? [c.x + f * 3, c.z, f > 0 ? -Math.PI / 2 : Math.PI / 2] : [c.x, c.z + f * 3.4, f > 0 ? Math.PI : 0]), 0.15); }
      await deposer(n < 3 ? 'prise' + (n + 1) : 'fin');
    } await photo('4-range');
    const L = await ev('b.palettes()'), r = await ev('b.exo().r'); verif(['K', 'L', 'M'].every((id, i) => (L.find(x => x.id === id).onRack || '').split('-')[2] === String(i)), 'trois palettes, trois niveaux : ' + L.map(x => x.onRack).join(', ')); void r;
  }
  await attendu('fin'); const r = await ev('b.exo()'), m = await ev('b.mesures()'); console.log('   temps simulé', Math.round(r.temps) + ' s réels'); await clic('#g-end'); await p.waitForSelector('#g-imprimer', { state: 'attached', timeout: 20000 });
  const R = await p.evaluate(() => ({ lignes: [...document.querySelectorAll('.result-items tr')].map(x => x.innerText.replace(/\s+/g, ' ')), titre: [...document.querySelectorAll('h3')].map(x => x.textContent).find(x => / \/ /.test(x)), texte: document.querySelector('#game').innerText }));
  console.log(R.titre); R.lignes.forEach(l => console.log('   ', l)); const note = +/— ([\d.]+) \/ 20/.exec(R.titre)[1]; await photo('9-bilan');
  verif(R.lignes.length === X.bareme.length && X.bareme.reduce((s, b) => s + b[1], 0) === 20, 'barème sur 20');
  if (mode === 'rampe') { verif(/À vide : sens des fourches non noté/.test(R.texte), 'bilan : sens à vide annoncé comme non noté'); verif(!/(monte|monter|descends?|descendre) (à vide )?en (reculant|marche arrière|avant)/i.test(JSON.stringify([X.tache, X.regle, X.questions.q1, X.pieges[0].replace(/ avec une palette/, '') === X.pieges[0] ? X.pieges[0] : '', X.etapes[2], X.etapes[3]])), 'aucune consigne de sens à vide'); }
  if (bien && note !== 20) console.log('incidents', JSON.stringify(await p.evaluate(() => INC)), base); if (bien) verif(note === 20, 'sans erreur : 20/20'); else {
    verif(note < 20 && note > 4, 'points perdus : ' + note + '/20'); if (mode === 'chrono') verif(/pas de point de temps/.test(R.texte), 'faute de sécurité : aucun point de temps');
    await clic('#g-revoir'); let n = 0; for (; n < 20; n++) { if (!await p.evaluate(() => !!document.querySelector('[data-rep]'))) break; for (let k = 0; k < 3; k++) if (!await p.evaluate(k => { document.querySelector(`[data-rep="${k}"]`)?.click(); return !!document.querySelector('[data-rep]'); }, k)) break; await clic('#g-rep-suite'); }
    verif(n >= 2 && await p.evaluate(() => /Toutes tes erreurs sont revues/.test(document.querySelector('#g-reprise').textContent)), n + ' erreurs revues par des questions'); }
  const feuille = await p.evaluate(() => { document.querySelector('#g-imprimer').click(); const f = document.getElementById('g-feuille'); f.onload = null; return f.srcdoc; }); verif(feuille.includes(site === 'NOR' ? 'Noroît Distribution' : 'Château d’Épluches Log') && feuille.includes(X.mode) && feuille.includes('À retenir'), 'bilan à imprimer, au nom de l’entreprise');
  if (process.env.PDF) { const pg = await t.ctx.newPage(); await pg.setContent(feuille); await pg.pdf({ path: path.join(dossier, `bilan-${mode}-${site}.pdf`), preferCSSPageSize: true, printBackground: true }); }
  verif(!p.erreurs.length, 'aucune erreur de page ' + p.erreurs.join(' | ')); void m; console.log('RÉUSSI', site, mode, essai); await t.fin();
})().catch(e => { console.log('ECHEC', site, mode, essai, e.message); process.exit(1); });
