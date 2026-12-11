// Service furniture and hanger outside the existing reveal volume. The
// choreography, lens, light sources, props inside the chamber and voxels are not inputs.
export const RECONSTRUCTION_SHELL=Object.freeze({
 centerZ:-2.16,ringRadius:1.55,ringTop:3.697,ceiling:3.85,backWall:-4.635,
});
export function addReconstructionFixtures(V,{black,slate,enamel,silver,bronze,rubber,olive,white},box,rail){
 let parts=0;
 const B=(...a)=>{box(V,...a);parts++;};
 const {centerZ,ceiling,backWall}=RECONSTRUCTION_SHELL;
 // The ring meets the ceiling on a bolted paired cradle.
 B(slate,0,3.765,centerZ,2.74,.178,.62);
 for(const x of [-.99,.99]){
  B(black,x,3.827,centerZ,.398,.074,.913);
  for(const dz of [-.315,.315])B(silver,x,3.78,centerZ+dz,.072,.036,.076);
  B(enamel,x,3.744,centerZ,.416,.10,.45);
  B(olive,x,3.776,centerZ-.355,.14,.118,.165);
  rail(V,rubber,[[x,3.76,centerZ-.40],[x,3.756,centerZ-.75],[x,3.752,backWall+.23],[x,3.66,backWall+.075]],.032);
  B(slate,x,3.727,backWall+.067,.214,.236,.133);
 }
 // Closed auxiliary filtration housings against the back wall.
 for(const x of [-2.54,2.54]){
  B(slate,x,.069,backWall+.343,.89,.158,.662);
  B(enamel,x,1.10,backWall+.37,.84,1.91,.713);
  B(black,x,1.02,backWall+.731,.682,1.61,.045);
  B(x<0?olive:slate,x,1.534,backWall+.768,.622,.632,.058);
  B(silver,x+.22,1.526,backWall+.809,.046,.16,.031);
  B(black,x,.714,backWall+.761,.605,.40,.038);
  for(let i=0;i<6;i++)B(silver,x,.551+i*.062,backWall+.788,.554,.022,.035);
  B(white,x-.12,1.70,backWall+.803,.168,.061,.009);
  B(black,x,2.063,backWall+.343,.77,.072,.611);
  rail(V,bronze,[[x+.12,2.084,backWall+.16],[x+.12,2.41,backWall+.16],[x+.12,2.57,backWall+.082],[x+.12,3.25,backWall+.082]],.026);
  for(const y of [2.41,2.79,3.20])B(slate,x+.12,y,backWall+.062,.10,.052,.131);
  B(olive,x+.12,3.277,backWall+.092,.17,.167,.189);
 }

 // Maintenance bench at the side of the glass, never in the observation line.
 const x=-2.50,z=-2.69;
 B(enamel,x,.96,z,1.03,.095,1.37);
 B(silver,x,1.009,z,.95,.012,1.30);
 B(black,x,.927,z+.67,.983,.071,.071);
 for(const u of [-.406,.406])for(const v of [-.55,.55]){
  B(slate,x+u,.46,z+v,.065,.925,.062);
  B(rubber,x+u,.0165,z+v,.11,.053,.106);
 }
 B(slate,x,.333,z,1.00,.068,1.15);
 B(olive,x,.445,z-.20,.63,.162,.56);
 B(black,x,1.036,z-.05,.65,.045,.58);
 for(const zz of [-.286,.180])B(silver,x,1.068,z+zz,.606,.037,.048);
 B(olive,x-.212,1.112,z-.080,.157,.166,.294);
 B(enamel,x+.04,1.103,z-.088,.221,.095,.284);
 B(white,x+.24,1.064,z-.007,.083,.045,.214);
 for(const zz of [.17,.29,.45])B(black,x+.406,.89,z+zz,.068,.084,.067);
 return {parts,serviceBenches:1,filterBanks:2,ceilingCradles:1,roofDatum:ceiling};
}
