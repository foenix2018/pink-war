import {Assembly} from './geo.js';
// Physical mission affordances. No visible floor circles. The existing mission ID,
// position, interaction radius and F/touch input remain authoritative.
const FACTIONS={
 AEGIS:{shell:0x566c59,trim:0x9ab4a2,label:'#91b3a3'},
 HELIX:{shell:0x424d61,trim:0x7e9cb6,label:'#92c1dd'},
 JANUS:{shell:0x4f3e56,trim:0xb46592,label:'#d190b5'},
 ORDRE:{shell:0x384552,trim:0x9c3e41,label:'#b85e60'},
};
const TITLES={activation:'Commande',valve:'Vanne',breaker:'Alimentation',access:'Contrôle d’accès',radio:'Radio',defense:'Poste tactique',checkpoint:'Borne de parcours',supply:'Ravitaillement',resonance:'Résonance',data:'Données',recharge:'Recharge',extraction:'Évacuation',waypoint:'Pupitre'};
export function objectiveKind(it){
 const id=String(it.id||'').toLowerCase(),s=(id+' '+(it.label||'')).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 if(it.log)return 'data';
 if(/synchron|resonance|sacrifice|ancrage.*(gab|car)|separation|pod-[abcd]/.test(s))return 'resonance';
 if(/recharg|brancher.*(gab|car)/.test(s))return 'recharge';
 if(/vanne|treuil|pression|hydraul/.test(s))return 'valve';
 if(/ecouter.*(signal|radio)|transmet|diffus|radio|liaison|appel|relais public/.test(s))return 'radio';
 if(/alimentation|disj|gen-|energie|couper|isol|purge|stabil|regulat|reacteur|relais/.test(s))return 'breaker';
 if(/badge|scanner|scan|sas|porte|ouvr|deverrou|acces|gate|lift|passage/.test(s))return 'access';
 if(/arena|wave|defen|repouss|neutralis|combat|tenir|assaut|securis|proteg|vaincre|sentinelle|breche/.test(s))return 'defense';
 if(/intel|doc-|carnet|registre|archive|preuve|donnee|souvenir|memoire|lire|temoignage|cartograph|signature/.test(s))return 'data';
 if(/extract|evac|heliport|embarquer|vtol/.test(s))return 'extraction';
 if(/secour|civil|resistant|rassemblement|signal/.test(s))return 'radio';
 if(/rejoindre|atteindre|entrer|traverser|franchir|bridge|arrival/.test(s))return 'checkpoint';
 if(/ressource|ravitail|recuperer/.test(s))return 'supply';
 if(/protocole|noyau|pink/.test(s))return 'resonance';
 if(/activ|declench|actionn|interrupteur|appuyer/.test(s))return 'activation';
 return 'waypoint';
}
export function objectiveFaction(it,chapter=0){
 const s=String(it.label||'').toLowerCase();
 if(/aegis|résistan|civil|refuge|abri|évacu|secours/.test(s))return 'AEGIS';
 if(/janus/.test(s))return 'JANUS';
 if(/helix/.test(s))return 'HELIX';
 if(/ordre/.test(s))return 'ORDRE';
 return [4,8,9,10,13,14,15,18].includes(chapter)?'HELIX':[6,19].includes(chapter)?'ORDRE':'AEGIS';
}
export function createObjectiveStation(T,parent,it,{low=false,local=false,y=it.y||0,archive=false,chapter=0}={}){
 const root=new T.Group();root.name='Objectif physique / '+it.id;root.userData.objectiveId=it.id;
 root.userData.kind=objectiveKind(it);root.userData.faction=objectiveFaction(it,chapter);root.position.set(local?0:it.x,local?0:y,local?0:it.z);if(Number.isFinite(it.yaw))root.rotation.y=it.yaw;if(archive)root.scale.set(1.15,.80,1.1);parent.add(root);
 const kind=root.userData.kind,faction=root.userData.faction,palette=FACTIONS[faction];
 const metal=new T.MeshStandardMaterial({color:0x687986,roughness:.62,metalness:.68}),dark=new T.MeshStandardMaterial({color:0x202a32,roughness:.78,metalness:.35}),coat=new T.MeshStandardMaterial({color:kind==='breaker'||kind==='valve'?0x847034:palette.shell,roughness:.68,metalness:.45}),status=new T.MeshBasicMaterial({color:0x526275,toneMapped:false});
 const accent=new T.MeshStandardMaterial({color:palette.trim,metalness:.38,roughness:.63});
 const add=(geo,mat,x,y,z,rx=0,ry=0,rz=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.receiveShadow=true;m.castShadow=false;root.add(m);return m;};
 const box=(m,w,h,d,x,y,z,rx=0)=>add(new T.BoxGeometry(w,h,d),m,x,y,z,rx);
 const cyl=(m,r,h,x,y,z,rx=0)=>add(new T.CylinderGeometry(r,r,h,low?8:12),m,x,y,z,rx);
 const ring=(m,r,t,x,y,z)=>add(new T.TorusGeometry(r,t,5,low?12:20),m,x,y,z);
 // Small pedestal / anchor, two structural uprights, service enclosure with chamfered outline.
 box(metal,.53,.075,.45,0,.038,0);
 for(const x of [-.15,.15]){cyl(metal,.042,.82,x,.45,-.06);box(dark,.10,.045,.14,x,.10,-.06);box(accent,.06,.22,.075,x,.30,-.06);box(metal,.046,.53,.046,x,.38,.085,-.34);}
 box(dark,.32,.075,.12,0,.23,-.12);box(metal,.22,.12,.075,0,.79,-.12);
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
 }else if(kind==='activation'){
  box(metal,.31,.25,.07,0,1.15,.16);
  for(const x of [-.135,.135])box(accent,.035,.22,.16,x,1.15,.225);
  cyl(dark,.076,.075,0,1.15,.234,Math.PI/2);
  cyl(status,.053,.032,0,1.15,.280,Math.PI/2);
 }else if(kind==='extraction'){
  cyl(metal,.034,.55,.19,1.62,-.04);
  box(dark,.32,.12,.18,.19,1.90,-.04);
  box(status,.25,.049,.018,.19,1.90,.06);
  box(metal,.33,.18,.09,0,1.15,.19);
  for(const x of [-.12,.12])box(accent,.065,.12,.06,x,1.15,.25);
  box(dark,.39,.23,.26,0,.60,.04);
 }else if(kind==='recharge'){
  box(dark,.42,.31,.33,0,.56,.02);
  for(const x of [-.105,.105]){
   cyl(metal,.073,.05,x,1.15,.18,Math.PI/2);
   cyl(status,.033,.035,x,1.15,.227,Math.PI/2);
   cyl(dark,.018,.44,x,.38,.18);
  }
  box(accent,.32,.06,.12,0,.86,.15);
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
  if(ctx){ctx.fillStyle='#18252d';ctx.fillRect(0,0,512,128);ctx.strokeStyle=palette.label;ctx.lineWidth=5;ctx.strokeRect(4,4,504,120);ctx.fillStyle='#d8e5e9';ctx.font='bold 25px sans-serif';ctx.fillText(faction+' / '+TITLES[kind].toUpperCase()+' '+(it.number||''),14,34);ctx.font='bold 24px sans-serif';const words=String(it.label||it.title||it.id).toUpperCase().split(' ');let line='',row=0;for(const w of words){if(ctx.measureText(line+' '+w).width>484&&line){ctx.fillText(line,14,66+row++*28);line=w;if(row>1)break;}else line+=(line?' ':'')+w;}if(row<2)ctx.fillText(line,14,66+row*28);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;add(new T.PlaneGeometry(.49,.123),new T.MeshBasicMaterial({map,toneMapped:false}),0,1.448,.124);}
 }
 // Merge static components by material; only the actual status lamp remains independent.
 const assembly=new Assembly();
 for(const m of [...root.children]){if(m===lamp||m.material?.map)continue;m.updateMatrix();assembly.add(m.geometry,m.material,m.matrix,false);root.remove(m);m.geometry.dispose();}
 assembly.build(root,{name:'Objectif / assemblage PBR',userData:{visualOnly:true}});
 for(const part of assembly.items)part.geometry.dispose();assembly.items.length=0;
 return {root,lamp,setState(done,active){status.color.setHex(done?0x65e9a1:active?0xffc65b:0x46535e);}};
}
