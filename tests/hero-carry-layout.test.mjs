import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createBackRack} from '../dist/hero-gear.js';
import {carryThighLandmark,fitDorsalDisplay,fitThighDisplay,armorCarrySurface,visualPackRear,visualPackCarrier} from '../dist/hero-carry-layout.js';
const display=i=>{const g=new T.Group();g.name='Arme emportée / '+i;const mesh=new T.Mesh(new T.BoxGeometry(.06,.18,i===0?.34:.95));mesh.position.set(.007,.032,-.21);g.add(mesh);return g;};
const gun={userData:{createStowed:display}};
const close=(a,b,d=1e-7)=>Math.abs(a-b)<d;
test('existing rear display is vertically centered, broadside flat and touches the visual carrier, with bounds clear of head/legs',()=>{
 for(const hero of ['ghju','lylu'])for(const civil of [false,true])for(const pack of [null,.41]){
  const o=display(1),fit=fitDorsalDisplay(T,o,{hero,civil,bodyBack:.23,packBack:pack});
  assert.ok(fit);const q=o.quaternion,muzzle=new T.Vector3(0,0,-1).applyQuaternion(q),face=new T.Vector3(0,1,0).applyQuaternion(q);
  assert.ok(close(muzzle.y,-1)&&close(muzzle.x,0)&&close(muzzle.z,0)&&Math.abs(face.x)>.999);
  assert.ok(close(fit.box.getCenter(new T.Vector3()).x,0));
  assert.ok(fit.box.min.z>=(pack??.23)+.0089);
  assert.ok(fit.box.max.y<=(civil?(hero==='ghju'?1.38:1.50):(hero==='ghju'?1.54:1.60))+1e-7,'keep upper stock below head');
  assert.ok(fit.box.min.y>=(civil?(hero==='ghju'?.57:.62):.62)-1e-7);
  assert.ok(fit.box.getSize(new T.Vector3()).x>fit.box.getSize(new T.Vector3()).z);
 }
});
test('pistol visual has a separate thigh frame, follows each individual upper leg and leaves active weapon absent',()=>{
 const torso=new T.Bone(),left=new T.Bone(),right=new T.Bone(),back=new T.Group(),L=new T.Group(),R=new T.Group();
 left.name='mixamorigLeftUpLeg';right.name='mixamorigRightUpLeg';torso.add(back);left.add(L);right.add(R);
 const lm={left:carryThighLandmark(T,new T.Vector3(-.15,1.04,.01),new T.Vector3(-.17,.60,.03),'left'),right:carryThighLandmark(T,new T.Vector3(.15,1.04,.01),new T.Vector3(.17,.60,.03),'right')};
 const rack=createBackRack(T,back,{left:L,right:R},{hero:'ghju',landmarks:lm});
 const props=g=>g.children.filter(x=>x.userData.stowedVisual);
 rack.update(gun,[7,1],null,undefined,{bodyBack:.23,thighOuter:{left:-.26,right:.26}});
 assert.equal(props(L).length,1);assert.equal(props(R).length,1);assert.equal(props(back).length,1);
 assert.equal(props(L)[0].parent.parent,left);assert.equal(props(R)[0].parent.parent,right);
 const a=props(L)[0].getWorldPosition(new T.Vector3()),b=props(R)[0].getWorldPosition(new T.Vector3());
 left.rotation.x=.8;left.updateMatrixWorld(true);assert.ok(a.distanceTo(props(L)[0].getWorldPosition(new T.Vector3()))>.1);assert.ok(b.distanceTo(props(R)[0].getWorldPosition(new T.Vector3()))<1e-7);
 rack.update(gun,[7,1],7);assert.equal(props(L).length,0);assert.equal(props(R).length,0);assert.equal(props(back).length,1);
 rack.update(gun,[7,1],1);assert.equal(props(back).length,0);assert.equal(props(L).length,1);assert.equal(props(R).length,1);
 rack.update(gun,[],null);assert.equal(props(L).length+props(R).length+props(back).length,0);
 const rack2=createBackRack(T,back,{left:L,right:R},{hero:'lylu',landmarks:lm});
 rack2.update(gun,[0,1],null);assert.equal(props(L).length,0);assert.equal(props(R).length,1);
});
test('thigh positioning uses the anatomical landmark, not a fixed hip or lateral-sign guess',()=>{
 const l=carryThighLandmark(T,new T.Vector3(.14,1.01,0),new T.Vector3(.19,.62,-.04),'left');
 const o=display(0),fit=fitThighDisplay(T,o,{landmark:l,side:'left',outer:.255});
 assert.ok(fit.sign===1,'bone position determines which lateral face belongs to this named leg');
 assert.ok(fit.box.min.x>.255);
 const direction=l.knee.clone().sub(l.hip).normalize();assert.ok(direction.dot(new T.Vector3(0,0,-1).applyQuaternion(o.quaternion))>.99999);
 assert.ok(Math.abs(fit.box.getCenter(new T.Vector3()).y-l.center.y)<1e-7);
});
test('pack measurement ignores hidden enclosure and transient particles',()=>{
 const root=new T.Group(),rack=new T.Group(),pack=new T.Group();root.add(rack,pack);
 const mesh=new T.Mesh(new T.BoxGeometry(.2,.3,.2));mesh.position.z=.30;pack.add(mesh);
 const hidden=new T.Mesh(new T.BoxGeometry(.1,.1,.4));hidden.position.z=.75;hidden.visible=false;pack.add(hidden);
 const fx=new T.Mesh(new T.BoxGeometry(.1,.1,.9));fx.name='Jetpack / flame';pack.add(fx);
 assert.ok(close(visualPackRear(T,pack,rack),.4));
 pack.visible=false;assert.equal(visualPackRear(T,pack,rack),null);
});
test('civil magnetic pad connects a tapered jacket to the carried visual without a floating gap',()=>{
 const back=new T.Group(),right=new T.Group(),rack=createBackRack(T,back,{right},{hero:'lylu',civil:true});
 rack.update(gun,[0,1],null,undefined,{bodyBack:.18,backSlices:Array.from({length:18},(_,i)=>[.8+i*.04,.095])});
 const pad=back.children.find(o=>o.name==='Fixation magnétique dorsale'),prop=back.children.find(o=>o.userData.stowedVisual);
 assert.ok(pad&&prop);back.updateMatrixWorld(true);
 const a=new T.Box3().setFromObject(pad),b=new T.Box3().setFromObject(prop);
 assert.ok(a.min.z<=.095&&a.max.z>=b.min.z,'mount bridges the actual visible jacket and nearest face of the cargo');
});

test('pack-mounted carrier uses the actual upper body casing rather than a floating lower pad',()=>{
 const root=new T.Group(),back=new T.Group(),pack=new T.Group(),right=new T.Group();root.add(back,pack,right);
 const casing=new T.Mesh(new T.BoxGeometry(.20,.24,.14));casing.position.set(0,1.31,.29);pack.add(casing);
 const side=new T.Mesh(new T.BoxGeometry(.10,.24,.18));side.position.set(.13,1.31,.32);pack.add(side);
 const m=visualPackCarrier(T,pack,back);assert.ok(Math.abs(m.y-1.31)<1e-6&&Math.abs(m.contact-.36)<1e-6);
 const rack=createBackRack(T,back,{right},{hero:'lylu'});rack.update(gun,[0,1],null,undefined,{bodyBack:.20,packMounted:true,packBack:m.back,packContact:m.contact,packY:m.y});
 root.updateMatrixWorld(true);const pad=back.children.find(o=>o.name==='Fixation magnétique dorsale'),prop=back.children.find(o=>o.userData.stowedVisual);assert.ok(pad&&prop);
 const a=new T.Box3().setFromObject(pad),b=new T.Box3().setFromObject(prop);assert.ok(a.min.z<m.contact&&a.max.z>b.min.z&&pad.position.y>1.2);
});
