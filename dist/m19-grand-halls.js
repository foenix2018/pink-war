import {liftHeightAt,insideSurface} from './world-layout.js';

// Zone 07 shares the sentinel hangar structure. This service car uses the same
// simulation clock and rider support as campaign lifts, not camera animation.
export const M19_ASCENT=Object.freeze({id:'m19-sentinel-lift',x:97.8,z:116.45,hx:2.08,hz:2.12,height:13,baseHeight:12});
export const M19_LANDING=Object.freeze({id:'m19-sentinel-balcony',x:93.35,z:116.45,hx:2.36,hz:2.12,height:25});
export const m19HallHeight=id=>id==='sector-5'?19:id==='sector-6'?25:12;
export const m19HighSurfaces=(x,z,t)=>[
 ...(insideSurface(x,z,M19_ASCENT)?[{height:liftHeightAt(M19_ASCENT,t),id:M19_ASCENT.id,lift:M19_ASCENT,surface:'metal'}]:[]),
 ...(insideSurface(x,z,M19_LANDING)?[{height:M19_LANDING.height,id:M19_LANDING.id,surface:'metal'}]:[])
];
export function m19HallColliders(){
 const l=M19_ASCENT,h=M19_LANDING;
 const rail=(x,z,hx,hz)=>({kind:'garde-corps élévateur',x,z,hx,hz,y:25,height:1.04,surface:'metal'});
 return [
  {kind:'plateforme d’ascenseur',x:l.x,z:l.z,hx:l.hx,hz:l.hz,y:11.54,height:.46,walkableSurface:true,traversalFloor:true,liftId:l.id,surface:'metal'},
  {kind:'balcon de maintenance',x:h.x,z:h.z,hx:h.hx,hz:h.hz,y:24.48,height:.52,walkableSurface:true,traversalFloor:true,surface:'metal'},
  rail(h.x,h.z-2.09,2.38,.09),rail(h.x,h.z+2.09,2.38,.09),rail(h.x-2.32,h.z,.09,2.10)
 ];
}

export function addM19GrandHalls({T,root,L,box,beam,mats,compact,light}){
 // Split upper structure into a dark arena and the cold, tall audience chamber.
 // Lower aisles, objectives and the original face projector are not changed.
 for(const room of L.ROOMS.filter(r=>r.id==='sector-5'||r.id==='sector-6')){
  const {x,z,height:y,h}=room,face=room.id==='sector-6',accent=face?'blue':'redPaint';
  for(const a of [-13,-7,7,13]){
   const zz=z+a;
   for(const side of [-1,1]){
    const xx=x+side*16.75;
    box(xx,y+2.08,zz,.92,4.14,1.34,'dark');
    box(xx,y+(h+3.9)/2,zz,1.12,h-4,1.04,'steel');
    box(xx-side*.61,y+h*.54,zz,.14,h*.57,.42,'dark');
    box(xx-side*.70,y+h*.55,zz,.069,h*.54,.13,accent);
    beam([xx,y+h-5.0,zz],[x+side*9.7,y+h-1.6,zz],.54,'steel');
    beam([xx,y+h-3.85,zz],[x+side*9.5,y+h-1.2,zz],.19,'dark');
    for(let i=0;i<3;i++)box(xx-side*.82,y+3.80+i*.24,zz,.22,.07,.63,'steel');
    if(a===-7||a===7)light(xx-side*1.8,y+5.1,zz,face?0x7ad4f5:0xff9358,33,13);
   }
   beam([x-9.7,y+h-1.57,zz],[x+9.7,y+h-1.57,zz],.53,'steel');
   for(const side of [-1,1]){
    beam([x+side*9.7,y+h-1.55,zz],[x+side*5.7,y+h-2.18,zz],.16,'dark');
    box(x+side*10.4,y+h-2.16,zz,1.45,.18,.28,face?'blue':'warm');
   }
  }
  for(const side of [-1,1]){
   const xx=x+side*16.64;
   for(const yy of face?[9.6,15.2,20.2]:[7.8,12.4,16.9]){
    beam([xx,y+yy,z-16],[xx,y+yy,z+16],.26,'steel');
    for(const zz of [z-11,z+11])beam([xx,y+yy-.72,zz-1.4],[xx,y+yy,zz],.12,'dark');
   }
  }
 }
 const l=M19_ASCENT,p=M19_LANDING,car=new T.Group();
 car.name='M19 / chariot mobile du puits';root.add(car);car.position.set(l.x,12,l.z);
 const own=[];
 const add=(m,w,h,d,x,y,z)=>{const g=new T.BoxGeometry(w,h,d);own.push(g);const o=new T.Mesh(g,mats[m]);o.position.set(x,y,z);car.add(o);return o;};
 add('steel',4.16,.46,4.24,0,-.23,0);
 add('dark',4.02,.105,4.10,0,-.055,0);
 for(const side of [-1,1]){
  add('warm',3.65,.025,.085,0,-.027,side*1.92);
  for(const x of [-1.77,1.77])add('steel',.12,1.02,.12,x,.50,side*2.00);
  add('steel',3.66,.08,.105,0,1.00,side*2.0);
  for(let i=0;i<4;i++)add('steel',.045,.012,3.8,side*(.35+i*.41),-.018,0);
  const x=l.x+side*2.38;
  beam([x,12,l.z-2.55],[x,29.3,l.z-2.55],.32,'steel');
  beam([x,12,l.z+2.55],[x,29.3,l.z+2.55],.32,'steel');
  beam([x,13,l.z+2.58],[x,28.8,l.z+2.58],.048,'copper','cyl');
  for(const k of [14.2,18.3,22.4,27.1])beam([x,k,l.z-2.5],[x,k+1.35,l.z-1.42],.18,'dark');
 }
 box(p.x,24.74,p.z,2*p.hx,.52,2*p.hz,'steel');
 box(p.x,24.975,p.z,2*p.hx-.13,.05,2*p.hz-.12,'dark');
 for(const d of [-2.08,2.08]){
  for(const x of [p.x-2.24,p.x,p.x+2.24])box(x,25.48,p.z+d,.105,.95,.105,'steel');
  beam([p.x-2.32,26,p.z+d],[p.x+2.32,26,p.z+d],.095,'steel');
 }
 beam([p.x-2.32,26,p.z-2.08],[p.x-2.32,26,p.z+2.08],.095,'steel');
 const cable=new T.Mesh(new T.CylinderGeometry(.038,.038,1,compact?6:9),mats.steel);own.push(cable.geometry);
 cable.position.x=l.x+1.32;cable.position.z=l.z+2.03;root.add(cable);
 return {stats:Object.freeze({arenaClearance:19,faceClearance:25,liftTravel:13}),update(t){
  const y=liftHeightAt(l,t);car.position.y=y;cable.scale.y=29.4-y;cable.position.y=(29.4+y)/2;
 },dispose(){car.removeFromParent();cable.removeFromParent();for(const g of own)g.dispose();}};
}
