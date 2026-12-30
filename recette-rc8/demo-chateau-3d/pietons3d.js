// Sécurité de circulation des piétons dans les deux entrepôts 3D (Château d'Épluches et Noroît).
// Module indépendant de la RC9 : chargé par essai-pietons.html, qui ne modifie aucun fichier existant.
// Les pénalités sont des propositions : la note calculée par le serveur n'est jamais modifiée.
import { ACT } from '@cel/js/bareme3d.js';

// ------------------------------------------------------------------ 1. zones, par fonction réelle (repère du monde)
const rect = (type, x0, x1, z0, z1, extra) => ({ type, x0, x1, z0, z1, ...extra });
const CX = 25, CZ = 4, NX = 395; // centres des entrepôts : Château (25, 4), Noroît (395, 140)
const c = (type, x0, x1, z0, z1, extra) => rect(type, CX + x0, CX + x1, CZ + z0, CZ + z1, extra);
// Passages peints par ce module : là où une voie d'engins n'avait aucune traversée. axe : sens de marche du piéton.
const NOUVEAUX_CEL = [c('traversee', 22.5, 24.5, 0.6, 9.4, { axe: 'z' }), c('traversee', 13.4, 18, -1.65, -0.15, { axe: 'x' }), c('traversee', 13.4, 18, -8.05, -6.55, { axe: 'x' })];
const cxAllees = (() => { // milieu des six allées de Noroît, mêmes cotes que le rayonnage
  const R = [365.4, 370.4, 371.6, 376.6, 377.8, 382.8, 384, 389, 390.2, 395.2, 396.4, 401.4].map((x, i) => x + 0.4 * Math.ceil(i / 2)), L = [];
  for (let i = 0; i < R.length; i += 2) L.push((R[i] + R[i + 1]) / 2); return L; })();
const NOUVEAUX_NOR = cxAllees.map(x => rect('traversee', x - 0.8, x + 0.8, 130, 133.6, { axe: 'z' }));
export const SITES = [
  { id: 'CEL', nom: 'Château d’Épluches', x0: CX - 32, x1: CX + 32, z0: CZ - 19, z1: CZ + 19, nouveaux: NOUVEAUX_CEL,
    liens: [c('traversee', -26.2, -24.9, 7.25, 9.4)],
    zones: [ // la première zone qui contient le point l'emporte
      c('cheminement', -32, -29.6, -19, 19),
      ...[-14.3, -7.3, 8].map(z => c('traversee', -29.6, -25.9, z - 0.75, z + 0.75)), c('traversee', -26.2, -24.9, 7.25, 9.4),
      c('traversee', -1.15, 1.15, 0.6, 9.4), ...NOUVEAUX_CEL,
      c('engins', -29.6, -26.2, -19, 0.6), c('engins', -29.6, 32, 0.6, 9.4), c('engins', 13.4, 18, -9, 0.6),
      c('quai', -29.6, 32, 9.4, 19), c('stockage', -26.2, 13.4, -19, 0.6), c('stockage', 13.4, 20.5, -19, -9), c('preparation', 18, 32, -19, 0.6)] },
  { id: 'NOR', nom: 'Noroît Distribution', x0: NX - 32, x1: NX + 32, z0: 121, z1: 159, nouveaux: NOUVEAUX_NOR,
    liens: [rect('traversee', 420.5, 421.9, 130, 131.3)],
    zones: [
      rect('cheminement', 424.6, 427, 121, 159),
      rect('traversee', 420.5, 424.6, 131.25, 132.75), rect('traversee', 420.5, 421.9, 130, 131.3), rect('traversee', 418.4, 424.6, 141.25, 142.75),
      rect('traversee', 405, 407, 130, 133.6), ...NOUVEAUX_NOR,
      rect('engins', 363, 424.6, 130, 133.6), rect('engins', 418.9, 424.6, 133.6, 147),
      rect('quai', 363, 424.6, 121, 130), rect('stockage', 363, 404.5, 133.6, 159), rect('preparation', 404.5, 424.6, 133.6, 159)] },
];
const dans = (r, x, z) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
export const siteDe = (x, z) => SITES.find(s => dans(s, x, z)) || null;
export function zoneDe(x, z) { const s = siteDe(x, z); return s ? (s.zones.find(r => dans(r, x, z))?.type || 'autre') : 'dehors'; }

// Coût de marche pour le calcul des trajets : une voie d'engins coûte douze fois plus cher qu'un passage.
export const COUT_ENGINS = 12;
export const coutPieton = (x, z) => (zoneDe(x, z) === 'engins' ? COUT_ENGINS : 1);
export function expositionSegment(a, b) { // mètres parcourus sur une voie d'engins, hors passage
  if (!SITES.some(s => Math.max(a.x, b.x) >= s.x0 && Math.min(a.x, b.x) <= s.x1 && Math.max(a.z, b.z) >= s.z0 && Math.min(a.z, b.z) <= s.z1)) return 0;
  const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.ceil(d / 0.2)); let k = 0;
  for (let i = 0; i <= n; i++) if (zoneDe(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n) === 'engins') k++;
  return k / (n + 1) * d;
}

// ------------------------------------------------------------------ 2. barème, réglable par le professeur
export const REGLAGE = [
  { k: 'tolerance', nom: 'Tolérance avant avertissement (secondes)', def: 1.5, min: 0.5, max: 5, pas: 0.5 },
  { k: 'maintien', nom: 'Temps laissé après l’avertissement (secondes)', def: 4, min: 1, max: 15, pas: 0.5 },
  { k: 'pMaintien', nom: 'Maintien hors du passage (points)', def: 0.5, min: 0, max: 5, pas: 0.5 },
  { k: 'pRecidive', nom: 'Récidive (points)', def: 1, min: 0, max: 5, pas: 0.5 },
  { k: 'pDanger', nom: 'Traversée dangereuse devant un engin (points)', def: 2, min: 0, max: 10, pas: 0.5 },
  { k: 'pCollision', nom: 'Collision avec un engin (points)', def: 2, min: 0, max: 20, pas: 0.5 },
  { k: 'plafond', nom: 'Plafond des pénalités (% de la note maximale)', def: 20, min: 0, max: 100, pas: 5 },
];
export const reglageDefaut = () => Object.fromEntries(REGLAGE.map(r => [r.k, r.def]));
export function lireReglage(texte) { // « 1.5,4,0.5,1,2,2,20 » ; toute valeur absente ou hors limites reprend la valeur par défaut
  const v = String(texte ?? '').split(',');
  return Object.fromEntries(REGLAGE.map((r, i) => { const n = v[i] === undefined || v[i].trim() === '' ? NaN : Number(v[i]); return [r.k, Number.isFinite(n) && n >= r.min && n <= r.max ? n : r.def]; }));
}
export const ecrireReglage = r => REGLAGE.map(x => r[x.k]).join(',');

export const MESSAGES = { passage: 'Utilise le passage piéton.', engins: 'Attention : circulation d’engins.', traverse: 'Traverse au passage protégé.', penalite: p => `Infraction de sécurité : −${fr(p)} pt.` };
const fr = n => String(Math.round(n * 100) / 100).replace('.', ',');
const LIBELLES = { avertissement: 'Avertissement', maintien: 'Maintien hors du passage', recidive: 'Récidive hors du passage', danger: 'Traversée dangereuse devant un engin', proximite: 'Engin trop proche', collision: 'Collision avec un engin' };
// Compétences existantes du référentiel (data/competences-mlog.json) : les libellés sont lus dans l'application.
const COMPETENCES = ['C1.2.2', 'C1.2.3'];
const CLE_REGLAGE = 'cel:3d:pietons-reglage', CLE_BILANS = 'cel:3d:pietons-bilans';

// ------------------------------------------------------------------ 3. installation dans la scène
export function installPietons(ctx) {
  const { THREE, scene, player, params, game, S, navigation, npcs = [], forklifts = [], norForks = [], setPaused } = ctx;
  let texte = params.get('pietons'); try { if (texte) sessionStorage.setItem(CLE_REGLAGE, texte); else texte = sessionStorage.getItem(CLE_REGLAGE); } catch {}
  let R = lireReglage(texte);
  const noms = {}; ctx.competences?.then?.(d => { for (const b of d?.blocs || []) for (const k of b.competences || []) for (const s of k.subs || []) if (COMPETENCES.includes(s.code)) noms[s.code] = s.title; }).catch(() => {});

  // --- marquages : un seul objet par site pour les nouveaux passages, un autre pour les liaisons vertes
  const plan = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), pose = new THREE.Matrix4();
  const peindre = (L, couleur, y) => { const m = new THREE.InstancedMesh(plan, new THREE.MeshStandardMaterial({ color: couleur, roughness: 0.6 }), L.length);
    L.forEach((b, i) => m.setMatrixAt(i, pose.makeScale(b.w, 1, b.d).setPosition(b.x, y, b.z))); m.receiveShadow = true; m.computeBoundingSphere(); m.name = 'passages-pietons'; scene.add(m); return m; };
  for (const s of SITES) { const bandes = [];
    for (const r of s.nouveaux) { const enZ = r.axe === 'z', L = enZ ? r.z1 - r.z0 : r.x1 - r.x0, n = Math.max(3, Math.round(L / 0.9));
      for (let i = 0; i < n; i++) { const p = (i + 0.5) * L / n; bandes.push(enZ ? { x: (r.x0 + r.x1) / 2, z: r.z0 + p, w: r.x1 - r.x0, d: 0.45 } : { x: r.x0 + p, z: (r.z0 + r.z1) / 2, w: 0.45, d: r.z1 - r.z0 }); } }
    peindre(bandes, '#ffffff', 0.043); peindre(s.liens.map(r => ({ x: (r.x0 + r.x1) / 2, z: (r.z0 + r.z1) / 2, w: r.x1 - r.x0, d: r.z1 - r.z0 })), '#2f9e5b', 0.038); }

  // --- salariés postés sur une voie d'engins : décalés vers le premier emplacement sûr et libre
  const w3 = new THREE.Vector3(), deplaces = [];
  const libre = (x, z) => { const p = navigation.freeNear({ x, z }); return p && Math.hypot(p.x - x, p.z - z) < 0.01; };
  // à l'écart : ni au bord d'une voie, ni au débouché d'un passage, pour ne barrer la route à personne
  const aLEcart = (x, z) => [0, 1, 2, 3, 4, 5, 6, 7].every(k => !['engins', 'traversee', 'cheminement'].includes(zoneDe(x + Math.cos(k * Math.PI / 4) * 1.4, z + Math.sin(k * Math.PI / 4) * 1.4)));
  for (const n of npcs) { n.h.g.getWorldPosition(w3); const x = w3.x, z = w3.z; if (w3.y > 0.5 || !['engins', 'traversee'].includes(zoneDe(x, z))) continue;
    let but = null; for (let d = 0.5; d < 9 && !but; d += 0.5) for (let a = 0; a < 16 && !but; a++) { const px = x + Math.cos(a * Math.PI / 8) * d, pz = z + Math.sin(a * Math.PI / 8) * d;
      if (['quai', 'preparation', 'stockage'].includes(zoneDe(px, pz)) && aLEcart(px, pz) && libre(px, pz)) but = { x: px, z: pz }; }
    if (!but) continue; const p = n.h.g.parent.worldToLocal(new THREE.Vector3(but.x, w3.y, but.z)); n.h.g.position.set(p.x, n.h.g.position.y, p.z); deplaces.push({ de: [x, z], a: [but.x, but.z] }); }

  // --- engins en mouvement : vitesse et sens réels, mesurés sur la position
  const engins = [...forklifts.map(f => ({ f, g: f.g, yaw: () => f.yaw, site: 'CEL' })), ...norForks.map(f => ({ f, g: f.e.g, yaw: () => f.yaw, site: 'NOR' }))].map(e => ({ ...e, px: e.g.position.x, pz: e.g.position.z, v: 0, dx: 0, dz: 0, depuis: 9 }));
  function mesurerEngins(dt) { for (const e of engins) { const p = e.g.position, mx = p.x - e.px, mz = p.z - e.pz, d = Math.hypot(mx, mz); e.px = p.x; e.pz = p.z; e.depuis += dt;
    if (!e.g.visible || d > 1.5) { e.v = 0; e.depuis = 9; continue; } e.v = d / Math.max(dt, 0.004); if (e.v > 0.15) { e.depuis = 0; e.dx = mx / d; e.dz = mz / d; } } }
  const actif = e => e.g.visible && e.depuis < 0.4;
  const contact = (e, x, z) => { const p = e.g.position, s = Math.sin(e.yaw()), co = Math.cos(e.yaw()), X = x - p.x, Z = z - p.z, av = X * s + Z * co - 0.6, lat = X * co - Z * s; return Math.hypot(Math.max(0, Math.abs(av) - 1.75), Math.max(0, Math.abs(lat) - 0.68)); };
  const devant = (e, x, z, long = Math.max(5.5, e.v * 3)) => { const p = e.g.position, X = x - p.x, Z = z - p.z, av = X * e.dx + Z * e.dz, lat = Math.abs(X * e.dz - Z * e.dx); return av > 0 && av < long && lat < 1.3; };

  // --- personnages : attendre au bord de la voie, choisir une destination hors des voies d'engins
  const BUTS_CEL = [[-5.6, -9], [-5.6, 10], [11, 19.5], [33, 20.5], [48, 0], [20, 2.7]];
  function butMarcheur(w, points) {
    const L = !w.nor && w.rang % 2 ? BUTS_CEL : points;
    for (let i = 0; i < 8; i++) { const [x, z] = L[Math.floor(Math.random() * L.length)], e = L === BUTS_CEL ? 0.6 : 2, p = navigation.freeNear({ x: x + (Math.random() - 0.5) * 2 * e, z: z + (Math.random() - 0.5) * 2 * e }); if (p && !['engins', 'traversee'].includes(zoneDe(p.x, p.z))) return p; }
    return null; }
  function attendre(p, ux, uz, h) { // vrai : un engin arrive, le personnage reste au bord
    const ici = zoneDe(p.x, p.z), ax = p.x + ux * 0.9, az = p.z + uz * 0.9, la = zoneDe(ax, az), voie = z => z === 'engins' || z === 'traversee';
    if (voie(ici) || !voie(la)) { h.attenteEngin = 0; return false; }
    const vient = engins.some(e => actif(e) && (devant(e, ax + ux, az + uz, 7) || Math.hypot(e.g.position.x - ax, e.g.position.z - az) < 3.2));
    h.attenteEngin = vient ? (h.attenteEngin || 0) + 0.016 : 0; return vient && h.attenteEngin < 8; }

  // --- message court, lu par les lecteurs d'écran
  const el = document.createElement('div'); el.id = 'pietons-msg'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); el.hidden = true;
  const css = document.createElement('style'); css.textContent = `#pietons-msg{position:fixed;left:50%;top:84px;transform:translateX(-50%);z-index:30;max-width:min(92vw,440px);padding:10px 16px;border-radius:10px;font:700 1.05rem/1.3 Segoe UI,Arial,sans-serif;background:#ffd21f;color:#1d242b;border:2px solid #1d242b;text-align:center;pointer-events:none}#pietons-msg.grave{background:#b42318;color:#fff;border-color:#fff}
    #pietons-arret{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:rgba(20,10,8,.72);font-family:Segoe UI,Arial,sans-serif}#pietons-arret>div,#pietons-bilan{background:#fff;color:#1d242b;border-radius:14px;padding:18px 20px;max-width:min(92vw,460px);max-height:86vh;overflow:auto}#pietons-arret h2{margin:0 0 8px;color:#b42318}#pietons-bilan{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:55;box-shadow:0 10px 40px rgba(0,0,0,.35);font-family:Segoe UI,Arial,sans-serif}#pietons-arret[hidden],#pietons-bilan[hidden],#pietons-msg[hidden]{display:none}`;
  document.head.append(css); document.body.append(el); let msgT = 0;
  function dire(t, grave = false) { el.textContent = t; el.classList.toggle('grave', grave); el.hidden = false; msgT = grave ? 4 : 3; }

  // --- déroulé d'une mission (ou de la circulation libre, sans point)
  const vide = (id = null, titre = 'Circulation libre', max = 0) => ({ id, titre, max, passage: 0, hors: 0, autorise: 0, temps: 0, avert: 0, infr: 0, danger: 0, coll: 0, brut: 0, ev: [], evenements: 0 });
  let M = vide(), ev = null, hors = 0, sur = 0, avant = null, dernier = null, jeuAvant = false, horsJeu = null, collision = false, prox = null, sortiesLibres = [], arret = false, vitesse = 0;
  const plafondDe = max => Math.round(max * R.plafond / 100 * 2) / 2;
  const retenue = m => Math.min(m.brut, plafondDe(m.max));
  const noter = (type, pts, zone) => { if (M.ev.length < 30) M.ev.push({ t: Math.round(M.temps), type, pts, zone }); };
  // Un événement ne compte qu'une infraction : si elle s'aggrave, seule la différence s'ajoute.
  function sanction(type, pts) { if (!ev) ev = { pts: 0, compte: false }; const plus = Math.max(0, pts - ev.pts); const p = M.max ? plus : 0;
    if (!ev.compte) { ev.compte = true; M.infr++; } ev.pts = Math.max(ev.pts, pts); const av = retenue(M); M.brut += p; const reel = retenue(M) - av;
    noter(type, p, zoneDe(player.g.position.x, player.g.position.z)); if (reel > 0) dire(MESSAGES.penalite(reel), true); else if (type !== 'collision') dire(type === 'danger' ? MESSAGES.engins : MESSAGES.passage, true); }
  const passageProche = (x, z) => { const s = siteDe(x, z); let best = null; for (const r of s?.zones || []) { if (r.type !== 'cheminement' && r.type !== 'traversee') continue; const d = Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.z0 - z, 0, z - r.z1)); if (!best || d < best.d) best = { d, type: r.type }; } return best; };
  function autorise(x, z) { // sortie nécessaire à la mission : cible de la tâche, danger à constater, demande du professeur
    const L = [...sortiesLibres, ...(game.active ? game.sortiesPieton?.() || [] : [])]; return L.some(a => (!a.fin || a.fin > performance.now()) && Math.hypot(a.x - x, a.z - z) < (a.r || 2.5)); }
  function clore(max) { if (max) M.max = max; dernier = bilan(); M = vide(); ev = null; hors = 0; return dernier; }
  function ouvrir(id, titre, max, reprise) { M = vide(id, titre, max); ev = null; hors = 0; dernier = null; if (reprise?.v === 1) Object.assign(M, reprise.brutes || {}); }
  function bilan() { const m = M, tot = m.passage + m.hors; return { v: 1, site: siteDe(player.g.position.x, player.g.position.z)?.id || (player.g.position.x > 200 ? 'NOR' : 'CEL'), mission: m.id, titre: m.titre, respect_pct: tot > 0.5 ? Math.round(m.passage / tot * 100) : null,
    metres_passage: Math.round(m.passage), metres_hors_passage: Math.round(m.hors), metres_autorises: Math.round(m.autorise), avertissements: m.avert, infractions: m.infr, situations_dangereuses: m.danger, collisions: m.coll,
    penalite_brute: m.brut, plafond: plafondDe(m.max), penalite_proposee: retenue(m), max: m.max, bareme: { ...R }, competences: COMPETENCES.slice(0, m.danger || m.coll ? 2 : 1), evenements: m.ev.slice(), brutes: { passage: m.passage, hors: m.hors, autorise: m.autorise, temps: m.temps, avert: m.avert, infr: m.infr, danger: m.danger, coll: m.coll, brut: m.brut, evenements: m.evenements, ev: m.ev.slice() } }; }
  const concerne = b => b && (b.metres_passage + b.metres_hors_passage + b.metres_autorises > 0 || b.infractions || b.situations_dangereuses || b.avertissements);
  const esc = s => String(s).replace(/[&<>"]/g, q => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[q]));
  function html(res, impression = false) { const b = dernier; if (!concerne(b)) return ''; const h = impression ? 'h2' : 'h4', note = res && b.penalite_proposee ? `<p>Note de l’activité : <b>${fr(res.score)} / ${fr(res.max)}</b>. Avec la pénalité de sécurité proposée : <b>${fr(Math.max(0, res.score - b.penalite_proposee))} / ${fr(res.max)}</b>. C’est le professeur qui décide.</p>` : '';
    return `<div class="bloc pietons-bilan"><${h}>Sécurité à pied</${h}><table class="result-items"><tbody>
      <tr><td>Respect des cheminements piétons</td><td><b>${b.respect_pct === null ? '—' : b.respect_pct + ' %'}</b></td></tr><tr><td>Avertissements</td><td><b>${b.avertissements}</b></td></tr><tr><td>Infractions</td><td><b>${b.infractions}</b></td></tr>
      <tr><td>Situations dangereuses${b.collisions ? ` (dont ${b.collisions} collision${b.collisions > 1 ? 's' : ''})` : ''}</td><td><b>${b.situations_dangereuses}</b></td></tr><tr><td>Pénalité proposée${b.penalite_brute > b.penalite_proposee ? ` (plafond ${fr(b.plafond)})` : ''}</td><td><b>${b.penalite_proposee ? '−' + fr(b.penalite_proposee) : '0'} pt</b></td></tr></tbody></table>${note}
      <p class="muted note">Compétences concernées : ${b.competences.map(k => `${k}${noms[k] ? ' ' + esc(noms[k]) : ''}`).join(' · ')}.</p></div>`; }
  function garder(b, test) { if (!concerne(b)) return; try { const L = JSON.parse(localStorage.getItem(CLE_BILANS) || '[]'); const { brutes, ...x } = b; void brutes; L.push({ ...x, le: new Date().toISOString(), eleve: S?.student?.id || null, test: !!test }); localStorage.setItem(CLE_BILANS, JSON.stringify(L.slice(-40))); } catch {} }
  const panneau = document.createElement('div'); panneau.id = 'pietons-bilan'; panneau.hidden = true; panneau.setAttribute('role', 'dialog'); panneau.setAttribute('aria-label', 'Bilan de sécurité à pied'); document.body.append(panneau);
  addEventListener('cel:jeu-demarre', () => { jeuAvant = false; horsJeu = null; M = vide(); });
  addEventListener('cel:mission-pied', e => ouvrir(e.detail.id, e.detail.titre, e.detail.max || 20));
  addEventListener('cel:result', e => { const d = e.detail || {}; if (!M.id || d.id !== M.id) return; const b = clore(d.max); garder(b, d.test);
    if (!game.active && concerne(b)) { panneau.innerHTML = html(d) + '<button class="hud-btn primary" type="button">Fermer</button>'; panneau.hidden = false; panneau.querySelector('button').onclick = () => { panneau.hidden = true; }; } });

  // --- arrêt de sécurité après une collision
  const stop = document.createElement('div'); stop.id = 'pietons-arret'; stop.hidden = true; stop.setAttribute('role', 'alertdialog'); stop.setAttribute('aria-label', 'Arrêt de sécurité'); document.body.append(stop);
  function arreter(pts) { arret = true; setPaused(true); stop.innerHTML = `<div><h2>Arrêt de sécurité</h2><p>Tu es entré en contact avec un engin. En vrai, tu serais blessé.</p>${pts ? `<p><b>${MESSAGES.penalite(pts)}</b></p>` : ''}<p>Avant de repartir : regarde des deux côtés, puis rejoins le passage piéton.</p><button class="hud-btn primary" type="button">Reprendre</button></div>`;
    stop.hidden = false; const b = stop.querySelector('button'); b.onclick = () => { stop.hidden = true; arret = false; setPaused(false); }; b.focus(); }

  // --- à chaque image : quelques comparaisons, aucun objet 3D créé
  function tick(dt) {
    if (msgT > 0 && (msgT -= dt) <= 0) el.hidden = true;
    const enJeu = game.active, id = game.current?.id;
    if (enJeu && id !== horsJeu && (!jeuAvant || M.id !== id)) { const a = ACT[id]; ouvrir(id, a?.title || id, a?.max || 0, game.mesuresPieton?.()); horsJeu = id; }
    if (!enJeu && jeuAvant) { horsJeu = null; if (M.id && ACT[M.id]) M = vide(); }
    jeuAvant = enJeu;
    mesurerEngins(dt);
    const p = player.g.position, x = p.x, z = p.z, pas = avant ? Math.hypot(x - avant.x, z - avant.z) : 0; avant = { x, z };
    vitesse += ((pas < 1 ? pas / Math.max(dt, 0.004) : 0) - vitesse) * Math.min(1, dt * 8);
    if (game.driving) { ev = null; hors = sur = 0; collision = false; prox = null; return; } // au volant : aucune règle piéton
    const zone = zoneDe(x, z); if (zone === 'dehors' || pas >= 1) { ev = null; hors = 0; return; }
    M.temps += dt; const libreIci = zone === 'engins' && autorise(x, z), fautif = zone === 'engins' && !libreIci;
    if (pas < 1) { if (zone === 'cheminement' || zone === 'traversee') M.passage += pas; else if (fautif) M.hors += pas; else if (libreIci) M.autorise += pas; }
    const site = siteDe(x, z).id; let touche = null, menace = null, proche = false;
    for (const e of engins) { if (e.site !== site || !actif(e)) continue; const d = contact(e, x, z); if (d < 0.4) touche = e; if (e.v > 0.25 && devant(e, x, z)) menace = e; if (Math.hypot(e.g.position.x - x, e.g.position.z - z) < 9) proche = true; }
    // collision : comptée une fois, jusqu'à ce que l'on se soit écarté ; sans point sur un passage protégé, ou immobile hors d'une voie d'engins
    if (touche && !collision) { collision = true; const faute = zone !== 'traversee' && zone !== 'cheminement' && (vitesse > 0.3 || fautif); M.danger++; M.coll++;
      if (faute) { const av = retenue(M); sanction('collision', R.pCollision); arreter(retenue(M) - av); } else { noter('collision', 0, zone); arreter(0); } return; }
    if (collision && !engins.some(e => e.site === site && e.g.visible && contact(e, x, z) < 1.3)) collision = false;
    // engin en approche : traversée dangereuse sur une voie d'engins ; simple rappel des distances dans les allées et au quai
    if (menace && zone === 'engins' && !ev?.danger && (vitesse > 0.2 || hors > 0.4)) { ev ||= { pts: 0, compte: false }; ev.danger = true; if (!ev.ouvert) M.evenements++; ev.ouvert = true; M.danger++; sanction('danger', R.pDanger); }
    else if (menace && (zone === 'stockage' || zone === 'quai' || zone === 'preparation')) { if (prox !== menace && contact(menace, x, z) < 3) { prox = menace; M.avert++; noter('proximite', 0, zone); dire(MESSAGES.engins); } }
    else if (prox && (!prox.g.visible || contact(prox, x, z) > 5)) prox = null;
    if (fautif) { sur = 0; hors += dt;
      if (!ev?.ouvert && hors >= R.tolerance) { ev ||= { pts: 0, compte: false }; ev.ouvert = true; ev.debut = hors; M.evenements++;
        if (M.evenements > 1) sanction('recidive', R.pRecidive);
        else { M.avert++; noter('avertissement', 0, zone); const q = passageProche(x, z); dire(proche ? MESSAGES.engins : q?.type === 'traversee' ? MESSAGES.traverse : MESSAGES.passage); } }
      else if (ev?.ouvert && !ev.compte && ev.debut !== undefined && hors >= ev.debut + R.maintien) sanction('maintien', R.pMaintien);
    } else { sur += dt; if (sur > 1) { ev = null; hors = 0; } }
  }

  return { tick, attendre, butMarcheur, bilan, html, get dernier() { return dernier; }, get mission() { return M.id; }, zoneDe, deplaces, engins,
    get reglage() { return { ...R }; }, regler(r) { R = lireReglage(ecrireReglage({ ...R, ...r })); return { ...R }; },
    // Sortie de passage demandée par une mission ou par le professeur : { x, z, r, duree (s), motif }
    autoriser(a) { const s = { r: 2.5, ...a, fin: a.duree ? performance.now() + a.duree * 1000 : 0 }; sortiesLibres.push(s); return () => { sortiesLibres = sortiesLibres.filter(q => q !== s); }; },
    // Appelé juste avant la remise : le bilan part avec les mesures de l'essai, la note du serveur ne change pas.
    pourRemise() { const b = bilan(); return concerne(b) ? b : undefined; }, LIBELLES };
}
