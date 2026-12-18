import {isBioPatient,mountMedicalPatients262} from './m13-medical-v262.js?v=264';
import {attachM13Rocketbox} from './m13-rocketbox.js?v=262';
// Display-only machinery for the fictional PINK facility. Metres match the layout.
export const CONTAINMENT_ROWS=Object.freeze([
 {id:'bio',x:40,z:25,width:29.0,base:8,feed:6.62,top:4.8,tint:0x9bd5ed,accent:'blue',label:'ANALYSE NEURALE',sub:'04 CUVE(S) / RÉSEAU ACTIF'},
 {id:'stase',x:-79,z:-43,width:27.5,base:8,feed:7.01,top:5.5,tint:0xffbb88,accent:'warm',label:'UNITÉ DE STASE',sub:'05 CELLULES / ACCÈS CONTRÔLÉ'},
].map(Object.freeze));
export const containmentColliders=rows=>rows.map(r=>({
 id:r.id+'-collecteur',kind:'collecteur suspendu',x:r.x,z:r.z-.28,y:r.base+r.feed-.24,hx:r.width*.5,hz:.50,height:.54,navPad:0,
}));
export function renderContainment(T,{tanks,compact,root,geo,mats,box,cyl,inst,beam,sign,light,bioSteel,medical262=false}){
 const radial=compact?12:20,lathe=(profile,segments=radial,start=0,len=Math.PI*2)=>new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),segments,start,len);
 geo.containmentBase=lathe([[0,0],[.74,0],[.96,.07],[.97,.24],[.89,.38],[.82,.57],[.75,.65],[0,.65]]);
 geo.containmentHead=lathe([[0,0],[.76,0],[.93,.17],[.96,.40],[.89,.62],[.69,.75],[.40,.89],[.28,.97],[0,.97]]);
 geo.bioTankBase=lathe([[0,0],[.81,0],[.95,.069],[.96,.14],[.91,.197],[.89,.25],[.86,.34],[.86,.39],[.81,.48],[.79,.65],[0,.65]]);
 geo.bioTankHead=lathe([[0,0],[.76,0],[.85,.06],[.85,.12],[.90,.20],[.91,.24],[.91,.33],[.87,.49],[.77,.57],[.65,.615],[.53,.65],[.53,.82],[.39,.89],[.27,.97],[0,.97]]);
 geo.containmentBrace=lathe([[.77,.08],[.92,.16],[.98,.24],[.94,.39],[.82,.50],[.76,.58]],radial,-.2,Math.PI*1.35);
 geo.containmentRib=new T.TorusGeometry(.78,.042,6,radial);
 geo.containmentJack=new T.CylinderGeometry(.63,1,1,8);
 mats.bioTankEnamel=new T.MeshStandardMaterial({color:0x9caab3,metalness:.34,roughness:.68,map:bioSteel||null,emissive:0x414f5c,emissiveMap:bioSteel||null,emissiveIntensity:.19});
 mats.containmentIvory=new T.MeshStandardMaterial({color:0xb6c1cb,metalness:.37,roughness:.43});
 mats.containmentGraphite=new T.MeshStandardMaterial({color:0x344953,metalness:.58,roughness:.48});
 mats.containmentSeal=new T.MeshStandardMaterial({color:0x26373e,metalness:.04,roughness:.78});
 const visorGeo=new T.CylinderGeometry(.745,.797,1,radial,1,true,Math.PI*.50,Math.PI*1.92);
 const heads=new T.SphereGeometry(1,compact?10:14,8),suit=new T.CapsuleGeometry(.29,.64,4,compact?8:12),limbs=new T.CapsuleGeometry(.106,.56,3,8);
 const visorMats=[0x6799a1,0x966f58].map((color,i)=>new T.MeshStandardMaterial({color,transparent:true,opacity:i?.27:.22,roughness:i?.23:.16,metalness:i?.20:.15,depthWrite:false,side:T.DoubleSide}));
 const source=[heads,suit,limbs].map(g=>g.toNonIndexed());
 heads.dispose();suit.dispose();limbs.dispose();
 const subjectMat=new T.MeshStandardMaterial({vertexColors:true,metalness:.08,roughness:.76});
 const clothColors=[0x719398,0x8e7c84,0x5b798b], skin=0x988a7e, sock=0x64747c;
 for(const [id,color] of [['containmentIce',0x69c7d7],['containmentAmber',0xefaf76]])mats[id]=new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.75,roughness:.36});
 const liveStatus=mats.containmentLive=new T.MeshStandardMaterial({color:0xcd8a51,emissive:0xffa45b,emissiveIntensity:1.04,roughness:.36});
 const pods=[], subjects=new Map();let index=0,staseReleased=false;
 function person(x,y,z,ward){
  const variation=index%3, key=ward+'-'+variation,cloth=medical262&&!ward?0x9fb8c0:clothColors[variation];
  if(!subjects.has(key)){
   const points=[],normals=[],colors=[];
   const transform=new T.Object3D(),normalMatrix=new T.Matrix3(),v=new T.Vector3(),n=new T.Vector3();
   const piece=(g,c,x,y,z,sx,sy,sz,rz=0)=>{
    const part=source[g],pos=part.getAttribute('position'),nor=part.getAttribute('normal'),ink=new T.Color(c);
    transform.position.set(x,y,z);transform.scale.set(sx,sy,sz);transform.rotation.z=rz;transform.updateMatrix();normalMatrix.getNormalMatrix(transform.matrix);
    for(let i=0;i<pos.count;i++){
     v.fromBufferAttribute(pos,i).applyMatrix4(transform.matrix);n.fromBufferAttribute(nor,i).applyNormalMatrix(normalMatrix);
     points.push(v.x,v.y,v.z);normals.push(n.x,n.y,n.z);colors.push(ink.r,ink.g,ink.b);
    }
   };
   piece(1,cloth,0,1.23,0,1.2,.79,.78,.024);
   piece(0,skin,-.02,1.82,.01,.141,.184,.146,.11+variation*.08);
   piece(0,sock,-.02,1.94,-.035,.13,.076,.114);
   piece(0,skin,-.01,1.81,.145,.045,.054,.04);
   if(medical262&&!ward){for(const s of [-1,1])piece(0,0x765d51,s*.049,1.84,.154,.027,.005,.006,s*.08);piece(0,0x68828e,0,1.31,.220,.008,.19,.012);}
   for(const s of [-1,1]){
    piece(2,cloth,s*.32,1.18,.032,.79,.88,.80,s*.26);
    piece(0,skin,s*.39,.88,.056,.073,.12,.073);
    piece(2,cloth,s*.13,.60,-.04,.98,1.12,1,s*.06);
    piece(0,medical262&&!ward?skin:sock,s*.16,.18,.066,medical262&&!ward?.081:.102,.063,.151);
   }
   if(!ward)piece(0,sock,0,1.22,.195,.16,.022,.028);
   const assembled=new T.BufferGeometry();
   assembled.setAttribute('position',new T.Float32BufferAttribute(points,3));
   assembled.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
   assembled.setAttribute('color',new T.Float32BufferAttribute(colors,3));assembled.computeBoundingSphere();
   subjects.set(key,assembled);
  }
  const survivor=new T.Mesh(subjects.get(key),subjectMat);
  survivor.name='Silhouette en stase';survivor.position.set(x,y,z);survivor.scale.setScalar([1.0,1.08,.94][variation]);root.add(survivor);
  return survivor;
 }
 for(const row of CONTAINMENT_ROWS){
  const stase=row.id==='stase', y=row.base, z=row.z;
  const rowTanks=tanks.filter(s=>s.id.startsWith(row.id+'-'));
  const cap=stase?'containmentGraphite':'bioTankEnamel',luminous=stase?'containmentAmber':'containmentIce';
  const pl=row.x-row.width/2,pr=row.x+row.width/2,fy=y+row.feed;
  for(const k of [-1,1]){
   const zz=z-.28+k*.26;
   beam([pl,fy,zz],[pr,fy,zz],k===1?.18:.12,k===1?'containmentGraphite':'copper','cyl');
   for(const x of [pl+.25,...rowTanks.map(s=>s.x),pr-.25])cyl(x,fy+.01,zz,.25,.25,'steel');
  }
  for(const x of [pl+1,row.x,pr-1]){
   const top=y+(stase?10:9);
   beam([x,fy+.08,z-.21],[x,top,z-.21],.12,'containmentGraphite','cyl');
   box(x,top-.10,z-.21,.55,.20,.46,'steel');
  }
  box(row.x,fy-.61,z+.29,5.75,.73,.19,'containmentGraphite');
  sign(row.label,row.x,fy-.61,z+.43,5.57,.67,stase?'#ffd3ab':'#b8e3f5',{faction:'ordre',sub:row.sub});
  for(const x of [row.x-9,row.x,row.x+9]){
   const headY=y+(stase?6.85:6.25);
   const pz=z+3.3;
   box(x,headY,pz,2.4,.15,.45,'containmentGraphite');
   box(x,headY-.09,pz,2.15,.048,.29,luminous);
   for(const a of [-1,1])beam([x+a*.91,headY,pz],[x+a*.91,y+(stase?10:9),pz],.065,'steel','cyl');
   light(x,y+3.85,z+2.5,row.tint,stase?123:83,15);
  }
  for(const s of rowTanks){
   const {x,h}=s,r=Math.min(s.w,s.d)*.5;
   inst(stase?'containmentBase':'bioTankBase',cap,x,y,z,r,1.11,r);
   inst(stase?'containmentHead':'bioTankHead',cap,x,y+h-.93,z,r,.95,r);
   const v1=.70,v2=h-1.10,mid=(v1+v2)*.5;
   inst('containmentBrace','containmentGraphite',x,y+v1-.12,z,r,1.18,r,0,Math.PI*.35);
   inst('containmentBrace',cap,x,y+v2-.30,z,r,.74,r,0,Math.PI*.35);
   inst('containmentRib','steel',x,y+v1,z,r,r,1,Math.PI/2);
   inst('containmentRib',luminous,x,y+v1-.12,z,r*.97,r*.97,.48,Math.PI/2);
   inst('containmentRib','containmentSeal',x,y+v2,z,r,r,1,Math.PI/2);
   const visor=new T.Mesh(visorGeo,visorMats[+stase]);visor.position.set(x,y+mid,z);visor.scale.set(r,v2-v1,r);root.add(visor);
   for(const a of [-1,1]){
    const px=x+a*r*.82;
    beam([px,y+.51,z+.47],[px,y+v2-.15,z+.34],.083,'containmentGraphite','cyl');
    beam([px-a*.058,y+v1+.19,z+.59],[px-a*.058,y+v2-.33,z+.47],.043,luminous,'cyl');
    for(const sy of [.31,h-.63]){
     inst('containmentJack','steel',x+a*r*.70,y+sy,z+r*.56,.087,.085,.087,Math.PI/2,0);
    }
   }
   for(const q of [-1,1]) for(const a of [-1,1])inst('containmentJack','containmentGraphite',x+a*r*.68,y+.074,z+q*r*.63,.19,.148,.19);
   beam([x,y+h-.24,z],[x,fy,z],.13,'containmentGraphite','cyl');
   beam([x,fy,z],[x,fy,z-.54],.13,'copper','cyl');
   cyl(x,y+h-.03,z,.26,.23,'steel');
   box(x,y+v1-.17,z+r*.88,.30,.055,.028,stase?'containmentLive':'blue');
   if(!stase){
    for(const dy of [h-.53,.40])inst('containmentRib','containmentGraphite',x,y+dy,z,r*1.14,r*1.14,.62,Math.PI/2);
    // Gasket flanges seat the overhead branches instead of a bare pipe crossing the cap.
    for(const yy of [y+h+.067,fy-.26])cyl(x,yy,z,.215,.106,'containmentGraphite');
    cyl(x,y+h+.13,z,.170,.064,'steel');
    box(x,y+.31,z+r*.92,.29,.12,.064,'containmentSeal');
    for(const q of [-1,1])box(x+q*.067,y+.315,z+r*.95,.034,.043,.018,q>0?'containmentIce':'steel');
   }
   const occupant=person(x,y+.85+Math.max(0,h-4.8)*.21,z-.12,stase);
   pods.push({id:s.id,o:occupant,visor,castIndex:index});index++;
  }
 }
 source.forEach(g=>g.dispose());
 const occupantsModel=attachM13Rocketbox(T,medical262?pods.filter(p=>!isBioPatient(p)):pods);
 const patients=medical262?mountMedicalPatients262(T,pods,occupantsModel):null;
 return {
  ready:Promise.all([occupantsModel.ready,patients?.ready]),dispose(){patients?.dispose();occupantsModel.dispose();for(const g of subjects.values())g.dispose();subjectMat.dispose();},
  stats:()=>({model:{...occupantsModel.stats(),...patients?.stats()},pods:pods.length,rows:CONTAINMENT_ROWS.length,staseReleased,occupants:pods.filter(p=>(p.visual??p.o).visible).length}),
  liberate(val){if(staseReleased===val)return;staseReleased=val;for(const p of pods.filter(p=>p.id.startsWith('stase')))p.o.visible=!val;liveStatus.emissive.setHex(val?0x5ae7bc:0xffa45b);liveStatus.color.setHex(val?0x4ab097:0xcd8a51);}
 };
}
