/* ===== Car3D: a real-time 3D TeacherGeek-style mousetrap car =====
   mount(el,{parts:Set, paint, cfg, auto, zoom}) -> {set(opts), roll(on), dispose()}
   parts: '0' chassis, '1' trap+lever, '2' drive wheels, '3' tires, 'k' front wheels+string, '4' stripe, '5' number, '6' flag
   cfg (mm/cm like the model): wheel mm, front mm, body cm, axle mm, lever cm, dist cm, tires bool */
const Car3D=(()=>{
if(!window.THREE)return{mount:()=>null,ok:false};
if(THREE.ColorManagement)THREE.ColorManagement.legacyMode=false;
const T=THREE,RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const KIT={wheel:86,front:86,body:27,axle:5,lever:28,dist:19,tires:false};
const S=0.1; /* 1 unit = 10 cm */
function mat(c,o={}){return new T.MeshStandardMaterial({color:c,roughness:o.r??.45,metalness:o.m??.05,...o.x})}
const BP=new T.LineBasicMaterial({color:0x4c9bff,transparent:true,opacity:.75});
function ghost(mesh){const g=new T.LineSegments(new T.EdgesGeometry(mesh.geometry,25),BP);g.position.copy(mesh.position);g.rotation.copy(mesh.rotation);g.scale.copy(mesh.scale);return g}
function build(o){const c={...KIT,...(o.cfg||{})},has=k=>!o.parts||o.parts.has(k),root=new T.Group(),paint=new T.Color(o.paint||'#ff3b44');
  const add=(mesh,k,parent=root)=>{if(has(k)){mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh)}else parent.add(ghost(mesh));return mesh};
  const L=c.body*S,R=c.wheel/20*S,Rf=c.front/20*S,ra=Math.max(c.axle,3)/20*S,W=1.0,trackW=W+.5;
  const yR=R,yF=Rf,railY=x=>yR+(yF-yR)*x/L;/* the rails run straight through both axle holes */
  /* chassis: two rails + cross members, sloped from rear to front axle height */
  const frameMat=mat(paint,{r:.32,m:.35});
  const len=Math.hypot(L,yF-yR)+.9,tilt=Math.atan2(yF-yR,L);
  const chassis=new T.Group();chassis.position.set(L/2,(yR+yF)/2,0);chassis.rotation.z=tilt;root.add(chassis);
  [-W/2,W/2].forEach(z=>{const m=new T.Mesh(new T.BoxGeometry(len,.13,.11),frameMat);m.position.z=z;add(m,'0',chassis)});
  const hl=Math.hypot(L,yF-yR)/2;[-hl+.22,0,hl-.22].forEach(x=>{const m=new T.Mesh(new T.BoxGeometry(.12,.08,W),frameMat);m.position.set(x,.1,0);add(m,'0',chassis)});
  if(has('4')){[-W/2,W/2].forEach(z=>{const s=new T.Mesh(new T.BoxGeometry(len*.96,.035,.115),mat(0xffffff,{r:.25}));s.position.set(0,.07,z);chassis.add(s)})}
  if(has('5')){const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d');x.fillStyle='#fff';x.beginPath();x.arc(64,64,60,0,7);x.fill();x.fillStyle='#111';x.font='bold 84px Sora,Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('7',64,70);
    const tex=new T.CanvasTexture(cv);[1,-1].forEach(sd=>{const d=new T.Mesh(new T.CircleGeometry(.13,32),new T.MeshStandardMaterial({map:tex,roughness:.5}));d.position.set(len*.28,.0,sd*(W/2+.058));d.rotation.y=sd>0?0:Math.PI;chassis.add(d)})}
  /* axles */
  const axleMat=mat(0xd9b57a,{r:.7});
  const rearAx=new T.Mesh(new T.CylinderGeometry(ra,ra,trackW+.2,20),axleMat);rearAx.rotation.x=Math.PI/2;rearAx.position.set(0,yR,0);add(rearAx,'2');
  const frontAx=new T.Mesh(new T.CylinderGeometry(.025,.025,trackW+.2,12),axleMat);frontAx.rotation.x=Math.PI/2;frontAx.position.set(L,yF,0);add(frontAx,'k');
  /* wheels */
  const wheels=[];
  function wheel(r,x,y,z,k,tire){const g=new T.Group();g.position.set(x,y,z);root.add(g);wheels.push(g);
    const disc=new T.Mesh(new T.CylinderGeometry(r,r,.09,64),mat(paint,{r:.28,m:.3}));disc.rotation.x=Math.PI/2;add(disc,k,g);
    const hub=new T.Mesh(new T.CylinderGeometry(r*.16,r*.16,.16,24),mat(0xe8ebf0,{r:.3,m:.6}));hub.rotation.x=Math.PI/2;add(hub,k,g);
    const rim=new T.Mesh(new T.TorusGeometry(r*.72,.012,8,64),mat(0x000000,{r:.6}));if(has(k))g.add(rim);
    for(let i=0;i<4;i++){const sp=new T.Mesh(new T.BoxGeometry(r*1.5,.02,.1),mat(0xffffff,{r:.5,x:{transparent:true,opacity:.25}}));sp.rotation.z=i*Math.PI/4;if(has(k))g.add(sp)}
    if(tire){const t=new T.Mesh(new T.TorusGeometry(r*.985,.05,14,80),mat(0x15171c,{r:.9}));add(t,'3',g)}
    return g}
  [-1,1].forEach(sd=>wheel(R,0,yR,sd*(trackW/2),'2',true));
  [-1,1].forEach(sd=>wheel(Rf,L,yF,sd*(trackW/2),'k',false));
  /* mousetrap: wooden base, spring coil, hammer, lever */
  const trap=new T.Group();const tx=Math.min(Math.max(c.dist*S,.5),L-.3);trap.position.set(tx,railY(tx)+.065+.06,0);trap.rotation.z=tilt;root.add(trap);
  const base=new T.Mesh(new T.BoxGeometry(1.0,.12,.46),mat(0xd8a862,{r:.8}));add(base,'1',trap);
  const coil=new T.Mesh(new T.TorusGeometry(.07,.018,8,24),mat(0xb7bec9,{r:.3,m:.8}));coil.position.set(-.05,.1,0);coil.rotation.y=Math.PI/2;add(coil,'1',trap);
  const levLen=c.lever*S,ang=Math.PI*.78;
  const lever=new T.Mesh(new T.CylinderGeometry(.03,.03,levLen,14),mat(0xeacb94,{r:.75}));
  const lp=new T.Group();lp.position.set(-.05,.12,0);trap.add(lp);lever.position.y=levLen/2;lp.rotation.z=ang-Math.PI/2+.0;add(lever,'1',lp);
  lp.rotation.z=.95;/* lever swung back toward the rear axle (wound) */
  /* string from lever tip to the drive axle */
  if(has('k')){const tip=new T.Vector3(0,levLen,0);lp.updateMatrixWorld(true);trap.updateMatrixWorld(true);root.updateMatrixWorld(true);const tw=lp.localToWorld(tip.clone());
    const pts=[tw,new T.Vector3((tw.x)/2,(tw.y+yR)/2+.05,0),new T.Vector3(0,yR+ra,0)];const cur=new T.CatmullRomCurve3(pts);
    const st=new T.Mesh(new T.TubeGeometry(cur,30,.008,6,false),mat(0xf4f1e8,{r:.9}));root.add(st)}
  /* finish flag */
  const flag=new T.Group();flag.visible=!o.noFlag;flag.position.set(L+.9,0,-1.3);root.add(flag);
  const pole=new T.Mesh(new T.CylinderGeometry(.025,.025,2.3,10),mat(0xc9ced8,{m:.7,r:.3}));pole.position.y=1.15;add(pole,'6',flag);
  const fc=document.createElement('canvas');fc.width=fc.height=64;const fx=fc.getContext('2d');for(let i=0;i<8;i++)for(let j=0;j<8;j++){fx.fillStyle=(i+j)%2?'#111':'#fff';fx.fillRect(i*8,j*8,8,8)}
  const fl=new T.Mesh(new T.PlaneGeometry(1.1,.75,8,1),new T.MeshStandardMaterial({map:new T.CanvasTexture(fc),side:T.DoubleSide,roughness:.8}));fl.position.set(.57,1.95,0);add(fl,'6',flag);
  root.position.x=-L/2;
  return{root,wheels,flagMesh:fl,size:{L,R}}}
function mount(el,o={}){if(!el)return null;
  let renderer;try{renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:false})}catch(e){return null}
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  el.appendChild(renderer.domElement);renderer.domElement.className='c3d';
  const scene=new T.Scene();const cam=new T.PerspectiveCamera(32,1,.1,100);
  scene.add(new T.HemisphereLight(0xdfe8ff,0x1a1410,.75));
  const key=new T.DirectionalLight(0xffffff,1.25);key.position.set(4,7,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-5});scene.add(key);
  const rim=new T.DirectionalLight(0xff6a5a,.55);rim.position.set(-5,3,-4);scene.add(rim);
  const fill=new T.DirectionalLight(0x6aa6ff,.35);fill.position.set(-3,2,6);scene.add(fill);
  const ground=new T.Mesh(new T.CircleGeometry(6,64),new T.ShadowMaterial({opacity:.45}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
  const disk=new T.Mesh(new T.RingGeometry(2.9,3.0,96),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.06}));disk.rotation.x=-Math.PI/2;disk.position.y=.002;scene.add(disk);
  let car=null,opts={...o},yaw=o.yaw??-.65,pitch=o.pitch??.28,dist=o.dist??7.2,drag=null,idle=0,rolling=false,disposed=false,vis=true,t0=performance.now();
  function rebuild(){if(car){scene.remove(car.root);car.root.traverse(m=>{if(m.geometry)m.geometry.dispose()})}car=build(opts);scene.add(car.root);if(o.dist==null)dist=Math.max(5.6,3.2+Math.max(car.size.L,car.size.R*2.2)*1.45)}
  function size(){const w=el.clientWidth||300,h=el.clientHeight||200;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  function frame(now){if(disposed)return;requestAnimationFrame(frame);if(!vis)return;const dt=Math.min(.05,(now-t0)/1000);t0=now;
    if(!drag&&opts.auto!==false&&!RM){idle+=dt;if(idle>1.2)yaw+=dt*.18}
    if(rolling&&car)car.wheels.forEach(w=>{w.rotation.z-=dt*6});
    if(car&&car.flagMesh&&!RM){const p=car.flagMesh.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,Math.sin(now/260+x*4)*.06*(x+.55))}p.needsUpdate=true}
    const cy=.55;cam.position.set(Math.sin(yaw)*Math.cos(pitch)*dist,cy+Math.sin(pitch)*dist,Math.cos(yaw)*Math.cos(pitch)*dist);cam.lookAt(0,cy,0);renderer.render(scene,cam)}
  const cv=renderer.domElement;cv.style.touchAction='pan-y';
  cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,yaw,pitch};cv.setPointerCapture(e.pointerId);idle=0});
  cv.addEventListener('pointermove',e=>{if(!drag)return;yaw=drag.yaw-(e.clientX-drag.x)*.008;pitch=Math.max(.02,Math.min(1.1,drag.pitch+(e.clientY-drag.y)*.005))});
  const up=()=>{drag=null;idle=0};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',e=>{if(!opts.zoom)return;e.preventDefault();dist=Math.max(4,Math.min(12,dist+e.deltaY*.005))},{passive:false});
  const ro=new ResizeObserver(size);ro.observe(el);
  const io=new IntersectionObserver(es=>{vis=es[0].isIntersecting});io.observe(el);
  rebuild();size();requestAnimationFrame(frame);
  return{set(n){const key=JSON.stringify([n.paint,[...(n.parts||[])].sort(),n.cfg]);if(key===this._k)return;this._k=key;Object.assign(opts,n);rebuild()},
    roll(v){rolling=v},spin(a){yaw+=a},
    dispose(){disposed=true;ro.disconnect();io.disconnect();renderer.dispose();cv.remove()}}}
return{mount,ok:true,KIT};
})();
