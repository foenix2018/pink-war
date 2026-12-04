import {Assembly,limb,matrix} from './geo.js';

export const MEMORY_READER_TABLE=Object.freeze({x:-56,y:12,z:12,top:1.23});
export const MEMORY_READER_CASSETTES=Object.freeze([
 {id:'gab',x:-57.18,look:'#d690ae',rest:0x9f5278,active:0xff9fce,path:[.32,.42,.55,.44,.73,.60,.66,.48,.41]},
 {id:'car',x:-54.82,look:'#87b7c8',rest:0x4d8ea9,active:0x9ddff6,path:[.42,.51,.43,.70,.57,.53,.78,.62,.55]}
].map(x=>Object.freeze({...x,path:Object.freeze(x.path)})));

function shell(T,sections){
 const pos=[],index=[],uv=[];
 for(const [y,x,z,c] of sections){
  const ring=[[-x+c,z],[x-c,z],[x,z-c],[x,-z+c],[x-c,-z],[-x+c,-z],[-x,-z+c],[-x,z-c]];
  for(const [u,v] of ring){pos.push(u,y,v);uv.push(u/(x*2)+.5,v/(z*2)+.5);}
 }
 for(let r=1;r<sections.length;r++)for(let i=0;i<8;i++){
  const a=(r-1)*8+i,b=(r-1)*8+(i+1)%8;index.push(a,b,b+8,a,b+8,a+8);
 }
 const t=(sections.length-1)*8;
 for(let i=1;i<7;i++)index.push(t,t+i,t+i+1);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(index);const out=g.toNonIndexed();g.dispose();out.computeVertexNormals();
 return out;
}

export function createMemoryReaders(T,parent,mats,{compact=false}={}){
 const group=new T.Group();group.name='M16 / supports de lecture des archives';parent.add(group);
 const kit=new Assembly(),parts=[],readers=new Map();
 const graphite=new T.MeshStandardMaterial({color:0x637b83,roughness:.65,metalness:.38,emissive:0x29414a,emissiveIntensity:.70});
 const gasket=new T.MeshStandardMaterial({color:0x242a34,roughness:.84,metalness:.14});
 const depth=new T.MeshStandardMaterial({color:0x90a7b2,roughness:.42,metalness:.40,emissive:0x2d3f48,emissiveIntensity:.46});
 const materials=[graphite,gasket,depth];
 const [baseY,z]=[MEMORY_READER_TABLE.y+MEMORY_READER_TABLE.top,MEMORY_READER_TABLE.z];
 const insert=(g,m,p=null,rot=[0,0,0])=>{kit.add(g,m,p?matrix(p,rot):null,false);g.dispose();};
 const box=(m,s,p,rot)=>insert(new T.BoxGeometry(...s),m,p,rot);
 const vein=(m,a,b,r)=>insert(limb(a,b,r,r,compact?5:7),m);
 for(const d of MEMORY_READER_CASSETTES){
  const at=(u,v,w)=>[d.x+u,baseY+v,z+w];
  insert(shell(T,[[.002,.59,.403,.076],[.067,.63,.435,.082],[.126,.58,.394,.071]]),graphite,at(0,0,0));
  insert(shell(T,[[.098,.507,.334,.064],[.166,.520,.342,.067],[.357,.478,.318,.073],[.402,.456,.291,.083]]),mats.steel,at(0,0,0));
  for(const s of [-1,1]){
   box(gasket,[.097,.18,.47],at(s*.439,.212,0));
   box(depth,[.077,.036,.47],at(s*.402,.398,.016));
   vein(depth,at(s*.526,.081,.224),at(s*.375,.191,.294),.040);
   for(const t of [-1,1]){
    insert(new T.CylinderGeometry(.037,.042,.026,6),depth,at(s*.472,.145,t*.26));
   }
  }
  box(gasket,[.777,.077,.055],at(0,.239,.330));
  box(graphite,[.72,.035,.038],at(0,.271,.346));
  box(gasket,[.753,.022,.458],at(0,.402,.005),[-.062,0,0]);
  const raw=new T.MeshStandardMaterial({color:d.look,roughness:.29,metalness:.26,emissive:d.rest,emissiveIntensity:.52});
  const wave=new T.MeshBasicMaterial({color:d.rest,toneMapped:false});
  materials.push(raw,wave);
  box(raw,[.681,.013,.393],at(0,.419,.015),[-.062,0,0]);
  for(let i=1;i<d.path.length;i++){
   const A=at((i-1)*.067-.266,.432,(.50-d.path[i-1])*.64+.02);
   const B=at(i*.067-.266,.432,(.50-d.path[i])*.64+.02);
   vein(wave,A,B,.011);
  }
  box(wave,[.246,.050,.014],at(-.108,.238,.361));
  box(wave,[.045,.047,.015],at(.245,.242,.361));
  readers.set(d.id,{d,raw,wave,read:false});
 }
 for(const m of kit.build(group)){m.receiveShadow=true;parts.push(m);}
 function setDone(id,done){
  const q=readers.get(id);
  if(!q||q.read===Boolean(done))return;
  q.read=Boolean(done);
  q.raw.emissive.setHex(q.read?q.d.active:q.d.rest);q.raw.emissiveIntensity=q.read?.79:.52;
  q.wave.color.setHex(q.read?q.d.active:q.d.rest);
 }
 return {setDone,stats:()=>({units:readers.size,read:[...readers].filter(([,r])=>r.read).map(([id])=>id),batches:parts.length,
  triangles:parts.reduce((n,m)=>n+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0)}),
  dispose(){for(const m of parts)m.geometry.dispose();for(const m of materials)m.dispose();group.removeFromParent();}
 };
}
