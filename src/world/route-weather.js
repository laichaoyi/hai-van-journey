// Route-based weather cue, independent of camera and frame rate.
export function langCoClearance(service, track, trainLength) {
  const st=service.stations.find(s=>s.name==='LĂNG CÔ');
  if(!st)return Infinity;
  const plan=st.segment;
  // Lăng Cô uses the 200 m rural platform. Wait for the last coach to clear it.
  return track.sOfZ(plan.zc+100)+trainLength+10;
}
export function afterLangCo(sFront, clearance){return sFront>=clearance;}
export function weatherTarget(mode,t,after=false){
  if(mode==='clear')return 0;
  if(mode==='rain')return .65;
  if(mode==='storm')return 1;
  return after?0:Math.max(0,Math.min(1,(t-.80)/.18));
}
export function moonTarget(t,after,mode,rain){
  return after&&(mode==='auto'||mode==='clear')?Math.max(0,Math.min(1,(t-.88)/.12))*(1-Math.max(0,Math.min(1,rain))):0;
}
