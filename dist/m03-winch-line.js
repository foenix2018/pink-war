// Visual line follows the existing fictional winch scene; no collider,
 // force, or timing change here.
export const WINCH_ORIGIN=Object.freeze([-15.80,.90,-126.65]);
export const TRAILER_SOCKET=Object.freeze([-5.45,.705,-126.65]);
export const TRAILER_DRAG=9.72;

export function createM03WinchLine(T,root){
  let cable;
  root?.traverse(o=>{if(/^PW_WinchCable(?:[._]\d+)?$/.test(o.userData.name||o.name))cable=o;});
  if(!cable?.parent)return null;
  const parent=cable.parent,wrapper=new T.Group();
  parent.add(wrapper);wrapper.add(cable);
  wrapper.name='Échangeur · câble lié à la remorque';
  wrapper.matrixAutoUpdate=false;
  parent.updateWorldMatrix(true,false);
  const inverseParent=parent.matrixWorld.clone().invert();
  const a=new T.Vector3(...WINCH_ORIGIN).applyMatrix4(inverseParent);
  const b0=new T.Vector3(...TRAILER_SOCKET);
  const b=b0.clone().applyMatrix4(inverseParent);
  const up=new T.Vector3(0,1,0),d=new T.Vector3(),position=new T.Vector3();
  const q=new T.Quaternion(),scale=new T.Vector3(),matrix=new T.Matrix4();
  function basis(target){
    d.subVectors(target,a);
    scale.set(1,Math.max(d.length(),.004),1);
    q.setFromUnitVectors(up,d.normalize());
    return matrix.compose(position.lerpVectors(a,target,.5),q,scale);
  }
  const inverse=basis(b).clone().invert();
  let last=NaN;
  function setProgress(value){
    const t=T.MathUtils.clamp(value,0,1);
    if(Math.abs(t-last)<.00001)return;
    last=t;
    b.copy(b0);b.x-=TRAILER_DRAG*t;b.applyMatrix4(inverseParent);
    wrapper.matrix.multiplyMatrices(basis(b),inverse);
    wrapper.matrixWorldNeedsUpdate=true;
  }
  setProgress(0);
  return {setProgress};
}
