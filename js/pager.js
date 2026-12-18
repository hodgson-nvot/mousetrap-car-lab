/* ===== Pager: splits each "Read and watch" step into short screens, one idea at a time ===== */
const Pager=(()=>{
const mem={};
function txtOf(sec){if(!sec||sec.hidden)return null;if(sec.id==='L0')return sec.querySelector('.learn > .txt');
  const stp=sec.querySelector('.stp[id$="-learn"]');if(!stp||stp.hidden||stp.closest('[hidden]'))return null;return stp.querySelector('.learn > .txt')}
function groups(txt){if(!txt._g){const g=[[]];[...txt.children].forEach(el=>{if(el.classList.contains('pgbar'))return;
    const brk=(el.tagName==='H3'&&g[g.length-1].some(x=>x.tagName==='H3'||x.tagName==='H2'))||el.classList.contains('math');
    if(brk&&g[g.length-1].length)g.push([]);g[g.length-1].push(el);if(el.classList.contains('math'))g.push([])});
    txt._g=g.filter(x=>x.length)}
  return txt._g}
function vis(gr){return gr.some(el=>!(el.matches('body:not(.lv-h) .hon')||el.matches('body.lv-h .std')))}
function list(txt){return groups(txt).filter(vis)}
function learnDone(sec){const b=sec.querySelectorAll('ol.steps:not(#instages) button');if(sec.id==='L0')return!!document.querySelector('#tabs a[data-n="0"].done');return b.length>1&&!b[1].disabled}
function title(gr){for(const el of gr){if(/^H[23]$/.test(el.tagName))return el.textContent;const h=el.querySelector&&el.querySelector('h3');if(h)return h.textContent}return''}
function info(sec){const txt=txtOf(sec);if(!txt)return null;const L=list(txt);if(L.length<2)return null;
  if(mem[sec.id]==null)mem[sec.id]=learnDone(sec)?L.length-1:0;const i=Math.min(mem[sec.id],L.length-1);
  return{i,n:L.length,nextTitle:L[i+1]?title(L[i+1]).replace(/^\d+\.\s*/,''):'',txt,L}}
function apply(sec,scroll){const I=info(sec);const scope=sec.id==='L0'?sec:sec.querySelector('.stp[id$="-learn"]');
  if(!I){if(scope)scope.classList.remove('pg-wait');return}
  const {i,n,txt,L}=I;txt.classList.add('paged');
  const on=new Set(L[i]);txt._g.forEach(gr=>gr.forEach(el=>el.classList.toggle('pg-on',on.has(el))));
  let bar=txt.querySelector('.pgbar');if(!bar){bar=document.createElement('div');bar.className='pgbar';txt.prepend(bar)}
  const h=`<span>${i+1} of ${n}</span><span class="pgd">${L.map((_,j)=>`<i class="${j<i?'d':j===i?'c':''}"></i>`).join('')}</span>`;if(bar._h!==h){bar.innerHTML=h;bar._h=h}
  scope.classList.toggle('pg-wait',i<n-1);
  if(sec.id==='L0'){const sb=[...document.querySelectorAll('#instages button')];const k=i-1;if(scroll&&k>=0&&k<sb.length&&sb[k].getAttribute('aria-current')!=='step')sb[k].click()}
  if(scroll){const top=txt.getBoundingClientRect().top+scrollY-90;if(Math.abs(scrollY-top)>40)scrollTo({top:Math.max(0,top),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}}
function step(sec,d){const I=info(sec);if(!I)return false;const j=I.i+d;if(j<0||j>=I.n)return false;mem[sec.id]=j;apply(sec,true);return true}
return{info,apply,next:s=>step(s,1),prev:s=>step(s,-1),reset:id=>{delete mem[id]}};
})();
