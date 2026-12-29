/* Mesure de fluidité GATL : essai isolé. Aucune donnée d'élève, aucun envoi. */
(() => {
  // d'abord à pied, puis en mission : une mission lancée ne s'arrête pas par l'interface
  const SCENES = [
    ['Château · allées de l’entrepôt', 'CEL', 'dedans', [10, 18]], ['Noroît · allées de l’entrepôt', 'NOR', 'dedans', [396, 126]],
    ...[['Château', 'CEL', [41, 52]], ['Noroît', 'NOR', [406, 112]]].flatMap(([n, s, p]) => [['rampe', 'rampe'], ['gerbeur, pile de trois', 'gerbeur-pile'], ['gerbeur, palettier', 'gerbeur-rack']].map(([t, m]) => [n + ' · ' + t, s, m, p]))];
  const DUREE = +(new URLSearchParams(location.hash.split('?')[1]).get('duree') || 15), CHAUFFE = Math.min(4, DUREE / 3);
  const attendre = ms => new Promise(r => setTimeout(r, ms)), el = (t, x) => Object.assign(document.createElement(t), x);
  const css = el('style', { textContent: '#gf{position:fixed;inset:0;z-index:2147483600;background:#eef4f8;color:#16304a;font:18px/1.5 system-ui,sans-serif;overflow:auto;padding:4vh 5vw}#gf h1{font-size:1.7rem;margin:0 0 .5rem}#gf button{font:700 1.05rem system-ui;padding:12px 20px;border:0;border-radius:10px;background:#145c9e;color:#fff;cursor:pointer;margin:12px 10px 12px 0}#gf table{border-collapse:collapse;width:100%;background:#fff}#gf th,#gf td{border:1px solid #b9cfe3;padding:7px 10px;text-align:left}#gf .v{font-size:1.2rem;font-weight:700;padding:12px 16px;border-radius:10px;background:#fff;border-left:8px solid #145c9e}#gf-b{position:fixed;left:50%;bottom:12px;transform:translateX(-50%);z-index:2147483600;background:#102b48;color:#fff;font:700 16px system-ui;padding:10px 18px;border-radius:10px}' });
  const debut = performance.now(); let relevé = null, cache = false, dernier = 0;
  const boucle = n => { if (relevé && dernier) relevé.push(n - dernier); dernier = n; requestAnimationFrame(boucle); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) cache = true; });
  const materiel = () => { let gpu = 'inconnue'; try { const g = document.createElement('canvas').getContext('webgl2'), x = g.getExtension('WEBGL_debug_renderer_info'); gpu = g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER); g.getExtension('WEBGL_lose_context')?.loseContext(); } catch {}
    return { gpu, coeurs: navigator.hardwareConcurrency, memoire: navigator.deviceMemory, ecran: innerWidth + ' × ' + innerHeight + ' (× ' + devicePixelRatio + ')', navigateur: (navigator.userAgent.match(/CrOS[^)]*|Windows NT[^;)]*|Mac OS X[^)]*|Linux[^)]*/) || [''])[0] + ' · Chrome ' + (navigator.userAgent.match(/Chrome\/(\d+)/)?.[1] || '?') }; };
  const bilan = T => { const s = [...T].sort((a, b) => a - b), tot = T.reduce((a, b) => a + b, 0); return { moy: T.length * 1000 / tot, lente: 1000 / s[Math.min(s.length - 1, Math.floor(s.length * .95))], pire: s[s.length - 1] }; };
  async function mesurer() {
    document.getElementById('gf').remove(); const b = el('div', { id: 'gf-b' }); document.body.append(b); const R = []; cache = false;
    document.querySelectorAll('#mp-co,#avatar-ed').forEach(x => x.remove());
    for (const [i, [nom, site, mode, pos]] of SCENES.entries()) {
      const c = window.cel3d, g = window.__cel3d; let note = '';
      try {
        if (pos) { g.allerSite(site); c.player.g.position.set(pos[0], 0, pos[1]); await attendre(300); }
        if (mode !== 'dedans') { await g.game.start('ENGIN-1', { dockMode: mode, site }); await attendre(1500); if (!g.game.banc.exo()) note = 'mission non démarrée'; document.querySelector('[data-view="pieton"]')?.click(); }
        if (mode === 'dedans') { await attendre(300); if (!c.ent.inside && !c.noroit.entInside()) note = 'hors de l’entrepôt'; }
      } catch (e) { note = String(e.message || e).slice(0, 120); }
      let actif = true; const t0 = performance.now(); // la vue tourne lentement : tout le décor passe à l'écran, comme pendant une manœuvre
      const tourne = () => { if (!actif) return; try { c.setCam((performance.now() - t0) / 1000 * .42, mode === 'dedans' ? 7 : 8, .38); } catch {} requestAnimationFrame(tourne); }; tourne();
      const compte = () => { b.textContent = `Mesure ${i + 1} sur ${SCENES.length} · ${nom} · ne touche à rien`; }; compte();
      await attendre(CHAUFFE * 1000); relevé = []; await attendre((DUREE - CHAUFFE) * 1000); const T = relevé; relevé = null; actif = false;
      const p = g.perf();
      R.push({ nom, ...bilan(T), images: T.length, qualite: p.quality, appels: p.calls, triangles: p.triangles, note });
    }
    b.remove(); afficher(R);
  }
  function afficher(R) {
    const m = materiel(), min = Math.min(...R.map(r => r.moy)), minL = Math.min(...R.map(r => r.lente)), logiciel = /swiftshader|llvmpipe|software|basic render/i.test(m.gpu), N = { bas: 'basse', moyen: 'moyenne', eleve: 'élevée', max: 'maximale' };
    const invalide = cache ? 'Mesure à refaire : l’onglet a été quitté pendant l’essai.' : R.some(r => r.note) ? 'Mesure à refaire : une scène ne s’est pas lancée.' : '', verdict = invalide || (min >= 30 && minL >= 20 ? 'VERT · assez fluide pour les exercices de conduite.' : min >= 24 && minL >= 12 ? 'ORANGE · utilisable, mais à alléger avant la mise en ligne.' : 'ROUGE · trop lent : ne pas mettre en ligne sur cette base.');
    const f = x => x.toFixed(0), t = ['GATL · fluidité de la 3D · ' + new Date().toLocaleString('fr-FR'), verdict, `Matériel : ${m.navigateur} · ${m.coeurs} cœurs · ${m.memoire} Go · écran ${m.ecran} · graphique ${m.gpu}`, logiciel ? 'Attention : affichage sans carte graphique.' : '', `Chargement : ${f(window.__gfCharge / 1000)} s`, ...R.map(r => `${r.nom} : ${f(r.moy)} images/s, moments lents ${f(r.lente)}, pire arrêt ${f(r.pire)} ms, qualité ${N[r.qualite]}, ${r.appels} appels, ${Math.round(r.triangles / 1000)} k triangles${r.note ? ' · ' + r.note : ''}`)].filter(Boolean).join('\n');
    window.__gfResultat = { verdict, m, R, charge: window.__gfCharge };
    const d = el('div', { id: 'gf' }); d.append(el('h1', { textContent: 'Résultat de l’essai' }), el('p', { className: 'v', textContent: verdict }));
    if (logiciel) d.append(el('p', { textContent: 'Attention : cet appareil affiche la 3D sans carte graphique. Vérifiez l’accélération matérielle dans les paramètres de Chrome.' }));
    const tb = el('table', {}); tb.innerHTML = '<thead><tr><th>Scène</th><th>Images par seconde</th><th>Moments lents</th><th>Pire arrêt</th><th>Qualité</th></tr></thead>'; const c = el('tbody', {}); for (const r of R) { const l = el('tr', {}); for (const x of [r.nom + (r.note ? ' (' + r.note + ')' : ''), f(r.moy), f(r.lente), f(r.pire) + ' ms', N[r.qualite]]) l.append(el('td', { textContent: x })); c.append(l); } tb.append(c);
    const z = el('textarea', { value: t, rows: 6, readOnly: true }); z.setAttribute('aria-label', 'Résultat à copier'); z.style.cssText = 'width:100%;margin-top:14px;font:14px monospace';
    const cp = el('button', { textContent: 'Copier le résultat', type: 'button' }); cp.onclick = async () => { z.select(); try { await navigator.clipboard.writeText(t); } catch { document.execCommand('copy'); } cp.textContent = 'Copié'; };
    const re = el('button', { textContent: 'Refaire l’essai', type: 'button' }); re.onclick = () => location.reload();
    d.append(tb, cp, re, z, el('p', { textContent: 'Rien n’est envoyé : copiez le résultat ou faites une photo de cet écran.' })); document.body.append(d);
  }
  const lancer = async () => {
    document.head.append(css); const d = el('div', { id: 'gf' }); d.append(el('h1', { textContent: 'GATL · essai de fluidité de la 3D' }), el('p', { textContent: `L’essai montre ${SCENES.length} scènes, dans les deux entreprises, pendant ${Math.max(1, Math.round(SCENES.length * (DUREE + 2) / 60))} minutes environ. Aucune donnée d’élève, aucun envoi.` }), el('p', { textContent: 'Avant de commencer : secteur débranché, autres onglets fermés, Chrome en plein écran. Ne touchez à rien pendant l’essai.' }));
    const b = el('button', { textContent: 'Chargement de l’entrepôt…', type: 'button', disabled: true, id: 'gf-go' }); d.append(b); document.body.append(d); requestAnimationFrame(boucle);
    for (let i = 0; i < 240 && !(window.__cel3d?.ready && window.cel3d); i++) await attendre(500);
    if (!window.__cel3d?.ready || !window.cel3d) { b.textContent = 'La 3D ne s’est pas ouverte sur cet appareil'; return; }
    window.__gfCharge = performance.now() - debut; b.textContent = 'Commencer l’essai'; b.disabled = false; b.onclick = mesurer;
  };
  document.body ? lancer() : addEventListener('DOMContentLoaded', lancer);
})();
