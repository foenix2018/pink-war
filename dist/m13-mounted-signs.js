const roomTitles={bio:['BIO-LAB / B1','TRANSFERT NEURAL'],archives:['ARCHIVES BIO-LAB','ACCÈS RESTREINT'],stase:['SALLE DE STASE','MAINTIEN VITAL']};
export function roomThreshold(r,y){
 const east=r.id==='archives',yaw=east?Math.PI/2:0,x=r.x+(east?r.w/2:0),z=r.z+(east?0:r.d/2),cy=y+3.89;
 const mount={x,y:cy,z,w:8.25,h:.61,d:.74,yaw};
 return {mount,signs:[1,-1].map(side=>({title:side>0?roomTitles[r.id][0]:'SORTIE',sub:side>0?roomTitles[r.id][1]:roomTitles[r.id][0],x:x+(east?side*.408:0),z:z+(east?0:side*.408),y:cy,yaw:yaw+(side<0?Math.PI:0),w:side>0?4.04:2.50,h:.42,family:side>0?'occupation':'escape'}))};
}

export function annexFascia(f){
 const south=f.id==='reactor-north',east=f.id!=='research',px=f.x+(east?9:-9),pz=f.z-5,s=east?1:-1;
 const x=px+(south?0:s*2.75),z=pz+(south?2.19:0),y=f.height+4.44,yaw=south?0:s*Math.PI/2;
 const families={'security':'restricted','research':'medical','stase-west':'hazard','reactor-north':'industrial'};
 return {mount:{x,y,z,w:south?5.39:4.29,h:.58,d:.20,yaw},sign:{x:x+(south?0:s*.137),z:z+(south?.137:0),y,yaw,w:f.id==='reactor-north'?4.36:3.58,h:.39,title:f.label.split(' · ')[1].toUpperCase(),sub:'ANNEXE PINK',family:families[f.id]}};
}

export function labCeilingFixtures(r,y){
 const arch=y+r.h,parts=[],push=(x,y,z,w,h,d,m)=>parts.push({x,y,z,w,h,d,m});
 const runX=[-1,1].map(s=>r.x+s*(r.id==='archives'?7:9));
 const zLength=r.d-5;
 for(const x of runX){
  push(x,arch-.25,r.z,.58,.23,zLength,'dark');
  push(x,arch-.39,r.z,.42,.09,zLength-.30,'steel');
  for(let dz=-zLength/2+1;dz<zLength/2-1;dz+=4.5){
   push(x,arch-.078,r.z+dz,.76,.21,.17,'steel');
   push(x,arch-.30,r.z+dz,.68,.12,.19,'steel');
  }
 }
 for(const dz of [-(r.d/2-5),0,r.d/2-5]){
  const m=r.id==='stase'?'warm':'blue';
  push(r.x,arch-.09,r.z+dz,2.4,.22,.53,'dark');
  push(r.x,arch-.225,r.z+dz,2.22,.085,.38,'steel');
  push(r.x,arch-.281,r.z+dz,1.96,.041,.19,m);
 }
 return parts;
}
