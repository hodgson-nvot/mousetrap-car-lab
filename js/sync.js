/* ===== Class sheet sync: sends each student's work to the teacher's Google Sheet =====
   Turned on when TEACHER.sheetUrl (js/store.js) holds the Apps Script web app URL. */
const Sync=(()=>{
const cfg=()=>typeof TEACHER!=='undefined'?TEACHER:{};
const on=()=>/^https:\/\/script\.google(usercontent)?\.com\//.test(cfg().sheetUrl||'');
const prof=()=>(window.__LCprofile&&window.__LCprofile())||null;
const doc=()=>(window.__LCdoc&&window.__LCdoc())||{};
let last='',lastAt=0,timer=null,state='';
const TN={0:'Start here',1:'Lab 1',2:'Lab 2',3:'Lab 3',k:'Kit car',4:'Studio',5:'Real car',6:'Finish'};
const f2=v=>v==null||v===''||!isFinite(+v)?'':(+v).toFixed(2);
function tabs(){return[...document.querySelectorAll('#tabs a')].map(a=>({n:a.dataset.n,name:TN[a.dataset.n]||a.dataset.n,done:a.classList.contains('done')}))}
function ansText(q,v){if(v==null)return'';if(q&&q.kind==='Reading check'&&q.opts)return q.opts[v.v]??String(v.v);
  if(q&&q.kind==='Prediction')return(q.popts&&q.popts[v.v])||String(v.v??'');
  if(q&&q.kind==='Multiple choice'&&q.opts)return q.opts[v.v]??String(v.v);
  if(v.v&&typeof v.v==='object')return Object.entries(v.v).map(([k,x])=>k==='why'?x:`${k}: ${x}`).join(' · ');
  return String(v.v??'')}
function correct(q,v){if(!v)return'';if(q.kind==='Reading check')return v.ok?(v.tries===1?'Yes':'Yes (try '+v.tries+')'):'Not yet';
  if(q.kind==='Prediction')return v.res?(v.ok?'Yes':'No'):'Not tested';
  if(q.kind==='Multiple choice'&&q.ans!=null)return v.v===q.ans?'Yes':'No';
  if((q.kind==='Calculation'||q.kind==='Honors math')&&q.ans!=null&&isFinite(+v.v))return Math.abs(+v.v-q.ans)<=(q.tol??0.05)*Math.max(1,Math.abs(q.ans))?'Yes':'No';
  return''}
function payload(){const p=prof(),d=doc(),T=tabs(),S=(typeof G!=='undefined')?G.stats(d,T.map(t=>({n:t.n,done:t.done}))):{};const cat=(window.__MTQ&&window.__MTQ())||[];const by={};cat.forEach(q=>by[q.id]=q);
  const a=d.answers||{},answers=[];
  cat.forEach(q=>{const v=a[q.id];if(!v)return;answers.push([q.sec,q.kind,q.text,ansText(q,v),correct(q,v),(v.why||v.expl||'').toString(),v.at?new Date(v.at).toISOString():''])});
  for(const id in a){if(by[id]||/learn$/.test(id))continue;const v=a[id];if(v&&typeof v==='object'&&v.v!=null)answers.push(['Other','Answer',id,ansText(null,v),'','',v.at?new Date(v.at).toISOString():''])}
  const k=d.kit||{},kt=(k.tr||[]).filter(t=>t&&t.d!=null),kreal=kt.length?kt.reduce((s,t)=>s+(+t.d),0)/kt.length:null;
  if(k.guess)answers.push(['Kit car','Prediction','Kit car: predicted distance (m) and time over 3 m (s)',`${k.guess.d} m, ${k.guess.t} s`,'',k.guess.why||'',k.guess.at?new Date(k.guess.at).toISOString():'']);
  if(k.refl)answers.push(['Kit car','Compare','Kit car: what was closer, why it differed, plan',[k.refl.closer==='guess'?'My guess was closer':k.refl.closer==='model'?'The model was closer':k.refl.closer,(k.refl.reasons||[]).join('; '),k.refl.other].filter(Boolean).join(' · '),k.refl.closerOk==null?'':k.refl.closerOk?'Yes':'No',k.refl.plan||'',k.refl.at?new Date(k.refl.at).toISOString():'']);
  const runs=(d.runs||[]).map((r,i)=>{const c=r.c||{},rf=r.refl||{};return[i+1,r.at?new Date(r.at).toISOString():'',r.ch==='far'?'Farthest':r.ch==='sprint'?'Fastest':'',c.wheel,c.front,c.body,c.axle,c.lever,c.dist,c.string,c.tires?'Yes':'No',c.mass,f2(r.res&&r.res.d),f2(r.res&&r.res.t),[].concat(r.changed||[]).join(', '),[rf.q1&&('Verdict: '+rf.q1),rf.q2&&('Limit: '+rf.q2),rf.q3&&('Next: '+rf.q3),rf.q5].filter(x=>x!=null&&x!=='').join(' · ')]});
  const log=[];(d.log||[]).forEach(v=>{const tr=(v.tr||[]).filter(t=>t&&(t.d!=null||t.t!=null));const c=v.c||{};
    log.push([v.name||'',v.at?new Date(v.at).toISOString():'',v.changes||'',[c.wheel,c.front,c.body,c.axle,c.lever,c.dist,c.string].join(' / '),tr.map(t=>f2(t.d)).join(', '),tr.map(t=>f2(t.t)).join(', '),f2(tr.length?tr.reduce((s,t)=>s+(+t.d||0),0)/tr.length:null),v.notes||'',v.next||'',v.errsrc||''])});
  const feedback=(d.feedback||[]).map(f=>[f.at?new Date(f.at).toISOString():'',f.tab||'',f.kind==='bug'?'Bug or stuck':f.kind==='confusing'?'Confusing':f.kind==='idea'?'Idea':f.kind||'',f.text||'']);
  const mins=Object.fromEntries(Object.keys(TN).map(n=>[TN[n],Math.round(((d.time||{})[n]||0)/60)]));
  return{key:cfg().sheetKey||'',v:1,student:{name:p.name,period:p.period||'',level:p.level==='honors'?'Honors':'Standard'},
    summary:{sections:T.filter(t=>t.done).length,sectionList:T.filter(t=>t.done).map(t=>t.name).join(', '),xp:S.xp||0,level:S.title||'',challenge:d.challenge==='far'?'Farthest':d.challenge==='sprint'?'Fastest':'',
      kitGuess:k.guess?k.guess.d:'',kitModel:k.model?k.model.d:'',kitReal:kreal!=null?+kreal.toFixed(2):'',kitSample:k.sample?'Yes':'',runs:(d.runs||[]).length,bestRun:S.best!=null?+S.best.toFixed(2):'',best3m:S.fast!=null?+S.fast.toFixed(2):'',
      versions:(d.log||[]).length,trials:S.trials||0,bestReal:S.realBest!=null?+S.realBest.toFixed(2):'',minutes:Object.values(mins).reduce((s,m)=>s+m,0),minutesByTab:mins},
    answers,runs,log,feedback,sentAt:new Date().toISOString()}}
function send(beacon){const p=prof();if(!on()||!p||p.teacher)return;let body;try{body=JSON.stringify(payload())}catch(e){return}
  const sig=body.replace(/"sentAt":"[^"]*"/,'');if(sig===last&&!beacon)return;last=sig;
  const url=cfg().sheetUrl;
  if(beacon&&navigator.sendBeacon){try{if(navigator.sendBeacon(url,new Blob([body],{type:'text/plain;charset=utf-8'}))){mark('sent');return}}catch(e){}}
  fetch(url,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body,keepalive:body.length<60000}).then(()=>mark('sent')).catch(()=>{last='';mark('offline')})}
function mark(s){state=s;lastAt=Date.now();const el=document.getElementById('xsync');if(el)el.textContent=label()}
function label(){if(!on())return'';if(!lastAt)return'Class sheet: connected';const t=new Date(lastAt).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});return state==='offline'?'Class sheet: offline, will retry':'Class sheet: sent '+t}
function schedule(){clearTimeout(timer);timer=setTimeout(()=>send(false),4000)}
document.addEventListener('DOMContentLoaded',()=>{if(!on())return;
  setInterval(()=>send(false),20000);
  document.addEventListener('click',e=>{if(e.target.closest('button,a'))schedule();if(e.target.closest('#tdl,#tcp'))send(false)});
  document.addEventListener('change',schedule);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')send(true)});
  addEventListener('pagehide',()=>send(true));
  const pop=document.getElementById('xpop');if(pop&&!document.getElementById('xsync')){const r=document.createElement('p');r.id='xsync';r.className='syncl';r.textContent=label();pop.append(r)}});
return{send,payload,on};
})();
