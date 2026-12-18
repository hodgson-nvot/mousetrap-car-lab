/* welcome screen: a spinning 3D car behind the sign-in */
document.addEventListener('DOMContentLoaded',()=>{const w=document.getElementById('wcar'),wl=document.getElementById('welcome');if(!w)return;let h=null;
  const all=new Set(['0','1','2','3','k','4','5','6']);
  function on(){if(wl.hidden){if(h){h.dispose();h=null}return}if(!h){h=(typeof Car3D!=='undefined')&&Car3D.ok?Car3D.mount(w,{parts:all,paint:'#ff3b44',yaw:-.8,pitch:.22}):null;if(!h&&!w.firstChild)w.innerHTML=ART.car(all,'#ff3b44',{cls:'big'})}}
  new MutationObserver(on).observe(wl,{attributes:true,attributeFilter:['hidden']});on()});
