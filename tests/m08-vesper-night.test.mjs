import test from 'node:test';
import assert from 'node:assert/strict';
import {VESPER_NIGHT as N,VESPER_PBR as P,VESPER_NIGHT_DISTRICT as D,officePane} from '../dist/m08-vesper-night.js';
import {renderVesperServiceCentre} from '../dist/m08-vesper-east.js';
import {SERVICE_SHEDS,JANUS_SKY} from '../dist/m08-janus-depth.js';
const rgb=k=>[(k>>16)&255,(k>>8)&255,k&255],high=k=>Math.max(...rgb(k));

test('night palette avoids bright flat glazing and separates charcoal, steel and asphalt responses',()=>{
 for(const key of ['charcoal','zinc','darkPane','petrolPane','amberPane','farDark','farPetrol','farAmber','yard','road','walk'])
  assert(high(N[key])<=103,key);
 const [r,g,b]=rgb(N.amberPane);assert(r>g&&g>b);
 assert(P.charcoal.roughness>P.zinc.roughness&&P.zinc.roughness>P.glass.roughness);
 assert(P.road.roughness>.80&&P.road.metalness<.05);
 assert(Object.values(D).flat().every(k=>high(k)<111));
 assert(JANUS_SKY.endsWith('janus-front-orage.webp'));
});
test('window runs are mostly unlit with individually shaded bays, not uniform ribbons',()=>{
 const keys=[];
 for(let s=0;s<3;s++)for(let f=0;f<2;f++)for(let i=0;i<6;i++)keys.push(officePane(i,f,s));
 assert(keys.filter(x=>x==='eastGlassDark').length>=22);
 assert(keys.filter(x=>x==='eastGlassWarm').length<8);
 assert.equal(new Set(keys).size,3);
 const M=new Proxy({},{get:(_,p)=>p}),parts=[];
 const s=SERVICE_SHEDS.find(a=>a.x===132);
 renderVesperServiceCentre(M,s,()=>{},(...p)=>parts.push(p),true);
 assert(parts.filter(([m,x,y])=>m==='eastGlassDark'&&y>=5&&x<124).length>=8);
 assert(parts.some(([m,x,y])=>m==='eastGlassWarm'&&y>=5&&x<124));
 assert(parts.filter(([m,x,y])=>m==='vesperDark'&&x<124&&y>=4.5).length>5);
});
