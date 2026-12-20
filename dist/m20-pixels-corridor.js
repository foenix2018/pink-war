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
 // Guide rails and service header: the moving leaves stop cleanly inside both pockets.
 B(silver,0,.042,openingZ+.36,2.72,.016,.027);
 B(rubber,0,.034,openingZ+.411,2.72,.013,.028);
 B(slate,0,.012,openingZ+.39,2.90,.045,.176);
 B(black,0,.149,glassZ+.317,2.59,.032,.222);
 return {parts,panels:panelZ.length,trunks:4,windowWidth:2.488};
}

// Real radiused profiles; the doorway still has the original slide and clearance.
function roundedXY(path,w,h,r){
 const x=w*.5,y=h*.5;
 path.moveTo(-x+r,-y);path.lineTo(x-r,-y);path.quadraticCurveTo(x,-y,x,-y+r);
 path.lineTo(x,y-r);path.quadraticCurveTo(x,y,x-r,y);path.lineTo(-x+r,y);
 path.quadraticCurveTo(-x,y,-x,y-r);path.lineTo(-x,-y+r);path.quadraticCurveTo(-x,-y,-x+r,-y);path.closePath();
 return path;
}
function shaped(T,A,mat,w,h,r,z,{at=[0,0,0],hole=null,bevel=.024,compact=false}={}){
 const form=roundedXY(new T.Shape(),w,h,r);
 if(hole)form.holes.push(roundedXY(new T.Path(),...hole));
 const g=new T.ExtrudeGeometry(form,{depth:z,curveSegments:compact?6:11,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:compact?2:3});
 g.translate(...at);A.add(g,mat,null,false);g.dispose();
}
export function addRoundedDoorway(T,A,{black,slate,enamel,silver,rubber},{compact=false}={}){
 shaped(T,A,slate,3.39,3.16,.41,.162,{at:[0,1.595,3.326],hole:[2.91,2.832,.33],bevel:.034,compact});
 shaped(T,A,enamel,3.192,3.015,.377,.065,{at:[0,1.580,3.516],hole:[2.91,2.832,.33],bevel:.023,compact});
 shaped(T,A,black,2.972,2.876,.348,.022,{at:[0,1.58,3.590],hole:[2.869,2.792,.315],bevel:.009,compact});
 shaped(T,A,silver,3.168,2.991,.365,.009,{at:[0,1.580,3.602],hole:[3.132,2.957,.343],bevel:.005,compact});
 shaped(T,A,rubber,2.887,2.813,.323,.016,{at:[0,1.58,3.598],hole:[2.851,2.767,.303],bevel:.005,compact});
}
export function addRoundedDoorLeaf(T,A,{black,slate,enamel,silver,bronze,olive},doorSide,{compact=false}={}){
 const k=doorSide;
 shaped(T,A,enamel,1.43,2.85,.137,.22,{at:[0,0,-.114],bevel:.025,compact});
 shaped(T,A,slate,1.303,2.49,.18,.043,{at:[0,.018,.116],bevel:.022,compact});
 shaped(T,A,enamel,1.123,1.66,.25,.033,{at:[0,.242,.173],bevel:.026,compact});
 shaped(T,A,black,1.003,1.449,.214,.010,{at:[0,.243,.223],bevel:.012,compact});
 shaped(T,A,slate,.941,1.372,.197,.028,{at:[0,.244,.234],bevel:.017,compact});
 shaped(T,A,silver,1.007,.143,.065,.028,{at:[0,-.859,.168],bevel:.018,compact});
 shaped(T,A,black,.17,.48,.082,.021,{at:[-k*.466,-.178,.268],bevel:.010,compact});
 shaped(T,A,olive,.118,.377,.057,.032,{at:[-k*.466,-.178,.290],bevel:.012,compact});
 shaped(T,A,bronze,.048,.193,.022,.021,{at:[-k*.466,-.178,.336],bevel:.009,compact});
}
