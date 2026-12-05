import {Assembly,matrix} from './geo.js';
import {domesticLine} from './aegis-domestic-lines.js';
import {CLINIC_POSTS} from './aegis-clinic-posts.js';

export function createClinicPostArt(T,{low=false}={}){
 const root=new T.Group();root.name='AEGIS / postes de soins';
 const frame=new Assembly(),owned=[],textures=[],drawings=[],sites=new Map();
 const metal=(color,metalness=.5,roughness=.54)=>{
  const m=new T.MeshStandardMaterial({color,metalness,roughness});owned.push(m);return m;
 };
 const steel=metal(0x899da2),casework=metal(0x365450),gasket=metal(0x1c2a2a,.15,.78),warm=metal(0xbb9862,.35);
 const box=(m,s,p,r=.011,rx=0)=>frame.box(m,s,p,[rx,0,0],r,false);
 const rod=(m,a,b,r)=>frame.limb(m,a,b,r,r,false);
 const pin=(m,x,y,z,r,h)=>{const g=new T.CylinderGeometry(r*.94,r,h,low?8:12);frame.add(g,m,matrix([x,y,z],[Math.PI/2,0,0]),false);g.dispose();};
 let lightTexture=null;
 if(globalThis.document){
  const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d');
  if(ctx){const g=ctx.createRadialGradient(32,32,1,32,32,31);g.addColorStop(0,'rgba(250,237,196,.78)');g.addColorStop(.42,'rgba(252,236,198,.42)');g.addColorStop(1,'rgba(252,236,198,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);lightTexture=new T.CanvasTexture(c);textures.push(lightTexture);}
 }
 const wash=new T.MeshBasicMaterial({map:lightTexture,color:0xffe6bc,transparent:true,opacity:.27,depthWrite:false,toneMapped:false});
 owned.push(wash);
 for(const post of CLINIC_POSTS){
  const {x,y,z}=post.mount,at=(a,b,c)=>[x+a,y+b,z+c];
  // Two brackets tie the instrument to the existing bed frame.
  for(const a of [-.242,.242]){
   box(steel,[.129,.263,.102],at(a,-.194,-.068),.012);
   rod(gasket,at(a,-.247,-.162),at(a,-.059,-.069),.027);
   for(const b of [-.26,-.135])pin(warm,...at(a,b,-.013),.018,.022);
  }
  box(casework,[.653,.252,.131],at(0,.01,0),.030,-.11);
  box(steel,[.568,.178,.047],at(0,.031,.073),.017,-.11);
  box(gasket,[.497,.128,.018],at(0,.039,.101),.006,-.11);
  for(const a of [-.284,.284])pin(steel,...at(a,-.007,.082),.016,.025);
  for(const a of [-.16,.16]){box(gasket,[.166,.053,.041],at(a,-.086,.072),.007);pin(a<0?warm:steel,...at(a,-.086,.108),.031,.020);}
  const cable=domesticLine(T,[at(-.285,-.029,-.083),at(-.329,-.208,-.139),at(-.316,-.307,-.265),at(-.294,-.321,-.514)],.014,{low,bellows:3});
  frame.add(cable,gasket,null,false);cable.dispose();
  const badge=new T.Group();badge.name='AEGIS / panneau '+post.n;badge.userData.clinicTerminal=post.id;root.add(badge);
  const lens=new T.MeshBasicMaterial({color:0xe9f9e9,toneMapped:false});owned.push(lens);
  const lamp=new T.Mesh(new T.CylinderGeometry(.148,.148,.019,low?12:18),lens);
  lamp.name='AEGIS / liseuse '+post.n;lamp.position.set(post.bed.x+.08,2.38,-9.79);root.add(lamp);drawings.push(lamp);
  const spot=new T.Mesh(new T.PlaneGeometry(.92,1.30),wash);
  spot.name='AEGIS / halo du lit '+post.n;spot.rotation.x=-Math.PI/2;spot.position.set(post.bed.x,.754,-8.51);root.add(spot);drawings.push(spot);
  const diodeMat=new T.MeshBasicMaterial({color:0xd9cf8a,toneMapped:false});owned.push(diodeMat);
  const diode=new T.Mesh(new T.BoxGeometry(.061,.019,.016),diodeMat);
  diode.position.set(...at(-.268,-.093,.110));badge.add(diode);drawings.push(diode);
  let texture=null,ctx=null;
  if(globalThis.document){
   const c=document.createElement('canvas');c.width=448;c.height=116;ctx=c.getContext('2d');
   if(ctx){
    texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;textures.push(texture);
    const m=new T.MeshBasicMaterial({map:texture,toneMapped:false});owned.push(m);
    const screen=new T.Mesh(new T.PlaneGeometry(.481,.123),m);
    screen.position.set(...at(0,.039,.113));screen.rotation.x=-.11;badge.add(screen);drawings.push(screen);
   }
  }
  sites.set(post.id,{post,lens,spot,texture,ctx,diodeMat});
 }
 const meshes=frame.build(root);for(const q of frame.items)q.geometry.dispose();
 function update(state){
  const site=sites.get(state.id);if(!site)return;
  const {post,lens,spot,ctx,texture,diodeMat}=site;
  lens.color.setHex(state.lamp?0xfef5ce:0x313d40);spot.visible=state.lamp;
  diodeMat.color.setHex(state.lamp?0xebd288:0x52636c);
  if(!ctx)return;
  const r=state.reading;ctx.fillStyle='#061d24';ctx.fillRect(0,0,448,116);
  ctx.strokeStyle='#416e6b';ctx.lineWidth=2;ctx.strokeRect(4,4,440,108);
  ctx.font='bold 22px monospace';ctx.fillStyle='#8fe1d1';ctx.fillText('AEGIS · SOINS '+post.n,15,34);
  ctx.font='bold 22px monospace';ctx.fillStyle='#e2f6f2';
  ctx.fillText(r?r.hero+'   SANTÉ '+r.health+'   BOUCL. '+r.shield:'CAPTEUR EN VEILLE',15,72);
  ctx.fillStyle=state.lamp?'#f2d89e':'#8dabb0';ctx.font='bold 15px monospace';
  ctx.fillText(state.lamp?'LISEUSE ACTIVE':'LISEUSE ÉTEINTE',15,98);texture.needsUpdate=true;
 }
 for(const id of sites.keys())update({id,lamp:true,reading:null});
 return {root,update,stats:()=>({posts:sites.size,staticBatches:meshes.length,extraLights:0,triangles:meshes.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0)}),
  dispose(){root.removeFromParent();[...meshes,...drawings].forEach(m=>m.geometry.dispose());owned.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());}};
}
