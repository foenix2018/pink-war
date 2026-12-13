// The horizon is only scenery: no collisions, no cover used by the mission,
// and no slope intersects the existing JANUS / HELIX walking surfaces.
export const HORIZON_LIMITS=Object.freeze({left:-171,right:171,front:149,back:-375,base:-.40});
const s=(a,b,v)=>{const u=Math.max(0,Math.min(1,(v-a)/(b-a)));return u*u*(3-2*u);};
const bank=(n,c,width)=>Math.exp(-(((n-c)/width)**2));
export function helixHorizonHeight(x,z){
 const distance=Math.abs(x),side=Math.sign(x)||1;
 const outside=s(50,84,distance);
 const ridge=bank(distance,side>0?109:116,35),foothills=bank(distance,95,53);
 const face=.75+.21*Math.sin((z+11+side*25)*.052)+.14*Math.sin((z-3+side*32)*.098);
 const gullies=.9*Math.sin(x*.183+z*.138)+.74*Math.cos(x*.113-z*.172)+.40*Math.sin(z*.297+x*.13);
 // Ground stays below the actual terrain all the way along the route.
 return HORIZON_LIMITS.base + outside*(4.4*foothills+18.5*ridge*face+gullies) -.45*s(17,62,z)*bank(x,0,66);
}
export function attachHelixHorizon(T,root,{compact=false}={}){
 const {left,right,front,back}=HORIZON_LIMITS;
 const n=compact?43:58,m=compact?63:86;
 const g=new T.PlaneGeometry(right-left,front-back,n,m);
 g.rotateX(-Math.PI/2);g.translate((left+right)*.5,0,(front+back)*.5);
 const pos=g.attributes.position,colors=new Float32Array(pos.count*3);
 // Ground beyond the entry is kept on the flank strips only. Never span
 // the real laboratory gaps or the open shaft with a cosmetic ground deck.
 const indices=g.index.array,kept=[];
 for(let i=0;i<indices.length;i+=3){
  const a=indices[i],b=indices[i+1],c=indices[i+2];
  const x=(pos.getX(a)+pos.getX(b)+pos.getX(c))/3,z=(pos.getZ(a)+pos.getZ(b)+pos.getZ(c))/3;
  if(z>=-76||Math.abs(x)>46)kept.push(a,b,c);
 }
 g.setIndex(kept);

 const ground=new T.Color(0x4a4b41),moraine=new T.Color(0x535b61),strata=new T.Color(0x717c82),c=new T.Color();
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i),h=helixHorizonHeight(x,z);
  const band=.47+.24*Math.cos(h*.93+z*.11+x*.15)+.15*Math.sin(z*.26-x*.07);
  const stone=s(51,109,Math.abs(x)),ridge=s(9,24,h);
  c.copy(ground).lerp(moraine,stone).lerp(strata,ridge*(.37+.36*band));
  c.multiplyScalar(.91+.085*Math.sin(x*.16+z*.075)+.048*Math.sin(z*.37-x*.20));
  pos.setY(i,h);colors.set([c.r,c.g,c.b],i*3);
 }
 g.setAttribute('color',new T.BufferAttribute(colors,3));g.computeVertexNormals();g.computeBoundingSphere();
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.96,metalness:0}));
 mesh.name='HELIX / versants et pied de brume';mesh.userData.noWorldShadow=true;root.add(mesh);
 return mesh;
}
