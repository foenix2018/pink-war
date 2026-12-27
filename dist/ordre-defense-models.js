import {optic as enemyFlare,tickOptic} from './enemy-optical-vfx.js';
// Hero props for the fictional Pink Wars ORDRE infrastructure.
// All profiles, optics, surface patterns and damage are created for the game.
export function makeOrdreDefenses(T,ids=['turret','camera','dome']){
 const dualOptics=new WeakMap();const root=new T.Group();root.name='ORDRE · Défenses de périmètre, série R2';
 const mat=(color,roughness,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
 const M={
  core:mat(0x19232b,.61,.53), rubber:mat(0x0d1218,.96), alloy:mat(0x798692,.33,.79),
  cast:mat(0x45535e,.54,.67), bone:mat(0xb9c2ba,.59,.19), navy:mat(0x214450,.56,.52),
  amber:mat(0xc18042,.55,.48), copper:mat(0xa56649,.38,.72), carbon:mat(0x31383c,.66,.29),
  board:mat(0x214842,.68,.24), bolt:mat(0xadb8ba,.39,.83), mask:mat(0x080f16,.60,.21),
  glass:new T.MeshPhysicalMaterial({color:0x285868,roughness:.105,metalness:.20,clearcoat:1,clearcoatRoughness:.06}),
  violet:new T.MeshPhysicalMaterial({color:0x453260,roughness:.18,metalness:.33,clearcoat:.92}),
  arc:mat(0x2a8797,.31,.43,{emissive:0x48d1ee,emissiveIntensity:1.04}),
  iris:mat(0x365466,.43,.65), red:mat(0x92283d,.34,.26,{emissive:0xff385f,emissiveIntensity:1.5}),
  off:mat(0x22343a,.66,.53),
 };
 function grime(){
  if(!globalThis.document)return null;
  const c=document.createElement('canvas');c.width=128;c.height=128;
  const ctx=c.getContext('2d');const d=ctx.createImageData(128,128);let s=7919;
  for(let i=0;i<d.data.length;i+=4){s=(Math.imul(s,1664525)+1013904223)>>>0;const r=s/4294967296;
   const v=223+r*13+Math.sin((i>>2)%128*.41)*3;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255;}
  ctx.putImageData(d,0,0);ctx.lineWidth=1;
  for(let i=0;i<13;i++){const x=i*7.31%125,y=i*31.7%125;ctx.strokeStyle=i%3?'#aab0a9':'#f1ebe0';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+2+i*.57,y+.7);ctx.stroke();}
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
 }
 const grain=grime();if(grain)for(const m of ['bone','navy','cast','amber','carbon'])M[m].map=grain;
 const G={box:new T.BoxGeometry(1,1,1),cyl:new T.CylinderGeometry(1,1,1,24),hex:new T.CylinderGeometry(1,1,1,6),
  sphere:new T.SphereGeometry(1,24,16),tor:new T.TorusGeometry(1,.052,8,36),quad:new T.PlaneGeometry(1,1)};
 const add=(p,g,m,at,scale=[1,1,1],rot=[0,0,0])=>{const o=new T.Mesh(g,typeof m==='string'?M[m]:m);o.position.set(...at);o.scale.set(...scale);o.rotation.set(...rot);p.add(o);return o;};
 const group=(p,x=0,y=0,z=0)=>{const a=new T.Group();a.position.set(x,y,z);p.add(a);return a;};
 const box=(p,m,at,s,rot)=>add(p,G.box,m,at,s,rot);
 const disk=(p,m,at,r,h,axis='z',g=G.cyl)=>add(p,g,m,at,[r,h,r],axis==='z'?[Math.PI/2,0,0]:axis==='x'?[0,0,Math.PI/2]:[0,0,0]);
 const ring=(p,m,at,r,rot)=>add(p,G.tor,m,at,[r,r,r],rot);
 const ovoid=(p,m,at,s,rot)=>add(p,G.sphere,m,at,s,rot);
 const oct=(w,h)=>[[-w*.36,-h*.50],[w*.36,-h*.50],[w*.50,-h*.24],[w*.50,h*.26],[w*.28,h*.50],[-w*.28,h*.50],[-w*.50,h*.26],[-w*.50,-h*.24]];
 function plate(p,m,points,at,d,rot=[0,0,0],edge=.014){
  const shape=new T.Shape();points.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:edge>0,bevelThickness:edge*.65,bevelSize:edge,bevelSegments:2,steps:1});g.translate(0,0,-d*.5);
  return add(p,g,m,at,[1,1,1],rot);
 }
 function loft(p,m,shape,rows){
  const n=shape.length,pos=[],uv=[],idx=[];
  rows.forEach(([z,sx,sy,dy],j)=>shape.forEach(([x,y],i)=>{pos.push(x*sx,y*sy+dy,z);uv.push(i/n,j/(rows.length-1));}));
  for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n;idx.push(a,b,b+n,a,b+n,a+n);}
  for(let i=1;i<n-1;i++){idx.push(0,i+1,i);const a=(rows.length-1)*n;idx.push(a,a+i,a+i+1);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  return add(p,g,m,[0,0,0]);
 }
 function cable(p,pts,r=.018,m='rubber'){
  const c=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)));
  return add(p,new T.TubeGeometry(c,16,r,7,false),m,[0,0,0]);
 }
 function bolt(p,[x,y,z],r=.027,axis='z'){
  disk(p,'rubber',[x,y,z],r*1.38,.009,axis);
  const a=axis==='x'?[x+.009,y,z]:axis==='y'?[x,y+.009,z]:[x,y,z+.009];
  disk(p,'bolt',a,r,.018,axis,G.hex);
 }
 function label(p,name,line,at,w,h,rot=[0,0,0],tone='blue'){
  if(!globalThis.document)return;
  const c=document.createElement('canvas');c.width=320;c.height=92;
  const ctx=c.getContext('2d');ctx.fillStyle=tone==='blue'?'#192d37':'#a77440';ctx.fillRect(0,0,320,92);
  ctx.strokeStyle=tone==='blue'?'#819b99':'#43261b';ctx.lineWidth=3;ctx.strokeRect(4,4,312,84);
  ctx.fillStyle=tone==='blue'?'#e1ddc2':'#24221c';ctx.font='bold 34px monospace';ctx.fillText(name,15,43);ctx.font='bold 13px monospace';ctx.fillText(line,15,69);
  for(let i=0;i<8;i++){const x=238+i*8;ctx.fillRect(x,54,1+i%3,17);}
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  add(p,G.quad,mat(0xffffff,.68,.24,{map}),at,[w,h,1],rot);
 }
 function axisBase(p,w=.92){
  plate(p,'rubber',oct(w,w*.77),[0,.045,0],.07,[-Math.PI/2,0,0]);
  plate(p,'cast',oct(w*.96,w*.73),[0,.12,0],.076,[-Math.PI/2,0,0]);
  for(const s of [-1,1])for(const t of [-1,1])bolt(p,[s*w*.342,.175,t*w*.232],.020,'y');
  disk(p,'core',[0,.194,0],w*.26,.088,'y');
  disk(p,'alloy',[0,.246,0],w*.225,.037,'y');
 }
 function optic(p,at,r,{tone='glass',halo=false}={}){
  const a=group(p,...at);
  const face=[[-.80,-.70],[.64,-.74],[1,-.38],[.94,.39],[.57,.79],[-.65,.74],[-1,.32],[-1,-.35]].map(([x,y])=>[x*r*1.21,y*r*1.24]);
  plate(a,'cast',face,[0,0,.0],.071);
  disk(a,'rubber',[0,0,.040],r,.038);disk(a,'alloy',[0,0,.064],r*.912,.030);
  // A true recessed throat in the front; section, iridescent glass and tiny highlights.
  plate(a,'mask',oct(r*1.63,r*1.63),[0,0,.083],.018,[0,0,0],.006);
  for(let i=0;i<8;i++){const ang=i*Math.PI/4;box(a,'iris',[Math.cos(ang)*r*.69,Math.sin(ang)*r*.69,.096],[r*.14,r*.37,.010],[0,0,ang+.46]);}
  ovoid(a,tone,[0,0,.100],[r*.594,r*.594,r*.23]);
  if(halo)ring(a,'arc',[0,0,.107],r*.832);
  else ring(a,'navy',[0,0,.096],r*.78);
  return a;
 }
 function electronics(p,w,h,z){
  const a=group(p,0,0,z);plate(a,'board',oct(w,h),[0,0,0],.030);
  for(let i=0;i<8;i++)box(a,i%3?'alloy':'copper',[-w*.36+i*w*.083,h*.25,.023],[w*.040,h*.115,.045]);
  for(const x of [-w*.24,0,w*.24])box(a,'mask',[x,-h*.112,.030],[w*.16,h*.29,.051]);
  cable(a,[[-w*.31,-h*.28,.018],[-w*.07,-h*.32,.058],[w*.12,-h*.22,.052],[w*.34,h*.12,.028]],.010,'copper');
  return a;
 }
 const status=(p,at)=>ovoid(p,'red',at,[.024,.018,.012]);
 const flare=(p,r)=>{const a=ovoid(p,'red',[0,0,0],[r,r,r]);a.visible=false;return a;};
 function bastion(){
  const p=group(root,-1.83,0,0),b=group(p),h=group(p,0,.86,0);p.name='BASTION-04 · Impulsion R2';
  for(const s of [-1,1])for(const t of [-1,1]){
   const f=group(b,s*.46,.113,t*.45);f.rotation.y=s*t*.29;
   plate(f,'cast',[[-.23,-.16],[.14,-.17],[.24,-.01],[.14,.18],[-.19,.15]],[0,0,0],.16,[-Math.PI/2,0,0]);
   plate(f,'rubber',oct(.43,.29),[0,-.045,0],.050,[-Math.PI/2,0,0]);
   bolt(f,[-.11,.11,.015],.033,'y');bolt(f,[.09,.11,.012],.027,'y');
  }
  axisBase(b,1.08);disk(b,'cast',[0,.32,0],.385,.106,'y');disk(b,'rubber',[0,.391,0],.339,.044,'y');
  for(let i=0;i<16;i++){const a=i*Math.PI/8;box(b,'alloy',[Math.sin(a)*.353,.319,Math.cos(a)*.353],[.033,.080,.038],[0,a,0]);}
  const trim=ring(b,'arc',[0,.417,0],.331,[Math.PI/2,0,0]);
  for(const s of [-1,1]){
   plate(b,'cast',[[-.21,-.25],[.16,-.25],[.18,.15],[.07,.26],[-.12,.18]], [s*.32,.65,-.04],.14,[0,Math.PI/2,0]);
   disk(b,'rubber',[s*.408,.81,-.066],.117,.054,'x');disk(b,'alloy',[s*.445,.81,-.066],.077,.040,'x');
   cable(b,[[s*.21,.39,-.08],[s*.31,.49,-.33],[s*.40,.68,-.31],[s*.34,.77,-.12]],.037,'carbon');
  }
  loft(h,'core',oct(.82,.55),[[-.50,.65,.68,-.020],[-.38,.90,.96,0],[.19,1,1,0],[.36,.81,.82,.032]]);
  const inn=electronics(h,.63,.36,.346);inn.visible=false;
  const shield=group(h,0,.254,-.044);
  plate(shield,'navy',[[-.43,-.29],[.39,-.27],[.49,-.06],[.37,.28],[-.35,.35],[-.46,.17]],[0,0,0],.080,[Math.PI/2,0,0]);
  label(shield,'BASTION-04','ORDRE  /  R2   M-11',[0,.055,-.075],.51,.13,[-Math.PI/2,0,0]);
  const wings=[];
  const shape=[[-.16,-.19],[.05,-.21],[.23,-.06],[.16,.19],[.005,.24],[-.185,.14],[-.245,-.02]];
  for(const s of [-1,1]){
   const a=group(h,s*.51,-.015,.018);a.rotation.y=s*.14;
   loft(a,'bone',shape,[[-.48,.68,.65,-.043],[-.28,.97,1.03,-.034],[.075,1,1,0],[.42,.84,.83,.008]]);
   const gill=group(a,s*.176,.012,-.08);gill.rotation.y=s*Math.PI/2;
   plate(gill,'navy',oct(.34,.21),[0,0,0],.041);
   for(let i=0;i<5;i++)box(gill,'mask',[-.111+i*.055,0,.033],[.022,.117,.020],[0,0,.19]);
   for(const u of [-.135,.135])bolt(gill,[u,.077,.034],.017);
   plate(a,'amber',oct(.060,.101),[-.08,.085,.425],.012);
   wings.push(a);
  }
  const face=group(h,0,-.022,.309);
  plate(face,'alloy',[[-.42,-.19],[.34,-.24],[.459,-.10],[.455,.14],[.27,.25],[-.28,.25],[-.434,.12]],[0,0,.013],.13);
  for(const x of [-.35,.35]){bolt(face,[x,-.105,.096],.027);bolt(face,[x,.110,.096],.021);}
  const lenses=[];
  for(const s of [-1,1]){const lens=optic(face,[s*.207,-.013,.105],.172,{halo:true});lenses.push(lens);enemyFlare(lens,lens,M.arc,{axis:[0,0,1],pos:[0,0,.116],radius:.15});}
  dualOptics.set(p,lenses);
  const eye=status(h,[0,.15,.518]);
  return model('turret',p,h,[...wings,face,shield],eye,inn,[trim],3,.31);
 }
 function vigie12(){
  const p=group(root,0,0,0),b=group(p),h=group(p,0,1.08,.15);p.name='VIGIE-12 · Bloc optique orientable';
  axisBase(b,.74);
  const arm=[[-.16,-.46],[.13,-.46],[.19,-.17],[.135,.12],[.07,.49],[-.105,.50],[-.132,.18],[-.20,-.11]];
  plate(b,'cast',arm,[0,.69,-.21],.19,[0,Math.PI/2,0]);
  plate(b,'navy',[[-.1,-.34],[.10,-.31],[.091,-.08],[.045,.30],[-.058,.29],[-.105,-.13]],[.109,.69,-.21],.030,[0,Math.PI/2,0]);
  cable(b,[[.09,.23,-.05],[.16,.48,.012],[.185,.71,.13],[.138,.88,.19],[.09,1.04,.082]],.022,'rubber');
  disk(b,'alloy',[0,1.11,-.085],.138,.170);disk(b,'core',[0,1.11,-.015],.144,.071);
  loft(h,'core',oct(.61,.35),[[-.39,.69,.76,.020],[-.21,1,.95,0],[.32,.82,.86,-.008]]);
  const inn=electronics(h,.45,.25,.257);inn.visible=false;
  const shell=group(h);
  loft(shell,'navy',oct(.72,.437),[[-.44,.63,.70,.010],[-.33,.81,.92,0],[-.13,1.0,1.0,0],[.16,.98,.89,0],[.38,.77,.71,-.005]]);
  const shroud=group(h,0,.178,.12);
  plate(shroud,'bone',[[-.34,-.20],[.29,-.20],[.408,.11],[.31,.45],[-.18,.48],[-.39,.25]],[0,.044,0],.056,[-Math.PI/2,0,0]);
  plate(shroud,'alloy',oct(.62,.061),[0,.042,.365],.061);
  label(shroud,'VIGIE-12','ORDRE  /  CONTRÔLE',[0,.081,.017],.43,.123,[-Math.PI/2,0,0]);
  const face=group(h,0,0,.324);
  plate(face,'alloy',[[-.280,-.146],[.260,-.141],[.321,-.068],[.289,.123],[.18,.174],[-.189,.170],[-.314,.087]],[0,0,0],.094);
  optic(face,[-.045,.005,.066],.148,{tone:'violet'});
  for(const pt of [[.171,.037,.071],[.171,-.046,.071]])optic(face,pt,.035);
  for(const x of [-.251,.25])bolt(face,[x,-.086,.058],.018);
  const eye=status(h,[.173,.105,.431]);
  return model('camera',p,h,[face,shroud,shell],eye,inn,[],2,.23);
 }
 function vigie21(){
  const p=group(root,1.83,0,0),b=group(p),h=group(p,0,1.06,.185);p.name='VIGIE-21 · Tête panoramique';
  axisBase(b,.84);
  plate(b,'cast',[[-.18,-.42],[.153,-.42],[.17,-.16],[.02,.06],[.18,.29],[.14,.49],[-.13,.49],[-.18,.16],[-.055,-.07],[-.15,-.21]],[0,.69,-.17],.19,[0,Math.PI/2,0]);
  cable(b,[[.09,.21,-.22],[.19,.45,-.29],[.15,.84,-.23],[.10,1.17,-.12],[.05,1.29,.17]],.025,'carbon');
  const visor=group(h,0,.173,0);
  const rim=new T.LatheGeometry([[.00,.121],[.16,.121],[.235,.118],[.30,.074],[.346,.02],[.348,-.036],[.319,-.061],[.282,-.064],[.00,-.062]].reverse().map(v=>new T.Vector2(...v)),48);
  add(visor,rim,'bone',[0,0,0]);
  disk(visor,'core',[0,-.068,0],.307,.073,'y');
  const trim=ring(visor,'arc',[0,-.108,0],.296,[Math.PI/2,0,0]);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;bolt(visor,[Math.sin(a)*.257,.106,Math.cos(a)*.257],.018,'y');}
  const pod=group(h,0,-.072,0);
  ovoid(pod,'navy',[0,-.017,0],[.266,.201,.266]);
  ovoid(pod,'mask',[0,-.116,0],[.177,.113,.181]);
  for(const a of [-.60,0,.60]){
   const s=group(pod,Math.sin(a)*.211,-.019,Math.cos(a)*.211);s.rotation.y=a;
   optic(s,[0,0,0],a===0?.077:.056,{tone:'glass'});
  }
  const inn=electronics(h,.34,.20,.170);inn.visible=false;
  const eye=status(h,[-.14,.142,.289]);
  return model('dome',p,h,[pod,visor],eye,inn,[trim],2,.23);
 }
 function model(id,root,head,parts,eye,interior,signals,health,r){
  const burst=flare(root,r);
  burst.position.set(0,head.position.y,.33);
  return{id,root,head,parts:parts.map(o=>({o,base:o.position.clone(),rot:o.rotation.clone()})),eye,interior,signals,health,max:health,burst,hitTime:-99,r};
 }
 const constructors={turret:bastion,camera:vigie12,dome:vigie21};
 const props=ids.map(id=>constructors[id]());
 function hit(id,t){const p=props.find(p=>p.id===id);if(!p||p.health<=0||!Number.isFinite(t))return false;p.health--;p.hitTime=t;return true;}
 function reset(){
  for(const p of props){for(const lens of dualOptics.get(p.root)||[])tickOptic(lens,0);p.health=p.max;p.hitTime=-99;p.eye.visible=true;p.burst.visible=p.interior.visible=false;
   for(const s of p.signals)s.material=M.arc;
   for(const {o,base,rot} of p.parts){o.position.copy(base);o.rotation.copy(rot);}
  }
 }
 function update(t){
  for(const p of props){
   const elapsed=t-p.hitTime,dead=p.health===0;for(const lens of dualOptics.get(p.root)||[])tickOptic(lens,t,dead);
   p.head.rotation.y=dead?.234:Math.sin(t*.72+p.max)*.29;
   p.head.rotation.x=dead?.19:Math.sin(t*.63)*.037;
   p.eye.visible=!dead&&(p.health===p.max||Math.sin(t*21)>.25);
   p.interior.visible=dead;
   for(const s of p.signals)s.material=dead?M.off:M.arc;
   p.burst.visible=elapsed>=0&&elapsed<.12;
   if(p.burst.visible)p.burst.scale.setScalar(p.r*(1-elapsed*5));
   if(dead)for(const [i,{o,base,rot}] of p.parts.entries()){
    const u=Math.min(1,Math.max(0,elapsed*2.7)),s=i%2===0?-1:1;
    o.position.copy(base);o.position.x+=s*u*(.13+i*.11);o.position.z+=u*(.21+i*.13);o.position.y-=u*u*(i===1?.49:.27);o.rotation.copy(rot);o.rotation.z+=s*u*(.38+i*.26);
   }
  }
 }
 return{root,hit,reset,update,props,snapshot:()=>Object.fromEntries(props.map(p=>[p.id,{health:p.health,maximum:p.max,active:p.health>0}]))};
}
