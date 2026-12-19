import {CASERNE_STEEL} from './m01bis-caserne-poutres-mesh.js?v=1';

export function fitM01HangarSteel(T,root){
 const previous=root.getObjectByName('Caserne · armature acier du mur de remise');if(previous)return previous;
 const pos=[],rgb=[],idx=[],meters=[],base=new T.Color(),paint=new T.Color();
 for(const [k,[vertices,tris,c]] of CASERNE_STEEL.entries()){
  const start=pos.length/3;base.setHex(c);
  for(const [x,y,z] of vertices){
    const wear=.86+.102*Math.cos(y*7.7+k*1.73)+.08*Math.sin(26.5*z+x*6.23)+.069*Math.cos((y+x)*13.2);
    paint.copy(base).multiplyScalar(wear);
    pos.push(x,y,z);rgb.push(paint.r,paint.g,paint.b);meters.push((x+z*.2)*1.8,y*1.8);
  }
  for(const tri of tris)for(const v of tri)idx.push(start+v);
 }
 const g=new T.BufferGeometry();
 for(const [k,v,n] of [['position',pos,3],['color',rgb,3],['uv',meters,2]])g.setAttribute(k,new T.Float32BufferAttribute(v,n));
 g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
 const steel=new T.MeshStandardMaterial({name:'Acier patiné · renforts de la remise',vertexColors:true,metalness:.60,roughness:.43,envMapIntensity:.7});
 const obj=new T.Mesh(g,steel);obj.name='Caserne · armature acier du mur de remise';obj.receiveShadow=true;root.add(obj);return obj;
}
