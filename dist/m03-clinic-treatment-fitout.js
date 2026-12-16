import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

// Use the head-wall and existing stretcher envelopes. Leave the central
// aisle, both sides of the door, the medical kit and authored collisions alone.
export function makeM03ClinicTreatmentFitout(T) {
  const root=new T.Group();
  root.name='M03 / annexe : postes de soins';
  const bins=new Map(),pal={
    shell:[0x303f48,.57,.45],
    steel:[0x87969e,.43,.66],
    rubber:[0x253139,.82,.05],
    enamel:[0x527581,.51,.28],
    display:[0x162f3b,.39,.24],
    trace:[0x69afb0,.56,.05]
  };
  function add(id,g,x,y,z){
    g.translate(x,y,z);
    if(!bins.has(id))bins.set(id,[]);
    bins.get(id).push(g);
  }
  const box=(id,x,y,z,w,h,d)=>add(id,new T.BoxGeometry(w,h,d),x,y,z);
  function bar(id,a,b,r,n=6){
    const from=new T.Vector3(...a),to=new T.Vector3(...b),v=to.clone().sub(from);
    const g=new T.CylinderGeometry(r,r,v.length(),n);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));
    from.lerp(to,.5);
    add(id,g,from.x,from.y,from.z);
  }
  for(const [i,z] of [-15.76,-21.71,-23.52].entries()){
    const s=i===0?-1:1, head=z+.16*s;
    // French-style headwall service rail with faceplates set in its frame.
    box('shell',-21.330,1.52,head,.116,.25,1.46);
    for(const dy of [-.118,.118])box('steel',-21.272,1.52+dy,head,.035,.025,1.46);
    for(const dz of [-.68,.67])box('enamel',-21.249,1.52,head+dz,.052,.197,.10);
    for(const dz of [-.48,-.28,.34,.54]){
      const port=head+dz;
      box('steel',-21.261,1.53,port,.041,.14,.15);
      bar('rubber',[-21.234,1.53,port],[-21.198,1.53,port],.036,8);
      bar('enamel',[-21.195,1.53,port],[-21.173,1.53,port],.027,8);
    }
    const mz=head-.24*s;
    box('steel',-21.315,1.95,mz,.153,.18,.26);
    bar('shell',[-21.266,1.963,mz],[-21.05,1.963,mz+.12*s],.042,8);
    bar('steel',[-21.05,1.978,mz+.12*s],[-20.958,1.91,mz],.038,8);
    box('shell',-20.919,1.942,mz,.139,.374,.58);
    box('enamel',-20.848,1.942,mz,.034,.341,.555);
    box('display',-20.826,1.963,mz,.015,.266,.496);
    for(const side of [-.17,-.05,.077,.172])box('steel',-20.820,1.794,mz+side,.015,.016,.047);
    for(let j=0;j<4;j++)box('enamel',-20.937,2.025+j*.020,mz+.291,.075,.009,.009);
    const wave=[[0,0],[.034,0],[.058,.026],[.081,-.009],[.107,.046],[.132,-.021],[.157,0],[.208,0],[.28,0],[.31,.026]];
    for(let j=1;j<wave.length;j++){
      const [x0,y0]=wave[j-1],[x1,y1]=wave[j];
      bar('trace',[-20.815,1.978+y0,mz-.199+x0],[-20.815,1.978+y1,mz-.199+x1],.0042,4);
    }
    for(const [y,u] of [[1.899,.085],[1.916,.132],[2.028,.105]])box('trace',-20.815,y,mz+.145,.009,.005,u);
    const cable=[[-20.96,1.755,mz],[-21.04,1.665,mz+.12*s],[-21.12,1.627,head+.21],[-21.17,1.53,head+.34]];
    for(let j=1;j<cable.length;j++)bar('rubber',cable[j-1],cable[j],.014,5);
    // Folded head/foot handle and the two flat side-rail locks stay inside
    // the outer dimensions of the original stretcher.
    for(const dz of [-.27,.27]){
      const k=z+dz;
      bar('steel',[-18.203,.779,k],[-18.203,1.02,k],.022,8);
      box('shell',-18.232,.784,k,.07,.07,.078);
    }
    bar('rubber',[-18.203,1.02,z-.27],[-18.203,1.02,z+.27],.031,8);
    for(const dz of [-.38,.38]){
      box('steel',-19.69,.86,z+dz,.112,.14,.060);
      box('enamel',-19.69,.881,z+dz+Math.sign(dz)*.034,.073,.035,.012);
    }
  }
  for(const [id,pieces] of bins){
    const [color,roughness,metalness]=pal[id];
    const material=new T.MeshStandardMaterial({color,roughness,metalness,
      ...(id==='trace'?{emissive:0x79ead6,emissiveIntensity:.65}:id==='display'?{emissive:0x224957,emissiveIntensity:.26}:{})});
    if(id==='trace'||id==='display')material.name='Annexe / écran diagnostic / '+id;
    const mesh=new T.Mesh(mergeGeometries(pieces),material);
    mesh.name='Postes de soins / '+id;mesh.receiveShadow=true;root.add(mesh);
    for(const g of pieces)g.dispose();
  }
  return root;
}
