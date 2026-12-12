// Independent scene geometry: no imports from the former chapter.
export const ARRIVAL={x:2.12,y:1.72,z:5.25,look:[-2.21,2.78,-10.11],fov:32.75};
export const HELIX_WALL={x:-6.94,z:-8.98,w:1.10,d:6.56,h:3.85};
// Low, traversable rubber modules follow the verification line behind the arch.
export const HELIX_CALMER={x:.01,z:-15.25,w:7.96,d:.49,h:.049};
export const HELIX_HUT={x:-5.32,z:-14.65,w:1.60,d:3.83};
export const SERVICE_LANE={xLeft:-3.24,xRight:2.55,zBack:-64.68};
// Recessed service entrance, visually terminating the otherwise exterior lane.
export const SERVICE_TERMINUS={x:-.37,zFront:-65.26,w:5.76,d:2.17,opening:3.18,h:4.08};
// Elevated campus connector. It spans the exterior lane, never the walkway below.
export const JANUS_LINK={xLeft:-3.29,xRight:2.86,z:-48.35,depth:5.12,bottom:4.08,top:9.28};
// Roof steps run up the west wing to meet the enclosed JANUS connector.
export const JANUS_ROOF_STEPS=[
 {front:-33.82,back:-39.25,top:7.18},
 {front:-39.25,back:-44.82,top:7.98},
 {front:-44.82,back:-51.48,top:9.28},
 {front:-51.48,back:-54.46,top:8.72},
];
// The street-facing cornice stays under the arch sightline; the tower begins farther back.
export const JANUS_STREET_PROFILE={cornice:8.61,crownLeft:-1.55,crownRight:4.54,crownTop:11.64,crownFront:-45.62,crownDepth:3.58};
export const GATE={x:0,z:-11.35,y:0,clearWidth:8.28};
export const ZONES=[
 ['helix','Entrée HELIX'],['janus','Atelier JANUS'],['archives','Archives d’autorité'],
 ['bunker','Bunker technique'],['chercheur','Chambre du chercheur'],['separation','Laboratoire de séparation'],
 ['puits','Puits énergétique'],['ancrages','Contrôle des ancrages'],['coeur','Accès au cœur'],
].map(([id,title],i)=>({id,title,built:i<7}));
export const BUILDINGS=[
 {id:'annexe',x:-19.5,z:-56.8,w:18.2,d:21.2,h:10.45},
 {id:'janus-services',x:-6.05,z:-46.8,w:5.54,d:31.6,h:6.42},
 {id:'galerie',x:32.0,z:-55.8,w:18.0,d:15.2,h:10.4},
 {id:'janus',x:10.45,z:-44.0,w:15.2,d:17.8,h:9.11},
];
const janus=BUILDINGS.find(p=>p.id==='janus');
export const JANUS={
 ...janus,xLeft:janus.x-janus.w/2,xRight:janus.x+janus.w/2,zFront:janus.z+janus.d/2,zBack:janus.z-janus.d/2,
 gateX:7.8,gateWidth:3.34,
 bench:{x:7.45,z:-44.15,w:3.96,d:2.067},
 prepPanes:[{x:12.97,z:-44.69,w:1.946},{x:16.72,z:-44.69,w:2.10}],
};
export const JANUS_VIEW={x:10.52,y:1.72,z:-36.55,look:[10.93,3.98,-47.30]};
export const ARCHIVES={
 x:10.45,z:-65.44,zFront:JANUS.zBack,zBack:-78.12,xLeft:JANUS.xLeft,xRight:JANUS.xRight,h:8.30,
 portal:{x:9.65,w:3.34},desk:{x:13.97,z:-66.19,w:2.69,d:1.04},
 stacks:[
  {x:4.08,z:-62.48,w:1.07,d:9.24},{x:4.08,z:-73.38,w:1.07,d:9.82},
  {x:7.09,z:-72.42,w:1.02,d:7.96},
 ]
};
export const ARCHIVES_VIEW={x:10.21,y:1.73,z:-59.0,look:[10.23,3.54,-73.72]};
export const BUNKER={
 x:10.45,z:-90.42,zFront:ARCHIVES.zBack,zBack:-102.72,xLeft:4.15,xRight:16.75,h:4.64,
 portal:{x:ARCHIVES.x,w:3.34},
 bench:{x:4.98,z:-85.08,w:.82,d:2.81},
 cells:Array.from({length:6},(_,i)=>({x:4.91,z:-88.96-1.42*i,w:1.04,d:1.31})),
 reserve:{x:15.77,z:-94.10,w:1.30,d:2.44}
};
export const BUNKER_VIEW={x:8.83,y:1.72,z:-79.58,look:[8.25,2.32,-95.69]};
export const CHAMBRE={
 x:11.49,z:-110.94,zFront:BUNKER.zBack,zBack:-119.16,xLeft:4.15,xRight:18.83,h:4.38,
 portal:{x:BUNKER.x,w:2.96},
 bed:{x:6.14,z:-109.93,w:2.42,d:1.26},
 bedside:{x:4.83,z:-108.42,w:.71,d:.61},
 desk:{x:9.66,z:-116.01,w:2.26,d:.79},
 chair:{x:9.57,z:-115.02,w:.54,d:.49},
 annexes:[
  {id:'analyse',frontX:12.41,z1:-112.12,z2:-106.41,doorZ:-109.39,doorW:1.37,table:{x:17.62,z:-109.2,w:.81,d:2.5}},
  {id:'preparation',frontX:12.41,z1:-117.42,z2:-112.12,doorZ:-114.74,doorW:1.37,table:{x:17.62,z:-114.75,w:.87,d:2.74}}
 ]
};
export const CHAMBRE_VIEW={x:9.17,y:1.73,z:-103.95,look:[10.17,2.27,-114.62]};
export const ANALYSE_VIEW={x:11.42,y:1.73,z:-108.96,look:[16.28,1.76,-109.77]};
// Contiguous lab shell, workshop on the left and a curved enclosure on the right.
export const SEPARATION={
 xLeft:4.15,xRight:19.61,zFront:CHAMBRE.zBack,zBack:-144.12,h:5.72,
 entry:{x:6.03,w:2.20},workshop:{x:7.48,w:5.30,z:-131.60,xRight:11.76},
 core:{x:15.97,z:-129.99,r:2.965,glassTop:5.28,model:{dx:.92,dz:.57,r:1.46,top:5.14}},
 console:{x:10.20,z:-126.13,w:3.72,d:1.07,yaw:.19},
 rearBay:{x:6.78,w:1.67,z:-139.54,xLeft:4.15,xRight:11.76},
 rearCabinet:{x:9.83,z:-143.62,w:3.64,d:.74},
 rearAccess:{x:6.68,w:2.08,z:-144.08,h:2.74},
 sampleWall:{x:4.67,z:-141.44,w:.66,d:2.78},
 workshopCeiling:3.74,
 prepIsland:{x:11.10,z:-136.92,w:.89,d:1.75},
 bayServices:[{x:11.05,z:-131.07,w:.89,d:.90},{x:12.48,z:-134.15,w:.64,d:1.04}],
 sillDepth:.37,
 tables:[
  {x:5.39,z:-137.80,w:.80,d:5.36},{x:8.43,z:-138.03,w:2.35,d:1.05},
  {x:10.76,z:-141.42,w:.85,d:2.76},
  {x:9.33,z:-141.05,w:1.30,d:1.12},{x:7.35,z:-135.23,w:1.87,d:.90}
 ]
};
// Zone 7 is a real circular shell. The playable deck is at laboratory floor level;
 // the two higher galleries are inspection scenery, physically outside the walking model.
export const SHAFT={
 x:SEPARATION.rearAccess.x,z:-158.10,r:10.25,inner:4.98,coreRadius:3.34,floor:0,bottom:-7.05,ceiling:15.10,
 corridor:{x:SEPARATION.rearAccess.x,w:2.08,zFront:SEPARATION.zBack,zBack:-149.28,h:3.20},
 pier:{w:5.48,zFront:-148.71,zBack:-154.86},levels:[5.58,10.48],
 serviceExit:{x:SEPARATION.rearAccess.x,z:-168.06,w:2.72},
 consoles:[{x:1.55,z:-154.45,w:2.01,d:.76,h:2.84}],
 apronRails:[{x:3.34,z:-151.29,w:.16,d:1.84},{x:10.02,z:-151.29,w:.16,d:1.84}],
};
export const SHAFT_ENTRY_VIEW={x:SHAFT.x,y:1.70,z:-142.78,look:[SHAFT.x,1.70,-151.01],fov:64};
export const SHAFT_VIEW={x:7.13,y:1.70,z:-148.74,look:[6.68,2.60,-158.10],fov:63};
// Zone 8: service passage shares the shaft's physical north opening.
export const ANCHORS={
 x:SHAFT.x, xLeft:-1.22,xRight:14.20,zFront:-173.24,zBack:-188.40,h:6.42,
 link:{x:SHAFT.x,w:2.72,zFront:-167.49,zBack:-173.48,h:3.18},
 stage:{x0:-.94,x1:5.53,z0:-188.14,z1:-180.49,rise:1.12},
 stairs:{x0:.58,x1:3.43,z0:-180.49,z1:-178.57,steps:7},
 desk:{x:9.84,z:-181.0,w:6.91,d:1.96},
 exit:{x:9.62,z:-188.22,w:2.8},
 racks:[[.39,-182.13],[1.39,-183.77],[2.39,-185.41],[3.39,-187.05]].map(([x,z])=>({x,z,w:1.33,d:1.24,yaw:.52})),
};
// Zone 9: broad access deck, real corridor and a closed final threshold.
export const CORE_ACCESS={
 x:ANCHORS.exit.x, xLeft:-3.86,xRight:23.10,zFront:-195.07,zBack:-224.05,hallZ:-224.05,
 link:{x:ANCHORS.exit.x,w:2.80,zFront:-187.10,zBack:-195.88,h:3.26},
 stairs:{zFront:-220.31,zBack:-221.64,steps:5,rise:.54,w:11.8},
 door:{x:ANCHORS.exit.x,y:6.28,z:-224.13,r:5.76},
 terrace:{x0:ANCHORS.exit.x-13.13,x1:ANCHORS.exit.x-7.85,z0:-218.92,z1:-198.82,y0:.58,y1:3.26},
 rails:[-1,1].map(side=>({x:ANCHORS.exit.x+side*5.87,z:-211.25,w:.37,d:20.9})),
 solids:[-1,1].flatMap(side=>{
  const x=ANCHORS.exit.x, xx=x+side*(side<0?11.27:12.50), z=-224.13;
  return [{x:x+side*14.37,z:z+5.62,w:3.12,d:12.76},...(side<0?[{x:x-12.07,z:z+3.19,w:1.04,d:.42}]:[]),...([9.76,2.55].map(dz=>({x:xx,z:z+.7+dz*.68,w:1.48,d:1.29}))),{x:xx,z:z+.7+5.88*.68,w:1.48,d:1.29}];
 }),
};
// Keep plate, ink and fixtures tied to the same bounds; lettering sits in front
// of the abutments (furthest modeled face is z + 1.65).
export const CORE_SIGNS=Object.freeze([
 {id:'direction',dx:-8.51,y:5.15,dz:1.695,w:3.38,h:2.22,lines:['ACCÈS','AU CŒUR','›››']},
 {id:'helix',dx:9.19,y:5.49,dz:1.695,w:3.34,h:1.37,lines:['HELIX']},
]);
export function coreSignFont(maxWidth,maxHeight,minSide,lines,measure){
 let size=Math.floor(Math.min(maxWidth,maxHeight*.81/lines.length));
 while(size>1&&lines.some(v=>measure(v,size)>maxWidth-2*minSide))size--;
 return size;
}
export const CORE_ENTRY_VIEW={x:9.62,y:1.70,z:-185.40,look:[9.62,1.70,-195.4],fov:66};
export const CORE_MATCH_VIEW={x:9.0,y:1.70,z:-207.6,look:[6.60,6.52,-224.05],fov:61};
export const CORE_VIEW={x:5.35,y:1.70,z:-205.05,look:[5.35,6.30,-224.05],fov:60};
export function coreAccessSurfaceAt(x,z,r=.29){
 const a=CORE_ACCESS,c=a.link,k=a.stairs;
 const link=z<=c.zFront&&z>=c.zBack&&Math.abs(x-c.x)<=c.w*.5-r;
 if(link)return true;
 if(z>a.zFront-.17-r||z<a.zBack+r||x<a.xLeft+.24+r||x>a.xRight-.24-r)return false;
 if(z<k.zFront&&Math.abs(x-a.x)>k.w*.5-r)return false;
 const t=a.terrace;
 if(x<t.x1+r&&x>t.x0-r&&z>t.z0-r&&z<t.z1+r)return false;
 return ![...a.rails,...a.solids].some(p=>inRect(p,x,z,r));
}
export const ANCHORS_ENTRY_VIEW={x:6.68,y:1.70,z:-165.2,look:[6.68,1.70,-174.2],fov:66};
export const ANCHORS_VIEW={x:5.9,y:1.70,z:-174.9,look:[6.20,1.85,-184.0],fov:65};
const inRect=(p,x,z,r)=>{
 const dx=x-p.x,dz=z-p.z,c=Math.cos(p.yaw??0),s=Math.sin(p.yaw??0);
 return Math.hypot(Math.max(0,Math.abs(dx*c-dz*s)-p.w*.5),Math.max(0,Math.abs(dx*s+dz*c)-p.d*.5))<r;
};
export function anchorsSurfaceAt(x,z,r=.29){
 const a=ANCHORS,c=a.link;
 const link=z<=c.zFront&&z>=c.zBack&&Math.abs(x-c.x)<=c.w*.5-r;
 const chamber=x>=a.xLeft+.31+r&&x<=a.xRight-.31-r&&z<=a.zFront&&z>=a.zBack+.67+r;
 return (link||chamber)&&![a.desk,...a.racks].some(p=>inRect(p,x,z,r));
}
export function arrivalGroundAt(x,z){
 const c=CORE_ACCESS,k0=c.stairs;
 if(z<=k0.zFront&&z>=c.zBack&&Math.abs(x-c.x)<=k0.w*.5){
  return Math.min(1,(k0.zFront-z)/(k0.zFront-k0.zBack))*k0.rise;
 }
 const p=ANCHORS.stage,k=ANCHORS.stairs;
 if(x>=p.x0&&x<=p.x1&&z>=p.z0&&z<=p.z1)return p.rise;
 if(x>=k.x0&&x<=k.x1&&z>=k.z0&&z<=k.z1)return p.rise*(k.z1-z)/(k.z1-k.z0);
 return 0;
}
export function shaftSurfaceAt(x,z,r=.29){
 const s=SHAFT,d=Math.hypot(x-s.x,z-s.z);
 const c=s.corridor,sp=s.pier;
 if(z>c.zFront+.20||z<s.z-s.r)return false;
 const corridor=z>=c.zBack&&Math.abs(x-c.x)<=c.w/2-r;
 const radial=z<=s.z+s.r-.08&&d<=s.r-.16-r&&d>=s.inner+.09+r;
 const pier=z<=sp.zFront&&z>=sp.zBack+.075+r&&Math.abs(x-s.x)<=sp.w/2-r;
 if(!(corridor||radial||pier))return false;
 for(const p of [...s.consoles,...s.apronRails]){
  const dx=Math.max(0,Math.abs(x-p.x)-p.w*.5),dz=Math.max(0,Math.abs(z-p.z)-p.d*.5);
  if(dx*dx+dz*dz<r*r)return false;
 }
 return true;
}
export const SEPARATION_RESERVE_VIEW={x:7.08,y:1.70,z:-140.13,look:[6.44,1.98,-143.91],fov:66};
export const SEPARATION_ENTRY_VIEW={x:6.03,y:1.70,z:-117.42,look:[6.03,1.70,-124.22]};
export const SEPARATION_VIEW={x:7.50,y:1.70,z:-123.20,look:[10.80,2.38,-132.39],fov:60};
const split=(x0,x1,z,portal,id,d=.29)=>[
 {x:(x0+portal.x-portal.w/2)/2,z,w:portal.x-portal.w/2-x0,d,id:id+'-ouest'},
 {x:(x1+portal.x+portal.w/2)/2,z,w:x1-(portal.x+portal.w/2),d,id:id+'-est'}
];
export const separationRearAccessWalls=split(SEPARATION.xLeft,SEPARATION.xRight,SEPARATION.zBack,SEPARATION.rearAccess,'separation-fond',.31);
export const separationEntryWalls=split(CHAMBRE.xLeft,CHAMBRE.xRight,CHAMBRE.zBack,SEPARATION.entry,'chambre-fond');
export const separationWorkshopWalls=split(SEPARATION.xLeft,SEPARATION.workshop.xRight,SEPARATION.workshop.z,SEPARATION.workshop,'laboratoire-cloison',.22);
const se=SEPARATION;
const bay=se.rearBay;
export const separationRearPanes=split(bay.xLeft,bay.xRight,bay.z,bay,'separation-baie-arriere',.16);

export const separationWalls=[
 ...[se.xLeft,se.xRight].map((x,i)=>({x,z:(se.zFront+se.zBack)/2,w:.31,d:se.zFront-se.zBack,id:'separation-paroi-'+i})),
 {x:(CHAMBRE.xRight+se.xRight)/2,z:se.zFront,w:se.xRight-CHAMBRE.xRight,d:.29,id:'separation-retour'},
 ...separationRearAccessWalls,
 ...separationWorkshopWalls,
 {x:se.workshop.xRight,z:(se.zBack+se.workshop.z)/2,w:.20,d:se.workshop.z-se.zBack,id:'separation-cloison-longue'},
];
const chLeft=CHAMBRE.portal.x-CHAMBRE.portal.w*.5,chRight=CHAMBRE.portal.x+CHAMBRE.portal.w*.5;
export const bunkerBackWalls=[
 {x:(BUNKER.xLeft+chLeft)/2,z:BUNKER.zBack,w:chLeft-BUNKER.xLeft,d:.29,id:'bunker-fond-gauche'},
 {x:(chRight+BUNKER.xRight)/2,z:BUNKER.zBack,w:BUNKER.xRight-chRight,d:.29,id:'bunker-fond-droit'},
];
export function chamberPanes(p){
 return [[p.z1,p.doorZ-p.doorW/2],[p.doorZ+p.doorW/2,p.z2]].map(([a,b],i)=>({x:p.frontX,z:(a+b)/2,w:.15,d:b-a,id:'verre-'+p.id+'-'+i}));
}
const bunkerLeft=BUNKER.portal.x-BUNKER.portal.w/2,bunkerRight=BUNKER.portal.x+BUNKER.portal.w/2;
export const archiveBackWalls=[
 {x:(ARCHIVES.xLeft+bunkerLeft)/2,z:ARCHIVES.zBack,w:bunkerLeft-ARCHIVES.xLeft,d:.31,id:'archives-fond-gauche'},
 {x:(bunkerRight+ARCHIVES.xRight)/2,z:ARCHIVES.zBack,w:ARCHIVES.xRight-bunkerRight,d:.31,id:'archives-fond-droite'}
];
const left=ARCHIVES.portal.x-ARCHIVES.portal.w/2,right=ARCHIVES.portal.x+ARCHIVES.portal.w/2;
export const janusWalls=[
 {id:'janus-paroi-ouest',x:JANUS.xLeft,z:JANUS.z,w:.23,d:17.72},
 {id:'janus-paroi-est',x:JANUS.xRight,z:JANUS.z,w:.23,d:17.72},
 {id:'janus-paroi-fond-gauche',x:(JANUS.xLeft+left)/2,z:JANUS.zBack,w:left-JANUS.xLeft,d:.27},
 {id:'janus-paroi-fond-droite',x:(right+JANUS.xRight)/2,z:JANUS.zBack,w:JANUS.xRight-right,d:.27},
 {id:'janus-façade-gauche',x:(JANUS.xLeft+6.13)/2,z:JANUS.zFront,w:6.13-JANUS.xLeft,d:.24},
 {id:'janus-façade-droite',x:(9.47+JANUS.xRight)/2,z:JANUS.zFront,w:JANUS.xRight-9.47,d:.24},
];
export const SOLIDS=[
 ...[-1,1].map(s=>({id:'portique-'+s,x:s*4.68,z:GATE.z,w:1.08,d:1.30})),
 {id:'clôture-voie-technique',x:-.345,z:SERVICE_LANE.zBack,w:5.79,d:.22},{id:'mur-helix',...HELIX_WALL},{id:'guérite-helix',...HELIX_HUT},
 {id:'muret-ouest',x:-6.02,z:-18.18,w:.32,d:12.40},
 {id:'muret-est',x:6.14,z:-18.25,w:.32,d:12.4},
 ...BUILDINGS.filter(p=>p.id!=='janus'),...janusWalls,
 ...[ARCHIVES.xLeft,ARCHIVES.xRight].map((x,i)=>({x,z:ARCHIVES.z,w:.31,d:25.45,id:'archives-paroi-'+i})),
 ...archiveBackWalls,
 ...[BUNKER.xLeft,BUNKER.xRight].map((x,i)=>({x,z:BUNKER.z,w:.31,d:24.6,id:'bunker-paroi-'+i})),
 ...bunkerBackWalls,
 ...[CHAMBRE.xLeft,CHAMBRE.xRight].map((x,i)=>({x,z:CHAMBRE.z,w:.25,d:16.44,id:'chambre-paroi-'+i})),
 {x:(BUNKER.xRight+CHAMBRE.xRight)/2,z:CHAMBRE.zFront,w:CHAMBRE.xRight-BUNKER.xRight,d:.29,id:'chambre-retour'},
 ...separationEntryWalls,...separationWalls,
 {...SEPARATION.console,id:'separation-pupitre'},
 ...SEPARATION.tables.map((p,i)=>({...p,id:'separation-paillasse-'+i})),
 ...separationRearPanes,{...SEPARATION.rearCabinet,id:'separation-casiers-arriere'},
 {...SEPARATION.sampleWall,id:'separation-armoire-laterale'},
 {...SEPARATION.prepIsland,id:'separation-enceinte-preparation'},
 ...SEPARATION.bayServices.map((p,i)=>({...p,id:'separation-interface-'+i})),
 {x:SEPARATION.xLeft+.30,z:SEPARATION.workshop.z+.52,w:.51,d:.90,id:'separation-coffret-ouest'},
 ...[-124.52,-129.54,-136.45].map((z,i)=>({x:SEPARATION.xRight-.30,z,w:.46,d:1.78,id:'separation-armoire-'+i})),
 ...CHAMBRE.annexes.flatMap(p=>[
   ...chamberPanes(p),
   {...p.table,id:'paillasse-'+p.id},
   {x:15.62,z:p.z1,w:6.42,d:.13,id:'cloison-'+p.id}]),
 ...['bed','bedside','desk','chair'].map(k=>({...CHAMBRE[k],id:'chambre-'+k})),
 {...BUNKER.bench,id:'bunker-etabli'},...BUNKER.cells.map((p,i)=>({...p,id:'bunker-cellule-'+i})),
 {...BUNKER.reserve,id:'bunker-reserve'},
 ...ARCHIVES.stacks.map((p,i)=>({...p,id:'archives-rayon-'+i})),
 {...ARCHIVES.desk,id:'archives-pupitre'}, {x:13.98,z:-66.97,w:.49,d:.49,id:'archives-chaise'},
 {x:16.55,z:-68.90,w:.66,d:3.42,id:'archives-casiers'},
 {id:'banc-optique',...JANUS.bench},
 ...JANUS.prepPanes.map((p,i)=>({...p,d:.27,id:'vitrage-préparation-'+i})),
 {id:'cloison-préparation',x:11.90,z:-48.33,w:.20,d:7.1},
 {id:'cabinet-optique',x:5.13,z:-47.48,w:1.92,d:.81},
 ...[13.52,16.59].map((x,i)=>({x,z:-49.006,w:1.73,d:.75,id:'instrument-préparation-'+i})),
];
const lim=(n,a,b)=>Math.max(a,Math.min(b,n));
export function canOccupy(x,z,r=.29){
 if(z<SEPARATION.zBack-.083)return shaftSurfaceAt(x,z,r)||anchorsSurfaceAt(x,z,r)||coreAccessSurfaceAt(x,z,r);
 if(x<-11.6||x>SEPARATION.xRight+.03||z>5.7)return false;
 if(z<SEPARATION.zFront-.05){
  if(x<=SEPARATION.xLeft+.08||x>=SEPARATION.xRight-.08)return false;
  const c=SEPARATION.core;
  if((x-c.x)**2+(z-c.z)**2<(c.r+r)**2)return false;
 }
 if(z<JANUS.zFront-.05&&(x<JANUS.xLeft+.08||x>(z>=BUNKER.zFront-.05?JANUS.xRight:z>=SEPARATION.zFront-.05?CHAMBRE.xRight:SEPARATION.xRight)-.08)){
  if(z<=SERVICE_LANE.zBack||x<SERVICE_LANE.xLeft+r||x>SERVICE_LANE.xRight-r)return false;
 }
 if(z<BUNKER.zFront-.05&&z>CHAMBRE.zFront+.05&&(x<BUNKER.xLeft+.08||x>BUNKER.xRight-.08))return false;
 if(z<CHAMBRE.zFront+.05&&z>=SEPARATION.zFront-.05&&(x<CHAMBRE.xLeft+.08||x>CHAMBRE.xRight-.08))return false;
 return !SOLIDS.some(p=>{
  const xx=x-p.x,zz=z-p.z;
  const c=p.yaw?Math.cos(p.yaw):1,s=p.yaw?Math.sin(p.yaw):0;
  const qx=xx*c-zz*s,qz=xx*s+zz*c;
  const dx=qx-lim(qx,-p.w/2,p.w/2),dz=qz-lim(qz,-p.d/2,p.d/2);
  return dx*dx+dz*dz<r*r;
 });
}
export function moveArrival(p,dx,dz){
 const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/.16));let {x,z}=p;
 for(let i=0;i<n;i++){
  const step=(u,v)=>canOccupy(u,v)&&Math.abs(arrivalGroundAt(u,v)-arrivalGroundAt(x,z))<=.24;
  if(step(x+dx/n,z))x+=dx/n;
  if(step(x,z+dz/n))z+=dz/n;
 }
 return {x,z};
}
