import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {ESCAPE_LAMPS,ESCAPE_RIBS,ESCAPE_Y,ESCAPE_X} from '../dist/m16-escape-tunnel-plan.js';
import {localTunnelLight,tunnelFixture,tunnelCofferingTone,paintTunnelDeck} from '../dist/m16-tunnel-atmosphere.js';

test('la lumière locale se fond quand elle passe d’un luminaire à l’autre dans chaque groupe',()=>{
 assert.equal(tunnelFixture(0).lens,'blue');
 assert.equal(tunnelFixture(8).lens,'warm');
 assert.equal(tunnelFixture(ESCAPE_LAMPS.length-1).lens,'blue');
 for(const slot of [0,1])for(let i=slot;i<ESCAPE_LAMPS.length-2;i+=2){
  const at=(ESCAPE_LAMPS[i]+ESCAPE_LAMPS[i+2])/2;
  const a=localTunnelLight(slot,at-.008),b=localTunnelLight(slot,at+.008);
  assert.notEqual(a.i,b.i);assert.ok(a.weight<.002&&b.weight<.002);
  assert.equal(localTunnelLight(slot,ESCAPE_LAMPS[i]).weight,1);
 }
});
test('les sièges des nervures restent sombres et la sortie gagne un ton plus froid',()=>{
 const rub=ESCAPE_RIBS[12], at=tunnelCofferingTone(rub,1.48);
 const away=tunnelCofferingTone(rub+1.12,1.48);
 assert.ok(at[0]<away[0]);
 const inner=tunnelCofferingTone(16,1.54),out=tunnelCofferingTone(39.35,1.54);
 assert.ok(inner[0]>inner[2]&&out[2]>out[0]&&out[2]>inner[0]);
});
test('le nouveau béton affleure sans recouvrir les films d’eau et sans dalle visible au seuil',()=>{
 const obj=paintTunnelDeck(T,{keep:x=>x,mesh:(g,m)=>new T.Mesh(g,m),compact:true});
 const p=obj.geometry.attributes.position,c=obj.geometry.attributes.color;
 assert.equal(c.itemSize,4);
 for(let i=0;i<p.count;i++){
  assert.ok(Math.abs(p.getX(i)-ESCAPE_X)<4.83);
  assert.ok(p.getY(i)>ESCAPE_Y&&p.getY(i)<ESCAPE_Y+.085);
  if(p.getZ(i)<-39.94||p.getZ(i)>40.18)assert.ok(c.getW(i)<.001);
 }
 assert.equal(obj.material.depthWrite,false);
 assert.equal(obj.renderOrder,1);
});
