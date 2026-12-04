// The same sculpt is sampled for both render profiles. Coordinates are in the
// projector's local space, with the player-facing surface towards positive Z.
const CONTOUR=[
 [-2.15,.18],[-2.06,.55],[-1.88,.94],[-1.55,1.17],[-1.13,1.41],
 [-.53,1.69],[.05,1.84],[.63,1.89],[1.14,1.81],[1.60,1.67],[1.96,1.46],[2.15,1.18]
];
const clamp=(x,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x));
const falloff=(x,y,w,h)=>Math.exp(-((x/w)**2+(y/h)**2));

function widthAt(y){
 for(let i=1;i<CONTOUR.length;i++){
  const [hi,w1]=CONTOUR[i];
  if(y<=hi){
   const [lo,w0]=CONTOUR[i-1];
   return w0+(w1-w0)*clamp((y-lo)/(hi-lo));
  }
 }
 return CONTOUR.at(-1)[1];
}

function sculpt(x,y,width){
 const a=Math.abs(x),u=a/width;
 const brow=falloff(a-.69,y-(.67+.29*a),.63,.19);
 const socket=falloff(a-.69,y-(.42+.18*a),.51,.23);
 const cheek=falloff(a-.97,y-(-.28+.47*(a-.97)),.42,.26);
 const temple=falloff(a-1.42,y-.66,.20,.63);
 const forehead=falloff(x,y-1.38,1.42,.89);
 const bridge=falloff(x,y-.33,.26,.74);
 const tip=falloff(x,y+.22,.31,.22);
 const nostril=falloff(a-.25,y+.36,.10,.10);
 const jaw=falloff(a-.83,y+1.29,.44,.47);
 const chin=falloff(x,y+1.68,.64,.26);
 const mouthLine=-.94-.12*a*a;
 const mouth=falloff(x,y-mouthLine,.68,.052);
 const lip=falloff(x,y-(mouthLine+.09),.55,.085)+.75*falloff(x,y-(mouthLine-.11),.53,.10);
 const drop=falloff(x,y+2.15,.42,.29);
 const z=.07+.90*(1-u*u)+.22*forehead+.26*brow-.33*socket+.24*cheek-.14*temple-.89*drop+
  .57*bridge+.37*tip-.13*nostril+.14*jaw+.29*chin+.11*lip-.13*mouth;
 return {z,socket,temple,nostril,mouth,mouthLine};
}

// Optical UV landmarks follow the approved sculpture from crown to chin. Each
// row records the left oblique plane, the frontal plane and the right edge.
const OPTICAL_ROWS=[
 [-2.15,914,930,948,625,0],[-1.95,868,937,1005,586,-4],[-1.68,808,948,1052,548,-8],
 [-1.25,765,959,1073,482,-19],[-.94,729,954,1090,421,-18],[-.57,709,953,1115,365,-12],
 [-.25,680,954,1137,312,0],[.09,636,952,1146,255,12],[.31,623,956,1151,197,47],
 [.82,607,955,1156,143,53],[1.06,601,949,1152,96,23],[1.42,605,918,1126,55,14],
 [1.73,624,898,1097,28,8],[2.15,657,882,1060,13,2]
];
function opticalUv(u,y,out,offset){
 let index=1;
 while(index<OPTICAL_ROWS.length-1&&y>OPTICAL_ROWS[index][0])index++;
 const a=OPTICAL_ROWS[index-1],b=OPTICAL_ROWS[index],t=clamp((y-a[0])/(b[0]-a[0]));
 const blend=i=>a[i]+(b[i]-a[i])*t;
 const mid=blend(2),side=blend(u<0?1:3);
 const s=Math.abs(u),focus=u<0?.36:.68;
 const warped=s<.44?s*focus/.44:focus+(1-focus)*(s-.44)/.56;
 out[offset]=(mid+(side-mid)*warped)/1672;
 out[offset+1]=1-(blend(4)+u*blend(5))/941;
}

function paint(color,palette,x,y,u,s,slope){
 // Highlights are baked into the vertex colors so the projection reads
 // independently of room lighting. Mostly dark glass, brightest at its edges.
 const {shadow,red,hot}=palette;
 const rim=Math.max(0,(Math.abs(u)-.76)/.24)**1.35;
 const scan=.5+.5*Math.cos(y*38+.7*u);
 const seam=Math.abs(u)>.71?.18*falloff(0,y-.06-.36*(Math.abs(u)-.71),1,.065):0;
 const browMark=falloff(x,y-1.55,.14,.24)*.17;
 const relief=clamp(.38+.55*slope-.42*s.socket-.18*s.temple-.45*s.mouth-.34*s.nostril);
 color.copy(shadow).lerp(red,clamp(relief*(.75+.25*scan)+seam))
  .lerp(hot,clamp(.46*rim*(.52+.48*scan)+browMark));
}

export function createOrdreProjection(T,{low=false,opticalUrl}={}){
 const root=new T.Group();root.name='ORDRE / visage de contrôle';
 const rows=low?34:48,cols=low?30:44;
 const palette={shadow:new T.Color(0x390e21),red:new T.Color(0xec546b),hot:new T.Color(0xff9a88)};
 const color=new T.Color(),normal=new T.Vector3(),light=new T.Vector3(-.44,.68,.68).normalize();
 const meshGeo=new T.BufferGeometry(),stride=cols+1;
 const positions=new Float32Array((rows+1)*stride*3),colors=new Float32Array(positions.length);
 const uvs=new Float32Array((rows+1)*stride*2);
 const indices=[],lips=[];
 for(let j=0;j<=rows;j++){
  const y=4.3*j/rows-2.15,width=widthAt(y);
  const nextY=Math.min(2.15,y+.015),prevY=Math.max(-2.15,y-.015);
  const nextWidth=widthAt(nextY),prevWidth=widthAt(prevY);
  for(let i=0;i<=cols;i++){
   const u=2*i/cols-1,x=u*width,s=sculpt(x,y,width),vertex=j*stride+i;
   const tangentU=(sculpt(x+.01,y,width).z-sculpt(x-.01,y,width).z)/.02;
   const tangentV=(sculpt(u*nextWidth,nextY,nextWidth).z-sculpt(u*prevWidth,prevY,prevWidth).z)/(nextY-prevY);
   normal.set(-tangentU,-tangentV,1).normalize();
   paint(color,palette,x,y,u,s,normal.dot(light));
   positions.set([x,y,s.z],vertex*3);color.toArray(colors,vertex*3);
   opticalUv(u,y,uvs,vertex*2);
   const weight=falloff(x,y-s.mouthLine,.55,.23)*(y<s.mouthLine?.27:-.07);
   if(Math.abs(weight)>.004)lips.push({vertex,y,z:s.z,weight});
   if(j===rows||i===cols)continue;
   indices.push(vertex,vertex+1,vertex+stride,vertex+1,vertex+stride+1,vertex+stride);
  }
 }
 // The animation is restricted to the vertices around the mouth.
 const surface=new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage);
 meshGeo.setAttribute('position',surface);
 meshGeo.setAttribute('uv',new T.BufferAttribute(uvs,2));
 meshGeo.setAttribute('color',new T.BufferAttribute(colors,3));meshGeo.setIndex(indices);
 meshGeo.computeBoundingSphere();meshGeo.boundingSphere.radius+=.35;
 const optics={transparent:true,toneMapped:false,depthWrite:false,side:T.DoubleSide,forceSinglePass:true};
 const opticMat=new T.MeshBasicMaterial({...optics,vertexColors:true});
 const face=new T.Mesh(meshGeo,opticMat);face.name='ORDRE / trame volumétrique';face.renderOrder=3;root.add(face);
 const eyes=new T.MeshBasicMaterial({...optics,vertexColors:true});
 const shellMaterial=new T.MeshBasicMaterial({...optics,vertexColors:true});
 const owned=[meshGeo];
 const eyeEdge=new T.Color(0xf34964),eyeCore=new T.Color(0xffd0b4);
 const fallbackOptics=[];
 for(const q of [-1,1]){
  const coords=[],rgb=[],idx=[];
  for(let i=0;i<=18;i++){
   const k=i/18,x=q*(.23+1.04*k),y=.395+.259*k+.055*Math.sin(k*Math.PI);
   const band=.060*Math.sin(k*Math.PI)**.72+.007;
   for(const w of [-1,0,1]){
    const edgeY=y+w*band*(w===-1?.70:1);
    coords.push(x,edgeY,sculpt(x,edgeY,widthAt(edgeY)).z+.049);
    color.copy(eyeEdge).lerp(eyeCore,(w===0?.97:.27)*Math.sin(k*Math.PI)**.45);
    rgb.push(color.r,color.g,color.b);
   }
   if(i)for(let w=0;w<2;w++){
    const a=3*i+w;idx.push(a-3,a-2,a,a-2,a+1,a);
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(idx);owned.push(geo);
  const o=new T.Mesh(geo,eyes);o.name='ORDRE / optique';o.renderOrder=4;root.add(o);fallbackOptics.push(o);
 }
 // Close the sculpt behind the face with broad, cut crystal sections. This
 // gives the mask thickness from a side approach, beyond the textured surface.
 const rear=[],rearIndex=[],rearColors=[],sides=8;
 for(let j=0;j<=rows;j++){
  const y=4.3*j/rows-2.15,w=widthAt(y),edge=sculpt(w,y,w).z;
  for(let i=0;i<=sides;i++){
   const a=Math.PI*i/sides,x=Math.cos(a)*w;
   const z=edge-.61*Math.sin(a)*(.65+.25*w);
   rear.push(x,y,z);
   color.setHex(i===0||i===sides?0x562137:(i%2?0x33101e:0x240b16));rearColors.push(color.r,color.g,color.b);
   if(j<rows&&i<sides){const v=j*(sides+1)+i;rearIndex.push(v,v+sides+1,v+1,v+1,v+sides+1,v+sides+2);}
  }
 }
 for(const j of [0,rows]){
  const y=4.3*j/rows-2.15,cap=rear.length/3;
  rear.push(0,y,-.15);rearColors.push(.035,.005,.015);
  const first=rear.length/3;
  for(let i=0;i<=cols;i++){
   const at=(j*stride+i)*3;
   rear.push(positions[at],positions[at+1],positions[at+2]);rearColors.push(.071,.011,.028);
   if(i)rearIndex.push(cap,first+i-1,first+i);
  }
  const row=j*(sides+1);
  for(let i=0;i<sides;i++)rearIndex.push(cap,row+i,row+i+1);
 }
 const rearGeo=new T.BufferGeometry();rearGeo.setAttribute('position',new T.Float32BufferAttribute(rear,3));
 rearGeo.setAttribute('color',new T.Float32BufferAttribute(rearColors,3));rearGeo.setIndex(rearIndex);owned.push(rearGeo);
 const shell=new T.Mesh(rearGeo,shellMaterial);shell.name='ORDRE / tranches de verre arrière';shell.renderOrder=2;root.add(shell);
 let opticalMap=null,disposed=false;
 const ready=opticalUrl?new Promise(resolve=>{
  new T.TextureLoader().load(opticalUrl,texture=>{
   if(disposed){texture.dispose();resolve(false);return;}
   texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=low?2:4;opticalMap=texture;
   opticMat.map=texture;opticMat.vertexColors=false;opticMat.needsUpdate=true;
   fallbackOptics.forEach(o=>{o.visible=false;});resolve(true);
  },undefined,()=>resolve(false));
 }):Promise.resolve(false);
 let sleep=false,previous=-1,last={speaker:false,phase:'veille'};
 function phase(off){sleep=!!off;}
 function update(t,cue={},{near=true,reduced=false}={}){
  const pulse=reduced?0:Math.sin(t*1.83)*.026;
  const level=sleep?.20:(cue.level??.64),open=near&&!sleep&&!reduced?(cue.lip??0):0;
  opticMat.opacity=sleep?.24:.90+.075*level+pulse*level;
  opticMat.color.setScalar(opticalMap?(sleep?.72:.90+.10*level):1);
  eyes.opacity=sleep?.12:clamp(.48+.50*level+(cue.speaking?.10:0));
  shellMaterial.opacity=sleep?.05:.70+level*.19;
  if(open!==previous&&(open===0||Math.abs(open-previous)>.015)){
   for(const {vertex,y,z,weight} of lips)surface.setXYZ(vertex,positions[vertex*3],y-weight*open,z+Math.abs(weight)*open*.11);
   const start=lips[0].vertex*3,end=lips.at(-1).vertex*3+3;
   surface.clearUpdateRanges();surface.addUpdateRange(start,end-start);surface.needsUpdate=true;
   previous=open;
  }
  last={speaker:!!cue.speaking,phase:sleep?'affaibli':cue.reply?'écoute':cue.speaking?'parole':'veille',open:previous,facets:(meshGeo.index.count+rearGeo.index.count)/3,optical:!!opticalMap};
 }
 update(0);
 return{root,phase,update,ready,stats:()=>last,dispose(){disposed=true;opticalMap?.dispose();for(const g of owned)g.dispose();for(const m of [opticMat,eyes,shellMaterial])m.dispose();root.removeFromParent();}};
}
