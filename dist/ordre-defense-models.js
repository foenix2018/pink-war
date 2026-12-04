// Fictional ORDRE props. World scale is in Pink Wars metres. No external assets.
export function makeOrdreDefenses(T){
 const M={
  dark:new T.MeshStandardMaterial({color:0x151d27,roughness:.72,metalness:.43}),
  frame:new T.MeshStandardMaterial({color:0x667380,roughness:.38,metalness:.7}),
  ceramic:new T.MeshStandardMaterial({color:0xd9d3ba,roughness:.52,metalness:.14}),
  orange:new T.MeshStandardMaterial({color:0xc46b32,roughness:.6,metalness:.27}),
  lens:new T.MeshPhysicalMaterial({color:0x182b48,roughness:.14,metalness:.28,clearcoat:1}),
  signal:new T.MeshBasicMaterial({color:0xff416e,toneMapped:false}),
  cyan:new T.MeshBasicMaterial({color:0x7ddced,toneMapped:false}),
  fracture:new T.MeshStandardMaterial({color:0x4c2639,metalness:.48,roughness:.74})
 };
 const g=new T.Group();g.name='ORDRE · Défenses de périmètre';
 const G={box:new T.BoxGeometry(1,1,1),cyl:new T.CylinderGeometry(1,1,1,20),round:new T.SphereGeometry(1,20,12),tor:new T.TorusGeometry(1,.058,8,32),bolt:new T.CylinderGeometry(1,1,1,6)};
 const mesh=(p,geo,mat,xyz,scale=[1,1,1],rot=[0,0,0])=>{const o=new T.Mesh(geo,M[mat]);o.position.set(...xyz);o.scale.set(...scale);o.rotation.set(...rot);p.add(o);return o;};
 const block=(p,mat,xyz,scale,rot)=>mesh(p,G.box,mat,xyz,scale,rot);
 const group=(p,x=0,y=0,z=0)=>{const a=new T.Group();a.position.set(x,y,z);p.add(a);return a;};
 const ring=(p,r,xyz,mat='cyan')=>mesh(p,G.tor,mat,xyz,[r,r,r]);
 const tube=(p,r,h,xyz,mat='frame',rot=[Math.PI/2,0,0])=>mesh(p,G.cyl,mat,xyz,[r,h,r],rot);
 const plate=(p,Mt,pts,depth,xyz,rot=[0,0,0])=>{
  const s=new T.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();
  const geo=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelThickness:.015,bevelSize:.014,bevelSegments:1,curveSegments:2});geo.translate(0,0,-depth*.5);
  return mesh(p,geo,Mt,xyz,[1,1,1],rot);
 };
 const oct=(w,h)=>[[-w*.38,-h/2],[w*.38,-h/2],[w/2,-h*.31],[w/2,h*.31],[w*.38,h/2],[-w*.38,h/2],[-w/2,h*.31],[-w/2,-h*.31]];
 const flare=(p,r)=>{const a=mesh(p,G.round,'signal',[0,0,0],[r,r,r]);a.visible=false;return a;};
 function turret(){
  const root=group(g,-1.83,0,0),base=group(root),head=group(root,0,.92,0);
  root.name='BASTION-04 · Tourelle à impulsion';
  plate(base,'dark',oct(1.42,1.30),.13,[0,.09,0],[-Math.PI/2,0,0]);
  plate(base,'frame',oct(1.23,1.13),.082,[0,.19,0],[-Math.PI/2,0,0]);
  tube(base,.4,.16,[0,.33,0],'dark',[0,0,0]);
  tube(base,.33,.15,[0,.46,0],'frame',[0,0,0]);
  mesh(base,G.tor,'cyan',[0,.48,0],[.344,.344,.344],[Math.PI/2,0,0]);
  for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;mesh(base,G.bolt,'dark',[Math.cos(a)*.64,.24,Math.sin(a)*.64],[.055,.052,.055]);}
  for(const s of [-1,1])plate(base,'frame',[[-.18,-.22],[.18,-.22],[.14,.28],[-.08,.32]],.14,[s*.34,.57,-.03],[0,Math.PI/2,0]);
  plate(head,'dark',oct(.94,.59),.60,[0,0,.013]);
  plate(head,'ceramic',oct(.91,.53),.14,[0,.014,-.31]);
  const shields=[];
  for(const s of [-1,1]){
   const wing=group(head,s*.53,.024,.01);wing.rotation.y=s*.15;
   plate(wing,'ceramic',[[-.17,-.23],[.10,-.18],[.16,-.05],[.13,.22],[-.16,.19],[-.23,.08]],.46,[0,0,0],[0,Math.PI/2,0]);
   for(let j=0;j<4;j++)block(wing,'dark',[s*.248,.097-j*.063,.011],[.04,.024,.22]);
   block(wing,'orange',[s*.247,.15,-.08],[.041,.048,.29]);
   shields.push(wing);
  }
  const muzzle=group(head,0,-.015,.35);
  plate(muzzle,'frame',oct(.69,.50),.15,[0,0,0]);
  for(const s of [-1,1]){
   const pod=group(muzzle,s*.163,0,.12);
   tube(pod,.128,.16,[0,0,0],'dark');tube(pod,.107,.041,[0,0,.09],'frame');
   tube(pod,.079,.043,[0,0,.115],'lens');ring(pod,.091,[0,0,.14],'cyan');
  }
  const eye=mesh(head,G.round,'signal',[0,.137,.472],[.024,.024,.024]);
  return {id:'turret',root,head,parts:[...shields,muzzle],eye,burst:flare(root,.34),health:3};
 }
 function camera(){
  const root=group(g,0,0,0),base=group(root),head=group(root,0,1.16,.16);
  root.name='VIGIE-12 · Caméra de contrôle';
  plate(base,'dark',oct(.84,.72),.10,[0,.058,0],[-Math.PI/2,0,0]);
  plate(base,'frame',oct(.72,.60),.04,[0,.129,0],[-Math.PI/2,0,0]);
  plate(base,'frame',[[-.17,0],[.18,0],[.13,.73],[-.025,1.18],[-.20,1.16],[-.09,.54]],.20,[0,.15,-.19]);
  block(base,'dark',[0,.63,-.026],[.09,.49,.09],[.11,0,0]);
  tube(base,.17,.14,[0,1.14,.002],'dark');tube(base,.13,.16,[0,1.14,.055],'frame');
  const cover=group(head);plate(cover,'ceramic',[[-.34,-.18],[.32,-.18],[.39,-.07],[.28,.21],[-.24,.27],[-.39,.11]],.50,[0,0,.02]);
  const visor=group(head,0,-.01,.26);
  plate(visor,'dark',oct(.63,.35),.10,[0,0,0]);
  const louvers=group(cover,0,.196,.24);
  plate(louvers,'frame',[[-.32,-.043],[.32,-.043],[.27,.048],[-.26,.048]],.29,[0,0,0],[-.12,0,0]);
  tube(visor,.132,.066,[-.072,0,.085],'frame');tube(visor,.110,.052,[-.072,0,.128],'lens');ring(visor,.112,[-.072,0,.162],'cyan');
  for(const [x,y] of [[.171,.051],[.171,-.051]])tube(visor,.035,.038,[x,y,.08],'dark');
  const eye=mesh(visor,G.round,'signal',[.207,.112,.094],[.024,.024,.024]);
  block(cover,'orange',[-.27,.02,.224],[.027,.158,.08]);
  return {id:'camera',root,head,parts:[visor,louvers,cover],eye,burst:flare(root,.27),health:2};
 }
 function dome(){
  const root=group(g,1.83,0,0),mount=group(root),head=group(root,0,.98,.17);
  root.name='VIGIE-21 · Caméra grand-angle';
  plate(mount,'dark',oct(.82,.77),.1,[0,.06,0],[-Math.PI/2,0,0]);
  plate(mount,'frame',oct(.66,.62),.05,[0,.121,0],[-Math.PI/2,0,0]);
  plate(mount,'frame',[[-.18,0],[.17,0],[.13,.91],[.07,1.16],[-.10,1.18],[-.14,.47]],.16,[0,.14,-.27]);
  block(mount,'dark',[0,1.20,-.12],[.29,.16,.51]);
  block(mount,'orange',[0,1.27,-.093],[.186,.035,.28]);
  const crown=group(head,0,.17,0);
  tube(crown,.31,.12,[0,0,0],'dark',[0,0,0]);
  tube(crown,.284,.066,[0,.065,0],'ceramic',[0,0,0]);
  mesh(crown,G.tor,'cyan',[0,-.061,0],[.28,.28,.28],[Math.PI/2,0,0]);
  const pod=group(head);
  mesh(pod,G.round,'lens',[0,-.022,0],[.253,.174,.26]);
  plate(pod,'frame',oct(.26,.17),.041,[0,-.012,.194],[.19,0,0]);
  tube(pod,.078,.075,[0,-.019,.236],'dark');
  ring(pod,.068,[0,-.019,.281],'cyan');
  const eye=mesh(head,G.round,'signal',[.207,.13,.192],[.02,.02,.02]);
  return {id:'dome',root,head,parts:[pod,crown],eye,burst:flare(root,.26),health:2};
 }
 const props=[turret(),camera(),dome()];
 for(const p of props){
  p.max=p.health;p.hitTime=-99;p.parts=p.parts.map(o=>({o,base:o.position.clone(),rot:o.rotation.clone()}));
  p.burst.position.y=p.head.position.y;
 }
 function hit(id,t){
  const p=props.find(p=>p.id===id);if(!p||p.health<=0)return false;
  p.health--;p.hitTime=t;return true;
 }
 function reset(){
  for(const p of props){p.health=p.max;p.hitTime=-99;p.eye.visible=true;p.burst.visible=false;
   for(const {o,base,rot} of p.parts){o.position.copy(base);o.rotation.copy(rot);}
  }
 }
 function update(t){
  for(const p of props){
   const elapsed=t-p.hitTime,dead=p.health===0;
   p.head.rotation.y=dead?.21:Math.sin(t*.72+p.max)*.36;
   p.head.rotation.x=dead?.25:Math.sin(t*.63)*.045;
   p.eye.visible=!dead&&(p.health===p.max||Math.sin(t*21)>.25);
   p.burst.visible=elapsed>=0&&elapsed<.12;
   if(p.burst.visible)p.burst.scale.setScalar((p.id==='camera'?.27:.34)*(1-elapsed*5));
   if(dead)for(const [i,{o,base,rot}] of p.parts.entries()){
    const u=Math.min(1,Math.max(0,elapsed*2.7)),s=i%2===0?-1:1;
    o.position.copy(base);o.position.x+=s*u*(.13+i*.11);o.position.z+=u*(.21+i*.13);o.position.y-=u*u*(i===1?.49:.27);o.rotation.copy(rot);o.rotation.z+=s*u*(.38+i*.26);
   }
  }
 }
 return {root:g,hit,reset,update,props,snapshot:()=>Object.fromEntries(props.map(p=>[p.id,{health:p.health,maximum:p.max,active:p.health>0}]))};
}
