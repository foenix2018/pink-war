import {millBankStones} from './m07-mill-bank-stones.js?v=1';

const sites=[[-20,.94,1.02],[-16,-.52,1.37],[-12,-2.61,1.24],[-8,-4.25,1.26],[-4,-6,1.39],[0,-9,1.22],[3,-11.27,1.36],[5.75,-13.31,1.10]];
const ease=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u);};
const mix=(a,b,u)=>a+(b-a)*u;
export function millBankTrail(z){
 if(z<sites[0][0]||z>sites.at(-1)[0])return null;
 const i=Math.max(1,sites.findIndex(q=>q[0]>=z)),a=sites[i-1],b=sites[i],s=(z-a[0])/(b[0]-a[0]);
 return [mix(a[1],b[1],s)+.085*Math.sin(Math.PI*s+i),mix(a[2],b[2],s)];
}
export const millBankTrailClear=(x,z)=>{const q=millBankTrail(z);return !!q&&z>-18.3&&z<4.2&&Math.abs(q[0]-x)<q[1]*.70;};
export function buildMillBankTrail(T,scene,surface,{low=false,mapReady=Promise.resolve(null)}={}){
 const positions=[],indices=[],uv=[],colors=[],natural=new T.Color(0x9a8d75),wet=new T.Color(0x57534a),verge=new T.Color(0x5d6549),rock=new T.Color(0x8c8f89),c=new T.Color();
 function push(x,y,z,offset,co,alpha=1){positions.push(x,y+surface(x,z),z);uv.push(x*.75+offset,z*.75+offset);colors.push(co.r,co.g,co.b,alpha);}
 const rows=low?51:65,cols=9;
 for(let i=0;i<rows;i++){
  const z=mix(-20,5.75,i/(rows-1)),[mid,w]=millBankTrail(z);
  for(let j=0;j<cols;j++){
   const k=j/4-1,edge=ease(.42,1,Math.abs(k)),fade=ease(-20,-17.4,z)*(1-ease(3.2,5.75,z)),x=mid+k*(w+edge*(.106*Math.sin(z*1.72)+.07*Math.sin(z*3.97)));
   const wear=.31*Math.exp(-((Math.abs(k)-.27)**2)*55)*(.64+.36*Math.sin(z*.57)**2);
   const wash=.28*Math.exp(-((z+13.3)**2)*.61)*ease(.31,.96,k);
   // One surface: tamped core, worn tracks, damp runoff, feathered verges and blended ends.
   c.copy(natural).lerp(wet,wear+wash).lerp(verge,edge*.49).multiplyScalar(.91+.074*Math.sin(z*1.91+x*.71)+.02*Math.cos(z*4.44+k*9.3));
   push(x,.024-.013*edge,z,.31,c,fade*(1-edge)*.89);
   if(i&&j){const q=i*cols+j;indices.push(q-cols-1,q-1,q-cols,q-cols,q-1,q);}
  }
 }
 // Broken verge on the inland side. Existing route and terrain height are not changed.
 for(const [i,[z,side,a,b,h]] of [
  [-2.7,1,.23,.14,.12],[-3.13,1,.28,.18,.16],[-3.62,1,.20,.14,.09],
  [-10.70,1,.26,.17,.12],[-11.15,1,.33,.23,.17],[-11.56,1,.22,.17,.10],[-12.02,1,.27,.15,.13],
  [-15.95,-1,.27,.19,.12],[-16.43,-1,.31,.16,.13],[-16.9,-1,.20,.16,.09]
 ].entries()){
  const [mid,w]=millBankTrail(z),x=mid+side*(w+.07+.1*Math.sin(i*2.7)),first=positions.length/3,twist=i*.91;
  const [verts,faces]=millBankStones[i%4];
  for(const [u,y,v] of verts){
   c.copy(rock).lerp(wet,(1-y)*.34).multiplyScalar(.92+(i%3)*.06);
   push(x+u*a*Math.cos(twist)-v*b*Math.sin(twist),y*h+.01,z+u*a*Math.sin(twist)+v*b*Math.cos(twist),i*.107,c);
  }
  for(const f of faces)for(const j of f)indices.push(first+j);
 }
 const g=new T.BufferGeometry();
 for(const [name,values,n] of [['position',positions,3],['uv',uv,2],['color',colors,4]])g.setAttribute(name,new T.Float32BufferAttribute(values,n));
 g.setIndex(indices);g.computeVertexNormals();
 const m=new T.MeshStandardMaterial({vertexColors:true,transparent:true,depthWrite:false,roughness:.97});
 const mesh=new T.Mesh(g,m);mesh.name='Rive est · sentier du moulin';mesh.receiveShadow=true;scene.add(mesh);
 const ready=mapReady.then(map=>{if(map){m.map=map;m.needsUpdate=true;}return !!map;});
 return {mesh,ready,stats:{triangles:indices.length/3,batches:1}};
}
