// Roads follow x = track.X(z) + d, so their longitudinal tangent is (X'(z), 1).
// House prefabs have their front facing +Z in local coordinates.
export function roadHeading(track,z){return Math.atan2(track.slopeX(z),1);}
export function railFacing(track,z,d){return roadHeading(track,z)+(d>0?-Math.PI/2:Math.PI/2);}
export function houseHeading(track,plan,h){
  // Preserve the original street assignment for row houses; infill finds its nearest street.
  const street=h.streetD!==undefined?{d:h.streetD}:plan.streets.reduce((best,s)=>{
    const distance=Math.hypot(h.d-s.d,Math.max(s.z0-h.z,0,h.z-s.z1));
    return !best||distance<best.distance?{d:s.d,distance}:best;
  },null);
  return railFacing(track,h.z,h.d-(street?.d??0));
}
