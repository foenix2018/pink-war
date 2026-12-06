import {Assembly,bevelBox,limb,matrix} from './geo.js';
import {createPatrolFleet,animatePatrolRotors} from './patrol-fleet.js';

const GATE=Object.freeze({x:58,y:12,z:-85,width:9.6,height:6.4,travel:6.8});
const spans=Object.freeze([[40,56],[60,80]]);
const soft=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t);};
const solid=(id,x,z,y,w,d,h,kind='acier citadelle')=>({id,x,z,y,hx:w*.5,hz:d*.5,height:h,kind,navPad:.08});

// The load-bearing roadway stays level. Only its flanks and the undercroft fall away.
export function m19ThresholdRavine(x,z,baseHeight){
 const nearX=soft((x-34)/10)*soft((84-x)/10);
 const flank=Math.abs(z+85);
 const drop=soft((flank-7.15)/10)*soft((35-flank)/10);
 return baseHeight-24*nearX*drop;
}

export function m19ThresholdColliders({unlocked=false}={}){
 const {x,y,z,width,height}=GATE,solids=[];
 for(const q of [-1,1]){
  solids.push(solid('m19-threshold-jamb-'+q,x,z+q*5.93,y,4.24,2.18,13.8));
  for(const [i,[a,b]] of spans.entries()){
   solids.push(solid('m19-threshold-rail-'+q+'-'+i,(a+b)*.5,z+q*6.86,y,b-a,.24,1.49,'garde-corps'));
  }
  solids.push(solid('m19-production-assembly-'+q,q<0?93.6:116.4,q<0?-89.6:-80.4,y,.73,.88,3.55));
 }
 solids.push(solid('m19-threshold-linteau',x,z,y+6.85,3.8,14,7.05));
 // Clearance and floor contact match the visible leaves.
 if(!unlocked)solids.push(solid('m19-threshold-door',x,z,y,1.26,width,height,'porte blindée'));
 return solids;
}

export function addM19Threshold({T,root,L,box,beam,inst,mats,compact=false,light=()=>{}}){
 const supported=[...m19ThresholdColliders({unlocked:true})];
 const group=new T.Group();group.name='M19 · Chaîne synthétique et seuil du canal';root.add(group);
 const counted=new Set(),owned=new Set();
 const place=(name,parent=group)=>{const g=new T.Group();g.name=name;parent.add(g);return g;};
 const add=(a,g,key,p,rot=[0,0,0])=>{a.add(g,mats[key],p?matrix(p,rot):null,false);g.dispose();};
 const trim=(a,key,s,p,rot=[0,0,0])=>add(a,bevelBox(...s,.04,1),key,p,rot);
 const shaft=(a,key,p,q,r)=>add(a,limb(p,q,r,r,compact?6:9),key);
 const ring=(a,key,r,s,p,rot=[Math.PI/2,0,0])=>add(a,new T.TorusGeometry(r,s,compact?4:6,compact?10:16),key,p,rot);
 const build=(a,parent)=>{for(const m of a.build(parent)){counted.add(m.geometry);m.receiveShadow=true;}for(const q of a.items)q.geometry.dispose();a.items.length=0;};
 const {x:gx,y:gy,z:gz,width:gw,height:gh,travel}=GATE;

 // Robotic rail approaches: static grips and protection skirts on the sides of the canonical core.
 const lineX=[92,118],coreZ=-85;
 const workCells=[];
 const drones=createPatrolFleet(T,mats,{compact,count:2});
 for(const [i,x] of lineX.entries()){
  const side=Math.sign(x-105),inner=x-side*1.6;
  for(const z of [-92,-77]){
   box(x,12.033,z,5.02,.06,5.2,'grate');
   box(x,12.067,z,4.64,.026,4.81,'dark');
   for(const q of [-1,1]){
    box(x+q*2.35,12.089,z,.085,.034,4.78,'yellowPaint');
    for(let n=0;n<5;n++)box(x+q*2.35,12.109,z-1.83+n*.91,.091,.022,.28,'rubber');
    beam([x+q*2.20,12.38,z+2.09],[x+q*2.20,17.78,z+2.09],.18,'steel');
    beam([x+q*2.20,16.05,z+2.09],[x+q*2.20,17.68,z+.56],.13,'dark');
   }
   box(x,17.76,z+2.1,4.63,.32,.5,'steel');
   box(x,17.56,z+2.1,3.6,.035,.126,'warm');
  }
  for(const q of [-1,1]){
   const xx=x+q*1.8;
   box(xx,19.1,coreZ,.185,.48,17.25,'dark');
   box(xx,18.93,coreZ,.34,.08,17.25,'steel');
   box(xx,19.30,coreZ,.42,.09,17.25,'steel');
   beam([xx,19.6,coreZ-7.9],[xx,19.6,coreZ+7.9],.12,'copper','cyl');
   for(const zz of [coreZ-8,coreZ,coreZ+8]){
    box(xx,21.5,zz,.175,4.28,.22,'steel');
    box(xx,23.61,zz,.58,.11,.44,'dark');
    box(xx,19.43,zz,.55,.09,.38,'steel');
   }
  }
  // Carrier runs on the core's overhead rails. The drain connection is the visual drive side.
  const carrier=place('ORDRE / chariot porte-châssis '+i);
  const carriage=new Assembly();
  trim(carriage,'dark',[3.98,.22,.67],[0,0,0]);
  for(const q of [-1,1]){
   ring(carriage,'steel',.185,.06,[q*1.70,.037,0],[0,Math.PI/2,0]);
   shaft(carriage,'steel',[q*1.45,-.04,0],[q*.56,-.88,0],.085);
   shaft(carriage,'dark',[q*.56,-.88,0],[q*.69,-1.34,.10],.073);
   trim(carriage,'steel',[.23,.16,.29],[q*.70,-1.34,.10]);
  }
  build(carriage,carrier);
  const unit=drones[i];
  const optics=mats.red.clone();
  optics.color.setHex(0x301629);optics.emissiveIntensity=0;owned.add(optics);
  unit.traverse(node=>{if(node.material===mats.red)node.material=optics;if(node.geometry)counted.add(node.geometry);});
  unit.name='ORDRE / châssis de patrouille sur le rail '+i;
  unit.position.set(0,-1.43,.03);carrier.add(unit);
  const welder=place('ORDRE / bras d’assemblage '+i);
  welder.position.set(inner,15.2,coreZ+(i?4.6:-4.6));welder.rotation.y=side*Math.PI/2;
  const foot=new Assembly(),shoulder=place('Pivot de soudure',welder),elbow=place('Coude de soudure',shoulder);
  trim(foot,'dark',[.61,.3,.64],[0,-.18,0]);ring(foot,'steel',.34,.10,[0,.02,0]);build(foot,welder);
  const arm=new Assembly();
  shaft(arm,'dark',[0,0,0],[0,1.05,0],.17);
  shaft(arm,'steel',[.14,.18,0],[.15,.88,0],.059);
  ring(arm,'steel',.20,.065,[0,1.05,0],[0,Math.PI/2,0]);
  build(arm,shoulder);elbow.position.y=1.05;
  const tool=new Assembly();
  shaft(tool,'steel',[0,0,0],[0,.85,0],.105);
  shaft(tool,'copper',[0,.83,0],[.08,1.15,.045],.065);
  trim(tool,'warm',[.093,.16,.095],[.08,1.15,.045]);build(tool,elbow);
  // Foot and rear of weld assembly separated from central route by the established side bays.
  box(inner,13.55,welder.position.z,.44,3.1,.55,'steel');
  box(inner,12.18,welder.position.z,.73,.22,.88,'dark');
  workCells.push({i,x,carrier,unit,optics,shoulder,elbow});
  light(x,16.9,coreZ+(i?4.4:-4.4),0xffa766,13,9);
 }

 // Exposed deck treatment, underside braces, and two continuously grounded towers.
 for(const q of [-1,1]){
  const z=gz+q*5.42;
  box(59.5,gy+.06,z,41,.10,.95,'grate');
  box(59.5,gy+.14,z+q*.5,41,.04,.055,'yellowPaint');
  beam([39,gy-1.2,z],[80,gy-1.2,z],.41,'dark');
  for(let p=40;p<=80;p+=4)for(const yy of [gy+.42,gy+1.12]){
   box(p,yy,z+q*1.44,.17,.77,.20,'dark');
   if(p+4<=80&&!((p>=54)&&(p<=59)))beam([p,yy+.31,z+q*1.44],[p+4,yy+.31,z+q*1.44],.091,'steel');
  }
  for(const x of [44,71]){
   const xx=x+q*.23,footY=L.groundSample(xx,gz+q*12.3)-.22;
   beam([xx,footY,gz+q*12.3],[x,gy-1.28,z],1.7,'concrete');
   box(xx,footY+.28,gz+q*12.3,3.72,.92,3.26,'concrete');
   beam([x-3.54,gy-1.03,z],[xx,footY+3.3,gz+q*11.1],.435,'dark');
   beam([x+3.18,gy-1.08,z],[xx,footY+3.3,gz+q*11.1],.435,'dark');
  }
  // Armoured gate jamb; taper fan outward from the battered hinge face.
  const knee=gz+q*5.93,base=gz+q*7.0;
  box(gx,gy+6.90,knee,4.24,13.8,2.18,'dark');
  box(gx,gy+.43,knee,4.34,.86,2.14,'steel');
  for(const dx of [-1.57,1.57]){
   beam([gx+dx,gy+.85,base],[gx+dx,gy+10.54,knee],.45,'steel');
   beam([gx+dx,gy+10.54,knee],[gx+dx,gy+15.2,gz+q*3.48],.32,'dark');
   beam([gx+dx,gy+1.2,gz+q*4.85],[gx+dx,gy+8.23,gz+q*4.85],.132,'pink');
   box(gx+dx,gy+3.93,gz+q*4.76,.295,1.25,.25,'rubber');
  }
  for(let i=0;i<6;i++)box(gx+2.17,gy+2.3+i*1.48,knee,.10,.53,1.6,i%2===0?'dark':'steel');
  const source=light(gx+.13,gy+6.54,gz+q*4.65,0xff207c,19,17);
  if(source)workCells[iFor(q)].gateLight=source;
 }
 box(gx,gy+10.37,gz,3.80,7.04,14.0,'dark');
 box(gx+1.93,gy+7.05,gz,.172,.31,13.3,'steel');
 box(gx-1.93,gy+7.05,gz,.172,.31,13.3,'steel');
 box(gx,gy+13.94,gz,2.4,.51,8.35,'steel');
 for(const q of [-1,1])for(const dx of [-1.73,1.73]){
  const path=[[gx+dx,gy+2.6,gz+q*7.47],[gx+dx,gy+10.9,gz+q*7.47],[gx+dx,gy+15.44,gz+q*2.24]];
  for(let k=1;k<path.length;k++){beam(path[k-1],path[k],.38,'dark','cyl');beam(path[k-1].map((v,j)=>v+(j===0?.12:0)),path[k].map((v,j)=>v+(j===0?.12:0)),.068,'violet','cyl');}
 }
 // Native physics gate has two actual locations. The leaf climbs into the housing.
 const leaves=place('ORDRE / porte levante du dernier seuil');
 leaves.position.set(gx,gy,gz);
 const plating=new Assembly();
 trim(plating,'dark',[1.26,gh,gw],[0,gh*.5,0]);
 for(const q of [-1,1]){
  trim(plating,'steel',[.36,5.74,4.62],[q*.63,3.16,0],[0,0,q*.022]);
  for(const s of [-1,1]){
   shaft(plating,'steel',[q*.67,.63,s*4.2],[q*.67,3.2,s*1.32],.143);
   shaft(plating,'steel',[q*.67,3.2,s*1.32],[q*.67,5.9,s*4.2],.143);
   for(let j=0;j<4;j++)trim(plating,'rubber',[.052,.32,.78],[q*.844,1.23+j*1.25,s*3.48]);
  }
  trim(plating,'yellowPaint',[.085,.102,9.28],[q*.69,.47,0]);
 }
 build(plating,leaves);
 const screenMat=new T.MeshBasicMaterial({color:0xff2b8a,transparent:true,opacity:.22,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending});
 owned.add(screenMat);
 const barrier=new T.Mesh(new T.PlaneGeometry(gw,gh),screenMat);
 barrier.name='ORDRE / voile énergétique du seuil';barrier.rotation.y=Math.PI/2;barrier.position.set(gx+.92,gy+gh*.5,gz);group.add(barrier);counted.add(barrier.geometry);
 const lines=new T.BufferGeometry(),segs=compact?10:18,pos=new Float32Array(segs*6);
 lines.setAttribute('position',new T.BufferAttribute(pos,3));
 const lineMat=new T.LineBasicMaterial({color:0xffa956,transparent:true,opacity:.78,blending:T.AdditiveBlending,depthWrite:false}),sparkLines=new T.LineSegments(lines,lineMat);
 sparkLines.name='ORDRE / étincelles de soudure';sparkLines.frustumCulled=false;group.add(sparkLines);counted.add(lines);owned.add(lineMat);
 const electricGeo=new T.BufferGeometry(),arc=new Float32Array(10*6);
 electricGeo.setAttribute('position',new T.BufferAttribute(arc,3));
 const electricMat=new T.LineBasicMaterial({color:0xff7ac9,linewidth:1,transparent:true,opacity:.84,depthWrite:false,blending:T.AdditiveBlending});
 const arcLine=new T.LineSegments(electricGeo,electricMat);
 arcLine.frustumCulled=false;arcLine.name='ORDRE / arc de champ du seuil';group.add(arcLine);counted.add(electricGeo);owned.add(electricMat);
 let lit=false,opened=false,current=0,lookups=0,hydrated=false;
 function iFor(q){return q===-1?0:1;}
 function markDone(id,on){
  if(id==='s7-0')lit=!!on;
  if(id==='s7-2'){
   opened=!!on;
   // Checkpoint hydration calls markDone before the first frame; restore the
   // settled mechanism immediately when returning through the save point.
   if(!hydrated)current=opened?1:0;
  }
 }
 function update(t,dt=1/60){
  hydrated=true;
  const step=Math.min(1,Math.max(0,(Number(dt)||0)*.62));
  current=Math.max(0,Math.min(1,current+(opened?step:-step)));
  const opening=soft(current);
  leaves.position.y=gy+travel*opening;
  barrier.visible=arcLine.visible=opening<.998;
  const voltage=(1-opening),pulse=.75+.25*Math.sin(t*7.4);
  screenMat.opacity=.24*voltage*pulse;
  electricMat.opacity=.79*voltage*pulse;
  for(let j=0;j<10;j++){
   const f=n=>[gx+.96+Math.sin(n*2.7+t*14)*.047,gy+n*.64,gz+Math.sin(t*9.3+n*1.2)*(n%3===0?1.95:.65)+Math.sin(t*.8)*2.1];
   arc.set([...f(j),...f(j+1)],j*6);
  }
  electricGeo.attributes.position.needsUpdate=true;
  workCells.forEach(c=>{
   const live=lit&&!opened,phase=(Math.sin(t*.64+c.i*1.71)+1)*.5,lead=live?phase:.12;
   c.carrier.position.set(c.x,18.85,coreZ-4.9+lead*9.8);
   c.shoulder.rotation.z=live?-.40-.27*Math.sin(t*1.77+c.i):-.64;
   c.elbow.rotation.z=live?.31+.37*Math.sin(t*1.77+c.i):.61;
   c.optics.emissiveIntensity=live?(.56+soft(phase)*1.6):0;
   c.optics.color.setHex(live?0xd15878:0x301629);
   animatePatrolRotors(c.unit,live?t*.24:0);
   if(c.gateLight)c.gateLight.intensity=18*voltage*pulse;
  });
  const hot=lit&&!opened;
  sparkLines.visible=hot;
  if(hot)for(let i=0;i<segs;i++){
   const side=i%2,n=.5+.5*Math.sin(i*9.82),k=(t*(2.5+n)+i*.178)%1;
   const prow=workCells[side].elbow;
   const p=prow.localToWorld(new T.Vector3(.08,1.17,.045));
   const vx=Math.cos(i*1.71),vz=Math.sin(i*1.32),x=p.x+k*vx*.93,y=p.y-k*k*1.38,z=p.z+k*vz*.72;
   pos.set([x,y,z,x+vx*.102,y-.08,z+vz*.089],i*6);
  }
  lines.attributes.position.needsUpdate=hot;
  lookups++;
 }
 update(0,0);hydrated=false;
 return {
  update,markDone,colliders:m19ThresholdColliders,
  stats:()=>({productionCells:2,overheadCarriers:2,canonicalPatrolChassis:drones.length,movingDoor:true,roadwayCrossing:true,gateState:opened?'open':'locked',doorTravel:leaves.position.y-gy,blueprintColliders:supported.length,updateCount:lookups}),
  dispose(){group.removeFromParent();for(const g of counted)g.dispose();for(const m of owned)m.dispose();}
 };
}
