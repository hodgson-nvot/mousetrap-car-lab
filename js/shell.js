/* ===== App shell: garage hub, race-track path, lesson player, celebrations ===== */
(()=>{
const {I,PARTS,car,TRACK,STOPS}=ART;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const put=(el,h)=>{if(el&&el._h!==h){el.innerHTML=h;el._h=h;return true}return false};
const store={get(k,d){try{const v=localStorage.getItem('mtlab:'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('mtlab:'+k,JSON.stringify(v))}catch(e){}}};
const PAINTS=[['#ff3b44','Racing red'],['#ffb020','Taxi yellow'],['#2f8cff','Electric blue'],['#22c770','Pit green'],['#a35cff','Violet'],['#f2f4f7','Pearl white']];
const prof=()=>(window.__LCprofile&&window.__LCprofile())||null;
const pkey=()=>{const p=prof();return p?String(p.name).toLowerCase().replace(/[^a-z0-9]+/g,'-'):'_'};
const paint=()=>store.get('paint:'+pkey(),PAINTS[0][0]);
const first=n=>String(n||'').trim().split(/\s+/)[0]||'driver';
const initials=n=>String(n||'?').trim().split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();
const HREF=n=>n==='k'?'#kit':'#lab-'+n;
function tabs(){return $$('#tabs a').map(a=>({n:a.dataset.n,href:a.getAttribute('href'),kick:(a.querySelector('b')||{}).textContent||'',title:(a.querySelector('span')||{}).textContent||'',locked:a.classList.contains('locked'),done:a.classList.contains('done')}))}
const onHome=()=>location.hash===''||location.hash==='#home';
const curN=()=>location.hash==='#kit'?'k':(/^#lab-([0-6])$/.exec(location.hash)||[])[1]||'0';
const doc=()=>(window.__LCdoc&&window.__LCdoc())||{};
const nextUp=T=>T.find(t=>!t.done&&!t.locked)||T[T.length-1];
const latestCfg=()=>{const d=doc(),r=(d.runs||[]).filter(x=>x&&x.c);return r.length?{...r[r.length-1].c}:d.kit&&d.kit.c?{...d.kit.c}:{...MT.KIT}};
let H3D=null,S3D=null,D3D=null;
const fmt=(v,u,dp=2)=>v==null?'<span class="nil">—</span>':`${(+v).toFixed(dp)}<small>${u}</small>`;

/* ---------- sound ---------- */
let AC=null;const soundOn=()=>store.get('sound',false);
function tone(seq){if(!soundOn())return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t0=AC.currentTime;
  seq.forEach(([f,at,dur,type='sine',vol=.12])=>{const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t0+at);g.gain.linearRampToValueAtTime(vol,t0+at+.015);g.gain.exponentialRampToValueAtTime(.0001,t0+at+dur);o.connect(g).connect(AC.destination);o.start(t0+at);o.stop(t0+at+dur+.05)})}catch(e){}}
const SFX={good:()=>tone([[659,0,.16],[988,.09,.28]]),bad:()=>tone([[330,0,.18,'triangle',.08],[262,.12,.25,'triangle',.08]]),win:()=>tone([[523,0,.18],[659,.12,.18],[784,.24,.18],[1047,.36,.5]]),tick:()=>tone([[880,0,.06,'sine',.05]])};

/* ---------- frame ---------- */
function build(){
  document.body.insertAdjacentHTML('afterbegin',`<div id="xbar"></div><div id="xpop" hidden></div>`);
  $('main .wrap').insertAdjacentHTML('afterbegin','<section id="xhome" hidden></section>');
  document.body.insertAdjacentHTML('beforeend',`<div id="xcont" hidden></div><div id="xsheet" role="status" aria-live="polite"></div><div id="xdone" hidden role="dialog" aria-modal="true" aria-labelledby="xdt"></div><div id="xtoast" role="status"></div><canvas id="xconf"></canvas>`);
  const w=$('#who');$('#xpop').append(w);
  $('#xpop').insertAdjacentHTML('beforeend',`<div class="pop-row"><span>${I.sound} Sounds</span><button id="xsnd" class="sw" role="switch" aria-checked="${soundOn()}"><i></i></button></div><div class="pop-row col"><span>Car paint</span><div class="paints" id="xpaints2"></div></div>`);
  $('header.top').hidden=true}
function paintsHTML(){const cur=paint();return PAINTS.map(([c,n])=>`<button class="pt ${c===cur?'on':''}" data-paint="${c}" style="--p:${c}" aria-label="${n}" aria-pressed="${c===cur}"></button>`).join('')}

/* ---------- top bar ---------- */
function renderBar(T,S){const p=prof(),b=$('#xbar');
  const pills=`<span class="pill streak" title="Day streak">${I.flame}<b>${S.streak}</b></span><span class="pill xp" title="XP">${I.bolt}<b>${S.xp}</b></span><button id="xme" class="me" aria-expanded="${!$('#xpop').hidden}" aria-controls="xpop" aria-label="Menu for ${esc(p?p.name:'')}"><span>${esc(initials(p&&p.name))}</span></button>`;
  if(onHome())put(b,`<a href="#home" class="brand" aria-label="Garage"><span class="logo">${I[2]}</span><span class="bname">Mousetrap Car Lab</span></a><div class="grow"></div>${pills}`);
  else{const n=curN(),t=T.find(x=>x.n===n)||{},sec=n==='k'?$('#LK'):$('#L'+n),ol=sec&&sec.querySelector('ol.steps:not(#instages)'),bs=ol&&!ol.closest('[hidden]')?[...ol.querySelectorAll('button')]:[];
    const i=bs.findIndex(x=>x.getAttribute('aria-current')==='step');
    const pg=sec&&(typeof Pager!=='undefined')?Pager.info(sec):null,pf=pg?Math.round(100*(pg.i+1)/pg.n):35;
    const seg=bs.length?bs.map((x,j)=>`<i class="${x.classList.contains('ok')||j<i?'d':''} ${j===i?'c':''}" style="--p:${j===i?pf:0}%"></i>`).join(''):`<i class="${t.done?'d':'c'}" style="--p:${pf}%"></i>`;
    put(b,`<a href="#home" class="close" aria-label="Back to the garage">${I.x}</a><div class="focus"><span class="ftitle"><b>${esc(t.kick)}</b> ${esc(t.title)}</span><div class="fseg">${seg}</div></div>${pills}`)}}

/* ---------- hub ---------- */
function layoutTrack(T){const box=$('#trk');if(!box)return;const tall=box.clientWidth<720,G=tall?TRACK.tall:TRACK.wide;
  if(box.dataset.k!==String(tall)||box._t!==T.map(t=>t.done+''+t.locked).join()){box.dataset.k=String(tall);box._t=T.map(t=>t.done+''+t.locked).join();
    const svg=box.querySelector('svg');svg.setAttribute('viewBox',`0 0 ${G.w} ${G.h}`);svg.querySelectorAll('path').forEach(p=>p.setAttribute('d',G.d));
    box.style.aspectRatio=`${G.w}/${G.h}`;
    const path=svg.querySelector('.asph'),L=path.getTotalLength();const nx=nextUp(T),ci=T.indexOf(nx),allDone=T.every(t=>t.done);
    const prog=svg.querySelector('.prog'),frac=allDone?1:STOPS[Math.max(0,ci)];prog.setAttribute('stroke-dasharray',`${(L*frac).toFixed(1)} ${L.toFixed(1)}`);
    box.querySelectorAll('.ck').forEach((el,i)=>{const pt=path.getPointAtLength(L*STOPS[i]);el.style.left=(100*pt.x/G.w)+'%';el.style.top=(100*pt.y/G.h)+'%'});
    const cf=Math.max(0,frac-(tall?.045:.05)),pc=box.querySelector('.pcar'),pt=path.getPointAtLength(L*cf),pt2=path.getPointAtLength(Math.min(L,L*cf+4));
    pc.style.left=(100*pt.x/G.w)+'%';pc.style.top=(100*pt.y/G.h)+'%';pc.style.setProperty('--r',Math.atan2(pt2.y-pt.y,pt2.x-pt.x)+'rad')}}
function renderHome(T,S){const h=$('#xhome');if(!onHome()){if(!h.hidden)h.hidden=true;return}
  $$('main section').forEach(s=>{if(s!==h&&!s.hidden)s.hidden=true});if(h.hidden)h.hidden=false;
  const p=prof(),nx=nextUp(T),has=new Set(T.filter(t=>t.done).map(t=>t.n)),done=has.size,allDone=done===8;
  const lvlPct=S.nextAt?Math.round(100*(S.xp-S.from)/(S.nextAt-S.from)):100;
  const nextPart=T.find(t=>!t.done);const earned=new Set(G.earned(S,T));
  if(!h._sk){h.innerHTML=`<div class="hero"><div class="hl" id="hl"></div><div class="hr"><div class="s3d" id="h3d"></div><p class="drag">Drag to spin your car</p><div class="paintrow" id="hpaint"></div></div></div><div id="hrest"></div>`;h._sk=1}
  put($('#hl'),`<p class="kick">${esc(p&&p.teacher?'Teacher preview':(p&&p.period)||'')}</p>
    <h1>${allDone?`Champion work, ${esc(first(p&&p.name))}.`:done?`Back in the garage, ${esc(first(p&&p.name))}.`:`Welcome to the garage, ${esc(first(p&&p.name))}.`}</h1>
    <p class="lead">${allDone?'Every part is on your car. Keep tuning it in the Studio.':nextPart?`Finish <b>${esc(nextPart.kick)}</b> to bolt on your <b>${esc(PARTS[nextPart.n].toLowerCase())}</b>.`:''}</p>
    <div class="lvl"><div class="lvlt"><span class="badge-l">Lv ${S.level}</span><b>${esc(S.title)}</b><span class="lvln">${S.nextAt?`${S.xp} / ${S.nextAt} XP`:`${S.xp} XP`}</span></div><div class="bar"><i style="width:${lvlPct}%"></i></div>${S.nextTitle?`<p class="lvlh">${S.nextAt-S.xp} XP to ${esc(S.nextTitle)}</p>`:''}</div>
    <a class="cta" href="${nx.href}">${allDone?'Open the Studio':done?'Continue':'Start'}: ${esc(nx.title)} ${I.right}</a>`);
  put($('#hpaint'),`<span>Paint</span><div class="paints">${paintsHTML()}</div><span class="parts">${done}/8 parts</span>`);
  const cfg=latestCfg();
  if(!H3D&&!h._no3d){H3D=(typeof Car3D!=='undefined')&&Car3D.ok?Car3D.mount($('#h3d'),{parts:has,paint:paint(),cfg,zoom:true}):null;if(!H3D){h._no3d=1}}
  if(H3D)H3D.set({parts:has,paint:paint(),cfg});else put($('#h3d'),car(has,paint(),{cls:'big'}));
  const code=Race.encode(cfg);
  const rest=`<div class="spec">${[['Best model run',fmt(S.best,' m')],['Fastest 3 m',fmt(S.fast,' s')],['Studio runs',S.runs],['Hallway trials',S.trials]].map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>
  <div class="sect"><h2>The stage</h2><p>Each checkpoint is a section. Clear one to unlock the next and add a part to your car.</p></div>
  <div class="trk" id="trk"><svg preserveAspectRatio="none" aria-hidden="true"><path class="asph"/><path class="curb"/><path class="lane"/><path class="prog"/></svg>
   ${T.map((t,i)=>{const st=t.done?'done':t.locked?'locked':'open',isN=t===nx&&!t.done;return`<a href="${t.href}" class="ck ${st} ${isN?'nx':''}" aria-label="${esc(t.kick)}: ${esc(t.title)}${t.done?', done':t.locked?', locked':''}">${isN?'<span class="bub">'+(done?'NEXT':'START')+'</span>':''}<span class="dot">${t.done?I.check:t.locked?I.lock:I[t.n]}</span><span class="lab"><b>${esc(t.kick)}</b>${esc(t.title)}</span></a>`}).join('')}
   <span class="pcar" aria-hidden="true">${car(has,paint(),{cls:'mini'})}</span></div>
  <div class="friend"><div class="fl"><h2>Race a friend</h2><p>Share your design code. Paste a friend's code to race your cars on the model, side by side.</p>
    <div class="mycode"><span>Your design code</span><code id="mycode">${esc(code)}</code><button class="b3 sm" id="copycode">Copy</button></div></div>
   <form class="fr" id="raceform" onsubmit="return false"><label for="fr1">Friend's code</label><input id="fr1" placeholder="MT-86-86-27-5-28-19-47-0-0" autocomplete="off" spellcheck="false"><label for="fr2">Another friend (optional)</label><input id="fr2" autocomplete="off" spellcheck="false">
    <div class="frow"><div class="seg2" id="rmode"><button type="button" data-m="far" aria-pressed="true">Farthest</button><button type="button" data-m="sprint" aria-pressed="false">Fastest 3 m</button></div><button class="b3 go" id="racego">Race</button></div><p class="rmsg" id="rmsg" role="alert"></p></form></div>
  <div class="sect"><h2>Trophy case</h2><p>${earned.size} of ${G.BADGES.length} earned</p></div>
  <div class="badges">${G.BADGES.map(([id,name,desc,,ic])=>`<div class="bd ${earned.has(id)?'on':''}"><span class="medal">${I[ic]||I.flag}</span><b>${esc(name)}</b><span>${esc(desc)}</span></div>`).join('')}</div>`;
  const keep=['fr1','fr2'].map(id=>{const e=$('#'+id);return e?e.value:''}),mode=($('#rmode [aria-pressed=true]')||{}).dataset;
  if(put($('#hrest'),rest)){const tb=$('#trk');if(tb){tb._t=null;tb.dataset.k=''}['fr1','fr2'].forEach((id,k)=>{if(keep[k])$('#'+id).value=keep[k]});if(mode&&mode.m)$$('#rmode button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===mode.m)))}
  layoutTrack(T)}

/* ---------- lesson player bottom bar ---------- */
function renderCont(T){const c=$('#xcont');if(onHome()){c.hidden=true;return}
  const n=curN(),sec=n==='k'?$('#LK'):$('#L'+n);if(!sec||sec.hidden){c.hidden=true;return}
  const ol=sec.querySelector('ol.steps:not(#instages)'),bs=ol&&!ol.closest('[hidden]')?[...ol.querySelectorAll('button')]:[];
  const i=bs.findIndex(b=>b.getAttribute('aria-current')==='step'),ti=T.findIndex(t=>t.n===n),nt=T[ti+1],pt=T[ti-1],me=T[ti];
  let back=null,next=null,label='Continue',hint='';
  if(i>0)back={step:bs[i-1]};else if(pt)back={href:pt.href};
  if((typeof Pager!=='undefined')){Pager.apply(sec,false);const pg=Pager.info(sec);if(pg){if(pg.i>0)back={pg:-1,sec};
    if(pg.i<pg.n-1){c.hidden=false;put(c,`<div class="cin"><button id="xback" class="b3" ${back?'':'disabled'}>${I.left}<span>Back</span></button><p class="chint">Next: ${esc(pg.nextTitle)}</p><button id="xnext" class="b3 go"><span>Continue</span>${I.right}</button></div>`);c._b=back;c._n={pg:1,sec};return}}}
  if(i>=0&&i<bs.length-1){const b=bs[i+1],nm=b.textContent.replace(/^\s*[\d✓]+/,'').trim();if(!b.disabled){next={step:b};hint='Next: '+nm}else hint=(i===0?'Pass the reading check to unlock ':'Finish this step to unlock ')+nm}
  else if(nt){label='Next checkpoint';const tp=prof()&&prof().teacher;if(tp||(me&&me.done&&!nt.locked)){next={href:nt.href};hint=nt.kick+': '+nt.title}else hint=n==='0'?'Play the whole demo, then pass the reading check':'Finish this section to move on'}
  else{label='Back to garage';next={href:'#home'};hint='You reached the finish'}
  if(!next)next={blocked:true,sec,n,hint};
  c.hidden=false;put(c,`<div class="cin"><button id="xback" class="b3" ${back?'':'disabled'}>${I.left}<span>Back</span></button><p class="chint">${esc(hint)}</p><button id="xnext" class="b3 go ${next.blocked?'lockd':''}" ${next.blocked?'aria-disabled="true"':''}><span>${esc(label)}</span>${next.blocked?I.lock:I.right}</button></div>`);
  c._b=back;c._n=next}
function blocked(t){const sec=t.sec,rc=sec.querySelector('.check:not(:empty)');let msg=t.hint;
  if(t.n==='0'){const watched=rc&&rc.querySelector('.q');msg=watched?'Answer all three reading-check questions to unlock the next checkpoint.':'Press Play the demo and let all five steps finish. That unlocks the reading check.'}
  sheet('xp','Almost there',msg);const target=t.n==='0'&&!(rc&&rc.querySelector('.q'))?$('#inplay'):rc||sec.querySelector('.qm,.qp,#kbody');
  if(target){target.scrollIntoView({behavior:RM?'auto':'smooth',block:'center'});target.classList.add('nudge');setTimeout(()=>target.classList.remove('nudge'),1600)}}
function go(t){if(!t)return;if(t.blocked){blocked(t);return}if(t.pg){(t.pg>0?Pager.next:Pager.prev)(t.sec);SFX.tick();refresh();return}if(t.step){t.step.click();scrollTo({top:0,behavior:RM?'auto':'smooth'});SFX.tick()}else location.hash=t.href.slice(1)}

/* ---------- feedback: sheets, toasts, completion ---------- */
let seen=null,prevDone=null,prevBadges=null,prevLvl=null,shT;
function sheet(kind,title,text){const s=$('#xsheet');s.className='on '+kind;s.innerHTML=`<div class="sin"><span class="sic">${kind==='good'?I.check:kind==='bad'?I.x:I.bolt}</span><div><b>${esc(title)}</b><span>${esc(text)}</span></div></div>`;clearTimeout(shT);shT=setTimeout(()=>{s.className=kind},2600);kind==='good'?SFX.good():kind==='bad'?SFX.bad():SFX.tick()}
let tt;function toast(h){const t=$('#xtoast');t.innerHTML=h;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),3600)}
function watch(T,S){const a=doc().answers||{},sig={};for(const id in a){const v=a[id];if(v&&typeof v==='object')sig[id]=[v.ok,v.tries,!!v.res,!!v.expl,v.v!=null].join()}
  const teacher=prof()&&prof().teacher;
  if(seen&&!teacher){for(const id in sig){if(sig[id]===seen[id])continue;const v=a[id];
      if(/^\dr\d?$/.test(id)){if(v.ok)sheet('good',v.tries===1?'Nice! +15 XP':'Got it. +8 XP','You read that closely.');else sheet('bad','Not quite','Re-read the section above, then try again.');break}
      if(v.res&&(!seen[id]||!seen[id].split(',')[2].includes('true'))){if(v.ok)sheet('good','You called it! +15 XP','The model agreed with your prediction.');else sheet('bad','Plot twist','The model disagreed. Figure out why, that is the learning.');break}
      if(v.expl&&!(seen[id]||'').split(',')[3]?.includes('true')){sheet('good','Explained. +10 XP','Explaining a surprise is real engineering.');break}
      if(!seen[id]&&v.v!=null&&!v.res&&v.tries==null){sheet('xp','Saved. +10 XP','Answer locked in.');break}}}
  seen=sig;
  const nowDone=new Set(T.filter(t=>t.done).map(t=>t.n));
  if(prevDone&&!teacher){for(const n of nowDone)if(!prevDone.has(n)){complete(T,n,S);break}}prevDone=nowDone;
  const eb=new Set(G.earned(S,T));if(prevBadges&&!teacher){for(const b of eb)if(!prevBadges.has(b)){const B=G.BADGES.find(x=>x[0]===b);setTimeout(()=>toast(`<span class="tm">${I[B[4]]||I.flag}</span><div><b>Badge earned: ${esc(B[1])}</b><span>${esc(B[2])}</span></div>`),nowDone.size!==(prevDone?prevDone.size:0)?0:600);break}}prevBadges=eb;
  if(prevLvl&&S.level>prevLvl&&!teacher)setTimeout(()=>toast(`<span class="tm lv">Lv ${S.level}</span><div><b>Level up: ${esc(S.title)}</b><span>${S.xp} XP total</span></div>`),900);prevLvl=S.level}
function complete(T,n,S){const t=T.find(x=>x.n===n),has=new Set(T.filter(x=>x.done).map(x=>x.n)),d=doc(),mins=Math.max(1,Math.round(((d.time||{})[n]||0)/60));
  const a=d.answers||{},pre=n==='k'?null:n;let ok=0,tot=0;if(pre)for(const id in a)if(id[0]===pre&&a[id]&&(a[id].res||/^\dr\d?$/.test(id))){tot++;if(a[id].ok&&(a[id].res||a[id].tries===1))ok++}
  const nt=T[T.findIndex(x=>x.n===n)+1];
  const o=$('#xdone');o.hidden=false;o.innerHTML=`<div class="din"><p class="dk">${esc(t.kick)} complete</p><h2 id="xdt">New part: ${esc(PARTS[n])}</h2>
   <div class="dcar" id="dcar"></div>
   <div class="dstats"><div class="g"><span>Section bonus</span><b>+50 XP</b></div><div class="b"><span>${tot?'First-try accuracy':'Work done'}</span><b>${tot?Math.round(100*ok/tot)+'%':'✓'}</b></div><div class="o"><span>Time</span><b>${mins} min</b></div></div>
   <div class="dbtn"><button class="b3" id="xdg">See it in the garage</button>${nt&&!nt.locked?`<button class="b3 go" id="xdn" data-href="${nt.href}">Next: ${esc(nt.title)} ${I.right}</button>`:''}</div></div>`;
  if(D3D){D3D.dispose();D3D=null}D3D=(typeof Car3D!=='undefined')&&Car3D.ok?Car3D.mount($('#dcar'),{parts:has,paint:paint(),cfg:latestCfg(),yaw:-.5,pitch:.25}):null;if(D3D)D3D.roll(true);else $('#dcar').innerHTML=car(has,paint(),{cls:'big reveal'});
  SFX.win();confetti();setTimeout(()=>{const b=$('#xdn')||$('#xdg');if(b)b.focus()},60)}
function confetti(){if(RM)return;const cv=$('#xconf'),x=cv.getContext('2d'),W=cv.width=innerWidth,H=cv.height=innerHeight,col=[paint(),'#ffc531','#3ddc84','#4c9bff','#ffffff'];
  const ps=Array.from({length:170},()=>({x:W/2+(Math.random()-.5)*W*.25,y:H*.42,vx:(Math.random()-.5)*16,vy:-Math.random()*15-5,r:Math.random()*7+4,c:col[Math.random()*5|0],a:Math.random()*6,va:(Math.random()-.5)*.35}));let f=0;
  (function step(){x.clearRect(0,0,W,H);ps.forEach(p=>{p.vy+=.45;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.a+=p.va;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);x.restore()});if(++f<170)requestAnimationFrame(step);else x.clearRect(0,0,W,H)})()}

/* ---------- studio 3D ---------- */
function studioCfg(){const v=id=>{const e=$('#'+id+'N');return e&&e.value!==''?+e.value:undefined};const t=$('#tires [aria-pressed=true]');
  const c={wheel:v('wheel'),front:v('front'),body:v('body'),axle:v('axle'),lever:v('lever'),dist:v('dist'),string:v('string'),mass:v('mass'),tires:t?t.dataset.v==='1':false};for(const k in c)if(c[k]===undefined)delete c[k];return c}
function studio3d(T){const des=$('#L4-design');if(!des||des.hidden||$('#L4').hidden)return;const side=$('#L4 .side');if(!side)return;
  let w=$('#s3dw');if(!w){w=document.createElement('div');w.id='s3dw';w.className='s3dw';w.innerHTML=`<div class="s3dh"><b>Your build</b><span>Drag to spin</span><button class="b3 sm" id="sharecode">Share design code</button></div><div class="s3d" id="s3d"></div>`;side.prepend(w)}
  const has=new Set(T.filter(t=>t.done).map(t=>t.n));['0','1','2','k'].forEach(k=>has.add(k));const cfg=studioCfg();
  if(!S3D&&!w._no){S3D=(typeof Car3D!=='undefined')&&Car3D.ok?Car3D.mount($('#s3d'),{parts:has,paint:paint(),cfg,auto:false,yaw:-.9,pitch:.22,noFlag:true}):null;if(!S3D)w._no=1,w.hidden=true}
  if(S3D)S3D.set({parts:has,paint:paint(),cfg})}
function raceOverlay(entries,mode){let o=$('#xrace');if(!o){o=document.createElement('div');o.id='xrace';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');document.body.append(o)}
  o.hidden=false;o.innerHTML=`<div class="rin"><div class="rtop"><h2>${mode==='far'?'Who goes farthest?':'Fastest over 3 m'}</h2><button class="close" id="xrclose" aria-label="Close">${I.x}</button></div><div id="xrbox"></div><p class="rnote">Raced on the model: hallway terrazzo, dry axles.</p></div>`;
  const r=Race.mount($('#xrbox'),entries,mode,{onDone:rank=>{SFX.win();if(rank[0]&&rank[0].me)confetti()}});setTimeout(()=>r.go(),350)}
function startRace(){const m=($('#rmode [aria-pressed=true]')||{dataset:{m:'far'}}).dataset.m,msg=$('#rmsg'),p=prof();
  const mine={name:(p&&!p.teacher?first(p.name):'You'),sub:'your design',color:paint(),cfg:latestCfg(),me:true};
  const others=[];const cols=['#4c9bff','#ffc531','#22c770'];
  for(const id of ['fr1','fr2']){const v=$('#'+id).value.trim();if(!v)continue;const c=Race.decode(v);if(!c){msg.textContent='That code doesn’t look right. It should start with MT- and have 9 numbers.';return}others.push({name:id==='fr1'?'Friend 1':'Friend 2',sub:v.toUpperCase(),color:cols[others.length],cfg:c})}
  if(!others.length){others.push({name:'Kit car',sub:'stock build',color:'#9aa2b2',cfg:{...MT.KIT}});msg.textContent='No code yet, so you’re racing the kit car.'}else msg.textContent='';
  raceOverlay([mine,...others],m)}
async function copyText(t,btn){let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){try{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();ok=document.execCommand('copy');a.remove()}catch(e2){}}
  if(btn){const o=btn.textContent;btn.textContent=ok?'Copied':'Select and copy it';setTimeout(()=>btn.textContent=o,1600)}}

/* ---------- loop ---------- */
let raf=0;function refresh(){if(raf)return;raf=requestAnimationFrame(()=>{raf=0;const T=tabs();if(!T.length)return;const S=G.stats(doc(),T);
  document.documentElement.style.setProperty('--paint',paint());
  renderBar(T,S);renderHome(T,S);renderCont(T);studio3d(T);watch(T,S);document.documentElement.classList.toggle('on-home',onHome())})}
document.addEventListener('DOMContentLoaded',()=>{build();
  if(location.hash==='')history.replaceState(null,'','#home');
  window.addEventListener('hashchange',()=>{$('#xhome').hidden=!onHome();refresh();scrollTo(0,0)});
  new MutationObserver(rs=>{if(rs.some(r=>!r.target.closest||!r.target.closest('#xhome')))refresh()}).observe($('main'),{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden','aria-current','disabled']});
  new MutationObserver(refresh).observe($('#tabs'),{subtree:true,attributes:true});
  window.addEventListener('resize',()=>{const b=$('#trk');if(b)b.dataset.k='';refresh()});
  document.addEventListener('click',e=>{const t=e.target.closest('button,a');
    if(t&&t.id==='xme'){const p=$('#xpop');p.hidden=!p.hidden;if(!p.hidden)put($('#xpaints2'),paintsHTML());refresh();return}
    if(t&&t.id==='xback')go($('#xcont')._b);else if(t&&t.id==='xnext')go($('#xcont')._n);
    else if(t&&t.dataset.paint){store.set('paint:'+pkey(),t.dataset.paint);put($('#xpaints2'),paintsHTML());SFX.tick();refresh()}
    else if(t&&t.id==='xsnd'){const v=!soundOn();store.set('sound',v);t.setAttribute('aria-checked',String(v));if(v)SFX.good()}
    else if(t&&t.id==='copycode')copyText($('#mycode').textContent,t);
    else if(t&&t.id==='sharecode'){copyText(Race.encode(studioCfg()),t)}
    else if(t&&t.id==='racego')startRace();
    else if(t&&t.closest('#rmode')){$$('#rmode button').forEach(b=>b.setAttribute('aria-pressed',String(b===t)))}
    else if(t&&t.id==='xrclose'){$('#xrace').hidden=true}
    else if(t&&(t.id==='xdg'||t.id==='xdn')){$('#xdone').hidden=true;if(D3D){D3D.dispose();D3D=null}location.hash=t.id==='xdn'?t.dataset.href.slice(1):'home'}
    if(!e.target.closest('#xpop')&&!e.target.closest('#xme')){const p=$('#xpop');if(!p.hidden){p.hidden=true;refresh()}}
    setTimeout(refresh,40);setTimeout(refresh,300)});
  document.addEventListener('keydown',e=>{const tg=e.target,typing=tg&&tg.closest&&tg.closest('input,textarea,select,button,a,[contenteditable]');
    if(e.key==='Enter'&&!typing&&!onHome()&&$('#xdone').hidden){const n=$('#xnext');if(n&&!n.disabled){e.preventDefault();n.click()}}
    if(e.key==='Escape'){const xr=$('#xrace');if(xr&&!xr.hidden){xr.hidden=true}else if(!$('#xdone').hidden){$('#xdone').hidden=true;if(D3D){D3D.dispose();D3D=null}}else if(!$('#xpop').hidden){$('#xpop').hidden=true;refresh()}}});
  setTimeout(refresh,60);setTimeout(refresh,700)});
})();
