import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
// Local, diegetic atmosphere for the existing timeline. No world screen
// flash, real systems simulation, or new interaction.
const STEAM={x:-11.72,y:.91,z:-48.42};
const RELAY={x:11.35,y:1.04,z:-51.27};
const clamp=n=>Math.min(1,Math.max(0,n));
const interval=(t,a,b)=>clamp((t-a)/(b-a));
const ease=t=>t*t*(3-2*t);
export function vesperUtilityCue(index,t,frame,{reduced=false}={}){
 const fallout=index===2||index===3;
 if(!fallout)return {steam:0,embers:0,phase:0,quiet:true};
 const severity=index===2?ease(interval(frame.worldCut,.25,.79)):1;
 const inlet=index===2?1:1-.63*ease(interval(t,7.4,11.8));
 // Two isolated episodes from a single failing service enclosure.
 const pulses=index===2?[5.18,6.12,8.52]:[.93,2.95];
 const burst=reduced?0:Math.max(0,...pulses.map(s=>{const d=t-s;return d>=0&&d<.35?1-d/.35:0;}));
 return {steam:severity*inlet*(reduced?.53:1),embers:burst*severity,phase:reduced?0:t,quiet:reduced};
}
export function createVesperUtilities(T,root,{compact=false}={}){
 const group=new T.Group();group.name='Vesper / bouches de service après coupure';root.add(group);
 const M={
  metal:new T.MeshStandardMaterial({color:0x9aa9aa,metalness:.48,roughness:.52}),
  black:new T.MeshStandardMaterial({color:0x242d34,roughness:.72,metalness:.22}),
  bolt:new T.MeshStandardMaterial({color:0x52646c,roughness:.55,metalness:.46}),
  yellow:new T.MeshStandardMaterial({color:0xbb8041,roughness:.68,metalness:.18})
 };
 const meshes=[],o=new T.Object3D();
 const add=(g,m,pos,rot)=>{const a=new T.Mesh(g,m);a.position.set(...pos);if(rot)a.rotation.set(...rot);a.name='Vesper / pièce de maintenance';meshes.push(a);group.add(a);return a;};
 function panel(w,h,d,bevel){
  const c=Math.min(w,h)*.15, p=new T.Shape();
  for(const [i,[x,y]] of [[-w/2+c,-h/2],[w/2-c,-h/2],[w/2,-h/2+c],[w/2,h/2-c],[w/2-c,h/2],[-w/2+c,h/2],[-w/2,h/2-c],[-w/2,-h/2+c]].entries())if(i)p.lineTo(x,y);else p.moveTo(x,y);
  p.closePath();const g=new T.ExtrudeGeometry(p,{depth:d,steps:1,bevelEnabled:true,bevelSegments:1,bevelSize:bevel,bevelThickness:bevel});g.translate(0,0,-d/2);return g;
 }
 // Left: flared effluent sleeve, circular recessed throat and actual grille.
 const vx=STEAM.x,vz=STEAM.z;
 add(panel(.83,.82,.39,.042),M.metal,[vx,.42,vz]);
 add(panel(.99,.16,.51,.025),M.bolt,[vx,.115,vz]);
 const segments=compact?10:16,turn=[Math.PI/2,0,0],faceZ=vz+.245;
 add(new T.CylinderGeometry(.31,.43,.12,segments,1,true),M.bolt,[vx,.534,faceZ+.018],turn);
 add(new T.CircleGeometry(.301,segments),M.black,[vx,.534,faceZ+.015]);
 add(new T.TorusGeometry(.343,.035,5,segments),M.metal,[vx,.534,faceZ+.085]);
 for(let j=0;j<4;j++){
  const y=.534+(j-1.5)*.11;add(panel(.48-.08*Math.abs(j-1.5),.035,.035,.005),M.bolt,[vx,y,faceZ+.08]);
 }
 add(new T.CylinderGeometry(.20,.29,.19,segments,1,true),M.bolt,[vx,.87,vz]); 
 add(new T.CircleGeometry(.193,segments).rotateX(-Math.PI/2),M.black,[vx,.951,vz]);
 add(new T.TorusGeometry(.215,.027,5,segments).rotateX(-Math.PI/2),M.metal,[vx,.96,vz]);

 // Right: chamfered street pylon with folded inset door and two conduit
 // covers. Sparks start at the upper joint of the inset door only.
 const rx=RELAY.x,rz=RELAY.z-.20;
 add(panel(.66,1.28,.39,.039),M.metal,[rx,.72,rz]);
 add(panel(.80,.19,.53,.024),M.bolt,[rx,.13,rz]);
 add(panel(.50,.83,.07,.015),M.black,[rx,.74,rz+.22]);
 add(panel(.37,.26,.04,.019),M.bolt,[rx,1.001,rz+.26]);
 add(panel(.215,.055,.025,.008),M.yellow,[rx,1.04,rz+.28]);
 for(const x of [-.205,.205]){
  add(new T.CylinderGeometry(.033,.040,.082,6),M.bolt,[rx+x,.72,rz+.245],turn);
  add(new T.CylinderGeometry(.052,.057,.52,8),M.bolt,[rx+x,.32,rz-.16]);
 }
 for(const x of [-.065,.024,.112])add(panel(.034,.32,.034,.005),M.bolt,[rx+x,.61,rz+.27]);

 // Four static material groups replace the individual draw calls.
 const fixedParts=[], byMaterial=new Map();
 for(const a of meshes){
  a.updateMatrix();const g=(a.geometry.index?a.geometry.toNonIndexed():a.geometry.clone()).applyMatrix4(a.matrix);
  if(!byMaterial.has(a.material))byMaterial.set(a.material,[]);
  byMaterial.get(a.material).push(g);a.removeFromParent();a.geometry.dispose();
 }
 for(const [m,source] of byMaterial){
  const g=mergeGeometries(source);for(const s of source)s.dispose();
  if(!g)continue;
  const a=new T.Mesh(g,m);a.name='Vesper / bouches en groupes fixes';group.add(a);fixedParts.push(g);
 }
 meshes.length=0;
 // One soft billboard batch and one short-lived metallic particle batch.
 // The image is generated once; no external texture, lights, or shadow passes.
 const c=Object.assign(document.createElement('canvas'),{width:128,height:128}),ctx=c.getContext('2d');
 for(const [x,y,r,a] of [[61,65,56,.56],[44,56,40,.35],[80,48,35,.29],[73,79,31,.27]]){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(233,245,248,'+a+')');g.addColorStop(.59,'rgba(222,239,244,'+(a*.26)+')');g.addColorStop(1,'rgba(222,239,244,0)');
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const fog=new T.MeshBasicMaterial({map:tex,color:0xbbd8e6,transparent:true,opacity:.31,depthWrite:false,forceSinglePass:true});
 const fogGeo=new T.PlaneGeometry(1,1);
 const fogCount=compact?10:16,steam=new T.InstancedMesh(fogGeo,fog,fogCount);
 steam.name='Vesper / vapeur localisée';steam.frustumCulled=false;steam.renderOrder=10;group.add(steam);
 const glint=new T.MeshBasicMaterial({color:0xffae5f,transparent:true,opacity:.7,depthWrite:false,toneMapped:false});
 const sparkGeo=new T.BoxGeometry(1,1,1),sparkCount=compact?7:11;
 const sparks=new T.InstancedMesh(sparkGeo,glint,sparkCount);
 sparks.name='Vesper / étincelles de la borne';sparks.frustumCulled=false;sparks.renderOrder=9;group.add(sparks);
 const fixed=new T.Quaternion(),mixQ=new T.Quaternion(),range=new T.Vector3(),axis=new T.Vector3(0,1,0),roll=new T.Vector3(0,0,1);
 let stats={steam:0,sparks:0,bursts:0,draws:0};
 function update(index,seconds,frame,camera,{reduced=false}={}){
  const cue=vesperUtilityCue(index,seconds,frame,{reduced});
  steam.visible=cue.steam>.018;sparks.visible=cue.embers>.10;
  fog.opacity=.32*cue.steam;glint.opacity=.86*cue.embers;
  if(steam.visible){
   steam.count=reduced?4:fogCount;
   for(let j=0;j<steam.count;j++){
    const u=reduced?(j+.25)/4:((cue.phase*.33+(j+.53)/fogCount)%1);
    const v=Math.sin(u*Math.PI),s=.21+u*1.83;
    o.position.set(STEAM.x+.70*u+Math.sin(j*3.4+u*2)*.22*u,STEAM.y+.07+u*3.5,STEAM.z+.34*u+Math.cos(j*2.7)*.30*u);
    fixed.setFromAxisAngle(roll,j*1.89+u*.36);
    o.quaternion.copy(camera.quaternion).multiply(fixed);
    o.scale.set(s*v,s*1.31*v,1);o.updateMatrix();steam.setMatrixAt(j,o.matrix);
   }
   steam.instanceMatrix.needsUpdate=true;
  }
  if(sparks.visible){
   sparks.count=sparkCount;
   for(let j=0;j<sparkCount;j++){
    const u=(1-cue.embers)*(.58+j*.044),vx=Math.sin(j*3.6)*1.02,vy=.30+Math.sin(j*2.18)*.48,vz=.45+j%3*.28;
    o.position.set(RELAY.x+vx*u,RELAY.y+vy*u-.80*u*u,RELAY.z+.07+vz*u);
    range.set(vx,vy-1.6*u,vz).normalize();mixQ.setFromUnitVectors(axis,range);o.quaternion.copy(mixQ);
    o.scale.set(.026,.11+.016*(j%3),.026);o.updateMatrix();sparks.setMatrixAt(j,o.matrix);
   }
   sparks.instanceMatrix.needsUpdate=true;
  }
  stats={steam:steam.visible?steam.count:0,sparks:sparks.visible?sparks.count:0,bursts:Number(sparks.visible),draws:Number(steam.visible)+Number(sparks.visible)};
 }
 steam.visible=sparks.visible=false;
 return {update,stats:()=>({...stats,fixtures:2,fixtureDraws:fixedParts.length}),dispose(){group.removeFromParent();tex.dispose();fogGeo.dispose();sparkGeo.dispose();fog.dispose();glint.dispose();for(const m of Object.values(M))m.dispose();for(const g of fixedParts)g.dispose();}};
}
