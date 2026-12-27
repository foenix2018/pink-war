import {gunzipSync} from './vendor/fflate.module.js';
import {ROOMS} from './ligne9-layout.js';
export function createM05Architecture(T,parent,M,{low=false}={}){
 const group=new T.Group();group.name='M05 / architecture Blender';parent.add(group);
 const texLoader=new T.TextureLoader(),textureJobs=[];
 function authored(kind,color,roughness,metalness){
  const m=new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
  for(const [suffix,slot]of [['base','map'],['normal','normalMap'],['rough','roughnessMap']])textureJobs.push(new Promise(resolve=>texLoader.load('./assets/m05-architecture/'+kind+'-'+suffix+'.png',t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=low?2:4;if(slot==='map')t.colorSpace=T.SRGBColorSpace;if(slot==='normalMap')m.normalScale.set(.44,.44);m[slot]=t;m.needsUpdate=true;resolve()},undefined,resolve)));
  return m;
 }
 const palette={beton:authored('coffrage',0xb7bdba,.89,.02),dark:M.dark,steel:authored('acier',0x9ca8ac,.6,.54),copper:M.rust||M.steel,tile:authored('ceramique',0xe8ece7,.68,.02),green:authored('ceramique',0x638d80,.66,.03),brass:M.rust||M.steel,amber:M.yellow};
 const sectors=new Map(),reports={rooms:0,triangles:0,vertices:0,bytes:0,errors:[]};
 const visible=(id,x,z)=>{const r=ROOMS.find(r=>r.id===id);if(!r)return false;const d=Math.hypot(Math.max(r.x1-x,0,x-r.x2),Math.max(r.z1-z,0,z-r.z2));return d<(low?13:24)};
 const ready=Promise.all([...textureJobs,...ROOMS.map(async({id})=>{
  try{
   const response=await fetch('./assets/m05-architecture/'+id+'.json.gz');if(!response.ok)throw Error(response.status);
   const payload=new Uint8Array(await response.arrayBuffer());reports.bytes+=payload.byteLength;
   const data=JSON.parse(new TextDecoder().decode(payload[0]===31?gunzipSync(payload):payload)),batch=new T.Group();batch.name='M05 / structure / '+id;
   for(const [role,[position,normals,uv]]of Object.entries(data)){
    if(!position.length)continue;
    const material=palette[role];if(!material)continue;
    const v=[],n=[],u=[],indices=[],seen=new Map();
    for(let i=0;i<position.length/3;i++){
     const a=3*i,b=2*i,key=[position[a],position[a+1],position[a+2],normals[a],normals[a+1],normals[a+2],uv[b],uv[b+1]].join('|');
     let j=seen.get(key);if(j===undefined){j=v.length/3;seen.set(key,j);v.push(...position.slice(a,a+3));n.push(...normals.slice(a,a+3));u.push(...uv.slice(b,b+2));}indices.push(j);
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('normal',new T.Float32BufferAttribute(n,3));geo.setAttribute('uv',new T.Float32BufferAttribute(u,2));geo.setIndex(indices);geo.computeBoundingSphere();
    const mesh=new T.Mesh(geo,material);mesh.receiveShadow=true;mesh.castShadow=false;batch.add(mesh);reports.vertices+=v.length/3;reports.triangles+=indices.length/3;
   }
   batch.visible=false;group.add(batch);sectors.set(id,batch);reports.rooms++;
  }catch(error){reports.errors.push(id+': '+error.message);console.warn('M05 architecture',id,error.message)}
 })]);
 return {ready,reports,update(eye,player){for(const [id,batch]of sectors)batch.visible=visible(id,eye.x,eye.z)||visible(id,player.x,player.z)}};
}
