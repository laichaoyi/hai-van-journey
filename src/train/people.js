// Lightweight original procedural passengers, in coach-local space. No external character assets.
import { sphere, rodBetween, box } from './geo.js';
const skin=[[.55,.30,.17],[.72,.43,.26],[.40,.22,.13],[.62,.37,.23]];
const shirts=[[.19,.34,.48],[.55,.58,.53],[.55,.22,.17],[.19,.38,.26],[.66,.64,.57],[.27,.22,.38]];
const trousers=[[.035,.055,.09],[.10,.09,.075],[.12,.16,.20]];
const hair=[.025,.018,.014], shoe=[.025,.027,.029];
// Sink hips into the seat; +Z is facing direction. y is floor height or mattress top.
export function person(put,{x,y,z,dir=0,pose='sit',id=0,uniform=false,scale=1}){
 const sk=skin[id%skin.length], shirt=uniform?[.66,.73,.79]:shirts[id%shirts.length], pants=uniform?[.025,.05,.10]:trousers[id%trousers.length];
 const co=Math.cos(dir),si=Math.sin(dir);
 const pt=(a,b,c)=>[x+scale*(a*co+c*si),y+scale*b,z+scale*(-a*si+c*co)];
 const add=(p,color)=>put(p,{color,sr:[.72,.04]});
 const ell=(a,b,c,rx,ry,rz,color)=>{const p=sphere(1,12,9).scale(rx*scale,ry*scale,rz*scale).ry(dir).at(...pt(a,b,c));add(p,color);};
 const limb=(a,b,r,col)=>add(rodBetween(pt(...a),pt(...b),r*scale,9),col);
 const seated=pose==='sit', lying=pose==='lie';
 if(lying){
   // body aligned along +Z (rotate to align with transverse berth)
   ell(0,.14,0,.19,.12,.32,shirt);ell(0,.15,-.40,.105,.11,.13,sk);ell(0,.18,-.46,.11,.09,.09,hair);
   for(const s of [-1,1]){limb([s*.10,.13,.19],[s*.10,.10,.69],.087,pants);ell(s*.10,.095,.72,.075,.07,.12,shoe);limb([s*.18,.13,-.18],[s*.20,.11,.18],.053,shirt);ell(s*.20,.11,.23,.05,.04,.075,sk);}return;
 }
 const hip=seated?.53:.87, shoulder=hip+.48, head=shoulder+.21;
 ell(0,hip+.27,0,.205,.31,.12,shirt);ell(0,hip+.02,0,.17,.12,.12,pants);ell(0,shoulder+.06,0,.057,.09,.06,sk);
 ell(0,head,0,.105,.137,.105,sk);ell(0,head+.075,-.016,.108,.073,.103,hair);
 // face features oriented forward, subtle eyes/nose, hair around back
 ell(0,head+.005,.104,.025,.032,.026,sk);
 for(const s of [-1,1]){ell(s*.042,head+.028,.092,.011,.008,.008,[.025,.019,.015]);ell(s*.10,head-.015,0,.024,.04,.025,sk);}
 if(uniform){ell(0,head+.125,-.005,.124,.055,.12,pants);ell(0,head+.108,.09,.12,.016,.083,pants);ell(0,head+.116,.108,.028,.022,.01,[.7,.48,.1]);ell(0,hip+.32,.12,.023,.19,.016,pants);}
 for(const s of [-1,1]){
  const knee=seated?[s*.10,.48,.30]:[s*.10,.44,.025], ankle=seated?[s*.10,.075,.34]:[s*.12,.08,.025];
  limb([s*.10,hip,0],knee,.09,pants);limb(knee,ankle,.069,pants);ell(ankle[0],.055,ankle[2]+.06,.075,.055,.13,shoe);
  const elbow=seated?[s*.21,hip+.18,.16]:[s*.22,hip+.12,.05];
  const hand=seated?[s*.14,hip+.12,.33]:uniform?[s*.17,hip+.22,.30]:[s*.21,hip-.10,.08];
  limb([s*.18,shoulder-.035,0],elbow,.066,shirt);limb(elbow,hand,.046,sk);ell(...hand,.045,.055,.045,sk);
 }
}
