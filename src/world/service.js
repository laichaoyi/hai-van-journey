// Scenic service; speeds and dwell are gameplay values, not an official railway timetable.
export function createService(world, trainLength) {
 const {layout,track}=world;layout.ensure(25000);
 const stations=layout.segments.filter(s=>s.type==='town'&&s.town.name!=='GA KỸ THUẬT').map(s=>({...s.town,segment:s,stop:track.sOfZ(s.zc)+trainLength/2}));
 let index=0, remaining=0, legStart=0, phase='running', lastS=null;
 const reset=s=>{index=stations.findIndex(st=>st.stop>=s-1);if(index<0)index=stations.length-1;remaining=0;legStart=s;phase=s>stations.at(-1).stop+1?'arrived':'running';lastS=s;};
 const advance=(s,v,dt,throttle=0)=>{
  if(lastS===null||Math.abs(s-lastS)>80)reset(s);
  const st=stations[index];
  if(phase==='arrived')return {s,v:0};
  if(phase==='dwell'){
   remaining=Math.max(0,remaining-dt);
   if(remaining===0){if(st.kind==='terminal')phase='arrived';else {index++;legStart=s;phase='running';}}
   lastS=s;return {s,v:0};
  }
  const distance=Math.max(0,st.stop-s),z=track.zOfS(s),seg=layout.segmentAt(z);
  const speedLimit=t=>t==='town'?40/3.6:['pine','tunnel','viaduct','lake'].includes(t)?55/3.6:90/3.6;
  let limit=speedLimit(seg.type);
  for(const next of layout.inRange(z,z+650)) if(next.z0>z)limit=Math.min(limit,Math.sqrt(speedLimit(next.type)**2+2*.55*(track.sOfZ(next.z0)-s)));
  if(throttle<0)limit=0;
  const target=Math.min(limit,Math.sqrt(2*.55*distance));
  const nv=Math.max(0,v+Math.max(-.75*dt,Math.min(.48*dt,target-v)));
  const ds=(v+nv)*.5*dt;
  if(distance<=.15||ds>=distance){s=st.stop;phase='dwell';remaining=st.dwell;lastS=s;return {s,v:0};}
  s+=ds;lastS=s;return {s,v:nv};
 };
 return {stations,reset,advance,get status(){return {name:stations[index]?.name,phase,remaining,stop:stations[index]?.stop,progress:phase==='running'?Math.max(0,Math.min(1,1-(stations[index].stop-(lastS??legStart))/Math.max(1,stations[index].stop-legStart))):1};}};
}
