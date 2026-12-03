// CPU regression for the actual lineside add/update/packing logic. Rendering
// dependencies are mocked so this runs before npm install, without a GPU.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const source = readFileSync(new URL('../src/structures/lineside.js', import.meta.url), 'utf8');
const moduleBody = source.slice(source.indexOf('export function createLineside')).replace('export function', 'function');
class Vector3 { constructor(x=0,y=0,z=0){Object.assign(this,{x,y,z});} copy(v){Object.assign(this,v);return this;} }
class Geometry { setAttribute(){} setIndex(){} }
class Attribute { constructor(array){this.array=array;} }
class Mesh { constructor(){this.userData={};} }
const THREE={Vector3,InstancedBufferGeometry:Geometry,Float32BufferAttribute:Attribute,InstancedBufferAttribute:Attribute,Mesh};
const calls=[];
const dummy=()=>({});
const mocks={THREE,hashFloat:()=>1,terrainSampler:()=>({}),instancedPrefab:(g,m,capacity,{name})=>({name,userData:{capacity}}),fillInstances:(mesh,list,n)=>{assert.equal(list.length,n);calls.push(mesh.name);},strawMaterial:dummy,gritMaterial:dummy};
for(const name of ['poleGeometry','fencePostGeometry','fenceRailGeometry','milepostGeometry','baleGeometry','toeGeometry','gritGeometry','wallGeometry','wallFarGeometry'])mocks[name]=dummy;
const create=vm.runInNewContext(moduleBody+'\ncreateLineside;',mocks);
for(const count of [6,9,12]){
 calls.length=0;
 const lineside=create({ctx:{scene:{add(){}},origin:{anchor(){}}},helpers:{track:{},terrain:{}},materials:{builtInst:{},wire:{}}},Array.from({length:count},dummy));
 const frame={dt:0,jumped:true,cameraTrue:new Vector3(0,0,0)};
 lineside.add({index:0,z0:0,ground:{}});
 lineside.add({index:1,z0:200,ground:{}});
 lineside.update(frame); // same urgent packing path as step(0) during boot
 for(let i=0;i<count;i++){assert.ok(calls.includes(`farm-${i}-near`));assert.ok(calls.includes(`farm-${i}-far`));}
 lineside.remove(0);lineside.update(frame);
 lineside.add({index:2,z0:400,ground:{}});lineside.update(frame);
 console.log(`${count} house prefabs: chunk add/remove + urgent packing OK`);
}
