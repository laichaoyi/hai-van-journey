import assert from 'node:assert/strict';
import {createWorld} from '../src/world/world.js';
import {createService} from '../src/world/service.js';
import {buildWater} from '../src/world/chunk.js';
import {buildWaterGeometry} from '../src/water/geometry.js';
const world=createWorld(), {track,layout,terrain}=world;
const length=177.6, service=createService(world,length);
let s=service.stations[0].stop, v=0, max=0, seen=[],last='';
const startZ=track.zOfS(s);
assert.equal(layout.segmentAt(startZ).town.name,'ĐÀ NẴNG');
assert.ok(Math.abs(track.zOfS(s-length/2)-service.stations[0].z)<.01);
for(let i=0;i<120000;i++){
 const move=service.advance(s,v,.05);s=move.s;v=move.v;max=Math.max(max,v);const st=service.status;
 if(st.phase==='dwell'&&st.name!==last){assert.equal(v,0);assert.ok(Math.abs(s-st.stop)<.001);seen.push(st.name);last=st.name;}
 if(st.phase==='arrived')break;
}
assert.deepEqual(seen,['ĐÀ NẴNG','THANH KHÊ','KIM LIÊN','LĂNG CÔ','THỪA LƯU','CẦU HAI','TRUỒI','HƯƠNG THỦY','HUẾ']);assert.equal(service.status.phase,'arrived');assert.equal(max,25);
console.log('Service: all 9 stops, starting at',startZ.toFixed(2),'max km/h',max*3.6);
for(const seg of layout.segments.filter(s=>s.type==='lake'&&s.lake.kind!=='lake')){
 const f=terrain.features(seg);
 for(let z=seg.z0;z<=seg.z1;z+=5)for(const d of [-10,-3,0,3,10]){
  assert.equal(terrain.waterLevelAt(track.X(z)+d,z),null);
  assert.ok(f.level<track.Y(z)-.78 || Math.abs(z-f.cz)>f.rz*1.5);
 }
 const raw=buildWater(world,seg.index);
 const gen=buildWaterGeometry(world,raw);let next; do{next=gen.next()}while(!next.done);const m=next.value;
 assert.ok(m.indices.length>0);
 let min=Infinity, wet=0;
 for(const i of m.indices){ const x=m.position[3*i],z=m.position[3*i+2]+raw.zRef; const d=Math.abs(x-track.X(z));min=Math.min(min,d);assert.ok(d>=11.95,`${seg.lake.kind}: rail clearance ${d}`);assert.ok(Number.isFinite(m.water[i*4]));if(m.water[i*4]>.35){assert.ok(terrain.lakeAllowed(f,x,z));wet++;}}
 assert.ok(wet>0);console.log(seg.lake.kind, 'triangles',m.indices.length/3,'minimum rail clearance',min.toFixed(2),'m');
 if(seg.lake.kind==='haivan'){assert.ok(terrain.height(track.X(seg.zc)-300,seg.zc)>150);assert.ok(terrain.height(track.X(seg.zc)+350,seg.zc)<f.level);}
}
