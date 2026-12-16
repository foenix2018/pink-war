import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

// Existing dispatch desk, loading doors and recoverable trolley are unchanged.
export function makeM03DepotDispatch(T,{compact=false}={}) {
  const root=new T.Group();
  root.name='M03 / poste expéditions';
  const bins={},pal={
    seam:[0x30363b,.92,.05],steel:[0x72828c,.47,.68],frame:[0x252f37,.70,.38],
    rubber:[0x34434a,.91,.08],glass:[0x2d6878,.22,.23,0x286577,.28],
    light:[0xc0e2ed,.35,.08,0xa9dcea,.67]
  };
  function add(k,g,x,y,z){g.translate(x,y,z);(bins[k]??=[]).push(g);}
  const b=(k,x,y,z,w,h,d)=>add(k,new T.BoxGeometry(w,h,d),x,y,z);
  function bar(k,a,c,w,d=w){
    const from=new T.Vector3(...a),to=new T.Vector3(...c),v=to.clone().sub(from);
    const g=new T.BoxGeometry(w,v.length(),d);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));
    from.lerp(to,.5);add(k,g,from.x,from.y,from.z);
  }

  // Concrete control joints, flush with the slab and staggered by bay.
  for(const [x,a,c] of [[30.98,-35.82,-32.1],[31.49,-32.1,-28.43],[34.28,-35.82,-32.10],[34.86,-32.10,-28.43],[37.91,-35.82,-32.10],[38.28,-32.10,-28.43]]){
    b('seam',x,.1355,(a+c)*.5,.018,.002,c-a);
  }
  b('seam',34.93,.1355,-32.1,7.88,.002,.023);

  // The keyboard, desk lamp and cable fittings sit on the existing desk.
  // Its top is at .825 and there is no furniture in front of it.
  b('rubber',35.81,.842,-27.47,.31,.033,.49);
  for(let col=0;col<(compact?3:4);col++){
    const n=compact?5:9;
    for(let i=0;i<n;i++)
      b('frame',35.700+col*.068,.863,-27.663+i*.386/(n-1),.039,.014,compact?.039:.032);
  }
  for(const z of [-27.765,-27.313]){
    b('steel',36.038,1.027,z,.016,.258,.025);
  }
  b('glass',36.042,1.025,-27.459,.012,.186,.399);
  for(let i=0;i<4;i++) b('light',36.034,.962+i*.040,-27.59+i*.025,.004,.006,.136+i*.018);
  b('steel',36.53,.843,-27.89,.220,.035,.25);
  bar('frame',[36.53,.855,-27.89],[36.64,1.223,-27.89],.037);
  bar('steel',[36.64,1.223,-27.89],[36.49,1.379,-27.89],.041);
  b('frame',36.36,1.383,-27.89,.32,.073,.135);
  b('light',36.36,1.343,-27.89,.264,.015,.103);

  // Steel conduit is clamped onto the side wall; a desk umbilical ends
  // under the worktop rather than crossing the floor by the loading bays.
  b('steel',36.18,2.38,-26.405,.058,3.54,.069);
  b('frame',36.18,.78,-26.439,.222,.298,.137);
  b('steel',36.18,.78,-26.515,.16,.238,.018);
  for(const h of [1.01,1.75,2.49,3.22,4.02]) b('frame',36.18,h,-26.423,.128,.045,.099);
  b('steel',36.18,4.14,-26.473,.179,.214,.141);
  bar('rubber',[36.18,.749,-26.522],[36.18,.638,-26.863],.042);
  bar('rubber',[36.18,.638,-26.863],[36.28,.650,-27.307],.042);
  bar('rubber',[36.28,.650,-27.307],[36.33,.704,-27.56],.042);
  for(const [k,geos] of Object.entries(bins)){
    const [color,roughness,metalness,emissive=0,emissiveIntensity=0]=pal[k];
    const m=new T.Mesh(mergeGeometries(geos),new T.MeshStandardMaterial({color,roughness,metalness,emissive,emissiveIntensity}));
    m.name='Expéditions / '+k;m.receiveShadow=true;root.add(m);
    for(const g of geos)g.dispose();
  }
  return root;
}
