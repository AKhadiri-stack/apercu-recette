"""Relecture automatique des dossiers logistiques 02 à 48 : chaque dossier est recalculé à partir de ses documents.
Signale : formule inconnue, relevé correctif sans effet, décision unique pour les trois lignes, durée du plan de séance
différente de la durée annoncée, unité ou libellé incohérent. N'affiche jamais les réponses (dépôt public).
Usage : python3 outils-recette/coherence-dossiers.py [recette-rc8]"""
import glob, json, math, re, sys

RACINE = sys.argv[1] if len(sys.argv) > 1 else 'recette-rc8'
FORMULES = {
    'écart signé': (lambda a, b, c: b - a, lambda r, a, b, c: abs(r) <= c),
    'marge résiduelle signée': (lambda a, b, c: a - b - c, lambda r, a, b, c: r >= 0),
    'solde signé après rapprochement': (lambda a, b, c: b + c - a, lambda r, a, b, c: r == 0),
    'nombre de capacités nécessaires': (lambda a, b, c: math.ceil(a / b), lambda r, a, b, c: r <= c),
    'taux constaté': (lambda a, b, c: round(b / a * 100, 2), lambda r, a, b, c: r >= c),
    'quantité à transférer': (lambda a, b, c: c - a if a < b else 0, lambda r, a, b, c: r == 0),
    'nombre de conditionnements à transférer': (lambda a, b, c: max(0, math.ceil((a - b) / c)), lambda r, a, b, c: r == 0),
    'solde disponible après nouvelle demande': (lambda a, b, c: a - b - c, lambda r, a, b, c: r >= 0),
    'hauteur totale': (lambda a, b, c: a + b * c, lambda r, a, b, c: r <= 150),
}


def lire(chemin):
    with open(chemin, encoding='utf-8') as f:
        return json.loads(re.search(r'id="bank-content">(.*?)</script>', f.read(), re.S)[1])


def controler(x):
    pb, docs = [], {d['title'][:3]: d for d in x['documents']}
    plan = [int(n) for t in x['intro'] for n in re.findall(r'(\d+) min ·', t['text'])]
    if not plan:
        pb.append('aucun plan de séance')
    elif sum(plan) != x['duration']:
        pb.append(f"plan de {sum(plan)} min pour {x['duration']} min annoncées")
    for cle in ('rubric', 'hints', 'consolidation', 'reflection'):
        if not x.get(cle):
            pb.append(f'{cle} vide')
    texte = docs.get('DR3', {}).get('text', '')
    nom = re.search(r'Calcule « ([^»]+?) »', texte)
    if not nom:
        return None, pb
    nom = nom[1].strip()
    if nom not in FORMULES:
        return nom, pb + ['formule inconnue : ' + nom]
    calc, ok = FORMULES[nom]
    preuve = next(d for d in x['documents'] if 'visuelle 2' in d['title'])['rows'][0]
    cols = docs['DR2']['columns']
    if preuve[2] not in cols:
        return nom, pb + ['champ corrigé absent de DR2 : ' + str(preuve[2])]
    lignes = [list(r) for r in docs['DR2']['rows'] if r[2] == 'À traiter']
    if len(lignes) != 3:
        pb.append(f'{len(lignes)} dossiers ouverts au lieu de 3')
    avis = []
    for l in lignes:
        avant = calc(*l[3:6])
        if l[0] == preuve[0]:
            l[cols.index(preuve[2])] = preuve[3]
            if calc(*l[3:6]) == avant:
                pb.append('le relevé correctif ne change pas le résultat')
        avis.append(ok(calc(*l[3:6]), *l[3:6]))
    if len(set(avis)) == 1:
        pb.append('même décision pour les trois dossiers : ' + ('tous conformes' if avis[0] else 'tous à reprendre'))
    return nom, pb


if __name__ == '__main__':
    total = 0
    for f in sorted(glob.glob(RACINE + '/logistique/cel-log-*.html')):
        x = lire(f)
        nom, pb = controler(x)
        total += bool(pb)
        if pb:
            print(x['id'], '|', nom or 'hors modèle', '|', ' ; '.join(pb))
    print('Dossiers à revoir :', total)
