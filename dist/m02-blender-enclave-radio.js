import {loadM01ArchivesModel} from './m01-archives-model.js';
import {M02_RADIO_REFIT_ORIGIN,M02_RADIO_SPARES} from './m02-enclave-radio-plan.js';
const url=new URL('./assets/m02-enclave-radio.glb.gz?v=n02-enclave-radio-1',import.meta.url);

export function createM02RadioRefit(T,room,M,{load=()=>loadM01ArchivesModel(url)}={}){
 const root=new T.Group();root.name='Enclave / alimentation et réserve radio';room.add(root);
 root.position.set(M02_RADIO_REFIT_ORIGIN.x,0,M02_RADIO_REFIT_ORIGIN.z);
 const fallback=new T.Group();fallback.name='Radio / matériel de repli';root.add(fallback);
 const cube=new T.BoxGeometry();
 function box(mat,x,y,z,w,h,d){
  const m=new T.Mesh(cube,mat);m.position.set(x,y,z);m.scale.set(w,h,d);fallback.add(m);return m;
 }
 const status=new T.MeshStandardMaterial({color:0x343b2e,emissive:0x000000,roughness:.72});
 box(M.plate,.25,1.53,4.63,.18,.81,.61);
 box(M.dark,.356,1.63,4.63,.023,.14,.33);
 box(status,.375,1.42,4.625,.01,.036,.091);
 box(M.plate,.236,2.38,4.07,.11,.08,6.70);
 box(M.plate,3.75,2.38,.25,7.10,.08,.105);
 box(M.dark,.268,1.81,7.35,.034,1.14,.043);
 box(M.dark,3.72,1.739,.267,.032,1.28,.042);
 box(M.plate,7.49,.519,.71,1.77,.779,.737);
 for(const x of [7.03,7.95])box(M.steel,x,.625,1.11,.302,.044,.023);
 let state='idle',triangles=0,meshes=0,powered=false,modelLED=null;
 function light(material){
  material.color.setHex(powered?0xa9d990:0x343b2e);
  material.emissive.setHex(powered?0x75af58:0x000000);
  material.emissiveIntensity=powered?.65:0;
 }
 return {
  setPower(on){powered=!!on;light(status);if(modelLED)light(modelLED);},
  update(player){
   if(state!=='idle'||!player||Math.hypot(player.x-M02_RADIO_SPARES.x,player.z-M02_RADIO_SPARES.z)>13)return;
   state='loading';
   Promise.resolve().then(load).then(scene=>{
    const model=scene.getObjectByName('RadioRefit');
    if(!root.parent||!model)throw Error('Matériel radio incomplet');
    let t=0,d=0;
    model.traverse(m=>{
     if(!m.isMesh)return;
     if(!m.geometry.hasAttribute('color')||Array.isArray(m.material))throw Error('Matériau radio invalide');
     m.name='Enclave / radio / '+m.material.name;
     m.castShadow=false;m.receiveShadow=true;
     if(m.material.name==='État alimentation'){modelLED=m.material;light(modelLED);m.receiveShadow=false;}
     t+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;d++;
    });
    if(!t||t>2200||d>4||!modelLED)throw Error('Budget radio dépassé');
    root.add(model);fallback.visible=false;
    triangles=t;meshes=d;state='ready';
   }).catch(()=>{modelLED=null;state='fallback';});
  },
  stats:()=>({state,triangles,meshes,powered,fallbackMeshes:fallback.children.length}),
 };
}
