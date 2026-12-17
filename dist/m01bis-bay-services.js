import {limb,merge} from './geo.js';
import {BAY_SERVICES_PLACEMENT as PLACEMENT} from './m01bis-station-rooms-plan.js?v=remise-v67';

// East wall between the existing tool bench and the wash station. Local X
// runs along the wall; positive Z faces the bay. No interactive points here.
export const BAY_SERVICES=Object.freeze({
 x:PLACEMENT.x,z:PLACEMENT.z,width:4.84*PLACEMENT.scale,front:.285,top:3.61,
 sections:Object.freeze(['tôles et joints','grilles démontables','rails et platines',
  'armoire secteur','coffret mesure','tiroirs de service','réseau air/eau',
  'chemin de câbles','butées basses','réglette protégée'])
});

export function makeM01BayServices(T,{low=false}={}){
 const group=new T.Group();group.name='Remise · réseau de maintenance est';
 group.position.set(BAY_SERVICES.x,0,BAY_SERVICES.z);group.rotation.y=-Math.PI/2;group.scale.x=PLACEMENT.scale;
 const colors={back:0x333a42,metal:0x63737a,edge:0x7d8b8d,slate:0x4b555d,deco:0x88816b,
  air:0x627d84,oxide:0x775743,seal:0x282f34,warning:0xbd884c,glass:0x4a747d,live:0x8bcbd9,led:0xffe6c6};
 const groups=[[],[],[]],materials=[
  new T.MeshStandardMaterial({vertexColors:true,metalness:.18,roughness:.88}),
  new T.MeshStandardMaterial({vertexColors:true,metalness:.56,roughness:.54}),
  new T.MeshStandardMaterial({vertexColors:true,emissive:0xffe4ca,emissiveIntensity:.42,metalness:.03,roughness:.40})
 ];
 let seed=25029;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function add(geom,c,k){
  if(geom.index){const raw=geom.toNonIndexed();geom.dispose();geom=raw;}
  const base=new T.Color(colors[c]).multiplyScalar(.91+.15*rand()),p=geom.getAttribute('position'),values=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){
   const h=p.getY(i),x=p.getX(i),z=p.getZ(i);
   const v=.93+.026*Math.sin(x*63.1+z*13.9)+.024*Math.sin(5.1*x+h*24.6)+.05*Math.min(1,h/3);
   values.set([base.r*v,base.g*v,base.b*v],i*3);
  }
  groups[k].push({geom,values});
 }
 function box(c,x,y,z,w,h,d,k=1){add(new T.BoxGeometry(w,h,d).translate(x,y,z),c,k);}
 function plate(c,x,y,z,w,h,d,r=.015,k=1){
  const u=w/2,v=h/2,f=new T.Shape();
  [[-u+r,-v],[u-r,-v],[u,-v+r],[u,v-r],[u-r,v],[-u+r,v],[-u,v-r],[-u,-v+r]]
    .forEach(([a,b],i)=>i?f.lineTo(a,b):f.moveTo(a,b));f.closePath();
  const g=new T.ExtrudeGeometry(f,{depth:d,bevelEnabled:!low,bevelThickness:.003,bevelSize:.003,bevelSegments:1});
  add(g.translate(x,y,z-d/2),c,k);
 }
 function tube(c,points,r,n=10){
  for(let i=1;i<points.length;i++)add(limb(points[i-1],points[i],r,r,low?6:n),c,1);
 }
 function fasteners(x,y,z,w,h){
  for(const a of [-1,1])for(const b of [-1,1])tube('edge',[[x+a*w,y+b*h,z],[x+a*w,y+b*h,z+.011]],.011,8);
 }
 function grip(x,y,z,w=.18){tube('edge',[[x-w/2,y,z],[x-w/2,y,z+.035],[x+w/2,y,z+.035],[x+w/2,y,z]],.013);}

 // 1. Galvanized replaceable back pans with gaps and a raised cover.
 for(let i=0;i<5;i++){
  const x=(i-2)*.94;
  plate(i%2?'back':'slate',x,1.71,.033,.918,2.52,.045,.02,0);
  fasteners(x,1.71,.058,.40,1.19);
 }
 for(const x of [-1.41,-.47,.47,1.41])box('metal',x,1.71,.065,.028,2.53,.022);
 // 2. Two louvered ducts; dark backing sets the recess depth.
 for(const x of [-1.60,1.65]){
  plate('edge',x,2.61,.086,.76,.53,.049,.028);
  plate('seal',x,2.61,.111,.665,.427,.026,.02,0);
  for(let j=0;j<7;j++){
   const y=2.61+(j-3)*.056;
   const g=new T.BoxGeometry(.61,.021,.063);g.rotateX(.39);add(g.translate(x,y,.149),'metal',1);
  }
  fasteners(x,2.61,.124,.345,.216);
 }
 // 3. Fixed lower channel, steel rail and its individual anchor plates.
 for(const h of [.46,1.00]){
  box('seal',0,h,.090,4.70,.091,.058);
  box('edge',0,h+.031,.12,4.70,.025,.048);
  for(const x of [-2.26,-1.13,0,1.13,2.26]){box('metal',x,h,.144,.069,.113,.029);fasteners(x,h,.161,.019,.034);}
 }
 // 4. Flush power cabinet, inset door, hinges and handle.
 plate('seal',-.69,1.78,.116,.85,1.12,.10,.018);
 plate('metal',-.69,1.78,.174,.79,1.05,.072,.022);
 plate('slate',-.69,1.78,.219,.72,.971,.037,.021);
 fasteners(-.69,1.78,.240,.315,.43);
 for(const y of [1.435,2.12])box('edge',-1.09,y,.196,.059,.13,.075);
 grip(-.45,1.77,.237,.16);
 // 5. Control gauge sunk into its flange; small hardware only, not a wayfinding sign.
 plate('metal',.34,2.13,.124,.63,.66,.126,.024);
 plate('seal',.34,2.18,.203,.53,.43,.01,.022,0);
 for(const [x,c] of [[.23,'air'],[.46,'oxide']]){
  tube('edge',[[x,2.24,.200],[x,2.24,.224]],.076,14);
  tube(c,[[x,2.24,.223],[x,2.24,.228]],.061,14);
  tube('live',[[x-.008,2.211,.231],[x+.026,2.271,.231]],.006,6);
 }
 for(const x of [.21,.34,.47])tube(x===.47?'warning':'seal',[[x,1.965,.211],[x,1.965,.238]],.032);
 // 6. Shallow drawer and parts cabinet; remains within the wall obstruction.
 plate('seal',1.50,1.57,.108,1.19,.81,.114,.019);
 for(let i=0;i<3;i++){const y=1.32+i*.245;plate(i===1?'slate':'metal',1.50,y,.194,1.12,.224,.036,.015);grip(1.50,y,.211,.29);}
 fasteners(1.50,1.57,.158,.57,.37);
 // 7. Two actual pipes with sweeps, couplings and different finishes.
 tube('air',[[-2.40,3.37,.126],[-1.60,3.37,.126],[-1.48,3.29,.126],[-1.48,3.20,.126],[2.12,3.20,.126],[2.21,3.12,.126],[2.21,2.48,.126]],.037);
 tube('oxide',[[-2.39,3.08,.133],[-.73,3.08,.133],[-.64,3.00,.133],[-.64,2.44,.133]],.027);
 tube('edge',[[-.64,2.49,.133],[-.64,2.38,.133]],.045);
 for(const x of [-2.21,-1.19,-.36,.88,1.90])box('slate',x,3.20,.112,.053,.138,.107);
 // 8. Routed cable ladder (perforations between actual cross-bars) and gland drop.
 for(const z of [.085,.184])box('slate',.22,2.92,z,3.08,.076,.027);
 for(let j=0;j<14;j++)box('edge',-1.25+j*.229,2.889,.136,.045,.025,.112);
 tube('seal',[[1.66,2.922,.110],[.44,2.922,.110],[.36,2.852,.110],[.36,2.44,.110]],.023);
 // 9. Low sacrificial bumpers, plates anchored separately.
 for(const x of [-1.79,-.67,.67,1.79]){
  plate('seal',x,.26,.115,.96,.175,.094,.035,0);
  plate('slate',x,.265,.165,.89,.135,.040,.021);
  fasteners(x,.265,.186,.399,.034);
 }
 // 10. Caged task light. Emissive geometry instead of a new scene light.
 box('seal',0,3.55,.105,1.24,.117,.090);
 plate('edge',0,3.55,.176,1.19,.105,.047,.015);
 box('led',0,3.548,.205,1.02,.049,.021,2);
 for(const x of [-.47,-.25,0,.25,.47])box('seal',x,3.55,.227,.018,.090,.016);
 for(const [i,parts] of groups.entries()){
  if(!parts.length)continue;
  const geo=merge(parts.map(({geom})=>geom)),values=new Float32Array(geo.attributes.position.count*3);
  let at=0;for(const {geom,values:v} of parts){values.set(v,at);at+=v.length;geom.dispose();}
  geo.setAttribute('color',new T.BufferAttribute(values,3));geo.computeBoundingSphere();
  const mesh=new T.Mesh(geo,materials[i]);mesh.castShadow=false;mesh.receiveShadow=i<2;group.add(mesh);
 }
 return group;
}
