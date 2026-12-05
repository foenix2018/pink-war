import {ORDRE_DISPLAY_SCALE} from './m19-ordre-chamber.js';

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
 const brow=falloff(a-.69,y-(.83+.10*a),.63,.19);
 const socket=falloff(a-.69,y-(.60+.06*a),.51,.23);
 const cheek=falloff(a-.97,y-(-.28+.47*(a-.97)),.42,.26);
 const temple=falloff(a-1.42,y-.66,.20,.63);
 const forehead=falloff(x,y-1.38,1.42,.89);
 const bridge=falloff(x,y-.33,.26,.74);
 const tip=falloff(x,y+.22,.31,.22);
 const nostril=falloff(a-.25,y+.36,.10,.10);
 const jaw=falloff(a-.83,y+1.29,.44,.47);
 const chin=falloff(x,y+1.68,.64,.26);
 const mouthLine=-.96-.10*a*a;
 const mouth=falloff(x,y-mouthLine,.68,.052);
 const lip=falloff(x,y-(mouthLine+.09),.55,.085)+.75*falloff(x,y-(mouthLine-.11),.53,.10);
 const drop=falloff(x,y+2.15,.42,.29);
 const z=.07+.90*(1-u*u)+.22*forehead+.26*brow-.33*socket+.24*cheek-.14*temple-.89*drop+
  .57*bridge+.37*tip-.13*nostril+.14*jaw+.29*chin+.11*lip-.13*mouth;
 return {z,socket,temple,nostril,mouth};
}

// Frontal landmarks mapped to the near side of the three-quarter reference.
// Each row gives positions on the facial axis, halfway to the edge, and at
// the edge. Their vertical offsets level features that tilt in the reference.
const IMAGE_W=1360, IMAGE_H=765;
const PORTRAIT_ROWS=[
 [ 2.15,[745, 12],[661, 12],[596, 15]], // crown
 [ 1.53,[759, 40],[650, 32],[527, 45]],
 [  .92,[775, 86],[663, 78],[475, 74]], // brows
 [  .61,[789,130],[666,114],[464,111]], // eyes
 [  .36,[796,156],[663,141],[459,145]], // lower lids
 [ -.04,[803,190],[654,176],[453,192]],
 [ -.22,[809,209],[665,201],[456,219]], // nose tip
 [ -.45,[822,249],[669,238],[457,251]], // nostrils
 [ -.72,[808,294],[700,282],[463,291]],
 [ -.87,[810,315],[723,315],[477,318]], // upper lip
 [ -.96,[811,337],[727,339],[482,338]], // lip contact
 [-1.12,[813,359],[728,357],[493,368]],
 [-1.40,[813,391],[719,388],[530,395]],
 [-1.68,[815,425],[725,422],[584,434]], // chin
 [-1.98,[814,469],[762,465],[670,479]],
 [-2.15,[811,494],[799,492],[775,493]],
];
function portraitUV(u,y){
 let row=1;
 while(row<PORTRAIT_ROWS.length-1&&y<PORTRAIT_ROWS[row][0])row++;
 const upper=PORTRAIT_ROWS[row-1],lower=PORTRAIT_ROWS[row];
 const across=2*Math.abs(u),column=across<1?1:2;
 const tx=across-(column-1),ty=clamp((upper[0]-y)/(upper[0]-lower[0]));
 const sample=(side,axis)=>side[column][axis]+(side[column+1][axis]-side[column][axis])*tx;
 const x=sample(upper,0)*(1-ty)+sample(lower,0)*ty;
 const v=sample(upper,1)*(1-ty)+sample(lower,1)*ty;
 return [x/IMAGE_W,1-v/IMAGE_H];
}
function surfacePoint(x,y,width){
 // Keep the original display height and leave clearance above the projector.
 return [1.85*x/ORDRE_DISPLAY_SCALE[0],(1.9*y+.33)/ORDRE_DISPLAY_SCALE[1],sculpt(x,y,width).z/ORDRE_DISPLAY_SCALE[2]];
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
   positions.set(surfacePoint(x,y,width),vertex*3);color.toArray(colors,vertex*3);
   uvs.set(portraitUV(u,y),vertex*2);
   const lipLine=-.96-.10*x*x;
   const weight=falloff(x,y-lipLine,.53,.12)*(y<lipLine?.22:-.067);
   if(Math.abs(weight)>.004)lips.push({vertex,y:positions[vertex*3+1],z:positions[vertex*3+2],weight});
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
 for(const side of [-1,1]){
  const coords=[],rgb=[],idx=[];
  for(let i=0;i<=18;i++){
   const k=i/18,x=side*(.42+.75*k),y=.61+.055*(k-.5);
   const band=.041*Math.sin(k*Math.PI)**.72+.005;
   for(const w of [-1,0,1]){
    const p=surfacePoint(x,y+w*band,widthAt(y+w*band));
    p[2]+=.022;
    coords.push(...p);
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
  const first=j*stride*3,last=first+cols*3;
  for(let i=0;i<=sides;i++){
   const a=Math.PI*i/sides,f=(1-Math.cos(a))*.5;
   const x=positions[last]+(positions[first]-positions[last])*f;
   const y=positions[last+1]+(positions[first+1]-positions[last+1])*f;
   const z=positions[last+2]+(positions[first+2]-positions[last+2])*f-.88*Math.sin(a);
   rear.push(x,y,z);
   color.setHex(i===0||i===sides?0x562137:(i%2?0x33101e:0x240b16));rearColors.push(color.r,color.g,color.b);
   if(j<rows&&i<sides){const v=j*(sides+1)+i;rearIndex.push(v,v+sides+1,v+1,v+1,v+sides+1,v+sides+2);}
  }
 }
 for(const j of [0,rows]){
  const mid=(j*stride+(cols>>1))*3,cap=rear.length/3;
  rear.push(positions[mid],positions[mid+1],-.15);rearColors.push(.035,.005,.015);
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
