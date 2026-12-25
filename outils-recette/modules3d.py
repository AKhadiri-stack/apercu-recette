#!/usr/bin/env python3
"""Extrait ou réinsère les modules JavaScript embarqués dans l'entrepôt 3D.

  python3 modules3d.py extraire PAGE.html DOSSIER
  python3 modules3d.py inserer  PAGE.html DOSSIER module.js [module.js ...]

Un module absent du paquet est ajouté. L'insertion ne touche que les modules nommés : le reste du fichier est conservé à l'octet près.
"""
import json
import pathlib
import sys

PREFIXE = '@cel/js/'


def lire(page):
    return pathlib.Path(page).read_bytes().decode('utf-8')


def position(texte, module):
    """Bornes de la chaîne JSON qui contient le module."""
    debut_modules = texte.index('"modules"')
    cle = json.dumps(PREFIXE + module) + ':'
    i = texte.index(cle, debut_modules) + len(cle)
    while texte[i] == ' ':
        i += 1
    _, fin = json.JSONDecoder().raw_decode(texte, i)
    return i, fin


def main():
    action, page, dossier, *noms = sys.argv[1:]
    texte, dossier = lire(page), pathlib.Path(dossier)
    if action == 'extraire':
        dossier.mkdir(parents=True, exist_ok=True)
        debut = texte.index('id="cel-package">') + len('id="cel-package">')
        paquet, _ = json.JSONDecoder().raw_decode(texte, debut)
        for cle, source in paquet['modules'].items():
            if cle.startswith(PREFIXE):
                (dossier / cle[len(PREFIXE):]).write_bytes(source.encode('utf-8'))
    elif action == 'inserer':
        for nom in noms:
            source = (dossier / nom).read_bytes().decode('utf-8')
            if json.dumps(PREFIXE + nom) + ':' not in texte:   # module nouveau : ajouté en tête du paquet
                ou = texte.index('{', texte.index('"modules"')) + 1
                texte = texte[:ou] + json.dumps(PREFIXE + nom) + ':"",' + texte[ou:]
            i, fin = position(texte, nom)
            texte = texte[:i] + json.dumps(source, ensure_ascii=False).replace('</', '<\\/') + texte[fin:]
        pathlib.Path(page).write_bytes(texte.encode('utf-8'))
    else:
        raise SystemExit(__doc__)


if __name__ == '__main__':
    main()
