import {createVioletStormBolt,violetStormPulse} from './violet-storm-bolt.js';
import {ELECTRIC_SWATCH} from './electric-vfx-palette.js';
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u);};
const blend=(a,b,t)=>a+(b-a)*t;
const lobe=(v,c,w)=>Math.exp(-(((v-c)/w)**2));
export const N19_DISTANT_ANCHORS=Object.freeze([
 [[-83,134,-227],[-66,105,-218]], [[-49,161,-244],[-20,128,-232]],
 [[7,153,-223],[28,119,-208]], [[28,169,-232],[62,131,-221]], [[94,145,-249],[124,112,-228]]
].map(a=>Object.freeze(a.map(Object.freeze))));

// A continuous extension slightly under the original terrain skirt; it never
// modifies the chapter heightfield or any walkable floor beyond the map grid.
export function buildCitadelHorizon(T,{grid,height,low=false,fogColor=0x8e899d}){
 const segments=low?40:56,n=4*segments,center=(grid.min+grid.max)*.5,edge=(grid.max-grid.min)*.5;
 const rings=[edge-5,edge+.8,edge+17,edge+42,edge+84,edge+143,edge+216];
 const points=[],indices=[],color=[];
 const fog=new T.Color(fogColor),grit=new T.Color(0x677180),stone=new T.Color(0x494954),c=new T.Color();
 function direction(j){
  const side=Math.floor(j/segments),v=(j%segments)/segments*2-1;
  return side===0?[v,-1]:side===1?[1,v]:side===2?[-v,1]:[-1,-v];
 }
 for(let k=0;k<rings.length;k++)for(let j=0;j<n;j++){
  const [dx,dz]=direction(j),r=rings[k],x=center+dx*r,z=center+dz*r,ex=center+dx*edge,ez=center+dz*edge;
  const away=Math.max(0,r-edge),rise=smooth(2,106,away),old=height(ex,ez);
  const lip=lobe(away,107,105),ridge=.51+.22*Math.sin(dz*5+dx*3.1)+.14*Math.sin(dx*12-dz*13)+.085*Math.cos(dx*24+dz*9);
  const n19=2.2*Math.sin(x*.062-z*.033)+1.55*Math.cos(z*.077+x*.033);
  const base=k===0?height(x,z)-2.5:old-.46+rise*(lip*37*ridge+n19-.052*away);
  // Continue the fog valley underneath the deeply recessed citadel as well,
  // well below every play surface, without making a ceiling above the rooms.
  const behind=dz<0?smooth(grid.min+9,grid.min-18,z)*(1-smooth(112,155,Math.abs(x-10))):0;
  const y=blend(base,-52-.018*away+n19*.35,behind);
  points.push(x,y,z);
  c.copy(grit).lerp(stone,.19+.21*Math.cos(x*.042-z*.037)).lerp(fog,.49*smooth(0,205,away));
  color.push(c.r,c.g,c.b);
 }
 for(let k=0;k<rings.length-1;k++)for(let j=0;j<n;j++){
  const p=k*n+j,q=k*n+(j+1)%n;
  indices.push(p,q,p+n,q,q+n,p+n);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(color,3));
 geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere();
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.98,metalness:0,side:T.DoubleSide});
 const horizon=new T.Mesh(geo,mat);horizon.name='Citadelle / prolongement des lointains';horizon.userData.noWorldShadow=true;
 return horizon;
}

export function attachCitadelDischarges(T,root,{low=false}={}){
 const group=new T.Group();group.name='Citadelle / lueurs électriques lointaines';root.add(group);
 const bolts=N19_DISTANT_ANCHORS.map(([a,b],i)=>{
  const keep=(j,t)=>[blend(a[0],b[0],t)+Math.sin(i*3+j)*2,blend(a[1],b[1],t),blend(a[2],b[2],t)];
  const bolt=createVioletStormBolt(T,[a,keep(1,.27),keep(2,.57),b],{low:true,tint:i===2?ELECTRIC_SWATCH.violet:ELECTRIC_SWATCH.pink});
  bolt.refresh(1904+i*17);bolt.mesh.visible=false;group.add(bolt.mesh);return bolt;
 });
 return {group,update(t,reduced=false){
  const loop=t-Math.floor(t/24)*24;
  for(let i=0;i<bolts.length;i++){
   const amt=reduced?0:violetStormPulse(loop-(3.70+i*3.1))*(low?.52:.67);
   bolts[i].mesh.visible=amt>.018;bolts[i].mesh.material.opacity=amt;
  }
 },dispose(){for(const b of bolts)b.dispose();group.removeFromParent();}};
}
