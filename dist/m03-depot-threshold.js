import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

export function makeM03DepotThreshold(T,{compact=false}={}) {
  const root=new T.Group();
  root.name='M03 / liaison et seuil du dépôt';
  const bins={},p={
    joint:[0x1f282c,.88,.13],zinc:[0x55646b,.51,.69],
    painted:[0x3c474c,.64,.40],safety:[0xa17a42,.61,.45]
  };
  const b=(m,x,y,z,w,h,d)=>{(bins[m]??=[]).push(new T.BoxGeometry(w,h,d).translate(x,y,z));};
  const center=-32.1; // Depot's authored Blender origin y=32.1.
  // Shallow surface inlay before the existing raised threshold, not a step.
  for(const z of [-1.56,0,1.56]){
    b('joint',10.22,.136,center+z,.225,.006,1.535);
    for(const x of [10.115,10.325]) b('zinc',x,.140,center+z,.020,.012,1.535);
    const n=compact?10:17;
    for(let i=0;i<n;i++) b('zinc',10.22,.140,center+z+((i+.5)/n-.5)*1.44,.199,.012,.030);
  }
  for(const z of [-.78,.78]) b('zinc',10.22,.142,center+z,.222,.012,.034);
  for(const z of [-2.38,2.38]){
    b('zinc',10.22,.140,center+z,.226,.014,.099);
    b('joint',10.22,.149,center+z,.040,.006,.020);
  }

  for(const s of [-1,1]){
    const z=center+s*2.85;
    // Replace no gate or opening: housings sit on the masonry beside it.
    b('painted',11.032,2.30,z,.082,3.54,.069);
    for(const y of [.68,1.44,2.18,2.94,3.88]){
      b('zinc',11.024,y,z,.105,.054,.127);
    }
    b('painted',10.991,1.26,z,.17,.38,.236);
    b('zinc',10.896,1.26,z,.024,.306,.182);
    b('joint',10.882,1.30,z,.012,.090,.108);
    b('safety',10.875,1.31,z,.008,.021,.076);
    // Exterior rub plates catch the wear at the foot of the jamb.
    b('painted',11.021,.285,z,.089,.29,.422);
    for(const dz of [-.16,.16]) b('zinc',10.971,.30,z+dz,.014,.042,.042);
  }
  for(const [id,pieces] of Object.entries(bins)){
    const [color,roughness,metalness]=p[id];
    const mesh=new T.Mesh(mergeGeometries(pieces),new T.MeshStandardMaterial({color,roughness,metalness}));
    mesh.name='Seuil du dépôt / '+id;mesh.receiveShadow=true;root.add(mesh);
    for(const geometry of pieces)geometry.dispose();
  }
  return root;
}
