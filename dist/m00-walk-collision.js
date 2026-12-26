// Collision only: no 3D geometry is generated. A horizontal body slice of
// the actual, visible authored meshes is clipped and projected into a grid.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const BODY_RADIUS=.27, BODY_MIN_Y=.20, BODY_MAX_Y=1.48;
export const CITY_BOUNDS=Object.freeze({minX:-14.2,maxX:14.2,minZ:-143.7,maxZ:41.7});
export const CASERNE_BOUNDS=Object.freeze({minX:-5.16,maxX:5.16,minZ:-5.86,maxZ:5.86});
export const REFUGE_BOUNDS=Object.freeze({minX:-9.29,maxX:9.29,minZ:-9.1,maxZ:9.1});
const cell=2;
function clip(poly,y,above){
 const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],ina=above?a[1]>=y:a[1]<=y,inb=above?b[1]>=y:b[1]<=y;
  if(ina)out.push(a);if(ina!==inb){const f=(y-a[1])/(b[1]-a[1]);out.push([a[0]+(b[0]-a[0])*f,y,a[2]+(b[2]-a[2])*f]);}
 }return out;
}
const sq=v=>v*v;
function segDist2(x,z,a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1],den=dx*dx+dz*dz;
 const t=den?clamp(((x-a[0])*dx+(z-a[1])*dz)/den,0,1):0;
 return sq(x-a[0]-dx*t)+sq(z-a[1]-dz*t);
}
function touches(x,z,r,poly){
 if(x<poly.x1-r||x>poly.x2+r||z<poly.z1-r||z>poly.z2+r)return false;
 const a=poly.points,rr=r*r;let inside=false;
 for(let i=0,j=a.length-1;i<a.length;j=i++){
  if(segDist2(x,z,a[j],a[i])<rr-1e-8)return true;
  if((a[i][1]>z)!==(a[j][1]>z)&&x<(a[j][0]-a[i][0])*(z-a[i][1])/(a[j][1]-a[i][1])+a[i][0])inside=!inside;
 }return inside;
}
function indexOf(x,z){return Math.floor(x/cell)+':'+Math.floor(z/cell);}
const dynamicGroup=o=>o.name==='Vesper / véhicule civil autonome'||o.name==='Vesper / trajets piétons';
export function createWalkCollision(T,scene,bounds,{minY=BODY_MIN_Y,maxY=BODY_MAX_Y}={}){
 scene.updateMatrixWorld(true);
 const grid=new Map(),vehicles=[],actors=[],dedup=new Set();
 let polygons=0,meshes=0,dynamic=[];
 function add(raw){
  const points=raw.map(p=>[p[0],p[2]]),xs=points.map(p=>p[0]),zs=points.map(p=>p[1]),x1=Math.min(...xs),x2=Math.max(...xs),z1=Math.min(...zs),z2=Math.max(...zs);
  if(x2<bounds.minX-.5||x1>bounds.maxX+.5||z2<bounds.minZ-.5||z1>bounds.maxZ+.5)return;
  // Skip coincident back faces; keep every real vertical edge and top surface.
  const key=points.map(p=>Math.round(p[0]*1000)+','+Math.round(p[1]*1000)).sort().join(';');
  if(dedup.has(key))return;dedup.add(key);
  const a={points,x1,x2,z1,z2};
  for(let i=Math.floor(Math.max(x1-.5,bounds.minX-1)/cell);i<=Math.floor(Math.min(x2+.5,bounds.maxX+1)/cell);i++)
   for(let j=Math.floor(Math.max(z1-.5,bounds.minZ-1)/cell);j<=Math.floor(Math.min(z2+.5,bounds.maxZ+1)/cell);j++){const k=i+':'+j;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(a);}
  polygons++;
 }
 function visit(o){
  if(!o.visible)return;
  if(dynamicGroup(o)){(o.name.includes('véhicule')?vehicles:actors).push(o);return;}
  if(o.isMesh&&!o.isInstancedMesh&&o.geometry?.attributes?.position&&o.geometry.type!=='SphereGeometry'&&o.material?.transparent!==true){
   const g=o.geometry,at=g.attributes.position,ix=g.index,m=o.matrixWorld.elements;
   if(!g.boundingBox)g.computeBoundingBox();
   const b=g.boundingBox.clone().applyMatrix4(o.matrixWorld);
   if(b.max.y>=minY&&b.min.y<=maxY&&b.max.x>=bounds.minX-.5&&b.min.x<=bounds.maxX+.5&&b.max.z>=bounds.minZ-.5&&b.min.z<=bounds.maxZ+.5){
    const verts=new Float64Array(at.count*3);
    for(let k=0;k<at.count;k++){const x=at.getX(k),y=at.getY(k),z=at.getZ(k),i=k*3;verts[i]=m[0]*x+m[4]*y+m[8]*z+m[12];verts[i+1]=m[1]*x+m[5]*y+m[9]*z+m[13];verts[i+2]=m[2]*x+m[6]*y+m[10]*z+m[14];}
    for(let i=0,n=ix?ix.count:at.count;i+2<n;i+=3){
     const u=(ix?ix.getX(i):i)*3,v=(ix?ix.getX(i+1):i+1)*3,w=(ix?ix.getX(i+2):i+2)*3;
     const a=verts[u+1],b=verts[v+1],c=verts[w+1];
     if(Math.max(a,b,c)<minY||Math.min(a,b,c)>maxY)continue;
     const poly=clip(clip([[verts[u],a,verts[u+2]],[verts[v],b,verts[v+2]],[verts[w],c,verts[w+2]]],minY,true),maxY,false);
     if(poly.length>=2)add(poly);
    }meshes++;
   }
  }
  for(const node of o.children)visit(node);
 }
 visit(scene);dedup.clear();
 const vbox=new T.Box3();
 function updateDynamic(player){
  dynamic=[];for(const o of vehicles){
   if(!o.visible||Math.abs(o.position.x-player.x)>8||Math.abs(o.position.z-player.z)>13)continue;
   o.updateMatrixWorld(true);vbox.setFromObject(o);
   if(!vbox.isEmpty())dynamic.push({x1:vbox.min.x,x2:vbox.max.x,z1:vbox.min.z,z2:vbox.max.z});
  }
  for(const g of actors)if(g.visible)for(const o of g.children){
   const {x,z}=o.position;if(Math.hypot(x-player.x,z-player.z)<5)dynamic.push({x1:x-.21,x2:x+.21,z1:z-.21,z2:z+.21});
  }
 }
 function dynamicDepth(x,z,r=BODY_RADIUS){let depth=0;for(const p of dynamic){const dx=x-clamp(x,p.x1,p.x2),dz=z-clamp(z,p.z1,p.z2),d=Math.hypot(dx,dz);if(d>0)depth+=Math.max(0,r-d);else depth+=r+Math.min(x-p.x1,p.x2-x,z-p.z1,p.z2-z);}return depth;}
 function free(x,z,r=BODY_RADIUS,live=true){
  if(!Number.isFinite(x)||!Number.isFinite(z)||x<bounds.minX+r||x>bounds.maxX-r||z<bounds.minZ+r||z>bounds.maxZ-r)return false;
  const list=grid.get(indexOf(x,z))||[];
  if(list.some(p=>touches(x,z,r,p)))return false;
  return !live||dynamicDepth(x,z,r)<=1e-8;
 }
 return {free,dynamicDepth,updateDynamic,bounds,stats:()=>({meshes,polygons,buckets:grid.size,vehicles:vehicles.length,dynamic:dynamic.length})};
}
export function lineFree(world,a,b,r=BODY_RADIUS){
 const d=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.ceil(d/.18));
 for(let k=0;k<=n;k++){const t=k/n;if(!world.free(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,r,false))return false;}return true;
}
export function movePlayer(world,player,dx,dz){
 if(![dx,dz].every(Number.isFinite))return 0;
 const d=Math.hypot(dx,dz),n=Math.max(1,Math.ceil(d/.07)),a=player.x,b=player.z;
 for(let i=0;i<n;i++){
  // A pedestrian or moving vehicle can enter the current capsule between
  // frames. Permit motion that reduces overlap, never motion deeper into it.
  const allowed=(x,z)=>world.free(x,z)||world.free(x,z,BODY_RADIUS,false)&&(world.dynamicDepth?.(x,z)??0)<(world.dynamicDepth?.(player.x,player.z)??0)-1e-7;
  const x=player.x+dx/n,z=player.z+dz/n;
  if(allowed(x,z)){player.x=x;player.z=z;continue;}
  if(allowed(x,player.z))player.x=x;
  if(allowed(player.x,z))player.z=z;
 }
 return Math.hypot(player.x-a,player.z-b);
}
// Compact cardinal grid; pure navigation against static collision, used only
// after chapter switches and when the reader leaves the route.
export function routeTo(world,start,goal,step=.56){
 const b=world.bounds,cols=Math.floor((b.maxX-b.minX)/step)+1,rows=Math.floor((b.maxZ-b.minZ)/step)+1,total=cols*rows;
 const node=i=>({x:b.minX+(i%cols)*step,z:b.minZ+Math.floor(i/cols)*step});
 if(!world.free(start.x,start.z,BODY_RADIUS,false))return null;
 const nearX=clamp(Math.round((start.x-b.minX)/step),0,cols-1),nearZ=clamp(Math.round((start.z-b.minZ)/step),0,rows-1);
 let anchor=-1,best=Infinity;
 for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){const x=nearX+dx,z=nearZ+dz;if(x<0||x>=cols||z<0||z>=rows)continue;const i=z*cols+x,p=node(i),d=Math.hypot(p.x-start.x,p.z-start.z);if(d<best&&lineFree(world,start,p)){anchor=i;best=d;}}
 if(anchor<0)return null;
 const prev=new Int32Array(total);prev.fill(-2);prev[anchor]=-1;
 const queue=new Int32Array(total);queue[0]=anchor;let read=0,end=1,found=-1;
 while(read<end){
  const i=queue[read++],p=node(i);if(Math.hypot(p.x-goal.x,p.z-goal.z)<=Math.max(.5,goal.r-.22)){found=i;break;}
  const x=i%cols,z=Math.floor(i/cols);
  for(const [a,d] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Z=z+d;if(X<0||X>=cols||Z<0||Z>=rows)continue;const j=Z*cols+X;if(prev[j]!==-2)continue;
   const q=node(j);if(!lineFree(world,p,q))continue;prev[j]=i;queue[end++]=j;}
 }
 if(found<0)return null;
 const path=[];for(let i=found;i>=0;i=prev[i])path.push(node(i));path.reverse();
 const reduced=[start];let i=0,last=start;
 while(i<path.length){let j=i;while(j+1<path.length&&lineFree(world,last,path[j+1]))j++;last=path[j];reduced.push(last);i=j+1;}
 return reduced.slice(1);
}
