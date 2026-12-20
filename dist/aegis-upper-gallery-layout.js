// Occupied maintenance floors on both wings. Positive x is to the left when
// leaving the apartment through its +z-facing door. All values are metres.
const rect=(id,y,x1,z1,x2,z2)=>Object.freeze({id,y,x1,z1,x2,z2});
const flight=(id,wing,x0,x1,z,low,high,steps,width=1.86)=>Object.freeze({id,wing,x0,x1,z,low,high,steps,width});
export const UPPER_GALLERY_HEIGHTS=Object.freeze([2.475,4.95,4.15,6.95]);
export const UPPER_GALLERY_FLIGHTS=Object.freeze([
 flight('appartement-volée-basse','home',8.23,14.18,15.77,0,2.475,15),
 flight('appartement-volée-haute','home',14.18,8.23,13.50,2.475,4.95,15),
 flight('archives-volée-basse','archives',25.18,18.54,16.06,0,4.15,25,1.68),
 flight('archives-volée-haute','archives',18.40,24.52,18.86,4.15,6.95,17)
]);
// The decorative boulevard canopy sits below the upper apartment flight.
 // Its opening follows both treads, with room for their guards and fastening.
const homeFlights=UPPER_GALLERY_FLIGHTS.filter(f=>f.wing==='home');
export const HOME_STAIR_CLEARANCE=Object.freeze({
 x1:Math.min(...homeFlights.flatMap(f=>[f.x0,f.x1]))-.32,
 x2:Math.max(...homeFlights.flatMap(f=>[f.x0,f.x1]))+.32
});
export function trimHomeStairCanopy(x,w){
 const lo=x-w/2,hi=x+w/2,{x1,x2}=HOME_STAIR_CLEARANCE;
 return [[lo,Math.min(hi,x1)],[Math.max(lo,x2),hi]]
  .filter(([a,b])=>b-a>.21).map(([a,b])=>[(a+b)/2,b-a]);
}
export const UPPER_GALLERY_DECKS=Object.freeze([
 rect('appartement-demi-palier',2.475,14.18,12.57,16.15,16.70),
 rect('appartement-seuil-haut',4.95,5.85,10.36,8.23,14.43),
 rect('appartement-coursive',4.95,-8.70,8.52,5.85,10.93),
 rect('appartement-belvedere',4.95,-8.70,2.45,9.12,8.52),
 rect('appartement-jonction',4.95,5.85,8.52,8.23,10.36),
 rect('archives-palier-un',4.15,16.42,14.92,18.54,18.15),
 rect('archives-traversée',4.15,16.42,18.15,18.40,19.79),
 rect('archives-coursive-un',4.15,16.42,19.79,25.95,24.71),
 rect('archives-palier-deux',6.95,24.52,17.93,26.50,20.11),
 rect('archives-coursive-deux',6.95,18.42,20.11,26.50,24.72)
]);
const link=(x,z,elevation)=>Object.freeze({x,z,elevation});
export const UPPER_GALLERY_CONNECTIONS=Object.freeze([
 [link(7.43,15.77,0),link(15.16,15.77,2.475)],
 [link(15.16,13.50,2.475),link(7.17,13.50,4.95)],
 [link(26.02,16.06,0),link(17.50,16.06,4.15)],
 [link(17.40,18.86,4.15),link(25.57,18.86,6.95)]
]);
const room=(id,name,y,bounds)=>({id,name,y,bounds});
export const UPPER_GALLERY_ROOMS=Object.freeze([
 room('appartement-etage','Coursive des logements',4.95,[-8.70,2.45,9.12,14.43]),
 room('archives-etage-un','Atelier des Archives',4.15,[16.42,14.92,25.95,24.71]),
 room('forum-bar','Le Ralliement · bar du refuge',0,[-18.72,20.05,-9.41,25.08]),
 room('archives-etage-deux','Galerie haute des Archives',6.95,[18.42,17.93,26.5,24.72])
]);
// Walls, fixed cabinets and the new occupied room are also part of collision.
export const UPPER_GALLERY_ROOMSHELL=Object.freeze([
 {wing:'home',name:'mur arrière des logements',x:-2.80,z:2.74,y:4.95,w:10.72,d:.22,h:2.45,type:'wall'},
 {wing:'home',name:'mur latéral ouest des logements',x:-8.05,z:4.94,y:4.95,w:.16,d:4.4,h:2.45,type:'wall'},
 {wing:'home',name:'mur latéral est des logements',x:2.46,z:4.94,y:4.95,w:.16,d:4.4,h:2.45,type:'wall'},
 {wing:'home',name:'façade fermée des logements',x:-2.80,z:7.17,y:4.95,w:10.65,d:.20,h:2.46,type:'housing'},
 {wing:'forum',name:'bar-fond',x:-14.15,z:24.83,y:0,w:8.91,d:.18,h:2.55,type:'wall'},
 {wing:'forum',name:'bar-retour-est',x:-9.53,z:22.49,y:0,w:.18,d:4.85,h:2.55,type:'window'},
 {wing:'forum',name:'bar-retour-ouest',x:-18.66,z:22.49,y:0,w:.18,d:4.85,h:2.55,type:'window'},
 {wing:'forum',name:'bar-façade-vitrée',x:-12.403,z:20.13,y:0,w:5.74,d:.19,h:2.55,type:'window'},
 {wing:'forum',name:'bar-jambage-ouest',x:-18.53,z:20.13,y:0,w:.29,d:.22,h:2.55,type:'column'},
 {wing:'archives',name:'atelier-façade-arrière',x:21.29,z:24.55,y:4.15,w:8.85,d:.18,h:2.47,type:'wall'},
 {wing:'archives',name:'atelier-retour-est',x:25.65,z:22.54,y:4.15,w:.18,d:4.02,h:2.47,type:'window'},
 {wing:'archives',name:'atelier-front-droit',x:24.24,z:21.00,y:4.15,w:2.81,d:.18,h:2.47,type:'window'},
 {wing:'archives',name:'banc de restauration',x:22.81,z:24.05,y:4.15,w:4.70,d:.62,h:.88,type:'lockers'},
 {wing:'archives',name:'dépôt-façade-arrière',x:22.46,z:24.50,y:6.95,w:7.54,d:.20,h:2.35,type:'wall'},
 {wing:'archives',name:'dépôt-retour-est',x:26.18,z:23.22,y:6.95,w:.20,d:2.60,h:2.35,type:'window'},
 {wing:'archives',name:'dépôt-retour-ouest',x:18.73,z:23.22,y:6.95,w:.20,d:2.60,h:2.35,type:'wall'},
 {wing:'archives',name:'dépôt-baie-ouest',x:20.08,z:21.97,y:6.95,w:2.71,d:.20,h:2.35,type:'window'},
 {wing:'archives',name:'dépôt-baie-est',x:25.13,z:21.97,y:6.95,w:2.29,d:.20,h:2.35,type:'window'},
 {wing:'archives',name:'rayonnage du dépôt haut',x:24.30,z:24.06,y:6.95,w:3.37,d:.69,h:1.93,type:'archive-rack'},
]);
// Furniture positions are shared by the rendered fit-out and player collisions.
export const UPPER_HOUSING_DOORS=Object.freeze([-6.45,-2.83,.80]);
// The furnishings use local offsets to preserve the grouping. The building
// itself now sits on the existing east side of the Forum, not on the Archives.
export const BAR_OFFSET=Object.freeze({x:-35.15,z:.33});
export const UPPER_ROOFS=Object.freeze([
 {id:'logements',wing:'home',x:-2.80,z:4.96,y:7.42,w:10.90,d:4.82,h:.18},
 {id:'ralliement',wing:'forum',x:-14.12,z:22.46,y:2.64,w:9.33,d:5.12,h:.18},
 {id:'archives-hautes',wing:'archives',x:22.46,z:23.23,y:9.43,w:7.72,d:2.77,h:.19}
]);
export const UPPER_BAR=Object.freeze({
 y:0,
 counter:{x:23.13,z:23.12,w:4.60,d:.76,h:1.13},
 backbar:{x:23.20,z:24.14,w:4.56,d:.48,h:2.05},
 long:{x:19.02,z:22.82,w:1.10,d:2.02,h:.78},
 banquette:{x:19.02,z:24.175,w:2.08,d:.46,h:.92},
 round:{x:24.73,z:20.95,w:.98,d:.98,h:.76},
 seats:[
  [18.12,22.28,0],[18.12,23.51,0],[19.93,22.28,0],[19.93,23.51,0],
  [25.31,21.61,1],[24.38,21.72,1],
  [21.75,22.33,1],[23.05,22.33,1],[24.62,22.33,1]
 ]
});
// Functional furniture has a matching, bounded layout footprint. Decoration
// (files, mugs, tools and wall plates) lives entirely on these supports.
export const UPPER_WORKSHOP_SEATS=Object.freeze([[21.55,23.13],[23.36,23.18]].map(Object.freeze));
export const UPPER_WORK_LIGHTS=Object.freeze([
 {id:'atelier-lampe',x:22.50,y:6.13,z:23.56,color:0xd9efff,intensity:39},
 {id:'depot-lampe',x:24.20,y:9.035,z:23.53,color:0xf2dab3,intensity:31},
 {id:'ralliement-lampe',x:-14.76,y:2.17,z:22.66,color:0xffcb99,intensity:49},
 {id:'logements-lampe',x:-3.04,y:7.09,z:7.66,color:0xffddaa,intensity:23}
].map(Object.freeze));
export const UPPER_GALLERY_POSTS=Object.freeze([
 ['home',15.94,13.03,0,2.475],['home',15.94,16.17,0,2.475],
 // The belvedere loads into the original apartment roof at 3.73 m.
 // Short steel stanchions stay entirely above the rooms and circulation.
 ['home',-8.47,2.72,3.73,4.95],['home',-8.47,8.28,3.73,4.95],
 ['home',8.86,2.72,3.73,4.95],['home',8.86,8.28,3.73,4.95],
 ['archives',16.56,15.10,0,4.15],['archives',18.27,15.10,0,4.15],
 ['archives',25.75,20.55,4.15,6.95],['archives',18.65,24.49,4.15,6.95]
]);
export const upperStairContains=(s,x,z)=>x>=Math.min(s.x0,s.x1)-1e-6&&x<=Math.max(s.x0,s.x1)+1e-6&&Math.abs(z-s.z)<=s.width/2+1e-6;
export function upperStairHeight(s,x){
 const i=Math.min(s.steps,Math.max(1,Math.floor((x-s.x0)/(s.x1-s.x0)*s.steps+1e-6)+1));
 return s.low+(s.high-s.low)*i/s.steps;
}
export function upperGallerySurfaces(x,z){
 const surfaces=UPPER_GALLERY_DECKS.filter(d=>x>=d.x1-1e-6&&x<=d.x2+1e-6&&z>=d.z1-1e-6&&z<=d.z2+1e-6).map(d=>({id:d.id,height:d.y}));
 for(const s of UPPER_GALLERY_FLIGHTS)if(upperStairContains(s,x,z))surfaces.push({id:s.id,height:upperStairHeight(s,x)});
 return surfaces;
}
// Split only on actual boundary/endpoints. Adjacent deck cells and each
// stair mouth remove their shared portions, without closing any access.
export function upperGalleryRails(){
 const rails=[];
 for(const a of UPPER_GALLERY_DECKS){
  const openings=UPPER_GALLERY_FLIGHTS.flatMap(s=>s.low===a.y?[{x:s.x0,z1:s.z-s.width/2,z2:s.z+s.width/2}]:s.high===a.y?[{x:s.x1,z1:s.z-s.width/2,z2:s.z+s.width/2}]:[]);
  for(const [across,at,lo,hi,out] of [[true,a.z1,a.x1,a.x2,-1],[true,a.z2,a.x1,a.x2,1],[false,a.x1,a.z1,a.z2,-1],[false,a.x2,a.z1,a.z2,1]]){
   const covered=[];
   for(const b of UPPER_GALLERY_DECKS)if(a!==b&&a.y===b.y){
    const where=at+out*.005;
    if(across&&b.z1<where&&b.z2>where)covered.push([b.x1,b.x2]);
    if(!across&&b.x1<where&&b.x2>where)covered.push([b.z1,b.z2]);
   }
   if(!across)for(const b of openings)if(Math.abs(at-b.x)<.001)covered.push([b.z1,b.z2]);
   let head=lo;
   const emit=(l,r)=>{if(r-l>.075)rails.push({y:a.y,a:across?[l,at]:[at,l],b:across?[r,at]:[at,r]});};
   for(const [l,r] of covered.sort((v,w)=>v[0]-w[0])){
    if(r<=head||l>=hi)continue;emit(head,Math.max(head,l));head=Math.max(head,Math.min(hi,r));
   }emit(head,hi);
  }
 }
 return rails;
}
export function addUpperGalleryLayout(layout){
 layout.rooms.push(...UPPER_GALLERY_ROOMS);
 for(const d of UPPER_GALLERY_DECKS)layout.colliders.push({id:d.id,kind:'upper-gallery-deck',x:(d.x1+d.x2)/2,z:(d.z1+d.z2)/2,hx:(d.x2-d.x1)/2,hz:(d.z2-d.z1)/2,y:d.y-.19,height:.19,walkableSurface:true,traversalFloor:true});
 for(const r of UPPER_GALLERY_ROOMSHELL)layout.colliders.push({id:r.name,kind:'upper-gallery-fitout',x:r.x,z:r.z,hx:r.w/2,hz:r.d/2,y:r.y,height:r.h,mantle:false,traversalFloor:true});
 for(const k of ['counter','backbar','long','round','banquette']){
  const {x,z,w,d,h}=UPPER_BAR[k];
  layout.colliders.push({id:'bar-'+k,kind:'upper-gallery-fitout',x:x+BAR_OFFSET.x,z:z+BAR_OFFSET.z,hx:w*.5,hz:d*.5,y:UPPER_BAR.y,height:h,mantle:false,traversalFloor:true});
 }
 for(const [x,z,stool] of UPPER_BAR.seats)layout.colliders.push({id:'bar-assise-'+x+'-'+z,kind:'upper-gallery-fitout',x:x+BAR_OFFSET.x,z:z+BAR_OFFSET.z,hx:.195,hz:.195,y:UPPER_BAR.y,height:stool?.56:.78,mantle:false,traversalFloor:true});
 for(const [x,z] of UPPER_WORKSHOP_SEATS)
  layout.colliders.push({id:'atelier-tabouret-'+x,kind:'upper-gallery-fitout',x,z,hx:.195,hz:.195,y:4.15,height:.57,mantle:false,traversalFloor:true});
 for(const r of UPPER_ROOFS)
  layout.colliders.push({id:r.id+'-plafond',kind:'upper-gallery-roof',x:r.x,z:r.z,hx:r.w/2,hz:r.d/2,y:r.y-r.h/2,height:r.h,walkableSurface:true,traversalFloor:true,mantle:false});
 for(const [,x,z,y,top] of UPPER_GALLERY_POSTS)layout.colliders.push({kind:'upper-gallery-column',x,z,hx:.071,hz:.071,y,height:top-y-.20,traversalFloor:true,mantle:false});
 for(const r of upperGalleryRails()){
  const [[x,z],[a,b]]=[r.a,r.b];layout.colliders.push({kind:'upper-gallery-rail',x:(x+a)/2,z:(z+b)/2,hx:Math.abs(a-x)/2||.046,hz:Math.abs(b-z)/2||.046,y:r.y,height:1.13,traversalFloor:true,mantle:false});
 }
 // One inclined collision per handrail, rather than one box per tread.
 for(const s of UPPER_GALLERY_FLIGHTS)for(const side of [-1,1]){
  const length=Math.abs(s.x1-s.x0);
  layout.colliders.push({kind:'upper-gallery-stair-rail',x:(s.x0+s.x1)/2,z:s.z+side*s.width/2,hx:.049,hz:length/2+.008,
   y:(s.low+s.high)/2-.043,height:1.19,collisionYaw:Math.sign(s.x1-s.x0)*Math.PI/2,
   slope:(s.high-s.low)/length,traversalFloor:true,mantle:false});
 }
}
