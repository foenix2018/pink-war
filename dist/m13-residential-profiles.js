// Original silhouette kit. The civic quarter is on its own podium: no gameplay or map collisions.
export const RESIDENCES=Object.freeze([
 {id:'gradins',x:-60.1,w:16.5,z:94.9,d:19.2,f:6,shift:0},
 {id:'proue',x:-34.5,w:19.2,z:94.1,d:19.4,f:5,shift:1},
 {id:'failles',x:-9,w:14.8,z:95.7,d:18.1,f:4,shift:2}
].map(Object.freeze));
export function residentialFloor(h,n){
 const a=n+1,g=h.id==='gradins',bow=h.id==='proue',split=h.id==='failles'&&n>=1;
 const trim=g?[0,0,.7,1.6,2.5,3.8,4.35][a]:bow?[1.1,.30,0,0,.65,1.7][a]:0;
 const x=h.x+(g?[0,0,.27,.87,1.45,2.05,2.65][a]:0),w=h.w-2*trim;
 const front=h.z-h.d*.5+(g?Math.max(0,n)*.92:0);
 const back=h.z+h.d*.5-(bow&&n===4?.84:0);
 const wings=split?[[-1,-.176],[.176,1]]:[[-1,1]];
 const crown=bow?2.45:n>0&&g?.22:0,c=n<0?1.14:g?.92:bow?.62:.87;
 const abscissa=u=>x+w/2*u;
 const line=(u,side)=>{
  const chamfer=c*Math.max(0,(Math.abs(u)-.79)/.21);
  const nose=crown*(1-u*u);
  return side<0?front-nose+chamfer:back-chamfer-(bow?.44*(1-u*u):0);
 };
 return {x,w,front,back,wings,abscissa,line,split};
}
export function buildResidentialDistrict(T,world,M,p,q,base,{low=false}={}){
 const positions=new Map(),tint=new Map(),store=(k)=>{if(!positions.has(k)){positions.set(k,[]);tint.set(k,[]);}return positions.get(k);};
 const shade=(k,a)=>{const shift=.033*Math.sin(a*179.34)+.031*Math.cos(a*124.6);return k==='warmWin'||k==='dimWin'?1:.86+shift;};
 function quad(k,a,b,c,d,seed=1,reverse=false){
  const pos=store(k),col=tint.get(k),light=shade(k,seed);
  for(const v of (reverse?[a,d,c,a,c,b]:[a,b,c,a,c,d])){pos.push(...v);col.push(light*.99,light,light*1.012);}
 }
 const stats={volumes:[],entries:0,bays:0,sideBays:0,loggias:0,skybridges:0,batches:0,triangles:0};
 for(const h of RESIDENCES){
  const sillMat=h.id==='gradins'?'cement':h.id==='proue'?'silk':'slate';
  const hoodMat=h.id==='gradins'?'cream':h.id==='proue'?'slate':'cement';
  const bodyMat=h.id==='failles'?'cream':h.id==='proue'?'silk':'cream';
  const podium=residentialFloor(h,-1);
  stats.volumes.push({id:h.id,floors:h.f,splitFloors:0});
  function facadePoint(f,u,side,Y,inset=0){return [f.abscissa(u),Y,f.line(u,side)-side*inset];}
  function face(f,side,u,v,y0,y1,k,seed,inset=0){quad(k,facadePoint(f,u,side,y0,inset),facadePoint(f,v,side,y0,inset),facadePoint(f,v,side,y1,inset),facadePoint(f,u,side,y1,inset),seed,side<0);}
  function returns(f,side,u,v,y0,y1,depth,seed){
   for(const [a,rev] of [[u,false],[v,true]])quad('dark',facadePoint(f,a,side,y0),facadePoint(f,a,side,y0,depth),facadePoint(f,a,side,y1,depth),facadePoint(f,a,side,y1),seed,rev===(side<0));
   for(const [Y,rev] of [[y0,false],[y1,true]])quad('slate',facadePoint(f,u,side,Y),facadePoint(f,v,side,Y),facadePoint(f,v,side,Y,depth),facadePoint(f,u,side,Y,depth),seed,rev===(side<0));
  }
  function sides(f,[lo,hi],y0,y1,k,seed,putSlots=false){
   for(const [u,reverse] of [[lo,true],[hi,false]]){
    const insetDirection=reverse?1:-1,z0=f.line(u,-1),z1=f.line(u,1);
    const pt=(t,y,inset=0)=>[f.abscissa(u)+insetDirection*inset,y,z0+(z1-z0)*t];
    const end=(a,b,c,d,material,inset=0)=>quad(material,pt(a,c,inset),pt(b,c,inset),pt(b,d,inset),pt(a,d,inset),seed+a,reverse);
    const exposed=Math.abs(u)>.99;
    if(!putSlots||!exposed){end(0,1,y0,y1,k);continue;}
    const openings=h.id==='gradins'?[[.235,.320],[.584,.649]]:h.id==='proue'?[[.49,.55]]:[[.32,.40]];
    const yy=y0+.99,Y=y0+2.42;
    end(0,1,y0,y0+.26,sillMat);end(0,1,y0+.26,yy,k);
    end(0,1,Y,y1-.19,k);end(0,1,y1-.19,y1,sillMat);
    let at=0;
    for(const [u,v] of openings){
     end(at,u,yy,Y,k);
     end(u,v,yy,Y,'dark',.42);
     end(u+.007,v-.007,yy+.065,Y-.073,h.id==='gradins'&&((seed*10|0)%2===0)?'warmWin':'dimWin',.397);
     for(const [t,face] of [[u,false],[v,true]])quad('dark',pt(t,yy),pt(t,yy,.42),pt(t,Y,.42),pt(t,Y),seed,face===reverse);
     for(const [h,face] of [[yy,false],[Y,true]])quad('slate',pt(u,h),pt(v,h),pt(v,h,.42),pt(u,h,.42),seed,face===reverse);
     at=v;stats.sideBays++;
    }
    end(at,1,yy,Y,k);
   }
  }
  function roof(f,[lo,hi],Y,k,seed,sub=low?5:9){
   for(let j=0;j<sub;j++){const u=lo+(hi-lo)*j/sub,v=lo+(hi-lo)*(j+1)/sub;
    quad(k,facadePoint(f,u,-1,Y),facadePoint(f,v,-1,Y),facadePoint(f,v,1,Y),facadePoint(f,u,1,Y),seed+j*.03,true);
   }
  }
  // Bent podium follows the footprint; no flat bright windows pasted onto a solid exterior wall.
  for(const [lo,hi] of podium.wings){
   sides(podium,[lo,hi],base,base+2.84,'slate',h.shift);
   for(let i=0;i<8;i++)face(podium,1,-1+i/4,-1+(i+1)/4,base,base+2.84,'cement',i+h.shift);
   // Split the front masonry around the entrance instead of laying a flat decal over it.
   const side=-1,halfDoor=Math.min(.18,2.38/podium.w),l=-halfDoor,r=halfDoor,top=base+2.43,recess=.33;
   for(const [a,b] of [[lo,l],[r,hi]])for(let i=0;i<4;i++)face(podium,side,a+(b-a)*i/4,a+(b-a)*(i+1)/4,base,base+2.84,'cement',i+h.shift);
   face(podium,side,l,r,top,base+2.84,'cement',h.shift);
   returns(podium,side,l,r,base+.022,top,recess,h.shift);
   face(podium,side,l,r,base+.022,top,'dark',h.shift,recess);
   const v=l+.010,w=r-.010;
   for(const [a,b] of [[v,-.004],[.004,w]]){
    face(podium,side,a,b,base+.056,top-.10,'slate',h.shift,recess-.035);
    face(podium,side,a+.009,b-.009,base+1.00,top-.19,'dimWin',h.shift,recess-.052);
   }
   for(const [a,b] of [[-.028,-.010],[.010,.028]])face(podium,side,a,b,base+.88,base+1.20,'cream',h.shift,recess-.068);
   stats.entries++;
   roof(podium,[lo,hi],base+2.84,'walk',h.shift);
  }
  if(h.id==='proue'){
   const fore=podium.front-1.42;
   for(const sign of [-1,1]){
    const x=h.x+sign*5.2;
    p(M.dark,x,base+.14,fore,1.45,.28,1.36);
    q(M.slate,[x,base+.27,fore],[x-sign*1.2,base+3.0,fore-.89],.36,.40);
    q(M.cream,[x,base+.35,fore+.05],[x+sign*.28,base+2.85,fore-1.11],.19,.24);
   }
  }
  for(let n=0;n<h.f;n++){
   const f=residentialFloor(h,n),Y=base+2.84+n*2.99,drift=h.shift+n*.17;
   if(f.split)stats.volumes.at(-1).splitFloors++;
   for(const [lo,hi] of f.wings){
    sides(f,[lo,hi],Y,Y+2.99,bodyMat,drift,true);
    roof(f,[lo,hi],Y+2.99,'walk',drift);
    const count=f.split?(low?2:3):h.id==='proue'?(low?7:9):(low?5:7);
    for(const side of [-1,1])for(let i=0;i<count;i++){
     const a=lo+(hi-lo)*i/count,b=lo+(hi-lo)*(i+1)/count,mid=(a+b)*.5;
     const l=a+(b-a)*.16,r=b-(b-a)*.16,depth=h.id==='proue'?.77:.61,seed=i+n*7+h.shift*33+side*.4;
     const lowY=Y+(h.id==='proue'?.74:.87),top=Y+2.45;
     face(f,side,a,b,Y,Y+.24,sillMat,seed);
     face(f,side,a,b,Y+.24,lowY,bodyMat,seed);
     face(f,side,a,b,top,Y+2.79,bodyMat,seed);
     face(f,side,a,b,Y+2.79,Y+2.99,hoodMat,seed);
     face(f,side,a,l,lowY,top,bodyMat,seed);
     face(f,side,r,b,lowY,top,bodyMat,seed);
     returns(f,side,l,r,lowY,top,depth,seed);
     face(f,side,l,r,lowY,top,'dark',seed,depth);
     face(f,side,l+(r-l)*.07,r-(r-l)*.07,lowY+.076,top-.10,(i+n+h.shift+(side>0?2:0))%4===0?'dimWin':'warmWin',seed,depth-.024);
     q(M.rail,facadePoint(f,mid,side,lowY,depth-.063),facadePoint(f,mid,side,top,depth-.063),.071,.068);
     stats.bays++;
     const balcony=side<0&&(h.id==='gradins'?n===0||n%2===0||i===0:h.id==='proue'?i>0&&i<count-1&&n%2===0:i%2===0&&n>0);
     if(!balcony)continue;
     stats.loggias++;
     const wa=a+.055*(b-a),wb=b-.055*(b-a),wy=Y+.35,drop=h.id==='gradins'?1.31:h.id==='proue'?.78:1.04;
     const A=facadePoint(f,wa,side,wy,-drop*.76),B=facadePoint(f,wb,side,wy,-drop);
     const roofA=facadePoint(f,wa,side,wy),roofB=facadePoint(f,wb,side,wy);
     quad('walk',roofA,roofB,B,A,seed,false);
     quad(sillMat,[A[0],wy-.14,A[2]], [B[0],wy-.14,B[2]],B,A,seed,true);
     const TA=[A[0],wy+.72,A[2]],TB=[B[0],wy+.72,B[2]];
     quad('slate',A,B,[B[0],wy+.31,B[2]],[A[0],wy+.31,A[2]],seed,true);
     q(M.rail,TA,TB,.076,.064);
     for(const [v,t] of [[A,TA],[B,TB]])q(M.dark,v,t,.061,.071);
     if(h.id==='gradins'&&(i+n)%3===0){
      const x=(A[0]+B[0])*.5,z=(A[2]+B[2])*.5+.30;
      p(M.ochre,x,wy+.13,z,.88,.26,.38);p(M.leaf,x-.13,wy+.32,z,.44,.28,.33);p(M.leaf,x+.23,wy+.28,z+.04,.29,.19,.28);
     }
    }
   }
   if(n===h.f-1){
    const R=Y+2.99;
    for(const [l,b] of f.wings){
     const u=(l+b)/2,x=f.abscissa(u),z=(f.front+f.back)*.5;
     p(M.cement,x,R+.29,z,Math.max(1.7,f.w*(b-l)*.22),.58,2.7);
     p(M.dark,x,R+.64,z,.18,.12,2.16);
     if(h.id==='proue')for(const s of [-1,1])
      q(M.silk,[x+s*2.3,R,z-2.8],[x+s*.76,R+1.79,z+.5],.15,.42);
    }
   }
   if(f.split&&n===2){
    // Through-slot remains open above and below this short enclosed maintenance bridge.
    const xL=f.abscissa(-.176),xR=f.abscissa(.176),cx=(xL+xR)*.5,z=f.front+5.25,W=xR-xL+.16;
    p(M.dark,cx,Y+.51,z,W,.28,2.47);
    p(M.slate,cx,Y+2.34,z,W,.31,2.57);
    for(const side of [-1,1]){
     const zz=z+side*1.136;
     p(M.dimWin,cx,Y+1.48,zz,W-.20,1.42,.09);
     for(let i=0;i<5;i++)p(M.rail,cx+(i-2)*W*.19,Y+1.48,zz+side*.065,.075,1.52,.09);
    }
    stats.skybridges++;
   }
  }
 }
 const drawn=[];
 for(const [k,pos] of positions){
  const m=M[k].clone();m.vertexColors=true;m.side=T.DoubleSide;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  if(m.map||m.roughnessMap){
   const uv=[];
   for(let i=0;i<pos.length;i+=3)uv.push(pos[i]/81,-pos[i+2]/47);
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  }
  g.setAttribute('color',new T.Float32BufferAttribute(tint.get(k),3));g.computeVertexNormals();g.computeBoundingSphere();
  const mesh=new T.Mesh(g,m);mesh.name='N13 / façades creusées / '+k;world.add(mesh);drawn.push(mesh);
  stats.batches++;stats.triangles+=pos.length/9;
 }
 return {stats,dispose(){for(const mesh of drawn){mesh.geometry.dispose();mesh.material.dispose();mesh.removeFromParent();}}};
}
