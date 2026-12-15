import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {AREAS,DOORS,buildCollisions} from '../dist/m08-layout.js';
import {setShadowMode} from '../dist/shadow-options.js';
import {SHADOW_REACH,shadowReachWeight} from '../dist/shadow-reach-policy.js';
import {JANUS_NIGHT,JANUS_BANKS,janusAirSample,janusAirRegions,createJanusNight,attachJanusBanks,janusContactProfiles,attachJanusContacts,renderJanusWallPractical} from '../dist/m08-night-lighting.js';

test('each JANUS area has an authored mood, with clearer air indoors',()=>{
 for(const a of AREAS)assert(JANUS_NIGHT[a.id],a.id);
 assert(JANUS_NIGHT.antenne[0]>=JANUS_NIGHT.quai[0]);
 assert(JANUS_NIGHT.archives[0]<JANUS_NIGHT.quai[0]*.35);
 assert(JANUS_NIGHT.couloir[0]<JANUS_NIGHT.galerie[0]);
 assert.equal(janusAirSample(janusAirRegions(AREAS),88,-28).id,'couvert-est');
 assert.equal(janusAirSample(janusAirRegions(AREAS),98,-28).id,'open');
 const inner=janusAirSample(AREAS,-4.999,-10),outer=janusAirSample(AREAS,-5.001,-10);
 assert.equal(inner.adjacent,outer.id);assert.equal(outer.adjacent,inner.id);
 assert(Math.abs(inner.weight+outer.weight-1)<.00001);
});

test('junctions blend instead of popping; changing the fog never changes the sky or light direction',()=>{
 const scene=new T.Scene(),sky=new T.HemisphereLight(),ambient=new T.AmbientLight(),sun=new T.DirectionalLight();
 scene.background=new T.Texture();const image=scene.background;
 scene.fog=new T.FogExp2(0x282f3e,.009);
 sun.position.set(60,90,-40);const dir=sun.position.clone();
 const m=createJanusNight(T,scene,AREAS,{sky,ambient,sun});
 m.update(0,{x:52,z:68});const outside=scene.fog.density;
 m.update(.016,{x:-65,z:-70});assert(scene.fog.density<outside&&scene.fog.density>JANUS_NIGHT.archives[0]);
 for(let i=0;i<90;i++)m.update(.033,{x:-65,z:-70});
 assert(m.stats().fog<.0044&&m.stats().zone==='archives');
 assert.equal(scene.background,image);assert(sun.position.equals(dir));
});

test('fog banks only sit beyond the site; low quality batches them in one draw',()=>{
 const root=new T.Group();
 for(const f of JANUS_BANKS)assert(Math.abs(f.x)>100||Math.abs(f.z)>100);
 const layer=attachJanusBanks(T,root,true);
 assert.equal(root.children.length,1);assert.equal(layer.count,5);
 const mesh=root.children[0],{data,width,height}=mesh.material.map.image;
 assert(mesh.material.transparent&&!mesh.material.depthWrite);
 assert(data[((height-1)*width+(width>>1))*4+3]<data[(3*width+(width>>1))*4+3]);
 layer.dispose();assert.equal(root.children.length,0);
});

test('architectural shadows are anchored, do not stamp doors and respect all three options',()=>{
 const root=new T.Group(),obs=buildCollisions(),{floor,roof}=janusContactProfiles(obs);
 assert(floor.length>55&&roof.some(o=>o.kind==='dish-base'));
 assert(floor.every(o=>!o.door&&!o.walkableSurface&&!o.y));
 assert.equal(floor.filter(o=>o.kind==='wheel-contact').length,24);
 assert(floor.every(o=>o.kind!=='truck'));
 assert(roof.every(o=>o.y===6));
 const maps=attachJanusContacts(T,root,obs,true);
 const rendered=root.children[0].children.flatMap(o=>o.children);
 assert.equal(rendered.length,2);
 assert(rendered.every(o=>o.material.userData.pwShadowOverlay));
 setShadowMode('realistic');assert(rendered.every(o=>o.visible&&o.material.opacity>1));
 setShadowMode('soft');assert(rendered.every(o=>o.visible&&o.material.opacity===1));
 setShadowMode('off');assert(rendered.every(o=>!o.visible));
 assert.equal(shadowReachWeight(SHADOW_REACH),0);
 setShadowMode('realistic');maps.dispose();assert.equal(root.children.length,0);
});

test('wall practicals are mounted on real wall runs and do not obstruct existing openings',()=>{
 const pieces=[],m=new Proxy({},{get:(_,p)=>p}),source=renderJanusWallPractical(T,m,(...p)=>pieces.push(p));
 const walls=buildCollisions({open:DOORS.map(o=>o.id)}).filter(o=>o.kind==='wall');
 assert.equal(source.length,8);
 for(const l of source){
  assert(walls.some(o=>Math.abs(o.x-l.x)<o.hx+.33&&Math.abs(o.z-l.z)<o.hz+.33&&o.height>l.y),[l.x,l.z]);
  assert(l.aim[1]<l.y&&l.angle<.58&&l.range<=16);
 }
 assert.equal(pieces.filter(p=>p[0]==='coolOpal').length,source.length);
});
