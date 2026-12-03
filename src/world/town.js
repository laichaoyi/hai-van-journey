// Deterministic town plan: station, streets, houses, heritage landmarks and lamps.
// Coordinates are (d, z): d = lateral offset from the line (x = X(z) + d).
import { Rng, hash32 } from '../core/rng.js';

export const HOUSE_VARIANTS = 6;

function makeUrbanRoads(name, side, zc, station) {
  const streets = [];
  const lanes = [];
  const landmarks = [];
  const greens = [];
  const addStreet = (d, z0, z1, width = 6.6) => streets.push({ d, z0, z1, width });
  const addLane = (z, d0, d1, width = 6.8, crossing = false) => lanes.push({ z, d0, d1, width, crossing });

  if (name === 'ĐÀ NẴNG') {
    // Two rows of narrow attached townhouses in each urban block. Main avenues
    // parallel to the station yard; cross streets end outside the railway corridor.
    for (const d of [50, 82, 114, 146, 178, 210, 242, 274, 306]) addStreet(side*d,zc-545,zc+545,d===50?12:6.2);
    for (const d of [37, 69, 101, 133, 165, 197, 229, 261, 293]) addStreet(-side*d,zc-545,zc+545,d===37?10:6.2);
    streets[0].name='Hải Phòng'; streets[9].name='Trần Cao Vân';
    for (const dz of [-490,-390,-290,-190,-90,10,110,210,310,410,510]) {
      addLane(zc+dz,side*30,side*320,6.4);
      addLane(zc+dz,-side*310,-side*22,6.4);
    }
    addLane(station.crossingZ,-side*310,side*320,5,true);
    landmarks.push({type:'heritage-hall',variant:'danang',d:side*130,z:zc-145,yaw:side>0?0:Math.PI});
    // Pocket parks and planted boulevards so the city feels greener and breaks up the hard paving.
    greens.push(
      { d0: side * 11, d1: side * 42, z0: zc - 640, z1: zc + 640, kind: 'linear' },
      { d0: -side * 11, d1: -side * 30, z0: zc - 640, z1: zc + 640, kind: 'linear' },
      { d0: side * 92, d1: side * 104, z0: zc - 488, z1: zc + 488, kind: 'median' },
      { d0: side * 124, d1: side * 136, z0: zc - 448, z1: zc + 448, kind: 'median' },
      { d0: side * 156, d1: side * 174, z0: zc - 188, z1: zc + 76, kind: 'park' },
      { d0: -side * 93, d1: -side * 73, z0: zc - 356, z1: zc - 104, kind: 'park' },
      { d0: -side * 125, d1: -side * 105, z0: zc + 36, z1: zc + 316, kind: 'park' },
      { d0: -side * 157, d1: -side * 137, z0: zc - 24, z1: zc + 220, kind: 'park' },
      { d0: side * 186, d1: side * 210, z0: zc - 420, z1: zc - 180, kind: 'park' },
      { d0: side * 218, d1: side * 244, z0: zc + 110, z1: zc + 390, kind: 'park' },
      { d0: -side * 208, d1: -side * 184, z0: zc - 440, z1: zc - 210, kind: 'park' },
      { d0: -side * 236, d1: -side * 214, z0: zc + 150, z1: zc + 430, kind: 'park' },
    );
  } else {
    // Huế keeps lower, calmer blocks and a more formal station frontage, with heritage pavilions mixed in.
    for (const d of [26, 50, 76, 104, 136, 170, 204]) addStreet(side * d, zc - 400, zc + 408, d < 110 ? 6.8 : 5.9);
    for (const d of [26, 52, 80, 110, 142]) addStreet(-side * d, zc - 300, zc + 294, d < 90 ? 5.8 : 5.2);
    for (const dz of [-332, -248, -162, -82, 4, 94, 182, 270, 352]) addLane(zc + dz, side * 16, side * 214, Math.abs(dz) < 120 ? 8.1 : 6.7);
    for (const dz of [-212, -72, 66, 198, 318]) addLane(zc + dz, -side * 160, -side * 22, 5.6);
    addLane(station.crossingZ, -side * 90, side * 126, 8.6, true);
    landmarks.push(
      { type: 'heritage-hall', variant: 'hue', d: side * 104, z: zc - 126, yaw: side > 0 ? 0 : Math.PI },
      { type: 'heritage-hall', variant: 'small', d: side * 152, z: zc + 118, yaw: side > 0 ? 0 : Math.PI },
      { type: 'gateway', d: side * 50, z: zc + 214, yaw: side > 0 ? 0 : Math.PI },
      { type: 'gateway', d: -side * 70, z: zc - 232, yaw: side > 0 ? Math.PI : 0 },
    );
  }
  return { streets, lanes, landmarks, greens };
}

// Clip perpendicular roads to real intersections. The rail crossing is the only
// exception to the same-side rule, and has a dedicated deck in station.js.
export function connectedLanes(streets,lanes,crossingZ){
  const result=[];
  for(const l of lanes){
    const crossing=Math.abs(l.z-crossingZ)<.001;
    const lo=Math.min(l.d0,l.d1),hi=Math.max(l.d0,l.d1);
    const hits=streets.filter(s=>l.z>=s.z0&&l.z<=s.z1&&s.d>=lo&&s.d<=hi);
    if(hits.length<2)continue;
    if(crossing&&(!hits.some(s=>s.d<0)||!hits.some(s=>s.d>0)))continue;
    const left=Math.min(...hits.map(s=>s.d)),right=Math.max(...hits.map(s=>s.d));
    if(!crossing&&left*right<=0)continue;
    result.push({...l,d0:left,d1:right,crossing});
  }
  return result;
}

export function planTown(seg) {
  const r = new Rng(hash32(seg.seed, 99));
  const zc = seg.town.z;
  const side = seg.side;
  const name = seg.town.name;
  // Only the two major stations use city scenery. Small stops retain the town layout.
  const urban = name === 'ĐÀ NẴNG' || name === 'HUẾ';
  const stationVariant = ({ 'ĐÀ NẴNG': 'danang', 'HUẾ': 'hue', 'LĂNG CÔ': 'langco' })[name] ?? 'rural';
  const station = {
    side, zc, platformLen: urban ? 240 : 200, platformInner: 2.35, platformOuter: 7.6,
    building: { d: side * (urban ? 16.0 : 12.4), z: zc - 6, length: urban ? 40 : 24, depth: urban ? 12 : 7.5, variant: stationVariant },
    waterTower: { d: -side * 8.5, z: zc + 58 },
    signalBox: { d: -side * 7.2, z: zc - 66 },
    crossingZ: urban ? zc + 96 : zc + 118,
    forecourt: urban
      ? (name === 'ĐÀ NẴNG'
        ? { d0: side * 23, d1: side * 42, z0: zc - 65, z1: zc + 65 }
        : { d0: side * 6, d1: side * 88, z0: zc - 104, z1: zc + 104 })
      : null,
  };

  let streets = [
    { d: side * 30, z0: zc - 170, z1: zc + 170, width: 6.5 },
    { d: side * 68, z0: zc - 130, z1: zc + 120, width: 5.5 },
    { d: -side * 34, z0: zc - 90, z1: zc + 130, width: 4.5 },
  ];
  let lanes = [
    { z: station.crossingZ, d0: -side * 90, d1: side * 120, width: 5 },
    { z: zc - 74, d0: side * 22, d1: side * 110, width: 4.5 },
  ];
  let landmarks = [];
  let greens = [];
  if (urban) ({ streets, lanes, landmarks, greens } = makeUrbanRoads(name, side, zc, station));

  lanes=connectedLanes(streets,lanes,station.crossingZ);

  const church = { d: side * (urban ? (name === 'ĐÀ NẴNG' ? 196 : 164) : (94 + r.range(-6, 8))), z: zc + r.range(-52, 24), yaw: r.range(-0.2, 0.2) };

  const houses = [];
  const clash = (d, z, rad) => {
    if (Math.abs(d - station.building.d) < station.building.depth / 2 + rad + 8 && Math.abs(z - station.building.z) < station.building.length / 2 + rad + 12) return true;
    if (Math.hypot(d - church.d, z - church.z) < rad + 18) return true;
    for (const m of landmarks) if (Math.abs(d - m.d) < rad + (m.type === 'gateway' ? 7 : 17) && Math.abs(z - m.z) < rad + (m.type === 'gateway' ? 10 : 23)) return true;
    for (const l of lanes) {
      if (Math.abs(z - l.z) < l.width / 2 + rad * 0.82) {
        const lo = Math.min(l.d0, l.d1), hi = Math.max(l.d0, l.d1);
        if (d > lo - 2.5 && d < hi + 2.5) return true;
      }
    }
    for (const s of streets) if (Math.abs(d - s.d) < s.width / 2 + 3.8 && z > s.z0 - 5 && z < s.z1 + 5) return true;
    for (const g of greens) {
      const lo = Math.min(g.d0, g.d1), hi = Math.max(g.d0, g.d1);
      if (d > lo - rad - 1.5 && d < hi + rad + 1.5 && z > g.z0 - rad - 1.5 && z < g.z1 + rad + 1.5) return true;
    }
    for (const h of houses) if (Math.hypot(d - h.d, z - h.z) < rad + h.radius + (urban ? 1.8 : 1.2)) return true;
    return Math.abs(d) < (urban ? 18 : 14) || (Math.abs(z - zc) < station.platformLen / 2 + 10 && Math.abs(d) < (urban ? 28 : 21));
  };

  if(name==='ĐÀ NẴNG') {
    // Exact footprint tests rather than circular exclusion radii that left large gaps.
    // Front (+Z locally) faces the avenue. Keep a small 0.35m party-wall gap.
    const reserve=(d,z,hd,hz)=>{
      const overlap=(x0,x1,z0,z1)=>d+hd>x0 && d-hd<x1 && z+hz>z0 && z-hz<z1;
      if(Math.abs(d)-hd<24) return true;
      const f=station.forecourt;
      if(overlap(Math.min(f.d0,f.d1)-2,Math.max(f.d0,f.d1)+2,f.z0-2,f.z1+2)) return true;
      const b=station.building;
      if(overlap(b.d-b.depth/2-4,b.d+b.depth/2+4,b.z-b.length/2-4,b.z+b.length/2+4))return true;
      if(overlap(church.d-19,church.d+19,church.z-16,church.z+16))return true;
      for(const m of landmarks)if(overlap(m.d-24,m.d+24,m.z-25,m.z+25))return true;
      for(const t of streets)if(overlap(t.d-t.width/2-2,t.d+t.width/2+2,t.z0-2,t.z1+2))return true;
      for(const l of lanes)if(overlap(Math.min(l.d0,l.d1)-2,Math.max(l.d0,l.d1)+2,l.z-l.width/2-2,l.z+l.width/2+2))return true;
      for(const g of greens){const lo=Math.min(g.d0,g.d1),hi=Math.max(g.d0,g.d1);if(overlap(lo-1.2,hi+1.2,g.z0-1.2,g.z1+1.2))return true;}
      for(const h of houses)if(Math.abs(d-h.d)<hd+h.hd+.12&&Math.abs(z-h.z)<hz+h.hz+.12)return true;
      return false;
    };
    for(const street of streets)for(const face of [-1,1]){
      let z=street.z0+4;
      while(z<street.z1-4){
        const variant=r.int(6,8), width=5.3+(variant-6)*.6;
        const sx=r.range(.91,1.04), sz=r.range(1.0,1.22);
        const hz=(width+.3)*sx/2, hd=5.0*sz;
        z+=hz;
        const d=street.d+face*(street.width/2+2.15+hd);
        if(!reserve(d,z,hd,hz)) houses.push({d,z,streetD:street.d,variant,hd,hz,radius:Math.hypot(hd,hz),yaw:face>0?-Math.PI/2:Math.PI/2,scale:1,sx,sz,sy:r.range(.88,1.12),tint:r.next()});
        z+=hz+.35;
      }
    }
  } else {
  // Houses front the streets.
  for (const s of streets) {
    for (let z = s.z0 + 8; z < s.z1; z += urban ? (name === 'ĐÀ NẴNG' ? r.range(9, 13) : r.range(14, 18)) : r.range(11, 16)) {
      for (const face of [-1, 1]) {
        // In city blocks, the faces towards the line should often be omitted to keep station aprons open.
        if (urban && Math.sign(s.d) !== face && Math.abs(s.d) < 70 && !r.chance(name === 'ĐÀ NẴNG' ? 0.58 : 0.36)) continue;
        if (!r.chance(urban ? (name === 'ĐÀ NẴNG' ? 0.985 : 0.94) : 0.82)) continue;
        const variant = urban ? r.int(6, 8) : r.int(0, HOUSE_VARIANTS - 1);
        const radius = urban ? (variant >= 7 ? 7.2 : 6.1) : (variant >= 4 ? 7.2 : 5.6);
        const d = s.d + face * (s.width / 2 + (urban ? (name === 'ĐÀ NẴNG' ? r.range(4.6, 7.2) : r.range(6.0, 9.4)) : r.range(5.2, 8.2)));
        const hz = z + r.range(-2.5, 2.5);
        if (clash(d, hz, radius)) continue;
        houses.push({
          d, z: hz, streetD:s.d, radius, variant,
          yaw: (face > 0 ? -Math.PI / 2 : Math.PI / 2) + r.range(-0.06, 0.06),
          scale: urban ? r.range(0.94, 1.16) : r.range(0.9, 1.12), tint: r.next(),
        });
      }
    }
  }

  // Extra fill, but bias it to sensible sides so the city feels planned and does not sprawl over the line.
  for (let i = 0; i < (urban ? (name === 'ĐÀ NẴNG' ? 340 : 120) : 40); i++) {
    const dir = urban ? (r.chance(name === 'ĐÀ NẴNG' ? 0.68 : 0.76) ? side : -side) : (r.chance(0.75) ? side : -side);
    const d = dir * r.range(urban ? (name === 'ĐÀ NẴNG' ? 30 : 42) : 40, urban ? (name === 'ĐÀ NẴNG' ? 250 : 224) : 165);
    const z = zc + r.range(urban ? (name === 'ĐÀ NẴNG' ? -430 : -345) : -210, urban ? (name === 'ĐÀ NẴNG' ? 430 : 345) : 210);
    const variant = urban ? r.int(6, 8) : r.int(0, HOUSE_VARIANTS - 1);
    const radius = urban ? (name === 'ĐÀ NẴNG' ? 6.6 : 7.4) : 7;
    if (clash(d, z, radius)) continue;
    houses.push({ d, z, radius, variant, yaw: urban ? (dir > 0 ? Math.PI : 0) + r.range(-0.15, 0.15) : r.range(0, Math.PI * 2), scale: r.range(urban ? 0.88 : 0.85, urban ? 1.04 : 1.05), tint: r.next() });
  }

  }

  const lamps = [];
  for (let z = zc - station.platformLen / 2 + 8; z <= zc + station.platformLen / 2 - 6; z += 15.5) lamps.push({ d: side * 6.4, z, kind: 'platform' });
  for (const s of streets) for (let z = s.z0 + 12; z < s.z1; z += urban ? 28 : 34) lamps.push({ d: s.d + Math.sign(s.d) * (s.width / 2 + 0.75), z: z + r.range(-3, 3), kind: 'street' });

  const bounds = { d0:Math.min(...streets.map(s=>s.d))-18, d1:Math.max(...streets.map(s=>s.d))+18,
    z0:Math.min(...streets.map(s=>s.z0))-18,z1:Math.max(...streets.map(s=>s.z1))+18 };
  return { name, urban, zc, side, station, streets, lanes, church, houses, lamps, landmarks, greens, bounds };
}


// Railway-relative park mask. Roads, station buildings and their access areas take priority.
// margin expands exclusion zones for tree crowns; grass uses a smaller margin.
export function parkAt(plan,d,z,margin=0) {
  if (!plan.urban || Math.abs(d)<11+margin) return false;
  const inRect=(a,b,c,e,p=0)=>d>=Math.min(a,b)-p&&d<=Math.max(a,b)+p&&z>=c-p&&z<=e+p;
  if (!plan.greens.some(g=>inRect(g.d0,g.d1,g.z0,g.z1,-margin))) return false;
  const st=plan.station,b=st.building,f=st.forecourt;
  if(inRect(b.d-b.depth/2,b.d+b.depth/2,b.z-b.length/2,b.z+b.length/2,4+margin)) return false;
  if(f&&inRect(f.d0,f.d1,f.z0,f.z1,margin+1))return false;
  if(Math.abs(z-st.zc)<st.platformLen/2+margin+4&&Math.abs(d)<st.platformOuter+margin+2)return false;
  if(Math.abs(z-st.crossingZ)<5+margin)return false;
  if(Math.abs(d-st.signalBox.d)<4+margin&&Math.abs(z-st.signalBox.z)<7+margin)return false;
  for(const t of plan.streets)if(inRect(t.d-t.width/2,t.d+t.width/2,t.z0,t.z1,1.6+margin))return false;
  for(const l of plan.lanes)if(inRect(l.d0,l.d1,l.z-l.width/2,l.z+l.width/2,1.5+margin))return false;
  if(Math.abs(d-plan.church.d)<19+margin&&Math.abs(z-plan.church.z)<16+margin)return false;
  for(const m of plan.landmarks)if(Math.abs(d-m.d)<24+margin&&Math.abs(z-m.z)<25+margin)return false;
  return true;
}
