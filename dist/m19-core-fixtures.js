const roomLabels={
 'sector-1':['west','ANNEAU DE DONNÉES','RÉSEAU ORDRE','occupation'],
 'sector-2':['south','RELAIS ALPHA','DISTRIBUTION','industrial'],
 'sector-3':['west','RELAIS BÊTA','DISTRIBUTION','industrial'],
 'sector-4':['north','RELAIS GAMMA','DISTRIBUTION','industrial'],
 'sector-5':['west','SALLE DES SENTINELLES','BAIES DE MAINTENANCE','restricted'],
 'sector-6':['south','CHAMBRE DU VISAGE','INTERFACE CENTRALE','occupation'],
 'sector-7':['south','NOYAU ORDRE','ZONE SOUS TENSION','hazard'],
 'sector-8':['east','CANAL DE SÉPARATION','ACCÈS TECHNIQUE','restricted'],
};
export function coreRoomDoor(r){
 const [axis,title,sub,family]=roomLabels[r.id],yaw=axis==='west'?-Math.PI/2:axis==='east'?Math.PI/2:axis==='north'?Math.PI:0;
 const nx=Math.sin(yaw),nz=Math.cos(yaw),x=r.x+nx*r.w/2,z=r.z+nz*r.d/2,y=r.height+4.0;
 const housing={x,y,z,yaw,w:10.28,h:.71,d:.76};
 return {housing,signs:[1,-1].map(s=>({title:s>0?title:'SORTIE',sub:s>0?sub:title,x:x+s*nx*.417,z:z+s*nz*.417,y,yaw:yaw+(s<0?Math.PI:0),w:s>0?4.26:2.55,h:.48,family:s<0?'escape':family}))};
}
export function coreCeiling(r){
 const y=r.height+r.h,parts=[],put=(x,y,z,w,h,d,m)=>parts.push({x,y,z,w,h,d,m});
 const relays=['sector-2','sector-3','sector-4'].includes(r.id), hue=r.id==='sector-3'?'green':r.id==='sector-4'?'warm':['sector-5','sector-6','sector-8'].includes(r.id)?'violet':'blue';
 const drop=relays?3.4:2.75;
 for(const s of [-1,1]){
  const x=r.x+s*(relays?7.4:r.w/2-3),d=r.d-5;
  put(x,y-.265,r.z,relays ? .71 : .51,.22,d,'dark');
  put(x,y-.397,r.z,relays ? .52 : .39,.07,d-.42,'steel');
  for(let dz=-d/2+1.5;dz<d/2-1;dz+=4.5){
   put(x,y-.083,r.z+dz,.80,.22,.18,'steel');
   put(x,y-.302,r.z+dz,.66,.085,.20,relays?'copper':'steel');
  }
 }
 for(const dz of [-(r.d/2-4),0,r.d/2-4]){
  for(const s of [-1,1]){
   put(r.x+s*.96,y-.10,r.z+dz,.26,.24,.31,'steel');
   put(r.x+s*.96,y-drop*.5,r.z+dz,.077,drop,.087,'steel');
  }
  put(r.x,y-drop,r.z+dz,2.50,.24,.63,'dark');
  put(r.x,y-drop-.142,r.z+dz,2.26,.085,.48,'steel');
  put(r.x,y-drop-.19,r.z+dz,2.06,.038,.24,hue);
 }
 return parts;
}
export function coreTrailPlaque(r,ground){
 const [a,b]=r.points,dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),nx=-dz/l,nz=dx/l,offset=r.width*.5+1.6;
 const x=a[0]+dx*.58+nx*offset,z=a[1]+dz*.58+nz*offset,y=ground(x,z)+1.98;
 const yaw=Math.atan2(a[0]-x,a[1]-z);
 const feet=[-1.08,1.08].map(s=>{const fx=x+s*Math.cos(yaw),fz=z-s*Math.sin(yaw);return {x:fx,z:fz,y:ground(fx,fz)};});
 return {x,y,z,yaw,feet,span:2.76};
}
