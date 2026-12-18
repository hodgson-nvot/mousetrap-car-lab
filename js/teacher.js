/* ===== Race control: the teacher dashboard built from students' turned-in files ===== */
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const {I}=ART;const K='mtlab-teacher:class';
const TABN=[['0','Start here'],['1','Lab 1'],['2','Lab 2'],['3','Lab 3'],['k','Kit car'],['4','Studio'],['5','Real car'],['6','Finish']];
const COLS=['#ff3b44','#4c9bff','#ffc531','#22c770','#a35cff','#ff8a3d','#2fd6d6','#f25ea8'];
let CLS=[];try{CLS=JSON.parse(localStorage.getItem(K)||'[]')}catch(e){}
let view='overview',per='all',gpMode='far';
const save=()=>{try{localStorage.setItem(K,JSON.stringify(CLS))}catch(e){toast('This browser is full. Clear old classes to keep saving.')}};
const fmt=(v,u,dp=2)=>v==null?'—':(+v).toFixed(dp)+u;
function T(s){return TABN.map(([n,name])=>({n,kick:name,title:name,done:!!(s.tabs||[]).find(x=>x[0]===n&&x[1])}))}
function enrich(s){const t=T(s),st=G.stats(s.doc||{},t);const runs=(s.doc&&s.doc.runs)||[];
  const bestFar=runs.filter(r=>r.res&&r.c).sort((a,b)=>b.res.d-a.res.d)[0],bestFast=runs.filter(r=>r.res&&r.res.t>0&&r.c).sort((a,b)=>a.res.t-b.res.t)[0];
  const kit=(s.doc&&s.doc.kit)||{},kr=(kit.tr||[]).filter(x=>x&&x.d!=null),kreal=kr.length?kr.reduce((a,b)=>a+(+b.d),0)/kr.length:null;
  return{...s,t,st,bestFar,bestFast,kit,kreal,done:t.filter(x=>x.done).length}}
function parseFile(text){const m=/<script type="application\/json" id="mtdata">([\s\S]*?)<\/script>/.exec(text);if(!m)return null;try{const d=JSON.parse(m[1]);return d&&d.app==='mousetrap-car-lab'?d:null}catch(e){return null}}
async function addFiles(files){let ok=0,bad=0;for(const f of files){try{const d=parseFile(await f.text());if(!d){bad++;continue}
    const key=(d.profile.name||'').trim().toLowerCase()+'|'+(d.profile.period||'');const i=CLS.findIndex(x=>(x.profile.name||'').trim().toLowerCase()+'|'+(x.profile.period||'')===key);
    if(i>=0){if((CLS[i].at||0)<=(d.at||0))CLS[i]=d}else CLS.push(d);ok++}catch(e){bad++}}
  save();render();toast(`${ok} file${ok===1?'':'s'} added${bad?` · ${bad} couldn’t be read (use the file from Download my work)`:''}`)}
let tt;function toast(m){const t=$('#ttoast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),3800)}
function rows(){return CLS.map(enrich).filter(s=>per==='all'||s.profile.period===per).sort((a,b)=>String(a.profile.period).localeCompare(String(b.profile.period))||String(a.profile.name).localeCompare(String(b.profile.name)))}
function kpis(R){const n=R.length,avg=f=>n?R.reduce((a,s)=>a+f(s),0)/n:0;const fb=R.reduce((a,s)=>a+((s.doc&&s.doc.feedback)||[]).length,0);
  const best=R.map(s=>s.st.best).filter(x=>x!=null);
  return[['Students',n],['Avg sections done',n?avg(s=>s.done).toFixed(1)+' / 8':'—'],['Studio runs',R.reduce((a,s)=>a+s.st.runs,0)],['Best model run',best.length?Math.max(...best).toFixed(2)+' m':'—'],['Feedback notes',fb]]}
function overview(R){if(!R.length)return empty();
  return`<div class="kpis">${kpis(R).map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>
  <div class="tblw"><table class="tt"><thead><tr><th>Student</th><th>Class</th><th>Level</th><th>Progress</th><th class="n">XP</th><th>Kit car: guess / model / real</th><th>Challenge</th><th class="n">Runs</th><th class="n">Best run</th><th class="n">Best 3 m</th><th class="n">Hallway trials</th><th class="n">Minutes</th><th>Turned in</th></tr></thead><tbody>
  ${R.map(s=>{const mins=Math.round(Object.values((s.doc&&s.doc.time)||{}).reduce((a,b)=>a+(+b||0),0)/60),k=s.kit;
    return`<tr><td><span class="dotc" style="--c:${esc(s.paint||'#ff3b44')}"></span><b>${esc(s.profile.name)}</b></td><td>${esc(s.profile.period)}</td><td>${s.profile.level==='honors'?'<span class="honor">Honors</span>':'Standard'}</td>
    <td><span class="prog8">${s.t.map(t=>`<i class="${t.done?'d':''}" title="${t.kick}${t.done?' done':''}"></i>`).join('')}</span> <em>${s.done}/8</em></td><td class="n">${s.st.xp}</td>
    <td>${k.guess?fmt(k.guess.d,' m'):'—'} / ${k.model?fmt(k.model.d,' m'):'—'} / ${s.kreal!=null?fmt(s.kreal,' m'):'—'}${k.sample?' <span class="smp">sample</span>':''}</td>
    <td>${s.st.ch==='far'?'Farthest':s.st.ch==='sprint'?'Fastest':'—'}</td><td class="n">${s.st.runs}</td><td class="n">${fmt(s.st.best,' m')}</td><td class="n">${fmt(s.st.fast,' s')}</td><td class="n">${s.st.trials}</td><td class="n">${mins}</td><td>${s.at?new Date(s.at).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):''}</td></tr>`}).join('')}</tbody></table></div>
  <p class="hint">Each row comes from that student’s turned-in file. Drop a newer file from the same student to update their row.</p>`}
function board(title,list,val,unit,sub){return`<div class="board"><h3>${title}</h3><ol>${list.slice(0,10).map((s,i)=>`<li class="${i<3?'m'+(i+1):''}"><span class="pos">${i+1}</span><span class="dotc" style="--c:${esc(s.paint||'#ff3b44')}"></span><b>${esc(s.profile.name)}</b><em>${esc(sub(s))}</em><strong>${val(s).toFixed(2)}<small>${unit}</small></strong></li>`).join('')||'<li class="none">No results yet</li>'}</ol></div>`}
function boards(R){if(!R.length)return empty();
  const far=R.filter(s=>s.st.best!=null).sort((a,b)=>b.st.best-a.st.best),fast=R.filter(s=>s.st.fast!=null).sort((a,b)=>a.st.fast-b.st.fast),real=R.filter(s=>s.st.realBest!=null).sort((a,b)=>b.st.realBest-a.st.realBest);
  return`<div class="boards">${board('Farthest · model',far,s=>s.st.best,' m',s=>s.profile.period)}${board('Fastest 3 m · model',fast,s=>s.st.fast,' s',s=>s.profile.period)}${board('Farthest · real hallway',real,s=>s.st.realBest,' m',s=>s.profile.period)}</div>
  <p class="hint">Model boards use each student’s best Studio run. The hallway board uses their logged real-car trials.</p>`}
function gp(R){if(!R.length)return empty();
  const pool=R.filter(s=>gpMode==='far'?s.bestFar:s.bestFast).sort((a,b)=>gpMode==='far'?b.bestFar.res.d-a.bestFar.res.d:a.bestFast.res.t-b.bestFast.res.t).slice(0,8);
  return`<div class="gph"><div><h2>Class Grand Prix</h2><p>Each student’s best design races on the model, in its own lane. Put this on the projector.</p></div><div class="seg2" id="gpm"><button data-m="far" aria-pressed="${gpMode==='far'}">Farthest</button><button data-m="sprint" aria-pressed="${gpMode==='sprint'}">Fastest 3 m</button></div><button class="b3" id="gpfull">Full screen</button></div>
  ${pool.length?'<div id="gpbox" class="gpbox"></div>':'<div class="emptyc"><p>No Studio runs in these files yet.</p></div>'}${R.length>8?`<p class="hint">Showing the top 8 of ${R.length}. Pick one class above to race just that period.</p>`:''}`}
function mountGP(R){const box=$('#gpbox');if(!box)return;const pool=R.filter(s=>gpMode==='far'?s.bestFar:s.bestFast).sort((a,b)=>gpMode==='far'?b.bestFar.res.d-a.bestFar.res.d:a.bestFast.res.t-b.bestFast.res.t).slice(0,8);
  Race.mount(box,pool.map((s,i)=>({name:s.profile.name,sub:s.profile.period,color:s.paint||COLS[i%8],cfg:(gpMode==='far'?s.bestFar:s.bestFast).c})).sort(()=>Math.random()-.5),gpMode,{label:'Start the Grand Prix'})}
function feedback(R){if(!R.length)return empty();const all=[];R.forEach(s=>((s.doc&&s.doc.feedback)||[]).forEach(f=>all.push({s,f})));
  const by={};all.forEach(x=>{(by[x.f.tab]=by[x.f.tab]||[]).push(x)});const kinds={bug:'Bug or stuck',confusing:'Confusing',idea:'Idea'};
  const mins=TABN.map(([n,name])=>{const v=R.map(s=>(((s.doc&&s.doc.time)||{})[n]||0)/60).filter(x=>x>0);return[name,v.length?v.reduce((a,b)=>a+b,0)/v.length:0]});const mx=Math.max(1,...mins.map(m=>m[1]));
  return`<div class="fbgrid"><div class="panelx"><h3>Average minutes on each tab</h3><div class="bars">${mins.map(([n,m])=>`<div class="brow"><span>${n}</span><div><i style="width:${100*m/mx}%"></i></div><b>${m?Math.round(m):'—'}</b></div>`).join('')}</div><p class="hint">Counted only while the page was open and in view.</p></div>
   <div class="panelx"><h3>Notes by type</h3><div class="kcount">${Object.entries(kinds).map(([k,l])=>`<div class="k-${k}"><b>${all.filter(x=>x.f.kind===k).length}</b><span>${l}</span></div>`).join('')}</div></div></div>
   ${TABN.map(([n,name])=>by[name]?`<div class="fbsec"><h3>${name} <em>${by[name].length}</em></h3>${by[name].map(({s,f})=>`<div class="fbn k-${esc(f.kind)}"><span class="kt">${esc(kinds[f.kind]||f.kind)}</span><p>${esc(f.text)}</p><em>${esc(s.profile.name)} · ${esc(s.profile.period)}</em></div>`).join('')}</div>`:'').join('')||'<div class="emptyc"><p>No feedback notes in these files.</p></div>'}`}
function questions(R){if(!R.length)return empty();const ids={};R.forEach(s=>{const a=(s.doc&&s.doc.answers)||{};for(const id in a){const v=a[id];if(!v||typeof v!=='object')continue;
    if(/^\dr\d?$/.test(id)){(ids[id]=ids[id]||{type:'Reading check',n:0,ok:0}).n++;if(v.ok&&v.tries===1)ids[id].ok++}else if(v.res){(ids[id]=ids[id]||{type:'Prediction',n:0,ok:0}).n++;if(v.ok)ids[id].ok++}}});
  const L=Object.entries(ids).map(([id,v])=>({id,...v,p:v.n?v.ok/v.n:0})).sort((a,b)=>a.p-b.p);
  const lab=id=>id[0]==='0'?'Start here':'Lab '+id[0];
  return`<p class="hint" style="margin-top:0">Lowest first. Reading checks count right on the first try; predictions count when the model agreed.</p><div class="tblw"><table class="tt"><thead><tr><th>Item</th><th>Type</th><th>Section</th><th>Correct</th><th class="n">Answered</th></tr></thead><tbody>${L.map(q=>`<tr><td><b>${q.type==='Reading check'?'Reading check':'Prediction'} ${esc(q.id.length>2?q.id.slice(-1):'')}</b></td><td>${q.type}</td><td>${lab(q.id)}</td><td><span class="pbar"><i style="width:${Math.round(100*q.p)}%;background:${q.p<.5?'var(--bad)':q.p<.75?'var(--gold)':'var(--go)'}"></i></span> ${Math.round(100*q.p)}%</td><td class="n">${q.n}</td></tr>`).join('')}</tbody></table></div>`}
function empty(){return`<div class="emptyc"><div class="eic">${I.flag}</div><h2>No files yet</h2><p>Students press <b>Download my work</b> on the Finish tab and turn in the file. Drop all the files here, or load a sample class to look around.</p><div class="ebtns"><label class="b3 go" for="tfile">Choose files</label><button class="b3" id="tsample">Load a sample class</button></div></div>`}
function csv(){const R=rows(),c=v=>`"${String(v??'').replace(/"/g,'""')}"`,L=[['Student','Class','Level','Sections done','XP','Kit guess m','Kit model m','Kit real m','Challenge','Runs','Best run m','Best 3 m s','Hallway trials','Best hallway m','Feedback notes'].map(c).join(',')];
  R.forEach(s=>L.push([s.profile.name,s.profile.period,s.profile.level,s.done,s.st.xp,s.kit.guess&&s.kit.guess.d,s.kit.model&&s.kit.model.d,s.kreal!=null?s.kreal.toFixed(2):'',s.st.ch,s.st.runs,s.st.best!=null?s.st.best.toFixed(2):'',s.st.fast!=null?s.st.fast.toFixed(2):'',s.st.trials,s.st.realBest!=null?s.st.realBest.toFixed(2):'',((s.doc&&s.doc.feedback)||[]).length].map(c).join(',')));
  const b=new Blob([L.join('\n')],{type:'text/csv'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='mousetrap-class.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000)}
function render(){const periods=[...new Set(CLS.map(s=>s.profile.period).filter(Boolean))].sort();if(per!=='all'&&!periods.includes(per))per='all';
  $('#tper').innerHTML=`<option value="all">All classes (${CLS.length})</option>`+periods.map(p=>`<option value="${esc(p)}"${p===per?' selected':''}>${esc(p)} (${CLS.filter(s=>s.profile.period===p).length})</option>`).join('');
  $$('#tnav button').forEach(b=>b.setAttribute('aria-current',String(b.dataset.v===view)));
  const R=rows();$('#tmain').innerHTML=({overview,boards,gp,feedback,questions})[view](R);if(view==='gp')mountGP(R)}
/* sample class, clearly labelled */
function sample(){const names=['Avery Chen','Marcus Bell','Priya Nair','Diego Ramos','Hannah Kim','Leo Russo','Maya Patel','Sam Okafor','Zoe Turner','Eli Brooks'];
  const per=['Engineering 1 Period 6','Engineering 1 Period 7'];const rnd=(a,b)=>a+Math.random()*(b-a);const now=Date.now();
  const notes=[['Lab 2','confusing','The axle and wheel ratio part was hard to follow at first.'],['Studio','idea','Let us save more than one design.'],['Kit car','bug','The sample results button took two clicks.'],['Lab 1','confusing','What does torque mean exactly?'],['Start here','idea','The demo was cool, more of that.']];
  return names.map((name,i)=>{const n=Math.floor(rnd(9,28)),runs=[];let c={...MT.KIT};
    for(let r=0;r<n;r++){const k=['wheel','axle','lever','body','string'][r%5];c={...c};if(k==='wheel')c.wheel=Math.round(rnd(60,220));if(k==='axle')c.axle=+rnd(3,12).toFixed(1);if(k==='lever')c.lever=Math.round(rnd(15,45));if(k==='body')c.body=Math.round(rnd(20,50));if(k==='string')c.string=Math.round(rnd(35,80));
      const res=Race.run(c,3);runs.push({c,res:{d:+res.dist.toFixed(2),t:res.t3!=null?+res.t3.toFixed(2):null},at:now-rnd(0,3)*864e5,refl:{}})}
    const done=Math.min(8,Math.floor(rnd(3,9)));const tabs=TABN.map(([nn],j)=>[nn,j<done]);
    const answers={};['0r1','0r2','0r3','1r','2r','2r2','3r'].forEach(id=>{const t=Math.random()<.7?1:2;answers[id]={v:0,ok:true,tries:t,at:now}});
    ['1p1','1p2','1p3','1p4','2p1','2p2','2p3','2p4','3p1','3p2'].forEach(id=>{answers[id]={v:'x',res:'r',ok:Math.random()<.65,ran:now,at:now}});
    const tr=[0,1,2].map(()=>({d:+rnd(4.8,7.4).toFixed(2),t:+rnd(3.9,5).toFixed(2)}));
    return{app:'mousetrap-car-lab',v:1,sample:true,at:now-rnd(0,2)*36e5,paint:COLS[i%8],profile:{name:name+' (sample)',period:per[i%2],level:i%3===0?'honors':'standard'},tabs,
      doc:{challenge:i%2?'far':'sprint',answers,runs,kit:{guess:{d:+rnd(5,10).toFixed(1),at:now},model:{d:8.64,t:3.91},tr,tested:true},log:[{src:'kit',tr},{src:'studio',tr:[{d:+rnd(6,9.5).toFixed(2)},{d:+rnd(6,9.5).toFixed(2)}]}],
        time:Object.fromEntries(TABN.map(([nn],j)=>[nn,j<done+1?Math.round(rnd(4,16)*60):0])),feedback:Math.random()<.6?[{id:'f'+i,at:now,...(([tab,kind,text])=>({tab,kind,text}))(notes[i%notes.length])}]:[]}}})}
document.addEventListener('DOMContentLoaded',()=>{
  $('#tnav').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;view=b.dataset.v;render()});
  $('#tper').addEventListener('change',e=>{per=e.target.value;render()});
  document.addEventListener('change',e=>{if(e.target.id==='tfile'&&e.target.files.length){addFiles([...e.target.files]);e.target.value=''}});
  document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
    if(t.id==='tsample'){CLS=CLS.concat(sample());save();render();toast('Sample class loaded. Every name is marked (sample).')}
    else if(t.id==='tclear'){if(t.dataset.sure){CLS=[];save();render();toast('Class cleared from this browser.');delete t.dataset.sure;t.textContent='Clear class'}else{t.dataset.sure=1;t.textContent='Tap again to clear';setTimeout(()=>{delete t.dataset.sure;t.textContent='Clear class'},3000)}}
    else if(t.id==='tcsv')csv();
    else if(t.closest('#gpm')){gpMode=t.dataset.m;render()}
    else if(t.id==='gpfull'){const el=$('#tmain');(el.requestFullscreen?el.requestFullscreen():Promise.reject()).catch(()=>toast('Full screen isn’t available here. Use your browser’s full screen key.'))}});
  const dz=document.body;['dragenter','dragover'].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();document.documentElement.classList.add('dragging')}));
  ['dragleave','drop'].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();if(ev==='drop'||e.target===document.documentElement)document.documentElement.classList.remove('dragging')}));
  dz.addEventListener('drop',e=>{document.documentElement.classList.remove('dragging');const f=[...(e.dataTransfer.files||[])];if(f.length)addFiles(f)});
  render()});
})();
