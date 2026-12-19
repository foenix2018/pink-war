export const SAND_BOUNDARY_RANGE=10;
export const SAND_BOUNDS=Object.freeze({minX:-248,maxX:248,minZ:-248,maxZ:248});
const smooth=t=>t*t*(3-2*t);
export function boundarySignal(x,z,bounds=SAND_BOUNDS){
 return [x-bounds.minX,bounds.maxX-x,z-bounds.minZ,bounds.maxZ-z]
   .map(d=>smooth(Math.max(0,Math.min(1,1-d/SAND_BOUNDARY_RANGE))));
}
export function attachRedBoundary(T,scene,ground,bounds=SAND_BOUNDS){
 const {minX,maxX,minZ,maxZ}=bounds;
 const sides=[[minX,minZ,minX,maxZ],[maxX,minZ,maxX,maxZ],[minX,minZ,maxX,minZ],[minX,maxZ,maxX,maxZ]];
 const xyz=[],coords=[],face=[],tri=[],count=80,height=82;
 for(let j=0;j<sides.length;j++){
  const [ax,az,bx,bz]=sides[j],span=Math.hypot(bx-ax,bz-az),base=face.length;
  for(let i=0;i<=count;i++){
   const h=i/count,x=ax+(bx-ax)*h,z=az+(bz-az)*h,y=ground(x,z)-.48;
   for(const v of [0,height]){xyz.push(x,y+v,z);coords.push(h*span,y+v);face.push(j);}
   if(i<count){const k=base+i*2;tri.push(k,k+1,k+2,k+2,k+1,k+3);}
  }
 }
 const g=new T.BufferGeometry();
 for(const [name,arr,sz] of [['position',xyz,3],['gridUV',coords,2],['edgeId',face,1]])g.setAttribute(name,new T.Float32BufferAttribute(arr,sz));
 g.setIndex(tri);g.computeBoundingSphere();
 const intensity=new T.Vector4(),origin=new T.Vector3();
 const material=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,toneMapped:false,uniforms:{intensity:{value:intensity},origin:{value:origin}},
 vertexShader:'attribute vec2 gridUV;attribute float edgeId;varying vec2 tile;varying float side;varying vec3 world;void main(){tile=gridUV;side=edgeId;world=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform vec4 intensity;uniform vec3 origin;varying vec2 tile;varying float side;varying vec3 world;
 float line(vec2 xy){vec2 c=abs(fract(xy-.5)-.5),a=fwidth(xy);
 vec2 m=1.-smoothstep(vec2(.016),vec2(.016)+max(a,vec2(.003)),c);
 return max(m.x,m.y);}
 void main(){
   float f=side<.5?intensity.x:side<1.5?intensity.y:side<2.5?intensity.z:intensity.w;
   float nearPlayer=(1.-smoothstep(15.,44.,length(world.xz-origin.xz)))*(1.-smoothstep(14.,42.,abs(world.y-origin.y)));
   float alpha=f*nearPlayer*(.045+line(tile*.5)*.49);
   if(alpha<.006)discard;gl_FragColor=vec4(1.,.086,.16,alpha);
 }`});
 const mesh=new T.Mesh(g,material);mesh.name='Les Sables muets · limite du désert';mesh.visible=false;mesh.frustumCulled=false;mesh.renderOrder=3;scene.add(mesh);
 let last=[0,0,0,0];
 return {mesh,update(p,enabled=true){
  if(!enabled)return this.reset();
  last=boundarySignal(p.x,p.z,bounds);mesh.visible=last.some(v=>v>0);
  if(mesh.visible){intensity.set(...last);origin.set(p.x,p.elevation??0,p.z);}
 },reset(){if(!mesh.visible)return;last=[0,0,0,0];mesh.visible=false;intensity.set(0,0,0,0);},
 stats:()=>({visible:mesh.visible,sides:last.slice(),distance:SAND_BOUNDARY_RANGE,bounds,triangles:tri.length/3})};
}
