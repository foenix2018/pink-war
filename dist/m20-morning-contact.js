import {getShadowMode} from './shadow-options.js';
import {shadowReachWeight} from './shadow-reach-policy.js';
export function attachMorningContacts(T,scene){
 const size=48,data=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const r=Math.hypot((x+.5)/size*2-1,(y+.5)/size*2-1),k=(y*size+x)*4;
  data[k+3]=Math.round(255*Math.max(0,1-r)**2);
 }
 const tex=new T.DataTexture(data,size,size,T.RGBAFormat);tex.needsUpdate=true;
 tex.minFilter=tex.magFilter=T.LinearFilter;
 const geo=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
 const feet=Array.from({length:2},()=>{
  const material=new T.MeshBasicMaterial({map:tex,color:0x101214,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  const mesh=new T.Mesh(geo,material);mesh.name='Premier matin / ombre au pied';mesh.visible=false;
  scene.add(mesh);return mesh;
 });
 function update(camera,actors){
  const mode=getShadowMode(),eye=camera?.position;
  for(const [i,o] of feet.entries()){
   const p=actors[i]?.model.root;if(!eye||!p||!p.visible||mode==='off'){o.visible=false;continue;}
   const d=Math.hypot(eye.x-p.position.x,eye.y-p.position.y,eye.z-p.position.z),fade=shadowReachWeight(d);
   o.visible=fade>0;o.position.set(p.position.x+.06,.051,p.position.z+.12);
   o.scale.set(mode==='realistic'?.82:1.04,1,mode==='realistic'?1.13:1.26);
   o.material.opacity=fade*(mode==='realistic'?.62:.36);
  }
 }
 return {update,dispose(){for(const o of feet){o.removeFromParent();o.material.dispose();}tex.dispose();geo.dispose();}};
}
