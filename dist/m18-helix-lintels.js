const arrivals={
 'sector-1':{side:'west',kind:'atelier',skin:'paint',rise:[.2,.78,.85,.39,.2]},
 'sector-2':{side:'south',kind:'archives',skin:'ceramic',rise:[.2,.66,1.12,.66,.2]},
 'sector-3':{side:'east',kind:'bunker',skin:'concrete',rise:[.2,1.01,1.12,1.01,.2]},
 'sector-4':{side:'south',kind:'recherche',skin:'paint',rise:[.2,.58,.7,.54,.2]},
 'sector-5':{side:'west',kind:'separation',skin:'ceramic',rise:[.2,.52,.78,1.15,.2]},
 'sector-6':{side:'west',kind:'energie',skin:'concrete',rise:[.2,1.15,.74,1.15,.2]},
 'sector-7':{side:'north',kind:'ancrages',skin:'paint',rise:[.2,.44,.74,1.04,.2]}
};
export function planM18HelixLintels(rooms){
 return rooms.flatMap(room=>{
  const p=arrivals[room.id];if(!p)return [];
  const n=({west:-1,east:1,south:1,north:-1})[p.side],axis=p.side==='west'||p.side==='east'?'x':'z';
  const base=room.height+4.46;
  const local=(u,y,v)=>axis==='x'?[room.x+n*(room.w/2+v),y,room.z-n*u]:[room.x+n*u,y,room.z+n*(room.d/2+v)];
  const stations=[-6.46,-4.42,-.22,4.36,6.46].map((u,i)=>({u,top:base+1.23+p.rise[i],underside:base+(i===0||i===4?0:.32),v:[.22,.93,1.24,.93,.22][i]}));
  return [{...p,room,n,axis,base,stations,local}];
 });
}
export function attachM18HelixLintels(T,root,rooms,mats,{omit=null}={}){
 const plans=planM18HelixLintels(rooms).filter(p=>!omit?.has(p.room.id)),buffers=new Map(),parts=[];
 function quad(key,a,b,c,d){if(!buffers.has(key))buffers.set(key,[]);buffers.get(key).push(...a,...b,...c,...a,...c,...d);}
 for(const {stations,local,skin} of plans){
  for(let i=1;i<stations.length;i++){
   const a=stations[i-1],b=stations[i],w=local;
   const lowerA=w(a.u,a.underside,a.v),lowerB=w(b.u,b.underside,b.v);
   const upperA=w(a.u,a.top,a.v*.77),upperB=w(b.u,b.top,b.v*.77);
   const backA=w(a.u,a.underside,-.37),backB=w(b.u,b.underside,-.37);
   const crownA=w(a.u,a.top,-.37),crownB=w(b.u,b.top,-.37);
   quad(skin,lowerA,lowerB,upperB,upperA);
   quad('steel',backA,backB,lowerB,lowerA);
   quad('dark',upperA,upperB,crownB,crownA);
   quad('steel',backB,backA,crownA,crownB);
   if(i===1)quad('dark',backA,lowerA,upperA,crownA);
   if(i===stations.length-1)quad('dark',lowerB,backB,crownB,upperB);
  }
 }
 for(const [key,p] of buffers){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(p.flatMap((v,i)=>i%3===0?[(p[i]+p[i+2])*.37,p[i+1]*.45]:[]),2));
  g.computeVertexNormals();g.computeBoundingSphere();const o=new T.Mesh(g,mats[key]);
  o.name='M18 / linteaux structurels des accès HELIX';o.receiveShadow=true;o.userData.noWorldShadow=true;root.add(o);parts.push(o);
 }
 return {stats:{lintels:plans.length,triangles:[...buffers.values()].reduce((s,p)=>s+p.length/9,0),batches:parts.length},dispose(){for(const o of parts){o.removeFromParent();o.geometry.dispose();}}};
}
