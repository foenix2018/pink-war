import {emitCreusetCanopy} from './m01-creuset-canopies.js?v=fonderie-cadre-1';
import {makeCeilingSkin} from './m01-creuset-roof-skin.js?v=1';
// A technical cutaway hides the roof, it does not mean the factory is open to the sky.
// The eight shell contours and camera cutaway stay authoritative. All positions, ribs
// and retaining walls are merged by sector, with no change to walking surfaces or gates.
export function fitCreusetEnclosure(T,{rooms,roofShots,m,SHELL,physicalGates,wx,wz,wh,low}){
 const tau=2*Math.PI, S=350/1505, colors=new Map(),empty=()=>({p:[],uv:[],c:[],idx:[]});
 const skin=makeCeilingSkin(T,low);
 const mat=new T.MeshStandardMaterial({color:0xffffff,map:skin,roughness:.89,metalness:.18,vertexColors:true,side:T.DoubleSide});
 let triangles=0,draw=0;
 SHELL.forEach((poly,i)=>{
  const g=empty(),umin=Math.min(...poly.map(p=>p[0])),umax=Math.max(...poly.map(p=>p[0])),vmin=Math.min(...poly.map(p=>p[1])),vmax=Math.max(...poly.map(p=>p[1]));
  const span=umax-umin,height=(u,v)=>{
   if(i===6)return 46;
   if(i===0)return 9.8+wh(u,v);
   if(i===7)return 10.1+wh(u,v);
   const rise=[0,1.3,2.2,2.6,.9,1.9][i],s=Math.max(0,Math.min(1,(u-umin)/span));
   return [0,9.6,15.2,16.3,9.5,16.8][i]+rise*Math.sin(Math.PI*s);
  };
  const emit=(pts,col)=>{if(pts.length<3)return; const base=g.p.length/3;
   const aa=pts[0],bb=pts[1],cc=pts[2],ax=wx(bb[1])-wx(aa[1]),ay=bb[2]-aa[2],az=wz(bb[0])-wz(aa[0]),bx=wx(cc[1])-wx(aa[1]),by=cc[2]-aa[2],bz=wz(cc[0])-wz(aa[0]);
   const nx=Math.abs(ay*bz-az*by),ny=Math.abs(az*bx-ax*bz),nz=Math.abs(ax*by-ay*bx);
   if(nx+ny+nz<.0000001)return;
   if(!colors.has(col))colors.set(col,new T.Color(col));const C=colors.get(col);
   for(const [u,v,h] of pts){const x=wx(v),z=wz(u);g.p.push(x,h,z);g.c.push(C.r,C.g,C.b);const roof=ny>=nx&&ny>=nz;g.uv.push((roof?x:nx>=nz?z:x)*.20+i*.137,(roof?z:h)*.22+i*.071);}
   for(let j=1;j<pts.length-1;j++)g.idx.push(base,base+j,base+j+1);
  };
  // Return all disjoint interior strips on a true contour; no enclosing rectangle
  // is substituted for a concave room. Each contour vertex is also a strip boundary.
  const sections=(s,axis=0)=>{const a=[];for(let n=0;n<poly.length;n++){const q=poly[n],r=poly[(n+1)%poly.length],j=1-axis;
   if((q[axis]<=s&&s<r[axis])||(r[axis]<=s&&s<q[axis]))a.push({edge:n,v:q[j]+(r[j]-q[j])*(s-q[axis])/(r[axis]-q[axis])});}return a.sort((a,b)=>a.v-b.v);};
  const sideAt=(edge,s,axis)=>{const q=poly[edge],r=poly[(edge+1)%poly.length],j=1-axis;return q[j]+(r[j]-q[j])*(s-q[axis])/(r[axis]-q[axis]);};
  const as3=(s,t,ax,off=0)=>{const [u,v]=ax?[t,s]:[s,t];return [u,v,height(u,v)+off];};
  const beam=(a,b,h,wide,drop,col,cap)=>{const du=b[0]-a[0],dv=b[1]-a[1],L=Math.hypot(du,dv);if(L<2*wide)return;
   const x=-dv/L*wide,z=du/L*wide,p=(q,sg,dy)=>[q[0]+x*sg,q[1]+z*sg,h(q)+dy],A=p(a,-1,0),B=p(b,-1,0),C=p(b,1,0),D=p(a,1,0),E=p(a,-1,-drop),F=p(b,-1,-drop),G=p(b,1,-drop),H=p(a,1,-drop);
   emit([E,F,G,H],cap);emit([A,B,F,E],col);emit([D,H,G,C],col);emit([A,E,H,D],cap);emit([B,C,G,F],cap);
  };
  const roofPalette=i===0?[0x464344,0x514b49,0x494647,0x504b48]:[0x5b575a,0x605c5d,0x545157,0x5e595b];
  if(i!==6){
   const axis=i===0?1:0,lo=axis?vmin:umin,hi=axis?vmax:umax,step=low?42:30;
   // Descente and exit floor heights are piecewise-linear; include their fixed breakpoints
   // so the ceiling follows the same gradient and never zips diagonally across the stair.
   const cut=new Set([...poly.map(p=>p[axis]),lo,hi]);for(let q=lo+step;q<hi;q+=step)cut.add(q);
   for(const s of (i===0?[141,311]:i===7?[1465,1505]:[]))if(s>lo&&s<hi)cut.add(s);
   const edges=[...cut].sort((a,b)=>a-b);
   for(let j=1;j<edges.length;j++){const l=edges[j-1],r=edges[j],mid=(l+r)/2,scan=sections(mid,axis);
    for(let n=0;n+1<scan.length;n+=2){const el=scan[n].edge,er=scan[n+1].edge;
     const a=as3(l,sideAt(el,l,axis),axis),b=as3(r,sideAt(el,r,axis),axis),c=as3(r,sideAt(er,r,axis),axis),d=as3(l,sideAt(er,l,axis),axis);
     // A pointed cap produces a triangular first or last span. Emit triangles independently
     // so a repeated end point never drops the entire strip.
     const tone=roofPalette[Math.floor((mid-lo)/step)%roofPalette.length];emit([a,b,c],tone);emit([a,c,d],tone);
    }
   }
   for(let s=lo+step*.67;s<hi-3;s+=step){const row=sections(s,axis);
    for(let j=0;j+1<row.length;j+=2){const p=as3(s,row[j].v+.7,axis),q=as3(s,row[j+1].v-.7,axis);
     beam(p,q,pt=>height(...pt)-.03,1.18,.41,0x514b50,0x8b817b);
     // Lower flanges widen the existing joist without extending its depth.
     beam(p,q,pt=>height(...pt)-.368,1.68,.062,0x6a6770,0x827b80);
    }
   }
  }else{
   // A sealed service chimney receives the 171 m pillar. It is not a horizontal
   // lid through the glowing shaft. From the arena the mast disappears into its
   // 22.8 m wide, recessed socket; from other rooms no sightline bypasses the roof.
   const cu=1289,cv=175,R=11.4/S,N=low?16:24,top=176,ring=[];
   for(let j=0;j<N;j++)ring.push([cu+R*Math.cos(tau*j/N),cv+R*Math.sin(tau*j/N)]);
   const all=[...poly,...ring],tri=T.ShapeUtils.triangulateShape(poly.map(p=>new T.Vector2(...p)),[ring.map(p=>new T.Vector2(...p))]);
   for(const ids of tri)emit(ids.map(n=>[...all[n],46]),0x4d4a50);
   const p=(j,r,y)=>[cu+r*Math.cos(tau*j/N),cv+r*Math.sin(tau*j/N),y];
   for(let j=0;j<N;j++){
    emit([p(j,R,45.55),p(j+1,R,45.55),p(j+1,R,top),p(j,R,top)],j%2?0x353137:0x403a40);
    emit([p(j,R,45.55),p(j,R+2.2,45.55),p(j+1,R+2.2,45.55),p(j+1,R,45.55)],j%4===0?0x857a77:0x685e62);
    emit([p(j,R+2.2,45.55),p(j,R+2.2,46),p(j+1,R+2.2,46),p(j+1,R+2.2,45.55)],0x5a5458);
    emit([[cu,cv,top],p(j,R,top),p(j+1,R,top)],0x3f393d);
   }
   // Track a few ceiling ribs over the open bowl; do not span the shaft opening.
   for(const s of [1093,1152,1211,1371,1420]){const row=sections(s);
    for(let j=0;j+1<row.length;j+=2){
     const a=[s,row[j].v+1],b=[s,row[j+1].v-1];
     // Leave the full chimney socket and the original bottom elevation untouched.
     beam(a,b,()=>45.99,1.7,.76,0x4f4a51,0x746e70);
     beam(a,b,()=>45.30,2.4,.067,0x67636c,0x7e7880);
    }}
  }
  // Existing lower walls/door jambs remain, including the moving gate apertures.
  // Above the gate lintel the plane belongs to the old wall centreline, recessed
  // behind its 1.22 m thick shell, not a second obstacle in the player passage.
  for(let n=0;n<poly.length;n++){const a=poly[n],b=poly[(n+1)%poly.length],du=b[0]-a[0],dv=b[1]-a[1],L=Math.hypot(du,dv),N=Math.max(1,Math.ceil(L/(low?29:22)));
   for(let j=0;j<N;j++){const t=j/N,T=(j+1)/N,p=[a[0]+du*t,a[1]+dv*t],q=[a[0]+du*T,a[1]+dv*T],h=height(...p),k=height(...q);
    // Slight overlap into the old wall skin removes distant pinholes. Never shrink a 4.7m gate.
    const bottom=pt=>i===5?4.53:wh(...pt)+4.76;
    emit([[...p,bottom(p)],[...q,bottom(q)],[...q,k+.07],[...p,h+.07]],[0x575258,0x4e4b50,0x514d52][(n+j)%3]);
    if(j%2===0&&L/N>7){const dx=du/L*.78,dy=dv/L*.78,tn=(j+.47)/N,r=[a[0]+du*tn,a[1]+dv*tn],base=bottom(r),rt=height(...r);
     // Dark expansion strip set on each face so the common wall reads from both rooms.
     for(const sg of [-1,1]){const ox=sg*dv/L*.13,oy=-sg*du/L*.13;emit([[r[0]-dx+ox,r[1]-dy+oy,base],[r[0]+dx+ox,r[1]+dy+oy,base],[r[0]+dx+ox,r[1]+dy+oy,rt],[r[0]-dx+ox,r[1]-dy+oy,rt]],0x71696b);}
    }
   }
  }
  const canopyStart=g.idx.length;
  const canopy=physicalGates[i]?emitCreusetCanopy(physicalGates[i],i,wh,emit,low):null;
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(g.p,3));geo.setAttribute('color',new T.Float32BufferAttribute(g.c,3));geo.setAttribute('uv',new T.Float32BufferAttribute(g.uv,2));geo.setIndex(g.idx);geo.computeVertexNormals();geo.computeBoundingSphere();
  const tone=mat.clone();
  tone.color.setHex(0x5d6570);tone.name=(i===0?"Descente":"Creuset")+" · tôle noire du plafond";tone.metalness=.57;
  const mesh=new T.Mesh(geo,tone);mesh.name='Fermeture de la coupe technique / '+(i+1);rooms[i].add(mesh);roofShots.push(mesh);mesh.userData.roofFinish={texels:skin.image.width*skin.image.height,shared:true};if(canopy)mesh.userData.canopy={start:canopyStart,...canopy};triangles+=g.idx.length/3;draw++;
 });
 return {draw,triangles};
}
