import {Assembly,bevelBox,limb,matrix} from './geo.js';
import {DATA,linkEnds,linkPoint,walkSurfaces} from './m09-layout.js';
import {gardenLeafGeometry,gardenLeafMaps,gardenTwigGeometry} from './m09-leaf-surface.js';

// Select the middle of physical rail spans, away from platform junctions.
// The cassette mounts on the outer face; it doesn't use any of the walking width.
const CROSSES=[['pavilion-bridge',[-1,1,-1,1]],['bridge-meeting',[1,-1,1]]];
export function bridgeGardenStations(){
 const stations=[];
 for(const [id,sides] of CROSSES){
  const link=DATA.links.find(l=>l.id===id),[a,b]=linkEnds(link);
  const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),parts=Math.ceil(len/4),yaw=Math.atan2(dx,dz);
  const axis=[dx/len,dz/len],nx=-axis[1],nz=axis[0];
  const spans=[];
  for(let i=0;i<parts;i++){
   const t=(i+.5)/parts,d=t*len;
   if(d<link.startRadius+3||d>len-link.endRadius-3)continue;
   spans.push({t,p:linkPoint(link,t),start:linkPoint(link,i/parts),end:linkPoint(link,(i+1)/parts)});
  }
  for(const [j,side] of sides.entries()){
   const c=spans[Math.round((spans.length-1)*(j+.35)/(sides.length-.30))];
   if(!c)continue;
   const {p,start,end,t}=c,edge=link.width/2-.1,rail=[p.x+nx*edge*side,p.z+nz*edge*side];
   const support=DATA.colliders.find(o=>o.kind==='garde-corps'&&Math.hypot(o.x-rail[0],o.z-rail[1])<.045&&Math.abs(o.y-Math.min(start.height,end.height))<.045);
   const outward=[nx*side,nz*side];
   if(!support||walkSurfaces(p.x+outward[0]*(edge+.8),p.z+outward[1]*(edge+.8)).length)continue;
   const alongSlope=(end.height-start.height)/(len/parts);
   const origin=[rail[0]+outward[0]*.49,(start.height+end.height)/2,rail[1]+outward[1]*.49];
   stations.push({id,t,j,side,p,origin,axis,outward,edge,yaw,alongSlope,support});
  }
 }
 return stations;
}

export function renderBridgeGardens(T,parent,{low=false}={}){
 const root=new T.Group();root.name='Passerelles · bacs filtrants et retombées végétales';parent.add(root);
 const maps=gardenLeafMaps(T,{low});
 const standard=opts=>new T.MeshStandardMaterial(opts);
 const steel=standard({color:0x727d77,roughness:.58,metalness:.57});
 const enamel=standard({color:0x344c47,roughness:.69,metalness:.38});
 const earth=standard({color:0x4a4030,roughness:.99});
 const stem=standard({color:0x505939,roughness:.93,side:T.DoubleSide});
 const colours=[0x4e6f4a,0x6a8250,0x899062,0x985e69].map(color=>standard({color,map:maps.map,normalMap:maps.normalMap,side:T.DoubleSide,roughness:.83}));
 const stations=bridgeGardenStations(), meshes=[];
 let triangles=0,fronds=0;
 for(const id of CROSSES.map(([id])=>id)){
  const kit=new Assembly();
  const add=(g,m,transform=null)=>{kit.add(g,m,transform,false);g.dispose();};
  for(const station of stations.filter(s=>s.id===id)){
   const {j,side,axis:[ux,uz],outward:[nx,nz],origin:[x,y,z],yaw,alongSlope:slope}=station;
   const at=(u,h,d=0)=>[x+ux*u+nx*d,y+h,z+uz*u+nz*d];
   const box=(m,s,u,h,d=0,r=.02)=>add(s[0]<.09&&s[2]<.15?new T.BoxGeometry(...s):bevelBox(...s,r,1),m,matrix(at(u,h,d),[0,yaw,0]));
   const tube=(m,a,b,r)=>add(limb(a,b,r,r,low?5:8),m);
   // Sloped original tube remains intact. Two stainless brackets, feet and drain elbow.
   for(const u of [-.57,.57]){
    const railHeight=.52+slope*u;
    box(steel,[.10,.19,.12],u,railHeight,-.49);
    tube(steel,at(u,railHeight-.05,-.46),at(u,.27,-.11),.034);
    tube(steel,at(u,.23,-.04),at(u,-.12,-.57),.029);
    box(enamel,[.24,.058,.13],u,.31,0);
    box(steel,[.080,.18,.12],u,-.12,-.57);
   }
   box(enamel,[.45,.09,1.67],0,.31,0,.026);
   for(const d of [-.223,.223]){
    box(enamel,[.047,.31,1.77],0,.493,d,.014);
    box(steel,[.062,.034,1.79],0,.657,d,.012);
   }
   for(const u of [-.861,.861])box(enamel,[.47,.33,.041],u,.50,0,.014);
   box(earth,[.404,.12,1.67],0,.515,0,.022);
   const drain=(j%2?-.72:.72);
   tube(steel,at(drain,.286,.07),at(drain,.192,.07),.041);
   tube(steel,at(drain,.192,.07),at(drain,.144,.23),.038);
   for(let vine=0;vine<(low?4:6);vine++){
    const u=-.69+vine*(low?.43:.27)+.045*Math.sin(j+vine*1.8);
    const hang=.44+.44*(.5+.5*Math.sin(1.48*vine+.97*j+side));
    const wave=vine%2?1:-1;
    const line=k=>{const t=k/5;return at(u+wave*Math.sin(t*2.7)*.09,.593-.98*hang*t*t,.105+.35*t+.11*Math.sin(t*Math.PI));};
    for(let k=0;k<5;k++)add(gardenTwigGeometry(T,line(k),line(k+1),.012*(1-k/6),.010*(1-k/6)),stem);
    for(let k=1;k<=5;k++){
     const v=k/5,s=(k+vine)%2?1:-1,base=line(k),span=(.24+.12*Math.sin(k*1.45+vine+j))*(1-.32*v);
     const tip=[base[0]+ux*s*span+nx*.10,base[1]-.06-.12*v,base[2]+uz*s*span+nz*.10];
     const kind=(k+vine+j)%3?'heart':'lance';
     add(gardenLeafGeometry(T,base,tip,span*.63,{species:kind,low,roll:s*.54,phase:(vine%6)/6}),colours[(k+2*vine+j)%3]);fronds++;
    }
   }
   // The fresh inner shoots stay above the substrate but outside of the rail.
   for(let k=0;k<(low?8:13);k++){
    const u=(k/(low?7:12)-.5)*1.46,dir=k%2?-1:1;
    const height=.18+.115*(1+Math.sin(k*2.22+j));
    const start=at(u,.574,-.084+.047*Math.sin(k*4));
    const node=at(u+dir*.085,.61+height*.39,.062);
    const tip=at(u+dir*.18,.60+height,.091+.078*Math.sin(k*3.1));
    add(gardenTwigGeometry(T,start,node,.013,.008),stem);
    const tint=(j%3===1&&k%6===0)?3:(k+j)%3;
    add(gardenLeafGeometry(T,node,tip,.091,{species:'lance',low,roll:dir*.76,phase:(k%5)/5}),colours[tint]);fronds++;
   }
  }
  for(const m of kit.build(root)){m.name='Passerelle · '+id;m.receiveShadow=true;triangles+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;meshes.push(m);}
  for(const item of kit.items)item.geometry.dispose();
 }
 return {root,stats:()=>({cassettes:stations.length,fronds,triangles,batches:meshes.length}),dispose(){
  root.removeFromParent();for(const m of meshes)m.geometry.dispose();
  for(const m of [steel,enamel,earth,stem,...colours])m.dispose();maps.dispose();
 }};
}
