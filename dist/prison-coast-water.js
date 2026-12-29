import {rippleNormalMap} from './water-detail.js';

// The coastal approach has a long sightline. Keep only the authored exterior
// shell at that distance; interior rooms still follow the mobile local budget.
export function prisonBatchRange(name,exterior,phone){
  if(!exterior)return phone?44:62;
  // The detailed frontier floor/rocks are occluded behind the upper cliff
  // until the player gets nearer; the fortress silhouette stays visible.
  if(name==='N_Frontier')return phone?70:100;
  if(name==='O_Facade')return phone?106:140;
  if(/^(D_Roof|[P-U]_)/.test(name))return phone?132:165;
  return phone?44:62;
}
export function prisonBatchVisible(name,distance,exterior,phone,hasLOD){
  if(distance>=prisonBatchRange(name,exterior,phone))return false;
  const cutoff=name.startsWith("R_CoastCliff_")?(phone?46:68):(phone?65:90);
  if(name.endsWith('_LOD'))return exterior&&distance>=cutoff;
  if(hasLOD&&exterior&&distance>=cutoff)return false;
  return true;
}


// Gentle wind-driven swell on the authored Blender sea, not a second render
// pass. Keep the low shore foam above the moving surface and shift its crest
// by small amounts, rather than scrolling a painted ocean texture alone.
export function prisonSeaWave(x,z,t){
  const a=.105*Math.sin(.165*x+.24*z-1.48*t);
  const b=.045*Math.sin(-.31*x+.16*z-1.91*t+.9);
  const c=.021*Math.sin(.53*x-.41*z-2.37*t+2.3);
  return a+b+c;
}
export function createPrisonCoastWater(T,world,scene,{compact=false}={}){
  const sea=world.getObjectByName('U_CoastalSea');
  const normalMaps=[],waters=[],foams=[],foamMaterials=[];
  const indoor=scene.background,oldIntensity=scene.backgroundIntensity??1;
  let sky=null,skyShown=false,last=-Infinity;
  // Actual M19 sky panorama, shared with the existing game. Darken it for
  // the night sequence without introducing an additional ambient light.
  new T.TextureLoader().load(new URL('./assets/m19-ile/ciel-m.webp',import.meta.url).href, tex=>{
    tex.mapping=T.EquirectangularReflectionMapping;
    tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;sky=tex;
  },undefined,()=>{});
  if(sea)sea.traverse(o=>{
    if(!o.isMesh||!o.geometry?.attributes?.position)return;
    const mats=Array.isArray(o.material)?o.material:[o.material];
    let wet=false,foam=false;
    const out=mats.map(m=>{
      const mat=m.clone(),name=m.name||'';
      if(/Coastal ocean/i.test(name)){
        wet=true;
        const normal=m.normalMap?.clone()||rippleNormalMap(T,128);
        normal.wrapS=normal.wrapT=T.RepeatWrapping;
        normal.needsUpdate=true;normal.anisotropy=compact?2:4;
        mat.normalMap=normal;mat.normalScale?.set(.65,.65);
        mat.roughness=.34;mat.metalness=.16;
        normalMaps.push({normal,x:normal.offset.x,y:normal.offset.y,rotation:normal.rotation});
      }else if(/Sea foam/i.test(name)){
        foam=true;mat.roughness=.77;mat.metalness=0;
        foamMaterials.push({mat,color:mat.color.clone()});
      }
      mat.needsUpdate=true;
      return mat;
    });
    if(!wet&&!foam)return;
    o.material=Array.isArray(o.material)?out:out[0];
    const g=o.geometry.clone(),position=g.attributes.position;
    o.geometry=g;
    // The exported node and its meshes are authored in metres, but preserve
    // any individual transforms with vertex values in their world space.
    o.updateWorldMatrix(true,false);
    const base=position.array.slice(),points=new Float32Array(position.count*2),v=new T.Vector3();
    for(let i=0;i<position.count;i++){v.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld);points[2*i]=v.x;points[2*i+1]=v.z;}
    const entry={g,position,base,points};
    if(wet)waters.push(entry);else if(foam)foams.push(entry);
    g.computeBoundingSphere();if(g.boundingSphere)g.boundingSphere.radius+=.35;
  });
  return {update(time,exterior){
    const show=!!exterior&&!!sky;
    if(show!==skyShown){skyShown=show;scene.background=show?sky:indoor;scene.backgroundIntensity=show ? .53 : oldIntensity;}
    if(!exterior||!sea?.visible)return;
    for(const n of normalMaps){n.normal.offset.set(n.x+time*.018%1,n.y+time*.012%1);n.normal.rotation=n.rotation+.035*Math.sin(time*.21);}
    if(time-last<1/(compact?18:24)&&time>=last)return;last=time;
    for(const {g,position,base,points} of waters){
      for(let i=0;i<position.count;i++){
        const j=i*3;
        position.array[j+1]=base[j+1]+prisonSeaWave(points[2*i],points[2*i+1],time);
      }
      position.needsUpdate=true;
      // Vertex normals from the sculpted GLB plus the scrolling normal map.
      // Recompute only on the small authored mesh at the throttled rate.
      g.computeVertexNormals();
    }
    for(const {position,base,points} of foams){
      for(let i=0;i<position.count;i++){
        const j=i*3,x=points[2*i],z=points[2*i+1];
        const rise=prisonSeaWave(x,z,time);
        position.array[j]=base[j]+.06*Math.sin(.12*z-time*1.48);
        position.array[j+1]=base[j+1]+rise+.016;
        position.array[j+2]=base[j+2]+.09*Math.sin(.17*x-time*1.48);
      }
      position.needsUpdate=true;
    }
    for(const {mat,color} of foamMaterials)mat.color.copy(color).multiplyScalar(.87+.16*(.5+.5*Math.sin(time*1.43)));
  },dispose(){
    scene.background=indoor;scene.backgroundIntensity=oldIntensity;sky?.dispose();
    normalMaps.forEach(n=>n.normal.dispose());
    [...waters,...foams].forEach(e=>e.g.dispose());
    foamMaterials.forEach(e=>e.mat.dispose());
  }};
}
