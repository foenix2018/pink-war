import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

// Mounted services only. Original shell, glazing, threshold and colliders
// stay intact; the bottom of every addition clears the whole walkable bay.
export function makeM03ClinicAccessFitout(T) {
  const root=new T.Group();
  root.name='M03 / annexe : sas et ventilation';
  const parts=new Map(), palette={
    steel:[0x657785,.46,.66],
    frame:[0x34434f,.62,.48],
    recess:[0x212a30,.88,.03],
    conduit:[0x506273,.57,.53],
  };
  function add(id,g,x,y,z){
    if(!parts.has(id))parts.set(id,[]);
    g.translate(x,y,z);
    parts.get(id).push(g);
  }
  const box=(id,x,y,z,w,h,d)=>add(id,new T.BoxGeometry(w,h,d),x,y,z);
  function run(id,p,q,r){
    const a=new T.Vector3(...p),b=new T.Vector3(...q),v=b.clone().sub(a);
    const g=new T.CylinderGeometry(r,r,v.length(),r<=.012?6:8,1,false);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));
    a.lerp(b,.5);
    add(id,g,a.x,a.y,a.z);
  }

  // Backs touch the undersides of existing acoustic cassettes; the louvers
  // are recessed between four separate frame rails, not painted stripes.
  for(const [x,z,width,depth] of [[-11.78,-20.71,.62,.43],[-14.00,-17.71,.86,.46],[-15.98,-21.63,.69,.41]]){
    box('recess',x,3.019,z,width,.056,depth);
    for(const s of [-1,1]){
      box('frame',x+s*(width/2-.022),3.006,z,.044,.058,depth);
      box('steel',x,2.994,z+s*(depth/2-.022),width-.086,.034,.044);
    }
    for(let i=0;i<8;i++){
      const blade=new T.BoxGeometry(width-.10,.017,.024);
      blade.rotateX(.42);
      add('steel',blade,x,2.991,z+(i-3.5)*(depth-.10)/8);
    }
    for(const dx of [-width*.35,width*.35])for(const dz of [-depth*.448,depth*.448])
      run('frame',[x+dx,2.977,z+dz],[x+dx,2.972,z+dz],.009);
  }
  // Existing vertical feed ends at y=2.97. Continue from that end using
  // two right-angle offsets before entering the overhead junction box.
  const path=[[-11.45,2.963,-15.77],[-11.45,2.998,-15.77],[-11.57,2.998,-15.77],
    [-11.57,2.998,-16.53],[-12.49,2.998,-16.53]];
  for(let i=1;i<path.length;i++)run('conduit',path[i-1],path[i],.023);
  for(const [x,z,w,d] of [[-11.57,-16.11,.12,.038],[-11.98,-16.53,.042,.125]]){
    box('steel',x,3.023,z,w,.049,d);
    box('frame',x,2.968,z,w,.020,d);
  }
  box('frame',-12.61,3.009,-16.53,.24,.084,.26);
  box('steel',-12.61,2.963,-16.53,.207,.016,.224);
  for(const side of [-1,1])run('frame',[-12.61+side*.075,2.952,-16.53],[-12.61+side*.075,2.959,-16.53],.010);

  // The door header gets an interior rail cover, with access screws and
  // two overhead presence sensors. It does not duplicate the glass leaves.
  box('frame',-11.129,3.044,-19.40,.091,.115,3.61);
  box('steel',-11.180,3.048,-19.40,.018,.079,3.53);
  for(const z of [-20.94,-19.4,-17.86])
    run('frame',[-11.188,3.046,z],[-11.196,3.046,z],.012);
  for(const z of [-20.50,-18.30]){
    box('frame',-11.217,2.945,z,.19,.075,.33);
    box('recess',-11.249,2.902,z,.092,.012,.242);
  }

  for(const [id,pieces] of parts){
    const [color,roughness,metalness]=palette[id];
    const m=new T.Mesh(mergeGeometries(pieces),new T.MeshStandardMaterial({color,roughness,metalness}));
    m.name='Annexe / services montés / '+id;
    m.receiveShadow=true;
    root.add(m);
    for(const p of pieces)p.dispose();
  }
  return root;
}
