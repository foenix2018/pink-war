import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createM11Neon,M11_NEON_PINK} from '../dist/m11-lighting.js';

test('neon keeps exact nearest source, color, range and fade while skipping repeated light property writes',()=>{
 const scene=new T.Scene(),mat=new T.MeshStandardMaterial({color:0x333333});
 const neon=createM11Neon(T,scene,{edge:mat,dark:mat},{low:true});
 const placed=scene.getObjectByName('M11 · éclairage de proximité des néons');assert(placed);
 const fixture={position:[-2,3,7],colour:0xb8edff,intensity:67,range:8};neon.addSource(fixture);
 const sources=[
  { position: [-95.60, 3.68, 59.13], colour: M11_NEON_PINK, intensity: 46, range: 10.6 },
  { position: [-104, 5.95, 65.46], colour: M11_NEON_PINK, intensity: 55, range: 9.8 },
  { position: [-75.97, 9.68, 18.44], colour: M11_NEON_PINK, intensity: 22, range: 6.8 },
  { position: [-57.56, 14.25, -11.04], colour: M11_NEON_PINK, intensity: 36, range: 8.2 },
  fixture,
 ];
 let current=null,next=0,intensity=0,c=M11_NEON_PINK,range=10,position=[0,0,0],activeFrames=0;
 for(let i=0;i<100;i++){
  const t=i*.016,dt=.016;
  if(i===93){fixture.colour=0xfef1cc;fixture.range=11;}
  const j=Math.floor(i/20)%5;
  const [x,y,z]=j===3?[180,-20,-10]:sources[j].position;
  const eye={x,y,z};
  if(t<next-.15||t>=next){
   next=t+.12;
   const rank=sources.map(s=>({s,d:(x-s.position[0])**2+(y-s.position[1])**2+(z-s.position[2])**2}))
    .filter(x=>x.d<=(x.s.range+3)**2).sort((a,b)=>a.d-b.d);
   const found=rank[0]?.s??null;
   if(found!==current){intensity=0;current=found;if(current)position=current.position;}
  }
  if(current){c=current.colour;range=current.range;activeFrames++;}
  intensity+=((current?.intensity||0)-intensity)*(1-Math.exp(-dt*9));
  neon.update(t,dt,eye);
  assert.deepEqual(placed.position.toArray(),position);
  assert.deepEqual(placed.color.toArray(),new T.Color(c).toArray());
  assert.equal(placed.distance,range);assert.equal(placed.intensity,intensity);
 }
 const stats=neon.stats().propertyWrites;
 assert.equal(stats.activeFrames,activeFrames);
 assert(stats.colour+stats.range<activeFrames/3);
 neon.dispose();
});
