import {describeEnemyImpact} from './enemy-body-response.js';

// Lab only. Use the actual articulated surface under the shot for the scorch.
// The shared combat code still owns collision volumes and combat damage.
export function armorSurface(T, robot, start, direction, distance) {
  const targets=[];
  robot.updateMatrixWorld(true);
  robot.traverseVisible(mesh=>{
    if(!mesh.isMesh || mesh.userData.noProjectileContact) return;
    const m=mesh.material;
    if(m.visible===false || m.transparent && m.opacity<.85) return;
    targets.push(mesh);
  });
  const ray=new T.Raycaster(start,direction,0,distance+.35);
  return ray.intersectObjects(targets,false)[0];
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
  ctx.clearRect(-128,-128,256,3);ctx.clearRect(-128,125,256,3);
  ctx.clearRect(-128,-128,3,256);ctx.clearRect(125,-128,3,256);
  const map=new T.CanvasTexture(surface);map.colorSpace=T.SRGBColorSpace;
  return map;
}

// Project once in the hit pose. Keep just the triangles under the mask,
// remembering their source indices so the heat follows even detached skins.
export function armorPatch(T, hit, direction, radius) {
  const source=hit.object, g=source.geometry, frame=source.matrixWorld.clone();
  const instance=new T.Matrix4();
  if(hit.instanceId!=null){source.getMatrixAt(hit.instanceId,instance);frame.multiply(instance);}
  const up=Math.abs(direction.y)>.96?new T.Vector3(1,0,0):new T.Vector3(0,1,0);
  const u=new T.Vector3().crossVectors(up,direction).normalize();
  const v=new T.Vector3().crossVectors(direction,u);
  const p=new T.Vector3(), coords=new Float32Array(g.attributes.position.count*3);
  for(let i=0;i<coords.length;i+=3){
    source.getVertexPosition(i/3,p).applyMatrix4(frame).sub(hit.point);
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
    const a=3*(index?index[i]:i), b=3*(index?index[i+1]:i+1), c=3*(index?index[i+2]:i+2);
    if(Math.min(coords[a],coords[b],coords[c])>1 || Math.max(coords[a],coords[b],coords[c])< -1 ||
       Math.min(coords[a+1],coords[b+1],coords[c+1])>1 || Math.max(coords[a+1],coords[b+1],coords[c+1])< -1 ||
       Math.min(coords[a+2],coords[b+2],coords[c+2])>.44 || Math.max(coords[a+2],coords[b+2],coords[c+2])< -.44)continue;
    add(a);add(b);add(c);
  }
  const geometry=new T.BufferGeometry();
  const position=new T.BufferAttribute(new Float32Array(vertices.length*3),3);
  geometry.setAttribute('position',position.setUsage(T.DynamicDrawUsage));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);
  function refresh(){
    for(let i=0;i<vertices.length;i++){
      source.getVertexPosition(vertices[i],p).applyMatrix4(instance);
      position.setXYZ(i,p.x,p.y,p.z);
    }
    position.needsUpdate=true;
  }
  refresh();
  return {geometry,refresh:source.isSkinnedMesh?refresh:null};
}

export function createThermalMarks(T) {
  const marks=[];
  let map;
  function release(index){
    const [{mesh}]=marks.splice(index,1);
    mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();
  }
  function mark(hit,direction,radius) {
    if(!hit)return;
    const {geometry,refresh}=armorPatch(T,hit,direction,radius);
    if(marks.length>=3)release(0);
    map ||= hotMetal(T);
    const material=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,
      polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,toneMapped:false,
      side:T.DoubleSide,forceSinglePass:true});
    const mesh=new T.Mesh(geometry,material);
    mesh.name='Blindage · métal en fusion';
    mesh.userData.noProjectileContact=true;
    mesh.frustumCulled=false;
    hit.object.add(mesh);
    marks.push({mesh,refresh,age:0});
  }
  function update(dt){
    for(let i=marks.length-1;i>=0;i--){
      const m=marks[i],age=m.age+=dt;
      if(age>=3){release(i);continue;}
      m.refresh?.();
      const heat=Math.max(0,1-age/1.35);
      m.mesh.material.color.setRGB(.026+2.7*heat,.024+1.55*heat**3,.021+.85*heat**6);
      m.mesh.material.opacity=Math.min(1,(3-age)*1.5);
    }
  }
  function reset(){while(marks.length)release(0);}
  return {mark,update,reset,get count(){return marks.length;}};
}

export function armorImpulse(entity,at,source,weapon,zone,time) {
  const impulse=describeEnemyImpact(entity,at,source,weapon==='lance'?50:37,time);
  // A glancing hit twists the torso. A high hit lifts the sensor assembly.
  if(zone==='limb'){
    impulse.pitch*=.72;
    impulse.yaw-=impulse.side*.18;
    impulse.roll-=impulse.side*.12;
  }else if(zone==='head')impulse.pitch*=1.6;
  return impulse;
}

// BR-11's siege chassis drives its shoulders independently of its base pose.
// The driver resets these local rotations each tick before the extra kick.
export function siegeKick(model,impulse,zone,now){
  if(!model || !impulse)return;
  const age=now-impulse.time;
  if(age<0 || age>.72)return;
  const t=age*10, kick=t*Math.exp(1-t);
  if(zone==='limb'){
    const arm=model.getObjectByName(impulse.side<0?'UpperL':'UpperR');
    arm.rotation.x-=.36*kick;
    arm.rotation.z-=impulse.side*.18*kick;
  }else if(zone==='head')model.getObjectByName('Head').rotation.x-=.17*kick;
  const spine=model.getObjectByName('Spine');
  spine.rotation.x-=impulse.pitch*.55*kick;
  spine.rotation.y+=impulse.yaw*.82*kick;
  spine.rotation.z-=impulse.roll*.56*kick;
}
