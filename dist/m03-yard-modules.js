import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

export function makeM03YardModules(T,{compact=false}={}) {
  const root=new T.Group();
  root.name='M03 / façades des modules';
  const bins={},pal={
    steel:[0x73838c,.55,.68],frame:[0x34434c,.63,.53],
    seam:[0x243139,.88,.18],amber:[0x765633,.69,.27]
  };
  function add(k,g,x,y,z){g.translate(x,y,z);(bins[k]??=[]).push(g);}
  const b=(k,x,y,z,w,h,d)=>add(k,new T.BoxGeometry(w,h,d),x,y,z);
  const c0=-19.4;
  for(const s of [-1,1]){
    const z=c0+s*3.25,lane=z-s*1.05,reader=z+s*1.66;
    // Keep fasteners above the sliding panel and travel caps beyond its sweep.
    b('frame',42.995,2.447,lane,.105,.112,4.27);
    for(const d of compact?[-1.88,0,1.88]:[-1.88,-1.03,0,1.03,1.88]){
      b('frame',43.114,2.531,lane+d,.177,.193,.105);
      b('steel',43.023,2.582,lane+d,.023,.042,.044);
    }
    for(const q of [-1,1]) {
      b('steel',43.019,2.408,lane+q*2.15,.151,.185,.094);
      b('seam',43.033,2.384,lane+q*2.092,.110,.080,.039);
    }
    // Side-mounted conduit ends at the original wall reader, above and to the
    // side of the opening. It has no vertices in the door plane at head level.
    b('frame',42.982,1.799,reader,.089,.587,.070);
    b('steel',42.978,1.875,reader,.098,.047,.124);
    b('frame',42.985,2.042,reader,.129,.15,.142);
    b('steel',42.913,2.042,reader,.022,.103,.098);
    // Flush service strips distinguish apron from module floor without
    // replacing the weathered slab or blocking the authored walk back.
    for(const q of [-1,1]) {
      b('seam',42.49,.136,z+q*1.136,1.03,.003,.026);
      for(const x of [42.18,42.57]) b('amber',x,.138,z+q*1.078,.239,.002,.032);
    }
    b('seam',42.02,.136,z,.018,.003,2.19);
    for(const q of [-1,1]) b('steel',42.83,.138,z+q*1.061,.12,.005,.112);
  }
  for(const [k,pieces] of Object.entries(bins)){
    const [color,roughness,metalness]=pal[k];
    const m=new T.Mesh(mergeGeometries(pieces),new T.MeshStandardMaterial({color,roughness,metalness}));
    m.receiveShadow=true;m.name='Façades R-01 et R-02 / '+k;root.add(m);
    for(const g of pieces)g.dispose();
  }
  return root;
}
