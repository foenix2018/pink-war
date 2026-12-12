import {CATHEDRAL_PRACTICAL_MESH} from './m19bis-cathedral-practical-mesh.js';

export const DATA_PRACTICAL_ROWS=Object.freeze([81.4,90.2,99.9,110.5,121.2,131.7]);
export const DATA_DISPLAY_BAYS=Object.freeze([1,11,5,7,9,13]);
export function dataDisplayMount(r,y){
 return {x:r.x,h:y+r.h*.79,z:r.z-r.side*(r.d*.5+.348),yaw:r.side>0?Math.PI:0,w:r.w-.44,d:1.55};
}
export function addCathedralPracticals(T,{add,box,rod,z,y,low}){
 const x0=DATA_PRACTICAL_ROWS[0]-1.46,x1=DATA_PRACTICAL_ROWS.at(-1)+1.57;
 let fixtures=0;
 for(const side of [-1,1]){
  const rz=z+side*7.48,hy=y+15.10;
  box('thresholdSteel',[(x0+x1)/2,hy+.54,rz],[x1-x0,.31,.52],0,.055);
  rod('dark',[x0,hy+.745,rz+side*.22],[x1,hy+.745,rz+side*.22],.067);
  for(const [i,x] of DATA_PRACTICAL_ROWS.entries()){
   if(low&&i===3)continue;
   fixtures++;
   for(const [key,[positions,triangles]] of Object.entries(CATHEDRAL_PRACTICAL_MESH)){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(positions.length/3*2,2));
    g.setIndex(triangles);g.computeVertexNormals();g.translate(x,hy,rz);add(g,key);
   }
   // The two stays connect the duct to the existing transverse roof ribs.
   for(const s of [-1,1]){
    rod('thresholdSteel',[x,hy+.62,rz+s*.24],[x,y+21.96,rz+s*.69],.060);
    box('dark',[x,y+21.95,rz+s*.69],[.35,.20,.28],0,.022);
   }
  }
 }
 return fixtures;
}

export function addCathedralFloorGlancingLight(T,group,racks,y,low){
 const cv=document.createElement('canvas');cv.width=cv.height=64;
 const ctx=cv.getContext('2d'),g=ctx.createRadialGradient(32,32,1,32,32,31);
 g.addColorStop(0,'rgba(255,255,255,.62)');g.addColorStop(.38,'rgba(255,255,255,.24)');g.addColorStop(1,'rgba(255,255,255,0)');
 ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
 const map=new T.CanvasTexture(cv),p=[],uv=[],rgb=[];
 for(const [i,r] of racks.entries()){
  if(low&&i%7===5)continue;
  const rx=r.x,rz=r.z-r.side*2.9,sx=2.55+.16*(i%3),sz=2.13;
  const cc=new T.Color(i%2?0x68a6e2:0xde4261).multiplyScalar(i%2?.28:.36);
  for(const [u,v] of [[0,0],[1,1],[1,0],[0,0],[0,1],[1,1]]){
   p.push(rx+(2*u-1)*sx,y+.0105,rz+(2*v-1)*sz);uv.push(u,v);rgb.push(cc.r,cc.g,cc.b);
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 const mat=new T.MeshBasicMaterial({map,vertexColors:true,transparent:true,opacity:.72,
  depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,toneMapped:false});
 const spill=new T.Mesh(geo,mat);spill.name='08 / lumière rasante des baies';group.add(spill);
}
