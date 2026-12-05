export const RESONANCE_DOME=Object.freeze({x:5,z:-44,y:16,r:17,maxTheta:.435*Math.PI});
const {x,z,y,r,maxTheta}=RESONANCE_DOME;
const spring=r*Math.cos(maxTheta);

// Biased Gothic profile held by the original circular footing. The crown
// is higher toward the back and reads as an AEGIS shelter from the approach.
export function resonanceDomeHeight(dx,dz,dy){
 const f=Math.max(0,Math.min(1,(dy-spring)/(r-spring)));
 const w=f*f*(3-2*f);
 return dy+w*(3.74-.145*dz-.081*Math.abs(dx));
}
export function resonanceDomeNode(i,j,segments,rings){
 const a=i/segments*2*Math.PI,b=j/rings*maxTheta,dx=r*Math.sin(b)*Math.cos(a),dz=r*Math.sin(b)*Math.sin(a),dy=r*Math.cos(b);
 return [x+dx,y+resonanceDomeHeight(dx,dz,dy),z+dz];
}
export function resonanceDomeSurface(wx,wz){
 const dx=wx-x,dz=wz-z,dy=Math.sqrt(Math.max(0,r*r-dx*dx-dz*dz));
 return y+resonanceDomeHeight(dx,dz,dy);
}
export function createResonanceDomeGeometry(T,segments,rings){
 const dome=new T.SphereGeometry(r,segments,rings,0,Math.PI*2,0,maxTheta),p=dome.attributes.position;
 for(let i=0;i<p.count;i++)p.setY(i,resonanceDomeHeight(p.getX(i),p.getZ(i),p.getY(i)));
 p.needsUpdate=true;dome.computeVertexNormals();dome.computeBoundingSphere();return dome;
}
