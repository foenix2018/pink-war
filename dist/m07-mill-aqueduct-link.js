import {bankSurfaceSampler} from './m07-cascade-bank.js';
import {makeM07RiverbedGeometry} from './m07-riverbed.js';

export const MILL_AQUEDUCT_ROUTE=Object.freeze([
 [13.05,-21.0],[16.4,-20.4],[19.1,-19.7],[21.5,-21.1],[20.80,-24.3],[20.30,-28.0],
 [20.03,-31.55],[19.65,-35.26],[19.92,-39.0],[21.12,-42.9],[22.85,-46.5],[24.05,-49.0],[25.35,-51.6],
].map(Object.freeze));
const clamp=t=>Math.max(0,Math.min(1,t));
const mix=(a,b,t)=>a+(b-a)*t;
const r=(s,k)=>{const a=(Math.imul(s+21,747796405)^Math.imul(1597334677,k+41))>>>0;return ((a^(a>>>13))>>>0)/4294967296;};
export function millApproachDistance(x,z){
 if(x<11||x>27||z> -18||z<-54)return Infinity;
 let d=Infinity;
 for(let i=1;i<MILL_AQUEDUCT_ROUTE.length;i++){
  const a=MILL_AQUEDUCT_ROUTE[i-1],b=MILL_AQUEDUCT_ROUTE[i],dx=b[0]-a[0],dz=b[1]-a[1];
  const t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz));
  d=Math.min(d,Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz));
 }
 return d;
}
export function createMillApproachCurve(T){
 return new T.CatmullRomCurve3(MILL_AQUEDUCT_ROUTE.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal');
}
const sidevec=d=>[d.z,-d.x];
export function createMillApproachGround(T,curve,surface,{low=false}={}){
 const positions=[],indices=[],colors=[],uv=[],n=low?110:152,m=8;
 const dry=new T.Color(0xb7ae95),damp=new T.Color(0x887f6a),c=new T.Color();
 for(let i=0;i<n;i++){
  const t=i/(n-1),q=curve.getPointAt(t),d=curve.getTangentAt(t),[dx,dz]=sidevec(d);
  const w=1.48-.26*Math.sin(t*7.9+.3)**2;
  for(let j=0;j<m;j++){
   const k=2*j/(m-1)-1,s=Math.abs(k),b=s*s*.13*Math.sin(t*67+k*3.1),distance=k*(w+b);
   const x=q.x+dx*distance,z=q.z+dz*distance;
   positions.push(x,surface(x,z)+.035,z);
   uv.push(j/(m-1),t);
   c.copy(dry).lerp(damp,.16+s*.35+.31*Math.sin(z*.62+x*.83)**2);
   const end=clamp(Math.min(t/.13,(1-t)/.10)),noise=.83+.17*Math.sin(z*1.41+k*2.7)**2;
   colors.push(c.r,c.g,c.b,end*noise);
   if(i&&j){const q=i*m+j;indices.push(q-m-1,q-1,q-m,q-m,q-1,q);}
  }
 }
 const g=new T.BufferGeometry();
 for(const [name,data,size] of [['position',positions,3],['color',colors,4],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
 g.setIndex(indices);g.computeVertexNormals();return g;
}
export function planMillApproachStone(curve,surface,water,{low=false}={}){
 const pavers=[],rubble=[],groups=[{from:.085,to:.18},{from:.376,to:.489},{from:.823,to:.972}];
 for(const [k,g] of groups.entries()){
  const n=low?7:10;
  for(let i=0;i<n;i++){
   const seed=991+k*217+i*47,t=mix(g.from,g.to,(i+r(seed,1)*.84)/n),p=curve.getPointAt(t),d=curve.getTangentAt(t),[dx,dz]=sidevec(d);
   const j=i%3,offset=[-.58,.19,.61][j]+(r(seed,3)-.5)*.24;
   const x=p.x+dx*offset,z=p.z+dz*offset,q=surface(x,z),a=.29+r(seed,4)*.22,b=.21+r(seed,5)*.24;
   const banks=[surface(x+a*.54,z),surface(x-a*.54,z),surface(x,z+b*.57),surface(x,z-b*.57),q];
   if(q<water(x,z)+.07||Math.max(...banks)-Math.min(...banks)>.30)continue;
   pavers.push({x,z,base:Math.min(...banks)-.08,top:q+.048+r(seed,12)*.043,bed:q,water:water(x,z),a,b,angle:Math.atan2(d.z,d.x)+.26*(r(seed,7)-.5),seed,ex:false});
  }
 }
 // The outer edges have actual small loose flints. They never enter the tread.
 for(const j of [0,1,2,3]){
  const n=low?6:9;
  for(let i=0;i<n;i++){
   const seed=4027+j*2511+i*31,t=[.11,.38,.59,.87][j]+i*.0085,p=curve.getPointAt(t),d=curve.getTangentAt(t),[dx,dz]=sidevec(d);
   const offset=(j%2?-1:1)*(1.70+.79*r(seed,2)),x=p.x+dx*offset,z=p.z+dz*offset,y=surface(x,z);
   const a=.11+.29*r(seed,8),b=.09+.26*r(seed,5);
   if(millApproachDistance(x,z)<1.50+a*.70||y<water(x,z)+.09)continue;
   rubble.push({x,z,a,b,base:y-.175,top:y+(i%3===0?.12:.066),water:water(x,z),bed:y,seed,angle:r(seed,1)*6.28,ex:false});
  }
 }
 return {pavers,rubble};
}
export function buildMillAqueductLink(T,scene,terrain,{water,low=false,loader=new T.TextureLoader()}={}){
 const surface=bankSurfaceSampler(terrain),curve=createMillApproachCurve(T);
 const plan=planMillApproachStone(curve,surface,water,{low});
 const soil=new T.MeshStandardMaterial({name:'Moulin · terre tassée et chaux',vertexColors:true,transparent:true,opacity:.91,alphaTest:.02,depthWrite:false,roughness:.98});
 const stone=new T.MeshStandardMaterial({name:'Moulin · dalles de calcaire patinées',vertexColors:true,color:0xb8ac93,roughness:.95,envMapIntensity:.12});
 const group=new T.Group();group.name='Moulin des Sources · chemin sous l’aqueduc';scene.add(group);
 const ground=new T.Mesh(createMillApproachGround(T,curve,surface,{low}),soil);
 ground.name='Moulin · chemin de service au sol';
 const paving=new T.Mesh(makeM07RiverbedGeometry(T,[...plan.pavers,...plan.rubble]),stone);
 paving.name='Moulin · pierres de passage et flints';
 for(const item of [ground,paving]){item.receiveShadow=true;group.add(item);}
 const apply=(m,key,url)=>new Promise(resolve=>loader.load(url,t=>{
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=low?2:4;
  if(m===stone){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.setScalar(.81);}
  m[key]=t;m.needsUpdate=true;resolve(true);
 },undefined,()=>resolve(false)));
 const ready=Promise.all([apply(soil,'map','./assets/m07-cascade-trail/schiste-humus.webp'),apply(stone,'map','./assets/m07-ford-slate/schiste-roule.webp')]);
 return {group,ground,paving,plan,ready,stats:{length:curve.getLength(),pavers:plan.pavers.length,flints:plan.rubble.length,batches:2,triangles:(ground.geometry.index.count+paving.geometry.index.count)/3}};
}
