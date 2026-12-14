import {GLTFLoader} from './vendor/addons/loaders/GLTFLoader.js';
import {Assembly} from './geo.js';

export const SERVER_BAY=Object.freeze({x1:68,x2:82,z1:-42,z2:-24,entry:75,opening:2.85,head:3.34,height:6.6});
const rack=Object.freeze([
 [71.34,-30.0,1],[71.34,-31.05,1],[71.34,-32.10,1],
 [78.70,-34.9,-1],[78.70,-36,-1],[78.70,-37.1,-1],
].map(Object.freeze));
const panel={x:75.7,z:-39.25,hx:1.55,hz:.50,h:1.64};
const chill={x:70.82,z:-39.05,hx:.84,hz:.60,h:2.66};
const s=SERVER_BAY;
export function isServerApron(x,z){return x>67.80&&x<76.43&&z>-24.38&&z<-21.28;}
export function serverRoomShade(x,z){
 if(x<=68.39||x>=81.61||z<=-41.61||z>=-24.38)return 0;
 const t=Math.min(1,(-24.38-z)/2.95);
 return t*t*(3-2*t);
}
export function serverRoomColliders(Y){
 const rect=(id,kind,a,b,c,d,top,base=0)=>({id,kind,x:(a+b)/2,z:(c+d)/2,hx:(b-a)/2,hz:(d-c)/2,y:Y+base,top:Y+top,height:top-base,ry:0,yaw:0,surface:kind==='server-wall'?'concrete':'metal',navPad:.16,serverElevated:base>0});
 const [lo,hi]=[s.entry-s.opening/2,s.entry+s.opening/2],wall=(id,a,b,c,d)=>rect(id,'server-wall',a,b,c,d,s.height);
 const prop=(id,x,z,hx,hz,h)=>rect(id,'VEILLE équipement',x-hx,x+hx,z-hz,z+hz,h);
 return [
  wall('m07-serveurs-ouest',68,68.39,-42,-24),wall('m07-serveurs-est',81.61,82,-42,-24),
  wall('m07-serveurs-fond',68.38,81.62,-42,-41.61),
  wall('m07-serveurs-jambage-g',68.38,lo,-24.39,-24),wall('m07-serveurs-jambage-d',hi,81.62,-24.39,-24),
  rect('m07-serveurs-linteau','server-wall',lo,hi,-24.39,-24,s.height,s.head),
  rect('m07-serveurs-plafond','server-wall',68.37,81.63,-41.64,-24.36,6.51,3.98),
  ...[-1,1].map(k=>prop('m07-serveurs-vantail-'+k,75+k*1.35,-25.03,.062,.64,3.21)),
  ...rack.map(([x,z],i)=>prop('m07-baie-'+i,x,z,.54,.46,2.45)),
  prop('m07-console-veille',panel.x,panel.z,panel.hx,panel.hz,panel.h),
  prop('m07-filtration-veille',chill.x,chill.z,chill.hx,chill.hz,chill.h),
 ];
}

export function mountM07ServerRoom(T,scene,Y,{low=false,loader=new GLTFLoader()}={}){
 const root=new T.Group();root.name='VEILLE · salle des serveurs';root.position.y=Y;scene.add(root);
 const make=(name,color,metalness=0,roughness=.66)=>new T.MeshStandardMaterial({name,color,metalness,roughness});
 const clad=make('VEILLE · panneaux intérieurs émaillés',0x727d7b,.18,.72);
 const steel=make('VEILLE · inox brossé et galvanisé',0x76838a,.62,.40);
 const dark=make('VEILLE · acier satiné graphite',0x303f43,.40,.65);
 const seam=make('VEILLE · joints et ancrages',0x1e292a,.12,.87);
 const diffuser=make('VEILLE · diffuseur opalin',0xc6d9cd,.08,.54);
 diffuser.emissive.setHex(0xc3e7d8);diffuser.emissiveIntensity=.88;
 const amber=make('VEILLE · haute tension veilleuse',0x675039,.25,.49);
 amber.emissive.setHex(0xf4a35a);amber.emissiveIntensity=.69;
 const glass=make('VEILLE · verre de supervision',0x152729,.24,.31);
 const readout=make('VEILLE · télémétrie',0x70bba5,.14,.56);readout.emissive.setHex(0x75e7c7);readout.emissiveIntensity=.42;
 const A=new Assembly(), b=(m,w,h,d,x,y,z,rx=0)=>{const g=new T.BoxGeometry(w,h,d).rotateX(rx).translate(x,y,z);A.add(g,m,null,false);g.dispose();};
 // Original openings stay in the concrete shell; an insulated lining stops
 // at each jamb and backs the recessed ventilation openings on the inside.
 for(const x of [68.32,81.68]) for(let i=0;i<6;i++){
  const z=-40.14+i*2.9;
  b(clad,.14,3.98,2.875,x,1.99,z);b(dark,.14,.14,2.90,x, .07,z);
 }
 for(const z of [-41.68,-24.32]){
  for(const [a,d] of z< -40 ? [[68.37,81.63]] : [[68.37,73.575],[76.425,81.63]]){
   const count=Math.ceil((d-a)/2.75);
   for(let j=0;j<count;j++){
    const w=(d-a)/count,x=a+(j+.5)*w;
    b(clad,w-.021,3.98,.14,x,1.99,z);b(dark,w,.14,.14,x,.07,z);
   }
  }
 }
 // The exterior louvres terminate in flush filter registers on the lining.
 for(const side of [-1,1])for(let n=0;n<5;n++){
  const z=-39+n*3,x=75+side*6.51;
  b(steel,.07,1.115,2.04,x,1.91,z);
  b(seam,.021,.958,1.87,x-side*.05,1.91,z);
  for(let k=0;k<8;k++)b(dark,.036,.035,1.82,x-side*.07,1.47+k*.121,z);
 }
 for(const x of [70.5,73.5,76.5,79.5]){
  b(steel,2.04,1.10,.07,x,1.91,-41.50);
  b(seam,1.87,.95,.021,x,1.91,-41.452);
  for(let k=0;k<8;k++)b(dark,1.82,.035,.036,x,1.47+k*.121,-41.429);
 }
 b(clad,2.85,.64,.14,75,3.66,-24.32);
 for(const sign of [-1,1]){
  const x=75+sign*1.35;
  b(steel,.12,3.18,1.27,x,1.61,-25.03);b(dark,.15,.11,1.27,x,.15,-25.03);
  b(dark,.16,3.33,.16,x,1.665,-24.18);
  b(seam,.11,.25,.07,x-sign*.078,1.16,-24.54);
 }
 b(steel,2.85,.12,.48,75,3.28,-24.23); b(steel,2.83,.036,.47,75,.012,-24.03);
 b(amber,.032,.42,.036,76.54,1.41,-23.977);
 // Visible ceiling is a continuous fire lining, assembled from staggered
 // trays. Distinct supported ducts and overhead rails follow the racks.
 b(seam,13.28,.12,17.33,75,4.14,-33);
 for(let i=0;i<6;i++)for(let j=0;j<3;j++){
  const z=-40.22+i*2.89, x=70.58+j*4.42;
  b(clad,4.392,.075,2.867,x,4.027,z);
 }
 for(const [x,z,l] of [[71.34,-33.5,12.6],[78.70,-34.5,11.55]]){
  b(steel,.62,.36,l,x,3.77,z);
  for(let k=0;k<4;k++){
   const iz=z-l/2+.24+k*(l-.48)/3;
   b(dark,.655,.414,.061,x,3.77,iz);
   for(const dx of [-.35,.35])b(steel,.042,.41,.052,x+dx,3.81,iz);
  }
  for(const zz of [z+2.9,z-2.65])for(let n=0;n<6;n++)b(seam,.43,.018,.024,x,3.579,zz+(n-2.5)*.064);
 }
 for(const [x,z,sign] of rack){
  b(seam,1.09,.043,.94,x,.025,z);
  b(dark,.12,1.13,.124,x,3.022,z);
  b(steel,.21,.062,.23,x,3.59,z);
  b(steel,.07,.29,.12,x+sign*.16,3.41,z);
 }
 for(const z of [-27.4,-32.4,-37.4]){
  b(dark,2.85,.13,.36,75,3.94,z);
  b(diffuser,2.62,.038,.252,75,3.863,z);
 }
 // Passive service console: mounted displays and usable-looking controls;
 // no extra switch, journal, prompt or progression gate.
 b(dark,2.91,.73,.60,panel.x,.42,panel.z-.13);
 b(steel,3.10,.105,.94,panel.x,.832,panel.z);
 b(seam,2.88,.059,.36,panel.x,.901,panel.z+.18,-.17);
 for(let k=0;k<11;k++)b(steel,.15,.026,.072,panel.x+(k-5)*.202,.937,panel.z+.19);
 for(const dx of [-.65,.65]){
  b(steel,.116,.425,.26,panel.x+dx,1.09,panel.z-.28);
  b(dark,1.24,.645,.11,panel.x+dx,1.328,panel.z-.218,-.1);
  b(glass,1.155,.548,.019,panel.x+dx,1.331,panel.z-.153,-.1);
  for(let row=0;row<4;row++){
   b(readout,.44+(row%3)*.103,.012,.007,panel.x+dx-.137,1.459-row*.072,panel.z-.114-row*.0073);
   b(row===3?amber:readout,.075,.017,.007,panel.x+dx+.421,1.459-row*.072,panel.z-.114-row*.0073);
  }
 }
 b(dark,1.68,2.58,1.15,chill.x,1.36,chill.z);
 b(steel,1.71,.12,1.19,chill.x,.07,chill.z);
 b(steel,1.53,2.38,.086,chill.x,1.37,chill.z+.587);
 for(let i=0;i<12;i++)b(seam,1.28,.058,.031,chill.x,.32+i*.169,chill.z+.638);
 b(amber,.099,.034,.023,chill.x+.543,2.456,chill.z+.638);
 for(let i=0;i<2;i++){
  b(dark,.14,.97,.14,chill.x+(.5*i-.25),3.12,chill.z);
 }
 A.build(root,{name:'VEILLE · enveloppe, conduits et équipements'});for(const i of A.items)i.geometry.dispose();
 // Two local lights aim down along the racks. No added shadow map.
 for(const [x,z,t] of [[73.35,-31.09,0xd1e8e1],[76.69,-36.03,0xe5f2e3]]){
  const light=new T.SpotLight(t,132,7,.63,.79,2);
  light.position.set(x,3.81,z);light.target.position.set(x,0,z);root.add(light,light.target);
 }
 const blanks=new T.Group();root.add(blanks);
 const geom=new T.BoxGeometry(.83,2.38,.90);
 for(const [x,z,sign] of rack){const m=new T.Mesh(geom,dark);m.position.set(x,1.22,z);m.rotation.y=sign*Math.PI*.5;blanks.add(m);}
 let loaded=false;
 const ready=new Promise(resolve=>{
  loader.load('./assets/m07-serveurs/baie-veille.glb?v=2',gltf=>{
   const input=gltf.scene;input.updateMatrixWorld(true);
   const models=[];input.traverse(m=>{if(m.isMesh)models.push(m);});
   const q=new T.Object3D();
   for(const model of models){
    const group=new T.InstancedMesh(model.geometry,model.material,rack.length);
    group.name='VEILLE · '+model.material.name;
    rack.forEach(([x,z,sign],i)=>{
     q.position.set(x,.032,z);q.rotation.y=sign*Math.PI*.5;q.updateMatrix();
     group.setMatrixAt(i,q.matrix.clone().multiply(model.matrixWorld));
    });
    group.instanceMatrix.needsUpdate=true;group.computeBoundingSphere();group.receiveShadow=!low;root.add(group);
   }
   if(models.length){root.remove(blanks);geom.dispose();loaded=true;}
   resolve(loaded);
  },undefined,()=>resolve(false));
 });
 return {root,ready,stats:()=>({blender:loaded,racks:rack.length})};
}
