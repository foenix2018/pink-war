// AEGIS utility shelter, distinct from the soft arched tents at the other stations.
export const POSTE_C=Object.freeze({x:-59,y:8,z:11.4,halfWidth:1.97,halfDepth:2.08,clearWidth:2.34,clearHeight:2.19});
export const POSTE_C_PROFILE=Object.freeze([
 [-1.97,2.13],[-1.59,2.56],[-.92,2.76],[-.75,2.97],[-.14,3.04],
 [.19,2.74],[1.50,2.42],[1.97,2.04],
].map(Object.freeze));

export function buildM11PosteC(k,{low=false}={}){
 const {x,y,z,halfDepth:d,halfWidth:w,clearWidth:width,clearHeight:clear}=POSTE_C;
 const at=(u,h,v)=>[x+u,y+h,z+v];
 const box=(u,h,v,dx,dy,dz,m)=>k.box(at(u,h,v),[dx,dy,dz],m);
 const rod=(a,b,r,m='edge')=>k.rod(at(...a),at(...b),r,m);
 const quad=(a,b,c,d,mat)=>k.quad(at(...a),at(...b),at(...c),at(...d),mat);
 const both=(a,b,c,d,m)=>{quad(a,b,c,d,m);quad(d,c,b,a,m);};
 const sections=[-d,-.78,.78,d];
 // Folded roof skins and sunken translucent band along the raised ridge.
 for(let i=1;i<POSTE_C_PROFILE.length;i++){
  const [u,h]=POSTE_C_PROFILE[i-1],[v,t]=POSTE_C_PROFILE[i];
  for(let j=1;j<sections.length;j++){
   const a=sections[j-1],b=sections[j],mat=i===3?'coldglass':i===1||i===7?'clothShadow':'cloth';
   both([u,h,a],[u,h,b],[v,t,b],[v,t,a],mat);
  }
  rod([u,h+.014,-d-.022],[u,h+.014,d+.022],.022,i===3?'steel':'edge');
  for(const z of (low?[-d,d]:sections))rod([u,h,z],[v,t,z],.032,i===3?'steel':'edge');
 }
 const [lastU,lastH]=POSTE_C_PROFILE.at(-1);
 rod([lastU,lastH,-d],[lastU,lastH,d],.031,'edge');
 // Open frames at both ends. The narrow pilasters, anchor plates and rolled
 // weather curtains stay outside the unobstructed walk-through.
 for(const s of [-1,1]){
  const e=s*d;
  rod([-width/2,clear+.034,e],[width/2,clear+.034,e],.035);
  for(const u of [-width/2,width/2]){
   rod([u,.03,e],[u,clear+.035,e],.035);
   box(u,.025,e,.17,.041,.19,'edge');
   box(u*1.12,1.63,e,.14,1.06,.17,'clothShadow');
   for(const h of [1.32,1.96])box(u*1.12,h,e,.148,.048,.182,'rubber');
  }
  const fins=s===1?[-.71,.71]:[-.65,.65];
  box(0,clear+.142,e,.94,.18,.087,'edge');
  for(const u of fins)rod([u,clear+.052,e],[u,clear+.34,e-.04*s],.021,'edge');
  // A grooved, near-flush sill nested between the two frame feet.
  box(0,.009,e,2.22,.018,.37,'rubber');
  for(let i=0;i<(low?3:5);i++)box(0,.020,e-.12+i*(low?.120:.060),2.08,.007,.012,'steel');
 }
 k.trimSign('POSTE C','AEGIS · SECOURS',at(0,clear+.15,d+.051),0,.87,.148,'aegis',{fixings:true});
 // Side panels: composite lower skin, a translucent observation strip and
 // angled steel braces attached to the floor rails. No panel crosses the aisle.
 for(const s of [-1,1]){
  const u=s*w;
  for(const z of sections){rod([u,.068,z],[u,1.99,z],.037);box(u,.047,z,.22,.077,.20,'edge');}
  const a=-d,b=d;
  both([u,.22,a],[u,.22,b],[u,1.13,b],[u,1.13,a],s===1?'paint':'clothShadow');
  both([u,1.13,a],[u,1.13,b],[u,1.61,b],[u,1.61,a],'civicglass');
  both([u,1.61,a],[u,1.61,b],[u,2.00,b],[u,2.00,a],'clothShadow');
  for(const h of [.22,1.13,1.61,2.00])rod([u,h,a],[u,h,b],.025);
  for(const [a,b] of [[-d,-.78],[.78,d]])rod([u,.22,a],[u,1.13,b],.027,'steel');
  const cotX=s*1.26;
  box(cotX,.58,-.26,.73,.11,1.88,s===1?'gold':'white');
  for(const v of [-.89,.38]){
   rod([cotX-.27,.047,v],[cotX+.27,.53,v],.035,'edge');
   rod([cotX+.27,.047,v],[cotX-.27,.53,v],.035,'edge');
  }
  for(const u of [cotX-.35,cotX+.35])rod([u,.52,-1.25],[u,.52,.70],.024,'edge');
  box(cotX,.673,-.90,.57,.10,.46,'clothShadow');
  box(cotX,.643,-.04,.71,.019,.070,'rubber');
 }
 for(const v of [-1.05,.84]){box(-.43,2.64,v,.36,.15,.68,'edge');box(-.43,2.55,v,.28,.036,.54,'warm');}
 if(!low)for(const v of [-1.55,-.65,.65,1.55]){
  rod([-.92,2.76,v],[-.75,2.97,v],.012,'steel');
  rod([-.14,3.04,v],[.19,2.74,v],.012,'edge');
 }
 return{site:'POSTE C',geometry:'plis asymétriques',clearWidth:width-.07,clearHeight:clear,aisleWidth:1.79,cots:2};
}
