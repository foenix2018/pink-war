import {gunzipSync} from './vendor/fflate.module.js';
import {parsePWM,boxUV} from './blender-models.js';
export const WATCH_CONSOLE_ASSET='./assets/m08/models/janus_watch_console.pwm.gz?v=blender-1';
import {planQuayCameras} from './m08-quay-cameras.js?v=2';

const channels=['TOUR EST','TOUR SUD','AIRE DE TRI','RETOUR SUD','GUÉRITES'];
export const watchConsoleScreens=({p:{x,z},Y})=>[
 {type:'plan',x:x+1.694,y:Y+1.136,z:z+.692,width:.806,height:.303},
 {type:'status',x:x+1.694,y:Y+1.136,z:z-.001,width:.439,height:.303},
];

function glassTexture(T,w,h,createCanvas){
 const canvas=createCanvas(w,h);canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas);
 texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=2;
 return {canvas,ctx,texture};
}
function write(c,msg,x,y,size,color='#deebef',font='monospace'){
 c.font=`600 ${size}px ${font}`;c.fillStyle=color;c.fillText(msg,x,y);
}
function displayBase(s,offline){
 const {ctx:c,canvas:{width:w,height:h}}=s,g=c.createLinearGradient(0,0,w,h);
 g.addColorStop(0,offline?'#11191e':'#071e28');g.addColorStop(1,offline?'#0c1014':'#0a111f');
 c.fillStyle=g;c.fillRect(0,0,w,h);
 c.fillStyle=offline?'#252d32':'#123441';c.fillRect(0,0,w,40);
 c.fillStyle=offline?'#a56566':'#64c0cd';c.fillRect(0,39,w,2);
}
function paintPlan(s,offline){
 displayBase(s,offline);const c=s.ctx;
 write(c,'JANUS / PLAN DE SURVEILLANCE',18,26,18,offline?'#b3bfc5':'#b8e4ed');
 const x0=41,z0=53,dx=418,dz=159,x=p=>x0+(p+29)*dx/134,z=p=>z0+(p-45)*dz/62;
 c.lineWidth=1;c.strokeStyle='#20333a';
 for(let i=0;i<12;i++){const X=x0+i*dx/11;c.beginPath();c.moveTo(X,z0);c.lineTo(X,z0+dz);c.stroke();}
 for(let i=0;i<8;i++){const Z=z0+i*dz/7;c.beginPath();c.moveTo(x0,Z);c.lineTo(x0+dx,Z);c.stroke();}
 c.lineWidth=2;c.strokeStyle='#507382';
 c.beginPath();c.moveTo(x(-25),z(99.01));c.lineTo(x(98.94),z(99.01));c.lineTo(x(98.94),z(47));c.stroke();
 c.fillStyle='#132e39';c.fillRect(x(29),z(81),x(61)-x(29),z(92)-z(81));
 c.fillRect(x(7),z(58),x(16)-x(7),z(66)-z(58));
 for(const [i,p] of planQuayCameras().entries()){
  const X=x(p.mount[0]),Z=z(p.mount[2]),u=x(p.at[0]),v=z(p.at[2]),a=Math.atan2(v-Z,u-X);
  if(!offline){c.fillStyle='#418b965c';c.beginPath();c.moveTo(X,Z);c.arc(X,Z,26,a-.39,a+.39);c.closePath();c.fill();}
  c.fillStyle=offline?'#aa6969':'#7bc6c9';c.fillRect(X-4,Z-4,8,8);
  write(c,String(i+1).padStart(2,'0'),X-26,Z-7,13,offline?'#c19898':'#b8dce2');
 }
 write(c,offline?'LIAISON COUPÉE':'05 POINTS DE SURVEILLANCE',18,238,15,offline?'#dca39e':'#6dc8cf');
 s.texture.needsUpdate=true;
}
function paintStatus(s,offline){
 displayBase(s,offline);const c=s.ctx;
 write(c,'ÉTAT DU RÉSEAU',13,26,16,offline?'#b3bfc5':'#b8e4ed');
 for(const [i,name] of channels.entries()){
  const y=68+33*i;
  c.fillStyle=offline?'#382323':'#123343';c.fillRect(11,y-15,234,25);
  c.fillStyle=offline?'#c1857e':'#67caaf';c.fillRect(19,y-6,5,5);
  write(c,String(i+1).padStart(2,'0')+' '+name,33,y,12);
  write(c,offline?'OFF':'OK',210,y,12,offline?'#e4a6a0':'#7fd6b9');
 }
 write(c,offline?'SIGNAL INTERROMPU':'RÉSEAU OPÉRATIONNEL',13,243,12,offline?'#dca39e':'#6dc8cf');
 s.texture.needsUpdate=true;
}

export function mountWatchConsoles(T,root,M,accesses,{low=false,createCanvas=()=>document.createElement('canvas'),fetchImpl=globalThis.fetch}){
 const group=new T.Group();group.name='JANUS / consoles de surveillance';root.add(group);
 const map={plan:glassTexture(T,512,256,createCanvas),status:glassTexture(T,256,256,createCanvas)};
 const screens=Object.fromEntries(Object.entries(map).map(([id,t])=>[id,new T.MeshBasicMaterial({map:t.texture,toneMapped:false,color:0xbbc5c7})]));
 const geometry=new T.PlaneGeometry(1,1);
 let offline=null,updates=0;
 const setOffline=next=>{
  const off=!!next;if(offline===off)return;
  offline=off;paintPlan(map.plan,off);paintStatus(map.status,off);updates++;
 };
 setOffline(false);
 const fallback=new T.Group();fallback.name='Pupitres / secours';
 const fallbackGeo=new T.BoxGeometry(1,1,1);
 group.add(fallback);
 for(const a of accesses){
  const {p:{x,z},Y}=a;
  const P=(m,X,h,Z,w,d,k)=>{
   const mesh=new T.Mesh(fallbackGeo,m);mesh.position.set(x+X,Y+h+d/2,z+Z);mesh.scale.set(w,d,k);fallback.add(mesh);
  };
  P(M.dockSeal,1.76,.014,.501,.447,.753,1.225);
  P(M.watchInterior.liner,1.58,.760,.50,.84,.091,1.456);
  for(const s of watchConsoleScreens(a)){
   P(M.dockRail,1.818,.849,s.z-z,.146,.183,.143);
   P(M.dockSeal,1.739,1.136-s.height/2-.022,s.z-z,.083,s.height+.044,s.width+.057);
   const screen=new T.Mesh(geometry,screens[s.type]);screen.name='JANUS / '+s.type;screen.position.set(s.x,s.y,s.z);screen.rotation.y=-Math.PI/2;screen.scale.set(s.width,s.height,1);group.add(screen);
  }
 }
 const aliases={alloy:M.watchInterior.liner,graphite:M.dockRail,rubber:M.dockSeal,rim:M.eastHDRim,key:M.supHDInset,signal:M.routeCool};
 let model=null,attached=false,disposed=false;
 const ready=typeof fetchImpl!=='function'?Promise.resolve(false):Promise.resolve()
  .then(()=>fetchImpl(WATCH_CONSOLE_ASSET))
  .then(r=>{if(!r.ok)throw Error('Pupitre JANUS '+r.status);return r.arrayBuffer();})
  .then(raw=>{
   if(disposed)return false;
   const bytes=new Uint8Array(raw);
   const data=bytes[0]===31&&bytes[1]===139?gunzipSync(bytes):bytes;
   model=parsePWM(T,data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength));
   if(!model.primitives.length)throw Error('Pupitre JANUS vide');
   const transform=new T.Matrix4();
   for(const p of model.primitives){
    const material=aliases[p.material]||M.dockSeal;
    if(material.map)boxUV(T,p.geometry,material.userData.tile||1.3);
    const mesh=new T.InstancedMesh(p.geometry,material,accesses.length);
    for(const [i,a] of accesses.entries())mesh.setMatrixAt(i,transform.makeTranslation(a.p.x,a.Y,a.p.z));
    mesh.instanceMatrix.needsUpdate=true;mesh.receiveShadow=true;mesh.castShadow=false;
    mesh.name='Blender / Pupitre JANUS / '+p.material;mesh.computeBoundingSphere();group.add(mesh);
   }
   fallback.visible=false;attached=true;return true;
  })
  .catch(error=>{console.warn('JANUS / pupitre simplifié',error);return false;});
 return {setOffline,ready,stats(){return {consoles:accesses.length,displays:accesses.length*2,offline,updates,model:attached?'Blender':'secours',triangles:model?.triangles??0};},
  dispose(){disposed=true;group.removeFromParent();geometry.dispose();fallbackGeo.dispose();for(const p of model?.primitives||[])p.geometry.dispose();for(const m of Object.values(screens))m.dispose();for(const t of Object.values(map))t.texture.dispose();}};
}
