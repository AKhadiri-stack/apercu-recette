// PORT=8201 PARTIE=0/4 : une page sur quatre, pour lancer quatre parties en parallèle. Format « impression » : feuille A4, média print.
// Usage : node parcours.cjs RACINE RESULTAT.json
// Ouvre chaque page avec la base coupée (seul le contrôle d'horaires est simulé « ouvert »).
const {chromium}=require('/opt/node22/lib/node_modules/playwright');const http=require('http'),fs=require('fs'),path=require('path');
const PORT=+process.env.PORT||8123,[I,NB]=(process.env.PARTIE||'0/1').split('/').map(Number);const root=process.argv[2],out=process.argv[3];const mime={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',jpg:'image/jpeg',mp4:'video/mp4',svg:'image/svg+xml'};
const srv=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!p.startsWith(root)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':(mime[p.split('.').pop()]||'application/octet-stream')+';charset=utf-8'});fs.createReadStream(p).pipe(r)}).listen(PORT);
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.name=='.git'||e.name=='vendor'?[]:e.isDirectory()?walk(path.join(d,e.name)):e.name.endsWith('.html')?[path.relative(root,path.join(d,e.name))]:[]);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const res=[];
const pages=walk(root).sort().filter((_,i)=>i%NB===I);
for(const [nom,vp] of [['chromebook',{width:1366,height:768}],['smartphone',{width:390,height:844}],['impression',{width:680,height:960}]]){
 const ctx=await b.newContext({viewport:vp,hasTouch:nom=='smartphone',isMobile:nom=='smartphone'});
 await ctx.route(u=>!u.href.startsWith('http://localhost:'+PORT+'')&&/^https?:/.test(u.href),r=>{const u=r.request().url();if(u.includes('/rpc/gatl_student_hours'))return r.fulfill({status:200,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'},contentType:'application/json',body:JSON.stringify({open:true,server_time:new Date().toISOString(),next_change:new Date(Date.now()+36e5).toISOString()})});return r.abort()});
 for(const p of pages){const g=await ctx.newPage();const e=[],n=[],ext=new Set();g.on('pageerror',x=>e.push(String(x).slice(0,200)));g.on('response',r=>{if(r.status()>=400)n.push(r.status()+' '+r.url().replace('http://localhost:'+PORT+'/',''))});g.on('request',r=>{if(!r.url().startsWith('http://localhost')&&/^http/.test(r.url()))ext.add(r.url().replace(/https:\/\/[a-z]{20}\.supabase\.co\/rest\/v1\//,'base:').slice(0,70))});g.on('dialog',d=>d.dismiss());
  try{await g.goto('http://localhost:'+PORT+'/'+p,{waitUntil:'load',timeout:45000});await g.waitForTimeout(900);if(nom=='impression'){await g.emulateMedia({media:'print'});await g.waitForTimeout(150)}
  const i=await g.evaluate(()=>({t:document.title,txt:(document.body?.innerText||'').trim().length,over:document.documentElement.scrollWidth-innerWidth,sansNom:[...document.querySelectorAll('button,a[href],input:not([type=hidden]),select,textarea')].filter(x=>x.offsetParent&&!((x.innerText||'').trim()||x.getAttribute('aria-label')||x.title||x.labels?.length||x.placeholder||x.getAttribute('aria-labelledby')||x.querySelector('img[alt],svg[aria-label]'))).length,h:document.documentElement.dataset.gatlStudentHours||''}));
  res.push({p,nom,...i,e,n,ext:[...ext]})}catch(x){res.push({p,nom,fatal:String(x).slice(0,150),e,n,ext:[...ext]})}
  await g.close()}
 await ctx.close()}
await b.close();srv.close();fs.writeFileSync(out,JSON.stringify(res,null,1));
for(const nom of ['chromebook','smartphone','impression']){const r=res.filter(x=>x.nom==nom);console.log(nom,r.length,'fatal',r.filter(x=>x.fatal).length,'err JS',r.filter(x=>x.e.length).length,'404',r.filter(x=>x.n.length).length,'debord',r.filter(x=>x.over>2).length,'vide',r.filter(x=>x.txt<40).length)}
for(const x of res)if(x.fatal||x.e.length||x.n.length||x.over>2||x.txt<40)console.log(x.nom,x.p,x.fatal||'',x.e.join('|'),x.n.join('|'),'over',x.over,'txt',x.txt);
})();
