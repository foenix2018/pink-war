const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u);};
const broad=(x,c,w)=>Math.exp(-(((x-c)/w)**2));
// Render-only skirt. The exact heightfield, traces and traversal still end at
// the registered boundary. The inner skirt tucks under the last real tile.
export function buildVeilleHorizon(T,{sample,edge=190,compact=false}){
 const segments=compact?44:62,perimeter=segments*4;
 const bands=[edge-4,edge+.16,edge+14,edge+39,edge+75,edge+124,edge+189,edge+265,edge+360,edge+475,edge+560];
 const positions=[],indices=[],uv=[],colors=[];
 const earth=new T.Color(0x696761),slate=new T.Color(0x596171),mist=new T.Color(0x6e7586),c=new T.Color();
 function axis(j){const side=Math.floor(j/segments),v=(j%segments)/segments*2-1;
  return side===0?[v,-1]:side===1?[1,v]:side===2?[-v,1]:[-1,-v];
 }
 for(let k=0;k<bands.length;k++)for(let j=0;j<perimeter;j++){
  const [dx,dz]=axis(j),d=bands[k],a=Math.atan2(dz,dx),r=d-edge,x=dx*d,z=dz*d;
  const bank=sample(dx*edge,dz*edge);
  const mountain=(.62+.20*Math.sin(a*4+.4)+.14*Math.sin(a*8-.7)+.09*Math.cos(a*15+.8));
  const tread=(36*broad(r,105,66)+31*broad(r,213,93))*mountain;
  const furrows=(1.9*Math.sin(x*.091+z*.051)+1.2*Math.sin(z*.119-x*.062));
  const rim=bank-.18+(tread+furrows-Math.max(0,r-240)*.055)*smooth(0,93,r);
  const y=k===0?sample(x,z)-2.85:rim;
  positions.push(x,y,z);uv.push(x/90,-z/90);
  c.copy(earth).lerp(slate,smooth(0,94,r)*.68)
   .lerp(mist,smooth(86,310,r)*.42).multiplyScalar(.98+.068*Math.sin(z*.082+y*.46-x*.068));
  colors.push(c.r,c.g,c.b);
 }
 for(let k=0;k<bands.length-1;k++)for(let j=0;j<perimeter;j++){
  const a=k*perimeter+j,b=k*perimeter+(j+1)%perimeter;
  indices.push(a,b,a+perimeter,b,b+perimeter,a+perimeter);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();
 return g;
}
