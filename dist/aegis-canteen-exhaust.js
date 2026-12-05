// Game art only: the existing galley acoustic source gets a fitted canopy
// and a brief translucent exhaust. No interactive or collision changes.
export const GALLEY_EXHAUST_ID='canteen';
const flange=[[-.86,-.18],[-.72,-.34],[.65,-.34],[.81,-.18],[.70,.22],[.50,.32],[-.53,.32],[-.79,.15]];
const cutout=[[-.63,-.12],[-.51,-.22],[.47,-.22],[.61,-.12],[.50,.11],[.35,.17],[-.37,.17],[-.55,.09]];
export const exhaustLip=(vent)=>({x:vent.x,y:vent.y-.075,z:vent.z+.653,deck:vent.deck});
export function galleyExhaustNearby(vent,player){
 if(!player||Math.abs((player.elevation??0)-vent.deck)>.65)return false;
 return Math.abs(player.x-vent.x)<7.3&&player.z>=vent.z+.02&&Math.hypot(player.x-vent.x,player.z-vent.z)<8;
}
export function galleyVapourSample(t,i,low=false){
 const u=((t*.67+i/(low?3:5))%1+1)%1;
 return {
  dx:Math.sin(i*2.519+u*2.4)*(.115+u*.16),dy:-.045+.28*u+.19*u*u,dz:.11+1.53*u,
  size:.24+.60*u,alpha:Math.sin(u*Math.PI)**1.62*(low?.26:.27),
  rotate:Math.sin(i*1.94+u*1.8)*.63
 };
}
export function attachGalleyExhaust(T,root,vent,{dark,steel,metal,low=false}){
 const group=new T.Group();group.name='AEGIS / extraction du réfectoire';root.add(group);
 const M=[dark,steel,metal],vertices=[[],[],[]];
 const point=(p,z,s=1,y=0)=>[vent.x+p[0]*s,vent.y+p[1]*s+y,vent.z+z];
 const quad=(m,a,b,c,d)=>vertices[m].push(...a,...b,...c,...a,...c,...d);
 for(let i=0;i<flange.length;i++){
  const n=(i+1)%flange.length,a=flange[i],b=flange[n],c=cutout[n],d=cutout[i];
  const a0=point(a,-.34,.57,.07),b0=point(b,-.34,.57,.07);
  const a1=point(a,.57),b1=point(b,.57),c1=point(c,.648,1,-.015),d1=point(d,.648,1,-.015);
  quad(i===2||i===6?1:0,a0,b0,b1,a1);
  quad(1,a1,b1,c1,d1);
  quad(2,d1,c1,point(c,.42,1,-.015),point(d,.42,1,-.015));
 }
 // Louvers keep the recess visible at oblique angles. Their back edges
 // enter the black channel; the visible noses bend out of the airflow.
 for(let i=0;i<5;i++){
  const y=vent.y-.172+i*.063,w=.45+((i===0||i===4)?-.035:0),x=vent.x,z=vent.z;
  quad(2,[x-w,y-.024,z+.46],[x+w,y-.024,z+.46],[x+w,y+.01,z+.608],[x-w,y+.01,z+.608]);
  quad(1,[x-w,y-.018,z+.623],[x+w,y-.018,z+.623],[x+w,y+.01,z+.608],[x-w,y+.01,z+.608]);
 }
 const x=vent.x,y=vent.y,z=vent.z;
 quad(0,[x-.57,y-.20,z+.412],[x+.57,y-.20,z+.412],[x+.57,y+.17,z+.412],[x-.57,y+.17,z+.412]);
 let tris=0;const staticMeshes=[];
 vertices.forEach((v,i)=>{
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(v.flatMap((p,j)=>j%3===0?[v[j]*1.3,v[j+1]*1.3]:[]),2));
  g.computeVertexNormals();g.computeBoundingSphere();const mesh=new T.Mesh(g,M[i]);
  mesh.receiveShadow=true;mesh.userData.noWorldShadow=true;group.add(mesh);staticMeshes.push(mesh);tris+=v.length/9;
 });
 const sprites=[];let texture=null,near=false,next=-Infinity;const puffs=low?3:5,lip=exhaustLip(vent);
 function buildVapour(){
  const side=32,n=side*side*4,rgba=new Uint8Array(n);
  for(let i=0;i<n;i+=4){
   const pixel=i/4,x=((pixel%side)+.5)/side*2-1,y=(Math.floor(pixel/side)+.5)/side*2-1,r=Math.hypot(x*.94,y);
   const wobble=.08*Math.sin(13*x+3*y)+.07*Math.sin(7*y-11*x);
   const a=Math.max(0,Math.min(1,1-r+wobble));
   rgba[i]=245;rgba[i+1]=247;rgba[i+2]=247;rgba[i+3]=r>.97?0:Math.round(255*a**1.62);
  }
  texture=new T.DataTexture(rgba,side,side,T.RGBAFormat);
  texture.colorSpace=T.SRGBColorSpace;texture.needsUpdate=true;
  texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearFilter;
  for(let i=0;i<puffs;i++){
   const m=new T.SpriteMaterial({map:texture,color:0xd9e4e6,transparent:true,opacity:0,depthWrite:false,toneMapped:true});
   const s=new T.Sprite(m);s.name='AEGIS / buée diffuse du réfectoire';s.userData.noWorldShadow=true;s.renderOrder=2;
   sprites.push(s);group.add(s);
  }
 }
 function update(t,player){
  const show=galleyExhaustNearby(vent,player);
  if(!show){if(near)for(const s of sprites)s.visible=false;near=false;next=-Infinity;return;}
  if(!Number.isFinite(t)||t<next&&near)return;
  if(!texture)buildVapour();
  near=true;next=t+1/24;
  for(let i=0;i<sprites.length;i++){
   const s=sprites[i],k=galleyVapourSample(t,i,low);
   s.visible=true;s.position.set(lip.x+k.dx,lip.y+k.dy,lip.z+k.dz);s.scale.set(k.size*1.32,k.size*.84,1);
   s.material.opacity=k.alpha;s.material.rotation=k.rotate;
  }
 }
 return{update,snapshot:()=>({source:vent.id,triangles:tris,batches:staticMeshes.length,vapourAllocated:sprites.length,
  vapourVisible:sprites.filter(s=>s.visible).length,maxVapour:puffs}),dispose(){
   group.removeFromParent();for(const mesh of staticMeshes)mesh.geometry.dispose();
   for(const s of sprites)s.material.dispose();texture?.dispose();
  }};
}
