const rooms={
 admin:{face:'south',title:'ADMINISTRATION',sub:'HABILITATIONS'},
 lab:{face:'south',title:'RECHERCHE CONVERGENCE',sub:'INTERFACES NEURALES'},
 data:{face:'west',title:'ARCHIVES DE TRANSITION',sub:'REGISTRES HUMAIN / IA'},
 locks:{face:'south',title:'CONTRÔLE RÉSEAU',sub:'TERMINAUX A / B / C'},
 transfer:{face:'north',title:'BAIE AEGIS',sub:'TRANSMISSION'},
};
export function sectorDoor(r){
 const {face,title,sub}=rooms[r.id],west=face==='west',north=face==='north';
 const yaw=west?-Math.PI/2:north?Math.PI:0,nx=Math.sin(yaw),nz=Math.cos(yaw);
 const x=r.x+nx*r.w/2,z=r.z+nz*r.d/2,y=r.height+4.05;
 const mount={x,y,z,yaw,w:10.28,h:.74,d:.76};
 const signs=[1,-1].map(s=>({title:s>0?title:'SORTIE',sub:s>0?sub:title,x:x+s*nx*.417,y,z:z+s*nz*.417,yaw:yaw+(s<0?Math.PI:0),w:s>0?4.65:2.55,h:.48,family:s<0?'escape':r.id==='transfer'?'aegis':'occupation'}));
 return {mount,signs};
}
export function sectorCeiling(r){
 const y=r.height+r.h,parts=[],put=(x,y,z,w,h,d,m)=>parts.push({x,y,z,w,h,d,m});
 const hw=r.w/2,hd=r.d/2;
 for(const s of [-1,1]){
  const x=r.x+s*(hw-3.1),d=r.d-5.8;
  put(x,y-.265,r.z,.58,.22,d,'dark');
  put(x,y-.397,r.z,.45,.07,d-.42,'steel');
  for(let dz=-hd+4.5;dz<hd-3.2;dz+=4.5){
   put(x,y-.085,r.z+dz,.79,.22,.18,'steel');
   put(x,y-.302,r.z+dz,.66,.085,.20,'steel');
  }
 }
 for(const dz of [-(hd-4),0,hd-4]){
  put(r.x,y-.08,r.z+dz,2.7,.20,.63,'dark');
  put(r.x,y-.205,r.z+dz,2.46,.085,.48,'steel');
  put(r.x,y-.252,r.z+dz,2.16,.037,.24,r.id==='lab'?'blue':'warm');
 }
 return parts;
}
export const PAD_LIGHTS=[
 ...[-1,1].flatMap(s=>[-11,-6,0,6,11].map(z=>[105+s*13.8,120+z])),
 ...[-8,-4,4,8].flatMap(x=>[[105+x,106.6],[105+x,133.4]]),
];
