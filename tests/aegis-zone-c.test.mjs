import test from 'node:test';
import assert from 'node:assert/strict';
import {ZC_DATA} from '../dist/aegis-zone-c-data.js';
import {ZC_DECKS,ZC_COLLIDERS,ZC_STAIRS,ZC_STATIONS,zcPoint,zcLocal,zcSupport,zcSurfaces,wrapZoneCNavigation,carveZoneCOpening,installZoneCLayout} from '../dist/aegis-zone-c-layout.js';
const base={path:(a,b)=>[a,b],inRoom:()=>true,free:()=>true,walkPoint:p=>p,clear:()=>true};
const layout={colliders:[],rooms:[],stations:[]};installZoneCLayout(layout);
const n=wrapZoneCNavigation(base,layout);
const near=(p,q,r=.5)=>Math.hypot(p.x-q.x,p.z-q.z)<r;
test('exact old door coordinate, deck support at entrance, bounded cavern',()=>{assert.equal(zcPoint(0,0).x,-26.63);assert.equal(zcPoint(0,0).z,39.95);for(const q of [zcPoint(0,0),zcPoint(0,9),zcPoint(0,10),zcPoint(0,65.6)])assert.ok(zcSupport(q.x,q.z,-4.59));assert.equal(zcSupport(zcPoint(0,67).x,zcPoint(0,67).z),false);assert.equal(zcSupport(zcPoint(24,22).x,zcPoint(24,22).z),false);});
test('existing wall bounded carve preserves both sides, head and other objects',()=>{const old={id:'service-west',kind:'wall',x:-26.85,z:27.25,y:-4.6,hx:.14,hz:14.25,height:3.88};const furniture={id:'immutable',kind:'furniture',x:-26.8,z:39.95,y:-4.6,hx:.16,hz:.15,height:.4};const a=carveZoneCOpening([old,furniture]);assert.ok(a.includes(furniture));assert.ok(a.some(c=>c.id.startsWith('service-west')&&c.y>=-1.25));assert.ok(!a.some(c=>c!==furniture&&Math.abs(c.x+26.85)<c.hx&&Math.abs(c.z-39.95)<c.hz&&c.y<-4.5&&c.y+c.height>-3.6));assert.ok(a.some(c=>c.id.startsWith('service-west')&&Math.abs(c.z-30)<c.hz));});
test('uninterrupted aisle on ground, crops and tanks block traversal',()=>{for(let s=11;s<57;s+=.7)for(let u=-3.2;u<=3.2;u+=.8){const p=zcPoint(u,s);assert.ok(n.free(p.x,p.z,p.y),[u,s]);}const bed=zcPoint(-17.9,16.45);assert.equal(n.free(bed.x,bed.z,bed.y),false);const tank=zcPoint(-18.5,61.2);assert.equal(n.free(tank.x,tank.z,tank.y),false);});
test('both greenhouses, cultivation, water plant, ventilation, court and upper dwellings connected with true stair geometry',()=>{
 const a=zcPoint(0,11.3);
 const points=[['crop',-15.35,16.4,0],['serre',-16.6,36.3,0],['serre2',-16.6,47.9,0],['hydro',-10.65,38.8,0],['water',-19.85,56.2,0],['vent',0,62,0],['court',7.0,18,0],['b1 lower',8.125,35.6,0],['b1 upper',8.125,35.6,3.15],['b2 upper',13.0,49.8,3.15]];
 for(const [id,u,s,h]of points){const p=zcPoint(u,s,h),r=n.path(a,p);assert.ok(r?.length,id);assert.ok(near(r.at(-1),p,.8),id+' endpoint '+JSON.stringify(zcLocal(r.at(-1))));if(h>0)assert.ok(r.some(q=>q.elevation> -4.5&&q.elevation<-1.6),id+' stair');const reverse=n.path(p,a);assert.ok(reverse?.length,id+' reverse');}
});
test('stair elevations monotone match 19 actual treads and solid upper slab',()=>{for(const f of ZC_STAIRS){let prev=-4.6;for(let i=0;i<f.steps;i++){const p=zcPoint(f.u,f.s0+(i+.5)*(f.s1-f.s0)/f.steps),t=zcSurfaces(p.x,p.z).find(v=>v.id===f.id);assert.ok(t);assert.ok(t.height>prev);assert.ok(Math.abs((t.height-prev)-3.15/19)<.001);prev=t.height;}assert.ok(Math.abs(prev+1.45)<.001);}});
test('visibility/door controls remain at reachable physical posts',()=>{for(const st of ZC_STATIONS){assert.ok(n.inRoom(st,st.room),st.id);if(st.id!=='zc-door-outer-a')assert.ok(n.free(st.x,st.z,st.y),st.id);}}); 
