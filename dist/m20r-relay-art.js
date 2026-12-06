import { Assembly, bevelBox, limb, matrix, profile } from './geo.js';
import { RELAY as R, RELAY_DECKS, RELAY_FIXTURES } from './m20r-relay-plan.js';

export function buildRelay(T,scene,{low=false}={}){
 const root=new T.Group(),roof=new T.Group(),door=new T.Group();
 root.name='CONVERGENCE / Relais de secours';roof.name='Relais / charpente';root.add(roof,door);scene.add(root);
 const mk=(c,r,m)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,side:T.DoubleSide});
 const glow=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
 const M={floor:mk(0x858f9b,.82,.04),wall:mk(0x737f8c,.87,.06),iron:mk(0xa6b1bc,.60,.34),
   graphite:mk(0x343d49,.64,.31),steel:mk(0x798795,.56,.48),dark:mk(0x242b37,.78,.28),
   zinc:mk(0xa3abb0,.62,.40),brass:mk(0xa98450,.66,.29),coat:mk(0x745249,.72,.26),guard:mk(0xaf8849,.83,.09),
   porcelain:mk(0x919ca5,.64,.21),rubber:mk(0x23252b,.90,.04),screen:mk(0x284552,.46,.16),
   amber:glow(0xf7a961),white:glow(0xc9dcec),teal:glow(0x75bfe8),ok:glow(0x92deb3),
   violet:new T.MeshStandardMaterial({color:0x546479,emissive:0x4ab4f0,emissiveIntensity:.07})};
 const scales={floor:4.15,wall:5.5,iron:2.81},tex=new T.TextureLoader(),jobs=[];
 for(const [k,path,tags] of [['floor','cc0/concrete_floor',['diff','normal','rough']],['wall','ligne9/l9-concrete_wall_006',['diff','nor','rough']],['iron','ligne9/l9-metal_plate',['diff','nor','rough']]])
  tags.forEach((v,i)=>jobs.push(tex.loadAsync(new URL('./assets/'+path+'_'+v+'_512.jpg',import.meta.url).href).then(m=>{
   m.wrapS=m.wrapT=T.RepeatWrapping;if(i===0)m.colorSpace=T.SRGBColorSpace;
   M[k][['map','normalMap','roughnessMap'][i]]=m;M[k].normalScale.setScalar(low?.28:.47);M[k].needsUpdate=true;
  },()=>{})));
 const stat=new Assembly(),top=new Assembly(),leaf=new Assembly();let a=stat;
 function add(g,k,m=null){
  if(scales[k]){
   const b=g.index?g.toNonIndexed():g.clone();if(m)b.applyMatrix4(m);
   const p=b.attributes.position,n=b.attributes.normal,uv=new Float32Array(p.count*2),d=scales[k];
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i));
    uv[i*2]=(nx>ny&&nx>nz?z:x)/d;uv[i*2+1]=(ny>nx&&ny>nz?z:y)/d;
   }
   b.setAttribute('uv',new T.BufferAttribute(uv,2));a.add(b,M[k],null,false);b.dispose();
  }else a.add(g,M[k],m,false);
  g.dispose();
 }
 const box=(k,x,y,z,w,h,d,r=.075,rot=[0,0,0])=>add(bevelBox(w,h,d,Math.min(r,Math.min(w,h,d)/3),1),k,matrix([x,y,z],rot));
 const bar=(k,s,t,r,r1=r,n=low?8:12)=>add(limb(s,t,r,r1,n),k);
 const tube=(k,points,r,n=13)=>{
   add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),false,'centripetal'),n,r,low?7:10,false),k);
 };
 const ring=(k,x,y,z,r,w,n=low?18:26)=>add(new T.TorusGeometry(r,w,low?6:9,n),k,matrix([x,y,z]));
 const fixture=(x,y,z,k='white')=>{
   box('dark',x,y+.17,z,.64,.33,2.77,.12);box('steel',x,y+.054,z,.46,.12,2.46,.05);
   box(k,x,y-.025,z,.33,.041,2.14,.017);
   for(const s of [-1,1])box('graphite',x,y+.062,z+s*1.14,.59,.22,.33,.045);
 };
 for(const p of RELAY_DECKS){
  const w=p.x1-p.x0,l=p.z1-p.z0,x=(p.x0+p.x1)*.5,z=(p.z0+p.z1)*.5;
  box('floor',x,-.32,z,w,.64,l,.14);
  const c=Math.ceil(w/4.15),r=Math.ceil(l/4.25);
  for(let i=0;i<c;i++)for(let j=0;j<r;j++)
   box('floor',p.x0+(i+.5)*w/c,-.05,p.z0+(j+.5)*l/r,w/c-.039,.102,l/r-.035,.024);
 }
 for(const s of [-1,1]){
  const x=s>0?R.right:R.left;
  for(let i=0;i<8;i++){
   const z=-74.8-i*5.00;
   box('wall',x,6.18,z,1.04,12.37,5.06,.22);
   box('graphite',x-s*.60,4.52,z-2.28,.68,9.37,.78,.15);
   box('iron',x-s*1.02,4.6,z-2.28,.18,7.89,.50,.10);
   box('dark',x-s*.58,4.79,z+.155,.23,5.32,3.8,.12);
   box('steel',x-s*.72,6.96,z+.155,.14,.27,3.63,.068);
   for(let j=0;j<(low?7:11);j++)box('steel',x-s*.72,2.65+j*(low?.49:.34),z+.155,.13,.057,3.56,.024);
  }
  bar('iron',[x-s*1.5,5.89,-73],[x-s*1.5,5.89,-111.5],.26,.26);
  bar('coat',[x-s*2.02,6.48,-74],[x-s*2.02,6.48,-111.5],.19,.19);
  for(let j=0;j<7;j++){
   const z=-76.65-j*5.2;
   box('graphite',x-s*1.42,5.66,z,1.81,.18,.26,.061);
   bar('steel',[x-s*.65,5.67,z],[x-s*.24,4.71,z],.085);
  }
 }
 for(const [z,d] of [[R.front,.84],[R.gate.z,1.21]]){
  box('wall',-8.52,6.2,z,15.95,12.40,d,.23);
  box('wall',11.68,6.2,z,15.87,12.40,d,.23);
  box('graphite',R.x,8.48,z,4.64,7.85,d+.22,.31);
  for(const s of [-1,1]){
   box('iron',R.x+s*2.36,2.60,z+.10,.52,5.22,1.31,.155);
   box('amber',R.x+s*2.32,2.29,z+.818,.095,2.21,.058,.018);
  }
 }
 for(const s of [-1,1]){
  box('wall',1.55+s*2.32,2.91,-69.98,.60,5.81,5.28,.13);
  box('wall',1.55+s*2.32,2.97,-115.3,.57,5.91,9.7,.15);
 }
 box('wall',1.55,3.02,-120.19,4.67,6.08,.44,.17);
 box('iron',1.55,2.94,-120.01,3.84,5.17,.23,.22);
 box('dark',1.55,2.85,-119.815,3.67,4.90,.15,.25);
 box('white',1.55,3.48,-119.735,1.48,.083,.05,.02);
 // Flush steel service strips and recessed fasteners, aligned with the actual
 // circulation deck; no invisible collision area is added.
 for(const x of [-3.88,5.31]){
  for(let j=0;j<12;j++){
   const z=-76.4-j*2.50;
   box('dark',x,.006,z,.58,.035,2.44,.015);
   for(let i=0;i<(low?7:13);i++)
    box('steel',x,.028,z-1.10+i*(low?.366:.182),.466,.023,.058,.008);
   for(const q of [-1,1])box('guard',x+q*.339,.022,z,.068,.025,2.38,.009);
  }
 }
 for(const x of [-.26,3.35]){
  for(let i=0;i<7;i++)box('guard',x,.013,-77.2-i*4.32,.083,.019,2.18,.007);
 }
 // The axis is 19 m long. Foundation shoulders, tapered bearing bells,
 // split flanges and the exposed generator cage all share that axis.
 const tx=R.turbine.x,ty=3.31;
 const axis=(k,z0,z1,r,r1=r)=>bar(k,[tx,ty,z0],[tx,ty,z1],r,r1,low?21:34);
 box('floor',tx,.36,-95.1,7.05,.72,20.07,.28);
 for(const z of [-100.60,-93.45,-87.56]){
  box('wall',tx,.91,z,6.53,1.04,2.65,.24);
  for(const s of [-1,1]){
   box('graphite',tx+s*1.76,1.52,z,1.77,1.17,2.08,.25,[0,0,-s*.25]);
   box('steel',tx+s*2.46,1.41,z,.99,1.25,1.90,.21);
   for(const q of [-1,1])bar('zinc',[tx+s*2.68,.74,z+q*.69],[tx+s*2.68,1.17,z+q*.69],.094,.084,8);
  }
 }
 axis('graphite',-104.48,-102.72,1.79,2.09);axis('iron',-102.72,-98.6,2.18,2.67);
 axis('graphite',-98.6,-95.1,2.62,2.73);axis('coat',-95.1,-94.62,2.85,2.85);
 axis('graphite',-94.62,-89.12,2.70,2.71);axis('graphite',-89.12,-87.41,2.70,2.31);
 axis('steel',-87.41,-86.39,2.31,1.59);axis('dark',-86.39,-85.91,1.57,1.4);
 for(const [z,r] of [[-103.2,2.10],[-100.12,2.50],[-97.82,2.79],[-95.08,2.91],[-93.51,2.75],[-91.25,2.75],[-89.25,2.82],[-87.75,2.45],[-86.25,1.54]]){
   axis(z===-95.08?'brass':'steel',z-.174,z+.174,r);
   for(let i=0;i<(low?12:18);i++){
    const n=i*2*Math.PI/(low?12:18),x=tx+(r-.098)*Math.cos(n),y=ty+(r-.098)*Math.sin(n);
    bar('dark',[x,y,z+.13],[x,y,z+.239],.064,.053,6);
   }
 }
 for(let i=0;i<(low?14:22);i++){
  const h=i*Math.PI*2/(low?14:22),u=Math.cos(h),v=Math.sin(h);
  const x=tx+u*2.73,y=ty+v*2.73,x0=tx+u*2.66,y0=ty+v*2.66;
  bar(i%3?'graphite':'steel',[x,y,-94.66],[x,y,-89.12],.104,.094,6);
  bar('violet',[x0+u*.14,y0+v*.14,-94.36],[x+u*.04,y+v*.04,-89.47],.044,.044,6);
 }
 for(const z of [-103.62,-100.62,-94.07,-89.42]){
  const xp=tx+2.42;
  tube('iron',[[xp,2.38,z],[xp+.19,2.35,z],[xp+.42,1.96,z],[xp+.40,.99,z+.37],[xp+.31,.65,z+1.23]],.165,14);
  bar('brass',[xp+.36,1.22,z+.238],[xp+.36,1.03,z+.327],.196,.196,12);
 }
 const rotor=new T.Group();rotor.position.set(tx,ty,-85.883);root.add(rotor);
 ring('steel',tx,ty,-85.91,1.36,.096);
 for(let i=0;i<(low?11:16);i++){
   const h=i*Math.PI*2/(low?11:16);
   const obj=new T.Mesh(bevelBox(.181,1.03,.095,.032,1),M.steel);
   obj.position.set(Math.sin(h)*.73,Math.cos(h)*.73,0);obj.rotation.z=-h-.22;rotor.add(obj);
 }
 axis('graphite',-85.889,-85.70,.45,.32);
 // Separately braced transformer banks, insulators, battery backs and
 // guarded conduits that visibly link the systems.
 for(const p of RELAY_FIXTURES.filter(p=>p.id.startsWith('transformateur'))){
  const {x,z}=p;
  box('wall',x,.26,z,3.65,.52,3.60,.19);
  box('graphite',x,1.79,z,3.21,2.56,2.90,.26);
  box('iron',x,3.13,z,3.42,.37,3.23,.20);
  box('graphite',x,3.40,z,3.25,.25,3.08,.145);
  for(const s of [-1,1]){
   for(let j=0;j<(low?7:11);j++){
    const zz=z-1.25+j*(low?.403:.255);
    box(j%4?'iron':'steel',x+s*1.63,1.84,zz,.42,2.28,.079,.031);
   }
   bar('iron',[x+s*1.76,.66,z-1.26],[x+s*1.76,2.61,z-1.26],.097);
  }
  for(const d of [-1,0,1]){
   const xx=x+d*.97;
   bar('porcelain',[xx,3.55,z],[xx,5.28,z],.151,.141,10);
   for(let i=0;i<9;i++)bar('porcelain',[xx,3.67+i*.163,z],[xx,3.71+i*.163,z],i<2?.236:.208,i<2?.236:.208,11);
   bar('brass',[xx,5.13,z],[xx,5.49,z],.141,.089,10);
   tube('rubber',[[xx,5.45,z],[xx,5.67,z-.23],[xx+.7,5.89,z-.36],[xx+2.35,6.25,z-.43]],.079,12);
  }
  box('dark',x-1.742,2.11,z,.13,.32,.49,.068);box('violet',x-1.82,2.11,z,.036,.096,.325,.025);
 }
 for(let i=0;i<4;i++){
  const z=-97.02+i*1.27,x=7.4;
  box('graphite',x,.32,z,2.50,.57,1.12,.15);
  box('iron',x,1.22,z,2.23,1.70,1.05,.16);
  box('dark',x-1.148,1.27,z,.104,1.56,.91,.099);
  box('screen',x-1.225,1.60,z,.068,.27,.68,.069);
  for(let j=0;j<4;j++)box(j%3?'violet':'teal',x-1.27,1.59,z+(j-1.5)*.123,.042,.083,.068,.021);
  tube('rubber',[[x+.43,2.03,z],[x+.70,2.24,z],[x+1.11,2.09,z],[x+1.29,.13,z-.13]],.063);
 }
 for(const [x,z,r] of [[-12.65,-85.29,.87],[-12.39,-104.82,1.07]]){
  box('floor',x,.26,z,2.91,.52,3.64,.24);
  bar('iron',[x,1.64,z-1.36],[x,1.64,z+1.36],r,r,16);
  for(const d of [-1,1])bar('steel',[x,1.64,z+d*1.36],[x,1.64,z+d*1.67],r,r*.75,16);
  for(let j=0;j<5;j++)bar('coat',[x,1.64,z-1.12+j*.53],[x,1.64,z-1.05+j*.53],r*1.04,r*1.04,14);
  tube('iron',[[x-r*.4,2.48,z],[x-r*.5,3.06,z],[x-r*.69,3.46,z+.21],[x-1.48,3.53,z+.56],[x-2.37,4.21,z+.56]],.239,15);
 }
 const status=new T.Mesh(bevelBox(.063,.088,.36,.017,1),M.amber);status.position.set(R.console.x+.624,1.40,R.console.z-.18);root.add(status);
 for(const p of [R.console,R.channel,{x:3.24,z:-118.24}]){
   box('graphite',p.x,.55,p.z,1.22,1.10,1.52,.23);
   box('iron',p.x,1.148,p.z,1.28,.33,1.4,.144,[0,0,-.17]);
   box('dark',p.x,1.339,p.z,1.21,.08,1.22,.058,[0,0,-.17]);
   box('screen',p.x+.12,1.386,p.z-.22,.63,.055,.73,.027,[0,0,-.17]);
   for(let i=0;i<4;i++)box(i%2?'teal':'violet',p.x+.17,1.408,p.z-.41+i*.127,.33,.021,.057,.009,[0,0,-.17]);
   for(let i=0;i<3;i++)box(i===0?'amber':'steel',p.x-.30,1.433,p.z+.22+i*.099,.16,.031,.062,.015,[0,0,-.17]);
 }
 const g=R.gate;
 a=top;
 box('graphite',5.1,12.48,-92.32,37.44,.8,41.28,.23);
 box('graphite',1.55,5.72,-69.84,5.03,.36,5.46,.17);
 box('graphite',1.55,5.88,-115.23,5.05,.36,9.77,.17);
 for(let i=0;i<7;i++){
  const z=-75.2-i*5.83;
  box('iron',1.55,11.93,z,36.03,.58,.72,.21);
  for(const s of [-1,1]){
   const x=s<0?-16.16:19.30;
   bar('graphite',[x,7.15,z],[x-s*5.52,11.87,z],.382,.245,7);
   bar('steel',[x-.1,7.0,z],[x-s*5.52,11.65,z],.088);
   fixture(1.55+s*6.86,8.74,z);
   for(const j of [-1,1])bar('graphite',[1.55+s*6.86,9.0,z+j*.90],[1.55+s*6.86,12.16,z+j*.90],.049);
  }
 }
 a=leaf;
 for(let j=0;j<8;j++){
   box(j%3?'iron':'graphite',g.x,.31+j*.591,g.z,g.w,.582,1.10,.122);
   box('dark',g.x,.30+j*.591,g.z+.615,g.w-.21,.11,.15,.032);
 }
 for(const s of [-1,1])box('steel',g.x+s*1.15,2.38,g.z+.647,.263,4.55,.29,.12);
 box('amber',g.x,2.38,g.z+.83,.59,.102,.049,.015);
 for(const [batch,parent] of [[stat,root],[top,roof],[leaf,door]]){
  batch.build(parent);for(const q of batch.items)q.geometry.dispose();batch.items.length=0;
 }
 const lights=[];
 for(const [x,y,z,c,base,boost,r] of [
  [-4.85,7.35,-87.4,0xc0d9f2,210,215,22],[10.45,7.44,-94.0,0xaed3ee,155,230,21],
  [-3.65,7.60,-102.9,0xc2dcf6,170,155,22],[1.45,4.50,-73.7,0xf5c994,90,25,14]
 ]){
  const p=new T.PointLight(c,base,r,2);p.position.set(x,y,z);root.add(p);lights.push({p,base,boost});
 }
 return {ready:Promise.all(jobs),update(state,visible,cutaway=false,time=0){
  root.visible=visible;roof.visible=!cutaway;if(!visible)return;
  door.position.y=state.relayGate*5.03;
  const p=state.relayCharge;
  rotor.rotation.z=p*time*4.8;
  M.violet.emissiveIntensity=.08+p*1.46;
  status.material=state.relayReady?M.ok:M.amber;
  for(const l of lights)l.p.intensity=l.base+l.boost*p;
 },stats:()=>({batches:stat.meshes.length+top.meshes.length+leaf.meshes.length,turbineMetres:19,transformers:3})};
}
