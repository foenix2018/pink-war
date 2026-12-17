export const JANUS_ARCHIVE_FIXINGS=Object.freeze({
 'preuve-1':Object.freeze({x:-34,z:95.834,yaw:Math.PI,support:'paroi des archives HELIX'}),
 'preuve-2':Object.freeze({x:14,z:60.166,yaw:0,support:'paroi du contrôle ORDRE'}),
});
export const JANUS_COOLANT=Object.freeze([
 [[-12.14,9.42,80],[-39.73,9.42,80]],
 [[-7.86,9.42,80],[19.73,9.42,80]],
 [[-10,9.42,82.14],[-10,9.42,95.73]]
]);
export function makeJanusCoolant(T,root,M,{low=false}={}){
 const group=new T.Group();group.name='JANUS-9 / refroidissement';root.add(group);
 const geo=new T.CylinderGeometry(1,1,1,low?10:16);
 const body=new T.InstancedMesh(geo,M.rust,JANUS_COOLANT.length);
 const fittings=new T.InstancedMesh(geo,M.steel,JANUS_COOLANT.length*5);
 const tmp=new T.Object3D(),dir=new T.Vector3(),v=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),up=new T.Vector3(0,1,0);
 const fixtures=[];
 JANUS_COOLANT.forEach(([start,end],i)=>{
  a.fromArray(start);b.fromArray(end);dir.subVectors(b,a);
  const length=dir.length();tmp.quaternion.setFromUnitVectors(up,dir.normalize());
  tmp.position.copy(v.lerpVectors(a,b,.5));tmp.scale.set(.24,length,.24);tmp.updateMatrix();body.setMatrixAt(i,tmp.matrix);
  [.015,.26,.51,.76,.985].forEach((t,j)=>{
   tmp.position.copy(v.lerpVectors(a,b,t));tmp.scale.set(.324,j===0||j===4?.21:.12,.324);
   tmp.updateMatrix();fittings.setMatrixAt(i*5+j,tmp.matrix);
   if(j!==0&&j!==4)fixtures.push(tmp.position.toArray());
  });
 });
 for(const mesh of [body,fittings]){mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.receiveShadow=true;group.add(mesh);}
 return {group,fixtures,stats:{pipes:body.count,pipeBatches:1,previousPipeDraws:3,couplings:fittings.count}};
}

export function finishJanusChamber(M,{floorRect,piece},fixtures,{low=false}={}){
 // Thin floor panels overlay existing deck, keeping the mission geometry unchanged.
 for(const z of [77.04,82.96])for(const [a,b] of [[-13.22,-11.22],[-11.19,-9.07],[-9.04,-6.76]])
  floorRect(M.plate,a,b,z-.31,z+.31,.024);
 for(const x of [-13,-7])for(const z of [78.12,80,81.89])
  floorRect(M.plate,x-.29,x+.29,z-.55,z+.55,.024);
 for(const x of [-22.4,-20.3,-4.8,1.8])for(const z of [75.27,84.73]){
  floorRect(M.dark,x-.39,x+.39,z-.18,z+.18,.021);
  for(let i=-3;i<=3;i++)piece(M.steel,x+i*.091,.023,z,.025,.014,.29);
 }
 // Lines hug their supports: the three horizontal main ducts meet real wall or anchor ends.
 for(const [x,y,z] of fixtures){
  const n=z===80?0:1.571;
  for(const s of [-1,1])piece(M.steel,x+(n?s*.295:0),y,z+(n?0:s*.295),.047,2.44,.047);
  piece(M.steel,x,11.83,z,.48,.12,.48);
  piece(M.dark,x,y-.332,z,.68,.069,.17,n);
 }
 for(const [x,z,r] of [[-39.71,80,1.571],[19.71,80,1.571],[-10,95.71,0]]){
  piece(M.plate,x,8.94,z,.94,.96,.16,r);
 }
 for(const [x,z] of [[-26,68],[-26,88],[6,70],[6,90]]){
  for(const dx of [-1.23,1.23])piece(M.steel,x+dx,0,z,.28,.08,1.08);
  for(let j=0;j<(low?3:5);j++)piece(M.plate,x,.24+j*.305,z-.584,2.64,.045,.025);
  for(const dx of [-1.48,1.48])piece(M.steel,x+dx,.18,z-.585,.064,1.98,.034);
 }
 return ['embase','colliers','noyau','flasques','conduites','suspentes','dalles','drains','baies','terminaux'];
}

export function finishJanusProof(M,part,low){
 part(M.plate,1.12,1.88,.085,0,.98,.050);
 part(M.rust,.068,1.65,.083,-.23,2.77,.061);
 for(const y of [2.26,2.91,3.54])part(M.steel,.124,.076,.13,-.23,y,.082);
 part(M.dark,.91,.74,.28,0,1.376,.20);
 part(M.steel,.86,.54,.08,0,1.484,.364);
 part(M.black,.79,.48,.045,0,1.484,.409);
 part(M.plate,.86,.073,.27,0,1.117,.414);
 part(M.dark,.57,.047,.18,-.075,1.156,.424);
 for(let i=0;i<5;i++)part(M.steel,.072,.013,.047,-.282+i*.092,1.183,.443);
 part(M.dark,.18,.56,.14,.014,.59,.22);
 part(M.plate,.23,.26,.064,.014,.49,.30);
 for(const x of [-.47,.47])for(const y of [.23,1.75])part(M.steel,.06,.055,.033,x,y,.109);
 if(!low)for(let i=0;i<4;i++)part(M.dark,.105,.026,.014,.35,1.23+i*.066,.413);
}
