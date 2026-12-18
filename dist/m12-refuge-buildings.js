// New four-sided skins follow the original closed collision boxes; neither
// near-field apertures nor rooftop silhouettes change traversal.
const styles=['service','civil','service','service','defence','defence','vault','civil','service','defence','service','quay','quay'];
const palette={
 civil:{wall:'m12Sand',plinth:'m12Plinth',bays:'tall'},
 service:{wall:'m12Cement',plinth:'m12Plinth',bays:'short'},
 defence:{wall:'m12Cement',plinth:'dark',bays:'slit'},
 vault:{wall:'m12Cement',plinth:'dark',bays:'slit'},
 quay:{wall:'m12Marine',plinth:'dark',bays:'bands'}
};
export function planM12Buildings(sites,signs,{variant=styles,scenery=false}={}){
 return sites.flatMap(([x,z,y,w,d,h],i)=>{
  const style=variant[i],kit=palette[style];
  return [0,1,2,3].map(side=>{
   const nx=[0,1,0,-1][side],nz=[1,0,-1,0][side];
   const span=nx?d:w,fixed=nx?w/2:d/2,usable=span/2-.23;
   const lockedSign=signs.find(s=>s.index===i+1&&(s.face==='south'?side===0:side===3));
   const slots=[],doors=side===0?[{u:0,w:2.24,lo:.65,hi:2.98,cut:.09,kind:'door'}]:[];
   const n=scenery?2:Math.max(2,Math.round((span-.48)/(kit.bays==='bands'?2.65:2.23)));
   const W=(2*usable)/n;
   for(let row=0; row<Math.min(scenery?2:4,Math.max(1,Math.floor((h-.7)/2.35)));row++){
    const hi=Math.min(h-.60,2.88+row*2.35);
    const height=kit.bays==='tall'?1.31:kit.bays==='slit'?.66:kit.bays==='bands'?.59:.93;
    const lo=hi-height;
    if(lo<.92)continue;
    for(let k=0;k<n;k++){
     const off=kit.bays==='tall'&&(k+row)%3===1?.06:0;
     const u=-usable+(k+.5)*W+off;
     const bw=W*(kit.bays==='tall'?.57:kit.bays==='slit'?.65:kit.bays==='bands'?.80:.64);
     // Keep the sign borne by solid masonry, and never put a pane behind the doorway frame.
     if(doors.some(r=>lo<r.hi+.18&&Math.abs(u)<(bw+r.w)*.5+.13) ||
        lockedSign&&hi>lockedSign.y-y-lockedSign.h*.5-.13&&lo<lockedSign.y-y+lockedSign.h*.5+.13&&
        Math.abs(u-lockedSign.along)<(bw+lockedSign.w)*.5+.12)continue;
     slots.push({u,w:bw,lo,hi,kind:'window',cut:kit.bays==='slit'?.115:.055,
      lit:((k*11+row*17+side*7+i*13)%17)<(style==='civil'?7:4),
      shutter:((i+side+k+row)%7===0)&&style!=='quay'});
    }
   }
   if(!slots.length&&side!==0&&!lockedSign)slots.push({kind:'window',u:0,w:Math.min(1.48,span*.3),lo:2.00,hi:2.63,cut:.09,lit:false,shutter:false});
   return {i,x,z,y,w,d,h,side,nx,nz,fixed,span,style,kit,slots,doors};
  });
 });
}
function aperture({u,w,lo,hi,cut}){
 const a=u-w/2,b=u+w/2;
 return [[a,lo],[a,hi-cut],[a+cut,hi],[b-cut,hi],[b,hi-cut],[b,lo]];
}
export function m12OpeningDepth(p,o){return o.kind!=='door'?.28:p.side===0&&p.x===-35&&p.z===-44?.20:.42;}
export function drawM12Buildings(T,root,plans,mats,{compact=false}={}){
 const batches=new Map(),normal=new T.Vector3(),e1=new T.Vector3(),e2=new T.Vector3(),A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3();
 let triangles=0;
 function tri(key,p,out,tint=null){
  A.fromArray(p[0]);B.fromArray(p[1]);C.fromArray(p[2]);normal.crossVectors(e1.subVectors(B,A),e2.subVectors(C,A));
  if(normal.lengthSq()<1e-12)return;
  if(normal.x*out[0]+normal.y*out[1]+normal.z*out[2]<0)p=[p[0],p[2],p[1]];
  if(!batches.has(key))batches.set(key,{pos:[],uv:[],rgb:[]});
  const b=batches.get(key),vert=Math.abs(normal.y)>Math.max(Math.abs(normal.x),Math.abs(normal.z));
  const axis=Math.abs(normal.x)>Math.abs(normal.z)?2:0;
  for(const [x,y,z] of p){
   const style=key==='m12WindowLit'||key==='m12Glazing'||key==='m12Pane';
   const shade=style?1:1+.075*Math.sin(x*.77+z*.83)+.051*Math.sin(x*.34-z*.25+y*.68);
   b.pos.push(x,y,z);b.uv.push((axis===2?z:x)*.48,(vert?z:y)*.48);b.rgb.push(...(tint?tint.map(c=>c*shade):[shade,shade,shade]));
  }
  triangles++;
 }
 const quad=(key,p,out,tint)=>{tri(key,[p[0],p[1],p[2]],out,tint);tri(key,[p[0],p[2],p[3]],out,tint);};
 for(const p of plans){
  const at=([u,y],inset=0)=>[p.x+p.nz*u+p.nx*(p.fixed-inset),p.y+y,p.z-p.nx*u+p.nz*(p.fixed-inset)];
  const out=[p.nx,0,p.nz],tangent=[p.nz,0,-p.nx],U=p.span/2,base=.455,top=p.h-.24;
  const r=(m,a,b,l,h,d=0)=>quad(m,[at([a,l],d),at([b,l],d),at([b,h],d),at([a,h],d)],out);
  const relief=(mat,a,b,l,h,thickness=.066,d=0)=>{
   r(mat,a,b,l,h,d-thickness);
   quad(mat,[at([a,h],d),at([b,h],d),at([b,h],d-thickness),at([a,h],d-thickness)],[0,1,0]);
   for(const [u,s] of [[a,-1],[b,1]])quad(mat,[at([u,l],d),at([u,h],d),at([u,h],d-thickness),at([u,l],d-thickness)],tangent.map(x=>s*x));
  };
  r(p.kit.plinth,-U,U,0,base);
  const wall=new T.Shape([[-U,base],[-U,top],[U,top],[U,base]].map(a=>new T.Vector2(...a)));
  const openings=[...p.doors,...p.slots];
  for(const o of openings)wall.holes.push(new T.Path(aperture(o).map(v=>new T.Vector2(...v))));
  const fill=new T.ShapeGeometry(wall),v=fill.attributes.position;
  for(let i=0;i<fill.index.count;i+=3)tri(p.kit.wall,[0,1,2].map(j=>{
   const k=fill.index.getX(i+j);return at([v.getX(k),v.getY(k)]);
  }),out);
  fill.dispose();
  for(const o of openings){
   const poly=aperture(o),depth=m12OpeningDepth(p,o);
   for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],u=b[0]-a[0],v=b[1]-a[1],n=[p.nz*v,-u,-p.nx*v];
    quad(i===poly.length-1?'m12Trim':'m12Plinth',[at(a),at(b),at(b,depth),at(a,depth)],n);
   }
   const window=o.kind==='window',clear=window&&!!mats.m12Pane;
   const key=window?(clear?'m12Pane':o.lit?'m12WindowLit':'m12Glazing'):'m12Plinth';
   const paneTint=clear?(o.lit?[.93,.98,1]:[.68,.78,.85]):null;
   for(let i=1;i<poly.length-1;i++)tri(key,[at(poly[0],depth-.027),at(poly[i],depth-.027),at(poly[i+1],depth-.027)],out,paneTint);
   if(o.kind==='door'){
    relief('m12Trim',o.u-.022,o.u+.022,o.lo+.04,o.hi-.14,.035,depth);
    for(const s of [-1,1])relief('m12Trim',o.u+s*.18-.024,o.u+s*.18+.024,o.lo+.69,o.lo+1.01,.071,depth);
    relief('m12Trim',-1.23,1.23,o.hi+.032,o.hi+.116,.063);
    continue;
   }
   if(clear){
    // A shadow box with real depth, not a barely tinted plane over empty sky.
    const a=o.u-o.w*.51,b=o.u+o.w*.51,lo=o.lo-.026,hi=o.hi+.026,H=hi-lo;
    const back=depth+.63,near=depth-.003,at4=(u,y,v)=>at([u,y],v);
    const room=(q,n,c)=>quad('m12BayInterior',q,n,c);
    const tint=o.lit?[.31,.199,.092]:[.028,.040,.056];
    const trim=o.lit?[.17,.102,.049]:[.017,.024,.034];
    room([at4(a,lo,back),at4(b,lo,back),at4(b,hi,back),at4(a,hi,back)],out,tint);
    for(const [u,sgn] of [[a,1],[b,-1]])room([at4(u,lo,near),at4(u,hi,near),at4(u,hi,back),at4(u,lo,back)],tangent.map(v=>v*sgn),trim);
    for(const [y,sgn] of [[lo,1],[hi,-1]])room([at4(a,y,near),at4(b,y,near),at4(b,y,back),at4(a,y,back)],[0,sgn,0],trim);
    // Offset sill-height shelf silhouettes and a small recessed light, never a self-lit pane.
    const shelf=o.u+o.w*((p.i+p.side)%2?.14:-.17),mid=lo+.27*H,front=back-.23;
    const shelfTint=o.lit?[.12,.071,.038]:[.009,.014,.021];
    room([at4(shelf-o.w*.19,lo,front),at4(shelf+o.w*.19,lo,front),at4(shelf+o.w*.19,mid,front),at4(shelf-o.w*.19,mid,front)],out,shelfTint);
    room([at4(shelf-o.w*.19,mid,front),at4(shelf+o.w*.19,mid,front),at4(shelf+o.w*.19,mid,back),at4(shelf-o.w*.19,mid,back)],[0,1,0],trim);
    if(o.lit){
     const u=o.u+o.w*.13,h=hi-.14*H,w=o.w*.27;
     room([at4(u-w,h,back-.045),at4(u+w,h,back-.045),at4(u+w,h+.042,back-.045),at4(u-w,h+.042,back-.045)],out,[.99,.80,.52]);
    }
   }
   // Rails stay inside the shadow line; load-bearing exterior sill throws rain clear.
   if(!compact||p.side!==2)relief('m12Trim',o.u-o.w*.51,o.u+o.w*.51,o.lo-.073,o.lo-.018,.076);
   r('m12Trim',o.u-.033,o.u+.033,o.lo+.023,o.hi-.016,depth-.065);
   if(o.shutter&&!compact)for(let k=1;k<=3;k++){
    const y=o.lo+k*(o.hi-o.lo)/4;relief('m12Trim',o.u-o.w*.46,o.u+o.w*.46,y-.024,y+.017,.041,.14);
   }
  }
  if(p.style==='service'||p.style==='civil'){
   // Facade belt and recessed entry canopy provide structure without altering the room shell.
   const band=3.38;
   for(const [a,b] of (p.side===0?[[-U+.085,-1.47],[1.47,U-.085]]:[[-U+.085,U-.085]])){
    if(!p.slots.some(s=>s.lo<band+.085&&s.hi>band-.085&&s.u+s.w*.5>a&&s.u-s.w*.5<b))
     relief(p.style==='civil'?'m12Cement':'m12Plinth',a,b,band-.068,band+.045,.051);
   }
   if(p.side===0&&!p.slots.some(a=>a.lo<3.2&&a.hi>2.91&&Math.abs(a.u)<a.w/2+1.23)){
    const a=-1.24,b=1.24,near=-.03,far=-.51;
    quad('m12Trim',[at([a,3.172],near),at([b,3.172],near),at([b,3.072],far),at([a,3.072],far)],[0,1,0]);
    quad('m12Plinth',[at([a,3.164],near),at([b,3.164],near),at([b,3.031],far),at([a,3.031],far)],[0,-1,0]);
    r('m12Trim',a,b,3.031,3.072,far);
    for(const [u,sgn] of [[a,-1],[b,1]])tri('m12Plinth',[at([u,2.77],0),at([u,3.152],near),at([u,3.033],far)],tangent.map(x=>sgn*x));
   }
  }
  // Eaves, base flashing and piers share the wall materials, not loud trim lights.
  relief('m12Trim',-U,U,top-.036,p.h+.01,.079);
  relief('m12Trim',-U+.043,U-.043,base-.052,base+.048,.034);
  const down=p.i%2?-1:1,edge=down*(U-.12);
  relief('m12Trim',edge-.034,edge+.034,base+.10,top-.05,.068);
  if(!compact&&p.side!==2){
   for(let y=.80;y<top;y+=1.36)relief('m12Trim',edge-.073,edge+.073,y,y+.048,.091);
  }
 }
 for(const [name,b] of batches){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));g.setAttribute('color',new T.Float32BufferAttribute(b.rgb,3));g.computeVertexNormals();g.computeBoundingSphere();
  const o=new T.Mesh(g,mats[name]);o.name='M12 / bâti du refuge · '+name;o.receiveShadow=name!=='m12Pane';o.castShadow=!compact&&name!=='m12Pane';
  if(name==='m12Pane')o.userData.noWorldShadow=true;root.add(o);
 }
 return {buildings:plans.length/4,faces:plans.length,windows:plans.reduce((n,p)=>n+p.slots.length,0),batches:batches.size,triangles};
}
