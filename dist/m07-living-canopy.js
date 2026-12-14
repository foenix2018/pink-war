// Les nouveaux arbres de la Forêt des Sources. Les trois LOD sont des volumes
// fixes, jamais des cartes qui tournent devant la caméra.
const TWO_PI=Math.PI*2;
export const TREE_FOOT_RADIUS=.40;
export function createM07Canopy(T,species,lod){
 const evergreen=species==='sapin',near=lod==='near',far=lod==='far';
 let seed=(evergreen?783109:452367)+(far?788:0);
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const p=[],indices=[],rgb=[];
 const bark=(evergreen?[0x463b32,0x51463b,0x63544a]:[0x666259,0x787263,0x57534d]).map(x=>new T.Color(x));
 const leaves=(evergreen?[0x284336,0x365744,0x48664c,0x557657,0x22463e]:[0x354731,0x4b623a,0x648050,0x80915d,0x6a764a]).map(x=>new T.Color(x));
 const P=(x,y,z)=>new T.Vector3(x,y,z);
 const at=(a,b,t)=>a.clone().lerp(b,t);
 function vertex(v,c,shade=1){const i=p.length/3;p.push(v.x,v.y,v.z);rgb.push(c.r*shade,c.g*shade,c.b*shade);return i;}
 function tri(a,b,c){indices.push(a,b,c);}
 function cylinder(points,radii,sides){
  let base=p.length/3;
  for(let i=0;i<points.length;i++){
   const center=points[i],f=points[Math.min(i+1,points.length-1)].clone().sub(points[Math.max(0,i-1)]).normalize();
   const side=P(1,0,0).cross(f).normalize(),other=f.clone().cross(side);
   for(let j=0;j<sides;j++){
    const a=j*TWO_PI/sides, r=radii[i]*(.88+.20*rnd());
    vertex(center.clone().addScaledVector(side,Math.cos(a)*r).addScaledVector(other,Math.sin(a)*r),bark[j%bark.length],.9+rnd()*.18);
   }
  }
  for(let i=0;i<points.length-1;i++)for(let j=0;j<sides;j++){
   const a=base+i*sides+j,b=base+i*sides+((j+1)%sides),c=a+sides,d=b+sides;
   tri(a,b,c);tri(b,d,c);
  }
  const cap=base+(points.length-1)*sides;for(let i=1;i<sides-1;i++)tri(cap,cap+i,cap+i+1);
 }
 function plume(a,b,width,c,serration){
  const axis=b.clone().sub(a).normalize(),side=P(-axis.z,0,axis.x).normalize();
  const vertices=[vertex(a,c,.73)];
  for(let i=1;i<serration;i++){
   const t=i/serration,mid=at(a,b,t),span=width*Math.sin(Math.PI*t)**.82*(i%2?.75:1.04);
   const tips=[];
   for(const s of [-1,1]){const v=mid.clone().addScaledVector(side,s*span*(.88+.23*rnd()));v.y-=span*(.16+rnd()*.28);tips.push(vertex(v,c,.77+rnd()*.25));}
   mid.y+=span*.21;vertices.push([tips[0],vertex(mid,c,1.04+rnd()*.15),tips[1]]);
  }
  const end=vertex(b,c,.88),first=vertices[1],last=vertices.at(-1);
  tri(vertices[0],first[0],first[1]);tri(vertices[0],first[1],first[2]);
  for(let i=1;i<vertices.length-1;i++){
   const A=vertices[i],B=vertices[i+1];
   for(let j=0;j<2;j++){tri(A[j],B[j],A[j+1]);tri(A[j+1],B[j],B[j+1]);}
  }
  tri(last[0],end,last[1]);tri(last[1],end,last[2]);
 }
 function crown(c,w,h,d,m,sides){
  const bottom=vertex(c.clone().add(P(0,-h*.5,0)),m,.64),lower=[],upper=[],offset=rnd()*TWO_PI;
  for(let j=0;j<sides;j++){
   const a=offset+j*TWO_PI/sides,wave=.74+.38*rnd(),dx=Math.cos(a)*w*wave,dz=Math.sin(a)*d*wave;
   lower.push(vertex(c.clone().add(P(dx,-.12*h+.22*h*rnd(),dz)),m,.73+.27*rnd()));
   upper.push(vertex(c.clone().add(P(dx*(.54+.28*rnd()),.31*h+.13*h*rnd(),dz*(.63+.23*rnd()))),m,.99+.24*rnd()));
  }
  const top=vertex(c.clone().add(P(w*.16,h*.63,-d*.14)),m,1.07);
  for(let j=0;j<sides;j++){const k=(j+1)%sides;tri(bottom,lower[j],lower[k]);tri(lower[j],upper[j],lower[k]);tri(lower[k],upper[j],upper[k]);tri(upper[j],top,upper[k]);}
 }
 const height=evergreen?10.7:8.55;
 const spine=y=>P(.12*Math.sin(y*.62)+.025*y,y,-.09*Math.sin(y*.67));
 const trunk=far?[spine(-.27),spine(2.2),spine(height)]:[spine(-.25),spine(.08),spine(1.05),spine(3.1),spine(5.45),spine(7.7),spine(height)];
 cylinder(trunk,far?[.40,.29,.031]:[.44,TREE_FOOT_RADIUS,.29,.209,.132,.076,.022],far?5:near?9:7);
 if(near){
  for(let i=0;i<5;i++){const a=i*TWO_PI/5+.14,length=.48+rnd()*.23;
   cylinder([P(0,.35,0),P(Math.cos(a)*.38,.13,Math.sin(a)*.40),P(Math.cos(a)*length,-.17,Math.sin(a)*length)],[.18,.103,.024],6);
  }
 }
 if(evergreen){
  const whorls=far?4:near?11:8,branches=far?4:near?7:5;
  for(let i=0;i<whorls;i++){
   const t=i/(whorls-1),y=2.15+t*7.7,span=2.65*(1-t)**.81+.26;
   for(let j=0;j<branches;j++){
    const a=i*1.13+j*TWO_PI/branches+(rnd()-.5)*.24;
    const origin=spine(y+(rnd()-.5)*.36),dir=P(Math.cos(a),0,Math.sin(a));
    const arm=span*(.72+.37*rnd()),elbow=origin.clone().addScaledVector(dir,arm*.43);elbow.y-=.14;
    const tip=origin.clone().addScaledVector(dir,arm);tip.y+=.10+t*.29;
    const color=leaves[(i+j)%leaves.length];
    if(!far)cylinder([origin,elbow,tip],[.086*(1-t)+.014,.045*(1-t)+.008,.005],near?5:4);
    plume(elbow.clone().lerp(origin,.25),tip,arm*(far?.49:.36),color,far?2:near?7:4);
    if(!far){
     for(const s of [-1,1]){
      const mid=at(elbow,tip,.30),side=P(-dir.z,0,dir.x);
      const end=mid.clone().addScaledVector(dir,arm*.47).addScaledVector(side,s*arm*.36);end.y+=.17;
      plume(elbow,end,arm*.22,leaves[(i+j+2)%leaves.length],near?6:3);
     }
    }
   }
  }
  crown(spine(10),.28,.97,.27,leaves[1],far?4:7);
 }else{
  const branches=far?4:near?12:9;
  for(let i=0;i<branches;i++){
   const t=i/(branches-1),ang=i*2.39996+rnd()*.18, y=2.68+t*4.4;
   const o=spine(y),d=P(Math.cos(ang),0,Math.sin(ang)),s=P(-d.z,0,d.x);
   const reach=2.18*(.95+t*.30)*Math.sin(.63+t*2.25)+.40;
   const mid=o.clone().addScaledVector(d,reach*.50);mid.y+=.48;
   const end=o.clone().addScaledVector(d,reach);end.y+=.99+(1-t)*.77;
   cylinder([o,mid,end],[.13*(1-t)+.033,.072*(1-t)+.016,.016],far?4:6);
   const m=leaves[i%leaves.length];
   if(far){crown(end,1.14,1.31,1.10,m,5);continue;}
   for(let j=0;j<(near?4:3);j++){
    const v=j/(near?3:2),center=at(mid,end,.46+v*.54).addScaledVector(s,(j%2?-1:1)*(.36+rnd()*.64));center.y+=.28+rnd()*.54;
    const leaf=leaves[(i+j+1)%leaves.length];
    cylinder([mid,center],[.031,.006],near?5:3);
    crown(center,.63+rnd()*.54, .69+rnd()*.68,.66+rnd()*.55,leaf,near?8:6);
    if(near)for(const side of [-1,1]){
     const a=at(mid,center,.84),b=center.clone().addScaledVector(s,side*(.58+rnd()*.34));b.addScaledVector(d,.34);b.y+=.18;
     plume(a,b,.19+rnd()*.12,leaf,5);
    }
   }
  }
  crown(spine(8.30),evergreen?.35:1.22,1.15,1.10,leaves[3],far?5:8);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();g.computeBoundingBox();g.name='Forêt vivante / '+species+' / '+lod;
 return g;
}
