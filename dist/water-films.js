import {createNeriticSurface} from './neritic-surface.js?v=pw-water-2';

// Small free water surfaces only. Asphalt/material wetness by itself is not a film.
export function filmOutline(seed=0,tessellation=18){
 return Array.from({length:tessellation},(_,i)=>{
  const t=(i/tessellation)*2*Math.PI;
  const radius=.89+.079*Math.cos(3*t+seed*.71)+.047*Math.sin(5*t+seed*.21)+.026*Math.cos(9*t+seed*.39);
  return [Math.cos(t)*radius,Math.sin(t)*radius];
 });
}
export function attachWaterFilms(T,parent,{
 sites=[],webgpu=false,low=false,opacity=.53,flow=.29,tone=0x30414d,sky=0x9ca9bf,lightColor=0xffead3,name='Eau / films minces',exposure=.50,
}={}){
 const surface=createNeriticSurface(T,{webgpu,low,profile:'runoff',puddle:true,refraction:false,swell:0,color:tone,skyColor:sky,lightColor,opacity,flow,exposure,side:T.DoubleSide});
 const parts=[],tmp=new T.Object3D();
 for(let k=0;k<2;k++){
  const part=sites.filter((_,i)=>i%2===k);
  if(!part.length)continue;
  const shape=new T.Shape(filmOutline(k+1,low?13:24).map(([x,y])=>new T.Vector2(x,y)));
  const g=new T.ShapeGeometry(shape),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5+.50*uv.getX(i),.5+.50*uv.getY(i));
  const o=new T.InstancedMesh(g,surface.material,part.length);
  o.name=name+(k?' / 2':' / 1');o.userData.noWorldShadow=true;o.renderOrder=2;
  for(const [i,p] of part.entries()){
   tmp.position.set(p.x,p.y,p.z);tmp.rotation.set(-Math.PI/2,0,p.angle??0);
   tmp.scale.set(p.rx,p.rz,1);tmp.updateMatrix();o.setMatrixAt(i,tmp.matrix);
  }
  o.computeBoundingSphere();parent.add(o);parts.push(o);
 }
 return {surface,parts,update(t){surface.update(t);},dispose(){for(const o of parts){o.removeFromParent();o.geometry.dispose();o.dispose();}surface.dispose();}};
}
