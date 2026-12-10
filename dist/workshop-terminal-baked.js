// Silhouettes capturées hors ligne pour le terminal de l’atelier (planque) : aucune héroïne animée supplémentaire.
// Fichiers produits par tools/bake-terminal-silhouettes.mjs à partir du vrai rig du jeu : remplissage simplifié,
// arêtes vives, groupes isolables (tête, gants, module d’avant-bras), cadrages et points des pièces.
export const GROUPS={all:null,head:[1],hands:[2],leftArm:[4]};
const MAX_CACHED=2;

export async function inflate(buffer){
 const bytes=new Uint8Array(buffer);
 // Un serveur peut livrer le fichier déjà décompressé (Content-Encoding) : on le reconnaît à l’absence d’en-tête gzip.
 if(bytes[0]!==0x1f||bytes[1]!==0x8b)return buffer;
 if(typeof DecompressionStream!=='undefined')return new Response(new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const {gunzipSync}=await import('./vendor/fflate.module.js');const raw=gunzipSync(bytes);return raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength);
}

// `normals:false` : vue à plat (canevas 2D), les normales ne servent à rien.
export function parseBakedSilhouette(T,buffer,{normals=true}={}){
 const length=new DataView(buffer).getUint32(0,true),header=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,length)));
 if(header.version!==2||header.encoding!=='delta')throw Error('Silhouette du terminal : format inconnu');
 let at=4+length;at+=(4-at%4)%4;
 // Les indices (32 bits) suivent les tableaux 16 bits : copie quand leur début n’est pas aligné.
 const take=(Type,count)=>{const size=count*Type.BYTES_PER_ELEMENT,out=at%Type.BYTES_PER_ELEMENT?new Type(buffer.slice(at,at+size)):new Type(buffer,at,count);at+=size;return out;};
 const pos=take(Int16Array,header.fill.vertices*3),edges=take(Int16Array,header.edges.segments*6),idx=take(Int32Array,header.fill.indices);
 const {offset,step}=header;
 // Décodage différentiel → mètres.
 const fill=new Float32Array(pos.length);
 for(let i=0,acc=[0,0,0];i<pos.length;i++){acc[i%3]+=pos[i];fill[i]=offset[i%3]+acc[i%3]*step;}
 const index=new Uint32Array(idx.length);for(let i=0,acc=0;i<idx.length;i++){acc+=idx[i];index[i]=acc;}
 const lines=new Float32Array(edges.length),first=[0,0,0];
 for(let i=0;i<edges.length;i+=6){
  for(let k=0;k<3;k++){first[k]+=edges[i+k];lines[i+k]=offset[k]+first[k]*step;lines[i+3+k]=offset[k]+(first[k]+edges[i+3+k])*step;}
 }
 const meshes=new Map(),edgeGeometries=new Map();
 for(const g of header.fill.groups){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(fill.slice(g.vertexStart*3,(g.vertexStart+g.vertexCount)*3),3));
  const local=index.slice(g.indexStart,g.indexStart+g.indexCount);for(let i=0;i<local.length;i++)local[i]-=g.vertexStart;
  geo.setIndex(new T.BufferAttribute(g.vertexCount>65535?local:Uint16Array.from(local),1));if(normals)geo.computeVertexNormals();
  meshes.set(g.group,geo);
 }
 for(const g of header.edges.groups){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(lines.slice(g.start*6,(g.start+g.count)*6),3));
  edgeGeometries.set(g.group,geo);
 }
 return{header,meshes,edgeGeometries,items:header.items};
}

export function createBakedHero(T,{hero,scene,url=stage=>new URL(`./assets/terminal/silhouette-${hero}-${stage}.bin.gz`,import.meta.url)}){
 const root=new T.Group();root.name='Terminal · silhouette capturée '+hero;scene.add(root);
 const material=new T.MeshBasicMaterial({color:0x0b3e63});
 const cache=new Map();let current=null,stage=0,bytes=0;
 async function load(s){
  if(cache.has(s)){const hit=cache.get(s);cache.delete(s);cache.set(s,hit);return hit;}
  const response=await fetch(url(s));if(!response.ok)throw Error('Silhouette indisponible : '+hero+' tenue '+s);
  const raw=await response.arrayBuffer();bytes+=raw.byteLength;
  const data=parseBakedSilhouette(T,await inflate(raw));
  data.group=new T.Group();data.group.name='Tenue '+s;
  data.parts=new Map([...data.meshes].map(([g,geo])=>{const m=new T.Mesh(geo,material);m.name='Silhouette · groupe '+g;data.group.add(m);return[g,m];}));
  cache.set(s,data);
  // Deux tenues en mémoire au plus : la précédente est libérée.
  while(cache.size>MAX_CACHED){const [old,drop]=cache.entries().next().value;cache.delete(old);if(drop===current)continue;release(drop);}
  return data;
 }
 function release(data){data.group.removeFromParent();for(const g of data.meshes.values())g.dispose();for(const g of data.edgeGeometries.values())g.dispose();}
 return{
  id:hero,root,baked:true,
  async setStage(s){
   const data=await load(s);
   if(current!==data){current?.group.removeFromParent();root.add(data.group);current=data;stage=s;}
  },
  // Isolement, cadrage et repères tels que capturés pour cet objet.
  view(item){
   const data=current,shot=data?.items[item.id];if(!shot)return null;
   const groups=GROUPS[shot.mode]||null;
   for(const [g,mesh] of data.parts)mesh.visible=!groups||groups.includes(g);
   const edges=[...data.edgeGeometries].filter(([g])=>!groups||groups.includes(g)).map(([,geo])=>geo);
   const f=shot.frame;
   return{mode:shot.mode,edges,frame:{center:new T.Vector3(...f.center),distance:f.distance,yaw:f.yaw,pitch:f.pitch,radius:f.radius},
    anchors:new Map(Object.entries(shot.anchors).map(([id,p])=>[id,new T.Vector3(...p)]))};
  },
  snapshot:()=>({stage,cached:[...cache.keys()],downloadBytes:bytes,triangles:current?[...current.meshes.values()].reduce((n,g)=>n+g.index.count/3,0):0,edges:current?.header.edges.segments||0}),
  dispose(){for(const data of cache.values())release(data);cache.clear();current=null;material.dispose();root.removeFromParent();}
 };
}
