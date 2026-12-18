/* ===== Game layer: XP, levels, streak, badges (all derived from saved work) ===== */
const G=(()=>{
const LEVELS=[[0,'Rookie'],[100,'Garage helper'],[250,'Pit crew'],[450,'Mechanic'],[700,'Test driver'],[1000,'Engineer'],[1400,'Racer'],[1900,'Crew chief'],[2500,'Champion']];
const isRC=id=>/^\dr\d?$/.test(id);
function stats(d,T){const a=d.answers||{},runs=Array.isArray(d.runs)?d.runs:[],log=Array.isArray(d.log)?d.log:[],k=d.kit||{};
  let xp=0,rcFirst=0,rcOk=0,pred=0,predOk=0,written=0;const days=new Set();
  const day=t=>{if(t){const x=new Date(t);days.add(x.getFullYear()+'-'+(x.getMonth()+1)+'-'+x.getDate())}};
  for(const id in a){const v=a[id];if(!v||typeof v!=='object')continue;day(v.at);day(v.ran);
    if(isRC(id)){if(v.ok){rcOk++;if(v.tries===1){rcFirst++;xp+=15}else xp+=8}}
    else if('res' in v||'ran' in v){pred++;xp+=5;if(v.ok){predOk++;xp+=10}if(v.expl)xp+=10}
    else if(v.v!=null&&!/learn$/.test(id)){written++;xp+=10}}
  if(k.guess){xp+=10;day(k.guess.at)}if(k.model){xp+=10;day(k.model.at)}if(k.tested)xp+=20;if(k.refl){xp+=20;day(k.refl.at)}
  runs.forEach(r=>{xp+=5;if(r.refl)xp+=5;day(r.at)});
  let trials=0;log.forEach(v=>{if(v.src!=='kit')xp+=25;day(v.at);(v.tr||[]).forEach(t=>{if(t&&t.d!=null){trials++;xp+=5}})});
  const done=T?T.filter(t=>t.done).length:0;xp+=50*done;
  const ds=runs.map(r=>r.res&&r.res.d).filter(x=>x>0),ts=runs.map(r=>r.res&&r.res.t).filter(x=>x>0);
  const real=[];log.forEach(v=>(v.tr||[]).forEach(t=>{if(t&&t.d!=null)real.push(+t.d)}));
  let streak=0;const now=new Date();for(let i=0;i<400;i++){const x=new Date(now);x.setDate(now.getDate()-i);const key=x.getFullYear()+'-'+(x.getMonth()+1)+'-'+x.getDate();if(days.has(key))streak++;else if(i>0)break}
  let li=0;LEVELS.forEach((l,i)=>{if(xp>=l[0])li=i});const nextAt=LEVELS[li+1]?LEVELS[li+1][0]:null;
  return{xp,level:li+1,title:LEVELS[li][1],from:LEVELS[li][0],nextAt,nextTitle:LEVELS[li+1]?LEVELS[li+1][1]:null,streak,rcFirst,rcOk,pred,predOk,written,
    runs:runs.length,best:ds.length?Math.max(...ds):null,fast:ts.length?Math.min(...ts):null,trials,realBest:real.length?Math.max(...real):null,done,runsArr:runs,ch:d.challenge||'',time:d.time||{}}}
const BADGES=[
 ['first','First call','Make your first prediction',s=>s.pred>=1,'bolt'],
 ['reader','Sharp reader','5 reading checks right on the first try',s=>s.rcFirst>=5,'book'],
 ['oracle','Fortune teller','10 predictions the model agreed with',s=>s.predOk>=10,'eye'],
 ['lab1','Lever pro','Finish Lab 1',(s,T)=>tdone(T,'1'),'1'],
 ['lab2','Gearhead','Finish Lab 2',(s,T)=>tdone(T,'2'),'2'],
 ['lab3','Grip master','Finish Lab 3',(s,T)=>tdone(T,'3'),'3'],
 ['kit','Kit builder','Predict and test the kit car',(s,T)=>tdone(T,'k'),'k'],
 ['laps10','Ten laps','Race 10 designs in the Studio',s=>s.runs>=10,'route'],
 ['far','Long haul','Model a car that goes 10 m or more',s=>s.best>=10,'flag'],
 ['fast','Quick draw','Model a 3 m time under 3 seconds',s=>s.fast!=null&&s.fast<3,'timer'],
 ['data','Data driven','Log 9 hallway trials',s=>s.trials>=9,'5'],
 ['finish','Finisher','Complete every section',(s,T)=>T&&T.every(t=>t.done),'6']];
const tdone=(T,n)=>!!(T&&T.find(t=>t.n===n&&t.done));
const earned=(s,T)=>BADGES.filter(b=>b[3](s,T)).map(b=>b[0]);
return{stats,BADGES,earned,LEVELS};
})();
