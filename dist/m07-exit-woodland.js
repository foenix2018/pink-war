const hash=(x,z,s)=>.5+.5*Math.sin(x*17.77+z*13.53+s*31.22);
const inVignette=({x,z})=>x>84&&x<99&&z>69&&z<82;
const trunkRadius=s=>.28*s+.15;
export function tuneExitTrees(source,height){
 const indices=source.map((_,i)=>i).filter(i=>inVignette(source[i]));
 const owners=[],duplicates=new Set();
 for(const i of [...indices].sort((a,b)=>source[b].s-source[a].s||a-b)){
  const t=source[i];
  // Roots less than a hand-span apart read as one stump. Only hide a stem
  // if its centre still sits within the neighbouring visible trunk footprint.
  const owner=owners.find(k=>{
   const a=source[k];
   return Math.hypot(a.x-t.x,a.z-t.z)<Math.min(.33,trunkRadius(a.s)-.055);
  });
  if(owner===undefined)owners.push(i);else duplicates.add(i);
 }
 const placed=[];
 for(const [i,t] of source.entries()){
  if(duplicates.has(i))continue;
  if(!inVignette(t)){placed.push(t);continue;}
  const {x,z}=t,q=hash(x,z,1),v=hash(x,z,2),j=hash(x,z,3);
  const front=z<74,young=front&&(x<88.7||q<.36);
  const narrow=young?.79+v*.12:.82+v*.14;
  placed.push({...t,
   y:height(x,z)-.06, r:t.r+.51*(j-.5),
   sx:narrow,sz:narrow*(.90+j*.15),sy:young?.51+q*.20:.88+q*.26,
   tiltX:.095*(v-.5),tiltZ:.104*(j-.5),
   tone:[.82+q*.13,.87+v*.13,.80+j*.11],
   detailScale:young?.80:1,
   rootForm:!young&&front?(j>.5?'long':'short'):null
  });
 }
 return placed;
}

/** Low silhouettes in small pockets at the edge, never along the active passage. */
export function exitUnderwood(height,allowed,low){
 const points=[];
 const groups=[[84.5,72.4,.74],[89.6,70.5,.70],[93.4,72.0,.62],[96.9,71.8,.74],[96.8,74.9,1.08],[87.7,73.6,.84]];
 for(let i=0;i<groups.length;i++){
  const [x,z,r]=groups[i];
  for(let j=0;j<(low?4:6);j++){
   const a=j*2.399963+i*.65,rr=r*(.22+.73*hash(x,z,j)),X=x+rr*Math.cos(a),Z=z+rr*Math.sin(a);
   if(!allowed(X,Z,.27))continue;
   points.push({x:X,z:Z,y:height(X,Z)-.021,r:a,s:.45+hash(X,Z,i)*.32,tint:.75+hash(X,Z,j)*.19,tone:[.58,.69,.52]});
  }
 }
 return points;
}

export function buildExitRootFlare(T,ownerList,height,bark){
 const p=[],uv=[],rgb=[];
 for(const tree of ownerList.filter(t=>t.rootForm)){
  const {x,z,s}=tree;
  for(let j=0;j<3;j++){
   const a=tree.r+j*2.094,d=Math.cos(a),b=Math.sin(a);
   const length=s*(tree.rootForm==='long'?.73:.51)*(.78+.36*hash(x,z,j)),w=s*.13;
   const ix=x+d*.14,iz=z+b*.14,tx=x+d*length,tz=z+b*length,iy=height(ix,iz),ty=height(tx,tz);
   const row=[
    [ix-b*w,iy-.030,iz+d*w],[ix,iy+s*.18,iz],[ix+b*w,iy-.030,iz-d*w],
    [tx-b*w*.20,ty-.017,tz+d*w*.20],[tx,ty+s*.037,tz],[tx+b*w*.20,ty-.017,tz-d*w*.20]];
   for(const k of [0,3,1,1,3,4,1,4,2,2,4,5]){
    p.push(...row[k]);uv.push(.22+(k%3)*.29,k>=3?.48:.98);
    const c=k%3===1?.26:.17;rgb.push(c*.78,c*.79,c*.66);
   }
  }
 }
 if(!p.length)return null;
 const g=new T.BufferGeometry();
 for(const [name,v,n] of [['position',p,3],['uv',uv,2],['color',rgb,3]])g.setAttribute(name,new T.Float32BufferAttribute(v,n));
 g.computeVertexNormals();
 const m=new T.Mesh(g,bark);m.receiveShadow=true;m.name='Lisière sud · racines apparentes';return m;
}
