import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

// Use the already sculpted gallery for every bracket, not an assumed straight tunnel.
export function caveWallMount(T,tube,curve,t,floor,altitude=1.65){
 const center=curve.getPointAt(t),forward=curve.getTangentAt(t);forward.y=0;forward.normalize();
 const out=new T.Vector3(-forward.z,0,forward.x),origin=center.clone();origin.y=floor+altitude;
 const ray=new T.Raycaster(origin,out,.75,3.10);
 const hit=ray.intersectObject(tube,false)[0];
 if(!hit||hit.distance<1.78)return null;
 return {center,forward,out,contact:hit.point.clone(),lamp:hit.point.clone().addScaledVector(out,-.23),
   yaw:Math.atan2(-out.x,-out.z),t,distance:hit.distance};
}
export function caveServicePlan(T,tube,curve,floor){
 tube.updateMatrixWorld(true);
 const lamps=[.14,.36,.60,.83].map(t=>caveWallMount(T,tube,curve,t,floor)).filter(Boolean);
 const runners=Array.from({length:11},(_,i)=>caveWallMount(T,tube,curve,.12+i*.071,floor,1.99)).filter(Boolean);
 const gratings=[.18,.56].map(t=>{
  const p=curve.getPointAt(t),d=curve.getTangentAt(t);return {p,yaw:Math.atan2(d.x,d.z),w:1.55,d:2.08};
 });
 return {lamps,runners,gratings};
}
// The visible gallery floor shares the existing walk height and meets the rock wall.
// A sweep at floor level prevents the service grates from floating in the circular bore.
export function caveWalkDeck(T,tube,curve,floor,{low=false}={}){
 const positions=[],colors=[],uv=[],idx=[],rows=low?51:76,columns=7;
 const stone=new T.Color(0x9daaaa),dirty=new T.Color(0x607172),c=new T.Color();
 for(let i=0;i<rows;i++){
  const t=.028+i/(rows-1)*.956,origin=curve.getPointAt(t),forward=curve.getTangentAt(t);
  forward.y=0;forward.normalize();origin.y=floor+.040;
  const n=new T.Vector3(-forward.z,0,forward.x);
  const borders=[-1,1].map(s=>{
   const hit=new T.Raycaster(origin,n.clone().multiplyScalar(s),.22,3).intersectObject(tube,false)[0];
   return hit?hit.distance+.093:1.75;
  });
  for(let j=0;j<columns;j++){
   const k=2*j/(columns-1)-1,dist=Math.abs(k),q=origin.clone().addScaledVector(n,k*borders[k<0?0:1]);
   q.y=floor-.006+dist**4*.027*(.25+.75*Math.sin(t*46+k*.8)**2);
   positions.push(q.x,q.y,q.z);uv.push(q.x*.68,q.z*.68);
   c.copy(stone).lerp(dirty,dist*.45+.09*Math.sin(t*29+k*1.6)**2)
    .multiplyScalar(.92+.09*Math.sin(t*153+k*4.77));
   colors.push(c.r,c.g,c.b);
   if(i&&j){const o=i*columns+j;idx.push(o-columns-1,o-columns,o-1,o-columns,o,o-1);}
  }
 }
 const g=new T.BufferGeometry();
 for(const [name,data,size] of [['position',positions,3],['color',colors,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
 g.setIndex(idx);g.computeVertexNormals();return g;
}

export function buildM07CaveService(T,scene,tube,curve,floor,{low=false,geology}={}){
 const group=new T.Group();group.name='Grotte · éclairage de service VEILLE';scene.add(group);
 const plan=caveServicePlan(T,tube,curve,floor);
 const make=(name,color,roughness,metalness)=>new T.MeshStandardMaterial({name,color,roughness,metalness});
 const steel=make('Inox patiné de galerie',0x667376,.63,.66),base=make('Ancrages galvanisés',0x3f4a48,.85,.58),
  rubber=make('Gaine étanche',0x263336,.85,.20),
  bed=new T.MeshStandardMaterial({name:'Lit rocheux de la galerie',side:T.DoubleSide,roughness:.89,vertexColors:true}),
  lens=new T.MeshBasicMaterial({name:'Diffuseur ambré de galerie',color:0xcfa371});
 geology?.bind(bed,{wet:true});
 const bins=new Map(),add=(m,g)=>{if(!bins.has(m))bins.set(m,[]);bins.get(m).push(g);};
 add(bed,caveWalkDeck(T,tube,curve,floor,{low}));
 const box=(m,p,w,h,d,yaw=0)=>add(m,new T.BoxGeometry(w,h,d).rotateY(yaw).translate(p.x,p.y,p.z));
 const bolt=(center,direction,r,len)=>{
  const g=new T.CylinderGeometry(r,r,len,6).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),direction));
  add(steel,g.translate(center.x,center.y,center.z));
 };
 for(const a of plan.lamps){
  const n=a.out.clone().negate(),here=(lift,depth)=>a.contact.clone().addScaledVector(n,depth).add(new T.Vector3(0,lift,0));
  box(base,here(0,.026),.50,.49,.09,a.yaw);
  box(steel,here(.123,.160),.42,.09,.28,a.yaw);
  box(steel,here(-.123,.160),.42,.07,.28,a.yaw);
  box(rubber,here(0,.128),.34,.265,.196,a.yaw);
  box(lens,here(0,.229),.248,.194,.022,a.yaw);
  for(const s of [-1,1]){
   const shift=a.forward.clone().multiplyScalar(s*.171);
   box(steel,here(0,.251).add(shift),.027,.255,.029,a.yaw);
   for(const y of [-.196,.189])bolt(here(y,.075).addScaledVector(a.forward,s*.195),n,.028,.025);
  }
  for(const y of [-.074,0,.074])box(steel,here(y,.254),.29,.019,.027,a.yaw);
 }
 if(plan.runners.length>3){
  const path=new T.CatmullRomCurve3(plan.runners.map(a=>a.contact.clone().addScaledVector(a.out,-.19)));
  add(rubber,new T.TubeGeometry(path,low?23:38,.025,5,false));
  for(const a of plan.runners){
   const f=a.contact.clone().addScaledVector(a.out,-.10);
   box(base,f,.083,.118,.235,a.yaw);bolt(f.clone().addScaledVector(a.out,-.128),a.out,.021,.022);
  }
 }
 for(const v of plan.gratings){
  const loc=(x,y,z)=>new T.Vector3(x,y,z).applyAxisAngle(new T.Vector3(0,1,0),v.yaw).add(new T.Vector3(v.p.x,floor,v.p.z));
  const A=loc(0,.011,0);box(base,A,v.w,.020,v.d,v.yaw);
  for(const x of [-.76,.76])box(steel,loc(x,.027,0),.05,.026,v.d,v.yaw);
  for(const z of [-1.025,1.025])box(steel,loc(0,.027,z),v.w,.026,.057,v.yaw);
  for(let i=0;i<(low?22:30);i++)box(steel,loc(0,.024,-.95+i*1.90/(low?21:29)),1.44,.024,low?.044:.036,v.yaw);
 }
 let triangles=0;
 for(const [m,g] of bins){
  const geometry=mergeGeometries(g);for(const q of g)q.dispose();
  if(!geometry)continue;
  const mesh=new T.Mesh(geometry,m);mesh.name='Service VEILLE / '+m.name;mesh.receiveShadow=true;group.add(mesh);
  triangles+=geometry.index.count/3;
 }
 // One short-range spotlight per scene follows a real nearby fixture. No extra shadow map.
 const wash=new T.SpotLight(0xffc28a,0,6.8,.72,.68,1.55);
 wash.name='Lueur ambrée des appliques';group.add(wash,wash.target);
 let hot=null;
 function update(t,player,inCave){
  if(!inCave||!player){wash.intensity=0;hot=null;return;}
  let best=null,dd=Infinity;
  for(const a of plan.lamps){
   const d=(player.x-a.contact.x)**2+(player.z-a.contact.z)**2;
   if(d<dd){best=a;dd=d;}
  }
  if(hot&&best!==hot&&dd+1.05>(player.x-hot.contact.x)**2+(player.z-hot.contact.z)**2)best=hot;
  if(!best||dd>31){wash.intensity=0;return;}
  if(best!==hot){hot=best;wash.position.copy(best.lamp);wash.target.position.copy(best.center).addScaledVector(best.forward,.22);wash.target.position.y=floor+.17;}
  wash.intensity=31*(1-.67*Math.min(1,dd/32))*(.986+.014*Math.sin(t*.83+best.t*17));
 }
 return {root:group,plan,update,spot:wash,stats:{fittings:plan.lamps.length,conduitSupports:plan.runners.length,gratings:plan.gratings.length,triangles,batches:group.children.filter(o=>o.isMesh).length}};
}

// Short armored run behind the relay. Sample the back of the real vault, so
// the last gland penetrates rock and doesn't terminate in free air.
export function buildM07RelayRun(T,scene,vault,chamber,floor,{low=false}={}){
 const group=new T.Group();group.name='Relais · desserte au sol et applique';scene.add(group);
 const make=(name,color,roughness,metalness)=>new T.MeshStandardMaterial({name,color,roughness,metalness});
 const metal=make('Conduit blindé',0x667779,.55,.69),dark=make('Joint de presse-étoupe',0x242e2d,.81,.12),
  lens=new T.MeshBasicMaterial({name:'Diffuseur du relais',color:0xb3c6b8});
 const stack=new Map(),add=(m,g)=>{if(!stack.has(m))stack.set(m,[]);stack.get(m).push(g);};
 const V=(x,y,z)=>new T.Vector3(chamber.x+x,floor+y,chamber.z+z);
 const bar=(m,a,b,r)=>{const d=b.clone().sub(a);const g=new T.CylinderGeometry(r,r,d.length(),low?6:9);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())).translate(...a.clone().add(b).multiplyScalar(.5).toArray());add(m,g);};
 const box=(m,p,w,h,d)=>add(m,new T.BoxGeometry(w,h,d).translate(p.x,p.y,p.z));
 vault.updateMatrixWorld(true);
 const outward=new T.Vector3(.655,0,-.755).normalize(),from=V(0,.27,0);
 const hit=new T.Raycaster(from,outward,.8,8).intersectObject(vault,false)[0];
 const wall=hit?.point||V(4.0,.27,-4.55),gland=wall.clone().addScaledVector(outward,-.073),
  a=V(2.42,.235,-2.962),b=V(2.68,.087,-3.35),d=gland.clone().addScaledVector(outward,-.40);
 d.y=floor+.086;
 for(const x of [-.076,.076]){
  const pts=[a,b,d,gland].map(q=>q.clone().add(new T.Vector3(x,0,x*.78)));
  const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts),low?15:23,.035,low?5:7,false);add(dark,g);
 }
 for(const s of [.22,.50,.78]){
  const p=b.clone().lerp(d,s);p.y=floor+.057;
  box(metal,p,.25,.10,.138);
  box(dark,p.clone().add(new T.Vector3(0,-.024,0)),.36,.06,.239);
 }
 bar(metal,gland.clone().addScaledVector(outward,-.16),gland.clone().addScaledVector(outward,.085),.132);
 bar(dark,gland.clone().addScaledVector(outward,-.197),gland.clone().addScaledVector(outward,-.133),.099);
 const lightA=V(2.41,2.38,-2.14),lightB=V(2.86,2.10,-2.13);
 box(metal,lightA,.39,.148,.144);box(dark,lightA.clone().add(new T.Vector3(0,0,.066)),.315,.096,.043);
 box(lens,lightA.clone().add(new T.Vector3(0,0,.091)),.278,.068,.015);
 box(metal,lightB,.169,.102,.136);box(lens,lightB.clone().add(new T.Vector3(0,0,.074)),.118,.062,.025);
 let n=0;
 for(const [m,g] of stack){
  const merged=mergeGeometries(g);for(const q of g)q.dispose();
  if(merged){const o=new T.Mesh(merged,m);o.receiveShadow=true;group.add(o);n+=merged.index.count/3;}
 }
 return {group,glowAt:lightA.clone().add(new T.Vector3(0,-.060,.147)),fillAt:lightB.clone().add(new T.Vector3(0,-.052,.103)),triangles:n,
  mounted:!!hit};
}
