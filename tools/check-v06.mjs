import assert from 'node:assert/strict';
import {createWorld} from '../src/world/world.js';
import {createService} from '../src/world/service.js';
import {START_Z} from '../src/world/config.js';
const world=createWorld(),service=createService(world,177.6);let s=world.track.sOfZ(START_Z),v=0,max=0,last='',seen=[];
for(let i=0;i<120000;i++){
 const move=service.advance(s,v,.05);s=move.s;v=move.v;max=Math.max(max,v);assert.ok(v<=25.001);const st=service.status;
 if(st.phase==='dwell'&&st.name!==last){assert.equal(v,0);assert.ok(Math.abs(s-st.stop)<.001);seen.push([st.name,st.remaining]);last=st.name;}
 if(st.phase==='arrived')break;
}
assert.deepEqual(seen.map(x=>x[0]),['ĐÀ NẴNG','THANH KHÊ','KIM LIÊN','LĂNG CÔ','THỪA LƯU','CẦU HAI','TRUỒI','HƯƠNG THỦY','HUẾ']);assert.equal(service.status.phase,'arrived');assert.equal(max,25);console.log('Stops and dwell seconds:',seen,'max km/h:',max*3.6);
for(const st of [service.stations[0],service.stations.at(-1)]){const p=world.terrain.features(st.segment).plan;assert.ok(p.urban&&p.houses.length>400);console.log(p.name,p.houses.length,'houses',p.station.building.variant);}
