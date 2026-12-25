'use strict';
/* Bilan enseignant : donn�es de progression existantes, jamais d�duites des notes �l�ves. */
(() => {
  const build = (base, seances, parcours, date) => {
    const today = date || new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' });
    const rows = [];
    for (const [classe, plan] of Object.entries(base?.plan || {})) {
      for (const seq of base.sequences || []) {
        const periode = plan[seq.id]; if (!periode) continue;
        const declarations = [];
        for (const [key, value] of Object.entries(seances || {})) {
          const parts = key.split('|'), semaine = Number(parts[0]?.slice(1));
          if (parts[3] !== classe || parts[5] !== seq.d || !Number.isInteger(semaine)) continue;
          if (base.semaines?.[classe]?.[seq.d]?.[semaine] !== seq.id) continue;
          if (value?.statut && value.statut !== 'prevue') declarations.push(value.statut);
        }
        const n = s => declarations.filter(x => x === s).length;
        const codes = [...new Set((base.memos || []).filter(m => m.seq === seq.id).flatMap(m => m.codes || []))].sort();
        const programme = (parcours || []).find(p => p.seq === seq.id);
        rows.push({classe, id:seq.id, titre:seq.titre, discipline:seq.d, debut:periode[0], fin:periode[1],
          calendrier: periode[0] > today ? '� venir' : periode[1] < today ? 'P�riode pass�e' : 'P�riode en cours',
          realisee:n('realisee'), partielle:n('partielle'), reportee:n('reportee'), annulee:n('annulee'),
          codes, modules:programme ? {entrepot:programme.entrepot, magasin:programme.magasin, exercices:programme.exercices || []} : null});
      }
    }
    return rows.sort((a,b) => a.classe.localeCompare(b.classe,'fr') || a.debut.localeCompare(b.debut) || a.id.localeCompare(b.id,'fr'));
  };
  // Affichage des dates au format fran�ais ; les valeurs stock�es restent en AAAA-MM-JJ pour le tri.
  const jour = d => (typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d)) ? d.slice(8,10) + '/' + d.slice(5,7) + '/' + d.slice(0,4) : d;
  const make = (tag, text, css) => { const e=document.createElement(tag); if (text != null) e.textContent=text; if(css) e.style.cssText=css; return e; };
  function render(host, base, seances, parcours) {
    const rows=build(base,seances,parcours), selectedClass=host.querySelector('[data-annual-class]')?.value || 'Toutes', selectedDiscipline=host.querySelector('[data-annual-discipline]')?.value || 'Toutes';
    const classes=[...new Set(rows.map(r=>r.classe))], disciplines=[...new Set(rows.map(r=>r.discipline))];
    const visible=rows.filter(r=>(selectedClass==='Toutes'||r.classe===selectedClass)&&(selectedDiscipline==='Toutes'||r.discipline===selectedDiscipline));
    const any=r=>r.realisee+r.partielle>0;
    const shell=make('section',null,'border:1px solid #c9dbea;border-radius:14px;background:#f6f9fc;padding:16px;margin:0 0 16px');
    shell.append(make('h3','Mon bilan annuel'),make('p','Synth�se du programme et de tes s�ances d�clar�es. Une s�ance r�alis�e ne signifie pas que toute la s�quence est termin�e.'));
    const controls=make('div',null,'display:flex;gap:12px;flex-wrap:wrap;align-items:end');
    const pick=(title,vals,value,attr)=>{const label=make('label',title+' '),select=make('select');select.setAttribute(attr,'');for(const v of ['Toutes',...vals]){const opt=make('option',v);opt.value=v;select.append(opt)}select.value=vals.includes(value)?value:'Toutes';select.onchange=()=>render(host,base,seances,parcours);label.append(select);return label};
    controls.append(pick('Classe',classes,selectedClass,'data-annual-class'),pick('Discipline',disciplines,selectedDiscipline,'data-annual-discipline'));shell.append(controls);
    shell.append(make('p',`${visible.length} s�quence(s) pr�vues dans l'ann�e � ${visible.filter(any).length} avec au moins une s�ance r�alis�e ou partielle � ${visible.filter(r=>!any(r)).length} sans r�alisation d�clar�e.`));
    shell.append(make('p','Ces donn�es proviennent du planning et des saisies de ce navigateur : elles ne sont pas encore synchronis�es entre vos appareils, et un coll�gue ou un autre ordinateur ne verra pas ces d�clarations. Les classes ou disciplines absentes du programme charg� ne figurent pas dans ce bilan. Les comp�tences associ�es sont pr�vues, non attest�es comme acquises.'));
    if (!visible.length) shell.append(make('p','Aucune s�quence disponible pour ce filtre.'));
    for (const classe of [...new Set(visible.map(r=>r.classe))]) {
      const sec=make('details');sec.open=true;sec.append(make('summary',classe));
      for(const row of visible.filter(r=>r.classe===classe)){
        const card=make('article',null,'background:white;border:1px solid #d6e3ed;border-radius:10px;padding:12px;margin:8px 0');
        card.append(make('strong',`${row.id} � ${row.titre}`),make('p',`${row.discipline} � ${jour(row.debut)}  ${jour(row.fin)} � ${row.calendrier}`));
        let etat=`${row.realisee} s�ance(s) r�alis�e(s), ${row.partielle} partielle(s), ${row.reportee} report�e(s), ${row.annulee} annul�e(s)`;
        if(!row.realisee&&!row.partielle&&!row.reportee&&!row.annulee) etat='R�alisation non renseign�e';
        card.append(make('p',etat));
        card.append(make('p',row.codes.length ? `Comp�tences associ�es : ${row.codes.join(' � ')}` : 'Comp�tences : non renseign�es dans le programme charg�.'));
        if(row.modules){card.append(make('p',`Modules associ�s : entrep�t - ${row.modules.entrepot} ; magasin - ${row.modules.magasin}.`));}
        else card.append(make('p','Modules associ�s : non renseign�s dans le programme charg�.'));
        sec.append(card);
      }
      shell.append(sec);
    }
    host.replaceChildren(shell);
  }
  window.GATLAnnual = {build,render};
})();

