/* Mousetrap car physics engine (SI units) */
const MT=(()=>{
const g=9.81,H=0.035,TAU0=0.20,TAUK=0.30/Math.PI,EFF=0.8;
const FLOOR={tile:{n:"Hallway terrazzo",mu:[0.4,0.9],crr:[0.012,0.02]},gym:{n:'Gym floor',mu:[0.45,1.0],crr:[0.010,0.018]},carpet:{n:'Carpet',mu:[0.5,0.9],crr:[0.03,0.04]}};
const LUBE={dry:{n:'Dry',mu:0.35},wax:{n:'Wax (crayon)',mu:0.17},graphite:{n:'Graphite (pencil)',mu:0.12}};
const KIT={wheel:86,front:86,body:27,axle:5,lever:28,dist:19,string:47,tires:false,lube:'dry',mass:0,floor:'tile'};
const tau=th=>TAU0+TAUK*th;
const springE=(a,b)=>TAU0*(b-a)+TAUK*(b*b-a*a)/2; // energy released from angle b down to a
const wheelMass=dmm=>0.008*Math.pow(dmm/86,2);
// share of the car's weight resting on the drive (rear) axle; trap and lever sit at the spring position
function rearShare(c){const WB=(c.body||27)/100,D=c.dist/100,mw=wheelMass(c.wheel),mf=wheelMass(c.front||86),frame=0.016*((WB+0.03)/0.30),trap=0.04+0.004*(c.lever/100)/0.3,misc=0.049,add=(c.mass||0)/1000;
  const m=2*mw+2*mf+frame+trap+misc+add,tx=Math.min(WB,D+0.012);
  return Math.max(0.15,Math.min(0.9,(2*mw+(frame+misc+add)*0.5+trap*(WB-tx)/WB)/m))}
function sim(c,opt={}){
  const R=c.wheel/2000,r=c.axle/2000+0.0005,L=c.lever/100,D=c.dist/100,S=c.string/100,Rf=(c.front||86)/2000,rb=0.0025;
  const fl=FLOOR[c.floor]||FLOOR.tile,mu=LUBE[c.lube]?LUBE[c.lube].mu:0.35;
  const WB=(c.body||27)/100,mw=wheelMass(c.wheel),m=0.089+0.016*((WB+0.03)/0.30)+0.004*L/0.3+2*mw+2*wheelMass(c.front||86)+c.mass/1000;
  const Id=2*0.6*mw*R*R+2e-7,If=2*0.6*wheelMass(c.front||86)*Rf*Rf,fd=Math.min(0.92,Math.max(0.1,0.55*rearShare(c)/rearShare(KIT)));
  const musS=fl.mu[c.tires?1:0],musK=musS*0.9;
  const crr=fd*fl.crr[c.tires?1:0]+(1-fd)*fl.crr[0]+0.012;
  // geometry grid: phi from PI (set) to 0 (closed)
  const N=1800,ph=[],s=[],ds=[];
  for(let i=0;i<=N;i++){const p=Math.PI*(1-i/N),x=D+L*Math.cos(p),y=H+L*Math.sin(p);ph.push(p);s.push(Math.hypot(x,y))}
  for(let i=0;i<=N;i++){const a=Math.max(0,i-1),b=Math.min(N,i+1);ds.push((s[b]-s[a])/((b-a)*Math.PI/N))}
  const Etot=springE(0,Math.PI);
  const out={m,Etot,warn:[],R,r,fd};
  const w0=S-s[0];
  if(w0<0.02){out.fail='short';out.dist=0;out.t3=null;out.vmax=0;out.trace=[];out.E={used:0,left:Etot,slack:0,spin:0};return out}
  // start index: skip any slack dip (string loosens before it tightens)
  let i=0,slack=0;let mn=s[0];for(let k=1;k<=N;k++){if(s[k]<mn)mn=s[k];if(s[k]>=s[0]&&mn<s[0]-1e-4){i=k;break}if(s[k]>s[0]+1e-4&&mn>=s[0]-1e-4)break}
  if(i>0){slack=springE(ph[i],Math.PI);out.warn.push('slack')}
  let x=0,v=0,om=0,w=w0,t=0,attached=true,spinE=0,slipT=0,leftE=0,armDone=false,maxT=0,stallE=0;
  const dt=0.0005,trace=[],track=opt.track||3;let t3=null,vmax=0,lastRec=-1,tRel=null,tClose=null;
  while(t<60){
    let T=0;
    if(attached&&!armDone){T=EFF*tau(ph[i])/Math.max(ds[i],0.004);}
    if(T>maxT)maxT=T;
    const Nd=fd*m*g;
    const fres=crr*m*g+mu*(Nd+T)*rb/R+mu*(1-fd)*m*g*rb/Rf+0.5*1.2*1.0*0.006*v*v;
    const drive=T*r/R;
    const meff=m+Id/(R*R)+If/(Rf*Rf);
    let a,slipping=om*R>v+1e-4;
    if(!slipping){
      if(v<=1e-6&&drive<=fres){ // stuck
        if(attached&&!armDone&&t>0.05){leftE=springE(0,ph[i]);break}
        if(!attached||armDone)break;
        a=0;
      }else a=(drive-fres)/meff;
      const Ff=(T*r-Id*a/R)/R;
      if(Ff>musS*Nd){slipping=true}
      else{v=Math.max(0,v+a*dt);om=v/R}
    }
    if(slipping){
      const Ff=musK*Nd;
      const ac=(Ff-fres)/(m+If/(Rf*Rf));
      const al=(T*r-Ff*R)/Id;
      v=Math.max(0,v+ac*dt);om=om+al*dt;
      if(om*R<=v){om=v/R}
      spinE+=Ff*(om*R-v)*dt;slipT+=dt;
    }
    x+=v*dt;t+=dt;
    if(attached&&!armDone){
      const pay=om*r*dt;w-=pay;
      if(w<=0){attached=false;tRel=t;leftE=springE(0,ph[i]);}
      else{const tgt=S-w;while(i<N&&s[i]<tgt)i++;if(i>=N){armDone=true;tClose=t}}
    }
    if(v>vmax)vmax=v;
    if(t3===null&&x>=track)t3=t;
    if(t-lastRec>=0.02){trace.push([+t.toFixed(3),+x.toFixed(4),+v.toFixed(4),+ph[i].toFixed(4),slipping?1:0,attached&&!armDone?1:0]);lastRec=t}
    if((!attached||armDone)&&v<0.002&&om*R<0.002)break;
  }
  trace.push([+t.toFixed(3),+x.toFixed(4),0,+ph[i].toFixed(4),0,0]);
  const fric=Etot-slack-leftE-spinE;
  Object.assign(out,{dist:x,time:t,t3,vmax,trace,tRel,tClose,slipT,maxT,
    E:{total:Etot,slack,left:leftE,spin:spinE,loss:(Etot-slack-leftE)*(1-EFF),fric:Math.max(0,(Etot-slack-leftE)*EFF-spinE)},
    payout:s[N]-s[0],w0,released:!attached&&!armDone,armClosed:armDone});
  if(slipT>0.3)out.warn.push('spin');
  if(!attached&&!armDone&&leftE>0.10*Etot)out.warn.push("stringShort");
  if(armDone&&w>0.03)out.warn.push('stringLong');
  if(leftE>0.02*Etot&&attached&&!armDone)out.warn.push('stall');
  return out;
}
const need=c=>Math.hypot(c.dist/100+c.lever/100,H)*100;
return{sim,rearShare,KIT,FLOOR,LUBE,tau,springE,need,H,TAU0,TAUK};
})();
if(typeof module!=='undefined')module.exports=MT;
