import {Assembly,matrix} from './geo.js';
import {APARTMENT_V3_ROOMS} from './aegis-apartment-v3.js?v=carrelage-1';

// Roof and lighting stay visual only. Existing walls, doors and ceiling
// clearance colliders are still authoritative.
export const APARTMENT_CEILING_ZONES=Object.freeze([
 ...APARTMENT_V3_ROOMS.filter(r=>r.id!=='salon').map(r=>({...r,style:r.id.startsWith('suite')?'domestic':'service'})),
 {id:'foyer-salon-bureau',bounds:[-4.55,-11.35,4.55,11.45],style:'domestic'}
]);

// The former roof batch also contains the load-bearing entrance and its
// lintel. Replace only the six lamp crossbars, not all of "Toiture technique".
const oldRibs=[-9,-5,-1,3,7,10];
export function retireApartmentCeiling(T,primitives){
 let lamps=0,ribs=0;
 for(const {geometry:g,material} of primitives){
  if(!['Toiture technique','Néons de plafond'].includes(material)||!g.index)continue;
  const p=g.attributes.position,kept=[];
  for(let i=0;i<g.index.count;i+=3){
   const f=[g.index.getX(i),g.index.getX(i+1),g.index.getX(i+2)];
   if(material==='Néons de plafond'&&f.every(j=>p.getY(j)>3.48&&p.getY(j)<3.52)){lamps++;continue;}
   if(material==='Toiture technique'&&oldRibs.some(z=>f.every(j=>p.getY(j)>3.52&&p.getY(j)<3.64&&Math.abs(p.getZ(j)-z)<.12))){ribs++;continue;}
   kept.push(...f);
  }
  g.setIndex(new T.BufferAttribute(g.index.array.constructor.from(kept),1));
 }
 return {lamps,ribs};
}

// Closed folded profile: wide anchor lip, inward folds, narrow box-section
// below. Reuse it for casing and structural members; one mesh per material.
function foldedChannel(T){
 const s=new T.Shape();
 s.moveTo(-.5,.5);s.lineTo(-.5,.24);s.lineTo(-.29,.24);s.lineTo(-.22,-.5);
 s.lineTo(.22,-.5);s.lineTo(.29,.24);s.lineTo(.5,.24);s.lineTo(.5,.5);s.closePath();
 const g=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,steps:1});
 g.translate(0,0,-.5);return g;
}
export function createAegisCeilingKit(T,materials,zones,{name='AEGIS / plafonds ajustés',low=false}={}){
 const root=new T.Group();root.name=name;
 const skin=(materials.get('Toiture technique')??materials.get('Acier patiné'))?.clone()??new T.MeshStandardMaterial({color:0x202534,roughness:.72});
 skin.color.multiplyScalar(1.38);skin.metalness*=.48;
 const frame=materials.get('Cadres anthracite')??skin;
 const zinc=materials.get('Métal brossé')??frame;
 const amber=new T.MeshBasicMaterial({color:0xffdfa9,toneMapped:false});
 const ice=new T.MeshBasicMaterial({color:0xd9efff,toneMapped:false});
 const cube=new T.BoxGeometry(1,1,1),fold=foldedChannel(T);
 const screw=new T.CylinderGeometry(.026,.026,.016,6);
 const meshes=[],sectors=[];let luminaires=0,vents=0,ribs=0,triangles=0;
 for(const zone of zones){
  const [x0,z0,x1,z1]=zone.bounds,top=zone.top??3.65,w=x1-x0,d=z1-z0;
  const cx=(x0+x1)/2,cz=(z0+z1)/2,n=Math.max(2,Math.ceil(d/3.25)),bay=d/n;
  const group=new T.Group();group.name='Plafond / '+zone.id;root.add(group);sectors.push({group,x0,z0,x1,z1,floor:zone.y??0});
  const a=new Assembly(),domestic=zone.style==='domestic';
  const bedroom=zone.id.startsWith('suite-')||zone.id==='resident-dorm';
  const put=(g,m,x,y,z,sx,sy,sz,yaw=0)=>a.add(g,m,matrix([x,y,z],[0,yaw,0],[sx,sy,sz]),false);
  const box=(...args)=>put(cube,...args);
  for(let i=0;i<n;i++){
   const z=z0+(i+.5)*bay;
   box(skin,cx,top-.037,z,w-.025,.064,bay-.032);
   // Continuous seam cover and a wider folded crossmember every other bay.
   if(i)put(fold,frame,cx,top-(domestic?.082:.112),z-bay/2,domestic?.14:.24,domestic?.105:.175,w-.038,Math.PI/2);
   if(i)ribs++;
   const row=w>9?[-.23,.23]:[0];
   for(const u of row){
    const x=cx+w*u,length=Math.min(domestic?1.52:2.5,w*.57,bay-.36),depth=domestic?.38:.31;
    box(frame,x,top-.103,z,length+.16,.078,depth+.13);
    put(fold,zinc,x,top-.154,z,depth+.025,.081,length+.08,Math.PI/2);
    box(bedroom?frame:domestic?amber:ice,x,top-.201,z,length,.021,depth*.73);
    for(const side of [-1,1]){
     box(frame,x+side*(length/2-.022),top-.21,z,.052,.018,depth+.016);
     if(!low)put(screw,zinc,x+side*(length/2+.035),top-.199,z,1,1,1);
    }
    luminaires++;
   }
  }
  // Slim return-air grilles sit against an actual panel, never in the walk
  // volume. Slats frame a recessed dark cavity, not a floating plate.
  if(!domestic){
   const gx=x1-Math.min(.62,w*.14),gy=top-.104;
   box(frame,gx,gy,cz,.51,.092,.88);
   box(zinc,gx,gy-.055,cz,.46,.046,.83);
   box(frame,gx,gy-.081,cz,.382,.018,.712);
   for(let j=0;j<6;j++)box(zinc,gx,gy-.096,cz-.29+j*.115,.36,.025,.031);
   vents++;
  }
  for(const mesh of a.build(group)){
   mesh.receiveShadow=!mesh.material.isMeshBasicMaterial;mesh.geometry.computeBoundingSphere();
   triangles+=(mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3;meshes.push(mesh);
  }
  for(const i of a.items)i.geometry.dispose();
 }
 cube.dispose();fold.dispose();screw.dispose();
 return {root,stats:()=>({zones:zones.length,ribs,luminaires,vents,triangles,batches:meshes.length}),setVisible(on){root.visible=!!on;},applyPlayer(player){
  // Behind separate floors or masonry, distant ceilings contribute no
  // visible detail. Keep adjoining rooms and both sides of a stair landing.
  for(const {group,x0,z0,x1,z1,floor} of sectors){
   const dx=player?Math.max(x0-player.x,player.x-x1,0):0,dz=player?Math.max(z0-player.z,player.z-z1,0):0;
   group.visible=!player||Math.abs(player.elevation-floor)<3.05&&dx*dx+dz*dz<196;
  }
 },dispose(){
  root.removeFromParent();for(const mesh of meshes)mesh.geometry.dispose();skin.dispose();amber.dispose();ice.dispose();
 }};
}
