export const OPTICS_SCREEN_238=Object.freeze({x:14.037,y:17.59,z:-46.375,w:.96,h:.44});
export const OPTICS_INSTALLATION_238=Object.freeze([
 {id:'baies numériques',xmin:15.68,xmax:16.83,zmin:-48.46,zmax:-44.20,top:20.21},
 {id:'pupitre de synchronisation',xmin:14.033,xmax:15.62,zmin:-46.93,zmax:-45.82,top:17.87},
 {id:'station laser rose',xmin:12.33,xmax:13.45,zmin:-48.35,zmax:-47.26,top:17.83},
 {id:'station laser bleue',xmin:12.33,xmax:13.45,zmin:-45.29,zmax:-44.20,top:17.83},
].map(Object.freeze));
export const OPTICS_CALIBRATION_238=Object.freeze([[12.51911,17.48104,-47.59304],[12.46766,17.56707,-44.69878]]);
export const OPTICS_FOCUS_238=Object.freeze([5,17.8,-44.0]);
export function opticalBayColliders238(){
 return OPTICS_INSTALLATION_238.map(b=>({
  id:b.id, u:(b.zmin+b.zmax)*.5+46.3, bottom:0, v:14.5-(b.xmin+b.xmax)*.5,
  w:b.zmax-b.zmin,d:b.xmax-b.xmin,h:b.top-16
 }));
}
// The legacy assets batch meshes by material across both wings. Repack
// only complete indexed triangles from the requested wing with no old
// surfaces or unused vertices left in the renderer.
export function keepWestWingGeometry(T,g,threshold=8){
 const p=g.getAttribute('position'),index=g.index,verts=new Map(),ids=[],attrs=new Map();
 for(const [k,a] of Object.entries(g.attributes))attrs.set(k,{from:a,to:[]});
 for(let i=0,total=index?.count??p.count;i<total;i+=3){
  const tri=[i,i+1,i+2].map(j=>index?.getX(j)??j);
  if(tri.some(j=>p.getX(j)>=threshold))continue;
  for(const j of tri){
   if(!verts.has(j)){
    verts.set(j,verts.size);
    for(const {from:a,to} of attrs.values()){
     const off=j*a.itemSize;
     for(let q=0;q<a.itemSize;q++)to.push(a.array[off+q]);
    }
   }
   ids.push(verts.get(j));
  }
 }
 if(!ids.length)return null;
 const h=new T.BufferGeometry();
 for(const [k,{from:a,to}] of attrs)h.setAttribute(k,new T.BufferAttribute(new a.array.constructor(to),a.itemSize,a.normalized));
 h.setIndex(ids);h.computeBoundingSphere();h.computeBoundingBox();return h;
}
