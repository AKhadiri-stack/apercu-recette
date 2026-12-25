'use strict';
/* RC9 � Envoi au serveur des r�sultats des modules d'entra�nement (gatl-dev).
   Chaque module enregistre d�j� sa note sous la cl� � gatl-modules:<module> � ({ note sur 20, serie, date }) ;
   le plan de tourn�e l'enregistre mission par mission (� gatl-tournee:res:m1 � . m4).
   Ce script intercepte ces enregistrements et les transmet sous le code de l'�l�ve (gatl_module_submit) :
   le professeur les retrouve dans le Bilan CPro, le portfolio de l'�l�ve et l'historique.
   Sans session �l�ve (ordinateur personnel, aper�u professeur), tout reste local, comme avant.
   � charger avant le script du module. */
(() => {
  if (window.GATLModules) return;
  const API = 'https://bknuhbaitmtmtvkfeyxf.supabase.co', KEY = 'sb_publishable_vu4hGF4zOuoVznb37djYMQ_IVRzmro0';
  const token = () => { try { return sessionStorage.getItem('gatl-plateforme-eleve'); } catch { return null; } };
  const set = localStorage.setItem.bind(localStorage), get = localStorage.getItem.bind(localStorage);
  let bandeau = null;
  function signal(t, ok = true) {
    if (!document.body) return addEventListener('DOMContentLoaded', () => signal(t, ok), { once: true });
    bandeau ||= Object.assign(document.createElement('div'), { role: 'status' });
    bandeau.style.cssText = `position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:2147483600;max-width:min(560px,92vw);padding:10px 16px;border-radius:12px;font:600 14px/1.35 system-ui,sans-serif;box-shadow:0 6px 20px #0003;color:#fff;background:${ok ? '#1f8a52' : '#a35b00'}`;
    bandeau.textContent = t; document.body.append(bandeau); clearTimeout(bandeau.t); bandeau.t = setTimeout(() => bandeau.remove(), 6000);
  }
  // RC9 lot 4 � File d'attente : chaque r�sultat re�oit un identifiant unique, attend dans le navigateur jusqu'� l'accus� de
  // r�ception du serveur, et repart automatiquement (chargement de page, retour du r�seau, toutes les minutes).
  // Il est rattach� � l'�l�ve qui l'a obtenu : sur un poste partag�, il n'est jamais envoy� sous le code d'un autre �l�ve.
  const FILE = 'gatl-modules-file-envoi', MAX_AGE = 30 * 24 * 3600e3;
  const lireFile = () => { try { return JSON.parse(get(FILE) || '[]') || []; } catch { return []; } };
  const ecrireFile = L => { try { set(FILE, JSON.stringify(L.slice(-200))); } catch {} };
  const uid = () => (crypto.randomUUID?.() || (Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10)));
  async function rpc(nom, args) {
    const r = await fetch(API + '/rest/v1/rpc/' + nom, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, cache: 'no-store', body: JSON.stringify(args) });
    const d = await r.json().catch(() => null); if (!r.ok) { const e = Error(d?.message || 'serveur'); e.code = d?.code; e.http = r.status; throw e; } return d;
  }
  const moi = {};
  async function eleveDe(t) { if (!t) return null; if (moi[t]) return moi[t]; try { const d = await rpc('cel_student_me', { p_token: t }); return moi[t] = d?.student?.id || null; } catch { return null; } }
  async function envoyerUn(item, t) {
    const args = { p_token: t, p_module: item.module, p_score: item.note, p_max: 20, p_detail: item.detail || {} };
    try { return await rpc('gatl_module_submit', { ...args, p_client_id: item.id }); }
    catch (e) { if (e.http === 404 || /p_client_id|function/i.test(e.message)) return rpc('gatl_module_submit', args); throw e; } // serveur sans la migration 11
  }
  let enCours = false;
  async function vider(silencieux = true) {
    if (enCours) return; enCours = true;
    try {
      let L = lireFile().filter(x => Date.now() - x.cree < MAX_AGE); if (!L.length) return;
      const t = token(), courant = await eleveDe(t);
      for (const item of [...L]) {
        const jeton = item.token === t ? t : (courant && courant === item.eleve ? t : item.token); // m�me �l�ve reconnect� : nouveau jeton
        if (!jeton || (item.apres && item.apres > Date.now())) continue;
        try {
          const d = await envoyerUn(item, jeton);
          if (d?.doublon) { item.apres = Date.now() + 25000; ecrireFile(L); setTimeout(() => vider(true), 26000); continue; } // serveur sans migration 11 : refus � trop rapproch� �, on r�essaie
          L = L.filter(x => x.id !== item.id); ecrireFile(L);
          if (!silencieux || !d?.deja) signal('V R�sultat re�u par le serveur : ' + String(d.note ?? item.note).replace('.', ',') + ' / 20' + (d.tentative ? ' (tentative ' + d.tentative + ')' : '') + (L.length ? ' � ' + L.length + ' envoi(s) encore en attente' : ''));
        } catch (e) {
          const m = String(e.message || '');
          if (/MODULE_INCONNU|NOTE_INVALIDE|DETAIL_INVALIDE|IDENTIFIANT_INVALIDE/.test(m)) { L = L.filter(x => x.id !== item.id); ecrireFile(L); signal('R�sultat refus� par le serveur (' + m + ').', false); continue; }
          item.essais = (item.essais || 0) + 1; item.erreur = m.slice(0, 60); ecrireFile(L);
          if (!silencieux) signal(/ACCES_ELEVES_FERME/.test(m) ? 'Hors des horaires d'ouverture : ton r�sultat est gard� et repartira automatiquement.' : /SESSION/.test(m) ? 'Session expir�e : reconnecte-toi au portail, ton r�sultat repartira automatiquement.' : 'Pas de r�seau : ton r�sultat est gard� et repartira automatiquement.', false);
          if (!/SESSION/.test(m)) break;                                     // r�seau ou horaires : on r�essaiera plus tard
        }
      }
    } finally { enCours = false; }
  }
  async function envoyer(module, note, detail) {
    const t = token();
    if (!t) { signal('R�sultat enregistr� sur cet ordinateur. Connecte-toi au portail �l�ves pour que ton professeur le re�oive.', false); return; }
    const item = { id: uid(), module, note: Math.max(0, Math.min(20, note)), detail: detail || {}, token: t, eleve: await eleveDe(t), cree: Date.now() };
    const L = lireFile(); if (L.some(x => x.module === module && x.note === item.note && Date.now() - x.cree < 20000)) return; // m�me r�sultat �crit deux fois de suite
    L.push(item); ecrireFile(L); await vider(false);
  }
  addEventListener('online', () => vider(false)); setInterval(() => { if (lireFile().length) vider(true); }, 60000);
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', () => vider(true), { once: true }); else vider(true);
  const lire = v => { try { return JSON.parse(v); } catch { return null; } };
  const MODULES = new Set(['plateau-visite', 'plateau', 'risques', 'reception', 'adressage', 'stocks', 'inventaire', 'palettisation', 'emballage', 'picking', 'plaque', 'chargement', 'cmr', 'incoterms', 'modes', 'tournee', 'conduite', 'cout', 'indicateurs', 'quiz']);
  localStorage.setItem = function (k, v) {
    const r = set(k, v);
    try {
      if (typeof k === 'string' && MODULES.has(k.slice(13)) && k.startsWith('gatl-modules:')) {
        const o = lire(v); if (o && typeof o.note === 'number') envoyer(k.slice(13), o.note, { serie: o.serie ?? null, date: o.date ?? null });
      } else if (typeof k === 'string' && /^gatl-tournee:res:m[1-4]$/.test(k)) {
        // m�me calcul que la page Bilan : moyenne des missions r�alis�es, ramen�e sur 20
        const L = ['m1', 'm2', 'm3', 'm4'].map(m => lire(get('gatl-tournee:res:' + m))).filter(x => x && typeof x.auto === 'number');
        if (L.length) envoyer('tournee', Math.round(L.reduce((s, x) => s + x.auto, 0) / L.length / 16 * 20 * 2) / 2, { missions: L.length + '/4' });
      }
    } catch {}
    return r;
  };
  window.GATLModules = { envoyer, vider, get enAttente() { return lireFile().length; }, get connecte() { return !!token(); } };
})();

