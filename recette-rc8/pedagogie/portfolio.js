'use strict';
/* RC7.4 � Portfolio de comp�tences de l'�l�ve (� book �).
   Enregistr� dans la base comme copie personnelle de la mission PORTFOLIO : retrouv� sur tout ordinateur, lisible par son professeur.
   Utilis� par le portail �l�ves (saisie) et le portail professeur (activation, lecture, impression). */
const GATLPortfolio=(()=>{
  const ID='PORTFOLIO';
  const CONTENU={id:ID,title:'Mon portfolio de comp�tences',service:'Portfolio',summary:'Espace personnel de l'�l�ve : comp�tences, missions r�alis�es, stages.',levels:[],competences:[],documents:[],steps:[],open:false,showAutoScore:false,portfolio:true};
  const AUTO=['Je d�couvre','J'y arrive avec de l'aide','J'y arrive seul','Je peux l'expliquer � un autre'];
  const PROFIL=[['presentation','Qui suis-je ?','Ton parcours, ta classe, ce qui te motive.'],['projet','Mon projet','M�tier vis�, poursuite d'�tudes, envies.'],['qualites','Mes qualit�s','Trois qualit�s utiles en logistique, avec un exemple.'],['habilitations','Mes formations et habilitations','Ex. s�curit�, gestes et postures, SST, conduite de chariot.']];
  const MISSION=[['contexte','Le contexte','O� ? Pour qui ? Avec quels documents ou quel mat�riel ?'],['fait','Ce que j'ai fait','Les �tapes de ton travail.'],['appris','Ce que j'ai appris','Une notion, un geste, une m�thode.'],['progres','Ce que je veux am�liorer','Une difficult� et comment tu peux progresser.']];
  const STAGE=[['entreprise','Entreprise et lieu'],['dates','Dates'],['taches','Mes t�ches']];
  // R�f�rentiel Bac Pro M�tiers de la logistique (arr�t� du 8 janvier 2025).
  // Le parcours de seconde GATL est une d�couverte ; les attendus certificatifs E31
  // concernent les �l�ves engag�s dans la sp�cialit�, en premi�re et terminale.
  const BLOCS=[
    ['1','Op�rations logistiques en s�curit�','Supply chain, pr�vention des risques, r�ception, mise en stock et suivi des stocks'],
    ['2','Satisfaction du client','Coordination des activit�s logistiques et qualit� de service'],
    ['3','Efficacit� logistique responsable','Am�lioration des op�rations et responsabilit� environnementale'],
    ['4','Conduite en s�curit�','Engins de manutention : apprentissages et �valuations en situation r�elle']
  ];
  const MOTS_MAX=150;
  const nombreMots=v=>(String(v||'').trim().match(/\S+/g)||[]).length;

  const el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e;};
  const vide=()=>({profil:{},competences:{},missions:[],stages:[]});
  const normal=d=>({profil:{...(d?.profil||{})},competences:{...(d?.competences||{})},missions:Array.isArray(d?.missions)?d.missions:[],stages:Array.isArray(d?.stages)?d.stages:[]});
  const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const lib=c=>window.CPRO?.libelle(c)||'';

  // ---------- impression
  function html(d,{nom='',classe='',positions=new Map()}={}){
    const h=GATLFeuille.h,p=GATLFeuille.para;d=normal(d);
    const bloc=(t,v)=>v?.trim()?'<h4>'+h(t)+'</h4>'+p(v):'';
    const comps=Object.keys(d.competences).sort(CPRO.ordre);
    let x='<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>'+h('Portfolio - '+nom)+'</title><style>'+GATLFeuille.CSS+'.couv{min-height:235mm;display:flex;flex-direction:column;justify-content:center;border:2px solid #5aa9e6;border-radius:6mm;padding:15mm;break-after:page}.couv h1{font-size:30pt}.couv p{font-size:15pt}.fiche{border:1px solid #b9dcf6;border-radius:3mm;padding:4mm 5mm;margin:5mm 0}.fiche h3{margin-top:0}</style></head><body>';
    x+='<div class="outils"><button type="button" id="imp">Imprimer / Enregistrer en PDF</button><span>Dans � Destination �, choisis � Enregistrer au format PDF �.</span></div>';
    x+='<section class="couv"><p>Portfolio de comp�tences</p><h1>'+h(nom||'Nom et pr�nom')+'</h1><p>'+h(classe)+'</p><p>Lyc�e Ch�teau d'�pluches � Saint-Ouen-l'Aum�ne</p></section>';
    x+='<h2>Mon profil</h2>'+(PROFIL.map(([k,t])=>bloc(t,d.profil[k])).join('')||'<p>� compl�ter.</p>');
    x+='<h2>Mes comp�tences</h2>'+(comps.length?'<table><thead><tr><th>Comp�tence</th><th>Mon avis</th><th>Ma preuve</th>'+(positions.size?'<th>Avis du professeur</th>':'')+'</tr></thead><tbody>'+comps.map(c=>'<tr><td><b>'+h(c)+'</b> '+h(lib(c))+'</td><td>'+h(AUTO[d.competences[c].niveau-1]||'-')+'</td><td>'+h(d.competences[c].preuve||'')+'</td>'+(positions.size?'<td>'+h(positions.has(c)?CPRO.niv(positions.get(c))?.label||'':'')+'</td>':'')+'</tr>').join('')+'</tbody></table>':'<p>� compl�ter.</p>');
    x+='<h2>Mes missions</h2>'+(d.missions.map(m=>'<section class="fiche"><h3>'+h(m.titre||'Mission')+(m.date?' � '+h(m.date):'')+'</h3>'+(m.resultat?'<p class="note"><b>'+h(m.resultat.nature)+'</b>'+(m.resultat.detail?' � '+h(m.resultat.detail):'')+(m.resultat.competences?'<br>Comp�tences valid�es par le professeur : '+h(m.resultat.competences):'')+(m.resultat.propositions?'<br>Niveaux propos�s, � confirmer par le professeur : '+h(m.resultat.propositions):'')+'</p>':'')+((m.codes||[]).length?'<p class="note">Comp�tences : '+h(m.codes.join(', '))+'</p>':'')+MISSION.map(([k,t])=>bloc(t,m[k])).join('')+(m.supplyChain||m.difficultes||m.appuis||m.bilan150?'<h4>Bilan professionnel � E31</h4>'+bloc('Ma place dans la supply chain',m.supplyChain)+bloc('Difficult�s rencontr�es',m.difficultes)+bloc('Mes points d'appui',m.appuis)+bloc('D�couvertes et apprentissages',m.bilan150):'')+'</section>').join('')||'<p>� compl�ter.</p>');
    if(d.stages.length)x+='<h2>Mes p�riodes en entreprise</h2>'+d.stages.map(s=>'<section class="fiche"><h3>'+h(s.entreprise||'Entreprise')+'</h3><p>'+h(s.dates||'')+'</p>'+bloc('Mes t�ches',s.taches)+'</section>').join('');
    return x+'</body></html>';
  }
  const resume=d=>{d=normal(d);return {competences:Object.keys(d.competences).length,missions:d.missions.length,stages:d.stages.length,profil:PROFIL.filter(([k])=>d.profil[k]?.trim()).length};};

  // ---------- �l�ve
  let ctx=null,d=null,meta=null,timer,etat,hote,enVol=null,modifie=false;
  const cle=()=>'gatl-brouillon:'+ctx.user.student.id+':portfolio';                 // effac� � la d�connexion, comme les autres brouillons
  function dire(t){if(etat)etat.textContent=t;}
  const changer=()=>{modifie=true;try{sessionStorage.setItem(cle(),JSON.stringify(d));}catch{}dire('Enregistrement.');clearTimeout(timer);timer=setTimeout(sauver,900);};
  async function sauver(){
    clearTimeout(timer);if(!ctx||!d||!modifie)return true;
    if(enVol){await enVol;if(!modifie)return true;}
    const c=ctx,texte=JSON.stringify(d);
    if(!meta.actif){dire('Ton professeur n'a pas encore activ� le portfolio. Ton texte reste sur cette page : enregistre-le en PDF avant de partir.');return true;}
    modifie=false;
    enVol=c.rpc('cel_save_attempt',{p_token:c.token,p_mission:ID,p_version:meta.version,p_team:null,p_answers:JSON.parse(texte),p_step:0,p_steps_done:[],p_base_rev:meta.rev})
      .then(r=>{meta.rev=r.rev;if(!modifie){try{sessionStorage.removeItem(cle());}catch{}}dire('Enregistr� � '+new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}));return true;})
      .catch(e=>{modifie=true;dire(/MISSION_/.test(e.message)?'Le portfolio est ferm� pour l'instant. Ton texte reste sur cette page.':/ACCES_ELEVES_FERME/.test(e.message)?'Enregistrement impossible en dehors des horaires. Enregistre ton portfolio en PDF.':'Pas encore enregistr� : nouvel essai dans un instant.');if(!/MISSION_|ACCES_|SESSION/.test(e.message))timer=setTimeout(sauver,8000);return false;});
    const ok=await enVol;enVol=null;return ok;
  }
  function zone(objet,k,t,aide,ligne=false){
    const l=el('label',t),i=el(ligne?'input':'textarea');if(!ligne)i.rows=3;i.maxLength=ligne?150:1500;i.value=objet[k]||'';if(aide)i.placeholder=aide;
    i.oninput=()=>{objet[k]=i.value;changer();};l.append(i);return l;
  }
  const bouton=(t,f,c='secondary')=>{const b=el('button',t,c);b.type='button';b.onclick=f;return b;};
  // RC8 � Preuve rattach�e � une mission import�e : nature (entra�nement ou �valuation not�e), note publi�e,
  // comp�tences valid�es par le professeur. Une note automatique ou un quiz d'entra�nement n'est jamais pr�sent� comme une �valuation.
  const niveaux=l=>l.map(c=>c.competence+' : niveau '+c.level+'/4').join(' � ');
  const derniere=id=>(ctx.attempts||[]).filter(x=>x.mission_id===id).sort((x,y)=>String(y.updated_at||'').localeCompare(String(x.updated_at||'')))[0];
  function preuve(m){
    if(!m?.source||!ctx)return m?.resultat||null;
    if(/^H:/.test(m.source))return {nature:'Trace enregistr�e sur la plateforme',detail:m.trace||''};
    if(/^PORT-WMS-/.test(m.source)){const g=ctx.jeux?.get(m.source);return g?.best?{nature:'Entra�nement 3D (non not�)',detail:'Meilleur r�sultat d'entra�nement : '+Number(g.best.score).toLocaleString('fr-FR')+'/'+Number(g.best.max).toLocaleString('fr-FR')}:null;}
    const a=derniere(m.source);
    if(!a)return m.resultat||null;
    if(a.grade)return {nature:'�valuation not�e par le professeur',detail:'Note : '+new Intl.NumberFormat('fr-FR').format(Number(a.grade.score))+'/'+new Intl.NumberFormat('fr-FR').format(Number(a.grade.max))+(a.grade.comment?' � � '+a.grade.comment+' �':''),
      // Sans origine connue, un niveau est pr�sent� comme proposition : seul � teacher � vaut validation du professeur.
      competences:niveaux((a.competences||[]).filter(c=>c.source==='teacher')),
      propositions:niveaux([...(a.competences||[]).filter(c=>c.source!=='teacher'),...(a.competences_proposees||[])])};
    return {nature:a.status==='submitted'?'Copie remise � en attente de correction':'Brouillon non remis',detail:''};
  }
  const faites=()=>ctx.missions.filter(m=>m.id!==ID&&(/^PORT-WMS-/.test(m.id)?!!ctx.jeux.get(m.id)?.best:ctx.attempts.some(a=>a.mission_id===m.id)));
  const codesDe=id=>(window.CPRO?.IDS[id]?.c||[]).filter(CPRO.estCode);
  function dessiner(){
    hote.replaceChildren();
    const tete=el('div',null,'pf-tete');tete.append(el('h1','Mon portfolio de comp�tences'),bouton('Imprimer / PDF',()=>{if(!GATLFeuille.ouvrir(html(d,{nom:ctx.user.student.display_name,classe:ctx.user.class?.label||ctx.user.class?.code||'',positions:ctx.positions})))dire('Autorise l'ouverture de fen�tres pour imprimer.');},''));
    etat=el('p',meta.actif?'Ton portfolio s'enregistre tout seul.':'Ton professeur n'a pas encore activ� le portfolio. Tu peux le pr�parer et l'enregistrer en PDF.','status');etat.setAttribute('role','status');
    hote.append(tete,el('p','Garde une trace de tes comp�tences et de tes missions. Il te servira pour tes stages, tes oraux et tes entretiens.'),etat);
    const exemples=el('p',null,'pf-preuve');
    const lien=el('a','Voir trois exemples fictifs de portfolio');
    lien.href='pedagogie/conduite-seance.html#portfolios';lien.target='_blank';lien.rel='noopener';
    exemples.append(lien,el('span',' � Ces exemples montrent comment choisir une trace et expliquer un progr�s. Ils ne seront pas ajout�s � ton dossier.'));
    hote.append(exemples);
    const sec=(t,aide,ouvert)=>{const s=el('details',null,'pf-sec');s.open=ouvert;s.append(el('summary',t));if(aide)s.append(el('p',aide));hote.append(s);return s;};
    const s1=sec('1. Mon profil','',true);for(const [k,t,a] of PROFIL)s1.append(zone(d.profil,k,t,a));
    // comp�tences
    const s2=sec('2. Mes comp�tences','Choisis ton niveau, puis donne une preuve : un exercice, un geste, un document.',true);
    const proposees=[...new Set(faites().flatMap(m=>codesDe(m.id)).concat([...ctx.positions.keys()]))].filter(c=>!d.competences[c]).sort(CPRO.ordre);
    for(const c of Object.keys(d.competences).sort(CPRO.ordre)){
      const o=d.competences[c],f=el('div',null,'pf-comp');f.append(el('b',c+' � '+lib(c)));{const r=window.GATLReperes?.code(c);if(r)f.append(r);}
      if(ctx.positions.has(c))f.append(el('small','Avis du professeur : '+(CPRO.niv(ctx.positions.get(c))?.label||'-')));
      const l=el('label','Mon avis '),s=el('select');s.append(new Option('Choisir.',''));AUTO.forEach((t,i)=>s.append(new Option(t,String(i+1))));s.value=o.niveau?String(o.niveau):'';s.onchange=()=>{o.niveau=Number(s.value)||0;changer();};l.append(s);
      f.append(l,zone(o,'preuve','Ma preuve','Ex. : j'ai contr�l� trois palettes et not� les �carts.'),bouton('Retirer',()=>{if((o.preuve||'').trim()&&!confirm('Retirer cette comp�tence et sa preuve ?'))return;delete d.competences[c];changer();dessiner();}));s2.append(f);
    }
    if(proposees.length){const b=el('div',null,'pf-choix');b.append(el('p','Comp�tences que tu as travaill�es :'));for(const c of proposees)b.append(bouton('+ '+c+' � '+lib(c),()=>{d.competences[c]={niveau:0,preuve:''};changer();dessiner();}));s2.append(b);}
    const l2=el('label','Ajouter une autre comp�tence '),s=el('select');s.append(new Option('Choisir dans la liste.',''));for(const c of Object.keys(CPRO.REF).filter(c=>CPRO.estCode(c)&&!d.competences[c]).sort(CPRO.ordre))s.append(new Option(c+' � '+lib(c),c));
    s.onchange=()=>{if(!s.value)return;d.competences[s.value]={niveau:0,preuve:''};changer();dessiner();};l2.append(s);s2.append(l2);
    // Rep�res du r�f�rentiel : ne jamais transformer automatiquement un score en comp�tence valid�e.
    const ref=sec('Rep�res du r�f�rentiel � M�tiers de la logistique','Les comp�tences sont positionn�es par le professeur. Tes exercices et ton auto�valuation servent de preuves, pas de validation automatique.',false);
    ref.append(el('p','R�f�rence : baccalaur�at professionnel � M�tiers de la logistique �, arr�t� du 8 janvier 2025 (JO du 7 f�vrier 2025), RNCP 40687. Les blocs ci-dessous reprennent les p�les d'activit�s du dipl�me.','muted'));
    ref.append(el('p','V�rifi� le 19/12/2026 : les codes CPRO des exercices (ex. C1.6.1) sont ceux de l'annexe III de l'arr�t� du 8 janvier 2025 (blocs 1 � 4). Le guide d'accompagnement p�dagogique n'a pas �t� consult�.','muted'));
    for(const [code,titre,description] of BLOCS){const bloc=el('div',null,'pf-comp');bloc.append(el('strong','Bloc '+code+' � '+titre),el('p',description));ref.append(bloc);}
    // missions
    const s3=sec('3. Mes missions r�alis�es','Choisis les missions dont tu es fier et raconte-les avec tes mots.',true);
    d.missions.forEach((m,i)=>{const f=el('fieldset',null,'pf-mission');f.append(el('legend',m.titre||'Mission'));
      if(!m.source)f.append(zone(m,'titre','Titre de la mission','Ex. : r�ception d'un camion au lyc�e',true));
      f.append(zone(m,'date','Date','',true));if(m.codes?.length)f.append(el('p','Comp�tences : '+m.codes.join(', '),'muted'));
      {const r=preuve(m);if(r){m.resultat=r;const b=el('div',null,'pf-preuve');b.append(el('strong','Preuve � '+r.nature));if(r.detail)b.append(el('p',r.detail));if(r.competences)b.append(el('p','Comp�tences valid�es par le professeur : '+r.competences));if(r.propositions)b.append(el('p','Niveaux propos�s, � confirmer par le professeur : '+r.propositions));f.append(b);}}
      for(const [k,t,a] of MISSION)f.append(zone(m,k,t,a));
      const bilan=el('fieldset',null,'pf-bilan');bilan.append(el('legend','Bilan professionnel � E31 (premi�re / terminale)'));
      bilan.append(el('p','Situe ta mission dans la supply chain, indique tes difficult�s, tes points d'appui et tes apprentissages. Pour l'�preuve E31, le bilan des d�couvertes et apprentissages est limit� � 150 mots.'));
      bilan.append(zone(m,'supplyChain','Ma place dans la supply chain','Ex. fournisseur  r�ception  stockage  pr�paration  client'));
      bilan.append(zone(m,'difficultes','Difficult�s rencontr�es','Ex. �cart de quantit� sur le bon de livraison'));
      bilan.append(zone(m,'appuis','Mes points d'appui','Ex. proc�dure de contr�le et aide du responsable'));
      const apprentissage=zone(m,'bilan150','Mes d�couvertes et apprentissages (150 mots maximum)','Ce que cette situation m'a appris.');
      const compteur=el('small',nombreMots(m.bilan150)+' / '+MOTS_MAX+' mots');
      const champ=apprentissage.querySelector('textarea');
      if(champ)champ.addEventListener('input',()=>{compteur.textContent=nombreMots(champ.value)+' / '+MOTS_MAX+' mots';compteur.style.color=nombreMots(champ.value)>MOTS_MAX?'#a21d32':'';});
      bilan.append(apprentissage,compteur);f.append(bilan);
      f.append(bouton('Retirer cette mission',()=>{if(!confirm('Retirer cette mission de ton portfolio ?'))return;d.missions.splice(i,1);changer();dessiner();}));s3.append(f);});
    const reste=faites().filter(m=>!d.missions.some(x=>x.source===m.id));
    if(reste.length){const b=el('div',null,'pf-choix');b.append(el('p','Exercices que tu as faits :'));for(const m of reste)b.append(bouton('+ '+m.title,()=>{const a=derniere(m.id),q=a?.submitted_at||a?.updated_at;d.missions.push({id:uid(),source:m.id,titre:m.title,date:q?new Date(q).toLocaleDateString('fr-FR'):'',codes:codesDe(m.id)});changer();dessiner();}));s3.append(b);}
    // 19/12 � Traces des anciennes versions et plateformes (depuis octobre) : titre, date et statut, sans note.
    {const STAT={draft:'brouillon',submitted:'remis',abandoned:'abandonn�',repondu:'r�pondu',in_progress:'en cours'},NAT={module:'Module d'entra�nement',exercice:'Exercice','jeu-3d':'Entrep�t 3D',quiz:'Quiz','simulation-commande':'Simulation achat-vente','simulation-profil':'Simulation achat-vente',evaluation:'�valuation'};
     const vus=new Map();for(const h of ctx.historique||[]){if(h.source==='visite')continue;if(h.source==='exercice'&&ctx.attempts.some(a=>a.mission_id===h.titre))continue;const k=h.source+':'+h.titre;if(!vus.has(k))vus.set(k,h);}
     const libre=[...vus.values()].filter(h=>!d.missions.some(x=>x.source==='H:'+h.source+':'+h.titre));
     if(libre.length){const b=el('div',null,'pf-choix');b.append(el('p','Tes traces enregistr�es depuis octobre (anciennes versions des modules) :'));
       for(const h of libre){const t=(window.CPRO?.IDS?.[h.titre]?.t)||h.titre,dt=h.date?new Date(h.date).toLocaleDateString('fr-FR'):'',st=STAT[h.statut]||h.statut||'';
         b.append(bouton('+ '+(NAT[h.source]||h.source)+' � '+t+(dt?' � '+dt:''),()=>{d.missions.push({id:uid(),source:'H:'+h.source+':'+h.titre,titre:(NAT[h.source]||h.source)+' � '+t,date:dt,trace:(NAT[h.source]||h.source)+(st?' � '+st:'')+(dt?' � '+dt:''),codes:codesDe(h.titre)});changer();dessiner();}));}
       s3.append(b);}}
    s3.append(bouton('+ Ajouter une mission personnelle',()=>{d.missions.push({id:uid(),titre:'',date:'',codes:[]});changer();dessiner();}));
    // stages
    const s4=sec('4. Mes p�riodes en entreprise','',d.stages.length>0);
    d.stages.forEach((m,i)=>{const f=el('fieldset',null,'pf-mission');f.append(el('legend','P�riode '+(i+1)));for(const [k,t] of STAGE)f.append(zone(m,k,t,'',k!=='taches'));f.append(bouton('Retirer',()=>{if(!confirm('Retirer cette p�riode ?'))return;d.stages.splice(i,1);changer();dessiner();}));s4.append(f);});
    s4.append(bouton('+ Ajouter une p�riode en entreprise',()=>{d.stages.push({id:uid()});changer();dessiner();}));
  }
  const vue=v=>{const c=document.getElementById('catalog');for(const x of ['portfolio','memos','documents'])c.classList.toggle('vue-'+x,v===x);document.querySelectorAll('#eleveOnglets button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.vue===v)));};
  async function ouvrir(){
    vue('portfolio');hote=document.getElementById('portfolio');
    if(d){dessiner();return;}
    hote.replaceChildren(el('p','Chargement de ton portfolio.'));const c=ctx;
    const [t,mine,hist]=await Promise.all([c.rpc('cel_load_attempt',{p_token:c.token,p_mission:ID,p_team:null}).catch(e=>e),c.rpc('gatl_cpro_mine',{p_token:c.token}).catch(()=>null),c.rpc('gatl_s_portfolio_historique',{p_token:c.token}).catch(()=>[])]);
    if(ctx?.token!==c.token)return;
    if(t instanceof Error){hote.replaceChildren(el('p','Ton portfolio ne peut pas �tre charg� pour le moment. Rien n'est perdu : r�essaie dans un instant.'),bouton('R�essayer',ouvrir));return;}
    const a=c.assignations.find(x=>x.mission_id===ID);
    meta={actif:Boolean(a?.unlocked),version:t?.mission_version||a?.version||1,rev:t?.rev||0};
    ctx.historique=Array.isArray(hist)?hist:[];
    ctx.positions=new Map((mine?.visible?mine.positions:[]).map(p=>[p.competence,p.niveau]));
    d=normal(t?.answers);
    try{const b=JSON.parse(sessionStorage.getItem(cle())||'null');if(b){d=normal(b);modifie=true;}}catch{}
    dessiner();if(modifie)sauver();
  }
  function donnees(x){                                              // appel� � chaque actualisation du catalogue
    const neuf=!ctx||ctx.token!==x.token;
    if(neuf){d=null;meta=null;modifie=false;}
    ctx={...x,positions:neuf?new Map():ctx.positions,historique:neuf?[]:ctx.historique};
    if(meta){const a=x.assignations.find(y=>y.mission_id===ID),avant=meta.actif;meta.actif=Boolean(a?.unlocked);if(!avant&&meta.actif){if(!meta.rev)meta.version=a.version||1;if(modifie)sauver();else dire('Ton portfolio s'enregistre tout seul.');}}
    const n=document.getElementById('eleveOnglets');n.hidden=false;
    if(!n.childElementCount)for(const [v,t] of [['exercices','Mes exercices'],['memos','Mes m�mos'],['documents','Mes documents'],['portfolio','Mon portfolio']]){const b=bouton(t,()=>{if(v==='portfolio')return ouvrir();sauver();vue(v);if(v==='documents')GATLDocuments.eleve(document.getElementById('documentsEleve'),ctx).catch(()=>{document.getElementById('documentsEleve').textContent='Les documents ne sont pas disponibles pour le moment.';});if(v==='memos')GATLMemos.eleve(document.getElementById('memosEleve'),ctx).catch(()=>{document.getElementById('memosEleve').textContent='Les m�mos ne sont pas disponibles pour le moment.';});});b.dataset.vue=v;b.setAttribute('aria-pressed',String(v==='exercices'));n.append(b);}
    if(!n.querySelector('.lien-pfmp')){const a=document.createElement('a');a.className='lien-pfmp button secondary';a.href='pedagogie/PFMP-Carnet.html';a.target='_blank';a.rel='noopener';a.textContent='Mon dossier PFMP ?';n.append(a);}
  }
  async function fermer(){const ok=await sauver();if(ok===false&&!confirm('Ton portfolio n'est pas encore enregistr�. Te d�connecter quand m�me ?'))return false;clearTimeout(timer);ctx=d=meta=null;modifie=false;const n=document.getElementById('eleveOnglets');if(n){n.hidden=true;vue('exercices');}for(const x of ['portfolio','memosEleve','documentsEleve'])document.getElementById(x)?.replaceChildren();return true;}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)sauver();});
  return {ID,CONTENU,AUTO,html,resume,donnees,fermer,vide};
})();
window.GATLPortfolio=GATLPortfolio;

