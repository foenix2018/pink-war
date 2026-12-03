import {Assembly,limb,bevelBox,matrix} from './geo.js';
import {createMapInfoPanel} from './world-info-panel.js';
import {DATA,linkEnds,linkPoint} from './m09-layout.js?v=m09-sols-v1';

export function gardenServicePlan(p){
 const h=p.r*.65,rx=p.r*.83,rz=p.r*.70,cz=p.z-3,roof=[];
 for(let j=3;j<=6;j++)for(let k=0;k<22;k++){
  const a=j*Math.PI/16,b=k*Math.PI*2/22;
  roof.push([p.x+rx*Math.cos(a)*Math.cos(b),p.y+h*Math.sin(a),cz+rz*Math.cos(a)*Math.sin(b)]);
 }
 return [-1,1].map(side=>{
  const x=p.x+side*p.r*.42,y=p.y+3.68,z1=cz-p.r*.36,z2=cz+p.r*.36;
  const hangers=[.13,.50,.87].map(f=>{
   const z=z1+(z2-z1)*f;
   const node=roof.reduce((a,b)=>Math.hypot(a[0]-x,a[2]-z)<Math.hypot(b[0]-x,b[2]-z)?a:b);
   return {from:[x,y,z],to:node};
  });
  return {x,y,z1,z2,hangers};
 });
}
const key=(x,z)=>x+':'+z;
export function gardenGuideIndex(links=DATA.links){
 const grid=new Map(),cell=4;
 for(const link of links){
  const [a,b]=linkEnds(link),len=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(len/2);
  if(!n)continue;
  for(let i=1;i<=n;i++){
   const p=linkPoint(link,(i-1)/n),q=linkPoint(link,i/n),v={a:p,dx:q.x-p.x,dy:q.height-p.height,dz:q.z-p.z};
   v.den=v.dx*v.dx+v.dy*v.dy+v.dz*v.dz;
   for(let x=Math.floor((Math.min(p.x,q.x)-.24)/cell);x<=Math.floor((Math.max(p.x,q.x)+.24)/cell);x++)
    for(let z=Math.floor((Math.min(p.z,q.z)-.24)/cell);z<=Math.floor((Math.max(p.z,q.z)+.24)/cell);z++){
     const k=key(x,z);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(v);
    }
  }
 }
 return (x,y,z)=>{
  for(const s of grid.get(key(Math.floor(x/cell),Math.floor(z/cell)))||[]){
   if(s.den<1e-8)continue;
   const px=x-s.a.x,py=y-s.a.height-.035,pz=z-s.a.z;
   const t=Math.max(0,Math.min(1,(px*s.dx+py*s.dy+pz*s.dz)/s.den));
   if((px-t*s.dx)**2+(py-t*s.dy)**2+(pz-t*s.dz)**2<.179**2)return true;
  }
  return false;
 };
}
export function stripGardenLinkGuide(T,geometry,near=gardenGuideIndex()){
 const p=geometry.getAttribute('position'),src=geometry.getIndex()?.array??Uint32Array.from({length:p.count},(_,i)=>i);
 const marked=new Uint8Array(p.count),out=new src.constructor(src.length);let used=0;
 for(let i=0;i<p.count;i++)marked[i]=near(p.getX(i),p.getY(i),p.getZ(i));
 for(let k=0;k<src.length;k+=3){
  if(marked[src[k]]&&marked[src[k+1]]&&marked[src[k+2]])continue;
  out[used++]=src[k];out[used++]=src[k+1];out[used++]=src[k+2];
 }
 if(used!==src.length)geometry.setIndex(new T.BufferAttribute(out.slice(0,used),1));
 return (src.length-used)/3;
}
export function gardenGuideInsets(links=DATA.links){
 const items=[];
 for(const link of links){
  const [a,b]=linkEnds(link),len=Math.hypot(b.x-a.x,b.z-a.z),yaw=Math.atan2(b.x-a.x,b.z-a.z);
  for(let d=1.7;d<len-1.6;d+=3.8){
   const t=d/len,p=linkPoint(link,t),l=linkPoint(link,t-.20/len),r=linkPoint(link,t+.20/len);
   if(l.height===r.height)items.push({...p,id:link.id,yaw});
  }
 }
 return items;
}
const ROUTE_LABELS={
 'research-landing':'PALIER TECHNIQUE','pavilion-bridge':'PASSERELLE CENTRALE','meeting-core':'SERRE JANUS',
 'core-control':'NŒUD DE CONTRÔLE','liberation-extraction':'AIRE D’EXTRACTION',
};
export function gardenRailWayfinding(){
 const out=[];
 for(const link of DATA.links.filter(l=>ROUTE_LABELS[l.id])){
  const [a,b]=linkEnds(link),dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),n=Math.ceil(len/4),nx=-dz/len,nz=dx/len;
  let found=null;
  for(let i=0;i<n&&!found;i++){
   const t=(i+.5)/n;if(t*len<link.startRadius+1||t*len>len-link.endRadius-.6)continue;
   const c=linkPoint(link,t),start=linkPoint(link,i/n),end=linkPoint(link,(i+1)/n);
   if(Math.abs(end.height-start.height)*n/len*.52+.135>.335)continue;
   for(const side of [-1,1]){
    const edge=side*(link.width/2-.1),x=c.x+edge*nx,z=c.z+edge*nz;
    const support=DATA.colliders.find(o=>o.kind==='garde-corps'&&Math.hypot(o.x-x,o.z-z)<.045&&Math.abs(o.y-Math.min(start.height,end.height))<.045);
    if(!support)continue;
    const fx=-side*nx,fz=-side*nz,yaw=Math.atan2(fx,fz),direction=(dx*Math.cos(yaw)-dz*Math.sin(yaw))>0?'→':'←';
    found={id:link.id,title:ROUTE_LABELS[link.id],x:x+.065*fx,z:z+.065*fz,y:(start.height+end.height)/2+.89,yaw,direction,support,delta:Math.abs(end.height-start.height)};break;
   }
  }
  if(found)out.push(found);
 }
 return out;
}

export function renderGardenPassageServices(T,root,low){
 const group=new T.Group();group.name='Jardins · suspentes et repères de circulation';root.add(group);
 const kit=new Assembly(),all=[0x374b48,0x829790,0xa27855,0x99717d].map((color,i)=>new T.MeshStandardMaterial({color,roughness:.65,metalness:i===1?.67:.35}));
 const [dark,metal,copper,rose]=all;rose.emissive.setHex(0x472a35);rose.emissiveIntensity=.16;
 const box=(m,s,p,yaw=0,r=.015)=>{const g=bevelBox(...s,r,1);kit.add(g,m,matrix(p,[0,yaw,0]),false);g.dispose();};
 const tube=(m,a,b,r)=>{const g=limb(a,b,r,r,low?6:9);kit.add(g,m,null,false);g.dispose();};
 let overhead=0;
 for(const p of DATA.platforms.filter(p=>p.id==='research'||p.id==='pavilion'))for(const a of gardenServicePlan(p)){
   tube(copper,[a.x,a.y,a.z1],[a.x,a.y,a.z2],.109);
   for(const h of a.hangers){
    tube(metal,h.from,h.to,.037);box(dark,[.31,.10,.23],h.to,0,.027);box(metal,[.28,.25,.19],h.from,0,.027);overhead++;
   }
   for(let z=a.z1+.5;z<a.z2;z+=low?2.75:2.1){
    const x=a.x;box(dark,[.24,.19,.16],[x,a.y-.06,z],0,.027);
    tube(copper,[x,a.y-.07,z],[x,a.y-.35,z],.036);box(metal,[.095,.055,.095],[x,a.y-.37,z],0,.013);
   }
 }
 const insets=gardenGuideInsets();
 for(const p of insets){
  box(dark,[.117,.012,.50],[p.x,p.height+.017,p.z],p.yaw,.006);
  box(rose,[.068,.010,.42],[p.x,p.height+.024,p.z],p.yaw,.004);
 }
 const meshes=kit.build(group);for(const i of kit.items)i.geometry.dispose();
 const plaques=gardenRailWayfinding().map(p=>{
  const panel=createMapInfoPanel(T,{title:p.title,arrow:p.direction,sector:'BIOTECH / CIRCULATION',
   width:1.04,height:.27,accent:'#a8d7cb',low,style:'physical'});
  panel.position.set(p.x,p.y,p.z);panel.rotation.y=p.yaw;
  const post=new T.Mesh(new T.BoxGeometry(.09,.69,.095),metal);
  post.position.set(0,-.014,-.078);panel.add(post);group.add(panel);
  return {panel,post};
 });
 return {stats:()=>({overhead,insets:insets.length,plaques:plaques.length}),dispose(){for(const m of meshes)m.geometry.dispose();for(const {panel,post} of plaques){post.geometry.dispose();panel.userData.dispose?.();}for(const m of all)m.dispose();group.removeFromParent();}};
}
