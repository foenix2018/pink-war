import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
import {GARDEN_REUNION as G,BREACH_BAY,reunionArch,ease} from './m09-reunion-rules.js';

export function createReunionSet(T,parent,{low=false}={}){
 const root=new T.Group();root.name='N09 / Conservatoire des cimes';parent.add(root);
 const materials=[],geometries=new Set(),pending=new Map();
 const pbr=(color,roughness,metalness=0,extra={})=>{const m=new T.MeshStandardMaterial({color,roughness,metalness,...extra});materials.push(m);return m;};
 const frame=pbr(0x455b52,.44,.69),web=pbr(0x173b38,.57,.45),gasket=pbr(0x18251e,.88),zinc=pbr(0xa6a990,.39,.69);
 const lamp=pbr(0xf7ba77,.35,.2,{emissive:0xffa04b,emissiveIntensity:1.55});
 const tile=pbr(0x626e64,.75,.14),earth=pbr(0x282b21,.97),stem=pbr(0x576348,.82);
 const leaves=[0x376b46,0x679255,0x285846,0x76985b].map(color=>pbr(color,.83,0,{side:T.DoubleSide}));
 const glass=pbr(0x92beab,.26,.33,{transparent:true,opacity:.115,side:T.DoubleSide,depthWrite:false,forceSinglePass:true});
 const glassB=pbr(0x82adb4,.33,.28,{transparent:true,opacity:.148,side:T.DoubleSide,depthWrite:false,forceSinglePass:true});
 const reflective=pbr(0xa9d2ce,.44,.28,{transparent:true,opacity:.125,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,polygonOffset:true,polygonOffsetFactor:-1});
 const scrap=pbr(0xa6dddd,.28,.40,{transparent:true,opacity:.72,side:T.DoubleSide,depthWrite:false,forceSinglePass:true});
 const baseBox=new T.BoxGeometry(1,1,1),hex=new T.CylinderGeometry(1,1,1,6,1);
 geometries.add(baseBox);geometries.add(hex);
 const Y=new T.Vector3(0,1,0),pose=new T.Object3D();
 const place=(g,m,pos,scale,q=null,batches=pending)=>{
  pose.position.set(...pos);pose.scale.set(...scale);if(q)pose.quaternion.copy(q);else pose.quaternion.identity();pose.updateMatrix();
  const copy=g.clone().applyMatrix4(pose.matrix);
  if(!batches.has(m))batches.set(m,[]);batches.get(m).push(copy);
 };
 const bar=(a,b,w,d,m,g=baseBox)=>{
  const v=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a));
  place(g,m,a.map((n,k)=>(n+b[k])/2),[w,v.length(),d],new T.Quaternion().setFromUnitVectors(Y,v.normalize()));
 };
 const patch=(points,c,uvs=null,batches=pending)=>{
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uvs||[0,0,1,0,1,1,0,1].slice(0,points.length*2),2));
  g.setIndex(points.length===3?[0,1,2]:[0,1,2,0,2,3]);g.computeVertexNormals();
  if(!batches.has(c))batches.set(c,[]);batches.get(c).push(g);
 };
 const emit=(batches,group)=>{
  for(const [m,list] of batches){if(!list.length)continue;
   const g=mergeGeometries(list);list.forEach(g=>g.dispose());
   const mesh=new T.Mesh(g,m);geometries.add(g);mesh.receiveShadow=false;group.add(mesh);
  }
  batches.clear();
 };
 const corners=22,phase=j=>Math.PI*(j/corners-.5);
 const intact=new T.Group(),broken=new T.Group();intact.name='Travée Est / verre intact';broken.name='Travée Est / verre rompu';root.add(intact,broken);
 const intactPaint=new Map(),brokenPaint=new Map();
 for(const [i,z] of G.bays.entries()){
  for(const s of [-1,1]){
   const x=s*8.46;
   place(baseBox,tile,[x,34.13,z],[.94,.26,.94]);
   place(baseBox,zinc,[x,34.295,z],[.67,.07,.63]);
   for(const a of [-.25,.25])for(const b of [-.23,.23])place(hex,zinc,[x+a,34.342,z+b],[.043,.044,.043]);
   bar([x,34.24,z],[s*8.4,36.57,z],.14,.33,frame);
   bar([x+s*.14,34.24,z],[s*8.57,36.52,z],.085,.17,web);
   bar([x,34.63,z],[s*7.72,37.85,z],.06,.08,zinc);
   place(baseBox,zinc,[s*8.39,36.44,z],[.41,.45,.28]);
   for(const k of [-.094,.094])place(hex,web,[s*8.30,36.5,z+k],[.033,.040,.033]);
  }
  for(let j=0;j<corners;j++){
   const a=reunionArch(phase(j),z),b=reunionArch(phase(j+1),z);
   const inner=u=>[u[0]*.982,36.48+(u[1]-36.48)*.966,u[2]];
   bar(a,b,.12,.19,frame);bar(inner(a),inner(b),.056,.054,zinc);
   if(j%2===0)bar(a,inner(b),.043,.041,web);
  }
  if(i===G.bays.length-1)continue;
  const nz=G.bays[i+1];
  for(let j=0;j<=corners;j+=2){
    const a=reunionArch(phase(j),z),b=reunionArch(phase(j),nz);
    bar(a,b,.082,.095,frame);
    if(j===4||j===18){bar([a[0],a[1]-.12,z+.31],[b[0],b[1]-.12,nz-.31],.10,.10,gasket);
     bar([a[0],a[1]-.19,z+.45],[b[0],b[1]-.19,nz-.45],.043,.073,lamp);}
  }
  for(let j=0;j<corners;j++){
   const a=reunionArch(phase(j),z),b=reunionArch(phase(j+1),z),c=reunionArch(phase(j+1),nz),d=reunionArch(phase(j),nz);
   patch([a,b,c,d],(j+i)%7===0?glassB:glass);
   if((j+i)%4===0){
    const mix=(u,v,k)=>u.map((e,n)=>e+(v[n]-e)*k);
    patch([mix(a,d,.22),mix(b,c,.53),mix(b,c,.57),mix(a,d,.25)],reflective);
   }
  }
  for(const sign of [-1,1]){
   const x=sign*8.4,impact=sign===1&&i===BREACH_BAY,A=[x,34.32,z+.065],B=[x,34.32,nz-.065],C=[x,36.47,nz-.065],D=[x,36.47,z+.065];
   bar([x,34.15,z+.13],[x,34.15,nz-.13],.244,.27,gasket);
   if(!impact)bar([x,35.36,z],[x,35.36,nz],.053,.066,frame);
   bar([x,36.49,z],[x,36.49,nz],.096,.097,web);
   patch([A,B,C,D],glassB,null,impact?intactPaint:pending);
   if(impact){
    const point=(y,q)=>[x,y,z+(nz-z)*q];
    for(const tri of [[A,point(34.56,.54),point(34.32,.82)],[D,point(36.47,.56),point(35.61,.14)],[C,point(35.18,.89),point(36.47,.76)],[B,point(34.33,.81),point(34.69,.99)]])
     patch(tri,glassB,null,brokenPaint);
   }
  }
 }
 // Narrow cultivation racks stay outside the two side lanes. Open channel
 // lips, irrigation pipes, dark growing medium and folded individual leaves.
 let seed=910;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(const s of [-1,1])for(const z of [-28.5,-21.0,-13.1]){
  const x=s*9.85,d=2.15;
  for(const k of [-.8,.8]){
   bar([x-.40,34.06,z+k],[x-.40,34.76,z+k],.055,.052,zinc);
   bar([x+.40,34.06,z+k],[x+.40,34.76,z+k],.055,.052,zinc);
   bar([x-.4,34.2,z+k],[x+.4,34.64,z+k],.036,.039,frame);
  }
  place(baseBox,earth,[x,34.76,z],[.87,.12,d]);
  for(const k of [-.48,.48])bar([x+k,34.78,z-d/2],[x+k,34.78,z+d/2],.075,.058,frame);
  for(const k of [-1,1])bar([x-.5,34.78,z+k*d/2],[x+.5,34.78,z+k*d/2],.059,.062,frame);
  bar([x+s*.49,34.68,z-d/2],[x+s*.49,34.68,z+d/2],.016,.031,zinc);
  for(let i=0;i<(low?13:24);i++){
   const a=rand()*6.283,X=x+(rand()-.5)*.62,Z=z+(rand()-.5)*1.95,H=.24+rand()*.83,L=.24+rand()*.44;
   const l=[Math.cos(a),0,Math.sin(a)],r=[-l[2],0,l[0]];
   const origin=[X,34.82,Z],joint=[X+l[0]*.11,34.82+H*.57,Z+l[2]*.11],mid=[X+l[0]*L*.66,34.82+H,Z+l[2]*L*.66],tip=[X+l[0]*L,34.82+H*.75,Z+l[2]*L];
   bar(origin,joint,.012,.014,stem);
   const width=.06+rand()*.09;
   const plus=[mid[0]+width*r[0],mid[1]-.044,mid[2]+width*r[2]],minus=[mid[0]-width*r[0],mid[1]-.05,mid[2]-width*r[2]];
   const m=leaves[Math.floor(rand()*leaves.length)];
   for(const tri of [[joint,plus,mid],[plus,tip,mid],[joint,mid,minus],[minus,mid,tip]])patch(tri,m);
  }
 }
 // Espalier planters feed the suspended irrigation rail. The western
 // trellises are dense; the east impact bay is intentionally unobstructed.
 for(const [x,z] of [[-5.8,-28.3],[-5.8,-21.5],[-5.8,-14.5],[5.8,-29],[5.8,-14.5]]){
  const sign=Math.sign(x),railZ=z-.37;
  place(baseBox,earth,[x,34.65,z],[.86,.19,1.56]);
  for(const u of [-.47,.47]){
   bar([x+u,34.4,z-.81],[x+u,34.73,z-.81],.064,.061,zinc);
   bar([x+u,34.60,z-.82],[x+u,34.60,z+.82],.104,.16,frame);
   bar([x+u,34.355,z-.76],[x+u,34.355,z+.76],.094,.12,web);
  }
  for(const u of [-.81,.81])bar([x-.48,34.635,z+u],[x+.48,34.635,z+u],.114,.137,zinc);
  bar([x+sign*.39,34.65,railZ-.35],[x+sign*.39,37.25,railZ-.35],.033,.048,frame);
  bar([x+sign*.39,34.65,railZ+.91],[x+sign*.39,37.25,railZ+.91],.033,.048,frame);
  for(let k=0;k<6;k++)bar([x+sign*.39,34.83+k*.462,railZ-.35],[x+sign*.39,34.83+k*.462,railZ+.91],.018,.021,zinc);
  for(let k=0;k<4;k++){
   let point=[x+sign*.30,34.73,railZ-.21+k*.35];
   for(let j=1;j<=6;j++){
    const end=[x+sign*(.29+Math.sin(j*.9+k)*.10),34.73+j*.37,point[2]+(rand()-.5)*.24];
    bar(point,end,.014,.017,stem);
    for(let n=0;n<(low?2:3);n++){
     const side=n===0?-1:1,dy=rand()*.16,a=.21+rand()*.13,L=.31+rand()*.18;
     const mid=[end[0]-sign*.13,end[1]+dy+.065,end[2]+side*L*.55],tip=[mid[0]-sign*.12,mid[1]-.08,mid[2]+side*L*.6];
     const p=[mid[0]-.067,mid[1]+a*.44,mid[2]],q=[mid[0]+.064,mid[1]-a*.40,mid[2]+side*.07],m=leaves[Math.floor(rand()*leaves.length)];
     for(const tri of [[end,p,mid],[p,tip,mid],[end,mid,q],[q,mid,tip]])patch(tri,m);
    }
    point=end;
   }
  }
 }
 emit(pending,root);emit(intactPaint,intact);emit(brokenPaint,broken);
 const shardGeo=new T.BufferGeometry();
 shardGeo.setAttribute('position',new T.Float32BufferAttribute([-.17,-.16,0,.24,-.05,0,-.045,.23,0,0,0,.04],3));
 shardGeo.setIndex([0,1,3,1,2,3,2,0,3]);shardGeo.computeVertexNormals();geometries.add(shardGeo);
 const shards=new T.InstancedMesh(shardGeo,scrap,low?23:43);shards.frustumCulled=false;root.add(shards);
 const scatter=Array.from({length:shards.count},()=>[rand(),rand(),rand(),rand(),rand()]);
 const warn=new T.PointLight(0xffbb7d,0,11,2);warn.position.set(6.5,35.9,-23.9);root.add(warn);
 function update({broken:open=false,age=null}={}){
  intact.visible=!open;broken.visible=open;
  shards.visible=age!=null&&age>=0&&age<3.51;
  warn.intensity=shards.visible?45*(1-ease(0,.64,age)):0;
  if(!shards.visible)return;
  for(let i=0;i<scatter.length;i++){
   const [a,b,c,d,e]=scatter[i];
   pose.position.set(8.42-(1.4+5.4*a)*age,Math.max(34.055,35.2+1.12*c+(b*3.1-.6)*age-4.9*age*age),G.impact.z+(d-.5)*2+(c-.5)*3.65*age);
   pose.rotation.set(c*7+age*(1+d*5),d*8-age*(3+b*5),b*6+age*7);
   pose.scale.setScalar((.22+a*.62)*(1-ease(2.15,3.5,age)));pose.updateMatrix();shards.setMatrixAt(i,pose.matrix);
  }
  shards.instanceMatrix.needsUpdate=true;
 }
 update();
 return {root,update,stats:()=>({batches:root.children.filter(o=>o.isMesh).length+intact.children.length+broken.children.length,
  panes:(corners+2)*(G.bays.length-1),triangles:[...geometries].reduce((n,g)=>n+(g.index?.count||g.attributes.position.count)/3,0),
  broken:broken.visible,shards:shards.visible}),dispose(){root.removeFromParent();for(const g of geometries)g.dispose();for(const m of materials)m.dispose();}};
}
