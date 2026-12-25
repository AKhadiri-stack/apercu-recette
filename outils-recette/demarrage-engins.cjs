// Démarrage des missions en rayonnage : 12 tirages par engin. Usage : node demarrage-engins.cjs CEL|NOR (attendu : « scan » partout, aucune erreur)
const path=require("path"),root=path.resolve(__dirname,".."),site=process.argv[2],{ouvrir}=require("./commun3d.cjs");
(async()=>{const t=await ouvrir(root,site==="CEL"?8171:8172);const p=await t.page('demo-chateau-3d/entrepot-v34-portail.html?demo=1#!monde3d.html?demo=1&q=bas',()=>sessionStorage.setItem('cel:demo:teacher','1'));
const er={};p.on('console',m=>{if(m.type()==='error'){const s=m.text().slice(0,500);er[s]=(er[s]||0)+1}});
for(let i=0;i<80&&!(await p.evaluate(()=>!!window.__cel3d?.ready).catch(()=>0));i++)await p.waitForTimeout(500);
let ok={};for(const id of ['ENGIN-1','ENGIN-2','ENGIN-3','ENGIN-4'])for(let k=0;k<12;k++){const r=await p.evaluate(async([s,id])=>{__cel3d.player.g.position.set(s=='NOR'?406:41,0,s=='NOR'?112:52);await __cel3d.game.start(id,{});return __cel3d.game.banc.etape()||'échec'},[site,id]);(ok[id]||={})[r]=(ok[id][r]||0)+1}
console.log(site,JSON.stringify(ok),JSON.stringify(er,null,1));await t.fin()})().catch(e=>console.log(String(e).slice(0,400)));
