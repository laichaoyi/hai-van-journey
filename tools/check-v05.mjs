import assert from 'node:assert/strict';
import {buildCoach} from '../src/train/coach.js';
import {createTimeOfDay} from '../src/render/timeofday.js';
import {clockAt,phaseAt} from '../src/ui/hud.js';
import {createWeather,weatherTarget} from '../src/effects/weather.js';
const coach=buildCoach({decals:{rects:{letterboard:[0,0,.5,.1],name:[0,.2,.4,.3]}}});
for(const [key,g] of Object.entries(coach)){
 if(!g?.attributes)continue;
 for(const a of Object.values(g.attributes)){assert.equal(a.count,g.attributes.position.count);assert.ok(a.array.every(Number.isFinite),key+' nonfinite');}
 assert.ok(g.index.array.every(x=>x<g.attributes.position.count),key+' invalid index');
 console.log(key,g.index.count/3,'triangles OK');
}
const col=coach.body.attributes.color.array,p=coach.body.attributes.position.array;
const counts=[0,0,0];for(let i=0;i<col.length;i+=3){if(Math.abs(p[i])<1.3)continue;const [r,g,b]=col.slice(i,i+3);if(r>.8&&g>.8&&b>.8)counts[0]++;if(r<.02&&g>.08&&b>.2)counts[1]++;if(r>.6&&g<.04&&b<.06)counts[2]++;}assert.ok(counts.every(n=>n>10));console.log('White/blue/red side vertices',counts);
assert.equal(clockAt(.46),'18:00');assert.equal(clockAt(1),'19:00');assert.equal(phaseAt(1),'Ban đêm');assert.equal(weatherTarget('auto',.46),0);assert.equal(weatherTarget('auto',1),1);assert.equal(weatherTarget('clear',1),0);
// Simulate a browser's canvas calls and test all weather modes / flash / thunder transitions.
const grad={addColorStop(){}};const context=new Proxy({createRadialGradient(){return grad;}},{get(o,k){return o[k]??(()=>{});},set(o,k,v){o[k]=v;return true;}});
globalThis.innerWidth=1280;globalThis.innerHeight=720;globalThis.devicePixelRatio=1;globalThis.addEventListener=()=>{};
globalThis.document={body:{appendChild(){}},createElement(){return {style:{},setAttribute(){},getContext(){return context;}};}};
const weather=createWeather({mode:'auto'});const tod=createTimeOfDay({start:1});let flash=0,thunder=0;
for(let i=0;i<1800;i++){const sky=weather.step(1/60,tod.params);assert.ok(Number.isFinite(sky.sunIntensity));flash=Math.max(flash,weather.flash);thunder+=weather.thunder;weather.draw({dt:1/60,tunnelFactor:0,interior:false,shotId:'drone'});}
assert.ok(weather.rain>.98);assert.ok(flash>.3);assert.ok(thunder>=1);weather.set('clear');for(let i=0;i<600;i++)weather.step(1/60,tod.params);assert.ok(weather.rain<.001);console.log('Clock, sky, rain, flash, thunder, clear mode: OK');
