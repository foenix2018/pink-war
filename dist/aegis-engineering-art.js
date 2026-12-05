import {Assembly,matrix} from './geo.js';
import {ENGINEERING_CELLS} from './aegis-engineering-controls.js';

export function createEngineeringArt(T,{low=false}={}){
 const root=new T.Group();root.name='AEGIS / commandes des cellules';
 const a=new Assembly(),materials=[],textures=[],sites=new Map();
 const own=m=>(materials.push(m),m),metal=(color,metalness=.6)=>own(new T.MeshStandardMaterial({color,metalness,roughness:.5}));
 const shell=metal(0x45646d),steel=metal(0x9aabac),seal=metal(0x141d20,.18),lever=metal(0xcb9250,.4);
 // The second circuit controls the existing indicators on the three workbenches.
 const benchSignal=own(new T.MeshBasicMaterial({color:0x74d9f2,toneMapped:false}));
 const benchStrips=new T.InstancedMesh(new T.BoxGeometry(.12,.04,.025),benchSignal,18);
 benchStrips.name='AEGIS / témoins des établis';
 let strip=0;
 for(const x of [14.5,18.5,22.5])for(let i=0;i<6;i++)benchStrips.setMatrixAt(strip++,new T.Matrix4().makeTranslation(x-1+i*.4,1.55,10.53));
 benchStrips.instanceMatrix.needsUpdate=true;benchStrips.computeBoundingSphere();root.add(benchStrips);
 for(const p of ENGINEERING_CELLS){
  const radiator=p.n==='01';
  const {x,y,z}=p.mount,at=(u,v,d)=>[x-d,y+v,z+u];
  const box=(m,s,u,v,d,r=.007)=>a.box(m,[s[2],s[1],s[0]],at(u,v,d),[0,0,0],r,false);
  const pin=(m,u,v,d,r,length)=>{const g=new T.CylinderGeometry(r*.89,r,length,low?8:12);a.add(g,m,matrix(at(u,v,d),[0,0,Math.PI/2]),false);g.dispose();};
  // Two steel saddles overlap the generator cover. Nothing is placed on the floor.
  for(const u of [-.235,.235]){
   box(steel,[.086,.352,.176],u,-.048,-.062,.012);
   for(const v of [-.165,.115])pin(steel,u,v,.041,.016,.018);
  }
  box(shell,[.60,.303,.146],0,0,.043,.031);
  // Distinct fascias: protected flow monitor versus heavy electrical switchgear.
  const fascia=radiator?steel:lever;
  box(fascia,[.533,.150,.042],0,.065,.118,.014);
  box(seal,[.502,.126,.017],0,.065,.141,.009);
  for(const u of [-.278,.278]){
   if(radiator){
    box(steel,[.027,.192,.075],u,.055,.116,.012);
    pin(seal,u,.121,.156,.010,.009);
   }else{
    box(lever,[.042,.203,.060],u,-.011,.111,.008);
    for(const v of [-.077,.057])pin(seal,u,v,.144,.012,.015);
   }
  }
  pin(seal,-.189,-.084,.124,.047,.034);
  pin(seal,.189,-.084,.124,.038,.034);
  pin(steel,.189,-.084,.147,.023,.018);
  if(radiator){
   pin(steel,-.189,-.084,.143,.032,.024);
   box(lever,[.017,.053,.025],-.189,-.084,.154,.005);
  }else{
   box(lever,[.069,.048,.045],-.189,-.084,.124,.010);
   box(seal,[.018,.031,.013],-.166,-.084,.151,.005);
  }
  for(const u of [-.091,-.064,.064,.091])box(steel,[.009,.024,.016],u,-.084,.143,.003);
  // Recessed indicators and small guard over the lower panel edge.
  box(steel,[.352,.027,.040],0,-.135,.098);
  box(seal,[.124,.045,.029],0,-.083,.122);
  const tag=new T.Group();tag.name='AEGIS / cellule '+p.n+' · pupitre';tag.userData.engineeringTerminal=p.id;root.add(tag);
  const signal=own(new T.MeshBasicMaterial({toneMapped:false}));
  const gauge=new T.Mesh(new T.BoxGeometry(.012,.017,.089),signal);gauge.position.set(...at(0,-.083,.143));tag.add(gauge);
  // Pick surface covers the two physical keys as well as the display.
  const touch=new T.Mesh(new T.PlaneGeometry(.59,.29),own(new T.MeshBasicMaterial({visible:false})));
  touch.rotation.y=-Math.PI/2;touch.position.set(...at(0,0,.162));tag.add(touch);
  const lens=new T.Mesh(new T.BoxGeometry(.036,.024,.395),signal);
  lens.position.set(...at(0,-.452,.064));root.add(lens);
  let texture=null,ctx=null;
  if(globalThis.document){
   const c=document.createElement('canvas');c.width=512;c.height=120;ctx=c.getContext('2d');
   if(ctx){
    texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;textures.push(texture);
    const screen=new T.Mesh(new T.PlaneGeometry(.489,.114),own(new T.MeshBasicMaterial({map:texture,toneMapped:false})));
    screen.rotation.y=-Math.PI/2;screen.position.set(...at(0,.065,.152));tag.add(screen);
   }
  }
  sites.set(p.id,{p,signal,ctx,texture});
 }
 const meshes=a.build(root);for(const q of a.items)q.geometry.dispose();a.items.length=0;
 function update(s){
  const site=sites.get(s.id);if(!site)return;
  const {p,signal,ctx,texture}=site;
  const color=s.active?(p.n==='01'?0x74d9f2:0xecbe76):0x434e51;
  signal.color.setHex(color);
  if(p.n==='02')benchSignal.color.setHex(s.active?0x74d9f2:0x253137);
  if(!ctx)return;
  const ink='#'+color.toString(16).padStart(6,'0'),w=512,h=120;
  const line=(points,stroke=ink,width=2)=>{
   ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.beginPath();
   points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
  };
  ctx.fillStyle='#07161d';ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#152a34';ctx.fillRect(0,0,w,30);ctx.fillRect(0,95,w,25);
  ctx.font='700 18px monospace';ctx.fillStyle='#d5e5e9';
  ctx.fillText(p.n==='01'?'01 / CIRCUIT NANO':'02 / DISTRIBUTION',12,22);
  ctx.fillStyle=ink;ctx.fillText(s.active?'SERVICE':'VEILLE',421,22);
  if(p.n==='01'){
   for(let x=14;x<=302;x+=24)line([[x,37],[x,88]],'#19343d',1);
   for(let y=42;y<=86;y+=11)line([[14,y],[302,y]],'#19343d',1);
   line(s.active?[[14,75],[41,75],[59,56],[88,56],[106,68],[138,68],[156,48],[210,48],[226,58],[273,58],[300,51]]:[[14,83],[300,83]],ink,3);
   ctx.font='700 15px monospace';ctx.fillText('CIRCULATION',319,57);
   ctx.fillText(s.active?'EN BOUCLE':'ARRÊT',319,80);
  }else{
   ctx.font='700 15px monospace';
   for(let i=0;i<3;i++){
    const x=172+i*107;
    line([[29,63],[x,63],[x,47]]);
    ctx.strokeStyle=ink;ctx.strokeRect(x-21,34,42,19);
    ctx.fillStyle=ink;ctx.fillText('0'+(i+1),x-10,49);
   }
   ctx.fillRect(22,57,14,12);
   ctx.fillText('CELLULE',16,84);ctx.fillText('ÉTABLIS 01 À 03',298,84);
  }
  ctx.fillStyle='#bdd0d4';ctx.font='700 15px monospace';
  ctx.fillText(s.tested?'CONTRÔLE LOCAL : OK':'AEGIS · INGÉNIERIE',12,113);
  texture.needsUpdate=true;
 }
 for(const p of ENGINEERING_CELLS)update({id:p.id,active:true,tested:false});
 return {root,update,stats:()=>({posts:sites.size,batches:meshes.length,triangles:meshes.reduce((n,m)=>n+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0),extraLights:0}),
  dispose(){root.traverse(o=>{if(o.isMesh)o.geometry.dispose();});for(const m of materials)m.dispose();for(const t of textures)t.dispose();root.clear();root.removeFromParent();}};
}
