// Ligne 9: visible track hardware only. No walkable surface or collision is changed.
export const M05_LOW_TRACK = Object.freeze({x1:-62,x2:-40,z1:68,z2:76,axis:72});
export const M05_SEEPAGE = Object.freeze([[-58.6,69.12,2.50,.43],[-51.4,68.98,3.55,.59],[-44.9,69.15,1.81,.42],[-48.25,74.62,1.17,.23],[-57.05,74.57,.82,.22]]);
export function finishM05LowTrack(M,{box,piece,floorRect},{low=false}={}){
  const features=['ballast','traverses','rail','plaques d’appui','éclisses','dalles','drains','conduite','boîtiers','seuil'];
  const x1=-61.79,x2=-40.21;
  for(let i=0;i<30;i++){
    const x=-61.44+i*.714, w=.225+.014*(i%3);
    box(M.concrete,x-w/2,x+w/2,.006,.056,70.84-(i%3)*.035,73.16+(i%3)*.035);
    for(const z of [71.2,72.8]){
      box(M.dark,x-.135,x+.135,.056,.076,z-.126,z+.126);
      if(!low||i%2===0)for(const dz of [-.096,.096])piece(M.steel,x,.076,z+dz,.052,.025,.042);
    }
  }
  for(const z of [71.2,72.8]){
    box(M.rail,x1,x2,.076,.094,z-.071,z+.071);
    box(M.rail,x1,x2,.094,.162,z-.024,z+.024);
    box(M.rail,x1,x2,.162,.192,z-.049,z+.049);
    for(const x of [-55.73,-48.65,-42.20]){
      for(const s of [-1,1])box(M.steel,x-.265,x+.265,.101,.153,z+s*.041-.014,z+s*.041+.014);
    }
  }
  // The maintenance path sits opposite the main seepage, and never narrows the opening.
  for(const [a,b] of [[-61.8,-59.2],[-59.2,-55.89],[-55.89,-52.25],[-52.25,-48.16],[-48.16,-45.2],[-45.2,-42.24],[-42.24,-40.15]]){
    floorRect(M.concrete,a+.017,b-.017,74.1,75.61,.011);
  }
  for(const x of [-59.21,-52.24,-45.18]){
    box(M.dark,x-.31,x+.31,.006,.023,75.11,75.51);
    for(let i=-3;i<=3;i++)piece(M.steel,x+i*.076,.023,75.31,.027,.014,.34);
  }
  piece(M.rust,-51, .49,68.28,20.8,.18,.16);
  for(const x of [-61.07,-57.45,-53.75,-50.82,-46.25,-41.15])piece(M.steel,x,.43,68.27,.13,.29,.26);
  for(const x of [-55.86,-46.79]){
    piece(M.dark,x,1.18,68.28,.47,.54,.24);
    piece(M.plate,x,1.22,68.42,.39,.45,.071);
    piece(M.steel,x,.665,68.31,.05,.52,.056);
  }
  for(const x of [-61.92,-40.12])floorRect(M.plate,x-.045,x+.045,70.05,73.95,.016);
  return {features,sleepers:30,rails:2};
}
export function m05SeepageOutline(phase,low){
  const count=low?24:40;
  return Array.from({length:count},(_,i)=>{
    const a=2*Math.PI*i/count;
    const r=1+.101*Math.sin(2*a+phase)+.055*Math.cos(3*a-phase)+.033*Math.sin(5*a+phase);
    return [Math.cos(a)*r,Math.sin(a)*r];
  });
}
