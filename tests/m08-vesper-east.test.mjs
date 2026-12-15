import test from 'node:test';
import assert from 'node:assert/strict';
import {SERVICE_SHEDS} from '../dist/m08-janus-depth.js';
import {isVesperEastTower,renderVesperServiceCentre,renderVesperEastSkyline} from '../dist/m08-vesper-east.js';
const M=new Proxy({},{get:(_,p)=>p});
test('service centre has a larger recessed entry, three distinct stepped volumes and glass toward the approach',()=>{
 const s=SERVICE_SHEDS.find(a=>a.x===132),b=[],d=[];
 assert.equal(renderVesperServiceCentre(M,s,(...v)=>b.push(v),(...v)=>d.push(v),true),1);
 assert(b.length>=10&&d.length>=65);
 assert(b.every(([m,a,b,y1,y2,c,d])=>a<b&&y1<y2&&c<d&&a>119&&b<145));
 assert(d.some(([m,x,y])=>m==='eastGlassWarm'&&x<124&&y<1));
 assert(d.filter(([m,x,y])=>m==='eastShutter'&&x<124&&y<1).length===3);
});
test('only four front-row silhouettes are replaced; the decorative district stays well outside the playable map',()=>{
 const props=[
  {x:208.3,z:-86.28,width:20.05,depth:15.64,top:118.15,yaw:6.03,sector:11,band:0},
  {x:194.44,z:-25.6,width:11.38,depth:9.46,top:80.91,yaw:6.29,sector:11,band:0},
  {x:222.46,z:29.29,width:14.16,depth:13.4,top:99.62,yaw:.27,sector:0,band:0},
  {x:199.56,z:82.66,width:25.69,depth:17.68,top:59.63,yaw:.53,sector:0,band:0}
 ];
 assert(props.every(isVesperEastTower));
 assert(!isVesperEastTower({...props[0],band:1}));assert(!isVesperEastTower({...props[0],sector:2}));
 const pieces=[],base=[];
 const r=renderVesperEastSkyline(M,props,(...v)=>pieces.push(v),(...v)=>base.push(v),true);
 assert.deepEqual(r,{replaced:4,silhouettes:4});
 assert(base.every(([m,x1,x2])=>x1>=154&&x2>x1));
 assert(pieces.length<2450);
 assert(pieces.every(([m,x,y,z,w,h,d])=>Number.isFinite(y+z)&&x-Math.hypot(w,d)*.5>148&&w>0&&h>0&&d>0));
 assert.equal(pieces.filter(([m,x,y])=>y===-.65).length,4);
});
