'use strict';
/* Texte venu d'ailleurs bloqué dans les réponses rédigées ou chiffrées de la page ; l'élève peut déplacer son propre texte.
   Réutilise integrite-reponses-direct.js, à charger avant. */
(() => {
  const vus = new WeakSet(); let avis = null, fin = 0;
  const dire = t => {
    if (!avis) { avis = document.createElement('p'); avis.setAttribute('role', 'status'); avis.style.cssText = 'position:fixed;left:50%;bottom:62px;transform:translateX(-50%);margin:0;padding:10px 16px;border-radius:10px;background:#102b48;color:#fff;font-weight:700;z-index:50;max-width:90vw'; document.body.append(avis); }
    avis.textContent = t; avis.hidden = false; clearTimeout(fin); fin = setTimeout(() => { avis.hidden = true; }, 4000);
  };
  const proteger = e => { const c = e.target; if (!c.matches?.('textarea,input[type=text]') || vus.has(c)) return; vus.add(c); window.GATLIntegrite?.protectResponse(c, { onNotice: dire }); };
  for (const type of ['focusin', 'pointerdown', 'dragenter']) document.addEventListener(type, proteger, true);
})();
