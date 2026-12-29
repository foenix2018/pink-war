function vegetation(scene, kind, instances, meshes, { near, mid, far, radius = 4, fade = false, stableTrees = false, tight = false }) {
  const m4 = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), p = new T.Vector3(), tilt=new T.Euler(),localTilt=new T.Quaternion(), up = new T.Vector3(0, 1, 0), col = new T.Color(), sphere = new T.Sphere();
  const grid=createM07PlantGrid(instances,far>60?17:9),counts=new Uint32Array(meshes.length);
  const levels=stableTrees?new Int8Array(instances.length).fill(-1):null;
  let nearD,midD,near2,mid2,currentFrustum;
  function collect(it,index,d2){
    sphere.center.set(it.x, it.y + radius * it.s, it.z); sphere.radius = radius * 1.6 * it.s+(tight?.30:0);
    if (!currentFrustum.intersectsSphere(sphere)) return;
    let level=d2<near2?0:d2<mid2?1:2;
    if(levels){
      const spread=(.94+.12*(it.r/TAU))*(it.detailScale||1);
      level=selectM07TreeLOD(d2,nearD,midD,levels[index],spread);levels[index]=level;
    }
    const mesh=meshes[level];if(!mesh)return;
    const i=counts[level];if(i>=mesh.instanceMatrix.count)return;counts[level]++;
    q.setFromAxisAngle(up,it.r);
    if(it.tiltX||it.tiltZ)q.multiply(localTilt.setFromEuler(tilt.set(it.tiltX||0,0,it.tiltZ||0)));
    // Trees disappear only in far fog. Shrinking high foliage near the camera would be visible.
    const grow=fade?clamp((far-Math.sqrt(d2))/(far*.25),0,1):1,sc=it.s*grow;
    m4.compose(p.set(it.x,it.y,it.z),q,s.set(sc*(it.sx||1),sc*(it.sy||1),sc*(it.sz||1)));mesh.setMatrixAt(i,m4);
    if(mesh.instanceColor)mesh.setColorAt(i,it.tone?col.setRGB(...it.tone).multiplyScalar(it.tint):col.setScalar(it.tint));
  }
  for(const m of meshes)if(m){m.frustumCulled=false;m.count=0;scene.add(m);}
  return {
    kind,count:instances.length,visible:0,scanned:0,samples:0,
    update(camera,frustum,quality){
      counts.fill(0);nearD=near*quality;midD=mid*quality;near2=nearD*nearD;mid2=midD*midD;currentFrustum=frustum;
      this.samples++;this.scanned=grid.scan(camera.position.x,camera.position.z,far,collect);
      let visible=0;
      for(let i=0;i<meshes.length;i++){
        const m=meshes[i];if(!m)continue;
        m.count=counts[i];visible+=m.count;
        if(!m.count)continue;
        for(const a of [m.instanceMatrix,m.instanceColor]){
          if(!a)continue;
          a.clearUpdateRanges();a.addUpdateRange(0,m.count*a.itemSize);a.needsUpdate=true;
        }
      }
      this.visible=visible;
    }
  };
}
function instanced(