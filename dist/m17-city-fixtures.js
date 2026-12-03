const roomLabels={
 'sector-3':['south','ABRI DES CIVILS','SECOURS / SOINS','medical'],
 'sector-4':['west','RELAIS DES INSURGÉS','COMMS / AEGIS','resistance'],
 'sector-5':['south','GARE DE FRET','QUAI ET VOIES DE SERVICE','industrial'],
};
export function cityDoor(r){
 const [axis,title,sub,family]=roomLabels[r.id],west=axis==='west',yaw=west?-Math.PI/2:0;
 const x=r.x-(west?r.w/2:0),z=r.z+(west?0:r.d/2),y=r.height+4.0;
 const housing={x,y,z,yaw,w:10.28,h:.71,d:.76};
 return {housing,signs:[1,-1].map(s=>({title:s>0?title:'SORTIE',sub:s>0?sub:title,x:x-(west?s*.417:0),z:z+(west?0:s*.417),y,yaw:yaw+(s<0?Math.PI:0),w:s>0?4.26:2.55,h:.48,family:s<0?'escape':family}))};
}
export function cityCeiling(r){
 const y=r.height+r.h,parts=[],put=(x,y,z,w,h,d,m)=>parts.push({x,y,z,w,h,d,m});
 const supply=r.id==='sector-4';
 for(const s of [-1,1]){
  const x=r.x+s*(supply?8.2:r.w/2-3),d=r.d-5;
  put(x,y-.265,r.z,.58,.22,d,'dark');put(x,y-.397,r.z,.45,.07,d-.42,'steel');
  for(let dz=-d/2+1.5;dz<d/2-1;dz+=4.5){
   put(x,y-.083,r.z+dz,.80,.22,.18,'steel');put(x,y-.302,r.z+dz,.66,.085,.20,'steel');
  }
 }
 for(const dz of [-(r.d/2-4),0,r.d/2-4]){
  put(r.x,y-.08,r.z+dz,2.50,.20,.63,'dark');
  put(r.x,y-.205,r.z+dz,2.26,.085,.48,'steel');
  put(r.x,y-.25,r.z+dz,2.06,.038,.24,r.id==='sector-3'?'blue':'warm');
 }
 return parts;
}
export function streetPlaques(){
 return [
  {id:'sector-0',x:-152,z:126,yaw:0,title:'BARRAGE DES ÉPARS',sub:'ACCÈS AU QUARTIER',family:'resistance'},
  {id:'sector-1',x:-152,z:51,yaw:0,title:'RUE DES ATELIERS',sub:'VOIE COMMUNALE',family:'civic'},
  {id:'sector-2',x:-77,z:51,yaw:-Math.PI/2,title:'PLACE AEGIS',sub:'ACCUEIL / REFUGE',family:'aegis'},
  {id:'sector-6',x:98,z:-122,yaw:-Math.PI/2,title:'CARREFOUR ORDRE',sub:'ACCÈS CONTRÔLÉ',family:'restricted'},
  {id:'sector-7',x:111,z:-39,yaw:Math.PI,title:'PLACE DE LA RÉSISTANCE',sub:'VOIE VERS HELIX',family:'resistance'},
 ];
}
export function urbanDrainLayout(floors){
 return floors.filter(f=>['sector-0','sector-1','sector-2','sector-6','sector-7','sector-8'].includes(f.id))
  .flatMap(f=>[-1,1].map(s=>({sector:f.id,x:f.x+s*6.05,z:f.z+9.15,yaw:f.id==='sector-2'||f.id==='sector-6'?Math.PI/2:0})));
}
export function cityTrailPlaque(r,ground){
 const [a,b]=r.points,dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),nx=-dz/l,nz=dx/l,offset=r.width*.5+1.6;
 const x=a[0]+dx*.58+nx*offset,z=a[1]+dz*.58+nz*offset,y=ground(x,z)+1.98;
 const yaw=Math.atan2(a[0]-x,a[1]-z);
 const feet=[-1.08,1.08].map(s=>{const fx=x+s*Math.cos(yaw),fz=z-s*Math.sin(yaw);return {x:fx,z:fz,y:ground(fx,fz)};});
 return {x,y,z,yaw,feet,span:2.76};
}
