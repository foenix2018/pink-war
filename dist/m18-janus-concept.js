import { Assembly, bevelBox, limb, matrix } from './geo.js';
import { metricUvs } from './m19bis-front-materials.js';

// Main volume from the chapter concept. The original slab remains the
// physical roof; this light upper envelope and its framing sit on it.
export function janusEnvelope(room){
 const {x,z,w,d,height,h}=room,base=height+h+.355;
 return {west:x-w/2-.20,east:x+w/2+.20,north:z-d/2-.22,south:z+d/2+.22,base,
  lightStart:x-w/2+.56,lightEnd:x-w/2+4.02,roofHigh:base+2.24,panes:8,
  opening:{x:x-w/2,z,min: z-5,max:z+5},jambWidth:.31};
}

export function renderJanusConcept(T,parent,room,mats,{compact=false}={}){
 const group=new T.Group();group.name='M18 / JANUS · halle du concept';parent.add(group);
 const e=janusEnvelope(room),a=new Assembly(),span=e.south-e.north;
 const glass=new T.MeshStandardMaterial({color:0x5c91ad,metalness:.18,roughness:.31,emissive:0x315b78,emissiveIntensity:.75,transparent:true,opacity:.78,side:T.DoubleSide});
 const plain=new T.MeshStandardMaterial({color:0x687681,metalness:.26,roughness:.72});
 const cool=new T.MeshBasicMaterial({color:0x7db0c8,toneMapped:true});
 const palette={...mats,janusGlazing:glass,rolled:plain,clerestoryCool:cool};
 const scales={paint:2.8,dark:2.8,concrete:3.22,steel:2.45,copper:1.75};
 function add(k,g,transform=null){
  if(scales[k]){const uv=metricUvs(g,transform,scales[k]);a.add(uv,palette[k],null,!compact);uv.dispose();}
  else a.add(g,palette[k],transform,!compact&&k!=='janusGlazing'&&k!=='clerestoryCool');
  g.dispose();
 }
 const box=(k,x,y,z,w,h,d,r=.023)=>add(k,r?bevelBox(w,h,d,Math.min(r,Math.min(w,h,d)/3),1):new T.BoxGeometry(w,h,d),matrix([x,y,z]));
 const bar=(k,p,q,r)=>add(k,limb(p,q,r,r,compact?6:8));
 const patch=(k,p)=>{
   const m=new T.BufferGeometry();
   const v=[p[0],p[1],p[2],p[0],p[2],p[3]].flat();
   m.setAttribute('position',new T.Float32BufferAttribute(v,3));
   m.setAttribute('uv',new T.Float32BufferAttribute([0,0,0,1,1,1,0,0,1,1,1,0],2));m.computeVertexNormals();
   add(k,m);
 };
 const yW=e.base+.19, yA=e.base+.50,yB=e.base+1.90, yE=e.base+.22;
 const roof=(k,xA,yA,xB,yB,z1=e.north,z2=e.south)=>patch(k,[[xA,yA,z1],[xA,yA,z2],[xB,yB,z2],[xB,yB,z1]]);
 roof('dark',e.west,yW,e.lightStart,yA);
 roof('paint',e.lightEnd,yB,e.lightEnd+3.35,e.roofHigh);
 roof('dark',e.lightEnd+3.35,e.roofHigh,e.east,yE);
 for(const side of [-1,1]){
   const zz=room.z+side*span/2;
   // Vertically folded ends, from west eave to east eave.
   const profile=[[e.west,yW],[e.lightStart,yA],[e.lightEnd,yB],[e.lightEnd+3.35,e.roofHigh],[e.east,yE]];
   for(let j=1;j<profile.length;j++){
    const [x0,h0]=profile[j-1],[x1,h1]=profile[j];
    const p=[[x0,e.base,zz],[x1,e.base,zz],[x1,h1,zz],[x0,h0,zz]];
    patch('paint',side===1?p:p.reverse());
   }
 }
 const slope=x=>yA+(yB-yA)*(x-e.lightStart)/(e.lightEnd-e.lightStart);
 for(let j=0;j<e.panes;j++){
   const L=e.north+j*span/e.panes,R=L+span/e.panes,c=(L+R)/2;
   roof('rolled',e.lightStart,yA,e.lightEnd,yB,L,L+.112);
   roof('rolled',e.lightStart,yA,e.lightEnd,yB,R-.112,R);
   roof('rolled',e.lightStart,yA,e.lightStart+.128,slope(e.lightStart+.128),L+.112,R-.112);
   roof('rolled',e.lightEnd-.125,slope(e.lightEnd-.125),e.lightEnd,yB,L+.112,R-.112);
   roof('janusGlazing',e.lightStart+.128,slope(e.lightStart+.128),e.lightEnd-.125,slope(e.lightEnd-.125),L+.112,R-.112);
   bar('rolled',[e.lightStart+.14,yA-.097,L+.135],[e.lightEnd-.14,yB-.14,R-.135],.053);
   bar('dark',[e.lightStart+.10,yA-.18,c],[e.lightEnd-.14,yB-.17,c],.067);
   box('clerestoryCool',e.lightEnd-.43,yB-.319,c,.086,.061,(R-L)*.69,.019);
 }
 box('rolled',e.west,e.base+.065,room.z,.28,.31,span,.049);
 box('dark',e.west-.10,e.base-.14,room.z,.32,.13,span,.024);
 for(const side of [-1,1]){
   const zz=e.opening.z+side*5.25;
   box('concrete',e.opening.x-.36,room.height+2.14,zz,.42,4.27,.41,.039);
   for(const h of [.46,3.98])box('rolled',e.opening.x-.61,room.height+h,zz,.14,.23,.54,.021);
   for(let b=0;b<4;b++){
     const z=e.opening.z+side*(6.78+b*2.91);
     box('dark',e.opening.x-.313,room.height+5.72,z,.075,2.93,2.88,.015);
   }
   const pz=e.opening.z+side*7.42;
   bar('copper',[e.opening.x-.366,e.base-.136,pz],[e.opening.x-.425,room.height+3.45,pz],.101);
   bar('copper',[e.opening.x-.425,room.height+3.45,pz],[e.opening.x-.509,room.height+3.24,pz],.101);
   bar('copper',[e.opening.x-.509,room.height+3.24,pz],[e.opening.x-.509,room.height+.52,pz],.090);
   bar('copper',[e.opening.x-.509,room.height+.52,pz],[e.opening.x-.552,room.height+.36,pz],.090);
   box('dark',e.opening.x-.56,room.height+.18,pz,.33,.36,.33,.027);
   for(const y of [5.0,6.65])box('rolled',e.opening.x-.356,room.height+y,pz,.193,.12,.33,.022);
   for(let i=0;i<17;i++){
     const z=e.opening.z+side*(5.72+i*.66);
     box('rolled',e.opening.x-.335,room.height+5.73,z,.078,2.77,.091,.012);
   }
 }
 // Sheet-metal fascia closes the upper service bay; the original opening
 // below the lintel is unchanged. Individual ribs are larger at the edge.
 for(let i=0;i<5;i++){
   const z=room.z+(i-2)*2.02;
   box('paint',e.opening.x-.309,room.height+6.65,z,.142,3.37,1.996,.023);
   for(const d of [-.68,0,.68])box('rolled',e.opening.x-.396,room.height+6.64,z+d,.073,3.18,.083,.012);
 }
 // The new housing sits immediately above the original entrance plaques.
 box('dark',e.opening.x-.50,room.height+4.72,room.z,.54,.56,10.48,.058);
 box('copper',e.opening.x-.78,room.height+4.49,room.z,.08,.096,10.40,.019);
 for(const x of [-.60,0,.60])box('rolled',e.opening.x-.805,room.height+4.78,room.z+x*7.9,.055,.26,.238,.024);
 a.build(group);for(const q of a.items)q.geometry.dispose();a.items.length=0;
 const stats={panes:e.panes,clearOpening:e.opening.max-e.opening.min,batches:a.meshes.length,triangles:a.meshes.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0)};
 return {stats,dispose(){group.removeFromParent();for(const m of a.meshes)m.geometry.dispose();glass.dispose();plain.dispose();cool.dispose();}};
}
