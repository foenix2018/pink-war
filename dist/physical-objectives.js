import {Assembly} from './geo.js';
// Physical mission affordances. No visible floor circles. The existing mission ID,
// position, interaction radius and F/touch input remain authoritative.
export function objectiveKind(it){
 const s=(it.id+' '+(it.label||'')).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 if(it.log)return 'data';
 if(/ecouter.*(signal|radio)|transmet|diffus|radio/.test(s))return 'radio';
 if(/intel|doc-|carnet|registre|archive|preuve|donnee|souvenir|memoire|lire|temoignage/.test(s))return 'data';
 if(/vanne|treuil|pression|hydraul/.test(s))return 'valve';
 if(/alimentation|disj|gen-|energie|couper|isol|purge|stabil|regulat|relais|reacteur/.test(s))return 'breaker';
 if(/badge|scanner|scan|sas|porte|ouvr|deverrou|acces|gate|lift|passage/.test(s))return 'access';
 if(/synchron|resonance|sacrifice|protocole|noyau/.test(s))return 'resonance';
 if(/extract|evac|aegis|secour|civil|resistant|rassemblement|signal|radio|transmet|diffus/.test(s))return 'radio';
 if(/arena|wave|defen|repouss|neutralis|combat|tenir|assaut|securis|proteg/.test(s))return 'defense';
 return 'waypoint';
}
export function createObjectiveStation(T,parent,it,{low=false,local=false,y=it.y||0,archive=false}={}){
 const root=new T.Group();root.name='Objectif physique / '+it.id;root.userData.objectiveId=it.id;
 root.userData.kind=objectiveKind(it);root.position.set(local?0:it.x,local?0:y,local?0:it.z);if(Number.isFinite(it.yaw))root.rotation.y=it.yaw;if(archive)root.scale.set(1.15,.80,1.1);parent.add(root);
 const kind=root.userData.kind,metal=new T.MeshStandardMaterial({color:0x687986,roughness:.62,metalness:.68}),dark=new T.MeshStandardMaterial({color:0x202a32,roughness:.78,metalness:.35}),coat=new T.MeshStandardMaterial({color:kind==='breaker'||kind==='valve'?0x847034:kind==='radio'?0x566c59:0x465a70,roughness:.68,metalness:.45}),status=new T.MeshBasicMaterial({color:0x526275,toneMapped:false});
 const add=(geo,mat,x,y,z,rx=0,ry=0,rz=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.receiveShadow=true;m.castShadow=false;root.add(m);return m;};
 const box=(m,w,h,d,x,y,z,rx=0)=>add(new T.BoxGeometry(w,h,d),m,x,y,z,rx);
 const cyl=(m,r,h,x,y,z,rx=0)=>add(new T.CylinderGeometry(r,r,h,low?8:12),m,x,y,z,rx);
 const ring=(m,r,t,x,y,z)=>add(new T.TorusGeometry(r,t,5,low?12:20),m,x,y,z);
 // Small pedestal / anchor, two structural uprights, service enclosure with chamfered outline.
 box(metal,.53,.075,.45,0,.038,0);
 for(const x of [-.15,.15]){cyl(metal,.042,.82,x,.45,-.06);box(dark,.10,.045,.14,x,.10,-.06);}
 const shape=new T.Shape();for(const [i,p] of [[-.27,-.23],[.22,-.23],[.29,-.16],[.29,.17],[.21,.25],[-.21,.25],[-.29,.17],[-.29,-.16]].entries()){if(i)shape.lineTo(...p);else shape.moveTo(...p);}shape.closePath();
 const shell=new T.ExtrudeGeometry(shape,{depth:.22,steps:1,bevelEnabled:false});add(shell,coat,0,1.13,-.11);
 box(dark,.47,.35,.035,0,1.13,.125);
 for(const x of [-.22,.22])for(const y of [.95,1.31])cyl(metal,.021,.025,x,y,.149,Math.PI/2);
 let lamp;
 if(kind==='valve'){
  cyl(metal,.075,.16,0,1.12,.19,Math.PI/2);ring(coat,.17,.028,0,1.12,.29);
  for(let i=0;i<3;i++){const a=i*Math.PI/3;const spoke=box(metal,.025,.31,.028,0,1.12,.29);spoke.rotation.z=a;}
 }else if(kind==='breaker'){
  box(metal,.25,.12,.08,0,1.18,.19);const lever=box(dark,.075,.19,.085,0,1.10,.245);lever.rotation.x=-.32;
  for(const x of [-.12,.12])cyl(coat,.04,.04,x,1.02,.18,Math.PI/2);
 }else if(kind==='access'){
  box(metal,.20,.23,.05,-.10,1.14,.16);box(dark,.15,.04,.02,-.10,1.14,.193);
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)box(metal,.035,.024,.025,.05+i*.052,1.07+j*.047,.175);
 }else if(kind==='radio'||kind==='defense'){
  box(metal,.31,.14,.07,0,1.19,.175);
  for(let i=0;i<5;i++)box(dark,.025,.10,.016,-.11+i*.055,1.19,.216);
  cyl(metal,.016,.53,.19,1.62,-.045);cyl(dark,.032,.12,.19,1.42,-.045);
  cyl(coat,.07,.07,-.13,1.04,.18,Math.PI/2);
 }else if(kind==='resonance'){
  cyl(metal,.11,.07,0,1.15,.17,Math.PI/2);ring(status,.095,.018,0,1.15,.22);cyl(status,.04,.035,0,1.15,.235,Math.PI/2);
 }else if(kind==='data'){
  // Angled rugged terminal, document cartridge and separate keypad.
  const sh=new T.Shape();sh.moveTo(-.21,-.07);sh.lineTo(.21,-.07);sh.lineTo(.18,.21);sh.lineTo(-.18,.21);sh.closePath();
  add(new T.ExtrudeGeometry(sh,{depth:.045,bevelEnabled:false}),metal,0,1.15,.17,-.20);
  box(dark,.32,.20,.018,0,1.21,.222,-.20);
  for(let j=0;j<4;j++)box(status,.24-j*.033,.010,.012,-.015,1.28-j*.032,.241,-.20);
  for(let i=0;i<4;i++)for(let j=0;j<2;j++)box(metal,.051,.021,.030,-.12+i*.078,1.015+j*.031,.194);
  box(dark,.15,.052,.06,0,.91,.15);box(metal,.11,.045,.05,.008,.91,.19);
 }else{
  box(metal,.38,.24,.04,0,1.18,.16);box(dark,.33,.19,.022,0,1.18,.19);
  for(let j=0;j<3;j++)box(status,.20-j*.035,.014,.009,-.02,1.22-j*.044,.205);
  for(let j=0;j<4;j++)box(metal,.05,.035,.035,-.12+j*.08,.99,.18);
 }
 lamp=cyl(status,.044,.035,.195,1.34,.145,Math.PI/2);box(metal,.52,.14,.085,0,1.448,.078);lamp.name='Voyant objectif / '+it.id;
 root.userData.statusLamp=lamp;root.userData.visualOnly=true;
 // Label is a physical plate, with no floating HUD. Canvas is optional for node tests.
 if(typeof document!=='undefined'){
  const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');
  if(ctx){ctx.fillStyle='#18252d';ctx.fillRect(0,0,512,128);ctx.strokeStyle='#91a3ae';ctx.lineWidth=5;ctx.strokeRect(4,4,504,120);ctx.fillStyle='#d8e5e9';ctx.font='bold 25px sans-serif';ctx.fillText(kind.toUpperCase()+' / '+(it.number||''),14,34);ctx.font='bold 24px sans-serif';const words=String(it.label||it.title||it.id).toUpperCase().split(' ');let line='',row=0;for(const w of words){if(ctx.measureText(line+' '+w).width>484&&line){ctx.fillText(line,14,66+row++*28);line=w;if(row>1)break;}else line+=(line?' ':'')+w;}if(row<2)ctx.fillText(line,14,66+row*28);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;add(new T.PlaneGeometry(.49,.123),new T.MeshBasicMaterial({map,toneMapped:false}),0,1.448,.124);}
 }
 // Merge static components by material; only the actual status lamp remains independent.
 const assembly=new Assembly();
 for(const m of [...root.children]){if(m===lamp||m.material?.map)continue;m.updateMatrix();assembly.add(m.geometry,m.material,m.matrix,false);root.remove(m);m.geometry.dispose();}
 assembly.build(root,{name:'Objectif / assemblage PBR',userData:{visualOnly:true}});
 for(const part of assembly.items)part.geometry.dispose();assembly.items.length=0;
 return {root,lamp,setState(done,active){status.color.setHex(done?0x65e9a1:active?0xffc65b:0x46535e);}};
}
