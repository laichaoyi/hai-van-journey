// Original wet-lens implementation: animated CPU water-height field, sampled by the WebGPU post pass.
// No pre-rendered rain texture. Droplets leave persistent runoff, then evaporate.
import * as THREE from 'three/webgpu';
import { texture, uniform, float, vec2, vec3, vec4, screenUV, clamp, max, length, normalize, dot, pow } from 'three/tsl';
export function createLensRain(color) {
 const W=512,H=288,RES=2;
 const c=document.createElement('canvas'); c.width=W*RES;c.height=H*RES;
 const g=c.getContext('2d',{alpha:false});g.scale(RES,RES);g.fillStyle='black';g.fillRect(0,0,W,H);
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.NoColorSpace;tex.minFilter=tex.magFilter=THREE.LinearFilter;tex.generateMipmaps=false;
 const intensity=uniform(0), aspect=uniform(16/9), pixel=uniform(new THREE.Vector2(1/c.width,1/c.height));
 const sceneUV=screenUV, u=vec2(screenUV.x,float(1).sub(screenUV.y)), h=texture(tex), dx=vec2(pixel.x,0),dy=vec2(0,pixel.y);
 const center=h.sample(u).r;
 const gradient=vec2(h.sample(u.add(dx)).r.sub(h.sample(u.sub(dx)).r).div(aspect),h.sample(u.add(dy)).r.sub(h.sample(u.sub(dy)).r)).mul(10.4);
 const slope=gradient.div(max(1,length(gradient).div(1.65)));
 const displaced=clamp(sceneUV.add(vec2(slope.x.mul(floatInv(aspect)),slope.y.negate()).mul(.027).mul(intensity)),vec2(.001),vec2(.999));
 const refracted=color.sample(displaced);
 const normal=normalize(vec3(slope.negate(),1));
 const shade=length(slope).mul(.16).mul(intensity);
 const highlight=pow(max(0,dot(normal,normalize(vec3(-.4,.55,.8)))),18).mul(center).mul(.21).mul(intensity);
 const output=vec4(refracted.rgb.mul(clamp(shade.negate().add(1),.65,1)).add(highlight),refracted.a);
 const drops=[],mist=[];let wet=0,acc=0,spawn=0,mistSpawn=0;
 function stamp(x,y,r,a){if(r<.3||a<=0)return;const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,`rgba(255,255,255,${a})`);grad.addColorStop(.65,`rgba(255,255,255,${a*.65})`);grad.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r);}
 function update(dt,rain,shelter=0,inside=false,speed=0){
  // The camera is inside the train, not on the outer surface of a window.
  // Clear immediately on entry, including lingering droplets from an exterior shot.
  if(inside){
    intensity.value=0;
    if(wet!==0||drops.length||mist.length||spawn||mistSpawn){
      wet=acc=spawn=mistSpawn=0; drops.length=mist.length=0;
      g.fillStyle='black';g.fillRect(0,0,W,H);tex.needsUpdate=true;
    }
    return;
  }
  const target=rain*(1-shelter);wet+=(target-wet)*(1-Math.exp(-dt*(target>wet?2:.38))); intensity.value=Math.min(1,wet*1.5);
  aspect.value=innerWidth/Math.max(1,innerHeight);acc+=dt;if(acc<1/30)return;const t=Math.min(acc,.15);acc=0;
  // Preserve trails across frames; dry faster in sheltered or clear conditions.
  g.fillStyle=`rgba(0,0,0,${1-Math.exp(-t*(target>.04?.8:1.8))})`;g.fillRect(0,0,W,H);
  spawn+=t*target*42;while(spawn>=1&&drops.length<120){spawn--;const r=1.2+Math.random()**2*5.5;drops.push({x:Math.random()*W,y:Math.random()*H,r,life:2+Math.random()*9,slide:r>3.2?Math.random()*9:0,skew:.24+Math.random()*.12});}spawn=Math.min(spawn,1);
  for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.life-=t;if(d.life<=0||d.y>H+8||d.x< -10){drops.splice(i,1);continue;}const ox=d.x,oy=d.y;d.y+=t*d.slide*(1+speed*.025);d.x-=t*d.slide*d.skew;const a=Math.min(1,d.life*.5)*.65;const n=Math.max(1,Math.ceil(Math.hypot(d.x-ox,d.y-oy)));for(let k=0;k<=n;k++)stamp(ox+(d.x-ox)*k/n,oy+(d.y-oy)*k/n,d.r*(k===n?1:.52),a*(k===n?1:.24));}
  // Hundreds of fine beads in the same refractive height field, not a second PNG overlay.
  // Small droplets cling to glass; the larger ones retain the existing downward-left runoff.
  mistSpawn=Math.min(20,mistSpawn+t*target*180);
  while(mistSpawn>=1&&mist.length<650){
    mistSpawn--;
    mist.push({x:Math.random()*W,y:Math.random()*H,r:.38+Math.random()**1.5*.72,life:1.7+Math.random()*4.8,amp:.12+Math.random()*.13});
  }
  for(let i=mist.length-1;i>=0;i--){
    const d=mist[i];d.life-=t*(target>.04?1:2.4);
    if(d.life<=0){mist.splice(i,1);continue;}
    stamp(d.x,d.y,d.r,d.amp*Math.min(1,d.life*.7));
  }
  tex.needsUpdate=true;
 }
 return {output,update};
}
function floatInv(x){return float(1).div(x);}
