// Service antechamber, south of the existing round supervision room.
// Room geometry and collision derive from the same world-space measurements.
export const SUP_ROOM=Object.freeze({x1:39.46,x2:74.75,z1:-59.74,z2:-40.25,y:6.42,depth:.19});
export const SUP_DESKS=Object.freeze([43.55,49.70,55.88].map((x,i)=>Object.freeze({x,z:-41.76,w:[3.35,3.8,3.59][i],d:1.55,h:1.96})));
export const SUP_BANKS=Object.freeze([61.35,64.57,67.37,70.43,73.03].map((x,i)=>Object.freeze({x,z:-41.07,w:[2.17,2.52,1.98,2.26,1.88][i],d:1.24,h:[2.94,3.25,2.70,3.09,2.61][i]})));
export const SUP_GRID=Object.freeze([-58.20,-54.78,-48.80,-43.05]);
export const SUP_ROOM_LIGHTS=Object.freeze([
 [43.75,-48.44,49.5,-47.4,124],[53.65,-47.87,53.35,-43.88,138],
 [64.55,-47.74,63.89,-43.36,131],[69.94,-56.1,67.35,-51.51,118],
 [56.42,-56.70,56.15,-56.35,131],[44.52,-56.0,48.88,-55.15,101]
].map(([x,z,a,b,intensity])=>Object.freeze({x,z,y:5.82,aim:[a,.20,b],color:0xc2ecfa,range:15,intensity,angle:.76})));

export function supervisionRoomColliders(){
 const r=SUP_ROOM;
 return [{kind:'sup-room-ceiling',surface:'metal',x:(r.x1+r.x2)/2,z:(r.z1+r.z2)/2,hx:(r.x2-r.x1)/2,hz:(r.z2-r.z1)/2,y:r.y,height:r.depth,navPad:.16},
  ...SUP_DESKS.map(q=>({kind:'sup-room-desk',surface:'metal',x:q.x,z:q.z,hx:q.w*.5,hz:q.d*.5,y:0,height:1.17,navPad:.44})),
  ...SUP_BANKS.map(q=>({kind:'sup-room-cabinet',surface:'metal',x:q.x,z:q.z,hx:q.w*.5,hz:q.d*.5,y:0,height:q.h,navPad:.44})),
 ];
}
export function supervisionRoomShelter(x,z){
 const r=SUP_ROOM;
 return x>r.x1&&x<r.x2&&z>r.z1&&z<r.z2?r.y+r.depth:-Infinity;
}

const X=[39.46,42.80,46.84,50.2,54.95,59.02,62.36,66.94,70.77,74.75];
const Z=[-59.74,-56.48,-51.05,-46.92,-43.2,-40.25];
export function supervisionCeilingPanels(){
 const tiles=[];
 for(let j=1;j<Z.length;j++)for(let i=1;i<X.length;i++){
  const n=j%2?.48:0,a=X[i-1]+(i===1?0:n),b=X[i]+(i===X.length-1?0:n);
  tiles.push({i,j,x1:a+.014,x2:b-.014,z1:Z[j-1]+.014,z2:Z[j]-.014});
 }
 return tiles;
}

export function createSupervisionSideScreens(T){
 const maps=[],media=[];
 for(const [i,title] of ['RELAIS / ÉTAT DE LIAISON','SUPERVISION / DIAGNOSTIC'].entries()){
  const c=document.createElement('canvas');c.width=256;c.height=112;
  const g=c.getContext('2d');g.fillStyle='#061820';g.fillRect(0,0,256,112);
  g.fillStyle='#143441';g.fillRect(5,25,246,79);
  g.fillStyle='#a5dbe7';g.font='bold 12px sans-serif';g.fillText(title,12,17);
  for(let n=0;n<6;n++){
   const h=12+8*((n*3+i*2)%5);g.fillStyle=n%3===0?'#84c1cb':'#41738a';g.fillRect(13+n*15,88-h,8,h);
  }
  g.strokeStyle=i===0?'#7edde7':'#9e94bf';g.lineWidth=1.3;
  for(let k=0;k<3;k++){
   g.beginPath();
   for(let j=0;j<42;j++){const x=116+j*2.9,y=41+k*18+2.7*Math.sin(j*(.42+.11*k)+i)+2.5*Math.cos(j*.8+k);if(j)g.lineTo(x,y);else g.moveTo(x,y);}
   g.stroke();
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;maps.push(map);
  media.push(new T.MeshBasicMaterial({map,color:0xbbc5c6,toneMapped:false,name:title}));
 }
 return {media,dispose(){for(const t of maps)t.dispose();for(const m of media)m.dispose();}};
}

export function renderSupervisionAntechamber({M,piece,box,quad,floorRect,screens,low}){
 const r=SUP_ROOM,tiles=supervisionCeilingPanels();
 // Solid plate backing; ceiling finish split into offset steel modules.
 box(M.bayBacking,r.x1,r.x2,r.y,r.y+r.depth,r.z1,r.z2,{skip:[]});
 for(const t of tiles){
  const m=(t.i+2*t.j)%5===0?M.supAnodized:M.supCeiling;
  quad(m,[t.x1,r.y-.014,t.z1],[t.x2-t.x1,0,0],[0,0,t.z2-t.z1]);
 }
 const xc=(r.x1+r.x2)/2;
 for(const z of SUP_GRID){
  piece(M.graphite,xc,6.12,z,r.x2-r.x1,.29,.24);
  piece(M.helixSteel,xc,6.081,z,r.x2-r.x1,.067,.35);
  for(const x of [40.3,50.19,64.78,74.2]){
   piece(M.agedSteel,x,6.55,z,.108,14-6.55,.107);
   piece(M.helixSteel,x,13.95,z,.33,.06,.30);
  }
 }
 for(const x of [40.1,48.58,58.4,68.4,74.4])
  piece(M.agedSteel,x,6.18,(r.z1+r.z2)*.5,.19,.22,r.z2-r.z1);
 // Wrap the concrete perimeter in removable steel panels; hardware is flush.
 const w1=40.11,w2=74.75;
 for(let i=0,x=w1;x<w2-.12;i++){
  let b=Math.min(w2,x+[2.78,3.51,3.23,4.27][i%4]);if(w2-b<.36)b=w2;
  const m=i%3===0?M.supAnodized:M.bayBacking;
  piece(m,(x+b)*.5,.17,-40.36,b-x-.038,3.42,.23);
  piece(M.graphite,(x+b)*.5,0,-40.40,b-x-.024,.18,.27);
  piece(M.agedSteel,(x+b)*.5,3.57,-40.44,b-x-.028,.098,.19);
  piece(M.supCeiling,(x+b)*.5,3.694,-40.32,b-x-.044,2.70,.16);
  x=b;
 }
 for(let z=-54.20,i=0;z<-40.45;i++){
  const b=Math.min(-40.25,z+[2.72,3.55,2.92][i%3]);
  piece(i%2?M.supAnodized:M.bayBacking,74.65,.17,(z+b)*.5,.22,3.42,b-z-.045);
  piece(M.supCeiling,74.68,3.694,(z+b)*.5,.19,2.70,b-z-.048);
  piece(M.agedSteel,74.57,3.572,(z+b)*.5,.24,.098,b-z-.035);
  z=b;
 }
 // Ladder tray under the panels, elbows on the wall and cable drops behind the consoles.
 for(const x of [41.38,72.05]){
  const z=(r.z1+r.z2)*.5;
  for(const s of [-1,1])piece(M.agedSteel,x+s*.25,5.63,z,.075,.19,r.z2-r.z1-.86);
  for(let zz=r.z1+.93;zz<r.z2-.56;zz+=low?1.06:.68)
   piece(M.helixSteel,x,5.59,zz,.57,.055,.092);
  for(const zz of SUP_GRID){
   piece(M.steel,x,5.75,zz,.095,.64,.099);
   piece(M.helixSteel,x,6.349,zz,.29,.060,.18);
  }
 }
 for(const y of [2.78,3.02,3.27])piece(M.agedSteel,56.78,y,-40.54,30.18,.091,.13);
 for(const x of [42.18,49.1,55.45,62.06,68.65,71.86]){
  piece(M.helixSteel,x,2.69,-40.56,.117,.75,.22);
  piece(M.graphite,x,1.12,-40.49,.195,2.22,.19);
 }
 for(const l of SUP_ROOM_LIGHTS){
  const {x,z,y}=l;
  for(const s of [-1,1]){
   piece(M.agedSteel,x+s*.78,y+.15,z,.067,r.y-y-.15,.077);
   piece(M.helixSteel,x+s*.78,r.y-.064,z,.22,.059,.19);
  }
  piece(M.graphite,x,y+.033,z,2.50,.131,.49);
  piece(M.helixSteel,x,y-.011,z,2.58,.052,.53);
  for(const s of [-1,1])piece(M.coolOpal,x,y-.026,z+s*.11,2.22,.024,.131);
 }
 for(const [i,q] of SUP_DESKS.entries()){
  const {x,z,w,d}=q;
  // Open leg structure, braced rear and sloped operator deck. Face points into room.
  piece(M.helixSteel,x,1.015,z,w,.153,d);
  piece(M.graphite,x,1.173,z-.19,w-.14,.031,.58);
  piece(M.agedSteel,x,.136,z+.49,w-.42,.785,.14);
  for(const s of [-1,1]){
   const u=x+s*(w*.5-.26);
   piece(M.agedSteel,u,0,z,.21,1.014,d*.80);
   piece(M.helixSteel,u,0,z,.45,.082,d-.104);
   piece(M.graphite,x+s*.63,1.166,z+.08,.105,.32,.115);
  }
  quad(M.bayBacking,[x-w/2+.088,1.166,z+.372],[w-.176,0,0],[0,.28,-.73]);
  const m=screens[i%2];
  piece(M.graphite,x,1.39,z+.068,w-.43,.55,.211);
  for(const s of [-1,1]){
   piece(M.helixSteel,x+s*(w*.5-.26),1.417,z-.041,.071,.500,.053);
   piece(m,x+s*(w*.25-.08),1.487,z-.046,w*.435,.354,.022);
   piece(M.graphite,x+s*.59,1.18,z-.345,.68,.039,.18);
  }
  piece(M.ledBlue,x,1.245,z-.738,w*.63,.023,.009);
  for(const offset of [-.54,-.27,.20,.43]){
   piece(M.agedSteel,x+offset,1.219,z-.48,.16,.026,.097);
  }
 }
 for(const [i,q] of SUP_BANKS.entries()){
  const {x,z,w,d,h}=q;
  piece(M.graphite,x,0,z,w-.19,.159,d-.04);
  piece(M.agedSteel,x,.159,z,w,h-.159,d);
  piece(M.supAnodized,x,h-.14,z,w+.023,.14,d+.028);
  for(const s of [-1,1])piece(M.helixSteel,x+s*(w*.5-.072),.16,z-d*.508,.071,h-.28,.085);
  piece(M.bayBacking,x,.41,z-d*.517,w-.19,h-.56,.069);
  const count=i%2?4:3;
  for(let k=0;k<count;k++){
   const y=.53+(k+.5)*(h-.91)/count;
   piece(M.graphite,x,y-.094,z-d*.56,w-.42,.21,.03);
   for(let row=0;row<(low?3:5);row++)
    piece(M.agedSteel,x,y+(row-1)*.025,z-d*.592,w-.64,.012,.014);
   piece(k===0&&i===2?M.ledMagenta:M.ledBlue,x+w*.29,y+.13,z-d*.566,.12,.028,.022);
  }
  floorRect(M.joinSeal,x-w*.49,x+w*.49,z-d*.575,z+d*.52,.012);
 }
 return {panels:tiles.length,desks:SUP_DESKS.length,banks:SUP_BANKS.length,lamps:SUP_ROOM_LIGHTS.length};
}
