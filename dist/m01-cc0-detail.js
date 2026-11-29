import {Assembly} from './geo.js';
// M01 · CC0 resource study. Native geometry is always available, external GLB is optional.
// Reference: Poly Haven Modular Industrial Pipes 01, Industrial Caged Sconce.
// 3DAssets.dev: Fire and Emergency Services, foam extinguisher & breathing apparatus stand.
// No mission or collision changes.
export const M01_CC0_SOURCES=Object.freeze({
 extinguisher:{url:'https://cdn.3dassets.dev/assets/29912/v1/model.glb',page:'https://3dassets.dev/assets/fire-and-emergency-services-fire-extinguisher-foam-3e72a2ab',triangles:392,license:'CC0',size:[.31,.608,.18]},
 ari:{url:'https://cdn.3dassets.dev/assets/29913/v1/model.glb',page:'https://3dassets.dev/assets/fire-and-emergency-services-breathing-apparatus-stand-2bef988a',triangles:556,license:'CC0',size:[.611,1.22,.44]},
 reel:{url:'https://cdn.3dassets.dev/assets/29904/v1/model.glb',page:'https://3dassets.dev/assets/fire-and-emergency-services-hose-reel-ad0d276a',triangles:948,license:'CC0',size:[.931,1.1,.739]}
});
export const M01_DETAIL_PLACEMENTS=Object.freeze([
 {kind:'extinguisher',x:-96.57,y:.28,z:46.9,yaw:Math.PI/2,w:.38,h:.66,d:.22},
 {kind:'extinguisher',x:-96.57,y:.28,z:56.5,yaw:Math.PI/2,w:.38,h:.66,d:.22},
 {kind:'extinguisher',x:-96.57,y:.28,z:89.5,yaw:Math.PI/2,w:.38,h:.66,d:.22},
 {kind:'extinguisher',x:-29.57,y:.28,z:-72.1,yaw:Math.PI/2,w:.38,h:.66,d:.22},
 {kind:'extinguisher',x:13.57,y:.28,z:-72.8,yaw:-Math.PI/2,w:.38,h:.66,d:.22},
 {kind:'reel',x:-96.40,y:1.4,z:84.5,yaw:Math.PI/2,w:.90,h:1.02,d:.66},
 {kind:'ari',x:-96.38,y:.12,z:80.15,yaw:Math.PI/2,w:.61,h:1.22,d:.44}
]);
export function nativeM01Asset(T,kind,{M={},low=false}={}){
 const root=new T.Group(),std=(c,m=.35,r=.6)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r});
 const red=M.red||std(0x972b24),steel=M.steel||std(0x858b92,.75),dark=M.dark||std(0x22262b),white=M.white||std(0xe4e4d9),yellow=M.yellow||std(0xcaad41),glass=M.glass||std(0x8baab7),warm=new T.MeshStandardMaterial({color:0xf3e5be,emissive:0xc68c40,emissiveIntensity:.55});
 const add=(g,m,p,r=[0,0,0])=>{const o=new T.Mesh(g,m);o.position.set(...p);o.rotation.set(...r);root.add(o);return o;};
 const cy=(m,p,r,h,rot=[0,0,0],r2=r)=>add(new T.CylinderGeometry(r,r2,h,low?12:24),m,p,rot);
 const box=(m,p,w,h,d)=>add(new T.BoxGeometry(w,h,d),m,p);
 const sphere=(m,p,s)=>{const g=new T.SphereGeometry(1,low?12:20,8);g.scale(...s);return add(g,m,p);};
 const ring=(m,p,r,t,rot=[0,0,0])=>add(new T.TorusGeometry(r,t,low?5:8,low?14:28),m,p,rot);
 const rod=(m,A,B,r)=>{const a=new T.Vector3(...A),b=new T.Vector3(...B),d=b.clone().sub(a),o=cy(m,a.add(b).multiplyScalar(.5).toArray(),r,d.length());o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o;};
 const hose=(m,points,r)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),low?12:24,r,6,false),m,[0,0,0]);
 if(kind==='extinguisher'){
  cy(red,[0,.235,0],.082,.38);sphere(red,[0,.43,0],[.082,.065,.082]);cy(dark,[0,.033,0],.085,.053);cy(steel,[0,.495,0],.025,.07);
  rod(steel,[-.05,.54,0],[.065,.54,0],.009);rod(red,[-.055,.565,0],[.06,.55,0],.009);
  cy(steel,[0,.52,.041],.022,.013,[Math.PI/2,0,0]);cy(white,[0,.52,.049],.017,.004,[Math.PI/2,0,0]);rod(dark,[0,.52,.052],[.008,.53,.052],.002);
  hose(dark,[[.035,.50,0],[.12,.48,.02],[.12,.29,.03],[.10,.15,.04]],.012);rod(steel,[.10,.15,.04],[.10,.105,.04],.016);
  box(white,[0,.29,.081],.083,.09,.004);box(yellow,[0,.37,.081],.09,.027,.004);
 }else if(kind==='reel'){
  for(const x of [-.34,.34])rod(steel,[x,0,-.16],[x,.91,-.16],.025);
  rod(steel,[-.34,.95,-.16],[.34,.95,-.16],.025);
  for(const z of [-.07,.10]){ring(red,[0,.49,z],.36,.026);for(let i=0;i<6;i++){const t=i*Math.PI/3;rod(red,[0,.49,z],[Math.cos(t)*.34,.49+Math.sin(t)*.34,z],.012);}}
  for(let i=0;i<7;i++)ring(dark,[0,.49,-.035+i*.017],.29,.014);
  cy(steel,[0,.49,.12],.064,.05,[Math.PI/2,0,0]);hose(dark,[[.28,.49,.08],[.39,.37,.08],[.34,.14,.09]],.018);rod(steel,[.34,.14,.09],[.34,.08,.09],.027);
 }else if(kind==='ari'){
  for(const x of [-.23,.23]){rod(steel,[x,.04,-.15],[x,.04,.15],.025);rod(steel,[x,.05,-.12],[x,1.12,-.12],.022);}
  rod(steel,[-.23,1.12,-.12],[.23,1.12,-.12],.022);box(dark,[0,.67,-.06],.29,.64,.055);
  cy(yellow,[0,.70,.05],.105,.53);sphere(yellow,[0,.965,.05],[.105,.065,.105]);sphere(yellow,[0,.435,.05],[.105,.065,.105]);cy(steel,[0,.39,.05],.038,.065);
  for(const x of [-.13,.13])hose(dark,[[x,.98,-.02],[x*1.25,.84,.16],[x*1.2,.54,.17],[x,.48,-.02]],.024);
  ring(dark,[0,.61,.05],.11,.018,[Math.PI/2,0,0]);hose(dark,[[.04,.39,.05],[.22,.37,.08],[.23,.64,.15],[.18,.79,.15]],.012);
  sphere(dark,[.20,.79,.15],[.075,.10,.055]);sphere(glass,[.20,.81,.195],[.062,.048,.016]);cy(steel,[.20,.69,.17],.025,.04);
 }else if(kind==='sconce'){
  box(steel,[0,.26,-.12],.24,.51,.035);cy(dark,[0,.08,0],.10,.12);cy(warm,[0,.30,0],.077,.34);sphere(warm,[0,.47,0],[.077,.06,.077]);
  for(let i=0;i<8;i++){const t=i*Math.PI/4;rod(dark,[Math.cos(t)*.102,.12,Math.sin(t)*.102],[Math.cos(t)*.102,.48,Math.sin(t)*.102],.009);}
  for(const y of [.13,.27,.46])ring(steel,[0,y,0],.103,.012,[Math.PI/2,0,0]);cy(dark,[0,.52,0],.10,.055);
 }else if(kind==='pipe'){
  // Pipe section: curved elbow, separate flange rings, bolts, valve spindle and handwheel.
  hose(steel,[[-.75,.25,0],[-.20,.25,0],[.03,.30,0],[.20,.49,0],[.20,.89,0],[.20,1.25,0]],.075);
  for(const x of [-.67,-.35]){cy(dark,[x,.25,0],.119,.042,[0,0,Math.PI/2]);for(let i=0;i<8;i++){const a=i*Math.PI/4;cy(steel,[x+.027,.25+.095*Math.cos(a),.095*Math.sin(a)],.011,.024,[0,0,Math.PI/2]);}}
  for(const y of [.70,1.15]){cy(dark,[.20,y,0],.119,.042);for(let i=0;i<8;i++){const a=i*Math.PI/4;cy(steel,[.20+.095*Math.cos(a),y+.028,.095*Math.sin(a)],.011,.024);}}
  sphere(steel,[-.35,.25,0],[.13,.13,.13]);rod(steel,[-.35,.31,0],[-.35,.54,0],.035);ring(red,[-.35,.55,0],.14,.017,[Math.PI/2,0,0]);for(let i=0;i<4;i++){const a=i*Math.PI/2;rod(red,[-.35,.55,0],[-.35+.13*Math.cos(a),.55,.13*Math.sin(a)],.009);}
 }
 const batch=new Assembly(),parts=[...root.children];for(const o of parts){o.updateMatrix();batch.add(o.geometry,o.material,o.matrix,!low);root.remove(o);o.geometry.dispose();}batch.build(root,{name:'M01 / '+kind+' · matériaux regroupés'});for(const item of batch.items)item.geometry.dispose();batch.items.length=0;root.name='M01 / '+kind+' · géométrie locale';return root;
}
function fit(T,model,p){model.updateMatrixWorld(true);const box=new T.Box3().setFromObject(model),s=box.getSize(new T.Vector3()),c=box.getCenter(new T.Vector3());if(![s.x,s.y,s.z].every(v=>Number.isFinite(v)&&v>0))throw Error('invalid model');const group=new T.Group();model.position.sub(c);model.position.y+=s.y/2;group.add(model);const k=Math.min(p.w/s.x,p.h/s.y,p.d/s.z);if(!Number.isFinite(k)||k<.2||k>5)throw Error('unexpected scale');group.scale.setScalar(k);group.position.set(p.x,p.y,p.z);group.rotation.y=p.yaw||0;return group;}
export function createM01CC0Dressing(T,parent,{M={},low=false,external=false}={}){
 const root=new T.Group();root.name='M01 / détails CC0';parent.add(root);const stats={native:0,external:0,failures:[],reference:'Poly Haven / 3DAssets.dev'},slots=[];
 for(const p of M01_DETAIL_PLACEMENTS){const local=fit(T,nativeM01Asset(T,p.kind,{M,low}),p);root.add(local);slots.push({p,local});stats.native++;}
 for(const [x,y,z,yaw] of [[-96.71,2.2,47.7,Math.PI/2],[-96.71,2.2,61.3,Math.PI/2],[-96.71,2.8,81.3,Math.PI/2],[-96.71,2.8,91.1,Math.PI/2],[-29.71,2.3,-71.0,Math.PI/2],[13.71,2.5,-75.5,-Math.PI/2]]){const g=nativeM01Asset(T,'sconce',{M,low});g.position.set(x,y,z);g.rotation.y=yaw;root.add(g);stats.native++;}
 // Above the generator's existing footprint, keeping controls accessible.
 for(const [z,y] of [[46.2,1.8],[48.1,1.1]]){const g=nativeM01Asset(T,'pipe',{M,low});g.position.set(-96.55,y,z);g.rotation.y=Math.PI/2;root.add(g);stats.native++;}
 let ready=Promise.resolve();
 if(external){ready=(async()=>{try{
  // Explicit opt-in on preview only; no external script required in default/offline mode.
  const {GLTFLoader}=await import('https://esm.sh/three@0.180.0/examples/jsm/loaders/GLTFLoader.js');const loader=new GLTFLoader(),cache=new Map();
  for(const {p,local} of slots){try{if(!cache.has(p.kind))cache.set(p.kind,loader.loadAsync(M01_CC0_SOURCES[p.kind].url));const gltf=await cache.get(p.kind),model=gltf.scene.clone(true),replacement=fit(T,model,p);root.add(replacement);root.remove(local);stats.external++;stats.native--;}catch(e){stats.failures.push(p.kind);}}
 }catch(e){stats.failures.push('GLTFLoader');}})();}
 return {root,stats,ready};
}
