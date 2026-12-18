/* Lab content and logic */
{
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const css=n=>getComputedStyle(document.body).getPropertyValue(n).trim();
const f1=v=>(+v).toFixed(1),f2=v=>(+v).toFixed(2);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease=u=>u<0?0:u>1?1:u*u*(3-2*u);
function setSeg(sel,v){document.querySelectorAll(sel+' button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===String(v))))}
function onSeg(sel,fn){$(sel).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;setSeg(sel,b.dataset.v);fn(b.dataset.v)})}

/* ---------- drawing the car ---------- */
function wheelSVG(cx,cy,rp,ang,col,tire){const sp=[0,1,2,3].map(i=>{const a=ang+i*Math.PI/2;return`<line x1="${cx}" y1="${cy}" x2="${cx+Math.cos(a)*rp*0.82}" y2="${cy+Math.sin(a)*rp*0.82}" stroke="${col}" stroke-width="${Math.max(1.5,rp*0.11)}" stroke-linecap="round"/>`}).join('');
  return`<circle cx="${cx}" cy="${cy}" r="${rp}" fill="color-mix(in srgb,${col} 14%,transparent)" stroke="${col}" stroke-width="${Math.max(2,rp*0.12)}"/>${tire?`<circle cx="${cx}" cy="${cy}" r="${rp+Math.max(1.5,rp*0.05)}" fill="none" stroke="#2a2a2a" stroke-width="${Math.max(2.5,rp*0.09)}"/>`:''}${sp}<circle cx="${cx}" cy="${cy}" r="${Math.max(2,rp*0.13)}" fill="${col}"/>`}
function carSVG(c,k,X,gy,phi,roll,o={}){const R=c.wheel/2000,Rf=(c.front||86)/2000,r=c.axle/2000,L=c.lever/100,D=c.dist/100,H=MT.H;
  const P=(wx,wy)=>[X+wx*k,gy-wy*k];
  const WB=(c.body||27)/100,[rx,ry]=P(0,R),[fx,fy]=P(WB,Rf);
  const red=css('--red'),wood=css('--wood'),wood2=css('--wood2'),dow=css('--dowel'),str=css('--str'),metal=css('--metal');
  const fyAt=x=>R+(Rf-R)*(x/WB);
  const [px,py]=P(D,R+H),[tx,ty]=P(D+L*Math.cos(phi),R+H+L*Math.sin(phi));
  const sw=Math.max(2,0.012*k),ar=Math.max(r*k,2.5)+(o.coil!=null?o.coil*Math.max(2,0.004*k):0);
  let s=`<ellipse cx="${(rx+fx)/2}" cy="${gy+2}" rx="${(fx-rx)/2+R*k}" ry="${Math.max(2,0.008*k)}" fill="#000" opacity=".12"/>`;
  const [ax1,ay1]=P(-0.015,fyAt(-0.015)+0.004),[ax2,ay2]=P(WB+0.015,fyAt(WB+0.015)+0.004);
  s+=`<line x1="${ax1}" y1="${ay1}" x2="${ax2}" y2="${ay2}" stroke="${metal}" stroke-width="${sw}" stroke-linecap="round"/>`;
  const t0=D-0.035,t1=D+0.06,[b1x,b1y]=P(t0,fyAt(t0)+0.01),[b2x,b2y]=P(t1,fyAt(t1)+0.01);
  s+=`<polygon points="${b1x},${b1y-0.004*k} ${b2x},${b2y-0.004*k} ${b2x},${b2y-0.016*k} ${b1x},${b1y-0.016*k}" fill="${wood}" stroke="${wood2}" stroke-width="1"/>`;
  s+=`<line x1="${px}" y1="${py}" x2="${px}" y2="${(b1y+b2y)/2-0.01*k}" stroke="${metal}" stroke-width="${Math.max(1.5,0.004*k)}"/>`;
  if(o.loose)s+=`<path d="M ${tx} ${ty} q ${-0.03*k} ${0.06*k} ${-0.01*k} ${0.1*k}" fill="none" stroke="${str}" stroke-width="${Math.max(1,0.0015*k)}"/>`;
  else s+=`<line x1="${tx}" y1="${ty}" x2="${rx}" y2="${ry-ar}" stroke="${str}" stroke-width="${Math.max(1,0.0015*k)}"/>`;
  s+=`<line x1="${px}" y1="${py}" x2="${tx}" y2="${ty}" stroke="${dow}" stroke-width="${Math.max(2.5,0.006*k)}" stroke-linecap="round"/><circle cx="${px}" cy="${py}" r="${Math.max(3,0.012*k)}" fill="${metal}"/><rect x="${tx-Math.max(3,0.008*k)}" y="${ty-Math.max(3,0.008*k)}" width="${2*Math.max(3,0.008*k)}" height="${2*Math.max(3,0.008*k)}" fill="${metal}" rx="1"/>`;
  s+=wheelSVG(fx,fy,Rf*k,roll*R/Rf,red,false);
  s+=wheelSVG(rx,ry,R*k,roll,red,c.tires);
  {const rt=Math.max(r*k,2.5),cw=ar-rt;s+=`<circle cx="${rx}" cy="${ry}" r="${rt}" fill="${c.axle>5?css('--tape'):str}"/>`+(cw>0.3?`<circle cx="${rx}" cy="${ry}" r="${rt+cw/2}" fill="none" stroke="${str}" stroke-width="${cw}"/>`:'')}
  if(o.pts)Object.assign(o.pts,{px,py,tx,ty,rx,ry,fx,fy,R:R*k,Rf:Rf*k,ar,frx:(ax1+ax2)/2,fry:(ay1+ay2)/2,bx:(b1x+b2x)/2,by:(b1y+b2y)/2});
  return s}
function floorSVG(W,H,gy,k,left,o={}){const tl=css('--tile'),t2=css('--tile2');let s=`<rect x="0" y="${gy}" width="${W}" height="${H-gy}" fill="${tl}"/>`;
  const tw=0.3048,i0=Math.floor(left/tw)-1,i1=Math.ceil((left+W/k)/tw)+1;
  for(let i=i0;i<=i1;i++){const x=(i*tw-left)*k;s+=`<line x1="${x}" y1="${gy}" x2="${x-(H-gy)*0.9}" y2="${H}" stroke="${t2}" stroke-width="1.5"/>`}
  s+=`<line x1="0" y1="${gy}" x2="${W}" y2="${gy}" stroke="${t2}" stroke-width="2"/>`;
  if(o.ticks){const step=k>140?0.5:k>60?1:2;for(let m=Math.max(0,Math.floor(left/step)*step);m<=left+W/k;m+=step){const x=(m-left)*k,whole=Math.abs(m-Math.round(m))<1e-6;s+=`<line x1="${x}" y1="${gy+4}" x2="${x}" y2="${gy+(whole?16:10)}" stroke="var(--mute)" stroke-width="1.5"/>`;if(whole&&!o.noLabels)s+=`<text x="${x}" y="${gy+32}" text-anchor="middle" font-size="13" class="m" style="stroke:${tl}">${m} m</text>`}
    const sx=(0-left)*k;if(sx>-10&&sx<W+10)s+=`<line x1="${sx}" y1="${gy-(o.lineH||80)}" x2="${sx}" y2="${gy+2}" stroke="var(--ink)" stroke-width="2.5" stroke-dasharray="6 4"/>${o.noLabels||o.lineH?'':`<text x="${sx+6}" y="${gy-66}" font-size="13" font-weight="700">Start</text>`}`;
    if(o.finish){const fx=(o.finish-left)*k;s+=`<line x1="${fx}" y1="${gy-80}" x2="${fx}" y2="${gy+2}" stroke="var(--sprint)" stroke-width="3"/><text x="${fx+6}" y="${gy-66}" font-size="13" font-weight="700" style="fill:var(--sprint)">${o.finish} m</text>`}}
  return s}
const sampleTr=(tr,t)=>{const n=tr.length;let i=0;while(i<n-1&&tr[i+1][0]<=t)i++;const a=tr[i],b=tr[Math.min(n-1,i+1)],u=b[0]>a[0]?Math.min(1,Math.max(0,(t-a[0])/(b[0]-a[0]))):0;return{x:a[1]+(b[1]-a[1])*u,v:a[2]+(b[2]-a[2])*u,phi:a[3]+(b[3]-a[3])*u,slip:a[4],on:a[5]}};
const ring=(x,y,r,t)=>`<circle cx="${x}" cy="${y}" r="${r+3*Math.sin(t*6)}" fill="none" stroke="var(--hi)" stroke-width="3" stroke-dasharray="6 4"/>`;
const tag=(x,y,lx,ly,t,anchor)=>`<line x1="${x}" y1="${y}" x2="${lx}" y2="${ly}" stroke="var(--hi)" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="3.5" fill="var(--hi)"/><text x="${lx+(anchor==='end'?-4:4)}" y="${ly+(ly<y?-4:14)}" text-anchor="${anchor||'start'}" font-size="14" font-weight="700">${t}</text>`;

/* close-up of the drive axle, so axle changes are easy to see */
function axleInset(c,W,H){const small=H<230,sc=small?Math.max(1.1,(H-70)/60):Math.max(2.2,Math.min(3.4,(H-140)/34)),ax=c.axle,R0=ax/2*sc,dr=2.5*sc,box=small?Math.max(26,25*sc+8):Math.max(30*sc/2+14,64),cx=W-box-12,cy=box+8,tape=css('--tape'),str=css('--str');
  const name=ax<=5?'bare dowel':ax<=12?'tape wrap':'spool';
  let s=`<rect x="${cx-box}" y="${cy-box}" width="${box*2}" height="${box*2+34}" rx="10" fill="var(--bg)" stroke="var(--line)"/>`;
  s+=`<circle cx="${cx}" cy="${cy}" r="${15*sc}" fill="none" stroke="var(--line)" stroke-dasharray="3 4"/>`;
  if(ax>5)s+=`<circle cx="${cx}" cy="${cy}" r="${R0}" fill="${tape}"/>`;
  s+=`<circle cx="${cx}" cy="${cy}" r="${dr}" fill="${css('--dowel')}" stroke="${css('--wood2')}" stroke-width="1.5"/>`;
  s+=`<circle cx="${cx}" cy="${cy}" r="${Math.max(R0,dr)+2.5}" fill="none" stroke="${str}" stroke-width="4"/><line x1="${cx}" y1="${cy-Math.max(R0,dr)-2.5}" x2="${cx-box+6}" y2="${cy-Math.max(R0,dr)-2.5}" stroke="${str}" stroke-width="2"/>`;
  s+=`<text x="${cx}" y="${cy+box+8}" text-anchor="middle" font-size="14" font-weight="800" style="stroke:var(--bg)">${ax} mm ${name}</text>${small?'':`<text x="${cx}" y="${cy+box+24}" text-anchor="middle" font-size="12" class="m" style="stroke:var(--bg)">drive axle close-up</text>`}`;
  return s}

/* ---------- race playback (lab 3 test and studio) ---------- */
function makeRace(svg){const R={svg,cfg:null,res:null,t:0,play:false,cb:null,mode:'car',puffs:[]};
  R.draw=()=>{const W=svg.clientWidth,H=svg.clientHeight;if(!W||!R.cfg)return;const c=R.cfg,gy=H-46;let s='';
    if(R.mode==='car'){const WB=(c.body||27)/100,k=Math.min(W/(WB+0.51),(H-90)/Math.max(0.3,0.06+c.wheel/1000+c.lever/100*0.55));const back=Math.max(0.08,c.lever/100-c.dist/100+0.06,c.wheel/2000+0.03);
      const span=back+WB+0.05,X=(W-span*k)/2+back*k;
      s+=floorSVG(W,H,gy,k,-X/k)+carSVG(c,k,X,gy,Math.PI,0,{coil:1});
      const L=c.lever/100,D=c.dist/100,Rr=c.wheel/2000,py=gy-(Rr+MT.H)*k,tipx=X+(D-L)*k;
      s+=`<line x1="${X}" y1="${gy+14}" x2="${X+D*k}" y2="${gy+14}" stroke="var(--far)" stroke-width="1.5"/><text x="${X+D*k/2}" y="${gy+32}" text-anchor="middle" font-size="13" style="fill:var(--far);stroke:${css('--tile')}">spring to axle ${f1(c.dist)} cm</text>`;
      s+=`<text x="${(X+D*k+tipx)/2}" y="${py-14}" text-anchor="middle" font-size="13" style="fill:var(--wood2)">lever ${f1(c.lever)} cm</text>`;
      s+=`${H>=230?'<text x="16" y="24" font-size="14" font-weight="700">Set and ready</text>':''}${W>620?`<text x="16" y="42" font-size="13" class="m">${esc(R.hint||'Side view to scale. Press Race to send it down the hall.')}</text>`:''}`;s+=axleInset(c,W,H)}
    else{const q=sampleTr(R.res.trace,R.t),x=q.x;
      const off=(c.body||27)/100+0.03,k=Math.max(40,W/(R.span||3));let left=x-off-0.45*W/k;left=Math.max(-0.8,left);
      s+=floorSVG(W,H,gy,k,left,{ticks:true,finish:R.finish});
      const X=(x-off-left)*k;
      if(q.slip){R.spin=(R.spin||0)+0.6;if(Math.random()<0.6)R.puffs.push({x:x-off,age:0})}
      R.puffs=R.puffs.filter(p=>p.age<1);R.puffs.forEach(p=>{const px=(p.x-left)*k-p.age*20,py=gy-6-p.age*18;s+=`<circle cx="${px}" cy="${py}" r="${4+p.age*10}" fill="var(--metal)" opacity="${0.5*(1-p.age)}"/>`;p.age+=0.06});
      s+=carSVG(c,k,X,gy,q.phi,x/(c.wheel/2000)+(R.spin||0),{coil:q.on?q.phi/Math.PI:0,loose:!q.on&&q.phi>0.05});
      if(R.done&&R.res.dist>0.05){const mx=(x-left)*k;s+=`<line x1="${mx}" y1="${gy-70}" x2="${mx}" y2="${gy+2}" stroke="var(--ink)" stroke-width="1.5"/><text x="${Math.min(mx+6,W-90)}" y="${gy-56}" font-size="15" font-weight="800">${f2(R.res.dist)} m</text>`}
      s+=`<text x="16" y="26" font-size="15" font-weight="700">${f1(R.t)} s · ${f2(x)} m · ${f2(q.v)} m/s</text>`;
      if(q.slip)s+=`<text x="16" y="46" font-size="14" font-weight="700" style="fill:var(--bad)">Wheels spinning!</text>`}
    svg.innerHTML=s};
  R.show=c=>{R.cfg=c;R.mode='car';R.play=false;R.done=false;R.draw()};
  R.run=(c,res,cb,o={})=>{R.cfg=c;R.res=res;R.t=0;R.spin=0;R.puffs=[];R.done=false;R.finish=o.finish||null;R.span=o.span||3;R.cb=cb;
    if(!res.trace||!res.trace.length){R.mode='car';R.draw();cb&&cb();return}
    R.mode='race';R.play=true;const T=res.trace[res.trace.length-1][0],rate=RM?1e6:Math.max(1,T/9);let last=performance.now();
    const step=now=>{if(!R.play)return;R.t+=(now-last)/1000*rate;last=now;if(R.t>=T){R.t=T;R.play=false;R.done=true;R.draw();R.cb&&R.cb();return}R.draw();requestAnimationFrame(step)};requestAnimationFrame(step)};
  new ResizeObserver(()=>R.draw()).observe(svg);return R}

/* ================= concept animations ================= */
const ANIM={};
const UI={step:{1:'learn',2:'learn',3:'learn',4:'learn'},watched:{0:false,1:false,2:false,3:false,4:false},cur:0};
function markWatched(n){if(UI.watched[n])return;UI.watched[n]=true;if(n===4)renderStudioLearn();else renderRC(n)}

/* Start here: the whole car, step by step */
const IN={c:{...MT.KIT},st:0,u:0,play:false,r:null};
const INST=[
 {t:'Meet the car',d:6,cap:'Meet the car: frame, wheels, axles, the mousetrap, its lever arm, and the string tied to the drive axle.',chain:[]},
 {t:'Wind it up',d:7,cap:'Turn the drive wheels backward. The string wraps around the drive axle and pulls the lever back. The spring is now twisted and storing energy.',chain:[0,1]},
 {t:'Let go',d:4.5,cap:'Let go. The spring snaps the lever forward. (Slow motion.)',chain:[1,2]},
 {t:'String turns the wheels',d:7,cap:'The lever pulls the string. The string unwinds and spins the drive axle, the wheels turn, and the car rolls forward.',chain:[2,3,4,5]},
 {t:'Coast to a stop',d:6,cap:'The string unhooks from the clip. The car coasts while friction turns its motion into heat, until it stops.',chain:[5,6]}];
const CHAIN=['You (winding)','Spring','Lever','String','Axle and wheels','Moving car','Heat (friction)'];
function inPrep(){if(IN.r)return;IN.r=MT.sim(IN.c);const tr=IN.r.trace;IN.T=tr[tr.length-1][0];IN.tRel=IN.r.tRel||IN.r.tClose||IN.T*0.4;IN.ts2=Math.min(0.22,IN.tRel*0.5)}
function inState(){inPrep();const st=IN.st,u=Math.min(1,IN.u),turns=IN.r.w0/(Math.PI*IN.c.axle/1000);
  if(st===0)return{phi:0.02,x:0,roll:0,coil:0,on:true};
  if(st===1){const e=ease(u);return{phi:Math.max(0.02,Math.PI*e),x:0,roll:-e*turns*2*Math.PI,coil:e,on:true}}
  const ts=st===2?u*IN.ts2:st===3?IN.ts2+u*(IN.tRel-IN.ts2):IN.tRel+u*(IN.T-IN.tRel);const q=sampleTr(IN.r.trace,ts);
  return{phi:Math.max(0.02,q.phi),x:q.x,roll:q.x/(IN.c.wheel/2000),coil:q.on?q.phi/Math.PI:0,on:st<4,v:q.v}}
ANIM.intro={draw(t){const svg=$('#cin'),W=svg.clientWidth,H=svg.clientHeight;if(!W)return;const c=IN.c,q=inState();
  const k=Math.min(W*0.8/0.62,(H-110)/0.4),gy=H-44,X=W*0.36,left=q.x-X/k;
  let s=floorSVG(W,H,gy,k,left,{ticks:true,noLabels:true,lineH:30});const p={};
  s+=carSVG(c,k,X,gy,q.phi,q.roll,{pts:p,coil:q.coil,loose:!q.on});const st=IN.st;
  if(st===0){s+=tag(p.bx,p.by-4,p.bx-20,40,'Mousetrap (spring)','end')+tag((p.px+p.tx)/2,(p.py+p.ty)/2,(p.px+p.tx)/2+10,62,'Lever arm','start')
    +tag(p.rx+(p.tx-p.rx)*0.22,p.ry-p.ar+(p.ty-p.ry+p.ar)*0.22,p.rx-24,86,'String','end')+tag(p.rx,p.ry,p.rx-p.R-40,gy-14,'Drive axle','end')
    +tag(p.rx-p.R*0.7,p.ry+p.R*0.5,p.rx-p.R-40,gy+20,'Drive wheels','end')+tag(p.fx+p.Rf*0.7,p.fy+p.Rf*0.4,p.fx+p.Rf+30,gy+20,'Front wheels','start')+tag(p.frx+20,p.fry,p.frx+40,p.fry-46,'Frame','start')}
  if(st===1){s+=ring(p.rx,p.ry,p.R*0.45,t)+ring(p.tx,p.ty,14,t);const a0=-2.3,a1=-0.8,rr=p.R+16;
    s+=`<path d="M ${p.rx+rr*Math.cos(a1)} ${p.ry+rr*Math.sin(a1)} A ${rr} ${rr} 0 0 0 ${p.rx+rr*Math.cos(a0)} ${p.ry+rr*Math.sin(a0)}" fill="none" stroke="var(--hi)" stroke-width="3"/><circle cx="${p.rx+rr*Math.cos(a0)}" cy="${p.ry+rr*Math.sin(a0)}" r="5" fill="var(--hi)"/><text x="${p.rx}" y="${p.ry-rr-12}" text-anchor="middle" font-size="14" font-weight="700">turn backward</text>`;
    s+=`<text x="16" y="28" font-size="15" font-weight="800">String wound: ${Math.round(q.coil*100)}%</text>`}
  if(st===2)s+=ring(p.px,p.py,16,t)+`<text x="${p.px}" y="${p.py-28}" text-anchor="middle" font-size="14" font-weight="700">spring snaps the arm forward</text>`;
  if(st===3){s+=ring(p.rx,p.ry,p.R*0.45,t);const mx=(p.tx+p.rx)/2,my=(p.ty+p.ry-p.ar)/2,dx=p.tx-p.rx,dy=p.ty-p.ry,l=Math.hypot(dx,dy)||1;
    s+=`<line x1="${mx-dx/l*20}" y1="${my-dy/l*20}" x2="${mx+dx/l*20}" y2="${my+dy/l*20}" stroke="var(--hi)" stroke-width="3"/><polygon points="${mx+dx/l*28},${my+dy/l*28} ${mx+dx/l*18-dy/l*6},${my+dy/l*18+dx/l*6} ${mx+dx/l*18+dy/l*6},${my+dy/l*18-dx/l*6}" fill="var(--hi)"/>`;
    s+=`<text x="16" y="28" font-size="15" font-weight="800">${f2(q.v||0)} m/s · string pulling</text>`}
  if(st===4){[p.rx,p.fx].forEach(x=>{s+=`<line x1="${x+4}" y1="${gy-3}" x2="${x-26}" y2="${gy-3}" stroke="var(--bad)" stroke-width="3"/><polygon points="${x-32},${gy-3} ${x-24},${gy-8} ${x-24},${gy+2}" fill="var(--bad)"/>`});
    s+=`<text x="${p.fx-16}" y="${gy-14}" text-anchor="middle" font-size="13" font-weight="700" style="fill:var(--bad)">friction</text><text x="16" y="28" font-size="15" font-weight="800">${f2(q.v||0)} m/s · coasting · ${f1(q.x)} m</text>`}
  svg.innerHTML=s},
 tick(dt){if(!IN.play)return;IN.u+=dt/INST[IN.st].d;if(IN.u>=1+2.5/INST[IN.st].d){if(IN.st<INST.length-1){IN.st++;IN.u=0;inUI()}else{IN.u=1;IN.play=false;markWatched(0);inUI()}}}};
function inUI(){$('#instages').innerHTML=INST.map((s,i)=>`<li><button data-is="${i}" ${i===IN.st?'aria-current="step"':''} class="${i<IN.st||(UI.watched[0]&&i!==IN.st)?'ok':''}"><span class="n">${i+1}</span>${esc(s.t)}</button></li>`).join('');
  $('#incap').textContent=INST[IN.st].cap;$('#inchain').innerHTML=CHAIN.map((c,i)=>`<span class="${INST[IN.st].chain.includes(i)?'on':''}">${esc(c)}</span>`).join('<i>→</i>');
  $('#inplay').textContent=IN.play?'❚❚ Pause':(IN.st===INST.length-1&&IN.u>=1?'↺ Play again':'▶ Play the demo');$('#inback').disabled=IN.st===0;$('#innext').disabled=IN.st===INST.length-1}
$('#instages').addEventListener('click',e=>{const b=e.target.closest('[data-is]');if(!b)return;IN.st=+b.dataset.is;IN.u=0;IN.play=true;inUI()});
$('#inplay').onclick=()=>{if(IN.play)IN.play=false;else{if(IN.st===INST.length-1&&IN.u>=1){IN.st=0;IN.u=0}IN.play=true}inUI()};
$('#inback').onclick=()=>{IN.st=Math.max(0,IN.st-1);IN.u=0;IN.play=true;inUI()};
$('#innext').onclick=()=>{IN.st=Math.min(INST.length-1,IN.st+1);IN.u=0;IN.play=true;inUI()};

/* Lab 1 concept: short vs long lever */
ANIM.c1={T:0,played:0,paused:false,scenes:()=>[],draw(t){const svg=$('#c1'),W=svg.clientWidth,H=svg.clientHeight;if(!W)return;const T=this.T,cyc=7.2,u=ease(Math.min(1,(T%cyc)/3.2)),th=Math.PI*(1-u);
  if(this.played>=cyc)markWatched(1);const wide=W>560,pw=wide?W/2:W,ph=wide?H:H/2,k=Math.min(pw*0.44/0.3,(ph-130)/0.3);let s='';
  [[10,'var(--sprint)'],[30,'var(--far)']].forEach(([len,col],i)=>{const ox=wide?i*pw:0,oy=wide?0:i*ph,cx=ox+pw/2,cy=oy+ph-96,L=len/100,F=MT.tau(th)/L;
    if(i===1)s+=wide?`<line x1="${ox}" y1="16" x2="${ox}" y2="${H-16}" stroke="var(--line)"/>`:`<line x1="16" y1="${oy}" x2="${W-16}" y2="${oy}" stroke="var(--line)"/>`;
    s+=`<text x="${ox+16}" y="${oy+28}" font-size="17" font-weight="800" style="fill:${col}">${len} cm lever</text>`;
    s+=`<path d="M ${cx-L*k} ${cy} A ${L*k} ${L*k} 0 0 1 ${cx+L*k} ${cy}" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="5 5"/>`;
    s+=`<rect x="${cx-0.05*k}" y="${cy-6}" width="${0.1*k}" height="${Math.max(12,0.035*k)}" rx="3" fill="${css('--wood')}" stroke="${css('--wood2')}"/>`;
    const tx=cx+Math.cos(th)*L*k,ty=cy-Math.sin(th)*L*k;s+=`<line x1="${cx}" y1="${cy}" x2="${tx}" y2="${ty}" stroke="${css('--dowel')}" stroke-width="7" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="8" fill="${css('--metal')}"/>`;
    const al=Math.min(100,F*20),dx=Math.sin(th),dy=Math.cos(th);s+=`<line x1="${tx}" y1="${ty}" x2="${tx+dx*al}" y2="${ty+dy*al}" stroke="var(--bad)" stroke-width="5"/><polygon points="${tx+dx*(al+11)},${ty+dy*(al+11)} ${tx+dx*al-dy*7},${ty+dy*al+dx*7} ${tx+dx*al+dy*7},${ty+dy*al-dx*7}" fill="var(--bad)"/>`;
    s+=`<text x="${ox+16}" y="${oy+50}" font-size="15" font-weight="700" style="fill:var(--bad)">pull ${f1(F)} N</text>`;
    const pulled=L*(Math.PI-th)*100,bw=pw-40,bx=ox+20,by=oy+ph-58;s+=`<rect x="${bx}" y="${by}" width="${bw}" height="14" rx="4" fill="var(--bg)" stroke="var(--line)"/><rect x="${bx}" y="${by}" width="${bw*pulled/100}" height="14" rx="4" fill="${col}"/><text x="${bx}" y="${by+34}" font-size="14" font-weight="700">string pulled: ${Math.round(pulled)} cm</text><text x="${bx+bw}" y="${by+34}" text-anchor="end" font-size="13" class="m">energy 1.1 J</text>`});
  svg.innerHTML=s}};

/* Lab 2 concept: thin vs fat axle */
const C2=[{title:'Same 86 mm wheel, different axles',rows:[[86,5,'var(--far)'],[86,20,'var(--sprint)']]},{title:'Same 5 mm axle, different wheels',rows:[[51,5,'var(--sprint)'],[120,5,'var(--far)']]}];
ANIM.c2={T:0,played:0,paused:false,scenes:()=>[['Different axles',0],['Different wheels',8.5]],draw(t){const svg=$('#c2'),W=svg.clientWidth,H=svg.clientHeight;if(!W)return;const T=this.T,cyc=8.5,u=ease(Math.min(1,(T%cyc)/3.5)),pull=0.1*u,si=Math.floor(T/cyc)%2,sc=C2[si];this.si=si;if(this.played>=2*cyc)markWatched(2);
  const top=36,rh=(H-top)/2,red=css('--red'),str=css('--str'),wrMax=Math.min(rh*0.3,64);let s=`<text x="16" y="24" font-size="15" font-weight="800">${si+1} of 2: ${sc.title}</text>`;
  sc.rows.forEach(([w,a,col],i)=>{const oy=top+i*rh,c=l2calc(w,a),wr=wrMax*w/120,cx=20+wrMax,cy=oy+rh*0.44,ap=Math.max(3,wr*a/w),turns=pull/(Math.PI*a/1000);
    s+=`<line x1="16" y1="${oy}" x2="${W-16}" y2="${oy}" stroke="var(--line)"/>`;
    s+=wheelSVG(cx,cy,wr,turns*2*Math.PI,red,false)+`<circle cx="${cx}" cy="${cy}" r="${ap}" fill="${str}"/>`;
    const tx=cx+wrMax+18;s+=`<text x="${tx}" y="${oy+24}" font-size="16" font-weight="800" style="fill:${col}">${w} mm wheel · ${a} mm axle</text><text x="${tx}" y="${oy+44}" font-size="14" class="m">ratio ${f1(w/a)} : 1 · ${f1(turns)} turns · ${Math.round(pull*100)} cm of string</text>`;
    const al=c.push*u*120;s+=`<line x1="${cx-wr}" y1="${cy+wr+8}" x2="${cx-wr+al}" y2="${cy+wr+8}" stroke="var(--ok)" stroke-width="5"/>${al>4?`<polygon points="${cx-wr+al+10},${cy+wr+8} ${cx-wr+al},${cy+wr+2} ${cx-wr+al},${cy+wr+14}" fill="var(--ok)"/>`:''}<text x="${cx-wr}" y="${cy+wr+28}" font-size="13" font-weight="700" style="fill:var(--ok)">push ${f2(c.push)} N</text>`;
    const x0=tx,x1=W-20,ry=oy+rh*0.74,max=2.5,K=(x1-x0)/max;s+=`<line x1="${x0}" y1="${ry}" x2="${x1}" y2="${ry}" stroke="var(--ink)" stroke-width="2"/>`;
    for(let m=0;m<=max+1e-9;m+=0.5){const x=x0+m*K;s+=`<line x1="${x}" y1="${ry}" x2="${x}" y2="${ry+8}" stroke="var(--ink)" stroke-width="1.5"/>${Math.round(m)===m?`<text x="${x}" y="${ry+24}" text-anchor="middle" font-size="12" class="m">${m} m</text>`:''}`}
    const d=c.dist*u,cxm=x0+d*K;s+=`<rect x="${cxm-14}" y="${ry-20}" width="28" height="10" rx="3" fill="${css('--metal')}"/><circle cx="${cxm-8}" cy="${ry-6}" r="6" fill="${red}"/><circle cx="${cxm+9}" cy="${ry-6}" r="6" fill="${red}"/><text x="${Math.min(cxm+20,x1-46)}" y="${ry-14}" font-size="15" font-weight="800">${f2(d)} m</text>`});
  svg.innerHTML=s}};

/* Lab 3 concept: two lanes */
const C3={scenes:null};
function c3prep(){if(C3.scenes)return;const K=MT.KIT;C3.scenes=[{title:'No tires vs rubber-band tires (20 mm spool axle)',a:{...K,axle:20},b:{...K,axle:20,tires:true},la:'No tires',lb:'Rubber-band tires'},{title:'Kit car vs kit car with 100 g of washers',a:{...K},b:{...K,mass:100},la:'Kit car',lb:'Kit car + 100 g'}].map(s=>({...s,ra:MT.sim(s.a),rb:MT.sim(s.b)}));
  C3.scenes.forEach(s=>{s.T=Math.max(s.ra.trace.at(-1)[0],s.rb.trace.at(-1)[0]);s.rate=Math.max(1,s.T/8);s.dur=s.T/s.rate+5})}
ANIM.c3={T:0,played:0,paused:false,scenes:()=>{c3prep();return[['Tires',0],['Added mass',C3.scenes[0].dur]]},draw(t){c3prep();const svg=$('#c3'),W=svg.clientWidth,H=svg.clientHeight;if(!W)return;let T=this.T,i=0;const tot=C3.scenes.reduce((a,s)=>a+s.dur,0);
  if(this.played>=tot)markWatched(3);T=T%tot;while(i<C3.scenes.length-1&&T>C3.scenes[i].dur){T-=C3.scenes[i].dur;i++}this.si=i;const sc=C3.scenes[i],ts=Math.min(sc.T,T*sc.rate),lh=(H-40)/2,k=Math.max(60,W/2.4);
  let s=`<text x="16" y="26" font-size="15" font-weight="800">${i+1} of 2: ${esc(sc.title)}</text>`;
  [[sc.a,sc.ra,sc.la],[sc.b,sc.rb,sc.lb]].forEach(([c,r,lab],j)=>{const oy=40+j*lh,q=sampleTr(r.trace,ts),left=Math.max(-0.6,q.x-0.3-0.4*W/k),gy=lh-34;
    s+=`<g transform="translate(0,${oy})">`+floorSVG(W,lh,gy,k,left,{ticks:true,lineH:40});
    const X=(q.x-0.3-left)*k;if(q.slip)for(let n=0;n<3;n++)s+=`<circle cx="${X-10-n*12-Math.random()*6}" cy="${gy-6-n*5}" r="${5+n*3}" fill="var(--metal)" opacity="${0.45-n*0.1}"/>`;
    s+=carSVG(c,k,X,gy,q.phi,q.x/(c.wheel/2000)+(q.slip?ts*40:0),{coil:q.on?q.phi/Math.PI:0,loose:!q.on&&q.phi>0.05});
    const fin=ts>=r.trace.at(-1)[0];s+=`<text x="16" y="22" font-size="15" font-weight="800">${esc(lab)}</text><text x="16" y="42" font-size="14" font-weight="700" style="fill:${q.slip?'var(--bad)':'var(--mute)'}">${q.slip?'spinning! ':''}${f2(q.x)} m${fin?(r.slipT>0.3?' · spun out':' · stopped'):''}</text></g>`});
  svg.innerHTML=s}};

/* Studio concept: one variable at a time */
const C4={a:null,l:null};
function c4prep(){if(C4.a)return;const K=MT.KIT;C4.a=[];for(let a=5;a<=20;a++){const c={...K,axle:a,tires:true};C4.a.push({c,r:MT.sim(c)})}
  C4.l=[];for(let L=12;L<=30;L+=2){const c={...K,lever:L,dist:Math.min(28,Math.round(L*0.68*2)/2)},cc={...c,string:Math.ceil(MT.need(c))+1};C4.l.push({c:cc,r:MT.sim(cc)})}}
ANIM.c4={T:0,played:0,paused:false,scenes:()=>[['Axle',0],['Lever',12]],draw(t){c4prep();const svg=$('#c4'),W=svg.clientWidth,H=svg.clientHeight;if(!W)return;const T=this.T,cyc=24;if(this.played>=cyc)markWatched(4);
  const ph=T%cyc,A=ph<12,uu=(A?ph:ph-12)/12,tri=uu<0.5?uu*2:2-uu*2,arr=A?C4.a:C4.l,e=arr[Math.round(ease(tri)*(arr.length-1))],c=e.c,r=e.r;this.si=A?0:1;
  const k=Math.min(W*0.7/0.62,(H-150)/0.42),gy=H-40,back=Math.max(0.08,c.lever/100-c.dist/100+0.06),X=(W-(back+0.32)*k)/2+back*k;
  let s=floorSVG(W,H,gy,k,-X/k)+carSVG(c,k,X,gy,Math.PI,0,{coil:1});
  s+=`<text x="16" y="28" font-size="15" font-weight="800">Changing only: ${A?'drive axle':'lever length'} → <tspan style="fill:var(--hi)">${A?c.axle+' mm':c.lever+' cm'}</tspan></text><text x="16" y="48" font-size="13" class="m">${A?'Everything else stays the same (kit car with tires).':'Trap moved and string fitted to match each lever.'}</text>`;
  const x2=Math.min(210,W/2);s+=`<text x="16" y="88" font-size="30" font-weight="800" style="fill:var(--far)">${f2(r.dist)} m</text><text x="16" y="106" font-size="13" class="m">distance</text><text x="${x2}" y="88" font-size="30" font-weight="800" style="fill:var(--sprint)">${r.t3!=null?f2(r.t3)+' s':'—'}</text><text x="${x2}" y="106" font-size="13" class="m">time over 3 m</text>`;
  svg.innerHTML=s}};

function resetAnim(n){const a=ANIM['c'+n];if(!a)return;a.T=0;a.paused=false;a.lastSi=null;actl(n)}
function actl(n){const a=ANIM['c'+n],box=$('#actl'+n);if(!a||!box)return;const sc=a.scenes();
  box.innerHTML=`<button data-ap="${n}">${a.paused?'▶ Play':'❚❚ Pause'}</button><button data-ar="${n}">↺ Replay</button>`+(sc.length?`<span class="lbl" style="margin-left:6px">Scene</span><div class="seg">${sc.map(([l,st],i)=>`<button data-as="${n}:${st}" aria-pressed="${a.si===i}">${i+1}. ${esc(l)}</button>`).join('')}</div>`:'')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ap],[data-ar],[data-as]');if(!b)return;
  if(b.dataset.ap){const a=ANIM['c'+b.dataset.ap];a.paused=!a.paused;actl(+b.dataset.ap)}
  else if(b.dataset.ar){const n=+b.dataset.ar,a=ANIM['c'+n],sc=a.scenes();let st=0;if(sc.length)sc.forEach(([l,s0],i)=>{if(i===a.si)st=s0});a.T=st;a.paused=false;actl(n)}
  else{const[n,st]=b.dataset.as.split(':');const a=ANIM['c'+n];a.T=+st;a.paused=false;a.lastSi=null}});
let lastF=performance.now();
function loop(now){const dt=Math.min(0.05,(now-lastF)/1000);lastF=now;const n=UI.cur;
  try{if(n===0){ANIM.intro.tick(dt);ANIM.intro.draw(now/1000)}
  else if(n>=1&&n<=4&&UI.step[n]==='learn'&&canEnter(n)){const a=ANIM['c'+n];if(!a.paused){a.T+=dt;a.played+=dt}a.draw(now/1000);if(a.si!==a.lastSi){a.lastSi=a.si;actl(n)}}}catch(e){console.error(e)}
  requestAnimationFrame(loop)}

/* ================= interactive benches ================= */
const L1={len:20,runs:[],th:Math.PI,run:false};
const lenCol={10:'var(--sprint)',20:'var(--wood2)',30:'var(--far)'};
function l1draw(){const svg=$('#s1'),W=svg.clientWidth,H=svg.clientHeight;if(!W)return;const wide=W>620;
  const aw=wide?W*0.5:W,ah=wide?H:H*0.48,gx=wide?W*0.5:0,gy0=wide?0:H*0.48,gw=wide?W*0.5:W,gh=wide?H:H*0.52;
  const L=L1.len/100,k=Math.min(aw*0.42/0.30,ah*0.75/0.30),cx=aw/2,cy=ah*0.82;
  let s=`<rect x="${cx-0.06*k}" y="${cy-0.012*k}" width="${0.12*k}" height="${0.045*k}" rx="4" fill="${css('--wood')}" stroke="${css('--wood2')}"/>`;
  s+=`<path d="M ${cx-L*k} ${cy} A ${L*k} ${L*k} 0 0 1 ${cx+L*k} ${cy}" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="5 5"/>`;
  const th=L1.th,tx=cx+Math.cos(th)*L*k,ty=cy-Math.sin(th)*L*k,F=MT.tau(th)/L;
  s+=`<line x1="${cx}" y1="${cy}" x2="${tx}" y2="${ty}" stroke="${css('--dowel')}" stroke-width="7" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="9" fill="${css('--metal')}"/><circle cx="${cx}" cy="${cy}" r="4" fill="var(--wall)"/>`;
  const al=Math.min(110,F*22),dx=Math.sin(th),dy=Math.cos(th);
  s+=`<line x1="${tx}" y1="${ty}" x2="${tx+dx*al}" y2="${ty+dy*al}" stroke="var(--bad)" stroke-width="4"/><polygon points="${tx+dx*(al+10)},${ty+dy*(al+10)} ${tx+dx*al-dy*6},${ty+dy*al+dx*6} ${tx+dx*al+dy*6},${ty+dy*al-dx*6}" fill="var(--bad)"/>`;
  s+=`<text x="${tx+dx*al/2+(th>Math.PI/2?-12:12)}" y="${ty+dy*al/2-10}" text-anchor="${th>Math.PI/2?'end':'start'}" font-size="15" font-weight="800" style="fill:var(--bad)">${f1(F)} N</text>`;
  s+=`<text x="${cx}" y="${cy+0.06*k+16}" text-anchor="middle" font-size="13" class="m">mousetrap spring · ${L1.len} cm lever</text>`;
  const m={l:52,r:16,t:30,b:44},pw=gw-m.l-m.r,ph=gh-m.t-m.b,X0=gx+m.l,Y0=gy0+m.t+ph,xmax=100,ymax=5.5;
  const X=v=>X0+v/xmax*pw,Y=v=>Y0-v/ymax*ph;
  s+=`<rect x="${gx+8}" y="${gy0+8}" width="${gw-16}" height="${gh-16}" rx="10" fill="var(--bg)" stroke="var(--line)"/>`;
  for(let v=0;v<=5;v++)s+=`<line x1="${X0}" y1="${Y(v)}" x2="${X0+pw}" y2="${Y(v)}" stroke="var(--line)"/><text x="${X0-8}" y="${Y(v)+4}" text-anchor="end" font-size="12" class="m" style="stroke:var(--bg)">${v}</text>`;
  for(let v=0;v<=100;v+=20)s+=`<text x="${X(v)}" y="${Y0+18}" text-anchor="middle" font-size="12" class="m" style="stroke:var(--bg)">${v}</text>`;
  s+=`<text x="${X0+pw/2}" y="${Y0+36}" text-anchor="middle" font-size="13" class="m" style="stroke:var(--bg)">distance the tip travels (cm)</text><text x="${X0}" y="${gy0+m.t-10}" font-size="13" class="m" style="stroke:var(--bg)">pull at the tip (N)</text>`;
  const curve=(len,thEnd)=>{const Lm=len/100,pts=[];for(let i=0;i<=60;i++){const t=Math.PI-(Math.PI-thEnd)*i/60;pts.push([X(Lm*(Math.PI-t)*100),Y(MT.tau(t)/Lm)])}return pts};
  L1.runs.forEach((r,j)=>{const p=curve(r,0),last=j===L1.runs.length-1&&!L1.run;
    if(last)s+=`<polygon points="${X(0)},${Y0} ${p.map(q=>q.join(',')).join(' ')} ${p[p.length-1][0]},${Y0}" fill="${lenCol[r]}" opacity=".14"/>`;
    s+=`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${lenCol[r]}" stroke-width="3"/><text x="${p[p.length-1][0]+4}" y="${p[p.length-1][1]-6}" font-size="13" font-weight="700" text-anchor="end" style="fill:${lenCol[r]};stroke:var(--bg)">${r} cm</text>`});
  if(L1.run){const p=curve(L1.len,L1.th);s+=`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${lenCol[L1.len]}" stroke-width="3"/>`}
  if(L1.runs.length&&!L1.run)s+=`<text x="${X0+pw-6}" y="${Y(4.6)}" text-anchor="end" font-size="13" style="stroke:var(--bg)">Shaded area = energy ≈ ${f2(MT.springE(0,Math.PI))} J</text>`;
  svg.innerHTML=s;
  const Lm=L1.len/100;$('#r1').innerHTML=`<div><b>${f1(MT.tau(Math.PI)/Lm)} N</b><span>pull at the start</span></div><div><b>${f1(MT.tau(0)/Lm)} N</b><span>pull at the end</span></div><div><b>${Math.round(Lm*Math.PI*100)} cm</b><span>tip travel</span></div><div><b>${f2(MT.springE(0,Math.PI))} J</b><span>energy released</span></div>`}
function l1release(done){L1.run=true;L1.th=Math.PI;const t0=performance.now(),dur=RM?1:1400;
  const step=now=>{const u=Math.min(1,(now-t0)/dur);L1.th=Math.PI*(1-ease(u));l1draw();if(u<1)requestAnimationFrame(step);else{L1.run=false;L1.th=0;L1.runs=L1.runs.filter(x=>x!==L1.len);L1.runs.push(L1.len);l1draw();done&&done()}};requestAnimationFrame(step)}
onSeg('#l1len',v=>{if(L1.run)return;L1.len=+v;L1.th=Math.PI;l1draw()});
$('#l1go').onclick=()=>{if(!busy())l1release()};$('#l1clear').onclick=()=>{if(!L1.run){L1.runs=[];l1draw()}};

const L2={w:86,a:5,pull:0,run:false,hist:[]};
function l2calc(w,a){return{turns:0.1/(Math.PI*a/1000),dist:0.1*w/a,push:2*a/w}}
function l2draw(){const svg=$('#s2'),W=svg.clientWidth,H=svg.clientHeight;if(!W)return;const red=css('--red'),str=css('--str');
  const c=l2calc(L2.w,L2.a),u=L2.pull/0.1,turns=c.turns*u;
  const maxR=Math.min(H*0.3,W*0.2),Rp=maxR*L2.w/120,ap=Math.max(4,maxR*L2.a/120),cx=W*0.3,cy=H*0.42;
  let s=`<rect x="0" y="${cy+maxR+6}" width="${W}" height="${H}" fill="${css('--tile')}"/>`;
  s+=wheelSVG(cx,cy,Rp,turns*2*Math.PI,red,false)+`<circle cx="${cx}" cy="${cy}" r="${ap}" fill="${str}"/>`;
  const hx=cx+Math.min(W*0.42,260),pulled=u*Math.min(W*0.2,140);
  s+=`<line x1="${cx}" y1="${cy-ap}" x2="${hx+pulled}" y2="${cy-ap}" stroke="${str}" stroke-width="2"/><rect x="${hx+pulled}" y="${cy-ap-14}" width="16" height="28" rx="4" fill="${css('--metal')}"/>`;
  s+=`<text x="${hx+pulled+8}" y="${cy-ap-22}" text-anchor="middle" font-size="13" class="m">string pulled ${Math.round(L2.pull*100)} cm</text>`;
  s+=`<text x="${cx}" y="${cy-Rp-14}" text-anchor="middle" font-size="14" font-weight="700">${L2.w} mm wheel · ${L2.a} mm axle</text><text x="${cx}" y="${cy+Rp+22}" text-anchor="middle" font-size="14" font-weight="700" style="fill:var(--far)">${f1(turns)} turns</text>`;
  const ry=H-56,x0=24,x1=W-24,max=2.5,K=(x1-x0)/max;s+=`<line x1="${x0}" y1="${ry}" x2="${x1}" y2="${ry}" stroke="var(--ink)" stroke-width="2"/>`;
  for(let m=0;m<=max+1e-9;m+=0.25){const x=x0+m*K,wh=Math.abs(m-Math.round(m*2)/2)<1e-6;s+=`<line x1="${x}" y1="${ry}" x2="${x}" y2="${ry+(wh?12:6)}" stroke="var(--ink)" stroke-width="1.5"/>`;if(wh)s+=`<text x="${x}" y="${ry+28}" text-anchor="middle" font-size="12" style="stroke:${css('--tile')}">${m} m</text>`}
  L2.hist.forEach(h=>{const x=x0+Math.min(max,h.dist)*K;s+=`<line x1="${x}" y1="${ry-16}" x2="${x}" y2="${ry}" stroke="var(--mute)" stroke-width="2"/>`});
  const d=c.dist*u,cxm=x0+Math.min(max,d)*K;s+=`<rect x="${cxm-14}" y="${ry-22}" width="28" height="12" rx="3" fill="${css('--metal')}"/><circle cx="${cxm-8}" cy="${ry-7}" r="6" fill="${red}"/><circle cx="${cxm+9}" cy="${ry-7}" r="6" fill="${red}"/>`;
  s+=`<text x="${Math.min(Math.max(cxm,70),W-70)}" y="${ry-30}" text-anchor="middle" font-size="14" font-weight="800">${d>max?'off the ruler: ':''}${f2(d)} m</text>`;
  svg.innerHTML=s;
  $('#r2').innerHTML=`<div><b>${f1(c.turns)}</b><span>axle turns per 10 cm of string</span></div><div><b>${f2(c.dist)} m</b><span>car rolls per 10 cm</span></div><div><b>${f1(L2.w/L2.a)} : 1</b><span>wheel-to-axle ratio</span></div><div><b>${f2(c.push)} N</b><span>push on floor from a 2 N string pull</span></div>`}
function l2pull(done){L2.run=true;L2.pull=0;const t0=performance.now(),dur=RM?1:1600;
  const step=now=>{const u=Math.min(1,(now-t0)/dur);L2.pull=0.1*u;l2draw();if(u<1)requestAnimationFrame(step);else{L2.run=false;L2.hist.push({dist:l2calc(L2.w,L2.a).dist});if(L2.hist.length>6)L2.hist.shift();done&&done()}};requestAnimationFrame(step)}
onSeg('#l2w',v=>{if(L2.run)return;L2.w=+v;L2.pull=0;l2draw()});onSeg('#l2a',v=>{if(L2.run)return;L2.a=+v;L2.pull=0;l2draw()});
$('#l2go').onclick=()=>{if(!busy())l2pull()};

const L3={c:{...MT.KIT}};
const R3=makeRace($('#s3'));
function l3sync(){const c=L3.c;setSeg('#l3a',c.axle);setSeg('#l3t',c.tires?1:0);setSeg('#l3m',c.mass);if(!R3.play)R3.show({...c})}
onSeg('#l3a',v=>{L3.c.axle=+v;l3sync()});onSeg('#l3t',v=>{L3.c.tires=v==='1';l3sync()});onSeg('#l3m',v=>{L3.c.mass=+v;l3sync()});
const spun=r=>r.slipT>0.3;
function l3race(c,done){const r=MT.sim(c);$('#st3').textContent='Racing…';R3.run({...c},r,()=>{$('#st3').textContent=`Went ${f2(r.dist)} m (${f1(r.dist*3.281)} ft).${spun(r)?' The wheels spun out at the start.':''}`;done&&done(r)},{span:3})}
$('#l3go').onclick=()=>{if(!busy())l3race({...L3.c})};$('#l3kit').onclick=()=>{if(busy())return;L3.c={...MT.KIT};l3sync();$('#st3').textContent=''};

/* studio */
const SD={c:{...MT.KIT},res:null,pins:[],track:3};
const R4=makeRace($('#s4'));
const fields=['wheel','front','body','axle','lever','dist','string','mass'];
const unit={wheel:' mm',front:' mm',body:' cm',axle:' mm',lever:' cm',dist:' cm',string:' cm',mass:' g'};
function sdSync(){const c=SD.c;c.lube='dry';c.floor='tile';if(!c.front)c.front=86;if(!c.body)c.body=27;const maxD=Math.max(3,c.body-4.5);$('#dist').max=maxD;$('#distN').max=maxD;$('#dist').nextElementSibling.lastElementChild.textContent=f1(maxD)+' cm';SD.moved=c.dist>maxD;if(SD.moved)c.dist=maxD;fields.forEach(f=>{$('#'+f).value=c[f];const nb=$('#'+f+'N');if(document.activeElement!==nb)nb.value=+(+c[f]).toFixed(1)});
  setSeg('#tires',c.tires?1:0);setSeg('#chal',ST.challenge||'');setSeg('#chal2',ST.challenge||'');setSeg('#trk',SD.track);
  $('#bodyHint').textContent=`Weight on the drive wheels: ${Math.round(100*MT.sim(c,{track:SD.track}).fd)}% (kit car: 55%). The trap can sit up to ${f1(maxD)} cm forward on this body.`;$('#strHint').textContent=`This lever needs about ${Math.ceil(MT.need(c))} cm of string to finish its swing.`;
  SD.res=MT.sim(c,{track:SD.track});if(!R4.play)R4.show({...c});sdResults()}
fields.forEach(f=>{$('#'+f).addEventListener('input',e=>{SD.c[f]=+e.target.value;sdSync()});
  const nb=$('#'+f+'N');nb.addEventListener('change',()=>{let v=+nb.value;if(nb.value===''||!isFinite(v))v=SD.c[f];v=Math.min(+nb.max,Math.max(+nb.min,v));const st=+nb.step;v=Math.round(v/st)*st;SD.c[f]=v;nb.value=+v.toFixed(1);sdSync()});
  nb.addEventListener('keydown',e=>{if(e.key==='Enter')nb.blur()})});
document.querySelectorAll('.chips[data-for]').forEach(el=>el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;SD.c[el.dataset.for]=+b.dataset.v;sdSync()}));
$('#fitstr').onclick=()=>{SD.c.string=Math.min(80,Math.ceil(MT.need(SD.c))+1);sdSync()};
onSeg('#tires',v=>{SD.c.tires=v==='1';sdSync()});
onSeg('#trk',v=>{SD.track=+v;sdSync()});
const setChal=v=>{ST.challenge=v;persist({challenge:v});sdSync();renderStudioLearn();renderSteps(4);renderTabs()};
onSeg('#chal',setChal);onSeg('#chal2',setChal);
$('#kit').onclick=()=>{if(R4.play)return;SD.c={...MT.KIT};sdSync()};
$('#race').onclick=()=>{if(R4.play)return;if(overBudget()){$('#budget').scrollIntoView({behavior:RM?'auto':'smooth',block:'nearest'});return}if(pendingRun()&&!ST.teacher){$('#reflmsg').hidden=false;document.getElementById('refl').scrollIntoView({behavior:RM?'auto':'smooth',block:'nearest'});return}
  const c={...SD.c},r=SD.res,track=SD.track;R4.run(c,r,()=>addRun(c,r,track),{finish:ST.challenge==='far'?null:SD.track,span:2.6})};
/* ---------- reflection after every race ---------- */
const RLAB={wheel:['drive wheel','mm'],front:['front wheel','mm'],body:['body length','cm'],axle:['drive axle','mm'],lever:['lever','cm'],dist:['spring to axle','cm'],string:['string','cm'],tires:['tires',''],mass:['added mass','g']};
const LIM={spin:'The wheels spun out',stall:'The car ran out of push and stopped while the spring still had energy',short:'The string ran out before the lever finished its swing',fric:'Nothing was wasted: friction used up the energy as it rolled'};
const pendingRun=()=>{const l=ST.runs[ST.runs.length-1];return l&&!l.refl?l:null};
function diffs(a,b){if(!a)return[];return Object.keys(RLAB).filter(k=>String(a[k])!==String(b[k])).map(k=>k==='tires'?`tires ${a.tires?'on':'off'} → ${b.tires?'on':'off'}`:`${RLAB[k][0]} ${+a[k]} → ${+b[k]} ${RLAB[k][1]}`)}
function limits(r){if(r.fail==='short')return['short'];const w=r.warn||[],o=[];if(w.includes('spin'))o.push('spin');if(w.includes('stall'))o.push('stall');if(w.includes('stringShort'))o.push('short');return o.length?o:['fric']}
function verdict(prev,cur,ch){if(!prev)return null;if(ch==='sprint'){const a=prev.t??Infinity,b=cur.t??Infinity;if(a===Infinity&&b===Infinity)return cur.d>prev.d*1.02?'better':cur.d<prev.d*0.98?'worse':'same';return b<a*0.99?'better':b>a*1.01?'worse':'same'}
  return cur.d>prev.d*1.02?'better':cur.d<prev.d*0.98?'worse':'same'}
function addRun(c,r,track){const E=r.E||{total:1.1},prev=ST.runs[ST.runs.length-1];
  const run={id:Date.now().toString(36),at:Date.now(),ch:ST.challenge||'',track,c:{...c},res:{d:+f2(r.dist||0),t:r.t3!=null?+f2(r.t3):null,v:+f2(r.vmax||0),spin:Math.round(100*(E.spin||0)/E.total),left:Math.round(100*(E.left||0)/E.total),fric:Math.round(100*(E.fric||0)/E.total),loss:Math.round(100*(E.loss||0)/E.total)},lim:limits(r),refl:null};
  run.changed=diffs(prev&&prev.c,c);run.verdict=verdict(prev&&prev.res,run.res,ST.challenge);
  if(prev&&prev.refl&&prev.refl.pred!=null){const k=prev.refl.predK||'d',act=k==='d'?run.res.d:run.res.t;run.pcheck={pred:prev.refl.pred,k,act,err:act==null?null:+((act-prev.refl.pred)/prev.refl.pred*100).toFixed(1)}}
  ST.runs.push(run);if(ST.runs.length>80)ST.runs.splice(0,ST.runs.length-80);SD.rd={};persist({runs:ST.runs});renderRefl()}
function renderRefl(){renderGate();const box=$('#refl');if(!box)return;const run=pendingRun(),n=ST.runs.length;$('#reflmsg').hidden=true;
  $('#race').textContent=run&&!ST.teacher?'Answer the reflection to race again':'Race it';
  if(!n){box.innerHTML=`<div class="panel"><h3>Reflection</h3><p class="lbl" style="margin:0">Set up your car and press <b>Race it</b>. After every race you'll answer three questions before you can race again.</p></div>`;return}
  const last=ST.runs[n-1];
  if(!run){const R=last.refl;box.innerHTML=`<div class="panel"><h3>Run ${n} reflection saved ✓</h3><p class="lbl" style="margin:0 0 6px">Make your change, then race again.</p><p style="margin:0"><b>Your plan:</b> <span id="rplan"></span></p></div>`;$('#rplan').textContent=R.q3;return}
  const d=SD.rd||{},res=run.res,E=res,first=n===1||!ST.runs[n-2];
  const bar=[['Moving the car',E.fric,'var(--ok)'],['Lever and string',E.loss,'var(--wood2)'],['Wheel spin',E.spin,'var(--bad)'],['Left in spring',E.left,'var(--metal)']].filter(x=>x[1]>0);
  let h=`<div class="panel refl"><h3>Run ${n} reflection</h3><p class="lbl" style="margin:0 0 8px">${isH()?'Answer every question to race again.':'Answer all three to race again.'}</p>
   <p style="margin:0 0 6px"><b>What happened:</b> ${esc(res.d)} m${res.t!=null?` · ${esc(res.t)} s over ${esc(run.track)} m`:` · didn’t reach ${esc(run.track)} m`} · top speed ${esc(res.v)} m/s</p>
   <div class="sbar">${bar.map(([t,v,c])=>`<i style="width:${v}%;background:${c}" title="${t} ${v}%"></i>`).join('')}</div><div class="slg">${bar.map(([t,v,c])=>`<span><i style="background:${c}"></i>${t} ${v}%</span>`).join('')}</div>
   ${first?'':`<p class="lbl" style="margin:8px 0 0">You changed: ${run.changed.length?esc(run.changed.join(', ')):'nothing'}.${run.changed.length>1?' <b>That’s more than one thing</b>, so it’s hard to tell which change caused the result.':''}</p>`}`;
  if(!first)h+=`<p class="qt">1. Compared with your last run, did this one do better or worse at your challenge (${ST.challenge==='far'?'farthest':'fastest'})?</p>${[['better','Better'],['worse','Worse'],['same','About the same']].map(([v,t])=>`<label class="opt"><input type="radio" name="rf1" data-rf="q1" value="${v}"${d.q1===v?' checked':''}><span>${t}</span></label>`).join('')}`;
  h+=`<p class="qt">${first?1:2}. What limited this run the most? Use the energy bar.</p>${Object.entries(LIM).map(([v,t])=>`<label class="opt"><input type="radio" name="rf2" data-rf="q2" value="${v}"${d.q2===v?' checked':''}><span>${t}</span></label>`).join('')}`;
  if(isH())h+=`<p class="qt">${first?2:3}. What will you change next, and why do you expect it to help?</p><textarea id="rf3" placeholder="I will change … because …" aria-label="What will you change next and why"></textarea>`;
  else h+=`<p class="qt">${first?2:3}. What will you change next?</p><select id="rf3c" aria-label="What will you change next"><option value="">Choose one change…</option>${NEXTOPT.map(o=>`<option${d.q3c===o?' selected':''}>${esc(o)}</option>`).join('')}</select><p class="qt" style="margin-top:8px">Why do you think it will help?</p>${starterHTML('#rf3','I think this will help because',['push','grip','spin','string','friction','distance','energy'])}<textarea id="rf3" placeholder="I think this will help because…" aria-label="Why it will help"></textarea>`;
  if(isH()){const pc=run.pcheck,far=ST.challenge!=='sprint';
    if(pc)h+=`<div class="note" style="margin-top:10px"><b>Prediction check:</b> you predicted ${esc(pc.pred)} ${pc.k==='d'?'m':'s'}. Actual: ${pc.act==null?'didn’t reach the finish':esc(pc.act)+' '+(pc.k==='d'?'m':'s')}${pc.err!=null?` (error ${pc.err>0?'+':''}${esc(pc.err)}%)`:''}.</div><p class="qt">Why was your prediction ${pc.err!=null&&Math.abs(pc.err)<=10?'close':'off'}? What does that tell you about your model of the car?</p><textarea id="rf5" aria-label="Why was your prediction close or off"></textarea>`;
    h+=`<p class="qt">Predict your next run: ${far?'distance (m)':`time over ${esc(SD.track)} m (s)`}</p><p class="lbl" style="margin:0 0 4px">Next time, you’ll see how close you were.</p><input type="number" id="rf4" step="0.01" min="0" inputmode="decimal" aria-label="Predicted result" style="font:inherit;font-size:16px;width:7em;padding:5px 8px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--ink)">`}
  h+=`<button class="go" id="rfsub" style="margin-top:8px">Submit reflection</button></div>`;
  box.innerHTML=h;$('#rf3').value=d.q3||'';if($('#rf4'))$('#rf4').value=d.q4??'';if($('#rf5'))$('#rf5').value=d.q5||'';rfCheck()}
function rfCheck(){const run=pendingRun(),b=$('#rfsub');if(!run||!b)return;const d=SD.rd||{},first=ST.runs.length===1;b.disabled=!((first||d.q1)&&d.q2&&(isH()?((d.q3||'').trim().length>=15&&+d.q4>0&&(!run.pcheck||(d.q5||'').trim().length>=15)):(d.q3c&&(d.q3||'').trim().length>=8)))}
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.rf){SD.rd={...(SD.rd||{}),[t.dataset.rf]:t.value};rfCheck()}if(t.id==='rf3c'){SD.rd={...(SD.rd||{}),q3c:t.value};rfCheck()}});
document.addEventListener('input',e=>{const id=e.target.id;if(id==='rf3'||id==='rf5'){SD.rd={...(SD.rd||{}),[id==='rf3'?'q3':'q5']:e.target.value.slice(0,1500)};rfCheck()}else if(id==='rf4'){SD.rd={...(SD.rd||{}),q4:e.target.value};rfCheck()}});
document.addEventListener('click',e=>{if(e.target.id!=='rfsub')return;const run=pendingRun();if(!run)return;const d=SD.rd||{},first=ST.runs.length===1;
  const q2ok=run.lim.includes(d.q2),q1ok=first?null:d.q1===run.verdict;
  run.refl={q1:first?null:d.q1,q1ok,q2:d.q2,q2ok,q3:(isH()?'':d.q3c+': ')+(d.q3||'').trim(),at:Date.now()};if(isH()){run.refl.pred=+d.q4;run.refl.predK=ST.challenge==='sprint'?'t':'d';if(run.pcheck)run.refl.q5=(d.q5||'').trim().slice(0,1500)}setTimeout(renderGate,0);SD.rd={};persist({runs:ST.runs});
  renderRefl();const fb=document.createElement('div');fb.className='note';fb.style.marginTop='8px';
  fb.textContent=(first?'':(q1ok?'✓ Q1 right: ':'✗ Q1: ')+`the model says it was ${run.verdict}. `)+(q2ok?'✓ You spotted what limited this run.':`✗ The run was limited by: ${run.lim.map(k=>LIM[k].toLowerCase()).join('; ')}.`);
  $('#refl').appendChild(fb)});
$('#pin').onclick=()=>{const L='ABC'[SD.pins.length%3];SD.pins=SD.pins.filter(p=>p.l!==L);SD.pins.push({l:L,c:{...SD.c},r:SD.res});if(SD.pins.length>3)SD.pins.shift();sdResults()};
const specTxt=c=>`${c.wheel} mm drive wheels · ${c.front||86} mm front wheels · ${c.body||27} cm body · ${c.axle} mm axle · ${f1(c.lever)} cm lever · ${f1(c.dist)} cm to axle · ${c.string} cm string${c.tires?' · tires':''}${c.lube!=='dry'?' · '+(MT.LUBE[c.lube]||{n:String(c.lube)}).n.toLowerCase():''}${c.mass?' · +'+c.mass+' g':''}${c.floor!=='tile'?' · '+(MT.FLOOR[c.floor]||{n:String(c.floor)}).n.toLowerCase():''}`;
function sdNotes(r,c){const n=[];
  if(r.fail==='short')n.push(['bad',`The string is too short to reach the drive axle when the trap is set. It needs at least ${Math.ceil(MT.need(c))} cm.`]);
  if(SD.moved)n.push(['bad',`The body is too short for the trap where it was, so the trap moved back to ${f1(c.dist)} cm.`]);
  return n}
function sdResults(){const r=SD.res,c=SD.c,ch=ST.challenge;
  $('#big').style.setProperty('--accent',ch==='sprint'?'var(--sprint)':ch==='far'?'var(--far)':'var(--ink)');
  const tt=r.t3!=null?`${f2(r.t3)}<small>s</small>`:'—';
  const a=`<div class="${ch!=='sprint'?'lead':''}"><div class="v">${f2(r.dist)}<small>m</small></div><div class="k">distance (${f1(r.dist*3.281)} ft)</div></div>`,b=`<div class="${ch==='sprint'?'lead':''}"><div class="v">${tt}</div><div class="k">time over ${SD.track} m${r.t3==null?' (didn’t make it)':''}</div></div>`;
  $('#big').innerHTML=(ch==='sprint'?b+a:a+b)+`<div><div class="v">${f2(r.vmax)}<small>m/s</small></div><div class="k">top speed</div></div><div><div class="v">${f1(c.wheel/c.axle)}<small>: 1</small></div><div class="k">wheel-to-axle ratio</div></div>`;
  const E=r.E||{total:1.1},rows=[['Moving the car (friction and rolling)',E.fric||0,'var(--ok)'],['Lost in the lever and string',E.loss||0,'var(--wood2)'],['Wheel spin',E.spin||0,'var(--bad)'],['Left in the spring',E.left||0,'var(--metal)'],['Slack string',E.slack||0,'var(--warn)']].filter((x,i)=>i<2||x[1]>0.005);
  $('#ebar').innerHTML=rows.map(([t,v,col])=>`<div class="erow"><span>${t}</span><span class="bar"><i style="width:${Math.min(100,100*v/E.total)}%;background:${col}"></i></span><span class="n">${Math.round(100*v/E.total)}%</span></div>`).join('')+`<div class="lbl" style="margin-top:4px">Of ${f2(E.total)} J stored in the set trap.</div>`;
  $('#facts').innerHTML=sdNotes(r,c).map(([k,t])=>`<div class="note">${esc(t)}</div>`).join('');renderRefl();renderBudget();
  $('#figcap').textContent=SD.pins.length?'Solid line is this design. Pinned designs are dashed.':'Pin a design to compare it with your next change.';
  drawChart()}
function drawChart(){const svg=$('#chart'),W=svg.clientWidth,H=svg.clientHeight;if(!W||!SD.res)return;const m={l:44,r:30,t:12,b:34},pw=W-m.l-m.r,ph=H-m.t-m.b;
  const sets=[...SD.pins.map(p=>({l:p.l,tr:p.r.trace||[],pin:true})),{l:'Now',tr:SD.res.trace||[],pin:false}];
  const tmax=Math.max(2,...sets.map(s=>s.tr.length?s.tr[s.tr.length-1][0]:0)),vmax=Math.max(0.5,...sets.map(s=>Math.max(0,...s.tr.map(p=>p[2]))))*1.1;
  const nice=x=>{const p=Math.pow(10,Math.floor(Math.log10(x))),q=x/p;return(q<=2?0.5:q<=5?1:2)*p};const ts=nice(tmax/(W<520?3:6)),vs=nice(vmax/4);
  const X=t=>m.l+t/tmax*pw,Y=v=>m.t+ph-v/vmax*ph;let s='';
  for(let v=0;v<=vmax;v+=vs)s+=`<line x1="${m.l}" y1="${Y(v)}" x2="${m.l+pw}" y2="${Y(v)}" stroke="var(--line)"/><text x="${m.l-6}" y="${Y(v)+4}" text-anchor="end" font-size="12" class="m">${+v.toFixed(2)}</text>`;
  for(let t=0;t<=tmax;t+=ts)s+=`<text x="${X(t)}" y="${m.t+ph+18}" text-anchor="middle" font-size="12" class="m">${+t.toFixed(1)}</text>`;
  s+=`<text x="${m.l+pw/2}" y="${H-2}" text-anchor="middle" font-size="12" class="m">time (s)</text><text x="${m.l+4}" y="${m.t+10}" font-size="12" class="m">m/s</text>`;
  const ch=ST.challenge,acc=ch==='sprint'?'var(--sprint)':ch==='far'?'var(--far)':'var(--ink)';
  sets.forEach(st=>{if(!st.tr.length)return;const pts=st.tr.map(p=>`${X(p[0])},${Y(p[2])}`).join(' ');const lp=st.tr.reduce((a,p)=>p[2]>a[2]?p:a,st.tr[0]);
    s+=`<polyline points="${pts}" fill="none" stroke="${st.pin?'var(--mute)':acc}" stroke-width="${st.pin?2:3}" ${st.pin?'stroke-dasharray="5 4"':''}/>`;
    if(st.pin)s+=`<text x="${X(lp[0])}" y="${Y(lp[2])-6}" text-anchor="middle" font-size="13" font-weight="700" class="m">${st.l}</text>`});
  svg.innerHTML=s}
new ResizeObserver(drawChart).observe($('#chart'));

/* ---------- real car log ---------- */
let logTimer=null;
function logSave(){clearTimeout(logTimer);logTimer=setTimeout(()=>persist({log:ST.log}),600)}
const SPEC=[['wheel','Drive wheel diameter','mm',25,300,1],['front','Front wheel diameter','mm',25,300,1],['body','Body length, axle to axle','cm',10,100,0.5],['axle','Drive axle, where string winds','mm',3,50,0.5],['lever','Lever length','cm',5,60,0.5],['dist','Spring to drive axle','cm',3,95.5,0.5],['string','String length','cm',10,200,1],['mass','Added mass','g',0,500,1]];
const NTR=5;
const nTrials=e=>(Array.isArray(e.tr)?e.tr:[]).filter(t=>t&&(t.d!=null||t.t!=null)).length;
function simFor(c,track){const r=MT.sim({...MT.KIT,...c,lube:'dry',floor:'tile'},{track});return{d:+f2(r.dist||0),t:r.t3!=null?+f2(r.t3):null,track}}
/* simulate before you build */
const CFG={minRuns:5,trial:false};
function simProgress(){const last=ST.log[ST.log.length-1],since=last?last.at:0,runs=ST.runs.filter(r=>r.refl&&r.at>since);
  const counted=runs.filter((r,i)=>{const j=ST.runs.indexOf(r);return j===0||(r.changed&&r.changed.length>0)}).length;
  const need=ST.log.length===0?0:CFG.minRuns;return{counted,need,ok:ST.teacher||counted>=need,left:Math.max(0,need-counted)}}
function renderGate(){const g=simProgress(),nx=ST.log.length+1;
  const t=g.need===0?'Version 1 is your kit as built, so you can log it any time.':g.ok?`✓ You’ve run ${g.counted} reflected simulations since your last version. You can add Version ${nx}.`:`Before you build Version ${nx}, run ${g.left} more simulation${g.left===1?'':'s'} in the studio and answer the reflections (${g.counted} of ${g.need} done). Repeating the same design doesn’t count.`;
  const el=$('#gate');if(el){el.textContent=t;el.className='note'+(g.ok?' good':'')}
  const s=$('#simcount');if(s)s.textContent=ST.log.length?`Runs toward your next build: ${Math.min(g.counted,g.need)} of ${g.need}`:'';
  $('#addver').disabled=!g.ok}
function newVersion(c,src){const prev=ST.log[ST.log.length-1];const base={...MT.KIT,...(c||(prev&&prev.c)||{})};delete base.lube;delete base.floor;
  const e={id:Date.now().toString(36),at:Date.now(),runsBefore:simProgress().counted,name:'Version '+(ST.log.length+1),ch:ST.challenge||'',src:src||'manual',c:base,sim:simFor(base,SD.track),tr:Array.from({length:NTR},()=>({})),changes:'',notes:'',next:''};
  ST.log.push(e);persist({log:ST.log});return e}
function goCard(id){location.hash='#lab-5';setTimeout(()=>{const el=document.querySelector(`.card[data-id="${CSS.escape(id)}"]`);if(el)el.scrollIntoView({behavior:RM?'auto':'smooth',block:'start'})},120)}
$('#savelog').onclick=()=>{if(overBudget()){$('#savemsg').textContent='Over your build budget.';return}{const g=simProgress();if(!g.ok){$('#savemsg').textContent=`Run ${g.left} more reflected simulation${g.left===1?'':'s'} before your next build.`;return}}if(ST.log.length>=30){$('#savemsg').textContent='Your log is full (30 versions).';return}const e=newVersion({...SD.c},'studio');renderLog();goCard(e.id)};
$('#addver').onclick=()=>{if(ST.log.length>=30||!simProgress().ok)return;const e=newVersion(null,'manual');renderLog();drawProg();goCard(e.id)};
const avg=(e,k)=>{const v=(e.tr||[]).map(t=>t&&t[k]).filter(x=>typeof x==='number'&&isFinite(x));return v.length?v.reduce((a,b)=>a+b,0)/v.length:null};
function predTxt(e){const s=e.sim||{};return`Model prediction for these measurements: ${esc(s.d)} m${s.t!=null?` · ${esc(s.t)} s over ${esc(s.track)} m`:` · doesn’t reach ${esc(s.track||3)} m`}`}
function cmpTxt(e){const ad=avg(e,'d'),at=avg(e,'t'),s=e.sim||{},o=[];if(ad!=null&&s.d)o.push(`your average distance is ${Math.round(100*ad/s.d)}% of the model’s`);if(at!=null&&s.t)o.push(`your average time is ${Math.round(100*at/s.t)}% of the model’s`);return o.length?'Compared with the model: '+o.join(', ')+'.':''}
function peTarget(e){const k=(e.ch||ST.challenge)==='sprint'?'t':'d',real=avg(e,k),model=(e.sim||{})[k];return{k,real,model,pe:real!=null&&model?(real-model)/model*100:null}}
function renderPE(card,e){const box=card.querySelector('[data-peb]');if(!box)return;const T=peTarget(e),n=nTrials(e),word=T.k==='d'?'distance':'time',P=e.pe||{};
  if(n<3){box.innerHTML=`<span class="lbl">Record at least 3 trials, then calculate your percent error here.</span>`;return}
  if(!T.model){box.innerHTML=`<span class="lbl">The model’s car doesn’t reach the finish, so there’s no model time to compare against. Explain the difference in your sources of error.</span>`;return}
  box.innerHTML=`<p style="margin:0 0 4px"><b>Percent error of your average ${word}</b> against the model: (real − model) ÷ model × 100. Model: ${esc(T.model)} ${T.k==='d'?'m':'s'}.</p><input type="number" step="any" data-pe inputmode="decimal" aria-label="Percent error" style="width:7em" value="${P.v!=null?esc(P.v):''}"> % <button data-pesub>Check</button> <span data-per></span>`;
  const r=box.querySelector('[data-per]');if(P.v!=null)r.innerHTML=Math.abs(P.v-T.pe)<=1.5?'<span class="ok">✓ Correct.</span>':`<span class="no">✗ Not quite.</span>${(P.tries||0)>=2?` It’s about ${f1(T.pe)}%.`:' Check your subtraction and division.'}`}
function updCard(card,e){const ad=avg(e,'d'),at=avg(e,'t'),n=nTrials(e);card.querySelector('[data-avgd]').textContent=ad!=null?f2(ad):'—';card.querySelector('[data-avgt]').textContent=at!=null?f2(at):'—';
  const c=card.querySelector('[data-cnt]');c.textContent=n>=3?`✓ ${n} trials recorded`:`${n} of 3 required trials`;c.className=n>=3?'ok':'lbl';card.querySelector('[data-cmp]').textContent=isH()?'':cmpTxt(e);renderPE(card,e);if(typeof renderTabs==='function')renderTabs();card.querySelector('[data-pred]').innerHTML=predTxt(e)}
function renderLog(){const box=$('#log');if(!box)return;if(!ST.log.length){box.innerHTML='<p class="lbl">No car versions yet. Add your kit car as Version 1 after you build it, or send a design from the studio.</p>';drawProg();return}
  box.innerHTML=ST.log.slice().reverse().map(e=>{while(!Array.isArray(e.tr)||e.tr.length<NTR){if(!Array.isArray(e.tr))e.tr=[];e.tr.push({})}const c={...MT.KIT,...e.c};
    return`<div class="card rc" data-id="${esc(e.id)}"><div class="hd"><input class="vname" data-f="name" aria-label="Version name" maxlength="40"><span class="lbl">${e.ch?`<span class="tag ${e.ch==='far'?'far':'sprint'}">${e.ch==='far'?'Farthest':'Fastest'}</span> `:''}${new Date(e.at).toLocaleDateString()}${e.src==='studio'?' · from the studio':''}</span></div>
    <div class="rcg"><div>
      <h4>Physical changes I made</h4><textarea data-f="changes" placeholder="What did you change on the real car since the last version? For Version 1, write “kit as built”." aria-label="Physical changes"></textarea>
      <h4>Measurements of this car</h4><div class="specs">${SPEC.map(([k,l,u,lo,hi,st])=>`<label>${l}<span><input type="number" data-c="${k}" min="${lo}" max="${hi}" step="${st}" inputmode="decimal" value="${esc(+c[k])}"> ${u}</span></label>`).join('')}<label>Rubber-band tires<span><select data-c="tires"><option value="0"${c.tires?'':' selected'}>No</option><option value="1"${c.tires?' selected':''}>Yes</option></select></span></label></div>
      <p class="pred lbl" data-pred></p>
    </div><div>
      <h4>Hallway trials</h4><div class="trials2"><span class="lbl">Trial</span><span class="lbl">Distance (m)</span><span class="lbl">Time (s)</span>
      ${e.tr.slice(0,NTR).map((t,i)=>`<span class="lbl">${i+1}</span><input type="number" step="0.01" min="0" inputmode="decimal" aria-label="Trial ${i+1} distance" data-tr="${i}:d" value="${t&&t.d!=null?esc(t.d):''}"><input type="number" step="0.01" min="0" inputmode="decimal" aria-label="Trial ${i+1} time" data-tr="${i}:t" value="${t&&t.t!=null?esc(t.t):''}">`).join('')}
      <b>Average</b><b data-avgd></b><b data-avgt></b></div>
      <p style="margin:6px 0 0"><span data-cnt></span></p><p class="lbl" style="margin:4px 0 0" data-cmp></p>
      <div class="hon"><h4>Error analysis</h4><div data-peb></div><h4>Sources of error</h4><textarea data-f="errsrc" placeholder="Why is your real car different from the model? Name specific causes you saw." aria-label="Sources of error"></textarea></div>
      <h4>Observations</h4>${starterHTML('[data-f="notes"]','When we tested it, the car',['curved','wobbled','spun','stalled','rubbed','slipped','straight'])}<textarea data-f="notes" placeholder="What did you see? Wheels spinning, wobbling, curving, string slipping, rubbing…" aria-label="Observations"></textarea>
      <h4>What I’ll change next, and why</h4>${starterHTML('[data-f="next"]','Next I will change ___ because',['axle','lever','wheels','string','tires','weight','friction'])}<textarea data-f="next" placeholder="I will change … because …" aria-label="Next change"></textarea>
    </div></div>
    <div class="btns" style="margin-top:8px"><button data-load="${esc(e.id)}">Try these settings in the studio</button><button data-del="${esc(e.id)}">Delete this version</button></div></div>`}).join('');
  box.querySelectorAll('.card').forEach(el=>{const e=ST.log.find(x=>x.id===el.dataset.id);el.querySelector('[data-f="name"]').value=e.name||'';['changes','notes','next','errsrc'].forEach(f=>el.querySelector(`[data-f="${f}"]`).value=e[f]||'');updCard(el,e)});drawProg()}
function drawProg(){const svg=$('#prog');if(!svg)return;const W=svg.clientWidth,H=svg.clientHeight;if(!W)return;const far=ST.challenge!=='sprint',k=far?'d':'t',unit=far?'m':'s';
  const pts=ST.log.map((e,i)=>({i,name:e.name||'v'+(i+1),real:avg(e,k),model:e.sim?(far?e.sim.d:e.sim.t):null}));
  $('#progcap').textContent=far?'Average distance of each version (filled) against the model (hollow). Higher is better.':'Average time of each version (filled) against the model (hollow). Lower is better.';
  if(!pts.some(p=>p.real!=null)){svg.innerHTML=`<text x="${W/2}" y="${H/2}" text-anchor="middle" font-size="14" class="m" style="stroke:var(--panel)">Your progress chart appears after you record trials.</text>`;return}
  const vals=pts.flatMap(p=>[p.real,p.model]).filter(v=>v!=null),raw=Math.max(...vals)*1.15||1,pw0=Math.pow(10,Math.floor(Math.log10(raw/4))),q=raw/4/pw0,stp=(q<=1?1:q<=2?2:q<=5?5:10)*pw0,vmax=Math.ceil(raw/stp)*stp,m={l:44,r:16,t:16,b:40},pw=W-m.l-m.r,ph=H-m.t-m.b,n=pts.length,pad=Math.min(50,pw/4);
  const X=i=>m.l+(n===1?pw/2:pad+i*(pw-2*pad)/(n-1)),Y=v=>m.t+ph-v/vmax*ph;let s='';
  for(let j=0;j<=Math.round(vmax/stp);j++){const v=stp*j;s+=`<line x1="${m.l}" y1="${Y(v)}" x2="${m.l+pw}" y2="${Y(v)}" stroke="var(--line)"/><text x="${m.l-6}" y="${Y(v)+4}" text-anchor="end" font-size="12" class="m" style="stroke:var(--panel)">${+v.toFixed(1)}</text>`}
  s+=`<text x="${m.l}" y="${m.t-2}" font-size="12" class="m" style="stroke:var(--panel)">${unit}</text>`;
  const col=far?'var(--far)':'var(--sprint)',rp=pts.filter(p=>p.real!=null);
  if(rp.length>1)s+=`<polyline points="${rp.map(p=>`${X(p.i)},${Y(p.real)}`).join(' ')}" fill="none" stroke="${col}" stroke-width="3"/>`;
  pts.forEach(p=>{if(p.model!=null)s+=`<circle cx="${X(p.i)}" cy="${Y(p.model)}" r="6" fill="var(--panel)" stroke="var(--mute)" stroke-width="2"/>`;if(p.real!=null)s+=`<circle cx="${X(p.i)}" cy="${Y(p.real)}" r="6" fill="${col}"/><text x="${X(p.i)}" y="${Y(p.real)-10}" text-anchor="middle" font-size="12" font-weight="700" style="stroke:var(--panel)">${f2(p.real)}</text>`;
    s+=`<text x="${X(p.i)}" y="${m.t+ph+18}" text-anchor="middle" font-size="12" class="m" style="stroke:var(--panel)">${esc(p.name.length>12?p.name.slice(0,11)+'…':p.name)}</text>`});
  svg.innerHTML=s}
new ResizeObserver(drawProg).observe($('#prog'));
$('#log').addEventListener('input',e=>{const t=e.target,card=t.closest('.card');if(!card)return;const en=ST.log.find(x=>x.id===card.dataset.id);if(!en)return;
  if(t.dataset.f){en[t.dataset.f]=t.value.slice(0,t.dataset.f==='name'?40:2000);logSave();if(t.dataset.f==='name')drawProg()}
  else if(t.dataset.tr){const[i,k]=t.dataset.tr.split(':');const v=t.value===''?null:Math.max(0,+t.value);en.tr[+i]={...en.tr[+i],[k]:isFinite(v)?v:null};updCard(card,en);drawProg();logSave();renderJust()}});
$('#log').addEventListener('change',e=>{const t=e.target,card=t.closest('.card');if(!card||!t.dataset.c)return;const en=ST.log.find(x=>x.id===card.dataset.id);if(!en)return;const k=t.dataset.c;
  if(k==='tires')en.c.tires=t.value==='1';else{let v=+t.value;if(t.value===''||!isFinite(v))v=en.c[k];v=Math.min(+t.max,Math.max(+t.min,v));en.c[k]=v;t.value=v}
  en.sim=simFor(en.c,(en.sim&&en.sim.track)||SD.track);updCard(card,en);drawProg();logSave()});
$('#log').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-pesub')){const card=b.closest('.card'),en=ST.log.find(x=>x.id===card.dataset.id),inp=card.querySelector('[data-pe]');if(!en||inp.value==='')return;const T=peTarget(en),v=+inp.value;en.pe={v,ok:T.pe!=null&&Math.abs(v-T.pe)<=1.5,tries:((en.pe&&en.pe.tries)||0)+1};renderPE(card,en);logSave();return}
  if(b.dataset.load){const en=ST.log.find(x=>x.id===b.dataset.load);if(en){SD.c={...MT.KIT,...en.c};sdSync();location.hash='#lab-4'}}
  else if(b.dataset.del){b.textContent='Tap again to delete for good';b.dataset.del2=b.dataset.del;delete b.dataset.del}
  else if(b.dataset.del2){ST.log=ST.log.filter(x=>x.id!==b.dataset.del2);persist({log:ST.log});renderLog()}});
function renderJust(){const box=$('#justbox');if(!box)return;const ready=ST.log.filter(e=>nTrials(e)>=3).length>=2,a=A('5just');
  if(a){box.innerHTML=`<h3>Final design justification ✓</h3><p style="margin:0;white-space:pre-wrap" id="justv"></p>`;$('#justv').textContent=a.v;return}
  box.innerHTML=`<h3>Final design justification</h3><p class="lbl" style="margin:0 0 6px">${ready?'Which version is your best design? Justify it with data from at least two versions: what you changed, the percent change it caused, and why it worked. Once you submit, it can’t be changed.':'Unlocks when you have at least two versions with 3 or more trials each.'}</p>${ready?`<textarea id="just" aria-label="Final design justification"></textarea><button class="go" id="justsub" disabled>Submit justification</button>`:''}`;
  if($('#just'))$('#just').value=ST.draft['5just']||''}
document.addEventListener('input',e=>{if(e.target.id==='just'){ST.draft['5just']=e.target.value;$('#justsub').disabled=e.target.value.trim().length<80}});
document.addEventListener('click',e=>{if(e.target.id==='justsub'){const v=(ST.draft['5just']||'').trim();if(v.length<80||A('5just'))return;save({'5just':{v:v.slice(0,4000),at:Date.now()}});renderJust()}});
function renderReal(){renderGate();renderJust();const ok=canEnter(5);$('#lock5').hidden=ok;$('#body5').hidden=!ok;if(!ok){$('#lock5').innerHTML='<h2>Open the design studio first</h2><p>Watch the studio’s intro and choose your challenge. Then you can log your real car here.</p><p><a href="#lab-4">Go to the studio →</a></p>';return}renderLog()}

/* ================= levels: standard supports and honors extensions ================= */
const lvl=()=>ST.teacher?(ST.preview||'standard'):(ST.level==='honors'?'honors':'standard');
const isH=()=>lvl()==='honors';
function applyLevel(){document.body.classList.toggle('lv-h',isH())}
const COST={wheel:3,body:3,front:2,axle:2,tires:2,lever:1,dist:1,string:1,mass:1},BUDGET=10;
const COSTN={wheel:'drive wheels',body:'body length',front:'front wheels',axle:'axle',tires:'tires',lever:'lever',dist:'trap position',string:'string',mass:'added mass'};
function costOf(c){return Object.keys(COST).reduce((s,k)=>s+(String(c[k]??MT.KIT[k])!==String(MT.KIT[k])?COST[k]:0),0)}
const overBudget=()=>isH()&&costOf(SD.c)>BUDGET;
function renderBudget(){const el=$('#budget');if(!el)return;const c=SD.c,used=costOf(c),items=Object.keys(COST).filter(k=>String(c[k]??MT.KIT[k])!==String(MT.KIT[k]));
  el.innerHTML=`<b>Build points: ${used} of ${BUDGET}</b>${used>BUDGET?' <span class="no">Over budget: change something back to race.</span>':''}<div class="bbar"><i style="width:${Math.min(100,100*used/BUDGET)}%;background:${used>BUDGET?'var(--bad)':'var(--far)'}"></i></div><span class="lbl">${items.length?items.map(k=>`${COSTN[k]} ${COST[k]}`).join(' · '):'Kit car: nothing spent yet.'}</span>`}
function starterHTML(sel,s,words){return`<div class="starter std" data-sel="${esc(sel)}"><button type="button" data-starter="${esc(s)}">Use the sentence starter</button> <span class="lbl">“${esc(s)}”</span>${words&&words.length?`<div class="wb"><span class="lbl">Word bank:</span> ${words.map(w=>`<button type="button" data-word="${esc(w)}">${esc(w)}</button>`).join('')}</div>`:''}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-starter],[data-word]');if(!b)return;const box=b.closest('.starter'),sel=box.dataset.sel,scope=box.closest('.card')||document,ta=scope.querySelector(sel);if(!ta)return;
  if(b.dataset.starter!=null){ta.value=ta.value.trim()?ta.value.trim()+' '+b.dataset.starter:b.dataset.starter}else{const p=ta.selectionStart??ta.value.length;ta.setRangeText((p&&!/\s$/.test(ta.value.slice(0,p))?' ':'')+b.dataset.word+' ',p,ta.selectionEnd??p,'end')}
  ta.focus();ta.dispatchEvent(new Event('input',{bubbles:true}))});
const NEXTOPT=['Make the drive axle fatter','Make the drive axle thinner','Use a longer lever','Use a shorter lever','Use bigger drive wheels','Use smaller drive wheels','Add rubber-band tires','Take the tires off','Fit the string to the lever','Take weight off','Make the body longer','Make the body shorter','Move the trap closer to the drive axle','Move the trap farther from the drive axle'];

/* ================= questions ================= */
const MLS=[['more','More'],['less','Less'],['same','About the same']];
const RC={
 0:[{id:'0r1',text:'What stores the energy that moves the car?',opts:['The wheels','The mousetrap spring','The string','The floor'],ans:1,why:'Setting the trap twists the spring, and the twisted spring stores the energy.',hint:'Re-read step 2, “Wind it up”.'},
    {id:'0r2',text:'When the car is wound up and ready, where is the string?',opts:['Wound around the drive axle','Tied to the front wheels','Loose on the floor','Wrapped around the lever'],ans:0,why:'Turning the wheels backward wraps the string around the drive axle.',hint:'Watch step 2 of the demo again.'},
    {id:'0r3',text:'Why does the car finally stop?',opts:['Friction turns its motion into heat','The spring pulls it backward','The string breaks','The wheels run out of air'],ans:0,why:'Once the string lets go, nothing pushes the car, and friction slowly takes its energy.',hint:'Re-read step 5, “Coast to a stop”.'}],
 1:[{id:'1r',text:'What does the lever do to the spring’s energy?',opts:['It adds more energy','It changes how the energy comes out: how hard and how far the string is pulled','It stores the energy','It wastes most of the energy'],ans:1,why:'The lever can’t add energy. It trades force for distance.',hint:'Re-read “The lever decides how the energy comes out”.'}],
 2:[{id:'2r',text:'Each time the drive axle turns once, the car rolls…',opts:['one axle circumference','one wheel circumference','one lever length','one string length'],ans:1,why:'The wheel is fixed to the axle, so one axle turn rolls the wheel once around.',hint:'Re-read “One turn, two distances”.'},
    {id:'2r2',text:'You swap the kit’s 86 mm drive wheels for 120 mm CDs and keep the same axle. What happens?',opts:['The car rolls farther each axle turn, but pushes on the floor more gently','The car rolls less each turn, but pushes harder','The spring stores more energy','Nothing changes'],ans:0,why:'A bigger wheel covers more ground per turn, but the same axle torque spread over a bigger wheel gives a gentler push.',hint:'Re-read “What wheel size does”.'}],
 3:[{id:'3r',text:'Traction is…',opts:['grip between the drive wheels and the floor','friction inside the axle holes','air pushing on the car','the spring’s force'],ans:0,why:'Traction lets the wheels push back on the floor. Without enough, they spin.',hint:'Re-read “Traction: the good friction”.'}]};
const QS={
 1:{title:'Lab 1: Spring and lever',preds:{opts:[['more','Bigger'],['less','Smaller'],['same','About the same']],items:[
   {id:'1p1',text:'Switch from a 10 cm lever to a 30 cm lever. The pull at the tip at the start will be…',cfg:{a:10,b:30,m:'force'}},
   {id:'1p2',text:'Switch from 10 cm to 30 cm. The distance the tip travels will be…',cfg:{a:10,b:30,m:'dist'}},
   {id:'1p3',text:'Switch from 10 cm to 30 cm. The total energy the spring gives will be…',cfg:{a:10,b:30,m:'energy'}},
   {id:'1p4',text:'With a 20 cm lever, the pull at the end of the swing compared with the start will be…',cfg:{a:20,b:20,m:'trend'}}]},
  qs:[{id:'1q1',std:1,type:'mc',text:'A set mousetrap spring stores energy as…',opts:['kinetic energy','elastic potential energy','heat','chemical energy'],ans:1,why:'Twisting the spring stores elastic potential energy. It becomes kinetic energy as the car speeds up.'},
   {id:'1e1',hon:1,type:'write',min:40,text:'A classmate says a 30 cm lever gives the car more energy than a 10 cm lever, because its tip moves farther. Evaluate this claim. Use your graph and test results as evidence.'},
   {id:'1q2',type:'mc',text:'A longer lever trades…',opts:['more force for less distance','less force for more distance','more force and more distance','nothing'],ans:1,why:'The spring gives the same energy either way. A longer lever spreads it over more string with a gentler pull.'},
   {id:'1q3',type:'mc',text:'Why does a longer lever usually help a distance car?',opts:['It stores more energy','It releases the same energy more gently, so less is wasted spinning the wheels','It makes the car lighter','It makes the spring stronger'],ans:1,why:'A gentle pull over more string turns the wheels more times without breaking traction.'},
   {id:'1q4',type:'write',text:'Which lever length would you choose for your challenge (fastest or farthest), and why? Use your graph.',st:{s:'For the ___ challenge I would use a ___ cm lever because',w:['force','distance','pull','gentle','strong','energy','traction']}}],
  hq:[{id:'1h1',type:'num',text:'The set spring’s torque is 0.5 N·m. What pull, in newtons, does a 20 cm lever give at its tip?',ans:2.5,tol:0.05,why:'F = τ ÷ L = 0.5 ÷ 0.20 = 2.5 N.'},{id:'1h2',type:'num',text:'A lever pulls the string with an average force of 1.2 N over 0.9 m. How much work, in joules, does it do?',ans:1.08,tol:0.03,why:'W = F × d = 1.2 × 0.9 = 1.08 J.'}]},
 2:{title:'Lab 2: Wheels and axles',preds:{opts:MLS,items:[
   {id:'2p1',text:'Bigger wheel (51 → 120 mm), same 5 mm axle. How far the car rolls for 10 cm of string:',cfg:{a:[51,5],b:[120,5],m:'dist'}},
   {id:'2p2',text:'Fatter axle (5 → 20 mm), same 86 mm wheel. How far the car rolls:',cfg:{a:[86,5],b:[86,20],m:'dist'}},
   {id:'2p3',text:'Fatter axle (5 → 20 mm), same wheel. The push on the floor:',cfg:{a:[86,5],b:[86,20],m:'push'}},
   {id:'2p4',text:'Bigger wheel (51 → 120 mm), same axle. The push on the floor:',cfg:{a:[51,5],b:[120,5],m:'push'}}]},
  qs:[{id:'2q1',std:1,type:'mc',text:'You wrap tape around the drive axle to make it fatter. What still spins inside the reamed hole?',opts:['The bare 5 mm dowel','The tape','The wheel','The string'],ans:0,why:'Only the part where the string winds gets fatter. The dowel still turns in the same hole.'},
   {id:'2d1',hon:1,type:'design',text:'Design a drive wheel and axle that roll the car exactly 5.0 m while 40 cm of string unwinds. Enter your wheel and axle diameters, then justify your choice with the math.',why:'distance = string × (wheel ÷ axle), so wheel ÷ axle must be 5.0 ÷ 0.40 = 12.5. For example, 125 mm wheels on a 10 mm axle.'},
   {id:'2q2',type:'num',text:'A 5 mm axle pulls in about 1.57 cm of string per turn (π × 5 mm). If 40 cm of string is wound on it, about how many turns will it make?',ans:25.5,tol:1.5,why:'40 ÷ 1.57 ≈ 25 turns.'},
   {id:'2q3',std:1,type:'mc',text:'For a distance car you usually want a wheel-to-axle ratio that is…',opts:['large','small','exactly 1','it doesn’t matter'],ans:0,why:'A large ratio means many centimetres of travel for each centimetre of string, as long as there is still enough push to beat friction.'},
   {id:'2e1',hon:1,type:'write',min:40,text:'A team wants 300 mm wheels on a bare 5 mm dowel for the farthest challenge, because “bigger wheels go farther per turn.” Evaluate their design. What will probably happen, and why?'},
   {id:'2q5',type:'mc',text:'Besides rolling farther each turn, why do big drive wheels often help a distance car?',opts:['Axle friction has less leverage on a big wheel, so it slows the car less','Big wheels store extra energy','Big wheels always grip better','Big wheels make the string longer'],ans:0,why:'The dowel rubs in its hole at the same small radius either way. On a bigger wheel that rubbing has less leverage against the car’s motion.'},
   {id:'2q4',type:'write',text:'Explain the trade-off between force and distance in a wheel and axle. Use numbers from your tests for both wheel size and axle size.',st:{s:'A bigger wheel made the car roll ___ but the push was ___. A fatter axle made the push ___ but the car rolled ___.',w:['farther','shorter','stronger','weaker','ratio','turns','circumference','push']}}],
  hq:[{id:'2h1',type:'num',text:'40 cm of string is wound on a 10 mm axle with 120 mm wheels. How far, in metres, does the car roll while the string unwinds?',ans:4.8,tol:0.1,why:'distance = string × (wheel ÷ axle) = 0.40 × (120 ÷ 10) = 4.8 m.'},{id:'2h2',type:'num',text:'The string pulls with 3 N on a 10 mm axle with 100 mm wheels. What is the push on the floor, in newtons?',ans:0.3,tol:0.01,why:'push = pull × (axle ÷ wheel) = 3 × (10 ÷ 100) = 0.3 N.'}]},
 3:{title:'Lab 3: Friction and traction',preds:{opts:[['more','Farther'],['less','Shorter'],['same','About the same']],items:[
   {id:'3p1',text:'Kit car with a 20 mm spool axle and no tires, on tile. At the start the wheels will…',opts:[['spin','Spin out'],['grip','Grip']],cfg:{c:{axle:20},m:'spin'}},
   {id:'3p2',text:'The same 20 mm car with rubber-band tires. At the start the wheels will…',opts:[['spin','Spin out'],['grip','Grip']],cfg:{c:{axle:20,tires:true},m:'spin'}},
   {id:'3p3',text:'Kit car with 50 g of washers taped on. Compared with the kit car it will go…',cfg:{c:{mass:50},m:'dist'}},
   {id:'3p4',text:'Kit car with rubber-band tires on its 5 mm axle. Compared with the kit car it will go…',cfg:{c:{tires:true},m:'dist'}}]},
  qs:[{id:'3q1',std:1,type:'mc',text:'Which change reduces axle friction?',opts:['Wax or graphite in the axle holes','Bigger wheels','A longer string','Adding weight'],ans:0,why:'Wax and graphite make the dowel slide more easily in its hole.'},
   {id:'3e1',hon:1,type:'write',min:40,text:'A distance team plans to add rubber-band tires and 100 g of washers “for stability.” Evaluate the plan using what you learned about traction, rolling resistance and mass. Would you recommend it? Why?'},
   {id:'3q2',type:'mc',text:'Rubber-band tires help a fast car because…',opts:['they make the wheels bigger','they add grip, so a hard pull doesn’t spin the wheels','they lower rolling resistance','they make the car lighter'],ans:1,why:'More grip lets you use a stronger pull without wasting energy in wheel spin.'},
   {id:'3q3',type:'mc',text:'Why can tires hurt a distance car?',opts:['They add rolling resistance over a long run','They store energy','They make the axle fatter','They don’t; tires always help'],ans:0,why:'Soft rubber squashes as it rolls, which costs a little energy every metre.'},
   {id:'3q4',type:'write',text:'Name two places friction steals energy from your car and one way to reduce each.',st:{s:'One place friction steals energy is ___. I could reduce it by ___. Another place is ___. I could reduce it by ___.',w:['axle hole','graphite','rolling resistance','tires','weight','traction','wheel spin']}}],
  hq:[{id:'3h1',type:'num',text:'A car went 8.0 m. After a change it went 10.0 m. What is the percent change? (Use a minus sign for a decrease.)',ans:25,tol:0.5,why:'(10.0 − 8.0) ÷ 8.0 × 100 = +25%.'},{id:'3h2',type:'num',text:'A car turns 0.88 J of motion energy into heat and stops after 11 m. What was the average friction force, in newtons?',ans:0.08,tol:0.003,why:'F = E ÷ d = 0.88 ÷ 11 = 0.08 N.'}]}};
const busy=()=>L1.run||L2.run||R3.play||R4.play;
const RUN={
 1:(c,done)=>{const go=(len,next)=>{L1.len=len;setSeg('#l1len',len);l1release(next)};
   go(c.a,()=>{const La=c.a/100,Lb=c.b/100;if(c.m==='trend'){done('less',`Start ${f1(MT.tau(Math.PI)/La)} N → end ${f1(MT.tau(0)/La)} N`);return}
     setTimeout(()=>go(c.b,()=>{const v=c.m==='force'?[MT.tau(Math.PI)/La,MT.tau(Math.PI)/Lb,' N','start pull']:c.m==='dist'?[La*Math.PI*100,Lb*Math.PI*100,' cm','tip travel']:[MT.springE(0,Math.PI),MT.springE(0,Math.PI),' J','energy'];
       const out=Math.abs(v[1]-v[0])/v[0]<0.05?'same':v[1]>v[0]?'more':'less';done(out,`${c.a} cm: ${c.m==='dist'?Math.round(v[0]):f1(v[0])}${v[2]} → ${c.b} cm: ${c.m==='dist'?Math.round(v[1]):f1(v[1])}${v[2]} ${v[3]}`)}),500)})},
 2:(c,done)=>{const go=(p,next)=>{L2.w=p[0];L2.a=p[1];setSeg('#l2w',p[0]);setSeg('#l2a',p[1]);l2pull(next)};
   go(c.a,()=>setTimeout(()=>go(c.b,()=>{const A=l2calc(...c.a),B=l2calc(...c.b),k=c.m==='dist'?'dist':'push',out=Math.abs(B[k]-A[k])/A[k]<0.05?'same':B[k]>A[k]?'more':'less';
     done(out,k==='dist'?`Rolled ${f2(A.dist)} m → ${f2(B.dist)} m`:`Push ${f2(A.push)} N → ${f2(B.push)} N`)}),500))},
 3:(c,done)=>{const cf={...MT.KIT,...c.c};L3.c={...cf};l3sync();
   l3race(cf,r=>{if(c.m==='spin'){done(spun(r)?'spin':'grip',spun(r)?`Spun for ${f1(r.slipT)} s, went ${f2(r.dist)} m`:`Gripped, went ${f2(r.dist)} m`);return}
     const b=MT.sim({...MT.KIT}),out=Math.abs(r.dist-b.dist)/b.dist<0.05?'same':r.dist>b.dist?'more':'less';done(out,`Kit car ${f2(b.dist)} m → this car ${f2(r.dist)} m`)})}};

const PERIODS=['Engineering 1 Period 6','Engineering 1 Period 7','Engineering 2'];
const TABNAME=k=>({0:'Start here',1:'Lab 1',2:'Lab 2',3:'Lab 3',k:'Kit car',4:'Studio',5:'Real car',6:'Finish'})[k]||String(k);
const ST={feedback:[],time:{},kit:{},levels:{},answers:{},period:'',challenge:'',log:[],runs:[],draft:{},confirm:{},status:'loading',ref:null,exists:false,teacher:false,all:[],names:{},user:null,ready:Promise.resolve()};
const A=id=>ST.answers[id];
const optsOf=(lab,it)=>it.opts||QS[lab].preds.opts;
const rcPassed=(lab,ans=ST.answers)=>RC[lab].every(q=>ans[q.id]&&ans[q.id].ok);
const predsLocked=lab=>QS[lab].preds.items.every(it=>A(it.id));
const allRun=(lab,ans=ST.answers)=>QS[lab].preds.items.every(it=>ans[it.id]&&ans[it.id].res);
const predsExplained=(lab,ans=ST.answers,h=isH())=>!h||QS[lab].preds.items.every(it=>{const a=ans[it.id];return !a||!a.res||a.ok||a.expl});
const testsDone=lab=>allRun(lab)&&predsExplained(lab);
const lvQ=(lab,h)=>QS[lab].qs.filter(q=>h?!q.std:!q.hon);
const allQ=(lab,h)=>{h=h??isH();return lvQ(lab,h).concat(h?QS[lab].hq||[]:[])};
const qsDone=lab=>allQ(lab).every(q=>A(q.id));
const rcStudio=()=>!!ST.challenge&&(UI.watched[4]||!!A('4learn'));
const secDone=n=>n===0?rcPassed(0):n<=3?testsDone(n):n===4?rcStudio():ST.log.some(e=>nTrials(e)>=3);
const canEnter=n=>ST.teacher||n===0||n===6||(n===4?kitDone():secDone(n-1));
const canStep=(lab,s)=>ST.teacher||s==='learn'||(lab===4?(s==='design'&&rcStudio()):s==='predict'?rcPassed(lab):s==='test'?predsLocked(lab):s==='explain'?testsDone(lab):false);
const SECN=['Start here','Lab 1','Lab 2','Lab 3','the studio'];

/* ---------- step bars and gating ---------- */
const STEPS={1:['learn','predict','test','explain'],2:['learn','predict','test','explain'],3:['learn','predict','test','explain'],4:['learn','design']};
const STEPNAME={learn:'Read and watch',predict:'Predict',test:'Test on the model',explain:'Explain',design:'Design and test'};
const stepDone=(lab,s)=>lab===4?(s==='learn'&&rcStudio()):s==='learn'?rcPassed(lab):s==='predict'?predsLocked(lab):s==='test'?testsDone(lab):qsDone(lab);
function bestStep(lab){const S=STEPS[lab];let b=S[0];for(const s of S){if(canStep(lab,s))b=s;if(!stepDone(lab,s))break}return b}
function renderSteps(lab){const lk=$('#lock'+lab),body=$('#body'+lab);
  if(!canEnter(lab)){lk.hidden=false;body.hidden=true;if(lab===4&&secDone(3)){lk.innerHTML='<h2>Finish the kit car first</h2><p>Measure your kit car, predict, run the model, test it in the hallway, and compare.</p><p><a href="#kit">Go to the kit car →</a></p>';return}const need=lab-1;lk.innerHTML=`<h2>Finish ${esc(SECN[need])} first</h2><p>${need===0?'Watch the whole demo and pass its reading check.':`Read and watch, pass the reading check, lock in your predictions, and run every test in ${esc(SECN[need])}.`}</p><p><a href="#lab-${need}">Go to ${esc(SECN[need])} →</a></p>`;return}
  lk.hidden=true;body.hidden=false;
  if(!canStep(lab,UI.step[lab]))UI.step[lab]=bestStep(lab);
  const S=STEPS[lab];$('#steps'+lab).innerHTML=S.map((s,i)=>`<li><button data-step="${lab}:${s}" ${UI.step[lab]===s?'aria-current="step"':''} class="${stepDone(lab,s)&&UI.step[lab]!==s?'ok':''}" ${canStep(lab,s)?'':'disabled'}><span class="n">${stepDone(lab,s)&&UI.step[lab]!==s?'✓':i+1}</span>${esc(STEPNAME[s])}</button></li>`).join('');
  S.forEach(s=>{$(`#L${lab}-${s}`).hidden=UI.step[lab]!==s});
  if(lab<=3)$('#nx'+lab).innerHTML=qsDone(lab)?`<span class="ok">✓ Lab ${lab} complete.</span> <a href="${lab===3?'#kit':'#lab-'+(lab+1)}">Go to ${lab===3?'the kit car':'Lab '+(lab+1)} →</a>`:'';
  requestAnimationFrame(()=>{if(UI.step[lab]==='test'){if(lab===1)l1draw();if(lab===2)l2draw();if(lab===3)R3.draw()}if(lab===4&&UI.step[4]==='design'){R4.draw();drawChart()}})}
function goStep(lab,s){if(!canStep(lab,s))return;UI.step[lab]=s;if(s==='learn')resetAnim(lab);renderSteps(lab);$('#tabs').scrollIntoView({behavior:RM?'auto':'smooth',block:'start'})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-step]');if(b){const[l,s]=b.dataset.step.split(':');goStep(+l,s)}});
function renderTabs(){document.querySelectorAll('#tabs a').forEach(a=>{const n=a.dataset.n;if(n==='k'){a.classList.toggle('locked',!canEnterKit());a.classList.toggle('done',kitDone());return}const i=+n,lk=i>0&&i<6&&!canEnter(i);a.classList.toggle('locked',lk);a.classList.toggle('done',!lk&&i<6&&secDone(i)&&(i===0||i>=4||qsDone(i)))})}

/* ---------- reading checks ---------- */
function renderRC(lab){const box=$('#rc'+lab);const list=RC[lab],passed=rcPassed(lab);
  let h=`<h3>Reading check</h3>`;
  if(!UI.watched[lab]&&!passed&&!ST.teacher){h+=`<p class="qhint" style="margin:0">${lab===0?'Play the whole demo (all five steps) to unlock the reading check.':'Read the notes, then watch the animation all the way through to unlock the reading check.'}</p>`;box.innerHTML=h;renderNext(lab);return}
  h+=`<p class="qhint">${list.length>1?'Answer each question.':'Answer the question.'} If you miss it, re-read and try again.</p>`;
  list.forEach((q,k)=>{const a=A(q.id),d=ST.draft[q.id];h+=`<div class="q"><p class="qt">${list.length>1?(k+1)+'. ':''}${esc(q.text)}</p>`;
    if(a&&a.ok)h+=`<div class="fb"><span class="ok">✓ Correct.</span> ${esc(q.why)}</div>`;
    else{h+=q.opts.map((o,i)=>`<label class="opt"><input type="radio" name="rc${q.id}" data-rc="${q.id}" value="${i}"${d===i?' checked':''}><span>${esc(o)}</span></label>`).join('')+`<button data-rcsub="${q.id}"${d!=null?'':' disabled'}>Check</button>`;
      if(a&&!a.ok)h+=`<div class="fb"><span class="no">✗ Not quite.</span> ${esc(q.hint)}</div>`}
    h+='</div>'});
  box.innerHTML=h;renderNext(lab)}
function renderNext(lab){if(lab===0){$('#nx0').innerHTML=rcPassed(0)?`<span class="ok">✓ Start here complete.</span> <a href="#lab-1">Go to Lab 1 →</a>`:'';return}
  let el=$('#rcn'+lab);if(!el){el=document.createElement('div');el.className='next narrow';el.id='rcn'+lab;$('#rc'+lab).after(el)}
  el.innerHTML=rcPassed(lab)||ST.teacher?`<button class="go" data-step="${lab}:predict">Continue to predictions →</button>`:''}

/* ---------- predictions and questions ---------- */
function renderPreds(lab){const P=QS[lab].preds,locked=predsLocked(lab),d=ST.draft,box=$((locked?'#qt':'#qp')+lab);$((locked?'#qp':'#qt')+lab).innerHTML='';
  let h=`<h3>${locked?'Test your predictions':'Make your predictions'}</h3><p class="qhint">${locked?'Run each test on the model to check your predictions. Then try your own settings with the controls.':'Use what you just read and watched. Choose what you think will happen in every test'+(isH()?', and write why for each one':'')+', then lock them in. Locked predictions can’t be changed, and the model opens once you lock in.'}</p>`;
  P.items.forEach((it,i)=>{const a=A(it.id),O=optsOf(lab,it),lbl=a?(O.find(o=>o[0]===a.v)||[0,a.v])[1]:'';
    if(a)h+=`<div class="prow"><span class="n">${i+1}</span><span>${esc(it.text)}<br><span class="chip">I predicted: ${esc(lbl)}</span>${a.why?`<br><span class="lbl" data-pwv="${it.id}"></span>`:''}</span>${locked?`<button data-run="${lab}:${i}">${a.res?'Run again':'Run test'}</button>`:'<span></span>'}${a.res?`<div class="res">Result: <b>${esc(a.res)}</b> <span class="${a.ok?'ok':'no'}">${a.ok?'✓ You predicted it.':'✗ Surprise! Why do you think it happened?'}</span></div>`:''}${a.res&&!a.ok&&isH()?(a.expl?`<div class="res lbl">My explanation: <span data-exv="${it.id}"></span></div>`:`<div class="res"><textarea data-ex="${it.id}" placeholder="What did you expect, what did the data show, and why was your prediction off?" aria-label="Explain prediction ${i+1}" style="min-height:60px"></textarea><button data-exsub="${it.id}"${(d['x'+it.id]||'').trim().length>=25?'':' disabled'}>Save explanation</button></div>`):''}</div>`;
    else h+=`<div class="prow"><span class="n">${i+1}</span><span>${esc(it.text)}</span><select data-pd="${it.id}" data-lab="${lab}" aria-label="Prediction ${i+1}"><option value="">Choose…</option>${O.map(([v,t])=>`<option value="${v}"${d[it.id]===v?' selected':''}>${esc(t)}</option>`).join('')}</select>${isH()?`<textarea class="pwhy" data-pw="${it.id}" data-lab="${lab}" placeholder="Because… (explain your thinking)" aria-label="Reason for prediction ${i+1}"></textarea>`:''}</div>`});
  if(!locked){const all=P.items.every(it=>A(it.id)||(d[it.id]&&(!isH()||(d['w'+it.id]||'').trim().length>=10)));
    h+=ST.confirm[lab]?`<div class="btns" style="margin-top:10px"><span class="lockmsg" style="flex-basis:100%">Lock in? You won’t be able to change these predictions.</span><button class="go" data-lockyes="${lab}">Yes, lock them in</button><button data-lockno="${lab}">Not yet</button></div>`
      :`<div class="btns" style="margin-top:10px"><button class="go" data-lock="${lab}"${all?'':' disabled'}>Lock in my predictions</button></div>`}
  else h+=testsDone(lab)?`<div class="next"><button class="go" data-step="${lab}:explain">Continue to questions →</button></div>`:allRun(lab)?`<p class="qhint" style="margin-top:10px">Explain each prediction you got wrong to unlock the questions.</p>`:`<p class="qhint" style="margin-top:10px">Run all ${P.items.length} tests to unlock the questions.</p>`;
  box.innerHTML=h;box.querySelectorAll('[data-pw]').forEach(el=>el.value=d['w'+el.dataset.pw]||'');box.querySelectorAll('[data-pwv]').forEach(el=>el.textContent='Because: '+A(el.dataset.pwv).why);box.querySelectorAll('[data-ex]').forEach(el=>el.value=d['x'+el.dataset.ex]||'');box.querySelectorAll('[data-exv]').forEach(el=>el.textContent=A(el.dataset.exv).expl)}
function renderQs(lab){const box=$('#qm'+lab);let h=`<h3>Explain what you found</h3><p class="qhint">Once you submit an answer, it can’t be changed.</p>`;const L=allQ(lab),nq=lvQ(lab,isH()).length;
  L.forEach((q,k)=>{const a=A(q.id),dr=ST.draft[q.id];if(k===nq)h+=`<h3 style="margin-top:18px">Honors math</h3><p class="qhint">Use the formulas from this lab’s math section. Round sensibly.</p>`;h+=`<div class="q"><p class="qt">${k+1}. ${esc(q.text)}</p>`;
    if(q.type==='mc'){if(a){const ok=a.v===q.ans;h+=`<div class="mine">${esc(q.opts[a.v])}</div><div class="fb"><span class="${ok?'ok':'no'}">${ok?'✓ Correct.':'✗ Not quite.'}</span> ${ok?'':'The answer is <b>'+esc(q.opts[q.ans])+'</b>. '}${esc(q.why)}</div>`}
      else h+=q.opts.map((o,i)=>`<label class="opt"><input type="radio" name="r${q.id}" data-mc="${q.id}" value="${i}"${dr===i?' checked':''}><span>${esc(o)}</span></label>`).join('')+`<button data-sub="${q.id}"${dr!=null?'':' disabled'}>Submit</button>`}
    else if(q.type==='num'){if(a){const ok=Math.abs(a.v-q.ans)<=q.tol;h+=`<div class="mine">${esc(a.v)}</div><div class="fb"><span class="${ok?'ok':'no'}">${ok?'✓ Correct.':'✗ Not quite.'}</span> ${esc(q.why)}</div>`}
      else h+=`<input type="number" step="any" data-nq="${q.id}" aria-label="Your answer" value="${esc(dr??'')}"> <button data-sub="${q.id}"${dr!=null&&dr!==''?'':' disabled'}>Submit</button>`}
    else if(q.type==='design'){if(a){const v=a.v||{},ok=qOk(q,v);h+=`<div class="mine">${esc(v.w)} mm wheel on a ${esc(v.a)} mm axle → ${v.a?f2(0.4*v.w/v.a):'—'} m<br><span data-dwv="${q.id}"></span></div><div class="fb"><span class="${ok?'ok':'no'}">${ok?'✓ That rolls 5.0 m.':'✗ Not 5.0 m.'}</span> ${esc(q.why)}</div>`}
      else{const dw=ST.draft[q.id+'w']??'',da=ST.draft[q.id+'a']??'';h+=`<div class="btns"><label class="lbl">Wheel diameter <input type="number" step="any" min="1" data-dn="${q.id}:w" value="${esc(dw)}" style="width:6em"> mm</label><label class="lbl">Axle diameter <input type="number" step="any" min="1" data-dn="${q.id}:a" value="${esc(da)}" style="width:6em"> mm</label></div><textarea data-w="${q.id}" data-min="25" placeholder="Show your math and explain your choice." aria-label="Justification" style="margin-top:8px"></textarea><button data-sub="${q.id}"${(+dw>0&&+da>0&&(dr||'').trim().length>=25)?'':' disabled'}>Submit</button>`}}
    else{if(a)h+=`<div class="mine" data-wv="${q.id}"></div>`;else h+=(q.st?starterHTML(`[data-w="${q.id}"]`,q.st.s,q.st.w):'')+`<textarea data-w="${q.id}" data-min="${q.min||10}" aria-label="${esc(q.text)}"></textarea>${q.min?`<p class="lbl" style="margin:0 0 4px">Use evidence: numbers from your tests or the math.</p>`:''}<button data-sub="${q.id}"${(dr||'').trim().length>=(q.min||10)?'':' disabled'}>Submit</button>`}
    h+='</div>'});
  box.innerHTML=h;
  box.querySelectorAll('[data-wv]').forEach(el=>{el.textContent=A(el.dataset.wv).v});box.querySelectorAll('[data-dwv]').forEach(el=>{el.textContent=(A(el.dataset.dwv).v||{}).why||''});
  box.querySelectorAll('[data-w]').forEach(el=>{el.value=ST.draft[el.dataset.w]||''})}
function renderStudioLearn(){const nx=$('#nx4');setSeg('#chal',ST.challenge||'');
  nx.innerHTML=!UI.watched[4]&&!A('4learn')&&!ST.teacher?`<p class="qhint" style="margin:0">Watch the animation all the way through (both settings), then choose your challenge.</p>`:!ST.challenge?`<p class="qhint" style="margin:0">Choose your challenge to open the studio.</p>`:`<button class="go" id="openstudio">Open the design studio →</button>`}
document.addEventListener('click',e=>{if(e.target.id==='openstudio'){if(!A('4learn')){ST.answers['4learn']={v:1,at:Date.now()};persist({answers:ST.answers})}UI.step[4]='design';renderSteps(4);sdSync();renderTabs()}});
function renderAll(){[0,1,2,3].forEach(renderRC);[1,2,3].forEach(l=>{renderPreds(l);renderQs(l);renderSteps(l)});renderStudioLearn();renderSteps(4);renderTabs()}
const labOf=id=>+id[0];
function dSubCheck(id){const b=document.querySelector(`[data-sub="${id}"]`);if(b)b.disabled=!(+ST.draft[id+'w']>0&&+ST.draft[id+'a']>0&&(ST.draft[id]||'').trim().length>=25)}

let chain=Promise.resolve();
function persist(body){if(!ST.ref||ST.status==='readonly')return;
  chain=chain.then(()=>ST.ready).then(async()=>{if(!ST.exists){await ST.ref.set({answers:ST.answers,period:ST.period,challenge:ST.challenge,kit:ST.kit,log:ST.log,runs:ST.runs,feedback:ST.feedback,time:ST.time,updated:Date.now()});ST.exists=true}else await ST.ref.update({...body,updated:Date.now()})})
    .catch(e=>{ST.status=e&&e.code==='invalid_argument'?'readonly':'error';renderWho()})}
function save(patch){Object.assign(ST.answers,patch);renderAll();if(location.hash==='#lab-6')renderReport();persist({answers:ST.answers})}

document.addEventListener('change',e=>{const t=e.target;
  if(t.dataset.pd){ST.draft[t.dataset.pd]=t.value;renderPreds(+t.dataset.lab)}
  else if(t.dataset.mc){ST.draft[t.dataset.mc]=+t.value;renderQs(labOf(t.dataset.mc))}
  else if(t.dataset.rc){ST.draft[t.dataset.rc]=+t.value;const b=document.querySelector(`[data-rcsub="${t.dataset.rc}"]`);if(b)b.disabled=false}
  else if(t.id==='period'){ST.period=t.value.slice(0,40);ST.periodTouched=true;persist({period:ST.period})}});
document.addEventListener('input',e=>{const t=e.target;
  if(t.dataset.pw){ST.draft['w'+t.dataset.pw]=t.value;const lab=+t.dataset.lab,P=QS[lab].preds,b=document.querySelector(`[data-lock="${lab}"]`);if(b)b.disabled=!P.items.every(it=>A(it.id)||(ST.draft[it.id]&&(ST.draft['w'+it.id]||'').trim().length>=10));return}
  if(t.dataset.dn){const[id,k]=t.dataset.dn.split(':');ST.draft[id+k]=t.value;dSubCheck(id);return}
  if(t.dataset.ex){ST.draft['x'+t.dataset.ex]=t.value;const b=document.querySelector(`[data-exsub="${t.dataset.ex}"]`);if(b)b.disabled=t.value.trim().length<25;return}
  if(t.dataset.w){ST.draft[t.dataset.w]=t.value;const q=allQ(labOf(t.dataset.w),true).find(x=>x.id===t.dataset.w);if(q&&q.type==='design'){dSubCheck(q.id);return}const b=t.parentNode.querySelector(`[data-sub="${t.dataset.w}"]`);if(b)b.disabled=t.value.trim().length<(+t.dataset.min||10)}
  else if(t.dataset.nq){ST.draft[t.dataset.nq]=t.value;const b=t.parentNode.querySelector(`[data-sub="${t.dataset.nq}"]`);if(b)b.disabled=t.value===''}});
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const ds=t.dataset;
  if(ds.lock){ST.confirm[ds.lock]=true;renderPreds(+ds.lock)}
  else if(ds.lockno){ST.confirm[ds.lockno]=false;renderPreds(+ds.lockno)}
  else if(ds.lockyes){const lab=+ds.lockyes,patch={},now=Date.now();QS[lab].preds.items.forEach(it=>{if(!A(it.id)){patch[it.id]={v:ST.draft[it.id],at:now};const w=(ST.draft['w'+it.id]||'').trim();if(isH()&&w)patch[it.id].why=w.slice(0,1000)}});ST.confirm[lab]=false;UI.step[lab]='test';save(patch)}
  else if(ds.run){if(busy())return;const[lab,i]=ds.run.split(':').map(Number),it=QS[lab].preds.items[i];
    $('#s'+lab).scrollIntoView({behavior:RM?'auto':'smooth',block:'center'});
    RUN[lab](it.cfg,(out,res)=>{const a=A(it.id);save({[it.id]:{...a,res,ok:out===a.v,ran:Date.now()}})})}
  else if(ds.rcsub){const id=ds.rcsub,lab=labOf(id),q=RC[lab].find(x=>x.id===id),v=ST.draft[id];if(v==null)return;const prev=A(id);if(prev&&prev.ok)return;
    ST.draft[id]=null;save({[id]:{v,ok:v===q.ans,tries:((prev&&prev.tries)||0)+1,at:Date.now()}})}
  else if(ds.sub){const id=ds.sub,q=allQ(labOf(id),true).find(x=>x.id===id),v=ST.draft[id];if(v==null||v===''||A(id))return;
    save({[id]:{v:q.type==='design'?{w:+ST.draft[id+'w'],a:+ST.draft[id+'a'],why:String(v).trim().slice(0,2000)}:q.type==='write'?String(v).trim().slice(0,4000):q.type==='num'?+v:v,at:Date.now()}})}
  else if(ds.exsub){const id=ds.exsub,a=A(id),x=(ST.draft['x'+id]||'').trim();if(!a||x.length<25)return;save({[id]:{...a,expl:x.slice(0,2000),exAt:Date.now()}})}
  else if(t.id==='csv')downloadCsv(false);else if(t.id==='csvlog')downloadCsv(true);else if(t.id==='csvruns')downloadRuns();else if(t.id==='csvfb')downloadFb()});

/* ---------- saving to the class record ---------- */
let lastWho='';
async function renderWho(){const w=$('#who');if(ST.status===lastWho&&ST.status!=='saved')return;
  const msgs={loading:'Connecting…',slow:'Can’t reach saving yet. Your work stays on this screen for now.',
    local:'<span class="warn">Your work is not being saved.</span> Open this page while signed in to your school Claude account to save it.',
    readonly:'<span class="warn">You can’t save answers on this page.</span> Ask your teacher to give you Contributor access.',
    error:'<span class="warn">Saving stopped working.</span> Your work stays on this screen. Reload later to try again.'};
  if(ST.status==='saved'){if(lastWho==='saved')return;lastWho='saved';let nm='';try{nm=(await ST.user.me()).name}catch(e){}
    w.innerHTML='<span>Working as <b id="whoName"></b> · saved on this computer <button id="swstu" type="button">Switch student</button></span><label class="lbl">Class period <select id="period"><option value="">Choose your class</option>'+PERIODS.concat(ST.period&&!PERIODS.includes(ST.period)?[ST.period]:[]).map(p=>`<option>${esc(p)}</option>`).join('')+'</select></label>'+(ST.teacher?'<span class="lbl">Preview as</span><div class="seg" id="pvw"><button data-v="standard">Standard</button><button data-v="honors">Honors</button></div>':'');if(ST.teacher)setSeg('#pvw',lvl());
    $('#whoName').textContent=nm||'you';$('#period').value=ST.period}
  else{lastWho=ST.status;w.innerHTML=msgs[ST.status]||''}}
async function initStore(){let done;ST.ready=new Promise(r=>done=r);
  const c=window.__LC;if(!c||!c.use){ST.status='local';done();renderWho();return}
  let db=null,user=null;try{[db,user]=await Promise.all([c.use('db'),c.use('user')])}catch(e){}
  ST.user=user;if(!db||!user){ST.status='local';done();renderWho();return}
  let uid=null;try{uid=await user.id()}catch(e){}
  if(!uid){ST.status='local';done();renderWho();return}
  let cw=null;try{cw=await user.can('data.write')}catch(e){}
  try{ST.teacher=!!(await user.isOwner())||!!(await user.canEdit())}catch(e){}
  ST.db=db;ST.ref=db.doc('responses/'+uid);
  try{db.doc('levels/'+uid).onSnapshot(sn=>{const v=sn.exists?((sn.data()||{}).level||''):'';if(v!==(ST.level||'')){ST.level=v;applyLevel();renderAll();sdSync()}},()=>{})}catch(e){}try{db.doc('config/settings').onSnapshot(sn=>{const d=sn.exists?sn.data()||{}:{};CFG.trial=!!d.trial;if(location.hash==='#kit')renderKit();const m=+d.minRuns;if(isFinite(m)&&m>=0)CFG.minRuns=Math.min(30,Math.round(m));renderGate();if(location.hash==='#lab-6')renderReport()},()=>{})}catch(e){}
  const tm=setTimeout(()=>{if(ST.status==='loading'){ST.status='slow';renderWho()}},10000);
  ST.ref.onSnapshot(sn=>{if(!sn.fromCache)clearTimeout(tm);
      if(sn.exists){ST.exists=true;const d=sn.data()||{},ra=d.answers||{};for(const k in ra){const cur=ST.answers[k],rem=ra[k];if(!cur||(!cur.res&&rem.res)||(rem.ok&&!cur.ok))ST.answers[k]=JSON.parse(JSON.stringify(rem))}
        if(!ST.periodTouched&&d.period){ST.period=d.period;const pi=$('#period');if(pi&&document.activeElement!==pi)pi.value=d.period}
        if(d.challenge&&!ST.challenge){ST.challenge=d.challenge;sdSync()}
        if(d.kit&&typeof d.kit==='object'&&!ST.kitLoaded){ST.kitLoaded=true;if(!Object.keys(ST.kit).length)ST.kit=JSON.parse(JSON.stringify(d.kit));if(location.hash==='#kit')renderKit()}
        if(Array.isArray(d.runs)&&!ST.runsLoaded){ST.runsLoaded=true;ST.runs=[...d.runs.map(x=>JSON.parse(JSON.stringify(x))),...ST.runs.filter(x=>!d.runs.some(y=>y.id===x.id))];renderRefl()}
        if(Array.isArray(d.feedback)&&!ST.fbLoaded){ST.fbLoaded=true;ST.feedback=[...d.feedback,...ST.feedback.filter(x=>!d.feedback.some(y=>y.id===x.id))];renderFb()}
        if(d.time&&typeof d.time==='object'&&!ST.timeLoaded){ST.timeLoaded=true;for(const k in d.time)ST.time[k]=Math.max(+d.time[k]||0,ST.time[k]||0)}
        if(Array.isArray(d.log)&&!ST.logLoaded){ST.logLoaded=true;ST.log=[...d.log.map(x=>JSON.parse(JSON.stringify(x))),...ST.log.filter(x=>!d.log.some(y=>y.id===x.id))];renderLog()}}
      else ST.logLoaded=true;
      if(['loading','slow'].includes(ST.status))ST.status=cw===false?'readonly':'saved';done();renderWho();renderAll();if(location.hash==='#lab-6')renderReport()},
    e=>{clearTimeout(tm);ST.status='error';done();renderWho()});
  if(ST.teacher){try{db.collection('levels').onSnapshot(qs=>{ST.levels={};qs.docs.forEach(d=>{ST.levels[d.id]=(d.data()||{}).level||''});if(location.hash==='#lab-6')renderReport()},()=>{})}catch(e){}renderAll();$('#teach').hidden=false;db.collection('responses').onSnapshot(qs=>{ST.all=qs.docs.map(d=>({id:d.id,...(d.data()||{})}));resolveNames()},e=>{$('#teach').innerHTML='<p>The class record could not be loaded right now.</p>'})}
  renderWho()}
async function resolveNames(){const ids=ST.all.map(r=>r.id).filter(id=>!(id in ST.names));
  for(let i=0;i<ids.length;i+=32){try{const ps=await ST.user.profiles(ids.slice(i,i+32));for(const id in ps)ST.names[id]=ps[id].name||''}catch(e){}}
  if(location.hash==='#lab-6')renderReport()}

document.addEventListener('click',e=>{const b=e.target.closest('#pvw button');if(!b)return;ST.preview=b.dataset.v;setSeg('#pvw',ST.preview);applyLevel();renderAll();sdSync();if(location.hash==='#lab-6')renderReport()});
document.addEventListener('change',e=>{const t=e.target;if(!t.dataset.lv||!ST.db)return;const id=t.dataset.lv,v=t.value;t.disabled=true;
  ST.db.doc('levels/'+id).set({level:v,updated:Date.now()}).then(()=>{ST.levels[id]=v;t.disabled=false;if(location.hash==='#lab-6')renderReport()}).catch(()=>{t.disabled=false;t.value=ST.levels[id]||'standard';const m=$('#csvmsg');if(m)m.textContent='That level change didn’t save. Try again.'})});

document.addEventListener('click',e=>{if(e.target.id!=='saveruns'||!ST.db)return;const v=Math.max(0,Math.min(30,Math.round(+$('#minruns').value||0))),m=$('#runsmsg');
  ST.db.doc('config/settings').set({minRuns:v,trial:CFG.trial,updated:Date.now()}).then(()=>{CFG.minRuns=v;m.textContent='Saved. Students see the new number right away.';renderGate()}).catch(()=>{m.textContent='That didn’t save. Try again.'})});

/* ---------- reports ---------- */
const qOk=(q,v)=>q.type==='mc'?v===q.ans:q.type==='num'?Math.abs(v-q.ans)<=q.tol:q.type==='design'?!!(v&&v.a>0&&Math.abs(0.4*v.w/v.a-5)<=0.15):false;
function score(ans,lab,h=isH()){const P=QS[lab].preds.items,Q=lvQ(lab,h);const ran=P.filter(it=>ans[it.id]&&ans[it.id].res),pk=P.filter(it=>ans[it.id]).length;
  const graded=Q.filter(q=>q.type!=='write'&&ans[q.id]),right=graded.filter(q=>qOk(q,ans[q.id].v));
  const w=Q.filter(q=>q.type==='write'),wd=w.filter(q=>ans[q.id]);
  const HQ=QS[lab].hq||[],hg=HQ.filter(q=>ans[q.id]);return{hTot:HQ.length,hOk:hg.filter(q=>qOk(q,ans[q.id].v)).length,pTot:P.length,pMade:pk,pRan:ran.length,pOk:ran.filter(it=>ans[it.id].ok).length,xTot:h?ran.filter(it=>!ans[it.id].ok).length:0,xDone:h?ran.filter(it=>!ans[it.id].ok&&ans[it.id].expl).length:0,qTot:Q.filter(q=>q.type!=='write').length,qDone:graded.length,qOk:right.length,wTot:w.length,wDone:wd.length,rc:rcPassed(lab,ans)}}
function totals(ans,h=isH()){const t={pRan:0,pOk:0,pTot:0,qDone:0,qOk:0,qTot:0,wDone:0,wTot:0,pMade:0};[1,2,3].forEach(l=>{const s=score(ans,l,h);for(const k in t)t[k]+=s[k]});
  const all=Object.values(RC).flat();t.rTot=all.length;t.rOk=all.filter(q=>ans[q.id]&&ans[q.id].ok).length;return t}
function logStats(log){log=Array.isArray(log)?log:[];let bd=null,bt=null,trials=0;log.forEach(e=>{const tr=Array.isArray(e.tr)?e.tr:[];trials+=tr.filter(t=>t&&(t.d!=null||t.t!=null)).length;const d=avg({tr},'d'),t=avg({tr},'t');if(d!=null&&(bd==null||d>bd))bd=d;if(t!=null&&(bt==null||t<bt))bt=t});return{n:log.length,trials,bd,bt}}
function rcRows(ans,lab){return RC[lab].map(q=>{const a=ans[q.id];return`<tr><td>Reading check: ${esc(q.text)}</td><td>${a?esc(q.opts[a.v]):'—'}</td><td>${a?(a.ok?`<span class="ok">✓</span> ${a.tries>1?esc(a.tries)+' tries':'first try'}`:`<span class="no">✗</span> ${esc(a.tries)} tr${a.tries===1?'y':'ies'} so far`):''}</td></tr>`}).join('')}
function answerList(ans,hon=isH()){let h=`<h3 style="margin:14px 0 6px">Start here</h3><table class="rt"><tbody>${rcRows(ans,0)}</tbody></table>`;
  for(const lab of [1,2,3]){const L=QS[lab],P=L.preds;h+=`<h3 style="margin:14px 0 6px">${esc(L.title)}</h3><table class="rt"><tbody>${rcRows(ans,lab)}`;
    P.items.forEach((it,i)=>{const a=ans[it.id],O=optsOf(lab,it),lbl=a?(O.find(o=>o[0]===a.v)||[0,a.v])[1]:'';h+=`<tr><td>Prediction ${i+1}: ${esc(it.text)}</td><td>${a?esc(lbl):'—'}${a&&a.why?`<br><span class="lbl">Because: ${esc(a.why)}</span>`:''}</td><td>${a&&a.res?`<span class="${a.ok?'ok':'no'}">${a.ok?'✓':'✗'}</span> ${esc(a.res)}`:a?'not tested yet':''}${a&&a.expl?`<br><span class="lbl">Explained: ${esc(a.expl)}</span>`:''}</td></tr>`});
    L.qs.filter(q=>ans[q.id]||(hon?!q.std:!q.hon)).concat((L.hq||[]).filter(q=>ans[q.id])).forEach((q,i)=>{const a=ans[q.id];let v='—',m='';
      if(a){if(q.type==='mc'){v=esc(q.opts[a.v]);m=qOk(q,a.v)?'<span class="ok">✓</span>':'<span class="no">✗</span>'}
        else if(q.type==='num'){v=esc(a.v);m=qOk(q,a.v)?'<span class="ok">✓</span>':'<span class="no">✗</span>'}
        else if(q.type==='design'){const d=a.v||{};v=`${esc(d.w)} mm wheel, ${esc(d.a)} mm axle → ${d.a?f2(0.4*d.w/d.a):'—'} m<br><span style="white-space:pre-wrap">${esc(d.why)}</span>`;m=qOk(q,d)?'<span class="ok">✓</span>':'<span class="no">✗</span>'}
        else v=`<span style="white-space:pre-wrap">${esc(a.v)}</span>`}
      h+=`<tr><td>Question ${i+1}: ${esc(q.text)}</td><td colspan="${q.type==='write'?2:1}">${v}</td>${q.type==='write'?'':`<td>${m}</td>`}</tr>`});
    h+='</tbody></table>'}
  if(ans['5just'])h+=`<h3 style="margin:14px 0 6px">Final design justification</h3><p style="white-space:pre-wrap;margin:0">${esc(ans['5just'].v)}</p>`;
  return h}
function runTable(runs){runs=Array.isArray(runs)?runs:[];if(!runs.length)return'<p class="lbl">No studio runs yet.</p>';
  return`<table class="rt"><thead><tr><th class="n">Run</th><th>Changed</th><th class="n">Result</th><th>Better or worse?</th><th>What limited it</th><th>Plan for next run</th><th>Prediction check</th></tr></thead><tbody>${runs.map((r,i)=>{const R=r.refl,res=r.res||{};
    return`<tr><td class="n">${i+1}</td><td>${i===0?'first run':esc((r.changed||[]).join(', ')||'nothing')}</td><td class="n">${esc(res.d)} m${res.t!=null?`<br>${esc(res.t)} s`:''}</td><td>${R?(R.q1==null?'—':`${esc(R.q1)} ${R.q1ok?'<span class="ok">✓</span>':'<span class="no">✗</span>'}`):'<span class="lbl">not answered</span>'}</td><td>${R?`${esc((LIM[R.q2]||'').split(':')[0])} ${R.q2ok?'<span class="ok">✓</span>':'<span class="no">✗</span>'}`:''}</td><td style="white-space:pre-wrap">${R?esc(R.q3):''}${R&&R.pred!=null?`<br><span class="lbl">Predicted next: ${esc(R.pred)} ${R.predK==='t'?'s':'m'}</span>`:''}</td><td style="white-space:pre-wrap">${r.pcheck?`predicted ${esc(r.pcheck.pred)}, got ${r.pcheck.act==null?'no finish':esc(r.pcheck.act)}${r.pcheck.err!=null?` (${esc(r.pcheck.err)}%)`:''}${R&&R.q5?`<br>${esc(R.q5)}`:''}`:'—'}</td></tr>`}).join('')}</tbody></table>`}
function logTable(log){log=Array.isArray(log)?log:[];if(!log.length)return'<p class="lbl">No car versions logged yet.</p>';
  return`<table class="rt"><thead><tr><th>Version</th><th>Changes made</th><th>Measurements</th><th class="n">Model</th><th class="n">Real average</th><th>Observations</th><th>Error analysis</th><th>Next change</th></tr></thead><tbody>${log.map(e=>{const tr=Array.isArray(e.tr)?e.tr:[],c={...MT.KIT,...(e.c||{})},sim=e.sim||{},ad=avg({tr},'d'),at=avg({tr},'t');
    return`<tr><td>${esc(e.name)}${e.ch?`<br><span class="lbl">${e.ch==='far'?'Farthest':'Fastest'}</span>`:''}${e.runsBefore!=null?`<br><span class="lbl">${esc(e.runsBefore)} sim runs first</span>`:''}</td><td style="white-space:pre-wrap">${esc(e.changes||'')}</td><td>${esc(specTxt(c))}</td><td class="n">${esc(sim.d)} m${sim.t!=null?`<br>${esc(sim.t)} s`:''}</td><td class="n">${ad!=null?f2(ad)+' m':'—'}${at!=null?`<br>${f2(at)} s`:''}<br><span class="lbl">${nTrials({tr})} trials</span></td><td style="white-space:pre-wrap">${esc(e.notes||'')}</td><td style="white-space:pre-wrap">${e.pe&&e.pe.v!=null?`${esc(e.pe.v)}% ${e.pe.ok?'<span class="ok">✓</span>':'<span class="no">✗</span>'}<br>`:''}${esc(e.errsrc||'')}</td><td style="white-space:pre-wrap">${esc(e.next||'')}</td></tr>`}).join('')}</tbody></table>`}
function renderReport(){const t=totals(ST.answers),ls=logStats(ST.log);
  $('#rep').innerHTML=`<h2>My answers</h2><p class="qhint">${ST.status==='saved'?'Your work is saved on this computer. Turn it in above when you finish.':'These answers are only on this screen right now.'}</p>
   <div class="tiles"><div class="tile"><b>${t.rOk}/${t.rTot}</b><span>reading checks passed</span></div><div class="tile"><b>${t.pMade}/${t.pTot}</b><span>predictions made</span></div><div class="tile"><b>${t.pOk}/${t.pRan}</b><span>predictions right (of tests run)</span></div><div class="tile"><b>${t.qOk}/${t.qTot}</b><span>questions correct</span></div><div class="tile"><b>${t.wDone}/${t.wTot}</b><span>written answers</span></div><div class="tile"><b>${ls.n}</b><span>car versions logged · ${ls.trials} trials</span></div><div class="tile"><b>${ST.runs.filter(r=>r.refl).length}</b><span>studio runs reflected on</span></div></div>
   <div class="scroll">${answerList(ST.answers)}</div><h3 style="margin:18px 0 6px">My kit car</h3><div class="scroll">${kitTable(ST.kit)}</div><h3 style="margin:18px 0 6px">My studio runs</h3><div class="scroll">${runTable(ST.runs)}</div><h3 style="margin:18px 0 6px">My real car</h3><div class="scroll">${logTable(ST.log)}</div>`;
  if(!ST.teacher)return;const T=$('#teach'),rows=[...ST.all].sort((a,b)=>(String(a.period||'')).localeCompare(String(b.period||''))||(ST.names[a.id]||'').localeCompare(ST.names[b.id]||''));
  let h=`<h2 style="margin-top:28px">Class report</h2><p class="qhint">Only you and other editors see this section. ${rows.length} student${rows.length===1?'':'s'} so far; it updates live. R = reading check, P = predictions right of tests run, Q = questions correct, W = written answers, H = honors math correct, X = wrong predictions explained (honors). Set each student’s level in the Level column; it changes their page right away.</p><div class="btns" style="margin-bottom:10px"><button id="csv">Download answers (CSV)</button><button id="csvlog">Download real-car logs (CSV)</button><button id="csvruns">Download run reflections (CSV)</button><span id="csvmsg" class="lbl"></span></div><div class="panel" style="margin-bottom:12px"><label style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-weight:600">Reflected studio runs required before each new real-car version <input type="number" id="minruns" min="0" max="30" step="1" value="${CFG.minRuns}" style="font:inherit;font-size:16px;width:5em;padding:4px 6px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--ink)"><button id="saveruns">Save</button><span class="lbl" id="runsmsg"></span></label><p class="lbl" style="margin:4px 0 0">Version 1 (the kit as built) never needs runs. Repeating the same design doesn’t count. Set 0 to turn this off.</p><label style="display:flex;gap:8px;align-items:center;margin-top:12px;font-weight:600"><input type="checkbox" id="trialmode"${CFG.trial?' checked':''}> Trial run: let students use sample hallway results in the Kit car tab</label><p class="lbl" style="margin:4px 0 0">Turn this on when students have no built car to test. Turn it off for your real class. <span id="trialmsg"></span></p></div>`;
  h+=`<div class="scroll"><table class="rt"><thead><tr><th>Student</th><th>Period</th><th>Level</th><th>Start</th>${[1,2,3].map(l=>`<th>Lab ${l}</th>`).join('')}<th>Kit car: guess / model / real</th><th>Challenge</th><th class="n">Runs</th><th class="n">Versions</th><th class="n">Trials</th><th class="n">Best distance</th><th class="n">Best time</th></tr></thead><tbody>`;
  rows.forEach(r=>{const a=r.answers||{},ls=logStats(r.log);h+=`<tr><td data-nm="${esc(r.id)}"></td><td>${esc(r.period||'')}</td><td><select data-lv="${esc(r.id)}" aria-label="Level"><option value="standard">Standard</option><option value="honors"${ST.levels[r.id]==='honors'?' selected':''}>Honors</option></select></td><td>${rcPassed(0,a)?'<span class="ok">✓</span>':'—'}</td>${[1,2,3].map(l=>{const s=score(a,l,ST.levels[r.id]==='honors');return`<td>${s.rc?'R ✓':'<span class="lbl">reading</span>'} · ${s.pMade<s.pTot?'<span class="lbl">predicting</span>':`P ${s.pOk}/${s.pRan}`} · Q ${s.qOk}/${s.qTot} · W ${s.wDone}/${s.wTot}${s.xTot?` · X ${s.xDone}/${s.xTot}`:''}${ST.levels[r.id]==='honors'?` · H ${s.hOk}/${s.hTot}`:''}</td>`}).join('')}<td>${kitRow(r.kit)}</td><td>${r.challenge==='far'?'Farthest':r.challenge==='sprint'?'Fastest':'—'}</td><td class="n">${(Array.isArray(r.runs)?r.runs:[]).filter(x=>x.refl).length}</td><td class="n">${ls.n}</td><td class="n">${ls.trials}</td><td class="n">${ls.bd!=null?f2(ls.bd)+' m':'—'}</td><td class="n">${ls.bt!=null?f2(ls.bt)+' s':'—'}</td></tr>`});
  h+='</tbody></table></div>';
  const qstat=[];Object.entries(RC).forEach(([l,list])=>list.forEach(q=>{const got=rows.filter(r=>r.answers&&r.answers[q.id]),first=got.filter(r=>r.answers[q.id].ok&&r.answers[q.id].tries===1);qstat.push(`<tr><td>${l==='0'?'Start':'Lab '+l} reading check: ${esc(q.text)}</td><td class="n">${got.length?Math.round(100*first.length/got.length)+'%':'—'}</td><td class="n">${got.length}</td></tr>`)}));
  [1,2,3].forEach(l=>{QS[l].qs.filter(q=>q.type!=='write').forEach(q=>{const got=rows.filter(r=>r.answers&&r.answers[q.id]),ok=got.filter(r=>qOk(q,r.answers[q.id].v));qstat.push(`<tr><td>Lab ${l} Q${QS[l].qs.indexOf(q)+1}: ${esc(q.text)}</td><td class="n">${got.length?Math.round(100*ok.length/got.length)+'%':'—'}</td><td class="n">${got.length}</td></tr>`)})});
  h+=`<h3 style="margin:18px 0 6px">Which questions are hardest</h3><p class="qhint">Reading checks show the share right on the first try.</p><div class="scroll"><table class="rt"><thead><tr><th>Question</th><th class="n">Correct</th><th class="n">Answered</th></tr></thead><tbody>${qstat.join('')}</tbody></table></div>`;
  h+=fbReport(rows);
  h+='<h3 style="margin:18px 0 6px">Each student’s work</h3>'+rows.map(r=>`<details><summary data-nm="${esc(r.id)}"></summary><div class="scroll">${answerList(r.answers||{},ST.levels[r.id]==='honors')}</div><h3 style="margin:14px 0 6px">Kit car</h3><div class="scroll">${kitTable(r.kit)}</div><h3 style="margin:14px 0 6px">Studio runs</h3><div class="scroll">${runTable(r.runs)}</div><h3 style="margin:14px 0 6px">Real car log</h3><div class="scroll">${logTable(r.log)}</div></details>`).join('');
  T.innerHTML=h;T.querySelectorAll('[data-nm]').forEach(el=>{const n=ST.names[el.dataset.nm];el.textContent=n||'Unnamed student'})}
async function downloadCsv(logs){const cell=v=>`"${String(v??'').replace(/"/g,'""')}"`,lines=[];
  if(!logs){const cols=[];Object.entries(RC).forEach(([l,list])=>list.forEach(q=>cols.push({h:`${l==='0'?'Start':'L'+l} reading check: ${q.text}`,f:a=>{const x=a[q.id];return x?`${x.ok?'passed':'not yet'} | tries ${x.tries}`:''}})));
    [1,2,3].forEach(l=>{QS[l].preds.items.forEach((it,i)=>cols.push({h:`L${l} prediction ${i+1}: ${it.text}`,f:a=>{const x=a[it.id];return x?`${x.v}${x.res?` | result: ${x.res} | ${x.ok?'right':'wrong'}`:''}`:''}}));
      QS[l].qs.forEach((q,i)=>cols.push({h:`L${l} Q${i+1}: ${q.text}`,f:a=>{const x=a[q.id];if(!x)return'';if(q.type==='mc')return`${q.opts[x.v]} | ${qOk(q,x.v)?'right':'wrong'}`;if(q.type==='num')return`${x.v} | ${qOk(q,x.v)?'right':'wrong'}`;if(q.type==='design'){const d=x.v||{};return`wheel ${d.w} mm, axle ${d.a} mm | ${qOk(q,d)?'right':'wrong'} | ${d.why||''}`}return x.v}}))});
    [1,2,3].forEach(l=>{QS[l].preds.items.forEach((it,i)=>cols.push({h:`L${l} prediction ${i+1} reason (honors)`,f:a=>a[it.id]&&a[it.id].why||''}));(QS[l].hq||[]).forEach((q,i)=>cols.push({h:`L${l} honors math ${i+1}: ${q.text}`,f:a=>{const x=a[q.id];return x?`${x.v} | ${qOk(q,x.v)?'right':'wrong'}`:''}}))});
    [1,2,3].forEach(l=>QS[l].preds.items.forEach((it,i)=>cols.push({h:`L${l} prediction ${i+1} explanation of wrong prediction (honors)`,f:a=>a[it.id]&&a[it.id].expl||''})));cols.push({h:'Final design justification (honors)',f:a=>a['5just']?a['5just'].v:''});
    const kc=[['Kit guess distance (m)',k=>k.guess&&k.guess.d],['Kit guess time (s)',k=>k.guess&&k.guess.t],['Kit guess reason',k=>k.guess&&k.guess.why],['Kit model distance (m)',k=>k.model&&k.model.d],['Kit model time (s)',k=>k.model&&k.model.t],['Kit real avg distance (m)',k=>{const v=(k.tr||[]).map(t=>t&&t.d).filter(x=>typeof x==='number');return v.length?f2(v.reduce((a,b)=>a+b,0)/v.length):''}],['Kit real avg time (s)',k=>{const v=(k.tr||[]).map(t=>t&&t.t).filter(x=>typeof x==='number');return v.length?f2(v.reduce((a,b)=>a+b,0)/v.length):''}],['Kit closer to reality',k=>k.refl?`${k.refl.closer} | ${k.refl.closerOk?'right':'wrong'}`:''],['Kit % error of model (honors)',k=>k.refl&&k.refl.peM!=null?`${k.refl.peM} | ${k.refl.peMok?'right':'wrong'}`:''],['Kit % error of guess (honors)',k=>k.refl&&k.refl.peG!=null?`${k.refl.peG} | ${k.refl.peGok?'right':'wrong'}`:''],['Kit why it differed',k=>k.refl?(k.refl.src||[...(k.refl.reasons||[]),k.refl.other].filter(Boolean).join('; ')):''],['Kit first change',k=>k.refl&&k.refl.plan]];
    lines.push(['Student','Period','Level','Challenge',...kc.map(x=>x[0]),...cols.map(c=>c.h)].map(cell).join(','));
    ST.all.forEach(r=>{const a=r.answers||{},kt=r.kit||{};lines.push([ST.names[r.id]||'Unnamed student',r.period||'',ST.levels[r.id]==='honors'?'Honors':'Standard',r.challenge||'',...kc.map(x=>x[1](kt)??''),...cols.map(c=>c.f(a))].map(cell).join(','))})}
  else{lines.push(['Student','Period','Challenge','Version','Date','Sim runs before','Started from','Changes made','Drive wheel (mm)','Front wheel (mm)','Body, axle to axle (cm)','Axle (mm)','Lever (cm)','Spring to axle (cm)','String (cm)','Tires','Added mass (g)','Model distance (m)','Model time (s)','Track (m)',...[1,2,3,4,5].flatMap(i=>[`Trial ${i} distance`,`Trial ${i} time`]),'Avg distance','Avg time','Trials','Observations','Percent error entered','Percent error right','Sources of error','Next change'].map(cell).join(','));
    ST.all.forEach(r=>(Array.isArray(r.log)?r.log:[]).forEach(e=>{const c={...MT.KIT,...(e.c||{})},tr=Array.isArray(e.tr)?e.tr:[],sim=e.sim||{},ad=avg({tr},'d'),at=avg({tr},'t');
      lines.push([ST.names[r.id]||'Unnamed student',r.period||'',e.ch||r.challenge||'',e.name,new Date(e.at).toLocaleDateString(),e.runsBefore??'',e.src==='studio'?'studio design':'entered by hand',e.changes||'',c.wheel,c.front||86,c.body||27,c.axle,c.lever,c.dist,c.string,c.tires?'yes':'no',c.mass,sim.d,sim.t,sim.track,...[0,1,2,3,4].flatMap(i=>[tr[i]&&tr[i].d,tr[i]&&tr[i].t]),ad!=null?f2(ad):'',at!=null?f2(at):'',nTrials({tr}),e.notes||'',e.pe&&e.pe.v!=null?e.pe.v:'',e.pe&&e.pe.v!=null?(e.pe.ok?'yes':'no'):'',e.errsrc||'',e.next||''].map(cell).join(','))}))}
  const csv=lines.join('\r\n'),msg=$('#csvmsg');let dl=null;try{dl=await window.__LC.use('downloads')}catch(e){}
  if(!dl){msg.textContent='Downloading isn’t available here.';return}
  try{await dl.save({filename:logs?'mousetrap-real-car-logs.csv':'mousetrap-lab-answers.csv',data:csv});msg.textContent='Saved.'}catch(e){msg.textContent='The download was cancelled or blocked.'}}

async function downloadRuns(){const cell=v=>`"${String(v??'').replace(/"/g,'""')}"`,lines=[['Student','Period','Challenge','Run','Date','Changed','Distance (m)','Time (s)','Track (m)','Model verdict','Student said','Q1 right','What limited it (model)','Student said','Q2 right','Plan for next run','Predicted next (honors)','Prediction check: predicted','Prediction check: actual','Prediction error %','Why close or off'].map(cell).join(',')];
  ST.all.forEach(r=>(Array.isArray(r.runs)?r.runs:[]).forEach((x,i)=>{const R=x.refl||{},res=x.res||{};lines.push([ST.names[r.id]||'Unnamed student',r.period||'',x.ch||'',i+1,new Date(x.at).toLocaleDateString(),i===0?'first run':(x.changed||[]).join('; '),res.d,res.t,x.track,x.verdict||'',R.q1||'',R.q1ok==null?'':R.q1ok?'yes':'no',(x.lim||[]).join('; '),R.q2||'',R.q2ok==null?'':R.q2ok?'yes':'no',R.q3||'',R.pred??'',x.pcheck?x.pcheck.pred:'',x.pcheck?(x.pcheck.act??'no finish'):'',x.pcheck?(x.pcheck.err??''):'',R.q5||''].map(cell).join(','))}));
  const msg=$('#csvmsg');let dl=null;try{dl=await window.__LC.use('downloads')}catch(e){}
  if(!dl){msg.textContent='Downloading isn’t available here.';return}
  try{await dl.save({filename:'mousetrap-run-reflections.csv',data:lines.join('\r\n')});msg.textContent='Saved.'}catch(e){msg.textContent='The download was cancelled or blocked.'}}

/* ================= kit car: measure, predict, model, test, compare ================= */
const KS=['measure','predict','model','test','compare'];
const KSN={measure:'Measure',predict:'Predict',model:'Run the model',test:'Test in the hallway',compare:'Compare'};
const KREASONS=['Wheels rubbed the frame','The car curved instead of going straight','The string slipped or tangled','The wheels wobbled','An axle was bent or tight','The wheels spun at the start','The model left out real friction'];
const K=()=>ST.kit||(ST.kit={});
const kTr=()=>{const k=K();if(!Array.isArray(k.tr))k.tr=[];while(k.tr.length<5)k.tr.push({});return k.tr};
const kN=()=>kTr().filter(t=>t&&t.d!=null).length;
function kDone(s){const k=K();return s==='measure'?!!k.c:s==='predict'?!!k.guess:s==='model'?!!k.model:s==='test'?!!k.tested:!!k.refl}
function kCan(s){return ST.teacher||KS.slice(0,KS.indexOf(s)).every(kDone)}
function kitDone(){return kDone('compare')}
const canEnterKit=()=>ST.teacher||secDone(3);
let RK=null;const KD={c:null,step:null};
function kAvg(k){const v=kTr().map(t=>t&&t[k]).filter(x=>typeof x==='number'&&isFinite(x));return v.length?v.reduce((a,b)=>a+b,0)/v.length:null}
let kTimer=null;function kSave(){clearTimeout(kTimer);kTimer=setTimeout(()=>persist({kit:ST.kit}),500)}
function renderKit(){const lk=$('#lockK'),body=$('#bodyK');
  if(!canEnterKit()){lk.hidden=false;body.hidden=true;lk.innerHTML='<h2>Finish Lab 3 first</h2><p>Read and watch, pass the reading check, lock in your predictions, and run every test in Lab 3.</p><p><a href="#lab-3">Go to Lab 3 →</a></p>';return}
  lk.hidden=true;body.hidden=false;
  if(!KD.step||!kCan(KD.step)){KD.step=KS.find(s=>!kDone(s)&&kCan(s))||'compare'}
  $('#stepsK').innerHTML=KS.map((s,i)=>`<li><button data-kstep="${s}" ${KD.step===s?'aria-current="step"':''} class="${kDone(s)&&KD.step!==s?'ok':''}" ${kCan(s)?'':'disabled'}><span class="n">${kDone(s)&&KD.step!==s?'✓':i+1}</span>${KSN[s]}</button></li>`).join('');
  const k=K(),s=KD.step,c={...MT.KIT,...(k.c||KD.c||{})};let h='';
  if(s==='measure'){const locked=!!k.guess&&!ST.teacher;
    h=`<div class="learn"><div class="txt"><h2 class="sec">Your kit car</h2>
      <div class="keybox"><b>Key ideas</b><ul><li>Engineers predict before they test.</li><li>The model is only as good as the measurements you give it.</li><li>Comparing a prediction with real data shows what the model leaves out.</li></ul></div>
      <p>You’ve built the TeacherGeek kit car. Before you change anything, find out how well you and the model can predict how it performs.</p>
      <h3>Measure your car</h3><p>Your build may differ a little from the kit instructions. Measure each part and fix any number that’s different.${locked?' <b>Your measurements are locked because you’ve made your predictions.</b>':''}</p>
      <div class="specs" id="kspecs">${SPEC.map(([key,l,u,lo,hi,st])=>`<label>${l}<span><input type="number" data-kc="${key}" min="${lo}" max="${hi}" step="${st}" inputmode="decimal" value="${esc(+c[key])}"${locked?' disabled':''}> ${u}</span></label>`).join('')}<label>Rubber-band tires<span><select data-kc="tires"${locked?' disabled':''}><option value="0"${c.tires?'':' selected'}>No</option><option value="1"${c.tires?' selected':''}>Yes</option></select></span></label></div>
      <div class="next">${locked?`<button class="go" data-kstep="predict">Next →</button>`:`<button class="go" id="kmeas">These are my measurements →</button>`}</div></div>
      <div class="viz"><div class="stage cstage"><svg id="sk" role="img" aria-label="Your kit car drawn to scale"></svg></div><p class="look">Your car, drawn to scale from your measurements.</p></div></div>`}
  else if(s==='predict'){const g=k.guess,d=ST.draft;
    if(g)h=`<div class="narrow"><h2 class="sec">Your predictions</h2><table class="rt"><tbody><tr><td>Distance</td><td><b>${esc(g.d)} m</b></td></tr><tr><td>Time over 3 m</td><td><b>${esc(g.t)} s</b></td></tr><tr><td>What will limit it most</td><td>${esc((LIM[g.lim]||'').split(':')[0])}</td></tr><tr><td>Why</td><td style="white-space:pre-wrap" id="kgwv"></td></tr></tbody></table><div class="next"><button class="go" data-kstep="model">Run the model →</button></div></div>`;
    else h=`<div class="narrow"><h2 class="sec">Predict before you model</h2><p>Use what you learned in Labs 1–3. You’ll see the model’s answer after you lock these in.</p>
      <div class="q"><p class="qt">1. How far will your kit car go?</p><input type="number" id="kgd" step="0.1" min="0" inputmode="decimal" value="${esc(d.kgd??'')}" style="width:7em"> m</div>
      <div class="q"><p class="qt">2. How long will it take to travel 3 m?</p><input type="number" id="kgt" step="0.1" min="0" inputmode="decimal" value="${esc(d.kgt??'')}" style="width:7em"> s</div>
      <div class="q"><p class="qt">3. What will limit it most?</p>${Object.entries(LIM).map(([v,t])=>`<label class="opt"><input type="radio" name="kgl" data-kg="lim" value="${v}"${d.kgl===v?' checked':''}><span>${esc(t)}</span></label>`).join('')}</div>
      <div class="q"><p class="qt">4. Why do you think so?</p>${starterHTML('#kgw','I think it will go about ___ m because',['spring','lever','axle','wheels','friction','string','traction'])}<textarea id="kgw" aria-label="Why"></textarea>${isH()?'<p class="lbl" style="margin:0">Use ideas from the labs: torque, wheel-to-axle ratio, friction.</p>':''}</div>
      <div class="btns" id="kglock"></div></div>`}
  else if(s==='model'){const g=k.guess||{},m=k.model;
    h=`<div class="testgrid"><div class="bench"><div class="ctrls"><button class="go" id="krun">${m?'Run the model again':'Run the model'}</button></div><div class="stage"><svg id="sk" role="img" aria-label="The model racing your kit car"></svg></div></div>
      <div><h2 class="sec" style="font-size:24px">Your guess vs the model</h2><table class="rt"><thead><tr><th></th><th class="n">Your guess</th><th class="n">Model</th></tr></thead><tbody>
      <tr><td>Distance</td><td class="n">${esc(g.d)} m</td><td class="n">${m?esc(m.d)+' m':'?'}</td></tr><tr><td>Time over 3 m</td><td class="n">${esc(g.t)} s</td><td class="n">${m?(m.t!=null?esc(m.t)+' s':'didn’t reach'):'?'}</td></tr>
      <tr><td>What limits it</td><td class="n">${esc((LIM[g.lim]||'').split(':')[0])}</td><td class="n">${m?esc(m.lim.map(x=>(LIM[x]||'').split(':')[0]).join('; ')):'?'}</td></tr></tbody></table>
      ${m?`<p class="lbl">The model is a prediction too. Now find out what your real car does.</p><div class="next"><button class="go" data-kstep="test">Test it in the hallway →</button></div>`:`<p class="lbl">Press <b>Run the model</b> to see what it predicts for your car.</p>`}</div></div>`}
  else if(s==='test'){const tr=kTr(),m=k.model||{};
    h=(CFG.trial&&!k.tested?`<div class="panel" style="margin-bottom:16px;border:2px solid var(--ink)"><h3 style="margin-top:0">Trial run: no car today</h3><p style="margin:0 0 10px">Your teacher turned on sample results. Press the button to fill in hallway results for a typical kit car, then keep going.</p><button class="go" id="ksample">Fill in sample results →</button></div>`:'')+`<div class="learn"><div class="txt"><h2 class="sec">Test your kit car</h2><ol><li>Wind the car until the lever is fully back.</li><li>Put the front of the car on the start line.</li><li>Let go without pushing.</li><li>Time it from release until it crosses the 3 m line.</li><li>Measure in a straight line from the start line to the front of the car where it stops.</li></ol>
      <p class="lbl">Run at least 3 trials. Up to 5 is better.</p>
      <div class="trials2" style="margin-top:10px"><span class="lbl">Trial</span><span class="lbl">Distance (m)</span><span class="lbl">Time over 3 m (s)</span>
      ${tr.slice(0,5).map((t,i)=>`<span class="lbl">${i+1}</span><input type="number" step="0.01" min="0" inputmode="decimal" aria-label="Trial ${i+1} distance" data-kt="${i}:d" value="${t&&t.d!=null?esc(t.d):''}"><input type="number" step="0.01" min="0" inputmode="decimal" aria-label="Trial ${i+1} time" data-kt="${i}:t" value="${t&&t.t!=null?esc(t.t):''}">`).join('')}
      <b>Average</b><b id="kavd"></b><b id="kavt"></b></div>
      <h3>What did you see?</h3>${starterHTML('#kobs','When we tested it, the car',['curved','wobbled','spun','stalled','rubbed','slipped','straight'])}<textarea id="kobs" aria-label="Observations"></textarea>
      <div class="next"><button class="go" id="ksave">Save my results</button><span class="lbl" id="kcnt"></span></div></div>
      <div class="viz"><div class="panel"><h3>Reminder</h3><p style="margin:0">Your guess: <b>${esc((k.guess||{}).d)} m</b>, ${esc((k.guess||{}).t)} s.<br>The model: <b>${esc(m.d)} m</b>, ${m.t!=null?esc(m.t)+' s':'no 3 m time'}.</p><p class="lbl" style="margin:8px 0 0">Your results also become Version 1 in your real-car log.</p></div></div></div>`}
  else{h=kCompareHTML()}
  $('#kbody').innerHTML=h;
  if(s==='measure'||s==='model'){RK=makeRace($('#sk'));RK.hint=s==='measure'?'Side view to scale, from your measurements.':'Press Run the model to race it.';RK.show(c)}
  if(s==='predict'){if($('#kgw'))$('#kgw').value=ST.draft.kgw||'';if($('#kgwv'))$('#kgwv').textContent=(k.guess||{}).why||'';kLockBtn()}
  if(s==='test'){$('#kobs').value=k.obs||'';kUpd()}
  if(s==='compare')kCompareFill();
  renderTabs()}
function kLockBtn(){const b=$('#kglock');if(!b)return;const d=ST.draft,ok=+d.kgd>0&&+d.kgt>0&&d.kgl&&(d.kgw||'').trim().length>=(isH()?40:10);
  b.innerHTML=ST.confirm.kit?`<span class="lockmsg" style="flex-basis:100%">Lock in? You can’t change these after.</span><button class="go" id="kgyes">Yes, lock them in</button><button id="kgno">Not yet</button>`:`<button class="go" id="kglk"${ok?'':' disabled'}>Lock in my predictions</button>`}
function kUpd(){const ad=kAvg('d'),at=kAvg('t'),n=kN();if($('#kavd'))$('#kavd').textContent=ad!=null?f2(ad):'—';if($('#kavt'))$('#kavt').textContent=at!=null?f2(at):'—';
  if($('#kcnt'))$('#kcnt').textContent=n>=3?`${n} trials`:`${n} of 3 required trials`;if($('#ksave'))$('#ksave').disabled=n<3}
function kitToLog(){const k=K(),tr=kTr().map(t=>({...t}));let e=ST.log.find(x=>x.src==='kit');
  if(!e){e={id:'kit'+Date.now().toString(36),at:Date.now(),runsBefore:0,name:'Version 1 (kit)',ch:ST.challenge||'',src:'kit',c:{...k.c},sim:simFor(k.c,3),tr,changes:'Kit as built',notes:k.obs||'',next:'',errsrc:''};ST.log.unshift(e)}
  else{e.c={...k.c};e.sim=simFor(k.c,3);e.tr=tr;e.notes=k.obs||e.notes}
  persist({log:ST.log})}
const kPE=(real,pred)=>real!=null&&pred?(real-pred)/pred*100:null;
function kCloser(k){const r=kAvg('d'),g=+k.guess.d,m=k.model.d;if(r==null)return null;const dg=Math.abs(g-r),dm=Math.abs(m-r);return Math.abs(dg-dm)<=0.05*r?'same':dg<dm?'guess':'model'}
function kCompareHTML(){const k=K(),g=k.guess||{},m=k.model||{},rd=kAvg('d'),rt=kAvg('t'),R=k.refl,hon=isH();
  const mx=Math.max(+g.d||0,m.d||0,rd||0)||1,bar=(lab,v,col)=>`<div class="erow"><span>${lab}</span><span class="bar"><i style="width:${Math.min(100,100*(v||0)/mx)}%;background:${col}"></i></span><span class="n">${v!=null?f2(v)+' m':'—'}</span></div>`;
  let h=`<div class="narrow"><h2 class="sec">Compare: guess, model, reality</h2>
   <div class="panel"><h3>Distance</h3>${bar('Your guess',+g.d,'var(--hi)')}${bar('The model',m.d,'var(--metal)')}${bar('Your real car (average)',rd,'var(--far)')}</div>
   <div class="scroll" style="margin-top:12px"><table class="rt"><thead><tr><th></th><th class="n">Your guess</th><th class="n">Model</th><th class="n">Real average</th></tr></thead><tbody>
   <tr><td>Distance</td><td class="n">${esc(g.d)} m</td><td class="n">${esc(m.d)} m</td><td class="n">${rd!=null?f2(rd)+' m':'—'}</td></tr>
   <tr><td>Time over 3 m</td><td class="n">${esc(g.t)} s</td><td class="n">${m.t!=null?esc(m.t)+' s':'—'}</td><td class="n">${rt!=null?f2(rt)+' s':'—'}</td></tr></tbody></table></div>`;
  if(R){const ok=R.closerOk;h+=`<div class="q" style="margin-top:14px"><p class="qt">Your answers</p><p style="margin:0 0 6px">Closer to reality: <b>${esc({guess:'my guess',model:'the model',same:'about the same'}[R.closer])}</b> <span class="${ok?'ok':'no'}">${ok?'✓':'✗ It was '+esc({guess:'your guess',model:'the model',same:'about the same'}[R.closerAns])}</span></p>
    ${R.peM!=null?`<p style="margin:0 0 6px">Percent error of the model: ${esc(R.peM)}% <span class="${R.peMok?'ok':'no'}">${R.peMok?'✓':'✗ about '+f1(R.peMans)+'%'}</span> · of your guess: ${esc(R.peG)}% <span class="${R.peGok?'ok':'no'}">${R.peGok?'✓':'✗ about '+f1(R.peGans)+'%'}</span></p>`:''}
    ${R.reasons?`<p style="margin:0 0 6px">Why it differed: ${esc(R.reasons.join('; '))}${R.other?'; '+esc(R.other):''}</p>`:''}${R.src?`<p style="margin:0 0 6px;white-space:pre-wrap"><b>Sources of error:</b> <span id="ksrcv"></span></p>`:''}<p style="margin:0;white-space:pre-wrap"><b>First change:</b> <span id="kplanv"></span></p></div>
    <div class="next"><span class="ok">✓ Kit car complete.</span> <a href="#lab-4">Go to the design studio →</a></div></div>`;return h}
  const d=ST.draft;
  h+=`<div class="q" style="margin-top:14px"><p class="qt">1. Which was closer to your real result: your guess or the model? (Use distance.)</p>${[['guess','My guess'],['model','The model'],['same','About the same']].map(([v,t])=>`<label class="opt"><input type="radio" name="kq1" data-kq="closer" value="${v}"${d.kcloser===v?' checked':''}><span>${t}</span></label>`).join('')}</div>`;
  if(hon)h+=`<div class="q"><p class="qt">2. Percent error of the model’s distance: (real − model) ÷ model × 100</p><input type="number" step="any" id="kpm" inputmode="decimal" style="width:7em" value="${esc(d.kpm??'')}"> %<p class="qt" style="margin-top:10px">3. Percent error of your guess: (real − guess) ÷ guess × 100</p><input type="number" step="any" id="kpg" inputmode="decimal" style="width:7em" value="${esc(d.kpg??'')}"> %</div>
    <div class="q"><p class="qt">4. Sources of error: why did your real car differ from the model? Use your observations and numbers.</p><textarea id="ksrc" aria-label="Sources of error"></textarea></div>
    <div class="q"><p class="qt">5. Based on this data, what will you change first in the studio, and why?</p><textarea id="kplan" aria-label="First change and why"></textarea></div>`;
  else h+=`<div class="q"><p class="qt">2. Why might your real car be different from the model? Check everything you saw.</p>${KREASONS.map((r,i)=>`<label class="opt"><input type="checkbox" data-kr="${i}"${(d.kreasons||[]).includes(i)?' checked':''}><span>${esc(r)}</span></label>`).join('')}<input id="kother" placeholder="Something else? (optional)" aria-label="Other reason" style="font:inherit;font-size:16px;width:100%;padding:6px 8px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--ink);margin-top:4px" value="${esc(d.kother||'')}"></div>
    <div class="q"><p class="qt">3. What will you change first in the studio?</p><select id="kplanc" aria-label="First change" style="font:inherit;font-size:16px;padding:6px 8px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);max-width:100%"><option value="">Choose one change…</option>${NEXTOPT.map(o=>`<option${d.kplanc===o?' selected':''}>${esc(o)}</option>`).join('')}</select><p class="qt" style="margin-top:8px">Why?</p>${starterHTML('#kplan','I want to change this first because',['push','grip','friction','distance','string','energy'])}<textarea id="kplan" aria-label="Why"></textarea></div>`;
  h+=`<button class="go" id="kcsub" disabled>Submit</button></div>`;return h}
function kCompareFill(){const k=K(),R=k.refl;if(R){if($('#ksrcv'))$('#ksrcv').textContent=R.src||'';$('#kplanv').textContent=R.plan||'';return}
  if($('#ksrc'))$('#ksrc').value=ST.draft.ksrc||'';if($('#kplan'))$('#kplan').value=ST.draft.kplan||'';kCheck()}
function kCheck(){const b=$('#kcsub');if(!b)return;const d=ST.draft;
  b.disabled=!(d.kcloser&&(isH()?(d.kpm!=null&&d.kpm!==''&&d.kpg!=null&&d.kpg!==''&&(d.ksrc||'').trim().length>=40&&(d.kplan||'').trim().length>=40):(((d.kreasons||[]).length||(d.kother||'').trim())&&d.kplanc&&(d.kplan||'').trim().length>=8)))}
document.addEventListener('click',e=>{const b=e.target.closest('[data-kstep]');if(b&&!b.disabled){KD.step=b.dataset.kstep;renderKit();$('#tabs').scrollIntoView({behavior:RM?'auto':'smooth',block:'start'});return}
  const id=e.target.id;const k=K();
  if(id==='kmeas'){const c={...MT.KIT,...(KD.c||k.c||{})};delete c.lube;delete c.floor;k.c=c;persist({kit:ST.kit});KD.step='predict';renderKit()}
  else if(id==='kglk'){ST.confirm.kit=true;kLockBtn()}else if(id==='kgno'){ST.confirm.kit=false;kLockBtn()}
  else if(id==='kgyes'){const d=ST.draft;k.guess={d:+d.kgd,t:+d.kgt,lim:d.kgl,why:(d.kgw||'').trim().slice(0,2000),at:Date.now()};ST.confirm.kit=false;persist({kit:ST.kit});KD.step='model';renderKit()}
  else if(id==='krun'){if(RK&&RK.play)return;const c={...MT.KIT,...k.c},r=MT.sim(c,{track:3});RK.run(c,r,()=>{const E=r.E||{total:1.1};k.model={d:+f2(r.dist||0),t:r.t3!=null?+f2(r.t3):null,v:+f2(r.vmax||0),lim:limits(r),at:Date.now()};persist({kit:ST.kit});renderKit()},{finish:3,span:2.6})}
  else if(id==='ksample'){if(!CFG.trial||!k.model)return;const m=k.model,tr=kTr();[[.74,1.16],[.79,1.11],[.70,1.21]].forEach(([fd,ft],i)=>{tr[i]={d:Math.round(m.d*fd*100)/100,t:m.t!=null?Math.round(m.t*ft*100)/100:null}});k.sample=true;k.tested=true;k.obs='Trial run: sample results (no real car).';kitToLog();persist({kit:ST.kit});KD.step='compare';renderKit()}
  else if(id==='ksave'){if(kN()<3)return;k.tested=true;k.obs=($('#kobs').value||'').slice(0,2000);kitToLog();persist({kit:ST.kit});KD.step='compare';renderKit()}
  else if(id==='kcsub'){const d=ST.draft,rd=kAvg('d'),ans=kCloser(k),R={closer:d.kcloser,closerAns:ans,closerOk:d.kcloser===ans,at:Date.now()};
    if(isH()){const pm=kPE(rd,k.model.d),pg=kPE(rd,+k.guess.d);Object.assign(R,{peM:+d.kpm,peMans:pm,peMok:pm!=null&&Math.abs(+d.kpm-pm)<=1.5,peG:+d.kpg,peGans:pg,peGok:pg!=null&&Math.abs(+d.kpg-pg)<=1.5,src:(d.ksrc||'').trim().slice(0,2000),plan:(d.kplan||'').trim().slice(0,2000)})}
    else Object.assign(R,{reasons:(d.kreasons||[]).map(i=>KREASONS[i]),other:(d.kother||'').trim().slice(0,300),plan:d.kplanc+': '+(d.kplan||'').trim().slice(0,1500)});
    k.refl=R;persist({kit:ST.kit});renderKit();renderTabs()}});
document.addEventListener('input',e=>{const t=e.target,id=t.id,d=ST.draft;
  if(t.dataset.kc){if(!KD.c)KD.c={...MT.KIT,...(K().c||{})};const key=t.dataset.kc;if(key!=='tires'){let v=+t.value;if(t.value!==''&&isFinite(v)){KD.c[key]=Math.min(+t.max,Math.max(+t.min,v))}}if(RK)RK.show({...KD.c});return}
  if(t.dataset.kt){const[i,key]=t.dataset.kt.split(':');const v=t.value===''?null:Math.max(0,+t.value);kTr()[+i]={...kTr()[+i],[key]:isFinite(v)?v:null};kUpd();kSave();return}
  if(id==='kgd'||id==='kgt'||id==='kgw'){d[id]=t.value;kLockBtn();return}
  if(id==='kobs'){K().obs=t.value.slice(0,2000);kSave();return}
  if(id==='kpm'||id==='kpg'||id==='ksrc'||id==='kplan'||id==='kother'){d[id]=t.value;kCheck()}});
document.addEventListener('change',e=>{const t=e.target,d=ST.draft;
  if(t.dataset.kc==='tires'){if(!KD.c)KD.c={...MT.KIT,...(K().c||{})};KD.c.tires=t.value==='1';if(RK)RK.show({...KD.c})}
  else if(t.dataset.kg==='lim'){d.kgl=t.value;kLockBtn()}
  else if(t.dataset.kq==='closer'){d.kcloser=t.value;kCheck()}
  else if(t.dataset.kr!=null){const i=+t.dataset.kr,s=new Set(d.kreasons||[]);t.checked?s.add(i):s.delete(i);d.kreasons=[...s];kCheck()}
  else if(t.id==='kplanc'){d.kplanc=t.value;kCheck()}});
function kitRow(kit){const k=kit||{},g=k.guess,m=k.model,tr=Array.isArray(k.tr)?k.tr:[],ds=tr.map(t=>t&&t.d).filter(x=>typeof x==='number');const rd=ds.length?ds.reduce((a,b)=>a+b,0)/ds.length:null;
  if(!g)return k.c?'<span class="lbl">predicting</span>':'—';return`${esc(g.d)} / ${m?esc(m.d):'?'} / ${rd!=null?f2(rd):'?'} m${k.refl?' ✓':''}`}
function kitTable(kit){const k=kit||{};if(!k.guess)return'<p class="lbl">Not started.</p>';const g=k.guess,m=k.model||{},R=k.refl,tr=Array.isArray(k.tr)?k.tr:[],ds=tr.map(t=>t&&t.d).filter(x=>typeof x==='number'),ts=tr.map(t=>t&&t.t).filter(x=>typeof x==='number');
  const av=a=>a.length?f2(a.reduce((x,y)=>x+y,0)/a.length):'—';
  return`<table class="rt"><thead><tr><th></th><th class="n">Guess</th><th class="n">Model</th><th class="n">Real average</th></tr></thead><tbody><tr><td>Distance (m)</td><td class="n">${esc(g.d)}</td><td class="n">${esc(m.d??'—')}</td><td class="n">${av(ds)} <span class="lbl">(${ds.length} trials)</span></td></tr><tr><td>Time over 3 m (s)</td><td class="n">${esc(g.t)}</td><td class="n">${esc(m.t??'—')}</td><td class="n">${av(ts)}</td></tr>
   <tr><td>Prediction reason</td><td colspan="3" style="white-space:pre-wrap">${esc(g.why)}</td></tr>${k.obs?`<tr><td>Observations</td><td colspan="3" style="white-space:pre-wrap">${esc(k.obs)}</td></tr>`:''}
   ${R?`<tr><td>Closer to reality</td><td colspan="3">${esc(R.closer)} ${R.closerOk?'<span class="ok">✓</span>':'<span class="no">✗</span>'}${R.peM!=null?` · model error ${esc(R.peM)}% ${R.peMok?'✓':'✗'} · guess error ${esc(R.peG)}% ${R.peGok?'✓':'✗'}`:''}</td></tr>${R.reasons?`<tr><td>Why it differed</td><td colspan="3">${esc(R.reasons.join('; '))}${R.other?'; '+esc(R.other):''}</td></tr>`:''}${R.src?`<tr><td>Sources of error</td><td colspan="3" style="white-space:pre-wrap">${esc(R.src)}</td></tr>`:''}<tr><td>First change</td><td colspan="3" style="white-space:pre-wrap">${esc(R.plan)}</td></tr>`:''}</tbody></table>`}

/* ---------- tabs ---------- */
const secs=['L0','L1','L2','L3','L4','L5','L6'];
function route(){if(location.hash==='#kit'){UI.cur='k';secs.forEach(id=>{$('#'+id).hidden=true});$('#LK').hidden=false;document.querySelectorAll('#tabs a').forEach(a=>a.setAttribute('aria-current',String(a.dataset.n==='k')));renderKit();renderTabs();return}
  $('#LK').hidden=true;const m=/^#lab-([0-6])$/.exec(location.hash),n=m?+m[1]:0;UI.cur=n;
  secs.forEach((id,i)=>{$('#'+id).hidden=i!==n});document.querySelectorAll('#tabs a').forEach(a=>a.setAttribute('aria-current',String(a.dataset.n===String(n))));
  if(n>=1&&n<=4){resetAnim(n);renderSteps(n)}else if(n===5)renderReal();else if(n===6)renderReport();renderTabs()}
window.addEventListener('hashchange',route);
new ResizeObserver(l1draw).observe($('#s1'));new ResizeObserver(l2draw).observe($('#s2'));
if(RM)[0,1,2,3,4].forEach(n=>UI.watched[n]=true);
setSeg('#l1len',L1.len);setSeg('#l2w',L2.w);setSeg('#l2a',L2.a);l3sync();sdSync();renderLog();applyLevel();inUI();renderAll();route();initStore();requestAnimationFrame(loop);

/* ---------- trial feedback + time on each tab ---------- */
const FBK={bug:'Bug or stuck',confusing:'Confusing',idea:'Idea'};
function renderFb(){const n=$('#fbcount');if(n)n.textContent=ST.feedback.length?`You've sent ${ST.feedback.length} note${ST.feedback.length===1?'':'s'}. Thanks!`:''}
function fbOpen(o){$('#fbpanel').hidden=!o;$('#fbbtn').setAttribute('aria-expanded',String(o));if(o){$('#fbwhere').textContent=TABNAME(UI.cur);renderFb();$('#fbtext').focus()}}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
  if(t.id==='fbbtn')fbOpen($('#fbpanel').hidden);
  else if(t.id==='fbclose')fbOpen(false);
  else if(t.dataset.fbk){setSeg('#fbkind',t.dataset.fbk);ST.fbKind=t.dataset.fbk;fbCheck()}
  else if(t.id==='fbsend'){const x=$('#fbtext').value.trim();if(!x||!ST.fbKind)return;
    ST.feedback.push({id:'f'+Date.now().toString(36),at:Date.now(),tab:TABNAME(UI.cur),kind:ST.fbKind,text:x.slice(0,1500)});
    if(ST.feedback.length>150)ST.feedback=ST.feedback.slice(-150);
    persist({feedback:ST.feedback});$('#fbtext').value='';ST.fbKind='';setSeg('#fbkind','');fbCheck();renderFb();
    const m=$('#fbmsg');m.textContent=ST.status==='saved'?'Saved. It goes in with your turned-in work.':'Noted on this screen, but it is not being saved. Sign in to send it.';setTimeout(()=>{m.textContent=''},4000)}});
function fbCheck(){$('#fbsend').disabled=!(ST.fbKind&&$('#fbtext').value.trim().length>=3)}
document.addEventListener('input',e=>{if(e.target.id==='fbtext')fbCheck()});
let tick=0;setInterval(()=>{if(document.hidden||ST.status!=='saved'||ST.teacher)return;const k=String(UI.cur);ST.time[k]=(ST.time[k]||0)+15;if(++tick%4===0)persist({time:ST.time})},15000);
const TABKEYS=['0','1','2','3','k','4','5','6'];
function fbReport(rows){const nm=r=>esc(ST.names[r.id]||'Unnamed student'),all=[];rows.forEach(r=>(Array.isArray(r.feedback)?r.feedback:[]).forEach(f=>all.push({r,f})));all.sort((a,b)=>(b.f.at||0)-(a.f.at||0));
  let h=`<h3 style="margin:18px 0 6px">Trial feedback</h3><p class="qhint">Notes students sent with the Feedback button, newest first. ${all.length} note${all.length===1?'':'s'}.</p><div class="btns" style="margin-bottom:8px"><button id="csvfb">Download feedback and time (CSV)</button></div>`;
  h+=`<div class="scroll"><table class="rt"><thead><tr><th>When</th><th>Student</th><th>Period</th><th>Tab</th><th>Type</th><th>Note</th></tr></thead><tbody>${all.map(({r,f})=>`<tr><td>${esc(new Date(f.at).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}))}</td><td>${nm(r)}</td><td>${esc(r.period||'')}</td><td>${esc(f.tab||'')}</td><td>${esc(FBK[f.kind]||f.kind||'')}</td><td>${esc(f.text||'')}</td></tr>`).join('')||'<tr><td colspan="6" class="lbl">No notes yet.</td></tr>'}</tbody></table></div>`;
  const tm=rows.filter(r=>r.time&&Object.keys(r.time).length);
  h+=`<h3 style="margin:18px 0 6px">Minutes on each tab</h3><p class="qhint">Counted only while the page is open and in view, so it's a rough guide.</p><div class="scroll"><table class="rt"><thead><tr><th>Student</th>${TABKEYS.map(k=>`<th class="n">${TABNAME(k==='k'?'k':+k)}</th>`).join('')}<th class="n">Total</th></tr></thead><tbody>`;
  const mins=(r,k)=>Math.round(((r.time||{})[k]||0)/60);
  tm.forEach(r=>{h+=`<tr><td>${nm(r)}</td>${TABKEYS.map(k=>`<td class="n">${mins(r,k)||'—'}</td>`).join('')}<td class="n">${TABKEYS.reduce((t,k)=>t+mins(r,k),0)}</td></tr>`});
  if(tm.length)h+=`<tr><td><b>Average</b></td>${TABKEYS.map(k=>{const v=tm.map(r=>((r.time||{})[k]||0)/60).filter(x=>x>0);return`<td class="n"><b>${v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length):'—'}</b></td>`}).join('')}<td></td></tr>`;
  else h+=`<tr><td colspan="${TABKEYS.length+2}" class="lbl">No time recorded yet.</td></tr>`;
  return h+'</tbody></table></div>'}
async function downloadFb(){const cell=v=>`"${String(v??'').replace(/"/g,'""')}"`,L=[['Student','Period','When','Tab','Type','Note'].map(cell).join(',')];
  ST.all.forEach(r=>(Array.isArray(r.feedback)?r.feedback:[]).forEach(f=>L.push([ST.names[r.id]||'Unnamed student',r.period||'',new Date(f.at).toLocaleString(),f.tab,FBK[f.kind]||f.kind,f.text].map(cell).join(','))));
  L.push('',['Student','Period',...TABKEYS.map(k=>'Minutes: '+TABNAME(k==='k'?'k':+k))].map(cell).join(','));
  ST.all.forEach(r=>L.push([ST.names[r.id]||'Unnamed student',r.period||'',...TABKEYS.map(k=>Math.round(((r.time||{})[k]||0)/60))].map(cell).join(',')));
  const m=$('#csvmsg');try{const d=await window.__LC.use('downloads');if(!d)throw 0;await d.save({filename:'mousetrap-trial-feedback.csv',data:L.join('\n')});if(m)m.textContent=''}catch(e){if(m)m.textContent='Download didn’t start.'}}

document.addEventListener('change',e=>{if(e.target.id!=='trialmode'||!ST.db)return;const v=e.target.checked,m=$('#trialmsg');
  ST.db.doc('config/settings').set({minRuns:CFG.minRuns,trial:v,updated:Date.now()}).then(()=>{CFG.trial=v;if(m)m.textContent=v?'On.':'Off.'}).catch(()=>{e.target.checked=!v;if(m)m.textContent='That didn’t save. Try again.'})});


/* question catalog for the class sheet sync */
window.__MTQ=()=>{const L=[],sec=n=>+n===0?'Start here':'Lab '+n,K={mc:'Multiple choice',write:'Written',num:'Calculation',design:'Design'};
  for(const n in RC)(RC[n]||[]).forEach(q=>L.push({id:q.id,sec:sec(n),kind:'Reading check',text:q.text,opts:q.opts,ans:q.ans}));
  for(const n in QS){const Q=QS[n];if(!Q)continue;const po=Q.preds&&Q.preds.opts?Object.fromEntries(Q.preds.opts):{};
    if(Q.preds&&Q.preds.items)Q.preds.items.forEach(q=>L.push({id:q.id,sec:sec(n),kind:'Prediction',text:q.text,popts:po}));
    (Q.qs||[]).forEach(q=>L.push({id:q.id,sec:sec(n),kind:K[q.type]||q.type,text:q.text,opts:q.opts,ans:q.ans,tol:q.tol,lvl:q.hon?'Honors':q.std?'Standard':'All'}));
    (Q.hq||[]).forEach(q=>L.push({id:q.id,sec:sec(n),kind:'Honors math',text:q.text,ans:q.ans,tol:q.tol,lvl:'Honors'}))}
  L.push({id:'5just',sec:'Real car',kind:'Final justification',text:'Justify your final design with your data.',lvl:'Honors'});return L};

}
