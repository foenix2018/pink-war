const roomLabels={
 'sector-1':['south','GALERIE DE SÉPARATION','LIAISON TECHNIQUE','industrial'],
 'sector-2':['west','RELAIS DE SECOURS','ÉNERGIE / SECOURS','industrial'],
 'sector-3':['south','CHAMBRE PINK','TRANSFERT DE MÉMOIRE','restricted'],
 'sector-4':['west','CORRIDOR DES MÉMOIRES','ARCHIVES LOCALES','aegis'],
 'sector-5':['north','SALLE DE VEILLE','ZONE CALME','civic'],
 'sector-7':['south','POINT DE SÉPARATION','DERNIER PROTOCOLE','restricted'],
};
export function finaleDoor(r){
 const [axis,title,sub,family]=roomLabels[r.id],yaw=axis==='west'?-Math.PI/2:axis==='north'?Math.PI:0;
 const nx=Math.sin(yaw),nz=Math.cos(yaw),x=r.x+nx*r.w/2,z=r.z+nz*r.d/2,y=r.height+4.0;
 const housing={x,y,z,yaw,w:10.28,h:.71,d:.76};
 return {housing,signs:[1,-1].map(s=>({title:s>0?title:'SORTIE',sub:s>0?sub:title,x:x+s*nx*.417,z:z+s*nz*.417,y,yaw:yaw+(s<0?Math.PI:0),w:s>0?4.26:2.55,h:.48,family:s<0?'escape':family}))};
}
export function finaleCeiling(r){
 const y=r.height+r.h,parts=[],put=(x,y,z,w,h,d,m)=>parts.push({x,y,z,w,h,d,m});
 const raised=['sector-3','sector-7'].includes(r.id), hue=r.id==='sector-3'||r.id==='sector-7'?'pink':r.id==='sector-2'||r.id==='sector-4'?'blue':'warm';
 for(const s of [-1,1]){
  const x=r.x+s*(r.w/2-4),d=r.d-5;
  put(x,y-.265,r.z,.58,.22,d,'dark');put(x,y-.397,r.z,.45,.07,d-.42,'steel');
  for(let dz=-d/2+1.5;dz<d/2-1;dz+=4.5){
   put(x,y-.071,r.z+dz,.76,.17,.18,'steel');
   put(x,y-.305,r.z+dz,.59,.085,.20,'copper');
  }
 }
 for(const dz of [-(r.d/2-4),0,r.d/2-4]){
  const top=raised?y+2.17:y+.023, bottom=y-.48;
  for(const s of [-1,1])put(r.x+s*.88,(top+bottom)*.5,r.z+dz,.075,top-bottom,.086,'steel');
  put(r.x,y-.43,r.z+dz,2.50,.24,.63,'dark');
  put(r.x,y-.575,r.z+dz,2.26,.085,.48,'steel');
  put(r.x,y-.622,r.z+dz,2.06,.038,.24,hue);
 }
 return parts;
}
export function finaleWallPlaque(sector,index,step,isWindow){
 const glass=sector===3||sector===4||sector===7;
 if(isWindow||index!==(glass?0:1))return null;
 const w=Math.min(1.95,step-.34);
 return w>=.7?{w,h:.34,backW:w+.16,backH:.52,localY:5.15,depth:.365}:null;
}
export function finaleTrailPlaque(r,ground){
 const [a,b]=r.points,dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),nx=-dz/l,nz=dx/l,offset=r.width*.5+1.6;
 const u=r.id==='ridge' ? .58 : .39,x=a[0]+dx*u+nx*offset,z=a[1]+dz*u+nz*offset,y=ground(x,z)+1.98;
 const yaw=Math.atan2(a[0]-x,a[1]-z);
 const feet=[-1.08,1.08].map(s=>{const fx=x+s*Math.cos(yaw),fz=z-s*Math.sin(yaw);return {x:fx,z:fz,y:ground(fx,fz)};});
 return {x,y,z,yaw,feet,span:2.76};
}
