import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
import {createContactShadows} from './contact-shadows.js';
import {SHADOW_REACH} from './shadow-reach-policy.js';

const CAPACITY=64;
export const nanoSalvagePieceCount=value=>1+[10,18,30,45].filter(limit=>value>limit).length;
export const NANO_SALVAGE_FORMS=Object.freeze(['cassette','cartouche','module']);
export function nanoSalvageForm(enemy){
 if(enemy.elite||['brute','bulwark','sentinel','boss'].includes(enemy.form))return 'module';
 if(['scuttler','probe','hunter','listener'].includes(enemy.form))return 'cartouche';
 return 'cassette';
}
function seedFor(d){
 let n=2166136261;
 const key=d.key??Math.round(d.x*64)+':'+Math.round(d.z*64)+':'+d.id;
 for(let i=0;i<key.length;i++)n=Math.imul(n^key.charCodeAt(i),16777619);
 return n>>>0;
}
export function nanoSalvageAppearance(d){
 const seed=seedFor(d);
 const form=NANO_SALVAGE_FORMS.includes(d.visualForm)?d.visualForm:
  d.form?nanoSalvageForm(d):NANO_SALVAGE_FORMS[(seed>>>13)%3];
 return {form,yaw:(seed%16384)/16384*Math.PI*2,
  scale:.9+((seed>>>16)&63)/320,wear:.84+((seed>>>22)&127)/790};
}

function build(T,form){
 const pieces=[],color=new T.Color();
 function part(g,paint,x,y,z,rx=0,ry=0,rz=0){
  if(g.index){const expanded=g.toNonIndexed();g.dispose();g=expanded;}
  g.deleteAttribute('uv');
  g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z);
  color.setHex(paint);
  const p=g.attributes.position,a=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){
   // Low contrast mottled oxidation, plus grazing edges picked out by bevels.
   const wear=.86+.14*(.5+.5*Math.sin(132*p.getX(i)+194*p.getZ(i)+247*p.getY(i)));
   a[i*3]=color.r*wear;a[i*3+1]=color.g*wear;a[i*3+2]=color.b*wear;
  }
  g.setAttribute('color',new T.BufferAttribute(a,3));pieces.push(g);
 }
 function plate(points,base,depth,bevel,paint,x=0,z=0){
  const shape=new T.Shape(points.map(([a,b])=>new T.Vector2(a,-b)));
  const g=new T.ExtrudeGeometry(shape,{depth,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1,steps:1});
  g.computeVertexNormals();part(g,paint,x,base,z,-Math.PI/2);
 }
 const chamfer=(w,d,c)=>[[-w+c,-d],[w-c,-d],[w,-d+c],[w,d-c],[w-c,d],[-w+c,d],[-w,d-c],[-w,-d+c]];
 const box=(w,h,d,x,y,z,c)=>part(new T.BoxGeometry(w,h,d),c,x,y,z);
 const bolt=(x,y,z)=>{part(new T.CylinderGeometry(.008,.009,.006,6),0xadb3ad,x,y,z);box(.009,.0015,.002,x,y+.003,z,0x293336);};
 const line=(w,x,y,z,c=0xa49768)=>box(w,.0015,.003,x,y,z,c);
 let indicator;
 if(form==='cartouche'){
  // Cylindrical field reservoir with flat shoes, screwed straps and a recessed valve.
  for(const z of [-.128,.128]){
   plate(chamfer(.068,.034,.014),.005,.014,.004,0x38464c,0,z);
   part(new T.CylinderGeometry(.061,.061,.041,12),0x37484e,0,.079,z,Math.PI/2);
   part(new T.CylinderGeometry(.048,.048,.009,12),0xa2a89a,0,.079,z*1.17,Math.PI/2);
   for(const x of [-.053,.053])bolt(x,.022,z);
  }
  part(new T.CylinderGeometry(.053,.053,.233,12),0x75837b,0,.078,0,Math.PI/2);
  part(new T.CylinderGeometry(.024,.024,.021,8),0x887a56,0,.079,.153,Math.PI/2);
  part(new T.CylinderGeometry(.013,.013,.024,8),0x293335,0,.079,.166,Math.PI/2);
  plate(chamfer(.032,.086,.013),.127,.009,.003,0x273b3c);
  for(const x of [-.022,.022])box(.004,.003,.121,x,.140,0,0x708881);
  line(.026,0,.14,-.059);line(.019,0,.14,.059);
  indicator=[0,.142,0,.68,1,1.35];
 }else if(form==='module'){
  // Heavy generator block with offset ceramic armor, cast fins and copper contacts.
  const skirt=[[-.21,-.063],[-.153,-.121],[.16,-.121],[.202,-.079],[.214,.066],[.143,.119],[-.16,.119],[-.211,.061]];
  plate(skirt,.008,.026,.007,0x41494b);plate(chamfer(.168,.102,.027),.038,.073,.008,0x495053);
  for(const z of [-.065,-.043,-.021,0,.021,.043,.065]){
   part(new T.BoxGeometry(.061,.020,.011),0x73706a,-.161,.094,z,0,0,-.17);
   part(new T.BoxGeometry(.061,.020,.011),0x73706a,.161,.094,z,0,0,.17);
  }
  for(const x of [-.073,.073])plate(chamfer(.063,.092,.022),.115,.02,.004,0xaaa18b,x);
  plate(chamfer(.024,.071,.009),.110,.015,.003,0x232e31);
  for(const x of [-.087,-.044,.045,.086]){
   box(.026,.034,.019,x,.065,.115,0x2d3636);
   box(.017,.017,.024,x,.067,.122,0xa37c45);
  }
  for(const x of [-.128,.128])for(const z of [-.067,.067])bolt(x,.138,z);
  line(.031,-.059,.141,-.052,0x544d42);line(.035,-.059,.141,-.041,0xc3b794);
  indicator=[0,.129,0,.82,1,1.15];
 }else if(form==='cell'){
  // Small loose ceramic cell with a plated socket and impressed dust stripes.
  part(new T.CylinderGeometry(.025,.025,.089,8),0x6a8a82,0,.026,0,Math.PI/2);
  for(const z of [-.043,.043]){
   part(new T.CylinderGeometry(.027,.027,.014,8),0xa48b60,0,.028,z,Math.PI/2);
   part(new T.CylinderGeometry(.012,.012,.008,8),0x353d40,0,.029,z*1.23,Math.PI/2);
  }
  box(.030,.003,.035,0,.051,-.002,0xb5c3a0);
  for(const x of [-.008,0,.008])box(.0025,.0015,.018,x,.053,-.002,0x405257);
 }else{
  // Flat removable controller board, a torn corner and a real edge connector.
  plate([[-.194,-.085],[-.153,-.113],[.145,-.113],[.177,-.081],[.177,.069],[.131,.109],[-.115,.109],[-.126,.076],[-.17,.063],[-.193,.016]],.006,.022,.005,0x626963);
  plate(chamfer(.151,.076,.018),.028,.012,.003,0x31534a,-.008,-.004);
  for(const z of [-.044,0,.044]){
   box(.065,.017,.026,-.083,.05,z,0x42494a);
   for(const x of [-.118,-.048])box(.013,.008,.025,x,.047,z,0x8d8270);
  }
  for(let i=0;i<7;i++)box(.026,.003,.012,.164,.035,-.059+i*.018,0xa78a51);
  plate(chamfer(.047,.065,.014),.045,.009,.005,0x778783,.065);
  box(.028,.004,.087,.07,.061,0,0x222d30);
  for(const x of [-.128,.131])for(const z of [-.071,.068])bolt(x,.043,z);
  line(.029,.069,.061,-.053,0xc1b595);
  indicator=[.07,.064,0,.75,1,1];
 }
 const geo=mergeGeometries(pieces);
 for(const g of pieces)g.dispose();
 return {geo,indicator};
}

export function createNanoSalvageArt(T,parent,{dropScale=1}={}){
 const hull=new T.MeshStandardMaterial({vertexColors:true,metalness:.40,roughness:.6});
 const status=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false});
 const setup=(geo,mat,name,capacity=CAPACITY)=>{
  const mesh=new T.InstancedMesh(geo,mat,capacity);
  mesh.name=name;mesh.count=0;mesh.frustumCulled=false;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);parent.add(mesh);return mesh;
 };
 const models=Object.fromEntries(NANO_SALVAGE_FORMS.map(form=>{
  const {geo,indicator}=build(T,form);
  return [form,{mesh:setup(geo,hull,'Nano '+form),indicator}];
 }));
 // It is a status strip built into the object, not a floating rarity marker.
 const leds=setup(new T.BoxGeometry(.020,.004,.058),status,'Nanos · voyants de récupération');
 const cells=setup(build(T,'cell').geo,hull,'Nanos · cellules séparées',CAPACITY*4);
 const bodies=Object.values(models).map(v=>v.mesh),meshes=[...bodies,leds,cells];
 const contact=createContactShadows(T,parent,CAPACITY,{name:'Nanos · ombres de contact',opacity:.8});
 const dummy=new T.Object3D(),led=new T.Object3D(),tint=new T.Color(),light=new T.Color();
 const poses=Array.from({length:CAPACITY},()=>({})),shadows=[];
 const running=new WeakMap();
 const shades={cassette:0x84e8c1,cartouche:0x95dce5,module:0xffc888};
 const footprint={cassette:[.44,.27],cartouche:[.18,.40],module:[.49,.29]};
 const clear=()=>{for(const mesh of meshes)mesh.count=0;contact.clear();};
 return {
  update(drops,time,player){
   clear();shadows.length=0;
   for(let i=0;i<Math.min(drops.length,CAPACITY);i++){
    const d=drops[i];let state=running.get(d);
    if(!state){
     state={...nanoSalvageAppearance(d),pieces:nanoSalvagePieceCount(d.value),landAt:-Infinity,wasAir:d.landed===false};
     running.set(d,state);
    }
    const {form,yaw,wear}=state,model=models[form],air=d.landed===false,k=state.scale*dropScale;
    // Keep canonical falling height. N1 preview adds only a short visual drop before its existing pickup delay.
    let lift=0,tip=0;
    if(air){state.wasAir=true;tip=.6*Math.sin(time*8+yaw);}
    else if(Number.isFinite(d.visualSpawnAt)){
     const u=Math.max(0,Math.min(1,(time-d.visualSpawnAt)/.32));
     lift=u<.56?.17*(1-(u/.56)**2):.035*Math.sin((u-.56)/.44*Math.PI);
     tip=.56*(1-u)*Math.cos(6*u);
    }else{
     if(state.wasAir){state.landAt=time;state.wasAir=false;}
     const a=Math.max(0,Math.min(1,(time-state.landAt)/.16));
     lift=.028*Math.sin(Math.PI*a);tip=.16*(1-a)*Math.sin(7*a);
    }
    dummy.position.set(d.x,d.y+lift+(air?.09:0)+Math.abs(tip)*.16*k,d.z);
    dummy.rotation.set(tip,yaw,tip*.20,'YXZ');dummy.scale.setScalar(k);dummy.updateMatrix();
    const mesh=model.mesh,idx=mesh.count++;
    mesh.setMatrixAt(idx,dummy.matrix);mesh.setColorAt(idx,tint.setRGB(wear,wear,wear*.98));
    const [x,y,z,sx,sy,sz]=model.indicator;
    led.position.set(x,y,z);led.scale.set(sx,sy,sz);led.updateMatrix();led.matrix.premultiply(dummy.matrix);
    leds.setMatrixAt(i,led.matrix);
    leds.setColorAt(i,light.setHex(shades[form]).multiplyScalar(.60+.20*(.5+.5*Math.sin(time*3+yaw))));
    leds.count++;
    for(let j=1;j<state.pieces;j++){
     const a=yaw+(j-1)*Math.PI*.49+.45*Math.sin(j*2.7+yaw),r=(.214+j*.012)*k;
     // Small cells spread a little farther as the parent settles, then stay still.
     const spread=1-Math.min(.12,lift)*3;
     dummy.position.set(d.x+Math.sin(a)*r*spread,d.y+lift*(.85+j*.035)+(air?.09:0)+Math.abs(tip)*.08,d.z+Math.cos(a)*r*spread);
     dummy.rotation.set(tip*.8,a+.57*j,0,'YXZ');dummy.scale.setScalar(k*(.87+.063*j));dummy.updateMatrix();
     cells.setMatrixAt(cells.count,dummy.matrix);
     cells.setColorAt(cells.count++,tint.setRGB(wear,.94*wear,.91*wear));
    }
    if(!air&&lift<.07&&(!player||Math.hypot(d.x-player.x,d.y-(player.elevation||0),d.z-player.z)<SHADOW_REACH)){
     const [w,b]=footprint[form],p=poses[shadows.length];
     Object.assign(p,{x:d.x,y:d.y+.007,z:d.z,w:w*k,d:b*k,yaw});shadows.push(p);
    }
   }
   for(const mesh of meshes)if(mesh.count){
    mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;
   }
   contact.update(shadows);
  },
  count:()=>leds.count+cells.count,
  draws:()=>bodies.filter(mesh=>mesh.count).length+(leds.count>0?1:0)+(cells.count>0?1:0)+(contact.mesh.count>0?1:0),
  dispose(){contact.dispose();for(const mesh of meshes){mesh.dispose();mesh.geometry.dispose();mesh.removeFromParent();}hull.dispose();status.dispose();}
 };
}
