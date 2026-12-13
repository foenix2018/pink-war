const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const smooth=(x)=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
const sample=(p,u,v,w)=>{
 const section=a=>blend(blend(a[0],a[1],u),blend(a[3],a[2],u),v);
 return blend(section(p.source),section(p.footprint),w);
};
const edge=t=>Math.min(t,1-t);
const radialWeight=(u,v)=>smooth((1-Math.hypot(u*2-1,v*2-1))*5.5);
function footprintTexture(T,radial){
 const n=96,data=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=(x+.5)/n,v=(y+.5)/n;
  // A finite solar disc feathers the mullion shadow. Thin, uneven
  // attenuation keeps the existing concrete and wear legible.
  const penumbra=radial?radialWeight(u,v):smooth(edge(u)*11)*smooth(edge(v)*16);
  const glazing=.89+.044*Math.sin(u*19+v*11)+.038*Math.sin(u*7-v*18);
  const i=(y*n+x)*4;
  data[i]=data[i+1]=data[i+2]=255;data[i+3]=Math.round(255*penumbra*glazing);
 }
 const tex=new T.DataTexture(data,n,n);tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
 return tex;
}
function geometry(T,positions){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.computeBoundingSphere();return g;
}
export function attachApertureDaylight(T,building,{low=false,panes,sunDirection,groundStrength=.91,dustStrength=.118,radial=false,tint=0xffe6bf,name='Soleil · lumière filtrée par la verrière'}={}){
 const group=new T.Group();group.name=name;building.add(group);
 const map=footprintTexture(T,radial),tri=[0,1,2,0,2,3];
 const p=[],uv=[];
 for(const {footprint} of panes)for(const i of tri){
  p.push(...footprint[i]);uv.push(i===1||i===2?1:0,i<2?1:0);
 }
 const floorGeo=geometry(T,p);
 floorGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 // Modulate the already-shaded receiver rather than paint a white quad over it.
 // This preserves the aggregate, joints, existing shadows and worn spots.
 const groundMat=new T.MeshBasicMaterial({map,color:tint,opacity:groundStrength,transparent:true,
  blending:T.CustomBlending,blendSrc:T.DstColorFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation,
  blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,premultipliedAlpha:true,depthWrite:false,forceSinglePass:true,side:T.DoubleSide});
 const floor=new T.Mesh(floorGeo,groundMat);floor.name='Soleil · lumière réfléchie par le béton';floor.renderOrder=4;group.add(floor);

 // A sampled scattering volume, not intersecting billboards: choose one of
 // three orthogonal stacks; all samples remain inside the projected glazing.
 // Standard depth testing then occludes individual layers behind real props.
 const steps=low?14:22,sub=6,sun=new T.Vector3(...sunDirection).normalize();
 const point=(pane,x)=>new T.Vector3(...sample(pane,...x));
 const at=(axis,f,g,h)=>axis===0?[f,g,h]:axis===1?[g,f,h]:[g,h,f];
 const reference=panes[0],center=point(reference,[.5,.5,.5]).lerp(point(panes.at(-1),[.5,.5,.5]),.5);
 const stack=[];
 for(let axis=0;axis<3;axis++){
  const base=point(reference,at(axis,.5,0,0));
  const across=point(reference,at(axis,.5,1,0)).sub(base);
  const along=point(reference,at(axis,.5,0,1)).sub(base);
  const normal=across.cross(along).normalize();
  const thickness=Math.abs(point(reference,at(axis,1,.5,.5)).sub(point(reference,at(axis,0,.5,.5))).dot(normal));
  const coords=[],colors=[];
  for(const pane of panes)for(let k=0;k<steps;k++){
   const cut=(k+.5)/steps,verts=[],weights=[];
   for(let j=0;j<=sub;j++)for(let i=0;i<=sub;i++){
    const [u,v,w]=at(axis,cut,i/sub,j/sub);
    verts.push(sample(pane,u,v,w));
    const feather=radial?radialWeight(u,v):smooth(edge(u)*(4.7-w*.9))*smooth(edge(v)*(5.3-w*.8));
    const altitude=smooth(w*8)*smooth((1-w)*7);
    const dust=.84+.09*Math.sin(u*10.4-v*3.1+w*6.8)+.06*Math.sin(v*16.8+w*7.1);
    weights.push(feather*altitude*dust*(1-.38*w));
   }
   for(let j=0;j<sub;j++)for(let i=0;i<sub;i++){
    const a=j*(sub+1)+i,b=a+1,c=b+sub+1,d=c-1;
    for(const n of [a,b,c,a,c,d]){coords.push(...verts[n]);colors.push(1,1,1,weights[n]);}
   }
  }
  const geo=geometry(T,coords);
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,4));
  stack.push({geo,normal,thickness});
 }
 const scatterMat=new T.MeshBasicMaterial({color:tint,vertexColors:true,
   opacity:.02,transparent:true,blending:T.AdditiveBlending,depthWrite:false,forceSinglePass:true,side:T.DoubleSide});
 const shaft=new T.Mesh(stack[1].geo,scatterMat);shaft.name='Soleil · diffusion dans le volume d’air';shaft.renderOrder=6;group.add(shaft);
 const view=new T.Vector3();let axis=1;
 function update(camera){
  camera.getWorldPosition(view).sub(center).normalize();
  if(view.lengthSq()<.5)camera.getWorldDirection(view).negate();
  let selected=axis,cos=Math.abs(stack[axis].normal.dot(view));
  for(let i=0;i<3;i++){
   const score=Math.abs(stack[i].normal.dot(view));
   if(score>cos+.035){cos=score;selected=i;}
  }
  axis=selected;
  const active=stack[axis];
  if(shaft.geometry!==active.geo)shaft.geometry=active.geo;
  // Angle-dependent integration distance and slightly forward-weighted
  // dust scattering. No opacity boost from simply stacking more samples.
  const phase=.73+.38*((1-sun.dot(view))*.5)**2;
  scatterMat.opacity=Math.min(.115,dustStrength*phase*active.thickness/(steps*Math.max(.27,cos)));
 }
 return {group,panes,update,dispose(){for(const {geo} of stack)geo.dispose();floorGeo.dispose();map.dispose();groundMat.dispose();scatterMat.dispose();group.removeFromParent();}};
}
