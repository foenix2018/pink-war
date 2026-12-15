import {COMMAND_ROOF,commandShelterAt} from './m08-command-chamber.js?v=1';

const tau=Math.PI*2;
const sectors=24;
export function planSupervisionWallBays(){
 return Array.from({length:sectors},(_,i)=>({i,angle:i*tau/sectors}))
  .filter(p=>Math.sin(p.angle)<.77);
}
export const SUP_HD_TASK_LIGHTS=Object.freeze([[45.62,-74.7],[64.38,-74.7],[50.12,-80.9],[59.88,-80.9]].map(([x,z],i)=>Object.freeze({
 x,z,y:6.96,angle:.61,range:12.8,color:i%2?0xaac7e8:0xc9e7f1,intensity:128,
 aim:[i%2?x-1.42:x+1.42,1.44,z+.67]
})));

export function attachSupervisionMap(T,root,c,low){
 const p=[],colors=[];
 const azure=new T.Color(0x67d3f0),blue=new T.Color(0x468fca),mark=new T.Color(0xdca1f4);
 const line=(a,b,color)=>{p.push(...a,...b);colors.push(color.r,color.g,color.b,color.r,color.g,color.b);};
 const square=(x,y,z,w,d,color)=>{
  const P=[x-w/2,y,z-d/2],Q=[x+w/2,y,z-d/2],R=[x+w/2,y,z+d/2],S=[x-w/2,y,z+d/2];
  line(P,Q,color);line(Q,R,color);line(R,S,color);line(S,P,color);
 };
 const plot=[
  [-.52,-.30,.16,.18,.27],[-.47,.07,.17,.23,.26],[-.55,.37,.09,.19,.21],
  [-.18,-.34,.24,.14,.29],[-.19,.03,.24,.18,.39],[-.08,.38,.16,.12,.17],
  [.15,-.38,.22,.21,.23],[.16,-.05,.22,.17,.52],[.26,.17,.15,.15,.21],
  [.47,-.28,.19,.19,.28],[.49,.07,.17,.12,.33],[.38,.36,.19,.14,.18]
 ];
 for(const [i,[x,z,w,d,h]] of plot.entries()){
  if(low&&i%5===1)continue;
  const color=i===7?mark:i%3===0?azure:blue,y=.024;
  square(x,y,z,w,d,blue);square(x,y+h,z,w,d,color);
  for(const a of [-1,1])for(const b of [-1,1])line([x+a*w*.5,y,z+b*d*.5],[x+a*w*.5,y+h,z+b*d*.5],color);
  if(!low&&i%3===1)square(x,y+h*.54,z,w,d,color);
 }
 // Network links within the shallow projector cone, not floating navigational prompts.
 for(const path of [[0,3,6,9],[1,4,7,10],[2,5,8,11],[3,4,5],[6,7,8]]){
  for(let i=1;i<path.length;i++){
   const a=plot[path[i-1]],b=plot[path[i]];
   line([a[0],.042,a[1]],[b[0],.042,b[1]],azure);
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeBoundingSphere();
 const m=new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.73,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
 const map=new T.LineSegments(g,m);map.position.set(c.x,2.29,c.z);map.name='JANUS / carte projetée dans le cône';
 map.visible=false;map.renderOrder=3;map.userData.noWorldShadow=true;root.add(map);
 let active=false;
 return {update(time,zone){
  const next=zone==='supervision';
  if(active!==next){active=next;map.visible=active;}
  if(active)map.rotation.y=time*.145;
 },segments:p.length/6,
 dispose(){map.removeFromParent();g.dispose();m.dispose();}};
}

export function renderSupervisionHD({M,center,piece,quad,cylinder,floorRect,low}){
 const c=center,radius=14.26;
 const face=(material,a,r,y,w,h,d)=>piece(material,c.x+r*Math.cos(a),y,c.z+r*Math.sin(a),w,h,d,-a-Math.PI/2);
 // Seat the Blender projector, which stays visible in its original glass
 // cone, on a dark tapered steel pedestal inside the existing console island.
 cylinder(M.supHDGraphite,c.x,1.57,c.z,1.52,.62,{r2:1.04,segments:low?12:18});
 cylinder(M.supHDFrame,c.x,1.94,c.z,1.09,.21,{r2:1.23,segments:low?12:18});
 cylinder(M.supHDShell,c.x,2.09,c.z,1.27,.12,{segments:low?12:18});
 for(let i=0;i<8;i++){
  const t=(i+.5)*tau/8;
  face(M.supHDFrame,t,1.38,1.39,.14,.20,.10);
  face(M.supHDSignal,t,1.265,2.09,.17,.019,.032);
 }
 let consoleCassetteCount=0;
 const arc=(m,a,b,r,y,h)=>{
  const A=[c.x+Math.cos(a)*r,y,c.z+Math.sin(a)*r],B=[c.x+Math.cos(b)*r,y,c.z+Math.sin(b)*r];
  quad(m,A,[0,h,0],B.map((v,i)=>v-A[i]));
 };
 for(let i=0;i<24;i++){
  const a=i*tau/24,b=a+tau/24,mid=(a+b)*.5;
  // A 25 mm projection from the original drum is enough for the seam.
  // Leave the serial plaque on the south face entirely exposed.
  if(Math.sin(mid)>.966)continue;
  arc(i%5===0?M.supHDGraphite:M.supHDShell,a+.005,b-.005,4.527,.226,.854);
  arc(M.supHDFrame,a+.007,b-.007,4.541,.216,.043);
  arc(M.supHDFrame,a+.007,b-.007,4.541,1.052,.032);
  if(i%3===0){
   arc(M.supHDInset,a+.049,b-.049,4.551,.423,.247);
   for(let j=0;j<(low?3:5);j++)arc(M.supHDFrame,a+.066,b-.066,4.556,.466+j*(low?.054:.035),.010);
  }else if(i%3===1){
   arc(M.supHDInset,a+.061,b-.063,4.551,.797,.121);
   arc(M.supHDSignal,mid-.022,mid+.022,4.555,.853,.018);
  }
  consoleCassetteCount++;
 }
 let bays=0;
 for(const {i,angle:a} of planSupervisionWallBays()){
  // Lower magazines under the existing screen row. The glass, content,
  // openings and currently playable walkways remain untouched.
  face(M.supHDGraphite,a,radius+.03,.17,3.54,1.74,.22);
  face(i%5===0?M.supHDGraphite:M.supHDShell,a,radius-.10,.31,3.27,1.43,.053);
  face(M.supHDFrame,a,radius-.145,1.77,3.33,.047,.061);
  for(const sign of [-1,1]){
   const b=a+sign*.106;
   face(M.supHDFrame,b,radius-.116,.287,.072,1.51,.060);
   if(i%3===0)face(M.supHDSignal,b,radius-.171,1.584,.056,.098,.019);
  }
  if(i%3===0){
   face(M.supHDInset,a,radius-.139,.465,1.28,.403,.039);
   for(let j=0;j<(low?4:6);j++)face(M.supHDFrame,a,radius-.178,.509+j*(low?.063:.045),1.11,.018,.024);
  }
  bays++;
 }
 // Hangers attach to the underside of the actual disc, with well lights
 // directed towards the consoles rather than the screens or the sky.
 const roof=COMMAND_ROOF.y;
 let lamps=0;
 for(const p of SUP_HD_TASK_LIGHTS){
  const {x,y,z}=p;
  if(commandShelterAt(x,z)===-Infinity)continue;
  for(const s of [-1,1]){
   piece(M.supHDFrame,x+s*.59,y+.15,z,.084,roof-y-.16,.091);
   piece(M.supHDFrame,x+s*.59,roof-.054,z,.20,.05,.22);
  }
  piece(M.supHDGraphite,x,y+.033,z,1.85,.158,.437);
  piece(M.supHDFrame,x,y-.016,z,1.88,.059,.461);
  piece(M.coolOpal,x,y-.033,z,1.60,.021,.229);
  lamps++;
 }
 // Three technical floor lids by the far side of the control island, away
 // from both mission documents at z = -70.
 for(const x of [49.8,55,60.2]){
  floorRect(M.joinSeal,x-.44,x+.44,-81.16,-80.78,.017);
  floorRect(M.supHDShell,x-.403,x+.403,-81.12,-80.825,.02);
  for(const s of [-1,1])floorRect(M.supHDFrame,x+s*.344-.015,x+s*.344+.015,-81.064,-80.88,.022);
 }
 return {wallBays:bays,taskLamps:lamps,consoleCassettes:consoleCassetteCount};
}
