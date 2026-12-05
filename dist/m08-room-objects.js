import {packRoomMeshes} from './m09-room-craft.js';

export function attachJanusRoomObjects(T,root,plan,M){
 const group=new T.Group();group.name='M08 · équipements des opérateurs JANUS';root.add(group);
 const palette={alloy:M.steel,ash:M.graphite,paint:M.panel,ink:M.dark,marker:M.yellow,optic:M.screen,part:M.plate,paper:M.white,warning:M.ledRed};
 const sites={};
 function init(id,x,y,z,yaw=0){
  const g=new T.Group();g.rotation.y=yaw;g.position.set(x,y,z);group.add(g);sites[id]=g;
  const add=(m,geo,a,b,c,rx=0,rz=0)=>{const k=new T.Mesh(geo,palette[m]||M.steel);k.position.set(a,b,c);k.rotation.set(rx,0,rz);g.add(k);};
  return {
   B:(m,a,b,c,w,h,d,rx=0,rz=0)=>add(m,new T.BoxGeometry(w,h,d),a,b,c,rx,rz),
   C:(m,a,b,c,r,h,axis='y',r2=r)=>add(m,new T.CylinderGeometry(r2,r,h,8),a,b,c,axis==='z'?Math.PI/2:0,axis==='x'?Math.PI/2:0),
   S:(m,a,b,c,w,h,d)=>{
    const g=new T.Shape(),u=w/2,v=h/2,k=Math.min(u,v)*.38;
    [[-u+k,-v],[u-k,-v],[u,-v+k],[u,v-k],[u-k,v],[-u+k,v],[-u,v-k],[-u,-v+k]].forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
    const q=new T.ExtrudeGeometry(g,{bevelEnabled:false,steps:1,depth:d});q.translate(0,0,-d/2);add(m,q,a,b,c);
   },
   P:(m,a,b,r)=>{const u=new T.Vector3(...a),v=new T.Vector3(...b),dir=v.clone().sub(u),obj=new T.Mesh(new T.CylinderGeometry(r,r,dir.length(),6),palette[m]||M.steel);obj.position.copy(u).add(v).multiplyScalar(.5);obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());g.add(obj);}
  };
 }
 function operators(id,x,y,z,yaw,width=.8){
  const {B,C,S,P}=init(id,x,y,z,yaw);
  S('ash',.14,.056,-.103,width*.56,.078,.28);
  B('optic',.14,.10,-.13,width*.44,.022,.13,.11);
  for(let i=0;i<5;i++)B('alloy',-.01+i*.065,.102,-.019,.043,.012,.038);
  B('paper',-.24,.014,.078,.26,.025,.31,0,.03);
  B('ash',-.32,.031,.13,.067,.022,.10);
  C('part',.328,.065,.149,.061,.116);
  C('ink',.328,.127,.149,.054,.014);
  P('alloy',[.055,.052,-.217],[-.11,.031,-.28],.022);
 }
 operators('guérite',-36,1.10,77.06,0,1.3);
 {
  const {B,S}=init('mobilier de la guérite',-36,0,77.06);
  for(const u of [-.54,.54])B('alloy',u,.575,0,.115,1.03,.54);
  S('paint',0,1.055,0,1.42,.09,.63);
  B('marker',0,1.051,.318,1.27,.039,.037);
 }
 operators('badge',12,1.118,62.12,0,1.3);
 operators('surveillance',-82,.912,-29.66,0);
 {
  const {B,C,S}=init('anneau',56.08,1.205,-69.43);
  // An engineering handheld and a tether jack on the desk just between two monitors.
  S('alloy',0,.055,0,.39,.093,.37);
  S('ink',0,.111,0,.355,.046,.319);
  B('optic',0,.139,-.030,.25,.016,.143);
  for(const u of [-.09,0,.09])C('alloy',u,.142,.086,.027,.014,'y');
 }
 {
  const {B,C,S,P}=init('atelier-pièces',-88,0,24,Math.PI/2);
  for(const z of [-3.58,-1.62,1.63,3.54]){
   // Slotted shape hubs and guide blocks mounted near existing rack columns.
   C('ash',z,1.82,.85,.285,.23,'z',.268);C('alloy',z,1.82,1,.213,.076,'z');C('ink',z,1.82,1.045,.098,.022,'z');
   for(let i=0;i<4;i++){const a=i*Math.PI/2;C('part',z+Math.cos(a)*.172,1.82+Math.sin(a)*.172,1.051,.025,.02,'z');}
  }
 }
 {
  const {B,C,S,P}=init('archives-principales',-90,0,-70,Math.PI/2);
  for(const z of [-2.4,-1.5,0,1.5,2.4]){
   S('marker',z,1.48,1.16,.52,.225,.06);
   B('ink',z,1.49,1.194,.36,.065,.016);
   B('alloy',z,1.16,1.16,.35,.048,.095);
  }
 }
 {
  const x=31.7607989340949,z=2.3840319695407346;
  const {B,C,S,P}=init('interconnexion',x,0,z,Math.atan2(x-20,z));
  S('ink',0,2.23,.287,.59,.22,.077);
  for(let j=0;j<4;j++)B(j===0?'warning':'alloy',-.19+j*.127,2.23,.33,.06,.035,.02);
  for(const d of [-.20,.20]){
   P('part',[d,1.97,.31],[d,1.68,.37],.028);
   P('part',[d,1.68,.37],[d*.63,1.42,.412],.028);
  }
 }
 {
  const {B,C,S,P}=init('antenne',90,6,-86.2);
  for(const x of [-.47,.47]){
   P('alloy',[x,.16,-.44],[x*.5,.75,-.10],.09);
   C('ink',x,.138,-.44,.15,.082);
  }
  S('part',0,.686,.041,.68,.444,.26);
  P('ash',[0,.43,.031],[.27,.19,.08],.055);
  B('marker',0,.696,.182,.42,.085,.025);
 }
 {
  const {B,C,S,P}=init('ascenseur',87,1.45,-1.55);
  S('part',0,0,0,.43,.67,.10);
  B('optic',0,.145,-.057,.30,.15,.025);
  for(const u of [-.12,0,.12])C('alloy',u,-.12,-.073,.038,.033,'z');
  P('ink',[0,.32,0],[0,.62,.12],.052);
 }
 {
  const {B,C,S,P}=init('couloir',-23,.012,-19.77);
  // Flush covers align with the back wall instead of furnishing a circulation aisle.
  for(let i=0;i<4;i++){B('part',i*.66,0,0,.615,.021,.34);for(const x of [-.265,.265])C('ink',i*.66+x,.015,0,.029,.012);}
 }
 {
  const {B,C,S,P}=init('galerie',-.8,.015,-54.78);
  for(let i=0;i<4;i++){B('part',i*.72,0,0,.69,.026,.29);for(const dz of [-.105,.105])B('ink',i*.72,.014,dz,.61,.01,.031);}
 }
 for(const f of plan.furniture){
  const {B,C,S,P}=init(f.room+'-annexe',f.x,f.y,f.z);
  const a=f.w,d=f.d,H=f.h;
  if(f.kind==='bench'){
   for(const u of [-.40,.40])for(const w of [-.34,.34])B('alloy',a*u,H*.325,d*w,.082,H*.65,.082);
   S('ink',0,H*.68,0,a*.97,.11,d*.92);
   for(const u of [-.33,.33])B('marker',u*a,H*.42,0,.14,.26,.58);
   C('part',-.23,H*.78,-.19,.176,.128);C('alloy',-.23,H*.84,-.19,.11,.08);
   S('part',.24,H*.77,.10,.41,.075,.36);
   for(let i=0;i<5;i++)P('alloy',[.05+i*.078,H*.815,0],[.07+i*.074,H*.815,.217],.022);
  } else {
   const server=f.kind==='server';
   for(const u of [-.44,.44])for(const w of [-.42,.42])B('alloy',u*a,H*.50,w*d,.071,H,.071);
   for(const h of [.11,.43,.73,.975]){
    S('ash',0,h*H,0,.9*a,.07,.87*d);
    if(h>.9)continue;
    for(const u of [-.28,0,.28]){
     S(server?'ink':'paint',u*a,h*H+.22,0,.24*a,.30,.74*d);
     B(server?'optic':'marker',u*a,h*H+.22,.377*d,.125*a,.064,.035);
     B('alloy',u*a,h*H+.173,.391*d,.13*a,.027,.039);
    }
   }
  }
 }
 const {dispose,...packed}=packRoomMeshes(T,group,sites,{span:32});
 return packed;
}
