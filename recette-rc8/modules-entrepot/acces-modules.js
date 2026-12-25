'use strict';
/* Modules d'entrepôt : horaires élèves (8 h 30 – 18 h, du lundi au vendredi) et copie en cours.
   À charger juste avant ../horaires-eleves.js, qui interroge le serveur, masque la page et affiche le message.
   Ici : garder le travail en cours à la fermeture, et laisser passer le professeur dont la session est vérifiée. */
(() => {
  const racine = document.documentElement, ouvertA = () => racine.dataset.gatlStudentHours === 'open';

  /* Aperçu professeur : prof=1 suit de page en page. Seul, il ne donne aucun droit : horaires-eleves.js
     vérifie la session professeur auprès du serveur (cel_is_teacher). */
  const vientDuProf = () => { try { const r = new URL(document.referrer); return r.origin === location.origin && (r.searchParams.get('prof') === '1' || /\/(plateforme-professeur|test-professeur|suivi-classe|entrepot-v34-portail)\.html$/.test(r.pathname)); } catch { return false; } };
  if (new URLSearchParams(location.search).get('prof') === '1' || vientDuProf()) {
    const avecProf = u => { const x = new URL(u ?? location.href, location.href); x.searchParams.set('prof', '1'); return x.href; };
    const remplacer = history.replaceState.bind(history);
    history.replaceState = (etat, titre, u) => remplacer(etat, titre, avecProf(u));
    history.replaceState(history.state, '');
  }

  /* Fermeture pendant le travail : la page est masquée, pas rechargée. On valide d'abord la case en cours de saisie
     (certaines réponses ne s'enregistrent qu'en quittant la case), puis on met le minuteur d'épreuve en pause. */
  let ouvert = false, commence = false;
  new MutationObserver(() => {
    if (ouvertA() === ouvert) return;
    ouvert = ouvertA();
    if (ouvert) commence = true;
    else {
      const c = document.activeElement;
      if (c?.matches?.('input,textarea,select')) { c.blur(); }
      const pause = document.querySelector('.temps button'); if (pause?.textContent === 'Pause') pause.click();
      try { speechSynthesis.cancel(); } catch {}
    }
    dispatchEvent(new CustomEvent('gatl-acces', { detail: { ouvert } }));
    if (commence && !ouvert) rassurer();
  }).observe(racine, { attributes: true, attributeFilter: ['data-gatl-student-hours'] });

  // Professeur dont la session a expiré : on lui dit comment revenir, au lieu du seul message destiné aux élèves.
  const session = (() => { try { return !!localStorage.getItem('gatl-mode-test-prof'); } catch { return false; } })();
  if (session && new URLSearchParams(location.search).get('prof') === '1') new MutationObserver((_, o) => {
    const e = racine.dataset.gatlStudentHours; if (e === 'open') return o.disconnect(); if (e === 'waiting') return;
    const m = document.getElementById('gatl-hours-message'); if (!m || m.querySelector('[data-prof]')) return;
    const p = document.createElement('p'); p.dataset.prof = ''; p.textContent = 'Professeur : ta session n’a pas été reconnue. Connecte-toi au tableau de bord, puis rouvre ce module depuis là : il s’ouvre à toute heure.'; m.firstChild.after(p);
  }).observe(racine, { attributes: true, attributeFilter: ['data-gatl-student-hours'], childList: true, subtree: true });

  function rassurer() {
    const m = document.getElementById('gatl-hours-message'); if (!m) return;
    let p = m.querySelector('[data-copie]');
    if (!p) { p = document.createElement('p'); p.dataset.copie = ''; p.style.fontWeight = '700'; m.firstChild.after(p); }   // entre le titre et le texte des horaires
    // Magasin 3D : seules les missions terminées sont enregistrées ; la mission en cours vit dans l'onglet.
    p.textContent = /plateau-technique-3d/.test(location.pathname) ? 'Tes missions terminées sont gardées sur cet ordinateur. Pour reprendre la mission en cours, laisse cet onglet ouvert.' : 'Ton travail est gardé sur cet ordinateur. Tu le retrouveras ici, sur le même ordinateur, à la réouverture.';
  }
})();
