// Structures draw against the existing ceiling and walls. No new lamps, no
// new objects in the player capsule, no amendment to the flood volumes.
export function renderLigne9UpperSpaces(M,piece,{low=false}={}){
 let pieces=0;
 const add=(...p)=>{piece(...p);pieces++;};
 // Tile/suspension soffit above the ticket lanes, with inspection grilles.
 for(const x of [-12.18,-6.18,6.18,12.18]){
  add(M.dark,x,5.78,-60,.42,.16,23.20);
  add(M.plate,x,5.727,-60,.52,.056,23.16);
  for(const z of [-69,-64.5,-60,-55.5,-51]){
   add(M.steel,x,5.786,z,.59,.22,.11);
   add(M.whiteTile,x,5.933,z,.85,.042,1.58);
  }
  for(const z of [-67.12,-58.1,-52.7]){
   add(M.dark,x,5.704,z,.50,.040,1.16);
   for(let rib=0;rib<6;rib++)add(M.steel,x,5.685,z-.45+rib*.18,.43,.021,.033);
  }
 }
 // Tunnel galleries have a cable tray at the north side and a separate
 // drain return; the cage lights use the opposite side.
 for(const [z,m] of [[37.26,M.plate],[36.79,M.rust]]){
  add(m,-15,2.95,z,89.3,.16,.29);
  for(let x=-58;x<30;x+=low?6:4.7){
   add(M.steel,x,2.89,z,.20,.095,.34);
   add(M.dark,x,3.073,z,.105,.128,.16);
  }
 }
 // Historic high-water line follows the authored basin limits, not the
 // advancing hazard's collider. It remains on the walls after pumping.
 for(const z of [34.18,37.82]){
  for(const [a,b] of z<36?[[-40,0]]:[[-40,-19.57],[-16.44,0]]){
   const x=(a+b)/2,d=b-a;add(M.rust,x,1.258,z,d,.033,.02);
   add(M.trackbed,x,1.204,z+Math.sign(36-z)*.006,d,.045,.02);
  }
 }
 // Pump hall: heavier support across the two machinery bays, above lamps.
 for(const z of [23.9,30.2,38.7,47.9]){
  add(M.dark,-77,13.63,z,33.25,.25,.19);
  for(const y of [13.55,13.9])add(M.steel,-77,y,z,33.25,.073,.40);
  for(const x of [-92,-62]) add(M.plate,x,13.37,z,.36,.53,.73);
 }
 for(const x of [-82.7,-77.4]){
  add(M.rust,x,13.18,36.1,.35,.23,30.8);
  for(const z of [22.8,28.5,35,41.5,49.05]){
   add(M.plate,x,13.14,z,.42,.31,.095);
   add(M.steel,x,13.424,z,.105,.53,.13);
  }
 }
 return pieces;
}
