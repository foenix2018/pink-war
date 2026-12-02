import { Assembly, bevelBox, matrix } from './geo.js';
import {createFunctionalProp} from './functional-props.js';
import {STREET_EQUIPMENT, EVACUATION_BAYS} from './m03-streets-layout.js';

// Model the equipment at the same scale as its layout footprint. Batch by
// sector so the GPU can still cull the whole freight yard from the annexe.
export function createM03Streets(T, parent, M, {low=false, sign}={}) {
  const root = new T.Group();
  root.name = 'M03 / équipements du convoi et de Vesper';
  parent.add(root);
  const palette = {
    aegis: M.white, transit: M.galva, workshop: M.yellow,
    ordre: M.dark, freight: M.paint,
  };
  const areas = new Map(), equipment = [];
  const assembly = zone => {
    if (!areas.has(zone)) areas.set(zone, new Assembly());
    return areas.get(zone);
  };
  const bounds = new T.Box3(), size = new T.Vector3(), center = new T.Vector3();
  const S = { ...M, steel:M.galva, cyan:M.neonCyan, amber:M.neonAmber };

  for (const o of STREET_EQUIPMENT) {
    const batch = assembly(o.zone), model = createFunctionalProp(T,o.type,{
      w:o.hx*2, d:o.hz*2, h:o.height, low, compact:true,
      M:{...S, paintedMetal:palette[o.paint], fabric:o.paint==='aegis'?M.red:M.dark},
    });
    model.rotation.y += o.yaw;
    bounds.setFromObject(model,true);
    bounds.getSize(size);
    bounds.getCenter(center);
    const wrapper = new T.Group();
    wrapper.scale.set(2*o.hx/size.x,o.height/size.y,2*o.hz/size.z);
    wrapper.position.set(o.x-center.x*wrapper.scale.x,o.y-bounds.min.y*wrapper.scale.y,o.z-center.z*wrapper.scale.z);
    wrapper.add(model);
    wrapper.updateMatrixWorld(true);
    model.traverse(part=>{
      if (!part.isMesh) return;
      batch.add(part.geometry,part.material,part.matrixWorld,false);
      part.geometry.dispose();
    });
    equipment.push(o.id);
  }

  // Painted lanes, load limits and drain covers belong to the work surface.
  const marking = new T.MeshStandardMaterial({color:0xb28a4b,roughness:.94,metalness:.015});
  for (const [zone,x,z,w,d,y] of EVACUATION_BAYS) {
    const batch = assembly(zone);
    const stripe = (px,pz,sx,sz) => {
      const p = new T.PlaneGeometry(sx,sz);
      batch.add(p,marking,matrix([px,y+.022,pz],[-Math.PI/2,0,0]),false);
      p.dispose();
    };
    for (const side of [-1,1]) {
      for (let k=0;k<4;k++) stripe(x-w/2+w*(k+.5)/4,z+side*d/2,w/4-.18,.064);
      stripe(x+side*w/2,z,.06,d-.15);
    }
  }
  for (const [x,z,z1,z2,name] of [[-11,57,55.8,58.2,'AFFECTATION DES ÉQUIPES'],[11,61,59.7,62.3,'ARRÊT DES SECOURS']]) {
    // The label bolts to the rear of the bench canopy within its footprint.
    const batch = assembly('avenue'), side = Math.sign(x), base = x+side*.36;
    for (const at of [z1+.13,z2-.13]) {
      batch.limb(M.galva,[base,.025,at],[base,2.4,at],.046,.032,false);
      batch.limb(M.galva,[base,2.4,at],[base-side*.61,2.26,at],.037,.028,false);
    }
    const roof = bevelBox(.72,.058,z2-z1,.025,1);
    batch.add(roof,M.paint,matrix([base-side*.3,2.36,z],[0,0,side*.18]),false);roof.dispose();
    const info = bevelBox(.055,.28,1.58,.018,1);
    batch.add(info,M.dark,matrix([base,2.07,z]),false);info.dispose();
    sign?.(name,base-side*.045,2.07,z,-side*Math.PI/2,1.51,.24,{},false);
  }

  // Service façades stop at existing wall limits. Their rails, frames and
  // conduits never cross the access gaps of the annexe, atelier or A3.
  for (const [zone,x,from,to,side,accent] of [
    ['annexe',-11.45,12.05,23.75,1,M.red], ['annexe',-11.45,33.75,51.9,1,M.red],
    ['atelier',17.9,31.25,40.8,-1,M.yellow], ['a3',-14.6,-39.8,-30.2,1,M.galva],
  ]) {
    const batch=assembly(zone), span=to-from, midpoint=(to+from)*.5;
    const panel=(m,w,h,d,y,z,offset=.032,edge=.007)=>{
      const g=bevelBox(w,h,d,edge,1);
      batch.add(g,m,matrix([x+side*offset,y,z]),false);g.dispose();
    };
    for (const y of [.48,4.7]) panel(M.galva,.12,.12,span,y,midpoint);
    for (let z=from+.63;z<to-.60;z+=2.6) {
      panel(M.concrete,.13,4.15,.22,2.64,z,.049,.017);
      panel(accent,.024,.22,.21,1.07,z,.121,.003);
    }
    for (let z=from+1.6;z<to-1.6;z+=4.65) {
      panel(M.galva,.18,.64,1.34,3.54,z,.048,.015);
      panel(M.dark,.026,.49,1.14,3.54,z,.143);
      for (let k=0;k<5;k++) panel(M.galva,.041,.045,1.08,3.35+k*.09,z,.156,.003);
      panel(M.paint,.14,.31,.36,1.51,z,.058,.015);
      batch.limb(M.dark,[x+side*.045,1.68,z],[x+side*.045,3.19,z],.021,.021,false);
    }
  }
  const coverage = {};
  for (const [zone,batch] of areas) {
    const meshes = batch.build(root,{name:`M03 / ${zone} / mobilier`});
    coverage[zone] = {meshes:meshes.length,triangles:meshes.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0)};
    batch.items.forEach(part=>part.geometry.dispose());
    batch.items.length=0;
  }
  return {root,equipment,coverage};
}

export function createM03RoadBarrier(T, M, width, height, depth, low=false) {
  const model = createFunctionalProp(T,'jersey-barrier',{w:width,d:depth,h:height,low,compact:true,
    M:{...M,paintedMetal:M.concrete,steel:M.galva}});
  const accents = new Assembly();
  for (const side of [-1,1]) {
    const brace = bevelBox(.29,.11,.029,.008,1);
    for (const x of [-width*.35,width*.35]) accents.add(brace,M.red,matrix([x,height*.70,side*depth*.335],[side*.21,0,0]),false);
    brace.dispose();
  }
  const lug = bevelBox(.18,.07,.17,.018,1);
  for (const x of [-width*.28,width*.28]) accents.add(lug,M.galva,matrix([x,height*.975,0]),false);
  lug.dispose();
  accents.build(model);
  accents.items.forEach(part=>part.geometry.dispose());
  return model;
}

export function createM03SoundWalls(T, parent, walls, M) {
  const group = new T.Group();
  group.name = 'M03 / panneaux antibruit et montants de l’échangeur';
  parent.add(group);
  for (const o of walls) {
    const isX = o.hx > o.hz;
    const span = (isX?o.hx:o.hz)*2, depth=(isX?o.hz:o.hx)*2;
    const rail = new T.Group();rail.position.set(o.x,0,o.z);rail.rotation.y=isX?0:Math.PI/2;group.add(rail);
    const batch=new Assembly(), slabs=Math.round(span/3.3), step=span/slabs;
    const beam = (material,size,p,r=.008) => {
      const g = r?bevelBox(...size,r,1):new T.BoxGeometry(...size);
      batch.add(g,material,matrix(p),false);g.dispose();
    };
    beam(M.concrete,[span,.68,depth],[0,.34,0],.022);
    beam(M.galva,[span,.105,depth],[0,o.height-.055,0]);
    for (let i=0;i<slabs;i++) {
      const x=-span/2+step*(i+.5);
      beam(M.concrete,[step-.11,o.height-.80,depth-.14],[x,(o.height+.57)*.5,0],.018);
      beam(M.galva,[.11,o.height-.74,depth],[x-step/2+.055,(o.height+.62)*.5,0],0);
      if (i%2===0) {
        beam(M.dark,[.48,.21,.057],[x,1.17,depth*.487]);
        beam(M.yellow,[.31,.069,.023],[x,1.17,depth*.526],.002);
      }
    }
    batch.build(rail);
    batch.items.forEach(part=>part.geometry.dispose());
  }
  return group;
}

export function createM03Puddles(T, material, low) {
  const group = new T.Group();
  group.name = 'M03 / infiltration dans les ornières';
  const sites = [[-28,29,2.2,4.2],[27,28,2,3],[0,42,2.8,5.3],[2,-26,2.5,4],[78,-76,2.2,4]];
  for (const [i,[x,z,w,d]] of sites.entries()) {
    const n=low?20:36, rim=[];
    for (let k=0;k<n;k++) {
      const a=k*2*Math.PI/n;
      const r=.82+.083*Math.sin(3*a+i)+.05*Math.cos(7*a-i)+.037*Math.sin(11*a+i);
      rim.push(new T.Vector2(Math.cos(a)*r,Math.sin(a)*r));
    }
    const g=new T.ShapeGeometry(new T.Shape(rim));
    const uv=g.attributes.uv, p=g.attributes.position;
    for (let k=0;k<uv.count;k++) uv.setXY(k,p.getX(k)*.49+.5,p.getY(k)*.49+.5);
    const patch=new T.Mesh(g,material);patch.position.set(x,.034,z);patch.rotation.set(-Math.PI/2,0,.37*i);patch.scale.set(w,d,1);group.add(patch);
  }
  return group;
}
