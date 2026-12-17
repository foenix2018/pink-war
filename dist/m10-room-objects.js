import {roomCraft} from './m09-room-craft.js';

const dark=0x303a49,alloy=0x8e99a7,white=0xb1b5b5,signal=0xa46889,blue=0x75b9c9,amber=0xc39c64,muted=0x5b6876;
export function attachHelixRoomObjects(T,root,plan,{replaceCart=false,replaceArchiveTransfer=false}={}){
 const kit=roomCraft(T,root,'M10 · objets des équipes HELIX',{span:28});
 function optics(p,x,y,z){
  p.shell([x,y+.037,z],[.36,.075,.29],dark);
  p.cyl([x+.065,y+.176,z-.03],[.058,.083,.224],alloy,{rz:-.29});
  p.cyl([x+.033,y+.30,z-.036],[.061,.074,.167],muted,{rz:.39});
  p.cyl([x+.006,y+.383,z-.035],[.058,.064,.046],dark,{rz:.39});
  p.box([x-.072,y+.144,z],[.147,.026,.13],alloy);
  p.cyl([x-.049,y+.208,z],[.035,.035,.075],dark);
  p.box([x-.07,y+.163,z],[.10,.020,.10],blue);
 }
 for(const f of plan.furniture){
  const lab=f.room==='laboratoires',archives=f.room==='archives',p=kit.mk('Annexe / '+f.room,[f.x,f.y,f.z]);
  if(archives){
   for(const u of [-.806,.806])p.shell([u,.99,0],[.121,1.98,.93],alloy);
   for(const y of [.14,.58,1.02,1.47,1.95])p.shell([0,y,0],[1.54,.08,.91],muted);
   for(const [i,y] of [.32,.766,1.20,1.66].entries())for(const [j,x] of [-.52,0,.52].entries()){
    p.shell([x,y,-.04],[.44,.28,.69],(i+j)%3===1?white:dark);
    p.box([x,y,.318],[.23,.075,.025],(i+j)%3===1?muted:blue);
    p.box([x,y-.08,.334],[.18,.026,.029],alloy);
   }
  } else {
   for(const u of [-.72,.72])for(const w of [-.39,.39])p.box([u,.449,w],[.076,.897,.081],muted);
   p.shell([0,.899,0],[1.74,.071,.96],white);
   p.box([0,.874,.466],[1.57,.013,.028],signal);
   if(lab){
    optics(p,-.40,.945,-.04);
    p.shell([.31,.968,.10],[.58,.075,.39],muted);
    for(const u of [.14,.30,.46]){
     p.cyl([u,1.066,.10],[.051,.053,.138],white);
     p.cyl([u,1.143,.10],[.055,.052,.034],signal);
    }
   }else{
    p.shell([.22,1.031,-.084],[.98,.195,.51],dark);
    p.box([.22,1.132,-.071],[.70,.022,.27],blue);
    p.box([-.45,.952,.132],[.27,.043,.32],white);
    for(const u of [-.515,-.458,-.401])p.box([u,.977,.12],[.024,.012,.22],muted);
   }
  }
 }
 if(!replaceCart){
  const p=kit.mk('Laboratoires · instrumentation de détail',[-25.57,13.053,-69.3],Math.PI/2);
  // A self-supported instrumentation trolley fills the bay inside the existing
  // bench footprint; the sample rail never appears suspended over the floor.
  p.shell([.05,-.057,0],[1.40,.114,.64],dark);
  for(const u of [-.54,.64])for(const w of [-.24,.24]){
   p.box([u,-.577,w],[.073,.85,.073],muted);
   p.cyl([u,-.994,w],[.057,.057,.046],dark,{rz:Math.PI/2});
  }
  p.shell([.05,-.77,0],[1.23,.073,.53],muted);
  optics(p,-.40,.0,-.04);p.shell([.37,.043,.06],[.69,.086,.36],muted);
  for(const u of [.14,.31,.48,.65]){
   p.cyl([u,.15,.06],[.048,.053,.174],white);
   p.cyl([u,.249,.06],[.053,.054,.03],signal);
  }
 }
 if(!replaceArchiveTransfer){
  const p=kit.mk('Archives · casiers de transfert',[24.81,12,-73.25],-Math.PI/2);
  p.shell([0,1.58,0],[1.09,.21,.091],dark);
  for(const u of [-.34,0,.34]){
   p.shell([u,1.58,.053],[.267,.154,.08],muted);
   p.box([u,1.601,.099],[.16,.024,.01],white);
   p.box([u,1.553,.099],[.09,.022,.022],alloy);
  }
 }
 for(const [name,x,y,z,yaw] of [
  ['Esplanade · filtration',1.45,.740,31.25,0],['Terrasse est · entretien des bacs',35,3.94,40.5,0],
  ['Parvis · arrosage de bordure',-12,6.94,-4.04,0],['Couronne · accessoires de diagnostic',-23,13.48,-44,0],['Liaison · fixation rail',42.78,12.41,-51.14,0],
  ['Quai · regard de service',51.3,12.016,-77.91,0]]){
  const p=kit.mk(name,[x,y,z],yaw);
  if(name.startsWith('Liaison')){
   p.shell([0,0,0],[.36,.34,.11],muted);
   p.box([0,.016,.063],[.246,.077,.022],alloy);
   for(const u of [-.113,.113])p.cyl([u,-.065,.070],[.031,.031,.023],white,{rx:Math.PI/2});
  }else if(name.startsWith('Quai')){
   p.shell([0,0,0],[1.23,.033,.75],muted);
   for(const u of [-.42,-.21,0,.21,.42])p.box([u,.025,0],[.073,.022,.54],dark);
  }else if(name.startsWith('Couronne')){
   p.shell([0,.038,0],[.63,.081,.52],muted);
   for(const w of [-.192,.192])p.box([0,.079,w],[.61,.045,.054],amber);
   p.shell([0,.096,0],[.249,.03,.19],white);
  }else if(name.startsWith('Esplanade')){
   p.cyl([0,.022,0],[.36,.36,.046],muted);
   for(const w of [-.18,-.09,0,.09,.18])p.box([0,.05,w],[.46,.014,.028],dark);
  }else{
   p.shell([0,.036,0],[.48,.078,.40],dark);
   p.cyl([0,.11,0],[.091,.102,.107],alloy);
   p.loop([0,.174,0],[.086,.027],signal,{rx:Math.PI/2});
   p.box([0,.174,0],[.16,.028,.031],signal);
  }
 }
 return kit.finish();
}
