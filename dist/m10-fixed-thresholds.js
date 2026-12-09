export const HELIX_LOBBY_SUPPORT=Object.freeze({
 x:0,y:13.8,z:-11.057,h:.26,w:3.34,title:'HELIX',subtitle:'ACCUEIL / CONTRÔLE',
 backing:Object.freeze({surface:-11.10,y1:13.60,y2:14.00,span:14}),
 approach:Object.freeze([0,-3]),yaw:0,
});
export function helixFixedThresholds(doors){
 return doors.map(d=>{
  if(d.id==='access')return {id:d.id,x:d.x,y:d.y+4.04,z:d.z+.515,yaw:0,w:1.72,h:.186,
    title:'SAS HELIX',subtitle:'ACCÈS PRINCIPAL',approach:[d.x,d.z+8],support:{face:d.z+.480,bottom:d.y+3.905,top:d.y+4.175,span:2.08}};
  if(d.id==='evacuation')return {id:d.id,x:d.x-.335,y:d.y+3.94,z:d.z,yaw:-Math.PI/2,w:2.32,h:.246,
    title:'QUAI EST',subtitle:'LIAISON AEGIS',approach:[d.x-7,d.z],support:{face:d.x-.3,bottom:d.y+3.77,top:d.y+4.11,span:6.65}};
  if(d.id==='bastion-airlock')return {id:d.id,x:d.x-.461,y:d.y+5.25,z:d.z,yaw:-Math.PI/2,w:3.88,h:.31,
    title:'ANNEXE DES ESSAIS',subtitle:'HELIX / BLINDAGE',approach:[d.x-7,d.z],support:{face:d.x-.425,bottom:d.y+4.90,top:d.y+5.58,span:6.64}};
  return {id:d.id,x:d.x,y:d.y+3.90,z:d.z-.286,yaw:Math.PI,w:2.42,h:.268,
   title:'COURONNE HELIX',subtitle:d.id==='archives'?'RETOUR DES ARCHIVES':'SORTIE DU LABORATOIRE',
   approach:[d.x,d.z-5],support:{face:d.z-.25,bottom:d.y+3.675,top:d.y+4.125,span:4.20}};
 });
}

export function helixRoomOverhead(room){
 const cx=room.id==='archives'?room.x2-5.7:room.x1+10.7;
 const from=room.z1+1.85,to=room.z2-1.6;
 const runs=[];
 const add=(role,w,h,d,x,y,z)=>runs.push({role,size:[w,h,d],at:[x,y,z]});
 if(room.id==='laboratoires'){
  add('frost',1.23,.31,to-from,cx,room.y+3.86,(to+from)/2);
  add('seal',.94,.07,to-from+.08,cx,room.y+3.69,(to+from)/2);
  for(let z=from+1.1;z<to-1;z+=3.8){
   add('steel',1.34,.10,.26,cx,room.y+4.10,z);
   for(const x of [cx-.48,cx+.48])add('steel',.085,.235,.12,x,room.y+4.08,z);
   add('dark',.74,.092,.62,cx,room.y+3.65,z);
   for(let j=0;j<5;j++)add('steel',.58,.021,.029,cx,room.y+3.60,z-.19+j*.095);
   add('glow',.15,.017,.32,cx-.48,room.y+3.72,z);
  }
 }else{
  for(const x of [cx-.35,cx+.35])add('steel',.075,.23,to-from,x,room.y+3.76,(to+from)/2);
  for(let z=from+.25;z<to;z+=.46)add('dark',.69,.062,.083,cx,room.y+3.68,z);
  for(let z=from+1.6;z<to-.5;z+=4.4){
   add('seal',.84,.12,.19,cx,room.y+3.75,z);
   for(const x of [cx-.31,cx+.31])add('steel',.058,.44,.078,x,room.y+3.97,z);
   add('frost',.48,.13,.43,cx,room.y+3.61,z);
   add('glow',.13,.024,.20,cx,room.y+3.54,z);
  }
  for(const z of [-75.2,-70.5,-66.2]){
   for(const o of [-.087,.087])add('seal',3.65,.054,.051,cx+1.83,room.y+3.62,z+o);
   add('steel',.16,.27,.25,cx+3.67,room.y+3.60,z);
  }
 }
 return runs;
}
