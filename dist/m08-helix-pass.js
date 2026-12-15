import {cutJanusRect} from './m08-junctions.js';

export const HELIX_LANES=Object.freeze([
 {x1:-72.86,x2:-67.14,z1:-56,z2:-40,axis:'z'},
 {x1:-72.86,x2:-31.15,z1:-50.58,z2:-45.42,axis:'x'}
].map(Object.freeze));
const cut=(r,items)=>items.reduce((rs,b)=>rs.flatMap(p=>cutJanusRect(p,b)),[r]);
export function planHelixLane(spine){
 const segments=HELIX_LANES.flatMap((b,i)=>cut(b,HELIX_LANES.slice(0,i)).map(p=>({...p,axis:b.axis})));
 const bed=[],panels=[];
 for(const a of segments){
  const along=a.axis==='x',u=along?'x':'z',v=along?'z':'x';
  const start=a[u+'1'],end=a[u+'2'],depth=a[v+'2']-a[v+'1'];
  bed.push({...a});
  for(let i=0,p=start;p<end-.005;i++){
   let next=Math.min(end,p+[3.42,4.87,3.98,5.32][i%4]);if(end-next<.44)next=end;
   const mid=a[v+'1']+depth*[.47,.56,.42,.51][i%4];
   for(const [j,l,h] of [[0,a[v+'1'],mid-.012],[1,mid+.012,a[v+'2']]]){
    const t={...a,[u+'1']:p+(i?.012:0),[u+'2']:next-(next<end?.012:0),[v+'1']:l,[v+'2']:h};
    panels.push({...t,finish:.946+.104*(.5+.5*Math.sin(i*3.1+j*1.7)),du:.38*Math.cos(i*2.7+j),dv:.26*j});
   }
   p=next;
  }
 }
 return {bed,panels,spine:spine.flatMap(p=>cut(p,HELIX_LANES))};
}

export const HELIX_BANKS=Object.freeze([{z:-84.55,row:-88},{z:-67.75,row:-70}].map(Object.freeze));
export const HELIX_LAMPS=Object.freeze([
 {x:-70,z:-43.56,y:6.16,aim:[-69,0,-47.6],area:'archives'},
 {x:-60.3,z:-48,y:6.38,aim:[-56,1.15,-46.5],area:'archives'},
 {x:-60.85,z:-59.16,y:5.86,aim:[-60,1.08,-60.1],area:'archives'},
 {x:-43.15,z:-48,y:6.38,aim:[-35.3,1.77,-48.85],area:'archives'},
 {x:-29.30,z:-49,y:6.38,aim:[-32,0,-48],area:'galerie'},
 {x:-77.9,z:-82.8,y:5.86,aim:[-80.1,.8,-82.6],area:'archives'},
 {x:-62.1,z:-69.8,y:5.86,aim:[-64.6,.8,-68.5],area:'archives'},
 {x:-85.9,z:-67.6,y:5.86,aim:[-88,.8,-66],area:'archives'}
].map(l=>Object.freeze({...l,aim:Object.freeze(l.aim)})));
export function janusHelixLights(){
 return HELIX_LAMPS.map(l=>({...l,angle:.67,color:0xdae9f3,intensity:l.y>6?124:108,range:l.y>6?17:14}));
}

export function renderJanusHelix({M,piece,floorRect,obstacles,low}){
 const racks=obstacles.filter(o=>o.kind==='rack'&&o.look==='archive');
 const alloy=M.helixSteel;
 // Busways for the two archive banks. Drops stop inside each existing cabinet's footprint.
 for(const {z,row} of HELIX_BANKS){
  const xs=racks.filter(o=>o.z===row).map(o=>o.x),min=Math.min(...xs),max=Math.max(...xs);
  if(!xs.length)continue;
  const x=(min+max)/2,w=max-min+.91;
  piece(M.graphite,x,6.47,z,w,.16,.63);
  for(const s of [-1,1])piece(alloy,x,6.56,z+s*.359,w,.37,.075);
  for(const a of xs){
   for(const s of [-1,1]){
    piece(M.steel,a+s*.54,6.90,z,.079,2.1,.085);
    piece(alloy,a+s*.54,8.94,z,.28,.06,.33);
    if(!low)piece(M.agedSteel,a+s*.48,6.425,z,.09,.05,.80);
   }
   piece(alloy,a,6.45,z,.34,.48,.83);
   piece(M.graphite,a,3.25,z,.35,3.25,.285);
   piece(M.agedSteel,a,3.50,z,.39,.18,.332);
   piece(alloy,a,5.93,z,.41,.13,.35);
   piece(alloy,a,3.23,z,.51,.22,.46);
  }
  for(const e of [min-.46,max+.46])piece(alloy,e,6.53,z,.075,.425,.76);
 }
 for(const l of HELIX_LAMPS){
  const y=l.y;
  for(const q of [-1,1]){
   piece(M.steel,l.x+q*.53,y+.19,l.z,.085,9-y-.19,.092);
   piece(alloy,l.x+q*.53,8.95,l.z,.30,.05,.36);
  }
  piece(M.bayBacking,l.x,y+.04,l.z,2.05,.17,.48);
  piece(alloy,l.x,y,l.z,2.08,.044,.51);
  piece(M.coolOpal,l.x,y-.018,l.z,1.82,.028,.29);
 }
 // Flush side-of-lane service plates: a real centre cover with slotted fasteners.
 // They deliberately stop short of the existing jamb pads and movement joints.
 for(const x of [-65.8,-60.25,-53.9,-46.7,-39.55])for(const z of [-50.31,-45.69]){
  floorRect(M.joinSeal,x-.59,x+.59,z-.099,z+.099,.014);
  floorRect(M.serviceDeck,x-.551,x+.551,z-.073,z+.073,.017);
  for(const q of [-1,1])floorRect(alloy,x+q*.48-.025,x+q*.48+.025,z-.033,z+.033,.019);
  if(z<-48)floorRect(M.routeCool,x-.24,x+.24,z-.016,z+.016,.020);
 }
 return {banks:HELIX_BANKS.length,racks:racks.length,fixtures:HELIX_LAMPS.length};
}
