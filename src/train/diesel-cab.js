import { Bucket, box, slab, cyl, rodBetween } from './geo.js';
import { person } from './people.js';
// Forward driver's cab in locomotive local coordinates (+Z forward).
export function buildDieselCab(){
 const g=new Bucket({color:[3,[1,1,1]]});
 const c=(color)=>({color});
 const wall=c([.39,.46,.44]), panel=c([.17,.24,.23]), black=c([.024,.03,.034]), steel=c([.45,.48,.50]), blue=c([.045,.16,.26]), white=c([.84,.86,.80]), red=c([.66,.045,.028]), green=c([.055,.55,.18]);
 const b=(x,y,z,w,h,d,m,r=.015)=>g.add(box(w,h,d,r,1).at(x,y,z),m);
 const bar=(a,z,r,m)=>g.add(rodBetween(a,z,r,10),m);
 const cylAt=(x,y,z,r,h,m,axis='y')=>g.add(cyl(r,h,20,axis).at(x,y,z),m);
 b(0,1.77,5.47,2.5,.08,1.96,black);b(0,3.51,5.47,2.5,.09,1.96,wall);
 b(0,2.66,4.50,2.52,1.74,.08,wall);
 for(const s of [-1,1]){
   b(s*1.23,2.22,5.5,.08,.86,1.92,wall); b(s*1.23,3.43,5.5,.08,.19,1.92,wall);
   b(s*1.23,3.02,4.66,.08,.65,.26,wall);b(s*1.23,3.02,6.32,.08,.65,.22,wall);
   b(s*.62,2.23,6.19,1.13,.81,.47,panel);b(s*.62,2.67,6.15,1.16,.10,.54,black);
   for(let i=0;i<4;i++){
     const x=s*.62+(i-1.5)*.22;
     cylAt(x,2.73,6.25,.083,.032,steel);cylAt(x,2.75,6.25,.068,.012,black);
     for(let k=0;k<9;k++){const a=(-.75+k*.1875)*Math.PI;b(x+Math.sin(a)*.051,2.758,6.25+Math.cos(a)*.051,.009,.004,.009,white,0);}
     bar([x,2.762,6.25],[x+.025,2.762,6.28],.004,red);
   }
   for(let i=0;i<6;i++)b(s*.62+(i-2.5)*.11,2.735,6.02,.05,.028,.055,i%3===0?red:green);
   const x=s*.67;if(s<0){b(x,2.02,5.26,.49,.12,.49,blue,.05);b(x,2.35,5.02,.49,.60,.11,blue,.045);cylAt(x,1.88,5.26,.055,.20,steel);}
 }
 b(-.92,2.72,5.95,.24,.07,.14,steel);bar([-.92,2.75,5.95],[-.92,2.96,5.88],.025,steel);b(-.92,2.97,5.88,.13,.06,.06,black);
 b(.92,2.72,5.95,.21,.07,.14,steel);bar([.92,2.75,5.95],[.92,2.94,5.87],.023,steel);b(.92,2.95,5.87,.12,.06,.06,red);
 b(0,3.44,5.45,.34,.05,.23,white);b(.33,3.22,4.57,.35,.27,.06,black);b(.33,3.22,4.61,.29,.19,.014,green);
 person((p,r)=>g.add(p,r),{x:.65,y:1.81,z:5.48,dir:.03,pose:'stand',uniform:true,id:1,scale:.94});
 return g.build();
}
