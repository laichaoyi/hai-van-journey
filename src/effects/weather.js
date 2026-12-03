// Independent implementation inspired by Vaelen's streaks and cold lightning fill.
// Screen-space rain and glass droplets; sky/fog lighting are handled by the actual scene.
import * as THREE from 'three/webgpu';
import {weatherTarget,moonTarget} from '../world/route-weather.js';
export {weatherTarget};
export const WEATHER_MODES=['auto','clear','rain','storm'];
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const mix=(a,b,t)=>a+(b-a)*t;
export function createWeather({renderer,mode='auto'}={}){
 let current=WEATHER_MODES.includes(mode)?mode:'auto',rain=0,wet=0,flash=0,clock=0,nextFlash=8,thunderAt=-1,thunder=0,moon=0;
 const canvas=document.createElement('canvas');canvas.id='vn-weather';canvas.setAttribute('aria-hidden','true');
 Object.assign(canvas.style,{position:'fixed',inset:'0',width:'100%',height:'100%',opacity:'1',pointerEvents:'none',zIndex:'0',transition:'none'});document.body.appendChild(canvas);
 const g=canvas.getContext('2d');let w=1,h=1,scale=1;const random=()=>Math.random();
 const streaks=Array.from({length:520},()=>({x:random(),y:random(),v:.55+random()*1.5,len:12+random()*33,a:.18+random()*.32}));

 const p={}, colorNames=['sunColor','skyZenith','skyMid','skyHorizonSun','skyHorizonAway','skyGlow','fogSun','fogAway','hemiSky','hemiGround','cloudLit','cloudShade'];
 const stormColors=[0x8293a9,0x07101c,0x152333,0x26384c,0x1b293c,0x18263a,0x263748,0x1b2d41,0x526981,0x161e26,0x36475b,0x101923].map(x=>new THREE.Color(x));
 colorNames.forEach(k=>p[k]=new THREE.Color());const lightning=new THREE.Color(0xb8d2ff);
 function resize(){w=innerWidth;h=innerHeight;scale=Math.min(devicePixelRatio||1,1.25);canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);g?.setTransform(scale,0,0,scale,0,0);}
 resize();addEventListener('resize',resize);
 function update(dt,base,after=false){
   clock+=dt; const target=weatherTarget(current,base.t,after);rain=mix(rain,target,1-Math.exp(-dt*.9));wet=mix(wet,rain,1-Math.exp(-dt*(rain>wet?.65:.08)));
   flash=0;thunder=0;
   if(after&&current==='auto'){thunderAt=-1;strikeAt=-999;nextFlash=clock+8;}
   if(target>.79&&rain>.79&&clock>=nextFlash){nextFlash=clock+8+random()*15;thunderAt=clock+1.4+random()*2;}
   const since=clock-(thunderAt<0?-999:thunderAt);if(since>=0&&since<dt+.001)thunder=1;
   // two pulses preceding thunder; keep lightning sparse
   // strike is recorded by scheduling above; use separate time stored on object
   if(rain>.79&&thunderAt>=0){const a=clock-strikeAt; if(a>=0&&a<.65)flash=(Math.exp(-a*18)+.55*Math.exp(-(((a-.19)/.055)**2)))*rain;}
   for(const [k,v] of Object.entries(base))if(!colorNames.includes(k))p[k]=v;
   colorNames.forEach((k,i)=>p[k].copy(base[k]).lerp(stormColors[i],rain*.86));
   p.sunIntensity=base.sunIntensity*(1-rain*.94)+flash*3.2;p.hemiIntensity=base.hemiIntensity*(1-rain*.52)+flash*.95;
   p.sunColor.lerp(lightning,flash);p.hemiSky.lerp(lightning,flash*.8);p.cloudLit.lerp(lightning,flash*.65);
   p.cloudAmount=mix(base.cloudAmount,.98,rain);p.stars=base.stars*(1-rain);p.glow=base.glow*(1-rain);p.fogDensity=base.fogDensity+rain*.0026;p.valleyDensity=base.valleyDensity+rain*.002;
   moon=mix(moon,moonTarget(base.t,after,current,rain),1-Math.exp(-dt*.65));
   p.moon=moon;
   // A single cool nocturnal palette for sky, distant terrain and atmospheric haze.
   for(const [key,col] of Object.entries(moonPalette)) p[key].lerp(col,moon);
   p.glow=mix(p.glow,.012,moon);
   // A cool key light and brighter diffuse fill, not daylight exposure.
   p.sunColor.lerp(moonColor,moon);p.hemiSky.lerp(moonSky,moon);p.hemiGround.lerp(moonGround,moon);
   p.sunIntensity=mix(p.sunIntensity,.48,moon);p.hemiIntensity=mix(p.hemiIntensity,.52,moon);
   p.cloudAmount=mix(p.cloudAmount,.08,moon);p.stars=mix(p.stars,.95,moon);
   p.fogDensity=mix(p.fogDensity,.00012,moon);p.valleyDensity=mix(p.valleyDensity,.00038,moon);
   p.rain=rain;p.groundFill=base.groundFill*(1-rain*.4);p.lamps=Math.max(base.lamps,rain*.8);p.exposure=base.exposure*(1-rain*.18);p.groundFill=mix(p.groundFill,.85,moon);p.exposure=mix(p.exposure,1.12,moon);return p;
 }
 const moonPalette=Object.fromEntries(Object.entries({skyZenith:0x080f1e,skyMid:0x111c30,skyHorizonSun:0x172338,skyHorizonAway:0x172338,skyGlow:0x121b2b,fogSun:0x141e30,fogAway:0x141e30,cloudLit:0x24324a,cloudShade:0x101a2b}).map(([k,v])=>[k,new THREE.Color(v)]));
 const moonColor=new THREE.Color(0xc4d8ff),moonSky=new THREE.Color(0x728ab7),moonGround=new THREE.Color(0x3c4658);
 let strikeAt=-999;
 // Schedule lightning onset explicitly and keep the HUD and audio in sync.
 function step(dt,base,after=false){const prior=thunderAt;const res=update(dt,base,after);if(thunderAt>=0&&thunderAt!==prior){strikeAt=clock;flash=rain;res.sunIntensity+=flash*3;res.hemiIntensity+=flash;res.cloudLit.lerp(lightning,flash*.65);}return res;}
 function draw(frame){
  if(!g)return;g.clearRect(0,0,w,h);if(wet<.005&&rain<.005)return;
  const dt=frame.dt, shelter=1-clamp(frame.tunnelFactor),inside=frame.interior||frame.shotId==='cab', amount=rain*shelter;
  if(!inside&&amount>.01){const drift=.58, rise=.98+amount*.12;g.strokeStyle='rgba(177,205,225,'+(.34*amount)+')';g.lineWidth=1;g.beginPath();for(const s of streaks){s.y+=dt*s.v*(1+amount);s.x-=dt*(.34+amount*.28);if(s.y>1.1||s.x<-.2){s.x=.12+random()*1.18;s.y=-.12;}const x=s.x*w,y=s.y*h;g.moveTo(x,y);g.lineTo(x-s.len*drift,y+s.len*rise);}g.stroke();}
  if(flash>.02&&shelter>.05){g.fillStyle=`rgba(183,210,255,${clamp(flash*.18*shelter)})`;g.fillRect(0,0,w,h);}
 }
 return {canvas,step,draw,get rain(){return rain;},get moon(){return moon;},get flash(){return flash;},get thunder(){return thunder;},get mode(){return current;},get label(){return rain>.79?'Mưa bão · sấm chớp':rain>.12?'Trời mưa':moon>.45?'Trời quang · Trăng tròn':'Trời quang';},cycle(){current=WEATHER_MODES[(WEATHER_MODES.indexOf(current)+1)%WEATHER_MODES.length];return {auto:'Tự động (tạnh sau Lăng Cô)',clear:'Trời quang',rain:'Mưa',storm:'Mưa bão'}[current];},set(value){if(WEATHER_MODES.includes(value))current=value;}};
}
