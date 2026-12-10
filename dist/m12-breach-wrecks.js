import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {M12_WRECKS} from './m12-breach-wrecks-plan.js';

export const M12_WRECK_MODEL=new URL('./assets/m12/breach-wrecks.pwm.gz',import.meta.url);
const pi=Math.PI;
function flameTexture(T){
 const c=document.createElement('canvas');c.width=64;c.height=96;
 const ctx=c.getContext('2d'),im=ctx.createImageData(c.width,c.height);
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
  const h=1-y/(c.height-1),u=x/(c.width-1)-.5,j=(y*c.width+x)*4;
  const core=Math.max(0,1-Math.abs(u+.084*Math.sin(10*h)-.055*Math.sin(31*h))/
    Math.max(.017,(.44-.395*h)*(.82+.16*Math.sin(15*h)+.06*Math.sin(39*h))));
  const taper=Math.max(0,Math.sin(pi*h))**.45;
  const noise=.85+.10*Math.sin(h*126+u*44)+.05*Math.cos(u*113-h*207);
  const heat=Math.max(0,Math.min(1,core*(1-h)*1.48));
  im.data[j]=255;im.data[j+1]=52+190*heat;im.data[j+2]=13+131*heat**1.8;
  im.data[j+3]=255*Math.min(1,core**.53*taper*noise);
 }
 ctx.putImageData(im,0,0);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex;
}

export function createM12BreachWrecks(T,parent,{smokeMap,light,compact=false,fetchImpl=fetch,makeFlameMap=flameTexture}={}){
 const group=new T.Group();group.name='AEGIS / débris et foyers de la brèche';parent.add(group);
 const palette={
  skin:new T.MeshStandardMaterial({color:0x43433e,roughness:.88,metalness:.28}),
  steel:new T.MeshStandardMaterial({color:0x60534a,roughness:.78,metalness:.56}),
  dark:new T.MeshStandardMaterial({color:0x252327,roughness:1}),
  ember:new T.MeshStandardMaterial({color:0x602713,emissive:0xff5418,emissiveIntensity:.32,roughness:.91})
 };
 const tex=makeFlameMap(T),sites=[],models=[];
 let disposed=false,mode='loading',triangles=0,bytes=0;
 function add(geometry,material,x=0,y=0,z=0,yaw=0){
  const o=new T.Mesh(geometry,palette[material]);o.position.set(x,y,z);o.rotation.y=yaw;
  o.name=group.name+' / '+material;o.receiveShadow=true;o.userData.noWorldShadow=true;group.add(o);models.push(o);
  triangles+=(geometry.index?.count??geometry.attributes.position.count)/3;
 }
 for(const [i,w] of M12_WRECKS.entries()){
  const source=light?.(w.x,w.y+.74,w.z,0xff792e,6,9),flames=[],smoke=[];
  for(let n=0;n<(compact?2:3);n++){
   const o=new T.Sprite(new T.SpriteMaterial({map:tex,color:n===1?0xffbe80:0xffffff,
    transparent:true,depthWrite:false,alphaTest:.02,toneMapped:false}));
   o.center.set(.5,.015);o.userData.noWorldShadow=true;group.add(o);flames.push(o);
  }
  for(let n=0;n<(compact?2:4);n++){
   const o=new T.Sprite(new T.SpriteMaterial({map:smokeMap,color:0x796f71,transparent:true,opacity:.32,depthWrite:false}));
   o.userData.noWorldShadow=true;group.add(o);smoke.push(o);
  }
  sites.push({w,source,flames,smoke,phase:i*2.35});
 }
 function update(t,player){
  for(const s of sites){
   const {w,source,phase}=s,near=!player||Math.hypot(w.x-player.x,w.z-player.z)<(compact?41:64);
   if(source)source.intensity=near?5.8+1.6*Math.sin(t*8.6+phase)+.8*Math.sin(t*17.9):0;
   s.flames.forEach((f,j)=>{
    f.visible=near;if(!near)return;
    const a=phase+j*2.39,c=w.yaw,shift=(j-(s.flames.length-1)/2)*.34;
    f.position.set(w.x+Math.cos(c)*shift,w.y+.144,w.z-Math.sin(c)*shift);
    f.scale.set(.51+.12*Math.sin(t*7+a),.78+.23*Math.sin(t*6.8+a)+.08*Math.sin(t*12.7),1);
    f.material.rotation=.10*Math.sin(t*4.6+a)-.05;f.material.opacity=.83+.12*Math.sin(t*9+a);
   });
   s.smoke.forEach((f,j)=>{
    f.visible=near;if(!near)return;
    const a=((t*.52+j*3.4/s.smoke.length+phase)%3.4+3.4)%3.4;
    f.position.set(w.x+.25*a,w.y+.45+a*.94,w.z+.22*a);
    f.scale.set(.68+.8*a,.78+.89*a,1);
    f.material.opacity=.56*Math.sin(pi*a/3.4);
   });
  }
 }
 update(0);
 const ready=(async()=>{
  try{
   const res=await fetchImpl(M12_WRECK_MODEL);if(!res.ok)throw Error('Épaves indisponibles');
   const packed=new Uint8Array(await res.arrayBuffer());if(disposed)return;
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(model.triangles<=0||model.triangles>4000||model.primitives.length!==4||model.primitives.some(p=>!palette[p.material])){
    for(const p of model.primitives)p.geometry.dispose();
    throw Error('Épaves invalides');
   }
   for(const p of model.primitives)add(p.geometry,p.material);
   mode='blender';bytes=packed.byteLength;
  }catch{
   if(disposed)return;
   for(const {x,y,z,yaw} of M12_WRECKS){
    add(new T.BoxGeometry(1.6,.15,.78),'dark',x,y+.077,z,yaw);
    add(new T.BoxGeometry(1.15,.048,.49),'skin',x,y+.156,z,yaw-.18);
   }
   mode='native';
  }
 })();
 return{group,ready,update,stats:()=>({mode,triangles,bytes,batches:models.length,sources:sites.length,
  particles:sites.reduce((a,s)=>a+s.flames.length+s.smoke.length,0)}),dispose(){
  if(disposed)return;disposed=true;
  for(const o of models)o.geometry.dispose();for(const m of Object.values(palette))m.dispose();
  for(const s of sites)for(const o of [...s.flames,...s.smoke])o.material.dispose();
  tex.dispose();group.clear();group.removeFromParent();
 }};
}
