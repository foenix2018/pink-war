// The phase blade lights actual scene materials. No colored card or screen overlay.
// A short range and no shadow map keep this practical in the headset/mobile views.
export const ECLIPSE_LIGHT_RANGE=.78;
export function createEclipseGlow(T, initialColor=0xff87d8){
 const root=new T.Group();root.name='ÉCLIPSE / halo du noyau';
 root.position.set(.007,.137,0);
 const light=new T.PointLight(initialColor,0,ECLIPSE_LIGHT_RANGE,2);
 light.name='ÉCLIPSE / lumière de proximité';
 light.castShadow=false;root.add(light);
 const white=new T.Color(0xfffafc),accent=new T.Color(initialColor);
 let tint=initialColor;
 light.color.copy(accent).lerp(white,.18);
 root.visible=false;
 return {root,update(t,amount=1,color){
  root.visible=amount>.055;
  if(!root.visible){light.intensity=0;return;}
  if(color!=null){
   const next=typeof color==='number'?color:color.getHex();
   if(next!==tint){tint=next;light.color.setHex(tint).lerp(white,.18);}
  }
  const swell=.74+.067*Math.sin(t*7)+.035*Math.sin(t*17);
  light.intensity=swell*Math.min(1,amount)**1.45;
 },dispose(){light.dispose();root.removeFromParent();}};
}
