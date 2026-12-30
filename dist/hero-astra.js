import {astraAccent} from './astra-colors.js';
import * as T from './vendor/three.webgpu.min.js';
import {fetchPinkBinary} from './pink-binary-payload.js';

export const ASTRA_STAGE=7;
let pending;
export function loadAstra(){
 return pending??=fetchPinkBinary(new URL('./assets/heroes/astra.bin.gz',import.meta.url),{expectedBytes:2157814,valid:b=>String.fromCharCode(...b.subarray(0,4))==='AST7'}).then(decodeAstra).catch(e=>{pending=null;throw e;});
}
// Tracés Blender en pose de liaison. Un bloc par os et finition. Positions au dixième de mm.
export function decodeAstra(bytes){
 const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 let at=8+d.getUint32(4,true);
 const {meshes,colors}=JSON.parse(new TextDecoder().decode(bytes.subarray(8,at)));
 const parts=[];
 for(const [bone,finish,n,count] of meshes){
  const pos=new Float32Array(3*n),nor=new Float32Array(3*n),uv=new Float32Array(2*n),ao=new Float32Array(n),idx=new Uint16Array(count);
  for(let i=0;i<n;i++,at+=14){
   for(let j=0;j<3;j++){pos[3*i+j]=d.getInt16(at+2*j,true)/10000;nor[3*i+j]=d.getInt8(at+6+j)/127;}
   ao[i]=d.getUint8(at+9)/255;
   uv[2*i]=d.getInt16(at+10,true)/1700;uv[2*i+1]=d.getInt16(at+12,true)/1700;
  }
  for(let i=0;i<count;i++,at+=2)idx[i]=d.getUint16(at,true);
  parts.push({bone,finish,pos,nor,uv,ao,idx,color:new T.Color('#'+colors[finish])});
 }
 if(at!==bytes.byteLength)throw Error('Astra / taille du maillage');
 return parts;
}
const slot=m=>m==='Visiere'?'verre':m==='Rubis'||m==='Or'?'signal':['Porcelaine','Biseau','Cendre'].includes(m)?'ivoire':'alliage';
export function astraMaterials({helmet=true,hero}={}){
 const surface={vertexColors:true,side:T.DoubleSide};
 const mats={
  ivoire:new T.MeshStandardMaterial({...surface,metalness:.22,roughness:.48}),
  alliage:new T.MeshStandardMaterial({...surface,metalness:.47,roughness:.49}),
  signal:new T.MeshBasicMaterial({...surface,toneMapped:false})
 };
 mats.signal.userData.accent=astraAccent(hero);
 if(helmet)mats.verre=visorMaterial(surface);
 for(const [k,m]of Object.entries(mats))m.name='Astra / '+k;
 if(typeof document!=='undefined'){
  const patine=new T.TextureLoader().load(new URL('./assets/heroes/astra-patine.png',import.meta.url).href);
  patine.wrapT=patine.wrapS=T.RepeatWrapping;patine.anisotropy=4;
  mats.ivoire.map=patine;mats.ivoire.bumpMap=patine;mats.ivoire.bumpScale=.00023;mats.ivoire.roughnessMap=patine;
  mats.alliage.map=patine;
  mats.ivoire.addEventListener('dispose',()=>patine.dispose());
 }
 return mats;
}
function visorMaterial(surface){
 const m=new T.MeshPhysicalMaterial({...surface,metalness:1,roughness:.125,emissive:0x1d0c02});
 // Iris doré. Les reflets restent lisibles sous les éclairages neutres des niveaux et suivent la caméra.
 const width=512,height=256,rgb=new Uint16Array(width*height*4);
 const soft=(x,w)=>1/(1+Math.exp((Math.abs(x)-w)*110));
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const u=x/width,v=y/height;
  let l=.01+.03*Math.max(0,Math.sin(2*Math.PI*u))**8+1.1*soft(v-.24,.058);
  for(const [a,b,w,h,k]of [[.15,.61,.018,.036,10],[.36,.56,.035,.075,8],[.545,.61,.038,.045,10],[.885,.53,.019,.084,11],[.69,.61,.014,.026,14]]){
   const dx=Math.abs(u-a+(v-b)*.085),dy=v-b;
   l+=k*(soft(dx,w)*soft(dy,h)+.017*Math.exp(-((dx*dx+dy*dy)*70)));
  }
  [l,l*.38,l*.02,1].forEach((v,i)=>rgb[(y*width+x)*4+i]=T.DataUtils.toHalfFloat(v));
 }
 const env=new T.DataTexture(rgb,width,height,T.RGBAFormat,T.HalfFloatType);
 env.mapping=T.EquirectangularReflectionMapping;env.minFilter=env.magFilter=T.LinearFilter;env.needsUpdate=true;
 m.envMap=env;m.envMapIntensity=.12;m.color.setRGB(1,1.16,1);
 m.addEventListener('dispose',()=>env.dispose());
 return m;
}
export function geometryFor(parts,indexFor,accent=0xffffff){
 const marker=new T.Color(accent);
 const n=parts.reduce((s,p)=>s+p.ao.length,0),pos=new Float32Array(3*n),nor=new Float32Array(3*n),uv=new Float32Array(2*n),c=new Float32Array(3*n),joints=indexFor&&new Uint16Array(n*4),weights=indexFor&&new Float32Array(4*n),ix=[];
 let i=0;
 for(const p of parts){
  const j=indexFor?.(p.bone)??0;
  if(j<0)throw Error('Os Astra absent '+p.bone);
  pos.set(p.pos,i*3);nor.set(p.nor,i*3);uv.set(p.uv,i*2);
  for(const a of p.idx)ix.push(a+i);
  // L'optique or partage la passe lumineuse avec les balises. Seules les balises changent.
  const tint=p.finish==='Rubis'?marker:p.color,signal=slot(p.finish)==='signal';
  for(const occlusion of p.ao){
   const f=signal?1.4:occlusion;
   c.set([tint.r*f,tint.g*f,tint.b*f],3*i);
   if(indexFor){joints[i*4]=j;weights[i*4]=1;}
   i++;
  }
 }
 const g=new T.BufferGeometry();
 for(const [k,v,l]of [['position',pos,3],['normal',nor,3],['uv',uv,2],['color',c,3]])g.setAttribute(k,new T.BufferAttribute(v,l));
 if(indexFor){g.setAttribute('skinIndex',new T.BufferAttribute(joints,4));g.setAttribute('skinWeight',new T.BufferAttribute(weights,4));}
 g.setIndex(ix);return g;
}
export function astraPieces(data,mats,indexFor){
 const groups=new Map();
 for(const p of data){
  const key=(p.bone==='Head'?'casque':'corps')+'/'+slot(p.finish);
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(p);
 }
 return [...groups].map(([key,parts])=>({name:key,geometry:geometryFor(parts,indexFor,mats.signal.userData.accent),material:mats[key.split('/')[1]]}));
}

// Les os sont partagés avec le corps animé. Aucun recalcul de sommets en 3P.
export function attachAstra(model,armour,helmet,refresh,hero){
 let stage=0,mats,promise,disposed=false,active=false;
 const batches=[],soles=[[],[]],under=[];
 model.root.traverse(o=>{if(o.isSkinnedMesh&&o.name==='AÉGIS IV suit')under.push([o,o.visible]);});
 const indexFor=name=>model.actor.bones.indexOf(model.actor.bone(name));
 // Ajustement identique en inspection et en mouvement. Le bassin et la
 // cheville se compensent. Le torse retrouve son pivot à la base du cou.
 const bone=name=>model.actor.bone(name);
 function fitPose(extension){
  bone('Hips').position.y+=.047;
  bone('Spine').position.y-=.023;
  bone('Spine1').position.y-=.019;
  bone('Spine2').position.y-=.005;
  if(!helmet.removed)bone('Head').position.y-=extension;
  for(const side of ['Left','Right']){
   bone(side+'Leg').position.y-=.005;
   bone(side+'Foot').position.y+=.052;
  }
 }
 function syncHead(){
  for(const m of batches)if(m.userData.astraHead)m.visible=active&&!helmet.removed;
 }
 function show(){
  const wanted=stage===ASTRA_STAGE&&!!batches.length;
  if(wanted===active)return;
  active=wanted;
  for(const [mesh,visible] of under)mesh.visible=visible&&!wanted;
  for(const m of batches)m.visible=active;
  syncHead();
  model.setFootSoles?.(active?soles:armour.originalSoles);
  refresh();
 }
 async function start(){
  const data=await loadAstra();if(disposed)return false;
  mats=astraMaterials({hero});
  for(const [i,side] of ['LeftFoot','RightFoot'].entries()){
   const inv=new T.Matrix4().fromArray(model.actor.data.bones[indexFor(side)].inverse);
   const seen=new Set();
   for(const p of data.filter(p=>p.bone===side))for(let j=0;j<p.pos.length;j+=3){
    const v=new T.Vector3().fromArray(p.pos,j);
    if(v.y>.019)continue;
    const k=Math.round(v.x*100)+':'+Math.round(v.z*100);
    if(!seen.has(k)){seen.add(k);soles[i].push(v.applyMatrix4(inv));}
   }
  }
  for(const {geometry,material,name}of astraPieces(data,mats,indexFor)){
   const mesh=new T.SkinnedMesh(geometry,material);
   mesh.name='Astra / '+name;mesh.userData.astraHead=name.startsWith('casque/');
   mesh.layers.mask=model.root.layers.mask;mesh.visible=false;
   mesh.castShadow=!material.isMeshBasicMaterial;mesh.receiveShadow=mesh.castShadow;
   model.root.add(mesh);mesh.bind(model.nativeSkeleton,new T.Matrix4());
   mesh.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),1.6);
   batches.push(mesh);
  }
  show();return true;
 }
 return {get visible(){return active;},get ready(){return promise??Promise.resolve(false);},batches,syncHead,
  sync(n){
    stage=n;
    model.actor.fitOutfit=n===ASTRA_STAGE?fitPose:null;
    if(n===ASTRA_STAGE&&!promise)promise=start().catch(error=>{
     if(stage===ASTRA_STAGE&&model.actor.fitOutfit===fitPose)model.actor.fitOutfit=null;
     console.warn('Astra indisponible',error);promise=null;return false;
    });
    show();
  },
  dispose(){disposed=true;for(const [mesh,visible] of under)mesh.visible=visible;if(model.actor.fitOutfit===fitPose)model.actor.fitOutfit=null;for(const m of batches){m.removeFromParent();m.geometry.dispose();}for(const m of Object.values(mats||{}))m.dispose();}
 };
}

// Repère des manches FPS, axe X du poignet au coude.
export async function astraSleeve(hero){
 const data=await loadAstra(),primitives=[];
 const wrist=new T.Vector3(.322,1.005,-.03),elbow=new T.Vector3(.267,1.258,.043);
 const x=elbow.clone().sub(wrist).normalize(),z=new T.Vector3(1,0,0).cross(x).normalize(),y=z.clone().cross(x);
 const m=new T.Matrix4().makeBasis(x,y,z).setPosition(wrist).invert();
 for(const material of ['ivoire','alliage','signal']){
  const parts=data.filter(p=>p.bone==='RightForeArm'&&slot(p.finish)===material);
  const geometry=geometryFor(parts,null,astraAccent(hero)).applyMatrix4(m);
  primitives.push({material,geometry});
 }
 return {primitives};
}
