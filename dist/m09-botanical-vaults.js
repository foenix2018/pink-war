import {Assembly,limb,matrix} from './geo.js';
import {DATA,linkEnds,linkPoint} from './m09-layout.js';
import {CULTURE_FITTINGS,CULTURE_TUBES} from './m09-botanical-plan.js';
export {CULTURE_FITTINGS};

const TAU=Math.PI*2;
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const random=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const oldMaterials=new Set(['ivory','soil','steel','bronze','dark','leaf','leaf-dark','leaf-light','stem']);

// Remove the old square growing equipment only. A complete triangle must be
// inside the authored equipment footprint, away from glazing, structure and floor.
export function stripM09CultureBoxes(T,geometry,material){
 if(!oldMaterials.has(material)||!geometry.index)return 0;
 const source=geometry.index.array, xyz=geometry.attributes.position.array;
 const kept=new source.constructor(source.length);let used=0;
 const yMin=material==='ivory'?-.018:/^(leaf|soil|stem)/.test(material)?.69:.34;
 for(let f=0;f<source.length;f+=3){
  const area=CULTURE_FITTINGS.some(o=>{
   for(let j=0;j<3;j++){
    const i=source[f+j]*3;
    if(Math.abs(xyz[i]-o.x)>o.hx+.12||Math.abs(xyz[i+2]-o.z)>o.hz+.16
      ||xyz[i+1]<o.y+yMin||xyz[i+1]>o.y+3.05)return false;
   }
   return true;
  });
  if(!area){kept[used++]=source[f];kept[used++]=source[f+1];kept[used++]=source[f+2];}
 }
 if(used===source.length)return 0;
 geometry.setIndex(new T.BufferAttribute(kept.slice(0,used),1));
 return (source.length-used)/3;
}

export function botanicalRoofPoint(p,a,b,offset=0){
 return [p.x+(p.r*.83-offset)*Math.cos(a)*Math.cos(b),p.y+(p.r*.65-offset)*Math.sin(a),p.z-3+(p.r*.70-offset)*Math.cos(a)*Math.sin(b)];
}
export function growBedPoint(o,t,dy,scale=1){
 const c=Math.cos(t),s=Math.sin(t),exp=.53;
 return [o.x+Math.sign(c)*Math.abs(c)**exp*(o.hx-.12)*scale,o.y+dy,o.z+Math.sign(s)*Math.abs(s)**exp*(o.hz-.12)*scale];
}

function facet(T,points,indices){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));
 g.setAttribute('uv',new T.Float32BufferAttribute(points.length===8?[.5,0,0,.29,.5,.29,1,.29,0,.66,.5,.66,1,.66,.5,1]:points.length===3?[0,0,1,0,.5,1]:[0,0,1,0,1,1,0,1],2));
 g.setIndex(indices??(points.length===3?[0,1,2]:[0,1,2,0,2,3]));
 g.computeVertexNormals();return g;
}

export function createM09BotanicalVaults(T,parent,{low=false}={}){
 const root=new T.Group();root.name='N09 / Irrigation et jardins botaniques';parent.add(root);
 const materials=[];
 const mat=(color,roughness=.72,metalness=0,more={})=>{
  const m=new T.MeshStandardMaterial({color,roughness,metalness,...more});materials.push(m);return m;
 };
 const frame=mat(0x536960,.45,.61),web=mat(0x243b36,.64,.31),metal=mat(0x8f9c82,.50,.53);
 const vessel=mat(0x7d8f6e,.77,.15),soil=mat(0x2d3727,.94);
 const greens=[0x376f33,0x67963c,0x8ea744,0x2f624b].map(c=>mat(c,.80,.02,{side:T.DoubleSide}));
 const flowers=[0xc9598f,0xeb719d,0xcaaa62].map(c=>mat(c,.76,.01,{side:T.DoubleSide,emissive:c,emissiveIntensity:.13}));
 const glass=mat(0x9de2bb,.21,.08,{transparent:true,opacity:.26,depthWrite:false,forceSinglePass:true,side:T.DoubleSide});
 const grow=new T.MeshBasicMaterial({color:0xb0de78,toneMapped:false});materials.push(grow);
 const accent=new T.MeshBasicMaterial({color:0xf06eac,toneMapped:false});materials.push(accent);
 const rnd=random(9317),owned=[];
 let leaves=0,vines=0,capsules=0,canopies=0;
 const geom=(bucket,g,m,transform=null)=>{
  bucket.add(g,m,transform,false);g.dispose();
 };
 const bar=(bucket,ma,a,b,r,r2=r)=>geom(bucket,limb(a,b,r,r2,low?5:7),ma);
 const poly=(bucket,ma,points)=>geom(bucket,facet(T,points),ma);
 const cyl=(bucket,m,pos,r,h)=>{
  geom(bucket,new T.CylinderGeometry(r,r*1.04,h,low?9:14),m,matrix(pos));
 };
 function leaf(bucket,a,b,w,m,roll=0){
  const v=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a));
  const cross=new T.Vector3(v.z,.16*Math.sin(roll),-v.x).normalize().multiplyScalar(w);
  if(w>.17){
   const q=mix(a,b,.29),r=mix(a,b,.66);
   q[1]+=.080;r[1]+=.15;
   const side=(o,f,drop)=>o.map((v,i)=>v+cross.getComponent(i)*f-(i===1?drop:0));
   const points=[a,side(q,.73,.067),q,side(q,-.73,.062),side(r,.98,.12),r,side(r,-.98,.11),b];
   geom(bucket,facet(T,points,[0,1,2,0,2,3,1,4,5,1,5,2,2,5,6,2,6,3,4,7,5,5,7,6]),m);
   if(!low&&w>.23){
    bar(bucket,greens[2],a,q,.011,.008);bar(bucket,greens[2],q,r,.008,.004);
   }
  }else{
   const mid=mix(a,b,.53);mid[1]+=.14;
   const left=mid.map((v,i)=>v+cross.getComponent(i)*(i===1?1:.96));
   const right=mid.map((v,i)=>v-cross.getComponent(i));
   left[1]-=.12;right[1]-=.10;
   poly(bucket,m,[a,left,b,mid]);poly(bucket,m,[a,mid,b,right]);
  }
  leaves++;

 }
 function plant(bucket,x,y,z,h,flower=false){
  const twist=rnd()*TAU,end=[x+.22*Math.cos(twist),y+h,z+.22*Math.sin(twist)];
  bar(bucket,web,[x,y,z],end,.032,.012);
  for(let j=0;j<(low?4:6);j++){
   const a=j*2.39996+twist,o=mix([x,y,z],end,.29+j*.10), r=(h*.29+.27)*(1-j*.07);
   const b=[o[0]+Math.cos(a)*r,o[1]+.17+rnd()*.24,o[2]+Math.sin(a)*r];
   leaf(bucket,o,b,.11+rnd()*.12,greens[(j+Math.floor(twist))%greens.length],a);
  }
  if(flower)for(let j=0;j<5;j++){
   const a=j*TAU/5+twist;
   leaf(bucket,end,[end[0]+Math.cos(a)*.24,end[1]+.13,end[2]+Math.sin(a)*.24],.13,flowers[j%flowers.length],a);
  }
 }
 for(const p of DATA.platforms.filter(x=>['research','pavilion'].includes(x.id))){
  const batch=new Assembly(),vitrine=new Assembly(),steps=low?20:32;
  const beds=CULTURE_FITTINGS.filter(o=>o.terrace===p.id);
  for(const [index,o] of beds.entries()){
   const profile=[[.04,.78],[.16,.83],[.39,.70],[.85,.94],[1.16,1.0],[1.30,.98],[1.31,.91],[1.17,.87]];
   for(let g=1;g<profile.length;g++){
    const [yb,rb]=profile[g-1],[yt,rt]=profile[g],material=g===1||g===6?frame:g===7?web:vessel;
    for(let i=0;i<steps;i++){
     const a=i/steps*TAU,b=(i+1)/steps*TAU;
     poly(batch,material,[growBedPoint(o,b,yb,rb),growBedPoint(o,a,yb,rb),growBedPoint(o,a,yt,rt),growBedPoint(o,b,yt,rt)]);
    }
   }
   const hub=[o.x,o.y+1.175,o.z];
   for(let i=0;i<steps;i++){
    const a=i/steps*TAU,b=(i+1)/steps*TAU;
    poly(batch,soil,[hub,growBedPoint(o,b,1.175,.875),growBedPoint(o,a,1.175,.875)]);
   }
   for(const s of [-1,1]){
    for(const z of [-1.6,1.6]){
     bar(batch,metal,[o.x+s*(o.hx-.45),o.y+.12,o.z+z],[o.x+s*(o.hx-.27),o.y+1.03,o.z+z],.15,.095);
     cyl(batch,frame,[o.x+s*(o.hx-.45),o.y+.075,o.z+z],.24,.15);
    }
    const a=[o.x+s*(o.hx-.28),o.y+.72,o.z-1.6],b=[o.x+s*(o.hx-.28),o.y+.72,o.z+1.6];
    bar(batch,frame,a,b,.082);
    a[1]+=.105;b[1]+=.105;bar(batch,grow,a,b,.022);
   }
   if(p.id==='research'){
    for(let j=0;j<8;j++){
     const x=o.x+(j%4-1.5)*o.hx*.38,z=o.z+(j<4?-.80:.83);
     const Y=o.y+1.16,h=.44,r=.27+.024*(j%3);
     cyl(batch,frame,[x,Y+.02,z],r+.045,.10);
     cyl(vitrine,glass,[x,Y+.245,z],r,h);
     cyl(batch,metal,[x,Y+.465,z],r+.025,.07);
     bar(batch,grow,[x-.09,Y+.12,z],[x+.069,Y+.40,z],.024);
     plant(batch,x,Y+.07,z,.26,j%3===0);capsules++;
    }
    for(const t of CULTURE_TUBES.filter(t=>t.z===o.z-.22)){
     const {x,z,radius:r,height:h}=t,y=o.y+t.bottom;
     cyl(batch,frame,[x,y+.074,z],r+.075,.148);
     cyl(vitrine,glass,[x,y+h*.51,z],r,h-.13);
     cyl(batch,metal,[x,y+h+.021,z],r+.065,.118);
     cyl(batch,grow,[x,y+.143,z],r-.041,.036);
     for(const side of [-1,1]){
      bar(batch,metal,[x+side*r*.97,y+.085,z],[x+side*r*.97,y+h,z],.042);
      bar(batch,grow,[x+side*r*.50,y+.24,z+.10],[x+side*r*.50,y+h-.20,z+.10],.021);
     }
     plant(batch,x,y+.19,z,h*.75,t.side===1);capsules++;
    }
   } else{
    for(let j=0;j<14;j++){
     const x=o.x+((j%5)-2)*o.hx*.23+(rnd()-.5)*.24,z=o.z+((j%7)-3)*.51;
     plant(batch,x,o.y+1.19,z,.26+rnd()*.17,j%3===0);
    }
   }
  }

  // The roof is the original Blender glazing. The new curved culture gutters
  // are suspended from its actual ribs and stay clear of all authored entrances.
  const ranges=p.id==='research'?[[.06,.87],[1.20,2.14],[2.83,3.98],[4.43,5.30]]:[[.18,1.21],[1.78,2.84],[3.60,4.63],[5.06,5.90]];
  for(const [i,[start,end]] of ranges.entries()){
   const a=p.id==='research'?.55:.63;
   const at=(t,n=0)=>{const u=botanicalRoofPoint(p,a,t,1.5+n);u[1]-=1.38+Math.sin(t*2.7+i)*.37;return u;};
   const qty=low?13:19;
   for(let j=1;j<=qty;j++){
    const t0=start+(end-start)*(j-1)/qty,t1=start+(end-start)*j/qty;
    const A=at(t0),B=at(t1),C=at(t1,1.03),D=at(t0,1.03);
    poly(batch,soil,[A,D,C,B]);
    for(const [l,r] of [[A,B],[D,C]]){
     bar(batch,frame,l,r,.16);
     if(j%3!==0){const u=[l[0],l[1]-.16,l[2]],v=[r[0],r[1]-.16,r[2]];bar(batch,p.id==='pavilion'?accent:grow,u,v,.043);}
    }
    if(j%4===0){
     const u=botanicalRoofPoint(p,a,t0,.02);
     bar(batch,metal,u,mix(A,D,.47),.071,.058);
    }
    const lead=mix(B,C,.48);
    plant(batch,lead[0],lead[1]+.014,lead[2],.59+rnd()*.68,j%3===0);
    if(j%2===0)plant(batch,B[0],B[1]+.018,B[2],.38+rnd()*.62,j%4===0);
    if(j%2===0||p.id==='pavilion'){
     let from=A;const fall=1.15+rnd()*(p.id==='pavilion'?3.95:2.73),seed=rnd()*TAU;
     for(let q=1;q<=5;q++){
      const to=[A[0]+Math.sin(seed+q*.72)*.43,A[1]-fall*q/5,A[2]+Math.cos(seed+q*.61)*.52];
      bar(batch,web,from,to,.026,.015);
      const yaw=seed+q*2.4,r=.51+rnd()*.38;
      leaf(batch,to,[to[0]+Math.cos(yaw)*r,to[1]-.11,to[2]+Math.sin(yaw)*r],.24+rnd()*.08,greens[q%greens.length],yaw);
      if(q%2===0&&p.id==='pavilion')leaf(batch,to,[to[0]-Math.cos(yaw)*r,to[1]-.29,to[2]-Math.sin(yaw)*r],.12,flowers[(i+q)%3],yaw);
      from=to;
     }
     vines++;
    }
   }
   canopies++;
  }
  for(const group of [batch,vitrine]){
   if(!group.items.length)continue;
   for(const mesh of group.build(root)){mesh.name='Jardins suspendus / '+p.id;mesh.userData.noWorldShadow=true;mesh.receiveShadow=false;owned.push(mesh);}
   for(const it of group.items)it.geometry.dispose();
  }
 }
 const walkway=DATA.links.find(l=>l.id==='pavilion-bridge');
 const [L,R]=linkEnds(walkway),dx=R.x-L.x,dz=R.z-L.z,D=Math.hypot(dx,dz);
 const area=new Assembly(),sideDistance=walkway.width/2+.065;
 const P=(u,s,h)=>{const a=linkPoint(walkway,u);return [a.x-dz/D*s,a.height+h,a.z+dx/D*s];};
 let bridgeArches=0;
 for(const [i,t] of [.42,.55,.68,.78].entries()){
  const rib=[[-sideDistance,-.22],[-sideDistance+.255,2.52],[-3.8,3.98],[-2.2,4.87],[0,5.16],[2.2,4.87],[3.8,3.98],[sideDistance-.255,2.52],[sideDistance,-.22]];
  for(let j=1;j<rib.length;j++){
   const a=P(t,...rib[j-1]),b=P(t,...rib[j]);
   bar(area,j%2?frame:web,a,b,.124,.103);
   if(j===2||j===7){
    const from=P(t,rib[j-1][0],rib[j-1][1]-.19),to=P(t,rib[j][0],rib[j][1]-.19);
    bar(area,accent,from,to,.038);
   }
  }
  for(const s of [-1,1]){
   bar(area,metal,P(t,s*sideDistance,.51),P(t+.018,s*(sideDistance-.23),2.21),.074);
   for(let j=0;j<7;j++){
    const u=t+(j-3)*.008,H=3.63-.23*Math.sin(j), w=s*(4.27+j*.105);
    const a=P(u,w,H),b=P(u-.011,w+Math.sin(j)*.42,H-1.11-(j%3)*.38);
    bar(area,web,a,b,.027,.014);
    for(let k=1;k<=4;k++){
     const v=mix(a,b,k/4),yaw=k*2.39+i,r=.36+rnd()*.23;
     leaf(area,v,[v[0]+Math.cos(yaw)*r,v[1]-.08,v[2]+Math.sin(yaw)*r],.164,greens[k%4],yaw);
    }
    vines++;
   }
  }
  if(i<3)for(const s of [-1,1]){
   const next=[.42,.55,.68,.78][i+1];
   const start=P(t,s*3.8,3.98),mid=P((t+next)/2,s*4.15,3.81),end=P(next,s*3.8,3.98);
   bar(area,frame,start,mid,.08);bar(area,frame,mid,end,.08);
  }
  bridgeArches++;
 }
 for(const mesh of area.build(root)){mesh.name='Jardins suspendus / arches de passerelle';mesh.userData.noWorldShadow=true;owned.push(mesh);}
 for(const it of area.items)it.geometry.dispose();
 return {
  stats:()=>({beds:CULTURE_FITTINGS.length,canopies,capsules,leaves,vines,bridgeArches,batches:owned.length,triangles:owned.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0)}),
  dispose(){root.removeFromParent();for(const mesh of owned)mesh.geometry.dispose();for(const m of materials)m.dispose();},
 };
}
