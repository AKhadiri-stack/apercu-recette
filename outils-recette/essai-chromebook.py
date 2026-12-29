"""Fabrique le fichier autonome d'essai de fluidité sur Chromebook à partir de la page 3D de la branche.
Usage : python3 outils-recette/essai-chromebook.py sortie.html (fichier hors dépôt ; aucun élève, réseau coupé pendant l'essai)."""
import json, pathlib, re, sys
ici = pathlib.Path(__file__).resolve().parent
page = (ici.parent / 'recette-rc8/demo-chateau-3d/entrepot-v34-portail.html').read_text(encoding='utf-8')
TETE = "<script>try{sessionStorage.setItem('cel:demo:teacher','1')}catch{}if(!location.hash.startsWith('#!monde3d'))history.replaceState(null,'',location.href.split('#')[0]+'#!monde3d.html?demo=1&debug=1&perf=1');window.__gfReseau=[];{const f=window.fetch;window.fetch=(u,o)=>{const x=String(u?.url||u);if(/^https?:/.test(x)&&!x.startsWith(location.origin+'/')||/supabase/.test(x)){window.__gfReseau.push(x);return Promise.reject(new TypeError('réseau coupé pendant l’essai'))}return f(u,o)}}</script>"
bloc = re.search(r'(<script[^>]*id="cel-package"[^>]*>)(.*?)(</script>)', page, re.S)
P = json.loads(bloc[2]); code = P['pages']['monde3d.html']; i = code.rindex('</body>') if '</body>' in code else len(code)
P['pages']['monde3d.html'] = code[:i] + '<script>' + (ici / 'essai-chromebook.js').read_text(encoding='utf-8') + '</script>' + code[i:]
page = page[:bloc.start(2)] + json.dumps(P, ensure_ascii=False).replace('</', '<\\/') + page[bloc.end(2):]
page = re.sub(r'<title>.*?</title>', '<title>GATL · essai de fluidité 3D</title>', page, count=1).replace('<body>', '<body>' + TETE, 1)
pathlib.Path(sys.argv[1]).write_text(page, encoding='utf-8'); print(sys.argv[1], len(page) // 1000, 'ko')
