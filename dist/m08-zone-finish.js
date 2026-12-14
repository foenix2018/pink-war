import {janusRoofBands} from './m08-joint-roofs.js';

export const JANUS_PERIMETER=Object.freeze([
 {id:'ateliers-ouest',axis:'z',fixed:-98,a:10,b:70,h:14},
 {id:'ateliers-sud',axis:'x',fixed:70,a:-98,b:-45,h:14},
 {id:'securite-ouest',axis:'z',fixed:-98,a:-40,b:10,h:8},
 {id:'archives-ouest',axis:'z',fixed:-98,a:-98,b:-40,h:9},
 {id:'archives-nord',axis:'x',fixed:-98,a:-98,b:-35,h:9},
 {id:'supervision-nord',axis:'x',fixed:-98,a:35,b:75,h:14}
].map(Object.freeze));

export function janusPerimeterColliders(){
 return JANUS_PERIMETER.map(r=>{
  const mid=(r.a+r.b)*.5,span=(r.b-r.a)*.5,along=r.axis==='x';
  return {x:along?mid:r.fixed,z:along?r.fixed:mid,hx:along?span:.25,hz:along?.25:span,y:0,height:r.h,kind:'wall',look:'janus-infill',
   surface:'concrete',id:'janus-infill-'+r.id,navPad:.7};
 });
}
export const JANUS_SERVICE_LIGHTS=Object.freeze([
 ['entree',-36,2.77,75.31,0xc3d7dc,52,13],
 ['quai',12,2.54,61.86,0xe3d3bb,38,12],
 ['ateliers',-57,4.62,39.12,0xc2e4ff,52,15],
 ['centre',7.0,15.10,23.0,0xd4e7fc,62,20],
 ['couloir',-26,3.42,-.57,0xb7d4ee,28,11],
 ['securite',-82,4.07,-39.55,0xaedaf9,32,12],
 ['archives',-74,3.253,-64.066,0x83bacf,35,11],
 ['galerie',-11.45,3.45,-54.54,0xc6deeb,55,14],
 ['supervision',55,4.75,-87.88,0xb7d9f1,32,12],
 ['antenne',90,8.52,-89.73,0xbccfea,18,8],
 ['ascenseur',88,4.66,-1.62,0xf2e5cf,53,13]
].map(([id,x,y,z,color,intensity,range])=>Object.freeze({id,x,y,z,color,intensity,range})));

export const JANUS_WORK_LAMPS=Object.freeze([22.94,58.94].flatMap(z=>[-69,-56,-43].map(x=>
 Object.freeze({x,z,y:6.25,roof:14,area:'ateliers',range:16,intensity:162,color:0xdfebf5})
)));
const TARGETS=Object.freeze({
 entree:[-31.0,0,78.5],quai:[12,.25,58],ateliers:[-57,1.05,42],centre:[12,1,16],
 couloir:[-23,.18,-6],securite:[-78,1.0,-32],archives:[-72,.35,-60],
 galerie:[-8.5,1.50,-51.8],supervision:[55,1.00,-79],antenne:[90,6.12,-87],ascenseur:[88,.18,-6.8]
});
export const janusServiceAim=id=>TARGETS[id];

export function planJanusCeilingLights(areas){
 return areas.flatMap(a=>janusRoofBands(a).flatMap(({from,to})=>{
  if(to-from<1.6||(a.id==='ascenseur'&&to>-2&&from<10))return [];
  const w=a.x2-a.x1,industrial=['ateliers','centre'].includes(a.id);
  return (industrial?[a.x1+w*.24,a.x2-w*.24]:[a.x1+w*.5]).map(x=>({
   x,y:a.roof-.89,z:(from+to)*.5,area:a.id,range:Math.max(14,a.roof+5),intensity:industrial?132:a.id==='couloir'?58:81,
   diffuse:!industrial||x<a.x1+w*.5,color:industrial?0xcde1fc:['archives','securite','supervision'].includes(a.id)?0xb4d5ef:0xe6e1d7
  }));
 }));
}
const segments=Object.freeze({
 entree:[[-42,-30,73.75,74.18,'amber'],[-28.50,-21.5,75.6,75.78,'neutral']],
 quai:[[6,18,58.4,58.67,'neutral'],[19,82,91.46,91.77,'neutral'],[36.5,43.5,57.22,57.34,'amber'],[60.5,67.5,57.22,57.34,'amber']],
 ateliers:[[-74,-46,24.51,24.66,'amber'],[-74,-46,55.33,55.46,'amber'],[-83,-26,45.21,45.29,'neutral']],
 centre:[[10.2,29.8,-7.67,-7.39,'cool'],[10.2,29.8,7.40,7.64,'cool']],
 couloir:[[-43.62,-6.43,-19.02,-18.80,'cool'],[-43.62,-6.43,-1.16,-.95,'cool']],
 securite:[[-93,-49,-34.9,-34.67,'cool'],[-93,-49,-8.70,-8.51,'neutral']],
 archives:[[-92,-47,-94.5,-94.25,'cool'],[-92,-47,-64.4,-64.16,'cool']],
 galerie:[[-31,31,-53.62,-53.42,'cool'],[-30,32,-42.77,-42.62,'neutral']],
 supervision:[[37.7,71.8,-43.1,-42.85,'cool']],
 antenne:[[82.25,95.4,-94.6,-94.47,'cool'],[84,90,-54.68,-54.55,'neutral']],
 ascenseur:[[82.9,93.1,-5.58,-5.33,'neutral'],[85.9,90.1,-3.3,-3.07,'amber']]
});
const near=(x,z,a)=>x>a.x1&&x<a.x2&&z>a.z1&&z<a.z2;
export function renderJanusZoneFinish({AREAS,M,piece,box,floorRect,screenMaterial,low}){
 const count={},set=(id,...args)=>{piece(...args);count[id]=(count[id]||0)+1;};
 const gate='entree',dock='quai',lab='securite';
 const line={neutral:M.routeGray,cool:M.routeCool,amber:M.routeAmber};
 for(const a of AREAS)for(const [x1,x2,z1,z2,id] of (['entree','quai','ateliers','antenne'].includes(a.id)?segments[a.id]:[])){
  // Living traffic stripes in actual floor paint, not giant neon UI guides.
  const length=x2-x1,step=length>35?10:length;
  for(let dx=0;dx<length;dx+=step)floorRect(line[id],x1+dx,Math.min(x1+dx+step-.39,x2),z1,z2,.018);
  count[a.id]=(count[a.id]||0)+1;
 }
 // Entrance: the weather spur bears on the guardhouse top. The light is on the outside underside.
 for(const x of [-38.24,-33.76]){
  set(gate,M.plate,x,2.81,75.31,.27,.11,1.3);
  set(gate,M.steel,x,2.76,75.43,.17,.22,.11);
 }
 set(gate,M.agedSteel,-36,2.96,75.38,5.62,.16,1.09);
 set(gate,M.steel,-36,2.90,74.86,5.70,.10,.079);
 set(gate,M.dark,-36,2.76,75.31,1.50,.095,.34);
 set(gate,M.ledWhite,-36,2.745,75.31,1.12,.019,.182);
 // Sheltered dock window, distinct drainage sill and the existing badge kiosk.
 set(dock,M.agedSteel,12,2.69,61.90,4.52,.116,1.07);
 set(dock,M.steel,12,2.64,61.42,4.56,.075,.085);
 for(const x of [10.26,13.74])set(dock,M.plate,x,2.53,61.96,.14,.10,.80);
 set(dock,M.ledWhite,12,2.537,61.86,1.39,.026,.13);
 // Continuity under the existing dock loading doors, with flush rubber edges instead of detached rails.
 for(const x of [4.3,12.85,21.43,30,38.57,47.14,55.71]){
  for(const s of [-1,1])set(dock,M.graphite,x+s*1.83,.012,94.40,.15,.13,.43);
  set(dock,M.steel,x,.012,94.43,3.51,.017,.26);
 }
 // Workshop maintenance runs under the player-accessible metal deck, held by its columns.
 for(const z of [38.93,40.90]){
  set('ateliers',M.agedSteel,-52,4.59,z,56,.19,.38);
  if(z<40)set('ateliers',M.ledWhite,-57,4.56,39.12,1.70,.028,.115);
  for(let x=-78;x<=-26;x+=8)set('ateliers',M.steel,x,4.57,z,.15,.28,.59);
 }
 for(const [x,z] of [[-60,22],[-60,58]])for(const side of [-1,1]){
  const oz=z+side*1.81;
  set('ateliers',M.agedSteel,x,.19,oz,27.32,.16,.13);
  set('ateliers',M.steel,x,1.06,oz,27.24,.059,.096);
  for(let xx=-72;xx<=-48;xx+=low?6:3)set('ateliers',M.routeGray,xx,.28,oz,.42,.154,.139);
 }
 // Inspection housings hang from the solid second/fifth roof bay, above the work stances.
 for(const l of JANUS_WORK_LAMPS){
  for(const d of [-.47,.47]){
   set('ateliers',M.agedSteel,l.x+d,l.y+.285,l.z,.14,l.roof-l.y-.285,.126);
   set('ateliers',M.steel,l.x+d,l.roof-.065,l.z,.35,.065,.30);
  }
  set('ateliers',M.graphite,l.x,l.y+.019,l.z,1.58,.26,.56);
  set('ateliers',M.steel,l.x,l.y-.008,l.z,1.57,.045,.53);
  set('ateliers',M.ledWhite,l.x,l.y-.032,l.z,1.25,.025,.28);
 }
 // Interconnection deck and its true ventilation recesses have their own finish.
 count.centre=1;
 // North/south walls of security connector. No post crosses either gate.
 for(const x of [-38,-30,-22,-14]){
  const z=-.327;
  set('couloir',M.graphite,x,2.84,z,1.96,.28,.19);
  set('couloir',M.steel,x,3.09,z,1.87,.17,.23);
  set('couloir',M.ledWhite,x,3.24,z-.126,1.48,.065,.032);
  set('couloir',M.agedSteel,x,3.37,z,1.88,.17,.18);
 }
 // Surveillance wall: three backplates and filtered display, no panels on either side of the door aperture.
 for(const x of [-87,-82,-60]){
  const z=-39.685;
  set(lab,M.graphite,x,2.64,z,4.18,1.70,.21);
  set(lab,M.agedSteel,x,2.73,z+.064,3.91,1.51,.13);
  set(lab,M.dark,x,2.84,z+.152,3.67,1.25,.045);
  set(lab,screenMaterial,x,2.93,z+.179,3.45,1.065,.017);
  set(lab,M.steel,x,4.26,z,4.04,.073,.27);
 }
 // Archive aisle ends with top-mounted vented shrouds on the real server cases.
 for(let x=-90;x<=-50;x+=8)for(const z of [-88,-70]){
  set('archives',M.agedSteel,x,3.15,z,2.20,.12,11.67);
  for(const side of [-1,1])set('archives',M.steel,x+side*1.04,3.22,z,.10,.095,11.63);
  set('archives',M.graphite,x,3.18,z+5.73,2.07,.15,.38);
  set('archives',M.ledBlue,x,3.225,z+5.928,.74,.032,.018);
  if(!low)for(const xx of [x-.54,x,x+.54])set('archives',M.steel,xx,3.301,z+5.42,.09,.024,.48);
 }
 // Gallery: lower plates and diagnostic cabinets flush to the main tower wall.
 for(const x of [-27.4,-20.3,-11.45,.35,11.45,22.3,27.7]){
  const z=-54.63;
  set('galerie',M.agedSteel,x,.83,z,2.40,2.57,.14);
  set('galerie',M.graphite,x,1.11,z+.085,2.18,1.77,.16);
  set('galerie',M.steel,x,2.97,z+.088,2.33,.16,.24);
  set('galerie',M.ledBlue,x,3.30,z+.09,1.46,.13,.018);
  for(const y of [1.32,1.61,1.90,2.18])set('galerie',M.steel,x-.19,y,z+.171,1.26,.036,.034);
  for(const d of [-.97,.97])set('galerie',M.agedSteel,x+d,.74,z+.052,.09,2.76,.18);
 }
 // Supervision ring: collection strip following existing chamfered apertures, south approach omitted.
 const chamber={x:55,z:-74,r:13.9};
 for(let i=0;i<20;i++){
  const t=i*Math.PI/10;if(Math.sin(t)>.81)continue;
  const x=chamber.x+Math.cos(t)*chamber.r,z=chamber.z+Math.sin(t)*chamber.r,yaw=-t-Math.PI/2;
  set('supervision',M.agedSteel,x,4.78,z,3.65,.17,.16,yaw);
  if(i%2===0)set('supervision',M.ledBlue,x,4.75,z,1.21,.035,.20,yaw);
 }
 // Roof antenna: service shoes on the existing susceptor footprint, no geometry on the ramp mouth.
 for(const [x,z] of [[88.4,-89.4],[91.6,-89.4],[88.4,-86.6],[91.6,-86.6]]){
  set('antenne',M.agedSteel,x,6.014,z,.89,.075,.68);
  for(const s of [-1,1])set('antenne',M.steel,x+s*.30,6.085,z,.077,.046,.09);
 }
 set('antenne',M.graphite,90,8.41,-89.73,.79,.095,.14);
 set('antenne',M.ledBlue,90,8.37,-89.73,.50,.045,.112);
 // Lift deflector attached to the shaft, above the fully clear 4 m opening.
 set('ascenseur',M.agedSteel,88,4.67,-1.63,5.60,.28,.80);
 for(const x of [85.67,90.33]){
  set('ascenseur',M.steel,x,4.38,-1.62,.16,.36,.78);
  set('ascenseur',M.agedSteel,x,4.3,-1.47,.35,.135,.53);
 }
 set('ascenseur',M.ledWhite,88,4.636,-1.62,3.48,.045,.147);
 return count;
}

// A stable, coarse wear field breaks material repeats in world space without
// a screen-space filter or extra texture. It works unchanged on GL and GPU.
export function janusFloorWear(a,x,z){
 const t=(x-a.x1)/(a.x2-a.x1),v=(z-a.z1)/(a.z2-a.z1);
 const phases={entree:1.9,quai:2.1,ateliers:3.71,centre:2.77,couloir:4.15,securite:3.23,archives:4.94,galerie:.87,supervision:5.82,antenne:6.25,ascenseur:.54};
 const p=phases[a.id]??0;
 const clouds=Math.sin(x*.071+z*.051+p)*Math.cos(z*.067-x*.035-p);
 const streak=Math.cos(z*(a.id==='quai'?.167:.143)+Math.sin(x*.08+p)*1.25);
 const edge=Math.max(Math.abs(t-.5),Math.abs(v-.5));
 return a.id==='centre'?1+.032*clouds+.018*streak-.028*Math.pow(2*edge,3):1+.115*clouds+.047*streak-.108*Math.pow(2*edge,3);
}

export function mountJanusFloor(T,root,a,material,low,regions=[a],{height=.006}={}){
 if(!regions.length)return {dispose(){}};
 const p=[],n=[],u=[],c=[],idx=[],tile=material.userData.tile||2.8;
 for(const r of regions){
  const w=r.x2-r.x1,d=r.z2-r.z1;
  const X=Math.max(1,Math.ceil(w/(low?4.7:3.25))),Z=Math.max(1,Math.ceil(d/(low?4.7:3.25))),offset=p.length/3;
  for(let j=0;j<=Z;j++)for(let i=0;i<=X;i++){
   const x=r.x1+w*i/X,z=r.z1+d*j/Z,wear=janusFloorWear(a,x,z)*(r.finish??1),sign=r.reverse?-1:1;
   p.push(x,height,z);n.push(0,1,0);u.push(sign*x/tile+(r.du??0),sign*-z/tile+(r.dv??0));c.push(wear,wear,wear);
   if(i<X&&j<Z){const k=offset+j*(X+1)+i;idx.push(k,k+X+1,k+1,k+1,k+X+1,k+X+2);}
  }
 }
 const g=new T.BufferGeometry();
 for(const [key,data,size] of [['position',p,3],['normal',n,3],['uv',u,2],['color',c,3]])
  g.setAttribute(key,new T.Float32BufferAttribute(data,size));
 g.setIndex(idx);g.computeBoundingSphere();
 const m=material.clone();m.vertexColors=true;
 const mesh=new T.Mesh(g,m);mesh.name='JANUS / sol '+a.id;mesh.receiveShadow=true;root.add(mesh);
 return {dispose(){mesh.removeFromParent();g.dispose();m.dispose();}};
}
