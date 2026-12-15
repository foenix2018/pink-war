import {Assembly,bevelBox,matrix} from './geo.js';
import {QUAY_WALLS,QUAY_WATCH} from './m08-quay-enclosure.js?v=4';

const east=QUAY_WALLS.find(w=>w.axis==='z'),south=QUAY_WALLS.find(w=>w.axis==='x');
const EX=east.fixed-east.half,SZ=south.fixed-south.half;
const norm=(a,b)=>a.map((v,i)=>v-b[i]);
const vector=(T,p)=>new T.Vector3(...p);
export const QUAY_CAMERA_STOPS=.235;
export const QUAY_SERVICE_TRUNKS=Object.freeze([
 {id:'est',axis:'z',from:39.1,to:98.19,face:EX},
 {id:'sud-est',axis:'x',from:63.44,to:98.30,face:SZ},
 {id:'guérites',axis:'x',from:-32.31,to:-5.86,face:SZ}
].map(Object.freeze));

export function planQuayCameras(){
 const [a,b]=QUAY_WATCH;
 const rows=[
  {id:'tour-est',kind:'tower',axis:'z',surface:a.x-1.73,u:a.z+.85,y:4.83,at:[87.55,1.31,a.z+3.33]},
  {id:'tour-sud',kind:'tower',axis:'z',surface:b.x-1.73,u:b.z+.83,y:5.09,at:[88.12,1.23,b.z-2.37]},
  {id:'aire-tri',kind:'wall',axis:'z',surface:EX,u:73.80,y:4.65,at:[88.60,1.41,71.1]},
  {id:'coude-sud',kind:'wall',axis:'x',surface:SZ,u:72.45,y:4.56,at:[69.50,1.18,89.07]},
  {id:'retour-guerites',kind:'wall',axis:'x',surface:SZ,u:-18.18,y:4.52,at:[-15.15,1.33,86.90]}
 ];
 return rows.map(p=>{
  const world=(u,y,o)=>p.axis==='z'?[p.surface-o,y,u]:[u,y,p.surface-o];
  return {...p,mount:world(p.u,p.y,0),pivot:world(p.u,p.y-.10,.40),
   inlet:world(p.u+.06,p.y-.18,.038),junction:world(p.u+.39,p.kind==='tower'?3.09:3.47,.112)};
 });
}

export function planQuayCableCurves(low=false){
 const count=low?2:3,mainY=[3.51,3.376,3.247];
 const runs=QUAY_SERVICE_TRUNKS.flatMap(q=>Array.from({length:count},(_,i)=>{
  const at=v=>q.axis==='z'?[q.face-.095-i*.008,mainY[i],v]:[v,mainY[i],q.face-.095-i*.008];
  const a=at(q.from),b=at(q.to);
  return {id:q.id,kind:'trunk',points:[a,b],r:i===0?.046:.033};
 }));
 for(const [i,c] of planQuayCameras().entries()){
  const [a,b,d]=c.junction,[x,y,z]=c.inlet,onZ=c.axis==='z';
  // The pendant loop always lies on the inside face of concrete; it enters
  // both the cabinet's top gland and the fixed camera base, not its swivel.
  const p=onZ?[[a,b+.135,d],[a-.092,b+.23,d],[x-.089,y-.41,z+.067],[x-.143,y-.14,z+.027],[x,y,z]]:
   [[a,b+.135,d],[a,b+.22,d-.072],[x+.059,y-.39,z-.081],[x+.026,y-.13,z-.134],[x,y,z]];
  runs.push({id:c.id,kind:i%2===0?'armored':'flex',points:p,r:.026});
  if(c.kind==='tower'){
   const t=QUAY_WATCH[i],far=t.z+1.858,back=EX-.102;
   runs.push({id:c.id+'-feed',kind:'armored',r:.034,
    points:[[a,b-.135,d],[a,b-.39,d],[a,b-.41,far-.17],[a+.15,b-.405,far],[t.x+1.87,b-.405,far],[t.x+2.10,b-.291,far],[back,b-.104,far],[back,3.39,far]]});
  }else{
   const p=c.axis==='z'?[c.junction[0],3.369,c.junction[2]+.16]:[c.junction[0]+.16,3.369,c.junction[2]];
   runs.push({id:c.id+'-feed',kind:'flex',r:.028,points:[p,[a,(b+3.369)*.5,d+.075],[a,b-.09,d]]});
  }
 }
 return runs;
}

function installCables(T,M,root,low){
 const bins=new Map(),runs=planQuayCableCurves(low);
 for(const p of runs){
  const points=p.points.map(x=>vector(T,x));
  const path=p.kind==='trunk'?new T.LineCurve3(...points):new T.CatmullRomCurve3(points,false,'centripetal');
  const g=new T.TubeGeometry(path,p.kind==='trunk'?1:low?9:19,p.r,low?5:7,false);
  const key=p.kind==='armored'?'armored':'flex',bin=bins.get(key)??{v:[],n:[],i:[]},offset=bin.v.length/3;
  for(const x of g.attributes.position.array)bin.v.push(x);
  for(const x of g.attributes.normal.array)bin.n.push(x);
  for(const i of g.index.array)bin.i.push(i+offset);
  g.dispose();bins.set(key,bin);
 }
 let triangles=0;
 for(const [k,b] of bins){
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(b.v,3));geometry.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));geometry.setIndex(b.i);
  const mesh=new T.Mesh(geometry,k==='armored'?M.helixCableArmored:M.helixCableRubber);
  mesh.name='JANUS / gaines du quai '+k;mesh.receiveShadow=true;root.add(mesh);triangles+=b.i.length/3;
 }
 return {runs:runs.length,cableBatches:bins.size,triangles};
}

function cameraBodies(T,M,low,status){
 const g=new T.Group(),a=new Assembly(),glass=M.cameraLens,body=M.dockRail,shade=M.dockSeal;
 const box=(m,d,p,r=.008)=>{
  const v=bevelBox(...d,r,low?1:2);a.add(v,m,matrix(p,[0,0,0]),false);v.dispose();
 };
 const disc=(m,r,d,p)=>{
  const v=new T.CylinderGeometry(r,r,d,low?9:16);
  a.add(v,m,matrix(p,[Math.PI*.5,0,0]),false);v.dispose();
 };
 box(body,[.263,.188,.397],[0,.044,.104],.027);
 box(shade,[.238,.146,.037],[0,.042,.301],.010);
 box(shade,[.282,.035,.444],[0,.149,.153],.007);
 for(const s of [-1,1])box(body,[.021,.096,.406],[s*.121,.096,.164],.005);
 disc(body,.070,.041,[0,.043,.322]);disc(shade,.058,.027,[0,.043,.349]);disc(glass,.047,.016,[0,.043,.364]);
 box(status,[.035,.021,.009],[.092,.031,.331],.003);
 for(const s of [-1,1])box(shade,[.020,.028,.061],[s*.076,.07,-.101],.004);
 a.build(g);
 for(const v of a.items)v.geometry.dispose();a.items.length=0;
 return g.children.slice();
}

export function attachQuayCameras(T,M,parent,{piece,low=false}){
 const root=new T.Group();root.name='JANUS / alimentation et caméras extérieures';parent.add(root);
 const poses=planQuayCameras(),metal=M.dockRail,dark=M.dockSeal;
 let supports=0;
 const mount=(axis,m,p,u,h,d)=>piece(m,p[0],p[1],p[2],axis==='z'?d:u,h,axis==='z'?u:d);
 for(const c of poses){
  const {axis,mount:p,pivot:q,junction:j}=c,v=norm(q,p);
  mount(axis,metal,[p[0]-.013*(axis==='z'),p[1]-.228,p[2]-.013*(axis==='x')],.302,.342,.071);
  mount(axis,metal,[p[0]+v[0]*.49,p[1]-.133,p[2]+v[2]*.49],.105,.092,.408);
  mount(axis,dark,[q[0],q[1]-.103,q[2]],.174,.122,.177);
  mount(axis,dark,[j[0],j[1]-.191,j[2]],.351,.377,.215);
  mount(axis,metal,[j[0]-.119*(axis==='z'),j[1]-.154,j[2]-.119*(axis==='x')],.318,.302,.058);
  mount(axis,M.agedSteel,[j[0],j[1]+.151,j[2]],.104,.097,.097);
  mount(axis,M.agedSteel,[j[0],j[1]-.231,j[2]],.138,.108,.103);
 }
 for(const q of QUAY_SERVICE_TRUNKS){
  for(let u=q.from+.24;u<q.to-.17;u+=low?3.92:2.55){
   const wall=q.axis==='z',p=wall?[q.face-.064,3.145,u]:[u,3.145,q.face-.064];
   mount(q.axis,metal,p,.104,.443,.169);
   for(const y of [3.51,3.376,...(low?[]:[3.247])]){
    const a=wall?[q.face-.112,y-.031,u]:[u,y-.031,q.face-.112];
    mount(q.axis,M.agedSteel,a,.075,.075,.097);
   }
   supports++;
  }
  for(const u of [q.from,q.to]){
   const p=q.axis==='z'?[q.face-.14,3.089,u]:[u,3.089,q.face-.14];
   mount(q.axis,dark,p,.329,.618,.279);
   mount(q.axis,metal,[p[0]-.125*(q.axis==='z'),p[1]+.046,p[2]-.125*(q.axis==='x')],.283,.530,.090);
  }
 }
 const cables=installCables(T,M,root,low),status=M.cameraStatus.clone();
 const templates=cameraBodies(T,M,low,status),batches=templates.map(a=>{
  const m=new T.InstancedMesh(a.geometry,a.material,poses.length);m.name='JANUS / caméras du quai';
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.receiveShadow=true;m.userData.noWorldShadow=true;root.add(m);return m;
 });
 const motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)'),obj=new T.Object3D();
 const yaw=poses.map(c=>Math.atan2(c.at[0]-c.pivot[0],c.at[2]-c.pivot[2]));
 const slope=poses.map(c=>(c.at[1]-c.pivot[1])/Math.hypot(c.at[0]-c.pivot[0],c.at[2]-c.pivot[2]));
 let last=-1,updates=0,off=false;
 function pose(t){
  for(const [i,c] of poses.entries()){
   const turn=yaw[i]+(motion?.matches?0:Math.sin(t*.535+i*1.41)*QUAY_CAMERA_STOPS);
   obj.position.set(...c.pivot);
   obj.lookAt(obj.position.x+Math.sin(turn),obj.position.y+slope[i],obj.position.z+Math.cos(turn));obj.updateMatrix();
   for(const m of batches)m.setMatrixAt(i,obj.matrix);
  }
  for(const m of batches)m.instanceMatrix.needsUpdate=true;
  updates++;
 }
 pose(0);
 for(const m of batches)m.computeBoundingSphere();
 function setOffline(value){
  off=!!value;status.emissiveIntensity=off?0:.93;
  if(off)pose(0);else last=-1;
 }
 return {update(t,eye){
  if(off||motion?.matches||!eye||!poses.some(c=>Math.hypot(c.pivot[0]-eye.x,c.pivot[2]-eye.z)<39))return;
  const frame=Math.floor(t*12);
  if(last!==frame){last=frame;pose(frame/12);}
 },setOffline,stats:()=>({cameras:poses.length,supports,draws:batches.length,offline:off,updates,...cables}),
 dispose(){root.traverse(o=>{if(o.isMesh)o.geometry.dispose();});root.removeFromParent();status.dispose();}};
}
