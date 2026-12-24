import re,subprocess,sys,os,json,tempfile
os.chdir(sys.argv[1]); n=ko=0
def chk(src,nom,mod):
    global n,ko; n+=1
    with tempfile.NamedTemporaryFile('w',suffix='.mjs' if mod else '.cjs',delete=False) as t: t.write(src)
    r=subprocess.run(['node','--check',t.name],capture_output=True,text=True); os.unlink(t.name)
    if r.returncode: ko+=1; print('KO',nom,r.stderr.strip().splitlines()[-3:][:2])
for f in subprocess.check_output(['git','ls-files','*.js','*.html'],text=True).split():
    if '/vendor/' in f: continue
    s=open(f,errors='replace').read()
    if f.endswith('.js'): chk(s,f,False); continue
    m=re.search(r'id="cel-package">(.*?)</script>',s,re.S)
    if m and m[1].lstrip().startswith('{"pages'):
        for k,v in json.loads(m[1])['modules'].items(): chk(v,f+'::'+k,True)
    s2=re.sub(r'<script type="(application/json|text/plain|importmap)".*?</script>','',s,flags=re.S)
    for i,(a,b) in enumerate(re.findall(r'<script([^>]*)>(.*?)</script>',s2,re.S)):
        if 'src=' in a or not b.strip() or 'json' in a or 'text/plain' in a or 'importmap' in a: continue
        chk(b,f'{f}#{i}','module' in a)
print('scripts',n,'KO',ko)
