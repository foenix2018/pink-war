// The Blender batches are in world coordinates. Animate their parents rather than
// reshaping packed GLB vertices or relying on glTF quantization transforms.
export function createM03FactoryMotion(T,root){
  const shuttle=[],sparks=[],limbs=new Map(),lenses=new Set();
  root?.traverse(o=>{
    const name=o.userData.name||o.name;
    const match=/^PW_FactoryArm_(\d)_(base|forearm|elbow|wrist|torch)(?:\.\d+)?$/.exec(name);
    if(match)limbs.set(match[1]+match[2],o);
    if(name.startsWith('PW_FactoryShuttle_'))shuttle.push(o);
    if(name.startsWith('PW_FactorySpark_'))sparks.push(o);
    if(name==='PW_FactoryStopLens')o.traverse(child=>{
      if(child.isMesh)for(const m of Array.isArray(child.material)?child.material:[child.material])if(m?.emissive)lenses.add(m);
    });
  });
  const point=(x,depth,y)=>new T.Vector3(x,y,-depth);
  const up=new T.Vector3(0,1,0),one=new T.Vector3(1,1,1);
  const midpoint=new T.Vector3(),axis=new T.Vector3(),quat=new T.Quaternion(),mat=new T.Matrix4();
  function basis(a,b){
    midpoint.copy(a).lerp(b,.5);
    quat.setFromUnitVectors(up,axis.subVectors(b,a).normalize());
    return mat.compose(midpoint,quat,one);
  }
  function batch(o){
    if(!o?.parent)return null;
    const parent=o.parent,wrap=new T.Group();
    parent.add(wrap);wrap.add(o);
    return wrap;
  }
  function part(o,a,b){
    const wrapper=batch(o);
    if(!wrapper)return ()=>{};
    const inverse=basis(a,b).clone().invert();
    wrapper.matrixAutoUpdate=false;
    return (p,q)=>{wrapper.matrix.multiplyMatrices(basis(p,q),inverse);wrapper.matrixWorldNeedsUpdate=true;};
  }
  const movingShuttle=shuttle.map(batch).filter(Boolean);
  const movingSparks=sparks.map(batch).filter(Boolean);
  const rigs=[-21.95,-30.74,-38.77].map((x,i)=>{
    const phase0=.28*Math.sin(i*1.6);
    const a=point(x,91.18,.79),b=point(x-.99,90.27,2.92+phase0),
      c=point(x-2.64,87.94,(i===0?2.17:1.59)+phase0);
    const joint=(p,d)=>[p.clone().add(new T.Vector3(-d,0,0)),p.clone().add(new T.Vector3(d,0,0))];
    const tip=p=>p.clone().add(new T.Vector3(0,-.31,.11));
    const arm=part(limbs.get(i+'base'),a,b),fore=part(limbs.get(i+'forearm'),b,c),
      elbow=part(limbs.get(i+'elbow'),...joint(b,.155)),wrist=part(limbs.get(i+'wrist'),...joint(c,.132)),
      torch=part(limbs.get(i+'torch'),c,tip(c));
    const l1=a.distanceTo(b),l2=b.distanceTo(c);
    // Keep both link lengths constant; project the elbow onto the intersection
    // of the two link-length spheres on the same side as the authored rest pose.
    const delta=new T.Vector3(),bend=new T.Vector3(),p=new T.Vector3(),q=new T.Vector3();
    const u=new T.Vector3(),v=new T.Vector3(),w=new T.Vector3();
    const parked=c.clone().add(new T.Vector3(.84,.72,-.34));
    return (cycle,park)=>{
      const swing=.23*(Math.sin(cycle+i*1.6)-Math.sin(i*1.6));
      q.copy(c);q.y+=swing;q.lerp(parked,park);
      delta.subVectors(q,a);
      const n=T.MathUtils.clamp(delta.length(),Math.abs(l1-l2)+.002,l1+l2-.002);
      delta.normalize();q.copy(a).addScaledVector(delta,n);
      const along=(l1*l1-l2*l2+n*n)/(2*n);
      bend.subVectors(b,a);bend.addScaledVector(delta,-bend.dot(delta)).normalize();
      p.copy(a).addScaledVector(delta,along).addScaledVector(bend,Math.sqrt(Math.max(0,l1*l1-along*along)));
      arm(a,p);fore(p,q);
      u.copy(p);u.x-=.155;v.copy(p);v.x+=.155;elbow(u,v);
      u.copy(q);u.x-=.132;v.copy(q);v.x+=.132;wrist(u,v);
      w.copy(q);w.y-=.31;w.z+=.11;torch(q,w);
      return q.y-c.y;
    };
  });
  let active=true,wasNear=false,park=0,clock=0,flash=false;
  const applyLens=()=>{ for(const m of lenses){
    m.emissive.setHex(active?0xe4499e:0xe54716);
    m.color.setHex(active?0x9b2b65:0xc34b25);
    m.emissiveIntensity=active?1.15:.65;
  }};
  function setPower(on){
    if(active===on)return;
    active=on;applyLens();
    if(!on){flash=false;for(const o of movingSparks)o.visible=false;}
  }
  function update(dt,x,z){
    const near=!!root&&x>-52&&x<-6&&z<-76&&z>-100;
    if(!near&&!wasNear)return;
    const snap=!wasNear;
    wasNear=near;
    if(!near){flash=false;for(const o of movingSparks)o.visible=false;return;}
    if(active)clock+=Math.max(0,Math.min(.10,dt));
    if(!active&&park===1&&!snap)return;
    park=snap?Number(!active):T.MathUtils.damp(park,Number(!active),5,dt);
    if(!active&&park>.999)park=1;
    const cycle=clock*2.1;
    const y=rigs[0](cycle,park);rigs[1](cycle,park);rigs[2](cycle,park);
    for(const o of movingShuttle)o.position.x=-.76*(1-Math.cos(clock*.82));
    // Short, irregular welding pulses, completely disabled by the console.
    flash=active&&Math.sin(cycle)>.53&&(Math.floor(clock*26)%7<4);
    for(const o of movingSparks){o.visible=flash;o.position.y=y;}
  }
  for(const o of movingSparks)o.visible=false;
  return {setPower,update,flash:()=>flash,stats:()=>({links:limbs.size,shuttle:movingShuttle.length,
    sparks:movingSparks.length,active,park,clock,flash})};
}
