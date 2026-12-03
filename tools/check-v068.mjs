import assert from 'node:assert/strict';
import {createWorld} from '../src/world/world.js';
import {roadQuads,roadCells} from '../src/world/urban-roads.js';
import {COLUMNS,buildChunk} from '../src/world/chunk.js';
const w=createWorld(),{track,terrain,layout}=w;layout.ensure(25000);
const dn=layout.segments.find(s=>s.town?.name==='ĐÀ NẴNG'),hue=layout.segments.find(s=>s.town?.name==='HUẾ');
const p=terrain.features(dn).plan;assert.ok(p.houses.length>2000);
for(let i=0;i<p.houses.length;i++)for(let j=0;j<i;j++){const a=p.houses[i],b=p.houses[j];assert.ok(Math.abs(a.d-b.d)>=a.hd+b.hd||Math.abs(a.z-b.z)>=a.hz+b.hz);}
let worst=-Infinity,samples=0;for(let z=dn.z0;z<=hue.z1;z+=2.5){if(terrain.lineStateAt(z).tunnel)continue;for(const d of [-3,-1.5,0,1.5,3]){const dy=terrain.height(track.X(z)+d,z)-track.Y(z);worst=Math.max(worst,dy);assert.ok(dy<-.74,`${z} ${d} ${dy}`);samples++;}}
console.log('Rail clearance',samples,'samples, highest ground relative to rail',worst.toFixed(3));
for(const seg of layout.segments.filter(s=>s.type==='town'&&s.z0<=hue.z0)){
 const plan=terrain.features(seg).plan;let n=0,min=Infinity;
 for(const q of roadQuads(plan,track,terrain)){n++;for(const [x,y,z] of q.points){assert.ok(Number.isFinite(y));min=Math.min(min,Math.abs(x-track.X(z)));}}
 assert.ok(n>0&&min>=9.58);console.log(plan.name,'road polygons',n,'closest to track',min.toFixed(2));
}
const out={color:[0,0,0],w:[0,0,0,0],e:[0,0,0,0],f:[0,0]};let plots=0;
for(let z=dn.zc-500;z<=dn.zc+500;z+=25)for(let d=-300;d<=300;d+=15){const x=track.X(z)+d,y=terrain.height(x,z);terrain.materialAt(x,z,y,1,d,terrain.biomeAt(z),out);assert.ok(out.w[0]<.001&&out.w[1]<.001);plots++;}
console.log('City',p.houses.length,'houses, no overlaps;',plots,'paved/grass-mask samples');
const data=buildChunk(w,Math.floor(dn.zc/200));const g=data.terrain.position;let count=0;for(let i=0;i<g.length;i+=3){const z=g[i+2]+data.z0,d=g[i]-track.X(z);if(Math.abs(d)<3.01){assert.ok(g[i+1]<track.Y(z)-.74);count++;}}console.log('Actual terrain mesh rail corridor:',count,'vertices checked');
