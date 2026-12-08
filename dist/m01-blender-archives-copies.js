import {loadM01ArchivesModel} from './m01-archives-model.js';

const url=new URL('./assets/m01-workshop/archives-copies.glb.gz?v=n01-archives-copies-1',import.meta.url);
export const M01_COPY_RACK_LIGHT=Object.freeze({x:-9,y:3.112,z:-70.52,room:'serveur',zone:'day',axis:'x',color:0xb6e5f5,intensity:23,range:7.7});
export const isM01CopyRack=o=>o.kind==='rack'&&o.z===-69.2&&[-13,-9,-5].includes(o.x);
export const m01CopyRackContact=o=>isM01CopyRack(o)?[{...o,hx:.533,hz:.385,shadowStrength:.175}]:[o];

export function streamM01CopyRacks(T,root,slots,{low=false,scan=null,load=()=>loadM01ArchivesModel(url)}={}){
 let state='idle',triangles=0,meshes=0,fallbackTriangles=0,fallbackMeshes=0;
 const visit=(node,cb)=>node.traverse(m=>{if(m.isMesh)cb(m,(m.geometry.index?.count??m.geometry.attributes.position.count)/3*(m.isInstancedMesh?m.count:1));});
 for(const {fallback} of slots)visit(fallback,(_m,t)=>{fallbackTriangles+=t;fallbackMeshes++;});
 return {
  update(player){
   if(state!=='idle'||!player||slots.length!==3||!slots.some(({o})=>Math.hypot(player.x-o.x,player.z-o.z)<15))return;
   state='loading';
   Promise.resolve().then(load).then(scene=>{
    const cabinet=scene.getObjectByName('ArchiveRack');
    if(!root.parent||!cabinet||slots.some(({fallback})=>fallback.parent!==root))throw Error('Baies du local des copies manquantes');
    scene.updateMatrixWorld(true);
    const batch=new T.Group();batch.name='Archives / Trois baies de sauvegarde hors réseau';
    const pose=new T.Matrix4(),tint=new T.Color();
    let t=0,d=0;
    visit(cabinet,(m,tri)=>{
     if(!m.geometry.hasAttribute('color')||!tri||Array.isArray(m.material))throw Error('Baie invalide');
     const material=m.material;
     const indicator=material.name==='Voyants';
     if(indicator){material.emissive.setHex(0x56bdae);material.emissiveIntensity=.20;}
     if(!low&&!indicator&&m.geometry.hasAttribute('uv')&&/Métal nu|Émail/u.test(material.name)){
      if(scan?.normalMap){material.normalMap=scan.normalMap;material.normalScale.set(.19,.19);}
      if(scan?.roughnessMap)material.roughnessMap=scan.roughnessMap;
      material.needsUpdate=true;
     }
     const inst=new T.InstancedMesh(m.geometry,material,slots.length);
     inst.name='Archives / Baies / '+material.name;
     inst.receiveShadow=!indicator;inst.castShadow=false;
     slots.forEach(({o},i)=>{
      inst.setMatrixAt(i,pose.makeTranslation(o.x,o.y||0,o.z).multiply(m.matrixWorld));
      inst.setColorAt(i,tint.setHex(indicator?0xffffff:[0xd6e3df,0xffffff,0xc3d2db][i]));
     });
     inst.instanceMatrix.needsUpdate=true;inst.instanceColor.needsUpdate=true;inst.computeBoundingSphere();
     batch.add(inst);t+=tri*slots.length;d++;
    });
    if(!t||t>3300||d>4)throw Error('Budget des baies dépassé');
    root.add(batch);for(const {fallback} of slots)fallback.visible=false;
    triangles=t;meshes=d;state='ready';
   }).catch(()=>{state='fallback';});
  },
  stats:()=>({state,triangles,meshes,fallbackTriangles,fallbackMeshes}),
 };
}
