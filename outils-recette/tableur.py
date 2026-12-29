"""Exercice sur tableur : fabrique les deux fichiers Excel à partir de situations-donnees.js, ou les vérifie.
Usage : python3 outils-recette/tableur.py [verifier]
La vérification relit les fichiers comme un élève (tri, somme, alerte) et compare aux réponses de l'exercice."""
import json, subprocess, sys, pathlib, datetime
from openpyxl import Workbook, load_workbook
from openpyxl.styles import Font, PatternFill, Alignment
R = pathlib.Path(__file__).resolve().parent.parent / 'recette-rc8/modules-entrepot'
JS = "global.window={};require(process.argv[1]);const s=process.argv[2];const L=window.GATL_SITUATIONS(s).find(x=>x.id==='tableur');console.log(JSON.stringify({m:window.GATL_MOUVEMENTS(s),q:L.q}))"
T1 = ['Date', 'Référence', 'Désignation', 'Type', 'Quantité', 'Document']
T2 = ['Référence', 'Désignation', 'Stock initial', 'Seuil d’alerte', 'Entrées', 'Sorties', 'Stock final', 'Alerte (oui ou non)']
def donnees(site): return json.loads(subprocess.run(['node', '-e', JS, str(R / 'situations-donnees.js'), site], capture_output=True, text=True, check=True).stdout)
def feuille(ws, titres, lignes, larg):
    ws.append(titres)
    for l in lignes: ws.append(l)
    for c in ws[1]: c.font = Font(bold=True, color='FFFFFF'); c.fill = PatternFill('solid', fgColor='145C9E'); c.alignment = Alignment(wrap_text=True, vertical='center')
    for i, w in enumerate(larg): ws.column_dimensions['ABCDEFGH'[i]].width = w
    ws.freeze_panes = 'A2'
for site in ('noroit', 'chateau'):
    d = donnees(site); m = d['m']; f = R / 'fichiers' / m['fichier']
    if 'verifier' not in sys.argv:
        wb = Workbook(); ws = wb.active; ws.title = 'Mouvements'
        feuille(ws, T1, [[datetime.date.fromisoformat(x['date']), x['ref'], x['nom'], x['type'], x['q'], x['doc']] for x in m['lignes']], [13, 13, 36, 11, 11, 13])
        for r in ws.iter_rows(min_row=2, max_col=1):
            r[0].number_format = 'DD/MM/YYYY'
        s = wb.create_sheet('Stock'); feuille(s, T2, [[x['ref'], x['nom'], x['initial'], x['seuil']] for x in m['stock']], [13, 36, 13, 13, 11, 11, 13, 14])
        wb.properties.creator = 'GATL'; wb.properties.title = 'Mouvements de stock fictifs'; wb.save(f)
    wb = load_workbook(f); mv = list(wb['Mouvements'].iter_rows(min_row=2, values_only=True)); st = list(wb['Stock'].iter_rows(min_row=2, max_col=4, values_only=True))
    q, A = d['q'], st[0][0]; som = lambda ref, t: sum(x[4] for x in mv if x[1] == ref and x[3] == t); fin = {s[0]: s[2] + som(s[0], 'Entrée') - som(s[0], 'Sortie') for s in st}
    assert A in q[0]['l'] and q[0]['b'] == sum(x[1] == A for x in mv); assert q[1]['b'] == som(A, 'Sortie'); assert q[2]['b'] == fin[A]
    assert [q[3]['o'][i] for i in q[3]['b']] == [s[0] for s in st if fin[s[0]] <= s[3]]; assert q[5]['b'] == max(x[4] for x in mv if x[3] == 'Sortie')
    assert all(v >= 0 for v in fin.values()) and len({x[5] for x in mv}) == len(mv)
    # le stock ne devient jamais négatif en suivant les dates
    for s in st:
        n = s[2]
        for j in sorted({x[0] for x in mv}):
            n += sum(x[4] * (1 if x[3] == 'Entrée' else -1) for x in mv if x[1] == s[0] and x[0] == j); assert n >= 0, (site, s[0], j, n)
    print('OK ', f.name, len(mv), 'lignes · stock final', fin)
