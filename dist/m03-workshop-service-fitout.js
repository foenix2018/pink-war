import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

// Tools sit on the authored bench tops at 1.085 m. The existing aisle,
// manifests, lift cradle and removable cylinder remain authoritative.
export function makeM03WorkshopServiceFitout(T) {
  const root=new T.Group();
  root.name='M03 / atelier : établis de maintenance';
  const bins=new Map(),pal={
    cast:[0x344653,.63,.54],
    machined:[0x94a2a7,.43,.70],
    rubber:[0x29353c,.88,.03],
    warning:[0xbd7e29,.58,.21],
    dial:[0xcaccb2,.69,.08]
  };
  function add(id,g,x,y,z){
    if(!bins.has(id))bins.set(id,[]);
    g.translate(x,y,z);bins.get(id).push(g);
  }
  const b=(id,x,y,z,w,h,d)=>add(id,new T.BoxGeometry(w,h,d),x,y,z);
  function t(id,p,q,r,n=8){
    const a=new T.Vector3(...p),end=new T.Vector3(...q),v=end.clone().sub(a);
    const g=new T.CylinderGeometry(r,r,v.length(),n);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));
    a.lerp(end,.5);add(id,g,a.x,a.y,a.z);
  }
  function foot(id,x,z,sx,sz){
    b('rubber',x,1.10,z,sx,.03,sz);
    b(id,x,1.13,z,sx*.93,.039,sz*.93);
    for(const dx of [-1,1])for(const dz of [-1,1])
      t('machined',[x+dx*sx*.39,1.142,z+dz*sz*.37],[x+dx*sx*.39,1.154,z+dz*sz*.37],.017,6);
  }

  // First position: a pressure test set with two gauges, valves and
  // a hose kept inside the bench surface, not across the aisle.
  {
    const x=19.27,z=-14.60;
    foot('cast',x,z,.75,.49);
    b('warning',x,1.24,z,.665,.20,.418);
    b('cast',x,1.37,z+.10,.63,.19,.205);
    for(const dx of [-.172,.172]){
      const u=x+dx;
      t('machined',[u,1.412,z-.004],[u,1.412,z-.034],.086,12);
      t('dial',[u,1.412,z-.035],[u,1.412,z-.042],.073,12);
      t('rubber',[u-.040,1.453,z-.045],[u,1.412,z-.045],.0048,4);
      t('rubber',[u+.03,1.46,z-.045],[u+.04,1.451,z-.045],.004,4);
      t('machined',[u,1.33,z-.11],[u,1.39,z-.11],.026,8);
      b('rubber',u,1.401,z-.11,.078,.024,.044);
    }
    const p=[[x+.32,1.235,z-.06],[x+.377,1.213,z-.11],[x+.371,1.165,z-.168],[x+.271,1.144,z-.19],[x+.083,1.139,z-.18]];
    p.slice(1).forEach((q,i)=>t('rubber',p[i],q,.016,5));
  }

  // Second position: fixed vice with serrated jaw faces, separate screw
  // and a sliding handle. The original cast-coupling stock stays on the bench.
  {
    const x=23.92,z=-14.71;
    foot('cast',x,z,.56,.45);
    t('cast',[x,1.14,z],[x,1.207,z],.206,14);
    b('cast',x,1.285,z,.31,.16,.34);
    b('cast',x,1.325,z-.133,.236,.195,.112);
    b('cast',x,1.325,z+.145,.243,.195,.129);
    for(const dz of [-.064,.084]){
      b('machined',x,1.413,z+dz,.286,.089,.033);
      for(let j=0;j<7;j++)b('cast',x-.116+j*.039,1.412,z+dz+Math.sign(-dz)*.018,.006,.065,.005);
    }
    t('machined',[x,1.260,z-.16],[x,1.260,z-.247],.042,10);
    t('machined',[x-.12,1.238,z-.252],[x+.104,1.287,z-.252],.012,8);
    for(const [u,y] of [[x-.121,1.238],[x+.105,1.287]])t('cast',[u-.012,y,z-.252],[u+.012,y,z-.252],.021,8);
  }

  // Third position: shallow parts tray with two different assemblies.
  {
    const x=28.02,z=-14.66;
    foot('rubber',x,z,.81,.62);
    for(const dz of [-.279,.279])b('warning',x,1.17,z+dz,.763,.10,.045);
    for(const dx of [-.365,.365])b('warning',x+dx,1.175,z,.046,.11,.52);
    b('cast',x-.03,1.161,z,.028,.08,.51);
    t('machined',[x-.319,1.245,z+.01],[x-.081,1.245,z+.01],.099,12);
    t('cast',[x-.311,1.245,z+.01],[x-.266,1.245,z+.01],.114,10);
    t('machined',[x+.083,1.198,z-.174],[x+.20,1.22,z+.163],.056,10);
    t('rubber',[x+.16,1.213,z+.048],[x+.208,1.222,z+.174],.064,8);
    b('rubber',x+.27,1.163,z-.18,.10,.025,.10);
  }

  // Three drops from the existing continuous pipe. Hardware against the
  // wall, plug face and conduit along the rear, not floating above the tops.
  for(const x of [19.10,23.20,28.90]){
    const p=[[x,3.126,-13.91],[x,2.95,-13.91],[x,2.86,-13.81],[x,2.476,-13.81]];
    p.slice(1).forEach((q,i)=>t('cast',p[i],q,.024,6));
    b('machined',x,2.73,-13.795,.131,.045,.099);
    b('cast',x,2.398,-13.846,.356,.166,.171);
    b('machined',x,2.398,-13.941,.305,.136,.030);
    for(const dx of [-.085,.085]){
      t('rubber',[x+dx,2.398,-13.958],[x+dx,2.398,-13.987],.035);
      b('machined',x+dx,2.398,-13.985,.006,.022,.005);
    }
  }

  for(const [id,pieces] of bins){
    const [color,roughness,metalness]=pal[id];
    const m=new T.Mesh(mergeGeometries(pieces),new T.MeshStandardMaterial({color,roughness,metalness}));
    m.name='Atelier établi / '+id;m.receiveShadow=true;root.add(m);
    for(const g of pieces)g.dispose();
  }
  return root;
}
