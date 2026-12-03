// Exercise the real weather state machine with mock DOM and Color, no GPU required.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
const mock='data:text/javascript,'+encodeURIComponent('export class Color { constructor(v=0){this.v=v} copy(c){this.v=c.v;return this} lerp(c,t){this.v+=(c.v-this.v)*t;return this} }');
const hook=registerHooks({resolve(s,c,next){return s==='three/webgpu'?{url:mock,shortCircuit:true}:next(s,c)}});
Object.assign(globalThis,{innerWidth:1280,innerHeight:720,devicePixelRatio:1,addEventListener(){},document:{body:{appendChild(){}},createElement(){return {style:{},setAttribute(){},getContext(){return {setTransform(){}}}}}}});
const {createWeather}=await import('../src/effects/weather.js');
const {createTimeOfDay}=await import('../src/render/timeofday.js');
const tod=createTimeOfDay({start:1});
const weather=createWeather({mode:'auto'});
for(let i=0;i<600;i++)weather.step(.05,tod.params,false);
assert.ok(weather.rain>.99);assert.equal(weather.moon,0);
for(let i=0;i<300;i++){weather.step(.05,tod.params,true);assert.equal(weather.thunder,0);assert.equal(weather.flash,0);}
assert.ok(weather.rain<.001);assert.ok(weather.moon>.99);assert.match(weather.label,/Trăng tròn/);
weather.set('storm');for(let i=0;i<300;i++)weather.step(.05,tod.params,true);
assert.ok(weather.rain>.99);assert.ok(weather.moon<.001);
weather.set('auto');for(let i=0;i<300;i++)weather.step(.05,tod.params,true);
assert.ok(weather.rain<.001);assert.ok(weather.moon>.99);
hook.deregister();console.log('PASS: actual weather state machine with mocked Color/DOM, storms cancel, rain fades, moon rises, manual storm override and auto recovery.');
