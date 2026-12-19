// Dedicated momentary control for the relay turbine. The mission owns availability.
export const TURBINE_PRESS_SECONDS=.26;
// On the free right-hand face, below the original screen and above the vents.
export const TURBINE_PUSH_MOUNT=Object.freeze({x:.13,y:1.04,z:-.038});
export function turbinePressDepth(time){
 const t=Math.max(0,Number.isFinite(time)?time:TURBINE_PRESS_SECONDS);
 if(t<.065){const f=t/.065;return .039*f*f*(3-2*f);}
 if(t<.115)return .039;
 if(t<TURBINE_PRESS_SECONDS){const k=(t-.115)/(TURBINE_PRESS_SECONDS-.115);return .039*(1-k*k*(3-2*k));}
 return 0;
}
export function createM07TurbinePush(T,parent,{low=false}={}){
 const root=new T.Group();root.name='Turbine · bouton poussoir';root.userData.controlId='turbine';
 root.position.set(TURBINE_PUSH_MOUNT.x,TURBINE_PUSH_MOUNT.y,TURBINE_PUSH_MOUNT.z);parent.add(root);
 const press=new T.Group();press.name='Turbine · capuchon mobile';press.position.z=.036;root.add(press);
 const material=(color,metalness=.6,roughness=.65)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const rim=material(0x788786),shell=material(0x344c50,.42,.71),trim=material(0xad783b,.4,.42);
 const lamp=material(0x344b4d,.1,.79);
 const add=(g,m,p,owner=root)=>{const o=new T.Mesh(g,m);o.position.set(...p);owner.add(o);return o;};
 const box=(w,h,d,m,p)=>add(new T.BoxGeometry(w,h,d),m,p);
 const n=low?14:22;
 const cyl=(r,back,thick,z,m,owner=root,q=n,y0=-.044)=>add(new T.CylinderGeometry(r,back,thick,q).rotateX(Math.PI*.5),m,[0,y0,z],owner);
 box(.347,.340,.081,shell,[0,0,.017]);
 box(.268,.078,.025,rim,[0,.104,.065]);
 for(const x of [-.145,.145])for(const ys of [-.139,.134]){
  add(new T.CylinderGeometry(.013,.013,.012,6).rotateX(Math.PI*.5),rim,[x,ys,.064]);
 }
 cyl(.131,.137,.033,.074,rim);
 cyl(.120,.121,.023,.091,lamp);
 cyl(.098,.111,.052,.082,trim,press);
 if(typeof document!=='undefined'){
  const c=document.createElement('canvas');c.width=256;c.height=76;
  const g=c.getContext('2d');g.fillStyle='#13292c';g.fillRect(0,0,256,76);
  g.fillStyle='#dfeee9';g.font='600 25px sans-serif';g.textAlign='center';g.fillText('TURBINE',128,30);
  g.fillStyle='#adccc1';g.font='15px monospace';g.fillText('MISE EN ROUTE',128,55);
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
  add(new T.PlaneGeometry(.247,.065),new T.MeshStandardMaterial({map:texture,roughness:.8,metalness:0}),[0,.104,.079]);
 }
 let age=TURBINE_PRESS_SECONDS,done=false,available=false;
 function reset(){age=TURBINE_PRESS_SECONDS;press.position.z=.036;}
 return {root,press,reset,
  trigger(){age=0;press.position.z=.036;},
  update(dt){if(age>=TURBINE_PRESS_SECONDS)return; age+=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0));press.position.z=.036-turbinePressDepth(age);},
  setState(value,{available:enabled=true}={}){
   done=!!value;available=!!enabled;
   lamp.color.setHex(done?0x60cca8:available?0xe9a957:0x344b4d);
   root.userData.controlState=done?'done':available?'ready':'locked';
  }
 };
}
