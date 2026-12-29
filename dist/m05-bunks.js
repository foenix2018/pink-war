// Les mêmes cotes servent à la construction Blender et aux collisions de la mission.
export const bunks=[[88.4,11.2],[88.4,18.8],[94.6,18.8]].map(([x,z])=>({
 kind:'bunk',x,z,hx:1.04,hz:.49,y:0,height:1.76,surface:'metal',
 shotParts:[
  ...[.01,1.28].map(y=>({x,z,hx:1.04,hz:.49,y,height:.24,surface:'fabric'})),
  ...[-1,1].flatMap(a=>[-1,1].map(b=>({x:x+a*.99,z:z+b*.45,hx:.038,hz:.038,y:0,height:1.76,surface:'metal'})))
 ]
}));

// La caisse, les trumeaux et le toit arrêtent les tirs. Les baies sont ouvertes.
export const train={kind:'rame',x:63,z:49.35,hx:10.99,hz:1.55,y:-1.45,height:3.98,surface:'metal',
 shotParts:[
  {x:63,z:49.35,hx:10.99,hz:1.52,y:-1.45,height:2.27},
  {x:63,z:49.35,hx:10.97,hz:1.52,y:2.01,height:.51},
  ...[52.26,73.74].map(x=>({x,z:49.35,hx:.26,hz:1.47,y:.82,height:1.19})),
  ...[47.91,50.79].flatMap(z=>Array.from({length:11},(_,i)=>({x:53+2*i,z,hx:i===2||i===7?1.16:.15,hz:.13,y:.82,height:1.19})))
 ]};
export const barrows=[-25.7,-15.3].map(z=>({kind:'barrow',x:46.5,z,hx:.81,hz:1.37,y:0,height:1.14,surface:'wood'}));

// Le conduit reste étroit au-dessus du corps du poêle.
export const stove={kind:'stove',x:95.2,z:13,hx:.36,hz:.36,y:0,height:2.48,surface:'metal',
 shotParts:[
  {x:95.2,z:13,hx:.36,hz:.36,y:.03,height:.56,surface:'metal'},
  {x:95.2,z:13,hx:.105,hz:.105,y:.53,height:1.95,surface:'metal'}
 ]};
export const elbow={kind:'flue',x:95.55,z:13,hx:.35,hz:.105,y:2.4,height:.29,surface:'metal'};
