const clamp=(t)=>Math.max(0,Math.min(1,t));
const ease=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u);};
const dune=(x,centre,spread)=>Math.exp(-(((x-centre)/spread)**2));
const mix=(a,b,t)=>a+(b-a)*t;

/** Different erosion on each bank of the downstream reach. Metres from the real centreline. */
export function localBankWidth(x,side){
 const gain=ease(54,69,x);
 const dx=side<0?
  2.00*dune(x,81,4.0)-1.9*dune(x,89,3.8)+2.50*dune(x,97.5,4.1)-1.65*dune(x,106.0,4.2)+1.55*dune(x,117.0,6.1):
  -1.62*dune(x,79,4.1)+2.33*dune(x,87,4.15)-1.75*dune(x,96.0,3.9)+1.9*dune(x,104,4.3)-1.1*dune(x,114.4,4.4);
 const teeth=(Math.sin(x*1.35+side)*.21+Math.sin(x*2.9-side*2)*.10);
 return 5.5+gain*(dx+teeth);
}

/** Render-only shore profile. Nothing at the ford or inside the exit lane changes. */
export function profileLowerBank({x,z,river,ground,water,clearance=Infinity}){
 if(x<55||z<=54.3||river.d>10.9||river.d<2.8||clearance<.9)return {y:ground,wet:0,gravel:0};
 const side=z<river.z?-1:1,edge=localBankWidth(river.x,side);
 const spread=ease(55,70,river.x)*ease(54.3,56.4,z)*ease(.9,2.1,clearance)
  *ease(2.8,3.8,river.d)*(1-ease(8.7,10.9,river.d));
 const off=river.d-edge;
 const beach=water+mix(-.55,.62,ease(-1.35,1.9,off))
   +.057*Math.sin(x*2.21+z*2.9)*ease(-.4,1.1,off);
 const y=mix(ground,beach,spread);
 const wet=spread*(1-ease(.21,.56,Math.abs(y-water)));
 const gravel=spread*ease(-.1,.22,off)*(1-ease(.95,1.9,off));
 return {y,wet,gravel};
}

/** Trim conservatively: all three vertices must already have zero shore alpha.
 * Leave a margin beyond the material's -.085 threshold for wet shoulder transitions. */
export function trimDryShore(T,geometry,threshold=-.13){
 const d=geometry.getAttribute('waterBedDepth'),pos=geometry.getAttribute('position'),old=geometry.index?.array;
 if(!d||!pos||!old)return geometry;
 const kept=[];
 for(let i=0;i<old.length;i+=3){
  const a=old[i],b=old[i+1],c=old[i+2];
  if(Math.min(pos.getX(a),pos.getX(b),pos.getX(c))<=55||d.getX(a)>threshold||d.getX(b)>threshold||d.getX(c)>threshold)kept.push(a,b,c);
 }
 geometry.setIndex(new T.BufferAttribute(new old.constructor(kept),1));
 geometry.userData.omittedDryTriangles=(old.length-kept.length)/3;
 return geometry;
}
