const f=a=>Object.freeze(a.map(Object.freeze));
export const ASSAUT_VIEWS=f([
 ['Cour de l’Assaut ORDRE',[98.35,13.74,-55.15],[108.4,16.75,-84.33]],
 ['Façade et porte de service',[100.85,13.62,-66.73],[107.8,15.9,-84.0]],
 ['Passerelle de service',[116.1,16.86,-81.75],[104.4,14.9,-69.15]],
]);
const Y=12;
const p=(id,x,z,y,w,d,h,kind)=>({id,x,z,y,w,d,h,kind});
export const ASSAUT_FACADE=f([
 p('bloc-ouest',94.0,-88.5,Y,20.11,7.60,9.24,'concrete'),
 p('socle-bay',94.55,-86.05,17.80,18.75,4.81,2.52,'concrete'),
 p('liaison-haute',103.17,-87.29,18.20,7.55,5.30,3.54,'concrete'),
 p('bloc-central',113.83,-88.15,Y,17.12,6.90,13.43,'concrete'),
 p('bloc-est',124.64,-88.75,Y,11.8,7.65,11.07,'concrete'),
 p('retour-est',132.33,-86.90,Y,6.32,9.43,7.32,'concrete'),
 p('fronton-ouest',91.58,-79.30,15.92,9.52,3.97,3.17,'concrete'),
 p('tour-socle',125.76,-82.89,19.65,3.84,4.17,2.78,'concrete'),
 p('belvedere-assise',125.76,-82.89,22.26,4.39,4.48,.24,'metal'),
 p('belvedere-toit',125.76,-82.89,25.46,4.59,4.61,.265,'metal'),
]);
export const ASSAUT_GATE=Object.freeze({x:101.20,z:-79.22,y:Y,w:8.37,h:6.25,backZ:-84.30});
export const ASSAUT_SHELTER=Object.freeze({x:92.58,z:-80.46,id:'s16-arena-0'});
export function relocateAssautShelter(space){
 const original=space.shelters.find(p=>p.id===ASSAUT_SHELTER.id);
 if(!original)return space;
 const dx=ASSAUT_SHELTER.x-original.x,dz=ASSAUT_SHELTER.z-original.z;
 for(const key of ['walls','doors','furniture','shelters','rooms']){
  for(const item of space[key]){
   if(item.id===ASSAUT_SHELTER.id||item.id?.startsWith(ASSAUT_SHELTER.id+'-')){
    item.x+=dx;item.z+=dz;
    if(item.door)item.door={...item.door,x:item.door.x+dx,z:item.door.z+dz};
    if(item.approach)item.approach={...item.approach,x:item.approach.x+dx,z:item.approach.z+dz};
   }
  }
 }
 return space;
}
export const ASSAUT_PROPS=f([
 p('barrage-ouest',96.55,-61.37,Y,4.0,1.06,1.27,'barricade'),
 p('caisses-ouest',95.68,-62.80,Y,2.99,1.64,1.91,'case'),
 p('barrage-est',112.42,-68.58,Y,3.28,.97,1.06,'barricade'),
 p('caisses-est',112.98,-70.34,Y,2.65,1.61,1.38,'case'),
 p('caisses-fond',107.6,-77.69,Y,2.15,1.29,1.18,'case'),
 p('caisses-basses',97.98,-60.26,Y,1.08,1.18,.88,'case'),
]);
export const ASSAUT_LAMPS=f([p('projecteur-ouest',94.88,-66.19,Y,.67,.65,7.23,'mast'),p('projecteur-est',122.30,-77.70,Y,.67,.65,6.51,'mast')]);
export const ASSAUT_SHRUBS=f([p('racines-ouest',91.88,-67.43,Y,.32,.41,1.35,'tree'),p('racines-est',120.43,-73.25,Y,.34,.35,1.17,'tree')]);
const axis=115.87,front=-72.43,back=-80.92,w=2.26,top=15.18,n=18;
export const ASSAUT_STAIRS=f(Array.from({length:n},(_,i)=>p('marche-'+i,axis,front-(i+.5)*(front-back)/n,Y+(i+1)*(top-Y)/n-.08,w,(front-back)/n,.08,'step')));
export const ASSAUT_DECK=Object.freeze(p('passerelle',118.16,-82.00,top-.12,10.96,2.18,.12,'deck'));
export const ASSAUT_LEVEL=Object.freeze({x:axis,y:top,foot:front,head:back,w});
export const ASSAUT_UPPER_RAILS=f([
 p('garde-face-gauche',113.788,-80.928,top,2.24,.073,1.08,'rail'),
 p('garde-face-droit',120.47,-80.928,top,6.21,.073,1.08,'rail'),
 p('garde-fond',118.16,-83.046,top,10.96,.073,1.08,'rail'),
 p('garde-bout-ouest',112.71,-82.0,top,.071,2.18,1.08,'rail'),
 p('garde-bout-est',123.61,-82.0,top,.071,2.18,1.08,'rail'),
]);
const rails=[-1,1].flatMap(side=>ASSAUT_STAIRS.map(t=>p(t.id+'-garde-'+side,axis+side*(w*.5-.037),t.z,t.y+t.h,.07,t.d,.99,'rail')));
export const ASSAUT_SUPPORTS=f([114.91,120.24].map((x,i)=>p('decharge-'+i,x,-81.01,Y,.29,.37,2.93,'metal')));
const mount=[
 p('porte-linteau',ASSAUT_GATE.x,ASSAUT_GATE.z,17.15,8.52,1.10,1.22,'concrete'),
 p('porte-toit',ASSAUT_GATE.x,-81.64,17.54,8.43,5.86,.39,'concrete'),
 ...[-1,1].map(s=>p('porte-jambage-'+s,ASSAUT_GATE.x+s*3.86,-81.57,Y,.72,5.52,5.53,'concrete')),
 p('porte-fond',ASSAUT_GATE.x,ASSAUT_GATE.backZ,Y,7.04,.23,5.35,'concrete'),
];
export const ASSAUT_PORTAL=f(mount);
export const assautColliders=()=>[...ASSAUT_FACADE,...ASSAUT_LAMPS,...ASSAUT_SHRUBS,...ASSAUT_PROPS,...ASSAUT_SUPPORTS,...ASSAUT_PORTAL,...ASSAUT_STAIRS,...ASSAUT_UPPER_RAILS,...rails,ASSAUT_DECK].map(o=>({
 id:'m16-assaut-'+o.id,kind:o.kind==='rail'?'rail':'assaut-'+o.kind,x:o.x,z:o.z,y:o.y,hx:o.w/2,hz:o.d/2,height:o.h,navPad:.08,
 ...(['step','deck'].includes(o.kind)?{walkableSurface:true,groundSurface:true,surface:'metal'}:{}),
}));
export const assautReserved=()=>[{x:axis,z:front+1.195,y:Y,hx:1.55,hz:1.2,height:2.1}];
export function assautSurfaces(x,z){
 if(x<112.68||x>123.67||z<-83.12||z>front+.002)return [];
 return [...ASSAUT_STAIRS,ASSAUT_DECK].filter(t=>Math.abs(x-t.x)<t.w*.5+.002&&Math.abs(z-t.z)<t.d*.5+.002)
  .map(t=>({id:'m16-assaut-'+t.id,height:t.y+t.h,surface:'metal'}));
}
