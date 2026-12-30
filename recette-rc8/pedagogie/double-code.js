'use strict';
/* Second code du compte professeur (application d'authentification, facultatif).
   À charger avant la page : après un mot de passe accepté, si le compte possède un appareil enregistré, le code à six chiffres est demandé.
   La page de connexion reçoit alors la session complète. Sans appareil enregistré, rien ne change.
   La protection réelle est dans la base (gatl__double_code_ok) : sans second code, la session n'ouvre aucun droit professeur. */
(() => {
  if (window.GATLDoubleCode) return;
  const AUTH = 'https://bknuhbaitmtmtvkfeyxf.supabase.co/auth/v1/', CLE = 'sb_publishable_vu4hGF4zOuoVznb37djYMQ_IVRzmro0';
  const vraiFetch = window.fetch.bind(window);
  async function appel(chemin, methode, jeton, corps) {
    const r = await vraiFetch(AUTH + chemin, { method: methode, cache: 'no-store', signal: AbortSignal.timeout(12000), headers: { apikey: CLE, Authorization: 'Bearer ' + jeton, 'Content-Type': 'application/json' }, ...(corps ? { body: JSON.stringify(corps) } : {}) });
    const d = await r.json().catch(() => null);
    if (!r.ok) throw Object.assign(Error(d?.msg || d?.message || 'HTTP ' + r.status), { statut: r.status, code: d?.error_code || d?.code || '' });
    return d;
  }
  const appareils = u => (u?.factors || []).filter(f => f.status === 'verified' && f.factor_type === 'totp');
  const expliquer = e => e.statut === 429 ? 'Trop d’essais. Attends quelques minutes.'
    : /verification_failed|challenge_expired/.test(e.code) || e.statut === 422 || e.statut === 400 ? 'Code refusé. Attends le code suivant dans ton application, puis réessaie.'
    : e.statut === 401 || e.statut === 403 ? 'Ta session est terminée. Recommence la connexion.' : 'Connexion indisponible. Réessaie.';
  async function valider(jeton, id, code) {
    const defi = await appel(`factors/${encodeURIComponent(id)}/challenge`, 'POST', jeton, {});
    return appel(`factors/${encodeURIComponent(id)}/verify`, 'POST', jeton, { challenge_id: defi.id, code });
  }
  /* Demande le code dans une fenêtre. Rend la session complète, ou null si l'on annule. */
  function demander(jeton, liste, titre = 'Second code') {
    return new Promise(fin => {
      const el = (t, x) => { const e = document.createElement(t); if (x != null) e.textContent = x; return e; };
      const d = el('dialog'), f = el('form'), h = el('h2', titre), l = el('label', 'Code à six chiffres de ton application'), i = el('input'), m = el('p', ''), b = el('div'), ok = el('button', 'Valider'), non = el('button', 'Annuler');
      d.id = 'gatl-double-code'; d.setAttribute('aria-labelledby', 'gatl-dc-titre'); h.id = 'gatl-dc-titre';
      d.style.cssText = 'width:min(25rem,calc(100vw - 2rem));box-sizing:border-box;border:1px solid #c9d6e2;border-radius:14px;padding:1.4rem;color:#12304a;background:#fff;font:1rem/1.5 system-ui,sans-serif';
      h.style.cssText = 'margin:0 0 .8rem;font-size:1.3rem;color:#12304a'; l.style.cssText = 'display:block;font-weight:600;color:#12304a';
      i.inputMode = 'numeric'; i.autocomplete = 'one-time-code'; i.maxLength = 7; i.required = true; i.style.cssText = 'display:block;width:100%;box-sizing:border-box;margin:.4rem 0;padding:.6rem;border:1px solid #6d8299;border-radius:8px;font:600 1.4rem/1.2 ui-monospace,monospace;letter-spacing:.2em;color:#12304a;background:#fff';
      l.append(i); m.setAttribute('role', 'alert'); m.style.cssText = 'min-height:1.5em;margin:.3rem 0;color:#9b1c31';
      const s = el('select'); s.style.cssText = 'display:block;width:100%;box-sizing:border-box;margin:.4rem 0 .8rem;padding:.5rem;font:inherit'; for (const a of liste) s.add(new Option(a.friendly_name || 'Appareil', a.id));
      const ls = el('label', 'Appareil utilisé'); ls.style.cssText = l.style.cssText; ls.append(s); ls.hidden = liste.length < 2; if (ls.hidden) ls.style.display = 'none';
      b.style.cssText = 'display:flex;gap:.6rem;flex-wrap:wrap'; for (const x of [ok, non]) x.style.cssText = 'font:600 1rem system-ui;padding:.6rem 1.1rem;border-radius:9px;cursor:pointer;border:1px solid #17438a'; ok.style.background = '#17438a'; ok.style.color = '#fff'; non.type = 'button'; non.style.background = '#fff'; non.style.color = '#17438a';
      b.append(ok, non); f.append(h, ls, l, m, b); d.append(f); document.body.append(d);
      let occupe = false; const clore = v => { d.close(); d.remove(); fin(v); };
      non.onclick = () => { if (!occupe) clore(null); }; d.addEventListener('cancel', e => { e.preventDefault(); if (!occupe) clore(null); });
      f.onsubmit = async e => {
        e.preventDefault(); if (occupe) return; const code = i.value.replace(/\s/g, ''); if (!/^\d{6}$/.test(code)) { m.textContent = 'Saisis les six chiffres.'; return; }
        occupe = ok.disabled = non.disabled = true; m.textContent = '';
        try { const n = await valider(jeton, s.value, code); if (!n?.access_token) throw Error('réponse inattendue'); clore(n); }
        catch (x) { occupe = ok.disabled = non.disabled = false; m.textContent = expliquer(x); i.value = ''; i.focus(); }
      };
      d.showModal(); i.focus();
    });
  }
  window.GATLDoubleCode = { appel, appareils, valider, demander, expliquer };

  window.fetch = async (entree, options) => {
    const r = await vraiFetch(entree, options), adresse = entree instanceof Request ? entree.url : String(entree);
    if (!r.ok || !adresse.startsWith(AUTH + 'token') || !adresse.includes('grant_type=password')) return r;
    const session = await r.clone().json().catch(() => null); if (!session?.access_token) return r;
    let utilisateur = session.user;
    if (!utilisateur?.factors) try { utilisateur = await appel('user', 'GET', session.access_token); } catch { /* la base refusera si un second code manque */ }
    const liste = appareils(utilisateur); if (!liste.length) return r;
    const complete = await demander(session.access_token, liste);
    if (complete) return new Response(JSON.stringify(complete), { status: 200, headers: { 'Content-Type': 'application/json' } });
    appel('logout?scope=local', 'POST', session.access_token, {}).catch(() => {});
    return new Response(JSON.stringify({ code: 'DOUBLE_CODE_ANNULE', message: 'Le second code n’a pas été validé.' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
  };
})();
