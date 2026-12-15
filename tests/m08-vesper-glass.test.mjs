import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {SERVICE_SHEDS} from '../dist/m08-janus-depth.js';
import {renderVesperServiceCentre,renderVesperEastSkyline} from '../dist/m08-vesper-east.js';
import {createVesperGlass,subtractFacadeWindows} from '../dist/m08-vesper-glass.js';

test('clear and petrol panes have both transmission by transparency and view-dependent environment reflection',()=>{
 const fallback=new T.Texture(),sky=new T.Texture();sky.mapping=T.EquirectangularReflectionMapping;
 const g=createVesperGlass(T,fallback);
 assert.equal(g.facts().source,'éclairage de secours');
 assert.equal(g.bindSky(sky),true);
 assert.deepEqual(g.facts(),{source:'ciel de JANUS',panes:2,transparent:true});
 for(const m of Object.values(g.panels)){
  assert(m.isMeshPhysicalMaterial);assert(m.transparent&&m.opacity<.35&&!m.depthWrite);
  assert(m.roughness<.25&&m.clearcoat>.8&&m.envMap===sky&&m.envMapIntensity>.88);
 }
 g.dispose();
});
test('wall apertures are cut out, not covered by a fake texture',()=>{
 const hole={z1:-31,z2:-27,y1:5.31,y2:6.83};
 const opaque=subtractFacadeWindows(-43,-14,4.52,10.76,[hole]);
 assert(opaque.every(a=>a.y1>=hole.y2||a.y2<=hole.y1||a.z1>=hole.z2||a.z2<=hole.z1));
 const area=r=>(r.z2-r.z1)*(r.y2-r.y1);
 assert(Math.abs(opaque.reduce((t,v)=>t+area(v),0)+area(hole)-29*(10.76-4.52))<1e-8);
});
test('street-facing optics look through actual openings towards recessed interior furniture',()=>{
 const mats=new Proxy({},{get:(_,p)=>p}),solids=[],pieces=[];
 const shed=SERVICE_SHEDS.find(a=>a.x===132);
 renderVesperServiceCentre(mats,shed,(...args)=>solids.push(args),(...args)=>pieces.push(args),false,true);
 const example=[[-25,1.52],[-31,5.9],[-29,8.52]];
 const front=shed.x-shed.halfX+2.35;
 for(const [z,y] of example){
  assert(!solids.some(([m,x1,x2,y1,y2,z1,z2])=>x1<front+2.0&&x2>front-.24&&y>y1&&y<y2&&z>z1&&z<z2),[z,y]);
 }
 const panes=pieces.filter(p=>['vesperClear','vesperPetrol'].includes(p[0]));
 assert(panes.length>=24);
 assert(pieces.filter(p=>p[0]==='vesperInner'&&p[1]>front+2).length>=6);
 assert(pieces.some(p=>p[0]==='vesperRoomLight'&&p[1]>front+2));
});
test('the four authored towers carry transparent panes and have their room cores inset',()=>{
 const M=new Proxy({vesperUseGlass:true},{get:(v,p)=>Object.hasOwn(v,p)?v[p]:p});
 const tower={x:194.44,z:-25.6,width:11.38,depth:9.46,top:80.91,yaw:6.29,sector:11,band:0};
 const calls=[];renderVesperEastSkyline(M,[tower],(...v)=>calls.push(v),()=>{},true);
 assert(calls.some(p=>p[0]==='vesperPetrol'));
 assert(calls.some(([m,x,y,z,w])=>m==='vesperTower'&&w<tower.width*1.18-1.42));
});
