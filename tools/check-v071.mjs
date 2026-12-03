import assert from 'node:assert/strict';
import {createWorld} from '../src/world/world.js';
import {parkAt} from '../src/world/town.js';
import {buildChunk} from '../src/world/chunk.js';
import {GROUND_COLS,GROUND_HALF_D,GROUND_ROW_STEP,TREE_STRIDE} from '../src/world/config.js';
const w=createWorld(),{layout,track,terrain}=w;layout.ensure(25000);
for(const name of ['ĐÀ NẴNG']){
 const s=layout.segments.find(x=>x.town?.name===name),p=terrain.features(s).plan;
 const out={color:[0,0,0],w:[0,0,0,0],e:[0,0,0,0],f:[0,0]};
 assert.ok(p.houses.length>500,`${name} missing houses`);
 let grass=[0,0],roads=0;
 for(let z=s.z0+10;z<s.z1-10;z+=10)for(let d=-45;d<=45;d+=2){if(!parkAt(p,d,z,1))continue;const x=track.X(z)+d;terrain.materialAt(x,z,terrain.height(x,z),1,d,terrain.biomeAt(z),out);if(out.park&&out.w[0]*(1-out.e[2])>.65)grass[d>0?1:0]++;assert.ok(Math.abs(d)>11);}
 assert.ok(grass[0]>100&&grass[1]>100,`${name} ${grass}`);
 for(const street of p.streets){const z=(street.z0+street.z1)/2,d=street.d,x=track.X(z)+d;assert.ok(!parkAt(p,d,z));terrain.materialAt(x,z,terrain.height(x,z),1,d,terrain.biomeAt(z),out);assert.ok(out.w[0]<.001);roads++;}
 console.log(name,'park grass left/right',grass,'street centres without grass',roads,'houses',p.houses.length);
 const chunk=buildChunk(w,Math.floor((s.zc+260)/200));let trees=[0,0],turf=[0,0];
 for(const cell of chunk.trees.cells)for(let type=2;type<=3;type++){const start=cell.ranges[type*2],count=cell.ranges[type*2+1];for(let i=start;i<start+count;i++){const [x,y,lz]=chunk.trees.data.subarray(i*TREE_STRIDE,i*TREE_STRIDE+3),z=lz+chunk.z0,d=x-track.X(z);if(Math.abs(d)<45&&parkAt(p,d,z,1)){assert.equal(terrain.waterLevelAt(x,z),null);trees[d>0?1:0]++;}}}
 for(let i=0;i<chunk.ground.data.length;i+=4){const j=i/4,z=chunk.z0+Math.floor(j/GROUND_COLS)*GROUND_ROW_STEP,d=j%GROUND_COLS-GROUND_HALF_D;if(Math.abs(d)<45&&parkAt(p,d,z,1)&&chunk.ground.data[i+2]>.65){turf[d>0?1:0]++;assert.equal(Math.floor(chunk.ground.data[i+3]),1);}}
 assert.ok(trees[0]>0&&trees[1]>0,`${name}: ${trees}`);assert.ok(turf[0]>100&&turf[1]>100,`${name}: ${turf}`);console.log(name,'streamed native park trees left/right',trees,'grass grid cells',turf);
}
assert.equal(layout.segments.filter(s=>s.town&&s.z0<layout.segments.find(s=>s.town?.name==='HUẾ').z1).length,9);console.log('Route unchanged: 9 stations.');
