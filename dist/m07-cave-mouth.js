// The portal is a cut in the cliff, not an object laid over its heightfield.
export const M07_MOUTH=Object.freeze({x:25.5,z:-70,docX:24.6,docZ:-68.8});
const {x:ox,z:oz}=M07_MOUTH;
const clamp=t=>Math.max(0,Math.min(1,t));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
export const mouthAxis=z=>ox+Math.max(0,oz-z)*.435;
export function isCaveMouthPlant(x,z){
 return z>oz-7.5&&z<oz+5.8&&Math.abs(x-mouthAxis(z))<2.66;
}
// Trims whole overlapping faces. Checking projected vertices alone missed large
// diagonal triangles in the compact terrain grid; use the x/z bounds of each
// candidate and the interval swept by the bent opening instead.
export function clipCaveMouthTerrain(a,indices,floor){
 const survivors=[];
 for(let i=0;i<indices.length;i+=3){
  const u=indices[i],v=indices[i+1],w=indices[i+2];
  const za=a.getZ(u),zb=a.getZ(v),zc=a.getZ(w),lo=Math.min(za,zb,zc),hi=Math.max(za,zb,zc);
  let clip=false;
  if(lo<oz+2.6&&hi>oz-7.2){
   const xa=a.getX(u),xb=a.getX(v),xc=a.getX(w),l=Math.min(xa,xb,xc),r=Math.max(xa,xb,xc);
   const xl=mouthAxis(Math.min(oz+2.6,hi)),xr=mouthAxis(Math.max(oz-7.2,lo));
   if(l<xr+2.18&&r>xl-2.18){
    const ya=a.getY(u),yb=a.getY(v),yc=a.getY(w);
    clip=Math.min(ya,yb,yc)<floor+4.0&&Math.max(ya,yb,yc)>floor+.07;
   }
  }
  if(!clip)survivors.push(u,v,w);
 }
 return new indices.constructor(survivors);
}

export function buildM07CaveMouth(T,scene,rock,floor,height,{low=false}={}){
 const positions=[],colors=[],uv=[],indices=[];
 const set=(x,y,z,tone,r=.99,g=.98,b=.94)=>{
  positions.push(x,y,z);uv.push(x*.40+z*.22,y*.55+z*.37);
  colors.push(tone*r,tone*g,tone*b);
 };
 const join=(rows,cols,start,reverse=false)=>{
  for(let i=1;i<rows;i++)for(let j=1;j<cols;j++){
   const k=start+i*cols+j,a=k-cols-1,b=k-cols,c=k-1;
   if(reverse)indices.push(a,c,b,b,c,k);else indices.push(a,b,c,b,k,c);
  }
 };
 // Five uneven rock shoulders thicken the mouth away from the passage. The
 // front arch follows a fractured profile with diagonal bedding and an offset crown.
 const rows=low?20:27,cols=low?21:27;
 const archProfile=[.04,.22,.07,-.19,.13,.14,-.12,.06,-.12,.04,.16];
 for(let i=0;i<rows;i++){
  const t=i/(rows-1),z0=oz+3.00-t*7.65;
  for(let j=0;j<cols;j++){
   const u=j/(cols-1),a=Math.PI*u,bend=archProfile[Math.min(10,Math.floor(u*11))];
   const band=(.5+.5*Math.sin(16*t+4.2*a))**4;
   const inner=2.06+.23*Math.cos(a*2.7+t*.96)+bend+.14*band;
   const sx=Math.cos(a)*inner+.21*Math.sin(a)*Math.sin(t*7.4+u*3.1);
   const crown=3.10+.47*Math.sin(t*2.5+.45)+bend+.19*band;
   const dz=(.22*Math.cos(a*2.15)-.39*Math.sin(a)*Math.sin(a))*(1-t)**3;
   const y=floor-.16+Math.pow(Math.sin(a),.75)*crown;
   set(mouthAxis(z0)+sx,y,z0+dz,.36+.115*t+.08*band+.035*bend,.98,1.015,1.02);
  }
 }
 join(rows,cols,0);
 // Exterior collar: a jagged face continuing each arch vertex out into the
 // cliff. Both are part of the same rock mesh, with no detached cap or door.
 const collarStart=positions.length/3,collarRows=6;
 for(let i=0;i<collarRows;i++){
  const f=i/(collarRows-1);
  for(let j=0;j<cols;j++){
   const a=Math.PI*j/(cols-1),old=j*3,rib=.5+.5*Math.sin(a*7.1+.4);
   const x=positions[old]+Math.cos(a)*f*(2.15+.81*rib+.36*Math.sin(8.7*a));
   const y=positions[old+1]+f*(Math.sin(a)*(3.22+rib*1.77)-.37);
   const z=positions[old+2]-f*(.67+1.01*Math.sin(a)+rib*.29)-.34*Math.sin(5.3*a)*Math.sin(Math.PI*f);
   set(x,y,z,.33+.091*rib-.06*f,1.04,1.04,1.03);
  }
 }
 join(collarRows,cols,collarStart,true);
 // Wet slate treads merge with the existing mineral floor. The shoulders sit
 // under the shell. No change to the authoritative collision floor.
 const padStart=positions.length/3,n=low?34:48,m=9;
 for(let i=0;i<n;i++){
  const t=i/(n-1),z=oz+5.35-t*8.15;
  for(let j=0;j<m;j++){
   const u=2*j/(m-1)-1,side=Math.abs(u),width=1.53+.48*smooth((oz+2.95-z)/4.2);
   const x=mouthAxis(z)+u*width;
   const bed=height(x,z),y=(z<=-66?floor:bed)+.036-.077*side**6;
   set(x,y,z,.43+.07*Math.sin(i*.68+j*.99)+.035*Math.sin(i*1.67+j*.51)-.055*side,.99,1.015,1.01);
  }
 }
 join(n,m,padStart,true);
 for(const side of [-1,1]){
  const start=positions.length/3,rows=22,cols=6;
  for(let i=0;i<rows;i++){
   const t=i/(rows-1),z=oz+4.05-t*7.68;
   const width=1.53+.48*smooth((oz+2.95-z)/4.2);
   for(let j=0;j<cols;j++){
    const u=j/(cols-1),x=mouthAxis(z)+side*(width-.20+u*1.12);
    const y=z<=-66?floor-.088+u*(.24+.09*Math.sin(t*21)):height(x,z)-.023;
    set(x,y,z,.29+.055*Math.sin(t*17+j*.74)+.05*u,1.035,1.045,1.035);
   }
  }
  join(rows,cols,start,side>0);
 }
 const g=new T.BufferGeometry();
 for(const [name,data,size] of [['position',positions,3],['color',colors,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
 g.setIndex(indices);g.computeVertexNormals();
 const mat=rock.clone();mat.side=T.DoubleSide;mat.roughness=.97;mat.name='Schiste mouillé de l’entrée';
 // The main cave texture is delivered asynchronously; shared at assignment
 // in foret.js to avoid second fetch and keep the same material through the bend.
 const threshold=new T.Mesh(g,mat);threshold.name='Grotte · bouche rocheuse et dalles de schiste';threshold.receiveShadow=true;scene.add(threshold);
 const scratch=[];
 const ray=new T.Raycaster(),left=new T.Vector3(-1,0,0);
 threshold.updateMatrixWorld(true);
 // Four weathered childhood height marks, projected onto the actual wall.
 // No switch, beacon, sign or new interactable prop.
 for(const [z,y,w,slope] of [[-68.23,1.35,.20,.033],[-68.49,1.18,.18,-.012],[-68.36,.91,.14,.025],[-68.63,.76,.13,-.028]]){
  const quad=[];
  for(const [dz,dy] of [[-w/2,-.008],[w/2,slope-.008],[-w/2,.008],[w/2,slope+.008]]){
   ray.set(new T.Vector3(mouthAxis(z+dz),floor+y+dy,z+dz),left);
   const p=ray.intersectObject(threshold,false)[0]?.point;
   if(p)quad.push([p.x+.023,p.y,p.z]);
  }
  if(quad.length===4)for(const i of [0,1,2,1,3,2])scratch.push(...quad[i]);
 }
 if(scratch.length){
  const marks=new T.BufferGeometry();
  marks.setAttribute('position',new T.Float32BufferAttribute(scratch,3));marks.computeVertexNormals();
  const cut=new T.Mesh(marks,new T.MeshStandardMaterial({color:0x31332d,roughness:.98,side:T.DoubleSide}));
  cut.name='Grotte · anciennes marques de taille dans le schiste';scene.add(cut);
 }
 return {threshold,triangles:indices.length/3,marks:scratch.length/18};
}
