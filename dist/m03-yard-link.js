import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

export function makeM03YardLink(T,{compact=false}={}) {
  const root=new T.Group();
  root.name='M03 / passage atelier–cour';
  const bins={},pal={
    steel:[0x65727a,.51,.66], graphite:[0x2d3940,.55,.44],
    zinc:[0x8c9797,.57,.58], ochre:[0x8c6b3f,.78,.20],
    glass:[0xb9dbed,.25,.08,0x9acae3,.48]
  };
  function add(k,g,x,y,z){g.translate(x,y,z);(bins[k]??=[]).push(g);}
  const b=(k,x,y,z,w,h,d)=>add(k,new T.BoxGeometry(w,h,d),x,y,z);
  function brace(k,a,c,w,d=w){
    const from=new T.Vector3(...a),to=new T.Vector3(...c),v=to.clone().sub(from);
    const g=new T.BoxGeometry(w,v.length(),d);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));
    from.lerp(to,.5);add(k,g,from.x,from.y,from.z);
  }
  const center=-19.4;
  // Lean-to fixed to the yard face of the original workshop wall. The opening
  // stays permanently open, including its original lower rail and threshold.
  const sheet=new T.BoxGeometry(1.05,.076,3.55);
  sheet.rotateZ(-.10);
  add('steel',sheet,32.01,3.16,center);
  b('graphite',31.56,3.195,center,.14,.167,3.59);
  b('graphite',32.535,3.123,center,.16,.148,3.58);
  for(const s of [-1,1]){
    const z=center+s*1.52;
    b('graphite',31.59,2.77,z,.109,.78,.217);
    brace('steel',[31.64,2.54,z],[32.42,3.105,z],.081);
    for(const y of [2.46,3.04]) b('zinc',31.657,y,z,.025,.048,.048);
    // Flat sacrificial rubbing plate on the wall; not a new bollard.
    b('graphite',31.556,.51,z,.057,.69,.34);
    b('ochre',31.588,.492,z,.022,.49,.263);
    for(const y of [.23,.783]) b('zinc',31.601,y,z,.018,.046,.054);
    // Court walkway edge cue: broken marking, not an obstruction.
    for(const [x,w] of [[31.97,.45],[32.52,.40],[33.05,.32]])
      b('ochre',x,.1355,center+s*1.045,w,.002,.058);
  }
  for(const z of compact?[-1.40,0,1.40]:[-1.40,-.7,0,.7,1.40])
    brace('zinc',[31.55,3.212,center+z],[32.49,3.119,center+z],.020);
  b('graphite',31.73,3.02,center,.32,.107,1.32);
  b('glass',31.73,2.958,center,.245,.023,1.17);
  for(const [k,pieces] of Object.entries(bins)){
    const [color,roughness,metalness,emissive=0,emissiveIntensity=0]=pal[k];
    const m=new T.Mesh(mergeGeometries(pieces),new T.MeshStandardMaterial({color,roughness,metalness,emissive,emissiveIntensity}));
    m.receiveShadow=true;m.name='Passage cour / '+k;root.add(m);
    for(const g of pieces)g.dispose();
  }
  return root;
}
