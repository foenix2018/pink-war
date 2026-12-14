// Continuous world-position patina for the rebuilt city. Only wall faces of
// the relevant stone/stucco finishes are darkened; no dialogue or ink changes.
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
export function m17WallFinish(label=''){
 return /(?:pierre|brique|béton|façade|crépi|mortier|enduit|calcaire|masonry|stone|concrete)/i.test(label)&&
 !/(?:marquage|pochoir|logo|plaque|signal|ruissellement|flaque|lit|pavés|asphalte|carrelage|socle|gravier|ruban|insigne|verre|variante sombre)/i.test(label);
}
export function m17WallPatina(x,y,z,vertical){
 if(!vertical||y<-.03)return [255,255,255];
 const macro=.56+.17*Math.sin(x*.65+z*.44)+.12*Math.cos(x*.34-z*.69+y*.16);
 const grain=.52+.23*Math.cos(x*3.23+z*2.97)+.18*Math.sin(x*5.87-z*2.63+y*1.22);
 const streak=Math.max(0,grain-.42);
 const moisture=(1-smooth(.10,1.9+macro*.63,y))*(.15+.27*macro)+
  .09*smooth(.28,.65,macro)*streak*(1-smooth(5.2,15,y));
 const pale=.92+.085*Math.sin(x*.27+z*.36-y*.48);
 return [255*clamp(pale-moisture*.93,.53,1.06),255*clamp(pale-moisture*.82,.58,1.07),255*clamp(pale-moisture*.70,.60,1.08)]
  .map(v=>Math.round(clamp(v,0,255)));
}
export function applyM17FacadePatina(T,g,finish){
 if(!m17WallFinish(finish))return false;
 const a=g.attributes.position,n=g.attributes.normal;if(!a||!n)return false;
 const c=new Uint8Array(a.count*3);let walls=0;
 for(let i=0;i<a.count;i++){
  const vertical=Math.abs(n.getY(i))<.32;
  c.set(m17WallPatina(a.getX(i),a.getY(i),a.getZ(i),vertical),i*3);
  if(vertical)walls++;
 }
 // Colours are bound to positions, so they don't repeat with a tile.
 if(!walls)return false;
 g.setAttribute('color',new T.BufferAttribute(c,3,true));
 return true;
}
