const columnX=4.68,columnZ=1.65;
const stairWidth=5.64,stairRun=.47,stairRise=.20,stairStart=2.18;
const tiers=Array.from({length:4},(_,i)=>({z:stairStart+(i+.5)*stairRun,h:(4-i)*stairRise}));
export const ORDRE_DISPLAY_RISE=7.16;
export const ORDRE_DISPLAY_SCALE=[1.93,2.08,1.70];
export const ORDRE_INSPECTION={eye:[-1.42,1.57,12.25],target:[0,5.36,.25],fov:54};
export const ordreAisle=p=>({left:p.x-2.67,right:p.x+2.67,back:p.z+4.06,front:p.z+15.80});

export function ordreDisplayCollisions(p){
 const solid=(x,z,w,d,height,kind)=>({id:kind+':'+x+':'+z,kind,x:p.x+x,z:p.z+z,y:p.y,hx:w/2,hz:d/2,height,navPad:.08});
 return [
  {...solid(0,-.50,6.52,5.36,.80,'socle ORDRE'),walkableSurface:true,groundSurface:true,surface:'concrete'},
  solid(0,-.46,4.80,4.80,2.55,'optique centrale ORDRE'),
  ...tiers.map(({z,h})=>({...solid(0,z,stairWidth,stairRun,h,'marche ORDRE'),walkableSurface:true,groundSurface:true,surface:'concrete'})),
  solid(0,-5.24,7.18,.23,11.66,'cloison ORDRE'),
  solid(-5.85,-.20,.74,12.84,11.76,'mur technique ORDRE'),
  solid(6.91,7.25,1.16,7.76,3.54,'baies ORDRE'),
  solid(-5.15,-2.72,.72,5.12,3.54,'baies ORDRE'),
  ...[-1,1].map(side=>solid(side*columnX,columnZ,1.38,1.48,11.72,'projecteur ORDRE'))
 ];
}

export function renderOrdreChamber(p,{box,rounded,cyl,beam,lathe,light,compact}){
 const P=(x,y,z)=>[p.x+x,p.y+y,p.z+z];
 const B=(x,y,z,w,h,d,m)=>box(...P(x,y,z),w,h,d,m);
 const R=(x,y,z,w,h,d,m)=>rounded(...P(x,y,z),w,h,d,m);
 const C=(x,y,z,r,h,m)=>cyl(...P(x,y,z),r,h,m);
 const I=(a,b,r,m,g)=>beam(P(...a),P(...b),r,m,g);
 const L=(x,y,z,color,energy,range)=>light(...P(x,y,z),color,energy,range);
 // The service stair and foundation share dimensions with the world colliders.
 B(0,.29,-.50,6.52,.58,5.36,'concrete');
 B(0,.69,-.50,6.42,.22,5.35,'dark');
 for(const {z,h} of tiers){
  B(0,h/2,z,stairWidth,h,stairRun,'concrete');
  B(0,h-.065,z+stairRun*.49,stairWidth,.075,.025,'steel');
  for(const s of [-1,1])B(s*2.50,h-.084,z+stairRun*.52,.24,.046,.023,'warm');
 }
 lathe(...P(0,.80,-.46),[[2.63,0],[2.63,.16],[2.54,.24],[2.33,.95],[2.12,1.10],[1.55,1.10]],'dark',16);
 lathe(...P(0,1.90,-.46),[[1.54,0],[1.54,.18],[1.34,.26],[1.34,.54],[1.17,.65],[.63,.65]],'steel',24);
 C(0,2.19,-.46,1.36,.11,'redPaint');
 C(0,2.31,-.46,1.22,.13,'ordreFilament');
 C(0,2.55,-.46,.86,.075,'ordreFilament');
 const plates=compact?10:16;
 for(let j=0;j<plates;j++){
  const a=2*Math.PI*j/plates,dx=Math.sin(a),dz=Math.cos(a);
  I([dx*2.71,1.00,-.46+dz*2.71],[dx*2.34,1.75,-.46+dz*2.34],.16,'steel','cyl');
  R(dx*2.68,.96,-.46+dz*2.68,.15,.13,.15,'steel');
 }
 // A machined heat exchanger faces the aisle beneath the optic.
 R(0,1.22,1.95,1.66,.61,.25,'steel');
 B(0,1.22,2.093,1.48,.46,.046,'ordVoid');
 for(let i=0;i<17;i++)B(-.67+i*.084,1.22,2.126,.031,.39,.042,'steel');
 for(const q of [-1,1]){
  const x=q*columnX,z=columnZ;
  R(x,.55,z,1.38,1.10,1.48,'concrete');
  R(x,1.17,z,1.12,.25,1.25,'dark');
  B(x,6.41,z,.75,10.36,.88,'dark');
  for(const v of [-1,1]){
   B(x+v*.39,6.31,z+.19,.18,10.18,.40,'steel');
   B(x+v*.28,6.31,z+.454,.058,9.96,.07,'copper');
  }
  for(const y of [2.28,5.14,8.48,10.88]){
   R(x,y,z+.10,1.10,.31,1.14,'steel');
   for(const v of [-1,1])C(x+v*.44,y+.16,z+.49,.057,.058,'dark');
  }
  for(const y of [4.70,7.88]){
   const emit=[x-q*.92,y,z-.32],base=[x-q*.32,y,z];
   I(base,emit,.32,'dark','cyl');
   const end=[emit[0]-q*.13,y,emit[2]-.07];
   I(emit,end,.245,'steel','cyl');I(end,[end[0]-q*.041,y,end[2]-.025],.163,'ordreFilament','cyl');
   for(const side of [-1,1])I([x-q*.26,y+side*.25,z+.10],[emit[0]+q*.34,y+side*.24,emit[2]],.075,'steel','cyl');
  }
  // Tubular harnesses take power from the lower transformer to each carriage.
  for(let i=0;i<3;i++){
   const k=i*.104,run=[[x+q*.50,2.13,z+.21+k],[x+q*.60,2.98,z+.21+k],[x+q*.58,4.24,z+.21+k],[x+q*.43,5.0,z+.21+k],[x+q*.41,10.84,z+.21+k]];
   for(let j=1;j<run.length;j++)I(run[j-1],run[j],.041,i===1?'rust':'rubber','cyl');
  }
  B(x,11.62,z,1.18,.24,1.36,'steel');
  B(x,1.22,z+.644,.78,.26,.12,'dark');
  B(x,1.22,z+.714,.36,.064,.022,'ordreFilament');
  L(x-q*.61,3.8,z+1.54,0xff8a66,85,11).chamberPriority=13;
  // Amber fixture, recessed plinth grille and a lintel cable chase on the actual room wall.
  const lx=q*3.23;
  R(lx,.18,3.54,.42,.34,.33,'dark');
  B(lx,.18,3.71,.29,.12,.018,'warm');
  L(lx,.42,3.82,0xffa45d,14,6).chamberPriority=4;
  for(const y of [3.39,8.10]){
   B(q*5.56,y,-6.665,.50,.17,.13,'dark');
   B(q*5.56,y-.040,-6.59,.32,.052,.025,'warm');
   L(q*5.56,y-.17,-6.38,0xffad6b,34,8);
  }
  B(q*5.96,5.76,-6.56,.39,11.5,.32,'concrete');
  I([x,11.44,z],[x,11.44,-6.60],.16,'dark','cyl');
 }
 // The west wing encloses the projectors while preserving the original aisle.
 B(-5.85,5.88,-.20,.74,11.76,12.84,'concrete');
 for(const z of [-5.62,-2.41,.32,5.98]){
  const wallX=-5.46;
  B(wallX,5.87,z,.30,11.74,.50,'concrete');
  B(wallX+.09,.15,z,.41,.30,.62,'dark');
  R(wallX+.17,4.11,z,.13,.23,.54,'dark');
  B(wallX+.244,4.10,z,.024,.059,.33,'warm');
  L(wallX+.39,3.98,z,0xffac72,48,9);
 }
 for(const [x,side,width,centers] of [[6.91,-1,1.16,[4.66,7.25,9.84]],[-5.15,1,.72,[-4.0,-1.44]]]){
  for(const z of centers){
   const front=x+side*width*.5;
   R(x,1.77,z,width,3.54,2.56,'dark');
   B(front,1.78,z,.049,3.15,2.30,'ordVoid');
   for(const v of [-1,1])B(front+side*.045,1.79,z+v*1.10,.085,3.21,.098,'steel');
   for(let j=0;j<12;j++){
    const y=.42+j*.244;
    B(front+side*.035,y,z,.067,.145,2.07,'dark');
    B(front+side*.074,y,z-.63,.014,.025,.32,j%3===0?'ordreFilament':'redPaint');
    B(front+side*.074,y,z+.84,.016,.033,.055,j%4===0?'warm':'redPaint');
   }
  }
 }
 // A recessed service gate behind the emitters closes the luminous composition.
 B(0,5.83,-5.24,7.18,11.66,.23,'ordVoid');
 for(const q of [-1,1]){
  B(q*3.48,5.78,-5.08,.24,11.56,.33,'steel');
  for(let j=0;j<3;j++){
   const x=q*(2.76-j*.44);
   B(x,2.22,-5.05,.37,4.44,.13,'dark');
   for(let k=0;k<8;k++)B(x,.62+k*.44,-4.975,.15,.032,.022,k%3===0?'redPaint':'steel');
  }
 }
 for(const y of [4.85,7.77,10.86])B(0,y,-5.02,6.76,.17,.16,'dark');
 const key=L(1.94,5.72,4.10,0xffaa8b,68,13),source=L(0,2.57,.14,0xff435b,38,10);
 key.chamberPriority=10;source.chamberPriority=12;
 return {key,source};
}
