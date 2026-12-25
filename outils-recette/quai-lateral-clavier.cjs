// Déchargement latéral au clavier, sans manœuvre assistée : node manuel.cjs CEL|NOR
const {ouvrir}=require('./commun3d.cjs');const site=process.argv[2];
(async()=>{const t=await ouvrir(require('path').resolve(__dirname,'..'),site=='CEL'?8128:8129);
const p=await t.page('demo-chateau-3d/entrepot-v34-portail.html?demo=1#!monde3d.html?demo=1&q=bas',()=>sessionStorage.setItem('cel:demo:teacher','1'));
for(let i=0;i<80&&!(await p.evaluate(()=>!!window.__cel3d?.ready).catch(()=>0));i++)await p.waitForTimeout(500);
await p.evaluate(s=>{__cel3d.player.g.position.set(s=='NOR'?406:41,0,s=='NOR'?112:52);__cel3d.game.start('ENGIN-1',{dockMode:'side'});},site);
await p.waitForTimeout(800);const S=()=>p.evaluate(()=>{const b=__cel3d.game.banc;return{e:b.etape(),v:b.veh(),m:b.mesures(),p:b.palettes()[0]}});
await p.keyboard.down('z');await p.waitForTimeout(800);await p.keyboard.up('z');console.log(site,'avant sécurisation, chariot bloqué :',(await S()).v.z);
for(const s of ['#q-passer','[data-acces=cote]','[data-geste=arret]','[data-geste=cales]','[data-geste=documents]','[data-geste=verrou2]','[data-geste=zone]','[data-geste=bache]','[data-geste=ridelles]','#g-scan'])await p.evaluate(s=>document.querySelector(s).click(),s);
await p.evaluate(()=>{document.activeElement?.blur()});
const tenir=async(k,ok,max=25)=>{await p.keyboard.down(k);const t0=Date.now();let s;do{await p.waitForTimeout(60);s=await S()}while(!ok(s)&&Date.now()-t0<max*1000);await p.keyboard.up(k);await p.waitForTimeout(300);return S()};
// 1. fourches basses : le plateau doit arrêter le chariot
let s=await tenir('z',s=>false,5);console.log('fourches basses contre le camion : z=',s.v.z.toFixed(2),'chocs',s.m.collisions||0,s.m.pick_shocks||0);
s=await tenir('s',s=>s.v.z>(site=='NOR'?105.3:47.3),12);
s=await tenir('r',s=>s.v.lift>1.17);console.log('levée',s.v.lift.toFixed(2));
await p.keyboard.press('l').catch(()=>{});
s=await tenir('z',s=>s.v.carried||s.e=='transport'||false,18);console.log('après avance',JSON.stringify(s.v),s.e);
for(let i=0;i<10&&!s.v.carried;i++){await p.waitForTimeout(500);s=await S()}
if(!s.v.carried)s=await tenir('r',s=>s.v.carried,6);console.log('prise manuelle',s.v.carried,'étape',s.e);
s=await tenir('r',s=>s.v.lift>1.3,6);s=await tenir('s',s=>s.v.z>(site=='NOR'?105.4:47.4),15);s=await tenir('f',s=>s.v.lift<.2,12);
console.log('palette sortie',JSON.stringify(s.v),JSON.stringify(s.m));
await p.screenshot({path:(process.argv[3]||require('os').tmpdir())+`/manuel-${site}.png`});console.log('ERREURS',p.erreurs);await t.fin()})().catch(e=>{console.log('ECHEC',e.message);process.exit(1)});
