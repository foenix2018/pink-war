import {loadM01ArchivesModel} from './m01-archives-model.js';

const url=new URL('./assets/m01-workshop/archives-bivouac.glb.gz?v=n01-archives-bivouac-1',import.meta.url);
const models=Object.freeze({
 desk:{x:-27.2,z:-70,name:'Desk'},
 shelves:{x:-23,z:-68.55,name:'Shelves'},
 stove:{x:-18.6,z:-73.4,name:'Stove'},
});
export const M01_CURATOR_LAMP=Object.freeze({x:-26.36,y:1.236,z:-69.74,integrated:true,room:'bureau',zone:'camp',color:0xffac69,intensity:9.5,range:5.8});
export function m01BivouacModel(o){
 const item=models[o.kind];
 return item&&o.x===item.x&&o.z===item.z?item.name:null;
}
export function m01BivouacContact(o){
 const model=m01BivouacModel(o);
 if(model==='Desk')return [-1,1].map(s=>({...o,x:o.x+s*1.25,hx:.12,hz:.49,shadowStrength:.18}));
 if(model==='Stove')return [{...o,hx:.23,hz:.23,shadowStrength:.18}];
 return [o];
}
export function streamM01Bivouac(root,slots,{low=false,scan=null,load=()=>loadM01ArchivesModel(url)}={}){
 let state='idle',triangles=0,meshes=0,fallbackTriangles=0,fallbackMeshes=0;
 const visit=(node,cb)=>node.traverse(m=>{if(m.isMesh)cb(m,(m.geometry.index?.count??m.geometry.attributes.position.count)/3*(m.isInstancedMesh?m.count:1));});
 for(const {fallback} of slots)visit(fallback,(_m,t)=>{fallbackTriangles+=t;fallbackMeshes++;});
 return {
  update(player){
   if(state!=='idle'||!player||slots.length!==3||!slots.some(({o})=>Math.hypot(player.x-o.x,player.z-o.z)<16))return;
   state='loading';
   Promise.resolve().then(load).then(scene=>{
    const candidates=slots.map(({o,fallback})=>({o,fallback,node:scene.getObjectByName(m01BivouacModel(o))}));
    if(!root.parent||new Set(candidates.map(x=>x.node)).size!==3||candidates.some(({fallback,node})=>!node||fallback.parent!==root))throw Error('Mobilier du bivouac incomplet');
    let t=0,d=0;
    for(const {o,node} of candidates){
     node.position.set(o.x,o.y||0,o.z);
     visit(node,(m,tri)=>{
      if(!m.geometry.hasAttribute('color'))throw Error('Pigments manquants');
      m.name='Archives / Bivouac / '+m01BivouacModel(o)+' / '+m.material.name;
      m.receiveShadow=true;m.castShadow=false;t+=tri;d++;
      if(!low&&m.geometry.hasAttribute('uv')&&/Métal nu|Émail/u.test(m.material.name)){
       if(scan?.normalMap){m.material.normalMap=scan.normalMap;m.material.normalScale.set(.21,.21);}
       if(scan?.roughnessMap)m.material.roughnessMap=scan.roughnessMap;
       m.material.needsUpdate=true;
      }
     });
    }
    if(!t||t>2350||d>9)throw Error('Budget du bivouac dépassé');
    for(const {node,fallback} of candidates){root.add(node);fallback.visible=false;}
    triangles=t;meshes=d;state='ready';
   }).catch(()=>{state='fallback';});
  },
  stats:()=>({state,triangles,meshes,fallbackTriangles,fallbackMeshes}),
 };
}
