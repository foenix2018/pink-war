// Architectural service details. The door z-plane, glass and the timed
// lighting lenses remain controlled by the original post-credits film.
export const CORRIDOR_SUPPORTS=Object.freeze({
 trunkZ:[3.48,4.27,5.29,6.32,7.36,8.19],panelZ:[4.33,5.41,6.56,7.72],openingZ:3.06,
 glassZ:1.184,wallInside:1.725,ceiling:3.45,
});
export function addCorridorFixtures(V,{black,slate,enamel,silver,bronze,rubber,olive},box,rail){
 let parts=0;
 const B=(...a)=>{box(V,...a);parts++;};
 const {trunkZ,panelZ,openingZ,glassZ,ceiling}=CORRIDOR_SUPPORTS;
 for(const q of [-1,1]){
  const X=n=>q*n;
  const wall=(m,x,y,z,w,h,d)=>B(m,X(x),y,z,w,h,d);
  // Strap the service runs to the wall; stop before the door's pocket.
  for(const [x,y,r,m] of [[1.63,2.94,.035,silver],[1.64,3.088,.041,slate]]){
   rail(V,m,trunkZ.map(z=>[X(x),y,z]),r);
   for(const z of trunkZ.slice(1,-1)){
    wall(black,1.714,y,z,.055,.189,.099);
    wall(bronze,1.638,y,z,.118,.089,.092);
   }
  }
  for(const z of [3.49,8.165])wall(enamel,1.68,3.013,z,.109,.318,.14);
  for(const z of [4.57,6.70]){
   rail(V,rubber,[[X(1.635),2.939,z-.18],[X(1.634),2.849,z],[X(1.635),2.53,z],[X(1.655),2.397,z+.09]],.028);
   wall(silver,1.682,2.551,z,.107,.079,.087);
   wall(slate,1.673,2.337,z+.09,.145,.253,.207);
   wall(bronze,1.59,2.349,z+.11,.030,.072,.062);
  }

  // Recessed edge trim is part of the window, not a grille across the sightline.
  wall(slate,1.301,1.52,glassZ+.121,.145,2.59,.094);
  wall(rubber,1.253,1.512,glassZ+.173,.018,2.55,.032);
  for(const y of [.35,1.26,2.19,2.71])wall(silver,1.345,y,glassZ+.169,.023,.028,.019);
  wall(enamel,1.650,2.66,openingZ+.269,.137,.38,.070);
  wall(black,1.58,2.628,openingZ+.31,.023,.162,.133);
  wall(olive,1.57,2.665,openingZ+.327,.023,.073,.052);
  for(const z of panelZ){
   wall(slate,1.710,.147,z,.035,.224,.98);
   wall(enamel,1.687,.190,z+.084,.052,.098,.84);
   wall(silver,1.655,.194,z+.42,.031,.061,.045);
  }
  for(const z of [7.55,6.32,5.09,3.86]){
   // The existing diffuser stays timed. Its housing now meets the ceiling.
   wall(black,.688,ceiling-.041,z,.219,.087,.329);
   wall(silver,.852,ceiling-.091,z+.092,.051,.035,.065);
  }
 }
 B(enamel,0,2.856,glassZ+.121,2.79,.139,.13);
 B(rubber,0,2.798,glassZ+.166,2.542,.033,.031);
 B(rubber,0,.224,glassZ+.164,2.545,.025,.031);
 B(slate,0,.012,openingZ+.39,2.90,.045,.176);
 B(black,0,.149,glassZ+.317,2.59,.032,.222);
 return {parts,panels:panelZ.length,trunks:4,windowWidth:2.488};
}
