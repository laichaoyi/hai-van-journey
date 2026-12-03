// A single, non-overlapping road surface assembled in railway-relative coordinates.
// The railway itself is reserved for station.js's level-crossing geometry.
import { COLUMNS } from './chunk.js';
const GRID=2.5;
export const ROAD_CLEAR=9.6;
export function roadCells(plan){
  const rects=[];
  const add=(a,b,c,d,type)=>{
    const x0=Math.min(a,b),x1=Math.max(a,b),z0=Math.min(c,d),z1=Math.max(c,d);
    for(const [lo,hi] of [[x0,Math.min(x1,-ROAD_CLEAR)],[Math.max(x0,ROAD_CLEAR),x1]]){
      if(hi>lo&&z1>z0)rects.push({lo,hi,z0,z1,type});
    }
  };
  for(const s of plan.streets){const half=s.width/2,walk=plan.urban?1.35:.55;add(s.d-half-walk,s.d+half+walk,s.z0,s.z1,1);add(s.d-half,s.d+half,s.z0,s.z1,2);}
  for(const l of plan.lanes){const half=l.width/2,walk=plan.urban?1.15:.4;add(l.d0,l.d1,l.z-half-walk,l.z+half+walk,1);add(l.d0,l.d1,l.z-half,l.z+half,2);}
  const f=plan.station.forecourt;
  if(f)add(f.d0,f.d1,f.z0,f.z1,1);
  const unique=a=>[...new Set(a)].sort((a,b)=>a-b);
  const ds=unique(rects.flatMap(r=>[r.lo,r.hi])),zs=unique(rects.flatMap(r=>[r.z0,r.z1]));
  const result=[];
  for(let i=0;i<ds.length-1;i++)for(let j=0;j<zs.length-1;j++){
    const a=ds[i],b=ds[i+1],c=zs[j],d=zs[j+1],x=(a+b)/2,z=(c+d)/2;
    let type=0;for(const r of rects)if(x>=r.lo&&x<=r.hi&&z>=r.z0&&z<=r.z1)type=Math.max(type,r.type);
    if(type)result.push({a,b,c,d,type});
  }
  return result;
}
// Split at terrain columns and rows, so a road can never stretch as a single
// plane across a cutting. Sample the actual terrain triangle rather than the
// analytical ground (which can be above/below the rendered low-poly mesh).
export function* roadQuads(plan,track,terrain){
  const heightCache=new Map();
  const at=(i,z)=>{const key=i+':'+z;let y=heightCache.get(key);if(y===undefined){y=terrain.height(track.X(z)+COLUMNS[i],z);heightCache.set(key,y);}return y;};
  function point(d,z){
    const z0=Math.floor(z/GRID)*GRID,z1=z0+GRID,t=(z-z0)/GRID;
    let lo=0,hi=COLUMNS.length-1;while(hi-lo>1){const m=(hi+lo)>>1;if(COLUMNS[m]<=d)lo=m;else hi=m;}
    const u=(d-COLUMNS[lo])/(COLUMNS[hi]-COLUMNS[lo]);
    const a=at(lo,z0),b=at(lo,z1),c=at(hi,z0),e=at(hi,z1);
    const y=u+t<=1?a+(c-a)*u+(b-a)*t:e+(b-e)*(1-u)+(c-e)*(1-t);
    const x=track.X(z0)*(1-t)+track.X(z1)*t+d;
    return [x,y+.07,z];
  }
  for(const r of roadCells(plan)){
    const xs=[r.a,...COLUMNS.filter(x=>x>r.a&&x<r.b),r.b];
    const zs=[r.c];for(let z=(Math.floor(r.c/GRID)+1)*GRID;z<r.d;z+=GRID)zs.push(z);zs.push(r.d);
    for(let i=0;i<xs.length-1;i++)for(let j=0;j<zs.length-1;j++){
      const a=xs[i],b=xs[i+1],c=zs[j],d=zs[j+1];
      // Clip both halves along the actual terrain triangle diagonal.
      let i0=0,i1=COLUMNS.length-1;const mid=(a+b)/2;
      while(i1-i0>1){const m=(i0+i1)>>1;if(COLUMNS[m]<=mid)i0=m;else i1=m;}
      const z0=Math.floor(((c+d)/2)/GRID)*GRID;
      const sign=([x,z])=>(x-COLUMNS[i0])/(COLUMNS[i1]-COLUMNS[i0])+(z-z0)/GRID-1;
      const square=[[a,c],[b,c],[b,d],[a,d]];
      for(const side of [-1,1]){
        const poly=[];
        for(let k=0;k<4;k++){
          const p=square[k],q=square[(k+1)%4],v=sign(p)*side,w=sign(q)*side;
          if(v>=0)poly.push(p);
          if((v>0&&w<0)||(v<0&&w>0)){const t=v/(v-w);poly.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);}
        }
        if(poly.length>=3)yield {type:r.type,points:poly.map(([x,z])=>point(x,z))};
      }
    }
  }
}
