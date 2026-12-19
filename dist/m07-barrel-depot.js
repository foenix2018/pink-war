import {m07DrumProfiles} from './m07-futs-meshes.js?v=1';
// Maintain the old, decorative depot envelope. No collision or trigger is added.
export const barrelDepot=Object.freeze([
 [-38.00,12.05,.05,-.65,0,0xc0e2d5],
 [-39.06,12.17,1.53,.14,1,0xffd0b1],
 [-40.21,12.20,1.47,-.19,2,0xd3ddd8],
 [-38.16,13.21,0,.37,1,0xe0b198],
 [-39.16,13.46,1.52,1.33,2,0xafba99],
 [-40.23,13.44,1.48,1.11,0,0xc8ddf0]
].map(x=>Object.freeze(x)));
export function attachM07BarrelDepot(T,scene,ground,{map=null,footingMap=Promise.resolve(null)}={}){
 const positions=[],indices=[],uv=[],colors=[], tint=new T.Color(),iron=new T.Color(0xdcd9d6),rust=new T.Color(0xc2a58d),co=new T.Color();
 const q=new T.Euler(0,0,0,'YXZ'),vec=new T.Vector3();
 for(const [k,[x,z,tilt,yaw,profile,shade]] of barrelDepot.entries()){
  const [v,f]=m07DrumProfiles[profile],use=new Uint8Array(v.length);
  for(const [a,b,c,material] of f)for(const j of [a,b,c])use[j]=Math.max(use[j],material);
  const turned=v.map(p=>new T.Vector3(...p).applyEuler(q.set(0,yaw,tilt)));
  const base=positions.length/3,lowest=Math.min(...turned.map(p=>p.y));tint.setHex(shade);
  for(let i=0;i<turned.length;i++){
   vec.copy(turned[i]);const [u,h,w]=v[i];
   const floor=ground(x+vec.x,z+vec.z);
   co.copy(tint).lerp(use[i]===1?iron:rust,use[i]===1?.62:use[i]===2?.29:.12).multiplyScalar(.92+.20*Math.sin(i*7.71+k)*.5);
   positions.push(x+vec.x,Math.max(floor-.012,ground(x,z)+vec.y-lowest-.022),z+vec.z);
   // Continuous triplanar-style coordinates around the visible ribs; no separate decals.
   uv.push(k*.147+u*1.25+w*.70,h*1.12+w*.69);
   colors.push(co.r,co.g,co.b);
  }
  for(const [a,b,c] of f)indices.push(base+a,base+b,base+c);
 }
 function geo(p,faces,tex,colour,size=3){
  const g=new T.BufferGeometry();
  for(const [key,data,n] of [['position',p,3],['uv',tex,2],['color',colour,size]])g.setAttribute(key,new T.Float32BufferAttribute(data,n));
  g.setIndex(faces);g.computeVertexNormals();return g;
 }
 const body=new T.Mesh(geo(positions,indices,uv,colors),new T.MeshStandardMaterial({map,vertexColors:true,metalness:.24,roughness:.82}));
 body.name='Rive ouest · fûts de maintenance';body.receiveShadow=true;body.castShadow=true;scene.add(body);
 // Break the bright grass under the former depot, without covering the living verge.
 const p=[],f=[],t=[],c=[], xs=[-40.86,-40.46,-39.67,-38.7,-37.88,-37.43], zs=[11.43,11.76,12.47,13.19,13.83,14.18];
 const filled=new T.Color(0x6e624d),edge=new T.Color(0x555943);
 for(let i=0;i<zs.length;i++)for(let j=0;j<xs.length;j++){
  const z=zs[i]+.16*Math.sin(j*1.72+i*.85),x=xs[j]+.10*Math.sin(i*1.9+j);
  co.copy(j===0||j===5||i===0||i===5?edge:filled).multiplyScalar(.96+.12*Math.sin(i*2.7+j*3.1));
  p.push(x,ground(x,z)+.021,z);t.push(x*1.29,z*1.29);c.push(co.r,co.g,co.b,j===0||j===5||i===0||i===5?0:.77);
  if(i&&j){const q=i*xs.length+j;f.push(q-7,q-1,q-6,q-6,q-1,q);}
 }
 const soil=new T.Mesh(geo(p,f,t,c,4),new T.MeshStandardMaterial({vertexColors:true,roughness:.97,transparent:true,depthWrite:false}));
 soil.name='Rive ouest · assise du dépôt';soil.receiveShadow=true;scene.add(soil);
 const ready=footingMap.then(m=>{if(m){soil.material.map=m;soil.material.needsUpdate=true;}return !!m;});
 return {body,soil,ready,stats:{drums:6,triangles:(indices.length+f.length)/3,draws:2}};
}
