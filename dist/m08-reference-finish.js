// JANUS reference finish. This module owns only visual objects and materials.
// The directional specular footprints mirror the actual emitters across the
// floor plane and run without a second full-scene render on either renderer.
export const JANUS_REFLECT_FIELDS=Object.freeze({
 quai:{x1:-4.8,x2:98,z1:30.3,z2:97.1,max:19},
 centre:{x1:-4.7,x2:44.75,z1:-29.75,z2:29.75,max:18},
 archives:{x1:-98,x2:-35.3,z1:-98,z2:-40.1,max:18},
 'couvert-est':{x1:83.95,x2:92.1,z1:-39.0,z2:-1.20,max:15},
 ascenseur:{x1:83.95,x2:92.1,z1:-39.0,z2:-1.20,max:15}
});
const COOL=0xd0edf7,FUCHSIA=0xff46b1,ICE=0x75d4f7;
const emitter=(zone,x,y,z,color,energy,width)=>({zone,x,y,z,color,energy,width});
export const JANUS_REFERENCE_EMITTERS=Object.freeze([
 ...[12.86,21.43,30,38.57,47.14,55.71].map(x=>emitter('quai',x,5.08,94.82,0xffd5a5,.83,.95)),
 ...[-1,1].flatMap(side=>[[40,78],[64,72]].flatMap(([x,z])=>[-4,-2.8,-1.6,-.4,.8,2,3.2,4.4,5.6,6.8].map((k,i)=>emitter('quai',x+side*1.545,2.0,z+k,FUCHSIA,.56+(i%3)*.10,1.19)))),
 ...[40,64].flatMap((x,i)=>[-.91,.91].map(dx=>emitter('quai',x+dx,1.36,[78,72][i]-7.92,ICE,.88,.62))),
 ...[2.2,4.4,6.8,9.3].flatMap(y=>[[0,-2.16],[-1.95,-.70],[1.95,-.70],[0,2.14]].map(([x,z])=>emitter('centre',20+x,y,z,FUCHSIA,.55,.91))),
 ...[[7.8,6.6,20.45],[25.85,6.6,12.40],[4.4,11,-11],[35,11,-10],[3.6,10,12],[36,9,16]].map(([x,y,z])=>emitter('centre',x,y,z,COOL,.80,1.03)),
 ...[-90,-82,-74,-66,-58,-50].flatMap((x,i)=>[-88,-70].flatMap(z=>[
   emitter('archives',x-1.19,3.42,z,ICE,.57,.60),
   emitter('archives',x+1.19,.42,z+5.88,FUCHSIA,.64,.92),
   ...(i%2===0?[emitter('archives',x+3.8,8.05,z+3.6,COOL,1,.98)]:[])
 ])),
 ...[-92,-80,-68,-56].flatMap(z=>[-84,-68,-52].map(x=>emitter('archives',x,7.77,z,COOL,.80,1.08))),
 ...[-36.9,-29.85,-23.2,-19.17,-13.49,-8.32].map(z=>emitter('couvert-est',88,3.62,z,COOL,1,1.37)),
 ...[-37.19,-30,-22.22,-12.24,-6.27].flatMap((z,i)=>[
  emitter('couvert-est',i<3?85.02:84.88,1.055,z,FUCHSIA,.71,.64),
  emitter('couvert-est',i<3?90.98:91.12,1.317,z,0xffd7af,.71,.58)
 ])
].map(Object.freeze));

export function mirrorJanusLight(source,eye,floor=.018){
 // Intersection of eye -> virtual emitter with the polished ground.
 const H=source.y-floor,Y=eye.y-floor;
 if(H<=0||Y<=.04)return null;
 const a=Y/(H+Y);
 return {x:eye.x+(source.x-eye.x)*a,z:eye.z+(source.z-eye.z)*a,a};
}
const smooth=(a,b,t)=>{const s=Math.max(0,Math.min(1,(t-a)/(b-a)));return s*s*(3-2*s);};
const fadeField=(f,x,z)=>smooth(.12,1.30,Math.min(x-f.x1,f.x2-x,z-f.z1,f.z2-z));
export function planJanusSpecular(zone,eye,low,emitters=JANUS_REFERENCE_EMITTERS){
 const f=JANUS_REFLECT_FIELDS[zone];if(!f||!eye)return [];
 const key=zone==='ascenseur'?'couvert-est':zone,results=[];
 for(const s of emitters){
  if(s.zone!==key)continue;
  const p=mirrorJanusLight(s,eye);if(!p)continue;
  const d=Math.hypot(s.x-eye.x,s.z-eye.z),vx=eye.x-p.x,vz=eye.z-p.z,dist=Math.hypot(vx,vz);
  if(d>45||dist<.001)continue;
  const width=s.width*(.80+Math.min(.38,d*.015)),length=Math.min(f.max,2.65+d*.177+s.y*.30);
  const energy=s.energy*(1-smooth(24,45,d))*(.85+smooth(0,6,dist)*.21)*fadeField(f,p.x,p.z);
  if(energy<=.028)continue;
  const bounds=Math.min(p.x-f.x1,f.x2-p.x,p.z-f.z1,f.z2-p.z);
  const scale=Math.min(1,bounds*1.94/Math.hypot(width,length));
  results.push({...p,width:width*scale,length:length*scale,yaw:Math.atan2(vx,vz),color:s.color,energy});
 }
 const shown=results.sort((a,b)=>b.energy-a.energy).slice(0,low?24:42);
 return shown.map((p,i)=>{
  const neighbors=shown.filter((q,j)=>i!==j&&Math.hypot(q.x-p.x,q.z-p.z)<(zone==='centre'?1.9:.82)).length;
  return {...p,energy:p.energy/(1+neighbors*(zone==='centre'?.31:.21))};
 });
}
const hash=(x,y)=>{const s=Math.sin(x*92.37+y*173.37)*43758.5453;return s-Math.floor(s);};
function blurredHash(x,y){
 const X=Math.floor(x),Y=Math.floor(y),u=smooth(0,1,x-X),v=smooth(0,1,y-Y);
 const a=hash(X,Y)*(1-u)+hash(X+1,Y)*u,b=hash(X,Y+1)*(1-u)+hash(X+1,Y+1)*u;
 return a*(1-v)+b*v;
}
export function createJanusWetTexture(T,profile){
 const rough=profile==='surface',w=rough?128:64,h=128,data=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=(x+.5)/w,v=(y+.5)/h,n=hash(x,y),wide=blurredHash(x/5.33,y/3.6),slip=blurredHash(x/9.3,y/2.1);
  const vein=Math.sin(x*.133+Math.sin(y*.153)*.9)*Math.cos(y*.14-Math.cos(x*.17));
  const streak=(n*.30+wide*.31+slip*.39);
  const i=(y*w+x)*4;
  if(rough){
   const q=Math.round(60+streak*136+vein*29);
   data[i]=data[i+1]=data[i+2]=q;data[i+3]=255;
  }else{
   const lateral=Math.exp(-(((u-.5)*5.5)**2));
   const length=(1-Math.abs(2*v-1))**1.7;
   const fade=smooth(0,.085,u)*(1-smooth(.915,1,u))*smooth(0,.08,v)*(1-smooth(.92,1,v));
   data[i]=data[i+1]=data[i+2]=255;data[i+3]=Math.round(253*lateral*length*fade*(.22+streak*.84));
  }
 }
 const map=new T.DataTexture(data,w,h);
 if(rough)map.wrapS=map.wrapT=T.RepeatWrapping;
 map.needsUpdate=true;map.generateMipmaps=true;
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
 return map;
}
export function attachJanusSpecular(T,root,low){
 const map=createJanusWetTexture(T,'streak');
 const geometry=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
 const material=new T.MeshBasicMaterial({map,transparent:true,opacity:.56,depthWrite:false,blending:T.AdditiveBlending,toneMapped:true});
 const mesh=new T.InstancedMesh(geometry,material,low?24:42);
 mesh.frustumCulled=false;mesh.name='JANUS / reflets au sol des luminaires';mesh.renderOrder=2;
 mesh.userData.noWorldShadow=true;mesh.count=0;root.add(mesh);
 const pose=new T.Object3D(),color=new T.Color(),origin={x:Infinity,y:Infinity,z:Infinity};
 let last=null,lastGain=1;
 function update(zone,e,gain=lastGain){
  if(zone===last&&gain===lastGain&&Math.hypot(e.x-origin.x,e.y-origin.y,e.z-origin.z)<.09)return;
  last=zone;lastGain=gain;Object.assign(origin,e);
  const streaks=planJanusSpecular(zone,e,low);
  for(const [i,s] of streaks.entries()){
   pose.position.set(s.x,.031,s.z);pose.rotation.y=s.yaw;pose.scale.set(s.width,1,s.length);pose.updateMatrix();
   mesh.setMatrixAt(i,pose.matrix);mesh.setColorAt(i,color.setHex(s.color).multiplyScalar(s.energy*gain));
  }
  mesh.count=streaks.length;mesh.instanceMatrix.needsUpdate=true;
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
 }
 return {update,stats:()=>({sources:JANUS_REFERENCE_EMITTERS.length,visible:mesh.count,batches:1}),dispose(){mesh.removeFromParent();geometry.dispose();material.dispose();map.dispose();}};
}

export function renderJanusReferenceDetails(T,M,obstacles,{box,piece,cylinder,low}){
 let trucks=0,racks=0,ceiling=0,archiveLamps=0;
 const sources=[],cool=(x,y,z,aim,intensity=106,range=13)=>sources.push({x,y,z,aim,intensity,range,angle:.63,color:new T.Color(COOL)});
 for(const o of obstacles){
  if(o.kind==='truck'){
   const {x,z}=o;trucks++;
   // Align panel returns, door handles, side skirts and wheel bearings on the Blender vehicle.
   for(const side of [-1,1]){
    const f=x+side*1.508;
    piece(M.refTruckTrim,f,1.116,z+2,.065,.17,13.88);
    piece(M.refTruckTrim,f,3.94,z+2,.061,.095,13.86);
    for(const k of [-4.62,-2.11,.41,2.93,5.45,8.70])
     piece(M.refTruckSeam,f+side*.013,1.34,z+k,.027,2.45,.030);
    for(const k of [-6.72,-4.40,-3.40,6.20,7.50,8.50])
     cylinder(M.refTruckTrim,x+side*1.415,.55,z+k,.24,.080,{axis:'x',segments:low?8:12});
    piece(M.refTruckTrim,x+side*1.311,2.59,z-6.49,.045,.089,1.41);
    piece(M.refTruckTrim,x+side*.935,1.258,z-7.94,.44,.215,.12);
    piece(M.coolOpal,x+side*.935,1.323,z-8.011,.347,.091,.022);
    piece(M.refTruckTrim,x+side*1.505,1.427,z+2.86,.05,.058,.32);
    piece(M.ledYellow,x+side*1.535,1.439,z+2.86,.019,.036,.23);
   }
   for(const a of [-.68,.68]){
    piece(M.refTruckTrim,x+a,1.24,z+9.065,.044,2.47,.07);
    piece(M.ledRed,x+a*1.77,1.142,z+9.085,.16,.13,.039);
   }
   cool(x,1.36,z-7.94,[x,0,z-13.48],48,11);
  }
  if(o.kind==='rack'&&o.look==='archive'){
   racks++;
   for(const s of [-1,1]){
    piece(M.refTruckTrim,o.x+s*(o.hx+.035),3.238,o.z,.103,.119,11.88);
    piece(M.routeCool,o.x+s*(o.hx+.092),3.268,o.z,.020,.033,11.79);
    for(const k of [-5.80,5.80]){
     piece(M.refTruckTrim,o.x+s*(o.hx-.24),.03,o.z+k,.24,.26,.12);
     piece(M.ledMagenta,o.x+s*(o.hx-.24),.404,o.z+k+Math.sign(k)*.06,.14,.054,.021);
    }
   }
  }
 }
 // The central module is a four-sided magenta radiator, framed by neutral task lights.
 for(const x of [6.9,33.3])for(const z of [-12.9,10.2]){
  const y=15.08;
  piece(M.refCeilingMetal,x,y,z,2.33,.16,.43);
  piece(M.refTruckTrim,x,y-.045,z,2.27,.055,.34);
  piece(M.coolOpal,x,y-.060,z,2.08,.017,.19);
  for(const dx of [-.74,.74])piece(M.refTruckTrim,x+dx,y+.15,z,.14,.90,.17);
  cool(x,y-.07,z,[x*.87+2,1.80,z*.86],190,22);ceiling++;
 }
 // The archive front row catches the industrial white light and reads as equipment, not silhouettes.
 for(const z of [-92,-80,-68,-56])for(const x of [-84,-68,-52]){
  piece(M.refCeilingMetal,x,7.88,z,2.1,.20,.53);
  piece(M.refTruckTrim,x,7.847,z,2.14,.043,.55);
  piece(M.coolOpal,x,7.826,z,1.87,.024,.242);
  for(const a of [-.72,.72])piece(M.refTruckTrim,x+a,8.08,z,.095,.91,.107);
  cool(x,7.80,z,[x-.72,1.45,z+.98],140,15);archiveLamps++;
 }
 // Flush white maintenance lines on the dark window mullions, not more signs.
 for(const x of [0.25,8,16,24,32,40]){
  piece(M.refTruckTrim,x,.38,29.708,.59,.16,.088);
  piece(M.coolOpal,x,.438,29.651,.48,.042,.022);
 }
 for(const [i,z] of [-37.19,-30,-22.22,-12.24,-6.27].entries()){
  const left=i<3?84.84:84.70,right=i<3?91.16:91.30;
  // Recessed strips mounted to the existing uprights, keep the full clear lane width.
  piece(M.refTruckTrim,left+.12,1.002,z,.13,.127,.45);
  piece(M.ledMagenta,left+.192,1.055,z,.022,.037,.34);
  piece(M.refTruckTrim,right-.12,1.271,z,.133,.127,.64);
  piece(M.warmOpal,right-.192,1.317,z,.021,.047,.55);
  cool(right-.21,1.34,z,[90.35,.04,z+.48],31,8.3);
 }
 return {trucks,racks,ceiling,archiveLamps,sources};
}
