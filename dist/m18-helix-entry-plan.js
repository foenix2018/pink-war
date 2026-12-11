// Plan de l’accès de service : le couloir suit l’axe réel des objectifs 01/02.
export const HELIX_ACCESS=Object.freeze({
 x:-130,z:133.1,clearWidth:4.15,clearHeight:2.86,depth:3.60,side:2.46,sideWidth:.77,
});
export function helixAccessSolids(height){
 const {x,z,side,sideWidth,depth,clearHeight}=HELIX_ACCESS;
 const supports=[-1,1].map(s=>{
   const xx=x+s*side, y=height(xx,z);
   return {id:'helix-entrée-piédroit-'+s,kind:'pier',x:xx,z,y,hx:sideWidth/2,hz:depth/2,height:clearHeight,navPad:.07};
 });
 const y=height(x,z)+clearHeight;
 return [...supports,{id:'helix-entrée-linteau',kind:'lintel',x,z,y,hx:2.91,hz:1.9,height:.46,navPad:0}];
}
