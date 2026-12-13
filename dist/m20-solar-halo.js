// One directional source for the horizon, surface lighting and emissive disc.
// This is world-space sky geometry, not a screen overlay or a camera flare.
export const VEILLE_SUN=Object.freeze([-44,51,-121]);
const unit=x=>Math.max(0,Math.min(1,x));
export function solarEase(a,b,x){const t=unit((x-a)/(b-a));return t*t*(3-2*t);}
export function veilleSolarState(active,time){
 const t=active&&Number.isFinite(time)?Math.max(0,time):0;
 return {
  light:solarEase(0,7.1,t),
  haze:solarEase(1.35,7.4,t),
  core:solarEase(3.9,8.0,t),
 };
}
export function solarHaloTexels(size,disc=false){
 const data=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=(2*x+1)/size-1,v=(2*y+1)/size-1,r=Math.hypot(u,v);
  // Exponential Mie-like falloff, with a much dimmer outer warm corona.
  const a=disc?1-solarEase(.74,.97,r)
   :(.37*Math.exp(-10*r)+.27*Math.exp(-32*r)+.076*Math.exp(-3.1*r))*(1-solarEase(.76,1,r));
  const i=(y*size+x)*4;
  data[i]=255;data[i+1]=Math.round(244-15*r);data[i+2]=Math.round(229-39*r);
  data[i+3]=Math.round(255*unit(a));
 }
 return data;
}
export function attachVeilleSolarHalo(T,{root,sun,compact=false}){
 const center=new T.Vector3(),dir=new T.Vector3(),targetPosition=new T.Vector3();
 const layers=[{name:'Halo atmosphérique de Veille',arc:23,size:compact?96:160,disc:false,tint:0xffddaa},
  {name:'Disque solaire de Veille',arc:1.04,size:32,disc:true,tint:0xffeed9}]
  .map(({name,arc,size,disc,tint})=>{
   const tex=new T.DataTexture(solarHaloTexels(size,disc),size,size,T.RGBAFormat);
   tex.magFilter=tex.minFilter=T.LinearFilter;tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;
   const mat=new T.SpriteMaterial({map:tex,color:tint,transparent:true,blending:T.AdditiveBlending,
    opacity:0,depthTest:true,depthWrite:false,toneMapped:false,fog:false,sizeAttenuation:true});
   const o=new T.Sprite(mat);o.name=name;o.visible=false;o.frustumCulled=false;o.renderOrder=-12+(disc?1:0);
   o.userData.noWorldShadow=true;root.add(o);
   return {o,mat,tex,arc,disc};
  });
 function update(state,camera){
  if(!camera||!state.haze){for(const {o} of layers)o.visible=false;return;}
  camera.getWorldPosition(center);sun.target.getWorldPosition(targetPosition);
  dir.copy(sun.position).sub(targetPosition).normalize();
  const d=camera.far*.982;
  for(const {o,mat,arc,disc} of layers){
   o.visible=disc?state.core>.002:state.haze>.002;
   o.position.copy(center).addScaledVector(dir,d);
   o.scale.setScalar(2*d*Math.tan(arc*Math.PI/360));
   mat.opacity=(disc?state.core*.89:state.haze*.82);
  }
 }
 return {
  update,stats:()=>({visible:layers[0].o.visible,core:layers[1].o.visible,
   direction:dir.toArray(),opacity:layers[0].mat.opacity}),
  dispose(){for(const {o,tex,mat} of layers){o.removeFromParent();tex.dispose();mat.dispose();}},
 };
}
