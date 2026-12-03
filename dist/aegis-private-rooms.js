import {bevelBox,merge} from './geo.js';
import {domesticLine} from './aegis-domestic-lines.js';

export const PRIVATE_ROOM_PATCHES=Object.freeze({
 recharge:Object.freeze({x:0,z:6.65,y:.60}),salon:Object.freeze({x:2.91,z:-1.64,y:1.55}),
 archives:Object.freeze({x:.90,z:-7.68,y:.862}),dortoir:Object.freeze({x:-7.68,z:-5.11,y:1.05}),
 bain:Object.freeze({x:8.21,z:-11.15,y:1.70})
});

// Only the old exposed central charging wires and the archive book's baked
// activation halo. Do not remove the two animated companion charging rings.
export function removeObsoletePrivateDetails(primitives){
 const removed={archiveHalo:0,chargingFloorLeads:0};
 for(const {material,geometry:g} of primitives){
  const key=material==='Néon rose'?'archiveHalo':material==='Cuir et joints'?'chargingFloorLeads':null;
  if(!key||!g.index)continue;
  const [xmin,xmax,ymin,ymax,zmin,zmax]=key==='archiveHalo'?[-.37,.37,.894,.924,-8.37,-7.63]:[-1.16,1.16,.041,.175,6.62,7.17];
  const p=g.attributes.position,i=g.index,keep=[];
  const within=j=>p.getX(j)>xmin&&p.getX(j)<xmax&&p.getY(j)>ymin&&p.getY(j)<ymax&&p.getZ(j)>zmin&&p.getZ(j)<zmax;
  for(let n=0;n<i.count;n+=3){
   const a=i.getX(n),b=i.getX(n+1),c=i.getX(n+2);
   if(within(a)&&within(b)&&within(c))removed[key]++;
   else keep.push(a,b,c);
  }
  if(keep.length!==i.count)g.setIndex(keep);
 }
 return removed;
}

export function createPrivateRoomArt(T,materials,{low=false}={}){
 const root=new T.Group();root.name='AEGIS / cinq pièces privées';
 const regions=new Map(),geos=[],own=[];
 const create=(name,color,roughness=.74,metalness=.1)=>{
  const m=new T.MeshStandardMaterial({name:'AEGIS privé / '+name,color,roughness,metalness});own.push(m);return m;
 };
 const dark=materials.get('Cadres anthracite')||create('cadre',0x272932);
 const gun=materials.get('Métal brossé')||create('métal',0x6a6d74,.53,.52);
 const rubber=materials.get('Cuir et joints')||create('joints',0x24262a,.85,.03);
 const wood=create('noyer fumé',0x5d3828,.85,.04);
 const stone=create('émail pierre',0xb7af97,.71,.12);
 const brass=create('cuivre patiné',0x9b694c,.47,.61);
 const amber=create('veille ambre',0xf3bd74,.45,.03);amber.emissive.setHex(0xf4a35a);amber.emissiveIntensity=.61;
 const rose=materials.get('Néon rose')||amber,blue=materials.get('Néon bleu')||amber;
 let room='recharge';
 function put(m,g,x=0,y=0,z=0){
  if(g.index){const h=g.toNonIndexed();g.dispose();g=h;}
  g.translate(x,y,z);
  if(!regions.has(room))regions.set(room,new Map());
  const bin=regions.get(room);if(!bin.has(m))bin.set(m,[]);bin.get(m).push(g);
 }
 function box(m,x,y,z,w,h,d){
  put(m,Math.min(w,h,d)<.055?new T.BoxGeometry(w,h,d):bevelBox(w,h,d,.024,1),x,y,z);
 }
 function cyl(m,x,y,z,r,h,axis='y',s=low?10:16){
  const g=new T.CylinderGeometry(r,r,h,s);
  if(axis==='z')g.rotateX(Math.PI/2);if(axis==='x')g.rotateZ(Math.PI/2);put(m,g,x,y,z);
 }
 const cable=(m,p,r,bellows=0)=>put(m,domesticLine(T,p,r,{low,bellows}));
 const foot=(x,z)=>cyl(rubber,x,.875,z,.030,.023);
 // Entrance: retrofit the in-place console, whose front used to be blank.
 // Leads turn away from the access path; no open cable crosses the threshold.
 box(gun,0,.54,6.855,.64,.76,.045);
 box(wood,0,.58,6.886,.586,.681,.032);
 box(dark,0,.444,6.911,.493,.390,.024);
 for(let i=0;i<5;i++){
  const y=.32+i*.063;
  box(gun,0,y,6.935,.432,.022,.028);
  for(const x of [-.224,.224])cyl(dark,x,y,6.954,.010,.015,'z',6);
 }
 for(const s of [-1,1]){
  const X=s*.216,light=s<0?rose:blue;
  box(dark,X,.766,6.919,.108,.122,.040);
  cyl(brass,X,.765,6.946,.027,.028,'z');
  cyl(light,X,.765,6.967,.013,.012,'z');
  box(dark,s*.292,.179,6.805,.092,.084,.093);
  // A pair of clipped returns hidden behind the screens, off the entry side.
  cable(rubber,[[s*.31,.18,6.832],[s*.38,.116,6.749],[s*.63,.091,6.651],[s*.91,.091,6.64],[s*1.167,.126,6.689]],.040,.054);
  for(const x of [.48,.87])box(gun,s*x,.11,6.655,.076,.083,.111);
  box(gun,s*1.184,.152,6.692,.087,.134,.149);cyl(brass,s*1.157,.143,6.695,.055,.043,'x');
 }
 box(amber,0,.655,6.947,.231,.016,.009);
 // Salon: battens mounted on backing rails either side of the recycler.
 room='salon';
 for(const [z,n] of [[-2.79,4],[-.50,4]]){
  box(dark,2.88,1.56,z,.055,1.05,.406);
  for(const h of [1.12,2.02])box(gun,2.84,h,z,.047,.049,.424);
  for(let i=0;i<n;i++)box(wood,2.823,1.57,z+(i-1.5)*.084,.071,.933-.05*(i%2),.052);
 }
 // Archives: a grounded analog reader, behind the existing book's clear edge.
 room='archives';
 for(const x of [.66,1.14])for(const z of [-7.85,-7.52])foot(x,z);
 box(dark,.90,.948,-7.68,.554,.136,.398);
 box(wood,.90,.985,-7.68,.537,.098,.384);
 box(gun,.90,1.039,-7.68,.505,.026,.354);
 for(const x of [.772,1.025]){
  cyl(dark,x,1.060,-7.72,.103,.015);
  cyl(brass,x,1.072,-7.72,.091,.012);
  cyl(dark,x,1.081,-7.72,.055,.010);
  cyl(gun,x,1.088,-7.72,.024,.016);
  for(let i=0;i<4;i++){const t=i*Math.PI/2+Math.PI/4;cyl(dark,x+Math.cos(t)*.066,1.082,-7.72+Math.sin(t)*.066,.015,.007);}
 }
 box(dark,.90,1.062,-7.581,.202,.028,.052);
 box(amber,.90,1.081,-7.578,.138,.011,.021);
 cyl(brass,1.137,.972,-7.469,.028,.023,'z');
 for(let i=0;i<3;i++)box(gun,.697+i*.045,.977,-7.468,.022,.036,.014);
 cable(rubber,[[1.132,.934,-7.884],[1.12,.875,-7.967],[1.21,.862,-8.13],[1.26,.862,-8.25],[1.33,.878,-8.325]],.014);
 box(dark,1.331,.886,-8.329,.078,.050,.090);
 // Bedroom: shallow shelves are wall-fastened and kept below the headboard
 // art and above the original outlets. Personal controls have visible leads.
 room='dortoir';
 for(const [x,accent] of [[-9.0,rose],[-6.45,blue]]){
  box(wood,x,1.063,-5.216,.651,.058,.235);
  for(const s of [-1,1]){
   box(gun,x+s*.231,.984,-5.157,.040,.156,.118);
   cyl(brass,x+s*.231,1.020,-5.202,.013,.019,'z',6);
  }
  box(dark,x-.107,1.142,-5.229,.190,.097,.088);
  box(stone,x-.107,1.162,-5.276,.144,.069,.026);
  box(accent,x-.087,1.159,-5.292,.056,.015,.008);
  box(stone,x+.159,1.102,-5.236,.133,.026,.110);
  box(brass,x+.198,1.125,-5.229,.073,.018,.018);
  cable(rubber,[[x-.193,1.12,-5.259],[x-.251,1.067,-5.285],[x-.261,.974,-5.231],
   [x-.204,.890,-5.167],[x-.115,.853,-5.160],[x-.061,.806,-5.176]],.0095);
  box(dark,x-.067,.811,-5.187,.027,.038,.026);
 }
 // Bathroom: perimeter joint and solid split side strips cover the visible
 // gap beside the framed mirror, without masking its glass or adding depth
 // to the walkway. The small lip supports the existing countertop.
 room='bain';
 box(dark,8.205,1.70,-11.185,1.884,1.328,.030);
 for(const x of [7.315,9.095]){
  box(brass,x,1.69,-11.131,.064,1.246,.050);
  for(const y of [1.172,2.236])cyl(gun,x,y,-11.100,.013,.009,'z',6);
 }
 for(const y of [1.043,2.362])box(brass,8.205,y,-11.13,1.831,.052,.043);
 // Bathroom objects that read at eye level without extending the counter.
 box(stone,8.793,.932,-10.504,.230,.025,.113);
 for(const x of [8.716,8.871])cyl(brass,x,.956,-10.513,.040,.036);
 cyl(dark,8.716,1.011,-10.513,.036,.080);
 cyl(stone,8.871,.991,-10.513,.033,.052);
 let triangles=0,batches=0;
 for(const [name,map] of regions){
  const group=new T.Group();group.name='AEGIS privé / '+name;root.add(group);
  for(const [mat,list] of map){
   const g=merge(list);for(const q of list)q.dispose();geos.push(g);triangles+=g.attributes.position.count/3;batches++;
   const mesh=new T.Mesh(g,mat);mesh.receiveShadow=!low;group.add(mesh);
  }
 }
 return{root,snapshot:()=>({rooms:[...regions.keys()],triangles,batches}),dispose(){root.removeFromParent();geos.forEach(g=>g.dispose());own.forEach(m=>m.dispose());}};
}
