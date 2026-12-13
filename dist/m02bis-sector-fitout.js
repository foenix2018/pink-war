import {campaignPolishedTrim} from './campaign-polished-trim.js';
import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

import {hardwareDisplayMaterial} from './hardware-display.js';

const palette={
 steel:[0x657879,.49,.59], iron:[0x29373b,.79,.51], bright:[0xa9aea3,.56,.59],
 rubber:[0x232b28,.92,.07], bronze:[0x927057,.62,.49], canvas:[0x736344,.95,.02],
 teal:[0x435f57,.81,.22], paper:[0xbfb28e,.92,.06], blue:[0x2a4d5f,.66,.48],
 green:[0xacd7bb,.51,.04,0x68ad96,.94], opal:[0xc4e4df,.33,.15,0x94c3b9,1.05]
};
export const M02_SECTOR_FITOUT=Object.freeze(['market','street','transit','tower','vault','dock']);

export function attachM02SectorFitout(T,area,sector){
 if(!M02_SECTOR_FITOUT.includes(sector))throw new Error('Secteur de finition inconnu');
 const root=new T.Group();root.name='Bas-Niveaux / équipements fixes / '+sector;
 const bins=new Map(),lenses=[];
 const loc=(id,g,x,y,z)=>{
  g.translate(x,y,z);
  if(!bins.has(id))bins.set(id,[]);
  bins.get(id).push(g);
 };
 const box=(id,x,y,z,a,b,c)=>loc(id,new T.BoxGeometry(a,b,c),x,y,z);
 const screenTop=(kind,x,y,z,w,h,d)=>{
  const panel=hardwareDisplayMaterial(T,kind);
  if(!panel.map){panel.dispose();box('iron',x,y,z,w,h,d);return;}
  const [color,roughness,metalness]=palette.iron;
  const casing=new T.MeshStandardMaterial({color,roughness,metalness});
  const terminal=new T.Mesh(new T.BoxGeometry(w,h,d),[casing,casing,panel,casing,casing,casing]);
  terminal.name='Écran intégré / '+kind;
  terminal.position.set(x,y,z);
  terminal.castShadow=terminal.receiveShadow=true;
  root.add(terminal);
  // Only the protected dock console gets a replaceable polished rim.
  if(kind==='cargo'){
   const trim=campaignPolishedTrim(T,'instrument',{compact:true});
   const rim=new T.Group();rim.name='Liseré de la console du quai';terminal.add(rim);
   const sh=(u,v,a,b)=>{
    const o=new T.Mesh(new T.BoxGeometry(a,.020,b),trim);o.position.set(u,h*.5+.002,v);
    o.receiveShadow=true;rim.add(o);
   };
   for(const q of [-1,1]){sh(q*(w*.5-.009),0,.017,d);sh(0,q*(d*.5-.009),w-.034,.017);}
  }
 };

 const strut=(id,a,b,width,depth,round=false)=>{
  const A=new T.Vector3(...a),B=new T.Vector3(...b),M=A.clone().lerp(B,.5),len=A.distanceTo(B);
  const g=round?new T.CylinderGeometry(width,width,len,8):new T.BoxGeometry(width,len,depth);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize()));
  loc(id,g,...M.toArray());
 };
 const pipe=(id,ps,r)=>{for(let i=1;i<ps.length;i++)strut(id,ps[i-1],ps[i],r,r,true);};
 const lens=(x,y,z,w,h,d)=>lenses.push([x,y,z,w,h,d]);
 // Geometry stays either over existing furniture, close to the wall, on
 // existing rails or flush with a walking surface.
 if(sector==='market'){
  const counters=[[-26.4,82.51],[-20.1,82.51],[-13.81,82.51],[-7.3,82.51],[-25.5,95.43],[-18.9,95.43],[-12.2,95.43],[-5.3,95.43],[4.1,95.43]];
  counters.forEach(([x,z],i)=>{
   const s=z<89?1:-1;
   box('iron',x,.968,z+s*.632,2.50,.071,.029);
   for(const dx of [-1.12,-.33,1.12])box('bronze',x+dx,.967,z+s*.655,.129,.048,.028);
   pipe('iron',[[x-1.18,2.39,z-s*.51],[x-1.18,2.19,z+s*.78],[x+1.18,2.19,z+s*.78],[x+1.18,2.39,z-s*.51]],.022);
   for(const dx of [-1.17,1.17])strut('steel',[x+dx,2.34,z-s*.48],[x+dx,2.18,z+s*.72],.032,.053);
   if(i%3===0){
    // Slatted packing tray with a stitched liner, contained by the table top.
    const xx=x-.57,zz=z+s*.24;
    box('canvas',xx,1.046,zz,.52,.034,.42);
    for(const a of [-.25,.25])box('bronze',xx+a,1.101,zz,.04,.131,.42);
    for(const a of [-.19,.19])for(const y of [1.075,1.135])box('canvas',xx,y,zz+a,.54,.035,.038);
   }else if(i%3===1){
    const zz=z+s*.17;
    box('teal',x+.64,1.084,zz,.42,.092,.34);
    box('iron',x+.64,1.137,zz,.44,.03,.35);
    box('paper',x+.61,1.155,zz,.20,.012,.118);
   }else{
    for(const a of [-.32,-.05,.26]){
     box('canvas',x+a,1.074,z+s*.24,.211,.101,.21);
     box('teal',x+a,1.073,z+s*.24,.041,.105,.214);
    }
   }
  });
  // Protected indication above the wheel, and frame shoes on the exit jambs.
  box('iron',4.90,1.81,80.39,.19,.28,.16);lens(4.90,1.82,80.487,.067,.095,.023);
  for(const x of [-3.03,3.03]){
   box('iron',x,.405,80.32,.39,.81,.35);
   box('bright',x,.44,80.504,.239,.61,.039);
  }
  for(const x of [-2.7,2.7])pipe('bronze',[[x,3.22,80.34],[x,4.52,80.34],[x*.74,4.52,80.37]],.030);
 }
 if(sector==='street'){
  // Care counter: guarded lamp, clip and stock; fabric stays on the stretchers.
  box('iron',-2.52,.898,52.74,.22,.042,.20);
  pipe('steel',[[-2.52,.925,52.74],[-2.52,1.34,52.74],[-2.43,1.47,52.77],[-2.21,1.48,52.90]],.018);
  box('iron',-2.21,1.445,52.90,.264,.098,.184);
  box('opal',-2.20,1.390,52.90,.226,.021,.143);
  for(const x of [-10.80,-6.78]){
   box('canvas',x,.712,56.04,.641,.045,.36);
   for(const a of [-.104,.104])box('teal',x+a,.731,56.04,.026,.018,.345);
  }
  for(const z of [49.6,51.25,52.9]){
   box('iron',-12.40,.11,z,.58,.21,1.18);
   for(const a of [-.38,.38])strut('steel',[-12.40,.58,z+a],[-12.40,1.55,z+a],.048,.052);
  }
  // Protected street-terminal cabling clearly terminates at the control body.
  screenTop('depot',-8.440,1.58,13.55,.83,.116,.75);
  box('rubber',-8.43,1.46,13.908,.56,.065,.037);
  pipe('bronze',[[-8.75,1.72,13.36],[-8.82,2.05,13.38],[-8.82,3.40,13.38],[-9.5,3.54,13.38]],.025);
  for(const y of [1.87,2.63,3.22])box('steel',-8.82,y,13.385,.086,.061,.092);
  box('iron',-8.85,1.06,13.586,.09,.21,.23);lens(-8.899,1.072,13.64,.018,.07,.07);
 }
 if(sector==='transit'){
  // Segmented kick plates are fixed to rail posts; the stair openings stay free.
  for(const [z,a,b] of [[-15.98,-8.60,6.12],[-20.01,-6.10,8.56]]){
   for(let x=a;x<b;x+=2.38){
    const d=Math.min(2.34,b-x);box('steel',x+d/2,12.113,z,d,.217,.078);
    for(const p of [x+.08,x+d-.08])box('bright',p,12.16,z+(z<-18?.05:-.05),.038,.052,.025);
   }
  }
  // Central terminal and the return sas: casings, readable connection, no narrowing.
  box('iron',0,13.10,-19.67,1.30,.16,.71);
  for(const x of [-.46,.46])pipe('bronze',[[x,12.94,-19.82],[x,12.29,-19.82],[x,12.02,-19.71]],.024);
  box('iron',.48,12.71,-19.305,.131,.205,.048);lens(.478,12.72,-19.273,.055,.092,.016);
  box('iron',-5,1.311,-58.56,.68,.122,.623);
  box('opal',-5,1.238,-58.237,.45,.022,.077);
  lens(-4.78,1.055,-58.293,.065,.068,.018);
  for(const x of [-7.237,-2.763]){
   box('iron',x,3.36,-60.501,.142,.294,.136);lens(x,3.359,-60.419,.066,.094,.020);
  }
 }
 if(sector==='tower'){
  // Main control furniture: hoods, keys, badge tray and cable strain relief.
  for(const x of [-1.85,1.85]){
   box('iron',x,1.716,-91.11,1.13,.098,.39);
   box('rubber',x,1.001,-90.57,.82,.057,.27);
   for(let k=0;k<8;k++)box('steel',x-.28+k*.08,1.040,-90.55,.057,.024,.141);
   pipe('blue',[[x,1.16,-91.24],[x+.16,1.047,-91.27],[x+.37,1.012,-91.35],[x+.43,.902,-91.56]],.018);
  }
  // Two different short status graphs rather than white rectangles.
  for(const x of [-1.85,1.85]){
   for(const y of [1.525,1.572])box('blue',x-.09,y,-91.011,.62,.011,.014);
   for(let i=0;i<8;i++){
    const h=.033+((i*(x<0?3:5)+2)%6)*.021;
    box('blue',x-.33+i*.091,1.226+h/2,-91.012,.045,h,.014);
   }
  }
  for(const x of [-.20,.20])box('bronze',x,1.011,-90.49,.045,.083,.392);
  for(const z of [-90.69,-90.30])box('bronze',0,1.010,z,.38,.070,.045);
  // West card-reader shroud fixed to the existing wall, not over the opening.
  box('iron',-13.703,1.536,-86.59,.238,.068,.361);
  box('rubber',-13.654,1.284,-86.59,.035,.06,.142);
  lens(-13.636,1.396,-86.515,.025,.048,.055);
 }
 if(sector==='vault'){
  // Server aisles each have a visible network backbone and identifiable service ends.
  for(const x of [-34,-30,-26]){
   for(const z of [-94.11,-91.02,-87.88]){
    box('iron',x,2.829,z,.628,.127,1.06);
    for(const dx of [-.285,.285])box('bright',x+dx,2.839,z,.054,.148,1.09);
   }
   for(const [z,s] of [[-93.91,-1],[-86.12,1]]){
    box('iron',x,1.70,z,.704,.631,.048);
    for(let n=0;n<6;n++)box('steel',x,1.46+n*.096,z+s*.033,.571,.024,.023);
   }
  }
  // A cradle around the existing removable module, independent of its model.
  for(const x of [-18.93,-18.54])box('bronze',x,1.106,-85.62,.054,.071,.33);
  for(const z of [-85.46,-85.78])box('iron',-18.74,1.106,z,.353,.054,.052);
  box('iron',-18.51,1.845,-85.25,.982,.082,.29);
  lens(-18.27,1.187,-85.57,.074,.038,.022);
 }
 if(sector==='dock'){
  // Buffers and latch position, outside the convoy leaf's vertical sweep.
  for(const z of [-94.13,-86.02]){
   box('iron',45.641,.42,z,.43,.84,.29);
   box('rubber',45.397,.45,z,.083,.46,.231);
   box('steel',45.654,4.58,z,.21,.272,.31);lens(45.514,4.587,z,.027,.107,.116);
   for(const y of [2.4,3.5,4.47])box('bronze',45.737,y,z,.076,.085,.29);
  }
  // Command housing fitted to the existing plinth; the lever remains exposed.
  screenTop('cargo',44.066,1.51,-84.60,.55,.124,1.06);
  for(const z of [-85.05,-84.15])box('bright',43.790,1.301,z,.036,.275,.073);
  lens(43.776,1.399,-84.807,.024,.062,.105);
  pipe('bronze',[[44.54,.56,-84.89],[44.58,.22,-85.03],[44.59,.068,-85.09]],.032);
  // Sealed civilian container: hardware in its existing collision envelope.
  for(const x of [34.14,35.86]){
   box('iron',x,1.19,-87.662,.402,.206,.067);
   strut('steel',[x-.13,1.187,-87.703],[x+.12,1.187,-87.703],.025,.023,true);
  }
  box('bronze',35,1.33,-87.705,.551,.081,.054);
  // Visible rail service beyond the opening, past the end of the walkable quay.
  // Continuous bed, side walls and a dark return replace the exposed backdrop.
  box('iron',53.55,-.17,-90.04,15.82,.35,8.35);
  box('iron',46.45,3.35,-85.48,.46,6.70,1.66);
  box('iron',46.45,3.35,-94.09,.46,6.70,.57);
  box('iron',46.45,6.36,-90.04,.46,1.10,8.48);
  for(const z of [-94.10,-85.98]){
   box('iron',53.50,3.102,z,15.50,6.37,.36);
   box('steel',53.46,.38,z+(z<-90?.19:-.19),15.37,.43,.11);
  }
  box('iron',53.52,6.13,-90.04,15.66,.35,8.36);
  box('rubber',61.12,2.96,-90.04,.28,6.28,8.30);
  for(const [x,z] of [[48.2,-90.04],[52.65,-90.04],[57.38,-90.04],[60.69,-90.04]]){
   for(const a of [-3.83,3.83]){
    box('steel',x,2.98,z+a,.32,5.97,.24);
    strut('steel',[x,5.49,z+a],[x,6.0,z+Math.sign(a)*3.25],.21,.26);
   }
   box('steel',x,5.97,z,.31,.16,6.64);
   box('iron',x,5.80,z+.73,.44,.17,.81);
   box('opal',x,5.702,z+.73,.28,.029,.60);
  }
  for(const z of [-90.86,-89.22]){
   box('rubber',53.55,.007,z,15.72,.016,.225);
   box('bright',53.56,.028,z,15.58,.024,.083);
  }
 }
 for(const [id,geometries] of bins){
  const [color,roughness,metalness,emissive,emissiveIntensity]=palette[id];
  const material=new T.MeshStandardMaterial({color,roughness,metalness,...(emissive?{emissive,emissiveIntensity}:{})});
  const m=new T.Mesh(mergeGeometries(geometries),material);m.name=sector+' / '+id;
  root.add(m);for(const g of geometries)g.dispose();
 }
 const cue=new T.MeshStandardMaterial({roughness:.5,emissiveIntensity:.72});
 for(const [x,y,z,w,h,d] of lenses){
  const l=new T.Mesh(new T.BoxGeometry(w,h,d),cue);l.position.set(x,y,z);l.name=sector+' / état';root.add(l);
 }
 const states={idle:[0xad6150,0x8c3d2c,.55],active:[0xe6b771,0xdd8a34,1.14],open:[0x92cab4,0x4ea87f,1.03]};
 let phase;
 function setPhase(next){
  if(phase===next)return;
  phase=next;const [color,glow,power]=states[next]??states.idle;
  cue.color.setHex(color);cue.emissive.setHex(glow);cue.emissiveIntensity=power;
 }
 setPhase('idle');area.add(root);
 return {root,setPhase,get phase(){return phase;}};
}
