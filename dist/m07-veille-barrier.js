import {BARRIER_MESH} from './m07-veille-barrier-mesh.js?v=1';
import {VEILLE_THRESHOLD} from './m07-veille-barrier-plan.js?v=1';

export function buildVeilleBarrier(T,parent,ch,floor,centreZ){
 const root=new T.Group();root.name='VEILLE · porte condamnée';root.position.set(ch.x+VEILLE_THRESHOLD.dx,floor,centreZ);parent.add(root);
 const mat=new T.MeshStandardMaterial({name:'VEILLE · panneaux métalliques usés',vertexColors:true,metalness:.28,roughness:.72,envMapIntensity:0});
 const color=new T.Color(),local=new T.Color();
 function surface(parts){
  const pos=[],rgb=[],idx=[];
  for(const [k,[vs,ts,c]] of parts.entries()){
   const start=pos.length/3;color.setHex(c);
   for(const [x,y,z] of vs){
    local.copy(color).multiplyScalar(.92+.09*Math.sin(z*12+y*9+k*.41)+.075*Math.cos(x*21+z*5));
    pos.push(x,y,z);rgb.push(local.r,local.g,local.b);
   }
   for(const t of ts)for(const i of t)idx.push(i+start);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere();
  return new T.Mesh(geo,mat);
 }
 const frame=surface(BARRIER_MESH[0]);frame.name='VEILLE · dormant scellé';root.add(frame);
 const leaves= BARRIER_MESH.slice(1).map((parts,i)=>{const a=surface(parts);a.name='VEILLE · vantail condamné '+(i+1);root.add(a);return a;});
 // Flatten the remains against the room walls rather than leaving an invisible solid in the entry.
 const debrisMat=mat.clone();debrisMat.vertexColors=false;debrisMat.color.setHex(0x515b59);
 const debris=new T.InstancedMesh(new T.BoxGeometry(1.46,.048,.54),debrisMat,2);
 debris.name='VEILLE · tôles retombées';root.add(debris);debris.visible=false;
 const anchor=new T.Object3D();
 for(const [i,side] of [-1,1].entries()){
  anchor.position.set(.93,.035,side*2.15);anchor.rotation.y=side*.19;anchor.updateMatrix();debris.setMatrixAt(i,anchor.matrix);
 }
 debris.computeBoundingSphere();
 let opened=false,age=0;
 function pose(){
  const fall=opened?Math.min(age/.43,1):0;
  leaves.forEach((leaf,k)=>{
   const s=k===0?-1:1;
   leaf.visible=fall<1;leaf.rotation.z=-fall*Math.PI*.48;leaf.rotation.y=fall*s*.25;
   leaf.position.set(.26*fall,.21*fall,s*.12*fall);
  });
  debris.visible=opened&&fall>=1;
 }
 return {get opened(){return opened;},set(open,animate=false){opened=open;age=open&&!animate?1:0;pose();},
  update(dt){if(opened&&age<.43){age+=dt;pose();}}};
}
