'use strict';
/* Mode « Tester la plateforme » (espace professeur) : isolation des essais.
   Actif seulement dans l'onglet ouvert par tester-plateforme.html (repère « gatl-tester » de cet onglet). Ailleurs : aucun effet.
   1. Serveur : seules des lectures sont permises. Tout envoi (copie, note, résultat, journal, connexion) est refusé avant de partir.
   2. Navigateur : ce que les exercices veulent garder reste dans l'onglet d'essai ; le stockage habituel n'est pas modifié.
   Ce repère n'ouvre aucun droit : il ne fait que retirer des possibilités. À charger en premier dans la page. */
(() => {
  let essai = null; try { essai = JSON.parse(sessionStorage.getItem('gatl-tester') || 'null'); } catch {}
  if (!essai || window.GATL_TESTER) return;
  window.GATL_TESTER = { ...essai, refus: [] };
  const LECTURES = new Set(['gatl_student_hours', 'gatl_platform_status', 'cel_is_teacher', 'cel_catalog', 'cel_get_mission']);
  const permis = (adresse, methode) => {
    let u; try { u = new URL(adresse, document.baseURI); } catch { return true; }
    if (!/(^|\.)supabase\.(co|in|net)$/.test(u.hostname)) return ['GET', 'HEAD'].includes(methode) || u.origin === location.origin;
    if (u.pathname === '/auth/v1/user' && methode === 'GET') return true;              // vérifie la session professeur, ne change rien
    const f = u.pathname.match(/^\/rest\/v1\/rpc\/([a-z0-9_]+)$/i); return !!f && LECTURES.has(f[1]);
  };
  const refuser = u => { window.GATL_TESTER.refus.push(String(u).split('?')[0].split('/').pop()); };
  const vraiFetch = window.fetch.bind(window);
  window.fetch = (entree, options) => {
    const adresse = entree instanceof Request ? entree.url : String(entree), methode = String(options?.method || (entree instanceof Request ? entree.method : 'GET')).toUpperCase();
    if (/^(data|blob):/i.test(adresse) || permis(adresse, methode)) return vraiFetch(entree, options);
    refuser(adresse);
    return Promise.resolve(new Response(JSON.stringify({ code: 'MODE_TEST', message: 'MODE_TEST' }), { status: 403, headers: { 'Content-Type': 'application/json' } }));
  };
  const ouvrirXhr = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (methode, adresse, ...suite) { if (!permis(adresse, String(methode).toUpperCase())) { refuser(adresse); throw new DOMException('MODE_TEST', 'SecurityError'); } return ouvrirXhr.call(this, methode, adresse, ...suite); };
  try { Navigator.prototype.sendBeacon = adresse => { refuser(adresse); return true; }; } catch {}

  // Stockage : les écritures destinées à localStorage vont dans l'onglet d'essai ; les lectures y regardent d'abord.
  const P = Storage.prototype, lire = P.getItem, ecrire = P.setItem, oter = P.removeItem, vider = P.clear, durable = window.localStorage, onglet = window.sessionStorage, V = 'gatl-tester:v:', X = 'gatl-tester:x:';
  P.getItem = function (k) { if (this !== durable) return lire.call(this, k); const v = lire.call(onglet, V + k); return v !== null ? v : lire.call(onglet, X + k) !== null ? null : lire.call(durable, k); };
  P.setItem = function (k, v) { if (this !== durable) return ecrire.call(this, k, v); oter.call(onglet, X + k); ecrire.call(onglet, V + k, v); };
  P.removeItem = function (k) { if (this !== durable) return oter.call(this, k); oter.call(onglet, V + k); ecrire.call(onglet, X + k, '1'); };
  P.clear = function () { if (this !== durable) return vider.call(this); for (const k of Object.keys(onglet)) if (k.startsWith(V)) oter.call(onglet, k); };

  // Une fenêtre ouverte depuis un essai reste elle aussi en mode test ; « Fermer » ramène au catalogue.
  document.addEventListener('click', e => { const a = e.target.closest?.('a[target=_blank]'); if (a && a.origin === location.origin) a.rel = 'opener'; }, true);
  const vraiOpen = window.open.bind(window);
  window.open = (u, nom, options) => vraiOpen(u, nom, String(options || '').replace(/noopener|noreferrer/g, '').replace(/^[,\s]+|[,\s]+$/g, '') || undefined);
  if (parent !== window) window.close = () => parent.postMessage({ gatlTester: 'retour' }, location.origin);
})();
