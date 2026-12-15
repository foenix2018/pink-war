import {createGroundOcclusion} from './world-shadows.js';
import {JANUS_CANOPY} from './m08-junctions.js';
import {EAST_CEILING_LIMITS} from './m08-east-corridor.js?v=7';

// Fog remains the level's ordinary depth fog: no post-processing pass.
// Different air in a corridor and outside, with soft transitions at doorways.
export const JANUS_NIGHT=Object.freeze({
 open:[.0156,0x354858,1.08,.32,2.50,1.10],
 entree:[.0153,0x354858,1.10,.33,2.45,1.10],
 quai:[.0168,0x384d5d,1.11,.34,2.35,1.16],
 antenne:[.0177,0x405667,1.16,.33,2.43,1.14],
 ateliers:[.0070,0x273440,1.13,.37,1.13,1.15],
 centre:[.0059,0x253445,.92,.30,.58,1.18],
 couloir:[.0039,0x242c38,1.12,.33,.79,1.12],
 securite:[.0047,0x292f3e,1.19,.36,.83,1.14],
 archives:[.0042,0x263645,.84,.27,.39,1.18],
 galerie:[.0072,0x344452,1.14,.36,.98,1.19],
 supervision:[.0049,0x30374a,1.27,.39,.83,1.13],
 'couvert-est':[.0061,0x324452,1.17,.37,1.22,1.16],
 ascenseur:[.0048,0x2a3946,1.13,.37,1.04,1.14]
});
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const contains=(a,x,z)=>x>=a.x1&&x<=a.x2&&z>=a.z1&&z<=a.z2;
export function janusAirSample(areas,x,z){
 const area=areas.find(a=>contains(a,x,z));
 if(!area)return {id:'open',adjacent:'open',weight:1};
 const sides=[[x-area.x1,area.x1-.12,z],[area.x2-x,area.x2+.12,z],[z-area.z1,x,area.z1-.12],[area.z2-z,x,area.z2+.12]];
 const [edge,X,Z]=sides.reduce((a,b)=>a[0]<=b[0]?a:b);
 const adjacent=edge<2.5?(areas.find(a=>contains(a,X,Z))?.id??'open'):area.id;
 return {id:area.id,adjacent,weight:.5+.5*smooth(edge/2.5)};
}
export function janusAirRegions(areas){
 const f=JANUS_CANOPY.floor;
 return [{id:'couvert-est',x1:f.x-f.hx,x2:f.x+f.hx,z1:EAST_CEILING_LIMITS.z1,z2:-20},...areas];
}
export function createJanusNight(T,scene,areas,{sky,ambient,sun}){
 areas=janusAirRegions(areas);
 let last='',initialized=false,practical=1,score={zone:'open',fog:0};
 const local=new T.Color(),other=new T.Color(),target=new T.Color();
 function update(dt,eye){
  const {id,adjacent,weight:w}=janusAirSample(areas,eye.x,eye.z);
  const v=JANUS_NIGHT[id]??JANUS_NIGHT.open,o=JANUS_NIGHT[adjacent]??JANUS_NIGHT.open,key=id+':'+adjacent;
  if(key!==last){local.setHex(v[1]);other.setHex(o[1]);last=key;}
  const a=initialized?1-Math.exp(-Math.max(0,Math.min(dt,.20))*3.9):1;
  const goal=i=>o[i]+(v[i]-o[i])*w;
  scene.fog.density+=(goal(0)-scene.fog.density)*a;
  scene.fog.color.lerp(target.copy(other).lerp(local,w),a);
  sky.intensity+=(goal(2)-sky.intensity)*a;
  ambient.intensity+=(goal(3)-ambient.intensity)*a;
  sun.intensity+=(goal(4)-sun.intensity)*a;
  practical+=(goal(5)-practical)*a;
  initialized=true;score={zone:id,fog:+scene.fog.density.toFixed(5)};
 }
 return {update,practical:()=>practical,stats:()=>score};
}

// Low wet-air layers at the site's exposed edges, below the city silhouettes.
// Root offsets set from the existing map perimeter. Nothing intersects a doorway.
export const JANUS_BANKS=Object.freeze([
 {x:109,z:0,y:.27,w:114,h:9,yaw:Math.PI/2},
 {x:117,z:-18,y:.30,w:138,h:14,yaw:Math.PI/2},
 {x:121,z:57,y:.21,w:64,h:5.2,yaw:Math.PI/2},
 {x:6,z:106,y:.28,w:148,h:10,yaw:0},
 {x:14,z:116,y:.29,w:122,h:14,yaw:0},
 {x:7,z:-109,y:.34,w:150,h:14,yaw:0},
 {x:-111,z:-14,y:.27,w:142,h:10,yaw:Math.PI/2},
 {x:-120,z:30,y:.35,w:96,h:13,yaw:Math.PI/2}
].map(Object.freeze));
export function attachJanusBanks(T,root,low){
 const w=128,h=32,data=new Uint8Array(w*h*4);
 for(let iy=0;iy<h;iy++)for(let ix=0;ix<w;ix++){
  const u=(ix+.5)/w,v=(iy+.5)/h,i=(iy*w+ix)*4;
  const ridge=.70+.12*Math.sin(16*u)+.09*Math.sin(41*u+12*v)+.06*Math.sin(69*u-21*v);
  const a=smooth(u/.15)*smooth((1-u)/.15)*smooth(v/.10)*(1-v)**2.7*ridge;
  data[i]=data[i+1]=data[i+2]=255;data[i+3]=Math.round(255*a);
 }
 const map=new T.DataTexture(data,w,h);map.needsUpdate=true;map.generateMipmaps=true;
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
 const material=new T.MeshBasicMaterial({map,color:0x788e9d,transparent:true,opacity:.57,depthWrite:false,forceSinglePass:true,
  side:T.DoubleSide,fog:false,toneMapped:false});
 const geometry=new T.PlaneGeometry(1,1);
 const fields=JANUS_BANKS.filter((_,i)=>!low||[0,1,3,5,6].includes(i));
 const mesh=new T.InstancedMesh(geometry,material,fields.length),pose=new T.Object3D();
 for(const [i,p] of fields.entries()){
  pose.position.set(p.x,p.y+p.h/2,p.z);pose.rotation.y=p.yaw;pose.scale.set(p.w,p.h,1);
  pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);
 }
 mesh.computeBoundingSphere();mesh.instanceMatrix.needsUpdate=true;
 mesh.name='JANUS / brume basse du périmètre';mesh.userData.noWorldShadow=true;root.add(mesh);
 return {count:fields.length,dispose(){mesh.removeFromParent();map.dispose();material.dispose();geometry.dispose();}};
}

const solidDecor=new Set(['guardhouse','booth','container','truck','pillar','assembly','robot-arm','parts','forklift','cabinet',
 'console-row','desk','drone-rack','rack','console-ring','cooling','relay-service-cabinet','exfil-terrestrial-cabinet','fps-cover']);
export function janusContactProfiles(obstacles){
 const floor=[],roof=[];
 for(const o of obstacles){
  if(!solidDecor.has(o.kind)||o.walkableSurface||o.hx*o.hz>=185)continue;
  const y=o.y||0;
  if(y!==0&&!(o.kind==='relay-service-cabinet'&&Math.abs(y-6)<.08))continue;
  // Use the Blender wheel positions, not the broad rectangular truck collider.
  if(o.kind==='truck'){
   const yaw=o.yaw||0,c=Math.cos(yaw),s=Math.sin(yaw);
   for(const z of [-7.8,-4.83,5.47,6.74,8.01])for(const x of (z===-4.83?[-1.096,-.875,.875,1.096]:[-1.087,1.087])){
    floor.push({kind:'wheel-contact',x:o.x+c*x+s*z,z:o.z-s*x+c*z,hx:z===-4.83?.157:.196,hz:.219,y:0,height:.38,shadowStrength:.38});
   }
   floor.push({...o,kind:'truck-underbody',hx:.84,hz:7.42,z:o.z+.18,shadowStrength:.15});
   continue;
  }
  const shadowStrength=o.kind==='rack'||o.kind==='container'?.28:.23;
  (y>1?roof:floor).push({...o,shadowStrength, y: y>1 ? 6 : 0});
 }
 // The dish's real pedestal sits above the accessible relay floor.
 roof.push({kind:'dish-base',x:90,z:-88,hx:1.75,hz:1.75,y:6,height:.38,shadowStrength:.30});
 return {floor,roof};
}
export function attachJanusContacts(T,root,obstacles,low){
 const {floor,roof}=janusContactProfiles(obstacles),g=new T.Group();
 g.name='JANUS / ombres de contact architecturales';root.add(g);
 const maps=[createGroundOcclusion(T,g,floor,{compact:low,floor:.009}),createGroundOcclusion(T,g,roof,{compact:true,floor:6.008})];
 return {count:floor.length+roof.length,dispose(){maps.forEach(a=>a.dispose());g.removeFromParent();}};
}

// Three kinds of real luminaires: wall task lights, louvered grazers and ramp fittings.
// Placement is on continuous wall runs. Normal-facing geometry stays clear of doorways.
export const JANUS_WALL_PRACTICALS=Object.freeze([
 ['entree','z',70,-36,3.54,1,0xdbeafa,96,12],
 ['quai','z',30,4.7,4.36,1,0xc3deef,111,15],
 ['quai','z',30,37.9,4.36,1,0xd9e8f4,110,15],
 ['ateliers','x',-5,41,4.21,-1,0xd5e3f0,134,16],
 ['couloir','z',0,-32,3.05,-1,0xd4e8f6,74,9],
 ['archives','x',-35,-65,3.72,-1,0xc2e0f3,96,12],
 ['galerie','z',-55,16.9,3.94,1,0xd9e9fa,91,12],
 ['ascenseur','x',76,-8.5,2.69,1,0xbddeee,78,10]
].map(Object.freeze));
export function renderJanusWallPractical(T,M,piece){
 const sources=[];
 for(const [area,axis,f,u,y,side,color,intensity,range] of JANUS_WALL_PRACTICALS){
  const along=axis==='z';
  const position=(alongCoord,k,yp)=>along?[alongCoord,yp,f+side*k]:[f+side*k,yp,alongCoord];
  const draw=(m,c,yp,k,w,h,d)=>piece(m,...position(c,k,yp),along?w:d,h,along?d:w);
  draw(M.graphite,u,y-.025,.293,.48,.48,.105);
  draw(M.agedSteel,u,y+.13,.427,.82,.22,.33);
  draw(M.steel,u,y+.097,.452,.78,.045,.30);
  draw(M.coolOpal,u,y+.09,.49,.665,.023,.174);
  for(const a of [-1,1]){
   draw(M.steel,u+a*.199,y+.011,.36,.080,.13,.14);
   draw(M.dark,u+a*.22,y+.083,.518,.032,.082,.14);
  }
  draw(M.graphite,u,y+.338,.282,.076,.57,.079);
  const [x,sy,z]=position(u,.57,y+.076);
  sources.push({area,x,y:sy,z,aim:position(u+(area==='quai'?.86:.40),area==='quai'?3.88:2.55,.14),angle:.53,intensity,range,color:new T.Color(color)});
 }
 return sources;
}
