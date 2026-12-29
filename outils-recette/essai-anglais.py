"""Fabrique un fichier HTML autonome de l'exercice d'anglais, à ouvrir en local pour écouter la voix : ni base, ni réseau.
Usage : python3 outils-recette/essai-anglais.py SORTIE.html"""
import base64, pathlib, re, sys
R = pathlib.Path(__file__).resolve().parent.parent / 'recette-rc8'; lire = lambda p: (R / p).read_text(encoding='utf-8')
h = lire('modules-entrepot/situations.html'); style = re.search(r'<style>.*?</style>', h, re.S).group(0)
def url(m):
    u = m.group(1).strip('\'"')
    if u.startswith(('data:', '#')): return m.group(0)
    f = (R / 'pedagogie' / u.split('?')[0]).resolve()
    return f"url(data:{'font/woff2' if f.suffix == '.woff2' else 'application/octet-stream'};base64,{base64.b64encode(f.read_bytes()).decode()})" if f.is_file() else 'url(data:,)'
css = re.sub(r'url\(([^)]+)\)', url, lire('pedagogie/charte-gatl.css'))
js = lambda s: '<script>' + s.replace('</script', '<\\/script') + '</script>'
avant = "window.CPRO_NO_AUTO=true;history.replaceState=()=>{};"          # une page ouverte depuis le disque n'a pas le droit de changer d'adresse
seul = "(()=>{const f=window.GATL_SITUATIONS;window.GATL_SITUATIONS=s=>f(s).filter(x=>x.id==='anglais')})();"
voix = """(()=>{const z=document.getElementById('voix'),dire=()=>{const L='speechSynthesis' in window?speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang)):[];z.textContent=L.length?'Voix anglaises trouvées : '+L.map(v=>v.name+' ('+v.lang+')').join(', ')+'.':'Aucune voix anglaise trouvée pour le moment sur cet ordinateur.'};dire();try{speechSynthesis.addEventListener('voiceschanged',dire)}catch{}
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(a&&!/^(blob:|#)/.test(a.getAttribute('href'))){e.preventDefault();z.textContent='Ce lien ne marche pas dans le fichier d’essai.'}},true)})();"""
page = f"""<!doctype html><html lang="fr" data-g="module"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Essai de la voix anglaise · GATL</title>
{style}<style>{css}</style></head><body><main style="padding-bottom:0"><section class="carte"><h2>Fichier d’essai</h2><p>Monte le son, clique sur « Commencer », puis sur « Écouter en anglais » et sur les boutons des mots clés. Rien n’est envoyé.</p><p id="voix" role="status"></p></section></main><main id="app" style="padding-top:0"></main>
{js(avant)}{js(lire('cpro-v4.js'))}{js(lire('pedagogie/impression.js'))}{js(lire('modules-entrepot/situations-donnees.js') + seul)}{js(lire('modules-entrepot/situations.js'))}{js(voix)}</body></html>"""
pathlib.Path(sys.argv[1]).write_text(page, encoding='utf-8'); print(len(page) // 1024, 'Ko')
