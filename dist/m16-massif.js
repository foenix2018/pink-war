import {crownRadius,ridgeJoin} from './campaign-massif-sculpt.js?v=cretes-1';
// Weathered alpine bedrock, in world metres. No dependency on scene or renderer.
export const clamp01=v=>Math.max(0,Math.min(1,v));
export const smooth=(a,b,x)=>{const t=clamp01((x-a)/(b-a));return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
function seed(i,j,s){
 let n=Math.imul(i+351,1597334677)^Math.imul(j+19,3812015801)^Math.imul(s,2798796415);
 n=Math.imul(n^(n>>>16),2246822519);
 return ((n^(n>>>13))>>>0)/4294967295;
}
function noise(x,z,metres,s){
 const ix=Math.floor(x/metres),iz=Math.floor(z/metres);
 const u=smooth(0,1,x/metres-ix),v=smooth(0,1,z/metres-iz);
 return mix(mix(seed(ix,iz,s),seed(ix+1,iz,s),u),mix(seed(ix,iz+1,s),seed(ix+1,iz+1,s),u),v);
}
// Independent asymmetric summits and saddles, not a rising wall around the map.
const peaks=[
 [-138,-205,106,108,58,-.54],[-34,-190,132,88,68,-.38],[85,-229,123,107,79,.46],
 [221,-96,87,54,94,-.44],[256,-17,105,66,79,.35],
 [223,181,93,67,81,-.69],[241,159,83,60,59,-.34],[293,235,117,71,81,-.40],[120,262,102,107,66,.46],
 [-126,233,90,81,73,-.50],[-231,134,85,58,87,.43],[-270,27,118,69,101,.36],
];
export function alpineBedrock(x,z){
 const wx=x+(noise(x,z,57,3)-.5)*43,wz=z+(noise(x,z,63,4)-.5)*41;
 let top=0,secondary=0,brow=1;
 for(const [px,pz,h,w,d,a] of peaks){
  const u=wx-px,v=wz-pz,c=Math.cos(a),s=Math.sin(a);
  const A=(u*c+v*s)/w,B=(v*c-u*s)/d;
  const r=crownRadius(A,B);
  const lift=h*(1-.09*smooth(59,158,h))*Math.pow(Math.max(0,1-Math.pow(r*.57,.88)),1.54);
  if(lift>top){secondary=top;top=lift;brow=smooth(.12,.79,Math.hypot(A,B));}else secondary=Math.max(secondary,lift);
 }
 const face=smooth(7,51,top);
 const ravines=1-Math.abs(2*noise(wx+wz*.43,wz*.66-wx*.29,34,21)-1);
 const joints=1-Math.abs(2*noise(wx*.9+wz*.56,wz-wx*.15,12,23)-1);
 const weather=(noise(wx,wz,17,28)-.5)*(8+13*face)
     +(noise(x,z,6.6,29)-.5)*(2.7+4.4*face)
     -Math.pow(ravines,7)*10.4*face-Math.pow(joints,6)*3.1*face;
 return -43+ridgeJoin(top,secondary)+(noise(x,z,53,26)-.5)*16+weather*(.24+.76*brow);
}
// The horizontal pad survives; its outer shoulder is sculpted into scree and exposed ribs.
export function alpineShoulder(x,z,d,grade,natural){
 if(!grade||d<=3.9) return grade?.height??natural;
 const rough=2.2*(noise(x,z,10.6,7)-.5)+3.3*(noise(x,z,29.3,8)-.5);
 const cut=1.35*Math.sin(x*.31+z*.16+noise(x,z,17,18)*4.0);
 const spread=19+16*noise(x,z,29,37);
 const envelope=1-smooth(5.2,spread,Math.max(d,d+rough*.5));
 const sculpt=grade.height+(rough+cut)*smooth(5.2,14.4,d);
 // Nearby built platforms require a cut into high bedrock, not rock over the path.
 return mix(natural,sculpt,envelope);
}
export function alpineSurface(x,y,z,ny){
 const stratum=Math.sin(.55*y-.11*x+.15*z+(noise(x,z,24,16)-.5)*4.1);
 const grit=noise(x,z,7.8,24);
 const wind=noise(x+z*.51,z*.8,32,12)*.77+noise(x,z,11,14)*.23;
 const snowline=-.10+14*(wind-.5);
 const talus=smooth(.37,.79,ny);
 const snow=smooth(snowline-13,snowline+16,y+14*(wind-.50))*smooth(.43,.88,ny)*smooth(.21,.72,wind);
 const exposed=(1-talus)*(.34+.66*grit);
 const tone=.81+.088*stratum+.21*grit+.13*noise(x,z,21,5);
 return {snow,exposed,tone};
}

export const MASSIF_VIEWS=[
 ['Crête de l’héliport',[119,46,53],[159,24,164]],
 ['Vallons au nord du refuge',[25,31,-20],[-35,30,-151]],
];
