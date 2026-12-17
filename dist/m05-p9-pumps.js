import {limb} from './geo.js';

export const P9_PUMP_FINISH=Object.freeze([
 'socle à semelle scellée','châssis et fixations mécaniques','corps de pompe moulé et épaulé',
 'joint de carter et attaches','sortie coudée vers le plancher','bride à goujons',
 'ailettes intégrées au moteur','capot ventilé autour du rotor','manomètre de conduite','arrivée de puissance et boîtier'
]);

// Indexed material batches: keep shared vertices and draw each finish once per pump.
function pack(T,parts) {
 let n=0,k=0;
 for(const g of parts){n+=g.attributes.position.count;k+=g.index?.count??g.attributes.position.count;}
 const position=new Float32Array(n*3), normal=new Float32Array(n*3), uv=new Float32Array(n*2);
 const index=n>65535?new Uint32Array(k):new Uint16Array(k);
 let vertex=0, next=0;
 for(const g of parts){
  position.set(g.attributes.position.array,vertex*3);normal.set(g.attributes.normal.array,vertex*3);
  uv.set(g.attributes.uv.array,vertex*2);
  const a=g.index?.array;
  for(let i=0;i<(a?.length??g.attributes.position.count);i++) index[next++]=vertex+(a?a[i]:i);
  vertex+=g.attributes.position.count;g.dispose();
 }
 const out=new T.BufferGeometry();
 for(const [name,array,size] of [['position',position,3],['normal',normal,3],['uv',uv,2]])out.setAttribute(name,new T.BufferAttribute(array,size));
 out.setIndex(new T.BufferAttribute(index,1));out.computeBoundingSphere();return out;
}

export function buildP9Pump(T,M,{low=false}={}){
 const group=new T.Group();group.name='P9 · pompe et raccordements';
 const bins=new Map(),add=(m,g)=>{if(!bins.has(m))bins.set(m,[]);bins.get(m).push(g);return g;};
 const block=(m,x,y,z,w,h,d)=>add(m,new T.BoxGeometry(w,h,d).translate(x,y,z));
 const line=(m,a,b,r1,r2=r1,n=low?8:12)=>add(m,limb(a,b,r1,r2,n));
 const lathe=(m,points,n=low?16:28)=>add(m,new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),n));
 const bolt=(m,x,y,z)=>line(m,[x,y-.025,z],[x,y+.025,z],.081,.072,6);
 // 1–2. A steel sole and independent machinery feet, held down within the old concrete outline.
 block(M.plate,0,.409,0,3.98,.058,3.99);
 for(const x of [-1.25,1.25])for(const z of [-1.42,1.42]){
  block(M.dark,x,.493,z,.68,.118,.63);
  block(M.steel,x,.574,z,.45,.07,.45);
  for(const off of [-.22,.22])bolt(M.steel,x+off,.573,z);
 }
 block(M.dark,0,.565,0,2.38,.22,2.61);
 // 3–4. Cast casing with a stepped profile, uneven silhouette and a bolted horizontal seam.
 lathe(M.rust,[[0,.61],[1.37,.61],[1.62,.75],[1.84,1.16],[1.92,1.63],[1.87,2.06],[1.69,2.42],[1.46,2.66],[1.25,2.79],[1.16,2.99],[1.15,3.28],[0,3.28]])
  .scale(.97,1,.91);
 lathe(M.plate,[[1.81,1.916],[1.89,1.920],[1.92,1.968],[1.89,2.037],[1.82,2.040]]).scale(.97,1,.91);
 for(let i=0;i<10;i++){
  const a=i/10*Math.PI*2,x=Math.cos(a)*1.832,z=Math.sin(a)*1.72;
  bolt(M.steel,x,2.045,z);
 }
 // 5–6. Integral rising boss, gasket and extension to a compact floor return.
 line(M.rust,[1.22,1.36,0],[1.69,1.36,0],.58,.48);
 line(M.dark,[1.68,1.36,0],[1.738,1.36,0],.61,.61);
 line(M.plate,[1.738,1.36,0],[1.86,1.36,0],.594,.594);
 line(M.steel,[1.855,1.36,0],[1.963,1.36,0],.48,.46);
 const path=new T.CatmullRomCurve3([[1.91,1.36,0],[1.988,1.34,0],[2.034,1.24,0],[2.039,1.04,0],[2.039,.602,0]].map(v=>new T.Vector3(...v)));
 add(M.rust,new T.TubeGeometry(path,low?8:12,.335,low?10:14,false));
 line(M.dark,[2.02,.401,0],[2.02,.481,0],.372,.372);
 line(M.dark,[2.039,.466,0],[2.039,.56,0],.354,.354);
 line(M.plate,[2.039,.54,0],[2.039,.645,0],.356,.342);
 for(let i=0;i<8;i++){
  const a=i/8*Math.PI*2, y=1.36+.529*Math.cos(a),z=.529*Math.sin(a);
  line(M.steel,[1.799,y,z],[1.916,y,z],.045,.04,6);
 }
 // 7–8. Ribbed stator and perimeter cap. Keep the existing animated rotor inside the opening.
 lathe(M.dark,[[0,3.26],[1.01,3.26],[1.04,3.32],[.884,3.47],[.884,4.28],[.95,4.38],[.946,4.44],[0,4.44]]);
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8;
  add(M.plate,new T.BoxGeometry(.172,.69,.077).translate(.905,3.861,0).rotateY(a));
 }
 lathe(M.steel,[[.824,4.436],[.91,4.436],[.965,4.47],[.946,4.565],[.879,4.585],[.823,4.546],[.824,4.436]]);
 for(let k=-2;k<=2;k++){
  const z=k*.28, w=2*Math.sqrt(.812**2-z*z);
  block(M.dark,0,4.554,z,w,.034,.028);
 }
 // The existing status panel is bolted to a casing mount, not left beyond the new curved profile.
 block(M.dark,1.739,2.14,.54,.52,.256,.395);
 for(const z of [.35,.727]){
  block(M.plate,1.846,2.145,z,.34,.188,.052);
  line(M.steel,[1.982,2.19,z],[2.005,2.19,z],.027,.023,6);
 }
 // 9. Metal-rimmed pressure gauge with inset face, marks and off-centre needle.
 line(M.steel,[1.65,1.73,-.37],[1.68,2.015,-.47],.052,.079,10);
 line(M.dark,[1.67,2.131,-.47],[1.884,2.131,-.47],.172,.176);
 line(M.steel,[1.88,2.131,-.47],[1.919,2.131,-.47],.174,.166);
 line(M.plate,[1.917,2.131,-.47],[1.935,2.131,-.47],.142,.142);
 for(let i=0;i<7;i++){
  const a=(i/6*1.48-.24)*Math.PI;
  line(M.dark,[1.938,2.131+.10*Math.sin(a),-.47+.10*Math.cos(a)],[1.938,2.131+.122*Math.sin(a),-.47+.122*Math.cos(a)],.005,.005,5);
 }
 line(M.black,[1.942,2.127,-.481],[1.942,2.208,-.441],.009,.003,6);
 // 10. Motor cable and its enclosure, entirely on the casing and sole.
 block(M.dark,-.48,2.95,1.14,.47,.42,.29);
 block(M.plate,-.48,2.95,1.294,.405,.35,.052);
 const wire=new T.CatmullRomCurve3([[-.48,2.743,1.205],[-.50,2.53,1.43],[-.67,2.19,1.61],[-.82,1.79,1.63],[-.88,1.24,1.61],[-1.02,.45,1.65]].map(v=>new T.Vector3(...v)));
 add(M.black,new T.TubeGeometry(wire,low?9:15,.042,6,false));
 for(const [x,y,z] of [[-.50,2.53,1.43],[-.82,1.79,1.63],[-.88,1.24,1.61]])block(M.steel,x,y,z,.114,.05,.106);
 line(M.steel,[-.48,2.672,1.247],[-.48,2.758,1.205],.075,.069,8);

 let triangles=0;
 for(const [mat,parts] of bins){
  const geometry=pack(T,parts);triangles+=geometry.index.count/3;
  const mesh=new T.Mesh(geometry,mat);mesh.receiveShadow=true;group.add(mesh);
 }
 return {group,stats:{features:P9_PUMP_FINISH.length,staticDraws:group.children.length,triangles}};
}

// Snap at <0.1% to stop asymptotic updates. Never rewrite a light's hue
// unless it crosses its actual state threshold; covers and mission timers are separate.
export function updateP9PumpDrive(rotors,progress,target,dt,reducedMotion=false){
 let next=progress+(target-progress)*Math.min(1,Math.max(0,dt)*.25);
 if(Math.abs(target-next)<.001)next=target;
 const band=next>.56?0:next>.16?1:2;
 for(const p of rotors){
  if(!reducedMotion&&next>0&&dt>0)p.cap.rotation.y+=next*14*dt;
  if(p.lastProgress!==next){
   p.indicator.scale.x=.44+next*1.83;
   p.indicator.position.x=-.205+.09*next;
   p.lastProgress=next;
  }
  if(p.lastBand!==band){
   p.indicator.material.color.setHex([0x7adac0,0xf9bd68,0xbe7b5d][band]);
   p.lastBand=band;
  }
 }
 return next;
}
