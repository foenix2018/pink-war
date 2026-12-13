import {pavementGrain} from './aegis-pavement.js?v=vent-1';
import {EVAC_HANGAR as H} from './m16-evac-plan.js?v=m16-sans-pancartes-1';

// Positions are measured off the authoritative hangar threshold. Every new
// solid sits on its wall, above the old lintel, or flush in the slab.
export const HANGAR_PORTAL=Object.freeze({
 x:152.77,z:H.centerZ,minZ:H.centerZ-H.openW/2,maxZ:H.centerZ+H.openW/2,
 minHead:17.24,roof:18.71,lamps:Object.freeze([-4.22,-2.61,-.95,.77,2.44,4.11])
});
export const HANGAR_DRONE_VIEWS=Object.freeze([
 ['Hangar AEGIS / depuis la piste',[128.5,13.43,101.4],[151.6,15.46,113.1]],
 ['Hangar AEGIS / seuil et façade',[140.7,14.18,102.7],[153.15,15.55,108.15]],
 ['Hangar AEGIS / atelier',[152.0,13.67,108.58],[165,15.41,108.68]],
]);

export function paintHangarEnvelope({box,beam,round,light}){
 const P=HANGAR_PORTAL,Z=P.z, X=P.x;
 const B=(m,x,y,z,w,h,d)=>box(x,y,z,w,h,d,m);
 // U-shaped portal: the floor and the passage inside the jambs stay free.
 for(const s of [-1,1]){
  const z=Z+s*5.31;
  B('hangarRock',X+.06,14.65,z,.40,5.30,1.20);
  B('hangarRock',X-.14,12.24,z,.79,.48,1.33);
  B('hangarFrame',X-.23,14.78,Z+s*4.74,.244,5.48,.24);
  for(const y of [12.73,15.04,16.58]){
   B('hangarLip',X-.382,y,Z+s*4.73,.074,.11,.14);
   B('hangarFrame',X-.448,y,Z+s*4.73,.067,.098,.098);
  }
  B('hangarFrame',X-.288,17.64,z,.33,1.26,.62);
  B('hangarFrame',X-.52,16.84,z,.178,.43,.69);
  B('hangarRed',X-.626,16.84,z,.048,.125,.49);
  B('hangarRedSoft',X-.643,16.847,z,.038,.071,.395);
  B('hangarMetal',X+.58,16.12,z+s*.24,.113,2.08,.44);
  B('hangarMetal',X+.99,15.27,z+s*.23,.076,.347,.66);
 }
 B('hangarRock',X+.11,18.05,Z,.44,1.47,11.86);
 B('hangarFrame',X-.43,17.502,Z,.72,.24,10.36);
 B('hangarLip',X-.76,17.633,Z,.10,.079,10.45);
 // Canopy with projecting drip edge and six separate lamp plenums.
 B('hangarMetal',X-.22,18.39,Z,1.34,.39,11.52);
 B('hangarFrame',X-.86,18.21,Z,.21,.23,11.56);
 B('hangarLip',X-.97,18.16,Z,.077,.077,11.43);
 for(const off of P.lamps){
  const z=Z+off;
  B('hangarFrame',X-.492,17.85,z,.69,.19,1.16);
  B('hangarLip',X-.513,17.734,z,.63,.084,1.06);
  B('hangarAmber',X-.53,17.682,z,.46,.042,.90);
  light(X-.59,17.53,z,0xffd0a4,49,11);
 }
 // Broad cast panels on the logo's annex, with unequal vertical repair seams.
 for(const [z,d] of [[96.02,1.39],[98.41,3.33],[101.08,1.61]]){
  B('hangarRock',152.65,15.235,z,.126,6.45,d);
  B('hangarFrame',152.574,12.34,z,.103,.70,d+.03);
  B('hangarLip',152.574,18.404,z,.17,.122,d+.08);
 }
 B('hangarFrame',152.727,18.66,98.61,.62,.34,7.44);
 for(const z of [95.49,101.78]){
  B('hangarFrame',152.55,14.92,z,.168,4.86,.119);
  for(const y of [13,15.17,17.44])B('hangarMetal',152.438,y,z,.082,.135,.28);
 }
 // Short closure ties the annex to the main facade instead of a razor gap to the sky.
 B('hangarRock',153.10,15.22,102.38,.96,6.42,.39);
 B('hangarFrame',152.60,15.18,102.38,.161,6.16,.19);
 // Roofline continuous over the original shell. The weather gear is visibly
 // tied through mounting plates. No new roof access or collision changes.
 B('hangarMetal',159.39,18.765,Z,13.41,.138,12.06);
 B('hangarRock',159.32,18.95,114.55,13.10,.39,.37);
 B('hangarRock',159.32,18.95,102.91,13.10,.39,.36);
 B('hangarRock',152.91,18.94,Z,.38,.42,12.14);
 B('hangarLip',152.834,19.194,Z,.57,.093,12.18);
 for(const [a,b,x] of [[102.90,114.49,153.04],[103.03,114.40,164.99]]){
  for(let z=a+.40;z<b;z+=1.67){
   B('hangarFrame',x,19.23,z,.19,.10,.23);B('hangarFrame',x,19.685,z,.086,.89,.091);
  }
  for(const y of [19.55,20.05])beam([x,y,a+.18],[x,y,b-.11],.069,'hangarMetal');
 }
 for(const [x,z,size] of [[160.75,112.55,.66],[161.96,112.61,.82],[155.4,104.04,.39]]){
  B('hangarRock',x,18.92,z,size+.31,.28,size+.27);
  B('hangarFrame',x,19.37,z,size,.72,size);
  B('hangarMetal',x,19.79,z,size+.15,.15,size+.131);
 }
 // Floor channel brackets and hanging services are kept out of the walking lane.
 for(const s of [-1,1]){
  const z=Z+s*4.62;
  round([154.6,16.41,z],[164.80,16.41,z],.086,'hangarLip');
  round([154.60,16.11,z+s*.085],[164.83,16.11,z+s*.085],.049,'hangarMetal');
  for(const x of [154.9,156.71,159.13,161.80,163.92]){
   B('hangarFrame',x,16.44,z,.136,.45,.28);
   B('hangarMetal',x,16.47,z-s*.08,.25,.48,.06);
  }
  for(const x of [155.45,158.59,162.78]){
   B('hangarFrame',x,13.49,z,.33,2.89,.216);
   B('hangarRock',x,12.16,z,.47,.29,.26);
   beam([x,15.04,z],[x,16.24,z-s*.56],.13,'hangarMetal');
  }
  round([164.74,16.43,z],[164.74,14.10,z],.082,'hangarLip');
 }
 // Cool-grey lining and a service wainscot break the light into a darker
 // bottom band, tall concrete faces and exposed roof ribs.
 for(const s of [-1,1]){
  const z=Z+s*5.13;
  for(const [x,w] of [[155.22,2.38],[158.20,3.55],[161.23,2.49],[163.78,2.56]]){
   B('hangarLining',x,15.14,z,w,5.91,.083);
   B('hangarWainscot',x,12.57,z-s*.061,w,.96,.073);
   B('hangarMetal',x,13.114,z-s*.094,w,.110,.081);
  }
  for(const zc of [Z+s*3.90,Z+s*4.48]){
   // Long sections disappear under the ribs; ceiling pipes keep their mounts.
   round([154.4,17.92,zc],[164.83,17.92,zc],.057,'hangarMetal');
   for(const x of [154.54,157.41,160.41,163.60]){
    B('hangarFrame',x,17.96,zc,.175,.42,.245);
   }
  }
  // One line of actual recessed deck grilles close to each wall.
  for(const x of [156.40,161.88]){
   B('hangarFrame',x,12.075,Z+s*4.25,2.50,.033,.229);
   for(let j=0;j<13;j++)B('hangarMetal',x-1.11+j*.185,12.101,Z+s*4.25,.049,.015,.166);
  }
 }
 for(const [z,d] of [[104.32,2.35],[106.15,1.30],[108.70,3.77],[111.45,1.63],[113.51,2.15]]){
  B('hangarLining',165.065,15.20,z,.079,6.16,d);
  B('hangarWainscot',165.02,12.56,z,.090,.96,d);
  B('hangarFrame',164.97,17.12,z,.159,.26,d);
 }
 // The freight door has a frame, stop plates and mounted hardware instead of a bright rectangle.
 for(const z of [107.21,110.19]){
  B('hangarFrame',164.73,13.67,z,.184,3.37,.142);
  B('hangarMetal',164.64,12.49,z,.151,.30,.19);
 }
 B('hangarFrame',164.74,15.21,Z,.171,.19,3.15);
 B('hangarFrame',164.78,13.45,Z,.104,.15,1.52);
 for(const z of [108.25,109.04]){
  B('hangarMetal',164.683,13.46,z,.101,.17,.248);
 }
 for(const [z,s] of [[105.16,-1],[111.98,1]]){
  B('hangarFrame',163.98,13.47,z,.96,.105,1.93);
  B('hangarMetal',163.97,13.535,z,.94,.062,1.87);
  for(const a of [-1,1])B('hangarFrame',163.56,12.78,z+a*.84,.083,1.43,.10);
  B('hangarOlive',164.14,13.72,z+s*.43,.49,.30,.61);
  B('hangarFrame',164.13,13.891,z+s*.43,.51,.048,.64);
  B('hangarMetal',163.864,13.73,z+s*.43,.045,.086,.20);
  B('hangarRock',164.02,12.69,z-s*.32,.52,.52,.57);
  B('hangarFrame',163.73,12.70,z-s*.32,.06,.122,.38);
  round([164.54,12.16,z-s*.80],[164.54,13.16,z-s*.80],.11,'hangarOlive');
 }
 // Rear workshop details mounted on existing wall/props; clear route in the middle.
 for(const z of [104.22,105.15,111.44,112.46]){
  B('hangarFrame',164.91,15.31,z,.160,.97,.68);
  for(let k=0;k<6;k++)B('hangarLip',164.809,14.987+k*.12,z,.071,.036,.55);
  B('hangarAmber',164.723,15.963,z,.042,.062,.51);
 }
 return {jambs:2,canopyLights:P.lamps.length,roofServices:3};
}

export function buildHangarEnvelope(T,{box,beam,mesh,light,mats,compact}){
 const owned=[],keep=m=>(owned.push(m),m);
 function finish(id,from,color,r,metal,glow=0,e=0){
  const m=keep(mats[from].clone());m.color.setHex(color);m.roughness=r;m.metalness=metal;
  m.emissive.setHex(glow);m.emissiveIntensity=e;mats[id]=m;
 }
 finish('hangarRock','evacCoffre',0xabaaa1,.89,.025,0x66707b,.105);
 finish('hangarFrame','evacDark',0x444c51,.72,.43,0x435078,.055);
 finish('hangarMetal','evacMetal',0x939d9e,.64,.40,0x5f6971,.071);
 finish('hangarLip','evacMetal',0xa2a29a,.62,.42,0x586673,.117);
 finish('hangarLining','evacCoffre',0x969da4,.91,.029,0x4f697f,.091);
 finish('hangarWainscot','evacDark',0x57616a,.87,.09,0x435969,.074);
 finish('hangarOlive','evacOlive',0x5c6358,.84,.05,0x404a56,.055);
 const g=keep(new T.PlaneGeometry(11.40,10.30)),grain=keep(pavementGrain(T,{compact}));
 const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*7.75,uv.getY(i)*6.87);
 const floor=keep(new T.MeshStandardMaterial({color:0x687d87,roughness:.81,metalness:.048,map:grain,bumpMap:grain,bumpScale:.036}));
 const slab=mesh(g,floor,159.30,12.076,HANGAR_PORTAL.z);slab.rotation.x=-Math.PI*.5;slab.receiveShadow=true;slab.userData.noWorldShadow=true;slab.name='AEGIS / béton gris de l’atelier';

 for(const [id,color] of [['hangarRed',0xf64b57],['hangarRedSoft',0xff8a82],['hangarAmber',0xffd6a0]])
  mats[id]=keep(new T.MeshBasicMaterial({color,toneMapped:false}));
 const round=(a,b,r,key)=>{
  const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),C=A.addScaledVector(v,.5);
  const p=mesh(keep(new T.CylinderGeometry(r,r,v.length(),compact?6:9)),mats[key],C.x,C.y,C.z);
  p.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
 };
 const lid=keep(new T.MeshStandardMaterial({color:0x65727c,map:grain,roughness:.87,metalness:.16,bumpMap:grain,bumpScale:.023}));
 const roof=mesh(g,lid,159.35,18.33,HANGAR_PORTAL.z);roof.rotation.x=Math.PI*.5;roof.receiveShadow=true;roof.userData.noWorldShadow=true;roof.name='AEGIS / intrados de la dalle';
 const stats=paintHangarEnvelope({box,beam,light,round});
 return {stats,dispose(){for(const item of owned)item.dispose();}};
}
