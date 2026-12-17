export const ORME_RELAY_FIXING=Object.freeze({
 x:20.181,z:92,yaw:Math.PI/2,support:'mur ouest · poste Orme',
});
export function finishOrmeRelay(M,part,low){
 part(M.plate,1.22,1.84,.12,0,1.08,.054);
 part(M.dark,.98,.71,.24,0,1.38,.215);
 part(M.steel,.93,.56,.05,0,1.42,.356);
 part(M.black,.80,.43,.028,0,1.44,.392);
 part(M.plate,1.05,.076,.29,0,1.02,.37);
 part(M.dark,.63,.048,.17,-.084,1.069,.402);
 for(let i=0;i<5;i++)part(M.steel,.069,.018,.060,-.313+i*.092,1.100,.432);
 for(const x of [-.50,.50])for(const y of [.30,1.88])part(M.steel,.057,.057,.032,x,y,.13);
 for(let j=0;j<(low?3:6);j++)part(M.steel,.118,.020,.023,.33,1.23+j*.051,.385);
 for(const x of [-.43,.43])part(M.steel,.064,.30,.21,x,.85,.23);
}
export function layOrmeDeck(M,r,floorRect){
 const gap=.027;
 floorRect(M.floorJoint,r.x1,r.x2,r.z1,r.z2,-.006);
 for(let j=0,z=r.z1;z<r.z2-.05;j++){
  const end=Math.min(r.z2,z+[3.26,4.4,3.8,4.12][j%4]);
  for(let i=0,x=r.x1;x<r.x2-.05;i++){
   const to=Math.min(r.x2,x+(i===0?2.54+(j%3)*1.31:[4.8,5.3,4.3][(i+j)%3]));
   floorRect((i+j)%5===0?M.floorTile:M.concrete,x+gap/2,to-gap/2,z+gap/2,end-gap/2,0);
   x=to;
  }
  z=end;
 }
}
export function finishOrmePost(M,{floorRect,piece},low){
 // Existing doorway is x=20, z=88 +/- 1.5. Nothing covers the opening or changes its collider.
 for(const x of [19.63,20.46])floorRect(M.plate,x-.36,x+.36,86.67,89.33,.017);
 for(const z of [86.40,89.60]){
  piece(M.steel,20.19,.042,z,.17,2.88,.112);
  for(const y of [.29,1.27,2.60])piece(M.dark,20.29,y,z,.041,.067,.053);
 }
 piece(M.plate,20.20,3.012,88,.19,.16,3.16);
 // Replace the visual floor locally with laid stone/concrete and three independent access plates.
 for(const [x,z,w,d] of [[22.67,88,2.71,2.62],[25.20,88,2.29,2.62],[27.16,88,1.53,2.62],
 [22.05,91.12,2.15,3.40],[24.33,91.81,2.32,2.06],[23.36,94.08,4.35,1.95]]){
  floorRect(M.concrete,x-w/2,x+w/2,z-d/2,z+d/2,.016);
 }
 for(const x of [21.37,22.58,23.82]){
  floorRect(M.dark,x-.585,x+.585,90.13,90.39,.023);
  for(let i=0;i<(low?6:9);i++)piece(M.steel,x+(i-(low?2.5:4))*(low?.16:.108),.024,90.26,.045,.014,.19);
 }
 // Skirting, two cable feeds, and their fixed bands connect to the visible relay.
 for(const z of [84.73,92.79])piece(M.steel,20.223,.01,z,.089,.23,z<88?3.29:6.14);
 for(const x of [20.305,20.417]){
  const z=x<20.4?92.44:92.58;
  piece(M.rust,x,1.99,z,.049,1.46,.049);
  piece(M.rust,x,3.402,93.89,.049,.049,2.83);
  for(const y of [2.26,2.86,3.31])piece(M.steel,x-.038,y,z,.128,.053,.085);
  for(const anchor of [93.03,94.64])piece(M.steel,x-.048,3.414,anchor,.137,.070,.067);
 }
 piece(M.dark,20.33,3.139,95.32,.30,.30,.35);
 for(const z of [89.91,91.99,94.07])for(const x of [22.25,24.83]){
  piece(M.plate,x,3.525,z,2.55,.058,2.043);
  piece(M.steel,x,3.50,z-.93,2.38,.026,.071);
 }
 for(const x of [21.21,23.02,24.83])piece(M.steel,x,3.48,92.02,.091,.11,6.17);
 // Recessed desk face occupies only the footprint of the old desk collider.
 piece(M.plate,32,1.045,84,5.92,.055,1.34);
 for(const x of [29.47,34.53]){
  piece(M.dark,x,.105,84.00,.60,.90,1.20);
  for(const y of [.31,.59,.85]){
   piece(M.steel,x,y,84.614,.56,.187,.041);
   piece(M.dark,x,y+.095,84.647,.198,.043,.039);
  }
 }
 for(const x of [30.59,32,33.41]){
  piece(M.plate,x,1.102,83.67,1.25,.126,.44);
  piece(M.screenOff,x,1.23,83.66,1.13,.027,.29);
 }
 return ['jambages','linteau','seuil','dalles','drains','plinthes','conduits','faux plafond','pupitre','relais'];
}
