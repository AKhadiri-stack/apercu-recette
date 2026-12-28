/* Même contenu que integrite-reponses.js, chargeable aussi quand la page est ouverte par double-clic. */
(()=>{'use strict';
// Signaux des champs de réponse et de la visibilité de cette page uniquement.
// Texte de l'élève en cours de déplacement. Il reste dans la page : le presse-papiers n'est ni lu ni écrit.
let texteEleve = '';
function protectResponse(field, { onSignal, onNotice, isRestoring, threshold = 60, blockReplacement = false } = {}) {
  let previous = field.value || '';
  const block = event => {
    event.preventDefault();
    onSignal?.('paste_blocked');
    onNotice?.('Le collage est désactivé dans les zones de réponse.');
  };
  // Couper ou copier sa propre réponse, puis la coller dans une réponse : utile pour réorganiser un texte (élèves DYS).
  // Un texte venu d'ailleurs reste bloqué, puisque seul le texte pris dans ces champs peut être inséré.
  const remplacer = (texte, debut, fin) => {
    const place = field.maxLength > 0 ? field.maxLength - (field.value.length - (fin - debut)) : Infinity;
    field.setRangeText(texte.slice(0, Math.max(0, place)), debut, fin, 'end');
    previous = field.value;
    field.dispatchEvent(new Event('input', { bubbles: true }));
  };
  const ouvert = () => !field.disabled && !field.readOnly && field.selectionStart !== null;
  for (const type of ['copy', 'cut']) field.addEventListener(type, event => {
    event.preventDefault();
    if (!ouvert() || field.selectionStart === field.selectionEnd) return;
    texteEleve = field.value.slice(field.selectionStart, field.selectionEnd);
    if (type === 'cut') remplacer('', field.selectionStart, field.selectionEnd);
  });
  field.addEventListener('paste', event => {
    if (!texteEleve || !ouvert()) return block(event);
    event.preventDefault();
    event.texteEleve = true;
    remplacer(texteEleve, field.selectionStart, field.selectionEnd);
    onNotice?.('Ton texte est déplacé. Un texte copié ailleurs reste bloqué.');
  });
  field.addEventListener('drop', block);
  field.addEventListener('contextmenu', event => event.preventDefault());
  field.addEventListener('beforeinput', event => {
    if (/^insertFrom(Paste|Drop)/.test(event.inputType || '') ||
        (blockReplacement && event.inputType === 'insertReplacementText')) block(event);
  });
  field.addEventListener('input', event => {
    const next = field.value || '';
    let start = 0, oldEnd = previous.length, newEnd = next.length;
    while (start < oldEnd && start < newEnd && previous[start] === next[start]) start++;
    while (oldEnd > start && newEnd > start && previous[oldEnd - 1] === next[newEnd - 1]) { oldEnd--; newEnd--; }
    previous = next;
    const added = newEnd - start;
    if (!isRestoring?.() && !event.isComposing && event.inputType !== 'insertCompositionText' && added >= threshold) {
      onSignal?.('bulk_insert', added);
    }
  });
  return () => { previous = field.value || ''; };
}

function observeTab({ active, onExit, onReturn, target = document, clock = Date.now }) {
  let hiddenAt = null;
  const settle = () => {
    if (hiddenAt === null) return;
    const duration = Math.max(0, clock() - hiddenAt);
    hiddenAt = null;
    onReturn(duration);
  };
  const changed = () => {
    if (target.visibilityState !== 'hidden') return settle();
    if (hiddenAt !== null || !active()) return;
    hiddenAt = clock();
    onExit();
  };
  target.addEventListener('visibilitychange', changed);
  return settle;
}

window.GATLIntegrite={protectResponse,observeTab};})();
