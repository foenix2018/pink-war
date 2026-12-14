// Level 7 · dry, walkable bank above the plunge pool. Rocks remain on the
// shoulders and the finished approach follows the already-playable ground.
import {makeM07RiverbedGeometry} from './m07-riverbed.js';
const bankNodes=[[-66.20,25.55,.98],[-65.3,26.35,1.04],[-64.4,27.28,1.04],[-63.1,28.22,1.02],[-61.8,28.94,1.00],[-60.1,29.28,.97],[-58.5,29.47,.91],[-57.2,29.62,.75],[-56.4,29.45,.31]];
const clamp=x=>Math.max(0,Math.min(1,x));
const mix=(a,b,t)=>a+(b-a)*t;
export function bankLane(z){
 for(let i=1;i<bankNodes.length;i++){
  const [a,x,w]=bankNodes[i-1],[b,h,v]=bankNodes[i];
  if(z<a||z>b)continue;
  const t=(z-a)/(b-a);
  return {x:mix(x,h,t),half:mix(w,v,t)};
 }
 return null;
}
export function bankLaneContains(x,z,margin=0){
 const lane=bankLane(z);return !!lane&&Math.abs(x-lane.x)<lane.half+margin;
}
// Read the actual cliff triangles rather than sampling the ideal heightfield.
// The terrain is a regular PlaneGeometry: original triangle splits are b--d.
export function bankSurfaceSampler(terrain){
 const g=terrain.geometry,{width,height,widthSegments:m,heightSegments:n}=g.parameters,p=g.attributes.position;
 const minX=p.getX(0),minZ=p.getZ(0);
 return (x,z)=>{
  const u=(x-minX)*m/width,v=(z-minZ)*n/height;
  const i=Math.max(0,Math.min(m-1,Math.floor(u))),j=Math.max(0,Math.min(n-1,Math.floor(v)));
  const f=clamp(u-i),s=clamp(v-j),a=j*(m+1)+i,b=a+m+1,d=a+1,c=b+1;
  return f+s<=1?p.getY(a)*(1-f-s)+p.getY(d)*f+p.getY(b)*s:p.getY(b)*(1-f)+p.getY(d)*(1-s)+p.getY(c)*(s+f-1);
 };
}
const shoulders=[
 // x,z, slate width and depth,height, bedding angle.
 [24.12,-66.72,1.18,.78,.38,-.50],[23.16,-66.22,.93,.58,.35,-.65],
 [24.32,-65.46,.92,.57,.30,-.47],[25.27,-64.75,.71,.52,.33,-.60],
 [25.82,-63.64,.77,.53,.29,-.40],[26.25,-62.48,.57,.44,.28,-.38],
 [26.65,-61.36,.71,.49,.36,-.62],[27.16,-60.45,.66,.55,.31,-.27],
 [27.23,-59.2,.60,.44,.28,-.52],[27.26,-58.27,.64,.50,.31,-.35],
 [27.75,-57,.60,.43,.27,-.67],[30.97,-61.6,.59,.51,.26,.34],
 [30.61,-63.08,.46,.39,.28,.14],[29.21,-64.08,.50,.45,.32,-.15],
 [28.13,-65.64,.74,.51,.32,.54],
];
export function planCascadeBank(surface,water,{allowed=()=>true}={}){
 const stones=[];
 for(const [i,[x,z,a,b,h,angle]] of shoulders.entries()){
  if(bankLaneContains(x,z,Math.max(a,b)+.19)||!allowed(x,z,a))continue;
  const bed=surface(x,z),wet=water(x,z),f=[bed,surface(x+a*.54,z),surface(x-a*.54,z),surface(x,z+b*.66),surface(x,z-b*.66)];
  const low=Math.min(...f),high=Math.max(...f);
  if(high-low>.79||bed<wet-.72)continue;
  const top=Math.max(bed+h,Math.min(high+.07,bed+h*1.35));
  stones.push({x,z,a,b,h,base:low-.15,top,bed,water:wet,angle,seed:901+i*31,ex:i%4!==1});
  // Smaller fragments only extend toward the shore, not across the path.
  const dx=x<(bankLane(z)?.x??26)?-.53:.44,zz=z+.40,xx=x+dx,ph=surface(xx,zz);
  if(!bankLaneContains(xx,zz,.43)&&allowed(xx,zz,.32)&&ph>wet-.60)stones.push({x:xx,z:zz,a:a*.46,b:b*.53,bed:ph,base:ph-.16,top:ph+.135,water:wet,angle:angle-.29,seed:1911+i*31,ex:false});
 }
 return stones;
}
export function makeBankTrail(T,surface,{low=false}={}){
 const positions=[],indices=[],color=[],uv=[],rows=low?55:78,cols=8;
 const wet=new T.Color(0xb7af9b),mineral=new T.Color(0xcdcaba),dark=new T.Color(0x9ca395),c=new T.Color();
 for(let i=0;i<rows;i++){
  const t=i/(rows-1),z=mix(-66.2,-56.4,t),v=bankLane(z);
  for(let j=0;j<cols;j++){
   const k=2*j/(cols-1)-1,s=Math.abs(k);
   const wobble=.14*Math.sin(z*1.86+k*5.7)+.09*Math.sin(z*3.1+k*.4);
   const x=v.x+k*(v.half+wobble*s*s);
   const y=surface(x,z)+.034;
   positions.push(x,y,z);uv.push(j/(cols-1),t);
   c.copy(wet).lerp(mineral,.30+.32*Math.sin(z*.77+x*3.2)**2)
    .lerp(dark,s*.38+.15*Math.sin(z*2.7+x*5.1)**2).multiplyScalar(.92+.12*Math.sin(z*22.2+x*15.3)**2);
   color.push(c.r,c.g,c.b);
   if(i&&j){const q=i*cols+j;indices.push(q-cols-1,q-1,q-cols,q-cols,q-1,q);}
  }
 }
 const g=new T.BufferGeometry();
 for(const [name,data,size] of [['position',positions,3],['color',color,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
 g.setIndex(indices);g.computeVertexNormals();return g;
}
export function buildCascadeBank(T,scene,terrain,{water,low=false,geology}={}){
 const surface=bankSurfaceSampler(terrain);
 const stones=planCascadeBank(surface,water);
 const source=new T.TextureLoader().load('./assets/cc0-m13/rocky_terrain_diff_512.jpg');
 source.wrapS=source.wrapT=T.RepeatWrapping;source.colorSpace=T.SRGBColorSpace;source.anisotropy=low?2:4;
 const finish=new T.MeshStandardMaterial({name:'Berge · schiste humide et gravillons',vertexColors:true,map:source,roughness:.90});
 geology?.bind(finish,{wet:true});
 const group=new T.Group();group.name='Cascade · raccord naturel de la grotte';scene.add(group);
 const pathLoader=new T.TextureLoader();
 const base=pathLoader.load('./assets/m07-cascade-trail/schiste-humus.webp');
 base.colorSpace=T.SRGBColorSpace;base.anisotropy=low?3:6;
 const normal=low?null:pathLoader.load('./assets/m07-cascade-trail/schiste-humus-normales.webp');
 const gravel=new T.MeshStandardMaterial({name:'Sentier · terre humide sur schiste',vertexColors:true,
  map:base,normalMap:normal,normalScale:new T.Vector2(.29,.29),transparent:true,opacity:1,depthWrite:false,alphaTest:.035,roughness:.98,envMapIntensity:0});
 const trail=new T.Mesh(makeBankTrail(T,surface,{low}),gravel);
 const bank=new T.Mesh(makeM07RiverbedGeometry(T,stones),finish);
 trail.name='Cascade · sentier de rive tassé';bank.name='Cascade · strates de berge et petits éclats';
 for(const mesh of [trail,bank]){mesh.receiveShadow=true;group.add(mesh);}
 return {group,trail,bank,stones,stats:{stones:stones.length,triangles:(trail.geometry.index.count+bank.geometry.index.count)/3,batches:2}};
}
