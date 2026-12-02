// The campaign rig is the movement source. The civil mesh retains its own
// proportions and joint axes, so transfer the evaluated pose in hero space.
const rigMap = [
  ['Pelvis','Hips'], ['Spine','Spine'], ['Chest','Spine2'], ['Neck','Neck'], ['Head','Head'],
  ...[['L','Left'],['R','Right']].flatMap(([side,prefix]) => [
    ['UpperArm_'+side,prefix+'Arm','ForeArm_'+side,prefix+'ForeArm'],
    ['ForeArm_'+side,prefix+'ForeArm','Hand_'+side,prefix+'Hand'],
    ['Hand_'+side,prefix+'Hand'],
    ['Thigh_'+side,prefix+'UpLeg','Shin_'+side,prefix+'Leg'],
    ['Shin_'+side,prefix+'Leg','Foot_'+side,prefix+'Foot'],
    ['Foot_'+side,prefix+'Foot'],
  ]),
];

export function createCivilRetarget(T, root, bones) {
  const targetInverse = root.getWorldQuaternion(new T.Quaternion()).invert();
  const reference = rigMap.map(([name, sourceName, child, sourceChild]) => {
    const target = bones.get(name).bone;
    return {target,sourceName,sourceChild, rest:targetInverse.clone().multiply(target.getWorldQuaternion(new T.Quaternion())),
      axis:child ? bones.get(child).bone.position.clone().normalize() : null};
  });
  const pelvis = bones.get('Pelvis').bone;
  const restPelvis = root.worldToLocal(pelvis.getWorldPosition(new T.Vector3()));

  function bind(model) {
    const {actor,root:sourceRoot} = model;
    const bindMatrices = actor.data.bones.map(b => new T.Matrix4().compose(
      new T.Vector3().fromArray(b.p),new T.Quaternion().fromArray(b.q),new T.Vector3(1,1,1)));
    for (const [i,b] of actor.data.bones.entries()) {
      if (b.parent >= 0) bindMatrices[i].premultiply(bindMatrices[b.parent]);
    }
    function bindMatrix(bone) { return bindMatrices[actor.bones.indexOf(bone)]; }
    const joints = reference.map(entry => {
      const source=actor.bone(entry.sourceName), child=entry.sourceChild ? actor.bone(entry.sourceChild) : null;
      if (!source || (entry.sourceChild&&!child)) throw new Error('Squelette de campagne LYLU incomplet');
      const invRest = new T.Quaternion().setFromRotationMatrix(bindMatrix(source)).invert();
      return {...entry,source,child,invRest};
    });
    const sourcePelvis = joints[0].source;
    const sourceRest = new T.Vector3().setFromMatrixPosition(bindMatrix(sourcePelvis));
    const scale = restPelvis.y / sourceRest.y;
    const sourceInverse = new T.Quaternion(),rootOrientation=new T.Quaternion();
    const q=new T.Quaternion(), parentInverse=new T.Quaternion(), correction=new T.Quaternion();
    const delta=new T.Vector3(),axis=new T.Vector3(),dir=new T.Vector3(),pos=new T.Vector3();
    return function apply(weight) {
      sourceRoot.updateWorldMatrix(true,true);
      sourceRoot.getWorldQuaternion(sourceInverse).invert();
      root.getWorldQuaternion(rootOrientation);
      delta.copy(sourcePelvis.getWorldPosition(pos));
      sourceRoot.worldToLocal(delta).sub(sourceRest).multiplyScalar(scale).add(restPelvis);
      root.localToWorld(delta);
      pelvis.position.lerp(pelvis.parent.worldToLocal(delta),weight);
      for (const {target,source,child,invRest,rest,axis:bindAxis} of joints) {
        source.getWorldQuaternion(q).premultiply(sourceInverse).multiply(invRest).multiply(rest);
        if (child) {
          child.getWorldPosition(dir).sub(source.getWorldPosition(pos)).applyQuaternion(sourceInverse).normalize();
          axis.copy(bindAxis).applyQuaternion(q);
          q.premultiply(correction.setFromUnitVectors(axis,dir));
        }
        target.parent.getWorldQuaternion(parentInverse).invert();
        q.premultiply(rootOrientation).premultiply(parentInverse).normalize();
        target.quaternion.slerp(q,weight);
        target.updateWorldMatrix(false,false);
      }
    };
  }
  return {bind};
}
