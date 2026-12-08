import {paintPhysicalSign} from './world-info-panel.js';
import {Assembly} from './geo.js';
// Physical mission affordances. No visible floor circles. The existing mission ID,
// position, interaction radius and F/touch input remain authoritative.
export function objectiveKind(it){
 const id=String(it.id||'').toLowerCase(),s=(id+' '+(it.label||'')).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 if(it.fieldMode==='item')return 'supply';
 if(it.fieldMode==='document'||it.log)return 'data';
 if(it.fieldMode==='approach')return 'checkpoint';
 if(/synchron|resonance|sacrifice|ancrage.*(gab|car)|separation|pod-[abcd]/.test(s))return 'resonance';
 if(/vanne|treuil|pression|hydraul/.test(s))return 'valve';
 if(/ecouter.*(signal|radio)|transmet|diffus|radio|liaison|appel|relais public/.test(s))return 'radio';
 if(/alimentation|disj|gen-|energie|couper|isol|purge|stabil|regulat|reacteur|relais/.test(s))return 'breaker';
 if(/badge|scanner|scan|sas|porte|ouvr|deverrou|acces|gate|lift|passage/.test(s))return 'access';
 if(/arena|wave|defen|repouss|neutralis|combat|tenir|assaut|securis|proteg|vaincre|sentinelle|breche/.test(s))return 'defense';
 if(/intel|doc-|carnet|registre|archive|preuve|donnee|souvenir|memoire|lire|temoignage|cartograph|signature/.test(s))return 'data';
 if(/extract|evac|aegis|secour|civil|resistant|rassemblement|signal|refuge|abri/.test(s))return 'radio';
 if(/rejoindre|atteindre|entrer|traverser|franchir|bridge|arrival/.test(s))return 'checkpoint';
 if(/ressource|ravitail|recuperer/.test(s))return 'supply';
 if(/protocole|noyau|pink/.test(s))return 'resonance';
 return 'waypoint';
}
export function objectiveFaction(it,chapter=0){
 const s=String(it.label||'').toLowerCase();
 if(/aegis|résistan|civil|refuge|abri|évacu|secours/.test(s))return 'AEGIS';
 if(/helix|janus/.test(s))return 'HELIX';
 if(/ordre/.test(s))return 'ORDRE';
 return [4,8,9,10,13,14,15,18].includes(chapter)?'HELIX':[6,19].includes(chapter)?'ORDRE':'AEGIS';
}
// A dossier or crate on a side stand, never a keypad pretending to be loot.
function createFieldObject(T,root,it){
 const isItem=it.fieldMode==='item',material=(color,roughness=.84,metalness=.06)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const dark=material(0x303a3e,.66,.48),edge=material(0x687579,.65,.34),payload=material(isItem?0x607354:0x9a784e),paper=material(0xdacbaf);
 const a=new Assembly(),object=new Assembly(),payloadRoot=new T.Group();payloadRoot.name=isItem?'Objet à prendre':'Document à lire';root.add(payloadRoot);
 const box=(parts,m,w,h,d,x,y,z)=> {const geometry=new T.BoxGeometry(w,h,d);parts.add(geometry,m,new T.Matrix4().makeTranslation(x,y,z),false);geometry.dispose();};
 const surface=it.mount?1.12:1.04;
 if(!it.mount){
  for(const x of [-.244,.244])for(const z of [-.235,.235])box(a,dark,.047,.97,.046,x,.49,z);
  for(const x of [-.245,.245])box(a,dark,.043,.043,.49,x,.25,0);
 }else box(a,dark,.47,.41,.09,0,1.14,-.12);
 box(a,edge,.60,.093,.55,0,surface-.046,0);
 if(it.fieldForm==='badge'||it.fieldForm==='key'){
  const badge=it.fieldForm==='badge';
  box(object,edge,badge?.128:.171,.014,badge?.188:.045,0,surface+.018,0);
  box(object,paper,badge?.105:.052,.004,badge?.153:.057,.001,surface+.027,.002);
  box(object,dark,badge?.086:.028,.003,badge?.026:.069,.001,surface+.030,.061);
 }else if(it.fieldForm==='hydraulic'){
  const cyl=(mat,rad,len,x)=>{
   const geometry=new T.CylinderGeometry(rad,rad,len,10);
   geometry.rotateZ(Math.PI/2);object.add(geometry,mat,new T.Matrix4().makeTranslation(x,surface+.115,0),false);geometry.dispose();
  };
  box(object,dark,.49,.055,.23,.012,surface+.029,0);cyl(payload,.080,.31,-.066);
  cyl(edge,.079,.055,-.228);cyl(edge,.039,.18,.163);cyl(dark,.062,.047,.263);
 }else if(it.fieldForm==='cells'){
  box(object,dark,.50,.056,.29,0,surface+.031,0);
  for(const x of [-.143,0,.143]){
   box(object,payload,.122,.215,.218,x,surface+.16,0);
   box(object,edge,.10,.045,.18,x,surface+.29,0);
   box(object,paper,.023,.025,.048,x,surface+.315,.024);
  }
 }else if(isItem){
  box(object,payload,.44,.177,.34,0,surface+.091,0);
  box(object,edge,.455,.046,.355,0,surface+.196,0);
  for(const x of [-.133,.133])box(object,edge,.049,.051,.035,x,surface+.153,.188);
  for(const x of [-.071,.071])box(object,dark,.026,.057,.032,x,surface+.244,.008);
  box(object,dark,.16,.026,.035,0,surface+.269,.008);
  if(it.fieldForm==='medical'){
   const red=material(0x9e413d);box(object,paper,.099,.071,.003,0,surface+.125,.174);
   box(object,red,.067,.017,.004,0,surface+.125,.177);box(object,red,.017,.052,.004,0,surface+.125,.177);
  }
 }else{
  box(object,payload,.382,.025,.296,0,surface+.015,0);
  box(object,paper,.311,.015,.250,-.011,surface+.036,-.006);
  for(let i=0;i<5;i++)box(object,dark,.20-i*.014,.0025,.005,-.032,surface+.044,-.068+i*.034);
  box(object,edge,.074,.025,.035,-.01,surface+.047,-.125);
 }
 a.build(root,{name:'Support de terrain'});
 object.build(payloadRoot,{name:isItem?'Mallette fermée':'Dossier papier'});
 for(const p of [...a.items,...object.items])p.geometry.dispose();
 root.userData.visualOnly=true;
 return {root,lamp:null,setState(done){if(isItem)payloadRoot.visible=!done;}};
}
export function createObjectiveStation(T,parent,it,{low=false,local=false,y=it.y||0,archive=false,chapter=0}={}){
 const root=new T.Group();root.name='Objectif physique / '+it.id;root.userData.objectiveId=it.id;
 if(it.fieldMode==='approach'){if(!local)root.position.set(it.x,y,it.z);parent.add(root);return {root,lamp:null,setState(){}};}
 root.userData.kind=it.mount&&it.kind?it.kind:objectiveKind(it);root.userData.faction=objectiveFaction(it,chapter);root.position.set(local?0:it.x,local?0:y,local?0:it.z);if(Number.isFinite(it.yaw))root.rotation.y=it.yaw;if(archive)root.scale.set(1.15,.80,1.1);parent.add(root);
 if(it.fieldMode==='document'||it.fieldMode==='item')return createFieldObject(T,root,it);
 const kind=root.userData.kind,faction=root.userData.faction,metal=new T.MeshStandardMaterial({color:0x687986,roughness:.62,metalness:.68}),dark=new T.MeshStandardMaterial({color:0x202a32,roughness:.78,metalness:.35}),coat=new T.MeshStandardMaterial({color:kind==='breaker'||kind==='valve'?0x847034:faction==='AEGIS'?0x566c59:faction==='HELIX'?0x514660:0x384552,roughness:.68,metalness:.45}),status=new T.MeshBasicMaterial({color:0x526275,toneMapped:false});
 const accent=new T.MeshStandardMaterial({color:faction==='AEGIS'?0x9ab4a2:faction==='HELIX'?0xb54d88:0x9c3e41,metalness:.38,roughness:.63});
 const add=(geo,mat,x,y,z,rx=0,ry=0,rz=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.receiveShadow=true;m.castShadow=false;root.add(m);return m;};
 const box=(m,w,h,d,x,y,z,rx=0)=>add(new T.BoxGeometry(w,h,d),m,x,y,z,rx);
 const cyl=(m,r,h,x,y,z,rx=0)=>add(new T.CylinderGeometry(r,r,h,low?8:12),m,x,y,z,rx);
 const ring=(m,r,t,x,y,z)=>add(new T.TorusGeometry(r,t,5,low?12:20),m,x,y,z);
 // The compact version bolts to real switchgear. No pedestal or floor obstruction.
 if(it.mount){
  box(dark,.64,.54,.32,0,1.15,-.18);
  for(const x of [-.24,.24])for(const y of [.96,1.34])cyl(metal,.029,.035,x,y,.005,Math.PI/2);
 }else{
 box(metal,.53,.075,.45,0,.038,0);
 for(const x of [-.15,.15]){cyl(metal,.042,.82,x,.45,-.06);box(dark,.10,.045,.14,x,.10,-.06);box(accent,.06,.22,.075,x,.30,-.06);const strut=box(metal,.046,.53,.046,x,.38,.085,-.34);}
 box(dark,.32,.075,.12,0,.23,-.12);box(metal,.22,.12,.075,0,.79,-.12);
 }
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
 }else if(kind==='radio'){
  box(metal,.31,.14,.07,0,1.19,.175);
  for(let i=0;i<5;i++)box(dark,.025,.10,.016,-.11+i*.055,1.19,.216);
  cyl(metal,.016,.53,.19,1.62,-.045);cyl(dark,.032,.12,.19,1.42,-.045);
  cyl(coat,.07,.07,-.13,1.04,.18,Math.PI/2);
 }else if(kind==='defense'){
  // Armoured field command: protected display, two angled grips, radio handset and confirmation buttons.
  box(metal,.46,.24,.095,0,1.18,.177);
  box(dark,.36,.15,.03,0,1.19,.237);
  for(const x of [-.20,.20]){box(accent,.055,.28,.09,x,1.19,.24);cyl(metal,.029,.19,x,1.03,.265);}
  box(status,.22,.026,.015,0,1.22,.257);
  for(const x of [-.09,.09])cyl(accent,.044,.032,x,1.04,.234,Math.PI/2);
  cyl(dark,.019,.35,-.23,1.54,-.05);
 }else if(kind==='checkpoint'){
  // An identification and route-confirmation post rather than a painted waypoint.
  box(metal,.39,.22,.07,0,1.19,.18);box(dark,.32,.16,.025,0,1.19,.225);
  box(status,.22,.025,.014,0,1.21,.244);box(accent,.36,.07,.075,0,1.00,.18);
  cyl(metal,.033,.39,.23,1.58,-.04);box(accent,.24,.09,.12,.23,1.76,-.04);
 }else if(kind==='supply'){
  box(dark,.42,.28,.26,0,.58,.06);box(metal,.43,.06,.29,0,.74,.06);
  for(const x of [-.16,.16])box(accent,.04,.26,.03,x,.59,.205);
  box(metal,.18,.12,.08,0,1.16,.20);box(status,.12,.065,.02,0,1.16,.25);
 }else if(kind==='resonance'){
  cyl(metal,.11,.07,0,1.15,.17,Math.PI/2);ring(status,.095,.018,0,1.15,.22);cyl(status,.04,.035,0,1.15,.235,Math.PI/2);
  for(const x of [-.19,.19]){box(accent,.065,.31,.11,x,1.15,.21);cyl(metal,.03,.13,x,1.39,.05);}
  box(dark,.28,.08,.14,0,.92,.19);box(status,.20,.028,.025,0,.94,.27);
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
  if(ctx){
   paintPhysicalSign(ctx,512,128,{title:String(it.label||it.title||it.id).toUpperCase(),subtitle:faction+' / '+kind.toUpperCase(),sector:'',wear:.32});
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;add(new T.PlaneGeometry(.49,.123),new T.MeshStandardMaterial({map,roughness:.72,metalness:.18}),0,1.448,.124);
  }
 }
 // Merge static components by material; only the actual status lamp remains independent.
 const assembly=new Assembly();
 for(const m of [...root.children]){if(m===lamp||m.material?.map)continue;m.updateMatrix();assembly.add(m.geometry,m.material,m.matrix,false);root.remove(m);m.geometry.dispose();}
 assembly.build(root,{name:'Objectif / assemblage PBR',userData:{visualOnly:true}});
 for(const part of assembly.items)part.geometry.dispose();assembly.items.length=0;
 return {root,lamp,setState(done,active){status.color.setHex(done?0x65e9a1:active?0xffc65b:0x46535e);}};
}
