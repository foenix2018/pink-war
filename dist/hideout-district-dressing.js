import {Assembly,bevelBox,matrix} from './geo.js';
import {DISTRICT_ENTRIES} from './hideout-district-layout.js';

// Surface-mounted secondary architecture, deliberately kept off the public route.
const BAYS=Object.freeze([
 {x:-23.0,z:11.55,w:3.58,tint:0xd08b4d},
 {x:-14.8,z:11.55,w:4.20,tint:0x669f9b},
 {x:-8.98,z:11.9,w:2.45,tint:0xab5482},
 {x: 8.96,z:11.9,w:2.44,tint:0x4c9f96},
 {x: 14.56,z:11.55,w:4.16,tint:0x587ca3},
 {x: 23.1,z:11.55,w:3.58,tint:0xa7a577}
]);
export const STREET_BAYS=BAYS;
export function createStreetDressing(T,{low=false}={}){
 const root=new T.Group();root.name='Rue des Passerelles / devantures et lumière';
 const parts=new Assembly(),owned=[];
 const material=(color,metalness=.52,roughness=.69,extra={})=>{
  const m=new T.MeshStandardMaterial({color,metalness,roughness,...extra});owned.push(m);return m;
 };
 const frame=material(0x26373e),gutter=material(0x1b2529,.55,.72),al=material(0x7d8b8c,.70,.58);
 const glass=material(0x243b41,.44,.28),rubber=material(0x2a3033,.15,.85);
 const box=(m,s,p,r=.018)=>{const g=r?bevelBox(...s,r,1):new T.BoxGeometry(...s);parts.add(g,m,matrix(p),false);g.dispose();};
 for(const [index,b] of BAYS.entries()){
  const {x,z,w,tint}=b,face=z+.173,c=new T.Color(tint);
  const panel=material(c.clone().multiplyScalar(.49),.46,.74);
  const lamp=material(c.clone().multiplyScalar(.46),.12,.34,{emissive:c,emissiveIntensity:1.75});
  // Repairable backplate, separate panel cassettes and an accessible kickplate.
  box(frame,[w,1.95,.067],[x,1.103,face],.028);
  box(gutter,[w-.045,.106,.106],[x,.175,face+.033]);
  const span=(w-.185)/3;
  for(let i=0;i<3;i++){
   const xx=x+(i-1)*span;
   box(panel,[span-.038,.93,.039],[xx,.737,face+.047],.022);
   box(glass,[span-.070,.48,.026],[xx,1.407,face+.050],.012);
   for(let j=0;j<4;j++)box(al,[span-.12,.014,.025],[xx,1.239+j*.098,face+.066],.002);
   for(const side of [-1,1])box(rubber,[.043,.39,.027],[xx+side*(span*.5-.056),1.405,face+.067],.003);
   box(gutter,[span*.32,.034,.045],[xx,1.087,face+.072],.005);
  }
  for(const s of [-1,1]){
   const xx=x+s*(w*.5-.07);
   box(al,[.077,1.55,.085],[xx,1.04,face+.061],.015);
   for(const y of [.36,1.71])box(frame,[.089,.066,.103],[xx,y,face+.072],.006);
  }
  // Slim tubes are mounted under the eave rather than floating in the street.
  box(gutter,[w*.68,.099,.111],[x,1.85,face+.065],.010);
  for(const f of [-.24,0,.24])box(lamp,[w*.19,.027,.035],[x+w*f,1.833,face+.127],.005);
  box(al,[.19,.103,.057],[x+w*.37,1.85,face+.087],.012);
  if(!low||index%2===0)box(gutter,[w-.13,.069,.056],[x,2.045,face+.061],.006);
 }
 const meshes=parts.build(root);for(const item of parts.items)item.geometry.dispose();parts.items.length=0;
 const lamps=[0,1].map(()=>{
  const m=new T.PointLight(0xff85be,0,6.6,2);m.layers.enableAll();root.add(m);return m;
 });
 const tint={home:0xffbc8d,outfit:0xf663b3,gym:0x68efd0,command:0xff9e4f,clinic:0x66acff};
 const sources=Object.entries(DISTRICT_ENTRIES).map(([id,q])=>({...q,tint:tint[id]}));
 let first,second;
 function update(player){
  const outside=player&&Math.abs(player.elevation??0)<.85&&player.z>10.9&&player.z<18.4;
  let e1=null,e2=null,m1=Infinity,m2=Infinity;
  if(outside)for(const e of sources){
   const d=Math.abs(e.x-player.x);
   if(d<m1){e2=e1;m2=m1;e1=e;m1=d;}else if(d<m2){e2=e;m2=d;}
  }
  if(e1===first&&e2===second)return;
  first=e1;second=e2;
  for(let i=0;i<lamps.length;i++){
   const p=i===0?first:second,light=lamps[i];
   light.visible=!!p;
   if(p){light.position.set(p.x,2.38,p.z+.63);light.color.setHex(p.tint);light.intensity=i===0?48:26;}
  }
 }
 update(null);
 return{root,update,snapshot:()=>({bays:BAYS.length,lightPool:lamps.length}),dispose(){root.removeFromParent();for(const m of meshes)m.geometry.dispose();for(const m of owned)m.dispose();}};
}
