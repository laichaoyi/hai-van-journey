// Six cottage, house and barn prefabs (built once at load and instanced, each instance taking its own
// render colour, brick batch, roof and paintwork), and the parish church with its spire.
// Local frame: front of the building toward +Z, ground at y = 0, foundations run down to -1.1.
import { KIND } from './surface-kind.js';
import {
  builtWriter, paint, wallFrame, panel, relief, window_, door, walls, quoins, gableRoof, chimney, leanTo,
} from './buildkit.js';

export const HOUSE_COUNT = 9;
const DEG = Math.PI / 180;

function plinth(w, cx, cz, sx, sz, hex = 0x857c6d) {
  paint(w, KIND.ASHLAR, hex);
  w.box(cx - sx / 2 - 0.06, -1.15, cz - sz / 2 - 0.06, cx + sx / 2 + 0.06, 0.3, cz + sz / 2 + 0.06, { bottom: true });
}

const faces = (cx, cz, sx, sz) => ({
  front: wallFrame(cx, 0, cz + sz / 2, 0),
  back: wallFrame(cx, 0, cz - sz / 2, Math.PI),
  right: wallFrame(cx + sx / 2, 0, cz, Math.PI / 2),
  left: wallFrame(cx - sx / 2, 0, cz, -Math.PI / 2),
});

// Vietnamese rural dwellings: masonry, low clay-tile roofs, verandas and ventilation blocks.
function vnHouse(w, variant) {
  const variants = [
    [8.4,5.8,3.15,0xe5c689,0x9f4931,29,1.65],
    [7.0,5.2,3.0,0xe8ddbf,0x59666a,24,1.35],
    [9.4,5.9,3.2,0xe2c17e,0xa34c32,30,1.75],
    [7.5,5.4,5.65,0xcfded0,0x8e4633,25,1.35],
    [11.2,6.0,3.25,0xe7c57e,0x9b422a,30,1.8],
    [6.6,4.6,2.65,0xd8d2bb,0x69767a,22,1.8],
  ];
  const [sx,sz,eaves,wall,roof,pitch,porch] = variants[variant];
  const tile = variant===1 || variant===5 ? KIND.SLATE : KIND.TILE;
  const front=sz/2;
  paint(w,KIND.PLASTER,wall); walls(w,0,0,sx,sz,0.28,eaves);
  plinth(w,0,0,sx,sz,0x8b8879);
  const F=faces(0,0,sx,sz);
  paint(w,KIND.PLASTER,0xa29b86);
  for(const f of Object.values(F)) { const half=(f===F.front||f===F.back?sx:sz)/2; relief(w,f,-half,0.28,half,0.55,0,0.035); }
  door(w,F.front,0,0.3,variant===5?1.2:1.7,2.04,{fanlight:false,hood:false,colour:0x584433,mode:0,id:1});
  let id=4;
  for(const u of [-sx*.32,sx*.32]) {
    window_(w,F.front,u,1.0,1.25,1.15,{style:'casement',frame:0x3d584f,surround:false,id:id++});
    window_(w,F.back,u,1.0,1.1,1.05,{style:'casement',frame:0x3d584f,surround:false,id:id++});
    if(variant===3) window_(w,F.front,u,3.65,1.25,1.25,{style:'casement',frame:0x456454,surround:false,id:id++});
  }
  for(const f of [F.left,F.right]) window_(w,f,0,1.15,1.0,.95,{style:'small',frame:0x475b50,surround:false,id:id++});
  // roof, shallow enough for tropical vernacular; no chimney or dormer
  gableRoof(w,{cx:0,cz:0,sx,sz,eaves,pitch:pitch*DEG,kind:tile,colour:roof,mode:0,over:.58,verge:.38,barge:0xd7c7a5,gable:{kind:KIND.PLASTER,colour:wall},gutter:false,ridge:roof});
  // raised terracotta veranda and steps
  paint(w,KIND.TILE,0xa65d40); w.box(-sx/2-.12,.02,front-.03,sx/2+.12,.3,front+porch+.1,{top:true});
  paint(w,KIND.COPING,0xb8a58c);w.box(-1.1,-.12,front+porch,1.1,.15,front+porch+.36,{top:true});
  const high=variant===3?3.08:eaves-.12, low=high-.52;
  leanTo(w,[-sx/2-.32,high,front-.05],[sx/2+.32,high,front-.05],[sx/2+.32,low,front+porch+.22],[-sx/2-.32,low,front+porch+.22],{kind:tile,colour:roof,mode:0});
  paint(w,KIND.PLASTER,wall);
  for(const x of [-sx/2+.3,-sx/6,sx/6,sx/2-.3]) {
    w.box(x-.13,.3,front+porch-.23,x+.13,low,front+porch+.03,{top:true});
    paint(w,KIND.COPING,0xc6b99c);w.box(x-.19,.3,front+porch-.29,x+.19,.48,front+porch+.09);paint(w,KIND.PLASTER,wall);
  }
  // ventilation grille above front openings, simple concrete pattern
  const ventY=Math.min(high-.25,2.62);
  if(ventY>2.42) for(let x=-sx/2+.42;x<sx/2-.3;x+=.34){
    paint(w,KIND.PAINT,0x746e56);panel(w,F.front,x,ventY,x+.19,ventY+.11,.041);
  }
  // clay jars and pots, small garden in front of the house
  for(const x of [-sx*.43,sx*.43]) {
    paint(w,KIND.TILE,0x935639);w.cylinder(x,.3,front+porch-.4,.22,.31,.48,10);
    paint(w,KIND.PAINT,0x315d25);w.cylinder(x,.78,front+porch-.4,.31,.15,.17,8);
    w.frustum(x,.87,front+porch-.4,.58,.58,.22,.22,.32);
  }
}
function urbanHouse(w, variant) {
 const sx=5.3+(variant-6)*.6, sz=8.1, levels=variant-4, height=levels*3.05, F=faces(0,0,sx,sz);
 const color=[0xcbdcd5,0xe8c79a,0xb6c9d7][variant-6];
 plinth(w,0,0,sx,sz);paint(w,KIND.PLASTER,color,{mode:1});walls(w,0,0,sx,sz,.3,height);
 door(w,F.front,0,.3,2.6,2.35,{colour:0x45555a,fanlight:false,id:1});
 paint(w,KIND.PAINT,[0x5c8c83,0xa86548,0x527a99][variant-6]); w.cube(0,2.88,sz/2+.04,sx-.22,.44,.13);
 paint(w,KIND.IRON,0x747d7b); w.cube(0,2.52,sz/2+.35,sx-.18,.10,.77);
 for(let y=.58;y<2.5;y+=.18){w.cube(0,y,sz/2+.04,2.5,.025,.04);}
 for(let i=1;i<levels;i++){
  const y=i*3.05;window_(w,F.front,-1.25,y+.45,1.45,1.65,{id:i*3,frame:0x505e62,surround:false});window_(w,F.front,1.25,y+.45,1.45,1.65,{id:i*3+1,frame:0x505e62,surround:false});
  window_(w,F.back,0,y+.55,1.65,1.45,{id:i*3+2,frame:0x505e62,surround:false});
  paint(w,KIND.COPING,0xe7e4d6);w.cube(0,y+.05,sz/2+.45,sx+.1,.18,1.05);
  paint(w,KIND.IRON,0x485451);for(let x=-sx/2+.25;x<sx/2;x+=.44)w.beam([x,y+.15,sz/2+.92],[x,y+1.05,sz/2+.92],.025);
  w.beam([-sx/2,y+1.05,sz/2+.92],[sx/2,y+1.05,sz/2+.92],.04);
 }
 paint(w,KIND.COPING,0xb6bdbb);w.cube(0,height,0,sx+.3,.22,sz+.3);
 paint(w,KIND.PLASTER,color,{mode:1});for(const x of [-sx/2,sx/2])w.cube(x,height+.38,0,.14,.65,sz);for(const z of [-sz/2,sz/2])w.cube(0,height+.38,z,sx,.65,.14);
 paint(w,KIND.IRON,0x9aa6ab);w.cylinder(sx*.22,height+.17,-sz*.3,.40,.40,.85,10);
}
export function createHousePrefabs() {
  return [0,1,2,3,4,5,6,7,8].map((variant) => {
    const w = builtWriter();
    if(variant<6)vnHouse(w, variant);else urbanHouse(w,variant);
    return w.geometry();
  });
}

// ---------------------------------------------------------------------------------------- church
/** A pointed window with tracery and a stone hood. */
function lancet(w, F, u, v, width, height, { id, depth = 0.05, glazed = true }) {
  const half = width / 2;
  const spring = v + height - width * 0.866;
  const pts = [[-half, v], [half, v], [half, spring]];
  for (let i = 1; i <= 5; i++) { const a = (i / 5) * (Math.PI / 3); pts.push([-half + width * Math.cos(a), spring + width * Math.sin(a)]); }
  for (let i = 4; i >= 0; i--) { const a = (i / 5) * (Math.PI / 3); pts.push([half - width * Math.cos(a), spring + width * Math.sin(a)]); }
  if (glazed) paint(w, KIND.GLASS, 0x2c3138, { id });
  else paint(w, KIND.IRON, 0x15130f);            // the dark of the bell chamber
  w.poly(pts.map(([x, y]) => F(u + x, y, depth)), F.normal, pts.map(([x, y]) => [u + x, y]));
  paint(w, KIND.COPING, 0xcbbd9c);
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length];
    if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.01) continue;
    w.beam(F(u + p[0], p[1], 0.09), F(u + q[0], q[1], 0.09), 0.17, 0.14);
  }
  w.beam(F(u, v, 0.085), F(u, spring + width * 0.42, 0.085), 0.075, 0.07);
  w.beam(F(u - half, spring, 0.085), F(u + half, spring, 0.085), 0.07, 0.06);
  w.beam(F(u, spring + width * 0.42, 0.085), F(u - half * 0.62, spring + width * 0.62, 0.085), 0.06, 0.06);
  w.beam(F(u, spring + width * 0.42, 0.085), F(u + half * 0.62, spring + width * 0.62, 0.085), 0.06, 0.06);
}

function clockFace(w, F, u, v, r) {
  const disc = (radius, n) => {
    const pts = [];
    for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; pts.push([u + Math.cos(a) * radius, v + Math.sin(a) * radius]); }
    w.poly(pts.map(([x, y]) => F(x, y, n)), F.normal, pts);
  };
  paint(w, KIND.IRON, 0x1c1e22); disc(r * 1.14, 0.05);
  paint(w, KIND.WHITE, 0xeee7d2); disc(r, 0.065);
  paint(w, KIND.IRON, 0x15161a);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    w.beam(F(u + Math.sin(a) * r * 0.74, v + Math.cos(a) * r * 0.74, 0.08), F(u + Math.sin(a) * r * 0.92, v + Math.cos(a) * r * 0.92, 0.08), r * 0.07, 0.02);
  }
  w.beam(F(u, v, 0.09), F(u - r * 0.52, v + r * 0.28, 0.09), r * 0.1, 0.02);
  w.beam(F(u, v, 0.1), F(u + r * 0.12, v - r * 0.76, 0.1), r * 0.065, 0.02);
}
export { clockFace };

/** Written into a merged writer; origin at the centre of the nave floor, tower at the -X end. Yields once. */
export function* writeChurch(w) {
  // A village communal hall / nhà văn hóa, not a European church.
  vnHouse(w,4); yield;
  paint(w,KIND.PLASTER,0xe2c17e);
  w.box(-2.4,.28,4.86,2.4,.72,5.48,{top:true});
}
