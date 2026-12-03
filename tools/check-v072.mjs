import assert from 'node:assert/strict';
import { createWorld } from '../src/world/world.js';
import { parkAt } from '../src/world/town.js';
const {layout,terrain}=createWorld(); layout.ensure(25000);
const route=layout.segments.filter(s=>s.town&&s.z0<=layout.segments.find(s=>s.town?.name==='HUẾ').z0);
assert.deepEqual(route.map(s=>s.town.name),['ĐÀ NẴNG','THANH KHÊ','KIM LIÊN','LĂNG CÔ','THỪA LƯU','CẦU HAI','TRUỒI','HƯƠNG THỦY','HUẾ']);
for (const s of route) {
  const p=terrain.features(s).plan;
  const city=['ĐÀ NẴNG','HUẾ'].includes(p.name);
  assert.equal(p.urban,city);
  assert.equal(p.station.building.variant,({'ĐÀ NẴNG':'danang','HUẾ':'hue','LĂNG CÔ':'langco'})[p.name]??'rural');
  assert.ok(p.houses.length>0);
  if (!city) {
    assert.equal(p.station.platformLen,200);
    assert.equal(p.station.building.length,24);
    assert.equal(p.station.forecourt,null);
    assert.equal(p.landmarks.length,0);
    assert.equal(p.greens.length,0);
    assert.ok(p.houses.every(h=>h.variant>=0&&h.variant<6));
    assert.ok(!parkAt(p,25,p.zc+50));
  } else assert.ok(p.houses.every(h=>h.variant>=6&&h.variant<=8));
  if (p.name==='ĐÀ NẴNG') {
    assert.ok(p.greens.some(g=>g.d0>0&&g.d1>0));
    assert.ok(p.greens.some(g=>g.d0<0&&g.d1<0));
  }
  console.log(p.name, city?'city':'small town',p.station.building.variant,p.houses.length,'houses');
}
console.log('PASS: 2 cities, 7 small towns; 9 stations.');
