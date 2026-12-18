export const RESONANCE_HEADER=Object.freeze({
 x:5,y:21.90,z:-31.6,w:3.88,h:.63,backW:4.02,backH:.74,backDepth:.16,hangers:[-1.14,1.14],
});
export const REFUGE_GATE_PLATES=Object.freeze([
 {id:'acces',title:'REFUGE AEGIS',sub:'ACCÈS D’URGENCE',x:-103,y:12.28,z:73.207,yaw:0,w:2.70,h:.43},
 {id:'retour',title:'SORTIE SUD',sub:'CONTRÔLE AEGIS',x:-103,y:12,z:70.793,yaw:Math.PI,w:1.88,h:.32},
 {id:'poteau',title:'ACCÈS REFUGE',sub:'SAUF PERSONNEL AEGIS',x:-108.961,y:6.14,z:72,yaw:Math.PI/2,w:.82,h:.21},
].map(Object.freeze));

export function refugeFacadePlates(buildings){
 const bind=(id,index,face,along,title,sub,w,approach,faction)=>{
  const [x,z,y,bw,bd,h]=buildings[index],south=face==='south',normal=south?1:-1,yaw=south?0:-Math.PI/2,wall=south?z+bd/2:x-bw/2;
  const coordinate=wall+normal*.084;
  return {id,index,title,sub,x:south?x+along:coordinate,z:south?coordinate:z+along,y:y+3.46,
   w,h:.31,yaw,face,wall,along,span:south?bw:bd,baseY:y,wallHeight:h,approach,faction,back:true};
 };
 return [
  bind('breche',6,'south',0,'BRÈCHE EST','ZONE DE CONTRÔLE',1.50,[-100,-20.4],'occupation'),
  bind('noyau',7,'south',0,'NOYAU DE CONTRÔLE','SERVEURS AEGIS',1.76,[-41,-36],'aegis'),
  bind('defense',8,'south',0,'COUR DE DÉFENSE','REFUGE AEGIS',1.65,[31,-41.0],'aegis'),
  bind('relais',10,'south',0,'RELAIS ORDRE','ACCÈS RESTREINT',1.55,[89,-25],'occupation'),
  bind('embarquement',12,'west',0,'EMBARQUEMENT','RASSEMBLEMENT AEGIS',1.58,[90,29],'aegis'),
  bind('evacuation',13,'west',0,'ÉVACUATION','QUAI FINAL AEGIS',1.60,[111,47],'escape'),
 ];
}

export function refugeCoreCeiling(r){
 const x1=r.x-r.hx,x2=r.x+r.hx,z1=r.z-r.hz,z2=r.z+r.hz,parts=[];
 const add=(m,x,y,z,w,h,d)=>parts.push({m,x,y,z,w,h,d});
 const ducts=[{z:z1+3.15,acoustic:false},{z:z2-2.95,acoustic:true}];
 for(const duct of ducts){
  const w=x2-x1-2.15,x=r.x,z=duct.z;
  add(duct.acoustic?'dark':'steel',x,r.y-.21,z,w,.23,.69);
  add('rubber',x,r.y-.345,z,w-.25,.054,.48);
  for(let px=x1+1.6;px<x2-1.25;px+=4.2){
   add('steel',px,r.y-.12,z,.086,.30,.83);
   add('steel',px,r.y-.255,z,.14,.08,.85);
   if(duct.acoustic)for(let k=0;k<5;k++)add('grate',px+(k-2)*.10,r.y-.383,z,.068,.025,.42);
  }
 }
 for(const x of [-50.8,-45.4,-40,-34.6,-29.2]){
  add('dark',x,r.y-.13,-36,.56,.27,1.65);
  add('steel',x,r.y-.264,-36,.51,.055,1.54);
  add('warm',x,r.y-.294,-36,.14,.025,1.23);
 }
 return parts;
}
