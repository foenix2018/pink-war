import {millBankStones} from './m07-mill-bank-stones.js?v=1';
const rand=(i,s=0)=>{const a=Math.sin(i*179.34+s*9.137+42.33)*43758.546;return a-Math.floor(a);};
const columns=[-1,-.76,-.38,0,.39,.73,1];
const min=-23.75,max=-18.7;
const axis=z=>12.66+.18*Math.sin((z+23.4)*.79)+Math.max(0,z+21.15)*.21;
const at=(s,n)=>s+(n-s)*.5;
export function buildM07MillSeuil(T,scene,ground,ready,{low=false}={}){
 const solid={p:[],uv:[],c:[],i:[]},soft={p:[],uv:[],c:[],i:[]},col=new T.Color();
 function push(a,x,y,z,tint,shade=1,opacity=1){
  const n=a.p.length/3;a.p.push(x,ground(x,z)+y,z);a.uv.push(x*.52,z*.52);col.setHex(tint).multiplyScalar(shade);
  a.c.push(col.r,col.g,col.b);if(a===soft)a.c.push(opacity);return n;
 }
 function quad(a,v){a.i.push(v,v+1,v+2,v,v+2,v+3);}
 // Material blends into existing terrain rather than interrupting the original walkable slope.
 const rows=low?20:28;
 for(let j=0;j<rows;j++){
  const t=j/(rows-1),z=min+(max-min)*t,envelope=Math.min(1,t*6,(1-t)*4),w=(1.68-.45*t)*(.95+.059*Math.sin(z*1.17));
  for(let k=0;k<columns.length;k++){
   const v=columns[k],edge=1-Math.abs(v),x=axis(z)+v*w+.035*Math.sin(j+v);
   const worn=.86+.11*Math.cos(v*3.5)+.058*rand(j*7+k,9);
   push(soft,x,.031-.01*Math.abs(v),z,0x897d67,worn,Math.min(.88,edge*2)*envelope);
   if(j&&k){const n=j*columns.length+k,b=n-columns.length;soft.i.push(b-1,n-1,b,b,n-1,n);}
  }
 }
 // Salvaged flat limestone: each irregular block samples the actual ground at all corners.
 function paving(x,z,w,d,id){
  const corners=[[-.50,-.43],[-.47,.48],[.40,.52],[.48,-.41]];
  const first=solid.p.length/3;
  const tone=id%4===0?0x8a8b7b:id%3===0?0x969581:0x858274;
  for(let ring=0;ring<2;ring++)for(let q=0;q<4;q++){
   const [u,v]=corners[q],j=rand(id,q)-.5;
   push(solid,x+(u+j*.13)*w*(ring?.92:1),ring?.052+rand(id,q+5)*.032:.016,z+(v+j*.10)*d*(ring?.90:1),tone,ring?.92: .70);
  }
  solid.i.push(first+4,first+5,first+6,first+4,first+6,first+7);
  for(let q=0;q<4;q++){const a=first+q,b=first+(q+1)%4;solid.i.push(a,b,a+4,b,b+4,a+4);}
 }
 for(let r=0;r<4;r++)for(let c=0;c<5;c++){
  const id=r*5+c,z=-23.48+r*.41+.035*(rand(id,2)-.5),x=axis(z)+(c-2)*.52+(r%2?.13:-.13)+.043*(rand(id,3)-.5);
  paving(x,z,.44+rand(id,1)*.08,.32+rand(id,6)*.075,id);
 }
 // Split sill at doorway; no new collider, less than ten cm above the grade.
 for(const k of [-1,0,1])paving(12.7+k*.74,-23.73,.70,.26,83+k);
 // Low open gutter and damp deposits continue from the exposed wall toward the yard.
 for(let j=0;j<15;j++){
  const z=-23.66+j*.25,x=axis(z)+1.08+.11*Math.sin(j*.52);
  let p=solid.p.length/3;
  push(solid,x-.145,.031,z,0x4d514b);push(solid,x-.14,.031,z+.244,0x424a43);
  push(solid,x+.13,.022,z+.244,0x535740);push(solid,x+.12,.021,z,0x434b41);quad(solid,p);
  if(j%3!==1)paving(x+.20,z+.118,.125,.23,120+j);
 }
 // Fallen fragments stay alongside the lip (old Blender silhouettes, reused).
 for(let i=0;i<19;i++){
  const z=-23.16+i*.147,x=axis(z)+(i%5===0?-1:1)*(1.43+.19*rand(i,36));
  const size=.096+rand(i,42)*.12,[v,f]=millBankStones[i%4],start=solid.p.length/3,tw=.72*i,c=Math.cos(tw),s=Math.sin(tw);
  for(const [a,b,d] of v)push(solid,x+size*(a*c-d*s),.016+b*size*.48,z+size*(a*s+d*c),i%3?0x7d7e71:0x8e8d80,.78+b*.2);
  for(const face of f)for(const k of face)solid.i.push(start+k);
 }
 function add(data,material,name){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(data.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2));g.setAttribute('color',new T.Float32BufferAttribute(data.c,data===soft?4:3));g.setIndex(data.i);g.computeVertexNormals();
  const o=new T.Mesh(g,material);o.name=name;o.receiveShadow=true;scene.add(o);return o;
 }
 const mineral=new T.MeshStandardMaterial({roughness:.94,vertexColors:true}),soil=new T.MeshStandardMaterial({roughness:.96,vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 const meshes=[add(soil,soft,'Moulin · accès en terre tassée'),add(solid,mineral,'Moulin · seuil, petit caniveau, fragments de schiste')];
 Promise.resolve(ready).then(map=>{if(map)for(const m of [mineral,soil]){m.map=map;m.needsUpdate=true;}});
 return {meshes,stats:{triangles:(solid.i.length+soft.i.length)/3,batches:2}};
}
