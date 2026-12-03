// Vietnamese SE interiors. Shared coach frame; no Pullman furniture or textures.
import { Bucket, box, slab, cyl, rodBetween, surface, polygon, moulding } from './geo.js';
import { createBaker, bakeGeometry } from './bake.js';
import { windowOutline } from './coach.js';
import { COACH } from './consist.js';
import { person } from './people.js';
const { floorY:F, innerHalf:W, sillY:S, headY:H, saloonHalfLength:E, windowCentres:BAYS } = COACH;
const layout = {color:[3,[1,1,1]], bake:[4,[1,0,0,0]], uv:[2,[0,0]], sr:[2,[.5,.04]]};
const paint=(color,rough=.65)=>({color,sr:[rough,.04]});
const wall=paint([.79,.82,.81]), ceil=paint([.89,.90,.87]), navy=paint([.035,.075,.15]), blue=paint([.045,.24,.42]), trim=paint([.085,.051,.035],.38), curtain=paint([.15,.27,.34]), grey=paint([.33,.37,.39]), steel=paint([.47,.50,.53],.35), white=paint([.88,.88,.81]), cane=paint([.57,.43,.25]), black=paint([.025,.028,.032]), stone=paint([.065,.075,.08],.26);
const ceilY=x=>3.78-.43*(Math.abs(x)/W)**3;
export function buildSaloon(ctx,textures,materials,kind='dining') {
  const buckets=Object.fromEntries(['vn','vnFloor','vnStone','vnCane','vnFabric','vnLight'].map(n=>[n,new Bucket(layout)]));
  const shadow=new Bucket({}), boxes=[], lamps=[];
  function put(part,recipe,key='vn',cast=false){buckets[key].add(part,recipe);if(cast)shadow.add(part);}
  function block(x0,x1,y0,y1,z0,z1,recipe,key='vn',cast=false,r=0){
    put(slab(x0,x1,y0,y1,z0,z1,r,1),recipe,key,cast);
    if(cast)boxes.push([Math.min(x0,x1),Math.min(y0,y1),Math.min(z0,z1),Math.max(x0,x1),Math.max(y0,y1),Math.max(z0,z1)]);
  }
  const b=(x,y,z,w,h,d,recipe,key='vn',cast=false,r=.012)=>block(x-w/2,x+w/2,y-h/2,y+h/2,z-d/2,z+d/2,recipe,key,cast,r);
  const rod=(a,c,r,recipe)=>put(rodBetween(a,c,r,8),recipe);
  put(surface((u,v)=>[-W+2*W*u,F+.003,-E+2*E*v],20,100,()=>[0,1,0]),navy,'vnFloor');
  for(const s of [-1,1]){
    const at=(z,y)=>[s*W,y,z], normal=[-s,0,0];
    function panel(z0,z1,y0,y1){put(surface((u,v)=>at(z0+(z1-z0)*u,y0+(y1-y0)*v),Math.ceil((z1-z0)/.15),Math.ceil((y1-y0)/.15),()=>normal),wall);}
    panel(-E,E,F,S-.02);panel(-E,E,H+.02,3.35);
    panel(-E,-7.1,S-.02,H+.02);panel(7.1,E,S-.02,H+.02);
    for(let j=0;j<6;j++)panel(BAYS[j]+.8,BAYS[j+1]-.8,S-.02,H+.02);
    for(const z of BAYS){
      put(polygon([[z-.8,S-.02],[z+.8,S-.02],[z+.8,H+.02],[z-.8,H+.02]],[windowOutline(z)],at,normal),wall);
      put(moulding(o=>windowOutline(z,o),[[.045,0],[.035,.012],[.002,.014]],(zz,y,h)=>[s*(W-h),y,zz],normal),grey);
      for(const edge of [-1,1]){
        const fold=surface((u,v)=>{const taper=.11+.08*Math.abs(v-.46);return [s*(W-.05-.018*Math.cos(u*Math.PI*10)),S+.02+(H-S-.04)*v,z+edge*(.72-u*taper)];},20,16,()=>normal);
        put(fold,curtain,'vnFabric'); b(s*1.23,S+.46,z+edge*.63,.06,.055,.18,grey);
      }
      b(s*1.23,H-.015,z,.12,.16,1.52,grey,'vnFabric');
    }
    block(s*1.29,s*1.31,F+.015,F+.12,-E,E,grey);
    put(surface((u,v)=>{const x=s*(.53+.76*u);return [x,ceilY(x),-E+2*E*v];},14,100,()=>[0,-1,0]),cane,'vnCane');
    for(let z=-7.35;z<=7.36;z+=1.05) {
      const points=Array.from({length:9},(_,i)=>{const x=s*(.53+.76*i/8);return [x,ceilY(x)-.012,z];});
      for(let i=1;i<points.length;i++)rod(points[i-1],points[i],.012,trim);
    }
    rod([s*.53,ceilY(.53)-.025,-E],[s*.53,ceilY(.53)-.025,E],.018,grey);
    for(const z of [-5.25,-3.15,-1.05,1.05,3.15,5.25]){
      b(s*1.27,2.64,z,.07,.23,.13,black);b(s*1.23,2.76,z,.025,.04,.12,white,'vnLight');
      lamps.push({x:s*1.18,y:2.74,z,power:.25,soft:.09,range:1.5,reach:.14});
    }
  }
  put(surface((u,v)=>{const x=-.53+1.06*u;return [x,ceilY(x),-E+2*E*v];},14,90,()=>[0,-1,0]),ceil);
  for(let z=-6.3;z<=6.31;z+=2.1){
    b(0,3.72,z,.38,.04,.32,grey);for(let i=-3;i<=3;i++)b(i*.046,3.696,z,.014,.012,.24,black);
    put(cyl(.085,.035,16).at(0,3.72,z+.62),white,'vnLight');lamps.push({x:0,y:3.65,z:z+.62,power:1.3,soft:.23,range:2.9,reach:.2,down:true});
  }
  for(const end of [-1,1]){
    const z=end*E;for(const s of [-1,1])block(s*.40,s*W,F,3.34,z-.035,z+.035,wall);
    block(-W,W,3.33,3.76,z-.035,z+.035,wall);b(0,2.29,z,.79,2.02,.075,grey);
    b(0,2.73,z-end*.045,.36,.49,.018,black);b(.27,2.29,z-end*.06,.08,.035,.035,steel);
  }
  if(kind==='dining'){
    for(const s of [-1,1])for(const z of [-5.25,-2.1,1.05,4.2]){
      const x=s*.87;
      for(const dir of [-1,1]){
        const c=z+dir*.85;
        b(x,F+.23,c,.78,.44,.58,trim,'vn',true);b(x,F+.49,c,.74,.15,.56,blue,'vnFabric',false,.045);
        const back=c+dir*.25;b(x,F+.81,back,.80,.87,.12,trim,'vn',true,.028);
        b(x,F+.86,back-dir*.085,.72,.66,.10,blue,'vnFabric',false,.035);
        // upholstered rear panel, visible from the aisle camera
        b(x,F+.86,back+dir*.075,.72,.65,.035,blue,'vnFabric');
      }
      b(x,F+.76,z,.76,.047,.74,stone,'vnStone',true,.018);
      b(x,F+.38,z,.085,.72,.18,steel,'vn',true);b(x,F+.04,z,.32,.07,.26,grey);
      b(x+s*.22,F+.82,z,.19,.09,.16,cane,'vnCane');
      for(const [dx,col] of [[-.05,[.65,.035,.025]],[.05,[.78,.55,.05]]])put(cyl(.023,.12,10).at(x+s*.22+dx,F+.92,z),paint(col));
      b(x+s*.22,F+.94,z+.053,.13,.14,.025,white);
    }
    // offset counter leaves the aisle and vestibule door accessible
    b(-.82,F+.50,6.57,.82,1,.78,blue,'vn',true);b(-.82,F+1.02,6.57,.88,.05,.83,stone,'vnStone');
    for(let i=0;i<8;i++)b(-1.17+i*.1,F+.52,6.16,.016,.85,.025,trim);
    put(cyl(.13,.37,20).at(-.94,F+1.24,6.72),steel);b(-.62,F+1.19,6.59,.26,.23,.06,black);
    b(.94,F+.68,6.75,.61,1.36,.72,steel,'vn',true);for(let i=0;i<3;i++)b(.94,F+.35+i*.38,6.37,.54,.025,.04,black);
    for(let i=0;i<3;i++){b(-.87,F+1.37+i*.23,7.28,.78,.035,.27,trim);for(let j=0;j<4;j++)b(-1.16+j*.19,F+1.47+i*.23,7.29,.12,.14,.12,paint([[.42,.08,.03],[.11,.40,.22],[.68,.42,.05],[.13,.27,.55]][j]));}
  }else if(kind==='seats'){
    for(let z=-6.35;z<=6.36;z+=1.05)for(const s of [-1,1])for(const xx of [.61,1.07]){
      const x=s*xx;
      b(x,F+.23,z,.41,.42,.48,grey,'vn',true);b(x,F+.48,z,.43,.14,.53,blue,'vnFabric',false,.055);
      b(x,F+.94,z-.25,.43,.97,.16,blue,'vnFabric',true,.045);b(x,F+1.28,z-.15,.36,.24,.035,white,'vnFabric',false,.012);
      b(x,F+.89,z-.35,.29,.24,.025,grey);b(x,F+.81,z-.37,.25,.015,.025,steel);
      for(const a of [-1,1])b(x+a*.22,F+.68,z,.045,.075,.45,grey);
    }
    for(const s of [-1,1]){block(s*.83,s*1.28,3.12,3.16,-7.1,7.1,grey);rod([s*.83,3.22,-7.1],[s*.83,3.22,7.1],.018,steel);}
  }else if(kind==='sleeper'){
    // four-berth compartments on one side; narrow side corridor on the other
    block(.39,.45,3.15,3.34,-E,E,wall);
    for(let i=0;i<7;i++){
      const z=-6.3+i*2.1;
      block(.39,.45,F,3.15,z-1.05,z-.45,wall);
      block(.39,.45,F,3.15,z+.45,z+1.05,wall);
      for(const end of [-1,1])for(const y of [F+.46,F+1.53]){
        const zz=z+end*.69;
        b(-.40,y,zz,1.68,.13,.65,grey,'vn',true);b(-.40,y+.12,zz,1.63,.12,.63,blue,'vnFabric',false,.045);
        b(-1.0,y+.22,zz,.40,.11,.53,white,'vnFabric',false,.035);b(-.25,y+.21,zz,.72,.035,.59,paint([.22,.40,.55]),'vnFabric');
        if(y>F+1)rod([.38,y+.19,zz-.30],[.38,y+.19,zz+.30],.018,steel);
      }
      b(-.97,F+.83,z,.56,.045,.37,stone,'vnStone');
      for(const x of [.30,.40])rod([x,F+.22,z+.88],[x,F+1.75,z+.88],.017,steel);
      for(let k=0;k<5;k++)rod([.30,F+.35+k*.27,z+.88],[.40,F+.35+k*.27,z+.88],.016,steel);
      block(-W,.40,F,3.34,z-1.05-.025,z-1.05+.025,wall);
      if(i===6)block(-W,.40,F,3.34,z+1.05-.025,z+1.05+.025,wall);
    }
  }
  // Leave the main camera aisle and nearby window seat unobstructed.
  const addPerson=(p,r)=>put(p,r,'vn');
  if(kind==='dining'){
    for(const [s,z,dir,id] of [[-1,-5.25,1,1],[1,-2.1,-1,2],[-1,1.05,-1,3],[1,4.2,1,4],[-1,4.2,-1,5],[1,1.05,1,6]]){
      person(addPerson,{x:s*.87,y:F+.035,z:z+dir*.85,dir:dir===1?Math.PI:0,id,scale:.92});
    }
    person(addPerson,{x:-.68,y:F,z:7.05,dir:Math.PI,pose:'stand',uniform:true,id:7,scale:.92});
  } else if(kind==='seats'){
    for(let i=0;i<12;i++)for(const [j,x] of [[0,-1.07],[1,-.61],[2,.61],[3,1.07]]){
      if((i*5+j*3)%7<4) person(addPerson,{x,y:F+.02,z:-6.35+i*1.05+.01,id:i*4+j,scale:.88});
    }
  } else {
    for(let i=0;i<7;i++){
      const z=-6.3+i*2.1;
      person(addPerson,{x:-.40,y:F+.64,z:z+(i%2===0?-.69:.69),dir:Math.PI/2,pose:'lie',id:i,scale:.86});
      if(i%2===0)person(addPerson,{x:-.40,y:F+1.71,z:z+.69,dir:Math.PI/2,pose:'lie',id:i+7,scale:.84});
    }
  }
  const baker=createBaker({boxes,lamps});
  const out=[];
  for(const [key,bucket] of Object.entries(buckets))if(bucket.count){const geometry=bucket.build();bakeGeometry(baker,geometry,true);out.push({name:`saloon-${kind}-${key}`,geometry,material:materials.saloon[key],cast:false,receive:true,order:-4});}
  if(shadow.count)out.push({name:'saloon-shadow',geometry:shadow.build(),material:materials.shadowOnly,cast:true,receive:false,order:5});
  return out;
}
