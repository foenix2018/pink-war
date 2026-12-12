const finishes={abri:0x96a6a7,abriCreux:0x78898b,relais:0x8393a8,relaisCreux:0x667587,fret:0x8c949d,fretCreux:0x717c83};
const styles=[
 {code:3,face:'abri',inset:'abriCreux',section:[[-1,0],[-.81,.17],[-.61,.39],[-.32,.37],[-.15,-.21],[.16,-.21],[.40,.26],[.71,.31],[1,0]]},
 {code:4,face:'relais',inset:'relaisCreux',section:[[-1,0],[-.87,.21],[-.54,.41],[-.15,.42],[.08,.24],[.24,-.14],[.52,-.14],[.82,.11],[1,0]]},
 {code:5,face:'fret',inset:'fretCreux',section:[[-1,0],[-.81,-.19],[-.48,-.19],[-.27,.23],[0,.44],[.27,.23],[.48,-.19],[.81,-.19],[1,0]]}
];
// Two walls from the original south room were already replaced in the Blender Relais.
const REPLACED_WALLS=new Set(['wall-4-1--1-n','wall-4-1-1-n','wall-5-1--1-n','wall-5-1-1-n']);
export const visibleM17CivicWall=wall=>!REPLACED_WALLS.has(wall.id);
export const visibleM17CivicRoof=room=>room.id!=='sector-5';
export function planM17CivicWallForms(walls,rooms){
 return rooms.flatMap(room=>{
  const style=styles.find(p=>'sector-'+p.code===room.id);
  if(!style)return [];
  return walls.filter(w=>w.w>w.d&&Math.abs(w.z-room.z-room.d/2)<.01&&Math.abs(w.x-room.x)<room.w/2).map(w=>({w,room,style}));
 });
}
export function attachM17CivicWallForms(T,root,walls,rooms,mats){
 const plans=planM17CivicWallForms(walls,rooms),batches=new Map(),parts=[],owned=[],used=new Set();
 const emit=(key,a,b,c,d)=>{if(!batches.has(key))batches.set(key,[]);batches.get(key).push(...a,...b,...c,...a,...c,...d);};
 for(const {w,style} of plans){
  used.add(w.id);
  const x=(u)=>w.x+u*w.w/2, z=w.z+w.d/2, y=w.y;
  const rows=[[0,0],[2.72,0],[3.22,.23],[4.12,1],[5.53,1],[6.36,.33],[w.h,0]];
  const pt=([u,offset],[h,scale])=>[x(u),y+h,z+offset*scale];
  for(let i=1;i<style.section.length;i++)for(let j=1;j<rows.length;j++){
   const a=style.section[i-1],b=style.section[i],lo=rows[j-1],hi=rows[j];
   const m=(a[1]+b[1]<-.1&&j===4)?style.inset:j===1?'concrete':style.face;
   emit(m,pt(a,lo),pt(b,lo),pt(b,hi),pt(a,hi));
  }
  const corner=(u,h,back=false)=>[x(u),y+h,z-(back?w.d:0)];
  emit('concrete',corner(1,0,true),corner(-1,0,true),corner(-1,w.h,true),corner(1,w.h,true));
  emit('concrete',corner(-1,0,true),corner(-1,0),corner(-1,w.h),corner(-1,w.h,true));
  emit('concrete',corner(1,0),corner(1,0,true),corner(1,w.h,true),corner(1,w.h));
  emit('steel',corner(-1,w.h),corner(1,w.h),corner(1,w.h,true),corner(-1,w.h,true));
  emit('concrete',corner(-1,0,true),corner(1,0,true),corner(1,0),corner(-1,0));
 }
 for(const [key,p] of batches){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(p.flatMap((v,i)=>i%3===0?[(p[i]+p[i+2]*.16)*.45,p[i+1]*.45]:[]),2));
  g.computeVertexNormals();g.computeBoundingSphere();const material=finishes[key]===undefined?mats[key]:new T.MeshStandardMaterial({color:finishes[key],roughness:.83,metalness:.035,normalMap:mats.concrete?.normalMap,normalScale:new T.Vector2(.16,.16)});
  if(finishes[key]!==undefined)owned.push(material);const o=new T.Mesh(g,material);
  o.name='M17 / façades sculptées sur l’axe civil';o.receiveShadow=true;o.userData.noWorldShadow=true;root.add(o);parts.push(o);
 }
 return {used,stats:{walls:plans.length,triangles:[...batches.values()].reduce((s,p)=>s+p.length/9,0),batches:parts.length},dispose(){for(const o of parts){o.removeFromParent();o.geometry.dispose();}for(const m of owned)m.dispose();}};
}
