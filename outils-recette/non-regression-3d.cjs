// Non-régression 3D : node nonreg.cjs CEL|NOR  → quai arrière (décharger, charger), rangement ENGIN-1 et ENGIN-2
const {ouvrir}=require('./commun3d.cjs');const site=process.argv[2];
(async()=>{const t=await ouvrir(require('path').resolve(__dirname,'..'),site=='CEL'?8131:8132);
const p=await t.page('demo-chateau-3d/entrepot-v34-portail.html?demo=1#!monde3d.html?demo=1&q=bas',()=>sessionStorage.setItem('cel:demo:teacher','1'));
for(let i=0;i<80&&!(await p.evaluate(()=>!!window.__cel3d?.ready).catch(()=>0));i++)await p.waitForTimeout(500);
for(const [id,o] of [['ENGIN-1',{dockMode:'unload'}],['ENGIN-1',{dockMode:'load'}],['ENGIN-1',{}],['ENGIN-2',{}]]){try{
 await p.evaluate(([s,id,o])=>{__cel3d.player.g.position.set(s=='NOR'?406:41,0,s=='NOR'?112:52);__cel3d.game.start(id,o);},[site,id,o]);await p.waitForTimeout(700);
 if(o.dockMode)await p.screenshot({path:`${process.argv[3]||require('os').tmpdir()}/arriere-${site}-${o.dockMode}.png`});
 if(o.dockMode)for(const s of ['#q-passer','[data-acces=rampe]','[data-geste=arret]','[data-geste=cales]','[data-geste=documents]','[data-geste=plancher]','[data-geste=pont]'])await p.evaluate(s=>document.querySelector(s).click(),s);
 await p.evaluate(()=>document.querySelector('#g-scan')?.click());
 const plan=await p.evaluate(()=>{__cel3d.game.debug.startAuto();return __cel3d.game.debug.autoOp()});
 let pris=null;for(let i=0;i<40&&!pris;i++){await p.waitForTimeout(400);pris=await p.evaluate(()=>__cel3d.game.banc.veh()?.carried)}
 console.log(site,id,o.dockMode||'',"plan",plan,'prise',pris,'étape',await p.evaluate(()=>__cel3d.game.banc.etape()));
}catch(e){console.log(site,id,o.dockMode,'ECHEC',e.message.slice(0,200))}}
console.log('ERREURS',p.erreurs);await t.fin()})();
