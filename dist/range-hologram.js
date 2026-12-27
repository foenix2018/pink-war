// Legacy mesh viewer and shared safe spawn slots. In the actual stand, the
// targets now use the same articulated actor and hit zones as the campaign.
export const RANGE_HOLOGRAM_MODELS=Object.freeze([
 {id:'br11',label:'BR-11',form:'brute',file:'BR11_Brute_Lite.glb',height:2.66,hover:0,width:2.9,depth:2.2},
 {id:'se03',label:'SE-03',form:'sentinel',file:'se03-sentinel.glb',height:4.40,hover:0,width:4.0,depth:3.75},
 {id:'s19',label:'S-19',form:'probe',file:'sonde-s19-i2-lite.glb',height:1.55,hover:2.7,width:2.4,depth:2.0}
]);
export const RANGE_HOLOGRAM_PROFILES=Object.freeze(RANGE_HOLOGRAM_MODELS.map(({file,...model})=>Object.freeze(model)));
export const HOLO_GRID=Object.freeze({w:36,h:48});
export const HOLO_SLOTS=Object.freeze([8,-8,-24,-39].flatMap(z=>[-7,-3.5,0,3.5,7].map(x=>Object.freeze({x,z}))));
export function availableHologramSlots(profile,obstacles,targets,lastSlot){
 const r=profile.width/2+.24,d=profile.depth/2+.24;
 const safe=HOLO_SLOTS.filter(p=>Math.abs(p.x)+r<12.5&&p.z+d<16&&p.z-d>-58&&
  !obstacles.some(o=>Math.abs(p.x-o.x)<r+o.hx&&Math.abs(p.z-o.z)<d+o.hz&&profile.hover+profile.height>=(o.y||0)&&profile.hover<(o.y||0)+(o.height??Infinity))&&
  !targets.some(t=>Math.abs(p.x-t.x)<r+(t.profile?.width||1)/2+.35&&Math.abs(p.z-t.z)<d+(t.profile?.depth||1)/2+.35));
 const fresh=safe.filter(p=>p.x!==lastSlot?.x||p.z!==lastSlot?.z);
 return fresh.length?fresh:safe;
}
export function hologramContains(profile,x,y){
 if(!profile||x<-profile.width/2||x>=profile.width/2||y<0||y>=profile.height)return false;
 const col=Math.floor((x/profile.width+.5)*HOLO_GRID.w),row=Math.floor(y/profile.height*HOLO_GRID.h);
 return !!profile.mask[row*HOLO_GRID.w+col];
}
// Load only geometry from the existing GLB: no unused weapon/armor textures,
// animations, or lights. The projection uses a shared scanline texture.
function geometryOnly(buffer){
 const input=new DataView(buffer),size=input.getUint32(12,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,size)));
 delete j.materials;delete j.textures;delete j.images;delete j.samplers;delete j.animations;
 for(const mesh of j.meshes)for(const p of mesh.primitives)delete p.material;
 const json=new TextEncoder().encode(JSON.stringify(j)),pad=(json.length+3)&~3,tail=new Uint8Array(buffer,20+size);
 const out=new Uint8Array(20+pad+tail.length);out.set(new Uint8Array(buffer,0,12));const v=new DataView(out.buffer);v.setUint32(8,out.length,true);v.setUint32(12,pad,true);v.setUint32(16,0x4e4f534a,true);out.fill(32,20,20+pad);out.set(json,20);out.set(tail,20+pad);return out.buffer;
}
export function bakeProjection(T,root,model){
 root.updateMatrixWorld(true);
 const pos=[],norm=[],ix=[],tmp=new T.Vector3(),n=new T.Vector3(),m=new T.Matrix3(),bounds=new T.Box3();
 root.traverse(o=>{
  if(!o.isMesh||!o.geometry?.attributes.position)return;
  const g=o.geometry,base=pos.length/3,attr=g.attributes.position,an=g.attributes.normal;
  m.getNormalMatrix(o.matrixWorld);
  for(let i=0;i<attr.count;i++){
   if(o.getVertexPosition)o.getVertexPosition(i,tmp);else tmp.fromBufferAttribute(attr,i);
   tmp.applyMatrix4(o.matrixWorld);bounds.expandByPoint(tmp);pos.push(tmp.x,tmp.y,tmp.z);
   if(an)n.fromBufferAttribute(an,i).applyMatrix3(m).normalize();else n.set(0,0,1);
   norm.push(n.x,n.y,n.z);
  }
  if(g.index)for(let i=0;i<g.index.count;i++)ix.push(base+g.index.getX(i));else for(let i=0;i<attr.count;i++)ix.push(base+i);
 });
 const size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3()),scale=model.height/size.y;
 if(!Number.isFinite(scale)||size.y<.1)throw Error('Projection geometry empty: '+model.id);
 const width=size.x*scale,depth=size.z*scale,mask=new Uint8Array(HOLO_GRID.w*HOLO_GRID.h),uv=[],colors=[],p=new Float32Array(pos.length);
 for(let i=0;i<pos.length;i+=3){
  p[i]=(pos[i]-center.x)*scale;p[i+1]=(pos[i+1]-bounds.min.y)*scale;p[i+2]=(pos[i+2]-center.z)*scale;
  uv.push(.5,p[i+1]/model.height);
  const shade=.64+.36*Math.max(0,norm[i]*.32+norm[i+1]*.45+norm[i+2]*.83);
  colors.push(.31*shade,.94*shade,shade);
 }
 // Conservative raster of the actual frontal mesh, including limb gaps.
 const W=HOLO_GRID.w,H=HOLO_GRID.h,gridX=i=>(p[i*3]/width+.5)*W,gridY=i=>p[i*3+1]/model.height*H;
 for(let k=0;k<ix.length;k+=3){
  const a=ix[k],b=ix[k+1],c=ix[k+2],ax=gridX(a),ay=gridY(a),bx=gridX(b),by=gridY(b),cx=gridX(c),cy=gridY(c);
  const den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(den)<1e-8)continue;
  for(let y=Math.max(0,Math.floor(Math.min(ay,by,cy)));y<Math.min(H,Math.ceil(Math.max(ay,by,cy)));y++)
   for(let x=Math.max(0,Math.floor(Math.min(ax,bx,cx)));x<Math.min(W,Math.ceil(Math.max(ax,bx,cx)));x++){
    const u=((by-cy)*(x+.5-cx)+(cx-bx)*(y+.5-cy))/den,v=((cy-ay)*(x+.5-cx)+(ax-cx)*(y+.5-cy))/den;
    if(u>=-.02&&v>=-.02&&u+v<=1.02)mask[y*W+x]=1;
   }
 }
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(p,3));geometry.setAttribute('normal',new T.Float32BufferAttribute(norm,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.setIndex(ix);geometry.computeBoundingSphere();
 return {geometry,profile:{id:model.id,label:model.label,height:model.height,hover:model.hover,width,depth,mask:Array.from(mask)},triangles:ix.length/3};
}
export function createRangeHolograms(T,root,{loader=null}={}){
 const models=new Map(),instances=new Map();let loading=null,disposed=false,error='';
 const pixels=new Uint8Array(128*4);
 for(let i=0;i<128;i++){const light=i%4===0?255:i%4===1?210:112;pixels.set([light,light,light,i%4===0?220:160],i*4);}
 const tex=new T.DataTexture(pixels,1,128,T.RGBAFormat);tex.needsUpdate=true;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;
 const material=new T.MeshBasicMaterial({map:tex,vertexColors:true,transparent:true,opacity:.8,depthWrite:false,side:T.FrontSide,toneMapped:false});
 const load=loader|| (async model=>{
  const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
  const response=await fetch(new URL('./assets/enemies/'+model.file,import.meta.url));if(!response.ok)throw Error('HTTP '+response.status);
  const gltf=await new GLTFLoader().parseAsync(geometryOnly(await response.arrayBuffer()),new URL('./assets/enemies/',import.meta.url).href);
  try{return bakeProjection(T,gltf.scene,model);}finally{gltf.scene.traverse(n=>{if(n.isMesh){n.geometry?.dispose();n.material?.dispose?.();}});}
 });
 function prepare(sim){
  if(loading||disposed)return;
  // Sequential decode holds at most one original asset in memory.
  loading=(async()=>{for(const model of RANGE_HOLOGRAM_MODELS){const item=await load(model);if(disposed){item.geometry.dispose();return;}models.set(model.id,item);}return true;})().catch(e=>{error=String(e?.message||e);for(const m of models.values())m.geometry.dispose();models.clear();return false;});
 }
 function remove(id,item){item.material.dispose();item.removeFromParent();instances.delete(id);}
 function update(sim){
  if(sim?.trainingDrill==='enemies'&&sim.trainingActive){prepare(sim);if(models.size===RANGE_HOLOGRAM_MODELS.length&&!sim.hologramProfiles?.length)sim.setHologramProfiles([...models.values()].map(m=>m.profile));if(error&&!sim.hologramError)sim.failHolograms(error);}
  const keep=new Set();
  for(const t of sim?.targets||[]){if(!t.hologram)continue;const model=models.get(t.profile.id);if(!model)continue;keep.add(t.id);let mesh=instances.get(t.id);
   if(!mesh){mesh=new T.Mesh(model.geometry,material.clone());mesh.name='Projection holographique '+t.profile.label;mesh.userData.noWorldShadow=true;mesh.castShadow=false;mesh.receiveShadow=false;root.add(mesh);instances.set(t.id,mesh);}
   mesh.position.set(t.x,t.profile.hover,t.z);
   const rise=Math.min(1,Math.max(0,(sim.time-t.born)/.45)),fall=t.hit?Math.max(0,1-(sim.time-t.hitAt)/.42):1;
   mesh.material.opacity=.85*rise*fall;mesh.scale.y=t.hit?Math.max(.06,fall):1;mesh.visible=rise>0&&fall>0;
  }
  for(const [id,item] of instances)if(!keep.has(id))remove(id,item);
 }
 return {update,stats:()=>({models:models.size,instances:instances.size,triangles:[...models.values()].reduce((s,m)=>s+m.triangles,0),error}),dispose(){disposed=true;for(const [id,m]of instances)remove(id,m);for(const m of models.values())m.geometry.dispose();models.clear();material.dispose();tex.dispose();}};
}

// Projection treatment of the actual game actor. Never mutate the factory's
// shared materials; preserve identifying optical/core colors and geometry.
export function createHologramActorPresentation(T,root){
 const records=new Map(),copies=new Map();let disposed=false,lastScan=-Infinity;
 const tint=new T.Color(0x75dbea),emission=new T.Color(0x227eac);
 function clone(original){
  if(!original?.clone)return original;
  if(copies.has(original))return copies.get(original);
  const m=original.clone();m.transparent=true;m.depthWrite=false;
  if(m.color){const c=m.color;const optical=c.r>c.g*1.6&&c.r>c.b*1.6;
   if(!optical)c.lerp(tint,.55);}
  if(m.emissive){m.emissive.lerp(emission,.42);m.emissiveIntensity=Math.max(.35,m.emissiveIntensity||0);}
  if('toneMapped'in m)m.toneMapped=false;
  copies.set(original,m);return m;
 }
 function update(target,time){
  if(disposed||!target)return;
  root.userData.noWorldShadow=true;
  if(time-target.born<.7||time<lastScan||time-lastScan>.2){lastScan=time;root.traverse(o=>{
   if(!o.isMesh||!o.material)return;
   o.castShadow=false;o.receiveShadow=false;o.userData.noWorldShadow=true;
   const prior=records.get(o);
   if(prior&&o.material===prior.projected)return;
   const original=o.material,projected=Array.isArray(original)?original.map(clone):clone(original);
   records.set(o,{original,projected});o.material=projected;
  });}
  const fadeIn=Math.max(0,Math.min(1,(time-target.born)/.45));
  const fadeOut=target.hit?Math.max(0,1-(time-target.hitAt)/.42):1;
  const opacity=.82*fadeIn*fadeOut*(.96+.04*Math.sin(time*16+target.id));
  for(const copy of copies.values())copy.opacity=opacity;
  root.visible=opacity>.01;
 }
 return {update,stats:()=>({meshes:records.size,materials:copies.size}),dispose(){
  if(disposed)return;disposed=true;for(const [mesh,r]of records){if(mesh.material===r.projected)mesh.material=r.original;}
  for(const m of copies.values())m.dispose?.();records.clear();copies.clear();
 }};
}
