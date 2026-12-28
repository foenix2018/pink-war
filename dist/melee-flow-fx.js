// Pink Wars — FX d'accompagnement V3. Rubans colorés exclusivement.
// Aucune lumière dynamique, aucun impact, anneau, explosion ou particule.
export function createPremiumStrikeFX(T,parent,{low=false}={}){
 const S=low?2:3,N=low?16:24,R=low?30:48,life=.245,slots=[];
 const makeMap=(sharp)=>{
  const texels=new Uint8Array(64*32*4);
  for(let y=0;y<32;y++)for(let x=0;x<64;x++){
   const u=x/63,v=Math.abs((y+.5)/16-1),age=Math.pow(u,1.30);
   const cross=sharp?Math.pow(Math.max(0,1-v),.85):Math.pow(Math.max(0,1-v),2.65);
   texels.set([255,255,255,Math.round(age*cross*255)],(y*64+x)*4);
  }
  const map=new T.DataTexture(texels,64,32);map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;return map;
 };
 const softMap=makeMap(false),silkMap=makeMap(true);
 const look=new T.Vector3(),tangent=new T.Vector3(),normal=new T.Vector3(),point=new T.Vector3(),p=new T.Vector3(),white=new T.Color(0xffffff);
 const path=Array.from({length:R},()=>({p:new T.Vector3(),t:0,speed:0}));
 function layer({width,offset,opacity,tint,map,order}){
  const geometry=new T.BufferGeometry(),positions=new Float32Array(R*6),uvs=new Float32Array(R*4),indices=new Uint16Array((R-1)*6);
  for(let i=0;i<R-1;i++){const j=i*2;indices.set([j,j+1,j+2,j+1,j+3,j+2],i*6);}
  geometry.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));
  geometry.setAttribute('uv',new T.BufferAttribute(uvs,2).setUsage(T.DynamicDrawUsage));geometry.setIndex(new T.BufferAttribute(indices,1));geometry.setDrawRange(0,0);
  const material=new T.MeshBasicMaterial({map,transparent:true,opacity,depthWrite:false,depthTest:true,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false});
  const mesh=new T.Mesh(geometry,material);mesh.visible=false;mesh.frustumCulled=false;mesh.renderOrder=order;mesh.name='PW / accompagnement du geste';parent.add(mesh);
  return {mesh,geometry,material,positions,uvs,width,offset,tint};
 }
 for(let i=0;i<S;i++){
  const layers=[
   layer({width:1.04,offset:0,opacity:.37,tint:0,map:softMap,order:3}),
   layer({width:.56,offset:.12,opacity:.80,tint:.06,map:silkMap,order:4}),
  ];
  if(!low)layers.push(layer({width:.12,offset:-.75,opacity:.65,tint:.28,map:silkMap,order:5}));
  slots.push({token:null,last:-Infinity,count:0,points:Array.from({length:N},()=>({p:new T.Vector3(),t:0,speed:0})),layers,color:new T.Color(),width:.05,lastSample:-Infinity});
 }
 let current=null,lastTime=-Infinity;
 function reset(s){s.token=null;s.count=0;s.last=-Infinity;s.lastSample=-Infinity;for(const l of s.layers){l.mesh.visible=false;l.geometry.setDrawRange(0,0);}}
 function clear(){slots.forEach(reset);current=null;lastTime=-Infinity;}
 function curve(s,i,u,out){
  // Cubique locale passant exactement par les échantillons enregistrés.
  // Les tangentes sont amorties afin de ne pas créer de boucle artificielle.
  const a=s.points[Math.max(0,i-1)],b=s.points[i],c=s.points[i+1],d=s.points[Math.min(s.count-1,i+2)];
  const u2=u*u,u3=u2*u,k=.40;
  out.p.copy(b.p).multiplyScalar(2*u3-3*u2+1).addScaledVector(c.p,-2*u3+3*u2);
  out.p.addScaledVector(p.subVectors(c.p,a.p),(u3-2*u2+u)*k);
  out.p.addScaledVector(p.subVectors(d.p,b.p),(u3-u2)*k);
  out.t=b.t+(c.t-b.t)*u;out.speed=b.speed+(c.speed-b.speed)*u;
 }
 function draw(s,t,camera){
  while(s.count&&t-s.points[0].t>life){s.points.push(s.points.shift());s.count--;}
  if(s.count<2){for(const l of s.layers)l.mesh.visible=false;return;}
  camera.getWorldPosition(look);parent.worldToLocal(look);
  const count=Math.min(R,Math.max(4,(s.count-1)*3+1));
  for(let i=0;i<count;i++){const f=i/(count-1)*(s.count-1),j=Math.min(s.count-2,Math.floor(f));curve(s,j,f-j,path[i]);}
  for(const l of s.layers){
   for(let i=0;i<count;i++){
    const q=path[i],a=Math.max(0,1-(t-q.t)/life),end=i/(count-1);
    tangent.subVectors(path[Math.min(count-1,i+1)].p,path[Math.max(0,i-1)].p);
    normal.subVectors(look,q.p).cross(tangent);
    if(normal.lengthSq()<1e-8)normal.set(0,1,0);else normal.normalize();
    // Pointe effilée des deux côtés, amplitude liée à la vitesse du geste.
    const tip=Math.pow(Math.max(.012,Math.sin(Math.PI*end)),.58);
    const velocity=.45+.55*Math.min(1,q.speed/3.2);
    const width=s.width*l.width*tip*(.38+.62*a)*velocity;
    const offset=s.width*l.offset*tip;
    const j=i*6;
    l.positions.set([q.p.x+normal.x*(offset+width),q.p.y+normal.y*(offset+width),q.p.z+normal.z*(offset+width),
      q.p.x+normal.x*(offset-width),q.p.y+normal.y*(offset-width),q.p.z+normal.z*(offset-width)],j);
    // Le ruban reste intégralement rose/bleu, jusque dans son cœur.
    const alpha=a*(.20+.80*tip)*(.70+.30*velocity);
    l.uvs.set([alpha,0,alpha,1],i*4);
   }
   l.material.color.copy(s.color).lerp(white,l.tint);
   l.geometry.attributes.position.needsUpdate=true;l.geometry.attributes.uv.needsUpdate=true;l.geometry.setDrawRange(0,(count-1)*6);l.mesh.visible=true;
  }
 }
 function advance(t,camera){if(!Number.isFinite(t)||!camera)return;if(t<lastTime||t-lastTime>.5)clear();lastTime=t;for(const s of slots)draw(s,t,camera);}
 function sample(p,t,token,color,camera,width=.055){
  if(!p||!Number.isFinite(t+p.x+p.y+p.z)||!camera){clear();return;}
  advance(t,camera);point.copy(p);
  // At lower frame rates the same limb covers more distance between samples.
  // Keep the 60 Hz rejection threshold and widen only during a bounded gap.
  const gap=current?Math.max(0,Math.min(.125,t-current.lastSample)):0;
  const maxStep=.55+5*Math.max(0,gap-1/60);
  if(current?.token!==token||t-current.last>.13||(current.count&&point.distanceTo(current.points[current.count-1].p)>maxStep)){
   // Pas de trait reliant les membres : la traînée précédente s'éteint indépendamment.
   current=slots.find(s=>!s.count)||slots.reduce((a,b)=>a.last<b.last?a:b);reset(current);current.token=token;
  }
  const s=current;s.last=t;s.color.setHex(color);s.width=width;
  if(!s.count||(t-s.lastSample>=.0075&&point.distanceToSquared(s.points[s.count-1].p)>.000016)){
   const last=s.count?s.points[s.count-1]:null,vel=last?Math.min(12,point.distanceTo(last.p)/Math.max(.001,t-last.t)):1;
   if(s.count===N){s.points.push(s.points.shift());s.count--;}
   const q=s.points[s.count++];q.p.copy(point);q.t=t;q.speed=vel;s.lastSample=t;
  }
  draw(s,t,camera);
 }
 function dispose(){clear();for(const s of slots)for(const l of s.layers){l.mesh.removeFromParent();l.geometry.dispose();l.material.dispose();}softMap.dispose();silkMap.dispose();}
 return {sample,advance,clear,dispose,stats:()=>({visible:slots.some(s=>s.layers.some(l=>l.mesh.visible)),samples:slots.reduce((n,s)=>n+s.count,0),activeTrails:slots.filter(s=>s.layers.some(l=>l.mesh.visible)).length,color:current?.color.getHexString()||"ffffff"})};
}
