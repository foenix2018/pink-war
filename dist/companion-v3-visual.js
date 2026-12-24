import {companionV3Meshes} from './companion-v3-geometry.js';
const SCALE=.173;
function bytes(s){return Uint8Array.from(atob(s),x=>x.charCodeAt(0));}
function words(s,signed){const b=bytes(s),v=new DataView(b.buffer),a=signed?new Int16Array(b.length/2):new Uint16Array(b.length/2);for(let i=0;i<a.length;i++)a[i]=signed?v.getInt16(i*2,true):v.getUint16(i*2,true);return a;}
function decode(T,d,colors=true){
 const p=Float32Array.from(words(d.p,true),x=>x*SCALE/16000),raw=new Int8Array(bytes(d.n).buffer),n=new Float32Array(raw.length),i=words(d.i,false),g=new T.BufferGeometry();
 for(let k=0;k<raw.length;k+=3){const l=Math.hypot(raw[k],raw[k+1],raw[k+2])||1;n[k]=raw[k]/l;n[k+1]=raw[k+1]/l;n[k+2]=raw[k+2]/l;}
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(new T.BufferAttribute(i,1));
 if(colors){const b=bytes(d.c),c=new Float32Array(b.length);for(let i=0;i<b.length;i++){const u=b[i]/255;c[i]=u<=.04045?u/12.92:((u+.055)/1.055)**2.4;}g.setAttribute('color',new T.BufferAttribute(c,3));}
 if(d.m){const close=words(d.m,true);g.morphAttributes.position=[new T.BufferAttribute(Float32Array.from(close,x=>x*SCALE/16000),3)];g.morphTargetsRelative=false;}
 g.computeBoundingSphere();return g;
}
export function attachCompanionV3(T,root,chassis,glow,defensive,name){
 const art=companionV3Meshes[defensive?1:0],meshes=[],materials=[];
 const mat=(params)=>{const m=new T.MeshStandardMaterial(params);materials.push(m);return m;};
 const metal=mat({color:0xffffff,vertexColors:true,metalness:.84,roughness:.27});
 const matte=mat({color:0xffffff,vertexColors:true,metalness:.30,roughness:.42});
 // Keep the new underside and optical perimeter in the native animated glow batch.
 const light=decode(T,art.light,false);chassis.add(light,glow);light.dispose();
 const add=(kind,m,transparent=false)=>{const mesh=new T.Mesh(decode(T,art[kind],!transparent),m);mesh.name=name+' / V3 '+kind;mesh.castShadow=false;mesh.receiveShadow=false;root.add(mesh);meshes.push(mesh);return mesh;};
 add('metal',metal);add('matte',matte);
 for(const [kind,order] of [['innerGlass',10],['outerGlass',11]]){
  const cfg=art[kind].opts,material=mat({color:cfg.color,metalness:cfg.metalness,roughness:cfg.roughness,transparent:true,opacity:cfg.opacity,depthWrite:false,side:T.DoubleSide});
  const m=add(kind,material,true);m.renderOrder=order;
 }
 const shutter=add('shutter',metal),rotor=add('rotor',metal);
 // Single indexed morph mesh; exact open/closed poses were made and checked in Blender.
 shutter.frustumCulled=false;shutter.renderOrder=12;
 let angle=0,phase=0,blinkAt=4.2,blinkUntil=-1,closure=0;
 function update(dt,{pulse=0,speaking=false,charging=false,flight=false,active=true}={}){
  if(!active||!dt)return;dt=Math.max(0,Math.min(dt,.05));phase+=dt;
  const awake=speaking||pulse>.05;
  if(awake){blinkUntil=-1;blinkAt=phase+3.1;}
  else if(!charging&&phase>=blinkAt){blinkUntil=phase+.15;blinkAt=phase+4.4+.9*Math.sin(phase*1.1);}
  const target=awake?0:charging||phase<blinkUntil?1:0;
  closure+=(target-closure)*(1-Math.exp(-dt*(target?24:29)));
  if(Math.abs(target-closure)<.0008)closure=target;
  shutter.morphTargetInfluences[0]=closure;
  if(flight&&!charging){angle=(angle+dt*15.0)%(Math.PI*2);rotor.rotation.y=angle;}
 }
 function reset(){angle=phase=closure=0;blinkAt=4.2;blinkUntil=-1;shutter.morphTargetInfluences[0]=0;rotor.rotation.y=0;}
 return {meshes,materials,shutter,rotor,update,reset,stats:()=>({shutter:closure,rotor:angle,v3:true})};
}
