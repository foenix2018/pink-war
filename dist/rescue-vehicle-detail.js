// Actual RLH CMIA ambulance and CCRM Gallin; see docs/vehicules-rlh.md.
import {createAmbulance} from './rlh/ambulance-model.js';
import {createCCRM} from './rlh/ccrm-desautel-v942.js';
import {Assembly} from './geo.js';
export const RESCUE_VEHICLE_PROFILE=Object.freeze({
 vsav:Object.freeze({type:'CMIA',name:'AMBULANCE CMIA',role:'rescue',maxHeight:3.65}),
 fpt:Object.freeze({type:'CCRM',name:'CCRM GALLIN',role:'fire-engine',maxHeight:3.4})
});
function wornPaint(T,material,seed,burnt){
 const size=256,data=new Uint8Array(size*size*4),rough=new Uint8Array(data.length);
 let state=seed;const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=(y*size+x)*4,n=random(),scratch=((x*13+y*7)%113<2&&n>.32),chip=n>.994;
  const dust=.89+random()*.10-(y/size)*.06,v=burnt?.18+random()*.14:chip?.34:scratch?.55:dust;
  data.set([255*v,251*v,244*v,255],i);rough.set([200,chip?250:170+random()*65,200,255],i);
 }
 const texture=pixels=>{const t=new T.DataTexture(pixels,size,size);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,2);t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;};
 material.map=texture(data);material.map.colorSpace=T.SRGBColorSpace;material.roughnessMap=texture(rough);material.roughness=.86;
 if('clearcoat'in material){material.clearcoat=.14;material.clearcoatRoughness=.7;}
 material.userData.paintWear=true;material.needsUpdate=true;
}
// Coherent, repeatable paint ageing. No external assets; keep the RLH mesh and its markings.
export function rescueLiveryPixels(kind,size=256){
 const camo=kind==='camo',color=new Uint8Array(size*size*4),rough=new Uint8Array(color.length),relief=new Uint8Array(color.length);
 const hash=(x,y)=>{let n=Math.imul(x+17,374761393)^Math.imul(y+41,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
 const noise=(u,v,k)=>{const x=u*k,y=v*k,i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,t=a*a*(3-2*a),s=b*b*(3-2*b),H=(i,j)=>hash((i%k+k)%k,(j%k+k)%k);return (H(i,j)*(1-t)+H(i+1,j)*t)*(1-s)+(H(i,j+1)*(1-t)+H(i+1,j+1)*t)*s;};
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 let corrosion=0,paint=0;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size,i=(y*size+x)*4,grain=hash(x,y),big=noise(u,v,5),mid=noise(u,v,13),fine=noise(u,v,41);
  const mask=.60*big+.27*mid+.13*fine;
  const olive=[99,109,65],forest=[54,70,43],khaki=[139,132,84],charcoal=[45,49,41];
  let c=camo?(mask<.35?charcoal:mask<.48?forest:mask<.61?olive:khaki):mix([111,28,23],[170,54,40],big);
  const rustField=.56*noise(u,v,7)+.26*noise(u,v,23)+.18*fine;
  const rustThreshold=camo?.73:.485;
  const oxidized=rustField>rustThreshold;
  const chip=grain>.995&&fine>.57;
  if(oxidized){c=mix([78,39,24],[193,97,43],mid*.75+fine*.25);corrosion++;}
  else{paint++;if(chip)c=[107,91,71];}
  const dirt=(.82+.18*mid)*(.92+.12*grain),scratch=grain>.98&&noise(u,v,19)>.67;
  if(scratch&&!oxidized)c=mix(c,[156,144,111],.42);
  color.set([...c.map(n=>Math.max(0,Math.min(255,Math.round(n*dirt)))),255],i);
  const r=oxidized?235:Math.round(187+38*fine),b=oxidized?Math.round(138+64*grain):Math.round(105+20*grain);
  rough.set([r,r,r,255],i);relief.set([b,b,b,255],i);
 }
 return {color,rough,relief,corrosion,paint,size};
}
function ageExterior(T,body,selected,kind,low){
 const p=rescueLiveryPixels(kind,low?256:512);
 const tex=(bytes,srgb=false)=>{const t=new T.DataTexture(bytes,p.size,p.size);t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.needsUpdate=true;return t;};
 const material=new T.MeshStandardMaterial({color:0xffffff,map:tex(p.color,true),roughnessMap:tex(p.rough),bumpMap:tex(p.relief),bumpScale:kind==='rust'?.014:.004,metalness:.08,roughness:1});
 material.userData.paintWear=true;material.userData.livery=kind;
 body.updateMatrixWorld(true);const inverse=body.matrixWorld.clone().invert(),tmp=new T.Vector3(),normal=new T.Vector3(),center=new T.Vector3();
 const copies=[];
 body.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||!selected(o.material)||!o.geometry.attributes.position)return;
  const local=new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld);
  // Keep the ambulance's white interior fittings, mattress and lights.
  if(kind==='camo'){
   o.geometry.computeBoundingBox();const bounds=o.geometry.boundingBox.clone().applyMatrix4(local);bounds.getCenter(center);
   if(bounds.min.x<.65&&bounds.max.x<.76&&bounds.max.y<3.08&&bounds.min.z>-.94&&bounds.max.z<.94)return;
  }
  const geo=o.geometry.clone(),pos=geo.attributes.position,nor=geo.attributes.normal,uv=new Float32Array(pos.count*2),nm=new T.Matrix3().getNormalMatrix(local);
  for(let i=0;i<pos.count;i++){
   tmp.fromBufferAttribute(pos,i).applyMatrix4(local);
   if(nor)normal.fromBufferAttribute(nor,i).applyNormalMatrix(nm);else normal.set(0,0,1);
   const ax=Math.abs(normal.x),ay=Math.abs(normal.y),az=Math.abs(normal.z);
   if(ay>=ax&&ay>=az){uv[i*2]=tmp.x/3.6;uv[i*2+1]=tmp.z/3.6;}
   else if(ax>=az){uv[i*2]=tmp.z/3.6;uv[i*2+1]=tmp.y/3.6;}
   else{uv[i*2]=tmp.x/3.6;uv[i*2+1]=tmp.y/3.6;}
  }
  geo.setAttribute('uv',new T.BufferAttribute(uv,2));o.geometry=geo;o.material=material;copies.push({o,geo});
 });
 return {material,copies};
}
// Merge the closed ambulance body by material, keeping wheels separately animated.
// Source geometries are shared in RLH's bevel cache and must never be disposed here.
function batchClosedBody(T,parent){
 parent.updateMatrixWorld(true);const inverse=parent.matrixWorld.clone().invert(),a=new Assembly(),old=[];
 parent.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!Array.isArray(o.material)){a.add(o.geometry,o.material,new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld),false);old.push(o);}});
 for(const o of old)o.removeFromParent();a.build(parent,{name:'RLH / carrosserie fermée'});
 for(const i of a.items)i.geometry.dispose();
}
export function createRescueVehicle(T,{kind,length,width,low=false,burnt=false,livery='original',fieldMarkings=false}={}){
 kind=kind==='ambulance'?'vsav':kind;const info=RESCUE_VEHICLE_PROFILE[kind];
 if(!info)throw Error('Unknown rescue vehicle '+kind);
 if(!(length>4&&width>1.5))throw Error('Invalid rescue vehicle envelope');
 const model=kind==='vsav'?createAmbulance({THREE:T,fieldMarkings:fieldMarkings&&!burnt}):createCCRM({THREE:T,fusion:true,poste:false});
 const body=model.rig||model.root;
 const painted=new Set();
 const aged=!burnt&&livery==='aegis-worn'?ageExterior(T,body,kind==='vsav'?m=>m?.color?.getHex()===0xe9eef1:m=>m===model.materials.rouge,kind==='vsav'?'camo':'rust',low):null;
 if(kind==='vsav'){
  const colors=new Set([0xe9eef1,0x0062a5,0xdce719,0xc31b24,0x535f49,0x777e60]);body.traverse(o=>{if(o.isMesh&&colors.has(o.material?.color?.getHex()))painted.add(o.material);});
  batchClosedBody(T,model.car);
  for(const wheel of model.wheels)batchClosedBody(T,wheel.roll);
 }else {for(const key of ['rouge','jaune','blanc','bandeJaune'])if(model.materials[key])painted.add(model.materials[key]);batchClosedBody(T,body);}
 let seed=831;for(const mat of painted)wornPaint(T,mat,seed++,burnt);
 if(aged)for(const {o,geo} of aged.copies)if(!o.parent)geo.dispose();
 body.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(body),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
 const scale=Math.min(length/size.x,width/size.z);const fit=new T.Group();fit.add(body);body.position.set(-center.x,-bounds.min.y,-center.z);fit.scale.setScalar(scale);
 const g=new T.Group();g.name=info.name+' / RLH · peinture usée';g.add(fit);
 g.userData.vehicle={kind,length,width,height:size.y*scale,role:info.role,revision:aged?'RLH-AEGIS-livery-v2':'RLH-original-worn-v1',livery:aged?(kind==='vsav'?'camo-olive-worn':'red-corroded'):livery,source:kind==='vsav'?'RLH CMIA ambulance-model':'RLH CCRM Gallin V942',sourceCommit:'566da00',uniformScale:scale,paintWear:true};
 let wheelSpin=0;g.userData.updateVehicle=(dt,state={})=>{wheelSpin-=(state.speed||0)*dt/.48;model.update?.(dt,{...state,wheelSpin});};
 return g;
}
