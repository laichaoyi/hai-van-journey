import assert from 'node:assert/strict';
import { buildSaloon } from '../src/train/saloon.js';
import { buildDieselCab } from '../src/train/diesel-cab.js';
import { SE_INTERIORS, INTERIOR_SHOTS, CONSIST } from '../src/train/consist.js';
import { buildLoco } from '../src/train/loco.js';
const mats = {saloon:Object.fromEntries(['vn','vnFloor','vnStone','vnCane','vnFabric','vnLight'].map(k=>[k,{name:k}])),shadowOnly:{name:'shadow'}};
function verify(g){
  const p=g.attributes.position;
  assert.ok(p.count>0);assert.ok(g.index.count>0);
  for(const attr of Object.values(g.attributes)) {assert.equal(attr.count,p.count);for(const value of attr.array)assert.ok(Number.isFinite(value),'Nonfinite vertex attribute');}
  for(const idx of g.index.array)assert.ok(idx>=0&&idx<p.count,'Index out of range');
  return g.index.count/3;
}
assert.equal(new Set(Object.values(SE_INTERIORS)).size,3);
for(const k of Object.values(INTERIOR_SHOTS))assert.equal(CONSIST[k],'coach');
for(const kind of Object.keys(SE_INTERIORS)){
  const meshes=buildSaloon({}, {}, mats,kind);let tris=0;
  for(const mesh of meshes){assert.ok(mesh.material,mesh.name);tris+=verify(mesh.geometry);mesh.geometry.dispose();}
  console.log(`${kind}: ${meshes.length} meshes; ${tris} triangles; OK`);
}
const cab=buildDieselCab();console.log('Cab:',verify(cab),'triangles; OK');cab.dispose();
const fakeTextures={decals:{rects:{letterboard:[0,0,1,1],locoPlate:[0,0,1,1]}}};
const loco=buildLoco(fakeTextures);console.log('Locomotive:',verify(loco.body),'triangles; OK');
