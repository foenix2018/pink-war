// One visual language for operational computers, with a different layout for
// each job. Textures are generated locally, cached, and never redrawn per frame.
const cache=new WeakMap(),atlases=new WeakMap();
const profiles={
 adminWatch:['ORDRE / ADMINISTRATION','SURVEILLANCE LOCALE',['Sas','Archives','Recherche'],'survey'],
 transfer:['UNITÉ B1','TRANSFERT NEURAL',['Collecteur','Isolation','Retour'],'neural'],
 lab:['BIO-LAB / PINK','ANALYSE NEURALE',['Canal A','Canal B','Référence'],'neural'],
 pinkArchive:['ARCHIVES PINK','INDEX DE CONSULTATION',['Registres','Transferts','Secours'],'archive'],
 data:['TERMINAL','ARCHIVES LOCALES',['Index','Registre','Console'],'archive'],
 defense:['TERMINAL TACTIQUE','LIAISON SECTEUR',['Canal A','Canal B','Relais'],'survey'],
 checkpoint:['POSTE D’ACCÈS','IDENTIFICATION',['Lecteur','Registre','Secteur'],'survey'],
 console:['CONSOLE','INTERFACE LOCALE',['Module A','Module B','Entrées'],'network'],
 medical:['AEGIS / INFIRMERIE','BIOMÉTRIE',['Saturation','Pouls','Capteurs'],'neural'],
 relay:['HELIX / MAINTENANCE','SYNCHRONISATION',['Entrée','Sortie','Liaison'],'network'],
 watch:['AEGIS 07 / GARDE','VEILLE LOCALE',['Journal de bord','Radio','Accès'],'survey'],
 engines:['AEGIS 07 / GARAGE','ENGINS ET REMISE',['Secours','Incendie','Accès'],'network'],
 workshop:['AEGIS / ATELIER','DIAGNOSTIC NANO',['Laser','Viseur','Canon'],'network'],
 armour:['AEGIS / ARMURERIE','MODULES DE TENUE',['Blindage','Cellule','Interface'],'network'],
 ordre:['ORDRE / CITADELLE','NŒUD D’ARCHIVES',['Flux','Index','Canal local'],'archive'],
 helix:['HELIX / DONNÉES','ARCHIVE DE SERVICE',['Registre','Schéma','Sortie'],'archive'],
 operations:['JANUS / ATELIER','NŒUD DE DONNÉES',['Ouest','Est','Clé locale'],'network'],
 depot:['HELIX / BAS-NIVEAUX','TERMINAL DE RUE',['Transport','Transit','Archives'],'survey'],
 cargo:['HELIX / QUAI','COMMANDE DU CONVOI',['Embarquement','Manifeste','Quai'],'network'],
 accueil:['AEGIS / PLANQUE','SYSTÈMES DU REFUGE',['Alimentation','Ventilation','Accès'],'network'],
 sport:['AEGIS / GYM','ENTRAÎNEMENT',['Force','Mobilité','Endurance'],'neural'],
 gab:['AEGIS / GAB-1','ÉTAT DE L’UNITÉ',['Interface','Protection','Recharge'],'neural'],
 car:['AEGIS / CAR-14','ÉTAT DE L’UNITÉ',['Interface','Énergie','Recharge'],'neural'],
 nox:['NOX-1 / LABORATOIRE','VALIDATION LOCALE',['Parcours','Motorisation','Journal'],'network'],
 terrain:['AEGIS / MANŒUVRE','STATION DE TIR',['Sécurité','Franchissement','Diagnostic'],'survey']
};
export const FURNITURE_SCREEN_TYPES=Object.freeze(['console','medical','relay','lab','data','defense']);

export function paintHardwareInterface(g,w,h,kind='console',options={}){
 const [brand,title,rows,view]=profiles[kind]??profiles.console;
 const bio=['lab','transfer','pinkArchive','gab','car','armour'].includes(kind),warn=['ordre','adminWatch'].includes(kind);
 const palette=options.accent||(bio?'#e79ccf':warn?'#e8aa92':'#8de0e9');
 const X=v=>v*w/512,Y=v=>v*h/256;
 const fill=(x,y,W,H,color)=>{g.fillStyle=color;g.fillRect(X(x),Y(y),X(W),Y(H));};
 const txt=(s,x,y,px,color='#dff6ff',max=462,bold=false)=>{
  g.fillStyle=color;g.font=(bold?'bold ':'')+Math.max(7,px*Math.min(w/512,h/235))+'px sans-serif';
  g.fillText(s,X(x),Y(y),X(max));
 };
 const path=(pts,color,size=1.35)=>{
  g.strokeStyle=color;g.lineWidth=Math.max(.6,size*w/512);g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.stroke();
 };
 fill(0,0,512,256,bio?'#111628':warn?'#171822':'#0b1724');
 fill(0,0,512,5,'#294257');fill(18,5,92,2,palette);
 fill(322,45,171,154,bio?'#191d38':'#122636');
 for(let x=14;x<512;x+=13)for(let y=10;y<256;y+=16)fill(x,y,.8,.8,'#46738b48');
 txt(options.brand||brand,19,30,15,palette,460,true);
 txt(options.title||title,18,77,29,'#e5f7ff',288,true);
 path([[19,92],[297,92]],'#4d789488');path([[19,92],[84,92]],palette,2);
 const items=options.rows||rows;
 items.slice(0,3).forEach((label,i)=>{
  const y=115+i*29;
  fill(19,y-5,4,10,i===2?'#deac80':palette);
  txt(label,31,y+4,15,'#afc6d8',256);
  fill(24,y+12,143+i*24,1,'#36516b');
 });
 const cx=407,cy=124;
 if(view==='neural'||view==='archive'){
  for(const [j,r] of [65,48,31].entries()){
   const pts=Array.from({length:33},(_,i)=>[cx+r*Math.cos(i*Math.PI/16),cy+r*.75*Math.sin(i*Math.PI/16)]);
   path(pts,j===1?palette:'#6386a488',j===1?1.8:1);
  }
  path([[cx-16,cy],[cx,cy-20],[cx+16,cy],[cx,cy+20],[cx-16,cy]],palette,1.8);
  path([[cx-53,cy],[cx+53,cy]],'#99cede59');
 }else{
  for(let i=0;i<6;i++)path([[333+i*29,75],[333+i*29,176]],'#52839b51');
  for(let i=0;i<4;i++)path([[331,77+i*31],[485,77+i*31]],'#52839b51');
  const pts=Array.from({length:28},(_,i)=>{
   const x=334+i*5.4,v=Math.sin(i*.48)*9+Math.sin(i*.25)*14-17*Math.cos(i*.8)*Math.exp(-((i-16)**2)/20);
   return [x,125+v];
  });
  path(pts,palette,2.4);
  if(view==='survey'){fill(357,110,4,4,palette);fill(452,132,5,5,'#efb381');}
 }
 path([[19,209],[493,209]],'#3c617b');path([[406,209],[493,209]],palette,1.5);
 txt(options.footer??'INTERFACE LOCALE',20,235,14,'#adc6da',455,true);
}
export function hardwareDisplay(T,kind='console'){
 if(typeof document==='undefined')return null;
 let configs=cache.get(T);
 if(!configs){configs=new Map();cache.set(T,configs);}
 if(configs.has(kind))return configs.get(kind);
 const c=document.createElement('canvas');c.width=512;c.height=256;
 const g=c.getContext('2d');if(!g)return null;
 paintHardwareInterface(g,c.width,c.height,kind);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;configs.set(kind,t);return t;
}
export function hardwareDisplayMaterial(T,kind='console'){
 const map=hardwareDisplay(T,kind);
 return new T.MeshBasicMaterial({name:'Écran / '+kind,map,toneMapped:false,color:map?0xffffff:0x6694a3});
}
export function hardwareDisplayAtlas(T){
 if(typeof document==='undefined')return null;
 if(atlases.has(T))return atlases.get(T);
 const c=document.createElement('canvas');c.width=1024;c.height=768;
 const g=c.getContext('2d');if(!g)return null;
 FURNITURE_SCREEN_TYPES.forEach((kind,i)=>{g.save();g.translate((i%2)*512,(i/2|0)*256);paintHardwareInterface(g,512,256,kind);g.restore();});
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;atlases.set(T,t);return t;
}
export function hardwareAtlasUV(kind,u,v){
 const i=Math.max(0,FURNITURE_SCREEN_TYPES.indexOf(kind));
 return [((i%2)+.008+u*.984)/2,(2-(i/2|0)+.011+v*.978)/3];
}
