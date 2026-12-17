import {indexStationGeometry} from './m01bis-index-static.js';
import {merge,bevelBox} from './geo.js';
import {M01_EDGE_WALLS,M01_EDGE_GROUND} from './m01bis-edge-plan.js';
const materials=new WeakMap();
function surfaces(T){
 if(materials.has(T))return materials.get(T);
 const n=128,bytes=new Uint8Array(n*n*4);
 let seed=79856;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=(y*n+x)*4,v=200+34*rand()+13*Math.sin(x/n*6.283)*Math.sin(y/n*12.566)-(rand()<.20?rand()*56:0);
  bytes.set([v,v,v,255],i);
 }
 const map=new T.DataTexture(bytes,n,n);
 map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true;
 const make=(roughness,metalness=0)=>new T.MeshStandardMaterial({vertexColors:true,roughness,metalness,map});
 const result=[make(.91),make(.68,.42),make(.97)];materials.set(T,result);return result;
}
const ink={concrete:0x626568,brick:0x555054,cap:0x727274,seam:0x46474b,foot:0x48494a,rail:0x434c55,earth:0x44464b,asphalt:0x383c43,paving:0x4c4844};
export function attachM01Edges(T,root,key){
 const batches=[[],[],[]],group=new T.Group();
 group.name='Limites construites / '+key;
 function box(x,y,z,w,h,d,color,mat=0){
  const source=bevelBox(w,h,d,Math.min(.018,w*.12,h*.12,d*.12),1).translate(x,y,z);
  const g=source.index?source.toNonIndexed():source;if(g!==source)source.dispose();
  const p=g.attributes.position,q=g.attributes.normal,uv=g.attributes.uv,base=new T.Color(ink[color]);
  const rgb=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){
   const px=p.getX(i),py=p.getY(i),pz=p.getZ(i);
   const v=.88+.07*Math.sin(px*.31+pz*.19)+.05*Math.cos(pz*.44-py*.82);
   rgb.set([base.r*v,base.g*v,base.b*v],i*3);
   uv.setXY(i,(Math.abs(q.getX(i))>.65?pz:px)*.61,Math.abs(q.getY(i))>.65?pz*.61:py*.64);
  }
  batches[mat].push([g,rgb]);
 }
 for(const s of M01_EDGE_GROUND[key]??[]){
  const [a,b]=s.x,[c,d]=s.z,h=s.kind==='earth'?.65:.19;
  box((a+b)/2,s.y-h/2,(c+d)/2,b-a,h,d-c,s.kind,2);
 }
 for(const {a,b,h,y,kind} of M01_EDGE_WALLS[key]??[]){
  const alongX=a[1]===b[1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const place=(u,by,w,hh,d,k,m)=>box(a[0]+(alongX?u:0),y+by,a[1]+(alongX?0:u),alongX?w:d,hh,alongX?d:w,k,m);
  const n=Math.ceil(l/3.35),d=l/n;
  if(kind==='rail'){
   place(l/2,.095,l,.23,.22,'foot');
   for(const z of [.48,1.08])place(l/2,z,l,.065,.074,'rail',1);
   for(let i=0;i<=n;i++){place(i*d,.56,.067,1.12,.072,'rail',1);place(i*d,.135,.16,.038,.15,'rail',1);}
  }else{
   place(l/2,h/2-.07,l,h+.14,.42,kind);
   place(l/2,.09,l,.43,.48,'foot');
   place(l/2,h-.045,l+.028,.11,.47,'cap');
   for(let i=1;i<n;i++)place(i*d,(h+.12)*.5,.034,h-.39,.422,'seam');
   for(let i=0;i<=n;i++)place(i*d,h*.48,.18,h*.97,.47,kind);
  }
 }
 const mats=surfaces(T);
 for(let i=0;i<batches.length;i++)if(batches[i].length){
  const geometry=merge(batches[i].map(([g])=>g)),colors=new Float32Array(geometry.attributes.position.count*3);
  let offset=0;for(const [,rgb] of batches[i]){colors.set(rgb,offset);offset+=rgb.length;}
  geometry.setAttribute('color',new T.BufferAttribute(colors,3));
  const packing=indexStationGeometry(T,geometry);
  const model=new T.Mesh(geometry,mats[i]);model.userData.packing=packing;model.name=i===2?'Assise continue':'Reprises maçonnées';
  model.castShadow=i!==2;model.receiveShadow=true;group.add(model);
  for(const [g] of batches[i])g.dispose();
 }
 root.add(group);return group;
}
