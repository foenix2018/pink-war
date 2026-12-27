import {Assembly, bevelBox, matrix, limb} from './geo.js';
import {createNeonFixtures} from './neon-fixtures.js';
import {DATA,linkEnds,linkPoint} from './m09-layout.js?v=m09-sols-v1';

const pink = 0xf85ca4;

export function createGardenFittings(T, parent, door, low) {
  const root = new T.Group();
  root.name = 'Sas ORDRE · chariots et rail supérieur';
  parent.add(root);
  const paint = new T.MeshStandardMaterial({color: 0x343947, roughness: .49, metalness: .61});
  const metal = new T.MeshStandardMaterial({color: 0x829099, roughness: .37, metalness: .76});
  const seal = new T.MeshStandardMaterial({color: 0x19222a, roughness: .79, metalness: .24});
  const glass = new T.MeshStandardMaterial({color: 0x274454, roughness: .30, metalness: .35});
  const lens = new T.MeshBasicMaterial({color: pink, toneMapped: false});
  const geometries = new Set();
  function box(parts, mat, size, position, radius = .046, yaw = 0) {
    const g = bevelBox(...size, radius, 1);
    parts.add(g, mat, matrix(position,[0,yaw,0]), false);
    g.dispose();
  }
  function finish(parts, group) {
    for (const o of parts.build(group)) geometries.add(o.geometry);
    for (const item of parts.items) item.geometry.dispose();
  }
  const casing = new Assembly();
  box(casing, metal, [9.32,.49,.73], [door.x,door.y+8.19,door.z+.24], .086);
  box(casing, seal, [8.5,.18,.31], [door.x,door.y+7.92,door.z+.45], .037);
  for (const x of [-3.75,-2,2,3.75]) {
    box(casing, paint, [.52,.35,.25], [door.x+x,door.y+8.19,door.z+.66]);
  }
  // Exterior service pylons: bolt the two housings to the Blender jambs, outside the 8 m opening.
  // Front skin is intentionally recessed in places; the components read as covers and vents, not solid proxies.
  const jambFront=(DATA.platforms.find(p=>p.id==='access')?.z??door.z-3)+4.99;
  for (const side of [-1,1]) {
    const x=door.x+side*5.87, y=door.y, z=jambFront;
    box(casing, seal, [1.71,2.52,.22], [x,y+1.50,z+.05], .084);
    box(casing, paint, [1.56,2.33,.16], [x,y+1.50,z+.171], .071);
    for(const dx of [-.66,.66]){
      box(casing, metal, [.098,2.20,.080], [x+dx,y+1.50,z+.254], .018);
      for(const sy of [.49,2.51])box(casing, seal, [.085,.085,.044], [x+dx,y+sy,z+.303], .023);
    }
    box(casing, metal, [1.42,.22,.21], [x,y+.39,z+.198], .032);
    box(casing, seal, [1.19,.70,.105], [x,y+1.01,z+.269], .030);
    for(let i=0;i<(low?5:8);i++)box(casing, metal, [1.02,.035,.060], [x,y+.736+i*(low?.127:.079),z+.337], .010);
    box(casing, seal, [.59,.43,.115], [x,y+2.18,z+.277], .035);
    box(casing, glass, [.43,.25,.056], [x,y+2.18,z+.349], .022);
    box(casing, lens, [.35,.106,.039], [x,y+2.18,z+.386], .016);
    for(const dx of [-.35,.35])box(casing, metal, [.090,.16,.098], [x+dx,y+2.18,z+.303], .015);
    box(casing, paint, [.94,.12,.19], [x,y+2.56,z+.28], .033);
  }
  // Mechanical rail mounts follow the top housing without entering the leaves’ travel.
  for(const x of [-4.02,-2.62,2.62,4.02]){
    box(casing, seal, [.34,.28,.19], [door.x+x,door.y+8.13,door.z+.70], .048);
    box(casing, metal, [.10,.135,.079], [door.x+x,door.y+8.13,door.z+.827], .018);
  }
  // The railing posts remain the authored collision boundary. Install low-profile step lights on their exact stations.
  const railKit=new Assembly(), walkLens=new T.MeshBasicMaterial({color:0xb9eddd,toneMapped:false});
  for(const link of DATA.links.filter(l=>['pavilion-bridge','bridge-meeting','meeting-core'].includes(l.id))){
    const [a,b]=linkEnds(link),dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz);
    const nx=-dz/len,nz=dx/len,n=Math.ceil(len/4);
    for(let i=1;i<n;i++){
      const along=i*len/n;
      if(along<link.startRadius+1.15||along>len-link.endRadius-1.15)continue;
      const p=linkPoint(link,i/n);
      for(const side of [-1,1]){
        const edge=side*(link.width*.5-.10),x=p.x+nx*edge,z=p.z+nz*edge;
        box(railKit,metal,[.25,.085,.29],[x,p.height+.048,z],.022,yaw);
        box(railKit,seal,[.18,.34,.26],[x,p.height+.49,z],.044,yaw);
        box(railKit,metal,[.206,.062,.28],[x,p.height+.66,z],.029,yaw);
        box(railKit,walkLens,[.087,.079,.185],[x-nx*side*.081,p.height+.488,z-nz*side*.081],.017,yaw);
      }
    }
  }
  finish(railKit,root);
  // The hero reunion takes place on the existing Blender dais. Add fascia, with maintenance seams and warm inlays.
  const meeting=DATA.platforms.find(p=>p.id==='meeting');
  if(meeting){
    const deckKit=new Assembly(), count=24;
    for(let i=0;i<count;i++){
      const a=i*Math.PI*2/count,nx=Math.cos(a),nz=Math.sin(a),yaw=Math.atan2(nx,nz);
      const put=(mat,r,dy,size,round)=>box(deckKit,mat,size,[meeting.x+r*nx,meeting.y+dy,meeting.z+r*nz],round,yaw);
      put(seal,5.46,.049,[1.34,.080,.103],.015);
      put(metal,5.462,.097,[1.31,.026,.072],.008);
      if(i%2===0)put(walkLens,5.513,.060,[.54,.038,.018],.006);
    }
    const console=DATA.plan.objectives.find(p=>p.id==='meeting');
    if(console){
      const x=console.x+(console.consoleOffset??2.6),z=console.z;
      box(deckKit,seal,[.40,.28,.071],[x,meeting.y+.38,z-.103],.031);
      box(deckKit,metal,[.31,.086,.036],[x,meeting.y+.42,z-.056],.016);
      box(deckKit,walkLens,[.19,.023,.023],[x,meeting.y+.425,z-.027],.007);
    }
    finish(deckKit,root);
  }
  // The extraction pad's Blender lamps are retained. Fit housings around them, not additional path markers.
  const extraction=DATA.platforms.find(p=>p.id==='extraction');
  if(extraction){
    const deckKit=new Assembly();
    for(let i=0;i<24;i++){
      const a=i*Math.PI*2/24,nx=Math.cos(a),nz=Math.sin(a),yaw=Math.atan2(nx,nz);
      const x=extraction.x+nx*23,z=extraction.z+nz*23,y=extraction.y;
      box(deckKit,seal,[.53,.10,.55],[x,y+.051,z],.05,yaw);
      for(const side of [-1,1]){
        const xx=x+nz*side*.208,zz=z-nx*side*.208;
        box(deckKit,metal,[.085,.28,.33],[xx,y+.187,zz],.023,yaw);
        box(deckKit,seal,[.097,.045,.36],[xx,y+.329,zz],.019,yaw);
      }
      box(deckKit,metal,[.29,.115,.08],[x+nx*.203,y+.12,z+nz*.203],.025,yaw);
      box(deckKit,walkLens,[.166,.021,.029],[x+nx*.248,y+.125,z+nz*.248],.006,yaw);
    }
    finish(deckKit,root);
  }
  finish(casing, root);
  const leaves = [-1,1].map(side => {
    const group = new T.Group(), parts = new Assembly();
    root.add(group);
    group.position.set(door.x+side*2,door.y+4,door.z);
    box(parts, paint, [3.94,8,.28], [0,0,0], .11);
    box(parts, seal, [2.97,3.46,.084], [0,.48,.15], .083);
    box(parts, glass, [2.79,3.22,.043], [0,.49,.202], .053);
    box(parts, metal, [3.62,.42,.145], [0,-3.60,.135]);
    box(parts, metal, [3.48,.38,.135], [0,2.86,.146]);
    box(parts, seal, [.21,7.64,.091], [-side*1.87,0,.152]);
    for (const h of [-2.04,-.63,2.95]) {
      box(parts, metal, [.30,.22,.16], [side*1.64,h,.162]);
    }
    for (const h of [-.51,1.56]) {
      box(parts, paint, [.44,.25,.14], [side*1.2,h,.20]);
    }
    box(parts, metal, [.17,2.13,.09], [side*1.2,.53,.274]);
    box(parts, lens, [.11,.15,.052], [side*1.2,2.86,.244], .028);
    finish(parts, group);
    return {group,side};
  });
  const lights = createNeonFixtures(T, root, {low,metal,back:seal});
  lights.bar([2.38,.13,.073], [door.x,door.y+8.19,door.z+.804], [0,0,0], pink);
  lights.bar([.405,.081,.043], [-81.53,14.952,58.988], [0,0,0], pink);
  lights.bar([.405,.081,.043], [-76.43,22.952,-12.012], [0,0,0], pink);
  lights.build();
  const accent = new T.PointLight(pink, 0, 15.0, 2);
  accent.name = 'Rose · projecteurs de service';
  parent.add(accent);
  const sources = [
    {position: [door.x,door.y+6.75,door.z+2.9], power: 132, range: 18},
    {position: [-81.53,14.95,59.30], power: 14, range: 7.5},
    {position: [-76.43,22.95,-11.70], power: 14, range: 7.5},
  ];
  let open = 0, selected, nextCheck = 0;
  return {
    root, leaves, metal, seal, paint,
    update(t, dt, target, camera) {
      open += (target - open) * (1 - Math.exp(-dt * 3));
      for (const {group,side} of leaves) group.position.x = door.x + side * (2 + open * 4.2);
      lens.color.setHex(target ? 0x85e3b1 : pink);
      const eye = camera?.position;
      if (eye && (t < nextCheck - .14 || t >= nextCheck)) {
        nextCheck = t + .12;
        let nearest, distance = Infinity;
        for (const source of sources) {
          const [x,y,z] = source.position, d = (eye.x-x)**2 + (eye.y-y)**2 + (eye.z-z)**2;
          if (d >= distance || d > (source.range + 2)**2) continue;
          nearest = source; distance = d;
        }
        if (selected !== nearest) {
          selected = nearest; accent.intensity = 0;
          if (selected) { accent.position.set(...selected.position); accent.distance = selected.range; }
        }
      }
      accent.intensity += ((selected?.power || 0) - accent.intensity) * (1 - Math.exp(-dt * 8));
    },
    stats: () => ({fixtures: lights.stats().fixtures, lightPool: 1}),
    dispose() {
      root.removeFromParent(); accent.removeFromParent(); lights.dispose();
      for (const g of geometries) g.dispose();
      for (const m of [paint,metal,seal,glass,lens,walkLens]) m.dispose();
    },
  };
}

export function gardenEquipment(T, root, asset, materials) {
  const mounts = DATA.colliders.filter(o => o.kind === 'culture hydroponique')
    .map(o => ({x:o.x-1.41,y:o.y,z:o.z+o.hz-.052,rotation:0}));
  const treatment = DATA.platforms.find(p => p.id === 'core'), units = [];
  for (let i = 0; i < 4; i++) {
    const a = .40 + i * Math.PI / 2;
    units.push({x:treatment.x+Math.sin(a)*10.57,y:treatment.y+.902,z:treatment.z+Math.cos(a)*10.57,rotation:a});
  }
  // Physical flexible feed hoses and ferrules on the existing hydroponic mounts.
  // Build a single reusable assembly and instance it; never extend the collider into the walkway.
  const hoseMat=new T.MeshStandardMaterial({color:0x202c2a,roughness:.91,metalness:.08});
  const ferruleMat=new T.MeshStandardMaterial({color:0x879c96,roughness:.44,metalness:.72});
  const hoseGeo=new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(-.18,.45,-.035),new T.Vector3(-.27,.32,-.06),new T.Vector3(-.10,.18,-.09),new T.Vector3(.15,.22,-.07),new T.Vector3(.20,.45,-.035)]),12,.023,6,false);
  const ferruleGeo=new T.CylinderGeometry(.034,.034,.075,8);
  const fittingsMesh=new T.InstancedMesh(hoseGeo,hoseMat,mounts.length);
  const ferrules=new T.InstancedMesh(ferruleGeo,ferruleMat,mounts.length*2);
  const fittingPose=new T.Object3D();
  mounts.forEach((p,i)=>{
    fittingPose.position.set(p.x,p.y,p.z);fittingPose.updateMatrix();fittingsMesh.setMatrixAt(i,fittingPose.matrix);
    for(const [k,dx] of [-.18,.20].entries()){fittingPose.position.set(p.x+dx,p.y+.45,p.z-.035);fittingPose.updateMatrix();ferrules.setMatrixAt(i*2+k,fittingPose.matrix);}
  });
  for(const m of [fittingsMesh,ferrules]){m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();m.receiveShadow=true;root.add(m);}
  // Removable service rails and a drain tray clip onto the Blender irrigation assemblies.
  // Bake one kit, then instance by material at the five existing mounts.
  const serviceKit=new Assembly(), scratch=new T.Group();
  function svc(mat,size,xyz,r){
    const g=bevelBox(...size,r,1);serviceKit.add(g,mat,matrix(xyz),false);g.dispose();
  }
  for(const x of [-.61,.61]){
    svc(hoseMat,[.094,.88,.064],[x,.64,.117],.018);
    svc(ferruleMat,[.061,.70,.070],[x,.65,.150],.012);
    for(const y of [.29,1.00])svc(ferruleMat,[.15,.095,.105],[x,y,.126],.021);
  }
  svc(hoseMat,[1.34,.09,.16],[0,.204,.106],.026);
  svc(ferruleMat,[1.27,.032,.066],[0,.258,.174],.009);
  for(let k=0;k<8;k++)svc(ferruleMat,[.047,.015,.087],[(k-3.5)*.136,.247,.131],.005);
  svc(hoseMat,[.35,.067,.089],[.29,.50,.133],.012);
  svc(ferruleMat,[.23,.019,.027],[.29,.512,.181],.005);
  const serviceMeshes=[];
  for(const source of serviceKit.build(scratch)){
    const mesh=new T.InstancedMesh(source.geometry,source.material,mounts.length);
    mesh.name='Serres · glissières et bac de service';
    mounts.forEach((p,i)=>{
      fittingPose.position.set(p.x,p.y,p.z);fittingPose.rotation.y=p.rotation;fittingPose.updateMatrix();
      mesh.setMatrixAt(i,fittingPose.matrix);
    });
    mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.receiveShadow=true;root.add(mesh);serviceMeshes.push(mesh);
  }
  for(const item of serviceKit.items)item.geometry.dispose();
  const signal = new T.MeshBasicMaterial({color:pink,toneMapped:false});
  const irrigationSignal=new T.MeshBasicMaterial({color:0xc38d53,toneMapped:false});
  const stamp = new T.Object3D(), meshes = [];
  for (const p of asset.primitives) {
    const [section, role] = p.material.split('/');
    const places = section === 'irrigation' ? mounts : units;
    const material = section === 'janus' && role === 'rose' ? signal : section==='irrigation'&&role==='cyan'?irrigationSignal:materials.get(role);
    const mesh = new T.InstancedMesh(p.geometry, material, places.length);
    mesh.name = section==='irrigation' ? 'Serres · vannes et manomètres' : 'JANUS · régulateurs du socle';
    for (const [i,mount] of places.entries()) {
      stamp.position.set(mount.x,mount.y,mount.z);
      stamp.rotation.y = mount.rotation;
      stamp.updateMatrix();
      mesh.setMatrixAt(i,stamp.matrix);
    }
    mesh.computeBoundingSphere();
    mesh.userData.noWorldShadow = true;
    root.add(mesh);
    meshes.push(mesh);
  }
  return {
    setPowered(power) { signal.color.setHex(power ? pink : 0x88d4a7); },
    setIrrigation(on){irrigationSignal.color.setHex(on?0x5ee7f2:0xc38d53);},
    stats: () => ({irrigation:mounts.length,janus:units.length,triangles:asset.triangles,feedHoses:mounts.length,serviceKits:mounts.length}),
    dispose() {
      for (const mesh of meshes) { mesh.removeFromParent(); mesh.dispose(); mesh.geometry.dispose(); }
      for(const mesh of [fittingsMesh,ferrules,...serviceMeshes]){mesh.removeFromParent();mesh.dispose();mesh.geometry.dispose();}hoseMat.dispose();ferruleMat.dispose();
      signal.dispose();irrigationSignal.dispose();
    },
  };
}
