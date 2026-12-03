import assert from 'node:assert/strict';
import {createWorld} from '../src/world/world.js';
import {houseHeading,roadHeading,railFacing} from '../src/world/building-heading.js';
const {layout,terrain,track}=createWorld(); layout.ensure(25000);
let count=0, maxError=0;
for(const seg of layout.segments.filter(s=>s.town).slice(0,9)){
 const p=terrain.features(seg).plan;
 for(const h of p.houses){
  const yaw=houseHeading(track,p,h),heading=roadHeading(track,h.z);
  // Front is perpendicular to the street; the facade lies along its tangent.
  const err=Math.abs(Math.cos(yaw-heading));
  assert.ok(err<1e-10,`${p.name} ${h.z}: ${err}`);
  assert.ok(Number.isFinite(yaw));
  if(h.streetD!==undefined)assert.ok(Math.sign(Math.sin(yaw-heading))===-Math.sign(h.d-h.streetD));
  maxError=Math.max(maxError,err); count++;
 }
 console.log(p.name,p.houses.length,'aligned houses');
}
for(const slope of [-1,-.5,0,.5,1])for(const d of [-30,30]){
 const t={slopeX:()=>slope};const yaw=railFacing(t,0,d);
 assert.ok(Math.abs(Math.cos(yaw-Math.atan(slope)))<1e-10);
}
console.log(`PASS: ${count} houses along the 9 stations, maximum perpendicular error ${maxError}; farm alignment helper cases.`);
