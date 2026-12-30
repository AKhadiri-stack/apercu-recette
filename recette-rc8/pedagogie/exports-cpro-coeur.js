'use strict';
/* Exports pédagogiques / CPRO · fonctions pures (aucun réseau, aucune écriture en base).
   Formats produits : CSV UTF-8, XLSX, DOCX, JSON, HTML imprimable, et remplissage d'un CSV exporté par CPRO.
   Ce que dit la documentation officielle de CPRO STI (wikisti.cpro-education.fr, lue le 30/12/2026) :
   - le fichier de scénario SCPRO « n'est pas destiné à être ouvert ni modifié » : structure non publiée, donc AUCUN export natif ici ;
   - une situation exportée en CSV (UTF-8, séparateur « | ») peut être complétée puis réimportée : lettres V, P, E, X, N, A. */
(root => {
  const CHAMPS = [ // [clé, libellé, partie, lignes]. Partie « cpro » : ordre du formulaire de scénario décrit par la documentation.
    ['titre', 'Titre (obligatoire dans CPRO)', 'cpro', 1], ['formation', 'Formation et niveau', 'cpro', 1], ['contexte', 'Description · contexte professionnel', 'cpro', 4], ['problematique', 'Problématique', 'cpro', 2],
    ['materiel', 'Matériel et logiciels utilisés', 'cpro', 2], ['liens', 'Liens associés', 'cpro', 2], ['espace', 'Espace de formation', 'cpro', 1], ['secteur', 'Secteur d’activité', 'cpro', 1],
    ['taches', 'Activités et tâches professionnelles', 'cpro', 4], ['competences', 'Compétences mobilisées', 'cpro', 4], ['criteres', 'Critères d’évaluation', 'cpro', 4], ['indicateurs', 'Indicateurs de réussite', 'cpro', 3], ['ressources', 'Ressources et documents', 'cpro', 3],
    ['objectifs', 'Objectifs pédagogiques', 'prepa', 3], ['duree', 'Durée', 'prepa', 1], ['prerequis', 'Prérequis', 'prepa', 2], ['savoirs', 'Savoirs associés', 'prepa', 4], ['deroulement', 'Déroulement pédagogique', 'prepa', 5],
    ['evaluation', 'Modalités d’évaluation', 'prepa', 2], ['differenciation', 'Différenciation pédagogique', 'prepa', 3], ['remediation', 'Remédiation', 'prepa', 2], ['trace', 'Trace écrite', 'prepa', 4]];
  const LETTRES = { 4: 'V', 3: 'P', 2: 'E', 1: 'X' };
  const plat = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const lignes = v => Array.isArray(v) ? v.filter(x => x != null && x !== '').map(x => Array.isArray(x) ? x.filter(Boolean).join(' : ') : String(x)).join('\n') : String(v ?? '');
  // Rubrique sans information dans la plateforme : marquée dans tous les formats, jamais remplie par une supposition.
  const ABSENT = 'À compléter par l’enseignant';
  const valeur = (d, k) => String(d.champs[k] || '').trim() || ABSENT, incomplet = v => String(v ?? '').includes(ABSENT);
  const manquants = d => CHAMPS.filter(([k]) => incomplet(valeur(d, k))).map(c => c[1]);

  /* Compétences : seuls les codes présents dans le référentiel de la plateforme (annexe III, arrêté du 8 janvier 2025) sont « reconnus ». */
  function correspondance(codes, ref) {
    return [...new Set(codes || [])].map(c => ref?.[c] ? { interne: c, officiel: c, libelle: ref[c], etat: 'reconnue' } : { interne: c, officiel: '', libelle: '', etat: /^C[1-4](\.\d)+$/.test(c) ? 'code absent du référentiel' : 'autre référentiel, non associée' });
  }

  /* Résultats : une décision du professeur donne un niveau ; sinon proposition ou « Non évalué ». Jamais de niveau inventé. */
  function resultats(preuves, eleves, { codes = null, debut = '', fin = '', refs = null } = {}) {
    const jour = d => String(d || '').slice(0, 10), out = [];
    const P = (preuves || []).filter(x => x.s !== 'brouillon' && (!debut || jour(x.d) >= debut) && (!fin || jour(x.d) <= fin) && (!refs || refs.includes(x.r)));
    const tous = codes?.length ? codes : [...new Set(P.map(x => x.c))].sort();
    for (const e of eleves) for (const c of tous) {
      const L = P.filter(x => x.e === e.id && x.c === c), prof = L.filter(x => x.s === 'evaluation:prof').sort((a, b) => String(b.d).localeCompare(String(a.d)))[0];
      const pts = L.filter(x => x.m > 0 && x.p != null);
      if (prof) out.push({ e: e.id, eleve: e.nom, code: c, niveau: Number(prof.n), statut: 'Officiel · validé par le professeur', date: jour(prof.d), preuves: L.length });
      else if (pts.length) out.push({ e: e.id, eleve: e.nom, code: c, niveau: null, statut: 'Proposition · à valider, niveau non transmis', date: jour(pts.at(-1).d), preuves: pts.length });
      else if (L.some(x => x.s === 'a_evaluer' || x.n)) out.push({ e: e.id, eleve: e.nom, code: c, niveau: null, statut: L.some(x => x.n) ? 'Proposition · à valider, niveau non transmis' : 'À corriger par le professeur', date: jour(L.at(-1).d), preuves: L.length });
      else out.push({ e: e.id, eleve: e.nom, code: c, niveau: null, statut: 'Non évalué', date: '', preuves: 0 });
    }
    return out;
  }

  /* Anonymisation : noms remplacés dans les résultats et dans tous les textes saisis. */
  function anonymiser(paquet, eleves) {
    const alias = new Map(eleves.map((e, i) => [e.id, 'Élève ' + String(i + 1).padStart(2, '0')]));
    const motifs = eleves.flatMap(e => { const n = String(e.nom || '').replace(/^\s*\[[^\]]*\]\s*/, '').trim(); return [n, n.split(/\s+/).reverse().join(' '), e.identifiant, ...n.split(/\s+/).filter(x => x.length > 2 && !/^(élève|eleve|élèves|test)$/i.test(x))].filter(Boolean).map(x => [x, alias.get(e.id)]); }).sort((a, b) => b[0].length - a[0].length);
    const ech = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const parNom = new Map(motifs.slice().reverse().map(([n, a]) => [n.toLowerCase(), a])), tous = motifs.length ? new RegExp('(?<![\\p{L}\\p{N}])(?:' + motifs.map(m => ech(m[0])).join('|') + ')(?![\\p{L}\\p{N}])', 'giu') : null; // un seul passage : un alias n'est jamais remplacé à son tour
    const net = t => tous ? String(t ?? '').replace(tous, m => parNom.get(m.toLowerCase()) || 'Élève') : String(t ?? '');
    return { ...paquet, anonyme: true, dossiers: paquet.dossiers.map(d => ({ ...d, champs: Object.fromEntries(Object.entries(d.champs).map(([k, v]) => [k, net(v)])) })), resultats: paquet.resultats.map(r => ({ ...r, e: undefined, eleve: alias.get(r.e) || 'Élève' })) };
  }

  // ---------- CSV
  const sur = v => { const s = String(v ?? ''); return /^[\s]*[=+\-@\t\r]/.test(s) && !/^-?\d+([.,]\d+)?$/.test(s) ? "'" + s : s; };
  const csv = L => '\ufeff' + L.map(l => l.map(v => '"' + sur(v).replace(/"/g, '""') + '"').join(';')).join('\r\n');
  const tableActivites = (p, cles) => [['Identifiant', ...cles.map(k => CHAMPS.find(c => c[0] === k)[1])], ...p.dossiers.map(d => [d.id, ...cles.map(k => valeur(d, k))])];
  const tableResultats = p => [['Élève', 'Compétence', 'Libellé', 'Niveau (1 à 4)', 'Statut', 'Date', 'Preuves'], ...p.resultats.map(r => [r.eleve, r.code, p.ref?.[r.code] || '', r.niveau ?? '', r.statut, r.date, r.preuves])];
  const tableCompetences = p => [['Code interne', 'Code officiel', 'Libellé', 'État'], ...p.competences.map(c => [c.interne, c.officiel, c.libelle, c.etat])];

  // ---------- ZIP sans compression (XLSX, DOCX, lots)
  const T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ c >>> 1 : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc = b => { let c = ~0; for (const x of b) c = T[(c ^ x) & 255] ^ c >>> 8; return ~c >>> 0; };
  function zip(fichiers) {
    const enc = new TextEncoder(), parts = [], central = []; let pos = 0;
    for (const [nom, contenu] of fichiers) {
      const n = enc.encode(nom), d = typeof contenu === 'string' ? enc.encode(contenu) : contenu, h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46)), k = crc(d);
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(12, 0x5D9E, true); h.setUint32(14, k, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, n.length, true);
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x800, true); c.setUint16(14, 0x5D9E, true); c.setUint32(16, k, true); c.setUint32(20, d.length, true); c.setUint32(24, d.length, true); c.setUint16(28, n.length, true); c.setUint32(42, pos, true);
      parts.push(new Uint8Array(h.buffer), n, d); central.push(new Uint8Array(c.buffer), n); pos += 30 + n.length + d.length;
    }
    const taille = central.reduce((s, x) => s + x.length, 0), f = new DataView(new ArrayBuffer(22));
    f.setUint32(0, 0x06054b50, true); f.setUint16(8, fichiers.length, true); f.setUint16(10, fichiers.length, true); f.setUint32(12, taille, true); f.setUint32(16, pos, true);
    const tout = [...parts, ...central, new Uint8Array(f.buffer)], r = new Uint8Array(tout.reduce((s, x) => s + x.length, 0)); let o = 0; for (const x of tout) { r.set(x, o); o += x.length; } return r;
  }
  const x = s => String(s ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const TETE = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', PKG = 'http://schemas.openxmlformats.org/package/2006/';

  function xlsx(feuilles) { // [[nom, [[cellules]]]]
    const col = i => { let s = ''; for (i++; i; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + (i - 1) % 26) + s; return s; };
    const M = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
    const F = feuilles.map(([, L]) => { const n = Math.max(1, ...L.map(l => l.length));
      return TETE + `<worksheet xmlns="${M}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>` + Array.from({ length: n }, (_, i) => `<col min="${i + 1}" max="${i + 1}" width="${Math.min(60, Math.max(12, ...L.slice(0, 80).map(l => Math.max(...String(l[i] ?? '').split('\n').map(t => t.length)) + 2)))}" customWidth="1"/>`).join('') + '</cols><sheetData>'
        + L.map((l, r) => `<row r="${r + 1}">` + l.map((v, c) => typeof v === 'number' ? `<c r="${col(c)}${r + 1}" s="0"><v>${v}</v></c>` : `<c r="${col(c)}${r + 1}" t="inlineStr" s="${!r ? 1 : incomplet(v) ? 3 : 2}"><is><t xml:space="preserve">${x(String(v ?? '').slice(0, 32000))}</t></is></c>`).join('') + '</row>').join('') + '</sheetData></worksheet>'; });
    return zip([['[Content_Types].xml', TETE + `<Types xmlns="${PKG}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${F.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
      ['_rels/.rels', TETE + `<Relationships xmlns="${PKG}relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ['xl/workbook.xml', TETE + `<workbook xmlns="${M}" xmlns:r="${REL}"><sheets>${feuilles.map(([n], i) => `<sheet name="${x(n.replace(/[\\/?*[\]:]/g, ' ').slice(0, 31))}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
      ['xl/_rels/workbook.xml.rels', TETE + `<Relationships xmlns="${PKG}relationships">${F.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${REL}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${F.length + 1}" Type="${REL}/styles" Target="styles.xml"/></Relationships>`],
      ['xl/styles.xml', TETE + `<styleSheet xmlns="${M}"><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><i/><sz val="11"/><color rgb="FF8A4B00"/><name val="Calibri"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFDCE9F5"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFF1D6"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="4"><xf xfId="0"/><xf xfId="0" fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf xfId="0" fontId="2" fillId="3" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs></styleSheet>`],
      ...F.map((f, i) => [`xl/worksheets/sheet${i + 1}.xml`, f])]);
  }

  function docx(p, cles) {
    const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
    const par = (t, st) => `<w:p>${st ? `<w:pPr><w:pStyle w:val="${st}"/></w:pPr>` : ''}<w:r>${t === ABSENT || String(t).endsWith(' : ' + ABSENT) ? '<w:rPr><w:i/><w:color w:val="8A4B00"/><w:highlight w:val="yellow"/></w:rPr>' : ''}<w:t xml:space="preserve">${x(t)}</w:t></w:r></w:p>`;
    const table = L => { const n = L[0].length, w = Math.floor(9600 / n); return `<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(b => `<w:${b} w:val="single" w:sz="4" w:space="0" w:color="9FB3C8"/>`).join('')}</w:tblBorders></w:tblPr><w:tblGrid>${`<w:gridCol w:w="${w}"/>`.repeat(n)}</w:tblGrid>${L.map((l, i) => `<w:tr>${i ? '' : '<w:trPr><w:tblHeader/></w:trPr>'}${l.map(v => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${i ? '' : '<w:shd w:val="clear" w:color="auto" w:fill="DCE9F5"/>'}</w:tcPr>${par(v)}</w:tc>`).join('')}</w:tr>`).join('')}</w:tbl>${par('')}`; };
    const corps = [par(p.titre, 'Title'), par(p.mention)];
    p.dossiers.forEach((d, i) => { corps.push((i ? '<w:p><w:r><w:br w:type="page"/></w:r></w:p>' : '') + par(d.champs.titre || d.id, 'Heading1'));
      for (const k of cles) { if (k === 'titre') continue; corps.push(par(CHAMPS.find(c => c[0] === k)[1], 'Heading2')); for (const l of valeur(d, k).split('\n')) corps.push(par(l)); } });
    if (p.competences.length) corps.push(par('Correspondance des compétences', 'Heading1'), table(tableCompetences(p)));
    if (p.resultats.length) corps.push(par('Résultats et preuves d’acquisition', 'Heading1'), table(tableResultats(p)));
    const style = (id, nom, taille, plus = '') => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${nom}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="80"/>${plus}</w:pPr><w:rPr><w:b/><w:color w:val="14324F"/><w:sz w:val="${taille}"/></w:rPr></w:style>`;
    return zip([['[Content_Types].xml', TETE + `<Types xmlns="${PKG}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>`],
      ['_rels/.rels', TETE + `<Relationships xmlns="${PKG}relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="word/document.xml"/></Relationships>`],
      ['word/_rels/document.xml.rels', TETE + `<Relationships xmlns="${PKG}relationships"><Relationship Id="rId1" Type="${REL}/styles" Target="styles.xml"/></Relationships>`],
      ['word/styles.xml', TETE + `<w:styles xmlns:w="${W}"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="22"/><w:lang w:val="fr-FR"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="60"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>${style('Title', 'Title', 40)}${style('Heading1', 'heading 1', 30, '<w:outlineLvl w:val="0"/>')}${style('Heading2', 'heading 2', 24, '<w:outlineLvl w:val="1"/>')}</w:styles>`],
      ['word/document.xml', TETE + `<w:document xmlns:w="${W}"><w:body>${corps.join('')}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>`]]);
  }

  function html(p, cles) {
    const t = L => `<table><thead><tr>${L[0].map(c => `<th>${x(c)}</th>`).join('')}</tr></thead><tbody>${L.slice(1).map(l => `<tr>${l.map(c => `<td>${x(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${x(p.titre)}</title><style>@page{size:A4;margin:16mm}body{font:11pt/1.45 Calibri,Arial,sans-serif;color:#14263c;margin:0}h1{font-size:18pt;margin:0 0 4px}h2{font-size:15pt;color:#14324f;margin:18px 0 6px}h3{font-size:11.5pt;margin:10px 0 2px;color:#14324f;break-after:avoid}p{margin:0 0 6px;white-space:pre-line}.vide{color:#8a4b00;font-style:italic;background:#fff1d6}section+section{break-before:page}table{width:100%;border-collapse:collapse;font-size:9.5pt}th,td{border:1px solid #9fb3c8;padding:4px 6px;text-align:left;vertical-align:top}th{background:#dce9f5}tr{break-inside:avoid}</style></head><body><h1>${x(p.titre)}</h1><p>${x(p.mention)}</p>`
      + p.dossiers.map(d => `<section><h2>${x(d.champs.titre || d.id)}</h2>${cles.filter(k => k !== 'titre').map(k => `<h3>${x(CHAMPS.find(c => c[0] === k)[1])}</h3>` + `<p${valeur(d, k) === ABSENT ? ' class="vide"' : ''}>${x(valeur(d, k)).split(ABSENT).join(`<span class="vide">${ABSENT}</span>`)}</p>`).join('')}</section>`).join('')
      + (p.competences.length ? `<section><h2>Correspondance des compétences</h2>${t(tableCompetences(p))}</section>` : '') + (p.resultats.length ? `<section><h2>Résultats et preuves d’acquisition</h2>${t(tableResultats(p))}</section>` : '') + '</body></html>';
  }
  const json = p => JSON.stringify({ format: 'gatl-export-pedagogique', version: 1, note: 'Sauvegarde interne GATL. Ce fichier n’est pas un fichier SCPRO.', ...p, dossiers: p.dossiers.map(d => ({ ...d, champs: Object.fromEntries(CHAMPS.map(([k]) => [k, valeur(d, k)])), a_completer: manquants(d) })), ref: undefined }, null, 2);
  function relireJson(t) { const p = JSON.parse(t); if (p?.format !== 'gatl-export-pedagogique' || p.version !== 1 || !Array.isArray(p.dossiers)) throw Error('Ce fichier n’est pas une sauvegarde de cet écran.');
    return p.dossiers.slice(0, 200).map(d => ({ id: String(d.id || ''), type: String(d.type || ''), refs: Array.isArray(d.refs) ? d.refs.map(String) : [], codes: Array.isArray(d.codes) ? d.codes.map(String) : [], champs: Object.fromEntries(CHAMPS.map(([k]) => [k, String(d.champs?.[k] ?? '').trim() === ABSENT ? '' : String(d.champs?.[k] ?? '')])) })); }

  // ---------- CSV exporté par CPRO : on ne change QUE les cases de résultats (documentation : « le reste du fichier CSV ne doit pas être modifié »)
  function lireCsvCpro(texte) {
    const bom = texte.startsWith('\ufeff') ? '\ufeff' : '', fin = texte.includes('\r\n') ? '\r\n' : '\n', L = texte.slice(bom.length).split(fin).map(l => l.split('|'));
    const net = s => String(s ?? '').trim().replace(/^"(.*)"$/s, '$1').replace(/""/g, '"').trim();
    if (L.length < 6 || !L.some(l => l.length > 1)) throw Error('Fichier non reconnu : il faut le CSV exporté depuis CPRO, avec le séparateur « | ».');
    const aide = L.findIndex(l => /modifier les lettres/i.test(net(l[0]))), tete = 4;                       // « liste des apprenants (en ligne 5) »
    const eleves = L[tete].map((v, i) => ({ col: i, nom: net(v) })).filter(e => e.col > 0 && e.nom);
    if (!eleves.length) throw Error('Aucun élève trouvé en ligne 5 : le fichier ne suit pas la présentation documentée par CPRO.');
    const lignes = []; for (let i = tete + 1; i < (aide < 0 ? L.length : aide); i++) { const t = net(L[i][0]); if (!t) { if (lignes.length) break; continue; } lignes.push({ lig: i, texte: t, code: (t.match(/C\s?[1-4](?:\.\d+){1,2}/) || [''])[0].replace(/\s/g, '') }); }
    if (!lignes.length) throw Error('Aucune compétence trouvée à partir de la ligne 6.');
    const lettres = { ...LETTRES }; // codage éventuellement personnalisé dans le fichier (libellé en colonne A, lettre en colonne B)
    if (aide >= 0) for (const l of L.slice(aide + 1)) { const n = plat(net(l[0])), v = net(l[1]); if (!v || v.length > 2) continue; if (/reussite totale/.test(n)) lettres[4] = v; else if (/reussite partielle/.test(n)) lettres[3] = v; else if (/en cours/.test(n)) lettres[2] = v; else if (/trop d erreurs/.test(n)) lettres[1] = v; }
    return { bom, fin, L, eleves, lignes, lettres };
  }
  function remplirCsvCpro(f, cases) { // cases : [{lig, col, niveau}]. Une case déjà remplie dans CPRO n'est jamais écrasée. Pas de niveau validé : case laissée vide.
    const L = f.L.map(l => [...l]); let ecrites = 0, gardees = 0;
    for (const c of cases) { const v = f.lettres[c.niveau]; if (!v) continue; const l = L[c.lig]; while (l.length <= c.col) l.push(''); const avant = l[c.col], vide = !avant.replace(/"/g, '').trim(); if (!vide) { gardees++; continue; } l[c.col] = /^\s*""\s*$/.test(avant) ? '"' + v + '"' : v; ecrites++; }
    return { texte: f.bom + L.map(l => l.join('|')).join(f.fin), ecrites, gardees };
  }
  const trouverEleve = (nom, eleves) => { const m = plat(nom).split(' ').sort().join(' '), r = eleves.filter(e => plat(String(e.nom).replace(/^\s*\[[^\]]*\]\s*/, '')).split(' ').sort().join(' ') === m); return r.length === 1 ? r[0].id : ''; };

  root.GATLExportCoeur = { CHAMPS, ABSENT, incomplet, LETTRES, plat, lignes, manquants, correspondance, resultats, anonymiser, csv, tableActivites, tableResultats, tableCompetences, zip, xlsx, docx, html, json, relireJson, lireCsvCpro, remplirCsvCpro, trouverEleve };
})(typeof window === 'undefined' ? globalThis : window);
