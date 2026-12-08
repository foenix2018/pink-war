import {M01_COPY_BAYS,M01_REGISTER_STACKS,M01_HERBARIUM_BENCHES,M01_PROPAGATION_BENCHES} from './m01-archive-occupancy.js';
import {loadM01ArchivesModel} from './m01-archives-model.js';

const rackURL=new URL('./assets/m01-workshop/archives-copies.glb.gz?v=n01-archives-copies-1',import.meta.url);
const shelfURL=new URL('./assets/m01-workshop/archives-registres.glb.gz?v=n01-archives-registres-1',import.meta.url);
const prepURL=new URL('./assets/m01-workshop/archives-herbiers.glb.gz?v=n01-archives-herbiers-1',import.meta.url);
const greenhouseURL=new URL('./assets/m01-workshop/archives-serre.glb.gz?v=n01-archives-serre-1',import.meta.url);
const liftURL=new URL('./assets/m01-workshop/archives-monte-charge.glb.gz?v=n01-monte-charge-1',import.meta.url);
const LIFT={url:liftURL,name:'LiftStation',count:1,budget:1250,meshes:3,range:13};
const GREENHOUSE={url:greenhouseURL,name:'PropagationBench',count:M01_PROPAGATION_BENCHES.length,budget:6200,meshes:3,range:15};
const PREP={url:prepURL,name:'HerbariumBench',count:M01_HERBARIUM_BENCHES.length,budget:2800,meshes:3,range:12};
const RACKS={url:rackURL,name:'ArchiveRack',count:M01_COPY_BAYS.length,budget:11000,meshes:4,range:15};
const STACKS={url:shelfURL,name:'RegistryStack',count:M01_REGISTER_STACKS.length,budget:9200,meshes:3,range:14};
export const M01_COPY_RACK_LIGHT=Object.freeze({x:-9,y:3.112,z:-70.52,room:'serveur',zone:'day',axis:'x',color:0xb6e5f5,intensity:23,range:7.7});
export const isM01CopyRack=o=>o.kind==='rack'&&o.look==='archive-backup';
export const m01CopyRackContact=o=>isM01CopyRack(o)?[{...o,hx:o.yaw ? .385 : .533,hz:o.yaw ? .533 : .385,shadowStrength:.175}]:[o];

export const isM01RegisterStack=o=>o.kind==='stack'&&o.look==='archive-registry';
export const streamM01CopyRacks=(T,root,slots,opts)=>streamArchives(T,root,slots,RACKS,opts);
export const streamM01RegisterStacks=(T,root,slots,opts)=>streamArchives(T,root,slots,STACKS,opts);
export const streamM01Herbarium=(T,root,slots,opts)=>streamArchives(T,root,slots,PREP,opts);
export const streamM01Propagation=(T,root,slots,opts)=>streamArchives(T,root,slots,GREENHOUSE,opts);
export const streamM01LiftStation=(T,root,slots,opts)=>streamArchives(T,root,slots,LIFT,opts);
function streamArchives(T,root,slots,spec,{low=false,scan=null,load=()=>loadM01ArchivesModel(spec.url)}={}){
 let state='idle',triangles=0,meshes=0,fallbackTriangles=0,fallbackMeshes=0;
 const visit=(node,cb)=>node.traverse(m=>{if(m.isMesh)cb(m,(m.geometry.index?.count??m.geometry.attributes.position.count)/3*(m.isInstancedMesh?m.count:1));});
 for(const {fallback} of slots)visit(fallback,(_m,t)=>{fallbackTriangles+=t;fallbackMeshes++;});
 return {
  update(player){
   if(state!=='idle'||!player||slots.length!==spec.count||!slots.some(({o})=>Math.hypot(player.x-o.x,player.z-o.z)<spec.range))return;
   state='loading';
   Promise.resolve().then(load).then(scene=>{
    const cabinet=scene.getObjectByName(spec.name);
    if(!root.parent||!cabinet||slots.some(({fallback})=>fallback.parent!==root))throw Error('Baies du local des copies manquantes');
    scene.updateMatrixWorld(true);
    const batch=new T.Group();batch.name='Archives / '+spec.name;
    const pose=new T.Matrix4(),turn=new T.Matrix4(),tint=new T.Color();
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
     inst.name='Archives / '+spec.name+' / '+material.name;
     inst.receiveShadow=!indicator;inst.castShadow=false;
     slots.forEach(({o},i)=>{
      inst.setMatrixAt(i,pose.makeTranslation(o.x,o.y||0,o.z).multiply(turn.makeRotationY(o.yaw||0)).multiply(m.matrixWorld));
      inst.setColorAt(i,tint.setHex(indicator?0xffffff:[0xd6e3df,0xffffff,0xc3d2db][i%3]));
     });
     inst.instanceMatrix.needsUpdate=true;inst.instanceColor.needsUpdate=true;inst.computeBoundingSphere();
     batch.add(inst);t+=tri*slots.length;d++;
    });
    if(!t||t>spec.budget||d>spec.meshes)throw Error('Budget des baies dépassé');
    root.add(batch);for(const {fallback} of slots)fallback.visible=false;
    triangles=t;meshes=d;state='ready';
   }).catch(()=>{state='fallback';});
  },
  stats:()=>({state,triangles,meshes,fallbackTriangles,fallbackMeshes}),
 };
}
