/* ===== TEACHER SETTINGS: edit these lines before pasting into Google Sites ===== */
window.TEACHER_CFG=null;
const TEACHER={
  codes:{standard:'GEARS',honors:'TORQUE'}, // class codes students type on the first screen
  teacherCode:'TRAPTEACH',                   // you type this as the class code: preview with every tab unlocked
  minRuns:5,                                 // studio runs needed before each new real-car version
  trial:true,                                // true = Kit car tab offers sample hallway results (no built car)
  sheetUrl:'https://script.google.com/macros/s/AKfycbxobXyiaO93bKWT7hIhE9Vpvg2vHLDTNQTzrYyAWyMCYF6GUl9XGvCJ7UlwHawzwdo/exec',                               // your Google Apps Script web app URL (see apps-script/SETUP.md); blank = no class sheet
  sheetKey:'mt-6b2ec1a4efd5'                 // must match KEY in apps-script/Code.gs
};
/* ============================================================================== */
(()=>{
const P='mtlab:';
const ls={get(k){try{return JSON.parse(localStorage.getItem(P+k)||'null')}catch(e){return MEM[k]??null}},
  set(k,v){MEM[k]=v;try{localStorage.setItem(P+k,JSON.stringify(v))}catch(e){}}};
const MEM={};
const slug=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'student';
let prof=ls.get('current');if(prof&&!ls.get('p:'+prof))prof=null;
let profile=prof?ls.get('p:'+prof):null;
const subs={};
const key=path=>'d:'+(profile?slug(profile.name):'_')+':'+path;
function docVal(path){if(path==='config/settings')return{minRuns:TEACHER.minRuns,trial:TEACHER.trial};
  if(path.startsWith('levels/'))return profile?{level:profile.level}:null;return ls.get(key(path))}
const snap=v=>({exists:v!=null,fromCache:false,data:()=>v==null?undefined:JSON.parse(JSON.stringify(v))});
function fire(path){(subs[path]||[]).forEach(fn=>{try{fn(snap(docVal(path)))}catch(e){console.error(e)}})}
const db={doc(path){return{
    async set(o){ls.set(key(path),JSON.parse(JSON.stringify(o)))},
    async update(o){ls.set(key(path),{...(ls.get(key(path))||{}),...JSON.parse(JSON.stringify(o))})},
    async get(){return snap(docVal(path))},
    onSnapshot(fn){(subs[path]=subs[path]||[]).push(fn);const go=()=>fn(snap(docVal(path)));profile?setTimeout(go,0):ready.then(go);return()=>{}}}},
  collection(){return{onSnapshot(fn){fn({docs:[]});return()=>{}}}}};
let markReady;const ready=new Promise(r=>markReady=r);if(profile)markReady();
const user={async id(){await ready;return'local'},async me(){await ready;return{name:profile.name}},async can(){return true},async isOwner(){await ready;return!!profile.teacher},async canEdit(){await ready;return!!profile.teacher}};
const downloads={async save({filename,data}){const b=new Blob([data],{type:/\.html$/.test(filename)?'text/html':'text/csv'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}};
window.__LC={use:async n=>n==='db'?db:n==='user'?user:n==='downloads'?downloads:null};
window.__LCprofile=()=>profile;
window.__LCdoc=()=>profile?ls.get(key('responses/local'))||{}:{};

/* ---------- welcome screen ---------- */
const $=s=>document.querySelector(s);
function showWelcome(){const w=$('#welcome');if(!w)return;w.hidden=false;document.documentElement.classList.add('wl-open');
  const saved=(ls.get('list')||[]);$('#wlist').innerHTML=saved.length?'<p class="wl-sub">Saved on this computer:</p>'+saved.map(s=>{const p=ls.get('p:'+s);return p?`<button type="button" class="wl-resume" data-s="${s}">${esc(p.name)} <small>${esc(p.period)}</small></button>`:''}).join(''):'';
  setTimeout(()=>{const f=$('#wname');if(f)f.focus()},50)}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const isT=()=>$('#wcode').value.trim().toUpperCase()===TEACHER.teacherCode.toUpperCase();
function wlCheck(){const ok=isT()||($('#wname').value.trim().length>=2&&$('#wper').value&&$('#wcode').value.trim());$('#wgo').disabled=!ok;$('#wgo').textContent=isT()?'Open teacher preview →':'Start the lab →'}
function start(p){const s=slug(p.name);ls.set('p:'+s,p);ls.set('current',s);const L=ls.get('list')||[];if(!L.includes(s))L.push(s);ls.set('list',L);
  if(profile&&slug(profile.name)!==s){location.reload();return}
  profile=p;const r=ls.get(key('responses/local'))||{};if(!r.period){r.period=p.period;ls.set(key('responses/local'),r)}
  $('#welcome').hidden=true;document.documentElement.classList.remove('wl-open');markReady();
  setTimeout(()=>{fire('levels/local');fire('responses/local')},0)}
document.addEventListener('input',e=>{if(['wname','wcode'].includes(e.target.id))wlCheck()});
document.addEventListener('change',e=>{if(e.target.id==='wper')wlCheck()});
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
  if(t.id==='wgo'&&isT()){e.preventDefault();start({name:'Teacher preview',period:'',level:'standard',teacher:true});return}
  if(t.id==='wgo'){e.preventDefault();const c=$('#wcode').value.trim().toUpperCase(),m=$('#wmsg');
    const lv=c===TEACHER.codes.honors.toUpperCase()?'honors':c===TEACHER.codes.standard.toUpperCase()?'standard':'';
    if(!lv){m.textContent='That class code isn’t right. Check the board or ask your teacher.';return}
    const name=$('#wname').value.trim().slice(0,60),ex=ls.get('p:'+slug(name));if(slug(name)==='teacher-preview'){m.textContent='Please use your own name.';return}
    if(ex&&ex.level!==lv){m.textContent='That name is already saved here with a different class code. Use your own code, or ask your teacher.';return}
    start(ex?{...ex,period:$('#wper').value}:{name,period:$('#wper').value,level:lv,since:Date.now()})}
  else if(t.classList.contains('wl-resume')){const p=ls.get('p:'+t.dataset.s);if(!p)return;$('#wname').value=p.name;$('#wper').value=p.period;$('#wcode').value='';wlCheck();$('#wmsg').textContent='Type your class code to continue.';$('#wcode').focus()}
  else if(t.id==='swstu'){showWelcome()}
  else if(t.id==='wclose'){if(profile){$('#welcome').hidden=true;document.documentElement.classList.remove('wl-open')}}
  else if(t.id==='tdl'){turnIn('dl')}else if(t.id==='tcp'){turnIn('cp')}});
document.addEventListener('DOMContentLoaded',()=>{const m=$('#wmsg');if(!profile)showWelcome();else{const c=$('#wclose');if(c)c.hidden=false}});

/* ---------- turn in ---------- */
const TN={0:'Start here',1:'Lab 1',2:'Lab 2',3:'Lab 3',k:'Kit car',4:'Studio',5:'Real car',6:'Finish'};
function extras(){const r=ls.get(key('responses/local'))||{},fb=Array.isArray(r.feedback)?r.feedback:[],tm=r.time||{};
  const mins=Object.keys(TN).map(k=>[TN[k],Math.round((tm[k]||0)/60)]);
  return{fb,mins,sample:!!(r.kit&&r.kit.sample)}}
async function turnIn(kind){const rep=$('#rep'),msg=$('#tmsg');if(!rep||!profile)return;const x=extras(),when=new Date().toLocaleString();
  const head=`Mousetrap Car Lab — ${profile.name} — ${profile.period} — ${profile.level==='honors'?'Honors':'Standard'} — ${when}`;
  if(kind==='dl'){const html=`<!doctype html><meta charset="utf-8"><title>${esc(head)}</title><style>body{font:15px/1.5 system-ui,sans-serif;max-width:1000px;margin:24px auto;padding:0 16px;color:#14161b}table{border-collapse:collapse;width:100%;font-size:13px;margin:8px 0 16px}td,th{border:1px solid #ccd;padding:4px 6px;text-align:left;vertical-align:top}button,.btns,input,select{display:none!important}h1{font-size:22px}details{margin:6px 0}details>*{display:block}</style><h1>${esc(head)}</h1>${x.sample?'<p><b>Kit car used sample results (no real car).</b></p>':''}${rep.innerHTML.replace(/<details/g,'<details open')}<script type="application/json" id="mtdata">${JSON.stringify({app:'mousetrap-car-lab',v:1,at:Date.now(),profile:{name:profile.name,period:profile.period,level:profile.level},tabs:[...document.querySelectorAll('#tabs a')].map(a=>[a.dataset.n,a.classList.contains('done')]),paint:(()=>{try{return JSON.parse(localStorage.getItem('mtlab:paint:'+slug(profile.name)))}catch(e){return null}})(),doc:ls.get(key('responses/local'))||{}}).replace(/</g,'\\u003c')}<\/script><h2>Minutes on each tab</h2><table>${x.mins.map(([n,m])=>`<tr><td>${n}</td><td>${m}</td></tr>`).join('')}</table><h2>Feedback notes</h2><table>${x.fb.map(f=>`<tr><td>${esc(f.tab)}</td><td>${esc(f.kind)}</td><td>${esc(f.text)}</td></tr>`).join('')||'<tr><td>None</td></tr>'}</table>`;
    try{await downloads.save({filename:`Mousetrap Lab - ${profile.name.replace(/[^\w .-]/g,'')}.html`,data:html});msg.textContent='Downloaded. Upload that file to Google Classroom.'}catch(e){msg.textContent='Download was blocked. Use Copy my work instead.'}}
  else{const txt=head+'\n\n'+(x.sample?'Kit car used sample results.\n\n':'')+rep.innerText+'\n\nMinutes on each tab\n'+x.mins.map(([n,m])=>`${n}: ${m}`).join('\n')+'\n\nFeedback notes\n'+(x.fb.map(f=>`[${f.tab} · ${f.kind}] ${f.text}`).join('\n')||'None');
    let ok=false;try{await navigator.clipboard.writeText(txt);ok=true}catch(e){try{const ta=document.createElement('textarea');ta.value=txt;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();ok=document.execCommand('copy');ta.remove()}catch(e2){}}
    msg.textContent=ok?'Copied. Paste it into your Google Classroom assignment.':'Copy was blocked. Use Download my work instead.'}
  setTimeout(()=>{msg.textContent=''},8000)}
})();
