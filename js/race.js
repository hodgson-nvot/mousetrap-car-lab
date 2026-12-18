/* ===== Design codes and lane races (student "Race a friend" and the teacher's Class Grand Prix) ===== */
const Race=(()=>{
const KEYS=['wheel','front','body','axle','lever','dist','string','tires','mass'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function encode(c){c={...MT.KIT,...c};return 'MT-'+KEYS.map(k=>k==='tires'?(c.tires?1:0):+(+c[k]).toFixed(1)).join('-')}
function decode(s){const m=String(s||'').trim().toUpperCase().replace(/^MT-?/,'').split(/[-\s]+/).map(Number);if(m.length!==KEYS.length||m.some(x=>!isFinite(x)))return null;
  const c={...MT.KIT};KEYS.forEach((k,i)=>c[k]=k==='tires'?!!m[i]:m[i]);
  const lim={wheel:[25,300],front:[25,300],body:[10,100],axle:[3,50],lever:[5,60],dist:[3,95.5],string:[10,200],mass:[0,500]};for(const k in lim)if(c[k]<lim[k][0]||c[k]>lim[k][1])return null;return c}
function run(c,track=3){const r=MT.sim({...MT.KIT,...c},{track});return{dist:r.dist||0,t3:r.t3,time:r.time,trace:r.trace||[],warn:r.warn||[]}}
function xAt(tr,t){if(!tr.length)return 0;if(t>=tr[tr.length-1][0])return tr[tr.length-1][1];let lo=0,hi=tr.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(tr[m][0]<=t)lo=m;else hi=m}const a=tr[lo],b=tr[hi];return a[1]+(b[1]-a[1])*((t-a[0])/((b[0]-a[0])||1))}
const CARSVG=c=>`<svg viewBox="0 0 120 54" aria-hidden="true"><ellipse cx="60" cy="50" rx="52" ry="4" fill="#000" opacity=".45"/><rect x="18" y="30" width="80" height="6" rx="3" fill="${c}"/><rect x="50" y="22" width="24" height="9" rx="2" fill="#d9a862"/><path d="M56 23 L102 6" stroke="#ecd09b" stroke-width="3" stroke-linecap="round"/><circle cx="28" cy="36" r="15" fill="${c}" stroke="#15171c" stroke-width="3"/><circle cx="28" cy="36" r="3" fill="#e3e6ec"/><circle cx="96" cy="42" r="9" fill="${c}"/><circle cx="96" cy="42" r="2" fill="#e3e6ec"/></svg>`;
/* entries: [{name,color,cfg,sub}] mode: 'far'|'sprint' */
function mount(el,entries,mode='far',opt={}){const track=opt.track||3;
  const res=entries.map(e=>({...e,...run(e.cfg,track)}));
  const maxX=mode==='far'?Math.max(1,...res.map(r=>r.dist))*1.06:track*1.12;
  const maxT=mode==='far'?Math.max(...res.map(r=>r.time||0)):Math.max(...res.map(r=>r.t3||r.time||0));
  const rank=[...res].sort((a,b)=>mode==='far'?b.dist-a.dist:((a.t3??1e9)-(b.t3??1e9)));
  const ticks=[];const step=maxX>12?2:maxX>6?1:.5;for(let x=0;x<=maxX;x+=step)ticks.push(x);
  el.innerHTML=`<div class="race ${mode}"><div class="rhead"><div class="clock"><b id="rclk">0.00</b><span>s</span></div><div class="rbtns"><button class="b3 go" id="rgo">${opt.label||'Start the race'}</button></div></div>
   <div class="lanes">${res.map((r,i)=>`<div class="rl" style="--c:${esc(r.color)}"><div class="lname"><b>${esc(r.name)}</b><span>${esc(r.sub||'')}</span></div><div class="ltrack"><div class="lgrid">${ticks.map(x=>`<i style="left:${100*x/maxX}%"><em>${x} m</em></i>`).join('')}${mode==='sprint'?`<i class="fin" style="left:${100*track/maxX}%"><em>${track} m</em></i>`:''}</div><div class="lcar" data-i="${i}">${CARSVG(r.color)}</div><div class="lres" data-r="${i}"></div></div></div>`).join('')}</div>
   <ol class="podium" hidden>${rank.map((r,i)=>`<li class="p${i+1}" style="--c:${esc(r.color)}"><span class="pos">${i+1}</span><b>${esc(r.name)}</b><em>${mode==='far'?r.dist.toFixed(2)+' m':(r.t3!=null?r.t3.toFixed(2)+' s':'didn’t finish')}</em></li>`).join('')}</ol></div>`;
  const cars=[...el.querySelectorAll('.lcar')],clk=el.querySelector('#rclk');let raf=0;
  function place(t){cars.forEach((c,i)=>{const x=Math.min(xAt(res[i].trace,t),maxX);c.style.left=(100*x/maxX)+'%'});clk.textContent=t.toFixed(2)}
  function finish(){el.querySelectorAll('.lres').forEach(d=>{const r=res[+d.dataset.r];d.textContent=mode==='far'?r.dist.toFixed(2)+' m':(r.t3!=null?r.t3.toFixed(2)+' s':'—')});const p=el.querySelector('.podium');p.hidden=false;opt.onDone&&opt.onDone(rank)}
  function go(){cancelAnimationFrame(raf);el.querySelector('.podium').hidden=true;el.querySelectorAll('.lres').forEach(d=>d.textContent='');const t0=performance.now(),sp=opt.speed||1;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){place(maxT);finish();return}
    (function f(now){const t=(now-t0)/1000*sp;place(Math.min(t,maxT));if(t<maxT)raf=requestAnimationFrame(f);else finish()})(t0)}
  el.querySelector('#rgo').addEventListener('click',go);place(0);
  return{go,rank,res}}
return{encode,decode,mount,run};
})();
