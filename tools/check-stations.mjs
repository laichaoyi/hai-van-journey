import assert from 'node:assert/strict';
import { buildStation } from '../src/structures/station.js';
import { planTown } from '../src/world/town.js';
const helpers={track:{X:()=>0,Y:()=>0},terrain:{height:()=>-0.5},horizonTan:()=>0};
for(const name of ['LĂNG CÔ','ĐÀ NẴNG','HUẾ']) for(const side of [-1,1]){
 const plan=planTown({seed:12,side,town:{name,z:1000}}),parts=[],pools=[];
 for(const _ of buildStation({helpers,materials:{built:{},signMaterials:[{}]},signs:[{draw:n=>assert.equal(n,name)}]},plan,1000,(geometry,mat,z,options)=>parts.push({geometry,options}),pools,0)){}
 for(const {geometry:g,options} of parts){assert.ok(g.attributes.position.count>0,options.name);for(const a of Object.values(g.attributes)){assert.equal(a.count,g.attributes.position.count);assert.ok(a.array.every(Number.isFinite),options.name);}assert.ok(g.index.array.every(x=>x<g.attributes.position.count),options.name);}
 const house=parts.find(p=>p.options.name==='station-house').geometry;house.computeBoundingBox();const b=house.boundingBox;assert.ok(b.max.y>(name==='ĐÀ NẴNG'?10:4));console.log(name,side,house.index.count/3,'house triangles; all',parts.length,'meshes OK');
}
