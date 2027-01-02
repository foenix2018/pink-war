import {isDormAnnexId,isDormAnnexDoor,avoidDormAnnexThreshold,DORM_ANNEX_LIGHTS} from './aegis-resident-annex-layout.js?v=1';
import {dressArchiveApproach} from './aegis-archive-approach.js';
import {avoidResidentThreshold} from './aegis-lylu-dorm-layout.js?v=1';
import {furnishLyluDorm} from './aegis-lylu-dorm-art.js?v=5';
import {makeBriefingFeed,createBriefingBlackSteel} from './aegis-briefing-feed.js?v=1';
import {makeRefugeBriefingDisplay} from './aegis-refuge-briefing-map.js?v=1';
import {UPPER_WORK_LIGHTS} from './aegis-upper-gallery-layout.js?v=refuge-dortoir-lylu-1-raccords-3';
import {makeUpperGallery} from './aegis-upper-gallery-art.js?v=terrasse-ralliement-1-raccords-3';
import {createLanterns} from './aegis-lanterns.js?v=seuil-dortoir-2';
import {createAegisReferenceLighting} from './aegis-reference-lighting.js?v=cerisier-1-raccords-3';
import {createAegisCeilingKit} from './aegis-ceiling-kit.js?v=nuits-1';
import {mountAegisCourPlanter} from './aegis-cour-planter-blender.js';
import {mountAegisBriefing,BRIEFING_PROPS} from './aegis-briefing-blender.js?v=table-noire-1';
import {mountAegisSas,SAS_DOOR_IDS} from './aegis-service-sas-blender.js';
import {mountAegisVestiaire,VESTIAIRE_POSES} from './aegis-service-vestiaire-blender.js';
import {mountAegisLogistics,LOGISTICS_RACKS} from './aegis-logistics-blender.js';
import {mountAegisLandings} from './aegis-landing-blender.js?v=forum-bridge-2';
import {mountAegisStairs} from './aegis-stair-blender.js';
import {mountAegisArchive} from './aegis-archive-blender.js';
import {mountAegisLounge} from './aegis-lounge-blender.js';
import {finishMaterial} from './aegis-material-finishes.js';
import {COURTYARD_SHAFT} from './aegis-resistance-layout.js';
import {createRefugeCavern} from './aegis-refuge-cavern.js?v=vie-2';
import {furnishResistanceBank} from './aegis-resistance-art.js';
import {isLegacyApartmentWall} from './aegis-apartment-v3.js?v=carrelage-1';
import {attachGalleyExhaust,GALLEY_EXHAUST_ID} from './aegis-canteen-exhaust.js';
import {createForumWelcome} from './aegis-forum-welcome.js?v=accueil-2-rd3';
import {createCanteenArt} from './aegis-canteen-art.js?v=blender-1';
import {createCourTree} from './aegis-cour-tree.js?v=vie-2';
import {AEGIS_LIFE,createRefugeLife,refugeLifePhase} from './aegis-refuge-life.js?v=nano-techniciens-1-tenues-boot-budget-1-n07-life2';
import {bevelBox} from './geo.js';
import {createWorkshopGeometry,createWorkshopMaterial} from './aegis-workshop-tools-authored.js?v=1';
import {REFUGE_VENTS} from './aegis-refuge-acoustics.js?v=rd3';
import {createMapInfoPanel} from './world-info-panel.js';
import {aegisPlateFace,compactAegisPlateSize} from './aegis-wayfinding.js?v=1';
import {AEGIS_FREIGHT_BAY,LOUNGE_SERVICE,LOUNGE_ENTRY_CONSOLE,ARCHIVE_INDEX,ARCHIVE_CHAIRS,lowBedRockCenterY,REFUGE_DECKS,REFUGE_DOORS,REFUGE_HEIGHTS,REFUGE_ROOMS,REFUGE_STAIRS,REFUGE_STRUCTURE,REFUGE_DINING_CHAIRS,REFUGE_STAFF,REFUGE_PLANTERS,stairY} from './aegis-refuge-layout.js?v=refuge-salle-repos-1-raccords-3-rd3';
import {createVX9Orbital} from './vx9-orbital.js';
import {createNexusV9} from './nexus-v9.js';
import {createVortexAR7} from './vortex-ar7.js';

// Modelled in the same Three.js scene as the Blender apartment. Static pieces
// share geometry/material by level and sector, including the compact profile.
export function createRefugeArt(T,materials,{low=false,renderer=null,finishes,apartmentV3=false,canteenKit,forumKit,loungeKit,archiveKit,stairKit,landingKit,logisticsKit,vestiaireKit,sasKit,courEntryBlender=false,briefingKit,planterKit,maraHere=true}={}){
 const root=new T.Group(),ceilings=new T.Group();
 root.name='Refuge AEGIS / niveaux taillés dans la roche';ceilings.name='AEGIS / plafonds de service';root.add(ceilings);
 const [upper,social,service]=REFUGE_HEIGHTS;
 const own=[],textures=[],geometries=[],groups=new Map(),instanceMeshes=[],signs=[],lamps=[];
 const shopMaterial=createWorkshopMaterial(T),shopGeometry=new Map();own.push(shopMaterial);
 function shop(role,compact=low){const key=role+'/'+compact;if(!shopGeometry.has(key)){const g=createWorkshopGeometry(T,role,{low:compact});shopGeometry.set(key,g);geometries.push(g);}return shopGeometry.get(key);}
 const steel=materials.get('Acier patiné'),dark=materials.get('Cadres anthracite'),metal=materials.get('Métal brossé');
 const floor=materials.get('Sol graphite'),concrete=materials.get('Béton sombre'),rubber=materials.get('Cuir et joints');
 const paper=materials.get('Papier ivoire'),moss=materials.get('Végétation'),cloth=materials.get('Tissu rose');
 const cyan=materials.get('Néon bleu'),pink=materials.get('Néon rose'),safety=materials.get('Néon ambre');
 const mat=(color,roughness=.83,metalness=0,more={})=>{
  const m=new T.MeshStandardMaterial({color,roughness,metalness,...more});own.push(m);return m;
 };
 const briefingBlack=createBriefingBlackSteel(metal);own.push(briefingBlack);
 const residentWall=mat(0x9ca9a2,.88,.015);
 // Fine aggregate stays visible even in the recovery profile; the same
 // coated plaster texture is reused on every wall of the new lower wing.
 const texel=new Uint8Array(64*64*4);
 for(let j=0;j<64;j++)for(let i=0;i<64;i++){
  const g=173+((((i*121)^(j*229)^Math.imul(i*j,113))&31)-15)*1.13+Math.sin(j*.31+i*.127)*4;
  texel.set([g,g+2,g+1,255],(j*64+i)*4);
 }
 const residentGrain=new T.DataTexture(texel,64,64);residentGrain.colorSpace=T.SRGBColorSpace;
 residentGrain.wrapS=residentGrain.wrapT=T.RepeatWrapping;residentGrain.repeat.set(3.2,2);
 residentGrain.magFilter=T.LinearFilter;residentGrain.minFilter=T.LinearMipmapLinearFilter;residentGrain.generateMipmaps=true;
 residentGrain.needsUpdate=true;textures.push(residentGrain);residentWall.map=residentGrain;
 const upperGallery=makeUpperGallery(T,materials,{low});root.add(upperGallery.root);
 const fossil=mat(0x867169,.96,.04,{map:concrete.map,normalMap:concrete.normalMap}),shale=mat(0x514753,.96,.04,{map:concrete.map});
 const bark=mat(0x73432a,.88,.04,{map:concrete.map,normalMap:concrete.normalMap}),barkLight=mat(0x62402e,.93),wood=mat(0x664332,.72,.035,{map:floor.map});
 const linen=mat(0x8c766a,.97,.014),piping=mat(0x493c34,.86),throwCloth=mat(0x794858,.96),coat=mat(0x314251,.84,.11);
 if(finishes){
  fossil.color.setHex(0x858385);shale.color.setHex(0x555862);
  wood.color.setHex(0xb99c83);finishMaterial(wood,finishes,'walnut',{fallback:floor.map});
  for(const m of [linen,throwCloth,coat]){m.map=cloth.map;if(!low)m.normalMap=cloth.normalMap;}
 }
 const tan=mat(0x867367,.92),ivory=mat(0xbbb2a1,.42,.04),olive=mat(0x66644b,.65,.18),wine=mat(0x84334f,.78,.08);
 const warm=mat(0xffdb9e,.4,.06,{emissive:0xffc478,emissiveIntensity:2});
 const neutralWork=mat(0xccedff,.42,.04,{emissive:0xb6daf2,emissiveIntensity:1.75});
 const glazing=mat(0x77939b,.24,.21,{transparent:true,opacity:.23,depthWrite:false});
 const trim=mat(0x5b4743,.53,.2),green=mat(0x486541,.89);

 const bookColors=[cloth,wood,tan,olive,paper,wine,metal];
 const archiveAsh=mat(0x655745,.82,.05,{emissive:0x413125,emissiveIntensity:.23}),archivePage=mat(0xb9a894,.92,.01,{emissive:0x705952,emissiveIntensity:.11});
 let libraryStacks=0;
 const boxG=bevelBox(1,1,1,.047,1),cubeG=new T.BoxGeometry(1,1,1),roundG=new T.CylinderGeometry(1,1,1,low?8:12),coneG=new T.CylinderGeometry(.56,1,1,low?7:10);
 const ovoidG=new T.SphereGeometry(1,low?9:13,low?6:9),ovalG=new T.IcosahedronGeometry(1,0);
 const seatG=bevelBox(1,1,1,.09,2);
 geometries.push(boxG,cubeG,roundG,coneG,ovoidG,ovalG,seatG);
 const axis=new T.Vector3(0,1,0),temp=new T.Object3D(),a=new T.Vector3(),v=new T.Vector3(),b=new T.Vector3();
 let seed=365124;const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 function put(geometry,m,x,y,z,w,h,d,rotation=null,ceiling=false){
  const key=[geometry.id,m.id,Math.floor((x+30)/(low?30:20)),Math.floor((z+16)/(low?30:20)),Math.round(y/4.6),ceiling].join('/');
  if(!groups.has(key))groups.set(key,{geometry,m,ceiling,matrix:[]});
  temp.position.set(x,y,z);temp.scale.set(w,h,d);if(rotation?.isQuaternion)temp.quaternion.copy(rotation);else temp.rotation.set(...(rotation||[0,0,0]));temp.updateMatrix();groups.get(key).matrix.push(temp.matrix.clone());
 }
 const box=(m,x,y,z,w,h,d,ry=0)=>put(Math.min(w,h,d)>(low?.30:.13)?boxG:cubeG,m,x,y,z,w,h,d,ry?[0,ry,0]:null);
 const slab=(m,x,y,z,w,h,d,ceiling=false)=>put(cubeG,m,x,y,z,w,h,d,null,ceiling);
 const disc=(m,x,y,z,r,h)=>put(roundG,m,x,y,z,r,h,r);
 function beam(m,start,end,r,{taper=false}={}){
  a.set(...start);b.set(...end);v.subVectors(b,a);const len=v.length();if(len<.002)return;
  temp.quaternion.setFromUnitVectors(axis,v.divideScalar(len));a.lerp(b,.5);
  put(taper?coneG:roundG,m,a.x,a.y,a.z,r,len,r,temp.quaternion);
 }
 function fixture(x,y,z,width,color=0xffd0a0,m=warm,shadow=false){
  box(dark,x,y+.095,z,width+.20,.17,.22);
  beam(m,[x-width/2,y,z],[x+width/2,y,z],.033);
  for(const s of [-1,1])box(metal,x+s*width*.43,y+.025,z,.085,.12,.17);
  if(shadow)lamps.push({x,y:y-.20,z,color,intensity:color===0xf56fad?33:39});
 }
 function sign(title,subtitle,x,y,z,{w=3.0,h=.62,yaw=0}={}){
  const [ww,hh]=compactAegisPlateSize(w,h);
  const nx=Math.sin(yaw),nz=Math.cos(yaw);
  box(metal,x-nx*.052,y,z-nz*.052,ww+.048,hh+.032,.096,yaw);
  box(dark,x-nx*.013,y,z-nz*.013,ww+.023,hh+.016,.022,yaw);
  const s=aegisPlateFace(T,{title,subtitle,w:ww,h:hh,low});
  s.name='AEGIS / plaque '+title;s.rotation.y=yaw;s.position.set(x,y,z);signs.push(s);root.add(s);
 }
 for(const deck of REFUGE_DECKS.slice(1)){
  if(deck.id.startsWith('rd-')||isDormAnnexId(deck.id))continue;
  const {x1,x2,z1,z2,y}=deck,w=x2-x1,d=z2-z1,x=(x1+x2)/2,z=(z1+z2)/2;
  slab(concrete,x,y-.25,z,w,.45,d);
  box(steel,x,y-.30,z2,w,.17,.22);
  box(metal,x,y-.362,z2+.12,w,.036,.056);
  for(let t=x1+1;t<x2-.45;t+=2.8)box(dark,t,y-.27,z2+.13,.34,.41,.42);
 }
 const landingBlender=landingKit&&mountAegisLandings(T,root,landingKit,{Steel:metal,Graphite:dark,Zinc:steel},low);
 if(landingBlender)geometries.push(...landingBlender.geometries);
 function railing({x,z,y,w,d}){
  const isX=w>=d,l=Math.max(w,d),n=Math.max(1,Math.ceil(l/1.76));
  const p=(u,h)=>[x+(isX?u:0),y+h,z+(isX?0:u)];
  for(let j=0;j<=n;j++){
   const u=(j/n-.5)*l,[xx,,zz]=p(u,0);
   box(steel,xx,y+.045,zz,.21,.089,.21);beam(steel,p(u,.05),p(u,1.08),.048);
  }
  beam(metal,p(-l/2,1.10),p(l/2,1.10),.049);
  beam(dark,p(-l/2,.72),p(l/2,.72),.024);beam(dark,p(-l/2,.34),p(l/2,.34),.025);
 }
 const stairBlender=stairKit&&mountAegisStairs(T,root,stairKit,{Steel:metal,Graphite:dark,Fastener:steel,Traction:rubber,SafetyPaint:mat(0xb18447,.83,.03)},low);
 if(stairBlender)geometries.push(...stairBlender.geometries);
 else for(const s of REFUGE_STAIRS){
  const run=(s.z1-s.z0)/s.steps,rise=(s.high-s.low)/s.steps;
  for(let i=0;i<s.steps;i++){
   const z=s.z0+(i+.5)*run,y=stairY(s,z);
   slab(concrete,s.x,y-rise*.5,z,s.width,rise,run);
   box(steel,s.x,y-.052,z,s.width-.20,.102,run-.004);
   beam(metal,[s.x-s.width/2+.10,y+.012,z+run*.45],[s.x+s.width/2-.10,y+.012,z+run*.45],.018);
   if(i%5===1)for(const side of [-1,1])box(safety,s.x+side*(s.width*.5-.24),y-.049,z+run*.506,.21,.040,.026);
  }
  for(const side of [-1,1]){
   const x=s.x+side*s.width/2;
   beam(steel,[x,s.high-.27,s.z0],[x,s.low-.27,s.z1],.112);
   for(const h of [.48,1.09])beam(h>1?metal:dark,[x,s.high+h,s.z0],[x,s.low+h,s.z1],h>1?.049:.029);
   for(let i=0;i<=s.steps;i+=3){const z=s.z0+i*run,y=stairY(s,z);beam(steel,[x,y-.1,z],[x,y+1.09,z],.054);box(steel,x,y+.035,z,.17,.069,.17);}
  }
 }
 function wall(a){
  const {id,x,z,y,w,d,h}=a,span=Math.max(w,d),along=w>d;
  if(/^resistance-.*-façade-(left|right)$/.test(id)){
   const view=w*.67,cy=y+1.83;
   slab(concrete,x,y+.51,z,w,1.02,d);
   slab(concrete,x,y+3.26,z,w,1.24,d);
   for(const side of [-1,1]){
    slab(concrete,x+side*(w+view)*.25,cy,z,(w-view)/2,1.62,d);
    box(steel,x+side*view*.5,cy,z,.13,1.73,d+.05);
    box(dark,x,cy+side*.82,z,view,.082,d+.08);
   }
   for(const direction of [-1,1]){
    box(steel,x,y+.89,z+direction*(d*.5+.022),w,.16,.044);
    box(metal,x,y+.824,z+direction*(d*.5+.050),w,.028,.026);
   }
   slab(glazing,x,cy,z,view-.02,1.58,.060);
   box(metal,x,cy,z,.067,1.61,d+.009);
   return;
  }
  const showroom=/^(archives|salon|cantine|armory|outfits|storage)-far(?:-(left|right))?$/.test(id);
  if(showroom&&span>1.3&&h>2.5){
   const cy=y+h/2,run=Math.ceil(w/2.1),pitch=w/run;
   box(concrete,x,y+.31,z,w,.62,d);box(steel,x,y+h-.17,z,w,.34,d);
   for(let j=0;j<run;j++){
    const u=x+(j+.5-run*.5)*pitch;
    slab(glazing,u,cy+.14,z,pitch-.13,h-.965,.062);
    box(steel,u-pitch*.5+.053,cy+.14,z,.105,h-.86,d+.042);
    box(dark,u,y+.66,z,pitch-.075,.095,d+.078);
    box(metal,u,y+h-.35,z,pitch-.075,.074,d+.065);
   }
   box(steel,x+w/2-.053,cy+.14,z,.106,h-.86,d+.042);
   for(const direction of [-1,1]){
    box(steel,x,y+.50,z+direction*(d*.5+.025),w,.15,.051);
    box(metal,x,y+.438,z+direction*(d*.5+.062),w,.026,.031);
   }
   fixture(x,y+h-.35,z+.23,Math.min(w*.8,3.8),0xffcf9a,warm,true);
   return;
  }
  const residential=id.startsWith('resident-');
  slab(residential?residentWall:concrete,x,y+h/2,z,w,h,d);
  const plated=(m,u,v,side,ww,hh,depth,offset=0)=>{
   const n=side*(Math.min(w,d)*.5+depth*.5+offset);
   box(m,x+(along?u:n),y+v,z+(along?n:u),along?ww:depth,hh,along?depth:ww);
  };
  if(span<.7||h<1.6)return;
  for(const direction of [-1,1]){
   plated(dark,0,.24,direction,span-.04,.38,.045,.009);
   plated(steel,0,h-.19,direction,span-.04,.23,.076,.010);
   if(residential)plated(metal,0,1.04,direction,span-.12,.045,.047,.006);
   const n=Math.max(1,Math.ceil(span/4.2)),step=span/n;
   for(let i=0;i<n;i++){
    const u=-span/2+step*(i+.5);
    plated(steel,u-step*.47,h*.50,direction,.105,h-.36,.077,.016);
    if(step>2.6){
     plated(dark,u,h*.81,direction,step*.52,.28,.085,.019);
     for(let k=0;k<4;k++)plated(metal,u,h*.81-.09+.06*k,direction,step*.45,.023,.024,.110);
    }
   }
  }
 }
 const archiveBlender=mountAegisArchive(T,root,archiveKit,{Walnut:wood,DarkWalnut:archiveAsh,Graphite:dark,Steel:metal},low);
 if(archiveBlender)geometries.push(...archiveBlender.geometries);
 const bay=AEGIS_FREIGHT_BAY,tx=bay.x,tz=bay.z,ty=bay.y;
 const graphite=mat(0x263344,.82,.22),panel=mat(0x687a80,.76,.35),hazard=mat(0xc58a44,.86,.04);
 const charge=mat(0x8fe6bd,.44,.05,{emissive:0x5ef3a2,emissiveIntensity:1.6});
 const logisticsBlender=mountAegisLogistics(T,root,logisticsKit,{Steel:metal,Graphite:graphite,SlateCoat:panel,Rubber:rubber,Amber:hazard,Charge:charge},low);
 if(logisticsBlender)geometries.push(...logisticsBlender.geometries);
 const vestiaireBlender=vestiaireKit&&mountAegisVestiaire(T,root,vestiaireKit,{
  Steel:metal,Graphite:dark,Blanket:wine,Linen:linen,SageEnamel:mat(0x52635d,.54,.18),
  SlateEnamel:panel,Rubber:rubber,Aluminium:steel
 },low);
 if(vestiaireBlender)geometries.push(...vestiaireBlender.geometries);
 function shelf(a){
  const {x,y,z,w,d,h,kind}=a;
  if(kind==='locker-side'){
   box(steel,x,y+h-.045,z,w,.09,d);
   box(dark,x,y+.045,z,w,.09,d);
   box(metal,x+w*.45,y+h/2,z,.055,h-.14,d);
   for(let i=0;i<3;i++){
    const zz=z+(i-1)*d/3;
    box(steel,x,y+h/2,zz,w,h-.17,d/3-.025);
    box(dark,x-w*.51,y+h*.56,zz,.035,h-.24,d/3-.09);
    box(metal,x-w*.55,y+h*.53,zz+.22,.06,.19,.055);
    for(let j=0;j<4;j++)box(metal,x-w*.54,y+h*.80-j*.055,zz,.025,.018,d*.20);
   }
   return;
  }
  const meshStack=(kind==='bookcase'&&archiveBlender)||(logisticsBlender&&LOGISTICS_RACKS.some(r=>r.id===a.id));
  if(!meshStack)for(const s of [-1,1])box(dark,x+s*(w/2-.035),y+h/2,z,.085,h,d);
  // The shelves face the readers and threshold on their negative-Z side.
  const archive=kind==='bookcase',front=archive?ARCHIVE_INDEX.front:1;
  if(!meshStack)box(archive?archiveAsh:steel,x,y+h*.54,z-front*(d/2-.04),w-.08,h-.09,.06);
  if(archive){
   libraryStacks++;
   if(!meshStack){
    box(archiveAsh,x,y+.122,z+front*(d*.5+.013),w-.013,.147,.053);
    box(dark,x,y+h-.112,z+front*d*.5,w-.069,.187,.055);
   }
   // Shared warm strip material, no separate lamp on every rack.
   box(warm,x,y+h-.212,z+front*(d*.5-.011),w-.29,.028,.023);
  }
  for(let j=0;j<=5;j++){
   const yy=y+.09+j*(h-.17)/5;
   if(!meshStack)box(archive?archiveAsh:metal,x,yy,z,w,.057,d);
   if(j===5)continue;
   if(archive)for(let k=0;k<9;k++){
    const bh=.17+random()*.19,bw=w*(.073+.016*((j+k)%3)),px=x+((k+.65)/9-.5)*w;
    const binding=bookColors[(k+j+libraryStacks)%bookColors.length],spineZ=z+front*(d*.062);
    const coverZ=meshStack?z+front*(d*.085):spineZ;
    box(binding,px,yy+.03+bh/2,coverZ,bw,bh,d*(meshStack?.684:.66),(k===3?.08:0));
    box(archivePage,px,yy+.015+bh,spineZ-front*.027,bw*.79,.025,d*.59);
    if(!meshStack)box(binding,px,yy+.03+bh/2,z+front*d*.403,bw,.98*bh,.018);
    if(!meshStack||!low||(k+j)%2===0)box(archivePage,px,yy+bh*.70,z+front*d*.428,bw*.62,.018,.009);
   }
   else if(a.id==='racks-0'&&j===0){
    // Emergency water canisters: shells, necks and folded handles share the
    // qualified rack footprint; the old generic crates are not duplicated.
    for(const side of [-1,1]){
     const xx=x+side*w*.235,zz=z+.23,foot=yy+.029;
     put(seatG,coat,xx,foot+.147,zz,.42,.294,.40);
     put(seatG,steel,xx,foot+.153,zz+.207,.242,.112,.021);
     put(seatG,ivory,xx,foot+.158,zz+.221,.198,.083,.013);
     // Debossed ribs, gaskets, and a ridged twist cap.
     for(const rib of [-1,1]) {
      box(dark,xx+rib*.15,foot+.164,zz+.201,.043,.201,.026);
      beam(steel,[xx+rib*.158,foot+.085,zz+.219],[xx+rib*.158,foot+.225,zz+.219],.009);
     }
     box(cyan,xx-.06,foot+.158,zz+.230,.015,.047,.006);
     for(const yy of [-.018,.002,.023])box(dark,xx+.031,foot+.158+yy,zz+.230,.098,.006,.003);
     put(coneG,coat,xx-.122,foot+.307,zz-.025,.074,.064,.074);
     disc(rubber,xx-.122,foot+.332,zz-.025,.064,.023);
     disc(steel,xx-.122,foot+.353,zz-.025,.064,.033);
     for(let k=0;k<(low?7:11);k++){
      const angle=Math.PI*2*k/(low?7:11);
      box(metal,xx-.122+.061*Math.cos(angle),foot+.354,zz-.025+.061*Math.sin(angle),.012,.025,.014,-angle);
     }
     for(const dz of [-.055,.084])beam(dark,[xx+.054,foot+.275,zz+dz],[xx+.054,foot+.355,zz+dz],.014);
     beam(dark,[xx+.054,foot+.355,zz-.055],[xx+.054,foot+.355,zz+.084],.014);
     for(const dx of [-.154,.154])box(rubber,xx+dx,foot+.022,zz,.053,.041,.356);
    }
   }else if(a.id==='racks-2'&&j===1){
    // Soft field pouches: padded shells, compression straps and carrying loops.
    for(const side of [-1,1]){
     const xx=x+side*w*.235,zz=z+.23,foot=yy+.029;
     put(seatG,wine,xx,foot+.141,zz,.55,.278,.405,[0,side*.025,0]);
     put(seatG,throwCloth,xx,foot+.156,zz+.192,.47,.229,.065);
     for(const dx of [-.132,.132]){
      beam(piping,[xx+dx,foot+.063,zz+.226],[xx+dx,foot+.227,zz+.226],.015);
      beam(piping,[xx+dx,foot+.227,zz+.226],[xx+dx,foot+.275,zz+.133],.015);
      box(metal,xx+dx,foot+.177,zz+.238,.051,.041,.018);
     }
     beam(rubber,[xx-.079,foot+.264,zz+.04],[xx-.068,foot+.322,zz+.04],.012);
     beam(rubber,[xx-.068,foot+.322,zz+.04],[xx+.068,foot+.322,zz+.04],.012);
     beam(rubber,[xx+.068,foot+.322,zz+.04],[xx+.079,foot+.264,zz+.04],.012);
     box(ivory,xx,foot+.164,zz+.229,.089,.057,.003);
    }
   }else if(a.id==='racks-1'&&j===2){
    // Instruments actually sit on the two slots of the existing logistics
    // rack. No footprint, shelf position or collider changes.
    put(shop('instrument'),shopMaterial,x-w*.24,yy+.029,z+d*.05,1,1,1);
    put(shop('handTray'),shopMaterial,x+w*.24,yy+.029,z+d*.05,1,1,1);
   }else if(a.id==='racks-1'&&j===3){
    put(shop('toolStand'),shopMaterial,x-w*.24,yy+.029,z+d*.05,1,1,1);
    crate(x+w*.24,yy+.035,z+d*.05,w*.38,.32,d*.65);
   }else if(kind!=='locker'||w<3){for(const side of [-1,1])crate(x+side*w*.24,yy+.035,z+d*.05,w*.38,.32,d*.65);}
  }
 }
 function crate(x,y,z,w,h,d){
  // Authored handle, latches, lid and recessed ribs at the original bounds.
  // Repeat only the compact model on the distant / densely stocked shelves.
  put(shop('case',low||h<=.32),shopMaterial,x,y,z,w,h,d);
 }
 function cup(x,y,z,c=ivory){disc(c,x,y+.037,z,.042,.076);disc(dark,x,y+.076,z,.033,.006);beam(c,[x+.038,y+.025,z],[x+.061,y+.060,z],.009);}
 function chair(x,y,z,side=1){
  for(const i of [-1,1])for(const j of [-1,1])beam(steel,[x+i*.20,y,z+j*.20],[x+i*.17,y+.46,z+j*.16],.023);
  box(wood,x,y+.46,z,.43,.062,.41);
  for(const i of [-1,1])beam(steel,[x+i*.18,y+.44,z+side*.17],[x+i*.18,y+.86,z+side*.21],.021);
  box(cloth,x,y+.81,z+side*.198,.38,.17,.059);
 }
 let diningBlender=null;
 if(canteenKit){
  const anchors=REFUGE_STRUCTURE.filter(a=>a.kind==='dining').map(a=>{const node=new T.Group();node.position.set(a.x,a.y,a.z);root.add(node);return ['canteen-table',node];});
  try{diningBlender=canteenKit.mount(T,root,anchors,{Walnut:wood,Graphite:dark,Steel:metal},{low});geometries.push(...diningBlender.geometries);}
  catch{/* keep original tables */}
  finally{for(const [,node] of anchors)node.removeFromParent();}
 }
 const loungeBlender=mountAegisLounge(T,root,loungeKit,{Walnut:wood,DarkWalnut:piping,Graphite:coat,Steel:metal,Mattress:linen,Blanket:throwCloth,Linen:olive,Binding:tan},low);
 if(loungeBlender)geometries.push(...loungeBlender.geometries);
 const rangeCopper=mat(0xb87544,.57,.45),rangeEnamel=mat(0x365966,.52,.32),rangePad=mat(0x29414a,.88,.025);
 const rangeInk=mat(0x516367,.92,.0);
 const rangeShell=mat(0x67777e,.66,.28,{map:concrete.map,normalMap:concrete.normalMap});
 const sasBlender=sasKit&&mountAegisSas(T,root,sasKit,{Steel:metal,Graphite:dark,SlateEnamel:rangeEnamel,Rubber:rubber,Copper:rangeCopper,Walnut:wood},low);
 if(sasBlender)geometries.push(...sasBlender.geometries);
 function table(a){
  const {x,y,z,w,d,h,kind}=a,industrial=['counter','armory','tactics','console'].includes(kind),m=kind==='tactics'?briefingBlack:industrial?metal:wood;
  if(!(sasBlender&&a.id==='sortie-pupitre')&&(kind!=='dining'||!diningBlender)&&(a.id!=='salon-table'||!loungeBlender)&&(!archiveBlender||!['archives-lecture','archives-index'].includes(a.id))){
  for(const i of [-1,1])for(const j of [-1,1]){
   const xx=x+i*w*.41,zz=z+j*d*.38;
   box(kind==='tactics'?briefingBlack:dark,xx,y+(h-.10)/2,zz,industrial?.12:.07,h-.10,.095);
   box(kind==='tactics'?briefingBlack:steel,xx,y+.027,zz,.17,.052,.15);
  }
  box(m,x,y+h-.052,z,w,.105,d);
  for(const j of [-1,1])box(kind==='tactics'?briefingBlack:metal,x,y+h-.10,z+j*d*.487,w-.04,.075,.035);
  }
  if(kind==='dining'){
   for(const i of [-1,1])for(const j of [-1,1]){
    disc(ivory,x+i*w*.27,y+h+.008,z+j*d*.28,.123,.021);
    cup(x+i*w*.27+.20,y+h,z+j*d*.23);beam(metal,[x+i*w*.27-.19,y+h+.02,z+j*d*.26-.055],[x+i*w*.27-.19,y+h+.02,z+j*d*.26+.06],.010);
   }
  }else if(kind==='coffee'){
   // Personal items arranged around the reading end of the lounge table.
   const y0=y+h;
   if(a.id!=='salon-table'||!loungeBlender)for(let i=0;i<5;i++)box(wood,x+(i-2)*w*.14,y+.17,z,w*.115,.045,d*.68);
   box(dark,x+w*.20,y0+.018,z-d*.05,.205,.035,.075,-.16);
   box(steel,x+w*.20,y0+.039,z-d*.05,.168,.008,.057,-.16);
   for(let i=0;i<4;i++)box(i===0?pink:dark,x+w*.20+(i-1.5)*.032,y0+.046,z-d*.05,.015,.006,.02);
   disc(wood,x-w*.22,y0+.011,z+d*.14,.087,.020);
   cup(x-w*.22,y0+.02,z+d*.14,wine);
   box(olive,x-w*.04,y0+.026,z+d*.16,.285,.051,.23,-.09);
   box(paper,x-w*.04,y0+.047,z+d*.16,.255,.014,.196,-.09);
   beam(wine,[x+.07,y0+.056,z+.106],[x+.164,y0+.056,z+.112],.007);
  }else if(kind==='tactics'){
   box(briefingBlack,x,y+.48,z,w*.74,.70,d*.60);

  }else if(kind==='armory'){
   // The worktop has three rubber-lined inspection bays with a common service duct.
   box(dark,x,y+.18,z,w*.91,.22,d*.88);
   for(let i=0;i<3;i++){
    const xx=x+(i-1)*w*.31;
    box(metal,xx,y+.52,z,w*.28,.69,d*.78);
    for(let row=0;row<3;row++){
     const yy=y+.29+row*.19;
     box(steel,xx,yy,z+d*.409,w*.256,.156,.036);
     beam(rubber,[xx-.14,yy,z+d*.445],[xx+.14,yy,z+d*.445],.018);
     for(const side of [-1,1])box(metal,xx+side*.145,yy,z+d*.427,.027,.025,.048);
    }
    box(rubber,xx,y+h+.012,z,w*.267,.027,d*.69);
    for(const side of [-1,1])box(steel,xx+side*w*.11,y+h+.037,z,.055,.022,d*.64);
    for(let line=0;line<5;line++)box(steel,xx+w*.11-.06,y+h+.030,z+(line-2)*.10,.049,.004,.006);
   }
   for(const side of [-1,1])box(steel,x+side*w*.473,y+.52,z,.054,.78,d*.88);
  }else if(kind==='counter'){
   box(wine,x,y+.47,z,w*.94,.81,d*.75);
   for(let i=0;i<Math.floor(w/1.1);i++)box(steel,x-w*.44+i*1.03,y+.59,z+d*.42,.63,.055,.047);
  }else if(kind==='console'){
   // An upright chassis with protected cable channels and a recessed display.
   if(!sasBlender){
   box(steel,x,y+.104,z,w*.76,.20,d*.77);
   box(dark,x,y+.60,z-.04,w*.72,1.02,d*.63);
   for(const side of [-1,1]){
    const xx=x+side*w*.394;
    beam(steel,[xx,y+.16,z-.15],[xx,y+.91,z-.15],.046);
    beam(steel,[xx,y+.91,z-.15],[xx,y+1.14,z+.02],.046);
   }
   }
   const display=createMapInfoPanel(T,{title:'DÉPART MISSION',subtitle:'PAQUETAGE / CONTRÔLE',sector:'AEGIS',width:.69,height:.33,style:'physical',wear:.18,low});
   display.rotation.x=-.24;display.position.set(x,y+1.06,z+.136);root.add(display);signs.push(display);
   if(!sasBlender)box(rubber,x,y+.78,z+.21,w*.61,.056,.127);
   for(let i=0;i<6;i++)box(i===5?safety:steel,x+(i-2.5)*.08,y+.817,z+.205,.047,.015,.052);
   if(!sasBlender){
   box(steel,x,y+.48,z+.229,w*.61,.31,.033);
   for(let i=0;i<5;i++)box(dark,x,y+.388+i*.040,z+.247,w*.48,.014,.017);
   }
  }else{
   for(let i=0;i<3;i++)box(bookColors[i],x+w*(.23-.05*i),y+h+.026+i*.046,z-.12,.33,.041,.22,i*.11);
   cup(x-w*.27,y+h,z+d*.19);
  }
 }
 function seat(a){
  const {x,y,z,w,d,h,kind}=a;
  if(kind==='sofa'){
   if(loungeBlender&&a.id.startsWith('salon-canape-'))return;
   for(const dx of [-.42,.42])for(const dz of [-.33,.33]){
    beam(steel,[x+w*dx,y+.035,z+d*dz],[x+w*dx*.92,y+.26,z+d*dz*.86],.031);
    disc(rubber,x+w*dx,y+.016,z+d*dz,.052,.030);
   }
   put(seatG,piping,x,y+.31,z,w*.975,.21,d*.91);
   put(seatG,linen,x,y+.49,z+d*.018,w*.93,.24,d*.87);
   put(seatG,coat,x,y+.765,z+d*.333,w*.95,.48,d*.245,[-.09,0,0]);
   for(const side of [-1,1]){
    const xx=x+side*w*.438;
    put(seatG,coat,xx,y+.56,z,.245,.37,d*.89);
    put(seatG,linen,xx,y+.756,z,.205,.13,d*.84);
    beam(piping,[xx,y+.81,z-d*.30],[xx,y+.81,z+d*.31],.007);
   }
   const inner=w-.60;
   for(let i=0;i<3;i++){
    const xx=x+(i-1)*inner/3;
    put(seatG,linen,xx,y+.595,z-d*.065,inner/3-.055,.153,d*.67);
    put(seatG,i===1?tan:linen,xx,y+.822,z+d*.214,inner/3-.077,.405,d*.255,[-.14,0,0]);
    beam(piping,[xx-inner*.145,y+.586,z-d*.391],[xx+inner*.145,y+.586,z-d*.391],.007);
   }
   const px=x-w*.29;
   put(seatG,olive,px,y+.789,z+.081,.36,.33,.15,[-.37,.15,.13]);
   if(a.id.endsWith('-0')){
    put(seatG,throwCloth,x+w*.393,y+.793,z-d*.171,.27,.045,.36);
    put(seatG,throwCloth,x+w*.429,y+.681,z-d*.354,.205,.23,.055,[.18,0,0]);
    for(let i=0;i<5;i++)beam(piping,[x+w*.429+(i-2)*.027,y+.573,z-d*.367],[x+w*.429+(i-2)*.027,y+.533,z-d*.367],.004);
   }
   return;
  }
  for(const side of [-1,1])for(const face of [-1,1])box(steel,x+side*w*.44,y+.15,z+face*d*.37,.10,.29,.12);
  box(wood,x,y+.40,z,w,.25,d);
  const n=kind==='bench'?3:4;
  for(let i=0;i<n;i++){
   const xx=x+((i+.5)/n-.5)*w;
   put(seatG,kind==='bench'?wood:tan,xx,y+.57,z,w/n-.035,.13,d*.84);
   put(seatG,kind==='bench'?wood:tan,xx,y+h-.17,z+d*.36,w/n-.041,.41,.23,[-.10,0,0]);
   if(kind==='sofa'&&i%2===0)put(seatG,i?cloth:olive,xx,y+.76,z+d*.19,.39,.33,.14,[-.40,0,.17]);
  }
 }
 const briefingBlender=briefingKit&&mountAegisBriefing(T,root,briefingKit,{
  Steel:metal,Graphite:dark,SlateEnamel:panel,EdgeTrim:steel,Walnut:wood,Felt:piping,
  MapGround:dark,MapWater:dark,MapStreets:dark,MapMarkers:dark
 },low,{tableMaterials:{Steel:briefingBlack,Graphite:briefingBlack,SlateEnamel:briefingBlack,EdgeTrim:briefingBlack}});
 if(briefingBlender)geometries.push(...briefingBlender.geometries);
 for(const a of REFUGE_STRUCTURE){
  if(briefingBlender&&BRIEFING_PROPS.some(p=>p.id===a.id))continue;
  if(apartmentV3&&isLegacyApartmentWall(a.id))continue;
  if(a.kind==='wall')wall(a);else if(a.kind==='rail'){if(!landingBlender)railing(a);}
  else if(a.kind==='canteen-counter'||a.kind==='forum-welcome'||a.kind==='briefing-service'||a.kind==='lounge-entry-console'||(vestiaireBlender&&VESTIAIRE_POSES.some(p=>p.id===a.id)))continue;
  else if(['bookcase','locker','tools','locker-side'].includes(a.kind))shelf(a);
  else if(['bench','sofa'].includes(a.kind))seat(a);
  else if(['armory-backboard','freight-tug','freight-charger'].includes(a.kind))continue;
  else if(a.kind==='pallet'){for(let i=0;i<5;i++)box(wood,a.x,a.y+.055,a.z+(i-2)*.25,a.w,.11,.21);crate(a.x,a.y+.13,a.z,a.w*.92,.57,a.d*.81);crate(a.x-.22,a.y+.70,a.z+.19,a.w*.46,.46,.66);}
  else if(a.kind!=='planter'&&a.id!=='range-checkin')table(a);
 }
 // The display floats a few millimetres above the real assembly, in a
 // slim brushed bezel. Its anchor and the briefing interaction remain fixed.
 const briefingSpec=BRIEFING_PROPS.find(p=>p.id==='briefing-table');
 const briefingX=briefingSpec.x-.14,briefingZ=briefingSpec.z;
 const briefingY=briefingSpec.y+briefingSpec.h;
 box(dark,briefingX,briefingY+.045,briefingZ,3.35,.052,1.82);
 for(const side of [-1,1]){
  box(briefingBlack,briefingX,briefingY+.071,briefingZ+side*.875,3.33,.038,.045);
  box(briefingBlack,briefingX+side*1.638,briefingY+.071,briefingZ,.046,.039,1.75);
 }
 const briefingDisplay=makeRefugeBriefingDisplay(T,root,{x:briefingX,y:briefingY+.073,z:briefingZ});
 const briefingFeed=makeBriefingFeed(T,{black:briefingBlack,steel,rubber,glow:neutralWork,paper,low});root.add(briefingFeed.root);
 // The lower landing used to lead into an unlabelled blank wall. Park a
 // low electric logistics tug against the existing service-room wall, outside the return aisle.
 // Narrow, flush parking edge paint and a wheel stop under the parked load.
 for(const side of [-1,1]){
  const xx=tx+side*.90;
  slab(hazard,xx,ty+.006,tz,.045,.009,3.15);
  for(const end of [-1,1])slab(hazard,tx+side*.64,ty+.006,tz+end*1.57,.48,.009,.045);
 }
 box(rubber,tx,ty+.074,tz-1.22,1.42,.144,.23);
 const cx=bay.chargerX,cz=bay.chargerZ;
 if(!logisticsBlender){
 box(graphite,tx,ty+.37,tz,1.39,.36,2.38);
 box(panel,tx,ty+.586,tz-.13,1.31,.16,2.08);
 box(steel,tx,ty+.676,tz-.42,1.28,.074,1.02);
 box(graphite,tx,ty+.438,tz+1.23,1.49,.22,.33);
 box(rubber,tx,ty+.377,tz-1.24,1.48,.21,.23);
 for(const side of [-1,1]){
  for(const dz of [-.79,.79]){
   const xx=tx+side*.65;
   put(roundG,rubber,xx,ty+.245,tz+dz,.245,.21,.245,[0,0,Math.PI/2]);
   put(roundG,steel,xx+side*.111,ty+.245,tz+dz,.132,.026,.132,[0,0,Math.PI/2]);
   put(roundG,graphite,xx+side*.128,ty+.245,tz+dz,.065,.014,.065,[0,0,Math.PI/2]);
  }
  box(steel,tx+side*.66,ty+.44,tz+.19,.10,.25,.83);
  // Feet and end returns support the rack rails, with no floating detail.
  for(const dz of [-.72,.10])beam(metal,[tx+side*.60,ty+.66,tz+dz],[tx+side*.60,ty+.77,tz+dz],.023);
  beam(metal,[tx+side*.60,ty+.77,tz-.76],[tx+side*.60,ty+.77,tz+.14],.025);
  box(safety,tx+side*.49,ty+.465,tz+1.398,.19,.072,.020);
 }
 box(dark,tx,ty+.66,tz+.72,.81,.28,.86);
 box(panel,tx,ty+.798,tz+.69,.88,.091,.65);
 beam(steel,[tx-.30,ty+.79,tz+.89],[tx-.21,ty+1.21,tz+1.17],.030);
 beam(steel,[tx+.30,ty+.79,tz+.89],[tx+.21,ty+1.21,tz+1.17],.030);
 beam(rubber,[tx-.22,ty+1.21,tz+1.17],[tx+.22,ty+1.21,tz+1.17],.037);
 box(charge,tx+.27,ty+.821,tz+.58,.14,.030,.102);
 for(let i=0;i<5;i++)box(dark,tx+(i-2)*.120,ty+.58,tz+1.395,.079,.050,.014);
 // Wall-mounted charging cabinet with split cover, fan slots and cable.
 box(steel,cx,ty+.911,cz,.65,1.25,.28);
 for(const side of [-1,1]){
  const bx=cx+side*.24;
  box(steel,bx,ty+.023,cz,.117,.046,.23);
  beam(metal,[bx,ty+.043,cz],[bx,ty+.34,cz],.046);
  for(const dz of [-.069,.069])disc(graphite,bx,ty+.051,cz+dz,.017,.016);
 }
 box(graphite,cx,ty+1.05,cz+.155,.57,.74,.046);
 box(dark,cx+.07,ty+1.24,cz+.185,.33,.20,.023);
 box(charge,cx+.07,ty+1.24,cz+.202,.23,.052,.018);
 for(let i=0;i<5;i++)box(dark,cx,ty+.63+i*.041,cz+.165,.39,.015,.024);
 beam(steel,[cx,ty+.58,cz-.12],[cx,ty+.58,bay.wallZ],.056);
 const cable=[[cx+.21,ty+.56,cz+.14],[cx+.24,ty+.19,cz+.41],[tx+.39,ty+.28,tz-1.10],[tx+.39,ty+.49,tz-1.06]];
 for(let i=1;i<cable.length;i++)beam(rubber,cable[i-1],cable[i],.030);
 }
 sign('QUAI TECHNIQUE','CHARIOT · POSTE DE CHARGE',cx,ty+2.35,bay.wallZ+.18,{w:2.36,h:.48});
 for(const a of [...REFUGE_DINING_CHAIRS,...ARCHIVE_CHAIRS])chair(a.x,a.y,a.z,a.side);
 // The armory exhibits the same weapon meshes used by the game.
 const stock=[createVX9Orbital,createNexusV9,createVortexAR7];
 for(let i=0;i<stock.length;i++){
  const model=stock[i](),x=-10.15+i*2.7;
  model.position.set(x,service+1.79,22.03);model.rotation.y=Math.PI/2;
  box(metal,x,service+1.47,21.32,2.31,2.35,.17);
  box(dark,x,service+1.57,21.42,2.10,1.86,.075);
  for(const side of [-1,1]){
   const edge=x+side*1.12;
   box(steel,edge,service+1.52,21.49,.082,2.24,.22);
   for(const y of [.46,1.26,2.28])disc(steel,edge,service+y,21.61,.034,.023);
  }
  for(const y of [1.32,1.86,2.38]){
   box(steel,x,service+y,21.55,2.06,.051,.23);
   for(let notch=0;notch<14;notch++)box(dark,x+(notch-6.5)*.136,service+y+.027,21.60,.064,.010,.047);
  }
  for(const side of [-1,1]){
   const jaw=x+side*.21;
   beam(steel,[jaw,service+1.32,21.55],[jaw,service+1.64,21.99],.041);
   box(rubber,jaw,service+1.68,22.01,.082,.14,.12);
   box(metal,jaw,service+1.72,22.03,.085,.035,.11);
  }
  box(metal,x,service+.56,21.64,1.95,.49,.59);
  box(steel,x,service+.56,21.949,1.86,.39,.046);
  beam(rubber,[x-.15,service+.57,21.996],[x+.15,service+.57,21.996],.021);
  fixture(x,service+2.53,21.69,1.60,0xffdac0,warm,true);
  beam(rubber,[x-1.11,service+2.53,21.52],[x-1.11,service+2.71,21.52],.018);
  beam(steel,[x-1.11,service+2.71,21.52],[x,service+2.71,21.52],.018);
  root.add(model);
 }
 fixture(-7.4,service+3.45,25.25,4.80,0xe3ebec,neutralWork,true);
 // AEGIS qualification vestibule. Shop-built furniture and the portal use
 // real layered geometry, without changing original station or collision data.
 function profile(points,depth,r=.014){
  const shape=new T.Shape();
  points.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth,steps:1,bevelEnabled:true,bevelSegments:1,bevelThickness:r,bevelSize:r,curveSegments:2});
  geometries.push(g);return g;
 }
 function rangeReception(){
  const x=-24.65,y=service,z=34.55;
  // Formed case sides, recessed kickplate, removable face and end brackets.
  if(!sasBlender){
  const side=profile([[-.32,.08],[.26,.08],[.37,.25],[.37,.70],[.25,.87],[-.34,.87],[-.38,.75]],.075,.012);
  for(const off of [-1.045,1.045]){
   put(side,rangeEnamel,x+off,y,z,1,1,1,[0,Math.PI/2,0]);
   for(const at of [-.24,.24])disc(rubber,x+off,y+.029,z+at,.074,.056);
   for(const at of [-.19,.18])box(steel,x+off,y+.10,z+at,.11,.14,.12);
  }
  box(dark,x,y+.095,z+.177,2.01,.14,.20);
  box(steel,x,y+.288,z+.177,1.98,.20,.16);
  box(rangeShell,x,y+.584,z+.275,2.02,.37,.11);
  for(const off of [-.83,-.65,-.48,.48,.65,.83]){
   beam(rangeEnamel,[x+off-.039,y+.45,z+.336],[x+off+.018,y+.75,z+.336],.020);
  }
  for(const off of [-.96,.96])for(const yy of [.45,.74])disc(metal,x+off,y+yy,z+.338,.027,.014);
  const lip=profile([[-1.16,-.28],[-1.08,-.38],[1.08,-.38],[1.16,-.29],[1.16,.27],[1.05,.39],[-1.08,.39],[-1.16,.28]],.073,.016);
  put(lip,wood,x,y+.974,z,1,1,1,[Math.PI/2,0,0]);
  box(metal,x,y+.917,z+.383,1.99,.062,.047);
  }
  // Recessed document tray, logbook on a hinge and tethered pencil.
  const tx=x+.76,tz=z+.12,dy=y+.976;
  put(seatG,dark,tx,dy+.025,tz,.49,.050,.34);
  for(const e of [-1,1])box(rangeEnamel,tx+e*.23,dy+.046,tz,.030,.07,.29);
  box(wood,tx,dy+.051,tz,.32,.034,.24,-.11);
  for(const e of [-1,1])put(seatG,paper,tx+e*.079,dy+.078,tz,.151,.021,.205,[0,-.11,e*.04]);
  for(const e of [-1,1])for(let row=0;row<5;row++){
   box(rangeInk,tx+e*.076,dy+.092,tz-.069+row*.028,.082+(row%3)*.008,.0018,.0032,-.11);
  }
  beam(rubber,[tx-.16,dy+.073,tz+.13],[tx+.179,dy+.073,tz+.136],.006);
  beam(rangeCopper,[tx-.18,dy+.077,tz+.092],[tx-.18,dy+.077,tz-.044],.008);
  // Three padded ear protectors hung from the bent rail at the back edge.
  const railZ=z-.245;
  for(const e of [-1,1]){
   const xx=x-.20+e*.50;
   box(steel,xx,dy+.018,railZ,.13,.032,.17);
   beam(steel,[xx,dy+.032,railZ],[xx,dy+.34,railZ],.023);
   beam(steel,[xx,dy+.34,railZ],[xx,dy+.43,railZ+.071],.023);
  }
  beam(steel,[x-.70,dy+.43,railZ+.071],[x+.30,dy+.43,railZ+.071],.020);
  const band=new T.CatmullRomCurve3([[0,0,0],[.018,.092,0],[.105,.136,0],[.195,.092,0],[.213,0,0]].map(p=>new T.Vector3(...p)));
  const bandGeo=new T.TubeGeometry(band,low?12:19,.018,low?6:9,false);
  geometries.push(bandGeo);
  for(let k=0;k<3;k++){
   const xx=x-.60+.33*k,zz=railZ+.081;
   put(bandGeo,k===1?rangeCopper:rangeEnamel,xx,dy+.30,zz,1,1,1);
   for(const e of [-1,1]){
    const ex=xx+(e<0?0:.213);
    put(seatG,rangePad,ex,dy+.25,zz,.059,.137,.102,[0,e*.15,0]);
    put(ovoidG,k===1?rangeCopper:rangeEnamel,ex+e*.034,dy+.249,zz,.032,.069,.056);
    beam(metal,[ex,dy+.25,zz-.034],[ex,dy+.331,zz-.032],.009);
   }
  }
  // Existing concrete return beside the counter, viewed from the main aisle.
  const sx=-26.691,sz=34.41;
  box(steel,sx,y+1.80,sz,.093,.56,1.81);
  sign('ACCUEIL DU STAND','CASQUES · REGISTRE',sx+.064,y+1.80,sz,{w:1.75,h:.49,yaw:Math.PI/2});
  for(const side of [-1,1])beam(rubber,[sx+.04,y+1.52,sz+side*.78],[sx+.04,y+.97,sz+side*.78],.013);
  lamps.push({x:x-.12,y:y+2.55,z:z+.28,color:0xffd1a5,intensity:40});
 }
 rangeReception();
 {
  const x=-19.8,y=service,z=33.25;
  // Metal portal flares out along the existing wall; no new obstruction
  // inside the moving leaves' opening or on the station's walking axis.
  const flare=[[1.78,.08],[2.25,.08],[2.25,2.44],[2.06,2.97],[1.49,3.54],[.63,3.70],[.63,3.34],[1.38,3.17],[1.78,2.67]];
  for(const e of [-1,1]){
   put(profile(flare.map(([u,v])=>[e*u,v]),.135,.018),rangeEnamel,x,y,z,1,1,1);
   for(const [xx,yy] of [[2.10,.25],[2.10,1.08],[2.10,1.95],[2.08,2.48],[1.86,2.94],[1.31,3.40],[.77,3.51]]){
    beam(metal,[x+e*xx,y+yy,32.89],[x+e*xx,y+yy,z+.174],.031);
   }
   for(let j=0;j<4;j++)beam(rangeCopper,[x+e*1.94,y+.37+j*.14,z+.161],[x+e*2.13,y+.44+j*.14,z+.162],.018);
   const p=[[2.17,.77],[2.17,2.41],[1.97,2.92],[1.44,3.47],[.76,3.60]];
   for(let j=1;j<p.length;j++)beam(neutralWork,[x+e*p[j-1][0],y+p[j-1][1],z+.153],[x+e*p[j][0],y+p[j][1],z+.153],.016);
  }
  box(steel,x,y+3.46,z-.122,1.32,.37,.525);
  sign('STAND AEGIS','SAS DE QUALIFICATION',x,y+3.46,z+.156,{w:1.28,h:.35});
  lamps.push({x:x-.45,y:y+2.83,z:z+1.12,color:0x9be0ef,intensity:17});
 }
 // Behind the range door, the acoustic vestibule has a service console and
 // perforated absorbers. The shooting lanes remain in the training world.
 for(let j=0;j<7;j++){
  const x=-25.15+j*1.52;
  box(dark,x,service+1.55,29.3,1.45,3.10,.28);
  for(let k=0;k<8;k++)box(steel,x,service+.30+k*.34,29.455,1.36,.055,.038);
 }
 fixture(-19.8,service+3.33,30.05,3.45,0xace2f7,cyan,true);
 for(const d of REFUGE_DOORS){
  if(d.id==='aegis-apartment'||isDormAnnexDoor(d.id))continue;
  const hasSas=!!sasBlender&&SAS_DOOR_IDS.includes(d.id);
  if(!hasSas)for(const side of [-1,1]){
   const x=d.x+side*(d.width*.5+.04);
   box(metal,x,d.y+1.30,d.z,.148,2.60,.37);box(dark,x,d.y+1.26,d.z+.212,.088,2.20,.081);
   for(const yy of [.20,1.41,2.38])disc(steel,x,d.y+yy,d.z+.252,.029,.028);
  }
  // Flush door sill and grip insert: no change to the moving door or collision.
  box(metal,d.x,d.y+.002,d.z,Math.max(1,d.width-.10),.004,.27);
  box(rubber,d.x,d.y+.004,d.z+.065,Math.max(1,d.width-.20),.005,.074);
  if(!hasSas)box(dark,d.x,d.y+2.68,d.z,d.width+.33,.19,.38);
  fixture(d.x,d.y+2.57,d.z+.24,d.width*.83,0xa6c9df,d.manual?cyan:warm);
  // Stand and mission readers are now the common Blender bank, attached
  // to their original jambs by createHideoutDoors. Station actions are unchanged.
  if(d.manual&&!['aegis-range','aegis-mission'].includes(d.id)){
   const x=d.x+d.width*.50+.34;box(dark,x,d.y+1.29,d.z+.204,.24,.31,.11);
   box(cyan,x,d.y+1.36,d.z+.267,.13,.093,.027);box(metal,x,d.y+1.19,d.z+.279,.075,.05,.038);
  }
 }
 for(const [text,sub,x,z,y,w] of [
  ['FORUM','ZONE A · BRIEFING / CARTOGRAPHIE',-18.2,15.46,social,3.7],
  ['RÉFECTOIRE','CUISINE COLLECTIVE',18.4,28.49,social,3.8],['SALLE DE REPOS','ESPACE COMMUN',-18.5,28.28,social,3.6],
  ['ARMURERIE','PRÉPARER LES ARMES',-7.45,33.01,service,3.3],
  ['ÉQUIPEMENT','VESTIAIRE AEGIS',4.15,33.01,service,3.3],['LOGISTIQUE','RÉSERVES / SECOURS',14.85,33.01,service,3.0],
  ['DÉPART MISSION','SAS VERS LA SURFACE',23.55,33.01,service,3.3]
 ])sign(text,sub,x,y+3.09,z,{w,yaw:z===16.79||z===28.28?Math.PI:0});
 dressArchiveApproach({T,door:REFUGE_DOORS.find(d=>d.id==='aegis-library'),
  stairs:REFUGE_STAIRS.find(s=>s.id==='escalier-cour'),box,beam,slab,sign,put,geometries,metal,steel,dark,signal:neutralWork});
 sign('SORTIE AEGIS','MISSION / SURFACE',23.55,service+3.06,21.03,{w:3.58});
 if(!courEntryBlender)sign('APPARTEMENT','GHJU & LYLU',0,3.11,12.11,{w:3.9});
 sign('ÉTAGE APPARTEMENT','ZONE A · GHJU & LYLU',8.55,3.06,12.18,{w:2.02,h:.42});
 sign('ARCHIVES · ÉTAGES','COURSIVES TECHNIQUES',24.64,2.77,16.79,{w:2.35,h:.42,yaw:Math.PI});
 sign('SALLE DE REPOS','PAR LE PALIER OUEST',-21.92,.86,27.76,{w:1.55,h:.30,yaw:Math.PI/2});
 sign('ZONE A','COUR CENTRALE · FORUM',0,social+.29,32.055,{w:1.55,h:.29});
 // Reinforced steel uprights and ceiling luminaires between the three floors.
 // The old free-standing column row crossed four service doorway openings
 // and had no matching physical colliders. Integrate the load into existing
 // solid wall sections instead; overhead fixtures remain clear of the doors.
 for(let x=-24;x<26;x+=6){
  box(steel,avoidDormAnnexThreshold(avoidResidentThreshold(x)),social+1.94,13.015,.19,3.87,.25);
  fixture(x,social+3.54,13.27,2.4,0xffd5a5,warm,true);
 }
 for(const d of REFUGE_DOORS.filter(d=>d.y===service&&d.z===32.8&&d.id!=='aegis-range')){
  fixture(d.x,service+3.44,33.08,Math.min(2.4,d.width-.25),0xffd5a5,warm,true);
 }
 // Forum canopy: the load path is visible under the deck. Shallow paired
 // ribs and folded knees are bolted to the slab above, not dropped into the
 // main circulation. The existing ceiling and task lighting remain intact.
 for(const z of [18.2,22.25,25.9]){
  const y=social+3.46;
  box(dark,-17.91,y,z,17.42,.19,.28);
  box(metal,-17.91,y-.11,z,17.10,.058,.32);
  for(const [x,side] of [[-25.89,1],[-9.86,-1]]){
   const u=x+side*.77;
   box(steel,x,y+.225,z,.43,.28,.42);
   beam(steel,[x,y+.24,z],[u,y-.185,z],.085);
   beam(dark,[u,y-.185,z],[u+side*.62,y-.087,z],.062);
   box(metal,u+side*.24,y-.156,z,.39,.09,.19);
  }
  for(const x of [-21.26,-14.53]){
   box(dark,x,y+.18,z,.16,.29,.21);
   box(metal,x,y+.315,z,.31,.062,.36);
  }
 }
 // The short bridge has two chamfered supports exposed in the gap.
 for(const x of [-21.78,-16.22]){
  beam(steel,[x,-.56,27.07],[x,-1.03,27.75],.096);
  beam(steel,[x,-1.03,27.75],[x,-.56,28.42],.096);
  box(metal,x,-.965,27.75,.20,.14,.29);
 }
 const roofedRooms=new Set(['resident-hall','resident-sanitary','resident-dorm','resident-lockers','bibliotheque','briefing','lounge','canteen','stand-access','arsenal','equipement','logistique','depart']);
 const publicCeilings=createAegisCeilingKit(T,materials,REFUGE_ROOMS.filter(r=>roofedRooms.has(r.id))
  .map(r=>({...r,top:r.y+3.83,style:['bibliotheque','briefing','lounge'].includes(r.id)?'domestic':'service'})),{low});
 ceilings.add(publicCeilings.root);
 for(const [x,z,y,w,d] of [[18.5,21.0,upper,16.3,7.85],[-18.4,32.4,social,14.8,7.81],[18.35,22.3,social,15.1,12],[0,26.8,service,53.79,12.0]]){
  slab(dark,x,y+3.95,z,w,.16,d,true);
  // Keep the existing pool and its intensity; the ceiling kit adds no lights.
  const cool=y===service;
  for(const u of [-1,1])lamps.push({x:x+w*.24*u,y:y+3.38,z,color:cool?0xc0e4ff:0xffd0a6,intensity:39});
 }
 for(const x of [-23,-14,-5,4,15.92,22]){
  fixture(x,3.04,13.4,2.1,0xffd6a0,warm,true);
  fixture(x,service+3.49,39.7,2.7,0xa9d9ff,neutralWork,true);
 }
 for(const [x,z,height] of [[-24,-14,8],[-18,-17,10],[-4,-15,6],[12,-17,8],[21,-16,11]]){
  const heel=2.2,top=heel+height;
  for(const side of [-1,1]){
   beam(steel,[x+side*.46,heel,z+.28],[x,top,z],.05);
   for(let i=0;i<5;i++)beam(dark,[x+side*.40*(1-i*.15),heel+i*height/5,z+.18],[x-side*.34*(1-i*.15),heel+(i+1)*height/5,z+.15],.027);
  }
  beam(metal,[x,top-1.6,z],[x,top+.95,z],.037);
  for(const d of [1.32,2.1])beam(steel,[x-.56,top-d,z],[x+.56,top-d,z],.038);
  disc(pink,x,top+.98,z,.073,.09);
 }
 // The galley vent has a reused acoustic position. Other rooms use
 // their existing dry grilles; no random smoke elsewhere.
 const galleyVent=REFUGE_VENTS.find(v=>v.id===GALLEY_EXHAUST_ID);
 const galleyExhaust=attachGalleyExhaust(T,root,galleyVent,{dark,steel,metal,low});
 for(const v of REFUGE_VENTS){
  const {x,y,z}=v;
  if(v!==galleyVent){
   box(dark,x,y,z,1.28,.54,.65);
   box(steel,x,y,z+.33,1.22,.48,.055);
   box(rubber,x,y,z+.37,1.06,.34,.030);
   for(let i=0;i<(low?5:9);i++)box(metal,x,y-.136+i*.272/((low?5:9)-1),z+.39,1.04,.020,.035);
   for(const dx of [-.52,.52])for(const dy of [-.19,.19])box(metal,x+dx,y+dy,z+.405,.045,.045,.025);
  }
  // Each bracket runs to the authored wall, rather than hanging in air
  // in the open forum and service vestibule.
  for(const dx of [-.42,.42]){
   beam(steel,[x+dx,y-.20,z],[x+dx,y-.20,v.wallZ],.037);
   box(metal,x+dx,y-.20,v.wallZ,.14,.14,.06);
  }
  beam(metal,[x,y+.18,z],[x,y+.18,v.wallZ],.13);
  box(steel,x,y+.18,v.wallZ,.34,.34,.065);
  if(v!==galleyVent)box(safety,x+.46,y-.18,z+.401,.055,.045,.022);
 }
 // Rim beams are tied into the existing deck thickness, with bolted splice
 // plates and support brackets outside the walkable volume.
 for(const deck of REFUGE_DECKS.slice(1)){
  if(deck.id.startsWith('rd-')||isDormAnnexId(deck.id))continue;
  const {x1,x2,z1,z2,y}=deck,w=x2-x1;
  for(const z of [z1+.09,z2-.09]){
   box(steel,(x1+x2)/2,y-.31,z,w,.20,.15);
   for(let x=x1+.55;x<x2-.4;x+=3.2){
    box(metal,x,y-.30,z,.24,.25,.19);
    for(const dx of [-.075,.075])for(const dy of [-.07,.07])box(dark,x+dx,y-.30+dy,z+.105,.027,.027,.024);
   }
  }
 }
 // Lighting and task fittings above the existing reading/service worktops.
 for(const [x,z,y,h] of [[15,21.8,upper,.82],[23,21.25,upper,.90],[-24.65,34.55,service,.98]]){
  const bx=x-.80,by=y+h;
  disc(steel,bx,by+.025,z,.13,.05);
  beam(metal,[bx,by+.05,z],[bx,by+.43,z-.16],.026);
  beam(metal,[bx,by+.43,z-.16],[bx+.23,by+.51,z],.025);
  put(coneG,dark,bx+.23,by+.47,z,.18,.13,.18);
  disc(warm,bx+.23,by+.405,z,.12,.022);
 }
 // The right-hand desk is the real archive station. Screen and sign face
 // the approach from the door, not the backs of the reading tables.
 const idx=ARCHIVE_INDEX,px=idx.x,pz=idx.z,ph=idx.h;
 box(dark,px,ph+.036,pz-.062,.64,.075,.36);
 box(steel,px,ph+.157,pz+.014,.16,.246,.13);
 box(dark,px,ph+.379,pz+.014,.73,.407,.071);
 const terminal=createMapInfoPanel(T,{title:'ARCHIVES',subtitle:'CONSULTER LE REGISTRE',sector:'AEGIS',width:.685,height:.355,style:'physical',wear:.08,low});
 terminal.position.set(px,ph+.377,pz-.033);terminal.rotation.y=Math.PI;root.add(terminal);signs.push(terminal);
 box(steel,px,ph+.032,pz-.344,.52,.057,.228);
 for(let row=0;row<3;row++)for(let k=0;k<9;k++)box(dark,px+(k-4)*.044,ph+.064,pz-.41+row*.046,.031,.011,.029);
 box(paper,px+.75,ph+.024,pz-.182,.297,.032,.221,-.13);
 beam(rubber,[px+.282,ph+.297,pz+.062],[px+.34,ph+.076,pz+.235],.014);
 beam(rubber,[px+.34,ph+.076,pz+.235],[px+.34,ph+.060,pz+.287],.014);
 const labelX=22.3,labelZ=23.738;
 box(steel,labelX,2.65,labelZ+.11,1.28,.085,.197);
 for(const side of [-1,1])box(metal,labelX+side*.54,2.56,labelZ+.077,.052,.23,.119);
 sign('ARCHIVES DU REFUGE','INDEX ET TÉMOIGNAGES',labelX,2.56,labelZ,{w:1.62,h:.43,yaw:Math.PI});
 // Local task lamps are selected by the existing pooled lighting budget.
 for(const x of [13.3,18.3,23.1]){
  fixture(x,2.98,22.95,1.95,0xffd5a5,warm,true);
 }
 // Salle de repos: reclaimed timber and acoustic felt on curved frames.
 // The television and its controls stay on their original mounting and axis.
 const loungeFelt=mat(0x514539,.88,0,{map:cloth.map,emissive:0x49352c,emissiveIntensity:.19});
 const loungeCopper=mat(0x9c6f4a,.56,.27,{emissive:0x634831,emissiveIntensity:.18});
 // Arrival from the west descent: threshold, trimmed jambs and service
 // furnishing stay on their actual supports, never in the door's sweep.
 {
  const d=REFUGE_DOORS.find(d=>d.id==='aegis-rest');
  for(const s of [-1,1]){
   const x=d.x+s*(d.width*.5+.191),z=d.z;
   box(dark,x,social+1.285,z+.122,.185,2.50,.085);
   box(metal,x,social+1.33,z+.177,.078,2.36,.041);
   box(loungeCopper,x,social+1.35,z+.203,.019,2.02,.019);
   const cx=x+s*.41;
   box(dark,cx,social+1.96,z+.184,.249,.460,.077);
   box(steel,cx,social+2.142,z+.236,.261,.081,.099);
   box(warm,cx,social+1.971,z+.240,.097,.192,.032);
   beam(metal,[cx,social+2.19,z+.195],[cx,social+2.69,z+.157],.018);
   for(const h of [2.26,2.51])box(steel,cx,social+h,z+.169,.078,.034,.046);
  }
  box(dark,d.x,social+.012,d.z+.116,d.width-.13,.022,.281);
  for(const z of [28.54,28.59,28.64,28.69])
   box(loungeCopper,d.x,social+.027,z,d.width-.245,.008,.019);
  // A low pile runner held below the doorway height, with no direction marks.
  put(seatG,loungeFelt,d.x,social+.012,29.52,2.21,.021,1.44);
  for(const side of [-1,1]){
   slab(loungeCopper,d.x+side*.979,social+.026,29.52,.021,.005,1.30);
   slab(loungeCopper,d.x,social+.026,29.52+side*.630,1.98,.005,.021);
  }
  // Existing surface furniture has a full footprint; nothing is attached
  // to the glass leaves. Planted feet and inset shelf read from the doorway.
  const a=LOUNGE_ENTRY_CONSOLE;
  const {x,z,y,w}=a;
  box(wood,x,y+.873,z,w,.099,.441);
  box(metal,x,y+.824,z,w-.027,.039,.423);
  for(const side of [-1,1])box(steel,x+side*.925,y+.433,z,.048,.826,.403);
  for(const hh of [.271,.560])box(wood,x,y+hh,z,w-.105,.048,.394);
  box(dark,x,y+.462,z-.187,w-.086,.715,.034);
  for(const dx of [-.632,0,.632])box(metal,x+dx,y+.414,z,.040,.29,.386);
  for(const zOff of [-.135,.121])for(const s of [-1,1])box(dark,x+s*.923,y+.029,z+zOff,.093,.052,.095);
  for(const [j,m] of [linen,olive,throwCloth,wood,wine].entries())
   box(m,x-.74+j*.104,y+.655,z+.008,.089,.129+(j%3)*.023,.222);
  for(const [j,m] of [paper,linen,olive].entries())
   box(m,x+.638,y+.300+j*.027,z+.020,.268,.024,.195);
  box(metal,x+.44,y+.935,z,.522,.024,.321);
  for(const zOff of [-.079,.070]){
   disc(olive,x+.495,y+.986,z+zOff,.063,.071);
   disc(dark,x+.495,y+1.025,z+zOff,.045,.009);
  }
 }
 const mediaX=-22.85,mediaZ=28.74;
 box(dark,mediaX,social+1.69,mediaZ-.130,4.35,2.88,.113);
 for(const side of [-1,1]){
  const cx=mediaX+side*1.53;
  // Tapered and curved slat profile, with a service gap for the existing LCD.
  for(let i=0;i<13;i++){
   const shift=(i-6)*.084,ell=Math.sqrt(1-(shift/.58)**2);
   const bottom=.44+.16*(1-ell),top=1.77+ell*1.27;
   box(i%3===0?loungeCopper:wood,cx+shift,social+(top+bottom)/2,mediaZ+.06,.047,top-bottom,.119);
  }
  for(const yy of [.42,3.04]){
   box(steel,cx,social+yy,mediaZ+.012,1.10,.052,.11);
   for(const dx of [-.49,.49])disc(metal,cx+dx,social+yy+.034,mediaZ+.047,.028,.017);
  }
  beam(steel,[cx,social+.43,mediaZ+.115],[cx,social+.43,mediaZ+.213],.025);
  box(dark,cx,social+.43,mediaZ+.215,.18,.11,.08);
 }
 // Surface conduit turns behind the frame and exits at the cable tray.
 beam(dark,[mediaX+2.01,social+.51,mediaZ+.092],[mediaX+2.01,social+2.88,mediaZ+.092],.021);
 for(const h of [.72,1.49,2.29,2.78])box(steel,mediaX+2.01,social+h,mediaZ+.092,.092,.063,.078);
 box(dark,mediaX+2.01,social+2.91,mediaZ+.099,.19,.16,.12);
 // Keep the task light; the room name is on its entrance.
 beam(warm,[mediaX-.76,social+2.40,mediaZ+.12],[mediaX+.76,social+2.40,mediaZ+.12],.018);
 // Acoustic baffles are on the solid west return. The rear glazing stays open.
 const acousticX=-25.60,acousticZ=33.20;
 for(let i=-5;i<=5;i++){
  const zz=acousticZ+i*.34,h=1.38-.032*i*i,bottom=social+1.12+.05*Math.abs(i);
  put(seatG,loungeFelt,acousticX,bottom+h/2,zz,.326,h,.135,[i*.024,Math.PI/2,0]);
  beam(loungeCopper,[acousticX+.074,bottom+.10,zz-.045],[acousticX+.074,bottom+h-.10,zz+i*.019],.013);
 }
 for(const h of [1.19,2.52]){
  box(dark,acousticX-.024,social+h,acousticZ,.145,.081,3.83);
  for(const z of [acousticZ-1.74,acousticZ+1.74])box(steel,acousticX,social+h,z,.11,.14,.12);
 }
 for(const cx of [-23,-15]){
  // Ceiling-mounted reading lights leave the view through the windows clear.
  for(const side of [-1,1]){
   const xx=cx+side*1.21,zz=34.55;
   box(dark,xx,social+3.64,zz,.198,.21,.23);
   beam(steel,[xx,social+3.65,zz],[xx,social+3.14,zz],.034);
   put(coneG,steel,xx,social+3.06,zz,.21,.15,.21);
   disc(warm,xx,social+2.977,zz,.17,.028);
  }
  lamps.push({x:cx,y:social+2.64,z:34.90,color:0xffc48d,intensity:44});
  // Flush inset rug. It fits under the sofa and stops before the circulation axis.
  put(seatG,loungeFelt,cx,social+.009,34.02,4.28,.016,2.67);
  for(const side of [-1,1]){
   box(loungeCopper,cx+side*2.00,social+.021,34.02,.022,.006,2.45);
   box(loungeCopper,cx,social+.021,34.02+side*1.18,3.92,.006,.026);
  }
 }
 // Salle de repos: the compact service cart is against the west return,
 // away from the original approach to both the couch and the television.
 {
  const {x,z,y,w,d}=LOUNGE_SERVICE;
  box(wood,x,y+.96,z,w,.081,d);
  box(metal,x,y+.904,z,w-.027,.032,d-.012);
  for(const yy of [.27,.58])box(dark,x,y+yy,z,w-.104,.048,d-.16);
  for(const dx of [-.235,.235])for(const dz of [-.68,.68]){
   box(steel,x+dx,y+.516,z+dz,.052,.87,.051);
   disc(dark,x+dx,y+.042,z+dz,.079,.077);
  }
  for(const zz of [z-.634,z+.634])beam(loungeCopper,[x-.18,y+.903,zz],[x+.26,y+.903,zz],.018);
  // Ceramic cups, filtered water jug and a catch tray all sit on the cart.
  box(metal,x,y+1.013,z-.347,.44,.024,.48);
  for(const [dx,dz] of [[-.105,-.43],[.075,-.29],[.102,-.50]]){
   disc(olive,x+dx,y+1.054,z+dz,.056,.091);
   disc(dark,x+dx,y+1.101,z+dz,.045,.009);
   const cx=x+dx,cz=z+dz;
   beam(metal,[cx+.047,y+1.078,cz],[cx+.086,y+1.067,cz],.012);
   beam(metal,[cx+.086,y+1.067,cz],[cx+.057,y+1.037,cz],.012);
  }
  put(coneG,metal,x,y+1.155,z+.36,.129,.277,.129);
  disc(dark,x,y+1.303,z+.36,.078,.024);
  beam(loungeCopper,[x+.07,y+1.260,z+.36],[x+.19,y+1.200,z+.36],.021);
  beam(loungeCopper,[x+.19,y+1.200,z+.36],[x+.11,y+1.12,z+.36],.021);
  for(let j=0;j<3;j++)put(seatG,linen,x,y+.32+j*.041,z+.31,.38,.041,.65,[0,j*.025,0]);
  // Upholstered bolsters sit on the surviving detailed sofa models.
  for(const cx of [-23,-15]){
   for(const [i,t] of [-1.46,1.43].entries())
    put(seatG,i?linen:throwCloth,cx+t,social+.737,34.97,.329,.393,.376,[.31,i?-.19:.23,i?.11:-.14]);
   put(seatG,throwCloth,cx+1.18,social+.505,34.70,.397,.053,.54,[0,-.153,0]);
   put(seatG,linen,cx+1.16,social+.529,34.61,.393,.017,.336,[0,-.153,0]);
  }
 }
 // Forum briefing: shelves and documents belong to the existing briefing
 // table; no new station, arrow, sign or floor obstruction.
 {
  const x=-18.0,y=social,z=22.40;
  put(seatG,olive,x+1.76,y+1.054,z-.61,.43,.032,.42);
  for(const [i,rx,rz] of [[0,1.77,-.73],[1,1.72,-.53],[2,1.86,-.51]]){
   box(piping,x+rx,y+1.08+i*.010,z+rz,.19,.014,.137,i*.11);
   box(paper,x+rx,y+1.09+i*.010,z+rz,.156,.006,.117,i*.11);
  }
  for(const [u,v] of [[-1.42,.51],[1.55,.53]]){
   box(metal,x+u,y+.052,z+v,.182,.093,.173);
   box(steel,x+u,y+.435,z+v,.102,.727,.092);
   beam(steel,[x+u,y+.27,z+v],[x+u*.58,y+.89,z+v],.038);
  }
 }
 // Cable trays are anchored to the rear structural wall above head height.
 for(const deck of [social,service]){
  beam(steel,[-25.5,deck+3.55,13.25],[25.5,deck+3.55,13.25],.065);
  beam(dark,[-25.5,deck+3.43,13.28],[25.5,deck+3.43,13.28],.045);
  for(let x=-25;x<26;x+=2.5)box(metal,x,deck+3.50,13.25,.12,.32,.18);
 }
 furnishResistanceBank({y:social,box,slab,beam,disc,fixture,sign,mat,
  materials:{steel,dark,metal,concrete,wood,paper,rubber,warm,neutralWork}});
 furnishLyluDorm(T,{low,put,box,beam,disc,fixture,sign,mat,geometries,seatG,materials:{steel,dark,metal,wood,cloth,warm,neutralWork}});
 const cavern=createRefugeCavern(T,{low,referenceLight:true});root.add(cavern.root);
 // Porous rock shoulders continue around the visible cutaway. They sit outside
 // the playable outline and keep the refuge buried rather than floating.
 const rockGeos=Array.from({length:5},(_,style)=>{
  const g=new T.SphereGeometry(1,low?13:18,low?8:12),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const xx=p.getX(i),yy=p.getY(i),zz=p.getZ(i),k=1+Math.sin(xx*11.4+yy*6.8+zz*7.9+style)*.12+Math.cos(xx*4-yy*8.2+style)*.14;
   p.setXYZ(i,xx*k,yy*k,zz*k);
  }
  g.computeVertexNormals();geometries.push(g);return g;
 });
 for(let i=0;i<46;i++){
  const x=(random()-.5)*57,z=25+random()*16,y=-14.5+random()*1.7;
  const sx=2.3+random()*3.7,sy=2.3+random()*2.0,sz=2.6+random()*3.1,yaw=random()*1.7;
  put(rockGeos[i%5],i%3?fossil:shale,x,lowBedRockCenterY(y,sx,sy,sz),z,sx,sy,sz,[.19,yaw,0]);
 }
 const planterBlender=planterKit&&mountAegisCourPlanter(T,root,planterKit,{
  Steel:metal,Graphite:dark,StoneArmor:trim,Zinc:steel,AgedCopper:rangeCopper,GardenHose:rubber,Marking:hazard
 },low);
 if(planterBlender)geometries.push(...planterBlender.geometries);
 const cour=createCourTree(T,{low,bark,steel,pink,stone:trim,soil:barkLight,hasBlenderPlanter:!!planterBlender});
 cour.root.position.set(COURTYARD_SHAFT.x,social,COURTYARD_SHAFT.z);root.add(cour.root);
 lamps.push({x:0,y:social+2,z:33,color:0xe9a9ac,intensity:12});
 // Refuge banners are fabric on a bolted rod; the cutaway reveals their folds.
 const emblems=document.createElement('canvas');emblems.width=192;emblems.height=256;
 const ctx=emblems.getContext('2d');ctx.fillStyle='#752b4d';ctx.fillRect(0,0,192,256);
 for(let i=0;i<1900;i++){ctx.fillStyle=i%2?'#ffffff0d':'#2b13242c';ctx.fillRect(random()*192,random()*256,2,2);}
 ctx.lineWidth=7;ctx.strokeStyle='#eee0de';ctx.beginPath();ctx.moveTo(53,139);ctx.lineTo(95,59);ctx.lineTo(139,139);ctx.lineTo(96,118);ctx.closePath();ctx.stroke();
 ctx.font='700 25px system-ui';ctx.textAlign='center';ctx.fillStyle='#eee0de';ctx.fillText('AEGIS',96,184);
 const map=new T.CanvasTexture(emblems);map.colorSpace=T.SRGBColorSpace;textures.push(map);
 const bannerMat=mat(0xffffff,.91,0,{map,side:T.DoubleSide});
 const crest=document.createElement('canvas');crest.width=crest.height=256;
 const paint=crest.getContext('2d');paint.drawImage(emblems,25,48,142,146,0,0,256,256);
 paint.globalCompositeOperation='destination-out';
 for(let i=0;i<3200;i++){const c=random();paint.fillStyle='rgba(0,0,0,'+c.toFixed(2)+')';paint.fillRect(random()*256,random()*256,1.4+random()*3.2,1.1+random()*3.2);}
 const crestMap=new T.CanvasTexture(crest);crestMap.colorSpace=T.SRGBColorSpace;textures.push(crestMap);
 const crestMat=mat(0xd0a6b0,.85,0,{map:crestMap,transparent:true,opacity:.38,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 const emblemGeometry=new T.PlaneGeometry(3.0,3.0),emblem=new T.Mesh(emblemGeometry,crestMat);
 emblem.rotation.x=-Math.PI/2;emblem.position.set(.13,social+.057,34.77);emblem.renderOrder=2;root.add(emblem);geometries.push(emblemGeometry);
 const bannerG=new T.PlaneGeometry(1.38,1.88,12,10),position=bannerG.attributes.position;
 for(let i=0;i<position.count;i++){const xx=position.getX(i),yy=position.getY(i);position.setZ(i,Math.sin(xx*13+yy*1.4)*.062*(1.05-yy));}
 bannerG.computeVertexNormals();geometries.push(bannerG);
 const flags=[];
 for(const [x,y,z] of [[-25,social+2.61,15.5],[10.23,social+2.53,17.1],[-5,upper+2.92,13.0],[23,upper+2.70,13.0]]){
  beam(steel,[x-.79,y+.95,z],[x+.79,y+.95,z],.038);box(metal,x,y+.96,z-.125,1.67,.17,.21);
  const flag=new T.Mesh(bannerG,bannerMat);flag.position.set(x,y,z+.03);root.add(flag);flags.push(flag);
 }
 const life=createRefugeLife(T,root,{low,maraHere,renderer});
 const canteen=createCanteenArt(T,materials,social,{low,finishes,canteenKit}),forum=createForumWelcome(T,materials,social,{low,finishes,forumKit});root.add(canteen.root,forum.root);
 for(const {x,z} of REFUGE_PLANTERS){
  put(coneG,trim,x,social+.25,z,.34,.49,.34);disc(bark,x,social+.48,z,.24,.025);
  for(let k=0;k<10;k++){
   const t=k*2.399,top=[x+Math.cos(t)*(.10+random()*.24),social+.66+random()*.63,z+Math.sin(t)*(.10+random()*.24)];
   beam(green,[x,social+.51,z],top,.018);
   put(ovalG,k%2?moss:green,...top,.13,.22,.071,[random(),t,.65]);
  }
 }
 const referenceLighting=createAegisReferenceLighting(T,root,{low,steel,metal,dark,pink,warm,neutralWork,box,beam,fixture,lamps});
 let instances=0,triangles=0;
 for(const {geometry,m,ceiling,matrix} of groups.values()){
  const batch=new T.InstancedMesh(geometry,m,matrix.length);
  batch.name='AEGIS / '+(ceiling?'plafond':'architecture et mobilier');matrix.forEach((value,i)=>batch.setMatrixAt(i,value));
  batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();batch.receiveShadow=!low;
  (ceiling?ceilings:root).add(batch);instanceMeshes.push(batch);instances+=matrix.length;
  triangles+=matrix.length*(geometry.index?.count??geometry.attributes.position.count)/3;
 }
 ceilings.visible=false;
 // A small light pool follows a player or overview camera between sectors.
 const lanterns=createLanterns(T,{low,wood,dark,metal,cloth,lamps});
 root.add(lanterns.root);
 const lights=Array.from({length:low?3:5},()=>{const l=new T.PointLight(0xffcea5,0,15,2);root.add(l);return l;});
 const cutawayLights=[{x:-7,y:social+2.9,z:45,color:0xffd0af,intensity:80},{x:0,y:social+3,z:32.3,color:0xf7a4ae,intensity:21},{x:19,y:social+2.6,z:24,color:0xffd0a0,intensity:68},{x:-18,y:social+3,z:22,color:0xffb98a,intensity:70},{x:-9,y:service+3.1,z:31,color:0xffd0ac,intensity:65}];
 lamps.push(...UPPER_WORK_LIGHTS,...DORM_ANNEX_LIGHTS);
 const ranked=lamps.map(info=>({info,range:0}));let nextLights=-Infinity,cutaway=false;
 function update(t,player,complete){
  lanterns.update(t,player);
  if(!player||player.z>10&&player.elevation>-7.4)cour.update(t);
  galleyExhaust.update(t,player);
  referenceLighting.update(player);
  life.update(t,player,complete);const phase=refugeLifePhase(complete);canteen.update(phase);forum.update(AEGIS_LIFE[phase]);
  if(t>=nextLights||t<nextLights-.25||cutaway!==!player){
   cutaway=!player;
   nextLights=t+.25;
   const px=player?.x??0,py=player?.elevation??social,pz=player?.z??28;
   for(const r of ranked){const dy=r.info.y-py;r.range=(r.info.x-px)**2+(dy-1.6)**2*2+(r.info.z-pz)**2+(dy<.15||dy>4.25?100000:0);}
   ranked.sort((a,b)=>a.range-b.range);
   lights.forEach((light,i)=>{const a=cutaway?cutawayLights[i]:ranked[i].info;light.position.set(a.x,a.y,a.z);light.color.setHex(a.color);light.intensity=cutaway||ranked[i].range<225?a.intensity:0;});
  }
  for(let i=0;i<flags.length;i++)flags[i].rotation.y=Math.sin(t*.68+i)*.047;

 }
 update(0);
 return{root,update,briefingDisplay,rdDialogue:life.rdDialogue,setResidentNavigation:life.setNavigation,nanoStaffVisualsReady:life.nanoStaffVisualsReady,residentOccupants:life.residentOccupants,tenues:life.tenues,habilleur:life.habilleur,updateDaylight:referenceLighting.updateDaylight,updateCeilings:publicCeilings.applyPlayer,ready:cavern.ready,setInterior(value,cutaway){ceilings.visible=!!value;cavern.setCutaway(cutaway);lanterns.setCutaway(cutaway);referenceLighting.setCutaway(cutaway);},snapshot:()=>({briefingFeed:briefingFeed.stats(),briefingMap:briefingDisplay?.snapshot(),upperGallery:upperGallery.stats(),revision:9,referenceLighting:referenceLighting.stats(),ceilings:publicCeilings.stats(),shaft:cavern.snapshot(),galleyExhaust:galleyExhaust.snapshot(),courtyardTree:{triangles:cour.triangles,batches:cour.batches,planterBlender:!!planterBlender},life:life.stats(),canteen:{...canteen.snapshot(),diningBlender:diningBlender?{assemblies:diningBlender.assemblies,batches:diningBlender.batches,triangles:diningBlender.triangles}:null},forum:forum.snapshot(),library:{stacks:libraryStacks,front:ARCHIVE_INDEX.front,index:true,taskFixtures:3,seats:ARCHIVE_CHAIRS.length},freightBays:1,sasBlender:!!sasBlender,briefingBlender:!!briefingBlender,vents:REFUGE_VENTS.length,levels:3,stairs:REFUGE_STAIRS.length,landingBlender:landingBlender?{rails:landingBlender.rails,posts:landingBlender.posts,batches:landingBlender.batches,triangles:landingBlender.triangles}:null,stairBlender:stairBlender?{flights:stairBlender.flights,batches:stairBlender.batches,triangles:stairBlender.triangles}:null,people:REFUGE_STAFF.length,instances,triangles,batches:instanceMeshes.length,rooms:REFUGE_ROOMS.length,lights:lights.length}),dispose(){briefingFeed.dispose();briefingDisplay?.dispose();upperGallery.dispose();publicCeilings.dispose();
  galleyExhaust.dispose();life.dispose();canteen.dispose();forum.dispose();cour.dispose();cavern.dispose();lanterns.dispose();referenceLighting.dispose();root.removeFromParent();for(const mesh of instanceMeshes)mesh.dispose();
  for(const g of geometries)g.dispose();for(const m of own)m.dispose();for(const t of textures)t.dispose();
  const disposables=new Set();for(const s of signs)s.traverse(o=>{if(o.geometry)disposables.add(o.geometry);if(o.material){disposables.add(o.material);if(o.material.map)disposables.add(o.material.map);}});for(const d of disposables)d.dispose();
 }};
}
