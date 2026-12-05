import {Assembly,bevelBox,limb,matrix,profile} from './geo.js';

// Anchors chosen against the authored obstacle map. Every floor-level
// fragment is atop/inside an existing prop, never a new cover or pickup.
export const EXTENSION_WORKSTATIONS=Object.freeze({
 cour:{p:[-85,1.14,29.18],anchor:'fuel-tank'},
 couloir:{p:[-80.20,1.55,54.1],anchor:'wall'},
 sortie:{p:[-80.21,1.50,89.65],anchor:'wall'},
 parvis:{p:[.44,.72,-65.13],anchor:'planter'},
 galerie:{p:[-11.05,1.36,-79.75],anchor:'wall'},
 serveur:{p:[-9,2.32,-69.17],anchor:'rack'},
 registres:{p:[-28,1.59,-86.90],anchor:'stack'},
 herbiers:{p:[-8.60,2.00,-87.88],anchor:'cabinet'},
 serre:{p:[21.91,.76,-76.55],anchor:'bed'},
 'monte-charge':{p:[41.78,1.52,-82.08],anchor:'wall'},
});

export function attachExtensionWorkstations(T,root,M,{low=false}={}){
 const group=new T.Group();group.name='M01 / petits équipements par secteur';root.add(group);
 const out={};
 for(const [id,{p}] of Object.entries(EXTENSION_WORKSTATIONS)){
  const a=new Assembly(),room=new T.Group();room.name='M01 / usage '+id;group.add(room);
  const mirrored=id==='cour',at=v=>v.map((q,i)=>(mirrored&&i!==1?-q:q)+p[i]);const seg=low?8:12;
  const shape=(g,m,pos=[0,0,0],rot=[0,0,0])=>{a.add(g,m,matrix(at(pos),mirrored?[rot[0],rot[1]+Math.PI,rot[2]]:rot),false);g.dispose();};
  const b=(m,pos,w,h,d,r=.02,rot=[0,0,0])=>shape(low&&Math.min(w,h,d)<.052?new T.BoxGeometry(w,h,d):bevelBox(w,h,d,Math.min(r,h*.32,d*.24),1),m,pos,rot);
  const rod=(m,s,e,r,q=r,n=seg)=>{
   const g=limb(at(s),at(e),r,q,n);a.add(g,m,null,false);g.dispose();
  };
  const arc=(m,pos,r,w,rot=[0,0,0],section)=>shape(new T.TorusGeometry(r,w,5,low?12:18,section),m,pos,rot);
  const cable=(m,points,r=.013)=>{
   const geo=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(s=>new T.Vector3(...at(s)))),low?10:17,r,5,false);a.add(geo,m,null,false);geo.dispose();
  };
  // Connected backing brackets + two fasteners, no invented interactables.
  const brace=(x,y,z,axis='z')=>{
   const yaw=axis==='x'?-Math.PI/2:0;
   b(M.steel,[x,y,z],.086,.16,.047,.01,[0,yaw,0]);
   const d=axis==='x'?[-.025,0,0]:[0,0,.025];
   for(const s of [-1,1])rod(M.dark,[x,y+s*.049,z],[x+d[0],y+s*.049,z+d[2]],.012,.011,6);
  };
  switch(id){
   case 'cour': {
    // Surface-linked hose saddle on the endcap of the station's day-use tank.
    b(M.steel,[0,-.015,.30],.51,.22,.07);
    rod(M.steel,[-.21,-.073,.28],[-.21,.17,.28],.036);
    rod(M.steel,[.21,-.073,.28],[.21,.17,.28],.036);
    for(let i=0;i<4;i++)arc(M.dark,[0,.02,.355+i*.025],.215-i*.009,.020);
    cable(M.dark,[[.15,-.11,.45],[.21,-.22,.47],[.35,-.28,.44],[.49,-.25,.33]],.018);
    rod(M.yellow,[.43,-.25,.39],[.53,-.25,.30],.041,.033);
    rod(M.steel,[.52,-.25,.31],[.59,-.25,.25],.036,.025);
    break;
   }
   case 'couloir': {
    // Folding document holder and hand rail clear of the service-door jambs.
    for(const z of [-.62,.62])brace(.012,-.19,z,'x');
    rod(M.steel,[-.087,-.205,-.62],[-.087,-.205,.62],.026);
    b(M.paintedMetal,[-.053,.15,-.06],.79,.57,.055,.03,[0,-Math.PI/2,0]);
    b(M.dark,[-.094,.12,-.06],.69,.44,.066,.02,[0,-Math.PI/2,0]);
    b(M.paper,[-.130,.149,-.07],.60,.37,.025,.014,[0,-Math.PI/2,0]);
    for(let i=0;i<6;i++)b(M.woodDark,[-.146,.24-i*.047,-.07],.45-i%3*.037,.007,.015,.002,[0,-Math.PI/2,0]);
    rod(M.steel,[-.148,-.08,-.41],[-.148,-.08,.29],.019);
    break;
   }
   case 'sortie': {
    // Protective conduit on the NOT moving jamb of the hangar shutter.
    for(const y of [-.62,.66])brace(.02,y,0,'x');
    cable(M.steel,[[-.024,-1.34,.04],[-.12,-.83,.04],[-.12,.57,.04],[-.12,.82,.16],[-.12,.82,.55]],.032);
    for(const y of [-.41,.4])b(M.dark,[-.087,y,.04],.078,.062,.105,.011,[0,-Math.PI/2,0]);
    b(M.paintedMetal,[-.095,.69,.65],.30,.38,.16,.035,[0,-Math.PI/2,0]);
    b(M.yellow,[-.183,.69,.65],.165,.115,.029,.019,[0,-Math.PI/2,0]);
    break;
   }
   case 'parvis': {
    // Planter access manifold; a maintenance ring and two dry outlets.
    rod(M.frame,[0,-.04,0],[0,.41,0],.052,.043);
    rod(M.steel,[-.37,.32,0],[.39,.32,0],.036);
    rod(M.steel,[.39,.32,0],[.39,.18,0],.036);
    rod(M.steel,[-.37,.32,0],[-.37,.18,0],.036);
    for(const x of [-.37,.39])rod(M.paint??M.frame,[x,.14,0],[x,.20,0],.058,.046);
    arc(M.red,[0,.46,0],.105,.015,[-Math.PI/2,0,0]);
    for(const x of [-.09,.09])rod(M.red,[x,.46,0],[0,.46,0],.012);
    break;
   }
   case 'galerie': {
    // Herbarium accession sleeves set in an actual wall display frame.
    for(const x of [-.77,.77])brace(x,.20,.01);
    const contours=[[-.99,-.42],[.99,-.42],[.99,.30],[.91,.38],[-.91,.38],[-.99,.30]];
    shape(profile(contours,.055,.012).rotateY(Math.PI/2),M.woodDark,[0,.08,.075]);
    b(M.paper,[0,.08,.154],1.77,.61,.039,.025);
    for(const x of [-.56,0,.56]){
     b(M.paintedMetal,[x,.09,.181],.42,.49,.032,.016);
     b(M.paper,[x,.085,.202],.34,.39,.021,.011);
     rod(M.frame,[x-.09,-.052,.23],[x+.07,.196,.23],.009,.006,6);
     for(const z of [-1,1])shape(new T.SphereGeometry(.055,seg,4).scale(1.70,.52,.24),M.foliage,[x+z*.055,.08+z*.058,.23],[0,0,-z*.62]);
    }
    for(const y of [-.248,.41])rod(M.steel,[-.92,y,.19],[.92,y,.19],.021);
    break;
   }
   case 'serveur': {
    // Cable comb above the existing rack envelope; network not gameplay.
    for(const x of [-.50,.50])rod(M.steel,[x,-.155,-.25],[x,.27,-.25],.028);
    for(const z of [-.25,.14])rod(M.steel,[-.50,.27,z],[.50,.27,z],.030);
    for(let i=0;i<7;i++){
     const x=-.45+i*.15;rod(M.steel,[x,.27,-.245],[x,.27,.15],.016);
     cable(i%3===0?M.yellow:M.dark,[[x,-.18,.06],[x,.12,.19],[x,.28,.138],[x+.025,.30,-.24],[x+.052,.14,-.27]],.015);
    }
    for(const x of [-.28,.28])b(M.paintedMetal,[x,.08,.13],.22,.11,.075,.014);
    break;
   }
   case 'registres': {
    // Labelled pull-out batch tray mounted on the existing end of a rack.
    for(const x of [-.24,.24])brace(x,0,-.07);
    b(M.steel,[0,-.207,.08],.65,.083,.30,.027);
    for(const s of [-1,1])b(M.dark,[s*.313,-.112,.08],.061,.12,.29,.017);
    for(let i=0;i<5;i++){
     const x=-.214+i*.106;
     b(M.woodDark,[x,.00,.05],.088,.36,.25,.016,[0,0,.06]);
     b(M.paper,[x,.033,.179],.059,.12,.015,.010,[0,0,.06]);
     b(M.frame,[x,.067,.19],.044,.009,.008,.002,[0,0,.06]);
    }
    rod(M.steel,[-.25,-.159,.251],[.25,-.159,.251],.016);
    break;
   }
   case 'herbiers': {
    // Press and spare accession sheets on the existing specimen cabinet.
    for(const y of [.054,.29])b(M.wood,[0,y,0],.87,.085,.49,.035);
    for(const x of [-.36,.36])for(const z of [-.19,.19]){
     rod(M.steel,[x,.01,z],[x,.41,z],.022,.017);
     rod(M.dark,[x,.36,z],[x,.43,z],.038,.036,6);
    }
    for(let i=0;i<4;i++)b(i%2?M.paper:M.cardboard,[0,.102+i*.027,.02-i*.006],.72,.020,.41,.010,[0,i*.022,0]);
    for(const x of [-.19,.19])b(M.fabric,[x,.176,.02],.11,.109,.42,.017);
    break;
   }
   case 'serre': {
    // A compact watering assembly on the existing raised bed edge. It
    // replaces the redundant nursery pots, not the pre-existing planting.
    for(const z of [-.23,.23])b(M.steel,[.17,.029,z],.41,.092,.13,.023);
    rod(M.steel,[.16,.06,0],[.16,.63,0],.056,.047);
    rod(M.frame,[.16,.50,0],[.16,.65,0],.076,.071);
    for(const z of [-.14,.14])rod(M.steel,[.16,.44,z],[.16,.44,0],.025);
    for(const x of [.183,.217,.254])arc(M.dark,[x,.42,0],.188,.021,[0,Math.PI/2,0]);
    rod(M.red,[.16,.66,-.02],[.16,.73,-.02],.038,.037);
    arc(M.red,[.16,.754,-.02],.102,.015,[-Math.PI/2,0,0]);
    for(const x of [-.08,.08])rod(M.red,[.16+x,.754,-.02],[.16,.754,-.02],.010);
    cable(M.dark,[[.237,.49,-.164],[.15,.62,-.23],[-.18,.53,-.34],[-.40,.25,-.36],[-.49,.20,-.26]],.027);
    rod(M.yellow,[-.49,.2,-.26],[-.57,.20,-.15],.044,.034);
    rod(M.steel,[-.57,.2,-.15],[-.61,.20,-.10],.034,.025);
    break;
   }
   case 'monte-charge': {
    // Landing intercom sits outside the sliding gate, opposite its existing
    // actuator. A bent tie-down rail guards the box, not the player route.
    for(const y of [-.39,.35])brace(.056,y,0,'x');
    b(M.dark,[-.029,0,0],.40,.56,.11,.033,[0,-Math.PI/2,0]);
    b(M.paintedMetal,[-.098,0,0],.32,.45,.065,.028,[0,-Math.PI/2,0]);
    for(let i=0;i<5;i++)b(M.dark,[-.138,.117-i*.045,0],.21,.017,.024,.004,[0,-Math.PI/2,0]);
    b(M.yellow,[-.146,-.147,0],.14,.049,.015,.005,[0,-Math.PI/2,0]);
    cable(M.steel,[[-.025,-.36,-.23],[-.16,-.30,-.23],[-.23,.20,-.23],[-.17,.30,-.23],[-.01,.31,-.23]],.023);
    break;
   }
  }
  const meshes=a.build(room);out[id]={draws:meshes.length,triangles:meshes.reduce((s,m)=>s+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0)};
  for(const m of meshes)m.receiveShadow=true;
 }
 const zones=group.children.map(c=>({c,box:new T.Box3().setFromObject(c)}));
 return {group,stats:()=>out,update(eye){
  for(const {c,box} of zones)c.visible=Math.max(box.min.x-eye.x,0,eye.x-box.max.x)**2+Math.max(box.min.z-eye.z,0,eye.z-box.max.z)**2<= (low?24:35)**2;
 }};
}
