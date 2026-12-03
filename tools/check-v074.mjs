import assert from 'node:assert/strict';
import {createWorld} from '../src/world/world.js';
import {createService} from '../src/world/service.js';
import {parkAt} from '../src/world/town.js';
import {roadCells,ROAD_CLEAR} from '../src/world/urban-roads.js';
import {langCoClearance,afterLangCo,weatherTarget,moonTarget} from '../src/world/route-weather.js';
const world=createWorld(), service=createService(world,185), {track,terrain}=world;
assert.equal(service.stations.length,9);
let lanes=0, cells=0;
for(const st of service.stations){
 const p=terrain.features(st.segment).plan;
 assert.equal(p.urban,['ĐÀ NẴNG','HUẾ'].includes(st.name));
 const crossing=p.lanes.filter(l=>l.crossing);assert.equal(crossing.length,1,st.name);
 for(const l of p.lanes){
   const hits=p.streets.filter(s=>s.z0<=l.z&&l.z<=s.z1);
   assert.ok(hits.some(s=>s.d===l.d0));assert.ok(hits.some(s=>s.d===l.d1));
   if(!l.crossing)assert.ok(l.d0*l.d1>0);
   lanes++;
 }
 for(const c of roadCells(p)){assert.ok(c.b<=-ROAD_CLEAR||c.a>=ROAD_CLEAR);cells++;}
 if(st.name==='ĐÀ NẴNG')for(const sign of [-1,1]){
   const g=p.greens.find(g=>g.kind==='linear'&&Math.sign(g.d0)===sign);
   const d=(g.d0+g.d1)/2;
   const count=Array.from({length:100},(_,i)=>g.z0+(i+1)*(g.z1-g.z0)/101).filter(z=>parkAt(p,d,z)).length;
   assert.ok(count>60,`railside park ${sign} retained`);
 }
}
const cutoff=langCoClearance(service,track,185),lc=service.stations.find(s=>s.name==='LĂNG CÔ');
assert.ok(cutoff>lc.stop);
assert.equal(afterLangCo(cutoff-1,cutoff),false);assert.equal(afterLangCo(cutoff,cutoff),true);
assert.equal(weatherTarget('auto',1,false),1);assert.equal(weatherTarget('auto',1,true),0);
assert.equal(weatherTarget('storm',1,true),1);assert.equal(weatherTarget('rain',1,true),.65);
assert.equal(moonTarget(1,false,'auto',0),0);assert.equal(moonTarget(1,true,'auto',0),1);assert.equal(moonTarget(1,true,'storm',1),0);assert.equal(moonTarget(.1,true,'auto',0),0);
// Verify the weather transition using the same rates as the live weather state.
let rain=1,moon=0;for(let i=0;i<600;i++){rain+=(weatherTarget('auto',1,true)-rain)*(1-Math.exp(-.02*.9));moon+=(moonTarget(1,true,'auto',rain)-moon)*(1-Math.exp(-.02*.65));}
assert.ok(rain<.001&&moon>.99);
console.log(`PASS: ${lanes} connected cross streets, ${cells} road cells outside the railway; 9 stations; moon cue after tail clears Lăng Cô; manual weather override.`);
