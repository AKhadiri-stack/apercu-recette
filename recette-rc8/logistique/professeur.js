'use strict';
const endpoint = 'https://bknuhbaitmtmtvkfeyxf.supabase.co/rest/v1/rpc/';
const key = "sb_publishable_vu4hGF4zOuoVznb37djYMQ_IVRzmro0";
const $ = id => document.getElementById(id);
const authUrl = new URL('../../../auth/v1/', endpoint).href;
const keyName = 'gatl-session-professeur';
let session = null;
let missions = [], classes = [], rows = [];
let detailSeq = 0, listingSeq = 0, resourceSeq = 0, liveSeq = 0;
let liveTimer, liveSignature;
const views = {
  direct:{button:'adminBtn',title:'Suivi en direct'},
  copies:{button:'copiesBtn',title:'Copies rendues'},
  correction:{button:'correctionBtn',title:'Correction'},
  bibliotheque:{button:'libraryBtn',title:'Biblioth�que'}
};
let view='direct';
let displayedRows=[];
const fmt = new Intl.NumberFormat('fr-FR',{maximumFractionDigits:2});
const labels = values => values.filter(Boolean).join(' � ');
const date = value => value ? new Date(value).toLocaleString('fr-FR') : '-';
function el(tag,text,cls) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}
function status(message) { $('status').textContent = message; }
async function call(url, body, token) {
  const response = await fetch(url,{method:'POST',headers:{
    'Content-Type':'application/json',apikey:key,...(token ? {Authorization:'Bearer '+token}: {})
  },body:JSON.stringify(body)});
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.message || 'Service indisponible');
  return result;
}
function saveSession(tokens) {
  session = {...tokens, expires:Date.now() + tokens.expires_in*1000};
  sessionStorage.setItem(keyName,JSON.stringify(session));
}
let refreshSession;
async function rpc(name,body={}) {
  if (session.expires < Date.now()+30000) {
    if (!refreshSession) refreshSession = call(authUrl+'token?grant_type=refresh_token',{refresh_token:session.refresh_token})
      .then(saveSession).finally(() => {refreshSession = null;});
    await refreshSession;
  }
  return call(endpoint+name,body,session.access_token);
}
function clear() {
  sessionStorage.removeItem(keyName);
  session = null;
  ++detailSeq; ++listingSeq; ++resourceSeq; ++liveSeq;
  clearTimeout(liveTimer); $('liveRows').replaceChildren(); liveSignature = null;
  rows=[]; displayedRows=[];
  $('resource').replaceChildren(); $('results').replaceChildren(); $('copy').replaceChildren();
  $('app').hidden = true; $('logout').hidden = true; $('login').hidden = false;
}
function grid(headers,rows) {
  const table = el('table'), header = table.createTHead().insertRow(), body = table.createTBody();
  for (const label of headers) {const th = el('th',label); th.scope='col'; header.append(th);}
  for (const values of rows) {
    const tr = body.insertRow();
    for (const value of values) {
      const td = tr.insertCell();
      if (value instanceof Node) td.append(value);
      else td.textContent = value ?? '-';
    }
  }
  return table;
}
function setOptions(select, options, placeholder) {
  select.replaceChildren(new Option(placeholder,''));
  for (const [value,label] of options) select.append(new Option(label,value));
}
async function enter() {
  await rpc('cel_t_me');
  [missions,classes] = await Promise.all([rpc('cel_catalog'),rpc('cel_t_classes')]);
  classes = classes.filter(c => !c.archived);
  setOptions($('mission'),missions.map(m=>[m.id,m.title]),'Choisir un exercice');
  setOptions($('taskFilter'),missions.map(m=>[m.id,m.title]),'Tous les exercices');
  setOptions($('classFilter'),classes.map(c=>[c.id,c.label]),'Toutes mes classes');
  $('login').hidden = true; $('logout').hidden = false; $('app').hidden = false;
  const params=new URLSearchParams(location.search);
  const preferred=classes.find(c=>c.id===params.get('classe') || c.code===params.get('classe'));
  if (preferred) $('classFilter').value=preferred.id;
  const exercise=params.get('exercice');
  if (missions.some(m=>m.id===exercise)) $('taskFilter').value=exercise;
  tab(Object.hasOwn(views,params.get('vue')) ? params.get('vue') : 'direct');
}
$('login').addEventListener('submit',async event => {
  event.preventDefault();
  const button = event.currentTarget.querySelector('button');
  button.disabled = true;
  $('loginStatus').textContent = 'Connexion.';
  try {
    saveSession(await call(authUrl+'token?grant_type=password',{email:$('email').value.trim(),password:$('password').value}));
    $('password').value = '';
    await enter();
    $('loginStatus').textContent = '';
  } catch { clear(); $('loginStatus').textContent = 'Connexion refus�e. V�rifiez votre compte professeur.'; }
  finally { button.disabled = false; }
});
$('logout').addEventListener('click',async () => {
  const token = session?.access_token;
  clear();
  if (token) {try {await call(authUrl+'logout?scope=local',{},token);} catch {}}
});
function scheduleRefresh() {
  clearTimeout(liveTimer);
  if (!session || view==='bibliotheque') return;
  liveTimer=setTimeout(async ()=>{
    if (!document.hidden) await refreshDashboard();
    scheduleRefresh();
  },5000);
}
function tab(name) {
  view=name;
  const library=name==='bibliotheque';
  $('library').hidden=!library;
  $('admin').hidden=library;
  $('live').hidden=name!=='direct';
  $('copy').hidden=name!=='correction';
  $('dashboardTitle').textContent=views[name].title;
  $('resultsTitle').textContent=name==='direct'?'Copies enregistr�es':name==='copies'?'Remises de la s�lection':'Choisir une copie � corriger';
  for (const [id,config] of Object.entries(views)) {
    const selected=id===name;
    $(config.button).classList.toggle('secondary',!selected);
    $(config.button).setAttribute('aria-pressed',String(selected));
  }
  status('');
  if (!library) {
    renderRows();
    refreshDashboard();
  }
  scheduleRefresh();
}
for (const [name,config] of Object.entries(views)) $(config.button).onclick=()=>tab(name);
const bank = id => missions.some(m=>m.id===id && m.bank);
function expandable(label, content) {
  const details = el('details');
  details.append(el('summary',label),content);
  return details;
}
function questions(data) {
  return (data.steps || []).flatMap(step => (step.questions || []).map(q=>({...q,annex:step.title.split(' � ')[0]})));
}
function expected(entry) {
  if (!entry) return '-';
  if (entry.manual) return '� relire';
  if ('value' in entry) return String(entry.value);
  if (entry.values) return entry.values.join(' � ');
  if (entry.cells) return Object.entries(entry.cells).map(([k,v])=>k+' = '+v.value).join(' � ');
  return 'Voir le corrig� d�taill�';
}
function metadata(m) { try { return JSON.parse(m.note || '{}'); } catch { return {}; } }
async function resource() {
  const version = ++resourceSeq;
  const box = $('resource');
  box.replaceChildren();
  const item = missions.find(m=>m.id===$('mission').value);
  if (!item) return;
  status('Ouverture du dossier enseignant.');
  try {
    const m=await rpc('cel_t_get_mission',{p_id:item.id,p_version:item.version});
    if (version !== resourceSeq || !session) return;
    const c=m.content, mark=m.answer_key || {}, info=metadata(m);
    const tools = el('div',null,'toolbar');
    const test=el('button','Tester en mode �l�ve'); test.type='button';
    const preview=el('div'); tools.append(test);
    test.disabled=!c.steps?.length;
    test.onclick=()=>{
      if (preview.firstChild) {preview.replaceChildren(); test.textContent='Tester en mode �l�ve'; return;}
      const frame=el('iframe'); frame.title='Aper�u �l�ve sans sauvegarde'; frame.src=m.id==='CAP-BUS-27'?'cap-bus-ligne-27.html?apercu=1':'activites-gatl.html?apercu='+encodeURIComponent(m.id);
      preview.append(frame); test.textContent='Fermer l'aper�u';
    };
    const assign = el('form',null,'work screen-only');
    const select = el('select'); select.id='assignClass';
    const label=el('label','Classe � laquelle attribuer ce TP'); label.htmlFor=select.id;
    setOptions(select,classes.map(cls=>[cls.id,cls.label]),'Choisir une classe');
    const button = el('button','Attribuer et ouvrir'); const lock = el('button','Verrouiller','secondary'); lock.type='button';
    const summary = el('p',null,'status'); summary.setAttribute('role','status');
    const actions = el('div',null,'toolbar'); actions.append(button,lock);
    assign.append(label, select, actions, summary);
    function assigned() {
      const a = classes.find(cls=>cls.id===select.value)?.assignments.find(a=>a.mission_id===m.id);
      summary.textContent=a ? (a.unlocked?'Actuellement accessible � cette classe.':'Actuellement verrouill� pour cette classe.') : 'Choisissez une classe pour g�rer l'acc�s.';
      button.disabled=!select.value; lock.disabled=!a?.unlocked;
      return a;
    }
    select.onchange=assigned; assigned();
    async function assignToClass(unlocked) {
      const a=assigned(), cls=classes.find(cls=>cls.id===select.value);
      if (!cls) return;
      button.disabled=lock.disabled=true;
      try {
        await rpc('cel_t_assign',{p_class:cls.id,p_mission:m.id,p_version:m.version,p_unlocked:unlocked,p_due:a?.due_at || null});
        classes=(await rpc('cel_t_classes')).filter(cls=>!cls.archived); assigned();
      } catch { assigned(); summary.textContent='Attribution impossible. R�essayez.'; }
    }
    assign.onsubmit=event=>{event.preventDefault();assignToClass(true);}; lock.onclick=()=>assignToClass(false);
    const corrig� = el('div',null,'scroll');
    corrig�.append(grid(['Annexe et question','Corrig� et crit�res','Points'],questions(c).map(q=>[q.annex+' � '+q.label,info.corrections?.[q.id] || expected(mark[q.id]),mark[q.id]?.points ?? 0])));
    if (m.id==='CAP-BUS-27') {
      const guide=el('a','D�roul� et sujet imprimable');
      guide.href='cap-bus-ligne-27.html?guide=1'; guide.target='_blank'; guide.rel='noopener';
      const print=el('button','Imprimer le corrig�','secondary'); print.type='button';
      print.onclick=()=>{
        const doc=window.open('','_blank');
        if (!doc) { status('Autorisez l'ouverture de la fen�tre d'impression.'); return; }
        doc.document.title='Corrig� � Ligne 27';
        const style=el('style','@page{size:A4;margin:13mm}body{font:11pt/1.35 Arial,sans-serif;color:#14243b}table{border-collapse:collapse;width:100%}td,th{border:1px solid #8a9ab1;padding:5px;text-align:left}tr{break-inside:avoid}');
        doc.document.head.append(style);
        doc.document.body.append(el('h1',m.title),el('p','Corrig� professeur � 1 point par d�cision � Total sur 20'),corrig�.cloneNode(true));
        doc.focus(); doc.print();
      };
      tools.append(guide,print);
    }
    const hints = el('div',null,'scroll');
    if (c.hints) hints.append(grid(['Annexe','Premier indice','Deuxi�me indice'],c.hints));
    if (info.images) hints.append(expandable('Cadrage des deux preuves visuelles',el('p',info.images.join('\n\n'),'prompt')));
    const rubric=el('div',null,'scroll');
    if (c.rubric) rubric.append(grid(['Objectif','N1 � Non atteint','N2 � Partiellement atteint','N3 � Atteint','N4 � D�pass�'],c.rubric));
    const dossier=el('div',null,'docs');
    dossier.append(el('p','PARTIE R�SERV�E � L'ENSEIGNANT','notice'),
      expandable('Guide d'animation et bilan',el('p',info.guide || 'Consulter le d�roul� dans le TP �l�ve.')),
      expandable('Corrig� et bar�me',corrig�),expandable('Cartes indices et preuves',hints),expandable('Grille d'�valuation',rubric));
    box.append(el('h2',m.title),el('p',labels([c.levels?.join(' / '),c.duration+' min',c.production])),tools,preview,dossier,assign);
    status('');
  } catch { if (version===resourceSeq) status('Impossible d'ouvrir le dossier enseignant.'); }
}
$('mission').onchange=resource;
function signalText(kind) {
  if (kind==='focus_lost' || kind==='blur') return '�cran quitt�';
  if (['focus_gained','return','blur_long'].includes(kind)) return 'Retour � la page';
  return kind==='bulk_insert' ? 'Ajout soudain � IA � v�rifier' : 'Collage ou d�p�t bloqu�';
}
async function loadLive() {
  if (!session || view!=='direct') return;
  const seq=++liveSeq, selected=$('taskFilter').value;
  try {
    const entries=selected && !bank(selected) ? rows.map(row=>({
      class_code:row.class_code,student:row.owner_name||row.owner_label,attempt_id:row.id,
      mission_id:row.mission_id,mission:row.mission_title,state:row.status,updated_at:row.updated_at,current_step:row.current_step
    })) : await rpc('cel_t_live_bank',{p_class:$('classFilter').value||null,p_mission:selected||null});
    if (seq!==liveSeq || !session || view!=='direct') return;
    const signature=JSON.stringify(entries);
    if (signature!==liveSignature) {
      liveSignature=signature;
      const match=entries.filter(r=>r.state!=='not_started');
      const remises=new Set(entries.filter(r=>r.state==='submitted').map(r=>r.attempt_id));
      const alerts=entries.filter(r=>(Number(r.blocked_paste)||0)+(Number(r.bulk_insert)||0)+(Number(r.tab_exits)||0)>0);
      $('liveSummary').textContent=entries.length ? match.length+' / '+entries.length+' ont ouvert un TP � '+remises.size+' copie(s) remise(s) � '+alerts.length+' �l�ve(s) avec un signal de suivi' : 'Aucune activit� enregistr�e pour cette s�lection.';
      const box=$('liveRows');
      box.replaceChildren();
      if (entries.length) box.append(grid(['�l�ve','Exercice','Avancement','Derni�re sauvegarde','Signaux de suivi','Copie'],entries.map(row=>{
        const state=row.state==='submitted' ? 'Remis' : row.state==='not_started' ? '� commencer' : Number(row.current_step)>0 ? '�tape '+row.current_step : 'Briefing ouvert';
        const activity=state+(row.total>0?' � '+row.answered+'/'+row.total+' questions renseign�es':'');
        const flags=el('div',null,'signalCell');
        if (row.blocked_paste>0) flags.append(el('span',row.blocked_paste+' collage(s) bloqu�(s)','signal'));
        if (row.bulk_insert>0) flags.append(el('span','� v�rifier � '+row.bulk_insert+' insertion(s) de texte','signal'));
        if (row.tab_exits > 0) flags.append(el('span',row.tab_exits+' sortie(s) de l'onglet � '+Math.round(row.hidden_seconds || 0)+' s','signal'));
        const button=el('button',row.state==='submitted'?'Corriger':'Voir le brouillon','secondary');
        button.type='button'; button.disabled=!row.attempt_id;
        button.onclick=()=>openCopy(rows.find(x=>x.id===row.attempt_id) || {
          id:row.attempt_id,mission_id:row.mission_id,mission_title:row.mission,class_code:row.class_code,owner_name:row.student
        });
        return [row.student+' � '+row.class_code,row.mission,activity,date(row.updated_at),flags.childElementCount?flags:'-',button];
      })));
    }
    $('liveStatus').textContent='Actualis� � '+new Date().toLocaleTimeString('fr-FR');
  } catch {
    if (seq===liveSeq) $('liveStatus').textContent='Suivi momentan�ment indisponible. Nouvel essai dans 5 s.';
  }
}
function reviewText(row) {return row.released?'Valid�e': row.score != null?'� valider':row.status==='submitted'?'Remise':'Brouillon';}
function listing(row) {return [row.class_code,row.owner_name||row.owner_label,row.mission_title,reviewText(row),date(row.submitted_at),row.auto_score == null ? '-' : fmt.format(row.auto_score)+' / '+row.auto_max,row.score == null ? '-' : fmt.format(row.score)+' / '+row.max];}
function renderRows() {
  displayedRows=view==='direct'?rows:rows.filter(row=>row.status==='submitted');
  $('resultsSummary').textContent=displayedRows.length?displayedRows.length+' copie(s) dans cette vue':
    (view==='direct'?'Aucune sauvegarde pour cette s�lection.':'Aucune copie rendue pour cette s�lection. Les brouillons restent visibles dans Suivi en direct.');
  $('results').replaceChildren();
  if (displayedRows.length) $('results').append(grid(['Classe','�l�ve','Exercice','�tat','Remise','Auto','Note','Copie'],displayedRows.map(row=>{
    const button=el('button',row.status==='submitted'?'Corriger':'Voir le brouillon','secondary screen-only');
    button.type='button'; button.onclick=()=>openCopy(row);
    return [...listing(row),button];
  })));
}
async function loadRows() {
  const version=++listingSeq;
  const p_filter={};
  if ($('classFilter').value) p_filter.class_id=$('classFilter').value;
  if ($('taskFilter').value) p_filter.mission_id=$('taskFilter').value;
  try {
    const result=await rpc('cel_t_attempts',{p_filter});
    if (!session || version!==listingSeq || view==='bibliotheque') return;
    if (!Array.isArray(result)) throw new Error('R�sultat indisponible');
    if (JSON.stringify(rows)!==JSON.stringify(result) || /^(Impossible|Chargement)/.test($('resultsSummary').textContent)) {
      rows=result; renderRows();
    }
  } catch {
    if (version===listingSeq && view!=='bibliotheque') $('resultsSummary').textContent='Impossible d'actualiser les copies. R�essayez avec Actualiser.';
  }
}
async function refreshDashboard() {
  if (!session || view==='bibliotheque') return;
  const selected=$('taskFilter').value;
  if (selected && !bank(selected)) {
    await loadRows();
    if (selected===$('taskFilter').value) await loadLive();
  } else {
    await Promise.all([loadRows(),loadLive()]);
  }
}
function changeFilters() {
  ++detailSeq; ++liveSeq; ++listingSeq;
  rows=[]; liveSignature=null;
  $('copy').replaceChildren();
  $('liveRows').replaceChildren();
  $('liveSummary').textContent='Chargement de l'avancement.';
  renderRows();
  $('resultsSummary').textContent='Chargement des copies.';
  refreshDashboard();
}
$('classFilter').onchange=changeFilters; $('taskFilter').onchange=changeFilters;
$('refresh').onclick=refreshDashboard;
function response(a) {
  if (a == null || a === '') return 'Sans r�ponse';
  if (Array.isArray(a)) return a.join('  ');
  if (typeof a === 'object') return Object.entries(a).map(([k,v])=>k+' � '+v).join('\n');
  return String(a);
}
async function openCopy(row) {
  if (view!=='correction') tab('correction');
  const version=++detailSeq;
  const box=$('copy'); box.replaceChildren();
  status('Lecture de la copie.');
  try {
    const result=await rpc('cel_t_attempt',{p_attempt:row.id});
    if (!session || version!==detailSeq) return;
    const {attempt,mission,grade}=result, fields=new Map();
    const form=el('form',null,'work');
    const heading=el('h2',row.mission_title); heading.tabIndex=-1;
    form.append(heading,el('p',labels([row.class_code,row.owner_name||row.owner_label,attempt.submitted_at?'Remise '+date(attempt.submitted_at):'Brouillon � derni�re sauvegarde '+date(attempt.updated_at)]),'identity'));
    const isBankCopy=Boolean(mission.content.bank);
    {
      const activity=(result.events || []).filter(event=>['focus_lost','focus_gained','blur','return','blur_long'].includes(event.kind));
      if (activity.length) {
        const timeline=grid(['Heure','�v�nement observ�','Dur�e'],activity.map(event=>[
          date(event.at),signalText(event.kind),Number.isFinite(event.detail?.seconds)?event.detail.seconds+' s':'-'
        ]));
        const exits=activity.filter(e=>['focus_lost','blur'].includes(e.kind)).length;
        const seconds=activity.reduce((sum,e)=>sum+(Number(e.detail?.seconds)||0),0);
        form.append(expandable('Activit� de la page � '+exits+' sortie(s) � '+Math.round(seconds)+' s',timeline));
      }
      const flagged=(result.events || []).filter(event=>['bulk_insert','paste_blocked'].includes(event.kind));
      if (flagged.length) {
        const note=el('div',null,'scroll');
        note.append(el('p','� v�rifier avec l'�l�ve. Un signal de saisie peut avoir plusieurs causes et ne permet pas de conclure � un usage de l'IA.'));
        const labelOf = id => {
          const index = /^bilan[1-9]\d*$/.test(id || '') ? Number(id.slice(5))-1 : -1;
          return mission.content.reflection?.[index] || questions(mission.content).find(q=>q.id===id)?.label || id || '-';
        };
        note.append(grid(['Heure','Question','Signal observ�','Taille du bloc'],flagged.map(event=>[
          date(event.at),labelOf(event.detail?.question),signalText(event.kind),
          (event.detail?.characters ?? event.detail?.chars) ? event.detail.characters+' caract�res':'-'
        ])));
        const eventPanel=expandable('Signaux de saisie � '+flagged.length,note);
        eventPanel.open=true; form.append(eventPanel);
      }
    }
    const canEdit=attempt.status==='submitted';
    if (!canEdit) form.append(el('p','Ce brouillon est consultable. La notation s'ouvre quand l'�l�ve remet sa copie.','muted'));
    const data=questions(mission.content);
    const grading = attempt.auto_detail?.items || {};
    // L'estimation d'une r�daction (mots-cl�s) n'est jamais compt�e : seul le professeur attribue ces points.
    const corriges=Object.values(grading);
    // Copie calcul�e avant la correction du score provisoire : son score enregistr� peut contenir l'estimation, on reprend les points automatiques.
    const scoreAuto = corriges.some(item=>item.manual) && attempt.auto_detail.points_a_corriger == null
      ? Math.round(corriges.reduce((sum,item)=>sum+(item.manual?0:Number(item.score)||0),0)*100)/100 : attempt.auto_score;
    const table=grid(['Question','R�ponse de l'�l�ve','Points auto','Relecture','Points retenus'],data.map(q=>{
      const item=grading[q.id];
      const raw=attempt.answers[q.id];
      const choices=q.options || q.items || [];
      const label=value=>choices.find(item=>item.v===value)?.label || value;
      const answerText=mission.id==='CAP-BUS-27' && raw!=null ? (Array.isArray(raw)?raw.map(label).join('  '):label(raw)) : response(raw);
      const answer=el('div',answerText,'monosmall');
      const input=el('input'); input.type='number'; input.step='.01'; input.min=0; input.max=item?.max ?? 0; input.required=true;
      input.disabled=!canEdit || !item || !isBankCopy;
      input.value=grade?.item_points?.[q.id] ?? (item?.manual ? 0 : item?.score) ?? 0;
      input.setAttribute('aria-label','Points � '+q.label);
      if (item) fields.set(q.id,input);
      return [q.annex+' � '+q.label,answer,!item?'-':item.manual && item.score>0?'Estimation non compt�e � '+fmt.format(item.score)+' / '+item.max:fmt.format(item.score)+' / '+item.max,item?.manual?'� relire':'',isBankCopy && item?input:'-'];
    }));
    const answers=el('div',null,'scroll'); answers.append(table); form.append(answers);
    if (mission.content.reflection?.length) form.append(expandable(mission.id==='CAP-BUS-27'?'R�ponses �crites de l'�l�ve':'Retour r�flexif de l'�l�ve',grid(['Question','R�ponse'],mission.content.reflection.map((question,i)=>[question,response(attempt.answers['bilan'+(i+1)])]))));
    if (canEdit) {
      const points=el('p',null,'status'); points.setAttribute('aria-live','polite');
      const final = el('input'); final.id='final'; final.className='notefield'; final.type='number'; final.min=0; final.step='.01'; final.required=!isBankCopy;
      // Bar�me r�el de la copie, jamais suppos� : sans bar�me connu, aucune note n'est enregistr�e.
      const brut = grade?.max ?? attempt.auto_max, bareme = brut === null || brut === undefined || brut === '' ? NaN : Number(brut), baremeConnu = Number.isFinite(bareme) && bareme > 0 && (!isBankCopy || bareme === 20); // cel_t_review_bank enregistre toujours sur 20
      if (baremeConnu) final.max=bareme; else final.disabled=true;
      final.value=grade?.score ?? (isBankCopy ? '' : scoreAuto ?? '');
      const finalLabel=el('label',baremeConnu?'Note finale / '+fmt.format(bareme):'Bar�me inconnu ou non pris en charge ici : note non enregistrable'); finalLabel.htmlFor=final.id;
      if (isBankCopy) final.placeholder='Total des points';
      const comment=el('textarea'); comment.id='comment'; comment.maxLength=4000; comment.value=grade?.comment || '';
      const commentLabel=el('label','Appr�ciation'); commentLabel.htmlFor=comment.id;
      const actions=el('div',null,'toolbar screen-only');
      const draft=el('button','Enregistrer la correction','secondary'); draft.type='submit';
      const valid=el('button','Valider et transmettre'); valid.type='submit';
      actions.append(draft,valid); if (!baremeConnu) draft.disabled=valid.disabled=true;
      const line=el('p',grade?.released?'Correction valid�e.':'Correction � valider.','status'); line.setAttribute('role','status');
      const ecart=el('p',null,'signal'); ecart.setAttribute('role','status'); ecart.hidden=true; ecart.style.cssText='display:block;margin:.5rem 0 .8rem';
      const somme=()=>Math.round([...fields.values()].reduce((sum,input)=>sum+Number(input.value),0)*100)/100;
      // Une note enregistr�e �gale au total de ses points suit ce total. Toute autre note a �t� fix�e par le professeur : elle n'est jamais recalcul�e.
      let fixee = grade?.score != null && !(Object.keys(grade.item_points || {}).length && Math.abs(Number(grade.score)-somme())<0.005);
      function total() {
        const t=somme();
        points.textContent='Total des points retenus � '+fmt.format(t)+' / '+(baremeConnu?fmt.format(bareme):'bar�me � v�rifier');
        const d=Math.round((Number(final.value)-t)*100)/100;
        ecart.hidden=!(baremeConnu && fixee && d);
        ecart.textContent=ecart.hidden?'':'Note fix�e � '+fmt.format(Number(final.value))+' / '+fmt.format(bareme)+', total des points '+fmt.format(t)+' / '+fmt.format(bareme)+' : �cart de '+(d>0?'+':'-')+fmt.format(Math.abs(d))+'. La note fix�e est conserv�e. Pour suivre le total, videz la case.';
      }
      function modifier(event) {
        if (event.target===final) fixee=final.value!=='';
        else if ([...fields.values()].includes(event.target) && !fixee && baremeConnu) final.value=somme();
        total();
      }
      if (isBankCopy) { form.append(points);form.addEventListener('input',modifier);total(); }
      form.append(finalLabel,final,ecart,commentLabel,comment,actions,line);
      let updated=grade?.updated_at || null;
      form.onsubmit=async event=>{
        event.preventDefault(); if (!baremeConnu) return;
        const released = event.submitter===valid;
        draft.disabled=valid.disabled=true;
        try {
          const p_points=Object.fromEntries([...fields].map(([id,input])=>[id,Number(input.value)]));
          const record = isBankCopy
            ? await rpc('cel_t_review_bank',{p_attempt:row.id,p_points,p_final:final.value===''?null:Number(final.value),p_comment:comment.value,p_validate:released,p_expected_at:updated})
            : await rpc('cel_t_grade',{p_attempt:row.id,p_score:Number(final.value),p_max:bareme,p_comment:comment.value,p_released:released});
          updated=record.updated_at; row.score=record.score; row.max=record.max; row.released=record.released;
          const position=rows.findIndex(entry=>entry.id===row.id);
          if (position>=0) Object.assign(rows[position],{score:record.score,max:record.max,released:record.released});
          renderRows();
          line.textContent=released?'Correction valid�e. La note est visible dans l'Atelier �l�ve.':'Correction enregistr�e.';
        } catch (error) {
          const refus={CORRECTION_MODIFIEE:'Une autre correction a �t� enregistr�e. Rouvrez la copie.',COPIE_NON_REMISE:'Note non enregistr�e : l'�l�ve n'a pas encore remis cette copie.',BAREME_PREMIERE_NOTE:'Note non enregistr�e : le bar�me saisi n'est pas celui de la copie.',BAREME_DIFFERENT:'Note non enregistr�e : le bar�me saisi n'est pas celui de la note existante.',BAREME_NON_VERIFIABLE:'Note non enregistr�e : le bar�me de cette copie est introuvable.'};
          line.textContent=refus[Object.keys(refus).find(code=>error.message.includes(code))]||'Correction non enregistr�e. V�rifiez les points et r�essayez.';
        } finally { draft.disabled=valid.disabled=false; }
      };
    }
    box.replaceChildren(form); heading.focus(); status('');
  } catch { if (version===detailSeq) status('Impossible de lire cette copie.'); }
}
$('pdf').onclick=()=>window.print();
$('csv').onclick=()=>{
  const headings=['Classe','�l�ve','Exercice','�tat','Remise','Auto','Note'];
  const quote = value => {
    let text=String(value ?? '');
    if (/^[\s]*[=+@-]/.test(text)) text="'"+text;
    return '"'+text.replaceAll('"','""')+'"';
  };
  const body=[headings,...displayedRows.map(listing)].map(cols=>cols.map(quote).join(';')).join('\r\n');
  const url=URL.createObjectURL(new Blob(['\uFEFF'+body],{type:'text/csv;charset=utf-8'}));
  const a=el('a'); a.href=url; a.download='resultats-atelier-gatl.csv'; a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
};
try {
  session=JSON.parse(sessionStorage.getItem(keyName));
  if (session) enter().catch(clear);
} catch { clear(); }

