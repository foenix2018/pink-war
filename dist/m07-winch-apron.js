import {winchApronProfiles} from './m07-winch-apron-meshes.js?v=1';

// Decorative footprint only. None of these pieces participate in physics or in the winch trigger.
const areas=[[-14.76,-13.18,6.99,8.06],[-14.63,-13.27,8.07,8.98],[-14.65,-13.29,8.99,9.68],[-15.13,-14.66,7.81,8.75],[-13.23,-12.85,7.18,9.33]];
export const m07WinchApronClear=(x,z)=>areas.some(([x0,x1,z0,z1])=>x>=x0&&x<=x1&&z>=z0&&z<=z1);
export function attachM07WinchApron(T,scene,terrain,{low=false,map=null,mapReady=null}={}){
 const positions=[],indices=[],uv=[],colors=[],max=0.047;
 const palettes=[0x888983,0x93928b,0x85857b,0x676354,0x746e5f,0x323631].map(v=>new T.Color(v));
 let part=0;const shade=new T.Color();
 function vertex(x,y,z,offset,c){
  positions.push(x,y+terrain(x,z),z);
  uv.push(x*.79+offset,z*.79+offset*.36);
  colors.push(c.r,c.g,c.b);
 }
 for(const [vertices,faces] of winchApronProfiles){
  const first=positions.length/3, base=palettes[part], lift=[.036,.040,.034,.027,.025,.014][part];
  vertices.forEach(([x,y,z],i)=>{
   shade.copy(base).multiplyScalar((y<0?.75:.97)+((i*37+part*11)%13)*.009);
   vertex(x,Math.min(max,y+lift),z,part*.139,shade);
  });
  for(const f of faces)for(const i of f)indices.push(first+i);
  part++;
 }
 // Five low crosspieces leave the dark drain bed readable, even in the mobile profile.
 for(let i=0;i<5;i++){
  const z=8.24+i*.137, first=positions.length/3;
  const steel=new T.Color(i%2?0x5b5c53:0x626057);
  for(const [x,w] of [[-13.237,z-.022],[-13.124,z-.022],[-13.124,z+.022],[-13.237,z+.022]])vertex(x,.043,w,.61,steel);
  indices.push(first,first+2,first+1,first,first+3,first+2);
 }
 const g=new T.BufferGeometry();
 for(const [name,data,size] of [['position',positions,3],['color',colors,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
 g.setIndex(indices);g.computeVertexNormals();
 const material=new T.MeshStandardMaterial({name:'Treuil · béton ancien et drain affleurant',map,roughness:.92,vertexColors:true});
 const mesh=new T.Mesh(g,material);mesh.name='Treuil · assise et drainage';mesh.receiveShadow=true;scene.add(mesh);
 const load=()=>new Promise(resolve=>new T.TextureLoader().load('./assets/cc0/gravel_embedded_concrete_diff_512.jpg',tex=>{
  tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=low?2:4;material.map=tex;material.needsUpdate=true;resolve(true);
 },undefined,()=>resolve(false)));
 const ready=map?Promise.resolve(true):mapReady?mapReady.then(t=>{if(!t)return load();material.map=t;material.needsUpdate=true;return true;}):load();
 return {mesh,ready,stats:{triangles:indices.length/3,draws:1}};
}
