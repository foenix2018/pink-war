import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

// Graphics stay inside the authored lifting bench and above the existing
// hook clearance. No part participates in the retrieval or collision logic.
export function makeM03WorkshopLiftFitout(T, {compact=false}={}) {
  const root=new T.Group();
  root.name='M03 / atelier : poste de levage';
  const bins=new Map(),pal={
    blue:[0x33404a,.62,.56],
    steel:[0x84949b,.43,.70],
    yellow:[0xa56c26,.55,.31],
    black:[0x242c32,.83,.08]
  };
  function add(id,g,x,y,z){
    if(!bins.has(id))bins.set(id,[]);
    g.translate(x,y,z);bins.get(id).push(g);
  }
  const b=(id,x,y,z,w,h,d)=>add(id,new T.BoxGeometry(w,h,d),x,y,z);
  function cyl(id,p,q,r,n=10){
    const from=new T.Vector3(...p),to=new T.Vector3(...q),v=to.clone().sub(from);
    const g=new T.CylinderGeometry(r,r,v.length(),n);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));
    from.lerp(to,.5);add(id,g,from.x,from.y,from.z);
  }
  function diagonal(id,p,q,w,h){
    const a=new T.Vector3(...p),end=new T.Vector3(...q),v=end.clone().sub(a);
    const g=new T.BoxGeometry(w,v.length(),h);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));
    a.lerp(end,.5);add(id,g,a.x,a.y,a.z);
  }

  // Knee braces connect to existing steel feet and underside, not the aisle.
  for(const z of [-20.10,-21.07]){
    for(const [a,s] of [[25.17,1],[28.22,-1]]){
      diagonal('blue',[a+s*.07,.286,z],[a+s*.63,.464,z],.086,.096);
      b('blue',a,.298,z,.273,.172,.252);
      b('blue',a+s*.554,.437,z,.176,.085,.189);
      for(const q of [-1,1])
        cyl('steel',[a+s*.06,.308,z+q*.124],[a+s*.06,.308,z+q*.138],.025,compact?4:6);
    }
    // Rounded stops remain on top of the rail, separated from the load.
    for(const x of [25.01,28.31]){
      b('yellow',x,.751,z,.157,.099,.206);
      b('black',x+(x<26?.075:-.075),.767,z,.027,.073,.161);
      cyl('steel',[x,.797,z],[x,.815,z],.021,compact?4:6);
    }
  }
  for(const x of [25.20,28.19])b('blue',x,.295,-20.585,.115,.116,.816);

  // The two ropes now enter a lower running block above the original hook.
  // Axle and casing occupy the original hook's vertical envelope.
  {
    const x=25.64,z=-20.76;
    cyl('black',[x-.096,2.733,z],[x+.096,2.733,z],.111,compact?8:12);
    for(const s of [-1,1]){
      b('yellow',x+s*.118,2.735,z,.044,.230,.263);
      b('blue',x+s*.118,2.642,z,.060,.038,.228);
      cyl('steel',[x+s*.139,2.733,z],[x+s*.157,2.733,z],.052,compact?6:8);
    }
    b('blue',x,2.634,z-.047,.238,.066,.132);
    cyl('steel',[x-.074,2.668,z-.086],[x+.074,2.668,z-.086],.033,compact?6:8);
  }

  // Two fixed capped takeoffs on the original power pack. They do not
  // follow the already separable pump-to-cylinder hoses.
  for(const z of [-22.13,-22.28]){
    b('blue',28.79,.641,z,.115,.086,.092);
    cyl('steel',[28.736,.644,z],[28.695,.644,z],.032,compact?6:8);
    cyl('black',[28.693,.644,z],[28.673,.644,z],.028,compact?6:8);
  }
  for(const [id,pieces] of bins){
    const [color,roughness,metalness]=pal[id];
    const m=new T.Mesh(mergeGeometries(pieces),new T.MeshStandardMaterial({color,roughness,metalness}));
    m.name='Bloc de levage / '+id;m.receiveShadow=true;root.add(m);
    for(const g of pieces)g.dispose();
  }
  return root;
}
