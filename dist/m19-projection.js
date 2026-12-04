import {ORDRE_DISPLAY_RISE,ORDRE_DISPLAY_SCALE,ORDRE_INSPECTION} from './m19-ordre-chamber.js';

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
 return {z,socket,temple,nostril,mouth};
}

// The silhouette follows the concept in image space. A calibrated perspective
// camera projects it onto the sculpture at rest, including the oblique eyes.
const IMAGE_W=1672,IMAGE_H=941,CROWN=-55,CHIN=640;
const SILHOUETTE=[
 [CROWN,759,1007],[-34,683,1069],[0,611,1113],[25,584,1134],[82,582,1150],[145,560,1161],
 [217,551,1145],[298,562,1159],[364,579,1129],[456,599,1109],
 [501,657,1100],[552,735,1084],[596,805,1062],[627,874,1020],[CHIN,949,990],
];
function imageX(u,y){
 let row=1;
 while(y>SILHOUETTE[row][0]&&row<SILHOUETTE.length-1)row++;
 const [a,leftA,rightA]=SILHOUETTE[row-1], [b,leftB,rightB]=SILHOUETTE[row];
 const t=clamp((y-a)/(b-a)),left=leftA+(leftB-leftA)*t,right=rightA+(rightB-rightA)*t;
 return left+(right-left)*(u+1)*.5;
}
function createReferenceSurface(T){
 const {eye,target,fov}=ORDRE_INSPECTION;
 const camera=new T.PerspectiveCamera(fov,IMAGE_W/IMAGE_H,.1,100);
 camera.position.set(eye[0],eye[1]-ORDRE_DISPLAY_RISE,eye[2]);
 camera.lookAt(target[0],target[1]-ORDRE_DISPLAY_RISE,target[2]);
 camera.updateMatrixWorld(true);
 const ray=new T.Vector3(),point=new T.Vector3();
 return (x,y)=>{
  const left=falloff(x-812,y-144,83,56),right=falloff(x-1093,y-185,61,52);
  const nose=falloff(x-995,y-287,42,123),tip=falloff(x-1005,y-325,58,51);
  const cheek=falloff(x-824,y-274,126,108);
  const chin=falloff(x-999,y-533,100,92);
  const depth=.35+.95*nose+.26*tip+.42*cheek+.38*chin-.33*(left+right);
  const sx=.84*(x-867)+IMAGE_W*.50;
  const crownEdge=16*clamp(y/CROWN)*Math.abs(x-883)/124;
  const sy=.80*Math.max(0,y)+108+.39*Math.min(0,y)+crownEdge;
  ray.set(2*sx/IMAGE_W-1,1-2*sy/IMAGE_H,.5).unproject(camera).sub(camera.position);
  point.copy(camera.position).addScaledVector(ray,(depth-camera.position.z)/ray.z);
  return point.toArray().map((v,i)=>v/ORDRE_DISPLAY_SCALE[i]);
 };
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
 const indices=[],lips=[],referencePoint=createReferenceSurface(T);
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
   const sourceY=CHIN-(CHIN-CROWN)*j/rows,sourceX=imageX(u,sourceY);
   const p=referencePoint(sourceX,sourceY);
   positions.set(p,vertex*3);color.toArray(colors,vertex*3);
   uvs.set([sourceX/IMAGE_W,1-Math.max(0,sourceY)/IMAGE_H],vertex*2);
   const lipLine=423+.075*(sourceX-968);
   const weight=falloff(sourceX-968,sourceY-lipLine,71,37)*(sourceY>lipLine?.15:-.043);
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
 for(const [x0,x1,y0,y1] of [[748,877,133,150],[1056,1144,174,190]]){
  const coords=[],rgb=[],idx=[];
  for(let i=0;i<=18;i++){
   const k=i/18,x=x0+(x1-x0)*k,y=y0+(y1-y0)*k;
   const band=7*Math.sin(k*Math.PI)**.72+1;
   for(const w of [-1,0,1]){
    const p=referencePoint(x,y+w*band);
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
