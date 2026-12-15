import {buildRangerBoot,rangerAtlas,RANGER} from './hero-ranger-boots.js';

const bootPart=/^Bottes · (semelle moulée|cuir graphite)$/;
const fabric='Treillis · élastomère souple';
const shaftY=[.162,.172,.143];
const minY=.003;
const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t);};
function stripFactoryBoots(T,rig,geometries){
 const meshes=[];
 rig.traverse(m=>{if(m.isSkinnedMesh)meshes.push(m);});
 for(const m of meshes){
  if(bootPart.test(m.material?.name??'')){m.visible=false;continue;}
  if(m.material?.name!==fabric)continue;
  const g=m.geometry, p=g.attributes.position, old=g.index;
  const ix=[], mask=new Uint8Array(p.count);
  for(let i=0;i<old.count;i+=3){
   const a=old.getX(i),b=old.getX(i+1),c=old.getX(i+2);
   if(Math.max(p.getY(a),p.getY(b),p.getY(c))<=.201)continue;
   ix.push(a,b,c);mask[a]=mask[b]=mask[c]=1;
  }
  if(ix.length===old.count)continue;
  const replacement=g.clone();replacement.setIndex(ix);m.geometry=replacement;
  geometries.add(replacement);m.userData.guardContactVertices=mask;
 }
}

export function fitGuardRangers(T,rig,bones,index,{geometries,materials,skeletons},material){
 // Keep the hero leather/vamp, tread, tongue, laces, eyelets and heel tab.
 // The hero's armour plate, LED and thick padded collar are outfit-specific;
 // the existing guard trouser hems overlap the adapted leather shaft instead.
 const pieces=buildRangerBoot().parts.filter(p=>['rubber','leather','metal','lace'].includes(p.role)&&p.name!=='col rembourré');
 const pos=[],normal=[],uv=[],joints=[],weights=[],indices=[],details=[];
 const feet=['Left','Right'].flatMap(s=>[bones[s+'Foot'].b,bones[s+'Leg'].b]);
 const p=new T.Vector3(),n=new T.Vector3();
 for(let side=0;side<2;side++){
  const ankle=rig.worldToLocal(feet[side*2].getWorldPosition(new T.Vector3()));
  const flip=side===0?1:-1; // hero right's outer edge maps to guard right's −X
  const top=shaftY[index]+.016;
  const sy=(top-minY)/(.095-RANGER.ground),sz=[.88,.94,.91][index],sx=.90*flip;
  for(const piece of pieces){
   const g=piece.geometry, at=pos.length/3, a=g.attributes.position;
   for(let v=0;v<a.count;v++){
    p.fromBufferAttribute(a,v);n.fromBufferAttribute(g.attributes.normal,v);
    const y=minY+(p.y-RANGER.ground)*sy;
    pos.push(ankle.x+p.x*sx,y,ankle.z-(p.z-RANGER.ankle[2])*sz);
    n.set(n.x/sx,n.y/sy,-n.z/sz).normalize();normal.push(n.x,n.y,n.z);
    uv.push(g.attributes.uv.getX(v),g.attributes.uv.getY(v));
    const shim=p.y<.024?0:.96*smooth((p.y-.024)/.065);
    joints.push(side*2,side*2+1,0,0);weights.push(1-shim,shim,0,0);
   }
   const ix=g.index, count=ix?.count??a.count;
   const target=(['lacets','crochets','crampons'].includes(piece.name)?details:indices);
   for(let i=0;i<count;i+=3){
    const u=at+(ix?ix.getX(i):i),v=at+(ix?ix.getX(i+1):i+1),w=at+(ix?ix.getX(i+2):i+2);
    if(flip===1)target.push(u,w,v);else target.push(u,v,w);
   }
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4));
 geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
 geo.setIndex(indices.concat(details));geo.computeBoundingBox();geo.computeBoundingSphere();
 const mesh=new T.SkinnedMesh(geo,material);mesh.name='Rangers Shadow Unit · ORDRE';
 mesh.frustumCulled=false;mesh.receiveShadow=true;
 mesh.userData.detailBudget={near:indices.length+details.length,far:indices.length};
 mesh.userData.setNearDetail=on=>geo.setDrawRange(0,on?indices.length+details.length:indices.length);
 const skel=new T.Skeleton(feet);rig.add(mesh);mesh.updateWorldMatrix(true,false);mesh.bind(skel);
 geometries.add(geo);skeletons.add(skel);materials.add(material);
 // Do this only after the new boots are fitted successfully.
 stripFactoryBoots(T,rig,geometries);
 return mesh;
}
export function guardRangerMaterial(T){
 const maps=rangerAtlas();
 // The atlas belongs to the hero module, so only dispose the material here.
 return new T.MeshStandardMaterial({name:'Rangers Shadow Unit · cuir et gomme',map:maps.map,
  normalMap:null,bumpMap:maps.orm,bumpScale:.0012,roughness:.88,roughnessMap:maps.orm,
  metalness:.26,metalnessMap:maps.orm});
}
