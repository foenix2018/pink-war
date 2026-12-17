import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
const A='Sas BASTION / aménagements';
// The previous baked quay had a single rail closing the future annex side.
 // Keep the side-rail collision/mesh authored in layout, remove only that redundant
 // uninterrupted lip and its three uprights in the actual airlock width.
export function stripBakedBastionRail(T,geometry,material){
 if(material!=='steel')return 0;
 const source=geometry.index.array,p=geometry.attributes.position.array;
 const keep=new source.constructor(source.length);let wrote=0;
 for(let i=0;i<source.length;i+=3){
  const tri=[source[i]*3,source[i+1]*3,source[i+2]*3];
  const lip=tri.every(j=>Math.abs(p[j]-72)<.057&&p[j+1]>=13.14&&p[j+1]<=13.26&&p[j+2]>=-80.005&&p[j+2]<=-43.995)&&
    (Math.min(...tri.map(j=>p[j+2]))< -76||Math.max(...tri.map(j=>p[j+2]))> -48);
  const post=tri.every(j=>Math.abs(p[j]-72)<.057&&p[j+1]>=11.995&&p[j+1]<=13.205)&&
    [-66,-64,-62].some(z=>tri.every(j=>Math.abs(p[j+2]-z)<.051));
  if(lip||post)continue;
  keep[wrote++]=source[i];keep[wrote++]=source[i+1];keep[wrote++]=source[i+2];
 }
 if(wrote!==source.length)geometry.setIndex(new T.BufferAttribute(keep.slice(0,wrote),1));
 return (source.length-wrote)/3;
}
export function mountHelixBastionThreshold(T,root,{low,env,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='HELIX / seuil de l’annexe BASTION';root.add(group);
 const kit=createM08BlenderRefit(T,group,{low,env,fetchImpl,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m10/refit185/'+name+'.glb.gz?v=185',import.meta.url),
  castShadow:m=>!low&&!m.transparent&&m.name.startsWith('acier')});
 let wanted=false,shown=null,mat=null,writes=0;
 const apply=()=>{if(!mat||wanted===shown)return;shown=wanted;mat.color.setHex(wanted?0x83dbc1:0xefad70);mat.emissive.setHex(wanted?0x7bc5a8:0xe6783b);writes+=2;};
 const ready=kit.set(A,{standard:'sas-annexe-helix',compact:'sas-annexe-helix-compact',limit:690_000}).then(()=>{kit.handle(A)?.root.traverse(o=>{if(o.material?.name?.startsWith('etat sas'))mat=o.material;});apply();});
 return {ready,setDoor(open){wanted=!!open;apply();},get replacing(){return !!kit.handle(A);},
  surface(deck,metal,grip){
   kit.handle(A)?.root.traverse(o=>{
    const m=o.material;if(!m?.normalScale)return;
    const floor=m.name.startsWith('mineral');
    const plated=m.name.includes('caillebotis');
    const src=floor?deck:plated?grip:m.name.startsWith('acier')?metal:null;
    if(!src)return;
    if(floor||plated)m.map??=src.map;
    m.normalMap??=src.normalMap;m.roughnessMap??=src.roughnessMap;m.normalScale.set(.19,.19);m.needsUpdate=true;
   });
  },
  stats:()=>({kit:kit.stats()[A]??{loaded:false},state:shown===null?null:shown?'open':'closed',writes}),
  dispose(){kit.dispose();group.removeFromParent();}
 };
}
