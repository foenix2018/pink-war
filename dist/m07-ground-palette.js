import {bindM07TrailPhoto} from './m07-hf-materials.js?v=1';
// The visual terrain follows the already-authored relief and path distances.
// Preserve vertices/normals: the material split creates four draw groups, not
// per-triangle draw calls or a second terrain above the collision surface.
export const M07_TERRAIN_KINDS=Object.freeze(['woodland','trail','rock','concrete']);
export function m07TerrainKind({slope,river,path,built,cliff}){
 if(built)return 3;
 if(cliff||slope>=.73)return 2;
 if(river<6.45||path<2.05)return 1;
 return 0;
}
export function divideTerrainIndices(indices,kind){
 const bins=M07_TERRAIN_KINDS.map(()=>[]);
 for(let i=0;i<indices.length;i+=3){
  const a=indices[i],b=indices[i+1],c=indices[i+2],A=kind[a],B=kind[b],C=kind[c];
  const k=A===B||A===C?A:B===C?B:0;
  bins[k].push(a,b,c);
 }
 const order=new indices.constructor(indices.length),groups=[];let cursor=0;
 for(const [materialIndex,bin] of bins.entries()){
  order.set(bin,cursor);groups.push({start:cursor,count:bin.length,materialIndex});cursor+=bin.length;
 }
 return {order,groups};
}

export function installM07TerrainScans(T,{low, fallback, micro, geology}){
 const definitions=[
  ['forêt / feuilles et humus','cc0-m15/forest_ground_04','nor',.95,51,1.10],
  ['sentiers et berge / terre pierreuse',null,null,.90,56,1.25],
  ['falaise / roche affleurante','cc0-m13/rocky_terrain','nor',.92,48,1.09],
  ['centre et cour / béton','cc0/concrete_floor','normal',.91,44,1.14]
 ];
 const loader=new T.TextureLoader(),info={groups:0,triangles:{},expected:0,loaded:0,failed:0,size:low?256:512};
 const mats=[];let disposeTrail=()=>{};
 const configure=(tex,repeat,srgb)=>{
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(repeat,repeat);
  tex.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;tex.anisotropy=low?2:6;return tex;
 };
 const install=(base,channel,repeat,onMap,albedo=false)=>{
  info.expected++;
  loader.load('./assets/'+base+'_'+channel+'_512.jpg',source=>{
   if(!albedo){onMap(configure(source,repeat,false));info.loaded++;return;}
   try {
    // Keep the photographic micro-detail but balance luminance so the authored
    // terrain's day/night vertex tint isn't multiplied by a second dark photo.
    const canvas=document.createElement('canvas'),s=info.size;canvas.width=canvas.height=s;
    const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});ctx.drawImage(source.image,0,0,s,s);
    const im=ctx.getImageData(0,0,s,s),data=im.data;
    let mean=0;for(let i=0;i<data.length;i+=4)mean+=.2126*data[i]+.7152*data[i+1]+.0722*data[i+2];mean/=s*s;
    for(let i=0;i<data.length;i+=4){
     const l=.2126*data[i]+.7152*data[i+1]+.0722*data[i+2],v=183+(l-mean)*1.28;
     data[i]=v+(data[i]-l)*.24;data[i+1]=v+(data[i+1]-l)*.24;data[i+2]=v+(data[i+2]-l)*.24;
    }
    ctx.putImageData(im,0,0);
    onMap(configure(new T.CanvasTexture(canvas),repeat,true));info.loaded++;
   }catch{info.failed++;}
   finally{source.dispose();}
  },undefined,()=>{info.failed++;});
 };
 for(const [name,scan,normal,roughness,repeat,brightness] of definitions){
  const mat=new T.MeshStandardMaterial({name,vertexColors:true,map:fallback,roughness,
   color:new T.Color().setScalar(brightness),normalMap:micro,normalScale:new T.Vector2(.16,.16)});
  if(geology&&name.startsWith('falaise')){geology.bind(mat);mats.push(mat);continue;}
  if(name.startsWith('sentiers')){disposeTrail=bindM07TrailPhoto(T,mat,{loader,low,info});mats.push(mat);continue;}
  install(scan,'diff',repeat,t=>{mat.map=t;mat.needsUpdate=true;},true);
  if(!low&&normal){
   install(scan,normal,repeat,t=>{mat.normalMap=t;mat.normalScale.set(.34,.34);mat.needsUpdate=true;});
   install(scan,'rough',repeat,t=>{mat.roughnessMap=t;mat.needsUpdate=true;});
  }
  mats.push(mat);
 }
 return {mats,info,disposeTrail};
}
