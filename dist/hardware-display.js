// Reusable illustrated display surface for the game's diegetic terminals.
const cache=new WeakMap();
const profiles={
 adminWatch:['ORDRE / ADMINISTRATION','SURVEILLANCE LOCALE',['Sas','Archives','Recherche']],
 transfer:['UNITÉ B1','TRANSFERT NEURAL',['Collecteur','Isolation','Retour']],
 lab:['BIO-LAB / PINK','ANALYSE NEURALE',['Canal A','Canal B','Référence']],
 pinkArchive:['ARCHIVES PINK','INDEX DE CONSULTATION',['Registres','Transferts','Secours']],
 data:['TERMINAL','ARCHIVES LOCALES',['Index','Registre','Console']],
 defense:['TERMINAL TACTIQUE','LIAISON SECTEUR',['Canal A','Canal B','Relais']],
 checkpoint:['POSTE D’ACCÈS','IDENTIFICATION',['Lecteur','Registre','Secteur']],
 console:['CONSOLE','INTERFACE LOCALE',['Module A','Module B','Entrées']]
};
export function hardwareDisplay(T,kind='console'){
 if(typeof document==='undefined')return null;
 let configs=cache.get(T);
 if(!configs){configs=new Map();cache.set(T,configs);}
 if(configs.has(kind))return configs.get(kind);
 const c=document.createElement('canvas');c.width=512;c.height=256;
 const g=c.getContext('2d');if(!g)return null;
 const [brand,title,rows]=profiles[kind]??profiles.console;
 g.fillStyle='#061521';g.fillRect(0,0,512,256);
 g.fillStyle='#123142';g.fillRect(0,0,512,43);
 g.fillStyle='#82d7e5';g.fillRect(0,41,512,2);g.fillRect(14,14,9,13);
 g.font='bold 20px monospace';g.fillText(brand,33,26);
 g.fillStyle='#d2f3fb';g.font='bold 23px monospace';g.fillText(title,16,79);
 g.fillStyle='#6eb5c3';g.font='16px monospace';
 rows.forEach((s,i)=>{g.fillText(s,19,116+i*33);g.fillStyle='#264b60';g.fillRect(115,106+i*33,44,3);g.fillStyle='#6eb5c3';});
 if(kind==='pinkArchive'){
  g.fillStyle='#153647';g.fillRect(186,98,306,109);
  g.fillStyle='#9cc6d0';g.font='14px monospace';
  for(const [i,t] of ['01  REGISTRE CIVIL','02  INVENTAIRE BIO-LAB','03  COPIES LOCALES'].entries()){
   const y=114+i*32;g.fillText(t,198,y);
   g.fillStyle=i===2?'#8aa9ad':'#57adb8';g.fillRect(424,y-9,i===2?34:52,4);g.fillStyle='#9cc6d0';
  }
  g.fillStyle='#163143';g.fillRect(0,228,512,28);
  g.fillStyle='#a1ccda';g.font='14px monospace';g.fillText('PINK  •  CATALOGUE LOCAL',16,247);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;configs.set(kind,t);return t;
 }
 g.strokeStyle='#234659';g.lineWidth=1;
 for(let x=184;x<=492;x+=22){g.beginPath();g.moveTo(x,96);g.lineTo(x,210);g.stroke();}
 for(let y=96;y<=210;y+=19){g.beginPath();g.moveTo(184,y);g.lineTo(492,y);g.stroke();}
 g.strokeStyle='#56d1df';g.lineWidth=2.7;
 g.beginPath();for(let x=187;x<=491;x+=3){
  const u=x-187,y=158+Math.sin(u*.035)*10+Math.sin(u*.195)*5-Math.exp(-((u-176)**2)/560)*Math.sin(u*.28)*27;
  if(u===0)g.moveTo(x,y);else g.lineTo(x,y);
 }g.stroke();
 g.fillStyle='#163143';g.fillRect(0,228,512,28);
 g.fillStyle='#a1ccda';g.font='14px monospace';g.fillText(kind==='lab'?'PINK  •  SESSION LOCALE':'INTERFACE  •  RÉSEAU LOCAL',16,247);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
 configs.set(kind,t);return t;
}
