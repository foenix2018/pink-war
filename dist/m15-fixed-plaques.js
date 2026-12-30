const rooms={
 lab:{axis:'south',title:'BLOC B2',sub:'BIO-RECHERCHE'},
 archives:{axis:'south',title:'ARCHIVES PINK',sub:'PHASE ENFANTS'},
 pods:{axis:'west',title:'PHASE ENFANTS',sub:'ACCÈS SOUS AUTORISATION'},
 data:{axis:'west',title:'CENTRE DE DONNÉES',sub:'TRANSFERT DES PREUVES'},
 destruct:{axis:'west',title:'RÉACTEUR / CONTRÔLE',sub:'LABORATOIRE ISOLÉ'},
};

export function mountainRoomDoor(r){
 const {axis,title,sub}=rooms[r.id],west=axis==='west',yaw=west?-Math.PI/2:0;
 const x=r.x-(west?r.w/2:0),z=r.z+(west?0:r.d/2),y=r.height+4.0;
 const housing={x,y,z,yaw,w:10.28,h:.71,d:.76};
 const signs=[1,-1].map(s=>({title:s>0?title:'SORTIE',sub:s>0?sub:title,x:x-(west?s*.417:0),z:z+(west?0:s*.417),y,yaw:yaw+(s<0?Math.PI:0),w:s>0?4.26:2.55,h:.48,family:s<0?'escape':'occupation'}));
 return {housing,signs};
}

export function mountainCeiling(r){
 if(r.id==='pods')return [];
 const y=r.height+r.h,parts=[],put=(x,y,z,w,h,d,m)=>parts.push({x,y,z,w,h,d,m});
 for(const s of [-1,1]){
  const x=r.x+s*(r.w/2-3),d=r.d-5.0;
  put(x,y-.265,r.z,.58,.22,d,'dark');
  put(x,y-.397,r.z,.45,.07,d-.42,'steel');
  for(let dz=-d/2+1.5;dz<d/2-1;dz+=4.5){
   put(x,y-.083,r.z+dz,.80,.22,.18,'steel');
   put(x,y-.302,r.z+dz,.66,.085,.20,'steel');
  }
 }
 for(const dz of [-(r.d/2-4),0,r.d/2-4]){
  put(r.x,y-.08,r.z+dz,2.7,.20,.63,'dark');
  put(r.x,y-.205,r.z+dz,2.46,.085,.48,'steel');
  put(r.x,y-.252,r.z+dz,2.16,.037,.24,r.id==='lab'?'blue':'warm');
 }
 return parts;
}
export function trailWayfinding(r,ground){
 const a=r.points[0],b=r.points[1],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),nx=-dz/len,nz=dx/len;
 const x=a[0]+dx*.58+nx*(r.width*.5+1.6),z=a[1]+dz*.58+nz*(r.width*.5+1.6),y=ground(x,z)+1.98;
 const yaw=Math.atan2(a[0]-x,a[1]-z);
 const feet=[-1.08,1.08].map(s=>{const fx=x+s*Math.cos(yaw),fz=z-s*Math.sin(yaw);return {x:fx,z:fz,y:ground(fx,fz)};});
 return {x,y,z,yaw,feet,span:2.76};
}
