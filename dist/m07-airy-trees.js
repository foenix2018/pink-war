// Fixed 3D scaffold plus cut-out twig sprays. Shared shape across LODs (no camera-facing cards).
// The single texture per species reuses MIT ProcThreeTree beech detail; see assets/m07-proctree.
export function createM07AiryTree(T,species,lod){
 const fir=species==='sapin',near=lod==='near',far=lod==='far';
 const h=fir?10.7:8.55,p=[],n=[],uv=[],rgb=[],bark=[],leaves=[];
 const V=(x,y,z)=>new T.Vector3(x,y,z),up=V(0,1,0),xAxis=V(1,0,0);
 const at=(a,b,t)=>a.clone().lerp(b,t);
 const axis=y=>V(.16*Math.sin(y*.75)+y*.025,y,.11*Math.sin(y*.92));
 const wave=(i,k)=>.5+.5*Math.sin(i*12.761+k*34.962);
 const bColor=new T.Color(fir?0xb5a497:0xc2bcb3),lColor=new T.Color(0xffffff);
 function add(v,norm,u,vTex,col,shade){
  const i=p.length/3;p.push(v.x,v.y,v.z);n.push(norm.x,norm.y,norm.z);uv.push(u,vTex);rgb.push(col.r*shade,col.g*shade,col.b*shade);return i;
 }
 function branch(points,radii,sides){
  let base=p.length/3,d=0;
  for(let i=0;i<points.length;i++){
   const o=points[i],f=points[Math.min(points.length-1,i+1)].clone().sub(points[Math.max(0,i-1)]).normalize();
   if(i)d+=points[i-1].distanceTo(o);
   const a=f.clone().cross(Math.abs(f.y)>.94?xAxis:up).normalize(),b=f.clone().cross(a);
   for(let j=0;j<=sides;j++){
    const t=j/sides*Math.PI*2;
    const r=a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b,Math.sin(t));
    add(o.clone().addScaledVector(r,radii[i]),r,j/sides,1-d*.64,bColor,.79+.21*wave(j%sides,i));
   }
  }
  for(let k=0;k<points.length-1;k++)for(let j=0;j<sides;j++){
   const a=base+k*(sides+1)+j,b=a+1,c=a+sides+1;
   bark.push(a,b,c,b,c+1,c);
  }
 }
 function spray(root,tip,width,roll,shade){
  const f=tip.clone().sub(root).normalize();
  const a=f.clone().cross(Math.abs(f.y)>.94?xAxis:up).normalize();
  a.applyAxisAngle(f,roll);
  const nn=a.clone().cross(f).normalize(),r=.40*width;
  // Texture rows run from the tip to the base; keep each twig anchored to the branch.
  const floor=root.clone().addScaledVector(f,-.03);
  const i=add(floor.clone().addScaledVector(a,-r),nn,0,1,lColor,shade*.78);
  add(floor.clone().addScaledVector(a,r),nn,1,1,lColor,shade*.80);
  const bowed=tip.clone().addScaledVector(nn,width*.12);
  add(bowed.clone().addScaledVector(a,-r),nn,0,0,lColor,shade);
  add(bowed.clone().addScaledVector(a,r),nn,1,0,lColor,shade);
  leaves.push(i,i+1,i+2,i+1,i+3,i+2);
 }
 branch(far?[axis(-.24),axis(h*.31),axis(h*.60),axis(h-.28)]:[axis(-.24),axis(.06),axis(1.1),axis(h*.39),axis(h*.64),axis(h-.12)],
  far?[.40,.21,.115,.008]:[.44,.40,.32,.23,.13,.012],near?8:far?4:6);
 const levels=fir?8:13;
 for(let i=0;i<levels;i++){
  const t=i/(levels-1),count=fir?(i>5?3:4):1;
  for(let j=0;j<count;j++){
   const angle=i*(fir?1.31:2.39996)+j*Math.PI*2/count+(wave(i,j)-.5)*.49;
   const d=V(Math.cos(angle),0,Math.sin(angle)),s=V(-d.z,0,d.x);
   const height=fir?2.16+t*7.42:2.74+t*4.77;
   const o=axis(height+(wave(i,j+1)-.5)*.42);
   const reach=fir?(.38+2.52*(1-t)**.85)*(.82+.16*wave(i,j+4)):
    (.6+2.70*sinCrown(t))*(.71+.27*wave(i,j+5));
   const rise=fir?(-.42+.75*t)*(.9+.20*wave(i,j)): .62+.60*wave(i,3)-.68*t;
   const k=o.clone().addScaledVector(d,reach*.47).add(V(0,rise*.55-(fir?.14:0),0));
   const end=o.clone().addScaledVector(d,reach).add(V(0,rise,0));
   if(!far||!fir||(j===0&&i<4))branch(far?[o,end]:[o,k,end],far?[.045*(1-t)+.014,.004]:[.10*(1-t)+.029,.056*(1-t)+.014,.004],near?6:far?3:4);
   const shade=.67+.29*wave(i,j+10)+.1*t;
   if(fir){
    const from=at(o,k,.55);
    const tip=end.clone().addScaledVector(d,.24).add(V(0,.15,0));
    const spread=.57+reach*.58;
    spray(from,tip,spread,.25+(wave(i,j+7)-.5)*.56,shade);
    if(!far||(i<2&&j%2===0)){
     spray(at(o,k,.84),at(k,end,.67).addScaledVector(s,(j%2?1:-1)*spread*.45).add(V(0,.10,0)),spread*.68,-.46,shade*.91);
     if(near)spray(from,tip,spread*.83,1.12,shade*.80);
    }
   }else{
    const reachSpread=(.83+reach*.29)*(1-.02*t);
    const from=at(k,end,.25);
    for(let b=0;b<(far?2:3);b++){
     const side=b===2?0:b%2?1:-1;
     const a=b===2?from:at(o,k,.81+b*.12);
     const tip=at(k,end,b===2?1:.73+b*.19).addScaledVector(s,side*reachSpread*.68).addScaledVector(d,.30).add(V(0,.65+wave(i,b+9)*.83,0));
     spray(a,tip,reachSpread*(b===2?1.12:1.04),.57*side+(wave(i,b+1)-.5)*.89,shade);
     if(near)spray(at(a,tip,.11),tip,reachSpread*.86,1.44+.38*side,shade*.89);
    }
   }
  }
 }
 for(const i of (fir?[0,1,2,3]:[0,1,2,3,4])){
  const a=axis(h-(fir?1.50:1.75)),b=axis(h+.08).add(V((fir?.29:.82)*Math.cos(i*2.39),0,(fir?.29:.82)*Math.sin(i*2.39)));
  spray(a,b,fir?.66:1.31,i*1.04,.94);
 }
 const g=new T.BufferGeometry();
 for(const [key,data,size] of [['position',p,3],['normal',n,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(data,size));
 g.setIndex([...bark,...leaves]);g.addGroup(0,bark.length,0);g.addGroup(bark.length,leaves.length,1);
 g.computeBoundingSphere();g.computeBoundingBox();g.name='Branches Sources / '+species+' / '+lod;
 return g;
}
function sinCrown(t){return Math.sin(Math.PI*(.18+.75*t))**.81;}

// The skirt is a triangle mesh: analytical terrain at an arbitrary point can float over its interpolated face.
export function m07SkirtSampler(position,index,step=16){
 const cells=new Map(), get=i=>[position[3*i],position[3*i+1],position[3*i+2]], cell=x=>Math.floor(x/step);
 for(let i=0;i<index.length;i+=3){
  const vertices=[get(index[i]),get(index[i+1]),get(index[i+2])],x=vertices.map(v=>v[0]),z=vertices.map(v=>v[2]);
  for(let u=cell(Math.min(...x));u<=cell(Math.max(...x));u++)
   for(let v=cell(Math.min(...z));v<=cell(Math.max(...z));v++){
    const key=u+','+v;if(!cells.has(key))cells.set(key,[]);cells.get(key).push(vertices);
   }
 }
 return (x,z)=>{
  for(const [a,b,c] of cells.get(cell(x)+','+cell(z))??[]){
   const den=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);
   if(Math.abs(den)<1e-10)continue;
   const u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/den,
     v=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/den;
   if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)return u*a[1]+v*b[1]+(1-u-v)*c[1];
  }
  return null;
 };
}
