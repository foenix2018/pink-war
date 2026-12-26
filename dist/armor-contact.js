import {isEnemyLaserHit} from './projectile-contact.js';

const targets = new WeakMap();
const attached = new WeakMap();

export function trackArmorTarget(scene, entity, model) {
  if (entity.id == null || !model.parent) return;
  const previous = attached.get(model);
  if (previous?.id === entity.id && previous.scene === scene) return;
  previous?.remove();
  let registry = targets.get(scene);
  if (!registry) targets.set(scene, registry = new Map());
  const id = entity.id;
  const remove = () => {
    if (registry.get(id) === model) registry.delete(id);
    attached.delete(model);
    model.removeEventListener('removed', remove);
  };
  model.addEventListener('removed', remove);
  registry.set(id, model);
  attached.set(model, {scene, id, remove});
}

export function trackAnimatedArmor(entity, model) {
  if (attached.get(model)?.id === entity.id) return;
  let ancestor = model.parent;
  while (ancestor && !ancestor.isScene) ancestor = ancestor.parent;
  if (ancestor) trackArmorTarget(ancestor, entity, model);
}

// Transform each skinned vertex once, using matrices composed once per bone.
// Three's general skinned raycaster re-skins triangle corners for every test.
const CHUNK = 2048;

function snapshotSkin(T, mesh) {
  const { bones, boneInverses } = mesh.skeleton;
  const frame = new T.Matrix4().multiplyMatrices(mesh.matrixWorld, mesh.bindMatrixInverse);
  return bones.map((bone,index) => new T.Matrix4().copy(frame)
    .multiply(bone.matrixWorld).multiply(boneInverses[index]).multiply(mesh.bindMatrix).elements);
}

function* skinPositions(T, mesh, transforms) {
  const { position, skinIndex, skinWeight } = mesh.geometry.attributes;
  const result = new Float32Array(position.count * 3);
  const packedPosition = !position.isInterleavedBufferAttribute && position.array instanceof Float32Array;
  const weightArray = skinWeight.array;
  const weightScale = !skinWeight.normalized || weightArray instanceof Float32Array ? 1 :
    weightArray instanceof Uint8Array ? 1/255 : weightArray instanceof Uint16Array ? 1/65535 : null;
  const packedWeights = !skinWeight.isInterleavedBufferAttribute && weightScale !== null;
  const packedIndices = !skinIndex.isInterleavedBufferAttribute;
  const p = position.array, indices = skinIndex.array, weights = skinWeight.array;
  const morphing = mesh.morphTargetInfluences?.some(weight=>weight!==0);
  const sourcePoint = new T.Vector3();
  for (let vertex=0, i=0, j=0; vertex<position.count; vertex++, i+=3, j+=4) {
    if (vertex && vertex % CHUNK === 0) yield;
    if (morphing) {
      mesh.getVertexPosition(vertex,sourcePoint).applyMatrix4(mesh.matrixWorld).toArray(result,i);
      continue;
    }
    const x=packedPosition?p[i]:position.getX(vertex);
    const y=packedPosition?p[i+1]:position.getY(vertex);
    const z=packedPosition?p[i+2]:position.getZ(vertex);
    let px=0, py=0, pz=0;
    for (let n=0; n<4; n++) {
      const weight=packedWeights?weights[j+n]*weightScale:skinWeight.getComponent(vertex,n);
      if (!weight) continue;
      const bone=packedIndices?indices[j+n]:skinIndex.getComponent(vertex,n);
      const m=transforms[bone];
      px+=(m[0]*x + m[4]*y + m[8]*z + m[12])*weight;
      py+=(m[1]*x + m[5]*y + m[9]*z + m[13])*weight;
      pz+=(m[2]*x + m[6]*y + m[10]*z + m[14])*weight;
    }
    result[i]=px; result[i+1]=py; result[i+2]=pz;
  }
  return result;
}

function canProjectSkin(mesh) {
  const {skinIndex, skinWeight} = mesh.geometry.attributes;
  return mesh.isSkinnedMesh && mesh.skeleton && !Array.isArray(mesh.material) && skinIndex && skinWeight;
}

// Find the visible plate of the target the simulation already hit. Only
// triangles whose bounds overlap the short search segment get a ray test.
function* armorSurface(T, robot, start, direction, distance) {
  robot.parent?.updateWorldMatrix(true,false);
  robot.updateMatrixWorld(true);
  const ray = new T.Raycaster(start,direction,0,distance);
  const end = ray.ray.at(distance, new T.Vector3());
  const min = start.clone().min(end).addScalar(-.001);
  const max = start.clone().max(end).addScalar(.001);
  const a=new T.Vector3(), b=new T.Vector3(), c=new T.Vector3(), point=new T.Vector3();
  let closest, nearest=distance*distance;
  const plates=[];
  robot.traverseVisible(mesh=>{
    if (!mesh.isMesh || mesh.userData.noProjectileContact || !mesh.geometry.attributes.position) return;
    const material=mesh.material;
    if (material.visible===false || material.transparent && material.opacity<.85) return;
    plates.push({mesh, transforms:canProjectSkin(mesh)?snapshotSkin(T,mesh):null});
  });
  for (const {mesh,transforms} of plates) {
    const material=mesh.material;
    if (!transforms) {
      const hit=ray.intersectObject(mesh,false)[0];
      if (hit && hit.distance*hit.distance<nearest) {
        closest=hit;
        nearest=hit.distance*hit.distance;
      }
      yield;
      continue;
    }
    const p=yield* skinPositions(T,mesh,transforms);
    const indices=mesh.geometry.index?.array;
    const range=mesh.geometry.drawRange, limit=Math.min(range.start+range.count,indices?.length??p.length/3);
    const back=material.side===T.BackSide, cull=material.side!==T.DoubleSide;
    let hitPoint;
    for (let i=range.start; i+2<limit; i+=3) {
      if (i!==range.start && (i-range.start) % (CHUNK*3) === 0) yield;
      const x=3*(indices?indices[i]:i), y=3*(indices?indices[i+1]:i+1), z=3*(indices?indices[i+2]:i+2);
      if (Math.min(p[x],p[y],p[z])>max.x || Math.max(p[x],p[y],p[z])<min.x ||
          Math.min(p[x+1],p[y+1],p[z+1])>max.y || Math.max(p[x+1],p[y+1],p[z+1])<min.y ||
          Math.min(p[x+2],p[y+2],p[z+2])>max.z || Math.max(p[x+2],p[y+2],p[z+2])<min.z) continue;
      a.fromArray(p,x); b.fromArray(p,y); c.fromArray(p,z);
      if (!ray.ray.intersectTriangle(back?c:a,b,back?a:c,cull,point)) continue;
      const d=point.distanceToSquared(start);
      if (d>=nearest) continue;
      nearest=d;
      (hitPoint??=new T.Vector3()).copy(point);
    }
    if (hitPoint) closest={object:mesh,point:hitPoint,positions:p};
    yield;
  }
  return closest;
}

// Original heat mask. A dark chipped centre, fused metal and branching cracks.
// The border stays transparent even when large triangles clamp their UVs.
function hotMetal(T) {
  const surface=document.createElement('canvas');
  surface.width=surface.height=256;
  const ctx=surface.getContext('2d');
  ctx.translate(128,128);
  let seed=217;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const halo=ctx.createRadialGradient(0,0,4,0,0,104);
  halo.addColorStop(0,'#100807');
  halo.addColorStop(.32,'#321916');
  halo.addColorStop(.60,'#140c0bd8');
  halo.addColorStop(1,'#0e080600');
  ctx.fillStyle=halo;
  ctx.fillRect(-120,-120,240,240);
  ctx.lineJoin=ctx.lineCap='round';
  function seam(width) {
    for(const [scale,color] of [[3.8,'#ff39064a'],[2.2,'#ff4500c0'],[1,'#ffaf41'],[.46,'#fffcd6']]){
      ctx.lineWidth=width*scale;
      ctx.strokeStyle=color;
      ctx.stroke();
    }
  }
  for(let i=0;i<14;i++){
    ctx.rotate(.45+(random()-.5)*.24);
    let y=0;
    ctx.beginPath();ctx.moveTo(20,0);
    for(let x=28,end=48+random()*67;x<end;x+=7+random()*9){
      y+=(random()-.5)*18;
      ctx.lineTo(x,y);
      if(random()<.36){ctx.lineTo(x+10,y-12);ctx.moveTo(x,y);}
    }
    seam(.6+random()*2);
  }
  for(let i=0;i<145;i++){
    const r=31+random()**2*76;
    ctx.rotate(2.4);
    ctx.fillStyle=random()>.64?'#ff8b38':'#110c0a';
    ctx.fillRect(r,0,random()*7,random()*3);
  }
  ctx.beginPath();
  for(let i=0;i<55;i++){
    const a=2*Math.PI*i/55,r=17+random()*12+5*Math.sin(5*a);
    ctx.lineTo(r*Math.cos(a),r*Math.sin(a));
  }
  ctx.closePath();ctx.fillStyle='#160b0a';ctx.fill();seam(5);
  ctx.setTransform(1,0,0,1,128,128);
  ctx.clearRect(-128,-128,256,3);ctx.clearRect(-128,125,256,3);
  ctx.clearRect(-128,-128,3,256);ctx.clearRect(125,-128,3,256);
  const map=new T.CanvasTexture(surface);map.colorSpace=T.SRGBColorSpace;
  return map;
}

// Project once in the hit pose. Keep just the triangles under the mask,
// remembering their source indices so the heat follows even detached skins.
function* armorPatch(T, hit, direction, radius) {
  const source=hit.object, g=source.geometry, frame=source.matrixWorld.clone();
  const instance=new T.Matrix4();
  if(hit.instanceId!=null){source.getMatrixAt(hit.instanceId,instance);frame.multiply(instance);}
  const up=Math.abs(direction.y)>.96?new T.Vector3(1,0,0):new T.Vector3(0,1,0);
  const u=new T.Vector3().crossVectors(up,direction).normalize();
  const v=new T.Vector3().crossVectors(direction,u);
  const p=new T.Vector3(), coords=new Float32Array(g.attributes.position.count*3);
  for(let i=0;i<coords.length;i+=3){
    if (i && i % (CHUNK*3) === 0) yield;
    if(hit.positions)p.fromArray(hit.positions,i);
    else source.getVertexPosition(i/3,p).applyMatrix4(frame);
    p.sub(hit.point);
    coords[i]=p.dot(u)/radius;
    coords[i+1]=p.dot(v)/radius;
    coords[i+2]=p.dot(direction)/radius;
  }
  const vertices=[], uv=[], indices=[], used=new Map();
  function add(i){
    if(!used.has(i)){
      used.set(i,vertices.length);
      vertices.push(i/3);
      uv.push(.5+.5*coords[i],.5+.5*coords[i+1]);
    }
    indices.push(used.get(i));
  }
  const index=g.index?.array;
  const limit=index?.length??g.attributes.position.count;
  for(let i=0;i<limit;i+=3){
    if (i && i % (CHUNK*3) === 0) yield;
    const a=3*(index?index[i]:i), b=3*(index?index[i+1]:i+1), c=3*(index?index[i+2]:i+2);
    if(Math.min(coords[a],coords[b],coords[c])>1 || Math.max(coords[a],coords[b],coords[c])< -1 ||
       Math.min(coords[a+1],coords[b+1],coords[c+1])>1 || Math.max(coords[a+1],coords[b+1],coords[c+1])< -1 ||
       Math.min(coords[a+2],coords[b+2],coords[c+2])>.44 || Math.max(coords[a+2],coords[b+2],coords[c+2])< -.44)continue;
    add(a);add(b);add(c);
  }
  if (!indices.length) return null;
  const geometry=new T.BufferGeometry();
  const positions=new Float32Array(vertices.length*3);
  const skin=source.isSkinnedMesh;
  const skinIndices=skin?new Uint16Array(vertices.length*4):null;
  const skinWeights=skin?new Float32Array(vertices.length*4):null;
  for(let i=0;i<vertices.length;i++){
    const vertex=vertices[i];
    if(skin){
      const attrs=g.attributes;
      p.fromBufferAttribute(attrs.position,vertex);
      if(source.morphTargetInfluences)T.Mesh.prototype.getVertexPosition.call(source,vertex,p);
      for(let j=0;j<4;j++){
        skinIndices[i*4+j]=attrs.skinIndex.getComponent(vertex,j);
        skinWeights[i*4+j]=attrs.skinWeight.getComponent(vertex,j);
      }
    }else source.getVertexPosition(vertex,p).applyMatrix4(instance);
    p.toArray(positions,i*3);
  }
  geometry.setAttribute('position',new T.BufferAttribute(positions,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  if(skin){
    geometry.setAttribute('skinIndex',new T.BufferAttribute(skinIndices,4));
    geometry.setAttribute('skinWeight',new T.BufferAttribute(skinWeights,4));
  }
  geometry.setIndex(indices);
  return geometry;
}

export function createThermalMarks(T, scene, low) {
  let visible = true;
  let budget = low ? 1 : 2;
  let time = 0;
  let nextProjection = 0;
  let hitTimes = new WeakMap();
  const point = new T.Vector3(), direction = new T.Vector3(), start = new T.Vector3();
  const marks=[];
  let pending=null;
  let map;
  function release(index){
    const [{mesh}]=marks.splice(index,1);
    mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();
  }
  function project(event) {
    if (!visible || pending || budget <= 0 || time < nextProjection || !event.direction ||
        event.targetId == null || !isEnemyLaserHit(event)) return event;
    const target = targets.get(scene)?.get(event.targetId);
    if (!target || time < (hitTimes.get(target) ?? 0)) return event;
    for (let node = target; node !== scene; node = node.parent) {
      if (!node?.visible) return event;
    }
    direction.copy(event.direction).normalize();
    if (!(direction.lengthSq() > .99)) return event;
    point.set(event.x,event.y,event.z);
    const scale = Math.max(.22, Math.min(3, Math.abs(target.scale.x)));
    const heavy = ['brute','bulwark','sentinel','se04'].includes(event.targetForm);
    // Heavy shoulder plates project beyond the arena hit volume. Include the
    // exposed plate while keeping the sample in front of the shot's origin.
    const margin = (heavy ? .87 : .46) * scale;
    const origin=event.trailStart;
    const reach=origin?Math.max(0,(point.x-origin.x)*direction.x+(point.y-origin.y)*direction.y+
      (point.z-origin.z)*direction.z):margin;
    start.copy(point).addScaledVector(direction,-Math.min(reach,margin));
    budget--;
    if (low) nextProjection = time + .09;
    hitTimes.set(target,time + .13);
    const task = prepareMark(T,target,start.clone(),point.clone(),direction.clone(),margin,
      (heavy ? .235 : .143) * scale *
      (event.weapon === 'm12' ? .48 : event.weapon === 'lance' ? 1.18 : 1));
    const mark={task,target,id:event.targetId,startTime:time};
    const result=advance(mark,performance.now()+2);
    if (!result.done) pending=mark;
    return result.value ? {...event,x:result.value.x,y:result.value.y,z:result.value.z} : event;
  }
  function* prepareMark(T,target,start,point,direction,margin,radius){
    const hit = yield* armorSurface(T,target,start,direction,margin * 2);
    if (!hit || hit.point.distanceToSquared(point) > margin * margin) return null;
    const geometry = yield* armorPatch(T,hit,direction,radius);
    return geometry ? {hit,geometry} : null;
  }
  function advance(mark,deadline){
    const owner=attached.get(mark.target);
    if(owner?.scene!==scene || owner.id!==mark.id || time-mark.startTime>.85)
      return {done:true};
    let next;
    do{
      next=mark.task.next();
      if(next.done){
        if(!next.value)return next;
        const {hit,geometry}=next.value;
        addMark(mark,hit.object,geometry);
        return {done:true,value:hit.point};
      }
    }while(performance.now()<deadline);
    return next;
  }
  function addMark(mark,source,geometry){
    if (marks.length >= (low ? 3 : 6)) release(0);
    map ||= hotMetal(T);
    const material=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,
      polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,toneMapped:false,
      side:T.DoubleSide,forceSinglePass:true});
    const mesh=source.isSkinnedMesh?new T.SkinnedMesh(geometry,material):new T.Mesh(geometry,material);
    if(source.isSkinnedMesh){
      mesh.bindMode=source.bindMode;
      mesh.bind(source.skeleton,source.bindMatrix);
    }
    mesh.name='Blindage · métal en fusion';
    mesh.userData.noProjectileContact=true;
    mesh.frustumCulled=false;
    mesh.visible=visible;
    source.add(mesh);
    const {target,id,startTime}=mark;
    marks.push({mesh,target,id,age:Math.min(.4,time-startTime)});
  }
  function update(dt){
    time += dt;
    budget = low ? 1 : 2;
    if(pending && advance(pending,performance.now()+3).done)pending=null;
    for(let i=marks.length-1;i>=0;i--){
      const m=marks[i],age=m.age+=dt;
      const owner=attached.get(m.target);
      if(age>=3 || owner?.scene !== scene || owner.id !== m.id){release(i);continue;}
      const heat=Math.max(0,1-age/1.35);
      m.mesh.material.color.setRGB(.026+2.7*heat,.024+1.55*heat**3,.021+.85*heat**6);
      m.mesh.material.opacity=Math.min(1,(3-age)*1.5);
    }
  }
  function reset(){
    pending=null;
    while(marks.length)release(0);
    budget = low ? 1 : 2;
    nextProjection = time;
    hitTimes = new WeakMap();
  }
  return {
    project,update,reset,
    setVisible(value){visible=value;for(const {mesh} of marks)mesh.visible=value;},
    dispose(){reset();map?.dispose();map=undefined;},
    get count(){return marks.length;}
  };
}
